import type { AppState } from './types'
import { todayKey } from './store'

// A day counts when there was any practice. Two freezes a week cover missed days,
// because one missed day barely affects habit formation (Lally et al., 2010).
const active = (s: AppState, k: string) => {
  const d = s.days[k]
  return !!d && d.minutes + d.reviews + d.talkTurns + d.pronTries > 0
}

export const weekKey = (d = new Date()) => {
  const t = new Date(d)
  t.setDate(t.getDate() - ((t.getDay() + 1) % 7)) // weeks start on Saturday
  return todayKey(t)
}

export function streakInfo(s: AppState) {
  let streak = 0
  const day = new Date()
  if (!active(s, todayKey(day))) day.setDate(day.getDate() - 1)
  for (let i = 0; i < 2000; i++) {
    const k = todayKey(day)
    if (active(s, k) || s.freezesUsed.includes(k)) streak++
    else break
    day.setDate(day.getDate() - 1)
  }
  const wk = weekKey()
  const freezesThisWeek = s.freezesUsed.filter(f => weekKey(new Date(f)) === wk).length
  const doneToday = active(s, todayKey())
  return { streak, doneToday, freezesLeft: Math.max(0, 2 - freezesThisWeek) }
}

// Yesterday missed but the day before active: spend a freeze automatically.
export function autoFreeze(s: AppState) {
  const y = new Date(); y.setDate(y.getDate() - 1)
  const yk = todayKey(y)
  const b = new Date(); b.setDate(b.getDate() - 2)
  if (!active(s, yk) && !s.freezesUsed.includes(yk) && (active(s, todayKey(b)) || s.freezesUsed.includes(todayKey(b)))) {
    const { freezesLeft } = streakInfo(s)
    if (freezesLeft > 0) s.freezesUsed.push(yk)
  }
}
