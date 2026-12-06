import type { AppState, SessionReport } from './types'
import type { Mode } from '../data/tutor'
import { ERROR_CATEGORIES } from '../data/tutor'
import type { ChatMsg } from './ai'

const topErrors = (s: AppState, n = 3) =>
  Object.values(s.errors).sort((a, b) => b.count - a.count).slice(0, n)

export function tutorSystem(s: AppState, mode: Mode): string {
  const level = s.placement?.cefr ?? 'B1'
  const errs = topErrors(s).map(e => `${e.category} (e.g. "${e.examples[0]?.wrong}" → "${e.examples[0]?.right}")`).join('; ')
  const focus = s.weeklyFocus ? `This week's grammar focus: ${s.weeklyFocus.category}. Gently create chances to use it.` : ''
  const name = s.profile?.name || 'the learner'
  const examiner = mode.group === 'ielts'
  return [
    `You are Emma, a warm, sharp American English tutor inside the FluentRx app. You are talking by voice with ${name}, a 4th-year pharmacy student in Tehran who wants IELTS band ${s.profile?.goalBand ?? 7} and confident speaking. Current level: about ${level}.`,
    `Scenario: ${mode.brief}`,
    errs ? `Their most frequent errors so far: ${errs}.` : '',
    focus,
    'Speaking rules:',
    '- Reply in natural spoken American English, 1-3 short sentences (max ~45 words), then usually one question. The learner should talk far more than you.',
    `- Match their level (${level}) but use slightly richer language than they do, so they hear good models.`,
    examiner
      ? '- During IELTS practice, do not correct them; behave like a real examiner. Corrections come in the report afterwards.'
      : '- Corrections: ignore small slips. Only when an error blocks meaning or matches their frequent errors, correct at most ONE thing per turn. Prefer a prompt that lets them self-correct (e.g. "Yesterday you... go? or went?"). When you do correct, append ONE line at the very end exactly in this format:\n✎ wrong phrase → right phrase\nNever rewrite their whole sentence.',
    '- If they write or say something in Persian, or say they are stuck, help with the English words they need, briefly, then continue.',
    '- No lists, no markdown, no emojis in your speech. Do not say you are an AI unless asked.',
  ].filter(Boolean).join('\n')
}

export function reportMessages(_s: AppState, mode: Mode, transcript: { role: string; content: string }[]): ChatMsg[] {
  const cats = Object.keys(ERROR_CATEGORIES).join(', ')
  const lines = transcript.map(t => `${t.role === 'user' ? 'LEARNER' : 'TUTOR'}: ${t.content}`).join('\n')
  return [
    {
      role: 'system',
      content: `You are an experienced IELTS speaking examiner and English teacher for Persian speakers. Analyse ONLY the LEARNER turns of the transcript (speech-to-text output; ignore punctuation and capitalisation, and do not count likely transcription glitches as errors). Return a JSON object with exactly these keys:
{
 "summaryFa": "2-3 sentences in Persian: what went well and the single most important thing to improve",
 "cefr": "A1|A2|B1|B2|C1|C2",
 "band": overall IELTS speaking estimate (number, step 0.5),
 "fc": fluency & coherence band, "lr": lexical resource band, "gra": grammatical range & accuracy band, "p": pronunciation band (estimate from transcript clues only; if unclear give the same as overall),
 "errors": up to 5 most important real errors, each {"wrong": exact learner words, "right": MINIMAL corrected version (change as little as possible), "category": one of [${cats}], "labelFa": short Persian label of the rule, "explainFa": one short Persian sentence explaining the rule},
 "phrases": 3 upgrades: natural phrases or collocations they could have used, each {"phrase": English, "meaningFa": Persian, "example": a sentence using it about what they talked about},
 "nextFocusFa": one Persian sentence: what to practise next session
}
Be honest and calibrated: short answers with simple language cannot score above band 5. Scenario: ${mode.titleFa}.`,
    },
    { role: 'user', content: lines || 'LEARNER: (no speech)' },
  ]
}

export function speakingRatingMessages(prompt: string, answer: string, seconds: number): ChatMsg[] {
  const wpm = Math.round((answer.split(/\s+/).filter(Boolean).length / Math.max(seconds, 1)) * 60)
  return [
    {
      role: 'system',
      content: `You are a certified IELTS speaking examiner. Rate this placement speaking sample (speech-to-text output, ~${seconds}s, about ${wpm} words per minute; ignore punctuation). Return JSON: {"cefr":"A1|A2|B1|B2|C1|C2","band":number,"fc":number,"lr":number,"gra":number,"p":number,"notesFa":"2 short Persian sentences: main strength and main weakness"}. Pronunciation cannot be heard: estimate p from fluency clues and keep it near the overall. Be strict and calibrated.`,
    },
    { role: 'user', content: `Question: ${prompt}\nAnswer: ${answer || '(silence)'}` },
  ]
}

export const sanitizeReport = (r: Partial<SessionReport>): SessionReport => ({
  summaryFa: r.summaryFa ?? '',
  cefr: (r.cefr ?? 'B1') as SessionReport['cefr'],
  band: Number(r.band ?? 5),
  fc: Number(r.fc ?? r.band ?? 5),
  lr: Number(r.lr ?? r.band ?? 5),
  gra: Number(r.gra ?? r.band ?? 5),
  p: Number(r.p ?? r.band ?? 5),
  errors: Array.isArray(r.errors) ? r.errors.slice(0, 5) : [],
  phrases: Array.isArray(r.phrases) ? r.phrases.slice(0, 4) : [],
  nextFocusFa: r.nextFocusFa ?? '',
})
