import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Card, Page, Pill, Ring, faNum, toast } from '../../components/ui'
import { LISTENING_DAILY } from '../../data/study/listeningDaily'
import { LISTENING_IELTS } from '../../data/study/listeningIelts'
import TIMINGS from '../../data/study/timings.json'
import { totalQs, type ListeningTest } from '../../data/study/types'
import { bumpDay, setStudy, studyOf, trackNow, useApp } from '../../lib/store'
import { bandOf, gradeGroups, type Answers } from '../../lib/study'
import { mmss } from '../../lib/useCapture'
import { useNav, useSub } from '../../nav'
import { AskFab, AskSheet, Fold, Questions, Row, Segment, TapText, WordSheet, saveCard, useKept, type Picked } from './parts'

const TIMES = TIMINGS as unknown as Record<string, { dur: number; marks: [line: number, char: number, start: number][] }>
const PART: Record<number, { fa: string; sub: string }> = {
  1: { fa: 'پارت ۱', sub: 'گفتگوی تلفنی و پر کردن فرم: اسم، عدد، تاریخ' },
  2: { fa: 'پارت ۲', sub: 'یک نفر دربارهٔ یک مکان یا برنامه توضیح می‌دهد' },
  3: { fa: 'پارت ۳', sub: 'بحث دانشجوها با استاد دربارهٔ درس و پروژه' },
  4: { fa: 'پارت ۴', sub: 'سخنرانی دانشگاهی، بدون مکث وسط' },
}

export default function Listening({ id }: { id?: string }) {
  const nav = useNav()
  const track = useApp(trackNow)
  const tests = useApp(s => studyOf(s).tests)
  const { sub, enter, back } = useSub('listening', id)
  const list = track === 'ielts' ? LISTENING_IELTS : LISTENING_DAILY
  const open = list.find(t => t.id === sub)
  if (open) return <Player key={open.id} t={open} onBack={back} />
  const row = (t: ListeningTest) => {
    const l = tests.filter(x => x.id === t.id).at(-1)
    return <Row key={t.id} icon={t.icon} fa={t.fa} ltr={t.title} sub={`${faNum(mmss(Math.round(TIMES[t.id]?.dur ?? 0)))} دقیقه · ${faNum(totalQs(t.groups))} سؤال`} onClick={() => enter(t.id)}
      right={l ? <Pill tone={l.right / l.total >= 0.7 ? 'mint' : 'amber'}>{faNum(l.right)}/{faNum(l.total)}</Pill> : undefined} />
  }
  return (
    <Page title="لیسنینگ" subtitle={track === 'ielts' ? 'چهار پارت آزمون، با لهجه‌های بریتانیایی و آمریکایی' : 'صدای واقعی زندگی در آمریکا'}
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      {track === 'ielts' ? (
        <div className="space-y-6">
          {[1, 2, 3, 4].map(p => (
            <section key={p} className="space-y-3">
              <div className="px-1"><h2 className="font-extrabold">{PART[p].fa}</h2><p className="text-sm text-slate-400">{PART[p].sub}</p></div>
              {list.filter(t => t.part === p).map(row)}
            </section>
          ))}
          <Fold title="💡 چطور گوش بدهم؟">
            <ul className="list-inside list-disc space-y-2 text-sm leading-7 text-slate-300">
              <li>قبل از پخش، سؤال‌ها را بخوان و حدس بزن جواب چه نوعی است: عدد، اسم، جا یا روز.</li>
              <li>گوینده گاهی حرفش را اصلاح می‌کند (Actually, …). جواب معمولاً حرف دوم است.</li>
              <li>اگر یک سؤال را از دست دادی، رهایش کن و برو سراغ بعدی. سؤال‌ها به ترتیبِ صدا می‌آیند.</li>
              <li>املا مهم است؛ s جمع را جا نینداز و به حد کلمه‌ها توجه کن.</li>
            </ul>
          </Fold>
        </div>
      ) : <div className="space-y-3">{list.map(row)}</div>}
    </Page>
  )
}

