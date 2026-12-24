import { motion } from 'motion/react'
import { Button, Card, En, Page, Pill, Ring, Stagger, faNum, item } from '../components/ui'
import { dayOf, studyOf, trackNow, useApp, todayKey } from '../lib/store'
import { cpTrack, placementOf, trackOf } from '../lib/track'
import { streakInfo } from '../lib/streak'
import { dueCards } from '../lib/srs'
import { hasAi } from '../lib/ai'
import { useNav, type StudyKind } from '../nav'
import { MODES } from '../data/tutor'
import { LISTENING_DAILY } from '../data/study/listeningDaily'
import { LISTENING_IELTS } from '../data/study/listeningIelts'
import { READING_DAILY } from '../data/study/readingDaily'
import { READING_IELTS } from '../data/study/readingIelts'
import { WRITING } from '../data/study/writingTasks'
import { lessonsOf } from './study/Grammar'
import { TrackPill } from './TrackPicker'

const greet = () => {
  const h = new Date().getHours()
  return h < 5 || h >= 21 ? 'شب بخیر' : h < 12 ? 'صبح بخیر' : h < 17 ? 'ظهر بخیر' : 'عصر بخیر'
}

export default function Today() {
  const nav = useNav()
  const s = useApp(x => x)
  const st = streakInfo(s)
  const day = s.days[todayKey()] ?? { minutes: 0, reviews: 0, talkTurns: 0, pronTries: 0 }
  const track = trackNow(s)
  const ielts = track === 'ielts'
  const st2 = studyOf(s)
  const mine = dayOf(s, track)
  const placement = placementOf(s, track)
  const due = dueCards(s.cards.filter(c => trackOf(c) === track)).length
  const goal = s.profile?.dailyMinutes ?? 25
  const ai = hasAi()
  const dow = new Date().getDay() // 0 Sun ... 6 Sat
  const isToday = (iso: string) => todayKey(new Date(iso)) === todayKey()

  // A different speaking scene each day, so the week covers the whole track.
  const talkIds = ielts ? ['ielts1', 'ielts3', 'ielts2', 'ielts-coach', 'ielts1', 'ielts-mock', 'ielts2'] : ['free', 'us-coffee', 'rx-counsel', 'us-smalltalk', 'us-doctor', 'rx-otc', 'us-phone']
  const talkMode = MODES.find(m => m.id === talkIds[dow])!

  // One main skill a day: the first text, recording or topic not done yet.
  const skill: Extract<StudyKind, 'reading' | 'listening' | 'writing'> = (['reading', 'listening', 'writing'] as const)[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % 3]
  const pool = skill === 'reading' ? (ielts ? READING_IELTS : READING_DAILY) : skill === 'listening' ? (ielts ? LISTENING_IELTS : LISTENING_DAILY) : WRITING.filter(t => t.track === track)
  const logs = [...st2.tests.filter(t => t.skill === skill && t.track === track).map(t => ({ id: t.id, date: t.date })), ...(skill === 'writing' ? st2.essays.filter(e => e.track === track).map(e => ({ id: e.task, date: e.date })) : [])]
  const nextItem = pool.find(x => !logs.some(l => l.id === x.id)) ?? pool[dow % pool.length]
  const lessons = lessonsOf(track)
  const lesson = lessons.find(l => (st2.lessons[l.id]?.best ?? 0) < 0.8) ?? lessons[dow % lessons.length]

  const tasks = [
    { id: 'review', icon: '🗂️', fa: 'مرور کارت‌ها', sub: due ? `${faNum(due)} کارت آماده مرور` : 'کارتی برای مرور نمانده', done: mine.reviews > 0 && due === 0, go: () => nav.setTab('review'), mins: 5 },
    { id: 'skill', icon: nextItem.icon, fa: `${{ reading: 'ریدینگ', listening: 'لیسنینگ', writing: 'رایتینگ' }[skill]}: ${nextItem.fa}`, sub: { reading: 'بخوان، بپرس، بعد به سؤال‌ها جواب بده', listening: 'گوش بده و به سؤال‌ها جواب بده', writing: 'ساختارش را ببین و بنویس' }[skill], done: logs.some(l => isToday(l.date)), go: () => nav.open({ kind: skill, id: nextItem.id }), mins: ielts ? 20 : 8 },
    { id: 'grammar', icon: '🧩', fa: `گرامر: ${lesson.fa}`, sub: 'درسنامهٔ کوتاه و شش سؤال', done: lessons.some(l => st2.lessons[l.id] && isToday(st2.lessons[l.id].date)), go: () => nav.open({ kind: 'grammar', id: lesson.id }), mins: 7 },
    { id: 'talk', icon: talkMode.icon, fa: `مکالمه: ${talkMode.titleFa}`, sub: ai ? talkMode.descFa : 'اول کلید API را وارد کن', done: mine.talkTurns >= 6, go: () => (ai ? nav.open({ kind: 'talk', modeId: talkMode.id }) : nav.open({ kind: 'settings' })), mins: 10 },
  ]
  const doneCount = tasks.filter(t => t.done).length
  const hour = new Date().getHours()
  const night = hour >= 19 || hour < 3
  const lastCp = s.checkpoints.filter(c => cpTrack(c) === track).at(-1)
  const cpDue = !lastCp || (Date.now() - +new Date(lastCp.date)) / 864e5 >= 7
  const replaceDue = placement && (Date.now() - +new Date(placement.date)) / 864e5 >= 30
  const quizToday = s.days[todayKey()]?.by?.[track]?.nightQuiz
  const extras = [
    { id: 'quiz', icon: '🌙', fa: 'آزمون شبانه', sub: quizToday ? `امشب: ${faNum(quizToday.right)} از ${faNum(quizToday.total)}` : night ? 'الان بهترین وقتش است؛ ۴ دقیقه، بعد بخواب' : 'از ساعت ۷ عصر به بعد، قبل از خواب', hot: night && !quizToday, done: !!quizToday, go: () => nav.open({ kind: 'quiz' }) },
    { id: 'cp', icon: '📈', fa: 'چک‌پوینت هفتگی', sub: cpDue ? 'وقتش رسیده: ۳ دقیقه، پیشرفتت را عددی ببین' : `آخرین: ${faNum(lastCp!.wpm)} کلمه در دقیقه${lastCp!.band && ielts ? ` · باند ${faNum(lastCp!.band)}` : ''}`, hot: cpDue && !!placement, done: !cpDue, go: () => nav.open({ kind: 'checkpoint' }) },
    { id: 'flu', icon: '⚡', fa: 'تمرین روانی ۴/۳/۲', sub: 'یک موضوع، سه بار، هر بار سریع‌تر. بدون هوش مصنوعی', hot: false, done: false, go: () => nav.open({ kind: 'fluency' }) },
    { id: 'pron', icon: '🎯', fa: 'تلفظ و شدوینگ', sub: 'جفت‌کلمه، تکیه، تکرار هم‌زمان', hot: false, done: mine.pronTries >= 8, go: () => nav.open({ kind: 'pron' }) },
  ]

  return (
    <Page>
      <div className="flex items-center justify-between pt-6 pb-6">
        <div>
          <p className="text-slate-400">{greet()}،</p>
          <h1 className="text-[28px] font-extrabold"><En>{s.profile?.name || 'friend'}</En> 👋</h1>
        </div>
        <div className="flex items-center gap-2">
        <TrackPill />
        <motion.div className="glass flex items-center gap-2 rounded-2xl px-3.5 py-2.5" whileTap={{ scale: 0.95 }} onClick={() => nav.setTab('me')}>
          <motion.span animate={st.doneToday ? { scale: [1, 1.25, 1] } : {}} transition={{ repeat: Infinity, repeatDelay: 2, duration: 0.6 }} className="text-xl">{st.doneToday ? '🔥' : '🕯️'}</motion.span>
          <span className="text-lg font-extrabold">{faNum(st.streak)}</span>
        </motion.div>
        </div>
      </div>

      <Stagger className="space-y-4">
        <motion.div variants={item}>
          <Card className="flex items-center gap-5 bg-gradient-to-br from-mint/10 to-violet/10">
            <Ring value={Math.min(1, day.minutes / goal)} size={92} stroke={9}>
              <div className="text-center"><p className="text-xl font-extrabold">{faNum(Math.round(day.minutes))}</p><p className="text-[10px] text-slate-400">از {faNum(goal)} دقیقه</p></div>
            </Ring>
            <div className="flex-1">
              <p className="font-extrabold">{doneCount === tasks.length ? 'برنامه امروز کامل شد 🎉' : `${faNum(doneCount)} از ${faNum(tasks.length)} کار امروز`}</p>
              <p className="mt-1 text-sm leading-6 text-slate-400">
                {st.doneToday ? 'امروز حساب شد. هر چه بیشتر، بهتر.' : 'یک تمرین کوتاه هم استریک را نگه می‌دارد.'}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {placement && <Pill tone="violet">{ielts ? <>باند {faNum(placement.ielts)}</> : <>سطح <En>{placement.cefr}</En></>}</Pill>}
                <Pill tone="slate">🧊 {faNum(st.freezesLeft)} فریز</Pill>
              </div>
            </div>
          </Card>
        </motion.div>

        {(ielts ? !s.ieltsPlacement : !s.placement) && (
          <motion.div variants={item}>
            <Card className="border-mint/30">
              <p className="font-extrabold">{ielts ? 'سطح آیلتست را بسنجیم' : 'اول سطحت را بسنجیم'}</p>
              <p className="mt-1 text-sm leading-7 text-slate-400">{ielts ? 'حدود ۱۴ دقیقه: واژگان آکادمیک، گرامر، ریدینگ، شنیداری و یک سؤال پارت ۳. جدا از تست روزمره است.' : '۱۲ دقیقه: واژگان، گرامر، شنیداری و صحبت. معلم بر اساسش با تو کار می‌کند.'}</p>
              <Button className="mt-4 w-full" onClick={() => nav.open({ kind: 'placement' })}>شروع تست تعیین سطح</Button>
            </Card>
          </motion.div>
        )}

        {!ai && (
          <motion.div variants={item}>
            <Card className="border-amber/30">
              <p className="font-extrabold">معلم صوتی را روشن کن</p>
              <p className="mt-1 text-sm leading-7 text-slate-400">با یک کلید رایگان Gemini گوگل (با VPN، بدون کارت بانکی) معلم صوتی، گزارش جلسه و نمره آیلتس فعال می‌شود. راهنمای سه‌مرحله‌ای در تنظیمات است.</p>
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

        <motion.button variants={item} whileTap={{ scale: 0.98 }} onClick={() => nav.setTab('learn')}
          className="glass flex w-full items-center gap-4 rounded-3xl bg-gradient-to-l from-violet/20 to-mint/10 p-4 text-right">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/8 text-2xl">📚</span>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">همهٔ درس‌ها و تمرین‌ها</span>
            <span className="mt-0.5 block text-sm leading-6 text-slate-300">{ielts ? 'ریدینگ، لیسنینگ، رایتینگ، گرامر، واژگان و بازی‌ها' : 'ریدینگ، لیسنینگ، گرامر، آهنگ، فیلم و بازی‌ها'}</span>
          </span>
          <span className="text-slate-500">‹</span>
        </motion.button>

        <motion.p variants={item} className="px-1 pt-2 text-sm font-bold text-slate-400">آزمون‌ها و تمرین‌های ویژه</motion.p>
        {[...extras].sort((a, b) => Number(b.hot) - Number(a.hot)).map(t => (
          <motion.button key={t.id} variants={item} whileTap={{ scale: 0.98 }} onClick={t.go}
            className={`glass flex w-full items-center gap-4 rounded-3xl p-4 text-right ${t.hot ? 'border-violet/40 bg-violet/10' : ''}`}>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/6 text-2xl">{t.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-extrabold">{t.fa}</span>
              <span className="mt-0.5 block text-sm leading-6 text-slate-400">{t.sub}</span>
            </span>
            {t.done ? <span className="grid h-8 w-8 place-items-center rounded-full bg-mint/80 text-ink-950">✓</span> : t.hot ? <span className="h-2.5 w-2.5 rounded-full bg-violet shadow-[0_0_12px] shadow-violet" /> : <span className="text-slate-500">‹</span>}
          </motion.button>
        ))}

        {replaceDue && (
          <motion.div variants={item}>
            <Card className="border-sky/30">
              <p className="font-extrabold">یک ماه گذشت؛ تعیین سطح دوباره</p>
              <p className="mt-1 text-sm leading-7 text-slate-400">تست کامل را تکرار کن تا معلم با سطح جدیدت کار کند.</p>
              <Button variant="soft" className="mt-3 w-full" onClick={() => nav.open({ kind: 'placement' })}>تست دوباره</Button>
            </Card>
          </motion.div>
        )}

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
