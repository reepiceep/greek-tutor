import { expect, it } from 'vitest'
import { checkEnglish } from '../lib/greek'
import { CHAPTERS } from './chapters'

const words = CHAPTERS.filter((c) => c.number >= 10 && c.number <= 30).flatMap((c) => c.vocab)

it('chapters 10–30 give a root for every word BBG gives one', () => {
  expect(words.filter((w) => w.pos !== 'preposition').filter((w) => !w.roots?.length).map((w) => w.lemma))
    .toEqual([
      'εἰ', 'εἰ μή', 'ἤδη', 'ἄν', 'ἡμεῖς', 'ἴδε', 'ἰδού', 'οὐδέ', 'ὑμεῖς', 'ὧδε', 'εὐθύς', 'μέν', 'ὅπως', 'οὖν', 'πάλιν', 'ἤ', 'πῶς',
      'ὅτε', 'οὕτως', 'τέ', 'ὅπου', 'τότε', 'ὅταν', 'ὡς', 'ἐκεῖ',
      'ἔτι', 'οὔτε', 'διό', 'μᾶλλον', 'δύο', 'οὗ', 'ἔφη', 'οὐχί', 'μηδέ',
    ])
})

it('roots are bare: no accents (breathings only) and no asterisk, which is added when shown', () => {
  for (const r of words.flatMap((w) => w.roots ?? [])) {
    expect(r.normalize('NFD').replace(/\u0313|\u0314|\u032f/g, ''), r).toMatch(/^[α-ως]+$/)
  }
})

it('a compound’s prefix is the preposition its lemma starts with', () => {
  const bare = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const compounds = words.filter((w) => w.pos === 'verb' && w.prefix)
  expect(compounds).toHaveLength(17)
  // ἐκ becomes ἐξ before a vowel; the others at most lose their last vowel.
  for (const w of compounds) expect(bare(w.lemma).startsWith(bare(w.prefix!).slice(0, w.prefix === 'ἐκ' ? 1 : -1)), w.lemma).toBe(true)
})

it('chapters 10–20: typing any meaning shown for a word is accepted', () => {
  for (const w of CHAPTERS.filter((c) => c.number >= 10 && c.number <= 20).flatMap((c) => c.vocab)) {
    if (w.pos === 'preposition' || w.id === 'an') continue
    const shown = w.gloss.replace(/(singular|plural|adverb): /g, '').replace(/ \((adj|noun|adv|plural|often untranslated)\)/g, '').replace(/; εἰς τὸν αἰῶνα:/, ';').replace(/[?!]/g, ';')
    expect(checkEnglish(shown, w.accept), `${w.lemma}: ${shown}`).toBe(true)
  }
})
