export type Case = 'genitive' | 'dative' | 'accusative'

export interface CaseUse {
  case: Case
  gloss: string
  accept: string[]
}

export interface VocabWord {
  id: string
  lemma: string
  /** Full lexical form for nouns, e.g. "ἡμέρα, -ας, ἡ". */
  lexical?: string
  /** Elided / alternate spellings, e.g. ἀπ᾽, ἀφ᾽. */
  forms?: string[]
  pos: 'noun' | 'verb' | 'preposition' | 'conjunction' | 'adjective' | 'pronoun' | 'adverb'
  /** Chapter of Mounce's BBG where the word is introduced. */
  chapter?: number
  gloss: string
  accept: string[]
  cases?: CaseUse[]
  /** What a preposition means when it isn't one: ἕως as a conjunction, “until.” */
  otherUse?: { label: string; gloss: string }
  /** The root(s) in BBG's vocabulary lists, without the asterisk: λαμβάνω → λαβ; several when its tenses use different roots. */
  roots?: string[]
  /** What stands in front of the root in a compound: ἀποθνῄσκω → ἀπό + *θαν, οὐδείς → οὐ(δε) + *ἑν, *μια. */
  prefix?: string
  /** A memory hook, usually an English word built from it (ὑπό → hypodermic). */
  hook?: string
}

export type PartOfSpeech = VocabWord['pos']

export interface ParadigmRow {
  key: string
  label: string
  /** All accepted spellings; the first is canonical. */
  forms: string[]
  display?: string
  gloss: string
}

export interface Paradigm {
  id: string
  title: string
  rows: ParadigmRow[]
}

/** A preposition phrase to translate, e.g. διὰ τὸν θάνατον. */
export interface PrepPhrase {
  id: string
  greek: string
  /** VocabWord id of the preposition. */
  prep: string
  case: Case
  number: 'sg' | 'pl'
  /** Meaning used in this phrase; must be one of the case use's `accept` glosses. */
  meaning: string
  /** English for the object, e.g. "the crowd". */
  object: string
  /** Meanings too close to the right answer to offer as wrong options (e.g. "beside" vs "alongside"). */
  avoid?: string[]
}

/** A real NT sentence with one preposition phrase to translate in context. */
export interface PrepSentence {
  id: string
  /** Verse reference, e.g. "John 1:1". */
  ref: string
  /** Greek text (SBLGNT), possibly an excerpt of the verse. */
  text: string
  /** The preposition phrase, exactly as it appears in `text`. */
  phrase: string
  prep: string
  case: Case
  meaning: string
  object: string
  /** Literal English with `{}` where the phrase's translation goes. */
  english: string
  /** Extra comment shown after answering. */
  note?: string
  avoid?: string[]
}

/** What a prepositional phrase does: modifies a verb (adverbial), describes a noun (adjectival) or stands as a noun. */
export type PrepPhraseUse = 'adverbial' | 'adjectival' | 'substantival'

/** A verse to take apart the way the workbook asks: the preposition's object, what the phrase modifies, the whole sentence. */
export interface PrepReading {
  id: string
  ref: string
  /** Greek text (SBLGNT), possibly an excerpt of the verse. */
  text: string
  /** The prepositional phrase, exactly as it appears in `text`. */
  phrase: string
  /** VocabWord id of the preposition. */
  prep: string
  case: Case
  /** The object's head word, exactly as it appears in `phrase`. */
  object: string
  use: PrepPhraseUse
  /** The word the phrase modifies, as it appears in `text`; absent when the phrase stands as a noun. */
  modifies?: string
  /** Other words from `text`, offered as wrong answers. */
  decoys: string[]
  /** Glosses for words not yet learned. */
  help?: string
  translation: string
  /** Wrong translations of the whole sentence. */
  wrong: string[]
  note?: string
  /** For a sentence with a ἵνα clause: the main verb, and the verbs inside the dependent clauses. */
  main?: { verb: string; dependent: string[] }
}

/** How a preposition's final letters change before the next word. */
export interface ElisionItem {
  id: string
  prep: string
  next: string
  nextGloss: string
  /** Correct option first; shuffled when shown. */
  options: string[]
  rule: string
}

export type Shape =
  | 'out' | 'away' | 'through' | 'toward' | 'alongside' | 'beside' | 'under'
  | 'in' | 'into' | 'on' | 'around' | 'above' | 'downFrom'

/** A preposition + case drawn as a spatial picture around a box. */
export interface SpatialUse {
  prep: string
  case: Case
  shape: Shape
  /** Short caption for the picture. */
  gloss: string
}

