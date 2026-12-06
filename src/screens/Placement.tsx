import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Bar, Button, Card, En, IconBtn, MicOrb, Page, Pill, Ring, SpeakerIcon, faNum, toast } from '../components/ui'
import { GRAMMAR, LISTENING, SPEAKING_PROMPT, VOCAB, bandFromLevelNum, grammarLevel, listeningLevel, numLevel, vocabLevel } from '../data/placement'
import { chat, hasAi, parseJson, transcribe, aiErrorFa } from '../lib/ai'
import { speakingRatingMessages } from '../lib/prompts'
import { browserSttSupported, listen, micErrorFa, record, speak, stopSpeaking, type Listener, type Recording } from '../lib/speech'
import { setState, getState } from '../lib/store'
import type { Level, Placement as P } from '../lib/types'
import { useNav } from '../nav'

type Stage = 'intro' | 'vocab' | 'grammar' | 'listening' | 'speaking' | 'scoring' | 'result'
const ORDER: Stage[] = ['vocab', 'grammar', 'listening', 'speaking']
const STAGE_FA: Record<string, string> = { vocab: 'واژگان', grammar: 'گرامر', listening: 'شنیداری', speaking: 'صحبت' }

export default function Placement() {
  const nav = useNav()
  const [stage, setStage] = useState<Stage>('intro')
  const [vi, setVi] = useState(0)
  const [vocabAns, setVocabAns] = useState<boolean[]>([])
  const [gi, setGi] = useState(0)
  const [gAns, setGAns] = useState<boolean[]>([])
  const [li, setLi] = useState(0)
  const [lAns, setLAns] = useState<boolean[]>([])
  const [result, setResult] = useState<P | null>(null)

  const progress = stage === 'vocab' ? vi / VOCAB.length : stage === 'grammar' ? gi / GRAMMAR.length : stage === 'listening' ? li / LISTENING.length : 0
  const stepIdx = ORDER.indexOf(stage as Stage)

  const finish = async (speaking: { text: string; seconds: number } | null) => {
    setStage('scoring')
    const real = VOCAB.map((v, i) => ({ v, ok: vocabAns[i] }))
    const wordsPct = real.filter(x => x.v.real).filter(x => x.ok).length / VOCAB.filter(v => v.real).length
    const nonPct = real.filter(x => !x.v.real).filter(x => x.ok).length / VOCAB.filter(v => !v.real).length
    const vocabPct = Math.round(((wordsPct + nonPct) / 2) * 100)
    const gPct = Math.round((gAns.filter(Boolean).length / GRAMMAR.length) * 100)
    const lPct = Math.round((lAns.filter(Boolean).length / LISTENING.length) * 100)
    const parts: [number, number][] = [[vocabLevel(vocabPct), 1], [grammarLevel(gAns), 1.2], [listeningLevel(lAns), 1]]
    let speakingRes: P['speaking']
    if (speaking && speaking.text.trim()) {
      if (hasAi()) {
        try {
          const r = parseJson<{ cefr: Level; band: number; fc: number; lr: number; gra: number; p: number; notesFa: string }>(
            await chat(speakingRatingMessages(SPEAKING_PROMPT, speaking.text, speaking.seconds), { json: true, temperature: 0.2 }))
          speakingRes = { ...r, byAi: true }
        } catch (e) { toast(aiErrorFa(e)) }
      }
      if (!speakingRes) {
        const w = speaking.text.split(/\s+/).filter(Boolean)
        const wpm = (w.length / Math.max(10, speaking.seconds)) * 60
        const uniq = new Set(w.map(x => x.toLowerCase())).size / Math.max(1, w.length)
        const avgLen = w.reduce((a, x) => a + x.length, 0) / Math.max(1, w.length)
        let n = w.length < 15 ? 2 : wpm < 60 ? 2.5 : wpm < 90 ? 3 : wpm < 120 ? 3.5 : 4
        if (avgLen > 4.6 && uniq > 0.6 && w.length > 40) n += 0.5
        const lvl = numLevel(n)
        const b = bandFromLevelNum(n)
        speakingRes = { cefr: lvl, band: b, fc: b, lr: b, gra: b, p: b, byAi: false, notesFa: `حدود ${faNum(Math.round(wpm))} کلمه در دقیقه. این تخمین فقط از سرعت و تنوع کلمات است؛ با کلید API ارزیابی دقیق‌تر می‌شود.` }
      }
      const sNum = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(speakingRes.cefr) + 1
      parts.push([sNum, 1.5])
    }
    const avg = parts.reduce((a, [l, w]) => a + l * w, 0) / parts.reduce((a, [, w]) => a + w, 0)
    const res: P = { date: new Date().toISOString(), cefr: numLevel(avg), ielts: bandFromLevelNum(avg), vocabPct, grammarPct: gPct, listeningPct: lPct, speaking: speakingRes }
    setState(s => { s.placement = res })
    setResult(res)
    setStage('result')
  }

  return (
    <Page
      title={stage === 'result' ? 'نتیجه تعیین سطح' : 'تست تعیین سطح'}
      subtitle={ORDER.includes(stage) ? `بخش ${faNum(stepIdx + 1)} از ۴ · ${STAGE_FA[stage]}` : undefined}
      action={stage !== 'scoring' && <Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => { stopSpeaking(); nav.close() }}>{stage === 'result' ? 'تمام' : 'خروج'}</Button>}
    >
      {ORDER.includes(stage) && (
        <div className="mb-5 flex gap-1.5">
          {ORDER.map((s, i) => (
            <div key={s} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/8">
              <motion.div className="h-full bg-gradient-to-l from-mint to-violet" animate={{ width: i < stepIdx ? '100%' : i === stepIdx ? `${progress * 100}%` : '0%' }} />
            </div>
          ))}
        </div>
      )}
      <AnimatePresence mode="wait">
        {stage === 'intro' && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Card>
              <p className="leading-8 text-slate-200">چهار بخش کوتاه داریم. حدس نزن؛ «نمی‌دانم» هم جواب درستی برای سنجش است.</p>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                <li>🧠 <b>واژگان (۳ دقیقه):</b> کلمه را می‌شناسی یا ساختگی است؟ روش LexTALE.</li>
                <li>✍️ <b>گرامر (۴ دقیقه):</b> ۱۸ سؤال از A2 تا C1.</li>
                <li>🎧 <b>شنیداری (۲ دقیقه):</b> ۶ جمله با لهجه آمریکایی.</li>
                <li>🎙️ <b>صحبت (۱ دقیقه):</b> به یک سؤال پارت ۱ آیلتس جواب بده.</li>
              </ul>
              {!hasAi() && <p className="mt-4 rounded-2xl bg-amber/10 p-3 text-sm leading-7 text-amber">کلید API وارد نشده. بخش صحبت با روش ساده‌تر سنجیده می‌شود؛ بعداً می‌توانی تست را تکرار کنی.</p>}
              <Button className="mt-6 w-full" onClick={() => setStage('vocab')}>شروع</Button>
            </Card>
          </motion.div>
        )}

        {stage === 'vocab' && (
          <motion.div key={'v' + vi} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.18 }}>
            <Card className="py-14 text-center">
              <p className="text-sm text-slate-400">این کلمه انگلیسی واقعی است؟</p>
              <p className="en mt-6 text-4xl font-bold tracking-tight">{VOCAB[vi].w}</p>
            </Card>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[{ yes: false, fa: 'نه / نمی‌شناسم' }, { yes: true, fa: 'بله، می‌شناسم' }].map(b => (
                <Button key={String(b.yes)} variant={b.yes ? 'primary' : 'soft'} className="py-5"
                  onClick={() => {
                    const ans = [...vocabAns, b.yes === VOCAB[vi].real]
                    setVocabAns(ans)
                    if (vi + 1 < VOCAB.length) setVi(vi + 1); else setStage('grammar')
                  }}>{b.fa}</Button>
              ))}
            </div>
          </motion.div>
        )}

        {stage === 'grammar' && (
          <motion.div key={'g' + gi} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.2 }}>
            <Card>
              <p className="en text-xl font-semibold leading-9">{GRAMMAR[gi].q}</p>
            </Card>
            <div className="mt-4 grid gap-3">
              {GRAMMAR[gi].options.map((o, k) => (
                <motion.button key={k} whileTap={{ scale: 0.97 }}
                  className="glass en rounded-2xl px-5 py-4 text-left text-lg"
                  onClick={() => {
                    setGAns([...gAns, k === GRAMMAR[gi].answer])
                    if (gi + 1 < GRAMMAR.length) setGi(gi + 1); else setStage('listening')
                  }}>{o}</motion.button>
              ))}
              <Button variant="ghost" onClick={() => { setGAns([...gAns, false]); if (gi + 1 < GRAMMAR.length) setGi(gi + 1); else setStage('listening') }}>نمی‌دانم</Button>
            </div>
          </motion.div>
        )}

        {stage === 'listening' && <Listening key={'l' + li} i={li} onAnswer={ok => { setLAns([...lAns, ok]); if (li + 1 < LISTENING.length) setLi(li + 1); else setStage('speaking') }} />}

        {stage === 'speaking' && <Speaking key="sp" onDone={finish} />}

        {stage === 'scoring' && (
          <motion.div key="sc" className="grid place-items-center py-24" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div className="h-16 w-16 rounded-full border-4 border-white/10 border-t-mint" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} />
            <p className="mt-6 text-slate-300">در حال محاسبه سطح...</p>
          </motion.div>
        )}

        {stage === 'result' && result && <Result r={result} />}
      </AnimatePresence>
    </Page>
  )
}

