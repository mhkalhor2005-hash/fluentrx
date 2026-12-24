import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Button, IconBtn, Sheet, SpeakerIcon, faNum, toast } from '../components/ui'
import { SONG_GRAMMAR } from '../data/songGrammar'
import type { Song } from '../data/songs'
import { aiErrorFa, hasAi, missingKeyFa } from '../lib/ai'
import { filePlayer, youtubePlayer, type SongPlayer as Player } from '../lib/player'
import { deleteAudio, explainLine, fetchVersions, findLine, grammarFor, lineKey, loadAudio, loadSongData, lyricsErrorFa, saveAudio, saveSongData, translateLines, versionFor, type LyricLine, type SongData } from '../lib/songs'
import { canWatch, fetchScene, markSeen, sceneErrorFa } from '../lib/scenes'
import { speak, stopSpeaking } from '../lib/speech'
import { addCard } from '../lib/srs'
import { bumpDay } from '../lib/store'
import { SayCheck } from './Pron'
import GeminiKey from './GeminiKey'
import SongNotes from './SongNotes'
import SceneNotes from './SceneNotes'

const RATES = [1, 0.75, 0.5]
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** When singing of line i stops: lyric files only say when a line starts, so guess from its length before a long pause. */
const lineEnd = (lines: LyricLine[], i: number) => {
  const next = lines[i + 1]?.t ?? lines[i].t + 6
  // Film scenes say when the line stops. Speakers can overlap, so never run past the next line.
  if (lines[i].end) return Math.max(lines[i].t + 0.4, Math.min(next, lines[i].end!))
  return Math.min(next, lines[i].t + Math.max(2.5, lines[i].text.length * 0.17))
}