/** Which rule identifies the subject when εἰμί links two nominatives. */
export type SubjectRule = 'pronoun' | 'implied' | 'article' | 'proper'

/** A sentence with εἰμί and a predicate nominative. */
export interface PredicateItem {
  id: string
  /** Verse reference; absent for practice sentences written for this app. */
  ref?: string
  text: string
  /** Subject as it appears in `text`, or an English label like "you (in εἶ)" when it is only in the verb. */
  subject: string
  /** Predicate nominative as it appears in `text`. */
  predicate: string
  rule: SubjectRule
  /** Glosses for words not yet learned. */
  help?: string
  translation: string
  /** Wrong translations; the reversed subject/predicate reading first. */
  wrong: string[]
}

export type EncliticRule = 'proparoxytone' | 'properispomenon' | 'paroxytone' | 'oxytone' | 'perispomenon' | 'esti'

/** A word followed by an enclitic form of εἰμί, from a real verse. */
export interface EncliticItem {
  id: string
  ref: string
  text: string
  /** The word + enclitic exactly as in `text`. */
  pair: string
  /** Dictionary accents of the two words, shown in the prompt. */
  host: string
  enclitic: string
  rule: EncliticRule
  /** Accent variants of the pair; the correct one first. */
  options: string[]
}

// --- Adjectives (chapter 9) ---

export type NounCase = 'nominative' | 'genitive' | 'dative' | 'accusative'
export type Gender = 'masculine' | 'feminine' | 'neuter'
export type GrammaticalNumber = 'sg' | 'pl'

/** Forms in case order: nominative, genitive, dative, accusative. */
export type CaseForms = [string, string, string, string]

/** A declined word: an adjective, a noun (one gender) or a pronoun. */
export interface DeclensionParadigm {
  id: string
  lemma: string
  lexical: string
  gloss: string
  /**
   * 2-1-2: separate feminine forms; 2-2: the feminine uses the masculine forms;
   * 3-1-3: third-declension masculine/neuter with first-declension feminine (πᾶς).
   */
  pattern: '2-1-2' | '2-2' | '3-1-3' | 'noun' | 'pronoun'
  /** Only the genders and numbers the word has (a noun has one gender; εἷς is singular only). */
  forms: Partial<Record<Gender, Partial<Record<GrammaticalNumber, CaseForms>>>>
  /** Where the adjective goes in a sample phrase: after the article (ἀγαθός) or before it (πᾶς ὁ ὄχλος). */
  position?: 'attributive' | 'before-article'
}

/** Article + noun in a known case, number and gender, for agreement practice. */
export interface NounPhrase {
  greek: string
  case: NounCase
  number: GrammaticalNumber
  gender: Gender
  english: string
}

export type AdjectiveUse = 'attributive' | 'predicate' | 'substantival'

/** A phrase or verse with one adjective to classify. */
export interface AdjectiveUseItem {
  id: string
  ref?: string
  text: string
  /** The adjective exactly as it appears in `text` (first occurrence is highlighted). */
  adjective: string
  use: AdjectiveUse
  help?: string
  note?: string
  translation?: string
  /** Wrong translations; the translation question is only asked when these are given. */
  wrong?: string[]
}

/** A verse to take apart: which word the adjective describes, how it is used, then the whole sentence. */
export interface AdjReading {
  id: string
  ref: string
  /** Greek text (SBLGNT), possibly an excerpt of the verse. */
  text: string
  /** The adjective (or article-led phrase) exactly as in `text`; the first occurrence is highlighted. */
  adjective: string
  use: AdjectiveUse
  /** The noun it describes, or the subject it says something about; absent when it stands as a noun. */
  head?: string
  /** Other words from `text`, offered as wrong answers. */
  decoys: string[]
  help?: string
  translation: string
  wrong: string[]
  note?: string
}

export interface AdjectiveSection {
  paradigms: DeclensionParadigm[]
  /** The chapter's other adjectives: parsed and asked for their lexical form, but not used for agreement. */
  more?: DeclensionParadigm[]
  nouns: NounPhrase[]
  uses: AdjectiveUseItem[]
  readings?: AdjReading[]
}

// --- Third declension (chapter 10) ---

/** A multiple-choice item with its options written out (correct first) and the rule behind it. */
export interface RuleItem {
  id: string
  /** What the learner sees, e.g. "κ + σ" or "σάρξ, σαρκός, ἡ". */
  prompt: string
  /** Correct option first; shuffled when shown. */
  options: string[]
  rule: string
  gloss?: string
  /** The question under the prompt, when the drill's default doesn't fit (“What gender is it?”). */
  ask?: string
  /** The options are English, not Greek. */
  english?: boolean
}

