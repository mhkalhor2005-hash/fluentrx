import { useEffect, useRef, useState } from 'react'
import { Button, Card, Page, Pill, faNum, toast } from '../components/ui'
import { GEMINI_LIVE_MODEL, GEMINI_VOICES, PROVIDERS, presetOf } from '../lib/providers'
import { aiErrorFa, chat, listModels } from '../lib/ai'
import { getState, setState, useApp } from '../lib/store'
import { browserSttSupported, speak, usVoices } from '../lib/speech'
import type { ProviderId, Settings as S } from '../lib/types'
import { useNav } from '../nav'

const Field = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-bold text-slate-300">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs leading-5 text-slate-500">{hint}</span>}
  </label>
)
const inputCls = 'en w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left outline-none focus:border-mint/50'

export default function Settings() {
  const nav = useNav()
  const saved = useApp(s => s.settings)
  const profile = useApp(s => s.profile)
  const [f, setF] = useState<S>(saved)
  const [models, setModels] = useState<string[]>([])
  const [busy, setBusy] = useState<'' | 'models' | 'test'>('')
  const [voices, setVoices] = useState(usVoices())
  useEffect(() => { const t = setTimeout(() => setVoices(usVoices()), 600); return () => clearTimeout(t) }, [])
  const set = <K extends keyof S>(k: K, v: S[K]) => setF(x => ({ ...x, [k]: v }))

  const pickProvider = (id: ProviderId) => {
    const p = presetOf(id)
    setF(x => ({ ...x, provider: id, baseUrl: p.baseUrl || x.baseUrl, chatModel: p.chatModel, sttModel: p.sttModel, ttsModel: p.ttsModel, reportModel: p.reportModel ?? '' }))
    setModels([])
  }
  // Pasted keys often carry a space or line break, which makes every request fail.
  const clean = (x: S): S => ({ ...x, apiKey: x.apiKey.trim(), groqKey: x.groqKey.trim(), baseUrl: x.baseUrl.trim() })
  const save = (close = true) => { setState(s => { s.settings = clean(f) }); toast('ذخیره شد'); if (close) nav.close() }
  // Leaving with "بستن" or the phone's back button keeps what was typed (a pasted key used to be lost without "ذخیره").
  const latest = useRef(f)
  latest.current = f
  useEffect(() => () => {
    const x = clean(latest.current)
    if (JSON.stringify(x) !== JSON.stringify(getState().settings)) setState(s => { s.settings = x })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const fetchModels = async () => {
    setBusy('models')
    try {
      const m = await listModels(f.baseUrl, f.apiKey)
      setModels(m)
      const best = !m.length || m.includes(f.chatModel) ? '' : pickChatModel(m)
      if (best) set('chatModel', best)
      toast(`${faNum(m.length)} مدل پیدا شد` + (best ? ` · ${best}` : ''))
    } catch (e) { toast(aiErrorFa(e)) } finally { setBusy('') }
  }
  const test = async () => {
    setBusy('test')
    setState(s => { s.settings = clean(f) })
    try { const r = await chat([{ role: 'user', content: 'Say "ready" in one word.' }], { maxTokens: 10 }); toast('اتصال برقرار است ✓ ' + r.slice(0, 20)) } catch (e) { toast(aiErrorFa(e)) } finally { setBusy('') }
  }
  const preset = presetOf(f.provider)

  return (
    <Page title="تنظیمات" action={<Button variant="soft" className="!px-4 !py-2.5 text-sm" onClick={() => nav.close()}>بستن</Button>}>
      <div className="space-y-4">
        <Card className="space-y-3 border-mint/30 bg-mint/[0.06]">
          <p className="font-extrabold">راه‌اندازی رایگان در ۳ دقیقه</p>
          <ol className="list-inside list-decimal space-y-1.5 text-sm leading-7 text-slate-300">
            <li>VPN را روشن کن (سرور آمریکا، آلمان یا هلند).</li>
            <li>با حساب گوگل وارد <a className="en text-mint" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com/apikey</a> شو و دکمه <span className="en">Create API key</span> را بزن.</li>
            <li>پایین «Gemini گوگل» را انتخاب کن، کلید را بچسبان، «تست اتصال» و بعد «ذخیره».</li>
            <li>اختیاری: از <a className="en text-mint" href="https://console.groq.com/keys" target="_blank" rel="noreferrer">console.groq.com/keys</a> یک کلید رایگان Groq بگیر و در کادر «تشخیص گفتار» بگذار. برای تمرین‌های غیرزنده، Whisper آن هم لهجه فارسی‌زبان‌ها را دقیق می‌فهمد.</li>
          </ol>
          <p className="text-xs leading-6 text-slate-500">هر دو بدون کارت بانکی هستند. مکالمه زنده Gemini سقف روزانه ندارد؛ مدل گفتگوی متنی (flash-lite) روزی ۵۰۰ درخواست و تبدیل گفتار به متن روزی ۳۰۰ بار رایگان است.</p>
        </Card>
        <Card className="space-y-4">
          <p className="font-extrabold">سرویس هوش مصنوعی</p>
          <div className="grid grid-cols-2 gap-2">
            {PROVIDERS.map(p => (
              <button key={p.id} onClick={() => pickProvider(p.id)}
                className={`rounded-2xl border px-3 py-3 text-sm font-bold ${f.provider === p.id ? 'border-mint bg-mint/12 text-mint' : 'border-white/10 bg-white/5'}`}>{p.nameFa}</button>
            ))}
          </div>
          <p className="text-xs leading-6 text-slate-400">{preset.noteFa} {preset.site && <a className="text-mint" href={preset.site} target="_blank" rel="noreferrer">سایت سرویس ↗</a>}</p>
          <Field label="آدرس API (Base URL)"><input dir="ltr" className={inputCls} value={f.baseUrl} onChange={e => set('baseUrl', e.target.value)} placeholder="https://.../v1" /></Field>
          <Field label="کلید API" hint="کلید فقط روی همین دستگاه ذخیره می‌شود و مستقیم به همان سرویس فرستاده می‌شود."><input dir="ltr" type="password" className={inputCls} value={f.apiKey} onChange={e => set('apiKey', e.target.value)} placeholder="sk-..." /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="soft" onClick={fetchModels} disabled={!f.apiKey || busy !== ''}>{busy === 'models' ? '...' : 'دریافت مدل‌ها'}</Button>
            <Button variant="soft" onClick={test} disabled={!f.apiKey || busy !== ''}>{busy === 'test' ? '...' : 'تست اتصال'}</Button>
          </div>
          <datalist id="models">{models.map(m => <option key={m} value={m} />)}</datalist>
          <Field label="مدل گفتگو" hint="مدل سریع و ارزان کافی است (مثلاً gpt-4o-mini یا gemini-flash). برای گزارش دقیق‌تر یک مدل قوی‌تر هم جواب می‌دهد.">
            <input dir="ltr" list="models" className={inputCls} value={f.chatModel} onChange={e => set('chatModel', e.target.value)} />
          </Field>
          <Field label="مدل تبدیل گفتار به متن (اختیاری)" hint="مثل whisper-1. اگر خالی باشد از تشخیص گفتار مرورگر استفاده می‌شود.">
            <input dir="ltr" list="models" className={inputCls} value={f.sttModel} onChange={e => set('sttModel', e.target.value)} />
          </Field>
        </Card>

        {f.provider === 'gemini' && (
          <Card className="space-y-4 border-violet/30 bg-violet/[0.06]">
            <p className="font-extrabold">مکالمه زنده صوتی با Gemini <Pill tone="violet">رایگان</Pill></p>
            <p className="text-xs leading-6 text-slate-400">Emma با صدای طبیعی آمریکایی و بدون مکث جواب می‌دهد و می‌توانی وسط حرفش بپری، مثل تماس تلفنی. در نسخه رایگان سقف روزانه ندارد. هدفون بهتر است تا صدای Emma دوباره به میکروفون نرود.</p>
            <Toggle on={f.liveVoice} onChange={v => set('liveVoice', v)} label="مکالمه زنده (Gemini Live)" />
            {f.liveVoice && (
              <>
                <Toggle on={f.liveCoach !== false} onChange={v => set('liveCoach', v)} label="مربی حین گپ آزاد" />
                <p className="-mt-2 text-xs leading-6 text-slate-400">در گپ آزاد، Emma همان وسط گفتگو اشتباه‌های گرامری، کلمه‌هایی که بد تلفظ کردی و جمله‌های طبیعی‌تر و روزمره را می‌گوید و روی صفحه نشان می‌دهد.</p>
                <Field label="صدای Emma">
                  <select dir="ltr" className={inputCls} value={f.geminiVoice} onChange={e => set('geminiVoice', e.target.value)}>
                    {GEMINI_VOICES.map(v => <option key={v.id} value={v.id}>{v.fa}</option>)}
                  </select>
                </Field>
                <Field label="مدل زنده" hint={`پیش‌فرض ${GEMINI_LIVE_MODEL}`}>
                  <input dir="ltr" list="models" className={inputCls} value={f.liveModel} onChange={e => set('liveModel', e.target.value)} />
                </Field>
              </>
            )}
            <Field label="مدل گزارش جلسه" hint="مدل قوی‌تر فقط برای گزارش آخر جلسه (در نسخه رایگان ۲۰ بار در روز). اگر تمام شود، خودکار از مدل گفتگو استفاده می‌شود.">
              <input dir="ltr" list="models" className={inputCls} value={f.reportModel} onChange={e => set('reportModel', e.target.value)} />
            </Field>
          </Card>
        )}

        <Card className="space-y-4">
          <p className="font-extrabold">تشخیص گفتار</p>
          <Field label="کلید Groq برای Whisper (رایگان، اختیاری)" hint="اگر بگذاری، صدای تو با whisper-large-v3-turbo به متن تبدیل می‌شود؛ دقیق و سریع، تا ۲۰۰۰ بار در روز رایگان.">
            <input dir="ltr" type="password" className={inputCls} value={f.groqKey} onChange={e => set('groqKey', e.target.value)} placeholder="gsk_..." />
          </Field>
          <Toggle on={f.preferAiStt} onChange={v => set('preferAiStt', v)} label="تشخیص گفتار با هوش مصنوعی" hint={browserSttSupported() ? 'پیشنهاد: روشن، اگر کلید Groq یا Gemini داری. خطاهای تو را همان‌طور که گفتی ثبت می‌کند، ولی تشخیص مرورگر گاهی جمله را «درست» حدس می‌زند و خطا پنهان می‌ماند.' : 'این مرورگر تشخیص گفتار ندارد؛ این گزینه لازم است.'} />
        </Card>

        <Card className="space-y-4">
          <p className="font-extrabold">صدای طبیعی‌تر معلم (اختیاری)</p>
          <p className="text-xs leading-6 text-slate-500">برای مکالمه با Gemini، «مکالمه زنده» بالا همین کار را رایگان می‌کند. این بخش برای سرویس‌های پولی مثل OpenAI یا گیسو است. بدون آن، صدای آمریکایی خود گوشی استفاده می‌شود که در اندروید (Google US English) و آیفون (Samantha/Ava) خوب است.</p>
          <Field label="مدل صدای معلم (اختیاری)" hint="مثل tts-1. صدای طبیعی‌تر از صدای مرورگر.">
            <input dir="ltr" list="models" className={inputCls} value={f.ttsModel} onChange={e => set('ttsModel', e.target.value)} />
          </Field>
          <Toggle on={f.useAiVoice} onChange={v => set('useAiVoice', v)} label="صدای هوش مصنوعی برای معلم" />
          {f.useAiVoice && (
            <Field label="صدا"><select dir="ltr" className={inputCls} value={f.ttsVoice} onChange={e => set('ttsVoice', e.target.value)}>
              {['alloy', 'nova', 'shimmer', 'echo', 'fable', 'onyx', 'sage', 'coral'].map(v => <option key={v}>{v}</option>)}
            </select></Field>
          )}
        </Card>

        <Card className="space-y-4">
          <p className="font-extrabold">صدای مرورگر (آمریکایی)</p>
          <Field label="صدا" hint={voices.length ? `${faNum(voices.length)} صدای en-US روی این دستگاه` : 'صدای آمریکایی پیدا نشد؛ از تنظیمات سیستم صدای انگلیسی نصب کن.'}>
            <select dir="ltr" className={inputCls} value={f.voiceName} onChange={e => set('voiceName', e.target.value)}>
              <option value="">خودکار (بهترین)</option>
              {voices.map(v => <option key={v.name} value={v.name}>{v.name}</option>)}
            </select>
          </Field>
          <Field label={`سرعت گفتار: ${faNum(f.speechRate)}×`}>
            <input type="range" min={0.7} max={1.2} step={0.05} value={f.speechRate} onChange={e => set('speechRate', +e.target.value)} className="w-full accent-[#34d399]" />
          </Field>
          <Button variant="soft" onClick={() => { setState(s => { s.settings = f }); speak("Hi! I'm Emma, your English tutor. Shall we get started?") }}>امتحان صدا</Button>
        </Card>

        {profile && (
          <Card className="space-y-4">
            <p className="font-extrabold">پروفایل</p>
            <Field label="اسم"><input dir="ltr" className={inputCls} defaultValue={profile.name} onBlur={e => setState(s => { s.profile!.name = e.target.value })} /></Field>
            <div className="flex flex-wrap gap-2">
              {[6, 6.5, 7, 7.5, 8].map(b => (
                <button key={b} onClick={() => setState(s => { s.profile!.goalBand = b })} className={`rounded-xl border px-3 py-2 text-sm font-bold ${profile.goalBand === b ? 'border-mint text-mint' : 'border-white/10'}`}>هدف {faNum(b)}</button>
              ))}
            </div>
            <div className="flex gap-2">
              {([15, 25, 40] as const).map(m => (
                <button key={m} onClick={() => setState(s => { s.profile!.dailyMinutes = m })} className={`flex-1 rounded-xl border px-3 py-2 text-sm font-bold ${profile.dailyMinutes === m ? 'border-mint text-mint' : 'border-white/10'}`}>{faNum(m)} دقیقه</button>
              ))}
            </div>
          </Card>
        )}

        <Card>
          <p className="font-extrabold">نصب روی گوشی</p>
          <p className="mt-2 text-sm leading-7 text-slate-300">
            <Pill tone="sky">اندروید</Pill> در Chrome منوی ⋮ ← «Install app» یا «Add to Home screen».<br />
            <Pill tone="slate">آیفون</Pill> در Safari دکمه Share ← «Add to Home Screen».
          </p>
        </Card>

        <Button className="w-full" onClick={() => save()}>ذخیره</Button>
      </div>
    </Page>
  )
}

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-3 text-right">
      <span>
        <span className="block text-sm font-bold text-slate-200">{label}</span>
        {hint && <span className="mt-0.5 block text-xs leading-5 text-slate-500">{hint}</span>}
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? 'bg-mint' : 'bg-white/15'}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-1' : 'left-6'}`} />
      </span>
    </button>
  )
}

function pickChatModel(ids: string[]) {
  const ok = ids.filter(id => !/tts|audio|image|embed|vision|live|whisper|guard|aqa|imagen|veo|lyria|robotics|computer/i.test(id))
  const prefs = [/^gemini-flash-latest$/, /^gemini-[\d.]+-flash$/, /gpt-oss-120b/, /gpt-4o-mini$/, /flash/, /mini/]
  for (const re of prefs) {
    const hits = ok.filter(id => re.test(id)).sort().reverse()
    if (hits.length) return hits[0]
  }
  return ok[0] ?? ''
}