export default function SongPlayer({ song, onBack }: { song: Song; onBack: () => void }) {
  const scene = song.scene
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<Player | null>(null)
  const [data, setData] = useState<SongData | null>(null)
  const dataRef = useRef<SongData | null>(null)
  const [lyricsErr, setLyricsErr] = useState<string | null>(null)
  const [file, setFile] = useState<Blob | null | undefined>(undefined) // undefined: still looking
  const [ytIdx, setYtIdx] = useState(0)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [playErr, setPlayErr] = useState<'network' | 'embed' | 'file' | null>(null)
  /** YouTube's own error number. Its player stays on screen then, because only YouTube says there what is wrong. */
  const [ytCode, setYtCode] = useState(0)
  const [privacyMode, setPrivacyMode] = useState(false)
  const [retry, setRetry] = useState(0)
  const [dur, setDur] = useState(0)
  const [cur, setCur] = useState(-1)
  const [rate, setRate] = useState(1)
  const [loop, setLoop] = useState<number | null>(null)
  const [showFa, setShowFa] = useState(true)
  const [trBusy, setTrBusy] = useState(false)
  const [trErr, setTrErr] = useState<string | null>(null)
  const [sheet, setSheet] = useState<'line' | 'sync' | 'notes' | 'key' | null>(null)
  const [notes, setNotes] = useState<'open' | 'ended' | null>(null)

  const vid = song.yt[ytIdx]
  const source = file ? 'file' : vid ?? 'none'
  const offset = data?.offsets[source] ?? 0
  const lines = useMemo(() => (data ? versionFor(data.versions, dur)?.lines ?? [] : []), [data?.versions, dur]) // eslint-disable-line

  const update = useCallback((patch: Partial<SongData>) => {
    const d = { ...(dataRef.current ?? { versions: [], fa: {}, offsets: {} }), ...patch }
    dataRef.current = d
    setData(d)
    void saveSongData(song.id, d)
  }, [song.id])

  // ---------- The notes page, one step deeper in the history so the back button closes it first ----------
  const grammar = SONG_GRAMMAR[song.id] ?? data?.grammar ?? []
  const openNotes = useCallback((how: 'open' | 'ended') => {
    if (!history.state?.notes) history.pushState({ ...history.state, notes: 1 }, '')
    setSheet(null)
    setNotes(how)
  }, [])
  const closeNotes = () => { if (history.state?.notes) history.back(); else setNotes(null) }
  useEffect(() => {
    const onPop = () => { if (!history.state?.notes) setNotes(null) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // ---------- Lyrics: from this device, else from LRCLIB ----------
  const loadLyrics = useCallback(async (alive: () => boolean = () => true) => {
    setLyricsErr(null)
    const saved = await loadSongData(song.id)
    if (!alive()) return
    if (saved?.versions.length) { dataRef.current = saved; setData(saved); return }
    try {
      const got = scene ? await fetchScene(scene) : { versions: await fetchVersions(song) }
      if (alive()) update(got)
      else if (scene) void saveSongData(song.id, { offsets: {}, ...got } as SongData) // it cost an AI request: keep it for next time
    } catch (e) { if (alive()) setLyricsErr(scene ? sceneErrorFa(e) : lyricsErrorFa(e)) }
  }, [song, scene, update])
  const [redo, setRedo] = useState(false)
  const rebuild = async () => {
    if (!scene) return
    setRedo(true)
    try { update({ ...(await fetchScene(scene, true)), offsets: {} }); setSheet(null); toast('متن تازه آماده شد') } catch (e) { toast(sceneErrorFa(e)) }
    setRedo(false)
  }
  useEffect(() => {
    let on = true
    void loadLyrics(() => on)
    void loadAudio(song.id).then(b => { if (on) setFile(b ?? null) })
    return () => { on = false; stopSpeaking() }
  }, [loadLyrics, song.id])

  // ---------- Translation ----------
  const trRunning = useRef(false)
  const latest = useRef(lines)
  useEffect(() => { latest.current = lines }, [lines])
  const translate = useCallback(async (ls: LyricLine[]) => {
    if (trRunning.current || !dataRef.current) return
    trRunning.current = true
    setTrBusy(true); setTrErr(null)
    try {
      // The version can change under us once the recording's length is known: finish with the one on screen.
      for (let todo: LyricLine[] | null = ls; todo; todo = latest.current === todo ? null : latest.current) {
        update({ fa: await translateLines(song, todo, dataRef.current.fa) })
      }
    } catch (e) { setTrErr(aiErrorFa(e)) }
    trRunning.current = false
    setTrBusy(false)
  }, [song, update])
  const missing = lines.some(l => l.text && lineKey(l.text) && !data?.fa[lineKey(l.text)])
  useEffect(() => { if (lines.length && missing && hasAi()) void translate(lines) }, [lines]) // eslint-disable-line

  // ---------- Player ----------
  useEffect(() => {
    if (file === undefined || (!file && (!vid || !host.current))) return
    setReady(false); setPlaying(false); setPlayErr(null); setDur(0)
    const ev = {
      onReady: () => { setReady(true); setDur(p.duration()) },
      onPlaying: (on: boolean) => { setPlaying(on); if (on) setDur(p.duration()) },
      onEnd: () => { setPlaying(false); if (scene) setSheet('notes'); else openNotes('ended') },
      onError: (kind: 'network' | 'embed' | 'file', code = 0) => {
        if (kind === 'embed' && ytIdx < song.yt.length - 1) setYtIdx(ytIdx + 1)
        else if (kind === 'embed' && !privacyMode && code !== 100) setPrivacyMode(true) // one more try through YouTube's other embed address
        else { setYtCode(code); setPlayErr(kind) }
      },
    }
    const p: Player = file ? filePlayer(file, ev) : youtubePlayer(host.current!, vid, ev, privacyMode)
    player.current = p
    return () => { p.destroy(); player.current = null }
  }, [file, vid, ytIdx, song.yt.length, retry, openNotes, scene, privacyMode])
  useEffect(() => { player.current?.setRate(rate) }, [rate, ready])
  useEffect(() => { if (scene && playing) markSeen(song.id) }, [scene, playing, song.id])

  // Listening is practice too: count it in half-minute steps.
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => bumpDay({ minutes: 0.5 }), 30000)
    return () => clearInterval(id)
  }, [playing])

  // ---------- The moving words ----------
  const box = useRef<HTMLDivElement>(null)
  const curRef = useRef(-1)
  const userScroll = useRef(0)
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => { curRef.current = -1; setCur(-1) }, [lines])
  useEffect(() => {
    if (!ready || !lines.length) return
    let raf = 0
    const paint = () => {
      raf = requestAnimationFrame(paint)
      const p = player.current
      if (!p) return
      const now = p.time()
      const t = now - offset
      if (bar.current && dur) bar.current.style.transform = `scaleX(${Math.min(1, now / dur)})`
      if (loop !== null && lines[loop]) {
        const end = Math.max(lineEnd(lines, loop), lines[loop].t + 1)
        if (t >= end - 0.05 || t < lines[loop].t - 1.5) { p.seek(lines[loop].t + offset); return }
      }
      let i = -1
      while (i + 1 < lines.length && lines[i + 1].t <= t + 0.02) i++
      if (loop !== null && lines[loop]) i = loop
      if (i !== curRef.current) { curRef.current = i; setCur(i) }
      const el = box.current?.children[i] as HTMLElement | undefined
      if (!el || !lines[i]?.text) return
      const words = el.querySelectorAll<HTMLElement>('[data-w]')
      const total = lines[i].text.length
      const done = Math.max(0, Math.min(1, (t - lines[i].t) / (lineEnd(lines, i) - lines[i].t))) * total
      let at = 0
      words.forEach(w => {
        const n = w.textContent!.length
        w.style.setProperty('--p', `${Math.max(0, Math.min(1, (done - at) / n)) * 100}%`)
        at += n + 1
      })
    }
    raf = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(raf)
  }, [ready, lines, offset, loop, dur])

  useEffect(() => {
    const b = box.current
    const el = b?.children[Math.max(0, cur)] as HTMLElement | undefined
    if (!b || !el || performance.now() - userScroll.current < 3500) return
    b.scrollTo({ top: el.offsetTop - b.clientHeight * 0.36 + el.clientHeight / 2, behavior: reduced() ? 'auto' : 'smooth' })
  }, [cur, showFa, lines])
  const touched = () => { userScroll.current = performance.now() }

  // ---------- Actions ----------
  const seekLine = useCallback((i: number) => {
    const l = lines[i]
    if (!l || !player.current) return
    userScroll.current = 0
    setLoop(x => (x === null ? null : i))
    player.current.seek(l.t + offset)
    player.current.play()
  }, [lines, offset])
  const step = (d: 1 | -1) => {
    let i = cur + d
    while (lines[i] && !lines[i].text) i += d
    if (lines[i]) seekLine(i)
  }
  // The line being sung, or the last one sung when the music is between lines.
  const spoken = useMemo(() => { let i = Math.max(0, cur); while (i > 0 && !lines[i]?.text) i--; while (lines[i] && !lines[i].text) i++; return i }, [cur, lines])
  const openLine = () => { player.current?.pause(); setSheet('line') }
  const setOffset = (o: number) => update({ offsets: { ...(dataRef.current?.offsets ?? {}), [source]: Math.round(o * 10) / 10 } })
  const attach = async (f: File | undefined) => {
    if (!f) return
    try { await saveAudio(song.id, f); setFile(f); setPlayErr(null); toast('فایل روی همین دستگاه ذخیره شد') } catch { toast('فایل ذخیره نشد. شاید حافظه مرورگر پر است.') }
  }
  const detach = async () => { await deleteAudio(song.id); setFile(null); setYtIdx(0) }
  const first = lines.find(l => l.text)

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
      className="mx-auto flex h-dvh w-full max-w-xl flex-col safe-top lg:max-w-6xl">
      <header className="flex items-center gap-3 px-4 pb-3">
        <IconBtn label={scene ? 'برگشت به فهرست صحنه‌ها' : 'برگشت به فهرست آهنگ‌ها'} onClick={onBack}><Icon d="m9 5 7 7-7 7" /></IconBtn>
        <div className="min-w-0 flex-1" dir="ltr">
          <h1 className="en truncate text-right font-bold">{song.title}</h1>
          <p className="en truncate text-right text-sm text-slate-400">{song.artist}</p>
        </div>
        <Button variant="soft" className="shrink-0 !px-3.5 !py-2.5 text-sm" onClick={() => { player.current?.pause(); if (scene) setSheet('notes'); else openNotes('open') }}>نکته‌ها</Button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:gap-8 lg:px-4 lg:pb-4">
        <div className="shrink-0 lg:w-[54%] lg:self-center">
          {playErr ? (
            <div className="mx-4 rounded-3xl border border-amber/30 bg-amber/10 p-4 text-sm leading-7">
              <p>{playErr === 'network' ? 'یوتیوب باز نشد. VPN را روشن کن و دوباره بزن.' : playErr === 'file' ? 'این فایل پخش نشد. یک فایل mp3 یا m4a انتخاب کن.' : ytCode === 100 ? 'این ویدیو دیگر در یوتیوب نیست.' : `یوتیوب این ${scene ? 'صحنه' : 'آهنگ'} را اینجا پخش نکرد؛ دلیلش را در کادر ویدیو می‌نویسد. کشور دیگری را در VPN امتحان کن.`}{playErr === 'embed' && <span className="text-slate-400"> (کد {faNum(ytCode)})</span>}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {playErr !== 'file' && ytCode !== 100 && <Button className="!py-2.5 text-sm" onClick={() => { setPrivacyMode(false); setRetry(r => r + 1) }}>دوباره</Button>}
                {playErr === 'file' && !!song.yt.length && <Button className="!py-2.5 text-sm" onClick={detach}>پخش از یوتیوب</Button>}
                {playErr === 'embed' && <a className="inline-flex items-center rounded-2xl border border-white/10 bg-white/8 px-4 py-2.5 text-sm font-bold" target="_blank" rel="noopener" href={'https://www.youtube.com/watch?v=' + vid}>باز کردن در یوتیوب ↗</a>}
                {!scene && <FileBtn onPick={attach} />}
              </div>
            </div>
          ) : file ? (
            <div className="mx-4 flex items-center justify-between rounded-3xl bg-gradient-to-l from-mint/15 to-violet/20 px-5 py-4 text-sm">
              <span>🎧 پخش از فایل خودت</span>
              {!!song.yt.length && <button className="py-2 font-bold text-mint" onClick={detach}>حذف فایل و پخش یوتیوب</button>}
            </div>
          ) : null}
          {/* YouTube's rules: the player stays visible, at least 200px, with nothing drawn over it. */}
          <div ref={host} className={`aspect-video min-h-[200px] w-full overflow-hidden bg-black lg:rounded-3xl [&_iframe]:h-full [&_iframe]:w-full ${file || (playErr && playErr !== 'embed') ? 'hidden' : ''}`} />
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col">
          <div aria-hidden className="h-0.5 shrink-0 bg-white/8"><div ref={bar} className="h-full origin-left bg-mint" style={{ transform: 'scaleX(0)' }} /></div>
          {lines.length > 0 && showFa && missing && (
            <div className="flex items-center justify-between gap-3 px-4 pt-3 text-sm leading-6 text-slate-300">
              {trBusy ? <motion.span animate={{ opacity: [1, 0.45, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>دارم خط به خط ترجمه می‌کنم…</motion.span>
                : !hasAi() ? <><span>{missingKeyFa('برای ترجمه فارسی، کلید رایگان Gemini لازم است.')}</span><button className="shrink-0 py-2 font-bold text-mint" onClick={() => setSheet('key')}>گذاشتن کلید</button></>
                : <><span>{trErr ?? 'ترجمه چند خط نیامد.'}</span><button className="shrink-0 py-2 font-bold text-mint" onClick={() => translate(lines)}>دوباره</button></>}
            </div>
          )}
          {!scene && lines.length > 0 && dur > 0 && data?.offsets[source] === undefined && !data?.versions.some(v => Math.abs(v.dur - dur) <= 2) && (
            <div className="flex items-center justify-between gap-3 px-4 pt-3 text-sm leading-6 text-slate-300">
              <span>طول این نسخه با متن یکی نیست. اگر متن جلو یا عقب است، زمانش را تنظیم کن.</span>
              <span className="flex shrink-0 gap-3 font-bold text-mint">
                <button className="py-2" onClick={() => setSheet('sync')}>تنظیم</button>
                <button className="py-2 text-slate-300" onClick={() => setOffset(0)}>خوب است</button>
              </span>
            </div>
          )}
          <div ref={box} dir="ltr" onWheel={touched} onTouchMove={touched}
            className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-6 [mask-image:linear-gradient(transparent,#000_28px,#000_calc(100%-56px),transparent)]">
            {lines.map((l, i) => <Line key={i} i={i} text={l.text} who={l.who !== lines[i - 1]?.who ? l.who : undefined} fa={showFa ? data?.fa[lineKey(l.text)] : undefined} active={i === cur} past={i < cur} onTap={seekLine} />)}
            {/* Room to bring the last line up. An element, not padding: padding would stop this box from shrinking on small phones. */}
            <div className="h-[40vh]" />
          </div>
          {!lines.length && (
            <div className="absolute inset-x-0 top-0 bottom-[calc(9.5rem+env(safe-area-inset-bottom))] flex overflow-y-auto px-6 py-3 text-center">
              <div className="m-auto">{lyricsErr ? <><p className="leading-7 text-slate-300">{lyricsErr}</p>{scene && !canWatch() ? <Button variant="soft" className="mt-3" onClick={() => setSheet('key')}>گذاشتن کلید</Button> : <Button variant="soft" className="mt-3" onClick={() => loadLyrics()}>دوباره</Button>}</>
                : <motion.p className="text-slate-400" animate={{ opacity: [1, 0.45, 1] }} transition={{ repeat: Infinity, duration: 1.4 }}>{scene ? 'هوش مصنوعی دارد به صحنه گوش می‌دهد و متن و ترجمه را می‌نویسد. بار اول کمی طول می‌کشد؛ تا آن موقع صحنه را ببین.' : 'دارم متن آهنگ را می‌آورم…'}</motion.p>}</div>
            </div>
          )}

          <div className="shrink-0 border-t border-white/8 bg-ink-900/90 px-4 pt-3 safe-bottom">
            <div className="mb-3 flex justify-between gap-1.5">
              <Chip on={showFa} onClick={() => setShowFa(x => !x)}>فارسی</Chip>
              <Chip on={loop !== null} disabled={!lines.length} onClick={() => setLoop(x => (x === null ? spoken : null))}>تکرار خط</Chip>
              <Chip on={rate !== 1} onClick={() => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])}>سرعت {faNum(rate)}×</Chip>
              <Chip on={offset !== 0} disabled={!lines.length} onClick={() => setSheet('sync')}>تنظیم زمان</Chip>
            </div>
            <div className="flex items-center justify-between gap-2" dir="ltr">
              <Button variant="soft" className="whitespace-nowrap !px-4 !py-3 text-sm" disabled={!lines.length} onClick={openLine}><span dir="rtl">این خط</span></Button>
              <div className="flex items-center gap-3">
                <IconBtn label="خط قبلی" onClick={() => step(-1)}><Icon d="M18 6 9 12l9 6zM6 6v12" fill /></IconBtn>
                <motion.button whileTap={{ scale: 0.92 }} disabled={!ready} aria-label={playing ? 'توقف' : 'پخش'}
                  onClick={() => (playing ? player.current?.pause() : player.current?.play())}
                  className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-mint to-violet text-ink-950 disabled:opacity-40">
                  {playing ? <Icon className="h-8 w-8" d="M9 6v12M15 6v12" bold /> : <Icon className="h-8 w-8" d="M8 5.5v13l11-6.5z" fill />}
                </motion.button>
                <IconBtn label="خط بعدی" onClick={() => step(1)}><Icon d="m6 6 9 6-9 6zM18 6v12" fill /></IconBtn>
              </div>
              <span className="w-[76px] min-w-0 shrink" />
            </div>
          </div>
        </div>
      </div>

      <Sheet open={sheet === 'line'} onClose={() => { stopSpeaking(); setSheet(null) }} title="تمرین این خط">
        {lines[spoken] && <LinePractice song={song} line={lines[spoken].text} fa={data?.fa[lineKey(lines[spoken].text)]}
          onReplay={() => { setSheet(null); setLoop(spoken); seekLine(spoken) }} />}
      </Sheet>

      {notes && !scene && (
        <SongNotes song={song} grammar={grammar} ended={notes === 'ended'} canHear={g => findLine(lines, g.said) >= 0}
          onHear={g => { const i = findLine(lines, g.said); closeNotes(); setLoop(null); seekLine(i) }}
          onReplay={() => { closeNotes(); setLoop(null); player.current?.seek(0); player.current?.play() }}
          onClose={closeNotes}
          onMake={async () => update({ grammar: await grammarFor(song, lines) })}
          saveBtn={n => <SaveBtn front={n.en} back={n.fa} example={n.ex} source={song.title} />} />
      )}
      <Sheet open={sheet === 'key'} onClose={() => setSheet(null)} title="کلید رایگان Gemini">
        <GeminiKey onSaved={() => { setSheet(null); if (lines.length) void translate(lines); else void loadLyrics() }} />
      </Sheet>
      {scene && (
        <Sheet open={sheet === 'notes'} onClose={() => { stopSpeaking(); setSheet(null) }} title="نکته‌های این صحنه">
          <SceneNotes scene={scene} tips={data?.tips} />
        </Sheet>
      )}

      <Sheet open={sheet === 'sync'} onClose={() => setSheet(null)} title={scene ? 'هم‌زمان کردن متن با صحنه' : 'هم‌زمان کردن متن با آهنگ'}>
        <div className="space-y-4 pb-2">
          <p className="text-sm leading-7 text-slate-300">{scene ? 'اگر متن جلوتر یا عقب‌تر از صداست، صحنه' : 'اگر متن جلوتر یا عقب‌تر از خواننده است، آهنگ'} را از اول پخش کن و درست وقتی این خط شروع شد دکمه را بزن:</p>
          <p dir="ltr" className="en rounded-2xl bg-white/5 p-4 text-center text-lg font-bold">{first?.text}</p>
          <div className="flex gap-2">
            <Button variant="soft" className="flex-1" disabled={!ready} onClick={() => { setLoop(null); player.current?.seek(0); player.current?.play() }}>پخش از اول</Button>
            <Button className="flex-1" disabled={!playing} onClick={() => { setOffset((player.current?.time() ?? 0) - 0.2 - (first?.t ?? 0)); setSheet(null); toast('زمان متن تنظیم شد') }}>همین الان شروع شد</Button>
          </div>
          <div className="flex items-center justify-between gap-2" dir="ltr">
            <Button variant="soft" className="!px-4 text-sm" onClick={() => setOffset(offset - 0.5)}><span dir="rtl">متن زودتر</span></Button>
            <span className="en tabular-nums text-slate-300">{offset > 0 ? '+' : ''}{offset.toFixed(1)} s</span>
            <Button variant="soft" className="!px-4 text-sm" onClick={() => setOffset(offset + 0.5)}><span dir="rtl">متن دیرتر</span></Button>
          </div>
          {scene && <div className="border-t border-white/8 pt-4"><p className="mb-3 text-sm leading-7 text-slate-400">متن غلط دارد یا خط‌ها جابه‌جاست؟ مدل دقیق‌تر یک بار دیگر گوش می‌دهد. سهمیهٔ رایگان این مدل در روز کم است.</p><Button variant="soft" className="w-full text-sm" disabled={redo} onClick={rebuild}>{redo ? 'دارم دوباره گوش می‌دهم…' : 'ساختن دوبارهٔ متن'}</Button></div>}
          {!scene && !file && <div className="border-t border-white/8 pt-4"><p className="mb-3 text-sm leading-7 text-slate-400">فایل خود آهنگ را داری؟ با آن بدون یوتیوب و بدون اینترنت پخش می‌شود.</p><FileBtn onPick={f => { setSheet(null); void attach(f) }} /></div>}
        </div>
      </Sheet>
    </motion.main>
  )
}

const Line = memo(function Line({ i, text, who, fa, active, past, onTap }: { i: number; text: string; who?: string; fa?: string; active: boolean; past: boolean; onTap: (i: number) => void }) {
  return (
    <button onClick={() => onTap(i)} aria-current={active}
      className={`block w-full origin-left py-2.5 text-left transition-[opacity,transform] duration-300 [user-select:text] ${active ? 'scale-100 opacity-100' : `scale-[.94] ${past ? 'opacity-40' : 'opacity-60'}`}`}>
      {who && <span className="en block text-sm font-bold text-violet">{who}</span>}
      {text ? (
        <span className="en block text-[25px] font-bold leading-[1.35]">
          {text.split(' ').map((w, k) => <span key={k}>{k > 0 && ' '}<span data-w className={active ? 'sung' : ''}>{w}</span></span>)}
        </span>
      ) : <span className="block text-xl text-slate-400">♪</span>}
      {fa && <span dir="rtl" className={`mt-1 block text-left text-[17px] leading-8 ${active ? 'text-mint-soft' : 'text-slate-300'}`}>{fa}</span>}
    </button>
  )
})

function LinePractice({ song, line, fa, onReplay }: { song: Song; line: string; fa?: string; onReplay: () => void }) {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const explain = async () => {
    setBusy(true)
    try { setNote(await explainLine(song, line)) } catch (e) { toast(aiErrorFa(e)) }
    setBusy(false)
  }
  return (
    <div className="space-y-4 pb-2">
      <div>
        <p dir="ltr" className="en text-left text-2xl font-bold leading-9">{line}</p>
        {fa && <p className="mt-1 text-left leading-8 text-mint-soft">{fa}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="soft" className="!px-4 !py-3 text-sm" onClick={onReplay}>{song.scene ? 'تکرار با صدای فیلم' : 'تکرار با آهنگ'}</Button>
        <Button variant="soft" className="!px-4 !py-3 text-sm" onClick={() => speak(line, { rate: 0.85 })}><SpeakerIcon className="h-5 w-5" /> {song.scene ? 'آرام و واضح' : 'خواندن بدون آهنگ'}</Button>
        {fa && <SaveBtn wide front={line} back={fa} source={song.title} scene={!!song.scene} />}
      </div>
      <SayCheck target={line} />
      {note ? <p className="whitespace-pre-line rounded-2xl bg-white/5 p-4 text-sm leading-8">{note}</p>
        : <Button variant="soft" className="w-full" disabled={busy || !hasAi()} onClick={explain}>{busy ? 'دارم می‌نویسم…' : 'معنی و نکته‌های این خط'}</Button>}
    </div>
  )
}

export function SaveBtn({ front, back, example, source, wide, scene }: { front: string; back: string; example?: string; source: string; wide?: boolean; scene?: boolean }) {
  const [done, setDone] = useState(false)
  const save = () => { toast(addCard({ kind: 'phrase', front, back, example, source: (scene ? 'film: ' : 'song: ') + source }) ? 'به کارت‌های مرور اضافه شد' : 'این کارت از قبل هست'); setDone(true) }
  return wide
    ? <Button variant="soft" className="!px-4 !py-3 text-sm" onClick={save} disabled={done}>{done ? '✓ در مرور' : '+ مرور'}</Button>
    : <IconBtn label="افزودن به مرور" onClick={save} className={done ? '!text-mint' : ''}>{done ? '✓' : '+'}</IconBtn>
}

const Chip = ({ on, children, ...rest }: { on: boolean; children: ReactNode; onClick: () => void; disabled?: boolean }) => (
  <button aria-pressed={on} {...rest} className={`min-h-11 flex-1 whitespace-nowrap rounded-xl border px-1.5 text-[13px] font-bold disabled:opacity-40 ${on ? 'border-mint/50 bg-mint/15 text-mint' : 'border-white/10 bg-white/5 text-slate-300'}`}>{children}</button>
)

const FileBtn = ({ onPick }: { onPick: (f: File | undefined) => void }) => (
  <label className="inline-flex cursor-pointer items-center rounded-2xl border border-white/10 bg-white/8 px-4 py-2.5 text-sm font-bold focus-within:border-mint">
    انتخاب فایل آهنگ
    <input type="file" accept="audio/*" className="sr-only" onChange={e => onPick(e.target.files?.[0])} />
  </label>
)

const Icon = ({ d, fill, bold, className = 'h-5 w-5' }: { d: string; fill?: boolean; bold?: boolean; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={bold ? 4 : 2.2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)
