import { useMemo, useState } from 'react'
import { Button, Card, Page, Pill, Ring, faNum, toast } from '../../components/ui'
import { READING_DAILY } from '../../data/study/readingDaily'
import { READING_IELTS } from '../../data/study/readingIelts'
import { totalQs, type ReadingText } from '../../data/study/types'
import { aiErrorFa, hasAi } from '../../lib/ai'
import { bumpDay, setStudy, studyOf, trackNow, useApp } from '../../lib/store'
import { bandOf, gradeGroups, writeReading, type Answers } from '../../lib/study'
import { mmss } from '../../lib/useCapture'
import { useNav, useSub } from '../../nav'
import { AskFab, AskSheet, Busy, Fold, Questions, Row, Segment, TapText, WordSheet, saveCard, useClock, useKept, type Picked } from './parts'

const TOPICS = {
  ielts: ['Sleep', 'Ocean exploration', 'The history of writing', 'Urban farming', 'Artificial intelligence', 'Migration of birds', 'Archaeology', 'Child psychology'],
  daily: ['Renting an apartment', 'Health insurance', 'A weekend road trip', 'Tipping', 'Moving to a new city', 'A pharmacy notice', 'Grocery shopping', 'Job hunting'],
}

export default function Reading({ id }: { id?: string }) {
  const nav = useNav()
  const track = useApp(trackNow)
  const st = useApp(studyOf)
  const { sub, enter, back } = useSub('reading', id)
  const [topic, setTopic] = useState('')
  const [stage, setStage] = useState('')
  const own = st.texts.filter(t => t.track === track)
  const list = [...own, ...(track === 'ielts' ? READING_IELTS : READING_DAILY)]
  const open = list.find(t => t.id === sub)
  if (open) return <Reader key={open.id} t={open} onBack={back} />

  const last = (tid: string) => st.tests.filter(x => x.id === tid).at(-1)
  const make = async (tp: string) => {
    if (!tp.trim() || stage) return
    if (!hasAi()) { toast('برای ساختن متن تازه، کلید رایگان هوش مصنوعی لازم است.'); return }
    setStage('شروع…')
    try {
      const t = await writeReading(tp, track, setStage)
      setStudy(s => { s.texts = [t, ...s.texts].slice(0, 12) })
      setTopic('')
      enter(t.id)
    } catch (e) { toast(aiErrorFa(e).replace('خطای سرویس هوش مصنوعی: ', '')) }
    setStage('')
  }

  return (
    <Page title="ریدینگ" subtitle={track === 'ielts' ? 'متن‌های بلند آکادمیک با سؤال‌های واقعی آیلتس' : 'چیزهایی که در آمریکا واقعاً جلویت می‌آید'}
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      {stage ? <Card><Busy fa={stage} /><p className="text-center text-xs text-slate-500">حدود یک دقیقه طول می‌کشد. همین‌جا بمان.</p></Card> : (
        <div className="space-y-3">
          {list.map(t => {
            const l = last(t.id)
            return <Row key={t.id} icon={t.icon} fa={t.fa} ltr={t.title} onClick={() => enter(t.id)}
              sub={`${faNum(totalQs(t.groups))} سؤال · ${faNum(t.minutes)} دقیقه${t.ai ? ' · ساختهٔ هوش مصنوعی' : ''}`}
              right={l ? <Pill tone={l.right / l.total >= 0.7 ? 'mint' : 'amber'}>{faNum(l.right)}/{faNum(l.total)}</Pill> : undefined} />
          })}
          <Card className="space-y-3">
            <p className="font-extrabold">✨ متن تازه با موضوع دلخواه</p>
            <p className="text-sm leading-7 text-slate-400">هوش مصنوعی متن و سؤال می‌نویسد، بعد جواب‌ها یک بار جداگانه بررسی می‌شود و سؤال مشکوک حذف می‌شود.</p>
            <form className="flex gap-2" onSubmit={e => { e.preventDefault(); void make(topic) }}>
              <input dir="auto" value={topic} onChange={e => setTopic(e.target.value)} placeholder="مثلاً Sleep" aria-label="موضوع متن" className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-mint/50" />
              <Button type="submit" className="!px-4" disabled={!topic.trim()}>بنویس</Button>
            </form>
            <div className="flex flex-wrap gap-2" dir="ltr">
              {TOPICS[track].map(x => <button key={x} onClick={() => make(x)} className="en rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm">{x}</button>)}
            </div>
          </Card>
        </div>
      )}
    </Page>
  )
}

