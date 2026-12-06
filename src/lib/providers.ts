import type { ProviderId } from './types'

export interface ProviderPreset {
  id: ProviderId
  nameFa: string
  baseUrl: string
  chatModel: string
  sttModel: string
  ttsModel: string
  noteFa: string
  site?: string
}

// Presets only fill the form; every field stays editable, and "fetch models" lists what the key can use.
export const PROVIDERS: ProviderPreset[] = [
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

export const presetOf = (id: ProviderId) => PROVIDERS.find(p => p.id === id) ?? PROVIDERS[0]
