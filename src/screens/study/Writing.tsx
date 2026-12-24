import { useState } from 'react'
import { Button, Card, Page, Pill, Ring, Sheet, faNum, toast } from '../../components/ui'
import { ERROR_CATEGORIES } from '../../data/tutor'
import { GUIDES } from '../../data/study/writingGuides'
import { WRITING } from '../../data/study/writingTasks'
import type { Guide, WritingTask } from '../../data/study/types'
import { aiErrorFa, hasAi } from '../../lib/ai'
import { addCard } from '../../lib/srs'
import { bumpDay, getState, setState, setStudy, studyOf, trackNow, uid, useApp } from '../../lib/store'
import { gradeWriting, writeTopic } from '../../lib/study'
import type { EssayLog, WritingFeedback } from '../../lib/types'
import { countWords, mmss } from '../../lib/useCapture'
import { useNav, useSub } from '../../nav'
import { ChartView } from './ChartView'
import { AskFab, AskSheet, Busy, Fold, Row, Segment, saveCard, useClock } from './parts'

const KIND: Record<WritingTask['kind'], string> = { task1: 'تسک ۱', opinion: 'تسک ۲ · نظر', discuss: 'تسک ۲ · هر دو دیدگاه', advantages: 'تسک ۲ · مزایا و معایب', problem: 'تسک ۲ · مشکل و راه‌حل', twopart: 'تسک ۲ · دو سؤالی', email: 'ایمیل', text: 'پیام', post: 'پست' }
const GUIDE_FOR: Partial<Record<WritingTask['kind'], string>> = { task1: 'g-t1', email: 'g-email', text: 'g-text', post: 'g-tone' }

export default function Writing({ id }: { id?: string }) {
  const nav = useNav()
  const track = useApp(trackNow)
  const st = useApp(studyOf)
  const { sub, enter, back } = useSub('writing', id)
  const [tab, setTab] = useState<'learn' | 'tasks'>('tasks')
  const [busy, setBusy] = useState(false)
  const own = (st.topics ?? []).filter(t => t.track === track)
  const list = [...own, ...WRITING.filter(t => t.track === track)]
  const guide = GUIDES.find(g => g.id === sub)
  const task = list.find(t => t.id === sub)
  if (guide) return <GuidePage g={guide} onBack={back} />
  if (task) return <Editor key={task.id} t={task} onBack={back} />

  const fresh = async () => {
    if (!hasAi()) { toast('برای ساختن موضوع تازه، کلید رایگان هوش مصنوعی لازم است.'); return }
    setBusy(true)
    try {
      const t = await writeTopic(track, list.map(x => x.q.slice(0, 80)))
      setStudy(s => { s.topics = [t, ...(s.topics ?? [])].slice(0, 12) })
      enter(t.id)
    } catch (e) { toast(aiErrorFa(e).replace('خطای سرویس هوش مصنوعی: ', '')) }
    setBusy(false)
  }
  const row = (t: WritingTask) => {
    const e = st.essays.filter(x => x.task === t.id).at(-1)
    return <Row key={t.id} icon={t.icon} fa={t.fa} sub={`${KIND[t.kind]} · حداقل ${faNum(t.min)} کلمه${st.drafts[t.id] ? ' · پیش‌نویس داری' : ''}`} onClick={() => enter(t.id)}
      right={e ? <Pill tone="mint">{e.fb?.band ? `باند ${faNum(e.fb.band)}` : 'نوشته‌ای ✓'}</Pill> : undefined} />
  }
  const sections: [string, WritingTask[]][] = track === 'ielts'
    ? [['تازه، ساختهٔ هوش مصنوعی', own], ['تسک ۲: مقاله', list.filter(t => t.kind !== 'task1' && !own.includes(t))], ['تسک ۱: گزارش نمودار', list.filter(t => t.kind === 'task1')]]
    : [['تازه، ساختهٔ هوش مصنوعی', own], ['موقعیت‌های واقعی', list.filter(t => !own.includes(t))]]

  return (
    <Page title="رایتینگ" subtitle={track === 'ielts' ? 'اول ساختار را یاد بگیر، بعد بنویس و نمره بگیر' : 'پیام، ایمیل و پست، همان‌طور که آمریکایی‌ها می‌نویسند'}
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      <div className="mb-5"><Segment id="writing" value={tab} onChange={setTab} options={[['tasks', 'موضوع‌ها'], ['learn', 'آموزش ساختار']]} /></div>
      {tab === 'learn' ? (
        <div className="space-y-3">{GUIDES.filter(g => g.track === track).map(g => <Row key={g.id} icon={g.icon} fa={g.fa} sub={g.parts.map(p => p.h.split(':')[0]).slice(0, 3).join('، ')} onClick={() => enter(g.id)} />)}</div>
      ) : (
        <div className="space-y-6">
          <Button className="w-full" onClick={fresh} disabled={busy}>{busy ? 'در حال ساختن موضوع…' : '✨ یک موضوع تازه بده'}</Button>
          {sections.filter(x => x[1].length).map(([fa, ts]) => <section key={fa} className="space-y-3"><h2 className="px-1 text-sm font-bold text-slate-400">{fa}</h2>{ts.map(row)}</section>)}
        </div>
      )}
    </Page>
  )
}

