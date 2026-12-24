import { getState } from './store'

export type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string }
/** A user message with a picture (data: URL), for models that can see. */
export type VisionMsg = { role: 'user'; content: ({ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } })[] }

export class AiError extends Error {}

const cfg = () => {
  const s = getState().settings
  if (!s.apiKey || !s.baseUrl) throw new AiError('NO_KEY')
  return s
}

/** iPhones keep the home-screen app's storage apart from Safari's, so a key saved in one is missing in the other. */
export const missingKeyFa = (m: string) => {
  const nav = navigator as Navigator & { standalone?: boolean }
  if (nav.standalone === undefined) return m
  return `${m} ${nav.standalone ? 'اگر آن را در سافاری گذاشته‌ای، در این اپ هم یک بار بگذار؛ آیفون این دو را جدا نگه می‌دارد.' : 'اگر آن را در اپ صفحهٔ اصلی گذاشته‌ای، اینجا در سافاری هم یک بار بگذار؛ آیفون این دو را جدا نگه می‌دارد.'}`
}

export const hasAi = () => {
  const s = getState().settings
  return !!(s.apiKey && s.baseUrl && s.chatModel)
}

/** Real-time voice sessions: Gemini key + Live switched on + a browser that can stream audio. */
export const liveReady = () => {
  const s = getState().settings
  return s.provider === 'gemini' && !!s.apiKey && s.liveVoice && !!s.liveModel
    && typeof WebSocket !== 'undefined' && typeof AudioWorkletNode !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
}

/** Whether some AI speech-to-text route is configured (Groq key, Gemini audio, or a Whisper model). */
export const hasStt = () => {
  const s = getState().settings
  return !!(s.groqKey || (s.provider === 'gemini' && s.apiKey) || (s.apiKey && s.baseUrl && s.sttModel))
}

// Gemini 3 and gpt-oss always "think" first: keep it short, and leave room for the thoughts in the token budget.
const reasoningExtras = (s: { provider: string; chatModel: string }, maxTokens: number) => {
  const thinks = s.provider === 'gemini' || /gpt-oss|gemini|o\d|qwen3/i.test(s.chatModel)
  return thinks ? { max_tokens: maxTokens + 2048, reasoning_effort: 'low' } : { max_tokens: maxTokens }
}

const url = (base: string, path: string) => base.replace(/\/+$/, '') + path

// Only OpenRouter wants the attribution headers; Google's CORS preflight rejects any header it does not know.
const headers = (key: string): Record<string, string> => ({
  Authorization: `Bearer ${key}`,
  'Content-Type': 'application/json',
  ...(getState().settings.provider === 'openrouter' ? { 'HTTP-Referer': location.origin, 'X-Title': 'FluentRx' } : {}),
})

async function fail(r: Response): Promise<never> {
  let msg = `${r.status}`
  try {
    const j = await r.json()
    msg += ' ' + (j.error?.message ?? JSON.stringify(j).slice(0, 200))
  } catch { /* not json */ }
  throw new AiError(msg)
}

export async function chat(messages: (ChatMsg | VisionMsg)[], opts: { json?: boolean; temperature?: number; maxTokens?: number; signal?: AbortSignal; model?: string } = {}) {
  const s = cfg()
  const r = await fetch(url(s.baseUrl, '/chat/completions'), {
    method: 'POST',
    headers: headers(s.apiKey),
    signal: opts.signal,
    body: JSON.stringify({
      model: opts.model || s.chatModel,
      messages,
      temperature: opts.temperature ?? 0.7,
      ...reasoningExtras(s, opts.maxTokens ?? 600),
      ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
    }),
  })
  if (!r.ok) await fail(r)
  const j = await r.json()
  return (j.choices?.[0]?.message?.content ?? '') as string
}

/** For the once-per-session report: the stronger report model, or the chat model when its daily quota is used up. */
export async function chatReport(messages: ChatMsg[], opts: { json?: boolean; temperature?: number; maxTokens?: number } = {}) {
  const s = cfg()
  if (s.reportModel && s.reportModel !== s.chatModel) {
    try { return await chat(messages, { ...opts, model: s.reportModel }) } catch (e) {
      if (!(e instanceof AiError) || !/^(429|404|503)/.test(e.message)) throw e
    }
  }
  return chat(messages, opts)
}

