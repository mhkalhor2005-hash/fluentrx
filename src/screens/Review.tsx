import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { Button, Card, IconBtn, Page, Pill, SpeakerIcon, faNum, Sheet, toast } from '../components/ui'
import { addCard, dueCards, previewIntervals, review, Rating } from '../lib/srs'
import { bumpDay, trackNow, useApp } from '../lib/store'
import { trackOf } from '../lib/track'
import { speak } from '../lib/speech'
import type { CardKind } from '../lib/types'

const KIND_FA: Record<CardKind, string> = { vocab: 'واژه', error: 'خطای خودت', phrase: 'عبارت', pron: 'تلفظ', grammar: 'گرامر' }
const KIND_TONE: Record<CardKind, 'mint' | 'coral' | 'violet' | 'sky' | 'amber'> = { vocab: 'mint', error: 'coral', phrase: 'violet', pron: 'sky', grammar: 'amber' }

export default function Review() {
  const all = useApp(s => s.cards)
  const track = useApp(trackNow)
  const cards = useMemo(() => all.filter(c => trackOf(c) === track), [all, track])
  // Re-check every 20 s: a card marked "یادم نبود" comes back a few minutes later, and should show up without leaving the tab.
  const [tick, setTick] = useState(0)
  useEffect(() => { const id = setInterval(() => setTick(t => t + 1), 20000); return () => clearInterval(id) }, [])
  const due = useMemo(() => dueCards(cards), [cards, tick]) // eslint-disable-line react-hooks/exhaustive-deps
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(0)
  const [adding, setAdding] = useState(false)
  const c = due[0]
  // A grammar card is a sentence with a gap; read it aloud whole only once the answer is showing.
  const [ans, why] = c?.kind === 'grammar' ? [c.back.split('\n')[0], c.back.split('\n').slice(1).join('\n')] : ['', '']
  const full = c?.kind === 'grammar' ? c.front.replace('___', ans) : c?.front ?? ''
  const said = c?.kind === 'grammar' && !flipped ? c.front.replace('___', ', blank, ') : full
  const iv = c ? previewIntervals(c) : null
  const t0 = useMemo(() => Date.now(), [c?.id]) // eslint-disable-line

  const grade = (g: Rating.Again | Rating.Hard | Rating.Good | Rating.Easy) => {
    if (!c) return
    review(c.id, g)
    bumpDay({ reviews: 1, minutes: Math.min(1.5, (Date.now() - t0) / 60000) })
    setDone(d => d + 1)
    setFlipped(false)
  }

  return (
    <Page title="مرور" subtitle={`${faNum(cards.length)} کارت · زمان‌بندی FSRS`}
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => setAdding(true)}>+ کارت</Button>}>
      {!c ? (
        <Card className="py-16 text-center">
          <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="text-6xl">🌿</motion.p>
          <p className="mt-5 text-xl font-extrabold">{done ? `${faNum(done)} کارت مرور شد` : 'فعلاً کارتی برای مرور نیست'}</p>
          <p className="mt-2 text-sm leading-7 text-slate-400">کارت‌ها در بهترین زمان قبل از فراموشی برمی‌گردند. از هر جلسه با معلم کارت تازه ساخته می‌شود.</p>
        </Card>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between text-sm text-slate-400">
            <span>{faNum(due.length)} کارت مانده</span>
            <Pill tone={KIND_TONE[c.kind]}>{KIND_FA[c.kind]}</Pill>
          </div>
          <div style={{ perspective: 1200 }}>
            <AnimatePresence mode="wait">
              <motion.div key={c.id + String(flipped)}
                initial={{ rotateY: flipped ? -90 : 0, opacity: flipped ? 0.4 : 0, y: flipped ? 0 : 20 }}
                animate={{ rotateY: 0, opacity: 1, y: 0 }}
                exit={{ rotateY: flipped ? 0 : 90, opacity: 0.3 }}
                transition={{ duration: 0.22 }}
                onClick={() => setFlipped(true)}
                className="glass relative min-h-[300px] cursor-pointer rounded-[32px] p-6">
                <div className="absolute top-4 left-4">
                  <IconBtn label="شنیدن" onClick={e => { e?.stopPropagation(); void speak(said) }}><SpeakerIcon className="h-5 w-5" /></IconBtn>
                </div>
                {!flipped ? (
                  <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
                    <p className="text-sm text-slate-400">{c.kind === 'error' ? 'شکل درست را بلند بگو، بعد برگردان' : c.kind === 'grammar' ? 'جای خالی را بلند پر کن، بعد برگردان' : 'معنی و تلفظ را به خاطر بیاور، بلند بگو'}</p>
                    <p dir="ltr" className="en mt-5 text-3xl font-bold leading-snug">{c.kind === 'error' ? c.back.split('\n✗ ')[1] ?? c.front : c.front}</p>
                    {c.kind === 'error' && <p className="mt-3 text-sm text-coral">این جمله غلط است. درستش چیست؟</p>}
                  </div>
                ) : (
                  <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
                    <p dir="ltr" className="en text-2xl font-bold text-mint">{full}</p>
                    <p className="mt-4 whitespace-pre-line text-lg leading-8">{c.kind === 'error' ? c.back.split('\n✗ ')[0] : c.kind === 'grammar' ? why : c.back}</p>
                    {c.example && <p dir="ltr" className="en mt-4 text-sm italic text-slate-300">{c.example}</p>}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-4">
            {!flipped ? (
              <Button className="w-full py-4" onClick={() => setFlipped(true)}>نشان بده</Button>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {[
                  { g: Rating.Again, fa: 'یادم نبود', cls: 'bg-coral/15 text-coral border-coral/30' },
                  { g: Rating.Hard, fa: 'سخت', cls: 'bg-amber/12 text-amber border-amber/30' },
                  { g: Rating.Good, fa: 'خوب', cls: 'bg-mint/15 text-mint border-mint/30' },
                  { g: Rating.Easy, fa: 'آسان', cls: 'bg-sky/12 text-sky border-sky/30' },
                ].map(b => (
                  <motion.button key={b.g} whileTap={{ scale: 0.93 }} onClick={() => grade(b.g as Rating.Good)}
                    className={`flex flex-col items-center rounded-2xl border py-3 ${b.cls}`}>
                    <span className="text-sm font-extrabold">{b.fa}</span>
                    <span className="mt-0.5 text-[11px] opacity-80">{iv?.[b.g]}</span>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
      <AddCard open={adding} onClose={() => setAdding(false)} />
    </Page>
  )
}

function AddCard({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [example, setExample] = useState('')
  const save = () => {
    if (!front.trim() || !back.trim()) return
    const ok = addCard({ kind: 'vocab', front: front.trim(), back: back.trim(), example: example.trim() || undefined, source: 'manual' })
    toast(ok ? 'کارت اضافه شد' : 'این کارت از قبل هست')
    setFront(''); setBack(''); setExample(''); onClose()
  }
  return (
    <Sheet open={open} onClose={onClose} title="کارت جدید">
      <div className="space-y-3">
        <input dir="ltr" value={front} onChange={e => setFront(e.target.value)} placeholder="English word or phrase" className="en w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 outline-none focus:border-mint/50" />
        <input value={back} onChange={e => setBack(e.target.value)} placeholder="معنی فارسی" className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 outline-none focus:border-mint/50" />
        <input dir="ltr" value={example} onChange={e => setExample(e.target.value)} placeholder="Example sentence (optional)" className="en w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 outline-none focus:border-mint/50" />
        <Button className="w-full" onClick={save} disabled={!front.trim() || !back.trim()}>ذخیره</Button>
      </div>
    </Sheet>
  )
}
