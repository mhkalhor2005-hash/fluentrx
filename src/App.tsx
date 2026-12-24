import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { NavCtx, type Overlay, type Tab } from './nav'
import { useApp, setState, trackNow } from './lib/store'
import { autoFreeze } from './lib/streak'
import { ToastHost } from './components/ui'
import Onboarding from './screens/Onboarding'
import Today from './screens/Today'
import Tutor from './screens/Tutor'
import Talk from './screens/Talk'
import LiveTalk from './screens/LiveTalk'
import { liveReady } from './lib/ai'
import Review from './screens/Review'
import Pron from './screens/Pron'
import Me from './screens/Me'
import Placement from './screens/Placement'
import Settings from './screens/Settings'
import Quiz from './screens/Quiz'
import Checkpoint from './screens/Checkpoint'
import Fluency from './screens/Fluency'
import Songs from './screens/Songs'
import Scenes from './screens/Scenes'
import Leo from './screens/Leo'
import Bet from './screens/Bet'
import WordCam from './screens/WordCam'
import Learn from './screens/Learn'
import TrackPicker from './screens/TrackPicker'
import Reading from './screens/study/Reading'
import Listening from './screens/study/Listening'
import Writing from './screens/study/Writing'
import Grammar from './screens/study/Grammar'
import Vocab from './screens/study/Vocab'

const TABS: { id: Tab; fa: string; icon: (a: boolean) => React.ReactNode }[] = [
  { id: 'today', fa: 'امروز', icon: a => <path d={a ? 'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' : 'M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'} /> },
  { id: 'learn', fa: 'یادگیری', icon: () => <><path d="M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2z" /><path d="M12 6.5v14" /></> },
  { id: 'tutor', fa: 'معلم', icon: () => <><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" /></> },
  { id: 'review', fa: 'مرور', icon: () => <><rect x="3" y="6" width="14" height="14" rx="3" /><path d="M7 3h11a3 3 0 0 1 3 3v11" /></> },
  { id: 'me', fa: 'من', icon: () => <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></> },
]

export default function App() {
  const hasProfile = useApp(s => !!s.profile)
  const chosen = useApp(s => !!s.track)
  const track = useApp(trackNow)
  const [tab, setTab] = useState<Tab>('today')
  const [overlay, setOverlay] = useState<Overlay>(null)

  useEffect(() => { setState(s => { autoFreeze(s) }) }, [])
  useEffect(() => { document.documentElement.dataset.track = track }, [track])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [tab, overlay])

  // After a reload the browser keeps the old entry's state, but no screen is open any more.
  useEffect(() => { if (history.state?.ov) history.replaceState(null, '') }, [])

  // Android back button / iOS swipe: close the open screen instead of leaving the app.
  useEffect(() => {
    // Songs, scenes and the study screens have a second level (a player, a text), so one step back can still be inside them.
    const deep = ['songs', 'scenes', 'reading', 'listening', 'writing', 'grammar', 'vocab']
    const onPop = () => { const k = history.state?.kind; setOverlay(deep.includes(k) ? { kind: k } as Overlay : null) }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const nav = useMemo(() => ({
    tab,
    setTab,
    open: (o: Overlay) => { if (o && !history.state?.ov) history.pushState({ ov: 1, kind: o.kind }, ''); setOverlay(o) },
    close: () => { if (history.state?.ov) history.back(); else setOverlay(null) },
  }), [tab])

  return (
    <NavCtx.Provider value={nav}>
      <Backdrop />
      <ToastHost />
      {!hasProfile ? (
        <Onboarding />
      ) : !chosen ? (
        <TrackPicker />
      ) : (
        <>
          <AnimatePresence mode="wait">
            {overlay?.kind === 'placement' ? <Placement key="placement" />
              : overlay?.kind === 'talk' ? (liveReady() ? <LiveTalk key={'live' + overlay.modeId} modeId={overlay.modeId} /> : <Talk key={'talk' + overlay.modeId} modeId={overlay.modeId} />)
              : overlay?.kind === 'settings' ? <Settings key="settings" />
              : overlay?.kind === 'quiz' ? <Quiz key="quiz" />
              : overlay?.kind === 'checkpoint' ? <Checkpoint key="checkpoint" />
              : overlay?.kind === 'fluency' ? <Fluency key="fluency" />
              : overlay?.kind === 'songs' ? <Songs key="songs" />
              : overlay?.kind === 'scenes' ? <Scenes key="scenes" />
              : overlay?.kind === 'leo' ? <Leo key="leo" />
              : overlay?.kind === 'bet' ? <Bet key="bet" />
              : overlay?.kind === 'pron' ? <Pron key="pron" />
              : overlay?.kind === 'reading' ? <Reading key="reading" id={overlay.id} />
              : overlay?.kind === 'listening' ? <Listening key="listening" id={overlay.id} />
              : overlay?.kind === 'writing' ? <Writing key="writing" id={overlay.id} />
              : overlay?.kind === 'grammar' ? <Grammar key="grammar" id={overlay.id} />
              : overlay?.kind === 'vocab' ? <Vocab key="vocab" id={overlay.id} />
              : overlay?.kind === 'wordcam' ? <WordCam key="wordcam" />
              : (
                <motion.div key={tab + track} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  {tab === 'today' && <Today />}
                  {tab === 'learn' && <Learn />}
                  {tab === 'tutor' && <Tutor />}
                  {tab === 'review' && <Review />}
                  {tab === 'me' && <Me />}
                </motion.div>
              )}
          </AnimatePresence>
          {!overlay && <BottomNav tab={tab} setTab={setTab} />}
        </>
      )}
    </NavCtx.Provider>
  )
}

function BottomNav({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 safe-bottom">
      <div className="flex w-full max-w-xl items-center justify-between rounded-[26px] border border-white/10 bg-[#0d1428]/95 px-2 py-1.5 shadow-2xl">
        {TABS.map(t => {
          const a = t.id === tab
          return (
            <button key={t.id} onClick={() => setTab(t.id)} className="relative flex flex-1 flex-col items-center gap-0.5 py-2" aria-current={a}>
              {a && <motion.span layoutId="navpill" className="absolute inset-0 rounded-2xl bg-white/8" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <svg viewBox="0 0 24 24" className={`relative h-6 w-6 ${a ? 'text-mint' : 'text-slate-400'}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {t.icon(a)}
              </svg>
              <span className={`relative text-[11px] font-bold ${a ? 'text-white' : 'text-slate-400'}`}>{t.fa}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div className="absolute -top-40 -right-32 h-[460px] w-[460px] rounded-full bg-mint/20 blur-[120px]"
        animate={{ x: [0, -40, 0], y: [0, 30, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute top-1/3 -left-40 h-[420px] w-[420px] rounded-full bg-violet/20 blur-[120px]"
        animate={{ x: [0, 50, 0], y: [0, -30, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,.04),transparent_60%)]" />
    </div>
  )
}
