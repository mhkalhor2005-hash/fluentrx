import { useEffect, useRef, useState } from 'react'
import { getState } from './store'
import { hasStt, transcribe, aiErrorFa } from './ai'
import { browserSttSupported, listen, record, micErrorFa, type Listener, type Recording } from './speech'
import { toast } from '../components/ui'

export const countWords = (t: string) => t.split(/\s+/).filter(w => /[a-z0-9]/i.test(w)).length

/**
 * Record a long answer: live browser transcript while speaking, then (if configured) an AI transcript
 * that keeps the learner's real mistakes. Stops itself at maxSecs.
 */
export function useCapture(maxSecs: number, onDone: (r: { text: string; seconds: number }) => void) {
  const [state, setS] = useState<'idle' | 'rec' | 'busy'>('idle')
  const [secs, setSecs] = useState(0)
  const [partial, setPartial] = useState('')
  const [level, setLevel] = useState(0)
  const recRef = useRef<Recording | null>(null)
  const lisRef = useRef<Listener | null>(null)
  const t0 = useRef(0)
  const partialRef = useRef('')
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const stop = async () => {
    if (!recRef.current) return
    setS('busy')
    const seconds = Math.max(1, Math.round((Date.now() - t0.current) / 1000))
    const rec = recRef.current
    recRef.current = null
    const blob = await rec.stop()
    let text = ''
    if (lisRef.current) { lisRef.current.stop(); try { text = (await lisRef.current.result).text } catch { /* */ } lisRef.current = null }
    if ((!text || getState().settings.preferAiStt) && hasStt()) {
      try { text = await transcribe(blob) } catch (e) { toast(aiErrorFa(e)) }
    }
    setS('idle')
    doneRef.current({ text: text || partialRef.current, seconds })
  }

  useEffect(() => {
    if (state !== 'rec') return
    const id = setInterval(() => {
      const s = Math.floor((Date.now() - t0.current) / 1000)
      setSecs(s)
      setLevel(recRef.current?.level() ?? 0)
      if (s >= maxSecs) void stop()
    }, 120)
    return () => clearInterval(id)
  }, [state, maxSecs]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { recRef.current?.cancel(); lisRef.current?.stop() }, [])

  const start = async () => {
    try {
      setPartial(''); partialRef.current = ''
      recRef.current = await record()
      const useBrowser = browserSttSupported() && !(getState().settings.preferAiStt && hasStt())
      if (useBrowser) lisRef.current = listen(t => { partialRef.current = t; setPartial(t) })
      t0.current = Date.now()
      setSecs(0)
      setS('rec')
    } catch (e) { toast(micErrorFa(e)) }
  }
  return { state, secs, partial, level, start, stop }
}

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
