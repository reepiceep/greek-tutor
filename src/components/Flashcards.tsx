import { useEffect, useState } from 'react'
import type { Chapter, Paradigm, ParadigmRow, PartOfSpeech, VocabWord } from '../data/types'
import { type Direction, displayForm, paradigmItemId, prepItemId, vocabItemId } from '../lib/items'
import { rankWeakest, record, updateSettings, useProgress } from '../lib/progress'
import { type CaseUse, caseUses, firstLetterHint } from '../lib/prepositions'
import { caseUseLabel } from '../lib/prepGames'
import { CaseTag } from './CaseTag'
import { WordDetails } from './WordDetails'
import { AudioButton } from './AudioButton'
import { Celebration } from './Celebration'
import { DrillLayout, KeyHelp, MissedList, RoundProgress } from './SidePanel'
import { ChapterRange } from './ChapterRange'
import { PARTS_OF_SPEECH, type Range, chaptersIn, countByPos, vocabPool } from '../lib/vocabQuiz'
import { playWord, recordingFor } from '../lib/audio'
import { type MissedCard, loadDeck, saveDeck } from '../lib/deckSession'

interface Card {
  word: VocabWord
  /** The chapter the word is from: its progress counts there. */
  chapter: number
  dir: Direction
  /** Set when a preposition is split into one card per case. */
  use?: CaseUse
  /** Set for one form of a paradigm (ἐσμέν “we are”); `word` is then the paradigm's lexical word (εἰμί). */
  form?: { paradigm: Paradigm; row: ParadigmRow }
}

type DirChoice = Direction | 'mixed'

/**
 * Progress id for a card. Split preposition cards share the preposition drills' items:
 * Greek → English is "what does μετά + gen mean?", English → Greek is "which preposition + case means 'with'?".
 */
/** One entry per word (or preposition + case) in the missed list, whichever way round the card was. */
const missKey = (c: Card) => (c.form ? `${c.form.paradigm.id}:${c.form.row.key}` : c.use ? `${c.word.id}:${c.use.case}` : c.word.id)

const formDisplay = (row: ParadigmRow) => row.display ?? row.forms[0]

function cardId(c: Card): string {
  if (c.form) return paradigmItemId(c.chapter, c.form.paradigm.id, c.form.row, c.dir === 'g2e' ? 'identify' : 'produce')
  return c.use
    ? prepItemId(c.chapter, c.word.id, c.use.case, c.dir === 'g2e' ? 'meaning' : 'case')
    : vocabItemId(c.chapter, c.word, c.dir)
}

/** Every card in the chosen chapters (of the chosen parts of speech, if any), the ones you know least first. */
/** Paradigm form cards for these chapters (εἰμί in chapter 8), counted as verbs for the word-type filter. */
function formCards(chapters: Chapter[], dirs: readonly Direction[], types: PartOfSpeech[]): Card[] {
  if (types.length && !types.includes('verb')) return []
  return chapters.flatMap((c) => c.paradigms.flatMap((paradigm) => {
    const word = c.vocab.find((w) => w.id === paradigm.id.split('-')[0]) ?? c.vocab[0]
    return paradigm.rows.flatMap((row) => dirs.map((dir) => ({ word, chapter: c.number, dir, form: { paradigm, row } })))
  }))
}

/** Whether any of these chapters has paradigm forms to make cards from. */
const hasParadigms = (chapters: Chapter[]) => chapters.some((c) => c.paradigms.length > 0)

function buildDeck(chapters: Chapter[], choice: DirChoice, split: boolean, types: PartOfSpeech[] = [], forms = true): Card[] {
  const uses = chapters.flatMap(caseUses)
  const cards = vocabPool(chapters, types).flatMap(({ word, chapter }) => {
    const dirs = choice === 'mixed' ? (['g2e', 'e2g'] as const) : [choice]
    const wordUses = split && word.pos === 'preposition' ? uses.filter((u) => u.word.id === word.id) : []
    return wordUses.length
      ? wordUses.flatMap((use) => dirs.map((dir) => ({ word, chapter, dir, use })))
      : dirs.map((dir) => ({ word, chapter, dir }))
  })
  const dirs = choice === 'mixed' ? (['g2e', 'e2g'] as const) : [choice]
  return rankWeakest([...cards, ...(forms ? formCards(chapters, dirs, types) : [])], cardId)
}

/** Identifies one card within a deck, to save the deck's order and find its cards again. */
const cardKey = (c: Card) => `${c.chapter}:${missKey(c)}:${c.dir}`

const optionsKey = (types: PartOfSpeech[], split: boolean, forms: boolean) => JSON.stringify([[...types].sort(), split, forms])

interface Round { choice: DirChoice; range: Range; deck: Card[]; known: number; missed: MissedCard[]; resumed: boolean }

