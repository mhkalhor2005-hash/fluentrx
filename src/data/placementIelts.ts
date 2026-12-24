import type { GrammarItem, ListeningItem } from './placement'

/**
 * Level test of the IELTS track: academic vocabulary, exam grammar, a short academic passage, denser listening and a
 * Part 3 style question. Our own items; the result is an estimate, like every number in the app.
 */
export const VOCAB_I: { w: string; real: boolean; band: number }[] = [
  { w: 'evidence', real: true, band: 1 }, { w: 'consequent', real: true, band: 3 }, { w: 'strategy', real: true, band: 1 },
  { w: 'abstrive', real: false, band: 0 }, { w: 'derive', real: true, band: 2 }, { w: 'benefit', real: true, band: 1 },
  { w: 'coincide', real: true, band: 2 }, { w: 'research', real: true, band: 1 },
  { w: 'undermine', real: true, band: 3 }, { w: 'approach', real: true, band: 1 },
  { w: 'constrain', real: true, band: 2 }, { w: 'profundity', real: true, band: 4 }, { w: 'prevalent', real: true, band: 3 },
  { w: 'subordement', real: false, band: 0 }, { w: 'allocate', real: true, band: 2 }, { w: 'policy', real: true, band: 1 },
  { w: 'exacerbate', real: true, band: 4 }, { w: 'notwithstanding', real: true, band: 4 }, { w: 'converage', real: false, band: 0 },
  { w: 'albeit', real: true, band: 3 }, { w: 'fluctuate', real: true, band: 2 }, { w: 'discernment', real: true, band: 4 },
  { w: 'compulsory', real: true, band: 2 }, { w: 'regulant', real: false, band: 0 }, { w: 'paradigm', real: true, band: 3 },
  { w: 'environment', real: true, band: 1 }, { w: 'proliferation', real: true, band: 4 }, { w: 'mitigate', real: true, band: 3 },
  { w: 'inductate', real: false, band: 0 },
  { w: 'crelation', real: false, band: 0 }, { w: 'ambivalent', real: true, band: 4 }, { w: 'premitude', real: false, band: 0 },
  { w: 'inherent', real: true, band: 3 }, { w: 'attribute', real: true, band: 2 },
]

export const GRAMMAR_I: GrammarItem[] = [
  { level: 'A2', q: 'There ___ a lot of traffic in the city centre.', options: ['are', 'is', 'have', 'has'], answer: 1, explainFa: 'traffic غیرقابل شمارش است.' },
  { level: 'A2', q: 'This method is ___ than the old one.', options: ['more cheap', 'cheaper', 'cheapest', 'more cheaper'], answer: 1, explainFa: 'صفت کوتاه: er.' },
  { level: 'B1', q: 'The number of students ___ increasing every year.', options: ['are', 'is', 'have', 'be'], answer: 1, explainFa: 'فاعل اصلی the number است و مفرد.' },
  { level: 'B1', q: 'The bridge ___ in 1932.', options: ['built', 'has built', 'was built', 'was building'], answer: 2, explainFa: 'مجهول گذشته.' },
  { level: 'B1', q: '___ the weather was bad, the event was a success.', options: ['Despite', 'Although', 'However', 'In spite'], answer: 1, explainFa: 'بعد از although جمله می‌آید.' },
  { level: 'B1', q: 'Sales rose ___ 10% to 15% over the period.', options: ['of', 'by', 'from', 'at'], answer: 2, explainFa: 'from … to …' },
  { level: 'B2', q: '___ the rise in prices, demand remained high.', options: ['Although', 'Despite', 'However', 'Whereas'], answer: 1, explainFa: 'بعد از despite اسم می‌آید.' },
  { level: 'B2', q: 'The city, ___ population has doubled, needs new schools.', options: ['which', 'that', 'whose', 'where'], answer: 2, explainFa: 'whose مالکیت را می‌رساند.' },
  { level: 'B2', q: 'If the government had acted sooner, the crisis ___.', options: ['would be avoided', 'will have been avoided', 'could have been avoided', 'had been avoided'], answer: 2, explainFa: 'شرطی نوع سوم.' },
  { level: 'B2', q: 'By 2050, the population ___ to have reached nine billion.', options: ['expects', 'is expected', 'is expecting', 'has expected'], answer: 1, explainFa: 'is expected to have + شکل سوم.' },
  { level: 'B2', q: 'It is widely believed that exercise ___ stress.', options: ['reduce', 'reducing', 'reduces', 'to reduce'], answer: 2, explainFa: 'بعد از that جملهٔ کامل می‌آید.' },
  { level: 'C1', q: 'Not until the 1990s ___ widely available.', options: ['the technology became', 'did the technology become', 'the technology did become', 'became the technology'], answer: 1, explainFa: 'وارونگی بعد از Not until.' },
  { level: 'C1', q: '___ in the mountains, the village is cut off every winter.', options: ['Locating', 'Located', 'It is located', 'Having located'], answer: 1, explainFa: 'جمله‌وارهٔ کوتاه‌شدهٔ مجهول.' },
  { level: 'C1', q: 'What the report fails to mention ___ the cost of the project.', options: ['are', 'it is', 'is', 'being'], answer: 2, explainFa: 'جملهٔ What… فاعل مفرد است.' },
  { level: 'C1', q: 'The policy is unlikely to succeed ___ it is properly funded.', options: ['unless', 'provided', 'as long as', 'otherwise'], answer: 0, explainFa: 'unless یعنی مگر اینکه.' },
]