/** A verse with τίς (who? what?) or τις (someone, anyone) to identify. */
export interface TisItem {
  id: string
  ref: string
  text: string
  /** The τις/τίς form exactly as in `text`. */
  word: string
  kind: 'interrogative' | 'indefinite'
  translation: string
  help?: string
  note?: string
}

/** A verse with one declined word to parse in context, then translate (chapter 10). */
export interface D3Reading {
  id: string
  ref: string
  /** Greek text (SBLGNT), possibly an excerpt of the verse. */
  text: string
  /** The word exactly as in `text`; the first occurrence is highlighted. */
  word: string
  /** Id of the chart (in the section's paradigms or `more`) the word comes from. */
  paradigm: string
  /** The chart's spelling when the verse's differs (grave accent, or an extra accent before an enclitic). */
  form?: string
  case: NounCase
  number: GrammaticalNumber
  gender: Gender
  /** The word it agrees with (πᾶς, εἷς), when that is worth asking. */
  head?: string
  decoys?: string[]
  help?: string
  translation: string
  wrong: string[]
  note?: string
}

export interface ThirdDeclensionSection {
  /** Words to chart and parse. */
  paradigms: DeclensionParadigm[]
  /** More of the chapter's words to parse (charts collapsed). */
  more?: DeclensionParadigm[]
  /** Which declension, which case (with the article), which gender. */
  forms?: RuleItem[]
  /** πᾶς by position: every, all, whole, all things. */
  pasUses?: RuleItem[]
  /** εἷς / εἰς, ἕν / ἐν, εἰ / εἶ. */
  lookalikes?: RuleItem[]
  readings?: D3Reading[]
  /** Adjective practised for agreement, and the noun phrases it agrees with. */
  agreement: { paradigm: DeclensionParadigm; nouns: NounPhrase[] }
  /** Square of Stops: stop + σ, and stem + ending → form. */
  stops: RuleItem[]
  /** Finding the stem from the lexical form. */
  stems: RuleItem[]
  tis: TisItem[]
}

// --- Personal pronouns (chapter 11) ---

export type Person = 1 | 2

export interface PronounForm {
  form: string
  person: Person
  number: GrammaticalNumber
  case: NounCase
  /** Singular oblique forms come in pairs: emphatic (ἐμοῦ) and unemphatic enclitic (μου). */
  emphatic?: boolean
  english: string
}

/** A verse with one personal pronoun highlighted. */
export interface PronounVerse {
  id: string
  ref: string
  text: string
  /** The pronoun exactly as in `text` (first occurrence is highlighted). */
  word: string
  person: Person
  number: GrammaticalNumber
  case: NounCase
  translation: string
  /** Wrong translations of the whole text; when given, the verse is also asked as a translation. */
  wrong?: string[]
  /** A nominative pronoun the verb doesn't need: asked why it is there (emphasis or contrast). */
  stress?: boolean
  help?: string
  note?: string
}

export interface PronounSection {
  forms: PronounForm[]
  verses: PronounVerse[]
  /** New third-declension nouns in the chapter's vocabulary. */
  nouns: DeclensionParadigm[]
}

// --- αὐτός (chapter 12) ---

export type AutosUse = 'pronoun' | 'intensive' | 'identical'

/** A phrase or verse with one highlighted word to classify by use and translate. */
export interface UseItem<U extends string> {
  id: string
  ref?: string
  text: string
  /** The word exactly as in `text` (first occurrence is highlighted). */
  word: string
  use: U
  /** How the highlighted form is translated here, e.g. "him", "himself", "the same". */
  english: string
  /** Wrong renderings of the highlighted form. */
  wrong: string[]
  translation: string
  /** Wrong translations of the whole text; when given, the text is also asked as a translation. */
  sentenceWrong?: string[]
  help?: string
  note?: string
}

export type AutosItem = UseItem<AutosUse>

export interface AutosSection {
  paradigm: DeclensionParadigm
  items: AutosItem[]
  /** Longer verses read step by step: the use, the highlighted word, then the whole sentence. */
  readings: AutosItem[]
  /** New third-declension nouns in the chapter's vocabulary, plus μηδείς. */
  nouns: DeclensionParadigm[]
}

// --- Demonstratives (chapter 13) ---

export type DemonstrativeUse = 'pronoun' | 'adjective'
export type DemonstrativeItem = UseItem<DemonstrativeUse>

export interface DemonstrativeSection {
  /** Words to chart and parse (demonstratives plus the chapter's irregular adjectives and new nouns). */
  paradigms: DeclensionParadigm[]
  /** Demonstratives practised for agreement, and the noun phrases they agree with. */
  agreement: { paradigms: DeclensionParadigm[]; nouns: NounPhrase[] }
  items: DemonstrativeItem[]
  /** Longer verses read step by step: the use, the highlighted word, then the whole sentence. */
  readings: DemonstrativeItem[]
  lookalikes: LookalikeItem[]
  vocative: VocativeSection
}

