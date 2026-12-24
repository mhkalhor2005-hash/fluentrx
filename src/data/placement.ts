import type { Level } from '../lib/types'

// Yes/No vocabulary check in the style of LexTALE (Lemhöfer & Broersma, 2012):
// real words from four frequency bands plus made-up words, scored as the average of
// % correct on words and % correct on non-words so guessing "yes" does not pay.
// This item set is our own and not the validated LexTALE list, so its level is an estimate.
export const VOCAB: { w: string; real: boolean; band: number }[] = [
  { w: 'careful', real: true, band: 1 }, { w: 'plinder', real: false, band: 0 },
  { w: 'attempt', real: true, band: 1 }, { w: 'temporary', real: true, band: 1 },
  { w: 'forbune', real: false, band: 0 }, { w: 'shelf', real: true, band: 1 },
  { w: 'journey', real: true, band: 1 }, { w: 'reluctant', real: true, band: 2 },
  { w: 'mostivate', real: false, band: 0 }, { w: 'neighbor', real: true, band: 1 },
  { w: 'scarce', real: true, band: 2 }, { w: 'sporrid', real: false, band: 0 },
  { w: 'explain', real: true, band: 1 }, { w: 'inevitable', real: true, band: 2 },
  { w: 'grim', real: true, band: 2 }, { w: 'drindle', real: false, band: 0 },
  { w: 'feasible', real: true, band: 2 }, { w: 'support', real: true, band: 1 },
  { w: 'fumbrous', real: false, band: 0 }, { w: 'cumbersome', real: true, band: 2 },
  { w: 'vivid', real: true, band: 2 }, { w: 'meticulous', real: true, band: 3 },
  { w: 'trambious', real: false, band: 0 }, { w: 'dwell', real: true, band: 2 },
  { w: 'brittle', real: true, band: 3 }, { w: 'glomment', real: false, band: 0 },
  { w: 'ponder', real: true, band: 3 }, { w: 'tenacious', real: true, band: 3 },
  { w: 'harbulate', real: false, band: 0 }, { w: 'alleviate', real: true, band: 3 },
  { w: 'dismal', real: true, band: 3 }, { w: 'snerdle', real: false, band: 0 },
  { w: 'quaint', real: true, band: 3 }, { w: 'haggle', real: true, band: 3 },
  { w: 'pinsome', real: false, band: 0 }, { w: 'ubiquitous', real: true, band: 4 },
  { w: 'obfuscate', real: true, band: 4 }, { w: 'clorrify', real: false, band: 0 },
  { w: 'pernicious', real: true, band: 4 }, { w: 'quagmire', real: true, band: 4 },
  { w: 'wexterous', real: false, band: 0 }, { w: 'sanguine', real: true, band: 4 },
  { w: 'fastidious', real: true, band: 4 }, { w: 'quindle', real: false, band: 0 },
  { w: 'perfunctory', real: true, band: 4 }, { w: 'stabious', real: false, band: 0 },
  { w: 'recalcitrant', real: true, band: 4 }, { w: 'grontish', real: false, band: 0 },
]

export interface GrammarItem { level: Level; q: string; options: string[]; answer: number; explainFa: string }

