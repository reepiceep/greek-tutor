import type { ChoiceQuestion } from '../components/ChoiceQuiz'
import { FIRST_JOHN_WORDS } from '../data/firstJohn'
import type { Chapter } from '../data/types'
import { JOHN_WORDS, type JohnCard, johnItemId } from './firstJohn'
import { type ItemStats, dueAt, isDue, shuffle } from './progress'
import { vocabQuestion } from './questions'
import { SESSION_SIZE } from './review'

// 1 John's daily review: the words outside Mounce's lists that you've met on the flashcards, when they fall due.
// Course words come up in the course's own review, so they aren't asked twice.

const CARDS: JohnCard[] = JOHN_WORDS.filter((w) => w.course === undefined)
  .flatMap((entry) => [{ entry, dir: 'g2e' as const }, { entry, dir: 'e2g' as const }])

export function johnReview(items: Record<string, ItemStats>, now: number) {
  const tried = CARDS.flatMap((card) => {
    const s = items[johnItemId(card.entry, card.dir)]
    return s ? [{ card, s }] : []
  })
  // Shakiest first, then the longest overdue.
  const due = tried.filter((t) => isDue(t.s, now)).sort((a, b) => a.s.box - b.s.box || dueAt(a.s) - dueAt(b.s)).map((t) => t.card)
  return { due, met: tried.length, nextDue: due.length || !tried.length ? undefined : Math.min(...tried.map((t) => dueAt(t.s))) }
}

/** One session's questions. Wrong answers are other words of 1 John, never one with the same meaning. */
export function johnReviewQuestions(due: JohnCard[]): ChoiceQuestion[] {
  const pool = { number: 0, vocab: FIRST_JOHN_WORDS } as Chapter
  return shuffle(due.slice(0, SESSION_SIZE)).map((c) => ({ ...vocabQuestion(pool, c.entry.word, c.dir), id: johnItemId(c.entry, c.dir) }))
}
