import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import { Button, Card, IconBtn, MicIcon, Page, Pill, Ring, SpeakerIcon, faNum, toast } from '../components/ui'
import { bumpDay, getState, todayKey, trackNow } from '../lib/store'
import { trackOf } from '../lib/track'
import { review, Rating } from '../lib/srs'
import { compare } from '../lib/score'
import { browserSttSupported, listen, micErrorFa, speak, type Listener } from '../lib/speech'
import type { StoredCard } from '../lib/types'
import { useNav } from '../nav'

type Q = { card: StoredCard; promptFa: string; cue?: string; answers: string[] }

const answersOf = (front: string) => {
  const base = front.replace(/\s*\([^)]*\)/g, '').trim()
  return [front, base, ...base.split(/\s*\/\s*/)].filter(Boolean)
}

// Build tonight's set: today's new mistakes first (the sleep effect is largest for fresh material),
// then cards that will be due by tomorrow, then the weakest ones.
export function buildNightQuiz(cards: StoredCard[], n = 8): Q[] {
  const today = todayKey()
  const tomorrow = Date.now() + 36 * 3600e3
  const score = (c: StoredCard) =>
    (c.createdAt.slice(0, 10) === today ? 0 : 1) * 1e13 + (c.kind === 'error' ? 0 : 1) * 1e12 +
    (+new Date(c.fsrs.due) <= tomorrow ? 0 : 1) * 1e11 + Math.min(c.fsrs.stability * 1000, 1e10)
  return [...cards].sort((a, b) => score(a) - score(b)).slice(0, n).map(c => {
    if (c.kind === 'error') {
      const [explain, wrong] = c.back.split('\n✗ ')
      return { card: c, promptFa: 'این را درست بگو:', cue: wrong?.trim() || explain, answers: [c.front] }
    }
    if (c.kind === 'grammar') { const a = c.back.split('\n')[0]; return { card: c, promptFa: 'جای خالی را پر کن:', cue: c.front, answers: [a, c.front.replace('___', a)] } }
    return { card: c, promptFa: 'به انگلیسی چه می‌گویی؟', cue: c.back, answers: answersOf(c.front) }
  })
}

