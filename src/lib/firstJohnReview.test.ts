import { describe, expect, it } from 'vitest'
import { JOHN_WORDS, johnItemId } from './firstJohn'
import { johnReview, johnReviewQuestions } from './firstJohnReview'

const DAY = 24 * 60 * 60 * 1000
const now = 100 * DAY
const word = (lemma: string) => JOHN_WORDS.find((w) => w.word.lemma === lemma)!
const seen = (lemma: string, box: number, daysAgo: number) =>
  ({ [johnItemId(word(lemma), 'g2e')]: { box, attempts: 1, correct: 1, lastSeen: now - daysAgo * DAY } })

describe('1 John’s daily review', () => {
  it('asks words met on the cards when they fall due, and leaves Mounce’s words to his own review', () => {
    const r = johnReview({ ...seen('κοινωνία', 2, 2), ...seen('σκοτία', 3, 1), ...seen('λόγος', 2, 2) }, now)
    expect(r.due.map((c) => c.entry.word.lemma)).toEqual(['κοινωνία'])
    expect(r.met).toBe(2)
  })

  it('says when the next is due if none is', () => {
    expect(johnReview(seen('σκοτία', 3, 1), now).nextDue).toBe(now + 2 * DAY)
    expect(johnReview({}, now)).toEqual({ due: [], met: 0, nextDue: undefined })
  })

  it('never offers a second right answer', () => {
    for (let i = 0; i < 40; i++) {
      const [dark] = johnReviewQuestions([{ entry: word('σκοτία'), dir: 'e2g' }])
      expect(dark.options.map((o) => o.key)).not.toContain('σκότος')
      expect(dark.options.map((o) => o.key)).toContain(dark.answer)
      const [trueOne] = johnReviewQuestions([{ entry: word('ἀληθής'), dir: 'g2e' }])
      expect(trueOne.options.map((o) => o.key)).not.toContain('ἀληθινός')
    }
    expect(johnReviewQuestions([{ entry: word('σκοτία'), dir: 'e2g' }])[0].id).toBe('1john:vocab:σκοτία:e2g')
  })
})
