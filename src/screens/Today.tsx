import { motion } from 'motion/react'
import { Button, Card, En, Page, Pill, Ring, Stagger, faNum, item } from '../components/ui'
import { useApp, todayKey } from '../lib/store'
import { streakInfo } from '../lib/streak'
import { dueCards } from '../lib/srs'
import { hasAi } from '../lib/ai'
import { useNav } from '../nav'
import { MODES } from '../data/tutor'

const greet = () => {
  const h = new Date().getHours()
  return h < 5 ? 'شب بخیر' : h < 12 ? 'صبح بخیر' : h < 17 ? 'ظهر بخیر' : 'عصر بخیر'
}

export default function Today() {
  const nav = useNav()
  const s = useApp(x => x)
  const st = streakInfo(s)
  const day = s.days[todayKey()] ?? { minutes: 0, reviews: 0, talkTurns: 0, pronTries: 0 }
  const due = dueCards(s.cards).length
  const goal = s.profile?.dailyMinutes ?? 25
  const ai = hasAi()
  const dayOfWeek = new Date().getDay() // 0 Sun ... 4 Thu, 5 Fri
  const special = dayOfWeek === 4 ? MODES.find(m => m.group === 'pharmacy')! : dayOfWeek === 5 ? MODES.find(m => m.id === 'ielts2')! : null
  const talkMode = special ?? MODES[0]

  const tasks = [
    { id: 'review', icon: '🗂️', fa: 'مرور کارت‌ها', sub: due ? `${faNum(due)} کارت آماده مرور` : 'کارتی برای مرور نمانده', done: day.reviews > 0 && due === 0, go: () => nav.setTab('review'), mins: 5 },
    { id: 'talk', icon: talkMode.icon, fa: special ? `امروز: ${talkMode.titleFa}` : 'مکالمه با معلم', sub: ai ? talkMode.descFa : 'اول کلید API را وارد کن', done: day.talkTurns >= 6, go: () => (ai ? nav.open({ kind: 'talk', modeId: talkMode.id }) : nav.open({ kind: 'settings' })), mins: 10 },
    { id: 'pron', icon: '🎯', fa: 'تمرین تلفظ و شدوینگ', sub: 'جفت‌کلمه، تکیه، تکرار هم‌زمان', done: day.pronTries >= 8, go: () => nav.setTab('pron'), mins: 5 },
  ]
  const doneCount = tasks.filter(t => t.done).length

  return (
    <Page>
      <div className="flex items-center justify-between pt-6 pb-6">
        <div>
          <p className="text-slate-400">{greet()}،</p>
          <h1 className="text-[28px] font-extrabold"><En>{s.profile?.name || 'friend'}</En> 👋</h1>
        </div>
        <motion.div className="glass flex items-center gap-2 rounded-2xl px-3.5 py-2.5" whileTap={{ scale: 0.95 }} onClick={() => nav.setTab('me')}>
          <motion.span animate={st.doneToday ? { scale: [1, 1.25, 1] } : {}} transition={{ repeat: Infinity, repeatDelay: 2, duration: 0.6 }} className="text-xl">{st.doneToday ? '🔥' : '🕯️'}</motion.span>
          <span className="text-lg font-extrabold">{faNum(st.streak)}</span>
        </motion.div>
      </div>

      <Stagger className="space-y-4">
        <motion.div variants={item}>
          <Card className="flex items-center gap-5 bg-gradient-to-br from-mint/10 to-violet/10">
            <Ring value={Math.min(1, day.minutes / goal)} size={92} stroke={9}>
              <div className="text-center"><p className="text-xl font-extrabold">{faNum(Math.round(day.minutes))}</p><p className="text-[10px] text-slate-400">از {faNum(goal)} دقیقه</p></div>
            </Ring>
            <div className="flex-1">
              <p className="font-extrabold">{doneCount === 3 ? 'برنامه امروز کامل شد 🎉' : `${faNum(doneCount)} از ۳ کار امروز`}</p>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                {st.doneToday ? 'امروز حساب شد. هر چه بیشتر، بهتر.' : 'یک تمرین کوتاه هم استریک را نگه می‌دارد.'}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {s.placement && <Pill tone="violet"><En>{s.placement.cefr}</En> · آیلتس {faNum(s.placement.ielts)}</Pill>}
                <Pill tone="slate">🧊 {faNum(st.freezesLeft)} فریز</Pill>
              </div>
            </div>
          </Card>
        </motion.div>

        {!s.placement && (
          <motion.div variants={item}>
            <Card className="border-mint/30">
              <p className="font-extrabold">اول سطحت را بسنجیم</p>
              <p className="mt-1 text-sm leading-7 text-slate-400">۱۲ دقیقه: واژگان، گرامر، شنیداری و صحبت. معلم بر اساسش با تو کار می‌کند.</p>
              <Button className="mt-4 w-full" onClick={() => nav.open({ kind: 'placement' })}>شروع تست تعیین سطح</Button>
            </Card>
          </motion.div>
        )}

        {!ai && (
          <motion.div variants={item}>
            <Card className="border-amber/30">
              <p className="font-extrabold">معلم صوتی را روشن کن</p>
              <p className="mt-1 text-sm leading-7 text-slate-400">برای مکالمه با هوش مصنوعی یک کلید API لازم است. سرویس‌های ایرانی مثل گیسو یا AvalAI با کارت بانکی ایرانی کار می‌کنند.</p>
              <Button variant="soft" className="mt-4 w-full" onClick={() => nav.open({ kind: 'settings' })}>تنظیم هوش مصنوعی</Button>
            </Card>
          </motion.div>
        )}

        <motion.p variants={item} className="px-1 pt-2 text-sm font-bold text-slate-400">برنامه امروز</motion.p>
        {tasks.map(t => (
          <motion.button key={t.id} variants={item} whileTap={{ scale: 0.98 }} onClick={t.go}
            className={`glass flex w-full items-center gap-4 rounded-3xl p-4 text-right ${t.done ? 'opacity-60' : ''}`}>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/6 text-2xl">{t.icon}</span>
            <span className="flex-1">
              <span className="block font-extrabold">{t.fa}</span>
              <span className="mt-0.5 block text-sm text-slate-400">{t.sub}</span>
            </span>
            {t.done ? (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-8 w-8 place-items-center rounded-full bg-mint text-ink-950">✓</motion.span>
            ) : (
              <span className="text-xs text-slate-500">{faNum(t.mins)}′</span>
            )}
          </motion.button>
        ))}

        {s.weeklyFocus && (
          <motion.div variants={item}>
            <Card>
              <p className="text-sm text-slate-400">تمرکز گرامری این هفته</p>
              <p className="mt-1 text-lg font-extrabold">{s.weeklyFocus.labelFa}</p>
              <p className="mt-1 text-sm leading-7 text-slate-400">از خطاهای پرتکرار خودت انتخاب شده. معلم در مکالمه‌ها فرصت تمرینش را می‌سازد.</p>
            </Card>
          </motion.div>
        )}
      </Stagger>
    </Page>
  )
}
