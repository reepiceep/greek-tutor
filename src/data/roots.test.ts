import { expect, it } from 'vitest'
import { CHAPTERS } from './chapters'

const words = CHAPTERS.filter((c) => c.number >= 21 && c.number <= 30).flatMap((c) => c.vocab)

it('chapters 21–30 give a root for every word BBG gives one', () => {
  expect(words.filter((w) => !w.roots?.length).map((w) => w.lemma))
    .toEqual(['ἔτι', 'οὔτε', 'διό', 'μᾶλλον', 'δύο', 'οὗ', 'ἔφη', 'οὐχί', 'μηδέ'])
})

it('roots are bare: no accents (breathings only) and no asterisk, which is added when shown', () => {
  for (const r of words.flatMap((w) => w.roots ?? [])) {
    expect(r.normalize('NFD').replace(/\u0313|\u0314|\u032f/g, ''), r).toMatch(/^[α-ω]+$/)
  }
})

it('a compound’s prefix is the preposition its lemma starts with', () => {
  const bare = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const compounds = words.filter((w) => w.prefix)
  expect(compounds).toHaveLength(12)
  // ἐκ becomes ἐξ before a vowel; the others at most lose their last vowel.
  for (const w of compounds) expect(bare(w.lemma).startsWith(bare(w.prefix!).slice(0, w.prefix === 'ἐκ' ? 1 : -1)), w.lemma).toBe(true)
})
