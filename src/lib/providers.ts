import type { ProviderId } from './types'

export interface ProviderPreset {
  id: ProviderId
  nameFa: string
  baseUrl: string
  chatModel: string
  sttModel: string
  ttsModel: string
  reportModel?: string
  noteFa: string
  site?: string
}

// Presets only fill the form; every field stays editable, and "fetch models" lists what the key can use.
export const PROVIDERS: ProviderPreset[] = [
  {
    id: 'gemini',
    nameFa: 'Gemini گوگل (رایگان)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    // Free tier (Dec 2026): flash-lite 500 requests/day, flash only 20/day, so flash is kept for the once-per-session report.
    chatModel: 'gemini-3.5-flash-lite',
    reportModel: 'gemini-flash-latest',
    sttModel: 'gemini-transcribe-1',
    ttsModel: '',
    noteFa: 'رایگان و بدون کارت بانکی. با VPN (مثلاً سرور آمریکا یا آلمان) وارد aistudio.google.com شو، «Get API key» را بزن و کلید را اینجا بگذار. مکالمه زنده صوتی، تبدیل صدای تو به متن و گزارش جلسه همه با همین کلید کار می‌کند.',
    site: 'https://aistudio.google.com/apikey',
  },
  {
    id: 'groq',
    nameFa: 'Groq (رایگان)',
    baseUrl: 'https://api.groq.com/openai/v1',
    chatModel: 'openai/gpt-oss-120b',
    sttModel: 'whisper-large-v3-turbo',
    ttsModel: '',
    noteFa: 'رایگان و خیلی سریع. با VPN در console.groq.com ثبت‌نام کن و از بخش API Keys کلید بساز. Whisper آن برای تشخیص گفتار عالی است.',
    site: 'https://console.groq.com/keys',
  },
  {
    id: 'gisoo',
    nameFa: 'گیسو (پرداخت ریالی)',
    baseUrl: 'https://gisoo.pro/api/v1',
    chatModel: 'openai/gpt-4o-mini',
    sttModel: 'openai/whisper-1',
    ttsModel: 'openai/tts-1',
    noteFa: 'سرویس ایرانی سازگار با OpenAI، پرداخت با کارت بانکی ایرانی و بدون VPN.',
    site: 'https://gisoo.pro',
  },
  {
    id: 'avalai',
    nameFa: 'AvalAI (پرداخت ریالی)',
    baseUrl: 'https://api.avalai.ir/v1',
    chatModel: 'gpt-4o-mini',
    sttModel: 'whisper-1',
    ttsModel: 'tts-1',
    noteFa: 'سرویس ایرانی سازگار با OpenAI. آدرس را با داشبورد خودشان چک کن.',
    site: 'https://avalai.ir',
  },
  {
    id: 'openrouter',
    nameFa: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    chatModel: 'openai/gpt-4o-mini',
    sttModel: '',
    ttsModel: '',
    noteFa: 'صدها مدل با یک کلید. تبدیل صدا به متن ندارد، پس از تشخیص گفتار مرورگر استفاده می‌شود.',
    site: 'https://openrouter.ai',
  },
  {
    id: 'openai',
    nameFa: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    chatModel: 'gpt-4o-mini',
    sttModel: 'whisper-1',
    ttsModel: 'tts-1',
    noteFa: 'مستقیم از OpenAI. از ایران پشتیبانی نمی‌شود.',
    site: 'https://platform.openai.com',
  },
  {
    id: 'custom',
    nameFa: 'سرویس دلخواه',
    baseUrl: '',
    chatModel: '',
    sttModel: '',
    ttsModel: '',
    noteFa: 'هر سرویسی که API سازگار با OpenAI دارد.',
  },
]

export const GEMINI_LIVE_MODEL = 'gemini-4-live'

/** American (General American) Gemini voices that suit a tutor. */
export const GEMINI_VOICES: { id: string; fa: string }[] = [
  { id: 'Despina', fa: 'Despina · زن، معلم، آرام و شمرده' },
  { id: 'Callirrhoe', fa: 'Callirrhoe · زن، دوستانه و راحت' },
  { id: 'Aoede', fa: 'Aoede · زن، سبک و صمیمی' },
  { id: 'Sulafat', fa: 'Sulafat · زن، گرم' },
  { id: 'Kore', fa: 'Kore · زن، محکم و واضح' },
  { id: 'Achird', fa: 'Achird · مرد، دوستانه و گرم' },
  { id: 'Charon', fa: 'Charon · مرد، توضیح‌دهنده' },
  { id: 'Puck', fa: 'Puck · مرد، پرانرژی' },
]

export const presetOf = (id: ProviderId) => PROVIDERS.find(p => p.id === id) ?? PROVIDERS[0]