export async function* chatStream(messages: ChatMsg[], signal?: AbortSignal) {
  const s = cfg()
  const r = await fetch(url(s.baseUrl, '/chat/completions'), {
    method: 'POST',
    headers: headers(s.apiKey),
    signal,
    body: JSON.stringify({ model: s.chatModel, messages, temperature: 0.8, ...reasoningExtras(s, 400), stream: true }),
  })
  if (!r.ok || !r.body) await fail(r)
  const reader = r.body!.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    const lines = buf.split('\n')
    buf = lines.pop() ?? ''
    for (const line of lines) {
      const t = line.trim()
      if (!t.startsWith('data:')) continue
      const data = t.slice(5).trim()
      if (data === '[DONE]') return
      try {
        const delta = JSON.parse(data).choices?.[0]?.delta?.content
        if (delta) yield delta as string
      } catch { /* keep-alive or partial */ }
    }
  }
}

export const parseJson = <T,>(text: string): T => {
  const m = text.match(/\{[\s\S]*\}/)
  return JSON.parse(m ? m[0] : text) as T
}

async function whisper(base: string, key: string, model: string, blob: Blob, prompt?: string) {
  const fd = new FormData()
  const ext = blob.type.includes('mp4') ? 'mp4' : blob.type.includes('ogg') ? 'ogg' : blob.type.includes('wav') ? 'wav' : 'webm'
  fd.append('file', blob, `speech.${ext}`)
  fd.append('model', model)
  fd.append('language', 'en')
  fd.append('temperature', '0')
  if (prompt) fd.append('prompt', prompt)
  const r = await fetch(url(base, '/audio/transcriptions'), { method: 'POST', headers: { Authorization: `Bearer ${key}` }, body: fd })
  if (!r.ok) await fail(r)
  const j = await r.json()
  return ((j.text ?? '') as string).trim()
}

/** Decode any recorded audio to 16 kHz mono samples. */
export async function toPcm16k(blob: Blob): Promise<Float32Array> {
  const AC: typeof AudioContext = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)
  const ctx = new AC()
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer())
  void ctx.close()
  const rate = 16000
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * rate)), rate)
  const src = off.createBufferSource()
  src.buffer = buf
  src.connect(off.destination)
  src.start()
  return (await off.startRendering()).getChannelData(0)
}

/** 16-bit mono WAV from samples (floats in -1..1, or Int16). */
export function wavBlob(pcm: Float32Array | Int16Array, rate = 16000): Blob {
  const out = new DataView(new ArrayBuffer(44 + pcm.length * 2))
  const w = (o: number, str: string) => [...str].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF'); out.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ')
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true)
  out.setUint32(24, rate, true); out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true)
  w(36, 'data'); out.setUint32(40, pcm.length * 2, true)
  const int = pcm instanceof Int16Array
  for (let i = 0; i < pcm.length; i++) out.setInt16(44 + i * 2, int ? pcm[i] : Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true)
  return new Blob([out], { type: 'audio/wav' })
}

/** Decode any recorded audio and re-encode it as 16 kHz mono WAV, which every speech API accepts. */
export const toWav = async (blob: Blob) => (blob.type === 'audio/wav' ? blob : wavBlob(await toPcm16k(blob)))

/**
 * Word-for-word transcript of everything the learner said in a session, from their recorded voice (16 kHz Int16).
 * Sent in pieces of about 2.5 minutes, so each request stays small; a 15-minute talk costs 2-4 requests.
 */