export const GRAMMAR: GrammarItem[] = [
  { level: 'A2', q: 'She ___ to the pharmacy every Monday.', options: ['go', 'goes', 'going', 'gone'], answer: 1, explainFa: 'سوم شخص مفرد در حال ساده s می‌گیرد.' },
  { level: 'A2', q: "There aren't ___ tablets left in the box.", options: ['some', 'any', 'much', 'no'], answer: 1, explainFa: 'در جمله منفی با اسم جمع از any استفاده می‌شود.' },
  { level: 'A2', q: 'I ___ him yesterday at the hospital.', options: ['see', 'have seen', 'saw', 'seeing'], answer: 2, explainFa: 'با yesterday گذشته ساده می‌آید، نه حال کامل.' },
  { level: 'B1', q: 'If it rains tomorrow, we ___ at home.', options: ['stay', 'will stay', 'would stay', 'stayed'], answer: 1, explainFa: 'شرطی نوع اول: if + حال ساده، will + فعل.' },
  { level: 'B1', q: 'I have worked here ___ 2023.', options: ['for', 'since', 'from', 'during'], answer: 1, explainFa: 'since برای نقطه شروع، for برای مدت زمان.' },
  { level: 'B1', q: 'The patient was told ___ the medicine twice a day.', options: ['take', 'taking', 'to take', 'took'], answer: 2, explainFa: 'بعد از tell someone فعل با to می‌آید.' },
  { level: 'B1', q: 'This is the drug ___ caused the side effects.', options: ['who', 'which', 'what', 'whose'], answer: 1, explainFa: 'برای اشیا which یا that، نه who.' },
  { level: 'B2', q: 'By the time the doctor arrived, the patient ___.', options: ['already left', 'has already left', 'had already left', 'was already leaving'], answer: 2, explainFa: 'کاری که قبل از کار دیگری در گذشته تمام شده: گذشته کامل.' },
  { level: 'B2', q: 'If I ___ more time, I would study abroad.', options: ['have', 'had', 'would have', 'will have'], answer: 1, explainFa: 'شرطی نوع دوم: if + گذشته ساده، would + فعل.' },
  { level: 'B2', q: 'The results ___ by the lab next week.', options: ['will publish', 'will be published', 'are publishing', 'publish'], answer: 1, explainFa: 'نتایج منتشر می‌شوند (مجهول): will be + اسم مفعول.' },
  { level: 'B2', q: 'She is used to ___ long shifts.', options: ['work', 'working', 'worked', 'works'], answer: 1, explainFa: 'be used to + فعل ing یعنی به چیزی عادت داشتن.' },
  { level: 'B2', q: 'He denied ___ the prescription.', options: ['to alter', 'altering', 'alter', 'to altering'], answer: 1, explainFa: 'بعد از deny فعل ing می‌آید.' },
  { level: 'B2', q: 'Hardly ___ the lecture started when the fire alarm went off.', options: ['had', 'has', 'did', 'was'], answer: 0, explainFa: 'Hardly در ابتدای جمله باعث وارونگی می‌شود: Hardly had ... when.' },
  { level: 'C1', q: '___ the side effects been reported earlier, the drug would have been withdrawn.', options: ['If', 'Had', 'Should', 'Were'], answer: 1, explainFa: 'شرطی نوع سوم با وارونگی: Had + فاعل + اسم مفعول.' },
  { level: 'C1', q: 'It is essential that every patient ___ informed consent.', options: ['gives', 'give', 'gave', 'will give'], answer: 1, explainFa: 'بعد از It is essential that از شکل ساده فعل (subjunctive) استفاده می‌شود.' },
  { level: 'C1', q: 'Not only ___ the dose, but it also shortened the treatment.', options: ['it reduced', 'did it reduce', 'it did reduce', 'reduced it'], answer: 1, explainFa: 'Not only در ابتدای جمله وارونگی می‌خواهد: did it reduce.' },
  { level: 'C1', q: 'The study, ___ were published last year, changed clinical practice.', options: ['which findings', 'the findings of which', 'whose the findings', 'that findings'], answer: 1, explainFa: 'ضمیر موصولی رسمی بعد از اسم: the findings of which.' },
  { level: 'C1', q: "I'd rather you ___ the results with anyone yet.", options: ["don't share", "didn't share", 'not share', "won't share"], answer: 1, explainFa: "I'd rather + فاعل دیگر + گذشته ساده." },
]

export interface ListeningItem { level: Level; audio: string; q: string; options: string[]; answer: number }

export const LISTENING: ListeningItem[] = [
  { level: 'A2', audio: 'Take two tablets after breakfast and one more before bed.', q: 'How many tablets a day?', options: ['Two', 'Three', 'One', 'Four'], answer: 1 },
  { level: 'B1', audio: 'The pharmacy closes at eight thirty on weekdays, but at six on Saturdays.', q: 'When does it close on Saturday?', options: ['8:30', '6:00', '6:30', '8:00'], answer: 1 },
  { level: 'B1', audio: "I'd have called you, but my phone had run out of battery.", q: 'Did the speaker call?', options: ['Yes', 'No', 'Later', 'Not mentioned'], answer: 1 },
  { level: 'B2', audio: 'Despite the promising early results, the trial was halted because of safety concerns.', q: 'Why was the trial stopped?', options: ['Poor results', 'Safety concerns', 'No funding', 'Too few patients'], answer: 1 },
  { level: 'B2', audio: 'Patients who skip doses are far more likely to develop resistance than those who finish the course.', q: 'What makes resistance more likely?', options: ['Extra doses', 'Missing doses', 'Taking it with food', 'Finishing the course'], answer: 1 },
  { level: 'C1', audio: 'Had the interaction been flagged when the drug was dispensed, the admission could have been avoided.', q: 'What actually happened?', options: ['The interaction was flagged', 'The patient was admitted to hospital', 'The drug was never dispensed', 'Nothing happened'], answer: 1 },
]

