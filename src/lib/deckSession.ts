// The flashcard deck in progress for each chapter, so leaving the screen (or closing the page) doesn't lose your place.
// Kept apart from progress.ts's state: it is only a place marker, not something to back up.

export interface MissedCard { key: string; greek: string; gloss: string }

export interface DeckSession {
  dir: 'g2e' | 'e2g' | 'mixed'
  range: [number, number]
  /** The deck options it was built with (word types, split prepositions, form cards); a deck built differently can't be resumed. */
  options: string
  /** Keys of the cards still to go, in order. */
  cards: string[]
  known: number
  missed: MissedCard[]
}

/** A chapter of the course, or one of 1 John's decks: a chapter of the letter, or all of it. */
export type DeckKey = number | `1john-${number | 'all'}`

const KEY = 'greek-tutor:flashcard-decks'

function readAll(): Record<string, DeckSession> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return typeof all === 'object' && all !== null ? all as Record<string, DeckSession> : {}
  } catch {
    return {}
  }
}

export function loadDeck(chapter: DeckKey): DeckSession | undefined {
  const s = readAll()[chapter]
  const ok = s && ['g2e', 'e2g', 'mixed'].includes(s.dir) && Array.isArray(s.range) && Array.isArray(s.cards) && Array.isArray(s.missed)
    && typeof s.known === 'number'
  return ok ? s : undefined
}

/** Save the chapter's deck, or forget it when there is nothing to come back to. */
export function saveDeck(chapter: DeckKey, session: DeckSession | undefined) {
  const all = readAll()
  if (!session && !all[chapter]) return
  if (session) all[chapter] = session
  else delete all[chapter]
  try {
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch {
    // Storage unavailable or full: the deck just won't be remembered.
  }
}

export function clearDecks() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Storage unavailable: nothing was saved.
  }
}
