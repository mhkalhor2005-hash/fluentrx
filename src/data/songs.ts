import type { Level } from '../lib/types'

/** A useful expression heard in the song. The example sentence is our own, not a lyric. */
export interface SongNote { en: string; fa: string; ex: string }

export interface Song {
  id: string
  title: string
  artist: string
  level: Level
  accent: 'us' | 'uk'
  /** What this song is good for, one line */
  whyFa: string
  /** Official YouTube uploads, best first. If one cannot be embedded, the next is tried. */
  yt: string[]
  notes: SongNote[]
  custom?: boolean
}

// Only facts about the songs live here. The recording is played by YouTube's own player and the lyrics are
// fetched on the learner's device: this repository is public, so neither may be committed.
export const SONGS: Song[] = [
  {
    id: 'count-on-me', title: 'Count on Me', artist: 'Bruno Mars', level: 'A2', accent: 'us', yt: ['6k8cpUkKK4c'],
    whyFa: 'دوستی، جمله‌های شرطی ساده با if و will',
    notes: [
      { en: 'count on someone', fa: 'روی کسی حساب کردن', ex: 'You can count on me to finish it on time.' },
      { en: 'find out', fa: 'فهمیدن، پی بردن', ex: 'I found out the exam was moved to Monday.' },
      { en: 'toss and turn', fa: 'از بی‌خوابی در تخت غلت زدن', ex: 'I was tossing and turning all night before the exam.' },
    ],
  },
  {
    id: 'let-it-be', title: 'Let It Be', artist: 'The Beatles', level: 'A2', accent: 'uk', yt: ['QDYfEBY9NM4'],
    whyFa: 'خیلی آرام و واضح، ساختار there will be',
    notes: [
      { en: 'let it be', fa: 'رهایش کن، بگذار همان‌طور باشد', ex: "You can't change it now, so let it be." },
      { en: 'times of trouble', fa: 'روزهای سخت', ex: 'Good friends help you in times of trouble.' },
      { en: 'there will be', fa: 'وجود خواهد داشت', ex: 'There will be a short break after the lecture.' },
    ],
  },
  {
    id: 'stand-by-me', title: 'Stand by Me', artist: 'Ben E. King', level: 'A2', accent: 'us', yt: ['pKtLNYNWbBw'],
    whyFa: 'خط‌های کوتاه، شرطی با as long as',
    notes: [
      { en: 'stand by someone', fa: 'پشت کسی ماندن، تنهایش نگذاشتن', ex: 'My family stood by me when I was sick.' },
      { en: 'as long as', fa: 'تا وقتی که، به شرطی که', ex: "You'll be fine as long as you take it with food." },
    ],
  },
  {
    id: 'wonderful-world', title: 'What a Wonderful World', artist: 'Louis Armstrong', level: 'A2', accent: 'us', yt: ['rBrd_3VMC3c'],
    whyFa: 'کند و توصیفی، رنگ‌ها و طبیعت',
    notes: [
      { en: 'What a ...!', fa: 'چه ...ی! (برای تحسین)', ex: 'What a beautiful day!' },
      { en: 'think to myself', fa: 'با خودم فکر کردن', ex: 'I thought to myself, “This is too easy.”' },
      { en: 'shake hands', fa: 'دست دادن', ex: 'We shook hands and introduced ourselves.' },
    ],
  },
  {
    id: 'yesterday', title: 'Yesterday', artist: 'The Beatles', level: 'A2', accent: 'uk', yt: ['NrgmdOz227I'],
    whyFa: 'گذشته ساده و used to',
    notes: [
      { en: 'used to be', fa: 'قبلاً بودن (و حالا نه)', ex: 'I used to be shy, but now I love speaking.' },
      { en: 'long for something', fa: 'دلتنگ یا مشتاق چیزی بودن', ex: 'After exams, I long for a quiet weekend.' },
      { en: 'hide away', fa: 'پنهان شدن، از همه دور شدن', ex: 'Sometimes I hide away in the library to study.' },
    ],
  },
  {
    id: 'imagine', title: 'Imagine', artist: 'John Lennon', level: 'A2', accent: 'uk', yt: ['YkgkThdzX-8'],
    whyFa: 'بسیار شمرده، واژه‌های ساده',
    notes: [
      { en: 'imagine (that) ...', fa: 'تصور کن که ...', ex: 'Imagine you are talking to a worried patient.' },
      { en: 'it is hard to + verb', fa: 'سخت است که ...', ex: "It isn't hard to learn ten words a day." },
      { en: 'someday', fa: 'یک روزی (در آینده)', ex: "Someday I'll work abroad." },
    ],
  },
  {
    id: 'country-roads', title: 'Take Me Home, Country Roads', artist: 'John Denver', level: 'A2', accent: 'us', yt: ['1vrEljMfXYo'],
    whyFa: 'تلفظ آمریکایی شفاف، حس تعلق و خاطره',
    notes: [
      { en: 'take me home', fa: 'مرا به خانه ببر', ex: 'Could you take me home after the party?' },
      { en: 'the place I belong', fa: 'جایی که به آن تعلق دارم', ex: 'This city feels like the place I belong.' },
      { en: 'should have been', fa: 'باید می‌بودم (ولی نبودم)', ex: 'I should have been at work an hour ago.' },
    ],
  },
  {
    id: 'perfect', title: 'Perfect', artist: 'Ed Sheeran', level: 'B1', accent: 'uk', yt: ['2Vv-BfVoq4g'],
    whyFa: 'روایت عاشقانه با گذشته ساده',
    notes: [
      { en: 'fall in love', fa: 'عاشق شدن', ex: 'They fell in love at university.' },
      { en: 'give up', fa: 'دست کشیدن، تسلیم شدن', ex: "Don't give up on your English." },
      { en: 'against all odds', fa: 'با وجود همه سختی‌ها', ex: 'Against all odds, she passed the exam.' },
      { en: 'deserve', fa: 'سزاوار بودن', ex: 'You deserve a break.' },
    ],
  },
  {
    id: 'let-her-go', title: 'Let Her Go', artist: 'Passenger', level: 'B1', accent: 'uk', yt: ['RBumgq5yVrA'],
    whyFa: 'تکرار ساختار only ... when، عالی برای جا افتادن',
    notes: [
      { en: 'let someone go', fa: 'رها کردن کسی، گذاشتن که برود', ex: 'It was hard to let her go.' },
      { en: 'only ... when ...', fa: 'فقط وقتی ... که ...', ex: 'You only notice your health when you lose it.' },
      { en: 'miss home', fa: 'دلتنگ خانه بودن', ex: 'I only miss home at night.' },
    ],
  },
  {
    id: 'im-yours', title: "I'm Yours", artist: 'Jason Mraz', level: 'B1', accent: 'us', yt: ['y_NnTs4_W5s', 'EkHTsc9PU2A'],
    whyFa: 'لحن محاوره‌ای آمریکایی و اتصال کلمه‌ها',
    notes: [
      { en: 'no need to + verb', fa: 'لازم نیست که ...', ex: "There's no need to worry about it." },
      { en: 'run out', fa: 'تمام شدن', ex: 'My phone battery is about to run out.' },
      { en: "it's my turn", fa: 'نوبت من است', ex: "It's my turn to ask a question." },
    ],
  },
  {
    id: 'a-thousand-years', title: 'A Thousand Years', artist: 'Christina Perri', level: 'B1', accent: 'us', yt: ['rtOvBOTyX00'],
    whyFa: 'آهسته و کشیده، حال کامل با for',
    notes: [
      { en: 'one step closer', fa: 'یک قدم نزدیک‌تر', ex: 'Every session brings you one step closer to band 7.' },
      { en: 'all along', fa: 'از همان اول، در تمام این مدت', ex: 'You were right all along.' },
      { en: 'take away', fa: 'گرفتن، از بین بردن', ex: 'Nothing can take away your progress.' },
    ],
  },
  {
    id: 'hey-there-delilah', title: 'Hey There Delilah', artist: "Plain White T's", level: 'B1', accent: 'us', yt: ['h_m-BjrxmgI'],
    whyFa: 'مثل یک نامه یا تلفن: انگلیسی روزمره واقعی',
    notes: [
      { en: "What's it like ...?", fa: '... چه‌جوری است؟', ex: "What's it like living in Boston?" },
      { en: 'pay the bills', fa: 'خرج زندگی را درآوردن', ex: "I love music, but it doesn't pay the bills." },
      { en: 'make fun of someone', fa: 'کسی را مسخره کردن', ex: 'Nobody will make fun of your accent.' },
    ],
  },
  {
    id: 'memories', title: 'Memories', artist: 'Maroon 5', level: 'B1', accent: 'us', yt: ['SlPhMPnQ58k'],
    whyFa: 'یادبود دوستان، عبارت‌های مهمانی و خاطره',
    notes: [
      { en: "here's to ...", fa: 'به سلامتی ...، به یاد ...', ex: "Here's to new beginnings!" },
      { en: 'wish you were here', fa: 'کاش اینجا بودی', ex: 'The view is amazing. Wish you were here!' },
      { en: 'go through something', fa: 'از سر گذراندن', ex: 'We have been through a lot together.' },
    ],
  },
  {
    id: 'fast-car', title: 'Fast Car', artist: 'Tracy Chapman', level: 'B1', accent: 'us', yt: ['JpscHOoGIqQ', 'AIOAlaACuv4'],
    whyFa: 'داستان زندگی و کار، حال کامل استمراری',
    notes: [
      { en: 'make a deal', fa: 'قرار و معامله کردن', ex: "Let's make a deal: you cook and I'll clean." },
      { en: 'start from zero', fa: 'از صفر شروع کردن', ex: 'I moved abroad and started from zero.' },
      { en: 'quit school', fa: 'ترک تحصیل کردن', ex: 'He quit school to support his family.' },
      { en: "I've been working at ...", fa: 'مدتی است در ... کار می‌کنم', ex: "I've been working at a pharmacy since May." },
    ],
  },
  {
    id: 'someone-like-you', title: 'Someone Like You', artist: 'Adele', level: 'B1', accent: 'uk', yt: ['hLQl3WQQoQ0'],
    whyFa: 'پر از اصطلاح‌های پرکاربرد مکالمه',
    notes: [
      { en: 'settle down', fa: 'سر و سامان گرفتن', ex: 'She wants to settle down in Canada.' },
      { en: 'out of the blue', fa: 'یکهو، بی‌خبر', ex: 'He called me out of the blue.' },
      { en: 'never mind', fa: 'بی‌خیال، مهم نیست', ex: "Never mind, I'll do it myself." },
      { en: 'wish someone the best', fa: 'برای کسی بهترین‌ها را آرزو کردن', ex: 'I wish you the best in your new job.' },
    ],
  },
  {
    id: 'viva-la-vida', title: 'Viva la Vida', artist: 'Coldplay', level: 'B2', accent: 'uk', yt: ['dvgZkm1xWPE'],
    whyFa: 'روایت گذشته با used to و واژه‌های غنی‌تر',
    notes: [
      { en: 'used to + verb', fa: 'قبلاً عادت داشتن یا انجام دادن', ex: 'I used to live near the sea.' },
      { en: 'roll the dice', fa: 'تاس انداختن؛ ریسک کردن', ex: "Let's roll the dice and apply." },
      { en: 'for some reason', fa: 'به دلیلی (که نمی‌دانم)', ex: "For some reason, the app won't open." },
    ],
  },
]
