import { FIRST_JOHN } from '../data/firstJohnText'
import { JOHN_VERB_ENGLISH } from '../data/firstJohnVerbs'
import type { ReadingWord } from '../data/types'
import { shuffle } from './progress'
import { CASE, GENDER, MOOD, NUMBER, PERSON, TENSE, VOICE, bareWord, describeParse, gloss, grammarChapter } from './reader'

// Every verb in 1 John, in order, with its parsing: listed by verse, and practised.

export interface JohnVerb {
  /** Progress id: where it stands in the letter. */
  id: string
  chapter: number
  verse: number
  /** The whole verse, and which word of it this is. */
  words: ReadingWord[]
  index: number
  /** The form as printed, without punctuation. */
  form: string
  lemma: string
  /** The dictionary form's meaning. */
  gloss: string
  /** What this form means here: “we have heard.” */
  english: string
  person: string
  tense: string
  voice: string
  mood: string
  kase: string
  number: string
  gender: string
  /** "perfect active indicative, 1st person plural" */
  parsing: string
  /** The chapter of Mounce that teaches this form. */
  taught: number
}

// Accents change with a word's neighbors (ἔστιν, ἐστιν, ἐστίν) and the first word of a sentence is capitalized.
const plain = (key: string) => {
  const [form, code] = key.split('|')
  return `${form.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()}|${code}`
}
const ENGLISH = new Map(Object.entries(JOHN_VERB_ENGLISH).map(([k, v]) => [plain(k), v]))

export const isVerb = (w: ReadingWord) => w[2] === 'V'

/** Middle and passive look the same everywhere but the future and aorist. */
export function sharesVoice(tense: string, voice: string): boolean {
  return voice !== 'A' && 'PIXY'.includes(tense)
}

export const JOHN_VERBS: JohnVerb[] = FIRST_JOHN.flatMap((reading, i) => reading.verses.flatMap((v) => v.words.flatMap((w, index) => {
  if (!isVerb(w)) return []
  const [person, tense, voice, mood, kase, number, gender] = w[3].split('')
  return [{
    id: `1john:verb:${i + 1}:${v.n}:${index}`, chapter: i + 1, verse: v.n, words: v.words, index,
    form: bareWord(w[0]), lemma: w[1], gloss: gloss(w[1]),
    english: ENGLISH.get(plain(`${bareWord(w[0])}|${w[3].replaceAll('-', '')}`)) ?? '',
    person, tense, voice, mood, kase, number, gender,
    parsing: parsingOf(w[2], w[3]), taught: grammarChapter(w),
  }]
})))

/** The parsing in words. Where middle and passive share their forms, the form is "middle/passive," used as one of them. */
function parsingOf(pos: string, parse: string): string {
  const text = describeParse(pos, parse)
  return sharesVoice(parse[1], parse[2]) ? text.replace(/ (middle|passive) (.*)$/, ' middle/passive $2') : text
}

export type PartName = 'lemma' | 'tense' | 'voice' | 'mood' | 'person' | 'number' | 'case' | 'gender' | 'english'
export interface Part { name: PartName; label: string; options: { key: string; label: string }[]; right: string[] }

const options = (map: Record<string, string>, keys: string) => [...keys].map((key) => ({ key, label: map[key] }))
const LEMMAS = [...new Set(JOHN_VERBS.map((v) => v.lemma))]

/** Four dictionary forms to choose from, the right one among them. */
export function lemmaChoices(v: JohnVerb): string[] {
  return shuffle([v.lemma, ...shuffle(LEMMAS.filter((l) => l !== v.lemma)).slice(0, 3)])
}

// Verbs whose English overlaps, so one is never a wrong answer for another.
const ALIKE = [['ὁράω', 'θεάομαι', 'θεωρέω'], ['γινώσκω', 'οἶδα'], ['λέγω', 'λαλέω'], ['ἀπαγγέλλω', 'ἀναγγέλλω'], ['αἰτέω', 'ἐρωτάω'], ['τηρέω', 'φυλάσσω'], ['καθαρίζω', 'ἁγνίζω'], ['ἔρχομαι', 'ἥκω']]

/** The same verb parsed the same way but for voice, case or gender: “the one who has” and “having” would both be right. */
const sameSense = (a: JohnVerb, b: JohnVerb) => a.lemma === b.lemma && a.tense === b.tense && a.mood === b.mood && a.person === b.person && a.number === b.number

