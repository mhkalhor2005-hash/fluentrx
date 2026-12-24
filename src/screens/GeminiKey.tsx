import { useState } from 'react'
import { Button } from '../components/ui'
import { aiErrorFa, listModels } from '../lib/ai'
import { presetOf } from '../lib/providers'
import { saveGeminiKey } from '../lib/store'

/** Paste the key where it is missing. Accepts the bare key or the setup link that ends in #gemini=KEY. */
export default function GeminiKey({ onSaved }: { onSaved: () => void }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const p = presetOf('gemini')
  const save = async () => {
    const key = (/gemini=([\w.-]+)/.exec(text)?.[1] ?? text).trim()
    if (!/^[\w.-]{20,}$/.test(key)) { setErr('این متن شبیه کلید نیست. کلید را کامل کپی کن و دوباره بچسبان.'); return }
    setBusy(true); setErr(null)
    try {
      await listModels(p.baseUrl, key)
      saveGeminiKey(key)
      onSaved()
    } catch (e) { setErr(aiErrorFa(e)) }
    setBusy(false)
  }
  return (
    <form className="space-y-4 pb-2 text-sm leading-7 text-slate-300" onSubmit={e => { e.preventDefault(); void save() }}>
      <ol className="list-[persian] space-y-1 pr-5">
        <li>با VPN روشن <a className="font-bold text-mint" href={p.site} target="_blank" rel="noreferrer">صفحهٔ کلیدهای گوگل ↗</a> را باز کن.</li>
        <li>کلیدت را کپی کن. اگر کلیدی نداری، یکی بساز؛ رایگان است.</li>
        <li>اینجا بچسبان.</li>
      </ol>
      <input dir="ltr" aria-label="کلید Gemini" value={text} onChange={e => setText(e.target.value)} placeholder="AIza…" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-base outline-none focus:border-mint/50" />
      {err && <p role="alert" className="text-coral">{err}</p>}
      <Button type="submit" className="w-full" disabled={busy || !text.trim()}>{busy ? 'در حال امتحان کلید…' : 'ذخیره و ترجمه'}</Button>
      <p className="text-xs leading-6 text-slate-400">کلید فقط روی همین دستگاه می‌ماند و همهٔ بخش‌های اپ از آن استفاده می‌کنند.</p>
    </form>
  )
}
