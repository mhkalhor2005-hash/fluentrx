import { getState } from './store'
import { aiSpeech, hasStt } from './ai'

// ---------- Text to speech ----------
let voicesCache: SpeechSynthesisVoice[] = []
const loadVoices = () => (voicesCache = typeof speechSynthesis !== 'undefined' ? speechSynthesis.getVoices() : [])
if (typeof speechSynthesis !== 'undefined') {
  loadVoices()
  speechSynthesis.onvoiceschanged = loadVoices
}

const PREFERRED = ['Google US English', 'Samantha', 'Ava', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Guy', 'Alex', 'Allison', 'Natural']

export const usVoices = () => {
  if (!voicesCache.length) loadVoices()
  return voicesCache.filter(v => v.lang.replace('_', '-').startsWith('en-US'))
}

export const bestVoice = (): SpeechSynthesisVoice | undefined => {
  const chosen = getState().settings.voiceName
  const us = usVoices()
  if (chosen) {
    const v = voicesCache.find(x => x.name === chosen)
    if (v) return v
  }
  for (const name of PREFERRED) {
    const v = us.find(x => x.name.includes(name))
    if (v) return v
  }
  return us[0] ?? voicesCache.find(v => v.lang.startsWith('en'))
}

let audioEl: HTMLAudioElement | null = null

export const stopSpeaking = () => {
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel()
  if (audioEl) { audioEl.pause(); audioEl = null }
}

export async function speak(text: string, opts: { rate?: number; voice?: SpeechSynthesisVoice; forceBrowser?: boolean } = {}) {
  stopSpeaking()
  const s = getState().settings
  if (s.useAiVoice && s.apiKey && s.ttsModel && !opts.forceBrowser && !opts.voice) {
    try {
      const blob = await aiSpeech(text)
      const a = new Audio(URL.createObjectURL(blob))
      audioEl = a
      a.playbackRate = opts.rate ?? 1
      await new Promise<void>(res => { a.onended = () => res(); a.onerror = () => res(); a.play().catch(() => res()) })
      return
    } catch { /* fall back to the browser voice */ }
  }
  if (typeof speechSynthesis === 'undefined') return
  await new Promise<void>(res => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    const v = opts.voice ?? bestVoice()
    if (v) u.voice = v
    u.rate = (opts.rate ?? 1) * s.speechRate
    u.onend = () => res()
    u.onerror = () => res()
    speechSynthesis.speak(u)
    // iOS sometimes never fires onend
    setTimeout(res, 1500 + text.length * 120)
  })
}

// ---------- Speech to text (browser) ----------
type SR = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number
  start: () => void; stop: () => void; abort: () => void
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null
}
const SRCtor = (): (new () => SR) | undefined =>
  (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition

export const browserSttSupported = () => !!SRCtor()

export const isAndroid = () => typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent)

/**
 * Use recording + AI transcription instead of the browser's recognizer.
 * On Android the browser recognizer and a running recorder fight over the microphone (the recognizer
 * hears nothing), so there the recording is transcribed whenever an AI speech-to-text route exists.
 */
export const apiSttPreferred = () => !browserSttSupported() || (hasStt() && (getState().settings.preferAiStt || isAndroid()))

export interface Listener {
  stop: () => void
  result: Promise<{ text: string; alternatives: string[] }>
}

export function listen(onPartial?: (t: string) => void, continuous = true): Listener {
  const Ctor = SRCtor()
  if (!Ctor) throw new Error('NO_BROWSER_STT')
  const rec = new Ctor()
  rec.lang = 'en-US'
  rec.continuous = continuous
  rec.interimResults = true
  rec.maxAlternatives = 3
  let finalText = ''
  let alts: string[] = []
  let stopped = false
  const result = new Promise<{ text: string; alternatives: string[] }>((resolve, reject) => {
    rec.onresult = (e: any) => {
      let interim = ''
      finalText = ''
      alts = []
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) {
          finalText += r[0].transcript + ' '
          for (let j = 1; j < r.length; j++) alts.push(r[j].transcript)
        } else interim += r[0].transcript
      }
      onPartial?.((finalText + interim).trim())
    }
    rec.onerror = (e: any) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return
      reject(new Error(e.error === 'not-allowed' ? 'MIC_DENIED' : e.error))
    }
    rec.onend = () => {
      // Chrome ends continuous sessions on silence; restart until the user stops.
      if (!stopped && continuous) { try { rec.start(); return } catch { /* ended */ } }
      resolve({ text: finalText.trim(), alternatives: alts })
    }
  })
  rec.start()
  return { stop: () => { stopped = true; rec.stop() }, result }
}

// ---------- Recorder (for playback and API transcription) ----------
export interface Recording { stop: () => Promise<Blob>; cancel: () => void; level: () => number }

export async function record(): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(m => MediaRecorder.isTypeSupported?.(m)) ?? ''
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
  const chunks: Blob[] = []
  mr.ondataavailable = e => e.data.size && chunks.push(e.data)
  const ctx = new AudioContext()
  const an = ctx.createAnalyser()
  an.fftSize = 256
  ctx.createMediaStreamSource(stream).connect(an)
  const buf = new Uint8Array(an.frequencyBinCount)
  mr.start(250)
  const cleanup = () => { stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}) }
  return {
    level: () => {
      an.getByteTimeDomainData(buf)
      let sum = 0
      for (const v of buf) sum += ((v - 128) / 128) ** 2
      return Math.min(1, Math.sqrt(sum / buf.length) * 4)
    },
    cancel: () => { try { mr.stop() } catch { /* */ } cleanup() },
    stop: () => new Promise(res => {
      mr.onstop = () => { cleanup(); res(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })) }
      mr.stop()
    }),
  }
}

export const micErrorFa = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e)
  if (m === 'MIC_DENIED' || m.includes('NotAllowed') || m.includes('Permission')) return 'اجازه میکروفون داده نشده. از تنظیمات مرورگر اجازه بده و دوباره امتحان کن.'
  if (m === 'NO_BROWSER_STT') return 'این مرورگر تشخیص گفتار ندارد. Chrome یا Safari را امتحان کن، یا کلید API با مدل Whisper وارد کن.'
  if (m === 'network') return 'تشخیص گفتار مرورگر به اینترنت (سرور گوگل) نیاز دارد و وصل نشد. در تنظیمات «تشخیص گفتار با هوش مصنوعی» را روشن کن.'
  return 'مشکل در میکروفون یا تشخیص گفتار: ' + m
}
