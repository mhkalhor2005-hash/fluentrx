import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { Button, IconBtn, Pill, SpeakerIcon } from '../components/ui'
import type { SongGrammar } from '../data/songGrammar'
import type { Song } from '../data/songs'
import { aiErrorFa, hasAi } from '../lib/ai'
import { speak, stopSpeaking } from '../lib/speech'

/** The page after a song: the grammar the singer used, then the useful expressions. */
export default function SongNotes({ song, grammar, ended, canHear, onHear, onReplay, onClose, onMake, saveBtn }: {
  song: Song
  grammar: SongGrammar[]
  ended: boolean
  /** Whether the words of this point were found in the lyrics on this device */
  canHear: (g: SongGrammar) => boolean
  onHear: (g: SongGrammar) => void
  onReplay: () => void
  onClose: () => void
  /** Ask the learner's AI for grammar points, for songs they added themselves */
  onMake: () => Promise<void>
  saveBtn: (n: Song['notes'][number]) => ReactNode
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  useEffect(() => () => stopSpeaking(), [])
  const make = async () => {
    setBusy(true); setErr(null)
    try { await onMake() } catch (e) { setErr(aiErrorFa(e)) }
    setBusy(false)
  }

  return (
    <motion.div role="dialog" aria-modal="true" aria-label="نکته‌های آهنگ" className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-ink-900"
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
      <div className="mx-auto w-full max-w-xl px-4 pb-10 safe-top">
        <header className="flex items-center gap-3 pb-6">
          <IconBtn label="برگشت به آهنگ" onClick={onClose}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg>
          </IconBtn>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold">{ended ? 'آهنگ تمام شد؛ حالا نکته‌هایش' : 'نکته‌های این آهنگ'}</h1>
            <p dir="ltr" className="en truncate text-right text-sm text-slate-400">{song.title} · {song.artist}</p>
          </div>
        </header>

        <h2 className="mb-3 text-lg font-extrabold">گرامر</h2>
        {grammar.length ? (
          <div className="space-y-3">
            {grammar.map(g => (
              <section key={g.said + g.point} className="glass rounded-3xl p-5">
                <p dir="ltr" className="en text-left text-xl font-bold leading-8 text-mint-soft">“{g.said}”</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold">{g.point}</h3>
                  {g.informal && <Pill tone="amber">در آزمون ننویس</Pill>}
                </div>
                <p className="mt-1.5 text-[15px] leading-8 text-slate-300">{g.fa}</p>
                <div dir="ltr" className="mt-3 flex items-center gap-3">
                  <IconBtn label={`شنیدن مثال: ${g.ex}`} className="shrink-0" onClick={() => void speak(g.ex)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
                  <p className="en text-left leading-7">{g.ex}</p>
                </div>
                {canHear(g) && <button className="mt-2 py-2 text-sm font-bold text-mint" onClick={() => onHear(g)}>شنیدن همین خط در آهنگ</button>}
              </section>
            ))}
          </div>
        ) : (
          <div className="glass rounded-3xl p-5">
            <p className="text-sm leading-7 text-slate-300">{err ?? (hasAi() ? 'نکته‌های گرامری این آهنگ را هوش مصنوعی از روی متنش برایت درمی‌آورد.' : 'برای نکته‌های گرامری آهنگ دلخواه، کلید رایگان Gemini را در تنظیمات وارد کن.')}</p>
            {hasAi() && <Button className="mt-3 w-full" disabled={busy} onClick={make}>{busy ? 'دارم نکته‌ها را می‌نویسم…' : 'نکته‌های گرامری را بساز'}</Button>}
          </div>
        )}

        {!!song.notes.length && <h2 className="mt-8 mb-3 text-lg font-extrabold">عبارت‌های مفید</h2>}
        <div className="space-y-3">
          {song.notes.map(n => (
            <section key={n.en} className="glass rounded-3xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex shrink-0 gap-2">
                  <IconBtn label={`شنیدن ${n.en}`} onClick={() => void speak(n.ex)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
                  {saveBtn(n)}
                </div>
                <div className="min-w-0"><p dir="ltr" className="en text-left text-lg font-bold">{n.en}</p><p className="text-left text-sm leading-6 text-slate-300">{n.fa}</p></div>
              </div>
              <p dir="ltr" className="en mt-3 text-left leading-7 text-slate-300">{n.ex}</p>
            </section>
          ))}
        </div>
        <Button className="mt-8 w-full" onClick={onReplay}>یک بار دیگر از اول گوش بده</Button>
      </div>
    </motion.div>
  )
}
