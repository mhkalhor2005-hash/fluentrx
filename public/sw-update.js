// Loaded inside the service worker. A new build takes over an installed app here.
// Pages that know how to update answer the message and pick a safe moment themselves (src/lib/update.ts).
// Pages from builds before that never answer, so they are reloaded once from here.
let replacing = false
const answered = new Set()
self.addEventListener('install', () => { replacing = !!self.registration.active })
self.addEventListener('message', e => { if (e.data === 'update-ack' && e.source) answered.add(e.source.id) })
self.addEventListener('activate', () => {
  if (!replacing) return
  // Not in waitUntil: navigating a page waits for activation to end, so waiting here would lock both.
  setTimeout(async () => {
    const pages = await self.clients.matchAll({ type: 'window' })
    pages.forEach(p => p.postMessage('update-ready'))
    setTimeout(() => pages.forEach(p => { if (!answered.has(p.id)) p.navigate(p.url).catch(() => {}) }), 2500)
  }, 300)
})
