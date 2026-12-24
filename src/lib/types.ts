import type { Card as FsrsCard } from 'ts-fsrs'
import type { ReadingText, WritingTask } from '../data/study/types'

export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

/** The two separate paths through the app: IELTS preparation, or everyday American English plus pharmacy. */
export type Track = 'ielts' | 'daily'

export interface Profile {
  name: string
  goalBand: number
  dailyMinutes: 15 | 25 | 40
  createdAt: string
}

export interface Placement {
  date: string
  cefr: Level
  ielts: number
  vocabPct: number
  grammarPct: number
  listeningPct: number
  readingPct?: number
  speaking?: { cefr: Level; band: number; fc: number; lr: number; gra: number; p: number; notesFa: string; byAi: boolean }
}

export type ProviderId = 'gemini' | 'groq' | 'gisoo' | 'avalai' | 'openrouter' | 'openai' | 'custom'

export interface Settings {
  provider: ProviderId
  baseUrl: string
  apiKey: string
  chatModel: string
  sttModel: string
  ttsModel: string
  ttsVoice: string
  useAiVoice: boolean
  preferAiStt: boolean
  voiceName: string
  speechRate: number
  /** Optional free Groq key used only for Whisper speech recognition */
  groqKey: string
  /** Gemini only: talk to Emma through the Live API (real-time voice, no daily cap on the free tier) */
  liveVoice: boolean
  liveModel: string
  /** Gemini prebuilt voice name for Emma in live sessions */
  geminiVoice: string
  /** Free talk over Live: Emma points out grammar, pronunciation and more natural phrasing during the talk */
  liveCoach: boolean
  /** Stronger model used once per session for the report; falls back to chatModel when its quota is used up */
  reportModel: string
}

/** Feedback Emma gives during a live free-talk session, shown under the learner's turn. */
export interface LiveFeedback {
  grammar: { said: string; correct: string; whyFa: string }[]
  pronunciation: { word: string; soundedLike: string; tipFa: string }[]
  natural: { said: string; natural: string; noteFa: string }[]
}

export type CardKind = 'vocab' | 'error' | 'phrase' | 'pron' | 'grammar'

export interface StoredCard {
  id: string
  kind: CardKind
  front: string
  back: string
  example?: string
  source: string
  /** Missing on cards made before the app had two tracks: see trackOf() */
  track?: Track
  createdAt: string
  fsrs: FsrsCard
}

export interface ErrorStat {
  category: string
  labelFa: string
  count: number
  lastSeen: string
  examples: { wrong: string; right: string }[]
}

export interface SessionReport {
  summaryFa: string
  cefr: Level
  band: number
  fc: number
  lr: number
  gra: number
  p: number
  errors: { wrong: string; right: string; category: string; labelFa: string; explainFa: string }[]
  phrases: { phrase: string; meaningFa: string; example: string }[]
  nextFocusFa: string
  /** For Emma next time: what to practise, in English */
  nextFocusEn?: string
  /** New things the learner said about themselves, in English, kept as Emma's memory */
  learnerFacts?: string[]
  /** 'verbatim': errors come from a word-for-word transcript of the learner's recorded voice; 'auto': from the live/browser transcript */
  source?: 'verbatim' | 'auto'
}

export interface SessionLog {
  id: string
  date: string
  mode: string
  minutes: number
  turns: number
  report?: SessionReport
  /** Part 2 cue card used in this session, so the next one is different */
  cue?: string
}

export interface DayCounts {
  minutes: number
  reviews: number
  talkTurns: number
  pronTries: number
}

export interface DayStat extends DayCounts {
  nightQuiz?: { right: number; total: number }
  /** The same numbers per track; the totals above keep the streak shared */
  by?: Partial<Record<Track, DayCounts & { nightQuiz?: { right: number; total: number } }>>
}

/** A timed long-turn speaking sample, repeated weekly so progress is visible. */
export interface Checkpoint {
  date: string
  cue: string
  seconds: number
  words: number
  wpm: number
  transcript: string
  band?: number
  fc?: number
  lr?: number
  gra?: number
  p?: number
  notesFa?: string
  /** Missing on checkpoints from before the split: those all used IELTS cue cards */
  track?: Track
}

export interface FluencyLog {
  track?: Track
  date: string
  topic: string
  rounds: { seconds: number; words: number; wpm: number }[]
}

/** One grammar rule in the betting drill: when it comes back, which of its two sentences was shown, and whether it was missed. */
export interface BetItem { due: string; pair: 0 | 1; missed: boolean }

/** One finished reading or listening set */
export interface TestLog { id: string; skill: 'reading' | 'listening'; track: Track; date: string; right: number; total: number; band?: number; exam: boolean }

export interface WritingFeedback {
  /** IELTS only: overall and per-criterion bands */
  band?: number
  ta?: number
  cc?: number
  lr?: number
  gra?: number
  summaryFa: string
  /** What to fix first, per criterion (IELTS) or per quality (everyday) */
  points: { labelFa: string; good: string; fix: string }[]
  errors: { wrong: string; right: string; category: string; explainFa: string }[]
  /** One paragraph of the learner's own text, rewritten one step better */
  better?: { from: string; to: string; whyFa: string }
}
export interface EssayLog { id: string; task: string; track: Track; date: string; words: number; text: string; fb?: WritingFeedback }

export interface StudyState {
  /** Grammar lesson id -> best share of correct answers (0-1) and when it was last practised */
  lessons: Record<string, { best: number; date: string }>
  tests: TestLog[]
  essays: EssayLog[]
  drafts: Record<string, string>
  /** Reading texts the AI wrote on this device */
  texts: ReadingText[]
  /** Writing topics the AI made on this device */
  topics?: WritingTask[]
}

export interface AppState {
  version: 1
  profile?: Profile
  /** Chosen on the first screen; missing for people who used the app before the split, until they choose */
  track?: Track
  placement?: Placement
  /** The separate IELTS level test */
  ieltsPlacement?: Placement
  study?: StudyState
  settings: Settings
  cards: StoredCard[]
  errors: Record<string, ErrorStat>
  sessions: SessionLog[]
  days: Record<string, DayStat>
  freezesUsed: string[]
  pronScores: Record<string, number>
  weeklyFocus?: { week: string; category: string; labelFa: string }
  checkpoints: Checkpoint[]
  fluency: FluencyLog[]
  /** Emma's long-term memory of the learner; the learner can see and delete it in Me */
  memory?: { facts: string[] }
  /** Betting drill; hits[stake] = [right, total], so the learner sees how reliable each level of certainty is */
  bets?: { coins: number; items: Record<string, BetItem>; hits: [number, number][] }
  /** Lessons given to Leo */
  leo?: { date: string; points: number; max: number }[]
}
