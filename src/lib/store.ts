import { useSyncExternalStore } from 'react'
import type { AppState, DayStat } from './types'
import { presetOf } from './providers'

const KEY = 'fluentrx:v1'

const defaultState = (): AppState => {
  const p = presetOf('gemini')
  return {
    version: 1,
    settings: {
      provider: p.id,
      baseUrl: p.baseUrl,
      apiKey: '',
      chatModel: p.chatModel,
      sttModel: p.sttModel,
      ttsModel: p.ttsModel,
      ttsVoice: 'alloy',
      useAiVoice: false,
      preferAiStt: false,
      voiceName: '',
      speechRate: 1,
      groqKey: '',
    },
    cards: [],
    errors: {},
    sessions: [],
    days: {},
    freezesUsed: [],
    pronScores: {},
    checkpoints: [],
    fluency: [],
  }
}

// Dates inside FSRS cards come back from JSON as strings: revive them.
const revive = (s: AppState): AppState => {
  for (const c of s.cards) {
    c.fsrs.due = new Date(c.fsrs.due)
    if (c.fsrs.last_review) c.fsrs.last_review = new Date(c.fsrs.last_review)
  }
  return s
}

const load = (): AppState => {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as AppState
    const base = defaultState()
    return revive({ ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } })
  } catch {
    return defaultState()
  }
}

let state: AppState = load()
const listeners = new Set<() => void>()

export const getState = () => state

export const setState = (fn: (s: AppState) => AppState | void) => {
  const draft = structuredClone(state)
  revive(draft)
  const out = fn(draft) ?? draft
  state = out
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or private mode: keep in memory */
  }
  listeners.forEach(l => l())
}

export const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useApp<T>(sel: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state))
}

export const exportData = () => JSON.stringify(state, null, 2)
export const importData = (json: string) => {
  const parsed = JSON.parse(json) as AppState
  if (parsed.version !== 1) throw new Error('bad file')
  setState(() => revive(parsed))
}
export const resetAll = () => setState(() => defaultState())

export const todayKey = (d = new Date()) => {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const bumpDay = (patch: Partial<DayStat>) =>
  setState(s => {
    const k = todayKey()
    const d = s.days[k] ?? { minutes: 0, reviews: 0, talkTurns: 0, pronTries: 0 }
    s.days[k] = {
      minutes: d.minutes + (patch.minutes ?? 0),
      reviews: d.reviews + (patch.reviews ?? 0),
      talkTurns: d.talkTurns + (patch.talkTurns ?? 0),
      pronTries: d.pronTries + (patch.pronTries ?? 0),
    }
  })

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
