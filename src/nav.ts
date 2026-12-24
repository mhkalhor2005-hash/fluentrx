import { createContext, useContext, useEffect, useState } from 'react'

export type Tab = 'today' | 'learn' | 'tutor' | 'review' | 'me'
/** Screens with a second level (a list and the thing you open from it). `id` opens one item straight away. */
export type StudyKind = 'reading' | 'listening' | 'writing' | 'grammar' | 'vocab'
export type Overlay = { kind: 'placement' } | { kind: 'talk'; modeId: string } | { kind: 'settings' } | { kind: 'quiz' } | { kind: 'checkpoint' } | { kind: 'fluency' } | { kind: 'songs' } | { kind: 'scenes' } | { kind: 'leo' } | { kind: 'bet' } | { kind: 'wordcam' } | { kind: 'pron' } | { kind: StudyKind; id?: string } | null

export interface Nav { tab: Tab; setTab: (t: Tab) => void; open: (o: Overlay) => void; close: () => void }
export const NavCtx = createContext<Nav>(null as unknown as Nav)
export const useNav = () => useContext(NavCtx)

/** The open item inside a study screen. It has its own history entry, so the phone's back gesture returns to the list. */
export function useSub(kind: StudyKind, first?: string) {
  const [sub, setSub] = useState<string | null>(first ?? null)
  useEffect(() => {
    const onPop = () => setSub(history.state?.sub ?? null)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  return {
    sub,
    enter: (id: string) => { history.pushState({ ov: 1, kind, sub: id }, ''); setSub(id); window.scrollTo({ top: 0 }) },
    /** Next item in the same place, without another step for the back gesture */
    swap: (id: string) => { if (history.state?.sub) history.replaceState({ ...history.state, sub: id }, ''); setSub(id); window.scrollTo({ top: 0 }) },
    back: () => { if (history.state?.sub) history.back(); else setSub(null); window.scrollTo({ top: 0 }) },
  }
}