export default function Quiz() {
  const nav = useNav()
  const qs = useMemo(() => buildNightQuiz(getState().cards.filter(c => trackOf(c) === trackNow())), [])
  const [i, setI] = useState(0)
  const [val, setVal] = useState('')
  const [checked, setChecked] = useState<null | { ok: boolean; score: number }>(null)
  const [right, setRight] = useState(0)
  const [listening, setListening] = useState(false)
  const lis = useRef<Listener | null>(null)
  const q = qs[i]
  const done = i >= qs.length

  const check = (text = val) => {
    if (!text.trim()) return
    const best = Math.max(...q.answers.map(a => compare(a, text).score))
    const ok = best >= 80
    setChecked({ ok, score: best })
    if (ok) setRight(r => r + 1)
    review(q.card.id, ok ? Rating.Good : Rating.Again)
    speak(q.answers[0])
  }
  const next = () => {
    const n = i + 1
    setI(n); setVal(''); setChecked(null)
    if (n >= qs.length) bumpDay({ minutes: 4, reviews: qs.length }, { right, total: qs.length })
  }
  const mic = async () => {
    if (listening) { lis.current?.stop(); return }
    try {
      setListening(true)
      lis.current = listen(t => setVal(t), false)
      const r = await lis.current.result
      setListening(false)
      if (r.text) { setVal(r.text); check(r.text) }
    } catch (e) { setListening(false); toast(micErrorFa(e)) }
  }

  return (
    <Page title="آزمون شبانه 🌙" subtitle="۸ سؤال کوتاه از خطاها و عبارت‌های خودت، درست قبل از خواب"
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      {!qs.length ? (
        <Card className="text-sm leading-7">هنوز کارتی نداری. اول یک مکالمه با معلم داشته باش یا چند کارت اضافه کن.</Card>
      ) : !done ? (
        <>
          <div className="mb-4 flex gap-1.5">{qs.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${k < i ? 'bg-mint' : k === i ? 'bg-white/40' : 'bg-white/10'}`} />)}</div>
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} className="space-y-4">
              <Card>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{q.promptFa}</p>
                  <Pill tone={q.card.kind === 'error' ? 'coral' : 'violet'}>{q.card.kind === 'error' ? 'خطای خودت' : q.card.kind === 'grammar' ? 'گرامر' : q.card.kind === 'vocab' ? 'واژه' : 'عبارت'}</Pill>
                </div>
                <p className={`mt-3 text-xl font-bold leading-9 ${q.card.kind === 'error' ? 'en line-through decoration-coral/60' : q.card.kind === 'grammar' ? 'en text-left' : ''}`}>{q.cue}</p>
              </Card>
              <div className="flex gap-2">
                <input dir="ltr" value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && !checked && check()} disabled={!!checked}
                  autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Type or say it…"
                  className="en min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-base outline-none focus:border-mint/50" />
                {browserSttSupported() && !checked && (
                  <button onClick={mic} aria-label="گفتن با صدا" className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl ${listening ? 'bg-coral text-ink-950' : 'bg-white/8 text-mint'}`}><MicIcon className="h-6 w-6" /></button>
                )}
              </div>
              {checked ? (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                  <Card className={checked.ok ? 'border-mint/40' : 'border-coral/40'}>
                    <p className="font-extrabold">{checked.ok ? 'درست ✓' : 'نزدیک بود. جواب درست:'}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="en text-lg text-mint">{q.answers[0]}</p>
                      <IconBtn label="شنیدن" onClick={() => speak(q.answers[0])}><SpeakerIcon className="h-5 w-5" /></IconBtn>
                    </div>
                    {q.card.kind === 'grammar' && <p className="mt-2 text-sm leading-7 text-slate-400">{q.card.back.split('\n').slice(1).join(' ')}</p>}
                    {q.card.kind === 'error' && <p className="mt-2 text-sm leading-7 text-slate-400">{q.card.back.split('\n✗ ')[0]}</p>}
                    {q.card.example && <p className="en mt-2 text-sm text-slate-400">{q.card.example}</p>}
                  </Card>
                  <Button className="w-full" onClick={next}>{i + 1 < qs.length ? 'بعدی' : 'پایان'}</Button>
                </motion.div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="ghost" onClick={() => { setChecked({ ok: false, score: 0 }); review(q.card.id, Rating.Again); speak(q.answers[0]) }}>یادم نیست</Button>
                  <Button onClick={() => check()} disabled={!val.trim()}>بررسی</Button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
          <Card className="flex flex-col items-center py-8 text-center">
            <Ring value={right / qs.length} size={140} stroke={11}><p className="text-3xl font-extrabold">{faNum(right)}/{faNum(qs.length)}</p></Ring>
            <p className="mt-5 text-lg font-extrabold">شب بخیر 🌙</p>
            <p className="mt-2 text-sm leading-7 text-slate-400">حالا بخواب. مغز در خواب همین چیزهایی را که الان به یاد آوردی تثبیت می‌کند. فردا صبح بعضی‌هایشان دوباره می‌آیند.</p>
          </Card>
          <p className="px-1 text-xs leading-6 text-slate-500">چرا شب؟ در پژوهش Mazza و همکاران (۲۰۱۶)، گروهی که عصر یاد گرفتند و صبح مرور کردند، یک هفته بعد حدود ۱۵ از ۱۶ کلمه را به یاد داشتند؛ گروه بدون خواب بین دو جلسه حدود ۱۱. یادآوری فعال (نه فقط خواندن) هم خودش حافظه را محکم‌تر می‌کند.</p>
          <Button className="w-full" onClick={() => nav.close()}>تمام</Button>
        </motion.div>
      )}
    </Page>
  )
}
