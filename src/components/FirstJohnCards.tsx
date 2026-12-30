import { useEffect, useState } from 'react'
import type { Chapter } from '../data/types'
import { playWord, recordingFor } from '../lib/audio'
import { type MissedCard, loadDeck, saveDeck } from '../lib/deckSession'
import {
  JOHN_CHAPTERS, type JohnCard, type JohnRange, type JohnWord, johnDeck, johnItemId, occurrencesIn,
} from '../lib/firstJohn'
import { type Direction, displayForm } from '../lib/items'
import { record, updateSettings, useProgress } from '../lib/progress'
import { describeParse, partOfSpeech } from '../lib/reader'
import { AudioButton } from './AudioButton'
import { Celebration } from './Celebration'
import { JohnChapters } from './JohnChapters'
import { DrillLayout, KeyHelp, MissedList, RoundProgress } from './SidePanel'
import { WordDetails } from './WordDetails'

type DirChoice = Direction | 'mixed'

interface Round {
  dir: DirChoice
  /** Leave out words already taught in the course. */
  onlyNew: boolean
  deck: JohnCard[]
  known: number
  missed: MissedCard[]
}

/** One chapter of the letter, or all of it; each has its own deck. */
type Scope = number | 'all'
const rangeOf = (scope: Scope): JohnRange => (scope === 'all' ? [1, JOHN_CHAPTERS] : [scope, scope])
const cardKey = (c: JohnCard) => `${c.entry.word.lemma}:${c.dir}`

function deal(scope: Scope, dir: DirChoice, onlyNew: boolean, chapter: number): Round {
  return { dir, onlyNew, deck: johnDeck(rangeOf(scope), dir, onlyNew ? chapter : undefined), known: 0, missed: [] }
}

/** The deck left unfinished, or a new one if there is none or its words have changed since. */
function openRound(scope: Scope, chapter: number): Round {
  const saved = loadDeck(`1john-${scope}`)
  if (saved) {
    const fresh = deal(scope, saved.dir, saved.options === 'new', chapter)
    const byKey = new Map(fresh.deck.map((c) => [cardKey(c), c]))
    const deck = saved.cards.flatMap((k) => byKey.get(k) ?? [])
    if (deck.length && deck.length === saved.cards.length && deck.length + saved.known === fresh.deck.length) {
      return { ...fresh, deck, known: saved.known, missed: saved.missed }
    }
  }
  // Start with the words that the course hasn't taught yet.
  return deal(scope, 'g2e', true, chapter)
}

/** Flashcards for every word in 1 John: a deck for the chapter being studied, or for the whole letter. */
export function FirstJohnCards({ chapter }: { chapter: Chapter }) {
  const { settings } = useProgress()
  const [whole, setWhole] = useState(false)
  const scope: Scope = whole ? 'all' : settings.johnChapter ?? 1
  return (
    <section>
      <JohnChapters current={scope} onPick={(n) => { setWhole(false); updateSettings({ johnChapter: n }) }} onAll={() => setWhole(true)} />
      <Deck key={scope} scope={scope} chapter={chapter} />
    </section>
  )
}

