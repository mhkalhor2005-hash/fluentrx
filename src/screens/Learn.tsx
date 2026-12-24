import { motion } from 'motion/react'
import { Card, Page, Pill, Stagger, faNum, item } from '../components/ui'
import { LISTENING_DAILY } from '../data/study/listeningDaily'
import { LISTENING_IELTS } from '../data/study/listeningIelts'
import { READING_DAILY } from '../data/study/readingDaily'
import { READING_IELTS } from '../data/study/readingIelts'
import { WRITING } from '../data/study/writingTasks'
import { studyOf, trackNow, useApp } from '../lib/store'
import { overallBand } from '../lib/study'
import { modeTrack } from '../lib/track'
import type { AppState } from '../lib/types'
import { useNav, type Overlay } from '../nav'
import { lessonsOf } from './study/Grammar'
import { TrackPill } from './TrackPicker'

/** Latest estimate per IELTS skill: the mean of the last three results, so one bad evening does not decide it. */
export function skillBands(s: AppState) {
  const st = studyOf(s)
  const mean = (xs: (number | undefined)[]) => { const v = xs.filter((x): x is number => !!x).slice(-3); return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 2) / 2 : undefined }
  return {
    listening: mean(st.tests.filter(t => t.track === 'ielts' && t.skill === 'listening').map(t => t.band)),
    reading: mean(st.tests.filter(t => t.track === 'ielts' && t.skill === 'reading').map(t => t.band)),
    writing: mean(st.essays.filter(e => e.track === 'ielts').map(e => e.fb?.band)),
    speaking: mean(s.sessions.filter(x => modeTrack(x.mode) === 'ielts').map(x => x.report?.band)),
  }
}