/** A word that looks like another (αὕτη / αὐτή, ἤ / ἡ): which word is it, and what does it mean here? */
export interface LookalikeItem {
  id: string
  ref?: string
  text: string
  /** The word exactly as in `text` (first occurrence is highlighted). */
  word: string
  /** The right identification, e.g. "οὗτος: “this”". */
  answer: string
  /** Its look-alikes, identified the same way. */
  wrong: string[]
  note: string
}

export type CaseOrVocative = NounCase | 'vocative'

/** A noun's vocative, singular or plural. */
export interface VocativeForm {
  lemma: string
  gloss: string
  declension: 1 | 2 | 3
  number: GrammaticalNumber
  form: string
  /** Other forms of the same word offered as wrong answers. */
  wrong: string[]
  note?: string
}

/** A verse with one noun highlighted: which case is it? */
export interface VocativeItem {
  id: string
  ref: string
  text: string
  word: string
  case: CaseOrVocative
  translation: string
  help?: string
  note?: string
}

export interface VocativeSection {
  forms: VocativeForm[]
  items: VocativeItem[]
}

// --- Relative pronoun (chapter 14) ---

/** Why a relative pronoun is in its case: its job in its own clause (never its antecedent's case). */
export type RelativeReason = 'subject' | 'object' | 'preposition' | 'possession' | 'indirect'

/** A relative clause with the relative pronoun highlighted. */
export interface RelativeItem {
  id: string
  ref?: string
  text: string
  /** The relative pronoun exactly as in `text`. */
  word: string
  /** The antecedent exactly as in `text`. */
  antecedent: string
  /** Other words in `text` offered as wrong antecedents. */
  others: string[]
  gender: Gender
  number: GrammaticalNumber
  case: NounCase
  reason: RelativeReason
  /** How the relative is translated here: who, whom, which, whose, to whom. */
  english: string
  wrong: string[]
  translation: string
  help?: string
  note?: string
}

/** A short form that could be the article, the relative pronoun, or something else (ἤ, οὐ). */
export interface RelativeFormItem {
  form: string
  kind: 'article' | 'relative' | 'other'
  note: string
}

export interface RelativeSection {
  paradigm: DeclensionParadigm
  nouns: DeclensionParadigm[]
  items: RelativeItem[]
  forms: RelativeFormItem[]
}

// --- Introduction to verbs (chapter 15) ---

export interface TermItem {
  term: string
  definition: string
  example?: string
}

export type VerbProperty = 'personNumber' | 'time' | 'aspect' | 'voice' | 'mood'

/** An English sentence to analyse. Only properties that are clear from the sentence are given (and asked). */
export interface EnglishVerbItem {
  id: string
  sentence: string
  /** The verb phrase to analyse, as it appears in the sentence. */
  verb: string
  personNumber?: '1 sg' | '2 sg' | '3 sg' | '1 pl' | '2 pl' | '3 pl' | '2nd person'
  time?: 'past' | 'present' | 'future'
  aspect?: 'continuous' | 'undefined' | 'perfective'
  voice?: 'active' | 'passive'
  mood?: 'indicative' | 'subjunctive' | 'imperative'
}

/** A Greek verb split into stem + connecting vowel + personal ending (preview of chapter 16). */
export interface VerbPartsItem {
  form: string
  stem: string
  vowel: string
  ending: string
  /** What the ending tells you, e.g. "we". */
  subject: string
  meaning: string
}

export interface VerbIntroSection {
  terms: TermItem[]
  english: EnglishVerbItem[]
  parts: VerbPartsItem[]
}

/** Chapter 26 introduces participle grammar before the full paradigms in chapter 27. */
export interface ParticipleIntroItem {
  id: string
  prompt: string
  options: [string, string, string, string]
  answer: string
  explain: string
}

export interface ParticipleIntroSection {
  english: ParticipleIntroItem[]
  properties: ParticipleIntroItem[]
  agreement: ParticipleIntroItem[]
  structure: ParticipleIntroItem[]
}

// --- Participles (chapters 27–29) ---

/** Present participles have one middle/passive form; aorist participles have separate middle and passive forms. */
export type ParticipleVoice = 'active' | 'middle/passive' | 'middle' | 'passive'
export type ParticipleTense = 'present' | 'aorist' | 'perfect'