function Deck({ scope, chapter }: { scope: Scope; chapter: Chapter }) {
  const { settings } = useProgress()
  const range = rangeOf(scope)
  const [round, setRound] = useState(() => openRound(scope, chapter.number))
  const [flipped, setFlipped] = useState(false)
  // Counts grades, so each new card (even the same word coming round again) slides in.
  const [turn, setTurn] = useState(0)
  const { dir, onlyNew, deck, known, missed } = round
  const started = known > 0 || missed.length > 0
  const card = deck[0]

  useEffect(() => {
    saveDeck(`1john-${scope}`, started && deck.length
      ? { dir, range: rangeOf(scope), options: onlyNew ? 'new' : 'all', cards: deck.map(cardKey), known, missed }
      : undefined)
  }, [scope, started, dir, onlyNew, deck, known, missed])

  const restart = (change: Partial<Pick<Round, 'dir' | 'onlyNew'>> = {}) => {
    const next = { dir, onlyNew, ...change }
    setRound(deal(scope, next.dir, next.onlyNew, chapter.number))
    setFlipped(false)
  }

  const grade = (gotIt: boolean) => {
    const { word } = card.entry
    record(johnItemId(card.entry, card.dir), gotIt)
    setFlipped(false)
    setTurn((t) => t + 1)
    setRound((r) => {
      if (gotIt) return { ...r, deck: r.deck.slice(1), known: r.known + 1 }
      const miss = { key: word.lemma, greek: displayForm(word), gloss: word.gloss }
      // Missed cards come back at the end of the deck until you know them.
      return {
        ...r, deck: [...r.deck.slice(1), r.deck[0]],
        missed: r.missed.some((m) => m.key === miss.key) ? r.missed : [...r.missed, miss],
      }
    })
  }

  const greekVisible = !!card && (card.dir === 'g2e' || flipped)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!card) return
      if (e.key === 'p' && greekVisible) playWord(card.entry.word.lemma, settings.pronunciation).catch(() => {})
      else if (e.key === ' ') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (flipped && (e.key === 'ArrowRight' || e.key === 'k')) grade(true)
      else if (flipped && (e.key === 'ArrowLeft' || e.key === 'j')) grade(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const missedKeys = new Set(missed.map((m) => m.key))
  return (
    <>
      <div className="toolbar">
        <h2>{scope === 'all' ? '1 John' : `1 John ${scope}`} flashcards</h2>
        <div className="seg">
          {(['g2e', 'e2g', 'mixed'] as const).map((d) => (
            <button key={d} className={dir === d ? 'on' : ''} onClick={() => restart({ dir: d })}>
              {d === 'g2e' ? 'Greek → English' : d === 'e2g' ? 'English → Greek' : 'Mixed'}
            </button>
          ))}
        </div>
      </div>
      <label className="check split-toggle">
        <input type="checkbox" checked={!onlyNew} onChange={(e) => restart({ onlyNew: !e.target.checked })} />
        <span>Include words from Mounce chapters 4–{chapter.number}, which you’ve already had</span>
      </label>

      {card ? (
        <DrillLayout aside={(
          <>
            <RoundProgress
              marks={[...Array<'right'>(known).fill('right'), ...deck.map((c) => (missedKeys.has(c.entry.word.lemma) ? 'wrong' as const : 'todo' as const))]}
              current={known} stats={[[known, 'learned'], [deck.length, 'left'], [missed.length, 'missed']]} />
            <MissedList items={missed.map((m) => ({ key: m.key, node: <><span className="greek">{m.greek}</span> — {m.gloss}</> }))} />
            <KeyHelp keys={[
              [['space'], 'turn the card over'], [['→', 'K'], 'you knew it'], [['←', 'J'], 'you didn’t'], [['P'], 'play the word'],
            ]} />
          </>
        )}>
          <p className="muted deck-status"><span className="deck-count">{known} known · {deck.length} to go</span></p>
          {started && (
            <p className="muted small deck-resume">
              <button type="button" className="link" onClick={() => restart()}>Start over</button>
            </p>
          )}
          <button key={turn} className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped((f) => !f)}>
            {flipped ? <Back entry={card.entry} range={range} />
              : card.dir === 'g2e' ? <span className="greek big">{displayForm(card.entry.word)}</span>
              : (
                <span className="case-front">
                  <span className="big">{card.entry.word.gloss}</span>
                  <span className="muted">{card.entry.word.pos}</span>
                </span>
              )}
          </button>
          {greekVisible && recordingFor(card.entry.word.lemma) && (
            <div className="card-audio">
              <AudioButton key={cardKey(card)} lemma={card.entry.word.lemma} autoPlay />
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
          <h3>{started ? 'Deck complete' : 'No new words here'}</h3>
          {missed.length > 0 ? (
            <>
              <p>Words to keep reviewing:</p>
              <ul className="word-list">
                {missed.map((m) => <li key={m.key}><span className="greek">{m.greek}</span> — {m.gloss}</li>)}
              </ul>
            </>
          ) : started && <><Celebration /><p>You knew every card on the first try.</p></>}
          {started && <button onClick={() => restart()}>Go again</button>}
        </div>
      )}
      <p className="muted small reader-credits">
        Greek text: SBL Greek New Testament (CC BY 4.0). Parsing: MorphGNT (CC BY-SA 3.0). Recordings:
        Bill Mounce; words outside his lists from{' '}
        <a href="https://biblicalelearning.org/New_Testament_Greek/00-Greek-1JohnAudio.htm" target="_blank" rel="noreferrer">Ted Hildebrandt’s 1 John readings</a>{' '}
        (© 2005, free for non-commercial use).
      </p>
    </>
  )
}

/** The meaning, then the word in its first verse in these chapters, parsed. */
function Back({ entry, range }: { entry: JohnWord; range: JohnRange }) {
  const [first] = occurrencesIn(entry, range)
  const [, , pos, parse] = first.words[first.index]
  const total = entry.occurrences.length
  const parsing = describeParse(pos, parse)
  return (
    <div>
      <WordDetails word={entry.word} audio={false} />
      <div className="muted small">
        {total === 1 ? 'Once' : `${total} times`} in 1 John · {entry.course === undefined ? 'not in Mounce’s lists' : `Mounce chapter ${entry.course}`}
      </div>
      <div className="card-verse">
        <p className="greek" lang="el">
          {first.words.map((w, i) => <span key={i}>{i === first.index ? <mark>{w[0]}</mark> : w[0]} </span>)}
        </p>
        <p className="muted small">1 John {first.chapter}:{first.verse} · {parsing || partOfSpeech(pos)}</p>
      </div>
    </div>
  )
}
