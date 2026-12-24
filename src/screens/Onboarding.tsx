import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Button, faNum } from '../components/ui'
import { setState } from '../lib/store'
import type { Track } from '../lib/types'
import { useNav } from '../nav'
import { TrackChoice, chooseTrack } from './TrackPicker'

const BANDS = [6, 6.5, 7, 7.5, 8]
const MINUTES: (15 | 25 | 40)[] = [15, 25, 40]

export default function Onboarding() {
  // The band goal is asked only on the IELTS track.
  const nav = useNav()
  const [step, setStep] = useState(0)
  const [track, setTrack] = useState<Track | null>(null)
  const [name, setName] = useState('')
  const [band, setBand] = useState(7)
  const [mins, setMins] = useState<15 | 25 | 40>(25)

  const STEPS = ['hi', 'track', 'name', ...(track === 'ielts' ? ['band'] : []), 'mins']
  const LAST = STEPS.length - 1
  const at = STEPS[step]

  const finish = (test: boolean) => {
    setState(s => { s.profile = { name: name.trim(), goalBand: band, dailyMinutes: mins, createdAt: new Date().toISOString() } })
    chooseTrack(track ?? 'daily')
    if (test) nav.open({ kind: 'placement' })
  }

  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col px-6 safe-top safe-bottom">
      <div className="flex gap-1.5 pt-6">
        {Array.from({ length: LAST + 1 }, (_, i) => i).map(i => (
          <motion.div key={i} className="h-1.5 flex-1 rounded-full bg-mint" animate={{ opacity: i <= step ? 1 : 0.15 }} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} className="flex flex-1 flex-col justify-center py-10"
          initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          {at === 'hi' && (
            <div className="text-center">
              <motion.img src="./icon.svg" alt="" className="mx-auto h-28 w-28 rounded-[30px] shadow-[0_20px_80px_-20px_rgba(52,211,153,.6)]"
                initial={{ scale: 0.6, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} />
              <h1 className="mt-8 text-4xl font-extrabold leading-tight">
                <span className="grad-text en">FluentRx</span>
              </h1>
              <p className="mt-3 text-xl font-bold">معلم انگلیسی شخصی تو</p>
              <p className="mx-auto mt-4 max-w-sm leading-8 text-slate-300">
                دو مسیر کاملاً جدا: آمادگی آیلتس، یا انگلیسی روزمرهٔ آمریکا و داروخانه. هر روز ۱۵ تا ۴۰ دقیقه با معلم هوش مصنوعی.
              </p>
            </div>
          )}
          {at === 'track' && (
            <div>
              <h2 className="text-3xl font-extrabold">کدام مسیر؟</h2>
              <p className="mt-2 mb-6 leading-7 text-slate-400">سطح، درس‌ها و سؤال‌های این دو کاملاً جداست. هر وقت خواستی عوضش کن.</p>
              <TrackChoice value={track} onPick={t => { setTrack(t); document.documentElement.dataset.track = t }} />
            </div>
          )}
          {at === 'name' && (
            <div>
              <h2 className="text-3xl font-extrabold">اسمت چیه؟</h2>
              <p className="mt-2 text-slate-400">معلم با همین اسم صدایت می‌کند. انگلیسی بنویس.</p>
              <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Mohammad Hossein" dir="ltr"
                className="en mt-8 w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-xl outline-none focus:border-mint/60" />
            </div>
          )}
          {at === 'band' && (
            <div>
              <h2 className="text-3xl font-extrabold">هدف آیلتس</h2>
              <p className="mt-2 text-slate-400">برای ثبت‌نام داروساز در انگلستان ۷ در هر مهارت لازم است.</p>
              <div className="mt-8 grid grid-cols-5 gap-2">
                {BANDS.map(b => (
                  <motion.button key={b} whileTap={{ scale: 0.92 }} onClick={() => setBand(b)}
                    className={`rounded-2xl border py-5 text-xl font-extrabold ${band === b ? 'border-mint bg-mint/15 text-mint' : 'border-white/10 bg-white/5'}`}>
                    {faNum(b)}
                  </motion.button>
                ))}
              </div>
            </div>
          )}
          {at === 'mins' && (
            <div>
              <h2 className="text-3xl font-extrabold">روزی چقدر وقت داری؟</h2>
              <p className="mt-2 text-slate-400">در روزهای شلوغ همیشه می‌توانی نسخه ۱۵ دقیقه‌ای را بزنی؛ استریک حفظ می‌شود.</p>
              <div className="mt-8 space-y-3">
                {MINUTES.map(m => (
                  <motion.button key={m} whileTap={{ scale: 0.97 }} onClick={() => setMins(m)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-5 py-4 ${mins === m ? 'border-mint bg-mint/12' : 'border-white/10 bg-white/5'}`}>
                    <span className="text-lg font-extrabold">{faNum(m)} دقیقه</span>
                    <span className="text-sm text-slate-400">{m === 15 ? 'حداقل مؤثر' : m === 25 ? 'متعادل' : 'سرعت بالا'}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="flex gap-3 pb-4">
        {step > 0 && <Button variant="soft" className="self-start" onClick={() => setStep(step - 1)}>قبلی</Button>}
        {step < LAST ? (
          <Button className="flex-1" disabled={(at === 'name' && !name.trim()) || (at === 'track' && !track)} onClick={() => setStep(step + 1)}>
            {step === 0 ? 'شروع کنیم' : 'ادامه'}
          </Button>
        ) : (
          <div className="flex flex-1 flex-col gap-2">
            <Button onClick={() => finish(true)}>تست تعیین سطح (حدود ۱۲ دقیقه)</Button>
            <Button variant="ghost" onClick={() => finish(false)}>بعداً</Button>
          </div>
        )}
      </div>
    </div>
  )
}
