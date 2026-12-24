import type { Song } from '../data/songs'
import type { SongGrammar } from '../data/songGrammar'
import { AiError, chat, parseJson } from './ai'

/** `end` and `who` are known only for film scenes. */
export interface LyricLine { t: number; text: string; end?: number; who?: string }
export interface LyricVersion { dur: number; lines: LyricLine[] }

/** Everything a song needs on this device. Lyrics and translations never leave it, except to the learner's own AI. */
export interface SongData {
  versions: LyricVersion[]
  /** Persian translation by normalized English line */
  fa: Record<string, string>
  /** Seconds added to the lyric times so they match this recording, per source (video id or 'file') */
  offsets: Record<string, number>
  /** Grammar points written by the learner's AI, for songs they added themselves */
  grammar?: SongGrammar[]
  /** Film scenes only: grammar and usage points found in the dialogue */
  tips?: { en: string; fa: string; tip: string; ex: string }[]
}

// ---------- On-device storage ----------
// IndexedDB, not the main app state: audio files and lyrics are too big for localStorage and for the JSON backup.
let dbp: Promise<IDBDatabase> | null = null
const db = () => (dbp ??= new Promise<IDBDatabase>((res, rej) => {
  const r = indexedDB.open('fluentrx-songs', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('kv')
  r.onsuccess = () => res(r.result)
  r.onerror = () => { dbp = null; rej(r.error) }
}))
const tx = async <T,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
  const d = await db()
  return new Promise((res, rej) => {
    const t = d.transaction('kv', mode)
    const r = fn(t.objectStore('kv'))
    t.oncomplete = () => res(r.result)
    t.onerror = t.onabort = () => rej(t.error ?? r.error)
  })
}
const get = <T,>(k: string) => tx<T | undefined>('readonly', s => s.get(k)).catch(() => undefined)
const put = (k: string, v: unknown) => tx('readwrite', s => s.put(v, k))
const del = (k: string) => tx('readwrite', s => s.delete(k)).catch(() => undefined)

export const loadSongData = (id: string) => get<SongData>('data:' + id)
export const saveSongData = (id: string, d: SongData) => put('data:' + id, d).catch(() => undefined)
export const loadAudio = (id: string) => get<Blob>('audio:' + id)
export const saveAudio = (id: string, f: Blob) => put('audio:' + id, f)
export const deleteAudio = (id: string) => del('audio:' + id)
export const loadCustomSongs = async () => (await get<Song[]>('custom')) ?? []
export const saveCustomSong = async (s: Song) => put('custom', [...(await loadCustomSongs()).filter(x => x.id !== s.id), s])
export const deleteCustomSong = async (id: string) => {
  await put('custom', (await loadCustomSongs()).filter(x => x.id !== id))
  await Promise.all([del('data:' + id), del('audio:' + id)])
}

// ---------- Lyrics ----------
/** Parse LRC text: "[mm:ss.xx] line", also several stamps on one line and per-word <mm:ss.xx> marks. */
export function parseLrc(lrc: string): LyricLine[] {
  const out: LyricLine[] = []
  for (const raw of lrc.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)]
    if (!stamps.length) continue
    const text = raw.replace(/\[[^\]]*\]/g, '').replace(/<\d+:\d+(?:[.:]\d+)?>/g, '').replace(/\s+/g, ' ').trim()
    for (const m of stamps) out.push({ t: +m[1] * 60 + parseFloat(m[2].replace(':', '.')), text })
  }
  out.sort((a, b) => a.t - b.t)
  // Two blank stamps in a row are the same pause.
  return out.filter((l, i) => l.text || out[i - 1]?.text)
}

export interface LrcHit { id: number; trackName: string; artistName: string; albumName?: string; duration: number; instrumental: boolean; syncedLyrics: string | null }

export class LyricsError extends Error {}

