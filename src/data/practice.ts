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
  { topic: 'Describe a law you think is good for your country.', points: ['what the law is', 'how you learned about it', 'who it affects'], explain: 'why you think it is a good law' },
  { topic: 'Describe an environmental problem in your area.', points: ['what the problem is', 'what causes it', 'who it affects'], explain: 'what you think should be done about it' },
  { topic: 'Describe a time you changed your opinion about something.', points: ['what the subject was', 'what you believed at first', 'what made you change your mind'], explain: 'how you felt about changing your opinion' },
  { topic: 'Describe a person who has an interesting job.', points: ['who the person is', 'what the job involves', 'how you know them'], explain: 'why you find this job interesting' },
  { topic: 'Describe a building that you find impressive.', points: ['where it is', 'what it looks like', 'what it is used for'], explain: 'why you find it impressive' },
  { topic: 'Describe a piece of advice that helped you.', points: ['who gave it to you', 'what the advice was', 'when you received it'], explain: 'how it helped you' },
  { topic: 'Describe a tradition in your country that you enjoy.', points: ['what it is', 'when it takes place', 'what people do'], explain: 'why you enjoy it' },
  { topic: 'Describe a time you had to wait for a long time.', points: ['what you were waiting for', 'where you were', 'what you did while you waited'], explain: 'how you felt about waiting' },
  { topic: 'Describe an achievement you are proud of.', points: ['what you achieved', 'how long it took', 'why it matters to you'], explain: 'why you are proud of it' },
]

/** Weekly checkpoint for the everyday track: the stories people really tell each other. */
export const DAILY_CUES: typeof CUES = [
  { topic: 'Tell a friend about the best meal you have had recently.', points: ['where you were', 'who you were with', 'what you ate'], explain: 'what made it so good' },
  { topic: 'Tell a friend about a day when everything went wrong.', points: ['when it was', 'what happened first', 'how the day ended'], explain: 'how you feel about it now' },
  { topic: 'Tell a new neighbor about yourself.', points: ['where you are from', 'what you do', 'what you like to do for fun'], explain: 'why you moved here' },
  { topic: 'Tell a friend about someone you helped at the pharmacy.', points: ['who the person was', 'what they needed', 'what you told them'], explain: 'how it turned out' },
  { topic: 'Tell a coworker about your weekend.', points: ['what you did', 'who you saw', 'one funny or surprising thing'], explain: 'what you want to do next weekend' },
  { topic: 'Convince a friend to visit your hometown.', points: ['what to see', 'what to eat', 'when to come'], explain: 'why they would love it' },
  { topic: 'Explain a small problem in your apartment to your landlord.', points: ['what is broken', 'when it started', 'what you have already tried'], explain: 'what you would like them to do' },
  { topic: 'Tell a friend about a show or movie you could not stop watching.', points: ['what it is about', 'who is in it', 'your favorite part'], explain: 'why they should watch it' },
  { topic: 'Explain to a patient how to take a medicine you know well.', points: ['what it is for', 'how and when to take it', 'what to watch out for'], explain: 'when they should call a doctor' },
  { topic: 'Tell a friend about something you bought and regretted.', points: ['what it was', 'why you bought it', 'what was wrong with it'], explain: 'what you did about it' },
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

export const IELTS_FLUENCY: typeof FLUENCY_TOPICS = [
  { fa: 'فناوری و زندگی ما', en: 'How has technology changed the way people communicate?' },
  { fa: 'زندگی در شهر یا روستا', en: 'What are the advantages and disadvantages of living in a big city?' },
  { fa: 'آموزش آنلاین', en: 'Can online learning replace traditional classrooms? Explain your view.' },
  { fa: 'محیط زیست', en: 'What can governments and individuals do to protect the environment?' },
  { fa: 'سلامت جامعه', en: 'Why are people less active today, and what can be done about it?' },
  { fa: 'معلمی که رویت اثر گذاشت', en: 'Describe a teacher who influenced you and explain why.' },
  { fa: 'گردشگری', en: 'How does tourism affect local people and local culture?' },
  { fa: 'پول و خوشبختی', en: 'To what extent does money make people happy?' },
]

export const ROUND_SETS = {
  quick: { fa: 'سریع ۲/۱.۵/۱', secs: [120, 90, 60] },
  classic: { fa: 'کلاسیک ۴/۳/۲', secs: [240, 180, 120] },
} as const
