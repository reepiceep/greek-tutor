import { useEffect } from 'react'
import { FIRST_JOHN } from '../data/firstJohnText'
import type { Chapter } from '../data/types'
import { johnProgress } from '../lib/firstJohn'
import { johnReview } from '../lib/firstJohnReview'
import { refreshNow, useNow } from '../lib/useNow'
import { updateSettings, useProgress } from '../lib/progress'
import type { JohnView } from '../lib/views'
import { FirstJohnCards } from './FirstJohnCards'
import { FirstJohnToday } from './FirstJohnToday'
import { FirstJohnVerbs } from './FirstJohnVerbs'
import { JohnChapters } from './JohnChapters'
import { Passage } from './Reader'

/** The 1 John section: its own home, the whole letter to read, and its flashcards. `chapter` is where you are in Mounce. */
export function FirstJohn({ chapter, view, go }: { chapter: Chapter; view: JohnView; go: (v: JohnView) => void }) {
  // The shared clock ticks once a minute; bring it up to date so a word just missed counts as due straight away.
  useEffect(refreshNow, [view])
  if (view === 'cards') return <FirstJohnCards chapter={chapter} />
  if (view === 'verbs') return <FirstJohnVerbs chapter={chapter} />
  if (view === 'today') return <FirstJohnToday go={go} />
  if (view === 'read') return <JohnReader chapter={chapter} />
  return <JohnHome chapter={chapter} go={go} />
}

function JohnReader({ chapter }: { chapter: Chapter }) {
  const { settings } = useProgress()
  const n = settings.johnChapter ?? 1
  const reading = FIRST_JOHN[n - 1]
  return (
    <>
      <JohnChapters current={n} onPick={(c) => updateSettings({ johnChapter: c })} />
      <Passage key={reading.id} reading={reading} chapter={chapter} />
    </>
  )
}

function JohnHome({ chapter, go }: { chapter: Chapter; go: (v: JohnView) => void }) {
  const { settings, items } = useProgress()
  const due = johnReview(items, useNow()).due.length
  const read = new Set(settings.readPassages ?? [])
  const current = settings.johnChapter ?? 1
  const chapters = FIRST_JOHN.map((r, i) => ({ n: i + 1, r, ...johnProgress(i + 1, chapter.number, items) }))
  const now = chapters[current - 1]
  const open = (n: number, view: JohnView) => {
    updateSettings({ johnChapter: n })
    go(view)
  }
  // What's due first; then the chapter's words, then its text; after both, the next chapter.
  const step = due > 0
    ? { label: 'Review what’s due', detail: `${due} ${due === 1 ? 'word is' : 'words are'} due today`, act: () => go('today') }
    : now.learned < now.total
      ? { label: `Learn the words of chapter ${current}`, detail: `${now.learned} of ${now.total} new words learned`, act: () => open(current, 'cards') }
    : !read.has(now.r.id)
      ? { label: `Read chapter ${current}`, detail: 'You know its words; tap any you need help with', act: () => open(current, 'read') }
      : current < chapters.length
        ? { label: `Go on to chapter ${current + 1}`, detail: `${chapters[current].total} new words`, act: () => open(current + 1, 'cards') }
        : { label: 'Read the letter again', detail: 'You’ve finished all five chapters', act: () => open(1, 'read') }

  return (
    <section className="john-home">
      <div className="continue">
        <div className="dash-hero">
          <p className="eyebrow">1 John</p>
          <h2 className="greek" lang="el">Ἰωάννου Αʹ</h2>
          <p className="muted">New words are the ones you haven’t had by chapter {chapter.number} of Mounce.</p>
        </div>
        <button className="primary next-step" onClick={step.act}>
          <span className="next-text">
            <span className="next-kicker">Next</span>
            <strong>{step.label}</strong>
            <span className="next-detail">{step.detail}</span>
          </span>
          <span className="next-arrow" aria-hidden="true">→</span>
        </button>
      </div>
      <h3>Chapters</h3>
      <div className="reading-list">
        {chapters.map(({ n, r, total, learned }) => (
          <div key={n} className={`john-chapter${n === current ? ' current' : ''}`}>
            <div className="reading-head">
              <strong>Chapter {n}</strong>
              {read.has(r.id) && <span className="reading-read">Read ✓</span>}
            </div>
            <span className="muted">{r.verses.length} verses · {total} new words</span>
            <span className="reading-known">
              <span className="meter" aria-hidden="true"><span style={{ width: `${total ? (learned / total) * 100 : 100}%` }} /></span>
              {learned} learned
            </span>
            <div className="actions left">
              <button onClick={() => open(n, 'cards')} aria-label={`Flashcards for chapter ${n}`}>Flashcards</button>
              <button onClick={() => open(n, 'read')} aria-label={`Read chapter ${n}`}>Read</button>
              <button onClick={() => open(n, 'verbs')} aria-label={`Verbs in chapter ${n}`}>Verbs</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
