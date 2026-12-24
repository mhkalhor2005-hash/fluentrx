import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, En, IconBtn, MicOrb, Pill, Ring, SpeakerIcon, faNum, toast } from '../components/ui'
import { sessionMode, ERROR_CATEGORIES, type Mode } from '../data/tutor'
import { aiErrorFa, chat, chatReport, chatStream, hasAi, hasStt, parseJson, toPcm16k, transcribe, transcribeSession, type ChatMsg } from '../lib/ai'
import { reportMessages, sanitizeReport, tutorSystem } from '../lib/prompts'
import { apiSttPreferred, listen, micErrorFa, record, speak, stopSpeaking, type Listener, type Recording } from '../lib/speech'
import { addCard } from '../lib/srs'
import { bumpDay, getState, setState, uid } from '../lib/store'
import { weekKey } from '../lib/streak'
import { mergeFacts, rankedErrors } from '../lib/memory'
import { levelFromBand, modeTrack } from '../lib/track'
import type { LiveFeedback, SessionReport } from '../lib/types'
import { FeedbackCard } from '../components/Feedback'
import { useNav } from '../nav'

type Turn = { role: 'user' | 'assistant'; content: string; fix?: string; typed?: boolean }

const splitFix = (t: string) => {
  const m = t.match(/\n?\s*✎\s*(.+)$/)
  return m ? { text: t.slice(0, m.index).trim(), fix: m[1].trim() } : { text: t.trim(), fix: undefined }
}

export const recentCues = () => getState().sessions.slice(-12).map(x => x.cue).filter((c): c is string => !!c)