const GuideParts = ({ g }: { g: Guide }) => (
  <div className="space-y-4">
    {g.parts.map(p => (
      <Card key={p.h}>
        <p className="font-extrabold">{p.h}</p>
        <p className="mt-2 leading-8 text-slate-300">{p.p}</p>
        {p.ex?.map(([en, fa]) => <div key={en} className="mt-3 rounded-2xl bg-white/5 p-3"><p dir="ltr" className="en text-left leading-7">{en}</p><p className="mt-1 text-sm leading-6 text-slate-400">{fa}</p></div>)}
      </Card>
    ))}
  </div>
)

function GuidePage({ g, onBack }: { g: Guide; onBack: () => void }) {
  const [ask, setAsk] = useState(false)
  return (
    <Page title={g.fa} action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={onBack}>برگشت</Button>}>
      <GuideParts g={g} />
      <div className="h-16" />
      <AskFab onClick={() => setAsk(true)} />
      <AskSheet open={ask} onClose={() => setAsk(false)} track={g.track} hints={['یک مثال دیگر بزن', 'اشتباه رایج در این بخش چیست؟']} context={`A writing lesson: ${g.fa}\n${g.parts.map(p => `${p.h}\n${p.p}\n${(p.ex ?? []).map(e => e.join(' = ')).join('\n')}`).join('\n\n')}`} />
    </Page>
  )
}

