import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, En, IconBtn, MicOrb, Pill, Ring, faNum, toast } from '../components/ui'
import { sessionMode } from '../data/tutor'
import { hasMemory } from '../lib/memory'
import { aiErrorFa } from '../lib/ai'
import { LiveSession, type LiveState } from '../lib/live'
import { FEEDBACK_TOOL, feedbackEmpty, liveTutorSystem, sanitizeFeedback } from '../lib/prompts'
import { micErrorFa, speak } from '../lib/speech'
import { addCard } from '../lib/srs'
import { FeedbackCard } from '../components/Feedback'
import { bumpDay, getState, setState, uid } from '../lib/store'
import type { LiveFeedback, SessionReport } from '../lib/types'
import { useNav } from '../nav'
import { modeTrack } from '../lib/track'
import Talk, { Report, TypingDots, makeReport, recentCues, saveSessionReport } from './Talk'

type Turn = { role: 'user' | 'assistant'; content: string; done: boolean; typed?: boolean; fb?: LiveFeedback }

/** Tutor session over the Gemini Live API: you just talk, Emma answers in a natural voice, and can be interrupted. */
export default function LiveTalk({ modeId }: { modeId: string }) {
  const nav = useNav()
  const [mode] = useState(() => sessionMode(modeId, recentCues()))
  // Coach mode: in free talk Emma points out grammar, pronunciation and more natural phrasing as you go.
  const [coach] = useState(() => !!mode.coach || (mode.id === 'free' && getState().settings.liveCoach !== false))
  const [turns, setTurns] = useState<Turn[]>([])
  const [state, setLs] = useState<LiveState | 'prep' | 'idle' | 'report'>(mode.prepSeconds ? 'prep' : 'idle')
  const [prepLeft, setPrepLeft] = useState(mode.prepSeconds ?? 0)
  const [muted, setMuted] = useState(false)
  const [level, setLevel] = useState(0)
  const [text, setText] = useState('')
  const [report, setReport] = useState<SessionReport | null>(null)
  const [reportBusy, setReportBusy] = useState(false)
  const [stage, setStage] = useState('')
  const typing = useRef(false)
  const [classic, setClassic] = useState(false)
  const [needTap, setNeedTap] = useState(false)
  const live = useRef<LiveSession | null>(null)
  const started = useRef(Date.now())
  const scroller = useRef<HTMLDivElement>(null)
  const turnsRef = useRef(turns)
  useEffect(() => { turnsRef.current = turns }, [turns])
  // Mic health: is audio arriving from the mic at all, and has the learner's voice ever moved the meter?
  const lastLoud = useRef(0)
  const lastChunk = useRef(0)
  const peakEver = useRef(0)
  const micSince = useRef(0)
  const [hearing, setHearing] = useState(false)
  const [micDead, setMicDead] = useState(false)
  const onLevel = (v: number) => {
    setLevel(v)
    const now = Date.now()
    lastChunk.current = now
    peakEver.current = Math.max(peakEver.current, v)
    if (v > 0.06) lastLoud.current = now
  }
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now()
      const on = (state === 'listening' || state === 'speaking') && !muted
      setHearing(on && now - lastLoud.current < 900)
      // No audio frames for 3 s, or 12 s of a flat-line mic (a real mic always has some noise).
      const stalled = micSince.current > 0 && now - micSince.current > 3000 && now - lastChunk.current > 3000
      const flat = micSince.current > 0 && now - micSince.current > 12000 && peakEver.current < 0.003
      setMicDead(on && (stalled || flat))
    }, 250)
    return () => clearInterval(id)
  }, [state, muted])

  useEffect(() => { scroller.current?.scrollTo({ top: 1e9, behavior: 'smooth' }) }, [turns])

  const upsert = (role: Turn['role'], content: string, final: boolean, typed = false) =>
    setTurns(ts => {
      const last = ts[ts.length - 1]
      if (last && last.role === role && !last.done) return [...ts.slice(0, -1), { ...last, role, content, done: final, typed }]
      return [...ts, { role, content, done: final, typed }]
    })

  // Feedback belongs to the learner's last turn; several calls for one turn are merged.
  const addFeedback = (args: Record<string, unknown>) => setTurns(ts => {
    const i = ts.map(t => t.role).lastIndexOf('user')
    if (i < 0) return ts
    const f = sanitizeFeedback(args, !ts[i].typed)
    if (feedbackEmpty(f)) return ts
    const old = ts[i].fb
    const fb = old ? { grammar: [...old.grammar, ...f.grammar], pronunciation: [...old.pronunciation, ...f.pronunciation], natural: [...old.natural, ...f.natural] } : f
    const c = [...ts]
    c[i] = { ...ts[i], fb }
    return c
  })
  // Play a model word or phrase; the mic pauses meanwhile so Emma does not hear it as the learner.
  const sayModel = async (t: string) => {
    live.current?.setMuted(true)
    try { await speak(t) } finally { if (!muted) live.current?.setMuted(false) }
  }

  const start = async () => {
    micSince.current = Date.now(); lastChunk.current = 0; peakEver.current = 0
    const s = getState().settings
    setNeedTap(false)
    // In Part 2 the cue card was already on screen during the prep minute.
    const opener = mode.prepSeconds ? 'Alright, your minute is up. You can start speaking now.' : mode.opener
    // In free talk Emma opens like a tutor who knows you: by name, with something she remembers.
    const name = getState().profile?.name
    const kickoff = mode.id === 'free' && hasMemory(getState())
      ? `(Session start. Greet ${name || 'the learner'} warmly in one short sentence, bring up one thing you remember about them or the focus agreed last time, and ask one open question about it. Then wait.)`
      : undefined
    const sess = new LiveSession(
      { apiKey: s.apiKey, model: s.liveModel, voice: s.geminiVoice || 'Despina', system: liveTutorSystem(getState(), mode, coach), opener, kickoff, tools: coach ? [FEEDBACK_TOOL] : undefined },
      {
        onState: st => setLs(st),
        onUserText: (t, final) => { upsert('user', t, final, typing.current); typing.current = false; if (final) bumpDay({ talkTurns: 1 }) },
        onEmmaText: (t, final) => upsert('assistant', t.replace(/\*/g, ''), final),
        onLevel,
        onToolCall: (name, args) => {
          if (name === 'show_feedback') addFeedback(args)
          return { result: 'shown on screen' }
        },
        onError: msg => { toast(aiErrorFa(new Error(msg))); setLs('closed') },
      },
    )
    live.current = sess
    try {
      await sess.start()
    } catch (e) {
      sess.close()
      live.current = null
      const name = (e as Error).name
      if (name === 'NotAllowedError' || name === 'NotFoundError') toast(micErrorFa(e))
      // Some phones only allow audio after a tap on the page itself.
      setNeedTap(true)
      setLs('idle')
    }
  }

  useEffect(() => {
    if (state === 'idle' && !mode.prepSeconds) void start()
    return () => { live.current?.close(); live.current = null }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (state !== 'prep') return
    if (prepLeft <= 0) { setLs('idle'); void start(); return }
    const t = setTimeout(() => setPrepLeft(p => p - 1), 1000)
    return () => clearTimeout(t)
  }, [state, prepLeft]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleMute = () => {
    const m = !muted
    setMuted(m)
    live.current?.setMuted(m)
  }
  // The mic is always on in a live call. The big button never mutes by accident: it stops Emma, or turns a muted mic back on.
  const orbTap = () => {
    if (state === 'speaking') { live.current?.interrupt(); return }
    if (muted) { toggleMute(); return }
    if (state === 'listening') toast('میکروفون روشن است. همین حالا حرف بزن؛ لازم نیست دکمه‌ای بزنی یا نگه داری.')
  }

  const end = async () => {
    const audio = live.current?.learnerAudio() ?? null
    live.current?.close(); live.current = null
    const minutes = (Date.now() - started.current) / 60000
    bumpDay({ minutes })
    const tips = turnsRef.current.flatMap(t => (t.fb ? [t.fb] : []))
    saveLiveFeedback(tips, mode.id)
    const all = turnsRef.current.filter(t => t.content.trim())
    const userTurns = all.filter(t => t.role === 'user')
    if (userTurns.length < 2) {
      setState(s => { s.sessions.push({ id: uid(), date: new Date().toISOString(), mode: mode.id, minutes, turns: userTurns.length, cue: mode.cue }) })
      nav.close()
      return
    }
    setLs('report'); setReportBusy(true)
    try {
      const r = await makeReport(mode, all, { live: true, audio: async () => audio, onStage: setStage })
      setReport(r)
      saveSessionReport(mode, r, minutes, userTurns.length)
    } catch (e) {
      toast(aiErrorFa(e))
      setState(s => { s.sessions.push({ id: uid(), date: new Date().toISOString(), mode: mode.id, minutes, turns: userTurns.length, cue: mode.cue }) })
    } finally { setReportBusy(false) }
  }

  if (classic) return <Talk modeId={modeId} preset={mode} />
  if (state === 'report') return <Report r={report} busy={reportBusy} stage={stage} daily={modeTrack(mode.id) === 'daily'} tips={turns.flatMap(t => (t.fb ? [t.fb] : []))} onClose={() => nav.close()} />

  const status = state === 'connecting' ? 'در حال وصل شدن…'
    : state === 'speaking' ? 'Emma صحبت می‌کند · وسط حرفش بپر، اشکال ندارد'
    : state === 'listening' ? (muted ? 'میکروفون خاموش است' : 'نوبت توست، حرف بزن. وقتی ساکت شوی Emma جواب می‌دهد.')
    : state === 'closed' ? 'اتصال قطع شد' : ''

  return (
    <div className="mx-auto flex h-[100dvh] max-w-xl flex-col safe-top">
      <header className="flex items-center justify-between gap-3 px-4 pt-3 pb-3">
        <IconBtn label="بستن" onClick={end}><span className="text-lg">✕</span></IconBtn>
        <div className="text-center">
          <p className="font-extrabold">{mode.icon} {mode.titleFa}</p>
          <p className="text-xs text-slate-400">Emma · <En>Gemini Live</En> · <Pill tone="mint">زنده</Pill>{coach && <> · <Pill tone="amber">مربی</Pill></>}</p>
        </div>
        <Button variant="soft" className="!px-3.5 !py-2.5 text-sm" onClick={end}>پایان و گزارش</Button>
      </header>

      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {(state === 'prep' || mode.prepSeconds) && (
          <Card className="text-center">
            <p className="en whitespace-pre-line text-left leading-8">{mode.opener}</p>
            {state === 'prep' && (
              <>
                <div className="mt-5 flex items-center justify-center gap-3">
                  <Ring value={prepLeft / (mode.prepSeconds ?? 60)} size={70}><b className="text-lg">{faNum(prepLeft)}</b></Ring>
                  <p className="text-sm text-slate-400">زمان آماده‌شدن. یادداشت کوتاه بنویس.</p>
                </div>
                <Button variant="soft" className="mt-4" onClick={() => setPrepLeft(0)}>آماده‌ام</Button>
              </>
            )}
          </Card>
        )}
        <AnimatePresence initial={false}>
          {turns.map((t, i) => (
            <motion.div key={i} layout initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${t.role === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div className={`flex max-w-[85%] flex-col gap-1.5 ${t.role === 'user' ? 'items-start' : 'items-end'}`}>
                <div dir="ltr" className={`en whitespace-pre-line rounded-3xl px-4 py-3 text-[16px] leading-7 ${t.role === 'user' ? 'rounded-bl-md bg-gradient-to-br from-mint/25 to-mint/10 text-left' : 'rounded-br-md bg-white/7 text-left'} ${t.done ? '' : 'opacity-80'}`}>
                  {t.content || <TypingDots />}
                </div>
                {t.fb && <FeedbackCard f={t.fb} onSay={sayModel} />}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {hearing && !(turns.length && turns[turns.length - 1].role === 'user' && !turns[turns.length - 1].done) && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
            <div className="flex items-center gap-2 rounded-3xl rounded-bl-md bg-mint/15 px-4 py-3 text-sm text-mint">
              <span>🎙️ صدایت را می‌شنوم</span>
              <span className="flex items-end gap-0.5">
                {[0.5, 1, 0.7].map((k, i) => <span key={i} className="w-1 rounded-full bg-mint" style={{ height: 4 + Math.min(1, level * 4) * 14 * k }} />)}
              </span>
            </div>
          </motion.div>
        )}
        {micDead && (
          <Card className="space-y-2 border-amber/30">
            <p className="font-bold text-amber">صدایی از میکروفون به اپ نمی‌رسد</p>
            <ul className="list-inside list-disc text-sm leading-7 text-slate-300">
              <li>اجازه میکروفون: روی قفل کنار آدرس سایت بزن ← Permissions ← Microphone ← Allow.</li>
              <li>اگر برنامه دیگری (تماس، ضبط صدا، اینستاگرام) میکروفون را گرفته، ببندش.</li>
              <li>هدفون بلوتوثی وصل است؟ یک بار قطعش کن و دوباره امتحان کن.</li>
            </ul>
            <div className="flex gap-2">
              <Button variant="soft" onClick={() => { live.current?.close(); live.current = null; setMicDead(false); void start() }}>وصل شدن دوباره</Button>
              <Button variant="soft" onClick={() => { live.current?.close(); setClassic(true) }}>حالت معمولی</Button>
            </div>
          </Card>
        )}
        {state === 'connecting' && !turns.length && <div className="flex justify-end"><div className="rounded-3xl bg-white/7 px-4"><TypingDots /></div></div>}
        {(state === 'closed' || needTap) && (
          <Card className="space-y-3 text-center">
            <p className="text-sm leading-7 text-slate-300">{needTap ? 'برای شروع مکالمه زنده روی دکمه بزن.' : 'اتصال به Gemini قطع شد. VPN را چک کن و دوباره وصل شو.'}</p>
            <div className="flex justify-center gap-2">
              <Button onClick={() => void start()}>{needTap ? 'شروع مکالمه' : 'وصل شدن دوباره'}</Button>
              <Button variant="soft" onClick={() => { live.current?.close(); setClassic(true) }}>حالت معمولی</Button>
            </div>
          </Card>
        )}
      </div>

      <div className="border-t border-white/5 bg-ink-900/70 px-4 pt-2 backdrop-blur-xl safe-bottom">
        <div className="flex min-h-6 items-center justify-between px-1">
          <p className="text-xs text-slate-400">{status}</p>
          <div className="flex items-center gap-3">
            {state === 'speaking' && <button className="text-xs text-slate-400" onClick={() => live.current?.interrupt()}>قطع صدا</button>}
            <button className="text-xs" onClick={toggleMute}><Pill tone={muted ? 'coral' : 'slate'}>{muted ? '🔇 میکروفون خاموش' : '🎙️ میکروفون روشن'}</Pill></button>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4">
          <p className="w-24 text-center text-xs leading-5 text-slate-400">{muted ? 'برای روشن کردن میکروفون بزن' : state === 'speaking' ? 'برای قطع حرف Emma بزن' : 'فقط حرف بزن؛ دکمه لازم نیست'}</p>
          <div className="-my-5">
            <MicOrb size={76}
              active={!muted && (state === 'listening' || state === 'speaking')}
              busy={state === 'connecting'}
              level={level}
              onClick={orbTap} />
          </div>
          <div className="w-24" />
        </div>
        <form className="flex gap-2 pb-2" onSubmit={e => { e.preventDefault(); if (text.trim() && live.current) { typing.current = true; live.current.sendText(text.trim()); setText('') } }}>
          <input value={text} onChange={e => setText(e.target.value)} dir="ltr" placeholder="Or type here…"
            className="en flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-mint/50" />
          <Button type="submit" variant="soft" className="!px-4" disabled={!text.trim() || state !== 'listening' && state !== 'speaking'}>ارسال</Button>
        </form>
      </div>
    </div>
  )
}

/**
 * In-conversation feedback becomes review cards: corrected sentences, words to pronounce, and natural phrases.
 * Mispronounced words also count toward the pronunciation error profile, so Emma listens for them next time.
 * Grammar is not counted here: the session report counts it from the word-for-word transcript.
 */
function saveLiveFeedback(tips: LiveFeedback[], source: string) {
  for (const f of tips) {
    f.grammar.forEach(g => addCard({ kind: 'error', front: g.correct, back: `${g.whyFa}\n✗ ${g.said}`, source }))
    f.pronunciation.forEach(p => addCard({ kind: 'pron', front: p.word, back: p.tipFa, source }))
    f.natural.forEach(n => addCard({ kind: 'phrase', front: n.natural, back: n.noteFa || 'جملهٔ طبیعی‌تر', example: n.said ? `instead of: ${n.said}` : undefined, source }))
  }
  const pron = tips.flatMap(f => f.pronunciation)
  if (!pron.length) return
  setState(s => {
    const st = s.errors.pronunciation ?? { category: 'pronunciation', labelFa: 'تلفظ', count: 0, lastSeen: '', examples: [] }
    st.count += pron.length
    st.lastSeen = new Date().toISOString()
    st.examples = [...pron.map(p => ({ wrong: p.soundedLike || p.word, right: p.word })), ...st.examples].slice(0, 5)
    s.errors.pronunciation = st
  })
}
