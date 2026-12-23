import type { Level } from '../lib/types'
import type { Scene } from './scenes'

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
  /** Set when this is a film scene played in the same player */
  scene?: Scene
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
  {
    id: "yellow", title: "Yellow", artist: "Coldplay", level: 'B1', accent: 'uk', yt: ["yKNxeF4KMsY"],
    whyFa: "واژه‌های ساده و کشیده، حال و گذشته ساده",
    notes: [
      { en: "come along", fa: "پیدا شدن، سر رسیدن", ex: "A better job will come along." },
      { en: "Look at ...", fa: "نگاه کن به ...", ex: "Look at the sky tonight!" },
    ],
  },
  {
    id: "the-scientist", title: "The Scientist", artist: "Coldplay", level: 'B1', accent: 'uk', yt: ["RB-RcX5DS5A"],
    whyFa: "خیلی آرام، نقل قول و گذشته",
    notes: [
      { en: "go back to the start", fa: "به اول برگشتن", ex: "We lost the file, so we went back to the start." },
      { en: "tell someone your secrets", fa: "رازهایت را به کسی گفتن", ex: "She tells me all her secrets." },
    ],
  },
  {
    id: "fix-you", title: "Fix You", artist: "Coldplay", level: 'B1', accent: 'uk', yt: ["k4V3Mo61fJM"],
    whyFa: "همدردی کردن با جمله‌های ساده",
    notes: [
      { en: "try your best", fa: "تمام تلاشت را کردن", ex: "Just try your best in the exam." },
      { en: "in reverse", fa: "برعکس، دنده عقب", ex: "He drove down the street in reverse." },
    ],
  },
  {
    id: "hello", title: "Hello", artist: "Adele", level: 'B1', accent: 'uk', yt: ["YQHsXMglC9A"],
    whyFa: "مثل یک تماس تلفنی واقعی، پر از ساختار مؤدبانه",
    notes: [
      { en: "go over something", fa: "مرور یا بررسی کردن", ex: "Can we go over the plan again?" },
      { en: "It's no secret that ...", fa: "بر کسی پوشیده نیست که ...", ex: "It's no secret that speaking takes practice." },
    ],
  },
  {
    id: "thinking-out-loud", title: "Thinking Out Loud", artist: "Ed Sheeran", level: 'B1', accent: 'uk', yt: ["lp-EO5I60KA"],
    whyFa: "سؤال با will و حرف زدن درباره آینده",
    notes: [
      { en: "think out loud", fa: "بلند فکر کردن", ex: "Sorry, I'm just thinking out loud." },
      { en: "fall in love with", fa: "عاشق ... شدن", ex: "I fell in love with this city." },
    ],
  },
  {
    id: "photograph", title: "Photograph", artist: "Ed Sheeran", level: 'A2', accent: 'uk', yt: ["nSDgHBxUbVQ"],
    whyFa: "جمله‌های کوتاه، فعل ing دار به عنوان فاعل",
    notes: [
      { en: "keep something in ...", fa: "چیزی را در ... نگه داشتن", ex: "Keep the insulin in the fridge." },
      { en: "get hard", fa: "سخت شدن", ex: "When it gets hard, take a short break." },
    ],
  },
  {
    id: "just-the-way-you-are", title: "Just the Way You Are", artist: "Bruno Mars", level: 'A2', accent: 'us', yt: ["LjhCEhWiKXk"],
    whyFa: "تعریف کردن از کسی، حال ساده",
    notes: [
      { en: "the way you are", fa: "همان‌طور که هستی", ex: "Your friends like you the way you are." },
      { en: "without trying", fa: "بدون تلاش", ex: "She makes people laugh without trying." },
    ],
  },
  {
    id: "when-i-was-your-man", title: "When I Was Your Man", artist: "Bruno Mars", level: 'B1', accent: 'us', yt: ["ekzHIouo8Q4"],
    whyFa: "بهترین تمرین should have، واضح و آرام",
    notes: [
      { en: "hold your hand", fa: "دستت را گرفتن", ex: "Hold my hand when we cross the street." },
      { en: "have the chance", fa: "فرصت داشتن", ex: "I'll visit you when I have the chance." },
    ],
  },
  {
    id: "all-of-me", title: "All of Me", artist: "John Legend", level: 'B1', accent: 'us', yt: ["450p7goxZqg"],
    whyFa: "پیانو و صدای واضح آمریکایی، تضادها",
    notes: [
      { en: "out of your mind", fa: "دیوانه، از عقل خارج", ex: "You must be out of your mind to swim in January." },
      { en: "my head is spinning", fa: "سرم گیج می‌رود", ex: "I've read so much that my head is spinning." },
    ],
  },
  {
    id: "i-want-it-that-way", title: "I Want It That Way", artist: "Backstreet Boys", level: 'A2', accent: 'us', yt: ["4fndeDfaWCg"],
    whyFa: "خط‌های کوتاه و تکراری، راحت برای هم‌خوانی",
    notes: [
      { en: "that way", fa: "آن‌طوری", ex: "Don't talk to me that way." },
      { en: "fall apart", fa: "از هم پاشیدن", ex: "My old shoes are falling apart." },
    ],
  },
  {
    id: "my-heart-will-go-on", title: "My Heart Will Go On", artist: "Céline Dion", level: 'A2', accent: 'us', yt: ["mNsm2P0l_7Y"],
    whyFa: "آهسته و شمرده، آهنگ فیلم تایتانیک",
    notes: [
      { en: "go on", fa: "ادامه دادن یا داشتن", ex: "Life goes on." },
      { en: "let go", fa: "رها کردن", ex: "Hold the rope and never let go." },
    ],
  },
  {
    id: "eternal-flame", title: "Eternal Flame", artist: "The Bangles", level: 'A2', accent: 'us', yt: ["PSoOFn3wQV4"],
    whyFa: "سؤال‌های ساده حال، خیلی آرام",
    notes: [
      { en: "close your eyes", fa: "چشم‌هایت را ببند", ex: "Close your eyes and take a deep breath." },
      { en: "ease the pain", fa: "درد را کم کردن", ex: "This tablet will ease the pain." },
    ],
  },
  {
    id: "hey-jude", title: "Hey Jude", artist: "The Beatles", level: 'A2', accent: 'uk', yt: ["A_MjCqQoLLA"],
    whyFa: "جمله‌های امری و دلگرمی دادن",
    notes: [
      { en: "make it better", fa: "بهترش کردن", ex: "A short walk always makes it better." },
      { en: "let someone down", fa: "کسی را ناامید کردن", ex: "I won't let you down." },
    ],
  },
  {
    id: "here-comes-the-sun", title: "Here Comes the Sun", artist: "The Beatles", level: 'A2', accent: 'uk', yt: ["KQetemT1sWc"],
    whyFa: "کوتاه و شاد، حال کامل درباره گذر زمان",
    notes: [
      { en: "it's all right", fa: "مشکلی نیست، خوب است", ex: "Don't worry, it's all right." },
      { en: "it feels like ...", fa: "انگار ...", ex: "It feels like spring today." },
    ],
  },
  {
    id: "sound-of-silence", title: "The Sound of Silence", artist: "Simon & Garfunkel", level: 'B2', accent: 'us', yt: ["4fWyzwo1xg0"],
    whyFa: "شمرده ولی شاعرانه، واژه‌های غنی",
    notes: [
      { en: "take my advice", fa: "به حرفم گوش کن", ex: "Take my advice and start early." },
      { en: "within", fa: "درونِ، در عرضِ", ex: "Please reply within two days." },
    ],
  },
  {
    id: "every-breath-you-take", title: "Every Breath You Take", artist: "The Police", level: 'A2', accent: 'uk', yt: ["OMOGaugKpzs"],
    whyFa: "یک الگوی تکراری: every ... you ...",
    notes: [
      { en: "take a breath", fa: "نفس کشیدن", ex: "Stop and take a breath." },
      { en: "make a move", fa: "حرکت کردن، اقدام کردن", ex: "Let's make a move before it gets dark." },
    ],
  },
  {
    id: "nothing-else-matters", title: "Nothing Else Matters", artist: "Metallica", level: 'B1', accent: 'us', yt: ["tAGnKpE4NCI"],
    whyFa: "آهسته، ساختارهای nothing و never",
    notes: [
      { en: "no matter how far", fa: "هر چقدر هم دور", ex: "No matter how far you are, we can talk." },
      { en: "nothing else", fa: "هیچ چیز دیگر", ex: "I had coffee and nothing else." },
    ],
  },
  {
    id: "everybody-hurts", title: "Everybody Hurts", artist: "R.E.M.", level: 'A2', accent: 'us', yt: ["5rOiW_xY-kc"],
    whyFa: "بسیار کند، همدردی با جمله‌های کوتاه",
    notes: [
      { en: "hold on", fa: "طاقت بیاور؛ صبر کن", ex: "Hold on, help is coming." },
      { en: "on your own", fa: "تنها، به‌تنهایی", ex: "I live on my own." },
    ],
  },
  {
    id: "i-will-always-love-you", title: "I Will Always Love You", artist: "Whitney Houston", level: 'B1', accent: 'us', yt: ["3JWTaaS7LdU"],
    whyFa: "کشیده و واضح، شرطی و آرزو",
    notes: [
      { en: "in the way", fa: "سر راه، مزاحم", ex: "Your bag is in the way." },
      { en: "think of someone", fa: "به یاد کسی بودن", ex: "I think of you every day." },
    ],
  },
  {
    id: "dont-know-why", title: "Don't Know Why", artist: "Norah Jones", level: 'B1', accent: 'us', yt: ["tO4dxvguQDk"],
    whyFa: "آرام و محاوره‌ای، سؤال غیرمستقیم و wish",
    notes: [
      { en: "break of day", fa: "سپیده‌دم", ex: "We left at the break of day." },
      { en: "on my mind", fa: "توی ذهنم، در فکرم", ex: "The exam is always on my mind." },
    ],
  },
  {
    id: "bad-day", title: "Bad Day", artist: "Daniel Powter", level: 'B1', accent: 'us', yt: ["gH476CxJxfg"],
    whyFa: "انگلیسی روزمره درباره یک روز بد",
    notes: [
      { en: "fake a smile", fa: "لبخند الکی زدن", ex: "You don't have to fake a smile." },
      { en: "to go", fa: "بیرون‌بر", ex: "One coffee to go, please." },
    ],
  },
  {
    id: "love-story", title: "Love Story", artist: "Taylor Swift", level: 'B1', accent: 'us', yt: ["8xg3vE8Ie_E"],
    whyFa: "یک داستان کامل با گذشته ساده",
    notes: [
      { en: "say yes", fa: "بله گفتن، قبول کردن", ex: "I asked for a day off and my boss said yes." },
      { en: "get tired of", fa: "از ... خسته شدن", ex: "I never get tired of this song." },
    ],
  },
  {
    id: "you-belong-with-me", title: "You Belong with Me", artist: "Taylor Swift", level: 'B1', accent: 'us', yt: ["VuNIsY6JdUw"],
    whyFa: "مکالمه نوجوان‌های آمریکایی، حال ساده",
    notes: [
      { en: "get your humor", fa: "شوخی‌ات را فهمیدن", ex: "He doesn't get my humor." },
      { en: "all this time", fa: "در تمام این مدت", ex: "You were here all this time?" },
    ],
  },
  {
    id: "firework", title: "Firework", artist: "Katy Perry", level: 'B1', accent: 'us', yt: ["QGJuMBdaqIw"],
    whyFa: "انگیزشی، سؤال با Do you ever",
    notes: [
      { en: "start again", fa: "دوباره شروع کردن", ex: "If you make a mistake, just start again." },
      { en: "there is a chance", fa: "احتمالش هست", ex: "There is a chance of rain today." },
    ],
  },
  {
    id: "happy", title: "Happy", artist: "Pharrell Williams", level: 'B1', accent: 'us', yt: ["ZbZSe6N_BXs"],
    whyFa: "پرانرژی، might و about to",
    notes: [
      { en: "bring someone down", fa: "حال کسی را گرفتن", ex: "Don't let bad news bring you down." },
      { en: "clap along", fa: "همراه بقیه دست زدن", ex: "Everybody clapped along to the song." },
    ],
  },
  {
    id: "counting-stars", title: "Counting Stars", artist: "OneRepublic", level: 'B2', accent: 'us', yt: ["hT_nvWreIhg"],
    whyFa: "سریع‌تر، برای تمرین شنیدن گفتار تند",
    notes: [
      { en: "lose sleep", fa: "بی‌خواب شدن، نگران بودن", ex: "Don't lose sleep over one bad grade." },
      { en: "lately", fa: "این اواخر", ex: "Have you seen her lately?" },
    ],
  },
  {
    id: "demons", title: "Demons", artist: "Imagine Dragons", level: 'B1', accent: 'us', yt: ["mWRsgZuwf_8"],
    whyFa: "واضح و پرتکرار، wanna و no matter what",
    notes: [
      { en: "hide the truth", fa: "حقیقت را پنهان کردن", ex: "You can't hide the truth forever." },
      { en: "let someone down", fa: "کسی را ناامید کردن", ex: "I don't want to let my parents down." },
    ],
  },
  {
    id: "someone-you-loved", title: "Someone You Loved", artist: "Lewis Capaldi", level: 'B1', accent: 'uk', yt: ["zABLecsR5UE"],
    whyFa: "آهسته، فرق get used to با used to",
    notes: [
      { en: "let my guard down", fa: "گارد را پایین آوردن، اعتماد کردن", ex: "I let my guard down and told him everything." },
      { en: "get used to", fa: "عادت کردن به", ex: "You'll get used to the accent." },
    ],
  },
  {
    id: "how-to-save-a-life", title: "How to Save a Life", artist: "The Fray", level: 'B2', accent: 'us', yt: ["cjVQ36NhbMk"],
    whyFa: "روایت یک گفت‌وگوی سخت، شرطی نوع سوم",
    notes: [
      { en: "stay up", fa: "بیدار ماندن", ex: "I stayed up late to study." },
      { en: "go wrong", fa: "اشتباه شدن، خراب شدن", ex: "What went wrong with the experiment?" },
    ],
  },
  {
    id: "flowers", title: "Flowers", artist: "Miley Cyrus", level: 'A2', accent: 'us', yt: ["G7KNmW9a75Y"],
    whyFa: "امروزی و ساده، can و ضمیر بازتابی",
    notes: [
      { en: "for hours", fa: "ساعت‌ها", ex: "We talked for hours." },
      { en: "hold my own hand", fa: "دست خودم را گرفتن", ex: "She held her own hand to stay calm." },
    ],
  },
  {
    id: "it-must-have-been-love", title: "It Must Have Been Love", artist: "Roxette", level: 'B1', accent: 'us', yt: ["k2C5TjS2sh4"],
    whyFa: "بهترین آهنگ برای must have been",
    notes: [
      { en: "it's over", fa: "تمام شد", ex: "Finally, it's over!" },
      { en: "lose something", fa: "از دست دادن", ex: "I lost my notes yesterday." },
    ],
  },
  {
    id: "heal-the-world", title: "Heal the World", artist: "Michael Jackson", level: 'A2', accent: 'us', yt: ["BWf-eARnf6U"],
    whyFa: "واژه‌های ساده و پیام مثبت",
    notes: [
      { en: "a better place", fa: "جای بهتر", ex: "Trees make the city a better place." },
      { en: "care for", fa: "اهمیت دادن به، مراقبت کردن", ex: "She cares for her grandmother." },
    ],
  },
  {
    id: "complicated", title: "Complicated", artist: "Avril Lavigne", level: 'B1', accent: 'us', yt: ["5NPBIwQyPWE"],
    whyFa: "آمریکای شمالی محاوره‌ای و تند (خواننده کانادایی)",
    notes: [
      { en: "chill out", fa: "آرام باش", ex: "Chill out, we have plenty of time." },
      { en: "act like", fa: "ادای ... را درآوردن", ex: "Stop acting like you don't care." },
    ],
  },
  {
    id: "stronger", title: "Stronger (What Doesn't Kill You)", artist: "Kelly Clarkson", level: 'B1', accent: 'us', yt: ["Xn676-fLq7I"],
    whyFa: "پرانرژی، فرق alone و lonely",
    notes: [
      { en: "stand tall", fa: "سربلند و محکم ایستادن", ex: "Stand tall and speak slowly." },
      { en: "get the best of someone", fa: "بر کسی غلبه کردن", ex: "Don't let stress get the best of you." },
    ],
  },
]