function Editor({ t, onBack }: { t: WritingTask; onBack: () => void }) {
  const ielts = t.track === 'ielts'
  const past = useApp(studyOf).essays.filter(e => e.task === t.id)
  const [text, setText] = useState(() => studyOf(getState()).drafts[t.id] ?? '')
  const [timer, setTimer] = useState(false)
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState<EssayLog | null>(null)
  const [ask, setAsk] = useState(false)
  const [guide, setGuide] = useState(false)
  const clock = useClock(timer, t.minutes * 60, () => toast('وقت تمام شد. جمله‌ات را تمام کن و بفرست.'))
  const n = countWords(text)
  const g = GUIDES.find(x => x.id === (GUIDE_FOR[t.kind] ?? 'g-types'))!
  const change = (v: string) => { setText(v); setStudy(s => { if (v) s.drafts[t.id] = v; else delete s.drafts[t.id] }) }

  const submit = async () => {
    if (!hasAi()) { toast('برای تصحیح، کلید رایگان هوش مصنوعی لازم است. نوشته‌ات ذخیره شده است.'); return }
    setBusy(true); setTimer(false)
    window.scrollTo({ top: 0 })
    try {
      const fb = await gradeWriting(t, text, n)
      const log: EssayLog = { id: uid(), task: t.id, track: t.track, date: new Date().toISOString(), words: n, text, fb }
      setState(s => {
        const st = s.study!
        st.essays = [...st.essays, log].slice(-40)
        delete st.drafts[t.id]
        for (const e of fb.errors) {
          const c = s.errors[e.category] ?? { category: e.category, labelFa: ERROR_CATEGORIES[e.category], count: 0, lastSeen: '', examples: [] }
          c.count += 1; c.lastSeen = log.date
          c.examples = [{ wrong: e.wrong, right: e.right }, ...c.examples].slice(0, 5)
          s.errors[e.category] = c
        }
      })
      fb.errors.forEach(e => addCard({ kind: 'error', front: e.right, back: `${e.explainFa}\n✗ ${e.wrong}`, source: `writing: ${t.fa}` }))
      bumpDay({ minutes: Math.min(t.minutes * 1.3, Math.max(2, clock.secs / 60, n / 15)) })
      setRes(log)
    } catch (e) { toast(aiErrorFa(e)) }
    setBusy(false)
  }

  return (
    <Page title={t.fa} subtitle={KIND[t.kind]} action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={onBack}>برگشت</Button>}>
      {busy ? <Card><Busy fa={ielts ? 'در حال تصحیح با چهار معیار آیلتس…' : 'در حال خواندن نوشته‌ات…'} /></Card> : res ? (
        <Feedback e={res} t={t} onAgain={() => { change(res.text); setRes(null); window.scrollTo({ top: 0 }) }} onBack={onBack} />
      ) : (
        <div className="space-y-4">
          <Card>
            <p dir="ltr" className="en text-left text-lg font-semibold leading-8">{t.q}</p>
            <p className="mt-3 text-sm text-slate-400">حداقل {faNum(t.min)} کلمه · حدود {faNum(t.minutes)} دقیقه</p>
          </Card>
          {t.chart && <Card><ChartView c={t.chart} /></Card>}
          <Fold title="🧭 چه ساختاری بنویسم؟">
            <ol className="list-inside list-decimal space-y-2 leading-8 text-slate-300">{t.plan.map(p => <li key={p}>{p}</li>)}</ol>
            <Button variant="soft" className="mt-3 w-full text-sm" onClick={() => setGuide(true)}>آموزش کامل این نوع نوشته</Button>
          </Fold>
          <Fold title="🧰 عبارت‌های به‌دردبخور">
            <ul className="space-y-2">{t.phrases.map(([en, fa]) => (
              <li key={en} className="flex items-center gap-3"><button className="shrink-0 rounded-xl border border-white/10 px-3 py-1.5 text-xs font-bold text-mint" onClick={() => saveCard({ kind: 'phrase', front: en, back: fa, source: `writing: ${t.fa}` })}>+ کارت</button><span className="flex-1 text-sm text-slate-300">{fa}</span><b dir="ltr" className="en text-left text-sm">{en}</b></li>
            ))}</ul>
          </Fold>
          <div>
            <div className="mb-2 flex items-center justify-between px-1 text-sm">
              <span className={n >= t.min ? 'font-bold text-ok' : 'text-slate-400'}>{faNum(n)} از {faNum(t.min)} کلمه</span>
              <button className="font-bold text-mint" onClick={() => setTimer(!timer)}>{timer ? <span className="en tabular-nums">{mmss(clock.left ?? 0)} ✕</span> : '⏱️ شروع زمان'}</button>
            </div>
            <textarea dir="ltr" value={text} onChange={e => change(e.target.value)} rows={ielts ? 14 : 7} aria-label="نوشتهٔ تو" placeholder="Start writing here…" autoCorrect="off" spellCheck={false}
              className="en w-full rounded-3xl border border-white/10 bg-white/5 p-4 leading-8 outline-none focus:border-mint/50" />
            <p className="mt-1 px-1 text-xs leading-6 text-slate-500">خودکار ذخیره می‌شود. بین پاراگراف‌ها یک خط خالی بگذار.{ielts ? ' تصحیح‌کنندهٔ املا خاموش است، مثل آزمون.' : ''}</p>
          </div>
          <Button className="w-full" onClick={submit} disabled={n < Math.min(15, t.min)}>{ielts ? 'تصحیح کن و نمره بده' : 'نظر بده'}</Button>
          {t.model && <Fold title="📄 نمونه‌جواب با توضیح"><p className="mb-3 text-sm leading-7 text-amber">اول خودت بنویس، بعد نگاه کن. حفظ نکن؛ ساختار را ببین.</p><Model t={t} /></Fold>}
          {past.length > 0 && <Fold title={`🗂️ نوشته‌های قبلی (${faNum(past.length)})`}><div className="space-y-2">{[...past].reverse().map(e => <button key={e.id} onClick={() => { setRes(e); window.scrollTo({ top: 0 }) }} className="flex w-full items-center justify-between rounded-2xl bg-white/5 px-4 py-3 text-sm"><span>{new Date(e.date).toLocaleDateString('fa-IR')} · {faNum(e.words)} کلمه</span>{e.fb?.band ? <b>باند {faNum(e.fb.band)}</b> : <span>دیدن</span>}</button>)}</div></Fold>}
          <div className="h-16" />
        </div>
      )}
      {!busy && <AskFab onClick={() => setAsk(true)} />}
      <Sheet open={guide} onClose={() => setGuide(false)} title={g.fa}><GuideParts g={g} /></Sheet>
      <AskSheet open={ask} onClose={() => setAsk(false)} track={t.track} hints={res ? ['چطور یک نیم‌نمره بالاتر بروم؟', 'مهم‌ترین اشتباهم چیست؟'] : ['این سؤال دقیقاً چه می‌خواهد؟', 'دو ایدهٔ خوب پیشنهاد بده', 'مقدمه را چطور شروع کنم؟']}
        context={`WRITING TASK (${KIND[t.kind]}): ${t.q}\n${t.chart ? `Data: ${JSON.stringify(t.chart)}\n` : ''}Plan: ${t.plan.join(' / ')}\n\nTHE LEARNER'S TEXT SO FAR:\n${res?.text || text || '(nothing yet)'}\n${res?.fb ? `Feedback already given: ${JSON.stringify(res.fb)}` : 'Help with ideas, structure, words and grammar, but do not write the whole answer for them.'}`} />
    </Page>
  )
}

