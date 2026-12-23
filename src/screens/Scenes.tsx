import { useEffect, useMemo, useState } from 'react'
import { Button, En, Page, Pill, faNum } from '../components/ui'
import { SCENES, type Scene } from '../data/scenes'
import type { Song } from '../data/songs'
import { seenScenes } from '../lib/scenes'
import { useNav } from '../nav'
import SongPlayer from './SongPlayer'

type Filter = 'all' | 'anim' | 'film' | 'A2' | 'B1' | 'B2' | 'new'
const FILTERS: [Filter, string][] = [['all', 'همه'], ['anim', 'انیمیشن'], ['film', 'فیلم'], ['A2', 'ساده'], ['B1', 'متوسط'], ['B2', 'سخت'], ['new', 'ندیده‌ها']]

/** The song player also plays scenes: same synced lines, different source for the text. */
const asSong = (s: Scene): Song => ({
  id: s.id, title: s.title, artist: `${s.film.name} (${s.film.year})`, level: s.level, accent: s.film.accent ?? 'us', whyFa: s.about, yt: [s.yt],
  notes: [{ en: s.note.en, fa: s.note.fa, ex: s.note.ex }], scene: s,
})

export default function Scenes() {
  const nav = useNav()
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')
  const [scene, setScene] = useState<Scene | null>(null)
  const song = useMemo(() => scene && asSong(scene), [scene])
  const seen = useMemo(seenScenes, [scene]) // eslint-disable-line

  // A scene is one step deeper in the history, so the phone's back button returns to this list first.
  const open = (s: Scene) => { history.pushState({ ov: 1, kind: 'scenes', scene: s.id }, ''); setScene(s) }
  const [top, setTop] = useState(0)
  useEffect(() => {
    const onPop = () => { if (!history.state?.scene) setScene(null) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  // Come back to the same place in a long list.
  useEffect(() => { window.scrollTo({ top: scene ? 0 : top }) }, [scene]) // eslint-disable-line

  if (song) return <SongPlayer key={song.id} song={song} onBack={() => history.back()} />

  const words = q.trim().toLowerCase()
  const list = SCENES.filter(s =>
    (filter === 'all' || (filter === 'anim' ? s.film.anim : filter === 'film' ? !s.film.anim : filter === 'new' ? !seen.has(s.id) : filter === 'B2' ? s.level >= 'B2' : s.level === filter))
    && (!words || `${s.film.name} ${s.film.fa} ${s.title} ${s.about} ${s.note.en}`.toLowerCase().includes(words)))
  const groups = [...list.reduce((m, s) => m.set(s.film, [...(m.get(s.film) ?? []), s]), new Map<Scene['film'], Scene[]>())]
  const go = (s: Scene) => { setTop(window.scrollY); open(s) }

  return (
    <Page title="یادگیری با فیلم" subtitle={`${faNum(SCENES.length)} صحنهٔ معروف، ${faNum(seen.size)} تا را دیده‌ای`}
      action={<Button variant="soft" className="shrink-0 !px-4 !py-2.5 text-sm" onClick={nav.close}>بستن</Button>}>
      <div className="mb-3 flex gap-2">
        <input type="search" aria-label="جستجوی فیلم یا صحنه" value={q} onChange={e => setQ(e.target.value)} placeholder="نام فیلم، صحنه یا عبارت"
          className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-mint/50" />
        <Button className="shrink-0 !px-4 text-sm" disabled={!list.length} onClick={() => { const fresh = list.filter(s => !seen.has(s.id)); const from = fresh.length ? fresh : list; go(from[Math.floor(Math.random() * from.length)]) }}>شانسی</Button>
      </div>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(([k, fa]) => (
          <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k}
            className={`shrink-0 rounded-full border px-4 py-2.5 text-sm font-bold ${filter === k ? 'border-mint bg-mint/15 text-mint' : 'border-white/10 bg-white/5'}`}>{fa}</button>
        ))}
      </div>
      {!list.length && <p className="py-8 text-center text-sm leading-7 text-slate-400">صحنه‌ای پیدا نشد. فیلتر یا کلمهٔ جستجو را عوض کن.</p>}
      <div className="space-y-6">
        {groups.map(([film, scenes]) => (
          <section key={film.name} className="[content-visibility:auto] [contain-intrinsic-size:auto_260px]">
            <h2 className="mb-2 flex items-baseline justify-between gap-3 px-1">
              <span className="font-extrabold">{film.fa}</span>
              <span className="en truncate text-sm text-slate-400">{film.name}, {film.year}</span>
            </h2>
            <div className="glass divide-y divide-white/8 overflow-hidden rounded-3xl">
              {scenes.map(s => (
                <button key={s.id} onClick={() => go(s)} className="flex w-full items-center gap-3.5 p-3 text-right active:bg-white/5">
                  <Thumb s={s} seen={seen.has(s.id)} />
                  <span className="min-w-0 flex-1">
                    <span dir="ltr" className="en block text-right text-[15px] font-bold leading-5">{s.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-slate-300">{s.about}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Pill tone={s.level === 'A2' ? 'mint' : s.level === 'B1' ? 'sky' : 'violet'}><En>{s.level}</En></Pill>
                      <span className="en truncate text-xs text-slate-400">{s.note.en}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Page>
  )
}

function Thumb({ s, seen }: { s: Scene; seen: boolean }) {
  const [bad, setBad] = useState(false)
  return (
    <span className="relative grid h-[68px] w-[112px] shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-sky/30 to-violet/40 text-2xl">
      {bad ? '🎬' : <img src={`https://i.ytimg.com/vi/${s.yt}/mqdefault.jpg`} alt="" loading="lazy" onError={() => setBad(true)} className="h-full w-full object-cover" />}
      {seen && <span aria-label="دیده شده" className="absolute bottom-1 left-1 grid h-5 w-5 place-items-center rounded-full bg-mint text-xs text-ink-950">✓</span>}
    </span>
  )
}
