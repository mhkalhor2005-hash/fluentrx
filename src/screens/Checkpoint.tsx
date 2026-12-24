import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { Button, Card, En, IconBtn, MicOrb, Page, Pill, Ring, SpeakerIcon, faNum, toast } from '../components/ui'
import { CUES as IELTS_CUES, DAILY_CUES } from '../data/practice'
import { aiErrorFa, chatReport, hasAi, parseJson } from '../lib/ai'
import { checkpointRatingMessages } from '../lib/prompts'
import { bumpDay, getState, setState, todayKey, trackNow } from '../lib/store'
import { cpTrack, levelFromBand } from '../lib/track'
import { speak } from '../lib/speech'
import type { Checkpoint as CP } from '../lib/types'
import { countWords, mmss, useCapture } from '../lib/useCapture'
import { useNav } from '../nav'

const half = (n: unknown) => Math.max(1, Math.min(9, Math.round(Number(n) * 2) / 2 || 0))

// Weekly long-turn checkpoint: same format every week, so the numbers are comparable and the learner
// sees evidence of progress (the antidote to "English is not in me").
export default function Checkpoint() {
  const nav = useNav()
  const [track] = useState(() => trackNow())
  const ielts = track === 'ielts'
  const CUES = ielts ? IELTS_CUES : DAILY_CUES
  const cue = useMemo(() => {
    const used = new Set(getState().checkpoints.map(c => c.cue))
    const fresh = CUES.filter(c => !used.has(c.topic))
    const pool = fresh.length ? fresh : CUES
    return pool[Math.floor(Math.random() * pool.length)]
  }, [CUES])
  const cueText = `${cue.topic} You should say: ${cue.points.join(', ')}, and explain ${cue.explain}.`
  const [phase, setPhase] = useState<'intro' | 'prep' | 'speak' | 'scoring' | 'result'>('intro')
  const [prepLeft, setPrepLeft] = useState(60)
  const [res, setRes] = useState<CP | null>(null)

  useEffect(() => {
    if (phase !== 'prep') return
    const id = setInterval(() => setPrepLeft(x => { if (x <= 1) { clearInterval(id); setPhase('speak'); return 0 } return x - 1 }), 1000)
    return () => clearInterval(id)
  }, [phase])

  const cap = useCapture(120, async ({ text, seconds }) => {
    const words = countWords(text)
    // Nothing was heard (mic or transcription failed): a 0-word checkpoint would ruin the progress chart, so do not save it.
    if (!words) { toast('صدایی تشخیص داده نشد و چیزی ثبت نشد. میکروفون را چک کن و دوباره امتحان کن.'); setPhase('speak'); return }
    setPhase('scoring')
    const cp: CP = { track, date: todayKey(), cue: cue.topic, seconds, words, wpm: Math.round((words / seconds) * 60), transcript: text }
    if (hasAi() && words > 5) {
      try {
        const j = parseJson<Record<string, unknown>>(await chatReport(checkpointRatingMessages(cueText, text, seconds, !ielts), { json: true, temperature: 0.2 }))
        Object.assign(cp, { band: half(j.band), fc: half(j.fc), lr: half(j.lr), gra: half(j.gra), p: half(j.p), notesFa: String(j.notesFa ?? '') })
      } catch (e) { cp.notesFa = aiErrorFa(e) }
    }
    setState(s => { s.checkpoints.push(cp) })
    bumpDay({ minutes: 3 })
    setRes(cp)
    setPhase('result')
  })

  const all = getState().checkpoints.filter(c => cpTrack(c) === track)
  const prev = res && all.length > 1 ? all[all.length - 2] : undefined
  const first = res && all.length > 1 ? all[0] : undefined

  return (
    <Page title="چک‌پوینت هفتگی" subtitle={ielts ? 'آیلتس پارت ۲ · یک دقیقه آماده‌سازی، تا دو دقیقه صحبت' : 'یک ماجرای واقعی تعریف کن · تا دو دقیقه'}
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => { cap.state === 'idle' && nav.close() }}>بستن</Button>}>
      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <Card className="text-sm leading-7 text-slate-300">
              هر هفته همین آزمون کوتاه را می‌دهی، با همان شکل و همان زمان. چون شرایط ثابت است، عددها واقعاً قابل مقایسه‌اند و پیشرفتت را با چشم می‌بینی: تعداد کلمه، سرعت، {ielts ? 'و نمره تخمینی چهار معیار آیلتس.' : 'و سطح تخمینی صحبتت.'}
              {!hasAi() && <span className="mt-2 block text-amber">بدون کلید هوش مصنوعی فقط سرعت و حجم صحبت سنجیده می‌شود.</span>}
            </Card>
            <Card>
              <p className="en text-lg font-bold leading-8">{cue.topic}</p>
              <p className="en mt-2 text-sm text-slate-400">You should say:</p>
              <ul className="en mt-1 list-inside list-disc space-y-1 text-slate-300">
                {cue.points.map(p => <li key={p}>{p}</li>)}
                <li>and explain {cue.explain}.</li>
              </ul>
            </Card>
            <Button className="w-full" onClick={() => setPhase('prep')}>شروع یک دقیقه آماده‌سازی</Button>
          </motion.div>
        )}

        {(phase === 'prep' || phase === 'speak') && (
          <motion.div key="ps" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
            <Card>
              <div className="flex items-start justify-between gap-3">
                <p className="en text-lg font-bold leading-8">{cue.topic}</p>
                <IconBtn label="شنیدن" onClick={() => speak(cueText)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
              </div>
              <ul className="en mt-2 list-inside list-disc space-y-1 text-sm text-slate-300">
                {cue.points.map(p => <li key={p}>{p}</li>)}
              </ul>
            </Card>
            {phase === 'prep' ? (
              <div className="flex flex-col items-center gap-4">
                <Ring value={prepLeft / 60} size={150} stroke={10}><p className="en text-4xl font-extrabold">{prepLeft}</p></Ring>
                <p className="text-sm leading-7 text-slate-400">چند کلمه کلیدی در ذهنت بچین. نیازی به جمله کامل نیست.</p>
                <Button variant="soft" onClick={() => setPhase('speak')}>آماده‌ام، شروع صحبت</Button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <p className="en text-4xl font-extrabold tabular-nums">{mmss(cap.state === 'rec' ? Math.max(0, 120 - cap.secs) : 120)}</p>
                <MicOrb active={cap.state === 'rec'} busy={cap.state === 'busy'} level={cap.level}
                  onClick={cap.state === 'rec' ? cap.stop : cap.start}
                  label={cap.state === 'rec' ? (cap.secs < 60 ? 'حداقل یک دقیقه ادامه بده' : 'عالی. هر وقت تمام شد بزن') : cap.state === 'busy' ? 'در حال پردازش...' : 'برای شروع صحبت بزن'} />
                {cap.partial && <p className="en mt-1 line-clamp-4 max-w-md text-center text-sm leading-6 text-slate-400">{cap.partial}</p>}
              </div>
            )}
          </motion.div>
        )}

        {phase === 'scoring' && (
          <motion.div key="sc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4 pt-16">
            <motion.div className="h-16 w-16 rounded-full border-4 border-white/10 border-t-mint" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} />
            <p className="text-slate-400">{ielts ? 'در حال ارزیابی با معیارهای آیلتس...' : 'در حال ارزیابی...'}</p>
          </motion.div>
        )}

        {phase === 'result' && res && (
          <motion.div key="r" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card className="flex flex-col items-center py-7 text-center">
              {res.band ? (
                <Ring value={res.band / 9} size={140} stroke={11}><div><p className="en text-4xl font-extrabold">{ielts ? res.band : levelFromBand(res.band)}</p><p className="text-xs text-slate-400">{ielts ? 'باند تخمینی' : 'سطح تخمینی'}</p></div></Ring>
              ) : <p className="text-lg font-bold">ثبت شد</p>}
              <div className="mt-5 grid w-full grid-cols-3 gap-2 text-center">
                <Stat fa="کلمه" v={res.words} d={prev ? res.words - prev.words : undefined} />
                <Stat fa="کلمه/دقیقه" v={res.wpm} d={prev ? res.wpm - prev.wpm : undefined} />
                <Stat fa="ثانیه" v={res.seconds} d={prev ? res.seconds - prev.seconds : undefined} />
              </div>
            </Card>
            {res.band && (
              <Card className="grid grid-cols-4 gap-2 text-center">
                {([['روانی', res.fc], ['واژگان', res.lr], ['گرامر', res.gra], ['تلفظ*', res.p]] as const).map(([fa, v]) => (
                  <div key={fa}><p className="en text-xl font-extrabold">{ielts || !v ? v : levelFromBand(v)}</p><p className="text-xs text-slate-400">{fa}</p></div>
                ))}
              </Card>
            )}
            {res.notesFa && <Card className="text-sm leading-7 text-slate-300">{res.notesFa}</Card>}
            {first && (
              <Card className="bg-gradient-to-br from-mint/10 to-violet/10">
                <p className="font-extrabold">از اولین چک‌پوینت تا امروز</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">
                  {faNum(first.date.replaceAll('-', '/'))}: {faNum(first.words)} کلمه، {faNum(first.wpm)} کلمه در دقیقه{first.band && ielts ? `، باند ${faNum(first.band)}` : ''}
                  <br />امروز: {faNum(res.words)} کلمه، {faNum(res.wpm)} کلمه در دقیقه{res.band && ielts ? `، باند ${faNum(res.band)}` : ''}
                </p>
              </Card>
            )}
            <Card>
              <p className="mb-2 text-sm font-bold text-slate-400">متن صحبت تو</p>
              <p className="en leading-7 text-slate-300">{res.transcript || '—'}</p>
            </Card>
            <p className="px-1 text-xs leading-6 text-slate-500"><Pill tone="slate">*</Pill> تلفظ از روی متن قابل شنیدن نیست و فقط تخمین است. نمره‌ها تخمینی‌اند، نه رسمی؛ روندشان مهم است.{ielts && <> معیارها: <En>IELTS Speaking band descriptors</En>.</>}</p>
            <Button className="w-full" onClick={() => nav.close()}>تمام</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  )
}

function Stat({ fa, v, d }: { fa: string; v: number; d?: number }) {
  return (
    <div className="rounded-2xl bg-white/5 py-3">
      <p className="text-xl font-extrabold">{faNum(v)}</p>
      <p className="text-[11px] text-slate-400">{fa}</p>
      {d !== undefined && d !== 0 && <p className={`text-[11px] font-bold ${d > 0 ? 'text-mint' : 'text-coral'}`}>{d > 0 ? '+' : '−'}{faNum(Math.abs(d))}</p>}
    </div>
  )
}
