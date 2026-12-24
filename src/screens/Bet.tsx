import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import { Button, Card, En, IconBtn, Page, Pill, SpeakerIcon, faNum } from '../components/ui'
import { ERROR_CATEGORIES } from '../data/tutor'
import { STAKES, START_COINS, betRound, nextBet, type StakeId } from '../lib/drills'
import { addCard } from '../lib/srs'
import { speak } from '../lib/speech'
import { bumpDay, getState, setState, useApp } from '../lib/store'
import { useNav } from '../nav'

const minutesSince = (t: number) => Math.min(15, Math.max(1, (Date.now() - t) / 60000))

// Confidence before feedback: a mistake made with certainty is corrected best when the learner sees how sure they were.
export default function Bet() {
  const nav = useNav()
  const [round, setRound] = useState(0)
  const qs = useMemo(() => betRound(getState()), [round]) // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0)
  const [says, setSays] = useState<boolean | null>(null)
  const [stake, setStake] = useState<StakeId | null>(null)
  const [log, setLog] = useState<{ ok: boolean; stake: StakeId; delta: number }[]>([])
  const coins = useApp(s => s.bets?.coins ?? START_COINS)
  const hits = useApp(s => s.bets?.hits)
  const t0 = useRef(Date.now())
  const q = qs[i]
  const result = log[i]

  const lock = () => {
    if (says === null || stake === null || result) return
    const ok = says === q.correct
    const delta = ok ? STAKES[stake].win : -Math.min(STAKES[stake].lose, coins)
    setLog(l => [...l, { ok, stake, delta }])
    setState(s => {
      const b = s.bets ?? { coins: START_COINS, items: {}, hits: [[0, 0], [0, 0], [0, 0]] }
      b.coins = Math.max(0, b.coins + delta) || 100 // broke: the house lends 100 so the game goes on
      b.items[q.rule.id] = nextBet(b.items[q.rule.id], ok, stake, q.rule.pairs.indexOf(q.pair) as 0 | 1)
      b.hits[stake] = [b.hits[stake][0] + (ok ? 1 : 0), b.hits[stake][1] + 1]
      s.bets = b
    })
    if (!ok) addCard({ kind: 'error', front: q.pair.right, back: `${q.rule.ruleFa}\n✗ ${q.pair.wrong}`, source: 'drill:bet' })
    void speak(q.pair.right)
  }
  const next = () => {
    if (i + 1 >= qs.length) bumpDay({ minutes: minutesSince(t0.current), reviews: qs.length })
    setI(i + 1); setSays(null); setStake(null)
    window.scrollTo({ top: 0 })
  }
  const again = () => { setRound(r => r + 1); setI(0); setLog([]); t0.current = Date.now() }

  const total = log.reduce((a, x) => a + x.delta, 0)
  const sureWrong = qs.filter((_, k) => log[k] && !log[k].ok && log[k].stake === 2)

  return (
    <Page title="شرط ببند" subtitle="این جمله درست است؟ چقدر مطمئنی؟"
      action={<Button variant="soft" className="shrink-0 !px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex flex-1 gap-1.5" aria-label={`سؤال ${faNum(Math.min(i + 1, qs.length))} از ${faNum(qs.length)}`}>
          {qs.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full ${log[k] ? (log[k].ok ? 'bg-mint' : 'bg-coral') : k === i ? 'bg-white/40' : 'bg-white/10'}`} />)}
        </div>
        <motion.span key={coins} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="flex items-center gap-2 text-lg font-extrabold text-amber"><Coin />{faNum(coins)}</motion.span>
      </div>
      <AnimatePresence mode="wait">
        {q ? (
          <motion.div key={`${round}-${i}`} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} className="space-y-4">
            <Card>
              <div className="flex items-center justify-between">
                <Pill tone="slate">{ERROR_CATEGORIES[q.rule.cat]}</Pill>
                {q.again && <span className="text-xs text-slate-400">این نکته را قبلاً دیده‌ای</span>}
              </div>
              <p dir="ltr" className="en mt-4 text-center text-2xl font-bold leading-10">{q.correct ? q.pair.right : q.pair.wrong}</p>
            </Card>
            {!result ? (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  {[true, false].map(v => (
                    <button key={String(v)} aria-pressed={says === v} onClick={() => setSays(v)}
                      className={`rounded-2xl border py-4 text-lg font-extrabold ${says === v ? (v ? 'border-mint bg-mint/15 text-mint' : 'border-coral bg-coral/15 text-coral') : 'border-white/10 bg-white/5'}`}>{v ? 'درست است' : 'غلط دارد'}</button>
                  ))}
                </div>
                <p className="px-1 text-sm font-bold text-slate-400">چقدر مطمئنی؟</p>
                <div className="grid grid-cols-3 gap-2.5">
                  {STAKES.map((x, k) => (
                    <button key={x.win} aria-pressed={stake === k} onClick={() => setStake(k as StakeId)}
                      className={`rounded-2xl border px-1 py-3 ${stake === k ? 'border-amber bg-amber/15' : 'border-white/10 bg-white/5'}`}>
                      <span className="block font-extrabold">{x.fa}</span>
                      <span className="mt-1 block text-xs leading-5 text-mint">برد {faNum(x.win)}</span>
                      <span className="block text-xs leading-5 text-coral">باخت {faNum(x.lose)}</span>
                    </button>
                  ))}
                </div>
                <Button className="w-full" disabled={says === null || stake === null} onClick={lock}>شرط را ببند</Button>
              </>
            ) : (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3" aria-live="polite">
                <Card className={result.ok ? 'border-mint/40' : 'border-coral/40'}>
                  <p className="flex items-center justify-between text-lg font-extrabold">
                    <span>{result.ok ? 'بردی' : result.stake === 2 ? 'مطمئن بودی، ولی نه' : 'این بار نه'}</span>
                    <span className={`flex items-center gap-2 ${result.ok ? 'text-mint' : 'text-coral'}`}>{result.ok ? 'برد' : 'باخت'} {faNum(Math.abs(result.delta))}</span>
                  </p>
                  <p className="mt-2 text-sm text-slate-400">{q.correct ? 'جمله از اول درست بود:' : 'شکل درست:'}</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <IconBtn label="شنیدن" onClick={() => speak(q.pair.right)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
                    <p dir="ltr" className="en flex-1 text-left text-lg font-semibold text-mint">{q.pair.right}</p>
                  </div>
                  <p className="mt-3 leading-7">{q.rule.ruleFa}</p>
                  {!result.ok && <p className="mt-2 text-sm leading-6 text-slate-400">{result.stake === 2 ? 'فردا با یک جملهٔ دیگر برمی‌گردد' : 'دو روز دیگر با یک جملهٔ دیگر برمی‌گردد'} و به کارت‌های مرورت هم اضافه شد.</p>}
                </Card>
                <Button className="w-full" onClick={next}>{i + 1 < qs.length ? 'بعدی' : 'نتیجه'}</Button>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.div key="end" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card className="py-7 text-center">
              <p className={`text-4xl font-extrabold ${total >= 0 ? 'text-mint' : 'text-coral'}`}>{total >= 0 ? 'برد' : 'باخت'} {faNum(Math.abs(total))}</p>
              <p className="mt-2 text-slate-300">{faNum(log.filter(x => x.ok).length)} جواب درست از {faNum(qs.length)}</p>
            </Card>
            {hits && (
              <Card>
                <p className="font-extrabold">اطمینانت چقدر قابل اعتماد است؟</p>
                <p className="mb-4 mt-1 text-sm leading-6 text-slate-400">از همهٔ شرط‌هایت تا امروز، چند درصد درست بوده</p>
                {[2, 1, 0].map(k => {
                  const [r, n] = hits[k]
                  const pct = n ? Math.round((r / n) * 100) : 0
                  return (
                    <div key={k} className="mb-3 grid grid-cols-[6.5rem_1fr_4rem] items-center gap-3 text-sm">
                      <span className="font-bold">{STAKES[k].fa}</span>
                      <span className="h-3 overflow-hidden rounded-full bg-white/8"><motion.span className="block h-full rounded-full bg-amber" initial={{ width: 0 }} animate={{ width: `${pct}%` }} /></span>
                      <span className="text-slate-300">{n ? `${faNum(pct)}٪` : 'هنوز هیچ'}</span>
                    </div>
                  )
                })}
              </Card>
            )}
            {sureWrong.length > 0 && (
              <Card className="border-coral/30">
                <p className="font-extrabold">این‌ها را مطمئن بودی و غلط بود</p>
                <ul className="mt-2 space-y-3">{sureWrong.map(x => <li key={x.rule.id}><En className="block text-left font-semibold text-mint">{x.pair.right}</En><span className="text-sm leading-6 text-slate-300">{x.rule.ruleFa}</span></li>)}</ul>
              </Card>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="soft" onClick={again}>یک دور دیگر</Button>
              <Button onClick={() => nav.close()}>تمام</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  )
}

const Coin = () => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" aria-label="سکه"><circle cx="12" cy="12" r="10" fill="#d99a06" /><circle cx="12" cy="11" r="9.500" fill="#fbbf24" /><circle cx="12" cy="11" r="6" fill="none" stroke="#d99a06" strokeWidth="1.800" /></svg>
)
