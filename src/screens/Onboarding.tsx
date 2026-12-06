import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Button, faNum } from '../components/ui'
import { setState } from '../lib/store'
import { addCard } from '../lib/srs'
import { STARTER } from '../data/deck'
import { useNav } from '../nav'

const BANDS = [6, 6.5, 7, 7.5, 8]
const MINUTES: (15 | 25 | 40)[] = [15, 25, 40]

export default function Onboarding() {
  const nav = useNav()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [band, setBand] = useState(7)
  const [mins, setMins] = useState<15 | 25 | 40>(25)

  const finish = (test: boolean) => {
    setState(s => { s.profile = { name: name.trim(), goalBand: band, dailyMinutes: mins, createdAt: new Date().toISOString() } })
    STARTER.forEach(c => addCard({ ...c, source: 'starter' }))
    if (test) nav.open({ kind: 'placement' })
  }

  return (
    <div className="mx-auto flex min-h-full max-w-xl flex-col px-6 safe-top safe-bottom">
      <div className="flex gap-1.5 pt-6">
        {[0, 1, 2, 3].map(i => (
          <motion.div key={i} className="h-1.5 flex-1 rounded-full" animate={{ backgroundColor: i <= step ? '#34d399' : 'rgba(255,255,255,.1)' }} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} className="flex flex-1 flex-col justify-center py-10"
          initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          {step === 0 && (
            <div className="text-center">
              <motion.img src="./icon.svg" alt="" className="mx-auto h-28 w-28 rounded-[30px] shadow-[0_20px_80px_-20px_rgba(52,211,153,.6)]"
                initial={{ scale: 0.6, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} />
              <h1 className="mt-8 text-4xl font-extrabold leading-tight">
                <span className="grad-text en">FluentRx</span>
              </h1>
              <p className="mt-3 text-xl font-bold">معلم انگلیسی شخصی تو</p>
              <p className="mx-auto mt-4 max-w-sm leading-8 text-slate-300">
                هر روز ۱۵ تا ۴۰ دقیقه: حرف زدن با معلم هوش مصنوعی، مرور هوشمند، تمرین تلفظ و آمادگی آیلتس. با تمرکز روی داروسازی.
              </p>
            </div>
          )}
          {step === 1 && (
            <div>
              <h2 className="text-3xl font-extrabold">اسمت چیه؟</h2>
              <p className="mt-2 text-slate-400">معلم با همین اسم صدایت می‌کند. انگلیسی بنویس.</p>
              <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="Mohammad Hossein" dir="ltr"
                className="en mt-8 w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-xl outline-none focus:border-mint/60" />
            </div>
          )}
          {step === 2 && (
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
          {step === 3 && (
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
        {step < 3 ? (
          <Button className="flex-1" disabled={step === 1 && !name.trim()} onClick={() => setStep(step + 1)}>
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