/**
 * A verb whose participles are generated. Present: stem + ο + ντ (3-1-3) or ο + μενο/η (2-1-2). First aorist:
 * σα + ντ (λύσας) or σα + μενο/η (λυσάμενος). Second aorist: the present's endings on the aorist stem, accented on the
 * ending (λαβών). Aorist passive: θε + ντ on `passiveStem` (λυθείς).
 */
export interface ParticipleVerb {
  id: string
  lemma: string
  /**
   * Present or aorist stem with the lexical form's accent (λύ, πιστεύ; aorist λύσ, μείν); the participle keeps the
   * accent there when it can. A second aorist stem is unaccented (λαβ), since its accent falls on the ending.
   */
  stem: string
  /** Perfect (chapter 30): `stem` is reduplicated with its κ (λελυκ) or without for a second perfect (γεγον, εἰδ); the middle/passive has no κ (λελυ). */
  tense?: 'aorist' | 'perfect'
  /** Second aorist (λαβών, γενόμενος) rather than first (λύσας, λυσάμενος). */
  second?: boolean
  /** The aorist passive stem, ending in θ (λυθ) or not (γραφ for γραφείς). */
  passiveStem?: string
  /** A long α, ι or υ in the accented syllable, which takes a circumflex before a short ultima (λῦον, λῦσαν). */
  long?: boolean
  voices: ParticipleVoice[]
  /** Deponent (ἔρχομαι, ἀποκρίνομαι): middle or passive forms, active meaning. */
  middleOnly?: boolean
  /** κάθημαι: μενο/η goes straight onto the stem, with no connecting vowel (καθήμενος). */
  athematic?: boolean
  /** English: "loosing", or for an aorist "having loosed"; the passive adds "being"/"having been" to `pp`. */
  ing: string
  pp?: string
}

/** A participle in a real verse, parsed as in the MorphGNT. */
export interface ParsedParticiple {
  id: string
  ref?: string
  text: string
  /** The participle exactly as it appears in `text`. */
  word: string
  lemma: string
  tense?: 'aorist' | 'perfect'
  voice: ParticipleVoice
  case: NounCase
  number: GrammaticalNumber
  gender: Gender
  /** What the participle agrees with: a word in `text`, or the subject inside the main verb. */
  agrees?: string
  translation: string
  help?: string
  note?: string
}

export interface ParticipleVerse extends ParsedParticiple {
  ref: string
  agrees: string
  /** Wrong translations; the translation question is only asked when these are given. */
  wrong?: string[]
  /** Chapter 30: a genitive participle that is (true) or isn't (false) a genitive absolute. */
  absolute?: boolean
}

export interface ParticipleSection {
  verbs: ParticipleVerb[]
  /** ὤν, οὖσα, ὄν: εἰμί's participle, the active endings with no stem. */
  eimi?: DeclensionParadigm
  verses: ParticipleVerse[]
}

// --- Adjectival participles (chapter 29) ---

export type ParticipleUse = 'adverbial' | 'attributive' | 'substantival'

/** A verse with one participle to classify, translate and parse. */
export type ParticipleUseItem = UseItem<ParticipleUse> & ParsedParticiple

// --- Infinitives (chapter 32) ---

export type InfinitiveKind = 'pres-act' | 'pres-mp' | 'aor-act' | 'aor-mid' | 'aor-pass' | 'perf-act' | 'perf-mp'

/**
 * A verb whose infinitives are generated from its stems: present λύ (λύειν, λύεσθαι), first aorist λύσ (λῦσαι,
 * λύσασθαι) or second aorist λαβ (λαβεῖν, γενέσθαι), aorist passive λυθ (λυθῆναι), perfect λελυκ and λελυ.
 */
export interface InfinitiveVerb {
  id: string
  lemma: string
  /** "loose": the infinitive is “to loose”; the passive “to be loosed” uses `pp`. */
  en: string
  pp?: string
  /** Middle-only (ἔρχομαι, γίνομαι): middle forms, active meaning. */
  middleOnly?: boolean
  /** The present stem with its accent (λύ), or for a contract verb the stem without its vowel (ποι) and `contract`. */
  present?: string
  contract?: 'α' | 'ε' | 'ο'
  /** First aorist stem with its σ and accent (λύσ, σπείρ), or a second aorist stem, unaccented, with `second`. */
  aorist?: string
  second?: boolean
  passive?: string
  perfect?: string
  perfectMp?: string
  /** A long α, ι or υ before the aorist's -σαι, which takes a circumflex (λῦσαι). */
  long?: boolean
  /** The infinitives to drill. */
  kinds: InfinitiveKind[]
  /** Forms the rules don't give (εἶναι, ζῆν, δύνασθαι). */
  irregular?: Partial<Record<InfinitiveKind, string>>
}

