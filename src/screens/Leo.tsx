import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Card, IconBtn, MicOrb, Page, Pill, SpeakerIcon, faNum, toast } from '../components/ui'
import { aiErrorFa, hasAi } from '../lib/ai'
import { hasFix, judgeTeaching, leoLesson, whyOptions, type LeoTask } from '../lib/drills'
import { Rating, addCard, dueCards, review } from '../lib/srs'
import { bestVoice, speak, stopSpeaking, usVoices } from '../lib/speech'
import { bumpDay, getState, setState, todayKey, uid } from '../lib/store'
import { useCapture } from '../lib/useCapture'
import { useNav } from '../nav'

type Mood = 'talk' | 'puzzled' | 'happy'
type Msg = { id: string; who: 'leo' | 'me'; text: string }

const MALE = /Guy|Andrew|Brian|Christopher|Eric|Roger|Steffan|Alex|Aaron|Fred|Tom|\bMale\b|iol|iom|tpd/i
const leoVoice = () => usVoices().find(v => MALE.test(v.name) && !/female/i.test(v.name)) ?? bestVoice()
const leoSays = (text: string) => speak(text, { voice: leoVoice(), rate: 0.95 })

// Learning by teaching: finding a mistake, fixing it and giving the reason, out loud, to someone who really does not get it yet.
export default function Leo() {
  const nav = useNav()
  const [started, setStarted] = useState(false)
  const [lessonNo, setLessonNo] = useState(0)
  const [ai, setAi] = useState(hasAi)
  const tasks = useMemo(() => leoLesson(getState(), hasAi()), [lessonNo]) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0)
  const [points, setPoints] = useState<number[]>([])
  const t0 = useRef(Date.now())
  const max = tasks.length * 2
  const sum = points.reduce((a, b) => a + b, 0)

  const finishTask = (t: LeoTask, p: number) => {
    setPoints(x => [...x, p])
    const own = t.cardId && getState().cards.find(c => c.id === t.cardId)
    if (own) { if (p === 0) review(own.id, Rating.Again); else if (dueCards([own]).length) review(own.id, Rating.Good) }
    else if (p === 0) addCard({ kind: 'error', front: t.pairs[0].right, back: `${t.ruleFa}\n✗ ${t.pairs[0].wrong}`, source: 'drill:leo' })
  }
  const next = () => {
    if (i + 1 >= tasks.length) {
      bumpDay({ minutes: Math.min(20, Math.max(1, (Date.now() - t0.current) / 60000)) })
      setState(s => { s.leo = [...(s.leo ?? []), { date: todayKey(), points: sum, max }].slice(-200) })
    }
    setI(i + 1)
    window.scrollTo({ top: 0 })
  }
  const begin = () => { setStarted(true); setI(0); setPoints([]); t0.current = Date.now() }

  return (
    <Page title="شاگردت را درست کن" subtitle="لئو تازه انگلیسی را شروع کرده و معلمش تویی"
      action={<Button variant="soft" className="shrink-0 !px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      {!started ? (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-3xl bg-[#0b6b52]"><LeoFace mood="talk" board="I am agree." className="mx-auto max-w-sm" /></div>
          <Card className="leading-8">
            <p>لئو پنج جمله می‌گوید و هر کدام یک غلط دارد. جملهٔ درست را بلند بگو و بعد دلیلش را ساده توضیح بده، انگلیسی یا فارسی. اگر نفهمد، دوباره غلط می‌گوید.</p>
            {!ai && <p className="mt-3 text-sm leading-7 text-slate-400">چون کلید هوش مصنوعی وارد نشده، دلیل را از بین سه گزینه انتخاب می‌کنی. با کلید Gemini می‌توانی دلیل را با حرف خودت بگویی.</p>}
          </Card>
          <Button className="w-full" onClick={begin}>شروع درس</Button>
        </div>
      ) : i < tasks.length ? (
        <>
          <div className="mb-4 flex gap-1.5" aria-label={`جملهٔ ${faNum(i + 1)} از ${faNum(tasks.length)}`}>{tasks.map((t, k) => <span key={t.key} className={`h-1.5 flex-1 rounded-full ${points[k] === undefined ? (k === i ? 'bg-white/40' : 'bg-white/10') : ['bg-coral', 'bg-amber', 'bg-mint'][points[k]]}`} />)}</div>
          <Exercise key={lessonNo + tasks[i].key} task={tasks[i]} ai={ai} onAiDown={() => setAi(false)} onDone={p => finishTask(tasks[i], p)} onNext={next} last={i + 1 === tasks.length} />
        </>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="overflow-hidden rounded-3xl bg-[#0b6b52]"><LeoFace mood={sum >= max / 2 ? 'happy' : 'puzzled'} board={sum >= max / 2 ? 'Thank you!' : 'Next time!'} className="mx-auto max-w-sm" /></div>
          <Card className="text-center">
            <p className="text-3xl font-extrabold">{faNum(sum)} از {faNum(max)}</p>
            <p className="mt-2 text-sm leading-7 text-slate-400">هر جمله دو امتیاز دارد: یکی برای شکل درست و یکی برای دلیلش.</p>
          </Card>
          <Card>
            <p className="mb-3 font-extrabold">چیزهایی که به لئو یاد دادی</p>
            <ul className="space-y-4">{tasks.map((t, k) => (
              <li key={t.key} className="flex items-start gap-3">
                <span aria-label={`${faNum(points[k])} امتیاز`} className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${['bg-coral', 'bg-amber', 'bg-mint'][points[k]]}`} />
                <span className="min-w-0 flex-1"><span dir="ltr" className="en block text-left font-semibold">{t.pairs[0].right}</span><span className="mt-0.5 block text-sm leading-6 text-slate-300">{t.ruleFa}</span></span>
              </li>))}
            </ul>
            {points.includes(0) && <p className="mt-4 text-sm leading-6 text-slate-400">جمله‌های قرمز در کارت‌های مرورت هستند.</p>}
          </Card>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="soft" onClick={() => { setAi(hasAi()); setLessonNo(n => n + 1); begin() }}>درس بعدی</Button>
            <Button onClick={() => nav.close()}>تمام</Button>
          </div>
        </motion.div>
      )}
    </Page>
  )
}

function Exercise({ task, ai, onAiDown, onDone, onNext, last }: { task: LeoTask; ai: boolean; onAiDown: () => void; onDone: (p: number) => void; onNext: () => void; last: boolean }) {
  const own = task.cat === 'own'
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 'first', who: 'leo', text: task.pairs[0].wrong }])
  const [pairIx, setPairIx] = useState(0)
  const [misses, setMisses] = useState(0)
  const [step, setStep] = useState<'fix' | 'why' | 'pick' | 'done'>('fix')
  const [busy, setBusy] = useState(false)
  const [mood, setMood] = useState<Mood>('talk')
  const [text, setText] = useState('')
  const options = useMemo(() => whyOptions(task), [task])
  const alive = useRef(true)
  const pair = task.pairs[pairIx]

  useEffect(() => { alive.current = true; void leoSays(task.pairs[0].wrong); return () => { alive.current = false; stopSpeaking() } }, [task])

  // Keep the newest line and the controls in view as the conversation grows.
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { if (msgs.length > 1) end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [msgs.length, step])

  const add = (who: Msg['who'], t: string) => setMsgs(m => [...m, { id: uid(), who, text: t }])
  const leo = (t: string, m: Mood) => { add('leo', t); setMood(m); void leoSays(t) }

  const finish = (p: number, line: string) => { leo(line, p ? 'happy' : 'puzzled'); setStep('done'); onDone(p) }
  /** Leo shows he learned the rule by using it in the sentence the learner has not heard yet. */
  const success = (p: number, line = '') => {
    const other = task.pairs[1 - pairIx]
    finish(p, `${line || 'Oh, I get it now!'}${other ? ` So I can also say: ${other.right}` : ''}`)
  }

  const submit = async (raw: string) => {
    const said = raw.trim()
    if (!said || busy || step === 'done' || step === 'pick') return
    stopSpeaking()
    add('me', said); setText('')
    let fixed = step === 'why' || hasFix(said, pair)
    let explained: boolean | null = null
    let line = ''
    if (ai) {
      setBusy(true)
      try {
        const v = await judgeTeaching(task, pair, said, step === 'why')
        fixed ||= v.fixed
        explained = v.explained
        line = v.leo
      } catch (e) { toast(aiErrorFa(e)); if (alive.current) onAiDown() }
      if (!alive.current) return
      setBusy(false)
    }
    if (!fixed) {
      if (misses >= 1) return finish(0, 'Hmm, I still don\'t get it. Can we look at the answer together?')
      setMisses(1)
      const nextIx = task.pairs.length > 1 ? 1 - pairIx : pairIx
      setPairIx(nextIx)
      return leo(`Hmm, I'm not sure I understand. Then how about this one: ${task.pairs[nextIx].wrong}`, 'puzzled')
    }
    if (explained) return success(2, line)
    if (explained === null) { leo('Oh, OK! But why?', 'puzzled'); return setStep('pick') }
    if (step === 'why') return success(1, 'OK, I\'ll remember that.')
    setStep('why')
    leo('Oh, OK! But why?', 'puzzled')
  }
  const pick = (o: string) => {
    add('me', o)
    if (o === task.ruleFa) success(2)
    else success(1, 'OK, I\'ll remember that.')
  }

  const cap = useCapture(40, ({ text: t }) => { if (t.trim()) void submit(t); else toast('چیزی نشنیدم. دوباره بگو یا بنویس.') })
  const rec = cap.state === 'rec'

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-3xl bg-[#0b6b52]"><LeoFace mood={busy ? 'puzzled' : mood} board={step !== 'done' ? '?' : mood === 'happy' ? 'OK!' : ''} className="mx-auto max-h-44" /></div>
      {own && <Pill tone="coral">این یکی از غلط‌های خودت است</Pill>}
      <div className="space-y-2.5" aria-live="polite">
        {msgs.map(m => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex items-center gap-2 ${m.who === 'leo' ? 'flex-row-reverse' : ''}`}>
            <p dir="auto" className={`max-w-[82%] rounded-2xl px-4 py-3 leading-7 ${m.who === 'leo' ? 'en bg-white/10 text-lg font-semibold' : 'bg-mint/15 text-mint-soft'}`}>{m.text}</p>
            {m.who === 'leo' && <IconBtn label="دوباره بشنو" onClick={() => leoSays(m.text)}><SpeakerIcon className="h-5 w-5" /></IconBtn>}
          </motion.div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {step === 'done' ? (
          <motion.div key="done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <Card className="border-mint/40">
              <p className="text-sm text-slate-400">جواب درست</p>
              {task.pairs.map(p => <p key={p.right} dir="ltr" className="en mt-1 text-left text-lg font-semibold text-mint">{p.right}</p>)}
              <p className="mt-3 leading-7">{task.ruleFa}</p>
            </Card>
            <Button className="w-full" onClick={onNext}>{last ? 'نتیجهٔ درس' : 'جملهٔ بعدی'}</Button>
          </motion.div>
        ) : step === 'pick' ? (
          <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2.5">
            <p className="px-1 text-sm font-bold text-slate-400">دلیل درست کدام است؟</p>
            {options.map(o => <button key={o} onClick={() => pick(o)} className="glass w-full rounded-2xl p-4 text-right leading-7">{o}</button>)}
          </motion.div>
        ) : (
          <motion.div key="say" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <div className="flex flex-col items-center">
              <MicOrb size={84} active={rec} busy={busy || cap.state === 'busy'} level={cap.level} onClick={() => { if (rec) void cap.stop(); else { stopSpeaking(); void cap.start() } }}
                label={rec ? 'گوش می‌دهم. تمام شد بزن.' : busy || cap.state === 'busy' ? 'لئو دارد فکر می‌کند' : step === 'why' ? 'به لئو بگو چرا' : ai ? 'جملهٔ درست را بگو، بعد دلیلش را' : 'جملهٔ درست را کامل بگو'} />
              {cap.partial && rec && <p dir="ltr" className="en text-center text-sm leading-6 text-slate-300">{cap.partial}</p>}
            </div>
            <form className="flex gap-2" onSubmit={e => { e.preventDefault(); void submit(text) }}>
              <input dir="auto" value={text} onChange={e => setText(e.target.value)} disabled={busy || rec} aria-label="جواب نوشتاری" placeholder="یا بنویس"
                autoCapitalize="off" autoCorrect="off" spellCheck={false}
                className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-base outline-none focus:border-mint/50" />
              <Button type="submit" variant="soft" className="!px-4 text-sm" disabled={!text.trim() || busy || rec}>بگو</Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <div ref={end} className="scroll-mb-6" />
    </div>
  )
}

function LeoFace({ mood, board, className = '' }: { mood: Mood; board: string; className?: string }) {
  return (
    <svg viewBox="0 0 320 150" className={`block w-full ${className}`} role="img" aria-label={{ talk: 'لئو', puzzled: 'لئو گیج شده', happy: 'لئو فهمید' }[mood]}>
      <rect x="18" y="16" width="168" height="92" rx="5" fill="#073f35" stroke="#f3d29b" strokeWidth="7" />
      <text direction="ltr" x="102" y="70" textAnchor="middle" fill="#fff" fontSize={board.length > 2 ? 23 : 46} fontWeight="600" fontFamily="Inter Variable, sans-serif">{board}</text>
      <path d="M40 112h22v5H40zM74 112h12v5H74z" fill="#fff" opacity=".8" />
      <motion.g animate={{ rotate: mood === 'puzzled' ? -7 : 0, y: mood === 'happy' ? [0, -7, 0] : 0 }} transition={{ duration: 0.45 }} style={{ transformOrigin: '248px 96px' }}>
        <path d="M200 152q0-46 48-46t48 46z" fill="#fbbf24" /><path d="M272 113q24 9 24 39h-18z" fill="#d99a06" />
        <rect x="239" y="92" width="18" height="20" rx="6" fill="#d99a74" />
        <circle cx="248" cy="70" r="32" fill="#f3c19c" />
        <path d="M213 68q-5-43 35-43t35 43q-9-22-28-18-25 3-42 18z" fill="#a5502a" /><path d="M236 28q4-14 15-12-4 7 3 11z" fill="#a5502a" />
        <circle cx="236" cy="71" r="3.500" fill="#3b2219" /><circle cx="260" cy="71" r="3.500" fill="#3b2219" />
        <path d={mood === 'puzzled' ? 'M228 60l13 3M254 58q7-4 13 1' : 'M228 60q7-4 13 0M254 60q7-4 13 0'} stroke="#7a3a1d" strokeWidth="3" strokeLinecap="round" fill="none" />
        {mood === 'happy' ? <path d="M235 82q13 16 26 0z" fill="#fff" stroke="#8d3f2e" strokeWidth="2.500" strokeLinejoin="round" />
          : <path d={mood === 'puzzled' ? 'M240 88q8-6 17-1' : 'M239 85q9 8 18 0'} stroke="#8d3f2e" strokeWidth="3" strokeLinecap="round" fill="none" />}
      </motion.g>
    </svg>
  )
}
