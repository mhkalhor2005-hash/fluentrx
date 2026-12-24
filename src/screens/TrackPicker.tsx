import { motion } from 'motion/react'
import { useState } from 'react'
import { Button, Page, Sheet, toast } from '../components/ui'
import { STARTER } from '../data/deck'
import { addCard } from '../lib/srs'
import { getState, setState, trackNow, useApp } from '../lib/store'
import { TRACKS, trackOf } from '../lib/track'
import type { Track } from '../lib/types'

/** Opens a track. The first time, its starter cards are added; nothing on the other side is touched. */
export function chooseTrack(t: Track) {
  setState(s => { s.track = t })
  if (!getState().cards.some(c => trackOf(c) === t)) STARTER.filter(c => c.track === t).forEach(c => addCard({ ...c, source: 'starter' }))
}

export function TrackChoice({ value, onPick }: { value: Track | null; onPick: (t: Track) => void }) {
  return (
    <div className="space-y-4">
      {(['ielts', 'daily'] as const).map(t => {
        const x = TRACKS[t]
        return (
          <motion.button key={t} whileTap={{ scale: 0.98 }} aria-pressed={value === t} onClick={() => onPick(t)}
            className={`w-full rounded-[28px] border p-5 text-right ${value === t ? 'border-white/60 bg-white/10' : 'border-white/10 bg-white/5'}`}
            style={{ backgroundImage: t === 'ielts' ? 'linear-gradient(135deg, rgba(96,165,250,.18), rgba(196,181,253,.10))' : 'linear-gradient(135deg, rgba(52,211,153,.18), rgba(167,139,250,.10))' }}>
            <span className="flex items-center gap-4">
              <span className="text-4xl">{x.icon}</span>
              <span><span className="block text-xl font-extrabold">{x.fa}</span><span className="mt-0.5 block text-sm leading-6 text-slate-300">{x.sub}</span></span>
            </span>
            <span className="mt-4 block space-y-1.5 text-sm leading-6 text-slate-300">{x.items.map(i => <span key={i} className="block">• {i}</span>)}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

/** For people who used the app before it had two tracks: asked once, everything they had stays. */
export default function TrackPicker() {
  return (
    <Page title="از این به بعد دو مسیر جدا داری" subtitle="کدام را باز کنم؟ هر وقت خواستی از بالای صفحهٔ «امروز» عوضش کن.">
      <TrackChoice value={null} onPick={chooseTrack} />
      <p className="mt-5 px-1 text-sm leading-7 text-slate-400">کارت‌ها، استریک، خطاها و کلید هوش مصنوعی‌ات سر جایش است. کارت‌های قبلی بین دو مسیر تقسیم شده‌اند.</p>
    </Page>
  )
}

/** The switch in the header of Today and Learn */
export function TrackPill() {
  const track = useApp(trackNow)
  const [open, setOpen] = useState(false)
  const other: Track = track === 'ielts' ? 'daily' : 'ielts'
  return (
    <>
      <button onClick={() => setOpen(true)} aria-label={`مسیر: ${TRACKS[track].fa}. عوض کردن مسیر`} className="glass flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-extrabold">
        <span aria-hidden>{TRACKS[track].icon}</span>{TRACKS[track].short}<span aria-hidden className="text-slate-400">⇄</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="مسیر یادگیری">
        <TrackChoice value={track} onPick={t => { setOpen(false); if (t !== track) { chooseTrack(t); toast(`${TRACKS[t].fa} باز شد`) } }} />
        <Button variant="ghost" className="mt-3 w-full" onClick={() => { setOpen(false); chooseTrack(other); toast(`${TRACKS[other].fa} باز شد`) }}>برو به «{TRACKS[other].fa}»</Button>
      </Sheet>
    </>
  )
}
