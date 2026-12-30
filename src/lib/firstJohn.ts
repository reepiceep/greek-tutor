import { FIRST_JOHN_WORDS } from '../data/firstJohn'
import { FIRST_JOHN } from '../data/firstJohnText'
import type { ReadingWord, VocabWord } from '../data/types'
import { type Direction, vocabItemId } from './items'
import { type ItemStats, LEARNED_BOX, rankWeakest, stats } from './progress'
import { courseWord } from './reader'

// 1 John's flashcards: every word in the letter once, with where it occurs.

export interface Occurrence { chapter: number; verse: number; words: ReadingWord[]; index: number }

export interface JohnWord {
  word: VocabWord
  /** The chapter of Mounce that teaches it; undefined for words outside the course. */
  course?: number
  occurrences: Occurrence[]
}

const EXTRA = new Map(FIRST_JOHN_WORDS.map((w) => [w.lemma.normalize('NFC'), w]))

/** MorphGNT writes optional letters in brackets: οὕτω(ς) is the course's οὕτως. */
const headword = (lemma: string) => lemma.replace(/[()]/g, '').normalize('NFC')

function collect(): JohnWord[] {
  const found = new Map<string, JohnWord>()
  FIRST_JOHN.forEach((reading, i) => {
    for (const v of reading.verses) {
      v.words.forEach((w, index) => {
        const lemma = headword(w[1])
        let entry = found.get(lemma)
        if (!entry) {
          const course = courseWord(lemma)
          const word = course?.word ?? EXTRA.get(lemma)
          if (!word) throw new Error(`1 John ${i + 1}:${v.n}: no entry for ${lemma}`)
          entry = { word, course: course?.chapter, occurrences: [] }
          found.set(lemma, entry)
        }
        entry.occurrences.push({ chapter: i + 1, verse: v.n, words: v.words, index })
      })
    }
  })
  return [...found.values()]
}

export const JOHN_WORDS = collect()
export const JOHN_CHAPTERS = FIRST_JOHN.length

export type JohnRange = [number, number]

export const occurrencesIn = (w: JohnWord, [first, last]: JohnRange) =>
  w.occurrences.filter((o) => o.chapter >= first && o.chapter <= last)

/** Progress id: a course word's own, so it counts as the same word everywhere; otherwise one for 1 John. */
export const johnItemId = (w: JohnWord, dir: Direction) =>
  w.course === undefined ? `1john:vocab:${w.word.id}:${dir}` : vocabItemId(w.course, w.word, dir)

export interface JohnCard { entry: JohnWord; dir: Direction }

/**
 * The cards for these chapters of 1 John: least known first, then the most frequent. With `after`, only words not
 * taught by that chapter of Mounce.
 */
export function johnDeck(range: JohnRange, dir: Direction | 'mixed', after?: number): JohnCard[] {
  const dirs: Direction[] = dir === 'mixed' ? ['g2e', 'e2g'] : [dir]
  const cards = JOHN_WORDS
    .filter((w) => occurrencesIn(w, range).length > 0 && (after === undefined || (w.course ?? Infinity) > after))
    .flatMap((entry) => dirs.map((d) => ({ entry, dir: d })))
  const id = (c: JohnCard) => johnItemId(c.entry, c.dir)
  const count = (c: JohnCard) => occurrencesIn(c.entry, range).length
  return rankWeakest(cards, id).sort((a, b) => stats(id(a)).box - stats(id(b)).box || count(b) - count(a))
}

/** A chapter's words that Mounce hasn't taught by `after`, and how many of them you've learned (Greek to English). */
export function johnProgress(chapter: number, after: number, items: Record<string, ItemStats>) {
  const fresh = johnDeck([chapter, chapter], 'g2e', after)
  return { total: fresh.length, learned: fresh.filter((c) => (items[johnItemId(c.entry, 'g2e')]?.box ?? 0) >= LEARNED_BOX).length }
}
