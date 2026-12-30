import { describe, expect, it } from 'vitest'
import { FIRST_JOHN_WORDS } from '../data/firstJohn'
import { FIRST_JOHN } from '../data/firstJohnText'
import { JOHN_WORDS, johnDeck, johnItemId } from './firstJohn'
import { courseWord } from './reader'

const find = (lemma: string) => JOHN_WORDS.find((w) => w.word.lemma === lemma)!

describe('1 John flashcards', () => {
  it('has the whole letter, every verse in order', () => {
    expect(FIRST_JOHN.map((c) => c.verses.length)).toEqual([10, 29, 24, 21, 21])
    for (const c of FIRST_JOHN) expect(c.verses.map((v) => v.n)).toEqual(c.verses.map((_, i) => i + 1))
  })

  it('its own word list has only words of 1 John that the course lacks, once each', () => {
    const lemmas = FIRST_JOHN_WORDS.map((w) => w.lemma)
    expect(new Set(lemmas).size).toBe(lemmas.length)
    expect(lemmas.filter((l) => courseWord(l))).toEqual([])
    expect(lemmas.filter((l) => !find(l))).toEqual([])
    for (const w of FIRST_JOHN_WORDS) expect(w.lexical?.startsWith(w.lemma) ?? true).toBe(true)
  })

  it('has a meaning for every word, and one card per word', () => {
    expect(JOHN_WORDS).toHaveLength(233)
    expect(JOHN_WORDS.filter((w) => !w.word.gloss)).toEqual([])
    const ids = johnDeck([1, 5], 'mixed').map((c) => johnItemId(c.entry, c.dir))
    expect(new Set(ids).size).toBe(466)
  })

  it('course words share the chapter flashcards’ progress', () => {
    expect(johnItemId(find('λόγος'), 'g2e')).toMatch(/^ch4:vocab:/)
    expect(johnItemId(find('τεκνίον'), 'g2e')).toBe('1john:vocab:τεκνίον:g2e')
  })

  it('narrows to a chapter and to new words, the most frequent first', () => {
    const ch5 = johnDeck([5, 5], 'g2e').map((c) => c.entry.word.lemma)
    expect(ch5).toContain('εἴδωλον')
    expect(ch5).not.toContain('χρῖσμα')
    const fresh = johnDeck([1, 5], 'g2e', 36)
    expect(fresh).toHaveLength(FIRST_JOHN_WORDS.length)
    expect(fresh[0].entry.occurrences.length).toBe(7)
  })
})
