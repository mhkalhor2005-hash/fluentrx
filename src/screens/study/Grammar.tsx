import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Button, Card, IconBtn, Page, Pill, Ring, SpeakerIcon, faNum, toast } from '../../components/ui'
import { GRAMMAR_DAILY } from '../../data/study/grammarDaily'
import { GRAMMAR_IELTS } from '../../data/study/grammarIelts'
import type { GrammarQ, Lesson } from '../../data/study/types'
import { speak } from '../../lib/speech'
import { addCard } from '../../lib/srs'
import { bumpDay, setStudy, studyOf, trackNow, useApp } from '../../lib/store'
import { sameSentence, stableOrder } from '../../lib/study'
import type { Track } from '../../lib/types'
import { useNav, useSub } from '../../nav'
import { AskFab, AskSheet, Row } from './parts'

export const lessonsOf = (t: Track) => (t === 'ielts' ? GRAMMAR_IELTS : GRAMMAR_DAILY)
const PASS = 0.8

export default function Grammar({ id }: { id?: string }) {
  const nav = useNav()
  const track = useApp(trackNow)
  const done = useApp(studyOf).lessons
  const { sub, enter, swap, back } = useSub('grammar', id)
  const list = lessonsOf(track)
  const i = list.findIndex(l => l.id === sub)
  if (i >= 0) return <LessonView key={list[i].id} l={list[i]} onBack={back} onNext={list[i + 1] ? () => swap(list[i + 1].id) : undefined} />
  const passed = list.filter(l => (done[l.id]?.best ?? 0) >= PASS).length
  const levels = [...new Set(list.map(l => l.level))].sort()
  return (
    <Page title="گرامر" subtitle={`${faNum(passed)} از ${faNum(list.length)} درس را یاد گرفته‌ای`} action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      <p className="mb-5 px-1 text-sm leading-7 text-slate-400">هر درس سه قدم دارد: درسنامهٔ کوتاه، تمرین، و فلش‌کارت‌هایی که خودشان در بخش مرور برمی‌گردند.</p>
      <div className="space-y-6">
        {levels.map(lv => (
          <section key={lv} className="space-y-3">
            <h2 className="en px-1 text-right text-sm font-bold text-slate-400">{lv}</h2>
            {list.filter(l => l.level === lv).map(l => {
              const b = done[l.id]?.best
              return <Row key={l.id} icon={l.icon} fa={l.fa} ltr={l.en} onClick={() => enter(l.id)} right={b === undefined ? undefined : b >= PASS ? <span className="grid h-8 w-8 place-items-center rounded-full bg-ok text-ink-950">✓</span> : <Pill tone="amber">{faNum(Math.round(b * 100))}٪</Pill>} />
            })}
          </section>
        ))}
      </div>
    </Page>
  )
}

/** Cards for spaced review: the learner's own misses first; "all" adds the rest of the lesson. */
const cardOf = (q: GrammarQ, l: Lesson) => q.k === 'fix'
  ? { kind: 'error' as const, front: q.a[0], back: `${q.w}\n✗ ${q.q}`, source: `grammar: ${l.id}` }
  : { kind: 'grammar' as const, front: q.q, back: `${q.k === 'mc' ? q.o[0] : q.a[0]}\n${q.w}`, source: `grammar: ${l.id}` }

