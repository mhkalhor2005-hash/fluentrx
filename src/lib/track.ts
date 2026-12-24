import { STARTER } from '../data/deck'
import type { AppState, Checkpoint, Level, Placement, StoredCard, Track } from './types'

export const TRACKS: Record<Track, { fa: string; short: string; icon: string; sub: string; items: string[] }> = {
  ielts: {
    fa: 'مسیر آیلتس', short: 'آیلتس', icon: '🎓', sub: 'همه‌چیز در سطح و قالب آزمون آیلتس آکادمیک',
    items: ['ریدینگ بلند با سؤال‌های واقعیِ آزمون', 'لیسنینگ پارت ۱ تا ۴', 'رایتینگ تسک ۱ و ۲ با آموزش ساختار', 'گرامر و واژگان باند ۷', 'اسپیکینگ سه پارت و آزمون کامل'],
  },
  daily: {
    fa: 'روزمره و داروسازی', short: 'روزمره', icon: '🗽', sub: 'انگار همین حالا در آمریکا زندگی و کار می‌کنی',
    items: ['مکالمه در کافه، مطب، بانک و خانه', 'داروخانه: مشاوره، نسخه، تماس با پزشک', 'متن و صدای زندگی واقعی', 'پیام، ایمیل و گرامر گفتاری', 'آهنگ و صحنهٔ فیلم'],
  },
}

const IELTS_STARTERS = new Set(STARTER.filter(c => c.track === 'ielts').map(c => c.front))

/** Cards made before the split carry no track: tell from where they came. */
export const trackOf = (c: Pick<StoredCard, 'track' | 'source' | 'front'>): Track =>
  c.track ?? (c.source.startsWith('ielts') || (c.source === 'starter' && IELTS_STARTERS.has(c.front)) ? 'ielts' : 'daily')

export const modeTrack = (modeId: string): Track => (modeId.startsWith('ielts') ? 'ielts' : 'daily')
export const cpTrack = (c: Checkpoint): Track => c.track ?? 'ielts'

/** The level test that counts for a track. Without an IELTS test yet, the general one is the best guess. */
export const placementOf = (s: AppState, t: Track): Placement | undefined => (t === 'ielts' ? s.ieltsPlacement ?? s.placement : s.placement)

/** IELTS speaking band to CEFR, from the published IELTS-CEFR alignment. */
export const levelFromBand = (b: number): Level => (b >= 8.5 ? 'C2' : b >= 7 ? 'C1' : b >= 5.5 ? 'B2' : b >= 4 ? 'B1' : b >= 3 ? 'A2' : 'A1')
