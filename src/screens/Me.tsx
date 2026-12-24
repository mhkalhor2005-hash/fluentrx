import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { Button, Card, En, Page, Pill, Stagger, faNum, item, toast } from '../components/ui'
import { exportData, importData, resetAll, setState, todayKey, trackNow, useApp } from '../lib/store'
import { cpTrack, modeTrack, placementOf, trackOf } from '../lib/track'
import { rankedErrors } from '../lib/memory'
import { streakInfo } from '../lib/streak'
import { buildDate, updateNow } from '../lib/update'
import { useNav } from '../nav'
import { TrackPill } from './TrackPicker'

export default function Me() {
  const nav = useNav()
  const s = useApp(x => x)
  const track = trackNow(s)
  const ielts = track === 'ielts'
  const placement = placementOf(s, track)
  const cps = s.checkpoints.filter(c => cpTrack(c) === track)
  const flu = s.fluency.filter(f => (f.track ?? 'daily') === track)
  const st = streakInfo(s)
  const file = useRef<HTMLInputElement>(null)
  const totalMin = Object.values(s.days).reduce((a, d) => a + d.minutes, 0)
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (13 - i)); const k = todayKey(d); return { k, m: s.days[k]?.minutes ?? 0, wd: d.getDay() } })
  const maxM = Math.max(10, ...days.map(d => d.m))
  const bands = s.sessions.filter(x => x.report && modeTrack(x.mode) === track).slice(-12).map(x => x.report!.band)
  const errs = rankedErrors(s).slice(0, 6)
  const facts = s.memory?.facts ?? []
  const maxE = Math.max(1, ...errs.map(e => e.count))
  const WD = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']

  const doExport = () => {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `fluentrx-backup-${todayKey()}.json`; a.click()
  }
  const doImport = async (f: File) => {
    try { importData(await f.text()); toast('داده‌ها بازیابی شد') } catch { toast('فایل معتبر نیست') }
  }

  return (
    <Page title={<En>{s.profile?.name || 'Me'}</En>} subtitle={`${ielts ? `هدف آیلتس ${faNum(s.profile?.goalBand ?? 7)}` : 'روزمره و داروسازی'} · روزی ${faNum(s.profile?.dailyMinutes ?? 25)} دقیقه`}
      action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.open({ kind: 'settings' })}>تنظیمات</Button>}>
      <Stagger className="space-y-4">
        <motion.div variants={item} className="grid grid-cols-3 gap-3">
          {[
            { v: st.streak, fa: 'روز پشت‌سرهم', icon: '🔥' },
            { v: Math.round(totalMin), fa: 'دقیقه تمرین', icon: '⏱️' },
            { v: s.cards.filter(c => trackOf(c) === track).length, fa: 'کارت', icon: '🗂️' },
          ].map(x => (
            <Card key={x.fa} className="p-4 text-center">
              <p className="text-xl">{x.icon}</p>
              <p className="mt-1 text-2xl font-extrabold">{faNum(x.v)}</p>
              <p className="text-[11px] text-slate-400">{x.fa}</p>
            </Card>
          ))}
        </motion.div>

        <motion.div variants={item}>
          <Card className="flex items-center justify-between gap-3">
            <div><p className="font-extrabold">مسیر</p><p className="mt-1 text-xs leading-5 text-slate-400">سطح، درس‌ها، کارت‌ها و نمره‌های هر مسیر جداست. استریک مشترک است.</p></div>
            <TrackPill />
          </Card>
        </motion.div>
        {ielts && (
          <motion.div variants={item}>
            <Card>
              <p className="font-extrabold">هدف آیلتس</p>
              <div className="mt-3 grid grid-cols-5 gap-2">{[6, 6.5, 7, 7.5, 8].map(b => <button key={b} aria-pressed={s.profile?.goalBand === b} onClick={() => setState(x => { if (x.profile) x.profile.goalBand = b })} className={`rounded-xl border py-2.5 font-extrabold ${s.profile?.goalBand === b ? 'border-mint bg-mint/15 text-mint' : 'border-white/10 bg-white/5'}`}>{faNum(b)}</button>)}</div>
            </Card>
          </motion.div>
        )}

        {(cps.length > 0 || flu.length > 0) && (
          <motion.div variants={item}>
            <Card className="bg-gradient-to-br from-mint/10 to-violet/10">
              <p className="font-extrabold">مدرک پیشرفت تو</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">عددهای واقعی از صحبت خودت، نه حس و حال.</p>
              {cps.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-sm text-slate-400">چک‌پوینت‌ها (کلمه در دقیقه{ielts && cps.some(c => c.band) ? ' · باند' : ''})</p>
                  <div className="flex h-28 items-end gap-2" dir="ltr">
                    {cps.slice(-8).map((c, i, arr) => {
                      const max = Math.max(...arr.map(x => x.wpm), 60)
                      return (
                        <div key={i} className="flex flex-1 flex-col items-center gap-1">
                          <span className="text-[10px] font-bold">{faNum(c.wpm)}{ielts && c.band ? `·${faNum(c.band)}` : ''}</span>
                          <motion.div className="w-full rounded-t-lg bg-gradient-to-t from-mint to-violet" initial={{ height: 0 }} animate={{ height: `${(c.wpm / max) * 80}px` }} transition={{ delay: i * 0.05 }} />
                          <span className="text-[9px] text-slate-500">{faNum(c.date.slice(5).replace('-', '/'))}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
              {flu.length > 0 && (
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  تمرین روانی: {faNum(flu.length)} بار · بهترین سرعت {faNum(Math.max(...flu.flatMap(f => f.rounds.map(r => r.wpm))))} کلمه در دقیقه
                </p>
              )}
            </Card>
          </motion.div>
        )}

        <motion.div variants={item}>
          <Card>
            <div className="flex items-center justify-between"><p className="font-extrabold">۱۴ روز اخیر</p><Pill tone="slate">🧊 {faNum(st.freezesLeft)} فریز این هفته</Pill></div>
            <div className="mt-4 flex h-32 items-end gap-1.5">
              {days.map((d, i) => (
                <div key={d.k} className="flex flex-1 flex-col items-center gap-1">
                  <motion.div className={`w-full rounded-t-lg ${s.freezesUsed.includes(d.k) ? 'bg-sky/40' : 'bg-gradient-to-t from-mint to-violet'}`}
                    initial={{ height: 0 }} animate={{ height: `${Math.max(d.m ? 6 : 2, (d.m / maxM) * 100)}%` }} transition={{ delay: i * 0.03, duration: 0.5 }}
                    style={{ opacity: d.m || s.freezesUsed.includes(d.k) ? 1 : 0.15 }} />
                  <span className="text-[10px] text-slate-500">{WD[d.wd]}</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card>
            <div className="flex items-center justify-between">
              <p className="font-extrabold">سطح</p>
              {placement && <Pill tone="violet">{ielts ? <>باند {faNum(placement.ielts)}</> : <>سطح <En>{placement.cefr}</En></>}</Pill>}
            </div>
            {ielts && bands.length >= 2 ? (
              <Spark values={bands} goal={s.profile?.goalBand ?? 7} />
            ) : (
              <p className="mt-2 text-sm leading-7 text-slate-400">{ielts ? 'بعد از چند جلسه با معلم، نمودار باند اسپیکینگ اینجا می‌آید.' : 'این سطح از تست روزمره است و با مسیر آیلتس فرق دارد.'}</p>
            )}
            <Button variant="soft" className="mt-4 w-full" onClick={() => nav.open({ kind: 'placement' })}>{(ielts ? s.ieltsPlacement : s.placement) ? 'تکرار تست تعیین سطح' : ielts ? 'تست تعیین سطح آیلتس' : 'تست تعیین سطح'}</Button>
          </Card>
        </motion.div>

        {errs.length > 0 && (
          <motion.div variants={item}>
            <Card>
              <p className="font-extrabold">پروفایل خطا</p>
              <p className="mt-1 text-xs text-slate-400">به ترتیب اهمیت: خطاهای پرتکرار و تازه بالاترند. معلم روی همین‌ها تمرکز می‌کند.</p>
              <div className="mt-4 space-y-3">
                {errs.map(e => (
                  <div key={e.category}>
                    <div className="mb-1 flex justify-between text-sm"><span>{e.labelFa}</span><span className="text-slate-400">{faNum(e.count)}</span></div>
                    <div className="h-2 rounded-full bg-white/8"><motion.div className="h-full rounded-full bg-coral/70" initial={{ width: 0 }} animate={{ width: `${(e.count / maxE) * 100}%` }} /></div>
                    {e.examples[0] && <p dir="ltr" className="en mt-1 text-left text-xs text-slate-500"><s>{e.examples[0].wrong}</s> → {e.examples[0].right}</p>}
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        <motion.div variants={item}>
          <Card>
            <p className="font-extrabold">چیزهایی که Emma از تو یادش است</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">بعد از هر جلسه، چیزهایی که درباره خودت گفتی اینجا ذخیره می‌شود تا Emma جلسه بعد ادامه بدهد. فقط روی همین دستگاه می‌ماند؛ هر کدام را نخواستی پاک کن.</p>
            {facts.length ? (
              <ul className="mt-3 space-y-2">
                {facts.map(f => (
                  <li key={f} className="flex items-center justify-between gap-2 rounded-2xl bg-white/5 px-3 py-2">
                    <span dir="ltr" className="en flex-1 text-left text-sm">{f}</span>
                    <button aria-label="پاک کردن" className="text-slate-500" onClick={() => setState(x => { x.memory = { facts: (x.memory?.facts ?? []).filter(y => y !== f) } })}>✕</button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3 text-sm text-slate-500">هنوز چیزی نیست. بعد از اولین گزارش جلسه پر می‌شود.</p>}
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="space-y-2">
            <p className="font-extrabold">داده‌ها</p>
            <p className="text-xs leading-6 text-slate-400">همه چیز فقط روی همین دستگاه ذخیره می‌شود. برای انتقال بین گوشی و لپ‌تاپ، پشتیبان بگیر و در دستگاه دیگر بازیابی کن.</p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Button variant="soft" onClick={doExport}>پشتیبان‌گیری</Button>
              <Button variant="soft" onClick={() => file.current?.click()}>بازیابی</Button>
            </div>
            <input ref={file} type="file" accept="application/json" hidden onChange={e => e.target.files?.[0] && doImport(e.target.files[0])} />
            <Button variant="danger" className="w-full" onClick={() => { if (confirm('همه داده‌ها پاک شود؟')) resetAll() }}>پاک کردن همه داده‌ها</Button>
          </Card>
        </motion.div>

        <motion.div variants={item}><Version /></motion.div>
      </Stagger>
    </Page>
  )
}

function Version() {
  const [busy, setBusy] = useState(false)
  const check = async () => {
    setBusy(true)
    const r = await updateNow()
    setBusy(false)
    toast(r === 'latest' ? 'آخرین نسخه را داری' : 'نشد. اینترنت و VPN را چک کن و دوباره بزن.')
  }
  return (
    <Card className="flex items-center justify-between gap-3">
      <div>
        <p className="font-extrabold">نسخهٔ اپ</p>
        <p className="mt-1 text-xs text-slate-400">{buildDate()}</p>
      </div>
      <Button variant="soft" className="shrink-0 !px-4 !py-2.5 text-sm" disabled={busy} onClick={check}>{busy ? 'در حال گرفتن…' : 'به‌روزرسانی'}</Button>
    </Card>
  )
}

function Spark({ values, goal }: { values: number[]; goal: number }) {
  const W = 300, H = 90, lo = Math.min(4, ...values) - 0.5, hi = Math.max(goal, ...values) + 0.5
  const x = (i: number) => (i / (values.length - 1)) * (W - 20) + 10
  const y = (v: number) => H - 10 - ((v - lo) / (hi - lo)) * (H - 20)
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" direction="ltr">
      <line x1="0" x2={W} y1={y(goal)} y2={y(goal)} stroke="#a78bfa" strokeDasharray="4 4" strokeOpacity=".6" />
      <text x={W - 4} y={y(goal) - 4} textAnchor="end" fontSize="10" fill="#a78bfa">goal {goal}</text>
      <motion.path d={d} fill="none" stroke="var(--color-mint)" strokeWidth="2.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
      {values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3" fill="var(--color-mint)" />)}
      <text x={x(values.length - 1)} y={y(values.at(-1)!) - 8} textAnchor="end" fontSize="11" fill="#e7ecf7">{values.at(-1)}</text>
    </svg>
  )
}
