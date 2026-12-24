import { useSyncExternalStore } from 'react'
import type { AppState, DayStat } from './types'
import { GEMINI_LIVE_MODEL, presetOf } from './providers'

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
      liveVoice: true,
      liveModel: GEMINI_LIVE_MODEL,
      geminiVoice: 'Despina',
      liveCoach: true,
      reportModel: p.reportModel ?? '',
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
    const settings = { ...base.settings, ...parsed.settings }
    // Older builds defaulted to gemini-flash-latest for every call: on the free tier that is only 20 requests a day.
    if (settings.provider === 'gemini' && settings.chatModel === 'gemini-flash-latest') settings.chatModel = base.settings.chatModel
    if (settings.provider === 'gemini' && !settings.sttModel) settings.sttModel = base.settings.sttModel
    return revive({ ...base, ...parsed, settings })
  } catch {
    return defaultState()
  }
}

const applyGeminiKey = (s: AppState, key: string) => {
  const p = presetOf('gemini')
  s.settings = { ...s.settings, provider: 'gemini', baseUrl: p.baseUrl, apiKey: key, chatModel: p.chatModel, sttModel: p.sttModel, reportModel: p.reportModel ?? '', liveVoice: true }
}
export const saveGeminiKey = (key: string) => setState(s => { applyGeminiKey(s, key) })

/**
 * One-tap setup: a link ending in #gemini=KEY stores the key on this device and is then removed from the address bar.
 * The part after # never reaches any server.
 */
const importKeyFromHash = (s: AppState): AppState => {
  if (typeof location === 'undefined') return s
  const m = /[#&]gemini=([A-Za-z0-9._-]{20,})/.exec(location.hash)
  if (!m) return s
  applyGeminiKey(s, m[1])
  history.replaceState(null, '', location.pathname + location.search)
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* private mode */ }
  return s
}

let state: AppState = importKeyFromHash(load())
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
      ...d,
      minutes: d.minutes + (patch.minutes ?? 0),
      reviews: d.reviews + (patch.reviews ?? 0),
      talkTurns: d.talkTurns + (patch.talkTurns ?? 0),
      pronTries: d.pronTries + (patch.pronTries ?? 0),
    }
  })

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
