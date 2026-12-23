import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Button, En, IconBtn, Page, Pill, Sheet, Stagger, faNum, item, toast } from '../components/ui'
import { SONGS, type Song } from '../data/songs'
import type { Level } from '../lib/types'
import { deleteCustomSong, loadCustomSongs, lyricsErrorFa, pickVersions, saveAudio, saveCustomSong, saveSongData, searchSongs, youtubeId, type LrcHit } from '../lib/songs'
import { uid } from '../lib/store'
import { mmss } from '../lib/useCapture'
import { useNav } from '../nav'
import SongPlayer from './SongPlayer'

type Filter = 'all' | Level | 'mine'
const FILTERS: [Filter, string][] = [['all', 'همه'], ['A2', 'ساده'], ['B1', 'متوسط'], ['B2', 'سخت‌تر'], ['mine', 'آهنگ‌های من']]

// Easiest first
const BY_LEVEL = [...SONGS].sort((a, b) => a.level.localeCompare(b.level))

export default function Songs() {
  const nav = useNav()
  const [mine, setMine] = useState<Song[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [adding, setAdding] = useState(false)
  const [song, setSong] = useState<Song | null>(null)
  const refresh = () => loadCustomSongs().then(setMine)
  useEffect(() => { void refresh() }, [])

  // A song is one step deeper in the history, so the phone's back button returns to this list first.
  const openSong = (s: Song) => { history.pushState({ ov: 1, kind: 'songs', song: s.id }, ''); setSong(s) }
  useEffect(() => {
    const onPop = () => { if (!history.state?.song) setSong(null) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [song])

  if (song) return <SongPlayer key={song.id} song={song} onBack={() => history.back()} />

  const list = filter === 'mine' ? mine : [...mine, ...BY_LEVEL].filter(s => filter === 'all' || (!s.custom && s.level === filter))
  const remove = async (s: Song) => { await deleteCustomSong(s.id); await refresh(); toast('آهنگ حذف شد') }

  return (
    <Page title="یادگیری با آهنگ" subtitle="گوش بده، متن را خط به خط دنبال کن و معنی فارسی را زیرش ببین"
      action={<Button variant="soft" className="shrink-0 !px-4 !py-2.5 text-sm" onClick={nav.close}>بستن</Button>}>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(([k, fa]) => (
          <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k}
            className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-bold ${filter === k ? 'border-mint bg-mint/15 text-mint' : 'border-white/10 bg-white/5'}`}>{fa}</button>
        ))}
      </div>
      <Stagger key={filter} className="space-y-3">
        {list.map(s => (
          <motion.div key={s.id} variants={item} className="glass flex items-center rounded-3xl">
            <button onClick={() => openSong(s)} className="flex min-w-0 flex-1 items-center gap-3.5 p-3 text-right">
              <Cover song={s} />
              <span className="min-w-0 flex-1">
                <span dir="ltr" className="en block truncate text-right font-bold">{s.title}</span>
                <span dir="ltr" className="en block truncate text-right text-sm text-slate-400">{s.artist}</span>
                <span className="mt-1.5 block text-xs leading-5 text-slate-300">{s.whyFa}</span>
                {!s.custom && (
                  <span className="mt-1.5 flex gap-1.5">
                    <Pill tone={s.level === 'A2' ? 'mint' : s.level === 'B1' ? 'sky' : 'violet'}><En>{s.level}</En></Pill>
                    <Pill tone="slate">{s.accent === 'us' ? 'تلفظ آمریکایی' : 'خواننده بریتانیایی'}</Pill>
                  </span>
                )}
              </span>
            </button>
            {s.custom && <IconBtn className="me-3" label={`حذف ${s.title}`} onClick={() => remove(s)}>✕</IconBtn>}
          </motion.div>
        ))}
        {filter === 'mine' && !mine.length && <p className="px-2 py-6 text-center text-sm leading-7 text-slate-400">هنوز آهنگی اضافه نکرده‌ای. هر آهنگ انگلیسی که دوست داری را پیدا کن و اینجا بگذار.</p>}
        <motion.div variants={item}><Button variant="soft" className="w-full" onClick={() => setAdding(true)}>+ افزودن آهنگ دلخواه</Button></motion.div>
      </Stagger>
      <Sheet open={adding} onClose={() => setAdding(false)} title="افزودن آهنگ دلخواه">
        <AddSong onDone={async s => { setAdding(false); await refresh(); openSong(s) }} />
      </Sheet>
    </Page>
  )
}

function Cover({ song }: { song: Song }) {
  const [bad, setBad] = useState(!song.yt.length)
  return (
    <span className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-mint/30 to-violet/40 text-2xl">
      {bad ? '🎵' : <img src={`https://i.ytimg.com/vi/${song.yt[0]}/mqdefault.jpg`} alt="" loading="lazy" onError={() => setBad(true)} className="h-full w-full object-cover" />}
    </span>
  )
}

const input = 'w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 outline-none focus:border-mint/50'

function AddSong({ onDone }: { onDone: (s: Song) => void }) {
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [hits, setHits] = useState<LrcHit[] | null>(null)
  const [pick, setPick] = useState<LrcHit | null>(null)
  const [link, setLink] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const vid = youtubeId(link)

  const search = async () => {
    setBusy(true)
    try { setHits(await searchSongs(q.trim())) } catch (e) { toast(lyricsErrorFa(e)) }
    setBusy(false)
  }
  const save = async () => {
    if (!pick || (!vid && !file)) return
    const s: Song = { id: 'my-' + uid(), title: pick.trackName, artist: pick.artistName, level: 'B1', accent: 'us', whyFa: 'آهنگ انتخابی خودت', yt: vid ? [vid] : [], notes: [], custom: true }
    setBusy(true)
    try {
      if (file) await saveAudio(s.id, file)
      await saveSongData(s.id, { versions: pickVersions([pick], pick.trackName), fa: {}, offsets: {} })
      await saveCustomSong(s)
      onDone(s)
    } catch { toast('ذخیره نشد. شاید حافظه مرورگر پر است.') }
    setBusy(false)
  }

  if (pick) return (
    <div className="space-y-4 pb-2">
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 p-4">
        <button className="shrink-0 py-2 text-sm font-bold text-mint" onClick={() => setPick(null)}>تغییر</button>
        <div className="min-w-0" dir="ltr"><p className="en truncate font-bold">{pick.trackName}</p><p className="en truncate text-sm text-slate-400">{pick.artistName}</p></div>
      </div>
      <div>
        <label htmlFor="yt" className="mb-2 block text-sm font-bold">لینک یوتیوب آهنگ</label>
        <input id="yt" dir="ltr" value={link} onChange={e => setLink(e.target.value)} placeholder="https://youtu.be/…" className={`en ${input}`} />
        {link.trim() && !vid && <p className="mt-2 text-sm text-coral">این لینک ویدیوی یوتیوب نیست.</p>}
        <a className="mt-1 inline-block py-2 text-sm font-bold text-mint" target="_blank" rel="noopener"
          href={'https://www.youtube.com/results?' + new URLSearchParams({ search_query: `${pick.artistName} ${pick.trackName} official audio` })}>جستجوی همین آهنگ در یوتیوب ↗</a>
      </div>
      <label className={`block cursor-pointer text-center text-sm font-bold ${input}`}>
        {file ? <En>{file.name}</En> : 'یا فایل آهنگ را از همین دستگاه انتخاب کن'}
        <input type="file" accept="audio/*" className="sr-only" onChange={e => setFile(e.target.files?.[0] ?? null)} />
      </label>
      <p className="text-xs leading-6 text-slate-400">فایل فقط روی همین دستگاه می‌ماند و بدون اینترنت هم پخش می‌شود. متن برای نسخه‌ای با طول {faNum(mmss(Math.round(pick.duration)))} زمان‌بندی شده؛ نسخه‌ای با همین طول انتخاب کن.</p>
      <Button className="w-full" disabled={busy || (!vid && !file)} onClick={save}>افزودن و پخش</Button>
    </div>
  )

  return (
    <div className="space-y-4 pb-2">
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (q.trim()) void search() }}>
        <input dir="ltr" aria-label="نام آهنگ و خواننده" value={q} onChange={e => setQ(e.target.value)} placeholder="Song title and artist" className={`en min-w-0 ${input}`} />
        <Button type="submit" className="shrink-0" disabled={busy || !q.trim()}>{busy ? '…' : 'جستجو'}</Button>
      </form>
      {hits && !hits.length && <p className="text-sm leading-7 text-slate-400">آهنگی با متن هم‌زمان پیدا نشد. نام آهنگ و خواننده را به انگلیسی و دقیق بنویس.</p>}
      <div className="space-y-2">
        {hits?.map(h => (
          <button key={h.id} dir="ltr" onClick={() => setPick(h)} className="flex w-full items-center justify-between gap-3 rounded-2xl bg-white/5 p-4 text-left">
            <span className="min-w-0"><span className="en block truncate font-bold">{h.trackName}</span><span className="en block truncate text-sm text-slate-400">{h.artistName}</span></span>
            <span className="en shrink-0 text-sm tabular-nums text-slate-400">{mmss(Math.round(h.duration))}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
