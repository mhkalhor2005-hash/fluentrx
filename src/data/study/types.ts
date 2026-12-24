import type { Level, Track } from '../../lib/types'

/**
 * Shared shapes for the study sections. Both tracks use the same screens; only the content differs.
 * In every multiple-choice item the FIRST option is the correct one: the screens shuffle options before showing them,
 * so explanations must never mention an option's letter or position.
 */
export type GrammarQ =
  | { k: 'mc'; q: string; o: string[]; w: string }
  | { k: 'gap'; q: string; a: string[]; w: string }
  | { k: 'fix'; q: string; a: string[]; w: string }

export const mc = (q: string, o: string[], w: string): GrammarQ => ({ k: 'mc', q, o, w })
/** `a`: accepted answers separated by "|"; the first is the one shown. */
export const gap = (q: string, a: string, w: string): GrammarQ => ({ k: 'gap', q, a: a.split('|'), w })
export const fix = (q: string, a: string, w: string): GrammarQ => ({ k: 'fix', q, a: a.split('|'), w })

export interface Lesson {
  id: string
  track: Track
  level: Level
  icon: string
  fa: string
  en: string
  /** Why this matters for the learner's goal */
  why: string
  parts: { h: string; p: string; ex: [en: string, fa: string][] }[]
  slips: [wrong: string, right: string, fa: string][]
  qs: GrammarQ[]
}

/** One numbered question in a reading or listening test. `w` explains the answer in Persian. */
export type QGroup =
  | { t: 'tf'; yn?: boolean; items: { q: string; a: 'T' | 'F' | 'N'; w: string }[] }
  | { t: 'mc'; items: { q: string; o: string[]; w: string }[] }
  | { t: 'gap'; max: number; title?: string; items: { q: string; a: string[]; w: string }[] }
  | { t: 'match'; head: string; opts: string[]; items: { q: string; a: number; w: string }[] }

export interface ReadingText {
  id: string
  track: Track
  level: Level
  icon: string
  title: string
  fa: string
  minutes: number
  paras: string[]
  /** Words worth learning, with the meaning they have in this text */
  gloss: [word: string, fa: string][]
  groups: QGroup[]
  /** Written by the AI on this device, not by hand */
  ai?: boolean
}

export interface ListeningTest {
  id: string
  track: Track
  level: Level
  icon: string
  title: string
  fa: string
  /** IELTS part 1-4, or 0 for everyday listening */
  part: 0 | 1 | 2 | 3 | 4
  /** Speaker name -> voice used by scripts/make-audio.py */
  voices: Record<string, string>
  lines: [speaker: string, text: string][]
  gloss: [word: string, fa: string][]
  groups: QGroup[]
}

export const groupSize = (g: QGroup) => g.items.length
export const totalQs = (gs: QGroup[]) => gs.reduce((n, g) => n + g.items.length, 0)

export type Chart =
  | { k: 'line' | 'bar'; title: string; unit: string; x: string[]; series: { n: string; v: number[] }[] }
  | { k: 'pie'; title: string; pies: { n: string; parts: [name: string, percent: number][] }[] }
  | { k: 'table'; title: string; cols: string[]; rows: (string | number)[][] }
  | { k: 'process'; title: string; steps: string[] }

export interface WritingTask {
  id: string
  track: Track
  /** IELTS: task1 / task2. Everyday: the kind of message. */
  kind: 'task1' | 'opinion' | 'discuss' | 'advantages' | 'problem' | 'twopart' | 'email' | 'text' | 'post'
  icon: string
  fa: string
  q: string
  min: number
  minutes: number
  /** Paragraph-by-paragraph plan, in Persian */
  plan: string[]
  phrases: [en: string, fa: string][]
  chart?: Chart
  /** Model answer: each paragraph with a note on what it does */
  model?: { t: string; n: string }[]
}

export interface Guide { id: string; track: Track; icon: string; fa: string; parts: { h: string; p: string; ex?: [en: string, fa: string][] }[] }

export interface VocabPack { id: string; track: Track; icon: string; fa: string; en: string; words: [en: string, fa: string, example: string][] }