const Model = ({ t }: { t: WritingTask }) => (
  <div className="space-y-4">{t.model!.map((m, i) => <div key={i}><p dir="ltr" className="en whitespace-pre-line text-left leading-8">{m.t}</p><p className="mt-2 rounded-2xl bg-mint/10 p-3 text-sm leading-7 text-slate-200">{m.n}</p></div>)}</div>
)

function Feedback({ e, t, onAgain, onBack }: { e: EssayLog; t: WritingTask; onAgain: () => void; onBack: () => void }) {
  const f = e.fb as WritingFeedback
  const crit = [['پاسخ به سؤال', f.ta], ['انسجام', f.cc], ['واژگان', f.lr], ['گرامر', f.gra]] as const
  return (
    <div className="space-y-4">
      <Card className="flex items-center gap-5">
        {f.band && <Ring value={f.band / 9} size={96} stroke={9}><div className="text-center"><p className="text-2xl font-extrabold">{faNum(f.band)}</p><p className="text-[10px] text-slate-400">باند تخمینی</p></div></Ring>}
        <p className="flex-1 text-sm leading-7">{f.summaryFa}</p>
      </Card>
      {f.band && <Card className="grid grid-cols-4 gap-2 text-center">{crit.map(([fa, v]) => <div key={fa}><p className="text-xl font-extrabold">{faNum(v ?? '')}</p><p className="text-xs leading-5 text-slate-400">{fa}</p></div>)}</Card>}
      {t.track === 'ielts' && <p className="px-1 text-xs leading-6 text-slate-500">نمره را هوش مصنوعی با معیارهای عمومی آیلتس تخمین زده و ممکن است حدود نیم تا یک نمره با ممتحن واقعی فرق کند.{e.words < t.min ? ` متن ${faNum(t.min - e.words)} کلمه کمتر از حداقل بود و این نمره را کم می‌کند.` : ''}</p>}
      {f.points.map(p => <Card key={p.labelFa}><p className="font-extrabold">{p.labelFa}</p>{p.good && <p className="mt-2 text-sm leading-7 text-slate-300"><b className="text-ok">خوب: </b>{p.good}</p>}{p.fix && <p className="mt-1 text-sm leading-7 text-slate-300"><b className="text-amber">بهتر کن: </b>{p.fix}</p>}</Card>)}
      {f.errors.length > 0 && (
        <Card>
          <p className="mb-3 font-extrabold">خطاها <span className="text-xs font-normal text-slate-400">(به کارت‌های مرور اضافه شد)</span></p>
          <div className="space-y-3">{f.errors.map((x, i) => <div key={i} className="rounded-2xl bg-white/5 p-3"><p dir="ltr" className="en text-left text-coral line-through decoration-coral/60">{x.wrong}</p><p dir="ltr" className="en text-left font-semibold text-ok">{x.right}</p><p className="mt-1.5 text-sm leading-6 text-slate-300">{x.explainFa}</p></div>)}</div>
        </Card>
      )}
      {f.better && <Card><p className="font-extrabold">یک پله بهتر</p><p dir="ltr" className="en mt-3 text-left leading-7 text-slate-400">{f.better.from}</p><p dir="ltr" className="en mt-2 text-left font-semibold leading-7 text-mint">{f.better.to}</p><p className="mt-2 text-sm leading-7 text-slate-300">{f.better.whyFa}</p></Card>}
      <Fold title="نوشتهٔ تو"><p dir="ltr" className="en whitespace-pre-line text-left leading-8 text-slate-300">{e.text}</p></Fold>
      {t.model && <Fold title="📄 نمونه‌جواب با توضیح"><Model t={t} /></Fold>}
      <div className="grid grid-cols-2 gap-2"><Button variant="soft" onClick={onAgain}>بازنویسی کن</Button><Button onClick={onBack}>موضوع بعدی</Button></div>
      <div className="h-16" />
    </div>
  )
}
