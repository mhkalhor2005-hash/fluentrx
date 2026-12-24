// One small interface over the two ways to play a song: YouTube's official embedded player, or a file on this device.
export interface SongPlayer {
  play: () => void
  pause: () => void
  seek: (t: number) => void
  setRate: (r: number) => void
  time: () => number
  duration: () => number
  destroy: () => void
}
export interface PlayerEvents {
  onReady: () => void
  onPlaying: (playing: boolean) => void
  onEnd: () => void
  /** 'network': YouTube could not be reached; 'embed': this video cannot be played here; 'file': unreadable file */
  onError: (kind: 'network' | 'embed' | 'file', code?: number) => void
}

/* eslint-disable @typescript-eslint/no-explicit-any */
let api: Promise<any> | null = null
function youtubeApi(): Promise<any> {
  const w = window as any
  if (w.YT?.Player) return Promise.resolve(w.YT)
  return (api ??= new Promise((res, rej) => {
    const fail = () => { api = null; s.remove(); rej(new Error('network')) }
    const timer = setTimeout(fail, 20000)
    w.onYouTubeIframeAPIReady = () => { clearTimeout(timer); res(w.YT) }
    const s = document.createElement('script')
    s.src = 'https://www.youtube.com/iframe_api'
    s.onerror = () => { clearTimeout(timer); fail() }
    document.head.append(s)
  }))
}

export function youtubePlayer(host: HTMLElement, videoId: string, ev: PlayerEvents, privacyMode = false): SongPlayer {
  let p: any = null
  let dead = false
  let playing = false
  let rate = 1
  // The embed reports its position only a few times a second: run a clock between reports so the words move smoothly.
  let seen = -1
  let at = 0
  const slot = document.createElement('div')
  host.replaceChildren(slot)
  // The API can load while the video page itself is blocked; then onReady never comes.
  let watchdog = 0
  youtubeApi().then(YT => {
    if (dead) return
    watchdog = window.setTimeout(() => { if (!dead) ev.onError('network') }, 20000)
    p = new YT.Player(slot, {
      width: '100%', height: '100%', videoId,
      ...(privacyMode ? { host: 'https://www.youtube-nocookie.com' } : {}),
      playerVars: { playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady: () => { clearTimeout(watchdog); if (!dead) ev.onReady() },
        onStateChange: (e: any) => {
          if (dead) return
          playing = e.data === 1
          seen = -1
          if (e.data === 0) ev.onEnd()
          if (e.data !== 3) ev.onPlaying(playing)
        },
        onError: (e: any) => { clearTimeout(watchdog); if (!dead) ev.onError('embed', Number(e.data) || 0) },
      },
    })
  }).catch(() => { if (!dead) ev.onError('network') })
  const call = (f: string, ...a: unknown[]) => { try { return p?.[f]?.(...a) } catch { return undefined } }
  return {
    play: () => call('playVideo'),
    pause: () => call('pauseVideo'),
    seek: t => { call('seekTo', Math.max(0, t), true); seen = -1 },
    setRate: r => { rate = r; seen = -1; call('setPlaybackRate', r) },
    time: () => {
      const t = call('getCurrentTime') ?? 0
      const now = performance.now()
      if (t !== seen) { seen = t; at = now; return t }
      return playing ? t + Math.min(0.6, ((now - at) / 1000) * rate) : t
    },
    duration: () => call('getDuration') ?? 0,
    destroy: () => { dead = true; clearTimeout(watchdog); call('destroy'); host.replaceChildren() },
  }
}

export function filePlayer(file: Blob, ev: PlayerEvents): SongPlayer {
  const url = URL.createObjectURL(file)
  const a = new Audio()
  a.preload = 'auto'
  a.onloadedmetadata = () => ev.onReady()
  a.onplay = () => ev.onPlaying(true)
  a.onpause = () => ev.onPlaying(false)
  a.onended = () => ev.onEnd()
  a.onerror = () => ev.onError('file')
  a.src = url
  return {
    play: () => { a.play().catch(() => ev.onPlaying(false)) },
    pause: () => a.pause(),
    seek: t => { a.currentTime = Math.max(0, t) },
    setRate: r => { a.playbackRate = r },
    time: () => a.currentTime,
    duration: () => (Number.isFinite(a.duration) ? a.duration : 0),
    destroy: () => { a.onerror = a.onpause = a.onplay = a.onended = a.onloadedmetadata = null; a.pause(); a.removeAttribute('src'); URL.revokeObjectURL(url) },
  }
}
