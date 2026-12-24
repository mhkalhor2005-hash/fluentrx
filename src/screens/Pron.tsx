import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Card, IconBtn, MicIcon, Page, Pill, SpeakerIcon, faNum, toast } from '../components/ui'
import { CLUSTERS, PAIRS, SHADOW, STRESS, type ShadowLine } from '../data/pron'
import { bestOf, type WordResult } from '../lib/score'
import { apiSttPreferred, listen, micErrorFa, record, speak, usVoices, type Listener, type Recording } from '../lib/speech'
import { aiErrorFa, hasStt, transcribe } from '../lib/ai'
import { bumpDay, setState, trackNow, useApp } from '../lib/store'
import { useNav } from '../nav'

type Tab = 'pairs' | 'stress' | 'clusters' | 'shadow'
const TABS: { id: Tab; fa: string }[] = [
  { id: 'shadow', fa: 'شدوینگ' },
  { id: 'pairs', fa: 'جفت‌کلمه' },
  { id: 'stress', fa: 'تکیه' },
  { id: 'clusters', fa: 'خوشه صامت' },
]

export default function Pron() {
  const [tab, setTab] = useState<Tab>('shadow')
  const nav = useNav()
  return (
    <Page title="تلفظ" subtitle="اول درست شنیدن، بعد درست گفتن. حداقل ۸ هفته پیوسته."
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      <div className="glass mb-5 flex rounded-2xl p-1">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className="relative flex-1 py-2.5 text-sm font-bold">
            {tab === t.id && <motion.span layoutId="prontab" className="absolute inset-0 rounded-xl bg-gradient-to-l from-mint/25 to-violet/25" />}
            <span className="relative">{t.fa}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {tab === 'pairs' && <Pairs />}
          {tab === 'stress' && <Stress />}
          {tab === 'clusters' && <Clusters />}
          {tab === 'shadow' && <Shadow />}
        </motion.div>
      </AnimatePresence>
    </Page>
  )
}

