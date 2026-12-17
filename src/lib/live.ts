/**
 * Gemini Live API: a real-time voice conversation over one WebSocket.
 * Mic audio goes up as 16-bit PCM; Emma's voice comes back as 24 kHz PCM and is played gap-free.
 * Both sides are transcribed by the server, so the session report still has a full transcript.
 * On the free tier the Live models have no request or daily cap (only tokens per minute).
 */

const WS_URL = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent'

export interface LiveOptions {
  apiKey: string
  model: string
  voice: string
  system: string
  /** First line Emma says, so the session opens like a normal Talk session */
  opener?: string
  /** Instead of a fixed opener: an instruction for how Emma should open the session */
  kickoff?: string
  /** Function declarations Emma may call (Gemini Live tool use) */
  tools?: object[]
}

export interface LiveEvents {
  onState: (s: LiveState) => void
  onUserText: (t: string, final: boolean) => void
  onEmmaText: (t: string, final: boolean) => void
  onLevel?: (micLevel: number) => void
  /** Emma called one of the tools; the return value goes back to her as the result */
  onToolCall?: (name: string, args: Record<string, unknown>) => Record<string, unknown>
  onError: (msg: string) => void
}

export type LiveState = 'connecting' | 'listening' | 'speaking' | 'closed'

// AudioWorklet that forwards ~40 ms of mic samples at a time, as Int16 PCM.
const WORKLET = `
class Pcm extends AudioWorkletProcessor {
  constructor() { super(); this.size = Math.round(sampleRate * 0.04); this.buf = new Int16Array(this.size); this.n = 0; this.peak = 0 }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0]
    if (!ch) return true
    for (let i = 0; i < ch.length; i++) {
      const v = Math.max(-1, Math.min(1, ch[i]))
      this.peak = Math.max(this.peak, Math.abs(v))
      this.buf[this.n++] = v * 0x7fff
      if (this.n === this.buf.length) { this.port.postMessage({ pcm: this.buf.buffer, peak: this.peak }, [this.buf.buffer]); this.buf = new Int16Array(this.size); this.n = 0; this.peak = 0 }
    }
    return true
  }
}
registerProcessor('pcm-out', Pcm)
`

const toB64 = (buf: ArrayBuffer) => {
  const b = new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000))
  return btoa(s)
}
const fromB64 = (s: string) => {
  const bin = atob(s)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out.buffer
}

export class LiveSession {
  private ws: WebSocket | null = null
  private ctx: AudioContext | null = null
  private stream: MediaStream | null = null
  private node: AudioWorkletNode | null = null
  private playAt = 0
  private sources = new Set<AudioBufferSourceNode>()
  private userBuf = ''
  private emmaBuf = ''
  private handle: string | undefined
  private closing = false
  private muted = false
  private ready = false
  private openerSent = false
  state: LiveState = 'connecting'

  // The learner's own voice, kept (16 kHz) so the report can use a word-for-word transcript:
  // the live transcription is tuned for meaning and can silently fix their grammar.
  private speech: Int16Array[] = []
  private speechLen = 0
  private hang = 0
  private pre: Int16Array | null = null

  private o: LiveOptions
  private ev: LiveEvents
  constructor(o: LiveOptions, ev: LiveEvents) { this.o = o; this.ev = ev }

