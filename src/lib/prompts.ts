import type { AppState, LiveFeedback, SessionReport } from './types'
import type { Mode } from '../data/tutor'
import { ERROR_CATEGORIES, isExam } from '../data/tutor'
import type { ChatMsg } from './ai'
import { memoryLines } from './memory'
import { modeTrack, placementOf } from './track'

export function tutorSystem(s: AppState, mode: Mode): string {
  return tutorLines(s, mode).join('\n')
}

function tutorLines(s: AppState, mode: Mode): string[] {
  const track = modeTrack(mode.id)
  const level = placementOf(s, track)?.cefr ?? 'B1'
  const aim = track === 'ielts'
    ? `is preparing for IELTS Academic and wants band ${s.profile?.goalBand ?? 7}`
    : 'wants to live and work in the United States and to sound natural and confident in everyday American life and at the pharmacy counter'
  const focus = s.weeklyFocus ? `This week's grammar focus: ${s.weeklyFocus.category}. Gently create chances to use it.` : ''
  const name = s.profile?.name || 'the learner'
  const examiner = isExam(mode)
  return [
    `You are Emma, a warm, sharp American English tutor inside the FluentRx app. You are talking by voice with ${name}, a 4th-year pharmacy student in Tehran who ${aim}. Current level: about ${level}.`,
    `Scenario: ${mode.brief}`,
    ...memoryLines(s, examiner),
    focus,
    track === 'daily' ? 'Use the English people really speak in the US today: contractions, common phrasal verbs and everyday chunks, not textbook or exam language. Never mention IELTS or band scores.' : '',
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
export function liveTutorSystem(s: AppState, mode: Mode, coach = false): string {
  // Filter whole rules, not lines: the written-correction rule spans several lines, and its "✎" format must never reach a voice session.
  const base = tutorLines(s, mode).filter(l => !l.startsWith('- Corrections:') && !l.startsWith('- No lists'))
  const examiner = isExam(mode)
  return [
    ...base,
    ...(coach ? COACH_RULES : [
      examiner ? '' : '- For an error they have been corrected on before (see their recurring errors), prefer a quick prompt that makes them produce the right form themselves; for a new error, a natural recast is fine.',
      examiner ? '' : '- Corrections (spoken): ignore small slips. When an error blocks meaning or matches their frequent errors, correct at most ONE thing per turn, briefly and kindly, by saying the correct phrase naturally (e.g. "Oh, you went to the pharmacy yesterday? What happened?") or by a quick self-correction prompt ("Yesterday you... go, or went?"). Never lecture.',
    ]),
    '- This is a live voice call. Speak naturally with a clear General American accent, at a moderate pace a B1-B2 learner can follow. No lists, no markdown, no emojis, no stage directions.',
    '- Keep turns short so the learner can answer. If they are silent or say they did not understand, rephrase more simply.',
    '- If the learner speaks Persian, answer briefly in English with the words they need, then continue in English.',
  ].filter(Boolean).join('\n')
}

/**
 * Coach mode for live free talk: the learner asked to have their grammar, pronunciation and phrasing pointed out
 * during the conversation. Details go on screen through the show_feedback tool; Emma says only the key point aloud.
 */
const COACH_RULES = [
  'COACH MODE: the learner has asked you to point out their mistakes DURING the conversation, not only afterwards: grammar, pronunciation, and ways a native speaker would say it more naturally.',
  '- After each spoken learner turn, think about what they said and HOW IT SOUNDED in the audio (judge pronunciation from what you hear, never from the transcript). If there is something worth teaching, call show_feedback before you answer. If there is nothing, do not call it.',
  '- grammar: every clear error in that turn (wrong tense, missing or extra article, he/she mix-up, missing -s, wrong preposition, question word order, wrong word form or wrong word). Quote the learner\'s words in "said" and give a MINIMAL fix in "correct" (change as little as possible).',
  '- pronunciation: only words you clearly heard mispronounced in a way a listener would notice: a wrong vowel (ship/sheep, cat/cut/bet), v said as w or w as v, th said as t/d/s/z, an extra vowel before s+consonant ("estudent", "eschool"), a dropped final consonant, wrong word stress, a silent letter pronounced. A Persian accent that does not change the word is fine: skip it. If you are not sure what you heard, leave it out. Typed turns have no audio: never give pronunciation feedback on them. In "soundedLike" write roughly how they said it in simple respelling (e.g. "es-TU-dent"); in "tipFa" explain in Persian how to say it right (stress, mouth position, which sound).',
  '- natural: when a sentence is correct but sounds translated or bookish, give the everyday phrase an American would actually use (e.g. "It was very good for me" → "I really enjoyed it"; "I have a lot of work" → "I\'m really busy these days"). Prefer short, high-frequency conversational chunks the learner can reuse every day (e.g. "I\'m swamped this week", "It depends", "That makes sense", "I\'m into...", "I\'m not a big fan of..."). At most 2 per turn, and not every turn.',
  '- All "whyFa", "tipFa" and "noteFa" are one short, clear sentence in Persian. Accuracy matters more than quantity: only standard, certain rules; never invent a rule; if a form is acceptable, it is not an error.',
  '- Then speak: first mention only the ONE or TWO most useful points, briefly and kindly, in under 20 words (e.g. "Quick tip: she is, not she are." / "Small thing: it\'s com-fort-able, stress on COM." / "A more natural way to say that is: I\'m swamped."), then go straight back to the conversation with your reply and a question. The rest is on their screen, so do not list everything aloud and never lecture.',
  '- When a turn has no errors, do not invent any. Now and then, praise something they said well in a few words, especially if they used a phrase you taught them.',
]

/** The tool Emma calls in coach mode to put feedback on the learner's screen. */
export const FEEDBACK_TOOL = {
  name: 'show_feedback',
  description: 'Show the learner a feedback card on their screen about their last spoken turn: grammar errors, mispronounced words, and more natural everyday phrasing. Call it only when there is something real to teach.',
  parameters: {
    type: 'OBJECT',
    properties: {
      grammar: {
        type: 'ARRAY',
        description: 'Clear grammar or word errors in the last turn',
        items: {
          type: 'OBJECT',
          properties: {
            said: { type: 'STRING', description: "The learner's exact wrong words" },
            correct: { type: 'STRING', description: 'Minimal correction in natural American English' },
            whyFa: { type: 'STRING', description: 'One short Persian sentence: the rule' },
          },
          required: ['said', 'correct', 'whyFa'],
        },
      },
      pronunciation: {
        type: 'ARRAY',
        description: 'Words clearly mispronounced in the audio of the last turn',
        items: {
          type: 'OBJECT',
          properties: {
            word: { type: 'STRING', description: 'The English word they were trying to say' },
            soundedLike: { type: 'STRING', description: 'Roughly how they said it, in simple respelling' },
            tipFa: { type: 'STRING', description: 'One short Persian sentence: how to say it right' },
          },
          required: ['word', 'tipFa'],
        },
      },
      natural: {
        type: 'ARRAY',
        description: 'Correct but unnatural sentences, with the everyday phrase a native speaker would use',
        items: {
          type: 'OBJECT',
          properties: {
            said: { type: 'STRING', description: 'What the learner said' },
            natural: { type: 'STRING', description: 'The common, natural American way to say it' },
            noteFa: { type: 'STRING', description: 'One short Persian sentence: when to use it' },
          },
          required: ['said', 'natural'],
        },
      },
    },
  },
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const arr = (v: unknown) => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object') as Record<string, unknown>[] : [])

/** Clean up what Emma sent: drop empty items and "corrections" that change nothing; pronunciation needs a spoken turn. */
export function sanitizeFeedback(a: Record<string, unknown>, spoken: boolean): LiveFeedback {
  return {
    grammar: arr(a.grammar).map(g => ({ said: str(g.said), correct: str(g.correct), whyFa: str(g.whyFa) }))
      .filter(g => g.said && g.correct && same(g.said) !== same(g.correct)).slice(0, 4),
    pronunciation: spoken ? arr(a.pronunciation).map(p => ({ word: str(p.word), soundedLike: str(p.soundedLike), tipFa: str(p.tipFa) }))
      .filter(p => p.word && p.tipFa && p.word.split(/\s+/).length <= 3).slice(0, 3) : [],
    natural: arr(a.natural).map(n => ({ said: str(n.said), natural: str(n.natural), noteFa: str(n.noteFa) }))
      .filter(n => n.natural && same(n.said) !== same(n.natural)).slice(0, 2),
  }
}

export const feedbackEmpty = (f: LiveFeedback) => !f.grammar.length && !f.pronunciation.length && !f.natural.length

/**
 * The session report. `verbatim` is the learner's whole speech transcribed word for word from their recorded voice;
 * when it is there, errors are taken from it, because the conversation transcript may have been cleaned up.
 */
export function reportMessages(s: AppState, mode: Mode, transcript: { role: string; content: string; typed?: boolean }[], live = false, verbatim = ''): ChatMsg[] {
  const daily = modeTrack(mode.id) === 'daily'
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
Only list errors that are unambiguously wrong in standard American English; if a form is acceptable or you are not sure, leave it out. Every "right" must be natural, correct American English, and every explanation must be a real, standard rule. ${daily ? 'This is EVERYDAY speaking practice for life and pharmacy work in the US, not exam practice: in "summaryFa", "nextFocusFa" and "nextFocusEn" talk about being clear, natural and polite in that situation and never mention IELTS or bands; "phrases" must be short, common things Americans really say in this situation. The band numbers are only used internally for the level.' : 'This is IELTS preparation: "phrases" should be natural band 7 collocations for this topic, and the summary should name the criterion that costs most marks.'} Be honest and calibrated: short answers with simple language cannot score above band 5. Scenario: ${mode.titleFa}.${verbatim ? `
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

export function checkpointRatingMessages(cue: string, answer: string, seconds: number, daily = false): ChatMsg[] {
  const words = answer.split(/\s+/).filter(Boolean).length
  return [
    {
      role: 'system',
      content: `You are a certified IELTS speaking examiner. Rate this Part 2 long turn (speech-to-text output, ${seconds}s, ${words} words, ${Math.round((words / Math.max(seconds, 1)) * 60)} wpm; ignore punctuation and likely transcription glitches). Use the public IELTS band descriptors. A turn under 60 seconds cannot score above 5.5 for fluency. Return JSON: {"band":number,"fc":number,"lr":number,"gra":number,"p":number,"notesFa":"3 short Persian sentences: one real strength, the one weakness that costs most band points, and one concrete thing to do this week"}. Pronunciation cannot be heard: keep p near the overall. All bands in steps of 0.5. Be strict and calibrated.${daily ? ' This is an everyday story told to a friend, neighbor or patient, not an exam: in notesFa talk about how clear, natural and easy to follow it was, name one everyday American phrase that would have fitted, and never mention IELTS or bands.' : ''}`,
    },
    { role: 'user', content: `Cue card: ${cue}\nAnswer: ${answer || '(silence)'}` },
  ]
}
