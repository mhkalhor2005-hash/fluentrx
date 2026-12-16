import { CUES } from './practice'

export interface Mode { id: string; titleFa: string; descFa: string; icon: string; group: 'talk' | 'ielts' | 'pharmacy'; opener: string; brief: string; prepSeconds?: number; cue?: string }

export const MODES: Mode[] = [
  { id: 'free', group: 'talk', icon: '💬', titleFa: 'گپ آزاد', descFa: 'درباره هر چیزی، با سؤال‌هایی که تو را به حرف می‌آورد.', opener: "Hey! How's your day going so far?", brief: 'Casual friendly conversation. Pick up on what the learner says and follow their interests (studies, work, projects, hobbies). Keep it natural like a friend, not an examiner.' },
  { id: 'ielts1', group: 'ielts', icon: '1️⃣', titleFa: 'آیلتس پارت ۱', descFa: 'سؤال‌های کوتاه شخصی، مثل جلسه واقعی.', opener: "Good evening. My name is Emma, and I'll be your examiner today. Can you tell me your full name, please?", brief: 'Act as an IELTS Speaking examiner for Part 1. Ask one short personal question at a time on 2-3 familiar topics (studies, hometown, free time, technology, food). Do not give feedback during the test; only ask the next question. After about 10 questions, say "That is the end of Part 1." ' },
  { id: 'ielts2', group: 'ielts', icon: '2️⃣', titleFa: 'آیلتس پارت ۲', descFa: 'کارت موضوع، یک دقیقه آمادگی، تا دو دقیقه صحبت.', prepSeconds: 60, opener: "Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Here's your topic:\n\nDescribe a time when you helped someone.\nYou should say:\n• who you helped\n• what the situation was\n• how you helped\nand explain how you felt about it.", brief: 'Act as an IELTS examiner for Part 2. The learner has given their long turn. Ask one or two short rounding-off questions, then say "Thank you. That is the end of Part 2." If the learner asks for a new topic, give a new cue card in the same format.' },
  { id: 'ielts3', group: 'ielts', icon: '3️⃣', titleFa: 'آیلتس پارت ۳', descFa: 'بحث عمیق‌تر و انتزاعی، برای نمره ۷ به بالا.', opener: "Let's talk about health and society. Do you think people today take better care of their health than in the past? Why?", brief: 'Act as an IELTS examiner for Part 3. Ask abstract, discussion-style follow-up questions on health, technology, education and society. Push for reasons, examples, comparisons and speculation. One question at a time.' },
  { id: 'rx-counsel', group: 'pharmacy', icon: '💊', titleFa: 'مشاوره دارویی', descFa: 'تو داروسازی؛ بیمار با نسخه آموکسی‌سیلین آمده.', opener: "Hi, um, I've got this prescription from my doctor. It's for amoxicillin I think? What do I need to know about it?", brief: 'Role-play: you are a patient (Sarah, 34) picking up amoxicillin 500 mg three times a day for 7 days for a chest infection. The learner is the pharmacist. Ask realistic questions (food, alcohol, side effects, missed dose, the pill you take). Reveal that you are on the combined contraceptive pill only if asked about other medicines. Stay in character.' },
  { id: 'rx-worried', group: 'pharmacy', icon: '😟', titleFa: 'بیمار نگران', descFa: 'بیمار از عوارض یک دارو ترسیده و می‌خواهد قطعش کند.', opener: "I read online that statins can damage your muscles and your liver. My doctor put me on atorvastatin but honestly I'm thinking of just stopping it.", brief: 'Role-play: you are an anxious patient (Mr. Jones, 61) prescribed atorvastatin 20 mg after a mild heart attack. You are worried about side effects you read online. Be a bit skeptical; only become reassured if the learner explains benefits and risks clearly and empathetically. Stay in character.' },
  { id: 'rx-doctor', group: 'pharmacy', icon: '📞', titleFa: 'تماس با پزشک', descFa: 'تو به پزشک زنگ می‌زنی درباره یک تداخل مهم.', opener: 'Dr. Patel speaking. I only have a couple of minutes, what can I do for you?', brief: 'Role-play: you are a busy GP, Dr. Patel. The learner (pharmacist) calls about a prescription you wrote: clarithromycin for a patient already on simvastatin 40 mg. Be brisk but professional; ask what they suggest. Accept a sensible alternative (e.g., pause simvastatin or switch to azithromycin) only if it is explained clearly.' },
  { id: 'rx-otc', group: 'pharmacy', icon: '🤧', titleFa: 'توصیه بدون نسخه', descFa: 'مشتری برای سرماخوردگی دارو می‌خواهد.', opener: "Hi, I've had a terrible cold for three days. What's the strongest thing you've got?", brief: 'Role-play: you are a customer (Tom, 28) with a cold for 3 days: blocked nose, sore throat, mild fever. You have high blood pressure and take amlodipine, but only say so if asked. You want something strong. Stay in character.' },
]

const PART1_TOPICS = ['your studies', 'your hometown', 'free time', 'technology and your phone', 'food and cooking', 'sleep', 'sport and exercise', 'music', 'friends', 'weather and seasons', 'shopping', 'reading', 'travel', 'mornings and daily routine', 'social media', 'learning languages', 'public transport', 'photographs', 'gifts', 'noise']

const pick = <T,>(xs: T[], n: number) => [...xs].sort(() => Math.random() - 0.5).slice(0, n)

/**
 * The mode with this session's content filled in: Part 1 gets three random familiar topics,
 * Part 2 gets a cue card the learner has not had recently. Call once per session.
 */
export function sessionMode(id: string, recentCues: string[] = []): Mode {
  const m = modeById(id)
  if (m.id === 'ielts1') {
    const h = new Date().getHours()
    const greeting = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
    const topics = pick(PART1_TOPICS.slice(1), 2)
    return { ...m, opener: m.opener.replace('Good evening', greeting), brief: m.brief.replace('on 2-3 familiar topics (studies, hometown, free time, technology, food)', `on these topics, in this order: ${PART1_TOPICS[0]}, then ${topics.join(', then ')} (about 3-4 questions each)`) }
  }
  if (m.id === 'ielts2') {
    const fresh = CUES.filter(c => !recentCues.includes(c.topic))
    const c = pick(fresh.length ? fresh : CUES, 1)[0]
    const opener = `Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. Here's your topic:\n\n${c.topic}\nYou should say:\n${c.points.map(p => `• ${p}`).join('\n')}\nand explain ${c.explain}.`
    return { ...m, opener, cue: c.topic, brief: `${m.brief} The cue card was: ${c.topic}` }
  }
  return m
}

export const modeById = (id: string) => MODES.find(m => m.id === id) ?? MODES[0]

export const ERROR_CATEGORIES: Record<string, string> = {
  articles: 'حروف تعریف (a / the)',
  tense: 'زمان فعل',
  agreement: 'مطابقت فاعل و فعل',
  prepositions: 'حروف اضافه',
  word_order: 'ترتیب کلمات',
  word_choice: 'انتخاب کلمه و هم‌آیی',
  plurals: 'جمع و مفرد',
  verb_patterns: 'الگوی فعل (to / ing)',
  conditionals: 'جمله‌های شرطی',
  questions: 'ساخت سؤال',
  pronouns: 'ضمیرها (he / she / it)',
  pronunciation: 'تلفظ',
  other: 'سایر',
}