function LessonView({ l, onBack, onNext }: { l: Lesson; onBack: () => void; onNext?: () => void }) {
  const [stage, setStage] = useState<'read' | 'quiz' | 'end' | 'cards'>('read')
  const [res, setRes] = useState<boolean[]>([])
  const [ask, setAsk] = useState(false)
  const [t0] = useState(Date.now)
  const go = (s: typeof stage) => { setStage(s); window.scrollTo({ top: 0 }) }
  const finish = (r: boolean[]) => {
    setRes(r)
    const score = r.filter(Boolean).length / r.length
    setStudy(s => { s.lessons[l.id] = { best: Math.max(score, s.lessons[l.id]?.best ?? 0), date: new Date().toISOString() } })
    l.qs.forEach((q, i) => { if (!r[i]) addCard(cardOf(q, l)) })
    bumpDay({ minutes: Math.min(15, Math.max(2, (Date.now() - t0) / 60000)) })
    go('end')
  }
  const right = res.filter(Boolean).length
  return (
    <Page title={l.fa} subtitle={<span className="en">{l.en}</span>} action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={stage === 'read' || stage === 'end' ? onBack : () => go('read')}>{stage === 'read' || stage === 'end' ? 'برگشت' : 'درسنامه'}</Button>}>
      {stage === 'read' && (
        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-mint/10 to-violet/10"><p className="leading-8">{l.why}</p></Card>
          {l.parts.map(p => (
            <Card key={p.h}>
              <p className="text-lg font-extrabold">{p.h}</p>
              <p className="mt-2 leading-8 text-slate-300">{p.p}</p>
              {p.ex.map(([en, fa]) => (
                <div key={en} className="mt-3 flex items-start gap-2 rounded-2xl bg-white/5 p-3">
                  <button aria-label="شنیدن" className="mt-1 text-slate-400" onClick={() => speak(en)}><SpeakerIcon className="h-5 w-5" /></button>
                  <div className="flex-1"><p dir="ltr" className="en text-left font-semibold leading-7">{en}</p><p className="text-sm leading-6 text-slate-400">{fa}</p></div>
                </div>
              ))}
            </Card>
          ))}
          <Card>
            <p className="font-extrabold">اشتباه‌های رایج ما فارسی‌زبان‌ها</p>
            {l.slips.map(([w, r, fa]) => <div key={w} className="mt-3 rounded-2xl bg-white/5 p-3"><p dir="ltr" className="en text-left text-coral line-through decoration-coral/60">{w}</p><p dir="ltr" className="en text-left font-semibold text-ok">{r}</p><p className="mt-1 text-sm leading-6 text-slate-400">{fa}</p></div>)}
          </Card>
          <Button className="w-full" onClick={() => go('quiz')}>تمرین ({faNum(l.qs.length)} سؤال)</Button>
          <Button variant="soft" className="w-full" onClick={() => go('cards')}>🃏 فلش‌کارت‌های این درس</Button>
          <div className="h-16" />
          <AskFab onClick={() => setAsk(true)} />
        </div>
      )}
      {stage === 'quiz' && <Drill l={l} onDone={finish} />}
      {stage === 'cards' && <Flip l={l} onDone={() => go('read')} />}
      {stage === 'end' && (
        <div className="space-y-4">
          <Card className="flex flex-col items-center py-8 text-center">
            <Ring value={right / res.length} size={130} stroke={11}><p className="text-3xl font-extrabold">{faNum(right)}/{faNum(res.length)}</p></Ring>
            <p className="mt-5 text-lg font-extrabold">{right / res.length >= PASS ? 'این درس را یاد گرفتی ✓' : 'یک بار دیگر درسنامه را ببین'}</p>
            <p className="mt-2 text-sm leading-7 text-slate-400">{right < res.length ? 'سؤال‌های غلط به کارت‌های مرور رفت و چند روز دیگر برمی‌گردد.' : 'همه درست بود. چند تا از مثال‌ها را به مرور اضافه کن تا یادت بماند.'}</p>
          </Card>
          <Button variant="soft" className="w-full" onClick={() => { const n = l.qs.filter(q => addCard(cardOf(q, l))).length; toast(n ? `${faNum(n)} کارت به مرور اضافه شد` : 'همهٔ کارت‌ها از قبل هست') }}>همهٔ سؤال‌ها را به مرور اضافه کن</Button>
          <div className="grid grid-cols-2 gap-2"><Button variant="soft" onClick={() => go('quiz')}>دوباره</Button><Button onClick={onNext ?? onBack}>{onNext ? 'درس بعدی' : 'همهٔ درس‌ها'}</Button></div>
        </div>
      )}
      <AskSheet open={ask} onClose={() => setAsk(false)} track={l.track} hints={['ساده‌تر توضیح بده', 'سه مثال دیگر بزن', 'فرقش با فارسی چیست؟', 'یک تمرین از من بپرس']}
        context={`Grammar lesson: ${l.en}\n${l.parts.map(p => `${p.h}\n${p.p}\n${p.ex.map(e => e.join(' = ')).join('\n')}`).join('\n\n')}\nCommon mistakes: ${l.slips.map(s => `${s[0]} -> ${s[1]}`).join('; ')}`} />
    </Page>
  )
}