function Listening({ i, onAnswer }: { i: number; onAnswer: (ok: boolean) => void }) {
  const it = LISTENING[i]
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const play = async () => { setPlaying(true); setPlays(p => p + 1); await speak(it.audio); setPlaying(false) }
  useEffect(() => { const t = setTimeout(play, 400); return () => { clearTimeout(t); stopSpeaking() } }, []) // eslint-disable-line
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      <Card className="flex flex-col items-center py-10 text-center">
        <motion.button whileTap={{ scale: 0.92 }} disabled={plays >= 2 || playing} onClick={play}
          className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-sky to-violet text-ink-950 disabled:opacity-60">
          <motion.span animate={playing ? { scale: [1, 1.15, 1] } : {}} transition={{ repeat: Infinity, duration: 0.8 }}>
            <SpeakerIcon className="h-10 w-10" />
          </motion.span>
        </motion.button>
        <p className="mt-4 text-sm text-slate-400">{plays >= 2 ? 'دو بار گوش دادی' : 'حداکثر دو بار می‌توانی گوش بدهی'}</p>
        <p className="en mt-6 text-xl font-semibold">{it.q}</p>
      </Card>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {it.options.map((o, k) => (
          <motion.button key={k} whileTap={{ scale: 0.96 }} className="glass en rounded-2xl px-4 py-4 text-lg"
            onClick={() => { stopSpeaking(); onAnswer(k === it.answer) }}>{o}</motion.button>
        ))}
      </div>
    </motion.div>
  )
}