// Say a target and get a word-by-word check.
export function SayCheck({ target, compact = false, onScore }: { target: string; compact?: boolean; onScore?: (n: number) => void }) {
  const [state, setS] = useState<'idle' | 'rec' | 'busy'>('idle')
  const [res, setRes] = useState<{ words: WordResult[]; score: number; heard: string } | null>(null)
  const [mine, setMine] = useState<string | null>(null)
  const lis = useRef<Listener | null>(null)
  const rec = useRef<Recording | null>(null)
  useEffect(() => { setRes(null); setMine(null) }, [target])
  useEffect(() => () => { lis.current?.stop(); rec.current?.cancel() }, [])
  const apiStt = apiSttPreferred

  const start = async () => {
    try {
      rec.current = await record()
      if (!apiStt()) lis.current = listen(undefined, true)
      setS('rec')
    } catch (e) { toast(micErrorFa(e)) }
  }
  const stop = async () => {
    setS('busy')
    const blob = await rec.current?.stop().catch(() => undefined)
    if (blob) setMine(URL.createObjectURL(blob))
    let cands: string[] = []
    if (lis.current) {
      lis.current.stop()
      try { const r = await lis.current.result; cands = [r.text, ...r.alternatives] } catch (e) { toast(micErrorFa(e)) }
      lis.current = null
    }
    if ((!cands[0] || apiStt()) && blob && hasStt()) {
      try { cands = [await transcribe(blob)] } catch (e) { toast(aiErrorFa(e)) }
    }
    const b = bestOf(target, cands.filter(Boolean))
    setRes({ ...b, heard: cands[0] ?? '' })
    setS('idle')
    bumpDay({ pronTries: 1, minutes: 0.3 })
    setState(s => { s.pronScores[target] = Math.max(s.pronScores[target] ?? 0, b.score) })
    onScore?.(b.score)
  }

  return (
    <div className={compact ? '' : 'mt-4'}>
      <div className="flex items-center gap-3">
        <motion.button whileTap={{ scale: 0.92 }} onClick={state === 'rec' ? stop : start} disabled={state === 'busy'}
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-ink-950 ${state === 'rec' ? 'bg-coral' : 'bg-gradient-to-br from-mint to-violet'}`}>
          {state === 'busy' ? <motion.span className="h-6 w-6 rounded-full border-[3px] border-ink-950/30 border-t-ink-950" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} />
            : state === 'rec' ? <motion.span className="h-5 w-5 rounded bg-ink-950" animate={{ scale: [1, 0.8, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
            : <MicIcon className="h-7 w-7" />}
        </motion.button>
        <div className="flex-1 text-sm text-slate-400">
          {state === 'rec' ? 'بگو و بعد دوباره بزن' : res ? (
            <div className="flex items-center gap-2">
              <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} className={`text-2xl font-extrabold ${res.score >= 85 ? 'text-mint' : res.score >= 60 ? 'text-amber' : 'text-coral'}`}>{faNum(res.score)}٪</motion.span>
              <span>{res.score >= 85 ? 'عالی!' : res.score >= 60 ? 'خوب، یک بار دیگر' : 'دوباره، آرام‌تر'}</span>
            </div>
          ) : 'بزن و بلند بگو'}
        </div>
        {mine && <IconBtn label="شنیدن صدای خودم" onClick={() => new Audio(mine).play()}><span className="text-xs font-bold">من</span></IconBtn>}
      </div>
      {res && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} dir="ltr" className="en mt-3 flex flex-wrap gap-x-1.5 gap-y-1 text-left text-lg">
          {res.words.map((w, i) => (
            <motion.span key={i} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.03 }}
              className={w.ok ? 'text-mint' : 'text-coral underline decoration-wavy decoration-coral/60'}>{w.word}</motion.span>
          ))}
        </motion.p>
      )}
      {res?.heard && <p dir="ltr" className="en mt-1 text-left text-xs text-slate-500">heard: “{res.heard}”</p>}
    </div>
  )
}

function Pairs() {
  const [set, setSet] = useState(PAIRS[0])
  const [round, setRound] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const voices = useMemo(() => usVoices(), [])
  const q = useMemo(() => {
    const pair = set.pairs[Math.floor(Math.random() * set.pairs.length)]
    return { pair, ans: Math.random() < 0.5 ? 0 : 1 }
  }, [set, round])
  // High-variability: a different US voice each round when the device has several.
  const play = () => speak(q.pair[q.ans], { voice: voices.length ? voices[round % voices.length] : undefined, rate: 0.9, forceBrowser: true })
  useEffect(() => { setPick(null); const t = setTimeout(play, 350); return () => clearTimeout(t) }, [q]) // eslint-disable-line

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {PAIRS.map(p => (
          <button key={p.id} onClick={() => { setSet(p); setScore({ ok: 0, n: 0 }); setRound(r => r + 1) }}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold ${set.id === p.id ? 'border-mint bg-mint/15 text-mint' : 'border-white/10 bg-white/5'}`}>{p.titleFa}</button>
        ))}
      </div>
      <Card><p className="text-sm leading-7 text-slate-300">{set.tipFa}</p></Card>
      <Card className="text-center">
        <p className="text-sm text-slate-400">کدام را شنیدی؟ ({faNum(score.ok)} از {faNum(score.n)})</p>
        <motion.button whileTap={{ scale: 0.9 }} onClick={play} className="mx-auto mt-4 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-sky to-violet text-ink-950">
          <SpeakerIcon className="h-9 w-9" />
        </motion.button>
        <div className="mt-5 grid grid-cols-2 gap-3">
          {q.pair.map((w, k) => (
            <motion.button key={w} whileTap={{ scale: 0.95 }} disabled={pick !== null}
              animate={pick !== null ? { scale: k === q.ans ? 1.04 : 0.98 } : {}}
              onClick={() => { setPick(k); setScore(s => ({ ok: s.ok + (k === q.ans ? 1 : 0), n: s.n + 1 })); bumpDay({ pronTries: 1, minutes: 0.15 }) }}
              className={`en rounded-2xl border py-5 text-2xl font-bold ${pick === null ? 'border-white/10 bg-white/5' : k === q.ans ? 'border-mint bg-mint/15 text-mint' : pick === k ? 'border-coral bg-coral/15 text-coral' : 'border-white/10 bg-white/5 opacity-50'}`}>{w}</motion.button>
          ))}
        </div>
        {pick !== null && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-right">
            <p className="text-sm text-slate-400">حالا خودت بگو: <b dir="ltr" className="en text-white">{q.pair[q.ans]}</b></p>
            <SayCheck target={q.pair[q.ans]} />
            <Button className="mt-4 w-full" onClick={() => setRound(r => r + 1)}>بعدی</Button>
          </motion.div>
        )}
      </Card>
    </div>
  )
}

