// @vitest-environment jsdom
import { type ReactNode, StrictMode } from 'react'
import { afterEach, beforeAll, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { preloadScreens } from './components/lazyScreen'

// Screens load on demand; fetch them all first so every test can switch screens synchronously.
beforeAll(() => preloadScreens())
afterEach(cleanup)

const nav = (label: string) => fireEvent.click(screen.getByText(label, { selector: 'header nav button' }))
const tab = (label: string) => fireEvent.click(screen.getByText(label, { selector: '.seg button' }))
// Opens the chapter sheet and picks from its course map (every part's buttons are in the page, open or not).
const pickChapter = (n: number) => {
  fireEvent.click(document.querySelector('.chapter-pick')!)
  fireEvent.click(document.querySelector(`.sheet .stop button[aria-label^="Chapter ${n}:"]`)!)
}

it('renders every view without crashing', () => {
  render(<StrictMode><App /></StrictMode>)
  pickChapter(8)
  nav('Flashcards')
  // 20 words plus a card for each of εἰμί's six present forms.
  expect(screen.getByText(/26 to go/)).toBeTruthy()
  fireEvent.click(screen.getByText(/a card for each/))
  expect(screen.getByText(/20 to go/)).toBeTruthy()
  fireEvent.click(screen.getByText(/a card for each/))
  nav('Vocab quiz')
  fireEvent.click(screen.getByText('Start'))
  expect(screen.getByText(/^1 of 10$/)).toBeTruthy()
  nav('εἰμί')
  tab('Identify forms')
  for (const t of ['Subject & predicate', 'Enclitics']) {
    tab(t)
    expect(document.querySelector('.lesson')).toBeTruthy()
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
  }
  nav('Prepositions')
  expect(screen.getByText('How Greek prepositions work')).toBeTruthy()
  for (const t of ['Meaning & case', 'Phrases', 'Sentences', 'Read verses', 'Noun forms', 'Elision']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
  }
  tab('Diagram')
  expect(document.querySelectorAll('.spatial-grid figure')).toHaveLength(7)
  tab('Quiz me')
  expect(screen.getByText('1 of 7')).toBeTruthy()
  nav('εἰμί')
  tab('Reference')
  expect(document.querySelectorAll('.reference tbody tr')).toHaveLength(7)
  fireEvent.click(screen.getByText('Greek', { selector: '.reference-tools button' }))
  expect(document.querySelectorAll('.reference th .reveal')).toHaveLength(7)
  fireEvent.click(screen.getByText('English', { selector: '.reference-tools button' }))
  expect(document.querySelectorAll('.reference td .reveal')).toHaveLength(7)
  fireEvent.click(document.querySelector('.reference .reveal')!)
  expect(document.querySelectorAll('.reference .revealed')).toHaveLength(1)
})

it('opens every tab of the all-prepositions review at each range', () => {
  render(<App />)
  nav('All prepositions')
  for (const range of ['8', '14']) {
    fireEvent.click(screen.getByText(range, { selector: '.range button' }))
    for (const t of ['Meaning & case', 'Phrases', 'Sentences', 'Read verses', 'Elision']) {
      tab(t)
      expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    }
    tab('Reference')
    expect(document.querySelectorAll('.reference tbody tr').length).toBe(range === '8' ? 9 : 17)
  }
  tab('Sentences')
  expect(document.querySelector('.sentence mark')).toBeTruthy()
})

it('answering a choice question shows feedback and records progress', () => {
  render(<App />)
  pickChapter(8)
  nav('Prepositions')
  tab('Elision')
  fireEvent.click(document.querySelector('.option')!)
  expect(document.querySelector('.feedback')).toBeTruthy()
  expect(localStorage.getItem('greek-tutor:v1')).toContain('ch8:')
})

it('takes a verse apart in order: object, what the phrase modifies, then the whole sentence', () => {
  render(<App />)
  pickChapter(8)
  nav('Prepositions')
  tab('Read verses')
  expect(screen.getByText(/What is the object of/)).toBeTruthy()
  expect(document.querySelector('.sentence mark')).toBeTruthy()
})

it('takes a whole chapter test and shows the result on the dashboard', () => {
  render(<App />)
  pickChapter(8)
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  for (let i = 0; i < 30; i++) fireEvent.click(document.querySelector('.option')!)
  expect(screen.getByText(/^(Ready for the next chapter|Not ready yet)$/)).toBeTruthy()
  expect(screen.getByText('Vocabulary', { exact: false })).toBeTruthy()
  nav('Home')
  expect(screen.getByText(/^Last test \d+\/30/)).toBeTruthy()
})

it('chapter 9: every adjectives tab works and the test adds up to 30', () => {
  render(<StrictMode><App /></StrictMode>)
  pickChapter(9)
  expect(screen.queryByText('εἰμί', { selector: 'header nav button' })).toBeNull()
  nav('Adjectives')
  // Four main charts, and the chapter's other nine adjectives in a collapsed section.
  expect(document.querySelectorAll('.adj-tables > .adj-table')).toHaveLength(13)
  expect(document.querySelectorAll('details .adj-table')).toHaveLength(9)
  for (const t of ['Parse', 'Agreement', 'Uses', 'As nouns', 'Read verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  for (let i = 0; i < 30; i++) fireEvent.click(document.querySelector('.option')!)
  expect(screen.getByText('Chapter 8 review', { exact: false })).toBeTruthy()
  nav('Home')
  expect(screen.getByText(/^Last test \d+\/30/)).toBeTruthy()
  expect(screen.getByText('Adjectives', { selector: '.progress-group h4' })).toBeTruthy()
  expect(screen.getByText('agreement', { selector: '.progress-name' })).toBeTruthy()
})

it('switching chapters from a chapter-only view goes home', () => {
  render(<App />)
  pickChapter(8)
  nav('εἰμί')
  pickChapter(9)
  expect(screen.getByText('Chapter 9', { selector: '.eyebrow' })).toBeTruthy()
})

it('chapter 10: every third-declension tab works and the test runs', () => {
  render(<App />)
  pickChapter(10)
  nav('3rd declension')
  // Five main charts, and five more words in a collapsed section.
  expect(document.querySelectorAll('.adj-tables > .adj-table')).toHaveLength(10)
  expect(document.querySelectorAll('details .adj-table')).toHaveLength(5)
  tab('Case ending chart')
  expect(document.querySelectorAll('.master-chart input')).toHaveLength(40)
  fireEvent.click(screen.getByText('Check'))
  expect(screen.getByText('0 / 40')).toBeTruthy()
  for (const t of ['Stops & stems', 'Parse', 'Declension & gender', 'πᾶς', 'τίς or τις?', 'Look-alikes', 'Read verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  for (let i = 0; i < 30; i++) fireEvent.click(document.querySelector('.option')!)
  expect(screen.getByText(/^(Ready for the next chapter|Not ready yet)$/)).toBeTruthy()
})

it('chapter 11: every pronoun tab works and the test runs', () => {
  render(<App />)
  pickChapter(11)
  nav('Pronouns')
  expect(document.querySelector('.pronoun-table')).toBeTruthy()
  // The reference chart hides the Greek or the English, cell by cell.
  fireEvent.click(screen.getByText('Greek', { selector: '.reference-tools button' }))
  expect(document.querySelectorAll('.pronoun-table .reveal')).toHaveLength(16)
  fireEvent.click(document.querySelector('.pronoun-table .reveal')!)
  expect(document.querySelectorAll('.pronoun-table .revealed')).toHaveLength(1)
  tab('Fill the chart')
  expect(document.querySelectorAll('.pronoun-fill input')).toHaveLength(16)
  fireEvent.click(screen.getByText('Check'))
  expect(screen.getByText('0 / 16')).toBeTruthy()
  for (const t of ['Parse', 'Meaning', 'English → Greek', 'In verses', 'New nouns']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  for (let i = 0; i < 30; i++) fireEvent.click(document.querySelector('.option')!)
  expect(screen.getByText(/^(Ready for the next chapter|Not ready yet)$/)).toBeTruthy()
})

it('chapter 12: every αὐτός tab works and the test runs', () => {
  render(<App />)
  pickChapter(12)
  nav('αὐτός')
  expect(document.querySelectorAll('.adj-table')).toHaveLength(3)
  // Reference charts: αὐτός (24 cells) and all the personal pronouns (40 cells), each hiding on its own.
  expect(document.querySelectorAll('.autos-table td')).toHaveLength(24)
  expect(document.querySelectorAll('.all-pronouns-table td')).toHaveLength(40)
  fireEvent.click(screen.getAllByText('English', { selector: '.reference-tools button' })[0])
  expect(document.querySelectorAll('.autos-table .reveal')).toHaveLength(24)
  expect(document.querySelectorAll('.all-pronouns-table .reveal')).toHaveLength(0)
  fireEvent.click(document.querySelector('.autos-table .reveal')!)
  expect(document.querySelectorAll('.autos-table .revealed')).toHaveLength(1)
  for (const t of ['Parse', 'English → Greek', 'Uses', 'Read verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  for (let i = 0; i < 30; i++) fireEvent.click(document.querySelector('.option')!)
  expect(screen.getByText(/^(Ready for the next chapter|Not ready yet)$/)).toBeTruthy()
})

it('chapter 13: every demonstratives tab works and the test runs', () => {
  render(<App />)
  pickChapter(13)
  nav('Demonstratives')
  expect(document.querySelectorAll('.adj-table')).toHaveLength(4)
  // Reference charts for οὗτος and ἐκεῖνος (24 cells each), hiding on their own.
  expect(document.querySelectorAll('.dem-houtos td')).toHaveLength(24)
  fireEvent.click(screen.getAllByText('English', { selector: '.reference-tools button' })[1])
  expect(document.querySelectorAll('.dem-houtos .reveal')).toHaveLength(24)
  expect(document.querySelectorAll('.dem-ekeinos .reveal')).toHaveLength(0)
  for (const t of ['Parse', 'English → Greek', 'Agreement', 'Uses', 'Read verses', 'Look-alikes', 'Vocative']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  for (let i = 0; i < 30; i++) fireEvent.click(document.querySelector('.option')!)
  expect(screen.getByText(/^(Ready for the next chapter|Not ready yet)$/)).toBeTruthy()
})

it('chapter 14: every relative pronoun tab works and the test runs', () => {
  render(<App />)
  pickChapter(14)
  nav('Relative pronoun')
  expect(document.querySelectorAll('.adj-table')).toHaveLength(3)
  for (const t of ['Parse', 'Clauses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  for (let i = 0; i < 30; i++) fireEvent.click(document.querySelector('.option')!)
  expect(screen.getByText(/^(Ready for the next chapter|Not ready yet)$/)).toBeTruthy()
})

it('the theme toggle switches between light and dark and remembers the choice', () => {
  render(<App />)
  const toggle = () => fireEvent.click(document.querySelector('.theme-toggle')!)
  // jsdom has no system dark mode, so the first click goes light → dark.
  toggle()
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('greek-tutor:v1')).toContain('"theme":"dark"')
  expect(document.querySelector('.theme-toggle')!.getAttribute('aria-label')).toContain('Manuscript')
  toggle()
  expect(document.documentElement.dataset.theme).toBe('light')
})

it('shows the Theophilus brand, which returns to the home page', () => {
  render(<App />)
  expect(screen.getByText('Θεόφιλος')).toBeTruthy()
  expect(screen.getByText('Theophilus')).toBeTruthy()
  nav('Flashcards')
  fireEvent.click(document.querySelector('.brand')!)
  expect(screen.getByText('Home', { selector: 'header nav button' }).className).toBe('on')
})

const openSheet = () => fireEvent.click(document.querySelector('.chapter-pick')!)

it('the course map lists every chapter and switches chapter on click', () => {
  render(<App />)
  nav('Home')
  // Home no longer repeats the map; it lives in the chapter sheet.
  expect(document.querySelector('.course-map')).toBeNull()
  openSheet()
  const stops = document.querySelectorAll('.course-map .stop')
  expect(stops.length).toBeGreaterThanOrEqual(7)
  const nouns = screen.getByText('Introduction and nouns').closest('button')!
  if (nouns.getAttribute('aria-expanded') === 'false') fireEvent.click(nouns)
  fireEvent.click(screen.getByText('Adjectives', { selector: '.stop-title' }))
  expect(screen.getByText('Chapter 9', { selector: '.eyebrow' })).toBeTruthy()
  openSheet()
  expect(document.querySelector('.stop.current .stop-title')!.textContent).toBe('Adjectives')
})

it('course map parts collapse and expand, remember it, and the current chapter’s part opens by itself', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(29)
  openSheet()
  const head = (title: string) => screen.getByText(title, { selector: '.part-title' }).closest('button')!
  const isOpen = (title: string) => head(title).getAttribute('aria-expanded') === 'true'
  expect(isOpen('Participles')).toBe(true)
  expect(isOpen('Indicative verbs')).toBe(false)
  // A closed part is inert: its chapters stay in the page (for the animation) but can't be reached.
  expect(document.getElementById(head('Indicative verbs').getAttribute('aria-controls')!)!.hasAttribute('inert')).toBe(true)
  const range = head('Participles').querySelector('.part-range')!.textContent!.match(/ch\. (\d+)–(\d+)/)!
  expect(range[1]).toBe('26')
  expect(head('Participles').querySelectorAll('.pip')).toHaveLength(Number(range[2]) - 25)
  fireEvent.click(head('Indicative verbs'))
  expect(isOpen('Indicative verbs')).toBe(true)
  fireEvent.click(head('Participles'))
  expect(isOpen('Participles')).toBe(false)
  const saved: string[] = JSON.parse(localStorage.getItem('greek-tutor:course-map-open')!)
  expect(saved).toContain('Indicative verbs')
  expect(saved).not.toContain('Participles')
  fireEvent.click(screen.getByText('Expand all'))
  expect(isOpen('Participles') && isOpen('Introduction and nouns')).toBe(true)
  fireEvent.click(screen.getByText('Collapse all'))
  expect(isOpen('Indicative verbs')).toBe(false)
  // Picking a chapter in a closed part: next time the map opens, that part is open.
  fireEvent.click(document.querySelector('.sheet .stop button[aria-label^="Chapter 9:"]')!)
  openSheet()
  expect(isOpen('Introduction and nouns')).toBe(true)
})

it('daily review: new items for a fresh start, and finishing starts a streak', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(9)
  nav('Today')
  fireEvent.click(screen.getByText(/^Start \(\d+ questions\)$/))
  for (let i = 0; i < 20 && document.querySelector('.option'); i++) {
    expect(document.querySelector('.review-tag')!.textContent).toMatch(/Ch \d+ · /)
    fireEvent.click(document.querySelector('.option')!)
    fireEvent.click(screen.getByText('Next', { exact: false, selector: 'button' }))
  }
  expect(document.querySelector('.streak-banner')!.textContent).toMatch(/Review done for today|in a row/)
  expect(localStorage.getItem('greek-tutor:v1')).toContain('"streak":1')
})

it('flashcards show a noun with its genitive and article', () => {
  render(<App />)
  pickChapter(8)
  nav('Flashcards')
  const fronts: string[] = []
  // 20 words and εἰμί's six present forms.
  for (let i = 0; i < 26; i++) {
    fronts.push(document.querySelector('.flashcard')!.textContent!)
    fireEvent.click(document.querySelector('.flashcard')!)
    fireEvent.click(screen.getByText('Got it', { exact: false }))
  }
  expect(fronts).toContain('θάνατος, -ου, ὁ')
  expect(fronts).toContain('ἀλλά')
  expect(fronts).toContain('ἐσμέν')
})

it('flashcards can be filtered to one or more parts of speech, and the filter is remembered', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(9)
  nav('Flashcards')
  const chip = (label: string) => [...document.querySelectorAll<HTMLButtonElement>('.chip')].find((b) => b.textContent!.replace(/\s*\d+$/, '').trim() === label)!
  const count = (label: string) => Number(chip(label).querySelector('.chip-count')!.textContent)
  const words = () => Number(screen.getByText(/\d+ words · \d+ cards/).textContent!.match(/(\d+) words/)![1])
  const all = words()
  expect(chip('All').getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(chip('Nouns'))
  expect(words()).toBe(count('Nouns'))
  expect(chip('All').getAttribute('aria-pressed')).toBe('false')
  // Every card is a noun: shown with its genitive and article (θάνατος, -ου, ὁ).
  for (let i = 0; i < count('Nouns'); i++) {
    expect(document.querySelector('.flashcard')!.textContent).toMatch(/, (ὁ|ἡ|τό)$/)
    fireEvent.click(document.querySelector('.flashcard')!)
    fireEvent.click(screen.getByText('Got it', { exact: false, selector: 'button' }))
  }
  expect(screen.getByText('Deck complete')).toBeTruthy()
  fireEvent.click(chip('Adjectives'))
  expect(words()).toBe(count('Nouns') + count('Adjectives'))
  expect(JSON.parse(localStorage.getItem('greek-tutor:v1')!).settings.flashcardTypes).toEqual(['noun', 'adjective'])
  fireEvent.click(chip('All'))
  expect(words()).toBe(all)
})

it('flashcards keep your place when you leave the screen, switch chapter or reload', () => {
  localStorage.clear()
  const first = render(<App />)
  pickChapter(8)
  nav('Flashcards')
  tab('English → Greek')
  const front = () => document.querySelector('.flashcard')!.textContent
  const grade = (label: string) => {
    fireEvent.click(document.querySelector('.flashcard')!)
    fireEvent.click(screen.getByText(label, { exact: false, selector: '.grade-bar button' }))
  }
  expect(screen.queryByText('Start over')).toBeNull()
  const missedFront = front()
  grade('Missed it')
  grade('Got it')
  grade('Got it')
  const next = front()
  const samePlace = () => {
    expect(front()).toBe(next)
    expect(screen.getByText(/^2 known · 24 to go$/)).toBeTruthy()
    expect(screen.getByText('English → Greek', { selector: '.seg button' }).className).toBe('on')
    expect(document.querySelectorAll('.side-missed li')).toHaveLength(1)
    expect(screen.getByText('Picked up where you left off.')).toBeTruthy()
  }
  nav('Vocab quiz')
  nav('Flashcards')
  samePlace()
  pickChapter(9)
  nav('Flashcards')
  expect(screen.queryByText('Start over')).toBeNull()
  pickChapter(8)
  nav('Flashcards')
  samePlace()
  first.unmount()
  render(<App />)
  nav('Flashcards')
  samePlace()
  // The missed card is still waiting at the end of the deck.
  for (let i = 0; i < 23; i++) grade('Got it')
  expect(front()).toBe(missedFront)
  fireEvent.click(screen.getByText('Start over'))
  expect(screen.getByText(/^0 known · 26 to go$/)).toBeTruthy()
  // A finished deck isn't resumed: the next visit deals a new one.
  for (let i = 0; i < 26; i++) grade('Got it')
  expect(screen.getByText('Deck complete')).toBeTruthy()
  nav('Home')
  nav('Flashcards')
  expect(screen.getByText(/0 known · 26 to go/)).toBeTruthy()
  expect(screen.queryByText('Start over')).toBeNull()
})

it('flashcards can split prepositions into one card per case', () => {
  render(<App />)
  pickChapter(8)
  nav('Flashcards')
  const collect = () => {
    const fronts: string[] = []
    for (let i = 0; i < 40 && document.querySelector('.flashcard'); i++) {
      fronts.push(document.querySelector('.flashcard')!.textContent!.replace(/\s+/g, ' ').trim())
      fireEvent.click(document.querySelector('.flashcard')!)
      fireEvent.click(screen.getByText('Got it', { exact: false }))
    }
    return fronts
  }
  fireEvent.click(document.querySelector('.split-toggle input')!)
  const split = collect()
  expect(split).toContain('μετά + gen')
  expect(split).toContain('μετά + acc')
  expect(split).toContain('παρά + dat')
  expect(split).not.toContain('μετά')
  expect(split).toContain('θάνατος, -ου, ὁ')
  expect(localStorage.getItem('greek-tutor:v1')).toContain('ch8:prep:meta:accusative:meaning')
  // Turning it off brings back one card per preposition.
  fireEvent.click(screen.getByText('Go again'))
  fireEvent.click(document.querySelector('.split-toggle input')!)
  expect(collect()).toContain('μετά')
})

it('vocab quiz can cover several chapters and records each word under its own chapter', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(9)
  nav('Vocab quiz')
  fireEvent.click(screen.getByText(/^All \(/))
  fireEvent.click(screen.getByText('20'))
  fireEvent.click(screen.getByText('Start'))
  expect(document.querySelector('.review-tag')!.textContent).toMatch(/^Ch \d+$/)
  for (let i = 0; i < 20; i++) {
    fireEvent.click(document.querySelector('.option')!)
    fireEvent.click(screen.getByText('Next', { exact: false, selector: 'button' }))
  }
  const saved = localStorage.getItem('greek-tutor:v1')!
  const chapters = new Set([...saved.matchAll(/"ch(\d+):vocab:/g)].map((m) => m[1]))
  expect(chapters.size).toBeGreaterThan(1)
})

it('chapter 15: no vocab tabs, and every verbs tab works', () => {
  render(<App />)
  pickChapter(15)
  expect(screen.queryByText('Flashcards', { selector: 'header nav button' })).toBeNull()
  expect(screen.getByText(/no new vocabulary/)).toBeTruthy()
  nav('Verbs')
  expect(document.querySelector('.terms-table')).toBeTruthy()
  for (const t of ['Terms', 'English verbs', 'Parts of a verb']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 16: present tense lesson, chart for any verb, and every quiz tab works', () => {
  render(<App />)
  pickChapter(16)
  nav('Present tense')
  expect(document.querySelector('.endings-table')!.textContent).toContain('λύουσι(ν)')
  tab('Fill the chart')
  tab('ἀκούω')
  expect(document.querySelectorAll('table.paradigm input')).toHaveLength(6)
  fireEvent.click(screen.getByText('Check'))
  expect(document.querySelector('.correction')!.textContent).toBe('ἀκούω')
  for (const t of ['Parse & translate', 'Endings', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 17: contract verbs lesson, contracted chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(17)
  nav('Contract verbs')
  expect(document.querySelector('.contraction-table')).toBeTruthy()
  expect(document.querySelector('.endings-table')!.textContent).toContain('ποιοῦσι(ν)')
  expect(screen.queryByText('Endings', { selector: '.seg button' })).toBeNull()
  tab('Fill the chart')
  expect(screen.getByText('poiw=')).toBeTruthy()
  tab('ἀγαπάω')
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('ἀγαπᾷς')
  for (const t of ['Parse & translate', 'Contractions', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 18: middle/passive lesson, λύομαι chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(18)
  nav('Middle/passive')
  expect(document.querySelector('.endings-table')!.textContent).toContain('λυόμεθα')
  expect(screen.queryByText('Contractions', { selector: '.seg button' })).toBeNull()
  tab('Fill the chart')
  expect(screen.getByText('lu/omai')).toBeTruthy()
  tab('δύναμαι')
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('δύνασαι')
  for (const t of ['Parse & translate', 'Endings', 'Active or passive?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 19: future lesson, λύσω chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(19)
  nav('Future')
  expect(document.querySelector('.endings-table')!.textContent).toContain('λύσουσι(ν)')
  expect(document.querySelector('.future-table')!.textContent).toContain('βλέψω')
  tab('Fill the chart')
  expect(screen.getByText('lu/sw')).toBeTruthy()
  tab('εἰμί')
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('ἔσται')
  for (const t of ['Parse & translate', 'Forming the future', 'Present or future?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 20: roots lesson, liquid-future chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(20)
  nav('Other futures')
  expect(document.querySelector('.endings-table')!.textContent).toContain('μενοῦσι(ν)')
  expect(document.querySelector('.future-table')!.textContent).toContain('ὄψομαι')
  tab('Fill the chart')
  expect(screen.getByText('menw=')).toBeTruthy()
  tab('ὁράω')
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('ὀψόμεθα')
  for (const t of ['Parse & translate', 'Verbal roots', 'Forming the future', 'Present or future?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 21: imperfect lesson, augmented chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(21)
  nav('Imperfect')
  expect(document.querySelector('.endings-table')!.textContent).toContain('ἐλυόμην')
  tab('Fill the chart')
  expect(screen.getByText('e)/luon')).toBeTruthy()
  tab('συνάγω')
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('συνῆγον')
  for (const t of ['Parse & translate', 'The augment', 'Present or imperfect?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 22: second aorist lesson, aorist chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(22)
  nav('Second aorist')
  expect(document.querySelector('.endings-table')!.textContent).toContain('ἐλάμβανον')
  tab('Fill the chart')
  expect(screen.getByText('e)/labon')).toBeTruthy()
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('ἐλάβομεν')
  for (const t of ['Parse & translate', 'Aorist stems', 'Imperfect or aorist?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 23: first aorist lesson, σα chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(23)
  nav('First aorist')
  expect(document.querySelector('.endings-table')!.textContent).toContain('ἐλυσάμην')
  tab('Fill the chart')
  expect(screen.getByText('e)/lusa')).toBeTruthy()
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('ἐλύσαμεν')
  for (const t of ['Parse & translate', 'Forming the aorist', 'Imperfect or aorist?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 24: passive lesson, θη chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(24)
  nav('Passive')
  expect(document.querySelector('.endings-table')!.textContent).toContain('λυθήσομαι')
  tab('Fill the chart')
  expect(screen.getByText('e)lu/qhn')).toBeTruthy()
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('ἐλύθησαν')
  for (const t of ['Parse & translate', 'Forming the passive', 'Aorist or future?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 25: perfect lesson, reduplicated chart, and every quiz tab works', () => {
  render(<App />)
  pickChapter(25)
  nav('Perfect')
  expect(document.querySelector('.endings-table')!.textContent).toContain('λέλυμαι')
  tab('Fill the chart')
  expect(screen.getByText('le/luka')).toBeTruthy()
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('λελύκαμεν')
  for (const t of ['Parse & translate', 'Reduplication', 'Aorist or perfect?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 26: participle lesson, four drills, and test work without vocabulary', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(26)
  expect(screen.queryByText('Flashcards', { selector: 'header nav button' })).toBeNull()
  // With no vocabulary, practice starts with the lesson.
  fireEvent.click(screen.getByText('Practice', { selector: '.tabbar .tab-label' }))
  expect(document.querySelector('.practice .mode strong')!.textContent).toBe('Introduction to participles')
  nav('Participles')
  expect(screen.getByText(/verbal adjective/, { selector: 'summary' })).toBeTruthy()
  for (const area of ['English participles', 'Verbal and adjectival', 'Agreement', 'Word structure']) {
    tab(area)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 27: present participle lesson, charts, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(27)
  expect(screen.getByText('Flashcards', { selector: 'header nav button' })).toBeTruthy()
  nav('Present participles')
  const charts = [...document.querySelectorAll('.adj-table')].map((t) => t.textContent)
  expect(charts.some((t) => t!.includes('λυουσῶν'))).toBe(true)
  expect(charts.some((t) => t!.includes('λυομένης'))).toBe(true)
  expect(charts.some((t) => t!.includes('οὔσῃ'))).toBe(true)
  for (const t of ['Parse', 'Build the form', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 28: aorist participle lesson, charts, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(28)
  nav('Aorist participles')
  const charts = [...document.querySelectorAll('.adj-table')].map((t) => t.textContent)
  for (const form of ['λυσασῶν', 'λαβοῦσα', 'λυθεῖσα', 'λυσαμένης']) expect(charts.some((t) => t!.includes(form)), form).toBe(true)
  for (const t of ['Parse', 'Build the form', 'Present or aorist?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 29: adjectival participle lesson, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(29)
  nav('Adjectival participles')
  expect(document.querySelector('.terms-table')!.textContent).toContain('ὁ πατὴρ ὁ πέμψας με')
  for (const t of ['How is it used?', 'Translate', 'Parse']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 30: perfect participle lesson, charts, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(30)
  nav('Perfect participles')
  const charts = [...document.querySelectorAll('.adj-table')].map((t) => t.textContent)
  for (const form of ['λελυκυῖα', 'λελυμένης']) expect(charts.some((t) => t!.includes(form)), form).toBe(true)
  for (const t of ['Parse', 'Build the form', 'Genitive absolutes', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 31: subjunctive lesson, chart, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(31)
  nav('Subjunctive')
  expect(document.querySelector('.endings-table')!.textContent).toContain('λυθῶμεν')
  tab('Fill the chart')
  expect(screen.getByText('lu/h|')).toBeTruthy()
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('λύωμεν')
  for (const t of ['Parse & translate', 'Indicative or subjunctive?', 'Why subjunctive?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 32: infinitive lesson, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(32)
  nav('Infinitive')
  expect(document.querySelector('.endings-table')!.textContent).toContain('λυθῆναι')
  for (const t of ['Parse', 'Build the form', 'How is it used?', 'Translate', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 33: imperative lesson, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(33)
  nav('Imperative')
  const tables = [...document.querySelectorAll('.endings-table')].map((t) => t.textContent).join(' ')
  for (const form of ['λῦε', 'λύου', 'λῦσον', 'λῦσαι', 'λύθητι']) expect(tables, form).toContain(form)
  for (const t of ['Parse', 'Build the form', 'Commands in verses', 'Prohibitions']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 34: δίδωμι lesson, chart, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(34)
  nav('δίδωμι')
  expect(document.querySelector('.endings-table')!.textContent).toContain('διδόασι(ν)')
  tab('Fill the chart')
  expect(screen.getByText('di/dwmi')).toBeTruthy()
  fireEvent.click(screen.getByText('Check'))
  expect([...document.querySelectorAll('.correction')].map((c) => c.textContent)).toContain('δίδομεν')
  for (const t of ['Parse & translate', 'Which tense?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 35: δίδωμι moods and conditionals, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(35)
  nav('δίδωμι & “if”')
  const tables = [...document.querySelectorAll('.endings-table')].map((t) => t.textContent).join(' ')
  for (const form of ['δῷ', 'δός', 'δοῦναι', 'διδούς']) expect(tables, form).toContain(form)
  for (const t of ['Forms', 'δίδωμι in verses', 'Conditional sentences']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('chapter 36: μι verbs lesson, chart, every quiz tab, and the test', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(36)
  nav('ἵστημι, τίθημι')
  const table = [...document.querySelectorAll('.endings-table')].map((t) => t.textContent).join(' ')
  for (const form of ['ἵστημι', 'ἔθηκα', 'ἀφῆκα', 'ἕστηκα']) expect(table, form).toContain(form)
  tab('Fill the chart')
  expect(screen.getByText('ti/qhmi')).toBeTruthy()
  for (const t of ['Parse & translate', 'Which tense?', 'Which verb?', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
  nav('Test')
  fireEvent.click(screen.getByText('Start the test'))
  expect(screen.getByText(/Question 1 of 30/)).toBeTruthy()
})

it('preposition reference: hidden meanings can be shown and hidden again, one at a time or all at once', () => {
  render(<App />)
  pickChapter(8)
  nav('Prepositions')
  tab('Reference')
  fireEvent.click(screen.getByLabelText(/Hide meanings/))
  const hidden = document.querySelectorAll('.reference .reveal').length
  expect(hidden).toBeGreaterThan(0)
  // Show one meaning, then click it again to hide it.
  fireEvent.click(document.querySelector('.reference .reveal')!)
  expect(document.querySelectorAll('.reference .reveal')).toHaveLength(hidden - 1)
  fireEvent.click(document.querySelector('.reference .revealed')!)
  expect(document.querySelectorAll('.reference .reveal')).toHaveLength(hidden)
  fireEvent.click(screen.getByText('Show all'))
  expect(document.querySelectorAll('.reference .reveal')).toHaveLength(0)
  expect(document.querySelectorAll('.reference .revealed')).toHaveLength(hidden)
  fireEvent.click(screen.getByText('Hide all'))
  expect(document.querySelectorAll('.reference .reveal')).toHaveLength(hidden)
})

it('flashcards can span a chapter range, and each card counts toward its own chapter', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(9)
  nav('Flashcards')
  fireEvent.change(screen.getByLabelText('From chapter'), { target: { value: '8' } })
  fireEvent.change(screen.getByLabelText('To chapter'), { target: { value: '12' } })
  // Every word in chapters 8–12 is in the deck: no cap on a round.
  const summary = screen.getByText(/\d+ words · \d+ cards/).textContent!
  const words = Number(summary.match(/(\d+) words/)![1])
  // Chapter 8 adds a card for each of εἰμί's six present forms.
  const cards = Number(summary.match(/(\d+) cards/)![1])
  expect(cards).toBe(words + 6)
  expect(screen.getByText('The ones you know least come first.')).toBeTruthy()
  expect(words).toBeGreaterThan(30)
  expect(screen.getByText(new RegExp(`${cards} to go`))).toBeTruthy()
  for (let i = 0; i < cards; i++) {
    fireEvent.click(document.querySelector('.flashcard')!)
    fireEvent.click(screen.getByText('Got it', { exact: false, selector: 'button' }))
  }
  expect(screen.getByText('Deck complete')).toBeTruthy()
  const saved = localStorage.getItem('greek-tutor:v1')!
  const chapters = new Set([...saved.matchAll(/"ch(\d+):vocab:/g)].map((m) => m[1]))
  expect(chapters.size).toBeGreaterThan(1)
  fireEvent.click(screen.getByText('This chapter'))
  expect(screen.queryByText('The ones you know least come first.')).toBeNull()
})

it('chapter 7: genitive and dative charts, and every quiz tab works', () => {
  render(<App />)
  pickChapter(7)
  expect(document.querySelector('.dash-hero .muted')!.textContent).toContain('15 words')
  expect(screen.queryByText('All prepositions', { selector: 'header nav button' })).toBeNull()
  nav('Genitive & dative')
  expect(document.querySelector('.article-table')!.textContent).toContain('τοῦ')
  expect(document.querySelectorAll('.adj-table')).toHaveLength(8)
  for (const t of ['Parse nouns', 'Phrases', 'In verses']) {
    tab(t)
    expect(screen.getByText(/^1 of \d+$/)).toBeTruthy()
    fireEvent.click(document.querySelector('.option')!)
    expect(document.querySelector('.feedback')).toBeTruthy()
  }
})

it('chapter 6: vocabulary only, with flashcards and no test', () => {
  render(<App />)
  pickChapter(6)
  expect(screen.queryByText('Test', { selector: 'header nav button' })).toBeNull()
  expect(screen.queryByText('Take the test')).toBeNull()
  nav('Flashcards')
  expect(screen.getByText(/13 words/)).toBeTruthy()
  fireEvent.click(document.querySelector('.flashcard')!)
  fireEvent.click(screen.getByText('Got it', { exact: false, selector: 'button' }))
  expect(screen.getByText(/1 known/)).toBeTruthy()
})

it('the chapter pill opens a sheet with the course map; Escape or picking a chapter closes it', () => {
  render(<App />)
  pickChapter(12)
  expect(document.querySelector('.sheet')).toBeNull()
  expect(document.querySelector('.chapter-pick-num')!.textContent).toBe('Ch 12')
  fireEvent.click(document.querySelector('.chapter-pick')!)
  expect(screen.getByRole('dialog', { name: 'Choose a chapter' })).toBeTruthy()
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(document.querySelector('.sheet')).toBeNull()
  fireEvent.click(document.querySelector('.chapter-pick')!)
  fireEvent.click(document.querySelector('.sheet-backdrop')!)
  expect(document.querySelector('.sheet')).toBeNull()
})

it('the nav splits the global screens from this chapter’s with a divider', () => {
  render(<App />)
  pickChapter(20)
  const kids = [...document.querySelector('header nav')!.children]
  expect(kids.findIndex((c) => c.classList.contains('nav-group'))).toBe(3)
  expect(kids.slice(0, 3).map((c) => c.textContent)).toEqual(['Home', expect.stringMatching(/^Today/), 'Read'])
  expect(kids[4].textContent).toBe('Flashcards')
})

it('the bottom tab bar: Practice lists the chapter’s screens and stays lit inside one', () => {
  render(<App />)
  pickChapter(20)
  const tabBtn = (label: string) => screen.getByText(label, { selector: '.tabbar .tab-label' }).closest('button')!
  expect(tabBtn('Home').className).toBe('on')
  fireEvent.click(tabBtn('Practice'))
  const modes = [...document.querySelectorAll('.practice .mode strong')].map((m) => m.textContent)
  expect(modes).toContain('Flashcards')
  fireEvent.click(screen.getByText('Flashcards', { selector: '.practice .mode strong' }))
  expect(tabBtn('Practice').getAttribute('aria-current')).toBe('page')
  fireEvent.click(tabBtn('Test'))
  expect(screen.getByText('Start the test')).toBeTruthy()
  expect(tabBtn('Test').className).toBe('on')
})

it('Home: the test’s readiness sits beside today’s review, and one link opens the practice list', () => {
  render(<App />)
  pickChapter(20)
  nav('Home')
  const tiles = document.querySelector('.continue-tiles')!
  expect(tiles.querySelector('.tile strong')!.textContent).toBe('Today’s review')
  expect(tiles.querySelector('.readiness strong')!.textContent).toMatch(/^(Chapter test|Ready for the next chapter|Not ready yet)$/)
  expect(document.querySelector('.dashboard .modes')).toBeNull()
  fireEvent.click(screen.getByText('All practice for chapter 20 →'))
  expect(document.querySelector('.practice .mode strong')!.textContent).toBe('Flashcards')
})

it('Home suggests one next step, and its button goes there', () => {
  render(<App />)
  pickChapter(20)
  nav('Home')
  const step = document.querySelector<HTMLButtonElement>('.next-step')!
  expect(step.querySelector('strong')!.textContent).toMatch(/^(Review what’s due|Start with|Continue:|Take the chapter test|Go on to chapter)/)
  const movesOn = /Go on to chapter/.test(step.textContent!)
  fireEvent.click(step)
  // Either another screen, or Home for the next chapter.
  if (movesOn) expect(document.querySelector('.chapter-pick-num')!.textContent).toBe('Ch 21')
  else expect(document.querySelector('.dashboard')).toBeNull()
})

it('drills have a side panel: a dot per question, what was missed, and the keys', () => {
  render(<App />)
  pickChapter(26)
  nav('Participles')
  tab('Agreement')
  const pips = () => [...document.querySelectorAll('.drill-side .round-pip')]
  expect(pips()[0].className).toContain('current')
  expect(pips().every((p) => !/right|wrong/.test(p.className))).toBe(true)
  fireEvent.click(document.querySelector('.option')!)
  const right = document.querySelector('.feedback.good') !== null
  expect(pips()[0].className).toContain(right ? 'right' : 'wrong')
  expect(document.querySelectorAll('.drill-side .side-missed li')).toHaveLength(right ? 0 : 1)
  expect(screen.getByText('pick an answer')).toBeTruthy()
})

it('a screen that is not loaded yet shows a loading line, then the screen', async () => {
  const { lazyScreen } = await import('./components/lazyScreen')
  const { Suspense } = await import('react')
  const Slow = lazyScreen(() => new Promise<() => ReactNode>((r) => setTimeout(() => r(() => <p>slow screen</p>), 20)))
  // A render that suspends must happen in an awaited act for React to retry it once the code arrives.
  await act(async () => { render(<Suspense fallback={<p>Loading…</p>}><Slow /></Suspense>) })
  expect(screen.getByText('Loading…')).toBeTruthy()
  expect(await screen.findByText('slow screen')).toBeTruthy()
})

it('a screen whose code fails to load offers a reload', async () => {
  const { lazyScreen } = await import('./components/lazyScreen')
  const { ScreenBoundary } = await import('./components/ScreenBoundary')
  const { Suspense } = await import('react')
  const Broken = lazyScreen(() => Promise.reject(new Error('offline')))
  const quiet = console.error
  console.error = () => {}
  try {
    await act(async () => { render(<ScreenBoundary><Suspense fallback={<p>Loading…</p>}><Broken /></Suspense></ScreenBoundary>) })
    expect(await screen.findByText('This screen couldn’t be loaded.')).toBeTruthy()
    expect(screen.getByText('Reload')).toBeTruthy()
  } finally {
    console.error = quiet
  }
})

it('vocab quiz, typed: a wrong answer can be overruled, and the results list what you typed', () => {
  localStorage.clear()
  render(<App />)
  pickChapter(8)
  nav('Vocab quiz')
  fireEvent.click(screen.getByText('Typing'))
  fireEvent.click(screen.getByText('10'))
  fireEvent.click(screen.getByText('Start'))
  const answer = (text: string) => {
    fireEvent.change(document.querySelector('.text-answer')!, { target: { value: text } })
    fireEvent.keyDown(document.querySelector('.text-answer')!, { key: 'Enter' })
  }
  // Nothing typed: nothing is checked.
  answer('   ')
  expect(document.querySelector('.feedback')).toBeNull()
  answer('zzz')
  expect(screen.getByText('Not quite')).toBeTruthy()
  fireEvent.click(screen.getByText('I was right'))
  expect(screen.getByText(/^2 of 10$/)).toBeTruthy()
  answer('qqq')
  fireEvent.click(screen.getByText('Next', { exact: false, selector: 'button' }))
  for (let i = 2; i < 10; i++) {
    answer('xyz')
    fireEvent.click(screen.getByText('Next', { exact: false, selector: 'button' }))
  }
  // The overruled one counts as right; the rest are listed with what was typed.
  expect(document.querySelector('.score')!.textContent).toBe('1 / 10')
  expect(screen.getByText('(you: qqq)', { exact: false })).toBeTruthy()
  fireEvent.click(screen.getByText('Change settings'))
  expect(screen.getByText('Start')).toBeTruthy()
})

it('the chapter sheet keeps Tab inside it', () => {
  render(<App />)
  document.querySelector<HTMLElement>('.chapter-pick')!.focus()
  fireEvent.click(document.querySelector('.chapter-pick')!)
  const sheet = document.querySelector<HTMLElement>('.sheet')!
  const reachable = [...sheet.querySelectorAll<HTMLElement>('button')].filter((b) => !b.closest('[inert]'))
  const first = reachable[0]
  const last = reachable[reachable.length - 1]
  last.focus()
  fireEvent.keyDown(document, { key: 'Tab' })
  expect(document.activeElement).toBe(first)
  fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
  expect(document.activeElement).toBe(last)
  // Closing gives focus back to the chapter button.
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(document.activeElement).toBe(document.querySelector('.chapter-pick'))
})

it('Home reminds you to back up once there is progress, until you do or say not now', async () => {
  const { record, updateSettings } = await import('./lib/progress')
  updateSettings({ lastBackup: undefined, backupSnoozedUntil: undefined })
  for (let i = 0; i < 12; i++) record(`test:backup:${i}`, true)
  render(<App />)
  nav('Home')
  expect(screen.getByText('Keep your progress safe')).toBeTruthy()
  fireEvent.click(screen.getByText('Not now'))
  expect(screen.queryByText('Keep your progress safe')).toBeNull()

  act(() => updateSettings({ backupSnoozedUntil: undefined }))
  expect(screen.getByText('Keep your progress safe')).toBeTruthy()
  const created: Blob[] = []
  URL.createObjectURL = (b: Blob) => { created.push(b); return 'blob:backup' }
  URL.revokeObjectURL = () => {}
  const click = HTMLAnchorElement.prototype.click
  HTMLAnchorElement.prototype.click = () => {}
  try {
    fireEvent.click(screen.getByText('Back up now'))
  } finally {
    HTMLAnchorElement.prototype.click = click
  }
  expect(created).toHaveLength(1)
  expect(screen.queryByText('Keep your progress safe')).toBeNull()
})

it('the reader: passages easiest first, and tapping a word shows its meaning and parsing', () => {
  render(<App />)
  pickChapter(20)
  nav('Read')
  const cards = [...document.querySelectorAll('.reading-card')]
  expect(cards.length).toBeGreaterThanOrEqual(9)
  expect(cards[0].querySelectorAll('.reading-known')).toHaveLength(2)
  fireEvent.click(screen.getByText('In the beginning was the Word'))
  expect(document.querySelector('.verse')!.textContent).toContain('Ἐν ἀρχῇ ἦν ὁ λόγος')
  // ἦν: imperfect of εἰμί.
  const en = [...document.querySelectorAll('.rw')].find((b) => b.textContent === 'ἦν')!
  fireEvent.click(en)
  expect(document.querySelector('.word-card-lemma')!.textContent).toContain('εἰμί')
  expect(document.querySelector('.word-card-parse')!.textContent).toBe('verb: imperfect active indicative, 3rd person singular')
  // Arrow keys step on to ὁ, the article.
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  expect(document.querySelector('.rw.on')!.textContent).toBe('ὁ')
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(document.querySelector('.rw.on')).toBeNull()
  // Punctuation stays outside the word: λόγος, not λόγος,
  expect([...document.querySelectorAll('.rw')].some((b) => /[,.·]$/.test(b.textContent!))).toBe(false)
  fireEvent.click(screen.getByText('Mark as read'))
  fireEvent.click(screen.getAllByText('All passages', { selector: 'button' })[0])
  expect(screen.getByText('In the beginning was the Word').closest('.reading-card')!.querySelector('.reading-read')).toBeTruthy()
})

it('the reader is one Tab stop; the arrow keys move focus from word to word', () => {
  render(<App />)
  nav('Read')
  fireEvent.click(screen.getByText('In the beginning was the Word'))
  const words = [...document.querySelectorAll<HTMLElement>('.rw')]
  expect(words.filter((w) => w.tabIndex === 0)).toHaveLength(1)
  words[0].focus()
  fireEvent.keyDown(words[0], { key: 'ArrowRight' })
  expect(document.activeElement).toBe(words[1])
  expect(words[1].getAttribute('aria-pressed')).toBe('true')
  expect(words.filter((w) => w.tabIndex === 0)).toEqual([words[1]])
  fireEvent.keyDown(words[1], { key: 'End' })
  expect(document.activeElement).toBe(words[words.length - 1])
  fireEvent.keyDown(document.activeElement!, { key: 'Home' })
  expect(document.activeElement).toBe(words[0])
  // Escape closes the card; Tab still lands on the word you were on.
  fireEvent.keyDown(words[0], { key: 'Escape' })
  expect(words.filter((w) => w.tabIndex === 0)).toEqual([words[0]])
})

const section = (label: string) => fireEvent.click(screen.getByText(label, { selector: '.sections button' }))
const navLabels = () => [...document.querySelectorAll('header nav button')].map((b) => b.textContent)

it('Mounce and 1 John are separate sections, each with its own menu and place', () => {
  const view = render(<App />)
  section('Mounce')
  pickChapter(25)
  nav('Read')
  expect(document.querySelector('main')!.textContent).not.toContain('1 John')
  nav('Flashcards')
  section('1 John')
  expect(navLabels()).toEqual(['Home', 'Today', 'Read', 'Flashcards', 'Verbs'])
  expect(document.querySelector('.chapter-pick')).toBeNull()
  expect(document.querySelectorAll('.tabbar button')).toHaveLength(5)
  expect(document.querySelectorAll('.john-chapter')).toHaveLength(5)
  // Mounce is still where it was left.
  section('Mounce')
  expect(screen.getByText('Flashcards', { selector: 'header nav button' }).className).toBe('on')
  // The section is remembered.
  section('1 John')
  view.unmount()
  render(<App />)
  expect(navLabels()).toEqual(['Home', 'Today', 'Read', 'Flashcards', 'Verbs'])
  section('Mounce')
})

it('1 John: read a chapter, and its flashcards follow to the same chapter', () => {
  render(<App />)
  section('1 John')
  fireEvent.click(screen.getByLabelText('Read chapter 2'))
  expect(document.querySelector('.verse')!.textContent).toContain('Τεκνία μου')
  fireEvent.click(document.querySelector('.rw')!)
  expect(document.querySelector('.word-card-gloss')!.textContent).toBe('little child')
  nav('Flashcards')
  expect(screen.getByText('1 John 2 flashcards')).toBeTruthy()
  fireEvent.click(screen.getByText('Chapter 1', { selector: '.chip' }))
  section('Mounce')
})

it('1 John flashcards: new words first, a verse on the back, and each chapter keeps its place', () => {
  const view = render(<App />)
  section('Mounce')
  pickChapter(25)
  section('1 John')
  nav('Flashcards')
  const toGo = () => Number(document.querySelector('.deck-count')!.textContent!.match(/(\d+) to go/)![1])
  // Opens with only the words that chapters 4–25 haven't taught.
  const fresh = toGo()
  fireEvent.click(screen.getByText(/^Include words from Mounce/))
  expect(toGo()).toBeGreaterThan(fresh)
  fireEvent.click(document.querySelector('.flashcard')!)
  expect(document.querySelector('.card-verse mark')).toBeTruthy()
  expect(document.querySelector('.card-verse')!.textContent).toMatch(/1 John 1:\d+ · /)
  fireEvent.click(screen.getByText(/^Got it/))
  expect(screen.getByText(/^1 known/)).toBeTruthy()
  fireEvent.click(screen.getByText('Whole letter'))
  expect(screen.getByText(/^0 known/)).toBeTruthy()
  view.unmount()
  render(<App />)
  nav('Flashcards')
  expect(screen.getByText(/^1 known/)).toBeTruthy()
  section('Mounce')
})

it('1 John: a missed flashcard comes back in its daily review', () => {
  render(<App />)
  section('Mounce')
  pickChapter(25)
  section('1 John')
  nav('Flashcards')
  fireEvent.click(screen.getByText('Chapter 5', { selector: '.chip' }))
  // Miss every card once, so at least one from outside Mounce's lists is due at once.
  for (let i = 0; i < 19; i++) {
    fireEvent.click(document.querySelector('.flashcard')!)
    fireEvent.click(screen.getByText(/^Missed it/))
  }
  nav('Today')
  fireEvent.click(screen.getByText(/^Start \(/))
  expect(document.querySelectorAll('.option').length).toBe(4)
  section('Mounce')
})

it('1 John: verbs listed by verse, found in a verse, and parsed step by step', () => {
  render(<App />)
  section('Mounce')
  pickChapter(25)
  section('1 John')
  fireEvent.click(screen.getByLabelText('Verbs in chapter 1'))
  expect(document.querySelectorAll('.verb-group')).toHaveLength(10)
  expect(document.querySelectorAll('.verb-rows li')).toHaveLength(44)
  expect(document.querySelectorAll('.verb-rows li')[1].textContent).toContain('we have heardperfect active indicative, 1st person plural')
  fireEvent.click(screen.getByText('perfect', { selector: '.chip' }))
  expect([...document.querySelectorAll('.verb-parsing')].every((p) => p.textContent!.startsWith('perfect'))).toBe(true)
  fireEvent.click(screen.getByText(/^Hide the English/))
  expect(document.querySelector('.verb-parsing')).toBeNull()
  fireEvent.click(document.querySelector('.verb-show')!)
  expect(document.querySelectorAll('.verb-parsing')).toHaveLength(1)

  tab('Find the verbs')
  for (const w of ['ἦν', 'ἀκηκόαμεν', 'ἑωράκαμεν', 'ἐθεασάμεθα']) fireEvent.click(screen.getByText(w, { selector: '.rw' }))
  fireEvent.click(screen.getByText('Check'))
  expect(screen.getByText('You found 4 of 5')).toBeTruthy()
  expect(document.querySelector('.rw.missed')!.textContent).toBe('ἐψηλάφησαν')

  tab('Parse them')
  const row = (label: string) => screen.getByRole('group', { name: label })
  const check = () => screen.getByText('Check') as HTMLButtonElement
  expect(screen.queryByRole('group', { name: 'Person' })).toBeNull()
  fireEvent.click(row('Mood').querySelectorAll('button')[4])
  expect(row('Case')).toBeTruthy()
  // Change to the indicative: it asks for person instead.
  fireEvent.click(row('Mood').querySelectorAll('button')[0])
  expect(screen.queryByRole('group', { name: 'Case' })).toBeNull()
  expect(check().disabled).toBe(true)
  for (const label of ['Tense', 'Voice', 'Person', 'Number', 'Lemma', 'English']) fireEvent.click(row(label).querySelector('button')!)
  fireEvent.click(check())
  expect(document.querySelector('.feedback li')).toBeTruthy()
  fireEvent.click(screen.getByText('Next'))
  expect(screen.getByText(/^2 of 10/)).toBeTruthy()
  section('Mounce')
})
