import { useState } from 'react'
import { Button, Card, Page, Pill, SpeakerIcon, faNum, toast } from '../../components/ui'
import { VOCAB_PACKS } from '../../data/study/vocabPacks'
import type { VocabPack } from '../../data/study/types'
import { speak } from '../../lib/speech'
import { addCard } from '../../lib/srs'
import { bumpDay, trackNow, useApp } from '../../lib/store'
import { trackOf } from '../../lib/track'
import { useNav, useSub } from '../../nav'
import { Row, saveCard } from './parts'

export default function Vocab({ id }: { id?: string }) {
  const nav = useNav()
  const track = useApp(trackNow)
  const cards = useApp(s => s.cards)
  const { sub, enter, back } = useSub('vocab', id)
  const have = new Set(cards.filter(c => trackOf(c) === track).map(c => c.front.toLowerCase()))
  const packs = VOCAB_PACKS.filter(p => p.track === track)
  const open = packs.find(p => p.id === sub)
  if (open) return <Pack key={open.id} p={open} have={have} onBack={back} />
  return (
    <Page title="واژگان" subtitle={track === 'ielts' ? 'ترکیب‌های باند ۷، موضوع به موضوع' : 'عبارت‌هایی که هر روز در آمریکا می‌شنوی'} action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      <div className="space-y-3">{packs.map(p => { const n = p.words.filter(w => have.has(w[0].toLowerCase())).length; return <Row key={p.id} icon={p.icon} fa={p.fa} ltr={p.en} onClick={() => enter(p.id)} right={n ? <Pill tone="mint">{faNum(n)}/{faNum(p.words.length)}</Pill> : undefined} /> })}</div>
    </Page>
  )
}

const mix = <T,>(a: T[]) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }

function Pack({ p, have, onBack }: { p: VocabPack; have: Set<string>; onBack: () => void }) {
  const [quiz, setQuiz] = useState<{ w: VocabPack['words'][number]; o: string[] }[] | null>(null)
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [right, setRight] = useState(0)
  const start = () => { setQuiz(mix(p.words).map(w => ({ w, o: mix([w[0], ...mix(p.words.filter(x => x !== w)).slice(0, 3).map(x => x[0])]) }))); setI(0); setRight(0); setPick(null); window.scrollTo({ top: 0 }) }
  const all = p.words.every(w => have.has(w[0].toLowerCase()))
  const q = quiz?.[i]
  return (
    <Page title={p.fa} subtitle={<span className="en">{p.en}</span>} action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={quiz ? () => setQuiz(null) : onBack}>{quiz ? 'فهرست' : 'برگشت'}</Button>}>
      {quiz ? q ? (
        <div className="space-y-4">
          <p className="text-center text-sm text-slate-400">{faNum(i + 1)} از {faNum(quiz.length)}</p>
          <Card className="py-10 text-center"><p className="text-2xl font-extrabold leading-10">{q.w[1]}</p></Card>
          <div dir="ltr" className="grid gap-2.5">{q.o.map(o => <button key={o} disabled={!!pick} onClick={() => { setPick(o); if (o === q.w[0]) setRight(right + 1); else addCard({ kind: o.includes(' ') ? 'phrase' : 'vocab', front: q.w[0], back: q.w[1], example: q.w[2], source: `pack: ${p.id}` }); void speak(q.w[0]) }}
            className={`en rounded-2xl border px-5 py-3.5 text-left text-lg ${!pick ? 'border-white/10 bg-white/5' : o === q.w[0] ? 'border-ok bg-ok/12' : o === pick ? 'border-coral bg-coral/12' : 'border-white/8 opacity-50'}`}>{o}</button>)}</div>
          {pick && <><p dir="ltr" className="en px-1 text-left italic text-slate-300">{q.w[2]}</p><Button className="w-full" onClick={() => { if (i + 1 >= quiz.length) bumpDay({ minutes: 3 }); setI(i + 1); setPick(null) }}>بعدی</Button></>}
        </div>
      ) : (
        <Card className="py-10 text-center"><p className="text-3xl font-extrabold">{faNum(right)}/{faNum(quiz.length)}</p><p className="mt-3 text-sm leading-7 text-slate-400">{right < quiz.length ? 'آن‌هایی که غلط زدی به کارت‌های مرور رفت.' : 'همه را بلد بودی.'}</p><Button className="mt-5 w-full" onClick={() => setQuiz(null)}>برگشت به فهرست</Button></Card>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button className="!px-3 text-sm" disabled={all} onClick={() => { const n = p.words.filter(w => addCard({ kind: w[0].includes(' ') ? 'phrase' : 'vocab', front: w[0], back: w[1], example: w[2], source: `pack: ${p.id}` })).length; toast(`${faNum(n)} کارت به مرور اضافه شد`) }}>{all ? 'همه در مرور است ✓' : 'همه را به مرور ببر'}</Button>
            <Button variant="soft" className="!px-3 text-sm" onClick={start}>از من بپرس</Button>
          </div>
          {p.words.map(w => (
            <Card key={w[0]} className="!p-4">
              <div className="flex items-center justify-between gap-3">
                <button aria-label={`شنیدن ${w[0]}`} onClick={() => speak(w[0])} className="text-slate-400"><SpeakerIcon className="h-5 w-5" /></button>
                <b dir="ltr" className="en flex-1 text-left text-lg">{w[0]}</b>
              </div>
              <p className="mt-1 text-mint">{w[1]}</p>
              <p dir="ltr" className="en mt-1 text-left text-sm italic text-slate-400">{w[2]}</p>
              {!have.has(w[0].toLowerCase()) && <button className="mt-2 text-xs font-bold text-slate-300" onClick={() => saveCard({ kind: w[0].includes(' ') ? 'phrase' : 'vocab', front: w[0], back: w[1], example: w[2], source: `pack: ${p.id}` })}>+ کارت مرور</button>}
            </Card>
          ))}
        </div>
      )}
    </Page>
  )
}
