import { describe, expect, it } from 'vitest'
import { JOHN_VERB_ENGLISH } from '../data/firstJohnVerbs'
import { JOHN_VERBS, englishChoices, lemmaChoices, parseParts, verbClues } from './firstJohnVerbs'

const verb = (chapter: number, verse: number, form: string) => {
  const v = JOHN_VERBS.find((x) => x.chapter === chapter && x.verse === verse && x.form === form)
  if (!v) throw new Error(`${form} not in ${chapter}:${verse}`)
  return v
}

describe('the verbs of 1 John', () => {
  it('has every verb, with a meaning, a full parsing and no punctuation', () => {
    expect(JOHN_VERBS).toHaveLength(436)
    expect(new Set(JOHN_VERBS.map((v) => v.id)).size).toBe(436)
    for (const v of JOHN_VERBS) {
      expect(v.gloss, v.lemma).toBeTruthy()
      expect(v.form).not.toMatch(/[,.·;—()]/)
      expect(v.parsing).toMatch(/^(present|imperfect|future|aorist|perfect|pluperfect) (active|middle|passive|middle\/passive) (indicative|subjunctive|imperative|infinitive|participle)/)
      expect(verbClues(v).length).toBeGreaterThan(0)
    }
  })

  it('parses in plain English', () => {
    expect(verb(1, 1, 'ἀκηκόαμεν').parsing).toBe('perfect active indicative, 1st person plural')
    expect(verb(1, 2, 'ἐφανερώθη').parsing).toBe('aorist passive indicative, 3rd person singular')
    expect(verb(1, 6, 'ψευδόμεθα').parsing).toBe('present middle/passive indicative, 1st person plural')
    expect(verb(1, 4, 'πεπληρωμένη').parsing).toBe('perfect middle/passive participle, nominative singular feminine')
  })

  it('every verb can be answered, and asks for what its mood has', () => {
    for (const v of JOHN_VERBS) {
      const lemmas = lemmaChoices(v)
      const english = englishChoices(v)
      expect(new Set(english).size).toBe(4)
      expect(new Set(lemmas).size).toBe(4)
      for (const p of parseParts(v, v.mood, lemmas, english)) {
        expect(p.right.every((r) => p.options.some((o) => o.key === r)), `${v.id} ${p.name}`).toBe(true)
      }
    }
    const names = (v: ReturnType<typeof verb>) => parseParts(v, v.mood, [], []).map((p) => p.name)
    expect(names(verb(1, 1, 'ἀκηκόαμεν'))).toEqual(['tense', 'voice', 'mood', 'person', 'number', 'lemma', 'english'])
    expect(names(verb(1, 4, 'πεπληρωμένη'))).toEqual(['tense', 'voice', 'mood', 'case', 'number', 'gender', 'lemma', 'english'])
  })

  it('accepts middle or passive only where they look the same', () => {
    const voice = (v: ReturnType<typeof verb>) => parseParts(v, v.mood, [], []).find((p) => p.name === 'voice')!.right
    expect(voice(verb(1, 6, 'ψευδόμεθα'))).toEqual(['M', 'P'])
    expect(voice(verb(1, 2, 'ἐφανερώθη'))).toEqual(['P'])
    expect(voice(verb(1, 1, 'ἐθεασάμεθα'))).toEqual(['M'])
  })

  it('every form has its English, and no translation is left over', () => {
    expect(JOHN_VERBS.filter((v) => !v.english).map((v) => `${v.chapter}:${v.verse} ${v.form}`)).toEqual([])
    const used = new Set(JOHN_VERBS.map((v) => v.english))
    expect(Object.entries(JOHN_VERB_ENGLISH).filter(([, e]) => !used.has(e))).toEqual([])
    expect(verb(1, 1, 'ἀκηκόαμεν').english).toBe('we have heard')
    // The same letters, told apart by the parsing.
    expect(verb(2, 27, 'μένετε').english).toBe('you remain')
    expect(verb(2, 28, 'μένετε').english).toBe('remain!')
  })

  it('never offers a second right translation', () => {
    const having = verb(3, 17, 'ἔχοντα')
    const ask = verb(3, 22, 'αἰτῶμεν')
    for (let i = 0; i < 40; i++) {
      expect(englishChoices(having)).not.toContain('the one who has')
      expect(englishChoices(ask)).not.toContain('(if, whatever) we ask')
    }
  })

  it('the English matches the person and number', () => {
    const START: Record<string, RegExp> = { '1S': /^I /, '1P': /\b(we|us) /, '2P': /\byou /, '3P': /\bthey / }
    for (const v of JOHN_VERBS) {
      const want = START[v.person + v.number]
      if (want && v.mood !== 'D') expect(v.english, `${v.chapter}:${v.verse} ${v.form}`).toMatch(want)
    }
  })

  it('warns about look-alikes', () => {
    expect(verbClues(verb(2, 28, 'μένετε')).join(' ')).toContain('statement or a command')
    expect(verbClues(verb(2, 15, 'ἀγαπᾶτε')).join(' ')).toContain('the imperative too')
    expect(verbClues(verb(2, 20, 'οἴδατε'))[0]).toContain('present in meaning')
  })
})
