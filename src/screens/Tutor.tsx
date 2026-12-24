import { motion } from 'motion/react'
import { Card, Page, Stagger, item, faNum, En, Pill } from '../components/ui'
import { MODES } from '../data/tutor'
import { trackNow, useApp } from '../lib/store'
import { levelFromBand, modeTrack } from '../lib/track'
import { hasAi } from '../lib/ai'
import { useNav } from '../nav'

const GROUPS = [
  { id: 'talk', track: 'daily', fa: 'مکالمه' },
  { id: 'life', track: 'daily', fa: 'زندگی در آمریکا' },
  { id: 'pharmacy', track: 'daily', fa: 'داروخانه' },
  { id: 'ielts', track: 'ielts', fa: 'اسپیکینگ آیلتس' },
] as const

export default function Tutor() {
  const nav = useNav()
  const sessions = useApp(s => s.sessions)
  const track = useApp(trackNow)
  const ielts = track === 'ielts'
  const last = sessions.filter(x => x.report && modeTrack(x.mode) === track).slice(-1)[0]
  const ai = hasAi()
  return (
    <Page title="معلم" subtitle="Emma · لهجه آمریکایی · سطح و خطاهایت را به خاطر دارد">
      {!ai && (
        <Card className="mb-4 border-amber/30">
          <p className="text-sm leading-7">برای حرف زدن با معلم یک کلید رایگان Gemini کافی است.</p>
          <button className="mt-2 font-bold text-mint" onClick={() => nav.open({ kind: 'settings' })}>تنظیم هوش مصنوعی ←</button>
        </Card>
      )}
      {last?.report && (
        <Card className="mb-5 bg-gradient-to-br from-violet/10 to-transparent">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">آخرین جلسه</p>
            <Pill tone="violet">{ielts ? <>باند {faNum(last.report.band)}</> : <>سطح <En>{levelFromBand(last.report.band)}</En></>}</Pill>
          </div>
          <p className="mt-2 text-sm leading-7">{last.report.nextFocusFa}</p>
        </Card>
      )}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <motion.button whileTap={{ scale: 0.97 }} onClick={() => nav.open({ kind: 'fluency' })} className="glass rounded-3xl p-4 text-right">
          <span className="text-2xl">⚡</span>
          <span className="mt-2 block font-extrabold">روانی ۴/۳/۲</span>
          <span className="mt-0.5 block text-xs leading-5 text-slate-400">بدون هوش مصنوعی</span>
        </motion.button>
        <motion.button whileTap={{ scale: 0.97 }} onClick={() => nav.open({ kind: 'checkpoint' })} className="glass rounded-3xl p-4 text-right">
          <span className="text-2xl">📈</span>
          <span className="mt-2 block font-extrabold">چک‌پوینت هفتگی</span>
          <span className="mt-0.5 block text-xs leading-5 text-slate-400">{ielts ? 'پارت ۲ آیلتس، زمان‌دار' : 'یک ماجرا تعریف کن، زمان‌دار'}</span>
        </motion.button>
      </div>
      <Stagger className="space-y-6">
        {GROUPS.filter(g => g.track === track).map(g => (
          <motion.section key={g.id} variants={item}>
            <h2 className="mb-3 px-1 text-sm font-bold text-slate-400">{g.fa}</h2>
            <div className="grid gap-3">
              {MODES.filter(m => m.group === g.id).map(m => (
                <motion.button key={m.id} whileTap={{ scale: 0.98 }} disabled={!ai}
                  onClick={() => nav.open({ kind: 'talk', modeId: m.id })}
                  className="glass flex items-center gap-4 rounded-3xl p-4 text-right disabled:opacity-50">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-white/10 to-white/0 text-2xl">{m.icon}</span>
                  <span className="flex-1">
                    <span className="block font-extrabold">{m.titleFa}</span>
                    <span className="mt-0.5 block text-sm leading-6 text-slate-400">{m.descFa}</span>
                  </span>
                  <span className="text-slate-500">‹</span>
                </motion.button>
              ))}
            </div>
          </motion.section>
        ))}
      </Stagger>
      <p className="mt-6 px-1 text-xs leading-6 text-slate-500">
        {ielts ? <>در پارت‌ها و آزمون کامل، Emma مثل ممتحن واقعی وسط صحبت اصلاحت نمی‌کند؛ گزارش با نمرهٔ چهار معیار <En>IELTS</En> بعد از جلسه می‌آید. در «مربی اسپیکینگ» همان‌جا کمکت می‌کند.</> : 'معلم وسط صحبت فقط یک خطای مهم را اصلاح می‌کند و اول به تو فرصت می‌دهد خودت درستش کنی. گزارش کامل بعد از جلسه می‌آید.'}
      </p>
    </Page>
  )
}