export default function Talk({ modeId, preset }: { modeId: string; preset?: Mode }) {
  const nav = useNav()
  const [mode] = useState(() => preset ?? sessionMode(modeId, recentCues()))
  const [turns, setTurns] = useState<Turn[]>([{ role: 'assistant', content: mode.opener }])
  const [phase, setPhase] = useState<'prep' | 'idle' | 'listening' | 'thinking' | 'speaking' | 'report'>(mode.prepSeconds ? 'prep' : 'idle')
  const [prepLeft, setPrepLeft] = useState(mode.prepSeconds ?? 0)
  const [partial, setPartial] = useState('')
  const [level, setLevel] = useState(0)
  const [text, setText] = useState('')
  const [handsFree, setHandsFree] = useState(true)
  const [report, setReport] = useState<SessionReport | null>(null)
  const [reportBusy, setReportBusy] = useState(false)
  const [stage, setStage] = useState('')
  // Recordings of every spoken turn, for the word-for-word transcript behind the report
  const voice = useRef<Blob[]>([])
  const browserHeard = useRef(false)
  const started = useRef(Date.now())
  const lis = useRef<Listener | null>(null)
  const rec = useRef<Recording | null>(null)
  const abort = useRef<AbortController | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const apiSttOn = apiSttPreferred

  useEffect(() => { scroller.current?.scrollTo({ top: 1e9, behavior: 'smooth' }) }, [turns, partial])
  useEffect(() => {
    if (phase === 'idle' && turns.length === 1 && !mode.prepSeconds) say(mode.opener)
    return () => { stopSpeaking(); lis.current?.stop(); rec.current?.cancel(); abort.current?.abort() }
  }, []) // eslint-disable-line
  useEffect(() => {
    if (phase !== 'prep') return
    if (prepLeft <= 0) { setPhase('idle'); return }
    const t = setTimeout(() => setPrepLeft(p => p - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, prepLeft])
  useEffect(() => {
    if (phase !== 'listening') return
    const id = setInterval(() => setLevel(rec.current?.level() ?? 0), 100)
    return () => clearInterval(id)
  }, [phase])

  const say = async (t: string) => {
    setPhase('speaking')
    await speak(t)
    setPhase(p => (p === 'speaking' ? 'idle' : p))
    if (handsFreeRef.current && mode.id !== 'ielts2' && mode.id !== 'ielts-mock') startListening(true)
  }
  const handsFreeRef = useRef(handsFree)
  useEffect(() => { handsFreeRef.current = handsFree }, [handsFree])

  const startListening = async (auto = false) => {
    stopSpeaking()
    setPartial('')
    try {
      rec.current = await record()
      if (!apiSttOn()) {
        const l = listen(setPartial, !auto)
        lis.current = l
        if (auto) l.result.then(r => { if (lis.current === l) finishListening(r.text) }).catch(e => { toast(micErrorFa(e)); setPhase('idle') })
      }
      setPhase('listening')
    } catch (e) { toast(micErrorFa(e)); setPhase('idle') }
  }

  const finishListening = async (preText?: string) => {
    setPhase('thinking')
    const blob = await rec.current?.stop().catch(() => undefined)
    rec.current = null
    let said = preText ?? ''
    if (lis.current && preText === undefined) {
      const l = lis.current
      lis.current = null
      l.stop()
      try { said = (await l.result).text } catch (e) { toast(micErrorFa(e)) }
    }
    lis.current = null
    if (blob && blob.size > 2000) voice.current.push(blob)
    if (said && !apiSttOn()) browserHeard.current = true
    if ((!said || apiSttOn()) && blob && blob.size > 2000) {
      try { said = await transcribe(blob, 'Pharmacy, IELTS, medication.') } catch (e) { toast(aiErrorFa(e)) }
    }
    said = (said || partial).trim()
    setPartial('')
    if (!said) { setPhase('idle'); toast('صدایی تشخیص داده نشد. دوباره امتحان کن.'); return }
    send(said)
  }

  const send = async (said: string, typed = false) => {
    const next: Turn[] = [...turns, { role: 'user', content: said, typed }]
    setTurns(next)
    setText('')
    setPhase('thinking')
    bumpDay({ talkTurns: 1 })
    const msgs: ChatMsg[] = [{ role: 'system', content: tutorSystem(getState(), mode) }, ...next.map(t => ({ role: t.role, content: t.content + (t.fix ? `\n✎ ${t.fix}` : '') }))]
    abort.current = new AbortController()
    let acc = ''
    setTurns(t => [...t, { role: 'assistant', content: '' }])
    try {
      for await (const d of chatStream(msgs, abort.current.signal)) {
        acc += d
        const { text: shown } = splitFix(acc)
        setTurns(t => { const c = [...t]; c[c.length - 1] = { role: 'assistant', content: shown }; return c })
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
      try { acc = await chat(msgs) } catch (e2) { toast(aiErrorFa(e2)); setTurns(t => t.slice(0, -1)); setPhase('idle'); return }
    }
    const { text: reply, fix } = splitFix(acc)
    setTurns(t => { const c = [...t]; c[c.length - 1] = { role: 'assistant', content: reply, fix }; return c })
    say(reply)
  }

  const end = async () => {
    stopSpeaking(); lis.current?.stop(); rec.current?.cancel(); abort.current?.abort()
    const minutes = (Date.now() - started.current) / 60000
    bumpDay({ minutes })
    const userTurns = turns.filter(t => t.role === 'user')
    if (userTurns.length < 2 || !hasAi()) {
      setState(s => { s.sessions.push({ id: uid(), date: new Date().toISOString(), mode: mode.id, minutes, turns: userTurns.length, cue: mode.cue }) })
      nav.close()
      return
    }
    setPhase('report'); setReportBusy(true)
    try {
      // Browser speech recognition tends to "hear" correct English: if it was used, re-transcribe the recordings word for word.
      const audio = browserHeard.current && voice.current.length ? async () => {
        const parts = await Promise.all(voice.current.map(b => toPcm16k(b).catch(() => new Float32Array(0))))
        const all = new Int16Array(parts.reduce((n, p) => n + p.length, 0))
        let o = 0
        for (const p of parts) { for (let i = 0; i < p.length; i++) all[o + i] = Math.max(-1, Math.min(1, p[i])) * 0x7fff; o += p.length }
        return all
      } : undefined
      const r = await makeReport(mode, turns, { audio, onStage: setStage, alreadyVerbatim: !browserHeard.current && voice.current.length > 0 })
      setReport(r)
      saveSessionReport(mode, r, minutes, userTurns.length)
    } catch (e) {
      toast(aiErrorFa(e))
      setState(s => { s.sessions.push({ id: uid(), date: new Date().toISOString(), mode: mode.id, minutes, turns: userTurns.length, cue: mode.cue }) })
    } finally { setReportBusy(false) }
  }

  if (phase === 'report') return <Report r={report} busy={reportBusy} stage={stage} daily={modeTrack(mode.id) === 'daily'} onClose={() => nav.close()} />

  const lastAssistant = [...turns].reverse().find(t => t.role === 'assistant')
  return (
    <div className="mx-auto flex h-[100dvh] max-w-xl flex-col safe-top">
      <header className="flex items-center justify-between gap-3 px-4 pt-3 pb-3">
        <IconBtn label="بستن" onClick={end}><span className="text-lg">✕</span></IconBtn>
        <div className="text-center">
          <p className="font-extrabold">{mode.icon} {mode.titleFa}</p>
          <p className="text-xs text-slate-400">Emma · <En>en-US</En></p>
        </div>
        <Button variant="soft" className="!px-3.5 !py-2.5 text-sm" onClick={end}>پایان و گزارش</Button>
      </header>

      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {phase === 'prep' && (
          <Card className="text-center">
            <p className="en whitespace-pre-line text-left leading-8">{mode.opener}</p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Ring value={prepLeft / (mode.prepSeconds ?? 60)} size={70}><b className="text-lg">{faNum(prepLeft)}</b></Ring>
              <p className="text-sm text-slate-400">زمان آماده‌شدن. یادداشت کوتاه بنویس.</p>
            </div>
            <Button variant="soft" className="mt-4" onClick={() => setPrepLeft(0)}>آماده‌ام</Button>
          </Card>
        )}
        {phase !== 'prep' && (
          <AnimatePresence initial={false}>
            {turns.map((t, i) => (
              <motion.div key={i} layout initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex ${t.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-[85%] ${t.role === 'user' ? 'items-start' : 'items-end'} flex flex-col gap-1.5`}>
                  <div dir="ltr" className={`en whitespace-pre-line rounded-3xl px-4 py-3 text-[16px] leading-7 ${t.role === 'user' ? 'rounded-bl-md bg-gradient-to-br from-mint/25 to-mint/10 text-left' : 'rounded-br-md bg-white/7 text-left'}`}>
                    {t.content || <TypingDots />}
                  </div>
                  {t.fix && (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} dir="ltr" className="en rounded-2xl border border-amber/30 bg-amber/10 px-3 py-1.5 text-sm text-amber">✎ {t.fix}</motion.div>
                  )}
                  {t.role === 'assistant' && t.content && (
                    <button onClick={() => speak(t.content)} className="flex items-center gap-1 text-xs text-slate-500"><SpeakerIcon className="h-3.5 w-3.5" /> دوباره</button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        {partial && <p dir="ltr" className="en px-2 text-left text-slate-400">{partial}…</p>}
      </div>

      <div className="border-t border-white/5 bg-ink-900/70 px-4 pt-2 backdrop-blur-xl safe-bottom">
        <div className="flex items-center justify-between px-1">
          <button onClick={() => setHandsFree(h => !h)} className="text-xs text-slate-400">
            <Pill tone={handsFree ? 'mint' : 'slate'}>{handsFree ? 'مکالمه پیوسته: روشن' : 'مکالمه پیوسته: خاموش'}</Pill>
          </button>
          {phase === 'speaking' && <button className="text-xs text-slate-400" onClick={() => { stopSpeaking(); setPhase('idle') }}>قطع صدا</button>}
          {phase === 'idle' && lastAssistant && <button className="text-xs text-slate-400" onClick={() => say(lastAssistant.content)}>تکرار جمله معلم</button>}
        </div>
        <div className="flex items-center justify-center gap-4">
          <p className="w-24 text-center text-xs leading-5 text-slate-400">{phase === 'listening' ? 'گوش می‌دهم… برای ارسال بزن' : phase === 'thinking' ? 'Emma فکر می‌کند…' : phase === 'speaking' ? 'Emma صحبت می‌کند' : 'برای صحبت بزن'}</p>
          <div className="-my-5">
            <MicOrb size={76}
              active={phase === 'listening'}
              busy={phase === 'thinking'}
              level={level}
              onClick={() => (phase === 'listening' ? finishListening() : phase !== 'prep' && startListening())} />
          </div>
          <div className="w-24" />
        </div>
        <form className="flex gap-2 pb-2" onSubmit={e => { e.preventDefault(); if (text.trim() && phase !== 'thinking') send(text.trim(), true) }}>
          <input value={text} onChange={e => setText(e.target.value)} dir="ltr" placeholder="Or type here…"
            className="en flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-mint/50" />
          <Button type="submit" variant="soft" className="!px-4" disabled={!text.trim() || phase === 'thinking'}>ارسال</Button>
        </form>
      </div>
    </div>
  )
}

/**
 * Builds the session report. With the learner's recorded voice, it first gets a word-for-word transcript
 * (Groq Whisper or Gemini's speech-to-text model) so the errors come from what they really said.
 * If that fails (quota, network), the report is built from the conversation transcript alone and says so.
 */
export async function makeReport(mode: Mode, turns: { role: string; content: string; typed?: boolean }[],
  o: { live?: boolean; audio?: () => Promise<Int16Array | null>; onStage?: (fa: string) => void; alreadyVerbatim?: boolean } = {}): Promise<SessionReport> {
  let verbatim = ''
  if (o.audio && hasStt()) {
    o.onStage?.('در حال تبدیل صدای خودت به متن کلمه‌به‌کلمه…')
    try {
      const pcm = await o.audio()
      if (pcm && pcm.length > 16000 * 3) verbatim = await transcribeSession(pcm)
    } catch { /* fall back to the conversation transcript */ }
  }
  o.onStage?.('Emma در حال بررسی صحبت‌هایت…')
  const raw = await chatReport(reportMessages(getState(), mode, turns, !!o.live, verbatim), { json: true, temperature: 0.2, maxTokens: 1400 })
  return { ...sanitizeReport(parseJson(raw)), source: verbatim || o.alreadyVerbatim ? 'verbatim' : 'auto' }
}

export function saveSessionReport(mode: Mode, r: SessionReport, minutes: number, n: number) {
  setState(s => {
    s.sessions.push({ id: uid(), date: new Date().toISOString(), mode: mode.id, minutes, turns: n, report: r, cue: mode.cue })
    if (r.learnerFacts?.length) s.memory = { facts: mergeFacts(s.memory?.facts ?? [], r.learnerFacts) }
    for (const e of r.errors) {
      const cat = ERROR_CATEGORIES[e.category] ? e.category : 'other'
      const st = s.errors[cat] ?? { category: cat, labelFa: ERROR_CATEGORIES[cat], count: 0, lastSeen: '', examples: [] }
      st.count += 1; st.lastSeen = new Date().toISOString()
      st.examples = [{ wrong: e.wrong, right: e.right }, ...st.examples].slice(0, 5)
      s.errors[cat] = st
    }
    const top = rankedErrors(s, ['other', 'pronunciation'])[0]
    if (top && s.weeklyFocus?.week !== weekKey()) s.weeklyFocus = { week: weekKey(), category: top.category, labelFa: top.labelFa }
  })
  r.errors.forEach(e => addCard({ kind: 'error', front: e.right, back: `${e.explainFa}\n✗ ${e.wrong}`, source: mode.id }))
  r.phrases.forEach(p => addCard({ kind: 'phrase', front: p.phrase, back: p.meaningFa, example: p.example, source: mode.id }))
}

export const TypingDots = () => (
  <span className="inline-flex gap-1 py-2">
    {[0, 1, 2].map(i => <motion.span key={i} className="h-2 w-2 rounded-full bg-slate-400" animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />)}
  </span>
)

export function Report({ r, busy, stage, tips = [], daily = false, onClose }: { /** Everyday track: levels instead of IELTS bands */ daily?: boolean; r: SessionReport | null; busy: boolean; stage?: string; tips?: LiveFeedback[]; onClose: () => void }) {
  const crit = r ? [
    { k: 'روانی و انسجام', en: 'Fluency & Coherence', v: r.fc },
    { k: 'واژگان', en: 'Lexical Resource', v: r.lr },
    { k: 'گرامر', en: 'Grammar', v: r.gra },
    { k: 'تلفظ', en: 'Pronunciation', v: r.p },
  ] : []
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto max-w-xl px-4 pb-16 safe-top">
      <h1 className="pt-6 pb-4 text-2xl font-extrabold">گزارش جلسه</h1>
      {busy || !r ? (
        <div className="grid place-items-center py-24">
          <motion.div className="h-14 w-14 rounded-full border-4 border-white/10 border-t-violet" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} />
          <p className="mt-5 text-slate-400">{busy ? stage || 'Emma در حال بررسی صحبت‌هایت...' : 'گزارش ساخته نشد.'}</p>
          {!busy && tips.length > 0 && (
            <Card className="mt-6 w-full">
              <p className="mb-3 font-extrabold">نکته‌هایی که Emma وسط گفتگو گفت</p>
              <div className="space-y-3">{tips.map((f, i) => <div key={i} className="rounded-2xl bg-white/5 p-3"><FeedbackCard f={f} onSay={t => speak(t)} compact /></div>)}</div>
            </Card>
          )}
          {!busy && <Button className="mt-6" onClick={onClose}>بازگشت</Button>}
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="flex items-center gap-5 bg-gradient-to-br from-violet/15 to-mint/5">
            <Ring value={r.band / 9} size={96} stroke={9}><div className="text-center"><p className="text-2xl font-extrabold">{daily ? <En>{levelFromBand(r.band)}</En> : faNum(r.band)}</p><p className="text-[10px] text-slate-400">{daily ? 'سطح تخمینی' : 'باند تخمینی'}</p></div></Ring>
            <p className="flex-1 text-sm leading-7">{r.summaryFa}</p>
          </Card>
          {r.source && (
            <p className="px-1 text-xs leading-6 text-slate-400">
              {r.source === 'verbatim'
                ? '✓ خطاها از متن کلمه‌به‌کلمهٔ صدای خودت پیدا شده‌اند.'
                : 'این گزارش از متن خودکار مکالمه ساخته شد؛ ممکن است بعضی خطاهای کوچک دیده نشده باشند.'}
              {daily ? ' سطح‌ها تخمینی‌اند.' : ' باندها تخمینی‌اند (حدود ±۰٫۵).'}
            </p>
          )}
          <Card className="grid grid-cols-2 gap-3">
            {crit.map(c => (
              <div key={c.en} className="rounded-2xl bg-white/5 p-3">
                <p className="text-xs text-slate-400">{c.k}</p>
                <p className="mt-1 text-xl font-extrabold">{daily ? <En>{levelFromBand(c.v)}</En> : faNum(c.v)}</p>
                <p className="en text-[10px] text-slate-500">{c.en}</p>
              </div>
            ))}
          </Card>
          {r.errors.length > 0 && (
            <Card>
              <p className="mb-3 font-extrabold">خطاهای مهم <span className="text-xs font-normal text-slate-400">(به کارت‌های مرور اضافه شد)</span></p>
              <div className="space-y-3">
                {r.errors.map((e, i) => (
                  <div key={i} className="rounded-2xl bg-white/5 p-3">
                    <p dir="ltr" className="en text-left"><span className="text-coral line-through decoration-coral/60">{e.wrong}</span></p>
                    <p dir="ltr" className="en text-left font-semibold text-mint">{e.right}</p>
                    <p className="mt-1.5 text-sm leading-6 text-slate-300"><Pill tone="slate">{e.labelFa}</Pill> {e.explainFa}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {r.phrases.length > 0 && (
            <Card>
              <p className="mb-3 font-extrabold">عبارت‌هایی که می‌توانستی بگویی</p>
              <div className="space-y-3">
                {r.phrases.map((p, i) => (
                  <div key={i} className="rounded-2xl bg-white/5 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="en font-semibold">{p.phrase}</p>
                      <button onClick={() => speak(p.example)} aria-label="شنیدن"><SpeakerIcon className="h-4 w-4 text-slate-400" /></button>
                    </div>
                    <p className="text-sm text-slate-400">{p.meaningFa}</p>
                    <p dir="ltr" className="en mt-1 text-left text-sm italic text-slate-300">{p.example}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {tips.length > 0 && (
            <Card>
              <p className="mb-3 font-extrabold">نکته‌هایی که Emma وسط گفتگو گفت <span className="text-xs font-normal text-slate-400">(به کارت‌های مرور اضافه شد)</span></p>
              <div className="space-y-3">
                {tips.map((f, i) => <div key={i} className="rounded-2xl bg-white/5 p-3"><FeedbackCard f={f} onSay={t => speak(t)} compact /></div>)}
              </div>
            </Card>
          )}
          {r.nextFocusFa && <Card><p className="text-sm text-slate-400">جلسه بعد</p><p className="mt-1 leading-7">{r.nextFocusFa}</p></Card>}
          <Button className="w-full" onClick={onClose}>عالی، برگردیم</Button>
        </div>
      )}
    </motion.main>
  )
}