function Speaking({ onDone }: { onDone: (r: { text: string; seconds: number } | null) => void }) {
  const [state, setS] = useState<'idle' | 'rec' | 'busy'>('idle')
  const [secs, setSecs] = useState(0)
  const [partial, setPartial] = useState('')
  const [level, setLevel] = useState(0)
  const recRef = useRef<Recording | null>(null)
  const lisRef = useRef<Listener | null>(null)
  const start0 = useRef(0)

  useEffect(() => {
    if (state !== 'rec') return
    const id = setInterval(() => {
      const s = Math.round((Date.now() - start0.current) / 1000)
      setSecs(s)
      setLevel(recRef.current?.level() ?? 0)
      if (s >= 60) stop()
    }, 120)
    return () => clearInterval(id)
  }, [state]) // eslint-disable-line

  const start = async () => {
    try {
      recRef.current = await record()
      const useBrowser = browserSttSupported() && !(getState().settings.preferAiStt && hasAi())
      if (useBrowser) lisRef.current = listen(setPartial)
      start0.current = Date.now()
      setS('rec')
    } catch (e) { toast(micErrorFa(e)) }
  }
  const stop = async () => {
    setS('busy')
    const seconds = Math.max(1, Math.round((Date.now() - start0.current) / 1000))
    const blob = await recRef.current?.stop()
    let text = ''
    if (lisRef.current) { lisRef.current.stop(); try { text = (await lisRef.current.result).text } catch { /* */ } }
    if ((!text || getState().settings.preferAiStt) && blob && hasAi() && getState().settings.sttModel) {
      try { text = await transcribe(blob) } catch (e) { toast(aiErrorFa(e)) }
    }
    onDone({ text: text || partial, seconds })
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Card>
        <div className="flex items-start justify-between gap-3">
          <p className="en text-lg font-semibold leading-8">{SPEAKING_PROMPT}</p>
          <IconBtn label="شنیدن سؤال" onClick={() => speak(SPEAKING_PROMPT)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
        </div>
        <p className="mt-3 text-sm text-slate-400">تا ۶۰ ثانیه صحبت کن. کامل و با جزئیات جواب بده.</p>
      </Card>
      <div className="mt-6 flex flex-col items-center">
        <MicOrb active={state === 'rec'} busy={state === 'busy'} level={level} onClick={state === 'rec' ? stop : start}
          label={state === 'rec' ? `${faNum(secs)} ثانیه · برای پایان بزن` : state === 'busy' ? 'در حال پردازش...' : 'برای شروع بزن'} />
        {partial && <p className="en mt-2 max-w-md text-center text-slate-300">{partial}</p>}
      </div>
      <div className="mt-6 text-center">
        <Button variant="ghost" onClick={() => onDone(null)} disabled={state !== 'idle'}>رد کردن این بخش</Button>
      </div>
    </motion.div>
  )
}

function Result({ r }: { r: P }) {
  const nav = useNav()
  const goal = getState().profile?.goalBand ?? 7
  const rows = [
    { fa: 'واژگان', v: r.vocabPct },
    { fa: 'گرامر', v: r.grammarPct },
    { fa: 'شنیداری', v: r.listeningPct },
  ]
  return (
    <motion.div key="res" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="flex flex-col items-center py-8 text-center">
        <Ring value={r.ielts / 9} size={150} stroke={12}>
          <div>
            <motion.p className="en text-5xl font-extrabold" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4, type: 'spring' }}>{r.cefr}</motion.p>
            <p className="text-xs text-slate-400">سطح CEFR</p>
          </div>
        </Ring>
        <p className="mt-5 text-lg">آیلتس تخمینی: <b className="text-mint">{faNum(r.ielts)}</b> · هدف: {faNum(goal)}</p>
        <p className="mt-2 text-sm text-slate-400">فاصله تا هدف: {faNum(Math.max(0, goal - r.ielts))} نمره</p>
      </Card>
      <Card className="mt-4 space-y-4">
        {rows.map(x => (
          <div key={x.fa}>
            <div className="mb-1.5 flex justify-between text-sm"><span>{x.fa}</span><span className="text-slate-400">{faNum(x.v)}٪</span></div>
            <Bar value={x.v / 100} />
          </div>
        ))}
        {r.speaking && (
          <div className="rounded-2xl bg-white/5 p-4">
            <div className="flex items-center justify-between"><b>صحبت</b><Pill tone={r.speaking.byAi ? 'violet' : 'slate'}>{r.speaking.byAi ? 'ارزیابی هوش مصنوعی' : 'تخمین ساده'}</Pill></div>
            <p className="mt-2 text-sm">سطح <En>{r.speaking.cefr}</En> · باند {faNum(r.speaking.band)}</p>
            <p className="mt-2 text-sm leading-7 text-slate-300">{r.speaking.notesFa}</p>
          </div>
        )}
      </Card>
      <p className="mt-4 px-2 text-xs leading-6 text-slate-500">این نتیجه تخمین است، نه نمره رسمی. هر ماه تست را تکرار کن تا پیشرفتت را ببینی.</p>
      <Button className="mt-4 w-full" onClick={() => { nav.close(); nav.setTab('today') }}>برو به برنامه امروز</Button>
    </motion.div>
  )
}
