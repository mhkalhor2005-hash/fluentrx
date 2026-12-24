import { createEmptyCard, fsrs, generatorParameters, Rating, type Grade } from 'ts-fsrs'
import type { CardKind, StoredCard, Track } from './types'
import { setState, trackNow, uid, getState } from './store'
import { trackOf } from './track'

const fa = (n: number) => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d])

// FSRS: the scheduler with the best recall predictions in the open benchmark of ~350M Anki reviews.
const scheduler = fsrs(generatorParameters({ request_retention: 0.9, enable_fuzz: true }))

export { Rating }

export const addCard = (c: { kind: CardKind; front: string; back: string; example?: string; source: string; track?: Track }) => {
  const track = c.track ?? trackNow()
  const exists = getState().cards.some(x => trackOf(x) === track && x.front.trim().toLowerCase() === c.front.trim().toLowerCase())
  if (exists) return false
  setState(s => {
    s.cards.push({ ...c, track, id: uid(), createdAt: new Date().toISOString(), fsrs: createEmptyCard(new Date()) } as StoredCard)
  })
  return true
}

export const dueCards = (cards: StoredCard[], now = new Date()) =>
  cards.filter(c => new Date(c.fsrs.due) <= now).sort((a, b) => +new Date(a.fsrs.due) - +new Date(b.fsrs.due))

export const previewIntervals = (c: StoredCard) => {
  const p = scheduler.repeat(c.fsrs, new Date())
  const fmt = (d: Date) => {
    const mins = Math.round((+d - Date.now()) / 60000)
    if (mins < 60) return `${fa(Math.max(1, mins))} دقیقه`
    const h = Math.round(mins / 60)
    if (h < 24) return `${fa(h)} ساعت`
    const days = Math.round(h / 24)
    if (days < 31) return `${fa(days)} روز`
    return `${fa(Math.round(days / 30))} ماه`
  }
  return {
    [Rating.Again]: fmt(p[Rating.Again].card.due),
    [Rating.Hard]: fmt(p[Rating.Hard].card.due),
    [Rating.Good]: fmt(p[Rating.Good].card.due),
    [Rating.Easy]: fmt(p[Rating.Easy].card.due),
  } as Record<number, string>
}

export const review = (id: string, grade: Grade) =>
  setState(s => {
    const c = s.cards.find(x => x.id === id)
    if (!c) return
    c.fsrs = scheduler.next(c.fsrs, new Date(), grade).card
  })
