import { AnimatePresence, motion } from 'motion/react'
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button, Card, IconBtn, Sheet, SpeakerIcon, faNum, toast } from '../../components/ui'
import type { QGroup } from '../../data/study/types'
import { aiErrorFa, hasAi } from '../../lib/ai'
import { speak } from '../../lib/speech'
import { addCard } from '../../lib/srs'
import { askAbout, explainWord, stableOrder, type Answers, type QA, type WordInfo } from '../../lib/study'
import type { CardKind, Track } from '../../lib/types'
import { useNav } from '../../nav'

/** State that survives iOS throwing the app out of memory in the middle of a 20-minute text. */
export function useKept<T>(key: string, init: T): [T, (v: T | ((o: T) => T)) => void, () => void] {
  const k = `fluentrx:kept:${key}`
  const [v, setV] = useState<T>(() => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) as T : init } catch { return init } })
  const first = useRef(true)
  useEffect(() => { if (first.current) { first.current = false; return } try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* full */ } }, [k, v])
  return [v, setV, () => { try { localStorage.removeItem(k) } catch { /* */ } first.current = true; setV(init) }]
}

export const saveCard = (c: { kind: CardKind; front: string; back: string; example?: string; source: string }) =>
  toast(addCard(c) ? 'به کارت‌های مرور اضافه شد' : 'این کارت از قبل هست')

export function Segment<T extends string>({ value, onChange, options, id }: { value: T; onChange: (v: T) => void; options: [T, string][]; id: string }) {
  return (
    <div className="glass flex rounded-2xl p-1" role="tablist">
      {options.map(([k, fa]) => (
        <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)} className="relative flex-1 py-2.5 text-sm font-bold">
          {value === k && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-xl bg-gradient-to-l from-mint/25 to-violet/25" />}
          <span className="relative">{fa}</span>
        </button>
      ))}
    </div>
  )
}

export function Row({ icon, fa, sub, right, onClick, ltr }: { icon: ReactNode; fa: ReactNode; sub?: ReactNode; right?: ReactNode; onClick: () => void; ltr?: string }) {
  return (
    <motion.button whileTap={{ scale: 0.98 }} onClick={onClick} className="glass flex w-full items-center gap-4 rounded-3xl p-4 text-right">
      <span className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-white/6 text-2xl">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold">{fa}</span>
        {ltr && <span dir="ltr" className="en mt-0.5 block truncate text-right text-sm text-slate-300">{ltr}</span>}
        {sub && <span className="mt-0.5 block text-sm leading-6 text-slate-400">{sub}</span>}
      </span>
      {right ?? <span className="text-slate-500">‹</span>}
    </motion.button>
  )
}

export const Busy = ({ fa }: { fa: string }) => (
  <div className="flex flex-col items-center gap-4 py-16" role="status">
    <motion.div className="h-14 w-14 rounded-full border-4 border-white/10 border-t-mint" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} />
    <p className="text-slate-400">{fa}</p>
  </div>
)

// ---------- Tapping words ----------

