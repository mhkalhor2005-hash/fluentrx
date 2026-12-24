import type { Scene } from '../data/scenes'
import { missingKeyFa, AiError, aiErrorFa } from './ai'
import { lineKey, type LyricLine, type SongData } from './songs'
import { getState } from './store'

/** A grammar or usage point the AI found in what is said in this scene. */
export interface SceneTip { en: string; fa: string; tip: string; ex: string }
type SceneText = Pick<SongData, 'versions' | 'fa'> & { tips: SceneTip[] }

/** Only Gemini can watch a YouTube link by itself. */
export const canWatch = () => { const s = getState().settings; return s.provider === 'gemini' && !!s.apiKey }

const str = { type: 'STRING' }
const SCHEMA = {
  type: 'OBJECT',
  required: ['lines', 'tips'],
  properties: {
    lines: { type: 'ARRAY', items: { type: 'OBJECT', required: ['start', 'end', 'en', 'fa'], properties: { start: str, end: str, who: str, en: str, fa: str } } },
    tips: { type: 'ARRAY', items: { type: 'OBJECT', required: ['en', 'fa', 'tip', 'ex'], properties: { en: str, fa: str, tip: str, ex: str } } },
  },
}

const prompt = (s: Scene) => `You prepare study subtitles for one Persian-speaking learner of English (American accent, aiming for IELTS 7). The video is a short scene from "${s.film.name}" (${s.film.year}).
Listen to the audio and return JSON.
"lines": every spoken line in order. Split at natural pauses, at most about 12 words per line, one speaker per line. "en" is exactly what is said, contractions included; never add words that are not in the audio, and skip songs, trailers and channel announcements. "start" and "end" are the times when the line starts and stops being spoken, as MM:SS.s with one decimal (for example 01:07.4). "who" is the character's name if you are sure of it, otherwise an empty string. "fa" is a natural, conversational Persian translation of that line: translate idioms by meaning, never word by word.
"tips": the 4 to 6 most useful points for speaking from these lines: idioms, phrasal verbs, grammar patterns, reductions in fast speech. "en" is the short expression or pattern as used in the scene, "fa" its meaning in Persian, "tip" one or two Persian sentences on the grammar or on when to use it (say so if it is slang, rude or non-standard), "ex" one new everyday example sentence of your own in correct American English. Only include points you are sure about.`

/** "01:07.4" or "1:02:03" in seconds, or NaN */
export const clock = (t: unknown) =>
  typeof t === 'string' && /^\d+(:\d+){0,2}([.,]\d+)?$/.test(t.trim()) ? t.trim().replace(',', '.').split(':').reduce((a, x) => a * 60 + parseFloat(x), 0) : NaN

export function readScene(text: string): SceneText {
  let j: { lines?: Record<string, unknown>[]; tips?: Record<string, unknown>[] }
  try { j = JSON.parse(text) } catch { throw new AiError('BAD_SCENE') }
  const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  const fa: Record<string, string> = {}
  const lines: LyricLine[] = []
  for (const l of Array.isArray(j.lines) ? j.lines : []) {
    const t = clock(l?.start)
    const end = clock(l?.end)
    const en = s(l?.en).replace(/\s+/g, ' ')
    if (!en || Number.isNaN(t)) continue
    lines.push({ t, text: en, ...(end > t ? { end } : {}), ...(s(l.who) ? { who: s(l.who) } : {}) })
    if (s(l.fa)) fa[lineKey(en)] = s(l.fa)
  }
  lines.sort((a, b) => a.t - b.t)
  if (lines.length < 2) throw new AiError('BAD_SCENE')
  const tips = (Array.isArray(j.tips) ? j.tips : []).map(x => ({ en: s(x?.en), fa: s(x?.fa), tip: s(x?.tip), ex: s(x?.ex) })).filter(x => x.en && x.fa && x.tip)
  return { versions: [{ dur: 0, lines }], fa, tips }
}

async function watch(scene: Scene, model: string): Promise<SceneText> {
  const s = getState().settings
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 180000)
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': s.apiKey },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ file_data: { file_uri: 'https://www.youtube.com/watch?v=' + scene.yt } }, { text: prompt(scene) }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 24000, responseMimeType: 'application/json', responseSchema: SCHEMA, mediaResolution: 'MEDIA_RESOLUTION_LOW' },
      }),
    })
    const j = await r.json().catch(() => null)
    if (!r.ok) throw new AiError(`${r.status} ${j?.error?.message ?? ''}`.trim())
    const c = j?.candidates?.[0]
    // Google declines some famous dialogue. That is its call: the learner still has YouTube's own captions.
    if (j?.promptFeedback?.blockReason || ['RECITATION', 'SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII'].includes(c?.finishReason)) throw new AiError('BLOCKED')
    if (c?.finishReason === 'MAX_TOKENS') throw new AiError('BAD_SCENE')
    return readScene((c?.content?.parts ?? []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text ?? '').join(''))
  } catch (e) {
    if (ctl.signal.aborted) throw new AiError('SLOW')
    throw e
  } finally { clearTimeout(timer) }
}

/** Let the learner's own Gemini listen to the scene once; the result is kept on this device. */
export async function fetchScene(scene: Scene, strong = false): Promise<SceneText> {
  if (!canWatch()) throw new AiError('NO_GEMINI')
  const { chatModel, reportModel } = getState().settings
  // The strong model has a small daily quota that the session reports need, so it is used only when asked for.
  return watch(scene, strong && reportModel ? reportModel : chatModel)
}

export const sceneErrorFa = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e)
  const cc = ' فعلاً صحنه را پخش کن و زیرنویس خود یوتیوب را با دکمهٔ CC روشن کن.'
  if (m === 'NO_GEMINI') return missingKeyFa('متن و ترجمهٔ صحنه را Gemini می‌سازد. در تنظیمات، سرویس «Gemini گوگل» و کلید رایگانش را بگذار.') + cc
  if (m === 'BLOCKED') return 'گوگل متن این صحنه را نداد.' + cc
  if (m === 'BAD_SCENE') return 'متن این صحنه کامل درنیامد. یک بار دیگر بزن.'
  if (m === 'SLOW') return 'ساختن متن بیش از حد طول کشید. اینترنت و VPN را چک کن و دوباره بزن.'
  return aiErrorFa(e)
}

// ---------- What was watched, and what YouTube refuses to play here ----------
const read = (k: string): string[] => { try { return JSON.parse(localStorage.getItem(k) ?? '[]') } catch { return [] } }
const add = (k: string, id: string) => { try { localStorage.setItem(k, JSON.stringify([...new Set([...read(k), id])])) } catch { /* full or blocked: only a tick is lost */ } }
export const seenScenes = () => new Set(read('fluentrx-scenes-seen'))
export const markSeen = (id: string) => add('fluentrx-scenes-seen', id)