async function lrclib(params: Record<string, string>): Promise<LrcHit[]> {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 20000)
  try {
    const r = await fetch('https://lrclib.net/api/search?' + new URLSearchParams(params), { signal: ctl.signal })
    if (!r.ok) throw new LyricsError('HTTP ' + r.status)
    return ((await r.json()) as LrcHit[]).filter(h => h.syncedLyrics && !h.instrumental)
  } catch (e) {
    throw e instanceof LyricsError ? e : new LyricsError('NETWORK')
  } finally { clearTimeout(timer) }
}

export const searchSongs = async (q: string) => {
  const seen = new Set<string>()
  return (await lrclib({ q })).filter(h => {
    const k = norm(h.trackName) + '|' + norm(h.artistName)
    return !seen.has(k) && !!seen.add(k)
  }).slice(0, 12)
}

const norm = (s: string) => s.toLowerCase().replace(/[’`]/g, "'").replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim()
export const lineKey = norm
// Lyric files spell the same words differently: "nothin'", "alright", "'til".
const loose = (s: string) => ` ${norm(s).replace(/'/g, '').replace(/\balright\b/g, 'all right').replace(/ing\b/g, 'in')} `
/** The first line that contains these words, or the pair of lines they run across; -1 if none. */
export const findLine = (lines: LyricLine[], said: string) => {
  const k = loose(said)
  const i = lines.findIndex(l => loose(l.text).includes(k))
  return i >= 0 ? i : lines.findIndex((l, n) => !!lines[n + 1] && loose(l.text + ' ' + lines[n + 1].text).includes(k))
}
const ALT = /\b(live|remix|karaoke|instrumental|cover|acoustic|sped up|slowed|demo|duet|symphony|8d|nightcore|edit)\b/i

/** One version per recording length, the most common length (the album recording) first. */
export function pickVersions(hits: LrcHit[], title: string): LyricVersion[] {
  const plain = hits.filter(h => ALT.test(title) || !ALT.test(`${h.trackName} ${h.albumName ?? ''}`))
  const byDur = new Map<number, LyricVersion[]>()
  for (const h of plain.length ? plain : hits) {
    const lines = parseLrc(h.syncedLyrics ?? '')
    if (lines.filter(l => l.text).length < 4) continue
    const near = [...byDur.keys()].find(d => Math.abs(d - h.duration) <= 1)
    const v = { dur: h.duration, lines }
    if (near === undefined) byDur.set(h.duration, [v])
    else byDur.get(near)!.push(v)
  }
  return [...byDur.values()]
    .sort((a, b) => b.length - a.length)
    .slice(0, 6)
    // Crowd-sourced files differ in quality: the one with a middling number of lines is rarely the broken one.
    .map(g => [...g].sort((a, b) => a.lines.length - b.lines.length)[Math.floor(g.length / 2)])
}

export async function fetchVersions(song: Song): Promise<LyricVersion[]> {
  const v = pickVersions(await lrclib({ track_name: song.title, artist_name: song.artist }), song.title)
  if (!v.length) throw new LyricsError('NOT_FOUND')
  return v
}

/** The version timed for a recording of this length, if there is one. */
export const versionFor = (vs: LyricVersion[], dur: number) => {
  const best = [...vs].sort((a, b) => Math.abs(a.dur - dur) - Math.abs(b.dur - dur))[0]
  return best && dur > 0 && Math.abs(best.dur - dur) <= 2 ? best : vs[0]
}

export const lyricsErrorFa = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e)
  if (m === 'NOT_FOUND') return 'متن هم‌زمان این آهنگ پیدا نشد.'
  if (m === 'NETWORK') return 'به سایت متن آهنگ (lrclib.net) وصل نشد. VPN یا اینترنت را چک کن.'
  return 'سایت متن آهنگ جواب نداد (' + m + '). کمی بعد دوباره بزن.'
}

// ---------- Persian translation, by the learner's own AI key ----------
export async function translateLines(song: Song, lines: LyricLine[], have: Record<string, string>): Promise<Record<string, string>> {
  const out = { ...have }
  const all = [...new Map(lines.filter(l => l.text).map(l => [lineKey(l.text), l.text])).entries()].filter(([k]) => k)
  for (let attempt = 0; attempt < 2; attempt++) {
    const todo = all.filter(([k]) => !out[k])
    if (!todo.length) break
    const text = await chat([
      {
        role: 'system',
        content: (song.scene ? 'These are lines from a film scene, not a song. ' : '') + 'You translate song lines for a Persian-speaking learner of English. Translate each numbered line into natural, simple, conversational Persian that keeps the meaning of the English line, so the learner can match the two. Translate idioms by meaning, never word by word. Use the other lines as context. One Persian line per number: never merge, split, skip or add lines. If a line is only sounds (oh, la la), write the sounds in Persian letters. Reply with JSON only: {"1":"...","2":"..."}',
      },
      { role: 'user', content: `Song: ${song.title}, by ${song.artist}\n\n` + todo.map(([, t], i) => `${i + 1}. ${t}`).join('\n') },
    ], { json: true, temperature: 0.3, maxTokens: 6000 })
    let j: Record<string, unknown>
    try { j = parseJson<Record<string, unknown>>(text) } catch { if (attempt) throw new AiError('BAD_TRANSLATION'); continue }
    todo.forEach(([k], i) => { const v = j[String(i + 1)]; if (typeof v === 'string' && v.trim()) out[k] = v.trim() })
  }
  return out
}

export const explainLine = (song: Song, line: string) =>
  chat([
    {
      role: 'system',
      content: 'You are an accurate English teacher for a Persian speaker aiming for IELTS 7 with an American accent. Explain one line of a ' + (song.scene ? 'film scene' : 'song') + ' in Persian, in at most 4 short bullet points starting with "• ": the real meaning, any idiom or phrasal verb, one grammar point, and how the words link or reduce when sung or said. If the line uses poetic or non-standard grammar that would be wrong in an exam, say so. Finish with one everyday English example sentence of your own. Plain text, no markdown.',
    },
    { role: 'user', content: `${song.scene ? 'Film scene' : 'Song'}: ${song.title}, ${song.scene ? 'from' : 'by'} ${song.artist}\nLine: ${line}` },
  ], { temperature: 0.3, maxTokens: 700 })

export async function grammarFor(song: Song, lines: LyricLine[]): Promise<SongGrammar[]> {
  const text = await chat([
    {
      role: 'system',
      content: 'You are an accurate English grammar teacher for a Persian speaker aiming for IELTS 7. From the song below pick the 3 or 4 most useful grammar points that the singer really uses. For each: "said" = the 2 to 6 consecutive words from one line that show it, copied exactly; "point" = the name of the point, short, in Persian (English terms allowed); "fa" = a correct explanation in simple Persian, at most 2 sentences; "ex" = your own everyday English example, never a lyric; "informal" = true only if the wording would be wrong or too informal in an exam, and then "fa" gives the standard form. Never invent a rule. Reply with JSON only: {"items":[{"said":"","point":"","fa":"","ex":"","informal":false}]}',
    },
    { role: 'user', content: `Song: ${song.title}, by ${song.artist}\n\n` + [...new Set(lines.map(l => l.text).filter(Boolean))].join('\n') },
  ], { json: true, temperature: 0.2, maxTokens: 1500 })
  const items = (parseJson<{ items?: SongGrammar[] }>(text).items ?? [])
    .filter(g => [g.said, g.point, g.fa, g.ex].every(x => typeof x === 'string' && x.trim()) && findLine(lines, g.said) >= 0)
  if (!items.length) throw new AiError('EMPTY')
  return items
}

/** Video id from any usual YouTube link, or null. */
export const youtubeId = (link: string) =>
  /(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})(?![\w-])/.exec(link)?.[1] ?? (/^[\w-]{11}$/.test(link.trim()) ? link.trim() : null)
