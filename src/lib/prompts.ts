import type { AppState, SessionReport } from './types'
import type { Mode } from '../data/tutor'
import { ERROR_CATEGORIES } from '../data/tutor'
import type { ChatMsg } from './ai'
import { memoryLines } from './memory'

export function tutorSystem(s: AppState, mode: Mode): string {
  return tutorLines(s, mode).join('\n')
}

function tutorLines(s: AppState, mode: Mode): string[] {
  const level = s.placement?.cefr ?? 'B1'
  const focus = s.weeklyFocus ? `This week's grammar focus: ${s.weeklyFocus.category}. Gently create chances to use it.` : ''
  const name = s.profile?.name || 'the learner'
  const examiner = mode.group === 'ielts'
  return [
    `You are Emma, a warm, sharp American English tutor inside the FluentRx app. You are talking by voice with ${name}, a 4th-year pharmacy student in Tehran who wants IELTS band ${s.profile?.goalBand ?? 7} and confident speaking. Current level: about ${level}.`,
    `Scenario: ${mode.brief}`,
    ...memoryLines(s, examiner),
    focus,
    'Speaking rules:',
    '- Reply in natural spoken American English, 1-3 short sentences (max ~45 words), then usually one question. The learner should talk far more than you.',
    `- Match their level (${level}) but use slightly richer language than they do, so they hear good models.`,
    examiner
      ? '- During IELTS practice, do not correct them; behave like a real examiner. Corrections come in the report afterwards.'
      : '- Corrections: ignore small slips. Only when an error blocks meaning or matches their frequent errors, correct at most ONE thing per turn. Prefer a prompt that lets them self-correct (e.g. "Yesterday you... go? or went?"). When you do correct, append ONE line at the very end exactly in this format:\n✎ wrong phrase → right phrase\nNever rewrite their whole sentence.',
    '- Accuracy matters more than anything: only correct what is clearly wrong in standard American English. If a form is acceptable (even if not what you would say), do not correct it. Never invent rules; if unsure, do not correct.',
    '- If they write or say something in Persian, or say they are stuck, help with the English words they need, briefly, then continue.',
    '- No lists, no markdown, no emojis in your speech. Do not say you are an AI unless asked.',
  ].filter(Boolean)
}

/** The same tutor, for a real-time voice session: everything Emma writes is spoken, so corrections are spoken recasts. */
export function liveTutorSystem(s: AppState, mode: Mode): string {
  // Filter whole rules, not lines: the written-correction rule spans several lines, and its "✎" format must never reach a voice session.
  const base = tutorLines(s, mode).filter(l => !l.startsWith('- Corrections:') && !l.startsWith('- No lists'))
  const examiner = mode.group === 'ielts'
  return [
    ...base,
    examiner ? '' : '- For an error they have been corrected on before (see their recurring errors), prefer a quick prompt that makes them produce the right form themselves; for a new error, a natural recast is fine.',
    examiner ? '' : '- Corrections (spoken): ignore small slips. When an error blocks meaning or matches their frequent errors, correct at most ONE thing per turn, briefly and kindly, by saying the correct phrase naturally (e.g. "Oh, you went to the pharmacy yesterday? What happened?") or by a quick self-correction prompt ("Yesterday you... go, or went?"). Never lecture.',
    '- This is a live voice call. Speak naturally with a clear General American accent, at a moderate pace a B1-B2 learner can follow. No lists, no markdown, no emojis, no stage directions.',
    '- Keep turns short so the learner can answer. If they are silent or say they did not understand, rephrase more simply.',
    '- If the learner speaks Persian, answer briefly in English with the words they need, then continue in English.',
  ].filter(Boolean).join('\n')
}

/**
 * The session report. `verbatim` is the learner's whole speech transcribed word for word from their recorded voice;
 * when it is there, errors are taken from it, because the conversation transcript may have been cleaned up.
 */