function Drill({ l, onDone }: { l: Lesson; onDone: (r: boolean[]) => void }) {
  const [i, setI] = useState(0)
  const [val, setVal] = useState('')
  const [pick, setPick] = useState<number | null>(null)
  const [ok, setOk] = useState<boolean | null>(null)
  const [log, setLog] = useState<boolean[]>([])
  const q = l.qs[i]
  const settle = (right: boolean) => { setOk(right); setLog(x => [...x, right]) }
  const next = () => { if (i + 1 >= l.qs.length) onDone(log); else { setI(i + 1); setVal(''); setPick(null); setOk(null) } }
  const answer = q.k === 'mc' ? q.o[0] : q.a[0]
  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">{l.qs.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${k < log.length ? (log[k] ? 'bg-ok' : 'bg-coral') : k === i ? 'bg-white/40' : 'bg-white/10'}`} />)}</div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.18 }} className="space-y-4">
          <Card>
            <p className="text-sm text-slate-400">{q.k === 'mc' ? 'گزینهٔ درست را انتخاب کن' : q.k === 'gap' ? 'جای خالی را پر کن' : 'این جمله غلط است؛ درستش را بنویس'}</p>
            <p dir="ltr" className={`en mt-3 text-left text-xl font-semibold leading-9 ${q.k === 'fix' ? 'decoration-coral/60 underline decoration-wavy underline-offset-8' : ''}`}>{q.q}</p>
          </Card>
          {q.k === 'mc' ? (
            <div dir="ltr" className="grid gap-2.5">
              {stableOrder(q.o.length, q.q).map(k => <button key={k} disabled={ok !== null} onClick={() => { setPick(k); settle(k === 0) }}
                className={`en rounded-2xl border px-5 py-3.5 text-left text-lg ${ok === null ? 'border-white/10 bg-white/5' : k === 0 ? 'border-ok bg-ok/12' : pick === k ? 'border-coral bg-coral/12' : 'border-white/8 opacity-50'}`}>{q.o[k]}</button>)}
            </div>
          ) : (
            <form className="flex gap-2" dir="ltr" onSubmit={e => { e.preventDefault(); if (ok === null && val.trim()) settle(q.a.some(a => sameSentence(a, val))) }}>
              <input value={val} onChange={e => setVal(e.target.value)} disabled={ok !== null} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} placeholder={q.k === 'gap' ? 'your answer' : 'the correct sentence'} aria-label="جواب تو"
                className="en min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 outline-none focus:border-mint/50" />
              {ok === null && <Button type="submit" className="!px-4" disabled={!val.trim()}>بررسی</Button>}
            </form>
          )}
          {ok !== null ? (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <Card className={ok ? '!border-ok/40' : '!border-coral/40'}>
                <div className="flex items-center justify-between"><p className={`font-extrabold ${ok ? 'text-ok' : 'text-coral'}`}>{ok ? '✓ درست' : '✗ جواب درست:'}</p><IconBtn label="شنیدن" onClick={() => speak(q.k === 'fix' ? answer : q.q.replace('___', answer))}><SpeakerIcon className="h-5 w-5" /></IconBtn></div>
                {!ok && <p dir="ltr" className="en mt-1 text-left text-lg text-ok">{answer}</p>}
                <p className="mt-2 leading-8 text-slate-300">{q.w}</p>
              </Card>
              <Button className="w-full" onClick={next}>{i + 1 < l.qs.length ? 'بعدی' : 'پایان'}</Button>
            </motion.div>
          ) : q.k !== 'mc' && <Button variant="ghost" className="w-full" onClick={() => settle(false)}>نمی‌دانم</Button>}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Flip({ l, onDone }: { l: Lesson; onDone: () => void }) {
  // Persian first: producing the English sentence practises the rule, reading it does not.
  const deck = useMemo(() => [...l.parts.flatMap(p => p.ex.map(([en, fa]) => ({ ask: fa, hint: 'به انگلیسی چه می‌شود؟', en, note: p.h, wrong: false }))), ...l.slips.map(([w, r, fa]) => ({ ask: w, hint: 'این جمله غلط است؛ درستش چیست؟', en: r, note: fa, wrong: true }))], [l])
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const c = deck[i]
  const next = () => { setOpen(false); if (i + 1 >= deck.length) onDone(); else setI(i + 1) }
  return (
    <div className="space-y-4">
      <p className="text-center text-sm text-slate-400">{faNum(i + 1)} از {faNum(deck.length)}</p>
      <motion.button key={`${i}${open}`} initial={{ rotateY: 60, opacity: 0.4 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.2 }} onClick={() => { if (!open) { setOpen(true); void speak(c.en) } }}
        className="glass flex min-h-[280px] w-full flex-col items-center justify-center rounded-[32px] p-6 text-center">
        {!open ? <><p className="text-sm text-slate-400">{c.hint}</p><p dir={c.wrong ? 'ltr' : 'rtl'} className={`mt-5 text-2xl font-bold leading-10 ${c.wrong ? 'en text-coral' : ''}`}>{c.ask}</p></>
          : <><p dir="ltr" className="en text-2xl font-bold leading-10 text-mint">{c.en}</p><p className="mt-4 leading-8 text-slate-300">{c.note}</p></>}
      </motion.button>
      {!open ? <Button className="w-full" onClick={() => { setOpen(true); void speak(c.en) }}>نشان بده</Button> : (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="soft" onClick={() => { toast(addCard(c.wrong ? { kind: 'error', front: c.en, back: `${c.note}\n✗ ${c.ask}`, source: `grammar: ${l.id}` } : { kind: 'phrase', front: c.en, back: c.ask, source: `grammar: ${l.id}` }) ? 'به کارت‌های مرور اضافه شد' : 'از قبل هست'); next() }}>سخت بود، بعداً بپرس</Button>
          <Button onClick={next}>بلد بودم</Button>
        </div>
      )}
    </div>
  )
}