export default function Learn() {
  const nav = useNav()
  const s = useApp(x => x)
  const track = trackNow(s)
  const st = studyOf(s)
  const ielts = track === 'ielts'
  const lessons = lessonsOf(track)
  const doneL = lessons.filter(l => (st.lessons[l.id]?.best ?? 0) >= 0.8).length
  const seen = (skill: 'reading' | 'listening', ids: string[]) => ids.filter(id => st.tests.some(t => t.skill === skill && t.id === id)).length
  const reads = ielts ? READING_IELTS : READING_DAILY, lis = ielts ? LISTENING_IELTS : LISTENING_DAILY
  const tasks = WRITING.filter(t => t.track === track)
  const skills: { o: Overlay; icon: string; fa: string; sub: string; n: string }[] = [
    { o: { kind: 'reading' }, icon: '📖', fa: 'ریدینگ', sub: ielts ? 'متن آکادمیک، سؤال آزمون' : 'آگهی، ایمیل، خبر، بروشور', n: `${faNum(seen('reading', reads.map(r => r.id)))}/${faNum(reads.length)}` },
    { o: { kind: 'listening' }, icon: '🎧', fa: 'لیسنینگ', sub: ielts ? 'پارت ۱ تا ۴' : 'کافه، مطب، تلفن، پادکست', n: `${faNum(seen('listening', lis.map(r => r.id)))}/${faNum(lis.length)}` },
    { o: { kind: 'writing' }, icon: '✍️', fa: 'رایتینگ', sub: ielts ? 'تسک ۱ و ۲، ساختار و نمره' : 'پیام، ایمیل، پست', n: `${faNum(tasks.filter(t => st.essays.some(e => e.task === t.id)).length)}/${faNum(tasks.length)}` },
    { o: { kind: 'grammar' }, icon: '🧩', fa: 'گرامر', sub: 'درسنامه، تمرین، فلش‌کارت', n: `${faNum(doneL)}/${faNum(lessons.length)}` },
    { o: { kind: 'vocab' }, icon: '🧠', fa: 'واژگان', sub: ielts ? 'ترکیب‌های باند ۷' : 'عبارت‌های هر روز', n: '' },
    { o: { kind: 'pron' }, icon: '🎯', fa: 'تلفظ', sub: 'شدوینگ، تکیه، جفت‌کلمه', n: '' },
  ]
  const more: { o: Overlay; icon: string; fa: string; sub: string }[] = [
    ...(ielts ? [] : [
      { o: { kind: 'songs' } as const, icon: '🎵', fa: 'با آهنگ', sub: 'متن هم‌زمان و ترجمه' },
      { o: { kind: 'scenes' } as const, icon: '🎬', fa: 'با فیلم', sub: '۱۵۰ صحنهٔ معروف' },
      { o: { kind: 'wordcam' } as const, icon: '📷', fa: 'دوربین کلمه', sub: 'اسم چیزهای دور و برت' },
    ]),
    { o: { kind: 'leo' }, icon: '🧑‍🎓', fa: 'شاگردت را درست کن', sub: ielts ? 'خطاهای رایتینگ لئو' : 'لئو غلط می‌گوید' },
    { o: { kind: 'bet' }, icon: '🪙', fa: 'شرط ببند', sub: ielts ? 'گرامر آزمون، درست یا غلط؟' : 'درست یا غلط؟' },
  ]
  const b = skillBands(s)
  const rows = [['لیسنینگ', b.listening], ['ریدینگ', b.reading], ['رایتینگ', b.writing], ['اسپیکینگ', b.speaking]] as const
  const known = rows.map(r => r[1]).filter((x): x is number => !!x)
  const goal = s.profile?.goalBand ?? 7

  return (
    <Page title="یادگیری" action={<TrackPill />}>
      <Stagger className="space-y-5">
        {ielts && (
          <motion.div variants={item}>
            <Card>
              <div className="flex items-center justify-between"><p className="font-extrabold">نمرهٔ تخمینی تو</p><Pill tone="violet">هدف {faNum(goal)}</Pill></div>
              <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                {rows.map(([fa, v]) => <div key={fa} className="rounded-2xl bg-white/5 py-3"><p className={`text-xl font-extrabold ${v ? (v >= goal ? 'text-ok' : '') : 'text-slate-600'}`}>{v ? faNum(v) : '؟'}</p><p className="text-[11px] text-slate-400">{fa}</p></div>)}
              </div>
              <p className="mt-3 text-sm leading-7 text-slate-400">{known.length === 4 ? <>نمرهٔ کل تخمینی: <b className="text-white">{faNum(overallBand(known))}</b>. میانگین سه تمرین آخر هر مهارت است.</> : 'از هر مهارت یک تمرین بزن تا نمرهٔ کل هم حساب شود.'}</p>
            </Card>
          </motion.div>
        )}
        <motion.div variants={item} className="grid grid-cols-2 gap-3">
          {skills.map(k => (
            <motion.button key={k.fa} whileTap={{ scale: 0.97 }} onClick={() => nav.open(k.o)} className="glass rounded-3xl p-4 text-right">
              <span className="flex items-center justify-between"><span className="text-3xl">{k.icon}</span>{k.n && <span className="text-xs font-bold text-slate-400">{k.n}</span>}</span>
              <span className="mt-3 block text-lg font-extrabold">{k.fa}</span>
              <span className="mt-0.5 block text-xs leading-5 text-slate-400">{k.sub}</span>
            </motion.button>
          ))}
        </motion.div>
        <motion.p variants={item} className="px-1 text-sm font-bold text-slate-400">{ielts ? 'با بازی' : 'با آهنگ، فیلم و بازی'}</motion.p>
        <motion.div variants={item} className="grid grid-cols-2 gap-3">
          {more.map(k => (
            <motion.button key={k.fa} whileTap={{ scale: 0.97 }} onClick={() => nav.open(k.o)} className="glass rounded-3xl p-4 text-right">
              <span className="text-2xl">{k.icon}</span>
              <span className="mt-2 block font-extrabold">{k.fa}</span>
              <span className="mt-0.5 block text-xs leading-5 text-slate-400">{k.sub}</span>
            </motion.button>
          ))}
        </motion.div>
      </Stagger>
    </Page>
  )
}
