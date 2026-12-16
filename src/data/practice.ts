// Original IELTS-style long-turn cue cards (Part 2 format: topic + 3 prompts + an "and explain ..." line that fits the topic,
// as on real cards: a past event asks how you felt, a wish asks why).
export const CUES: { topic: string; points: string[]; explain: string }[] = [
  { topic: 'Describe a time you helped someone with a health problem.', points: ['who the person was', 'what the problem was', 'what you did'], explain: 'how you felt about helping them' },
  { topic: 'Describe a skill you would like to learn.', points: ['what the skill is', 'why you want to learn it', 'how you would learn it'], explain: 'why this skill would be useful to you' },
  { topic: 'Describe a teacher who influenced you.', points: ['who the teacher was', 'what they taught', 'how they influenced you'], explain: 'why this teacher was important to you' },
  { topic: 'Describe a place in your city you like to visit.', points: ['where it is', 'what you do there', 'who you go with'], explain: 'why you like this place' },
  { topic: 'Describe a piece of technology you use every day.', points: ['what it is', 'how you use it', 'how your life would change without it'], explain: 'why it is important to you' },
  { topic: 'Describe a difficult decision you made.', points: ['what the decision was', 'what your options were', 'how you decided'], explain: 'how you felt about the decision afterwards' },
  { topic: 'Describe a book or article that taught you something useful.', points: ['what it was about', 'when you read it', 'what you learned'], explain: 'why it was useful to you' },
  { topic: 'Describe a project you worked on with other people.', points: ['what the project was', 'who you worked with', 'what your role was'], explain: 'how you felt about working with them' },
  { topic: 'Describe a healthy habit you have.', points: ['what it is', 'when you started it', 'how it helps you'], explain: 'why you think it is a good habit' },
  { topic: 'Describe a trip you would like to take in the future.', points: ['where you would go', 'who you would go with', 'what you would do there'], explain: 'why you would like to take this trip' },
  { topic: 'Describe a time you had to speak in public.', points: ['when and where it was', 'what you talked about', 'how you felt'], explain: 'how you felt about it afterwards' },
  { topic: 'Describe an achievement you are proud of.', points: ['what you achieved', 'how long it took', 'why it matters to you'], explain: 'why you are proud of it' },
]

// 4/3/2 fluency topics: familiar content, so attention goes to speed and flow, not to ideas.
export const FLUENCY_TOPICS: { fa: string; en: string }[] = [
  { fa: 'یک روز معمولی تو', en: 'Talk about a normal day in your life.' },
  { fa: 'چرا داروسازی را انتخاب کردی', en: 'Explain why you chose to study pharmacy.' },
  { fa: 'شرکت یا پروژه‌ای که رویش کار می‌کنی', en: 'Describe the company or project you are working on.' },
  { fa: 'یک دارو که خوب می‌شناسی', en: 'Explain how a medicine you know well works and how to take it.' },
  { fa: 'شهر تهران', en: 'Describe Tehran to someone who has never been there.' },
  { fa: 'برنامه‌هایت برای پنج سال آینده', en: 'Talk about your plans for the next five years.' },
  { fa: 'یک فیلم یا سریال که دوست داری', en: 'Describe a film or series you like and why.' },
  { fa: 'سیستم سلامت ایران', en: 'Describe how people get medicine and healthcare in Iran.' },
]

export const ROUND_SETS = {
  quick: { fa: 'سریع ۲/۱.۵/۱', secs: [120, 90, 60] },
  classic: { fa: 'کلاسیک ۴/۳/۲', secs: [240, 180, 120] },
} as const
