import { expect, it } from 'vitest'
import { checkEnglish } from '../lib/greek'
import { CHAPTERS } from './chapters'

const words = CHAPTERS.filter((c) => c.number >= 4).flatMap((c) => c.vocab)

it('chapters 4–36 give a root for every word BBG gives one', () => {
  expect(words.filter((w) => w.pos !== 'preposition').filter((w) => !w.roots?.length).map((w) => w.lemma))
    .toEqual([
      'ἀμήν', 'ἐγώ', 'καί', 'δέ', 'νῦν', 'ὁ', 'ὅτι', 'οὐ', 'γάρ', 'εἶπεν', 'μή', 'σύ', 'ὥστε', 'ἀλλά', 'ἦν', 'ἵνα', 'ἀπεκρίθη', 'ἐάν', 'καθώς', 'μου',
      'εἰ', 'εἰ μή', 'ἤδη', 'ἄν', 'ἡμεῖς', 'ἴδε', 'ἰδού', 'οὐδέ', 'ὑμεῖς', 'ὧδε', 'εὐθύς', 'μέν', 'ὅπως', 'οὖν', 'πάλιν', 'ἤ', 'πῶς',
      'ὅτε', 'οὕτως', 'τέ', 'ὅπου', 'τότε', 'ὅταν', 'ὡς', 'ἐκεῖ',
      'ἔτι', 'οὔτε', 'διό', 'μᾶλλον', 'δύο', 'οὗ', 'ἔφη', 'οὐχί', 'μηδέ', 'εἴτε',
    ])
})

it('roots are bare: no accents (only breathings and the diaeresis) and no asterisk, which is added when shown', () => {
  for (const r of words.flatMap((w) => w.roots ?? [])) {
    expect(r.normalize('NFD').replace(/\u0313|\u0314|\u0308|\u032f/g, ''), r).toMatch(/^[α-ως]+$/)
  }
})

it('a compound’s prefix is the preposition its lemma starts with', () => {
  const bare = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const compounds = words.filter((w) => w.pos === 'verb' && w.prefix)
  expect(compounds).toHaveLength(25)
  // ἐκ becomes ἐξ before a vowel and ἀπό ἀφ᾽ before a rough breathing (ἀφίημι); the others at most lose their last vowel.
  for (const w of compounds) expect(bare(w.lemma).startsWith(bare(w.prefix!).slice(0, w.prefix === 'ἐκ' || w.lemma === 'ἀφίημι' ? 1 : -1)), w.lemma).toBe(true)
})

it('chapters 4–36: typing any meaning shown for a word is accepted', () => {
  for (const w of CHAPTERS.filter((c) => c.number >= 4).flatMap((c) => c.vocab)) {
    if (w.pos === 'preposition' || w.id === 'an') continue
    const shown = w.gloss.replace(/(singular|plural noun|plural|adjective|adverb|noun|active|middle|intransitive|transitive): /g, '').replace(/ \((adj|noun|adv|singular|plural|often untranslated|genitive of ἐγώ)\)/g, '').replace(/; εἰς τὸν αἰῶνα:/, ';').replace(' (him, her)', ', him, her').replace(' (them)', ', them').replace('; “ ” (quotation marks)', '').replace('(one)', 'one').replace('(appointed) time', 'appointed time, time').replace(/[?!]/g, ';')
    expect(checkEnglish(shown, w.accept), `${w.lemma}: ${shown}`).toBe(true)
  }
})