export const SPEAKING_PROMPT = 'Tell me about your studies. What do you enjoy about pharmacy, and what do you find difficult?'

const LV: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
export const levelNum = (l: Level) => LV.indexOf(l) + 1
export const numLevel = (n: number): Level => LV[Math.min(5, Math.max(0, Math.round(n) - 1))]

// Rough CEFR to IELTS mapping (IELTS publishes ranges; this takes their midpoints).
export const bandFromLevelNum = (n: number) => {
  const pts: [number, number][] = [[1, 2.5], [2, 3.5], [3, 4.75], [4, 6], [5, 7.25], [6, 8.5]]
  const x = Math.min(6, Math.max(1, n))
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]
    if (x <= x1) return Math.round((y0 + ((x - x0) / (x1 - x0)) * (y1 - y0)) * 2) / 2
  }
  return 8.5
}

// Share of a group of items really known, corrected for guessing: (hit rate - chance) / (1 - chance).
const corrected = (hit: number, chance: number) => chance >= 1 ? 0 : Math.max(0, Math.min(1, (hit - chance) / (1 - chance)))

/** LexTALE-style percentage (mean of % words accepted and % non-words rejected), shown to the learner. */
export const vocabPctOf = (answers: boolean[], bank = VOCAB) => {
  const pct = (real: boolean) => {
    const idx = bank.map((v, i) => (v.real === real ? i : -1)).filter(i => i >= 0)
    return idx.filter(i => answers[i]).length / idx.length
  }
  return Math.round(((pct(true) + pct(false)) / 2) * 100)
}

/**
 * Vocabulary level from which frequency bands the learner knows. Every "yes" to a made-up word is a false alarm,
 * and each band's hit rate is corrected by the false-alarm rate, so saying "yes" to everything scores nothing.
 * Band 1 words are A2-B1, band 2 B2, band 3 C1, band 4 C2 (rough CEFR word lists); knowing rare words alone is
 * capped at 5.5, because a vocabulary test cannot show C2 use. The plain LexTALE % is not used for the level:
 * with this item set it is too easy (rejecting the made-up words alone gives 50%).
 */
export const vocabLevel = (answers: boolean[], bank = VOCAB): number => {
  const fakes = bank.map((v, i) => (!v.real ? i : -1)).filter(i => i >= 0)
  const fa = fakes.filter(i => !answers[i]).length / fakes.length // "yes" to a fake word is a wrong answer
  const known = (band: number) => {
    const idx = bank.map((v, i) => (v.real && v.band === band ? i : -1)).filter(i => i >= 0)
    return corrected(idx.filter(i => answers[i]).length / idx.length, fa)
  }
  return Math.min(5.5, 1.5 + known(1) + 1.5 * known(2) + known(3) + 0.5 * known(4))
}

/**
 * Level from leveled multiple-choice items: each level adds the share of its items really known (4 options, so 25%
 * is chance). One slip on an easy item no longer drops the learner several levels, as a strict "pass every level
 * below" rule would with only 1-6 items per level.
 */
const leveledScore = <T extends { level: Level }>(items: T[], answers: boolean[]) => {
  let lvl = 1
  for (const L of ['A2', 'B1', 'B2', 'C1'] as Level[]) {
    const idx = items.map((g, i) => (g.level === L ? i : -1)).filter(i => i >= 0)
    if (idx.length) lvl += corrected(idx.filter(i => answers[i]).length / idx.length, 0.25)
  }
  return lvl
}

export const grammarLevel = (answers: boolean[], items = GRAMMAR): number => leveledScore(items, answers)

export const listeningLevel = (answers: boolean[], items = LISTENING): number => leveledScore(items, answers)