/** The deck left unfinished in this chapter, or a new one if there is none or it no longer matches the deck options. */
function openRound(chapter: Chapter, split: boolean, filter: PartOfSpeech[], forms: boolean): Round {
  const saved = loadDeck(chapter.number)
  if (saved) {
    const chapters = chaptersIn(saved.range)
    const counts = countByPos(chapters)
    const types = filter.filter((t) => counts[t])
    const fresh = buildDeck(chapters, saved.dir, split, types, forms)
    const byKey = new Map(fresh.map((c) => [cardKey(c), c]))
    const deck = saved.cards.flatMap((k) => byKey.get(k) ?? [])
    // Every saved card must still exist and the total must agree, or the chapter's words have changed since.
    if (deck.length && saved.options === optionsKey(types, split, forms)
      && deck.length === saved.cards.length && deck.length + saved.known === fresh.length) {
      return { choice: saved.dir, range: saved.range, deck, known: saved.known, missed: saved.missed, resumed: true }
    }
  }
  const counts = countByPos([chapter])
  return {
    choice: 'g2e', range: [chapter.number, chapter.number], known: 0, missed: [], resumed: false,
    deck: buildDeck([chapter], 'g2e', split, filter.filter((t) => counts[t]), forms),
  }
}

/** The back of a single preposition + case card: that case's meaning, with the other cases for comparison. */
function CaseCardBack({ word, use }: { word: VocabWord; use: CaseUse }) {
  const others = (word.cases ?? []).filter((c) => c.case !== use.case)
  return (
    <div className="word-details">
      <div className="word-head"><span className="greek big">{word.lemma}</span> <span className="plus">+</span> <CaseTag c={use.case} /></div>
      <div className="gloss">{use.gloss}</div>
      {others.length > 0 && (
        <div className="muted small">
          Compare: {others.map((o, i) => <span key={o.case}>{i > 0 && ' · '}<CaseTag c={o.case} /> {o.gloss}</span>)}
        </div>
      )}
      {word.hook && <p className="word-hook"><span className="hook-label">Remember</span>{word.hook}</p>}
    </div>
  )
}