export const LISTENING_I: ListeningItem[] = [
  { level: 'A2', audio: 'The library is open from nine to seven, but on Fridays it closes two hours earlier.', q: 'When does it close on Fridays?', options: ['Seven', 'Five', 'Nine', 'Two'], answer: 1 },
  { level: 'B1', audio: "I was going to take the train, but since the tickets had sold out, I ended up sharing a car with two people from my course.", q: 'How did the speaker travel?', options: ['By train', 'By bus', 'By car', 'On foot'], answer: 2 },
  { level: 'B1', audio: "You can hand in the essay on Monday. Sorry, no, Monday is a holiday, so let's say Wednesday at noon.", q: 'What is the deadline?', options: ['Monday', 'Tuesday', 'Wednesday', 'Friday'], answer: 2 },
  { level: 'B2', audio: 'Although the tutor was impressed by our questionnaire, she felt that the sample was far too small to support the conclusions we had drawn.', q: 'What was the problem with the project?', options: ['The questions', 'The number of participants', 'The writing', 'The topic'], answer: 1 },
  { level: 'B2', audio: 'Contrary to what you might expect, it was not the cold that forced the settlers to leave, but the gradual loss of fertile soil.', q: 'Why did the settlers leave?', options: ['The cold', 'A war', 'Poor soil', 'Disease'], answer: 2 },
  { level: 'C1', audio: "The findings are, at best, suggestive. Had the researchers controlled for income, I suspect the apparent link would have all but disappeared.", q: 'What does the speaker think of the link?', options: ['It is well proven', 'It is probably not real', 'It is stronger than reported', 'It depends on age'], answer: 1 },
]

export const PASSAGE_I = [
  'Sleep was long regarded as a period in which the brain simply switched off. Recordings of electrical activity, first made in the 1930s, showed that nothing could be further from the truth: at certain stages of the night, the sleeping brain is almost as active as it is during the day.',
  'What this activity is for has been harder to establish. One influential view is that sleep strengthens memories. In a typical experiment, two groups learn a list of words; those who are allowed to sleep before being tested usually remember more than those who stay awake for the same number of hours. Critics have pointed out, however, that people who stay awake are also exposed to new information, which may interfere with what they have learned.',
  'A more recent proposal is that sleep serves a cleaning function. In mice, the spaces between brain cells widen during sleep, allowing fluid to carry away waste that has built up during the day. Whether the same process operates to the same extent in humans is still being investigated.',
]
export const READING_I: GrammarItem[] = [
  { level: 'A2', q: 'Early recordings showed that the brain is ___ during sleep.', options: ['switched off', 'sometimes very active', 'smaller', 'always calm'], answer: 1, explainFa: 'پاراگراف ۱' },
  { level: 'B1', q: 'In the experiment, people who slept ___.', options: ['learned more words', 'usually remembered more', 'were tested earlier', 'felt less tired'], answer: 1, explainFa: 'پاراگراف ۲' },
  { level: 'B2', q: 'Critics believe that people who stay awake may forget because ___.', options: ['they are tired', 'they learned fewer words', 'they take in new information', 'they are tested twice'], answer: 2, explainFa: 'پاراگراف ۲' },
  { level: 'B2', q: 'The cleaning function of sleep ___.', options: ['has been shown in mice', 'has been proven in humans', 'was discovered in the 1930s', 'explains memory'], answer: 0, explainFa: 'پاراگراف ۳' },
  { level: 'C1', q: "The writer's main aim is to ___.", options: ['argue that people need more sleep', 'outline what is known and still debated about sleep', 'prove that sleep improves memory', 'criticise experiments on animals'], answer: 1, explainFa: 'کل متن' },
]

export const SPEAKING_I = 'Some people think that everyone should go to university. What do you think, and why?'