/** Four translations to choose from: other forms of the same verb first, which only the parsing tells apart. */
export function englishChoices(v: JohnVerb): string[] {
  const alike = ALIKE.find((g) => g.includes(v.lemma)) ?? []
  const others = [...shuffle(JOHN_VERBS.filter((o) => o.lemma === v.lemma && !sameSense(o, v))), ...shuffle(JOHN_VERBS.filter((o) => o.lemma !== v.lemma && !alike.includes(o.lemma)))]
  return shuffle([...new Set([v.english, ...others.map((o) => o.english)])].slice(0, 4))
}

/**
 * What to answer for a verb, in the order Mounce parses: tense, voice, mood, then what the chosen mood calls for (person
 * and number; case, number and gender for a participle; nothing more for an infinitive), the lemma, and the English.
 */
export function parseParts(v: JohnVerb, mood: string | undefined, lemmas: string[], english: string[]): Part[] {
  const number: Part = { name: 'number', label: 'Number', options: options(NUMBER, 'SP'), right: [v.number] }
  return [
    { name: 'tense', label: 'Tense', options: options(TENSE, 'PIFAXY'), right: [v.tense] },
    { name: 'voice', label: 'Voice', options: options(VOICE, 'AMP'), right: sharesVoice(v.tense, v.voice) ? ['M', 'P'] : [v.voice] },
    { name: 'mood', label: 'Mood', options: options(MOOD, 'ISDNP'), right: [v.mood] },
    ...(!mood || mood === 'N' ? [] : mood === 'P'
      ? [
          { name: 'case', label: 'Case', options: options(CASE, 'NGDA'), right: [v.kase] } as Part,
          number,
          { name: 'gender', label: 'Gender', options: options(GENDER, 'MFN'), right: [v.gender] } as Part,
        ]
      : [{ name: 'person', label: 'Person', options: options(PERSON, '123'), right: [v.person] } as Part, number]),
    { name: 'lemma', label: 'Lemma', options: lemmas.map((l) => ({ key: l, label: l })), right: [v.lemma] },
    { name: 'english', label: 'English', options: english.map((e) => ({ key: e, label: e })), right: [v.english] },
  ]
}

/** How to recognize the form, and what it means: a line or two for the tense, one for the mood, and any look-alike. */
export function verbClues(v: JohnVerb): string[] {
  const clues: string[] = []
  const indicative = v.mood === 'I'
  if (v.lemma === 'οἶδα') clues.push('οἶδα is perfect in form but present in meaning: “I know.”')
  else if (v.lemma === 'εἰμί') clues.push('A form of εἰμί, “I am”: irregular, so learn it by heart.')
  else if (v.tense === 'P') clues.push('Present: the present stem, with no augment and no tense marker. The action is seen as going on.')
  else if (v.tense === 'I') clues.push('Imperfect: an augment in front of the present stem. Ongoing action in the past.')
  else if (v.tense === 'F') clues.push('Future: usually a σ before the ending; verbs in λ, μ, ν, ρ have contracted endings instead (μενεῖτε). “Will …”')
  else if (v.tense === 'A') {
    clues.push(`Aorist: ${indicative ? 'an augment in front, and' : 'no augment outside the indicative, but'} usually σα, a changed stem, or θη in the passive. ${indicative ? 'Usually a simple past.' : 'The action is seen as a whole.'}`)
  } else if (v.tense === 'X') clues.push('Perfect: the beginning is usually doubled (reduplication), often with κα in the active. A finished action whose result lasts: “have …”')
  else if (v.tense === 'Y') clues.push('Pluperfect: a reduplicated stem with κει before the ending. “Had …”')

  if (v.mood === 'S') clues.push('Subjunctive: a long connecting vowel (ω or η), often after ἵνα, ἐάν or ὅταν.')
  if (v.mood === 'D') clues.push(v.person === '3' ? 'Imperative, 3rd person: “let him …”' : 'Imperative: a command.')
  if (v.mood === 'N') clues.push('Infinitive: “to …” It has no person or number.')
  if (v.mood === 'P') clues.push('Participle: a verbal adjective, so it has case, number and gender like a noun.')

  if (sharesVoice(v.tense, v.voice)) clues.push(`Middle and passive look the same in this tense; here it is ${VOICE[v.voice]}.`)
  if (v.tense === 'P' && v.voice === 'A' && v.lemma !== 'εἰμί') {
    const contractA = /άω$/.test(v.lemma)
    if (contractA && 'ISD'.includes(v.mood) && !(v.mood === 'D' && v.person === '3')) {
      clues.push(`In -άω verbs the present indicative and subjunctive look the same${v.person === '2' && v.number === 'P' ? ', and here the imperative too' : ''}. The sentence decides.`)
    } else if (v.person === '2' && v.number === 'P' && (v.mood === 'I' || v.mood === 'D')) {
      clues.push('The 2nd plural looks the same as a statement or a command. The sentence decides.')
    }
  }
  return clues
}