export function Flashcards({ chapter }: { chapter: Chapter }) {
  const { settings } = useProgress()
  const split = !!settings.splitPrepositions
  const paradigmCards = settings.paradigmCards !== false
  const [opened] = useState(() => openRound(chapter, split, settings.flashcardTypes ?? [], paradigmCards))
  const [choice, setChoice] = useState<DirChoice>(opened.choice)
  const [range, setRange] = useState<Range>(opened.range)
  const chapters = chaptersIn(range)
  const multiChapter = chapters.length > 1
  const allUses = chapters.flatMap(caseUses)
  const counts = countByPos(chapters)
  // A remembered filter only keeps the types these chapters have; none left means every word.
  const types = (settings.flashcardTypes ?? []).filter((t) => counts[t])
  const hasPrepositions = allUses.length > 0 && (!types.length || types.includes('preposition'))
  const [deck, setDeck] = useState<Card[]>(opened.deck)
  const showFormsToggle = hasParadigms(chapters) && (!types.length || types.includes('verb'))
  const [flipped, setFlipped] = useState(false)
  // Counts grades, so each new card (even the same word coming round again) slides in.
  const [turn, setTurn] = useState(0)
  const [known, setKnown] = useState(opened.known)
  const [missed, setMissed] = useState<MissedCard[]>(opened.missed)
  // Until the next answer, say that this is the deck from last time.
  const [resumed, setResumed] = useState(opened.resumed)
  const started = known > 0 || missed.length > 0

  // Remember the deck after every answer. A finished or untouched one is forgotten, so the next visit deals a new one.
  const options = optionsKey(types, split, paradigmCards)
  useEffect(() => {
    saveDeck(chapter.number, started && deck.length
      ? { dir: choice, range, options, cards: deck.map(cardKey), known, missed }
      : undefined)
  }, [chapter.number, started, deck, choice, range, options, known, missed])

  const restart = (c: DirChoice, splitCards = split, r = range, t = settings.flashcardTypes ?? [], forms = paradigmCards) => {
    const rangeCounts = countByPos(chaptersIn(r))
    setChoice(c)
    setRange(r)
    setDeck(buildDeck(chaptersIn(r), c, splitCards, t.filter((x) => rangeCounts[x]), forms))
    setFlipped(false)
    setKnown(0)
    setMissed([])
    setResumed(false)
  }

  const card = deck[0]

  // The deck options fold into one line; open on wide screens, closed on phones so the card comes first.
  const [optionsOpen, setOptionsOpen] = useState(() => typeof window === 'undefined' || !window.matchMedia?.('(max-width: 560px)').matches)
  const rangeLabel = range[0] === range[1] ? `Ch ${range[0]}` : `Ch ${range[0]}–${range[1]}`
  const typesLabel = types.length ? PARTS_OF_SPEECH.filter((p) => types.includes(p.pos)).map((p) => p.label.toLowerCase()).join(', ') : 'all words'

  /** Toggle one part of speech; picking every type, or none, means “all.” */
  const toggleType = (pos: PartOfSpeech | 'all') => {
    const available = PARTS_OF_SPEECH.filter((p) => counts[p.pos]).map((p) => p.pos)
    const next = pos === 'all' ? [] : types.includes(pos) ? types.filter((t) => t !== pos) : [...types, pos]
    const chosen = next.length === available.length ? [] : next
    updateSettings({ flashcardTypes: chosen })
    restart(choice, split, range, chosen)
  }

  const grade = (gotIt: boolean) => {
    record(cardId(card), gotIt)
    setResumed(false)
    setFlipped(false)
    setTurn((t) => t + 1)
    if (gotIt) {
      setKnown((k) => k + 1)
      setDeck((d) => d.slice(1))
    } else {
      const key = missKey(card)
      const greek = card.form ? formDisplay(card.form.row) : card.use ? caseUseLabel(card.use) : displayForm(card.word)
      const gloss = card.form ? card.form.row.gloss : card.use ? card.use.gloss : card.word.gloss
      setMissed((m) => (m.some((x) => x.key === key) ? m : [...m, { key, greek, gloss }]))
      // Missed cards come back at the end of the deck until you know them.
      setDeck((d) => [...d.slice(1), d[0]])
    }
  }

  // The Greek is on screen: the front of a Greek → English card, or any card once flipped. Paradigm forms have no recording.
  const greekVisible = !!card && !card.form && (card.dir === 'g2e' || flipped)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card) return
      if (e.key === 'p' && greekVisible) {
        playWord(card.word.lemma, settings.pronunciation).catch(() => {})
      } else if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (flipped && (e.key === 'ArrowRight' || e.key === 'k')) grade(true)
      else if (flipped && (e.key === 'ArrowLeft' || e.key === 'j')) grade(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <section>
      <div className="toolbar">
        <h2>Flashcards</h2>
        <div className="seg">
          {(['g2e', 'e2g', 'mixed'] as const).map((c) => (
            <button key={c} className={choice === c ? 'on' : ''} onClick={() => restart(c)}>
              {c === 'g2e' ? 'Greek → English' : c === 'e2g' ? 'English → Greek' : 'Mixed'}
            </button>
          ))}
        </div>
      </div>
      <details className="deck-options" open={optionsOpen} onToggle={(e) => setOptionsOpen(e.currentTarget.open)}>
        <summary>
          <span className="deck-summary">{rangeLabel} · {typesLabel}{hasPrepositions && split ? ' · prepositions by case' : ''}</span>
          <span className="muted small">{vocabPool(chapters, types).length} words · {deck.length + known} cards</span>
        </summary>
      <div className="deck-range">
        <span className="muted small">Chapters</span>
        <ChapterRange chapter={chapter} range={range} onChange={(r) => restart(choice, split, r)} />
        {multiChapter && <span className="muted small">The ones you know least come first.</span>}
      </div>
      <div className="deck-types" role="group" aria-label="Word types">
        <span className="muted small">Word types</span>
        <div className="chips">
          <button type="button" className={`chip ${types.length ? '' : 'on'}`} aria-pressed={!types.length} onClick={() => toggleType('all')}>All</button>
          {PARTS_OF_SPEECH.filter((p) => counts[p.pos]).map((p) => (
            <button key={p.pos} type="button" className={`chip ${types.includes(p.pos) ? 'on' : ''}`} aria-pressed={types.includes(p.pos)} onClick={() => toggleType(p.pos)}>
              {p.label} <span className="chip-count">{counts[p.pos]}</span>
            </button>
          ))}
        </div>
      </div>
      {hasPrepositions && (
        <label className="check split-toggle">
          <input type="checkbox" checked={split} onChange={(e) => {
            updateSettings({ splitPrepositions: e.target.checked })
            restart(choice, e.target.checked)
          }} />
          <span>Prepositions: one card per case (<span className="greek">μετά</span> + gen, <span className="greek">μετά</span> + acc)</span>
        </label>
      )}
      {showFormsToggle && (
        <label className="check split-toggle">
          <input type="checkbox" checked={paradigmCards} onChange={(e) => {
            updateSettings({ paradigmCards: e.target.checked })
            restart(choice, split, range, settings.flashcardTypes ?? [], e.target.checked)
          }} />
          <span>Forms of <span className="greek">εἰμί</span>: a card for each (<span className="greek">ἐσμέν</span> “we are”)</span>
        </label>
      )}
      </details>

      {card ? (
        <DrillLayout aside={<DeckPanel deck={deck} known={known} missed={missed} />}>
          {/* On wide screens the side panel has the counts; only the chapter tag stays here. */}
          <p className="muted deck-status">
            <span className="deck-count">{known} known · {deck.length} to go</span>
            {multiChapter && <span className="review-tag"><span className="deck-count"> · </span>Ch {card.chapter}</span>}
          </p>
          {started && (
            <p className="muted small deck-resume">
              {resumed && <span role="status">Picked up where you left off.</span>}
              <button type="button" className="link" onClick={() => restart(choice)}>Start over</button>
            </p>
          )}
          <button key={turn} className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped((f) => !f)}>
            {!flipped ? (
              card.form
                ? card.dir === 'g2e'
                  ? <span className="greek big">{formDisplay(card.form.row)}</span>
                  : (
                    <span className="case-front">
                      <span className="big">{card.form.row.gloss}</span>
                      <span className="muted">a form of <span className="greek">{card.word.lemma}</span></span>
                    </span>
                  )
              : card.use
                ? card.dir === 'g2e'
                  ? <span><span className="greek big">{card.word.lemma}</span> <span className="plus">+</span> <CaseTag c={card.use.case} /></span>
                  : (
                    <span className="case-front">
                      <span className="big">{card.use.gloss}</span>
                      <span className="muted">with the <CaseTag c={card.use.case} /></span>
                      {firstLetterHint(card.use, allUses) && (
                        <span className="muted small">starts with <span className="greek">{firstLetterHint(card.use, allUses)}…</span></span>
                      )}
                    </span>
                  )
                : card.dir === 'g2e'
                  ? <span className="greek big">{displayForm(card.word)}</span>
                  : <span className="big">{card.word.gloss}</span>
            ) : card.form ? (
              <span className="case-front">
                <span className="greek big">{formDisplay(card.form.row)}</span>
                <span className="big">{card.form.row.gloss}</span>
                <span className="muted small">{card.form.row.label} of <span className="greek">{card.word.lemma}</span> ({card.form.paradigm.title.split('—').at(-1)?.trim()})</span>
              </span>
            ) : card.use ? (
              <CaseCardBack word={card.word} use={card.use} />
            ) : (
              <WordDetails word={card.word} audio={false} />
            )}
          </button>
          {greekVisible && recordingFor(card.word.lemma) && (
            <div className="card-audio">
              <AudioButton key={`${card.word.id}-${card.use?.case ?? ''}-${card.dir}`} lemma={card.word.lemma} autoPlay />
              <span className="muted small">Hear it <kbd>P</kbd></span>
            </div>
          )}
          {flipped ? (
            <div className="actions grade-bar">
              <button className="bad" onClick={() => grade(false)}>Missed it <kbd>←</kbd></button>
              <button className="good" onClick={() => grade(true)}>Got it <kbd>→</kbd></button>
            </div>
          ) : (
            <p className="muted center">
              <span className="pointer-only">Click the card or press <kbd>space</kbd> to flip</span>
              <span className="touch-only">Tap the card to flip</span>
            </p>
          )}
        </DrillLayout>
      ) : (
        <div className="done">
          <h3>Deck complete</h3>
          {missed.length > 0 ? (
            <>
              <p>Words to keep reviewing:</p>
              <ul className="word-list">
                {missed.map((w) => <li key={w.key}><span className="greek">{w.greek}</span> — {w.gloss}</li>)}
              </ul>
            </>
          ) : <><Celebration /><p>You knew every card on the first try.</p></>}
          <button onClick={() => restart(choice)}>Go again</button>
        </div>
      )}
    </section>
  )
}

/** Beside the card on wide screens: the deck so far (cards you missed and haven't got yet are red), misses, keys. */
function DeckPanel({ deck, known, missed }: { deck: Card[]; known: number; missed: MissedCard[] }) {
  const missedKeys = new Set(missed.map((m) => m.key))
  return (
    <>
      <RoundProgress
        marks={[...Array<'right'>(known).fill('right'), ...deck.map((c) => (missedKeys.has(missKey(c)) ? 'wrong' as const : 'todo' as const))]}
        current={known}
        stats={[[known, 'learned'], [deck.length, 'left'], [missed.length, 'missed']]} />
      <MissedList items={missed.map((m) => ({ key: m.key, node: <><span className="greek">{m.greek}</span> — {m.gloss}</> }))} />
      <KeyHelp keys={[
        [['space'], 'turn the card over'],
        [['→', 'K'], 'you knew it'],
        [['←', 'J'], 'you didn’t'],
        [['P'], 'play the word'],
      ]} />
    </>
  )
}