export async function transcribeSession(pcm: Int16Array, rate = 16000): Promise<string> {
  const piece = rate * 150
  const parts: string[] = []
  for (let i = 0; i < pcm.length; i += piece) {
    const chunk = pcm.subarray(i, i + piece)
    if (chunk.length < rate) continue // under a second: nothing to transcribe
    parts.push(await transcribe(wavBlob(chunk, rate)))
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

const b64 = async (blob: Blob) => {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}

/**
 * Speech to text. Order: Groq Whisper (free key) → Gemini audio understanding → the main provider's Whisper model.
 * The transcript must keep the learner's mistakes: it is what feedback is based on.
 */
export async function transcribe(blob: Blob, prompt?: string) {
  const s = getState().settings
  if (s.groqKey) return whisper('https://api.groq.com/openai/v1', s.groqKey, 'whisper-large-v3-turbo', blob, prompt)
  if (s.provider === 'gemini' && s.apiKey && s.sttModel) {
    // Gemini's dedicated speech-to-text model: verbatim transcripts, 300 a day on the free tier.
    const wav = await toWav(blob)
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${s.sttModel}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': s.apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ inlineData: { mimeType: 'audio/wav', data: await b64(wav) } }] }] }),
    })
    if (r.ok) {
      const j = await r.json()
      const parts = (j.candidates?.[0]?.content?.parts ?? []) as { text?: string }[]
      return parts.map(p => p.text ?? '').join(' ').trim()
    }
    if (r.status !== 404 && r.status !== 429) await fail(r)
    // model gone or quota used up: fall through to the chat model's audio understanding
  }
  if (s.provider === 'gemini' && s.apiKey) {
    const wav = await toWav(blob)
    const r = await fetch(url(s.baseUrl, '/chat/completions'), {
      method: 'POST',
      headers: headers(s.apiKey),
      body: JSON.stringify({
        model: s.chatModel,
        temperature: 0,
        ...reasoningExtras(s, 600),
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: 'Transcribe this English speech by a non-native speaker exactly as spoken, word for word. Keep every grammar mistake, repetition and false start; do not correct anything. Omit filler sounds like "uh". Output only the transcript, no quotes.' + (prompt ? ` Context words: ${prompt}` : '') },
            { type: 'input_audio', input_audio: { data: await b64(wav), format: 'wav' } },
          ],
        }],
      }),
    })
    if (!r.ok) await fail(r)
    const j = await r.json()
    return ((j.choices?.[0]?.message?.content ?? '') as string).trim()
  }
  if (!s.apiKey || !s.baseUrl) throw new AiError('NO_KEY')
  if (!s.sttModel) throw new AiError('NO_STT')
  return whisper(s.baseUrl, s.apiKey, s.sttModel, blob, prompt)
}

export async function aiSpeech(text: string) {
  const s = cfg()
  const r = await fetch(url(s.baseUrl, '/audio/speech'), {
    method: 'POST',
    headers: headers(s.apiKey),
    body: JSON.stringify({ model: s.ttsModel, voice: s.ttsVoice || 'alloy', input: text, speed: s.speechRate }),
  })
  if (!r.ok) await fail(r)
  return await r.blob()
}

export async function listModels(baseUrl: string, apiKey: string) {
  const r = await fetch(url(baseUrl, '/models'), { headers: { Authorization: `Bearer ${apiKey}` } })
  if (!r.ok) await fail(r)
  const j = await r.json()
  return ((j.data ?? []) as { id: string }[]).map(m => m.id.replace(/^models\//, '')).sort()
}

export const aiErrorFa = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e)
  if (m === 'NO_KEY') return 'برای این بخش اول کلید API را در «من ← تنظیمات هوش مصنوعی» وارد کن.'
  if (m === 'NO_STT') return 'سرویس انتخابی مدل تبدیل گفتار به متن ندارد.'
  if (m.includes('API key not valid') || m.startsWith('401') || m.startsWith('403')) return 'کلید API قبول نشد. کلید و آدرس سرویس را چک کن.'
  if (m.includes('location is not supported') || m.includes('not available in your country')) return 'گوگل این منطقه را قبول نکرد. VPN را روی کشوری مثل آمریکا یا آلمان بگذار و دوباره امتحان کن.'
  if (m.startsWith('402')) return 'اعتبار حساب سرویس هوش مصنوعی تمام شده.'
  if (m.startsWith('404')) return 'مدل یا آدرس پیدا نشد. در تنظیمات «دریافت مدل‌ها» را بزن و یکی را انتخاب کن.'
  if (m.startsWith('429')) return 'سقف رایگان دقیقه‌ای پر شد. نیم دقیقه صبر کن و دوباره بزن.'
  if (m.includes('Failed to fetch') || m.includes('NetworkError') || m.includes('Load failed')) return 'اتصال به سرویس برقرار نشد. اینترنت یا آدرس سرویس را چک کن.'
  return 'خطای سرویس هوش مصنوعی: ' + m.slice(0, 160)
}