export type InfinitiveUse = 'complementary' | 'purpose' | 'result' | 'time' | 'cause' | 'substantival'

/** A verse with one infinitive to classify, translate and parse. */
export type InfinitiveItem = UseItem<InfinitiveUse> & { lemma: string; kind: InfinitiveKind }

export interface InfinitiveSection {
  verbs: InfinitiveVerb[]
  items: InfinitiveItem[]
}

// --- Imperatives (chapter 33) ---

export type ImperativeKind = 'pres-act' | 'pres-mp' | 'aor-act' | 'aor-mid' | 'aor-pass'
/** The imperative has only 2nd and 3rd persons. */
export type ImperativeSlot = '2s' | '3s' | '2p' | '3p'

/**
 * A verb whose imperatives are generated from its stems, unaccented (λυ, λυσ, λαβ, λυθ): the ending goes on and the
 * accent is recessive. Contract verbs and the few irregulars (εἰπέ, ἐλθέ, ἴσθι) are listed in `irregular`.
 */
export interface ImperativeVerb {
  id: string
  lemma: string
  /** "loose": “loose!”, “let him loose”; the passive “be loosed!” uses `pp`. */
  en: string
  pp?: string
  /** Middle-only (ἔρχομαι): middle forms, active meaning. */
  middleOnly?: boolean
  present?: string
  /** First aorist stem with its σ (λυσ; a liquid has none: ἀρ), or a second aorist stem with `second`. */
  aorist?: string
  second?: boolean
  passive?: string
  /** The stem's last vowel is a long α, ι or υ, so it takes a circumflex before a short ultima (λῦε, λῦσον, ἆρον). */
  long?: boolean
  kinds: ImperativeKind[]
  irregular?: Partial<Record<ImperativeKind, Partial<Record<ImperativeSlot, string>>>>
}

/** An imperative in a verse, or (for the prohibition drill) μή + aorist subjunctive. */
export interface ImperativeVerse {
  id: string
  ref: string
  text: string
  word: string
  lemma: string
  kind: ImperativeKind
  slot: ImperativeSlot
  /** A prohibition: μή + present imperative, or μή + aorist subjunctive (then `word` is subjunctive, not imperative). */
  prohibition?: 'imperative' | 'subjunctive'
  translation: string
  wrong?: string[]
  help?: string
  note?: string
}

export interface ImperativeSection {
  verbs: ImperativeVerb[]
  verses: ImperativeVerse[]
}

// --- Nonindicative of δίδωμι; conditional sentences (chapter 35) ---

/** One nonindicative form of δίδωμι, with its parsing as a label (“aor act subj 3rd sg”). */
export interface DidomiForm {
  id: string
  form: string
  /** Mood, for grouping the chart: subjunctive, imperative, infinitive or participle. */
  mood: 'subjunctive' | 'imperative' | 'infinitive' | 'participle'
  parse: string
  english: string
}

/** A nonindicative form of δίδωμι or παραδίδωμι in a verse. */
export interface DidomiVerse {
  id: string
  ref: string
  text: string
  word: string
  lemma: string
  /** Matches a DidomiForm's `parse`. */
  parse: string
  translation: string
  help?: string
  note?: string
}

/** First class: εἰ + indicative (assumed true); second: contrary to fact (εἰ + past indicative, ἄν); third: ἐάν + subjunctive. */
export type ConditionClass = 'first' | 'second' | 'third'
/** `word` is the “if” clause (the protasis) as it appears in `text`. */
export type ConditionItem = UseItem<ConditionClass>

export interface NonindicativeSection {
  forms: DidomiForm[]
  verses: DidomiVerse[]
  conditions: ConditionItem[]
}

// --- Genitive and dative (chapter 7) ---

/** What a noun is doing in its clause; the case follows from it (subject → nominative, "of" → genitive). */
export type CaseFunction = 'subject' | 'object' | 'possession' | 'indirect' | 'place' | 'means'

/** A first or second declension noun with English for its phrases ("the lord" / "the lords"). */
export interface CaseNoun {
  paradigm: DeclensionParadigm
  /** English singular and plural, without the article. A noun with no plural (Ἰησοῦς) has one entry. */
  english: [string, string?]
}

export interface CasesSection {
  nouns: CaseNoun[]
  /** Verse words to classify by case and function, and translate. */
  uses: UseItem<CaseFunction>[]
}

// --- Present active indicative (chapter 16) ---

export type PersonSlot = '1s' | '2s' | '3s' | '1p' | '2p' | '3p'

