import { motion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button, Card, IconBtn, MicOrb, Page, SpeakerIcon, faNum, toast } from '../components/ui'
import { ERROR_CATEGORIES } from '../data/tutor'
import { aiErrorFa, hasAi } from '../lib/ai'
import { findThings, reviewScene, shrinkPhoto, usedWords, type SceneFeedback, type Thing } from '../lib/camera'
import { addCard } from '../lib/srs'
import { speak } from '../lib/speech'
import { bumpDay, getState, useApp } from '../lib/store'
import { mmss, useCapture } from '../lib/useCapture'
import { useNav } from '../nav'

const TALK_SECS = 60

// Words on the things around you, then used straight away in a one-minute description. The photo itself is never saved.
export default function WordCam() {
  const nav = useNav()
  const gemini = useApp(s => s.settings.provider === 'gemini')
  const cards = useApp(s => s.cards)
  const [photo, setPhoto] = useState('')
  const [things, setThings] = useState<Thing[]>([])
  const [sel, setSel] = useState(0)
  const [busy, setBusy] = useState(false)
  const [talk, setTalk] = useState(false)
  const [said, setSaid] = useState('')
  const [fb, setFb] = useState<SceneFeedback | null>(null)
  const [fbBusy, setFbBusy] = useState(false)
  const job = useRef(0)
  const ai = hasAi()
  useEffect(() => () => { job.current = -1 }, [])

  const look = async (p: string) => {
    const id = ++job.current
    setBusy(true)
    try {
      const found = await findThings(p, getState().placement?.cefr ?? 'B1')
      if (job.current !== id) return
      setThings(found); setSel(0)
      if (!found.length) toast('چیز مناسبی پیدا نشد. نزدیک‌تر یا با نور بهتر عکس بگیر.')
    } catch (e) { if (job.current === id) toast(e instanceof SyntaxError ? 'جواب ناقص رسید. دوباره بزن.' : aiErrorFa(e)) } finally { if (job.current === id) setBusy(false) }
  }
  const choose = async (f?: File) => {
    if (!f) return
    setThings([]); setTalk(false); setSaid(''); setFb(null)
    try {
      const p = await shrinkPhoto(f)
      setPhoto(p)
      void look(p)
    } catch { toast('این عکس باز نشد. یک عکس JPG یا PNG انتخاب کن.') }
  }

  const has = (t: Thing) => cards.some(c => c.front.trim().toLowerCase() === t.word)
  const save = (t: Thing) => addCard({ kind: 'vocab', front: t.word, back: t.fa, example: t.sentence, source: 'camera' })
  const t = things[sel]

  const feedback = async (text: string) => {
    const id = job.current
    setFbBusy(true)
    try {
      const r = await reviewScene(text, things.map(x => x.word))
      if (job.current !== id) return
      setFb(r)
      for (const e of r.errors) addCard({ kind: 'error', front: e.right, back: `${e.whyFa || ERROR_CATEGORIES[e.category]}\n✗ ${e.wrong}`, source: 'camera' })
    } catch (e) { if (job.current === id) toast(e instanceof SyntaxError ? 'جواب ناقص رسید. دوباره بزن.' : aiErrorFa(e)) } finally { if (job.current === id) setFbBusy(false) }
  }
  const cap = useCapture(TALK_SECS, ({ text, seconds }) => {
    if (!text.trim()) return toast('چیزی نشنیدم. دوباره امتحان کن.')
    setSaid(text); setFb(null)
    bumpDay({ minutes: seconds / 60 + 1 })
    void feedback(text)
  })
  const rec = cap.state === 'rec'
  const used = usedWords(said || cap.partial, things.map(x => x.word))

  const picker = (label: string, camera: boolean, primary: boolean) => (
    <label className={`relative flex cursor-pointer items-center justify-center rounded-2xl px-5 py-3.5 text-[15px] font-bold focus-within:outline-2 focus-within:outline-mint ${primary ? 'bg-gradient-to-l from-mint to-violet text-ink-950' : 'border border-white/10 bg-white/8'}`}>
      {label}
      <input type="file" accept="image/*" {...(camera ? { capture: 'environment' as const } : {})} className="absolute inset-0 cursor-pointer opacity-0" disabled={rec}
        onChange={e => { void choose(e.target.files?.[0]); e.target.value = '' }} />
    </label>
  )

  return (
    <Page title="دوربین کلمه" subtitle="اسم انگلیسی چیزهای دور و برت"
      action={<Button variant="soft" className="shrink-0 !px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      {!ai ? (
        <Card>
          <p className="leading-8">این تمرین برای دیدن عکس به هوش مصنوعی نیاز دارد. کلید رایگان Gemini کافی است.</p>
          <Button className="mt-4 w-full" onClick={() => nav.open({ kind: 'settings' })}>تنظیم هوش مصنوعی</Button>
        </Card>
      ) : !photo ? (
        <div className="space-y-4">
          <DeskArt />
          <Card className="leading-8">از میز، آشپزخانه یا خیابان عکس بگیر. کلمه‌ها روی عکس می‌آیند، هر کدام با جمله‌ای که در زندگی روزمره می‌گویند. بعد همان صحنه را یک دقیقه توصیف کن.</Card>
          <div className="grid grid-cols-2 gap-2">{picker('گرفتن عکس', true, true)}{picker('انتخاب از گالری', false, false)}</div>
          <p className="px-1 text-sm leading-7 text-amber">از بیمار، نسخه، مدارک و صورت آدم‌ها عکس نگیر. {gemini ? 'در نسخهٔ رایگان Gemini، گوگل می‌تواند از عکس برای بهتر کردن محصولاتش استفاده کند. ' : 'عکس برای سرویس هوش مصنوعی‌ات فرستاده می‌شود. '}خود اپ عکس را ذخیره نمی‌کند.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <Photo src={photo} things={things} sel={sel} busy={busy} used={talk ? used : []} onPick={k => { setSel(k); if (!rec) void speak(things[k].word) }} />
          {!busy && !things.length && <Button className="w-full" onClick={() => look(photo)}>دوباره بگرد</Button>}
          {t && !talk && (
            <>
              <motion.div key={t.word} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Card>
                  <div className="flex items-center justify-between gap-3">
                    <IconBtn label="شنیدن" onClick={() => speak(`${t.word}. ${t.sentence}`)}><SpeakerIcon className="h-5 w-5" /></IconBtn>
                    <div dir="ltr" className="min-w-0 flex-1 text-left"><p className="en text-2xl font-extrabold">{t.word}</p><p dir="rtl" className="text-left text-slate-300">{t.fa}</p></div>
                  </div>
                  <p dir="ltr" className="en mt-4 text-left text-lg font-semibold leading-8 text-mint">{t.sentence}</p>
                  {t.sentenceFa && <p className="mt-1 leading-7">{t.sentenceFa}</p>}
                  {t.noteFa && <p className="mt-2 text-sm leading-7 text-slate-400">{t.noteFa}</p>}
                  <Button variant="soft" className="mt-4 w-full" disabled={has(t)} onClick={() => save(t)}>{has(t) ? 'در کارت‌هایت هست' : 'افزودن به کارت‌ها'}</Button>
                </Card>
              </motion.div>
              {things.some(x => !has(x)) && <Button variant="ghost" className="w-full" onClick={() => { const n = things.filter(save).length; toast(`${faNum(n)} کارت اضافه شد`) }}>افزودن همهٔ کلمه‌ها</Button>}
              <Button className="w-full" onClick={() => setTalk(true)}>حالا صحنه را توصیف کن</Button>
            </>
          )}
          {talk && (
            <Card className="text-center">
              <p className="leading-7">هر چه می‌بینی بگو: چه هست، کجاست و برای چه استفاده می‌شود. سعی کن کلمه‌های روی عکس را به کار ببری.</p>
              <p className="mt-3 text-lg font-extrabold text-mint">{faNum(used.length)} از {faNum(things.length)} کلمه</p>
              <MicOrb size={88} active={rec} busy={cap.state === 'busy' || fbBusy} level={cap.level} onClick={rec ? cap.stop : cap.start}
                label={rec ? `${faNum(mmss(Math.max(0, TALK_SECS - cap.secs)))} مانده. زودتر تمام شد بزن.` : cap.state === 'busy' || fbBusy ? 'در حال بررسی' : said ? 'یک بار دیگر بگو' : 'شروع یک دقیقه'} />
              {(rec ? cap.partial : said) && <p dir="ltr" className="en mt-3 text-left leading-7 text-slate-300">{rec ? cap.partial : said}</p>}
              {said && !fb && !fbBusy && !rec && cap.state === 'idle' && <Button variant="soft" className="mt-3 w-full" onClick={() => feedback(said)}>گرفتن بازخورد</Button>}
            </Card>
          )}
          {talk && fb && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3" aria-live="polite">
              {fb.praiseFa && <Card className="leading-7">{fb.praiseFa}</Card>}
              {fb.errors.length > 0 && (
                <Card>
                  <p className="font-extrabold">این‌ها را درست کن</p>
                  <ul className="mt-3 space-y-4">{fb.errors.map(e => (
                    <li key={e.wrong}><p dir="ltr" className="en text-left text-slate-400 line-through decoration-coral/70">{e.wrong}</p><p dir="ltr" className="en text-left font-semibold text-mint">{e.right}</p><p className="mt-1 text-sm leading-6 text-slate-300">{e.whyFa}</p></li>))}
                  </ul>
                  <p className="mt-3 text-sm text-slate-400">به کارت‌های مرورت اضافه شد.</p>
                </Card>
              )}
              {fb.better && (
                <Card>
                  <div className="flex items-center justify-between"><p className="font-extrabold">همین حرف‌ها، طبیعی‌تر</p><IconBtn label="شنیدن" onClick={() => speak(fb.better)}><SpeakerIcon className="h-5 w-5" /></IconBtn></div>
                  <p dir="ltr" className="en mt-2 text-left leading-8">{fb.better}</p>
                </Card>
              )}
            </motion.div>
          )}
          <div className="grid grid-cols-2 gap-2">{picker('عکس تازه', true, false)}{picker('از گالری', false, false)}</div>
          {talk && !rec && <Button variant="ghost" className="w-full" onClick={() => setTalk(false)}>برگشت به کلمه‌ها</Button>}
        </div>
      )}
    </Page>
  )
}

