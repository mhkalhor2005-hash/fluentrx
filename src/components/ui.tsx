import { motion, AnimatePresence, type HTMLMotionProps } from 'motion/react'
import type * as React from 'react'
import { useEffect, useState, type ReactNode } from 'react'

export const spring = { type: 'spring', stiffness: 380, damping: 30 } as const

export function Page({ children, title, subtitle, action }: { children: ReactNode; title?: ReactNode; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-xl px-4 pb-32 safe-top"
    >
      {(title || action) && (
        <header className="flex items-end justify-between gap-3 pt-4 pb-5">
          <div>
            {title && <h1 className="text-[26px] font-extrabold leading-tight tracking-tight">{title}</h1>}
            {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </motion.main>
  )
}

export function Card({ children, className = '', ...rest }: HTMLMotionProps<'div'> & { children: ReactNode }) {
  return (
    <motion.div className={`glass rounded-3xl p-5 ${className}`} {...rest}>
      {children}
    </motion.div>
  )
}

type BtnVariant = 'primary' | 'ghost' | 'soft' | 'danger'
export function Button({ children, variant = 'primary', className = '', ...rest }: HTMLMotionProps<'button'> & { variant?: BtnVariant; children: ReactNode }) {
  const styles: Record<BtnVariant, string> = {
    primary: 'bg-gradient-to-l from-mint to-violet text-ink-950 shadow-[0_8px_30px_-8px_rgba(52,211,153,.55)]',
    soft: 'bg-white/8 text-slate-100 border border-white/10',
    ghost: 'bg-transparent text-slate-300',
    danger: 'bg-coral/15 text-coral border border-coral/30',
  }
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: -1 }}
      transition={spring}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[15px] font-bold disabled:opacity-40 ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

export function Ring({ value, size = 64, stroke = 7, color = 'url(#ringGrad)', children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-mint)" />
            <stop offset="1" stopColor="var(--color-violet)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.08)" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.min(1, Math.max(0, value))) }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

export function Bar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-white/8 ${className}`}>
      <motion.div
        className="h-full rounded-full bg-gradient-to-l from-mint to-violet"
        initial={{ width: 0 }}
        animate={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}

export function Pill({ children, tone = 'mint' }: { children: ReactNode; tone?: 'mint' | 'violet' | 'amber' | 'coral' | 'sky' | 'slate' }) {
  const t: Record<string, string> = {
    mint: 'bg-mint/12 text-mint-soft border-mint/25',
    violet: 'bg-violet/12 text-violet border-violet/25',
    amber: 'bg-amber/12 text-amber border-amber/25',
    coral: 'bg-coral/12 text-coral border-coral/25',
    sky: 'bg-sky/12 text-sky border-sky/25',
    slate: 'bg-white/6 text-slate-300 border-white/10',
  }
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${t[tone]}`}>{children}</span>
}

// Big animated microphone: pulses with the input level while listening.
export function MicOrb({ active, level = 0, busy, onClick, size = 104, label }: { active: boolean; level?: number; busy?: boolean; onClick: () => void; size?: number; label?: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative grid place-items-center" style={{ width: size * 1.7, height: size * 1.7 }}>
        <AnimatePresence>
          {active && [0, 1, 2].map(i => (
            <motion.span
              key={i}
              className="absolute rounded-full border border-mint/40"
              style={{ width: size, height: size }}
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.7, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.66, ease: 'easeOut' }}
            />
          ))}
        </AnimatePresence>
        <motion.button
          onClick={onClick}
          disabled={busy}
          aria-label={label ?? (active ? 'توقف' : 'شروع صحبت')}
          whileTap={{ scale: 0.92 }}
          animate={{ scale: active ? 1 + level * 0.25 : 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 20 }}
          className={`relative grid place-items-center rounded-full text-ink-950 shadow-[0_10px_60px_-10px_rgba(52,211,153,.7)] ${active ? 'bg-gradient-to-br from-coral to-violet' : 'bg-gradient-to-br from-mint to-violet'}`}
          style={{ width: size, height: size }}
        >
          {busy ? (
            <motion.span className="block h-8 w-8 rounded-full border-4 border-ink-950/30 border-t-ink-950" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} />
          ) : active ? (
            <span className="block h-7 w-7 rounded-md bg-ink-950" />
          ) : (
            <MicIcon className="h-10 w-10" />
          )}
        </motion.button>
      </div>
      {label && <p className="text-sm text-slate-400">{label}</p>}
    </div>
  )
}

export const MicIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className={className}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
)

export const SpeakerIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M11 5 6 9H3v6h3l5 4V5z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </svg>
)

export function IconBtn({ children, onClick, label, className = '' }: { children: ReactNode; onClick: (e?: React.MouseEvent) => void; label: string; className?: string }) {
  return (
    <motion.button whileTap={{ scale: 0.9 }} onClick={onClick} aria-label={label} title={label}
      className={`grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/6 text-slate-200 ${className}`}>
      {children}
    </motion.button>
  )
}

export function Sheet({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: string }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[88vh] max-w-xl overflow-y-auto rounded-t-[32px] border border-white/10 bg-ink-800 p-5 safe-bottom"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-white/15" />
            {title && <h2 className="mb-4 text-lg font-extrabold">{title}</h2>}
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

let toastSet: ((t: string | null) => void) | null = null
export const toast = (t: string) => toastSet?.(t)
export function ToastHost() {
  const [t, setT] = useState<string | null>(null)
  useEffect(() => { toastSet = setT; return () => { toastSet = null } }, [])
  useEffect(() => { if (!t) return; const id = setTimeout(() => setT(null), 3200); return () => clearTimeout(id) }, [t])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center safe-top">
      <AnimatePresence>
        {t && (
          <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 8, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
            className="mx-4 rounded-2xl border border-white/10 bg-ink-700/95 px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur">
            {t}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Stagger({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}>
      {children}
    </motion.div>
  )
}
export const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } } } as const

export const En = ({ children, className = '' }: { children: ReactNode; className?: string }) => <span className={`en ${className}`}>{children}</span>

export const faNum = (n: number | string) => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[+d])