function Player({ t, onBack }: { t: ListeningTest; onBack: () => void }) {
  const ielts = t.track === 'ielts'
  const total = totalQs(t.groups)
  const time = TIMES[t.id] ?? { dur: 0, marks: [] }
  const [mode, setMode] = useState<'learn' | 'exam' | null>(null)
  const [ans, setAns, clearAns] = useKept<Answers>(`l:${t.id}`, {})
  const [marks, setMarks] = useState<boolean[] | null>(null)
  const [view, setView] = useState<'qs' | 'text'>('qs')
  const [src, setSrc] = useState('')
  const [err, setErr] = useState(0)
  const [failed, setFailed] = useState(false)
  const [now, setNow] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(1)
  const [spent, setSpent] = useState(false)
  const [picked, setPicked] = useState<Picked | null>(null)
  const [ask, setAsk] = useState<{ open: boolean; q: string; n: number }>({ open: false, q: '', n: 0 })
  const el = useRef<HTMLAudioElement>(null)
  const heard = useRef(0)
  const exam = mode === 'exam' && !marks
  const answered = Object.values(ans).filter(v => v !== '').length
  const right = marks?.filter(Boolean).length ?? 0

  // The whole file is fetched first: seeking then works offline and inside the installed app, where range requests can fail.
  useEffect(() => {
    let url = '', gone = false
    setFailed(false)
    fetch(`${import.meta.env.BASE_URL}audio/${t.id}.mp3`).then(async r => {
      if (!r.ok) throw new Error(String(r.status))
      const b = await r.blob()
      if (gone) return
      url = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }))
      setSrc(url)
    }).catch(() => { if (!gone) setFailed(true) })
    return () => { gone = true; if (url) URL.revokeObjectURL(url) }
  }, [t.id, err])

  const play = () => { if (!el.current) return; el.current.playbackRate = exam ? 1 : rate; el.current.play().catch(() => toast('پخش نشد. یک بار دیگر بزن.')) }
  const seek = (s: number) => { if (el.current) { el.current.currentTime = Math.max(0, s); play() } }
  const finish = () => {
    el.current?.pause()
    const m = gradeGroups(t.groups, ans)
    const r = m.filter(Boolean).length
    setMarks(m)
    setStudy(s => { s.tests.push({ id: t.id, skill: 'listening', track: t.track, date: new Date().toISOString(), right: r, total, exam: mode === 'exam', ...(ielts ? { band: bandOf('listening', r, total) } : {}) }) })
    bumpDay({ minutes: Math.min(20, Math.max(1, heard.current / 60 + 1)) })
    window.scrollTo({ top: 0 })
  }
  const again = () => { clearAns(); setMarks(null); setMode(null); setSpent(false); setNow(0); setView('qs'); heard.current = 0; if (el.current) el.current.currentTime = 0; window.scrollTo({ top: 0 }) }

  // Sentence pieces of the transcript with their start times
  const pieces = useMemo(() => t.lines.map(([who, text], li) => {
    const ms = time.marks.filter(m => m[0] === li)
    return { who, parts: ms.length ? ms.map((m, i) => ({ text: text.slice(m[1], ms[i + 1]?.[1] ?? text.length).trim(), at: m[2] })) : [{ text, at: 0 }] }
  }), [t, time])
  const current = [...time.marks].reverse().find(m => m[2] <= now + 0.05)?.[2] ?? -1
  const openText = !!marks || mode === 'learn'

  return (
    <Page title={t.fa} subtitle={<span className="en">{t.title}</span>} action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => { if (marks) clearAns(); onBack() }}>برگشت</Button>}>
      <audio ref={el} src={src || undefined} preload="auto"
        onTimeUpdate={e => { const c = e.currentTarget.currentTime; if (c > now && c - now < 2) heard.current += c - now; setNow(c) }}
        onPlay={() => { setPlaying(true); setSpent(true) }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      {!mode ? (
        <div className="space-y-3">
          {ielts && <Card><p className="font-extrabold">{PART[t.part].fa}</p><p className="mt-1 text-sm leading-7 text-slate-400">{PART[t.part].sub}</p></Card>}
          <Row icon="🎧" fa="تمرین" sub="مکث، برگشت ۵ ثانیه و سرعت کمتر آزاد است. متن را هر وقت خواستی باز کن." onClick={() => setMode('learn')} />
          <Row icon="⏱️" fa={ielts ? 'مثل جلسهٔ آزمون' : 'فقط یک بار، مثل زندگی واقعی'} sub="صدا فقط یک بار پخش می‌شود، بدون مکث. متن بعد از پایان می‌آید." onClick={() => setMode('exam')} />
        </div>
      ) : (
        <div className="space-y-4">
          {marks && (
            <Card className="flex items-center gap-5">
              <Ring value={right / total} size={92} stroke={9}><p className="text-xl font-extrabold">{faNum(right)}/{faNum(total)}</p></Ring>
              <div className="flex-1">
                <p className="font-extrabold">{ielts ? `باند تخمینی لیسنینگ: ${faNum(bandOf('listening', right, total))}` : right / total >= 0.8 ? 'گوش‌ات خوب کار می‌کند!' : 'متن را باز کن و یک بار دیگر گوش بده'}</p>
                <p className="mt-1 text-sm leading-6 text-slate-400">{ielts ? 'از روی یک پارت؛ آزمون واقعی چهار پارت و ۴۰ سؤال دارد. ' : ''}حالا متن را با صدا دنبال کن و روی هر کلمه بزن.</p>
              </div>
            </Card>
          )}
          <div className="sticky top-0 z-20 -mx-4 space-y-2 bg-ink-900/95 px-4 py-2 safe-top">
            <div className="glass rounded-3xl p-3">
              {failed ? <p className="text-center text-sm">صدا بارگیری نشد. <button className="font-bold text-mint" onClick={() => setErr(err + 1)}>دوباره</button></p> : (
                <>
                  <div className="flex items-center gap-3">
                    <button aria-label={playing ? 'مکث' : 'پخش'} disabled={!src || (exam && spent)} onClick={() => (playing ? el.current?.pause() : play())}
                      className="grid h-13 w-13 shrink-0 place-items-center rounded-full bg-gradient-to-br from-mint to-violet text-ink-950 disabled:opacity-40">
                      {!src ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" /> : playing ? <span className="flex gap-1"><i className="h-5 w-1.5 rounded bg-ink-950" /><i className="h-5 w-1.5 rounded bg-ink-950" /></span> : <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>}
                    </button>
                    <div className="min-w-0 flex-1" dir="ltr">
                      {exam ? <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-mint" style={{ width: `${(now / Math.max(1, time.dur)) * 100}%` }} /></div>
                        : <input type="range" aria-label="جای پخش" min={0} max={time.dur} step={0.1} value={now} onChange={e => { if (el.current) el.current.currentTime = +e.target.value; setNow(+e.target.value) }} className="w-full accent-mint" />}
                      <p className="en mt-1 text-xs tabular-nums text-slate-400">{mmss(Math.floor(now))} / {mmss(Math.round(time.dur))}</p>
                    </div>
                    {!exam && <button aria-label="پنج ثانیه عقب" onClick={() => seek(now - 5)} className="en rounded-xl border border-white/10 px-3 py-2 text-sm font-bold">−5s</button>}
                    {!exam && <button aria-label="سرعت پخش" onClick={() => { const r = rate === 1 ? 0.75 : rate === 0.75 ? 0.9 : 1; setRate(r); if (el.current) el.current.playbackRate = r }} className="en rounded-xl border border-white/10 px-3 py-2 text-sm font-bold">{rate}×</button>}
                  </div>
                  {exam && !spent && <p className="mt-2 text-center text-xs leading-5 text-slate-400">اول سؤال‌ها را بخوان، بعد پخش را بزن. فقط یک بار پخش می‌شود.</p>}
                </>
              )}
            </div>
            {openText && <Segment id="listen" value={view} onChange={v => { setView(v); window.scrollTo({ top: 0 }) }} options={[['qs', `سؤال‌ها ${faNum(answered)}/${faNum(total)}`], ['text', 'متن گفتگو']]} />}
          </div>
          {view === 'qs' || !openText ? (
            <>
              <Questions groups={t.groups} seed={t.id} ans={ans} set={(i, v) => setAns(a => ({ ...a, [i]: v }))} marks={marks} track={t.track} />
              {marks ? <div className="grid grid-cols-2 gap-2"><Button variant="soft" onClick={again}>دوباره</Button><Button onClick={() => { setView('text'); window.scrollTo({ top: 0 }) }}>دیدن متن با صدا</Button></div>
                : <Button className="w-full" onClick={finish} disabled={!answered || (exam && playing)}>{exam && playing ? 'تا پایان صدا صبر کن' : answered < total ? `پایان (${faNum(total - answered)} سؤال بی‌جواب)` : 'پایان و دیدن جواب‌ها'}</Button>}
            </>
          ) : (
            <>
              <Card className="space-y-4">
                {pieces.map((l, i) => (
                  <div key={i}>
                    <p className="en text-left text-xs font-bold text-slate-500" dir="ltr">{l.who}</p>
                    {l.parts.map((p, k) => (
                      <div key={k} dir="ltr" className={`-mx-2 flex items-start gap-2 rounded-xl px-2 ${current === p.at ? 'bg-mint/12' : ''}`}>
                        <button aria-label="پخش از اینجا" onClick={() => seek(p.at)} className="mt-1.5 shrink-0 text-xs text-slate-500">▶</button>
                        <TapText text={p.text} picked={picked} onPick={x => { el.current?.pause(); setPicked(x) }} className="flex-1 leading-8" />
                      </div>
                    ))}
                  </div>
                ))}
              </Card>
              {t.gloss.length > 0 && (
                <Fold title={`📚 کلمه‌های مهم (${faNum(t.gloss.length)})`}>
                  <ul className="space-y-2">{t.gloss.map(([w, fa]) => (
                    <li key={w} className="flex items-center gap-3"><button className="shrink-0 rounded-xl border border-white/10 px-3 py-1.5 text-xs font-bold text-mint" onClick={() => saveCard({ kind: w.includes(' ') ? 'phrase' : 'vocab', front: w, back: fa, example: t.lines.find(l => l[1].toLowerCase().includes(w.toLowerCase()))?.[1], source: `listening: ${t.title}` })}>+ کارت</button><span className="flex-1 text-sm text-slate-300">{fa}</span><b dir="ltr" className="en text-left">{w}</b></li>
                  ))}</ul>
                </Fold>
              )}
              <AskFab onClick={() => setAsk(a => ({ ...a, open: true }))} />
            </>
          )}
          <div className="h-16" />
        </div>
      )}
      <WordSheet picked={picked} setPicked={setPicked} gloss={t.gloss} track={t.track} source={`listening: ${t.title}`} onAsk={q => setAsk(a => ({ open: true, q, n: a.n + 1 }))} />
      <AskSheet open={ask.open} onClose={() => setAsk(a => ({ ...a, open: false }))} track={t.track} ask={ask} hints={['خلاصهٔ این گفتگو چیست؟', 'کدام عبارت‌ها را در زندگی واقعی زیاد می‌شنوم؟', 'کجاها کلمه‌ها به هم می‌چسبند؟']}
        context={`Transcript of a listening text: ${t.title}\n\n${t.lines.map(([w, x]) => `${w}: ${x}`).join('\n')}`} />
    </Page>
  )
}