function Reader({ t, onBack }: { t: ReadingText; onBack: () => void }) {
  const ielts = t.track === 'ielts'
  const total = totalQs(t.groups)
  const [mode, setMode, clearMode] = useKept<'learn' | 'exam' | null>(`rmode:${t.id}`, null)
  const [ans, setAns, clearAns] = useKept<Answers>(`r:${t.id}`, {})
  const [view, setView] = useState<'text' | 'qs'>('text')
  const [marks, setMarks] = useState<boolean[] | null>(null)
  const [picked, setPicked] = useState<Picked | null>(null)
  const [ask, setAsk] = useState<{ open: boolean; q: string; n: number }>({ open: false, q: '', n: 0 })
  const exam = mode === 'exam' && !marks
  const clock = useClock(!!mode && !marks, mode === 'exam' ? t.minutes * 60 : null, () => { toast('وقت تمام شد'); finish() })
  const answered = Object.values(ans).filter(v => v !== '').length
  const words = useMemo(() => t.paras.join(' ').split(/\s+/).length, [t])
  const right = marks?.filter(Boolean).length ?? 0

  const finish = () => {
    if (marks) return
    const m = gradeGroups(t.groups, ans)
    const r = m.filter(Boolean).length
    setMarks(m)
    setStudy(s => { s.tests.push({ id: t.id, skill: 'reading', track: t.track, date: new Date().toISOString(), right: r, total, exam: mode === 'exam', ...(ielts ? { band: bandOf('reading', r, total) } : {}) }) })
    bumpDay({ minutes: Math.min(t.minutes * 1.5, Math.max(1, clock.secs / 60)) })
    setView('qs')
    window.scrollTo({ top: 0 })
  }
  const again = () => { clearAns(); clearMode(); setMarks(null); setView('text'); window.scrollTo({ top: 0 }) }
  const leave = () => { if (marks) { clearAns(); clearMode() } onBack() }
  const pick = (p: Picked) => { if (exam) { toast('در حالت آزمون، معنی کلمه بعد از پایان باز می‌شود'); return } setPicked(p) }
  const context = `Title: ${t.title}\n\n${t.paras.map((p, i) => `[Paragraph ${i + 1}] ${p}`).join('\n\n')}${marks ? '\n\nThe learner has finished the questions.' : '\n\nThe learner is still working on comprehension questions about this text. Explain words, sentences and ideas freely, but do not hand over the answer to a question; point to the paragraph to reread.'}`

  return (
    <Page title={t.fa} subtitle={<span className="en">{t.title}</span>} action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={leave}>برگشت</Button>}>
      {!mode ? (
        <div className="space-y-3">
          <Card className="space-y-2">
            <div className="flex flex-wrap gap-2"><Pill tone="violet"><span className="en">{t.level}</span></Pill><Pill tone="slate">{faNum(words)} کلمه</Pill><Pill tone="slate">{faNum(total)} سؤال</Pill></div>
            {t.ai && <p className="text-xs leading-6 text-slate-500">این متن را هوش مصنوعی نوشته است؛ اگر جوابی به نظرت غلط بود، احتمالش هست.</p>}
          </Card>
          <Row icon="📖" fa="با کمک یاد بگیر" sub="روی هر کلمه بزن تا معنی‌اش بیاید، هر سؤالی داشتی از متن بپرس. بدون زمان." onClick={() => setMode('learn')} />
          <Row icon="⏱️" fa={ielts ? 'مثل جلسهٔ آزمون' : 'بدون کمک، با زمان'} sub={`${faNum(t.minutes)} دقیقه، بدون معنی کلمه. کمک‌ها بعد از پایان باز می‌شود.`} onClick={() => setMode('exam')} />
          {ielts && (
            <Fold title="💡 روش سه‌مرحله‌ای ریدینگ">
              <ol className="list-inside list-decimal space-y-2 text-sm leading-7 text-slate-300">
                <li>دو دقیقه: عنوان و جملهٔ اول هر پاراگراف را بخوان تا نقشهٔ متن دستت بیاید.</li>
                <li>سؤال را بخوان، کلمهٔ کلیدی را پیدا کن (اسم، عدد، سال) و همان را در متن بگرد. سؤال معمولاً همان حرف را با کلمه‌های دیگر می‌گوید.</li>
                <li>جملهٔ دقیق را پیدا کن و با سؤال مقایسه کن. اگر متن چیزی نمی‌گوید، Not given است. جای خالی نگذار؛ جواب غلط نمرهٔ منفی ندارد.</li>
              </ol>
            </Fold>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {marks && (
            <Card className="flex items-center gap-5">
              <Ring value={right / total} size={92} stroke={9}><p className="text-xl font-extrabold">{faNum(right)}/{faNum(total)}</p></Ring>
              <div className="flex-1">
                {ielts ? <p className="font-extrabold">باند تخمینی ریدینگ: {faNum(bandOf('reading', right, total))}</p> : <p className="font-extrabold">{right / total >= 0.8 ? 'عالی فهمیدی!' : right / total >= 0.5 ? 'خوب بود' : 'یک بار دیگر آرام‌تر بخوان'}</p>}
                <p className="mt-1 text-sm leading-6 text-slate-400">{ielts ? 'از روی یک متن؛ آزمون واقعی سه متن و ۴۰ سؤال دارد. ' : ''}توضیح هر سؤال زیرش آمده و حالا می‌توانی معنی هر کلمه را بپرسی.</p>
              </div>
            </Card>
          )}
          <div className="sticky top-0 z-20 -mx-4 space-y-2 bg-ink-900/95 px-4 py-2 safe-top">
            <Segment id="reader" value={view} onChange={v => { setView(v); window.scrollTo({ top: 0 }) }} options={[['text', 'متن'], ['qs', `سؤال‌ها ${faNum(answered)}/${faNum(total)}`]]} />
            {!marks && <p className={`en text-center text-sm font-bold tabular-nums ${clock.left !== null && clock.left < 120 ? 'text-coral' : 'text-slate-400'}`} dir="ltr">{mmss(clock.left ?? clock.secs)}</p>}
          </div>
          {view === 'text' ? (
            <>
              {!exam && <p className="px-1 text-sm text-slate-400">روی هر کلمه بزن تا معنی‌اش در همین جمله بیاید.</p>}
              <Card className="space-y-5">
                {t.paras.map((p, i) => (
                  <div key={i}>
                    {ielts && <p className="en mb-1 text-left text-xs font-bold text-slate-500" dir="ltr">{i + 1}</p>}
                    <TapText text={p} onPick={pick} picked={picked} className="text-[17px] leading-8 text-slate-100" />
                  </div>
                ))}
              </Card>
              {!exam && (
                <Fold title={`📚 کلمه‌های مهم این متن (${faNum(t.gloss.length)})`}>
                  <ul className="space-y-2">
                    {t.gloss.map(([w, fa]) => (
                      <li key={w} className="flex items-center gap-3">
                        <button className="shrink-0 rounded-xl border border-white/10 px-3 py-1.5 text-xs font-bold text-mint" onClick={() => saveCard({ kind: w.includes(' ') ? 'phrase' : 'vocab', front: w, back: fa, example: t.paras.join(' ').match(/[^.!?]+[.!?]/g)?.find(s => s.toLowerCase().includes(w.toLowerCase()))?.trim(), source: `reading: ${t.title}` })}>+ کارت</button>
                        <span className="flex-1 text-sm text-slate-300">{fa}</span><b dir="ltr" className="en text-left">{w}</b>
                      </li>
                    ))}
                  </ul>
                </Fold>
              )}
              <Button className="w-full" onClick={() => { setView('qs'); window.scrollTo({ top: 0 }) }}>برو سراغ سؤال‌ها</Button>
            </>
          ) : (
            <>
              <Questions groups={t.groups} seed={t.id} ans={ans} set={(i, v) => setAns(a => ({ ...a, [i]: v }))} marks={marks} track={t.track} />
              {marks ? <div className="grid grid-cols-2 gap-2"><Button variant="soft" onClick={again}>دوباره</Button><Button onClick={leave}>متن بعدی</Button></div>
                : <Button className="w-full" onClick={finish} disabled={!answered}>{answered < total ? `پایان (${faNum(total - answered)} سؤال بی‌جواب)` : 'پایان و دیدن جواب‌ها'}</Button>}
              <div className="h-16" />
            </>
          )}
          {!exam && <AskFab fa="از متن بپرس" onClick={() => setAsk(a => ({ ...a, open: true }))} />}
        </div>
      )}
      <WordSheet picked={picked} setPicked={setPicked} gloss={t.gloss} track={t.track} source={`reading: ${t.title}`} onAsk={q => setAsk(a => ({ open: true, q, n: a.n + 1 }))} />
      <AskSheet open={ask.open} onClose={() => setAsk(a => ({ ...a, open: false }))} context={context} track={t.track} ask={ask}
        hints={['خلاصهٔ این متن را ساده بگو', 'ایدهٔ اصلی هر پاراگراف چیست؟', 'سخت‌ترین جملهٔ متن را توضیح بده', 'چه گرامرهای مهمی در این متن هست؟']} />
    </Page>
  )
}
