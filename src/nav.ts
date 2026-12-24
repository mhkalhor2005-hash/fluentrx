import { createContext, useContext } from 'react'

export type Tab = 'today' | 'tutor' | 'review' | 'pron' | 'me'
export type Overlay = { kind: 'placement' } | { kind: 'talk'; modeId: string } | { kind: 'settings' } | { kind: 'quiz' } | { kind: 'checkpoint' } | { kind: 'fluency' } | { kind: 'songs' } | { kind: 'scenes' } | { kind: 'leo' } | { kind: 'bet' } | { kind: 'wordcam' } | null

export interface Nav { tab: Tab; setTab: (t: Tab) => void; open: (o: Overlay) => void; close: () => void }
export const NavCtx = createContext<Nav>(null as unknown as Nav)
export const useNav = () => useContext(NavCtx)
