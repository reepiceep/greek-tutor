import { useState } from 'react'
import { johnReview, johnReviewQuestions } from '../lib/firstJohnReview'
import { currentStreak, markReviewDone, useProgress } from '../lib/progress'
import { SESSION_SIZE, whenDue } from '../lib/review'
import { refreshNow, useNow } from '../lib/useNow'
import type { JohnView } from '../lib/views'
import { type ChoiceQuestion, ChoiceQuiz } from './ChoiceQuiz'

/** 1 John's daily review. Finishing one counts toward the same streak as the course's. */
export function FirstJohnToday({ go }: { go: (v: JohnView) => void }) {
  const { items, daily } = useProgress()
  const now = useNow()
  const [session, setSession] = useState<{ questions: ChoiceQuestion[]; round: number } | null>(null)
  const { due, met, nextDue } = johnReview(items, now)
  const streak = currentStreak(daily, now)

  const start = () => {
    refreshNow()
    const questions = johnReviewQuestions(johnReview(items, Date.now()).due)
    setSession((s) => (questions.length ? { questions, round: (s?.round ?? 0) + 1 } : null))
  }

  return (
    <section>
      <h2>Today’s review</h2>
      {session ? (
        <ChoiceQuiz key={session.round} questions={session.questions} onRestart={start}
          onFinish={() => { markReviewDone(Date.now()); refreshNow() }} />
      ) : (
        <>
          <div className="today-summary">
            <div className="today-stat"><strong>{due.length}</strong><span>due</span></div>
            <div className="today-stat"><strong>{met}</strong><span>in review</span></div>
            <div className="today-stat"><strong>{streak}</strong><span>day streak</span></div>
          </div>
          {due.length > 0
            ? <button className="primary" onClick={start}>Start ({Math.min(due.length, SESSION_SIZE)} questions)</button>
            : met > 0
              ? <p className="caught-up">All caught up!{nextDue && <> The next review is due {whenDue(nextDue, now)}.</>}</p>
              : <button className="primary" onClick={() => go('cards')}>Learn some words first</button>}
          <p className="muted">
            Words of 1 John outside Mounce’s lists join this review once you’ve seen them on a flashcard. Mounce’s own words come up in the Mounce review.
          </p>
        </>
      )}
    </section>
  )
}