function Stress() {
  const track = useApp(trackNow)
  const list = useMemo(() => STRESS.filter(w => (w.track ?? 'daily') === track), [track])
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const w = list[i]
  return (
    <div className="space-y-4">
      <Card><p className="text-sm leading-7 text-slate-300">فارسی تکیه تقریباً ثابت دارد ولی انگلیسی نه. تکیه اشتباه بیشتر از یک صدای اشتباه فهم را خراب می‌کند. هجای پرتکیه را انتخاب کن.</p></Card>
      <Card className="text-center">
        <p className="text-sm text-slate-400">{w.fa} · {faNum(i + 1)} از {faNum(list.length)}</p>
        <div dir="ltr" className="mt-5 flex flex-wrap justify-center gap-2">
          {w.syl.map((s, k) => (
            <motion.button key={k} whileTap={{ scale: 0.92 }} disabled={pick !== null}
              onClick={() => { setPick(k); speak(w.word, { rate: 0.85 }); bumpDay({ pronTries: 1, minutes: 0.15 }) }}
              animate={pick !== null && k === w.stress ? { y: [0, -8, 0] } : {}}
              className={`en rounded-2xl border px-4 py-4 text-2xl ${pick === null ? 'border-white/10 bg-white/5' : k === w.stress ? 'border-mint bg-mint/15 font-extrabold uppercase text-mint' : pick === k ? 'border-coral bg-coral/10 text-coral' : 'border-white/10 bg-white/5 opacity-50'}`}>{s}</motion.button>
          ))}
        </div>
        {pick !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-5 text-right">
            <p className="text-center">{pick === w.stress ? '✓ درست' : 'تکیه روی هجای سبز است'}</p>
            <div className="mt-2 flex justify-center"><IconBtn label="شنیدن" onClick={() => speak(w.word, { rate: 0.85 })}><SpeakerIcon className="h-5 w-5" /></IconBtn></div>
            <SayCheck target={w.word} />
            <Button className="mt-4 w-full" onClick={() => { setPick(null); setI((i + 1) % list.length) }}>بعدی</Button>
          </motion.div>
        )}
      </Card>
    </div>
  )
}

function Clusters() {
  const scores = useApp(s => s.pronScores)
  return (
    <div className="space-y-3">
      <Card><p className="text-sm leading-7 text-slate-300">فارسی‌زبان‌ها معمولاً قبل یا وسط خوشه صامت یک «اِ» اضافه می‌کنند (اِسترانگ). این کلمه‌ها زیاد به کار می‌آیند.</p></Card>
      {CLUSTERS.map(c => (
        <Card key={c.word}>
          <div className="flex items-center justify-between">
            <div>
              <p className="en text-xl font-bold">{c.word}</p>
              <p className="mt-0.5 text-sm text-slate-400">{c.tipFa}</p>
            </div>
            <div className="flex items-center gap-2">
              {scores[c.word] !== undefined && <Pill tone={scores[c.word] >= 85 ? 'mint' : 'amber'}>{faNum(scores[c.word])}٪</Pill>}
              <IconBtn label="شنیدن" onClick={() => speak(c.word, { rate: 0.8 })}><SpeakerIcon className="h-5 w-5" /></IconBtn>
            </div>
          </div>
          <SayCheck target={c.word} />
        </Card>
      ))}
    </div>
  )
}

function Shadow() {
  const ielts = useApp(trackNow) === 'ielts'
  const [tag, setTag] = useState<ShadowLine['tag'] | 'all'>('all')
  const list = SHADOW.filter(s => (s.tag === 'ielts') === ielts && (tag === 'all' || s.tag === tag))
  const [i, setI] = useState(0)
  const line = list[i % list.length]
  const [rate, setRate] = useState(0.85)
  const [playing, setPlaying] = useState(false)
  const play = async (r = rate) => { setPlaying(true); await speak(line.text, { rate: r }); setPlaying(false) }
  return (
    <div className="space-y-4">
      <Card><p className="text-sm leading-7 text-slate-300">گوش بده، بعد هم‌زمان با صدا تکرار کن (ریتم و آهنگ را تقلید کن، نه فقط کلمه‌ها). بعد خودت تنها بگو و صدایت را با اصل مقایسه کن.</p></Card>
      {!ielts && <div className="flex gap-2">
        {([['all', 'همه'], ['pharmacy', 'داروسازی'], ['daily', 'روزمره']] as const).map(([k, fa]) => (
          <button key={k} onClick={() => { setTag(k); setI(0) }} className={`rounded-full border px-4 py-2 text-sm font-bold ${tag === k ? 'border-mint bg-mint/15 text-mint' : 'border-white/10 bg-white/5'}`}>{fa}</button>
        ))}
      </div>}
      <Card>
        <AnimatePresence mode="wait">
          <motion.div key={line.text} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}>
            <p dir="ltr" className="en text-left text-2xl font-semibold leading-10">{line.text}</p>
            <p className="mt-2 text-sm text-slate-400">{line.fa}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-5 flex items-center gap-2">
          <Button variant="soft" onClick={() => play()} disabled={playing}><SpeakerIcon className="h-5 w-5" /> پخش</Button>
          {[0.7, 0.85, 1].map(r => (
            <button key={r} onClick={() => { setRate(r); play(r) }} className={`rounded-xl border px-3 py-2 text-sm font-bold ${rate === r ? 'border-violet bg-violet/15 text-violet' : 'border-white/10'}`}>{faNum(r)}×</button>
          ))}
        </div>
        <SayCheck target={line.text} />
        <div className="mt-5 flex gap-2">
          <Button variant="soft" onClick={() => setI((i - 1 + list.length) % list.length)}>قبلی</Button>
          <Button className="flex-1" onClick={() => setI(i + 1)}>جمله بعد</Button>
        </div>
      </Card>
    </div>
  )
}
