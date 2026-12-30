import type { View } from '../App'
import type { Chapter, TopicView } from '../data/types'

/** The screens of the 1 John section. */
export type JohnView = 'home' | 'today' | 'read' | 'cards' | 'verbs'

/** Labels for the chapter-specific practice screens, used by the nav bar and the dashboard. */
export const TOPIC_META: Record<TopicView, { nav: string; title: string; description: string; glyph: string }> = {
  paradigm: { nav: 'εἰμί', title: 'εἰμί drill', description: 'Paradigm, subject & predicate, enclitics', glyph: 'ε' },
  prepositions: { nav: 'Prepositions', title: 'Prepositions', description: 'Meaning by case, phrases, sentences, diagram, elision', glyph: 'π' },
  adjectives: { nav: 'Adjectives', title: 'Adjectives', description: 'Forms, parsing, agreement, and attributive / predicate / substantival', glyph: 'ἀ' },
  pronouns: { nav: 'Pronouns', title: 'Personal pronouns', description: 'ἐγώ, σύ, ἡμεῖς, ὑμεῖς: forms, meaning, verses, new nouns', glyph: 'ἐγ' },
  autos: { nav: 'αὐτός', title: 'αὐτός', description: 'Forms, and its three uses: he/she/it, -self, the same', glyph: 'αὐ' },
  demonstratives: { nav: 'Demonstratives', title: 'Demonstratives', description: 'οὗτος and ἐκεῖνος: forms, agreement, pronoun or adjective', glyph: 'οὗ' },
  relative: { nav: 'Relative pronoun', title: 'Relative pronoun', description: 'ὅς, ἥ, ὅ: forms, article or relative, antecedent and case', glyph: 'ὅς' },
  verbs: { nav: 'Verbs', title: 'Introduction to verbs', description: 'Person, number, tense and aspect, voice, mood; the parts of a verb', glyph: 'ω' },
  participles: { nav: 'Participles', title: 'Introduction to participles', description: 'Verbal adjectives: aspect, voice, agreement, and word structure', glyph: 'ντ' },
  ptcPresent: { nav: 'Present participles', title: 'Present adverbial participles', description: 'λύων and λυόμενος: ντ and μενο/η, agreement, “while,” and verses', glyph: 'ων' },
  ptcAorist: { nav: 'Aorist participles', title: 'Aorist adverbial participles', description: 'λύσας, λαβών, λυθείς: σα, second aorists, θε, “after,” and present or aorist', glyph: 'σας' },
  ptcAdjectival: { nav: 'Adjectival participles', title: 'Adjectival participles', description: 'ὁ πιστεύων: the article, attributive or substantival, and “the one who …”', glyph: 'ὁ' },
  ptcPerfect: { nav: 'Perfect participles', title: 'Perfect participles and genitive absolutes', description: 'λελυκώς and λελυμένος: reduplication, οτ and υια, and genitive absolutes', glyph: 'κώς' },
  subjunctive: { nav: 'Subjunctive', title: 'Subjunctive', description: 'λύω, λύῃς, λύῃ: lengthened vowels, no augment, and ἵνα, ἐάν, “let us”', glyph: 'ῃ' },
  infinitive: { nav: 'Infinitive', title: 'Infinitive', description: 'λύειν, λῦσαι, λυθῆναι: forms, and complementary, purpose, result, time, cause, and τὸ ζῆν', glyph: 'ειν' },
  imperative: { nav: 'Imperative', title: 'Imperative', description: 'λῦε, λυέτω, λῦσον, λύθητι: commands, “let him …,” and prohibitions with μή', glyph: 'ε!' },
  mi: { nav: 'δίδωμι', title: 'δίδωμι', description: 'μι verbs: reduplication, long and short stem vowels, no connecting vowel, and ἔδωκα', glyph: 'μι' },
  miMoods: { nav: 'δίδωμι & “if”', title: 'δίδωμι outside the indicative; conditional sentences', description: 'δῶ, δός, δοῦναι, διδούς; and first, second and third class conditions', glyph: 'εἰ' },
  mi2: { nav: 'ἵστημι, τίθημι', title: 'ἵστημι, τίθημι, δείκνυμι, ἀφίημι', description: 'The other μι verbs: roots, reduplication, ἔστησα or ἔστην, and which verb is it?', glyph: 'στα' },
  present: { nav: 'Present tense', title: 'Present active indicative', description: 'λύω and its endings: form, parse and translate, in charts and in verses', glyph: 'ω' },
  contract: { nav: 'Contract verbs', title: 'Contract verbs', description: 'ἀγαπάω, ποιέω, πληρόω: the contraction rules, forms, and verses', glyph: 'ῶ' },
  middle: { nav: 'Middle/passive', title: 'Present middle/passive', description: 'λύομαι and middle-only verbs like ἔρχομαι: endings, forms, active or passive, and verses', glyph: 'μαι' },
  future: { nav: 'Future', title: 'Future indicative', description: 'λύσω and λύσομαι: the σ, the Square of Stops, lengthened vowels, ἔσομαι, and present or future', glyph: 'σω' },
  roots: { nav: 'Other futures', title: 'Verbal roots and other futures', description: 'Roots and present stems; liquid futures (μενῶ, ἀποστελῶ) and changed stems (ὄψομαι, γνώσομαι)', glyph: 'ῶ' },
  imperfect: { nav: 'Imperfect', title: 'Imperfect indicative', description: 'ἔλυον and ἐλυόμην: the augment, secondary endings, contract verbs, and present or imperfect', glyph: 'ἐ' },
  aorist: { nav: 'Second aorist', title: 'Second aorist', description: 'ἔλαβον and ἐγενόμην: aorist stems, simple past, and imperfect or aorist', glyph: 'ον' },
  aorist1: { nav: 'First aorist', title: 'First aorist', description: 'ἔλυσα and ἐλυσάμην: the σα, stops and lengthened vowels, liquid aorists, and imperfect or aorist', glyph: 'σα' },
  passive: { nav: 'Passive', title: 'Aorist and future passive', description: 'ἐλύθην and λυθήσομαι: θη, stops before θ, second aorist passives, deponents, and aorist or future', glyph: 'θη' },
  perfect: { nav: 'Perfect', title: 'Perfect indicative', description: 'λέλυκα and λέλυμαι: reduplication, κα, second perfects, and aorist or perfect', glyph: 'λε' },
  cases: { nav: 'Genitive & dative', title: 'Genitive and dative', description: 'The endings, and what each case does in a sentence', glyph: 'γ' },
  declension: { nav: '3rd declension', title: 'Third declension', description: 'Square of Stops, stems, parsing, πᾶς, τίς vs τις', glyph: 'σ' },
}

export interface PracticeCard {
  view: View
  glyph: string
  title: string
  description: string
  greekTitle?: boolean
}

/** A chapter's practice screens in book order: vocabulary first, then its topics, then the preposition review. */
export function practiceCards(chapter: Chapter): PracticeCard[] {
  return [
    ...(chapter.vocab.length
      ? [
          { view: 'flashcards' as View, glyph: 'α', title: 'Flashcards', description: `Learn the ${chapter.vocab.length} new words` },
          { view: 'quiz' as View, glyph: 'λ', title: 'Vocab quiz', description: 'Multiple choice or typed, both directions' },
        ]
      : []),
    ...(chapter.topics ?? []).map((t): PracticeCard => ({
      view: t, glyph: TOPIC_META[t].glyph, title: TOPIC_META[t].title, description: TOPIC_META[t].description, greekTitle: true,
    })),
    // Most prepositions arrive in chapter 8; before that, the review would quiz words not yet taught.
    ...(chapter.number >= 8
      ? [{ view: 'review' as View, glyph: 'Π', title: 'All prepositions', description: 'Review every preposition from chapters 6–14' }]
      : []),
  ]
}