  async start() {
    const AC: typeof AudioContext = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    this.ctx = new AC({ latencyHint: 'interactive' })
    await this.ctx.resume()
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } })
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }))
    await this.ctx.audioWorklet.addModule(url)
    URL.revokeObjectURL(url)
    const src = this.ctx.createMediaStreamSource(this.stream)
    this.node = new AudioWorkletNode(this.ctx, 'pcm-out')
    this.node.port.onmessage = (e: MessageEvent<{ pcm: ArrayBuffer; peak: number }>) => {
      this.ev.onLevel?.(this.muted ? 0 : e.data.peak)
      if (!this.muted) this.keepSpeech(new Int16Array(e.data.pcm), e.data.peak)
      if (!this.ready || this.muted || this.ws?.readyState !== WebSocket.OPEN) return
      this.ws.send(JSON.stringify({ realtimeInput: { audio: { data: toB64(e.data.pcm), mimeType: `audio/pcm;rate=${this.ctx!.sampleRate}` } } }))
    }
    src.connect(this.node)
    // The worklet must be pulled by the graph to run; a muted gain keeps the mic out of the speakers.
    const sink = this.ctx.createGain()
    sink.gain.value = 0
    this.node.connect(sink).connect(this.ctx.destination)
    this.connect()
  }

  /**
   * Simple voice activity gate: keep 40 ms chunks while the learner is talking, plus 0.6 s after and one chunk before.
   * While Emma is speaking only clearly louder input counts, so her voice leaking through the speaker is not kept.
   */
  private keepSpeech(chunk: Int16Array, peak: number) {
    const MAX = 16000 * 60 * 25 // 25 minutes of speech
    if (!this.ctx || this.speechLen >= MAX) return
    const loud = peak > (this.state === 'speaking' ? 0.12 : 0.025)
    if (loud) {
      if (this.hang === 0 && this.pre) this.push16k(this.pre)
      this.hang = 15
    }
    if (this.hang > 0) { this.push16k(chunk); this.hang-- } else this.pre = chunk
  }

  private push16k(chunk: Int16Array) {
    const ratio = this.ctx!.sampleRate / 16000
    const n = Math.floor(chunk.length / ratio)
    const out = new Int16Array(n)
    for (let i = 0; i < n; i++) {
      // average the samples that fall into this output sample (a crude low-pass before decimating)
      const a = Math.floor(i * ratio), b = Math.max(a + 1, Math.floor((i + 1) * ratio))
      let sum = 0
      for (let j = a; j < b && j < chunk.length; j++) sum += chunk[j]
      out[i] = sum / (b - a)
    }
    this.speech.push(out)
    this.speechLen += n
  }

  /** Everything the learner said in this session, as 16 kHz mono samples (silence left out). */
  learnerAudio(): Int16Array {
    const all = new Int16Array(this.speechLen)
    let o = 0
    for (const c of this.speech) { all.set(c, o); o += c.length }
    return all
  }

  private connect() {
    this.ready = false
    this.setState('connecting')
    const ws = new WebSocket(`${WS_URL}?key=${encodeURIComponent(this.o.apiKey)}`)
    this.ws = ws
    ws.onopen = () => {
      ws.send(JSON.stringify({
        setup: {
          model: `models/${this.o.model}`,
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: this.o.voice } } },
          },
          systemInstruction: { parts: [{ text: this.o.system }] },
          ...(this.o.tools?.length ? { tools: [{ functionDeclarations: this.o.tools }] } : {}),
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          // Lets a session run past the default context limit, and survive the server's periodic reconnects.
          contextWindowCompression: { slidingWindow: {} },
          sessionResumption: this.handle ? { handle: this.handle } : {},
        },
      }))
    }
    ws.onmessage = async e => {
      const raw = typeof e.data === 'string' ? e.data : await (e.data as Blob).text()
      let m: any // eslint-disable-line @typescript-eslint/no-explicit-any
      try { m = JSON.parse(raw) } catch { return }
      this.handle = m.sessionResumptionUpdate?.resumable && m.sessionResumptionUpdate.newHandle ? m.sessionResumptionUpdate.newHandle : this.handle
      if (m.setupComplete) {
        this.ready = true
        this.setState('listening')
        if ((this.o.kickoff || this.o.opener) && !this.openerSent) {
          this.openerSent = true
          const text = this.o.kickoff ?? `(Session start. Say this opening line to the learner, word for word, and then wait: "${this.o.opener}")`
          ws.send(JSON.stringify({ realtimeInput: { text } }))
        }
      }
      if (m.goAway) this.reconnectSoon()
      if (m.toolCall?.functionCalls?.length) {
        // A tool call is about the learner's turn that just ended: close it first so the feedback lands under it.
        this.flushUser()
        // Live models wait for every result before they go on speaking, so answer at once, even if the handler fails.
        const functionResponses = (m.toolCall.functionCalls as { id: string; name: string; args?: Record<string, unknown> }[]).map(fc => {
          let response: Record<string, unknown> = { result: 'ok' }
          try { response = this.ev.onToolCall?.(fc.name, fc.args ?? {}) ?? response } catch { /* still answer */ }
          return { id: fc.id, name: fc.name, response }
        })
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ toolResponse: { functionResponses } }))
      }
      const sc = m.serverContent
      if (!sc) return
      if (sc.inputTranscription?.text) {
        this.userBuf += sc.inputTranscription.text
        this.ev.onUserText(this.userBuf.trim(), false)
      }
      if (sc.modelTurn?.parts) {
        this.flushUser()
        for (const p of sc.modelTurn.parts) if (p.inlineData?.data) this.play(p.inlineData.data, p.inlineData.mimeType)
      }
      if (sc.outputTranscription?.text) {
        this.flushUser()
        this.emmaBuf += sc.outputTranscription.text
        this.ev.onEmmaText(this.emmaBuf.trim(), false)
      }
      if (sc.interrupted) { this.stopPlayback(); this.flushEmma() }
      if (sc.turnComplete) { this.flushUser(); this.flushEmma() }
    }
    ws.onerror = () => { /* onclose follows with the reason */ }
    ws.onclose = e => {
      if (this.ws !== ws) return
      this.ws = null
      if (this.closing) return
      if (this.handle && e.code !== 1008 && e.code !== 1007) { this.connect(); return }
      this.ev.onError(e.reason || `اتصال قطع شد (${e.code})`)
      this.close()
    }
  }

  private reconnectSoon() {
    const old = this.ws
    if (!old || !this.handle) return
    // Wait for Emma to finish the sentence she is saying, then switch to a fresh connection.
    const wait = Math.max(0, (this.playAt - (this.ctx?.currentTime ?? 0)) * 1000)
    setTimeout(() => { if (this.ws === old) { this.ws = null; old.close(); this.connect() } }, wait)
  }

  private flushUser() {
    if (!this.userBuf.trim()) return
    this.ev.onUserText(this.userBuf.trim(), true)
    this.userBuf = ''
  }
  private flushEmma() {
    if (!this.emmaBuf.trim()) return
    this.ev.onEmmaText(this.emmaBuf.trim(), true)
    this.emmaBuf = ''
  }

  private play(b64: string, mime = '') {
    if (!this.ctx) return
    const rate = Number(/rate=(\d+)/.exec(mime)?.[1] ?? 24000)
    const pcm = new Int16Array(fromB64(b64))
    if (!pcm.length) return
    const buf = this.ctx.createBuffer(1, pcm.length, rate)
    const ch = buf.getChannelData(0)
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 0x8000
    const src = this.ctx.createBufferSource()
    src.buffer = buf
    src.connect(this.ctx.destination)
    const now = this.ctx.currentTime
    if (this.playAt < now + 0.02) this.playAt = now + 0.06
    src.start(this.playAt)
    this.playAt += buf.duration
    this.sources.add(src)
    this.setState('speaking')
    src.onended = () => {
      this.sources.delete(src)
      if (!this.sources.size && this.state === 'speaking') this.setState('listening')
    }
  }

  private stopPlayback() {
    for (const s of this.sources) { try { s.stop() } catch { /* already stopped */ } }
    this.sources.clear()
    this.playAt = 0
    if (this.state === 'speaking') this.setState('listening')
  }

  private setState(s: LiveState) {
    if (this.state === 'closed') return
    this.state = s
    this.ev.onState(s)
  }

  /** Stop Emma mid-sentence (she also stops by herself when you start talking). */
  interrupt() { this.stopPlayback(); this.flushEmma() }

  setMuted(m: boolean) {
    this.muted = m
    if (m && this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }))
  }

  /** Send a typed message instead of speaking. */
  sendText(t: string) {
    if (this.ws?.readyState !== WebSocket.OPEN) return
    this.stopPlayback()
    this.ev.onUserText(t, true)
    this.ws.send(JSON.stringify({ realtimeInput: { text: t } }))
  }

  close() {
    this.closing = true
    this.flushUser(); this.flushEmma()
    this.stopPlayback()
    this.ws?.close(); this.ws = null
    this.node?.disconnect(); this.node = null
    this.stream?.getTracks().forEach(t => t.stop()); this.stream = null
    void this.ctx?.close(); this.ctx = null
    this.setState('closed')
    this.state = 'closed'
  }
}
