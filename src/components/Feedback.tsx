import { motion } from 'motion/react'
import type { LiveFeedback } from '../lib/types'
import { SpeakerIcon } from './ui'

const Say = ({ text, onSay }: { text: string; onSay: (t: string) => void }) => (
  <button onClick={() => onSay(text)} aria-label="شنیدن" className="shrink-0 rounded-full bg-white/5 p-1.5 text-slate-300 active:scale-95">
    <SpeakerIcon className="h-3.5 w-3.5" />
  </button>
)

/** Emma's in-conversation feedback on one learner turn: grammar, pronunciation, and more natural everyday phrasing. */
export function FeedbackCard({ f, onSay, compact = false }: { f: LiveFeedback; onSay: (t: string) => void; compact?: boolean }) {
  return (
    <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
      className={`w-full space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.04] ${compact ? 'p-0 border-0 bg-transparent' : 'p-3'}`}>
      {f.grammar.map((g, i) => (
        <div key={`g${i}`} className="space-y-1">
          <p className="text-xs font-bold text-coral">گرامر</p>
          <div className="flex items-start justify-between gap-2">
            <div dir="ltr" className="en text-left text-[15px] leading-6">
              <span className="text-coral/90 line-through decoration-coral/60">{g.said}</span>
              <span className="mx-1.5 text-slate-500">→</span>
              <span className="font-semibold text-mint">{g.correct}</span>
            </div>
            <Say text={g.correct} onSay={onSay} />
          </div>
          {g.whyFa && <p className="text-[13px] leading-6 text-slate-300">{g.whyFa}</p>}
        </div>
      ))}
      {f.pronunciation.map((p, i) => (
        <div key={`p${i}`} className="space-y-1">
          <p className="text-xs font-bold text-sky">تلفظ</p>
          <div className="flex items-start justify-between gap-2">
            <div dir="ltr" className="en text-left text-[15px] leading-6">
              <span className="font-semibold text-sky">{p.word}</span>
              {p.soundedLike && <span className="ml-2 text-sm text-slate-400">you said: <i>{p.soundedLike}</i></span>}
            </div>
            <Say text={p.word} onSay={onSay} />
          </div>
          <p className="text-[13px] leading-6 text-slate-300">{p.tipFa}</p>
        </div>
      ))}
      {f.natural.map((n, i) => (
        <div key={`n${i}`} className="space-y-1">
          <p className="text-xs font-bold text-amber">طبیعی‌تر بگو</p>
          <div className="flex items-start justify-between gap-2">
            <div dir="ltr" className="en text-left text-[15px] leading-6">
              {n.said && <p className="text-sm text-slate-400">{n.said}</p>}
              <p className="font-semibold text-amber">{n.natural}</p>
            </div>
            <Say text={n.natural} onSay={onSay} />
          </div>
          {n.noteFa && <p className="text-[13px] leading-6 text-slate-300">{n.noteFa}</p>}
        </div>
      ))}
    </motion.div>
  )
}