/** The vowel a contract verb's stem ends in (chapter 17): ἀγαπάω, ποιέω, πληρόω. */
export type ContractVowel = 'α' | 'ε' | 'ο'

/** A regular verb whose present forms are built as stem + ω, εις, ει, ομεν, ετε, ουσι(ν). */
export interface PresentVerb {
  id: string
  lemma: string
  /**
   * The stem with its accent, as it appears in every present form (ἀκού-). For a contract verb, the stem
   * without its contract vowel and unaccented (ποι-), since the accent falls on the contracted ending.
   */
  stem: string
  contract?: ContractVowel
  /**
   * Chapter 18: the verb is drilled in the present middle/passive. 'passive' is an active verb in the passive,
   * translated with `pp` ("I am loosed"); 'middle' is a middle-only verb (ἔρχομαι), translated actively ("I come").
   * Absent for the present active.
   */
  voice?: 'passive' | 'middle'
  /** English past participle for the passive ("loosed"). */
  pp?: string
  /** δύναμαι: the endings μαι, σαι, ται... go straight onto the stem, with no connecting vowel. */
  athematic?: boolean
  /**
   * Chapter 19: the verb is drilled in the future, and `stem` is the future stem with its σ (λύσ, βλέψ, ἀγαπήσ).
   * Chapter 21: the imperfect, and `stem` is the augmented stem without an accent (ἐλυ, ἠκου, συνηγ); the accent is
   * worked out for each form.
   */
  tense?: 'future' | 'imperfect' | 'aorist' | 'perfect'
  /**
   * Chapter 31: the subjunctive. Endings lengthen the connecting vowel (ω, ῃς, ῃ, ωμεν, ητε, ωσι(ν)); an aorist has no
   * augment, so `stem` is the unaugmented aorist stem (λύσ, λάβ), and an aorist passive contracts (λυθ + ῶ).
   */
  mood?: 'subjunctive'
  /** A compound verb's preposition as it appears before the augment (συν, ἐξ, περι): the accent can't go back past it. */
  prefix?: string
  /** The chapter's model verbs: practice covers all their forms before the other verbs', and progress counts that core. */
  core?: boolean
  /** An imperfect that English puts in the simple past (εἶχον, “I had”); `slots` limits it to some persons (ἔλεγεν, “he said”). */
  simpleImperfect?: { en: string; slots?: PersonSlot[] }
  /** English -ing form for the imperfect ("loosing"); empty for εἰμί ("I was"). */
  ing?: string
  /** Chapter 22: English simple past for the aorist ("took"). `stem` is then the augmented second aorist stem (ἐλαβ). */
  past?: string
  /**
   * Chapter 23: a first aorist. `stem` then includes the σ (ἐλυσ, ἐγραψ; a liquid aorist has none: ἐμειν), and the
   * endings are α, ας, ε(ν), αμεν, ατε, αν.
   */
  firstAorist?: boolean
  /** The future 1st singular, offered as a wrong answer when choosing the aorist (λύσω for ἔλυσα). */
  future1s?: string
  /** More wrong answers when choosing the aorist, e.g. the aorist active ἔλυσα for the passive ἐλύθην. */
  alt1s?: string[]
  /**
   * Chapter 24: passive forms. `stem` is then the augmented aorist passive stem with its θη (ἐλυθη) or η (ἐγραφη), and
   * the endings are ν, ς, –, μεν, τε, σαν. A verb with `voice: 'passive'` is translated as a passive; one without is a
   * deponent with an active meaning (ἀπεκρίθη, “he answered”).
   */
  passiveForm?: boolean
  /** The future passive stem with its θησ and accent (λυθήσ), for telling aorist from future passive. */
  futurePassive?: { stem: string }
  /** Chapter 25: the aorist, for telling it from the perfect (ἔλυσα, λέλυκα). Its fields replace the verb's own. */
  aorist?: {
    stem: string; prefix?: string; firstAorist?: boolean; passiveForm?: boolean; liquid?: boolean; voice?: 'passive' | 'middle'
    irregular?: Partial<Record<PersonSlot, string>>
  }
  /** Chapter 22: the imperfect, for telling it from the aorist (ἐλάμβανον, ἔλαβον). */
  imperfect?: { stem: string; prefix?: string; contract?: ContractVowel; voice?: 'passive' | 'middle' }
  /** The stem the future's σ is added to (λυ, βλεπ, ἀγαπα). Absent when there is no σ to add (ἔσομαι). */
  from?: string
  /** The present stem, for telling present from future (λύει, λύσει). Absent when the present is irregular (ζάω, εἰμί). */
  present?: { stem: string; contract?: ContractVowel; voice?: 'passive' | 'middle' }
  /**
   * Chapter 20: a liquid future. The stem (μεν) takes εσ; the σ drops out and the ε contracts with the ending, so it is
   * conjugated like a present ε-contract verb and has `contract: 'ε'` (μενῶ, μενεῖς).
   */
  liquid?: boolean
  /** How the future stem departs from the present, for stems that change (ὁράω → ὄψομαι). */
  change?: string
  /** How the lexical form is glossed when it isn't "I " + `en` (εἰμί: "I am"). */
  lexicalGloss?: string
  /** Forms that break the pattern, e.g. ἔσται (not ἔσεται). */
  irregular?: Partial<Record<PersonSlot, string>>
  /** English: base form and 3rd singular ("hear", "hears"); for a passive verb, its active meaning. */
  en: string
  en3: string
}

