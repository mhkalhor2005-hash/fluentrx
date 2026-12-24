import { getState } from './store'

declare const __BUILD_TIME__: string
export const buildDate = () => new Date(__BUILD_TIME__).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })

const opened = Date.now()
let ready = false
let checked = 0
let reg: ServiceWorkerRegistration | undefined

/** Reloading would lose an open conversation, quiz, song or a half-done first setup. */
const busy = () => !!history.state?.ov || !getState().profile
const applyIfFree = () => { if (ready && !busy()) location.reload() }

/** An installed app can stay in memory for days, so look for a new build every time it comes back to the screen. */
export function startUpdates() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  navigator.serviceWorker.addEventListener('message', e => {
    if (e.data !== 'update-ready') return
    e.source?.postMessage('update-ack')
    ready = true
    if (Date.now() - opened < 20000) applyIfFree()
  })
  navigator.serviceWorker.startMessages()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    applyIfFree()
    if (Date.now() - checked > 300000) { checked = Date.now(); reg?.update().catch(() => {}) }
  })
  const register = () => { checked = Date.now(); navigator.serviceWorker.register('./sw.js', { scope: './' }).then(r => { reg = r }).catch(() => {}) }
  if (document.readyState === 'complete') register()
  else window.addEventListener('load', register)
}

/** For the button: 'latest' when there is nothing newer. When there is, the page reloads by itself once it is downloaded. */
export async function updateNow(): Promise<'latest' | 'failed'> {
  if (ready) { location.reload(); return new Promise(() => {}) }
  try {
    const r = reg ?? await navigator.serviceWorker.getRegistration()
    if (!r) return 'failed'
    await r.update()
    const sw = r.installing ?? r.waiting
    if (!sw) return ready ? updateNow() : 'latest'
    return await new Promise(done => {
      const on = () => {
        if (sw.state === 'activated') location.reload()
        else if (sw.state === 'redundant') done('failed')
      }
      sw.addEventListener('statechange', on)
      on()
    })
  } catch { return 'failed' }
}