/** The photo with a name tag on each thing. Tags that would cover each other are moved apart after they are measured. */
function Photo({ src, things, sel, busy, used, onPick }: { src: string; things: Thing[]; sel: number; busy: boolean; used: string[]; onPick: (k: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [pos, setPos] = useState<{ x: number; y: number }[]>([])
  useEffect(() => {
    if (!box.current) return
    const ro = new ResizeObserver(() => box.current && setSize({ w: box.current.clientWidth, h: box.current.clientHeight }))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  useLayoutEffect(() => {
    if (!box.current || !size.w) return
    const tags = [...box.current.querySelectorAll<HTMLElement>('[data-tag]')].map(e => ({ w: e.offsetWidth + 4, h: e.offsetHeight + 4 }))
    const placed: { x: number; y: number; w: number; h: number }[] = []
    const order = things.map((_, k) => k).sort((a, b) => things[a].y - things[b].y)
    const out: { x: number; y: number }[] = []
    for (const k of order) {
      const { w, h } = tags[k]
      const x = Math.min(Math.max((things[k].x / 100) * size.w, w / 2 + 4), size.w - w / 2 - 4)
      const want = Math.min(Math.max((things[k].y / 100) * size.h, h / 2 + 4), size.h - h / 2 - 4)
      const free = (y: number) => placed.every(p => Math.abs(p.x - x) >= (p.w + w) / 2 || Math.abs(p.y - y) >= (p.h + h) / 2)
      let y = want
      for (let d = 0; d < size.h; d += 6) {
        const c = [want + d, want - d].find(v => v >= h / 2 + 4 && v <= size.h - h / 2 - 4 && free(v))
        if (c !== undefined) { y = c; break }
      }
      placed.push({ x, y, w, h })
      out[k] = { x, y }
    }
    setPos(out)
  }, [things, size])
  return (
    <div ref={box} dir="ltr" className="relative mx-auto w-fit overflow-hidden rounded-3xl bg-ink-700">
      <img src={src} alt="عکس تو" className="block max-h-[70vh] max-w-full" />
      {busy && <div className="absolute inset-0 grid place-items-center bg-ink-950/60"><p dir="rtl" className="font-bold">دارم نگاه می‌کنم</p></div>}
      {things.map((t, k) => (
        <button key={t.word} data-tag aria-pressed={sel === k} onClick={() => onPick(k)}
          style={{ left: pos[k]?.x ?? 0, top: pos[k]?.y ?? 0, transform: 'translate(-50%,-50%)', visibility: pos[k] ? 'visible' : 'hidden' }}
          className={`en absolute min-h-9 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-bold shadow-lg ${used.includes(t.word) ? 'bg-mint text-ink-950' : sel === k ? 'bg-white text-ink-950' : 'bg-ink-950/85 text-white'}`}>
          {t.word}
        </button>
      ))}
    </div>
  )
}

const DeskArt = () => (
  <svg viewBox="0 0 320 170" className="block w-full rounded-3xl" role="img" aria-label="میزی با چراغ، لیوان و شارژر که اسم‌هایشان رویشان نوشته شده">
    <rect width="320" height="170" fill="#e8955a" /><path d="M94 36L24 126h150z" fill="#ffe39a" /><rect y="124" width="320" height="46" fill="#7d4236" /><path d="M0 124h320v7H0z" fill="#a85d49" />
    <path d="M60 124V66l34-26" stroke="#0a0f1e" strokeWidth="7" fill="none" strokeLinejoin="round" /><path d="M78 24l36 22-34 14z" fill="#fb7185" /><ellipse cx="60" cy="125" rx="24" ry="6" fill="#0a0f1e" />
    <path d="M146 78h48v40a8 8 0 0 1-8 8h-32a8 8 0 0 1-8-8z" fill="#0d9a77" /><path d="M180 78h14v40a8 8 0 0 1-8 8h-10z" fill="#0004" /><path d="M194 88q18 0 16 14t-18 12" stroke="#0d9a77" strokeWidth="7" fill="none" />
    <rect x="246" y="94" width="34" height="32" rx="6" fill="#fff" /><path d="M280 110q26 0 20-32t20-28" stroke="#fff" strokeWidth="5" fill="none" />
    {[['lamp', 34, 92], ['mug', 146, 90], ['charger', 224, 60]].map(([w, x, y]) => <g key={w} transform={`translate(${x} ${y})`}><rect width={String(w).length * 9 + 22} height="25" rx="8" fill="#0a0f1e" /><text x={(String(w).length * 9 + 22) / 2} y="17.500" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700" fontFamily="Inter Variable, sans-serif">{w}</text></g>)}
  </svg>
)