/** A present (or, in chapter 19, future) indicative verb in a verse. */
export interface PresentVerse {
  id: string
  ref: string
  text: string
  word: string
  slot: PersonSlot
  /** PresentVerb id. */
  verb: string
  /** When the verse has the verb in a different tense from the chapter's drills (a future passive in chapter 24). */
  tense?: 'future'
  translation: string
  help?: string
  note?: string
  /** Chapter 31: why the verb is subjunctive. */
  use?: SubjunctiveUse
}

/** Why a verb is subjunctive (chapter 31): after ἵνα, after ἐάν, “let us,” a real question, οὐ μή, or after ὃς ἄν. */
export type SubjunctiveUse = 'purpose' | 'condition' | 'hortatory' | 'deliberative' | 'emphatic' | 'indefinite'

/** A verb and its verbal root, e.g. ἀποστέλλω, *στελ (chapter 20). */
export interface RootItem {
  lemma: string
  /** The root first, then wrong options; shown with an asterisk. */
  options: string[]
  how: string
  /** Asked instead of "What is its root?", e.g. for the root of an irregular future. */
  ask?: string
}

export interface PresentSection {
  /** The first is the model verb (λύω); every verb's chart is built from its stem. */
  verbs: PresentVerb[]
  verses: PresentVerse[]
  roots?: RootItem[]
  /** Chapter 21: how verbs take the augment (ἀκούω → ἤκουον). */
  augments?: RootItem[]
  /** Chapter 25: how verbs reduplicate in the perfect (λύω → λέλυκα). */
  reduplications?: RootItem[]
}

/** Chapter-specific practice screens; each chapter lists the ones it has. */
export type TopicView =
  | 'paradigm' | 'prepositions' | 'adjectives' | 'declension' | 'pronouns' | 'autos' | 'demonstratives' | 'relative' | 'verbs' | 'participles' | 'ptcPresent' | 'ptcAorist' | 'ptcAdjectival' | 'ptcPerfect' | 'subjunctive' | 'infinitive' | 'imperative' | 'mi' | 'miMoods' | 'mi2' | 'present' | 'contract' | 'middle' | 'future' | 'roots' | 'imperfect' | 'aorist' | 'aorist1' | 'passive' | 'perfect' | 'cases'

export interface Chapter {
  number: number
  title: string
  /** Short label for the course map, e.g. "Pronouns". */
  short: string
  vocab: VocabWord[]
  paradigms: Paradigm[]
  topics?: TopicView[]
  adjectives?: AdjectiveSection
  thirdDeclension?: ThirdDeclensionSection
  pronouns?: PronounSection
  autos?: AutosSection
  demonstratives?: DemonstrativeSection
  relative?: RelativeSection
  verbIntro?: VerbIntroSection
  participleIntro?: ParticipleIntroSection
  participles?: ParticipleSection
  participleUses?: ParticipleUseItem[]
  infinitives?: InfinitiveSection
  imperatives?: ImperativeSection
  nonindicative?: NonindicativeSection
  present?: PresentSection
  cases?: CasesSection
  phrases?: PrepPhrase[]
  elisions?: ElisionItem[]
  spatial?: SpatialUse[]
  sentences?: PrepSentence[]
  prepReadings?: PrepReading[]
  /** The chapter's new nouns, to parse and pair with a preposition that could take each form (chapter 8). */
  nouns?: DeclensionParadigm[]
  predicates?: PredicateItem[]
  enclitics?: EncliticItem[]
}

/** A word in a reading: as printed (with punctuation), lemma, MorphGNT part of speech (e.g. "V", "N", "RA") and parse code. */
export type ReadingWord = [text: string, lemma: string, pos: string, parse: string]

/** A New Testament passage for the reader. */
export interface Reading {
  id: string
  /** "John 1:1–18" */
  ref: string
  title: string
  verses: { n: number; words: ReadingWord[] }[]
}
