// Word-level comparison of what was said against the target sentence.
export const words = (s: string) =>
  s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' -]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(Boolean)

const NUM: Record<string, string> = { '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten' }
const norm = (w: string) => NUM[w] ?? w.replace(/'s$/, '')

export interface WordResult { word: string; ok: boolean }

export function compare(target: string, said: string): { words: WordResult[]; score: number } {
  const t = words(target), s = words(said).map(norm)
  const tn = t.map(norm)
  // LCS alignment
  const dp = Array.from({ length: t.length + 1 }, () => new Array<number>(s.length + 1).fill(0))
  for (let i = t.length - 1; i >= 0; i--)
    for (let j = s.length - 1; j >= 0; j--)
      dp[i][j] = tn[i] === s[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const ok = new Array<boolean>(t.length).fill(false)
  let i = 0, j = 0
  while (i < t.length && j < s.length) {
    if (tn[i] === s[j]) { ok[i] = true; i++; j++ }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++
    else j++
  }
  const hits = ok.filter(Boolean).length
  const extra = Math.max(0, s.length - hits)
  const score = t.length ? Math.round((100 * hits) / (t.length + extra * 0.5)) : 0
  return { words: t.map((w, k) => ({ word: w, ok: ok[k] })), score: Math.min(100, score) }
}

export const bestOf = (target: string, candidates: string[]) =>
  candidates.map(c => compare(target, c)).sort((a, b) => b.score - a.score)[0] ?? compare(target, '')
