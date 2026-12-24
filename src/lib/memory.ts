import { modeTrack } from './track'
import { trackNow } from './store'
import type { AppState, ErrorStat } from './types'

/**
 * Emma's long-term memory of the learner, rebuilt from stored data before every session:
 * facts they told her, what the last sessions focused on, their recurring errors (recent ones weigh more),
 * and the phrases they were recently taught, so she can recycle them.
 */

const DAY = 864e5
const daysAgo = (iso: string) => Math.max(0, (Date.now() - +new Date(iso)) / DAY)

/** A recurring error counts less as weeks pass without it (half-life 3 weeks), so the focus follows what is wrong now. */
export const errorWeight = (e: ErrorStat) => e.count * 0.5 ** (daysAgo(e.lastSeen || new Date().toISOString()) / 21)

export const rankedErrors = (s: AppState, exclude: string[] = []) =>
  Object.values(s.errors).filter(e => !exclude.includes(e.category)).sort((a, b) => errorWeight(b) - errorWeight(a))

const MAX_FACTS = 24

/** Keep new facts first, drop near-duplicates (same words), cap the list. */
export function mergeFacts(old: string[], add: string[]): string[] {
  const key = (f: string) => f.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()
  const seen = new Set<string>()
  const out: string[] = []
  for (const f of [...add, ...old]) {
    const t = f.trim()
    const k = key(t)
    if (!t || t.length > 160 || seen.has(k)) continue
    seen.add(k)
    out.push(t)
  }
  return out.slice(0, MAX_FACTS)
}

const kind = (id: string) => (id.startsWith('us') ? 'an everyday-life role-play' : id.startsWith('rx') ? 'a pharmacy role-play' : id.startsWith('ielts') ? 'IELTS practice' : 'a free conversation')

const ago = (iso: string) => {
  const d = Math.round(daysAgo(iso))
  return d === 0 ? 'earlier today' : d === 1 ? 'yesterday' : `${d} days ago`
}

/** Lines for the tutor's system prompt. Examiner modes get none of the personal history: a real examiner does not know you. */
export function memoryLines(s: AppState, examiner: boolean): string[] {
  const lines: string[] = []
  const reported = s.sessions.filter(x => x.report && modeTrack(x.mode) === trackNow(s))
  const recentBands = reported.slice(-5).map(x => x.report!.band)
  if (recentBands.length) lines.push(`Recent session band estimates (oldest to newest): ${recentBands.join(', ')}.`)

  const errs = rankedErrors(s, ['other']).slice(0, 4)
  if (errs.length) {
    const fmt = errs.map(e => `${e.category} (${e.examples.slice(0, 2).map(x => `"${x.wrong}" → "${x.right}"`).join('; ')})`).join('; ')
    lines.push(`Their recurring errors, most important first: ${fmt}. ${examiner ? 'Note them silently.' : 'Listen for these especially; when one appears, that is the error worth correcting.'}`)
  }
  if (examiner) return lines

  const facts = s.memory?.facts ?? []
  if (facts.length) lines.push(`What you remember about them from earlier sessions (use it naturally, e.g. ask how something went; never recite the list): ${facts.slice(0, 12).join(' | ')}`)

  const last = reported[reported.length - 1]
  if (last?.report) {
    const focus = last.report.nextFocusEn || ''
    lines.push(`Your last session together was ${ago(last.date)} (${kind(last.mode)}).${focus ? ` Agreed focus for this session: ${focus} Early on, create natural chances to practise it.` : ''}`)
  }
  const phrases = reported.slice(-2).flatMap(x => x.report!.phrases.map(p => p.phrase)).slice(0, 6)
  if (phrases.length) lines.push(`Phrases they were taught recently: ${phrases.join('; ')}. Use one or two yourself so they hear them again, and praise them briefly if they use one.`)
  const n = s.sessions.length + 1
  if (n > 1) lines.push(`This is session number ${n} with them, so you know each other; do not introduce yourself again.`)
  return lines
}

/** Whether Emma has anything personal to open with. */
export const hasMemory = (s: AppState) => !!(s.memory?.facts.length || s.sessions.some(x => x.report))