export function reportMessages(s: AppState, mode: Mode, transcript: { role: string; content: string; typed?: boolean }[], live = false, verbatim = ''): ChatMsg[] {
  const cats = Object.keys(ERROR_CATEGORIES).join(', ')
  const lines = transcript.map(t => `${t.role === 'user' ? (t.typed ? 'LEARNER (typed)' : 'LEARNER') : 'TUTOR'}: ${t.content}`).join('\n')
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
 "nextFocusFa": one Persian sentence: what to practise next session,
 "nextFocusEn": the same advice as one short English instruction to the tutor for next session (e.g. "Get them to tell a past story so they practise regular past tense -ed."),
 "learnerFacts": up to 3 NEW facts the learner said about themselves that a private tutor would remember (studies, work, plans, exams, people, interests, opinions, upcoming events), each a short English sentence in third person like "Has a pharmacology exam next week."; skip anything already in the known list below and anything sensitive (health conditions, money, family problems); [] if none
}
The learner's first language is Persian. Check carefully for typical Persian-speaker errors, but list one only if it is really in the transcript: he/she or his/her mix-ups (category pronouns), missing or extra articles, missing third-person -s, wrong prepositions (e.g. "married with"), statement word order in questions, tense shifts in stories, and word-for-word translations.
Only list errors that are unambiguously wrong in standard American English; if a form is acceptable or you are not sure, leave it out. Every "right" must be natural, correct American English, and every explanation must be a real, standard rule. Be honest and calibrated: short answers with simple language cannot score above band 5. Scenario: ${mode.titleFa}.${verbatim ? `
You also get VERBATIM LEARNER SPEECH: everything the learner said, in order, transcribed word for word from the recording with their mistakes kept. It is the evidence for errors: every "wrong" must be quoted from it, not from the conversation, and an error in speech counts only if it is there. Turns marked LEARNER (typed) were typed, not spoken: they are not in the recording and are evidence as written. Use the conversation only to understand what they meant. Where the two differ, trust the verbatim text for what the learner actually said, unless a verbatim passage is clearly garbled or is the tutor's voice picked up by the microphone.` : ''}${!verbatim && live ? ' The transcript comes from real-time automatic transcription, which sometimes mishears words or silently fixes small grammar slips: treat garbled learner turns as transcription noise, and do not assume the learner is accurate just because the text looks clean.' : ''}
Facts already known about the learner: ${(s.memory?.facts ?? []).slice(0, 24).join(' | ') || 'none'}.`,
    },
    { role: 'user', content: (lines || 'LEARNER: (no speech)') + (verbatim ? `\n\nVERBATIM LEARNER SPEECH:\n${verbatim}` : '') },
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
  // A "correction" that changes nothing (or is empty) would teach nothing, or teach a wrong rule: drop it.
  errors: (Array.isArray(r.errors) ? r.errors : [])
    .filter(e => e && typeof e.wrong === 'string' && typeof e.right === 'string' && e.right.trim() && same(e.wrong) !== same(e.right))
    .slice(0, 5),
  phrases: (Array.isArray(r.phrases) ? r.phrases : []).filter(p => p && typeof p.phrase === 'string' && p.phrase.trim()).slice(0, 4),
  nextFocusFa: r.nextFocusFa ?? '',
  nextFocusEn: typeof r.nextFocusEn === 'string' ? r.nextFocusEn : '',
  learnerFacts: Array.isArray(r.learnerFacts) ? r.learnerFacts.filter(f => typeof f === 'string').slice(0, 3) : [],
})

const same = (t: string) => t.toLowerCase().replace(/[^a-z0-9' ]/g, '').replace(/\s+/g, ' ').trim()

export function checkpointRatingMessages(cue: string, answer: string, seconds: number): ChatMsg[] {
  const words = answer.split(/\s+/).filter(Boolean).length
  return [
    {
      role: 'system',
      content: `You are a certified IELTS speaking examiner. Rate this Part 2 long turn (speech-to-text output, ${seconds}s, ${words} words, ${Math.round((words / Math.max(seconds, 1)) * 60)} wpm; ignore punctuation and likely transcription glitches). Use the public IELTS band descriptors. A turn under 60 seconds cannot score above 5.5 for fluency. Return JSON: {"band":number,"fc":number,"lr":number,"gra":number,"p":number,"notesFa":"3 short Persian sentences: one real strength, the one weakness that costs most band points, and one concrete thing to do this week"}. Pronunciation cannot be heard: keep p near the overall. All bands in steps of 0.5. Be strict and calibrated.`,
    },
    { role: 'user', content: `Cue card: ${cue}\nAnswer: ${answer || '(silence)'}` },
  ]
}
