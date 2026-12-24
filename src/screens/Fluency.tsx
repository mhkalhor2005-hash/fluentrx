import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Button, Card, En, IconBtn, MicOrb, Page, Pill, SpeakerIcon, faNum } from '../components/ui'
import { FLUENCY_TOPICS, IELTS_FLUENCY, ROUND_SETS } from '../data/practice'
import { bumpDay, setState, todayKey, trackNow } from '../lib/store'
import { speak } from '../lib/speech'
import { countWords, mmss, useCapture } from '../lib/useCapture'
import { useNav } from '../nav'

type Round = { seconds: number; words: number; wpm: number; text: string }

// Nation's 4/3/2: the same talk three times with less time. Repeating familiar content under time pressure
// moves words from "known" to "automatic", which is what years of classes usually never train.
export default function Fluency() {
  const nav = useNav()
  const [track] = useState(() => trackNow())
  const topics = track === 'ielts' ? IELTS_FLUENCY : FLUENCY_TOPICS
  const [setId, setSetId] = useState<keyof typeof ROUND_SETS>('quick')
  const [topic, setTopic] = useState<(typeof FLUENCY_TOPICS)[number] | null>(null)
  const [rounds, setRounds] = useState<Round[]>([])
  const secsPlan = ROUND_SETS[setId].secs
  const idx = rounds.length
  const finished = topic && idx >= secsPlan.length

  const cap = useCapture(topic ? secsPlan[Math.min(idx, secsPlan.length - 1)] : 60, ({ text, seconds }) => {
    const words = countWords(text)
    const r = { seconds, words, wpm: Math.round((words / seconds) * 60), text }
    const next = [...rounds, r]
    setRounds(next)
    bumpDay({ minutes: seconds / 60, pronTries: 0 })
    if (next.length === secsPlan.length && topic) {
      setState(s => { s.fluency.push({ track, date: todayKey(), topic: topic.en, rounds: next.map(({ seconds, words, wpm }) => ({ seconds, words, wpm })) }) })
    }
  })

  const limit = topic ? secsPlan[Math.min(idx, secsPlan.length - 1)] : 0
  const left = Math.max(0, limit - cap.secs)
  const gain = rounds.length > 1 && rounds[0].wpm ? Math.round(((rounds[rounds.length - 1].wpm - rounds[0].wpm) / rounds[0].wpm) * 100) : 0

  return (
    <Page title="تمرین روانی ۴/۳/۲" subtitle="یک موضوع، سه بار، هر بار با وقت کمتر"
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      <AnimatePresence mode="wait">
        {!topic ? (
          <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
            <Card className="text-sm leading-7 text-slate-300">
              تو سال‌ها کلاس رفته‌ای، پس کلمه‌ها را <b>می‌دانی</b>؛ مشکل این است که <b>خودکار</b> نشده‌اند. در این تمرین یک موضوع آشنا را سه بار پشت سر هم تعریف می‌کنی و هر بار وقت کمتری داری. مغز مجبور می‌شود جمله‌ها را سریع‌تر بسازد. معلم و هوش مصنوعی لازم نیست؛ فقط حرف بزن.
            </Card>
            <div className="flex gap-2">
              {(Object.keys(ROUND_SETS) as (keyof typeof ROUND_SETS)[]).map(k => (
                <button key={k} onClick={() => setSetId(k)} className={`flex-1 rounded-2xl border px-3 py-3 text-sm font-bold ${setId === k ? 'border-mint bg-mint/12 text-mint' : 'border-white/10 bg-white/5'}`}>{ROUND_SETS[k].fa}</button>
              ))}
            </div>
            <p className="px-1 pt-1 text-sm font-bold text-slate-400">موضوع را انتخاب کن</p>
            <div className="grid gap-2.5">
              {topics.map(t => (
                <motion.button key={t.en} whileTap={{ scale: 0.98 }} onClick={() => { setTopic(t); setRounds([]) }}
                  className="glass rounded-2xl p-4 text-right">
                  <span className="block font-bold">{t.fa}</span>
                  <span className="en mt-1 block text-sm text-slate-400">{t.en}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : !finished ? (
          <motion.div key={'r' + idx} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-5">
            <div className="flex gap-2">
              {secsPlan.map((s, i) => (
                <div key={i} className={`flex-1 rounded-xl py-2 text-center text-xs font-bold ${i < idx ? 'bg-mint/20 text-mint' : i === idx ? 'bg-white/10 text-white' : 'bg-white/4 text-slate-500'}`}>
                  دور {faNum(i + 1)} · {faNum(mmss(s))}
                </div>
              ))}
            </div>
            <Card>
              <div className="flex items-start justify-between gap-3">
                <p className="en text-lg font-semibold leading-8">{topic.en}</p>
                <IconBtn label="شنیدن" onClick={() => speak(topic.en)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
              </div>
              <p className="mt-2 text-sm leading-7 text-slate-400">
                {idx === 0 ? 'همه چیزی را که درباره‌اش می‌دانی بگو. اگر کلمه‌ای یادت نیامد، با کلمه ساده‌تر دورش بزن و ادامه بده.' : 'همان حرف‌ها را دوباره بگو، در وقت کمتر. چیزی را حذف نکن؛ سریع‌تر و روان‌تر بگو.'}
              </p>
            </Card>
            <div className="flex flex-col items-center">
              <p className={`en text-5xl font-extrabold tabular-nums ${cap.state === 'rec' && left <= 10 ? 'text-coral' : ''}`}>{mmss(cap.state === 'rec' ? left : limit)}</p>
              <MicOrb active={cap.state === 'rec'} busy={cap.state === 'busy'} level={cap.level}
                onClick={cap.state === 'rec' ? cap.stop : cap.start}
                label={cap.state === 'rec' ? 'در حال ضبط · برای پایان زودتر بزن' : cap.state === 'busy' ? 'در حال پردازش...' : `شروع دور ${faNum(idx + 1)}`} />
              {cap.partial && <p className="en mt-1 line-clamp-4 max-w-md text-center text-sm leading-6 text-slate-400">{cap.partial}</p>}
            </div>
            {rounds.length > 0 && (
              <p className="text-center text-sm text-slate-400">دور قبل: <b className="text-mint">{faNum(rounds[rounds.length - 1].wpm)}</b> کلمه در دقیقه</p>
            )}
          </motion.div>
        ) : (
          <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card className="text-center">
              <p className="text-sm text-slate-400">سرعت گفتار در سه دور</p>
              <div className="mt-5 flex h-40 items-end justify-center gap-5">
                {rounds.map((r, i) => {
                  const max = Math.max(...rounds.map(x => x.wpm), 1)
                  return (
                    <div key={i} className="flex w-16 flex-col items-center gap-2">
                      <span className="text-sm font-extrabold">{faNum(r.wpm)}</span>
                      <motion.div className="w-full rounded-t-xl bg-gradient-to-t from-mint to-violet" initial={{ height: 0 }} animate={{ height: `${(r.wpm / max) * 110}px` }} transition={{ delay: i * 0.2, type: 'spring', stiffness: 120 }} />
                      <span className="text-xs text-slate-500">دور {faNum(i + 1)}</span>
                    </div>
                  )
                })}
              </div>
              <p className="mt-5 text-lg font-extrabold">{gain > 0 ? `${faNum(gain)}٪ روان‌تر از دور اول 🎉` : 'تمام شد. فردا دوباره، با همین یا موضوع تازه.'}</p>
              <p className="mt-2 text-sm leading-7 text-slate-400">گوینده‌های بومی در گفتگو حدود ۱۴۰ تا ۱۸۰ کلمه در دقیقه حرف می‌زنند. {track === 'ielts' ? 'برای آیلتس ۷، ' : ''}صحبت پیوسته و بی‌مکث مهم‌تر از سرعت خیلی بالاست.</p>
            </Card>
            <Card>
              <p className="mb-2 text-sm font-bold text-slate-400">آخرین دور تو</p>
              <p className="en leading-7 text-slate-300">{rounds[rounds.length - 1].text || '—'}</p>
            </Card>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="soft" onClick={() => setRounds([])}>دوباره همین موضوع</Button>
              <Button onClick={() => setTopic(null)}>موضوع دیگر</Button>
            </div>
            <p className="px-1 text-xs text-slate-500"><Pill tone="slate">منبع</Pill> <En>Nation (1989); Maurice (1983)</En>؛ پژوهش روی زبان‌آموزان شیرازی هم افزایش معنی‌دار روانی را نشان داد.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  )
}