/** Splits a paragraph into sentences without breaking on "Dr." or "3.5". */
export const sentences = (p: string): string[] => p.match(/(?:[^.!?]|[.!?](?!["”’')]*(?:\s+["“‘'(]?[A-Z0-9]|$)))+[.!?]*["”’')]*\s*/g) ?? [p]

export interface Picked { words: string[]; from: number; to: number; sentence: string }

/** Text in which every word can be tapped for its meaning. */
export function TapText({ text, onPick, picked, className = '' }: { text: string; onPick: (p: Picked) => void; picked?: Picked | null; className?: string }) {
  const parts = useMemo(() => sentences(text).map(s => ({ s, words: s.trim().split(/\s+/) })), [text])
  return (
    <p dir="ltr" className={`en text-left ${className}`}>
      {parts.map((p, i) => (
        <span key={i}>
          {p.words.map((w, k) => {
            const on = picked?.sentence === p.s.trim() && k >= picked.from && k <= picked.to
            return <Fragment key={k}><span onClick={() => onPick({ words: p.words, from: k, to: k, sentence: p.s.trim() })} className={`cursor-pointer rounded ${on ? 'bg-mint/30 text-white' : ''}`}>{w}</span>{' '}</Fragment>
          })}
        </span>
      ))}
    </p>
  )
}

/** "isolated" is the glossary's "isolate"; short words must match exactly */
const sameWord = (g: string, x: string) => g === x || (g.length >= 4 && x.startsWith(g.slice(0, -1)) && x.length <= g.length + 3)
const bare = (w: string) => w.replace(/^[^A-Za-z0-9$£€]+|[^A-Za-z0-9%]+$/g, '')

/** Meaning of the tapped word here, in this sentence; widen it for phrases such as "bring about". */
export function WordSheet({ picked, setPicked, gloss, track, source, onAsk }: { picked: Picked | null; setPicked: (p: Picked | null) => void; gloss: [string, string][]; track: Track; source: string; onAsk?: (q: string) => void }) {
  const nav = useNav()
  const word = picked ? bare(picked.words.slice(picked.from, picked.to + 1).join(' ')) : ''
  const known = picked && word ? gloss.find(([g]) => {
    const gl = g.toLowerCase(), wl = word.toLowerCase()
    if (gl === wl || (!gl.includes(' ') && sameWord(gl, wl))) return true
    // A phrase in the glossary ("suspicious of") answers for any of its words, but only where the phrase really stands.
    const at = picked.words.map(x => bare(x).toLowerCase())
    const gw = gl.split(/\s+/)
    if (gw.length < 2) return false
    return at.some((_, i) => i <= picked.from && i + gw.length > picked.from && gw.every((x, j) => sameWord(x, at[i + j] ?? '')))
  }) : undefined
  const [info, setInfo] = useState<WordInfo | null>(null)
  const [err, setErr] = useState('')
  const [n, setN] = useState(0)
  const ai = hasAi()

  useEffect(() => {
    setInfo(null); setErr('')
    if (!picked || !word || !ai) return
    let live = true
    // A short wait, so widening a phrase word by word does not send a request for every step.
    const id = setTimeout(() => {
      explainWord(word, picked.sentence, track).then(r => { if (live) setInfo(r) }).catch(e => { if (live) setErr(aiErrorFa(e)) })
    }, 350)
    return () => { live = false; clearTimeout(id) }
  }, [word, picked?.sentence, n]) // eslint-disable-line react-hooks/exhaustive-deps

  const fa = info?.fa || known?.[1] || ''
  const front = info?.base || known?.[0] || word
  return (
    <Sheet open={!!picked} onClose={() => setPicked(null)}>
      {picked && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <IconBtn label="شنیدن" onClick={() => speak(word)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
            <p dir="ltr" className="en min-w-0 flex-1 text-left text-2xl font-bold">{word || '…'}</p>
          </div>
          <div className="flex gap-2" dir="ltr">
            <button disabled={picked.from === 0} onClick={() => setPicked({ ...picked, from: picked.from - 1 })} className="flex-1 rounded-xl border border-white/10 py-2 text-xs font-bold text-slate-300 disabled:opacity-30">+ کلمهٔ قبل</button>
            {picked.to > picked.from && <button onClick={() => setPicked({ ...picked, to: picked.from })} className="flex-1 rounded-xl border border-white/10 py-2 text-xs font-bold text-slate-300">فقط کلمهٔ اول</button>}
            <button disabled={picked.to >= picked.words.length - 1} onClick={() => setPicked({ ...picked, to: picked.to + 1 })} className="flex-1 rounded-xl border border-white/10 py-2 text-xs font-bold text-slate-300 disabled:opacity-30">کلمهٔ بعد +</button>
          </div>
          {fa && <p className="text-xl font-extrabold text-mint">{fa}</p>}
          {info ? (
            <div className="space-y-2">
              {info.base.toLowerCase() !== word.toLowerCase() && <p dir="ltr" className="en text-left text-sm text-slate-400">→ {info.base}</p>}
              <p dir="ltr" className="en text-left leading-7 text-slate-200">{info.en}</p>
              {info.noteFa && <p className="text-sm leading-7 text-slate-300">{info.noteFa}</p>}
              {info.example && <p dir="ltr" className="en text-left text-sm italic text-slate-400">{info.example}</p>}
            </div>
          ) : ai ? (
            err ? <p className="text-sm leading-7 text-coral">{err} <button className="font-bold underline" onClick={() => setN(n + 1)}>دوباره</button></p>
              : <p className="text-sm text-slate-400" role="status">{known ? 'توضیح بیشتر در راه است…' : 'در حال پیدا کردن معنی در همین جمله…'}</p>
          ) : !known && (
            <p className="text-sm leading-7 text-slate-400">معنی این کلمه را هوش مصنوعی می‌دهد و هنوز کلید نداری. <button className="font-bold text-mint" onClick={() => nav.open({ kind: 'settings' })}>تنظیم کلید رایگان</button></p>
          )}
          <p dir="ltr" className="en rounded-2xl bg-white/5 p-3 text-left text-sm leading-6 text-slate-300">{picked.sentence}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="soft" className="!px-3 text-sm" disabled={!fa} onClick={() => saveCard({ kind: front.includes(' ') ? 'phrase' : 'vocab', front, back: fa, example: info?.example || picked.sentence, source })}>+ کارت مرور</Button>
            {onAsk && <Button variant="soft" className="!px-3 text-sm" onClick={() => { const q = `این جمله را ساده توضیح بده: ${picked.sentence}`; setPicked(null); onAsk(q) }}>این جمله یعنی چه؟</Button>}
          </div>
        </div>
      )}
    </Sheet>
  )
}

// ---------- Free questions ----------

/** "Ask about this": works for a passage, a lesson, a writing task or a transcript. `ask` sends a question straight away. */
export function AskSheet({ open, onClose, context, track, hints, ask }: { open: boolean; onClose: () => void; context: string; track: Track; hints: string[]; ask?: { q: string; n: number } }) {
  const nav = useNav()
  const [log, setLog] = useState<QA[]>([])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const send = async (text: string) => {
    const t = text.trim()
    if (!t || busy) return
    if (!hasAi()) { toast('برای پرسیدن سؤال، اول کلید رایگان هوش مصنوعی را وارد کن.'); return }
    setQ(''); setBusy(t)
    try {
      const a = await askAbout(context, t, log, track)
      setLog(l => [...l, { q: t, a: a || 'جوابی نیامد. یک بار دیگر بپرس.' }])
    } catch (e) { toast(aiErrorFa(e)); setQ(t) }
    setBusy('')
  }
  useEffect(() => { if (ask?.q) void send(ask.q) }, [ask?.n]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [log, busy])
  return (
    <Sheet open={open} onClose={onClose} title="هر چیزی را بپرس">
      <div className="space-y-4">
        {!log.length && !busy && (
          <div className="flex flex-wrap gap-2">
            {hints.map(h => <button key={h} onClick={() => send(h)} className="rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm">{h}</button>)}
          </div>
        )}
        {!hasAi() && <button className="text-sm font-bold text-mint" onClick={() => nav.open({ kind: 'settings' })}>تنظیم کلید رایگان هوش مصنوعی ←</button>}
        {log.map((x, i) => (
          <div key={i} className="space-y-2">
            <p dir="auto" className="rounded-2xl bg-mint/12 px-4 py-2.5 text-sm font-bold leading-7">{x.q}</p>
            <p dir="auto" className="whitespace-pre-line px-1 leading-8 text-slate-200">{x.a}</p>
          </div>
        ))}
        {busy && <><p dir="auto" className="rounded-2xl bg-mint/12 px-4 py-2.5 text-sm font-bold leading-7">{busy}</p><p className="px-1 text-sm text-slate-400" role="status">Emma دارد جواب می‌نویسد…</p></>}
        <form className="sticky bottom-0 flex gap-2 bg-ink-800 pt-2" onSubmit={e => { e.preventDefault(); void send(q) }}>
          <input dir="auto" value={q} onChange={e => setQ(e.target.value)} placeholder="سؤالت را فارسی یا انگلیسی بنویس" aria-label="سؤال تو"
            className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-mint/50" />
          <Button type="submit" className="!px-4" disabled={!q.trim() || !!busy}>بپرس</Button>
        </form>
        <div ref={end} />
      </div>
    </Sheet>
  )
}

export const AskFab = ({ onClick, fa = 'بپرس' }: { onClick: () => void; fa?: string }) => (
  <motion.button whileTap={{ scale: 0.94 }} onClick={onClick} className="fixed bottom-6 left-4 z-30 flex items-center gap-2 rounded-full border border-white/15 bg-ink-700 px-5 py-3.5 text-sm font-extrabold shadow-2xl" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
    <span aria-hidden>💬</span>{fa}
  </motion.button>
)

// ---------- Questions ----------

const TF = { tf: { T: 'True', F: 'False', N: 'Not given' }, yn: { T: 'Yes', F: 'No', N: 'Not given' } } as const

export function Questions({ groups, seed, ans, set, marks, track }: { groups: QGroup[]; seed: string; ans: Answers; set: (i: number, v: string | number) => void; marks: boolean[] | null; track: Track }) {
  let n = 0
  const starts = groups.map(g => { const s = n; n += g.items.length; return s })
  const done = !!marks
  const Why = ({ i, right, w }: { i: number; right?: string; w: string }) => done ? (
    <div className={`mt-3 rounded-2xl border p-3 text-sm leading-7 ${marks![i] ? 'border-ok/30 bg-ok/8' : 'border-coral/30 bg-coral/8'}`}>
      <p className={`font-extrabold ${marks![i] ? 'text-ok' : 'text-coral'}`}>{marks![i] ? '✓ درست' : '✗ غلط'}{!marks![i] && right && <> · جواب: <span className="en text-white">{right}</span></>}</p>
      {w && <p className="mt-1 text-slate-300">{w}</p>}
    </div>
  ) : null
  const opt = (on: boolean, right: boolean) => `rounded-2xl border px-4 py-3 text-left ${done ? (right ? 'border-ok bg-ok/12' : on ? 'border-coral bg-coral/12' : 'border-white/8 bg-white/3 opacity-60') : on ? 'border-mint bg-mint/15' : 'border-white/10 bg-white/5'}`

  return (
    <div className="space-y-5">
      {groups.map((g, gi) => (
        <section key={gi} className="space-y-3">
          <div className="px-1">
            <p className="text-sm font-extrabold text-slate-300">سؤال {faNum(starts[gi] + 1)} تا {faNum(starts[gi] + g.items.length)}</p>
            <p dir="ltr" className="en mt-1 text-left text-sm leading-6 text-slate-400">
              {g.t === 'tf' ? (g.yn ? 'Do the statements agree with the views of the writer?' : 'Do the statements agree with the information in the text?')
                : g.t === 'mc' ? 'Choose the correct answer.'
                : g.t === 'gap' ? <>{g.title && <b className="text-slate-200">{g.title}. </b>}Write {g.max === 1 ? 'ONE WORD AND/OR A NUMBER' : g.max === 2 ? 'NO MORE THAN TWO WORDS AND/OR A NUMBER' : 'NO MORE THAN THREE WORDS AND/OR A NUMBER'}.</>
                : g.head}
            </p>
            {g.t === 'tf' && track === 'ielts' && !done && <p className="mt-1 text-xs leading-6 text-slate-500">{g.yn ? 'No' : 'False'} یعنی متن خلافش را می‌گوید؛ Not given یعنی متن اصلاً در این باره چیزی نمی‌گوید.</p>}
          </div>
          {g.items.map((it, k) => {
            const i = starts[gi] + k
            const v = ans[i]
            return (
              <Card key={i} id={`q${i}`} className="!p-4">
                {g.t !== 'gap' && <p dir="ltr" className="en text-left font-semibold leading-7"><span className="text-slate-500">{i + 1}. </span>{it.q}</p>}
                {g.t === 'tf' && (
                  <div dir="ltr" className="mt-3 grid grid-cols-3 gap-2">
                    {(['T', 'F', 'N'] as const).map(x => <button key={x} disabled={done} aria-pressed={v === x} onClick={() => set(i, x)} className={`en !px-2 !text-center text-sm font-bold ${opt(v === x, (it as { a: string }).a === x)}`}>{TF[g.yn ? 'yn' : 'tf'][x]}</button>)}
                  </div>
                )}
                {g.t === 'mc' && (
                  <div dir="ltr" className="mt-3 grid gap-2">
                    {stableOrder((it as { o: string[] }).o.length, `${seed}${i}`).map(x => <button key={x} disabled={done} aria-pressed={v === x} onClick={() => set(i, x)} className={`en leading-6 ${opt(v === x, x === 0)}`}>{(it as { o: string[] }).o[x]}</button>)}
                  </div>
                )}
                {g.t === 'match' && (
                  <select dir="ltr" disabled={done} aria-label={`جواب سؤال ${i + 1}`} value={v ?? ''} onChange={e => set(i, Number(e.target.value))}
                    className={`en mt-3 w-full appearance-none rounded-2xl border px-4 py-3 ${done ? (marks![i] ? 'border-ok bg-ok/12' : 'border-coral bg-coral/12') : v !== undefined ? 'border-mint bg-ink-700' : 'border-white/10 bg-ink-700'}`}>
                    <option value="" disabled>Choose…</option>
                    {g.opts.map((o, x) => <option key={x} value={x}>{o}</option>)}
                  </select>
                )}
                {g.t === 'gap' && (
                  <p dir="ltr" className="en text-left font-semibold leading-[3rem]">
                    <span className="text-slate-500">{i + 1}. </span>
                    {it.q.split('___').map((part, x) => (
                      <Fragment key={x}>
                        {x > 0 && <input aria-label={`جواب سؤال ${i + 1}`} disabled={done} value={String(v ?? '')} onChange={e => set(i, e.target.value)} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
                          className={`en mx-1 w-36 rounded-xl border px-3 py-1.5 text-center leading-6 outline-none ${done ? (marks![i] ? 'border-ok bg-ok/12' : 'border-coral bg-coral/12') : 'border-white/15 bg-white/5 focus:border-mint'}`} />}
                        {part}
                      </Fragment>
                    ))}
                  </p>
                )}
                <Why i={i} w={it.w} right={g.t === 'tf' ? TF[g.yn ? 'yn' : 'tf'][(it as { a: 'T' }).a] : g.t === 'gap' ? (it as { a: string[] }).a[0] : g.t === 'match' ? g.opts[(it as { a: number }).a] : (it as { o: string[] }).o[0]} />
              </Card>
            )
          })}
        </section>
      ))}
    </div>
  )
}

/** Counts up; in exam mode it counts down and calls onEnd once. */
export function useClock(running: boolean, limit: number | null, onEnd?: () => void) {
  const [secs, setSecs] = useState(0)
  const t0 = useRef(0)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!running) return
    t0.current = Date.now()
    setSecs(0)
    let fired = false
    const id = setInterval(() => {
      const s = Math.floor((Date.now() - t0.current) / 1000)
      setSecs(s)
      if (limit && s >= limit && !fired) { fired = true; end.current?.() }
    }, 500)
    return () => clearInterval(id)
  }, [running, limit])
  return { secs, left: limit ? Math.max(0, limit - secs) : null }
}

export const Fold = ({ title, children, open: first = false }: { title: ReactNode; children: ReactNode; open?: boolean }) => {
  const [open, setOpen] = useState(first)
  return (
    <Card className="!p-0">
      <button aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 p-4 text-right font-extrabold">{title}<span className={`text-slate-500 transition-transform ${open ? '-rotate-90' : ''}`}>‹</span></button>
      <AnimatePresence initial={false}>
        {open && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="px-4 pb-4">{children}</div></motion.div>}
      </AnimatePresence>
    </Card>
  )
}
