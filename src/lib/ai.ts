import { getState } from './store'

export type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string }

export class AiError extends Error {}

const cfg = () => {
  const s = getState().settings
  if (!s.apiKey || !s.baseUrl) throw new AiError('NO_KEY')
  return s
}

export const hasAi = () => {
  const s = getState().settings
  return !!(s.apiKey && s.baseUrl && s.chatModel)
}

const url = (base: string, path: string) => base.replace(/\/+$/, '') + path

const headers = (key: string) => ({
  Authorization: `Bearer ${key}`,
  'Content-Type': 'application/json',
  'HTTP-Referer': location.origin,
  'X-Title': 'FluentRx',
})

async function fail(r: Response): Promise<never> {
  let msg = `${r.status}`
  try {
    const j = await r.json()
    msg += ' ' + (j.error?.message ?? JSON.stringify(j).slice(0, 200))
  } catch { /* not json */ }
  throw new AiError(msg)
}

export async function chat(messages: ChatMsg[], opts: { json?: boolean; temperature?: number; maxTokens?: number; signal?: AbortSignal } = {}) {
  const s = cfg()
  const r = await fetch(url(s.baseUrl, '/chat/completions'), {
    method: 'POST',
    headers: headers(s.apiKey),
    signal: opts.signal,
    body: JSON.stringify({
      model: s.chatModel,
      messages,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 600,
      ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
    }),
  })
  if (!r.ok) await fail(r)
  const j = await r.json()
  return (j.choices?.[0]?.message?.content ?? '') as string
}

export async function* chatStream(messages: ChatMsg[], signal?: AbortSignal) {
  const s = cfg()
  const r = await fetch(url(s.baseUrl, '/chat/completions'), {
    method: 'POST',
    headers: headers(s.apiKey),
    signal,
    body: JSON.stringify({ model: s.chatModel, messages, temperature: 0.8, max_tokens: 400, stream: true }),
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

export async function transcribe(blob: Blob, prompt?: string) {
  const s = cfg()
  if (!s.sttModel) throw new AiError('NO_STT')
  const fd = new FormData()
  const ext = blob.type.includes('mp4') ? 'mp4' : blob.type.includes('ogg') ? 'ogg' : 'webm'
  fd.append('file', blob, `speech.${ext}`)
  fd.append('model', s.sttModel)
  fd.append('language', 'en')
  if (prompt) fd.append('prompt', prompt)
  const r = await fetch(url(s.baseUrl, '/audio/transcriptions'), {
    method: 'POST',
    headers: { Authorization: `Bearer ${s.apiKey}` },
    body: fd,
  })
  if (!r.ok) await fail(r)
  const j = await r.json()
  return (j.text ?? '') as string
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
  return ((j.data ?? []) as { id: string }[]).map(m => m.id).sort()
}

export const aiErrorFa = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e)
  if (m === 'NO_KEY') return 'برای این بخش اول کلید API را در «من ← تنظیمات هوش مصنوعی» وارد کن.'
  if (m === 'NO_STT') return 'سرویس انتخابی مدل تبدیل گفتار به متن ندارد.'
  if (m.startsWith('401') || m.startsWith('403')) return 'کلید API قبول نشد. کلید و آدرس سرویس را چک کن.'
  if (m.startsWith('402')) return 'اعتبار حساب سرویس هوش مصنوعی تمام شده.'
  if (m.startsWith('404')) return 'مدل یا آدرس پیدا نشد. در تنظیمات «دریافت مدل‌ها» را بزن و یکی را انتخاب کن.'
  if (m.startsWith('429')) return 'درخواست‌ها زیاد شد. چند ثانیه صبر کن.'
  if (m.includes('Failed to fetch') || m.includes('NetworkError')) return 'اتصال به سرویس برقرار نشد. اینترنت یا آدرس سرویس را چک کن.'
  return 'خطای سرویس هوش مصنوعی: ' + m.slice(0, 160)
}
