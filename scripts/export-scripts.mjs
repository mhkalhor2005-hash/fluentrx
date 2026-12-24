// Prints the listening scripts as JSON for make-audio.py
import { LISTENING_DAILY } from '../src/data/study/listeningDaily.ts'
import { LISTENING_IELTS } from '../src/data/study/listeningIelts.ts'

console.log(JSON.stringify([...LISTENING_DAILY, ...LISTENING_IELTS].map(({ id, voices, lines }) => ({ id, voices, lines }))))
