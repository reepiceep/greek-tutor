import { useState } from 'react'
import type { Chapter } from '../data/types'
import {
  JOHN_VERBS, type JohnVerb, type PartName, englishChoices, isVerb, lemmaChoices, parseParts, verbClues,
} from '../lib/firstJohnVerbs'
import { pickWeakest, record, updateSettings, useProgress } from '../lib/progress'
import { TENSE, bareWord } from '../lib/reader'
import { AudioButton } from './AudioButton'
import { JohnChapters } from './JohnChapters'

type Mode = 'list' | 'find' | 'parse'
const MODES: [Mode, string][] = [['list', 'Verse by verse'], ['find', 'Find the verbs'], ['parse', 'Parse them']]

/** The verbs of a chapter of 1 John: a list with their parsing, and practice in spotting and parsing them. */
export function FirstJohnVerbs({ chapter }: { chapter: Chapter }) {
  const { settings } = useProgress()
  const [mode, setMode] = useState<Mode>('list')
  const n = settings.johnChapter ?? 1
  const verbs = JOHN_VERBS.filter((v) => v.chapter === n)
  return (
    <section className="john-verbs">
      <JohnChapters current={n} onPick={(c) => updateSettings({ johnChapter: c })} />
      <div className="toolbar">
        <h2>Verbs in 1 John {n}</h2>
        <div className="seg">
          {MODES.map(([m, label]) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => setMode(m)}>{label}</button>)}
        </div>
      </div>
      {mode === 'list' && <VerbList key={n} verbs={verbs} chapter={chapter.number} />}
      {mode === 'find' && <FindVerbs key={n} verbs={verbs} />}
      {mode === 'parse' && <ParseVerbs key={n} verbs={verbs} chapter={chapter.number} />}
      <p className="muted small reader-credits">Greek text: SBL Greek New Testament (CC BY 4.0). Parsing: MorphGNT (CC BY-SA 3.0).</p>
    </section>
  )
}

/** The verbs grouped by verse, in order. */
function byVerse(verbs: JohnVerb[]): JohnVerb[][] {
  const verses = new Map<number, JohnVerb[]>()
  for (const v of verbs) verses.set(v.verse, [...(verses.get(v.verse) ?? []), v])
  return [...verses.values()]
}

/** A verse with some of its words marked. */
function Verse({ of, marked }: { of: JohnVerb; marked: Set<number> }) {
  return (
    <p className="greek verb-verse" lang="el">
      <sup className="verse-num">{of.verse}</sup>
      {of.words.map((w, i) => <span key={i}>{marked.has(i) ? <mark>{w[0]}</mark> : w[0]} </span>)}
    </p>
  )
}

/** What a form means, the word it comes from, and its parsing. With `chapter`, notes forms the course teaches later. */
function VerbFacts({ verb: v, chapter = Infinity }: { verb: JohnVerb; chapter?: number }) {
  return (
    <>
      <span className="verb-english">{v.english}</span>
      <span className="verb-parsing">
        {v.parsing}
        {v.taught > chapter && <span className="muted small"> · taught in ch {v.taught}</span>}
      </span>
      <span className="verb-lemma muted">from <span className="greek" lang="el">{v.lemma}</span>, “{v.gloss}”</span>
    </>
  )
}

function VerbList({ verbs, chapter }: { verbs: JohnVerb[]; chapter: number }) {
  const [tense, setTense] = useState<string | null>(null)
  const [hide, setHide] = useState(false)
  const [shown, setShown] = useState<Set<string>>(new Set())
  const tenses = Object.keys(TENSE).filter((t) => verbs.some((v) => v.tense === t))
  const picked = verbs.filter((v) => !tense || v.tense === tense)
  return (
    <>
      <div className="chips" role="group" aria-label="Tense">
        <button className={`chip ${tense ? '' : 'on'}`} aria-pressed={!tense} onClick={() => setTense(null)}>All tenses <span className="chip-count">{verbs.length}</span></button>
        {tenses.map((t) => (
          <button key={t} className={`chip ${tense === t ? 'on' : ''}`} aria-pressed={tense === t} onClick={() => setTense(tense === t ? null : t)}>
            {TENSE[t]} <span className="chip-count">{verbs.filter((v) => v.tense === t).length}</span>
          </button>
        ))}
      </div>
      <label className="check verb-hide">
        <input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); setShown(new Set()) }} />
        <span>Hide the English, lemma and parsing, to test yourself</span>
      </label>
      {byVerse(picked).map((group) => (
        <div key={group[0].verse} className="verb-group">
          <Verse of={group[0]} marked={new Set(group.map((v) => v.index))} />
          <ul className="verb-rows">
            {group.map((v) => (
              <li key={v.id}>
                <span className="greek verb-form" lang="el">{v.form}</span>
                {hide && !shown.has(v.id) ? (
                  <button className="verb-show" onClick={() => setShown((s) => new Set(s).add(v.id))} aria-label={`Show the parsing of ${v.form}`}>Show</button>
                ) : (
                  <VerbFacts verb={v} chapter={chapter} />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  )
}

function FindVerbs({ verbs }: { verbs: JohnVerb[] }) {
  const verses = byVerse(verbs)
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<Set<number>>(new Set())
  const [checked, setChecked] = useState(false)
  const group = verses[at]
  const words = group[0].words
  const found = group.filter((v) => picked.has(v.index)).length
  const wrong = [...picked].filter((i) => !isVerb(words[i])).length
  const go = (to: number) => {
    setAt(to)
    setPicked(new Set())
    setChecked(false)
  }
  const toggle = (i: number) => setPicked((s) => {
    const next = new Set(s)
    if (!next.delete(i)) next.add(i)
    return next
  })
  const mark = (i: number) => (!checked ? '' : isVerb(words[i]) ? (picked.has(i) ? ' found' : ' missed') : picked.has(i) ? ' wrong' : '')
  return (
    <div className="find-verbs">
      <p className="muted">Tap every verb in verse {group[0].verse}. Count participles and infinitives too.</p>
      <div className="reading-text greek" lang="el" role="group" aria-label={`Verse ${group[0].verse}`}>
        <sup className="verse-num">{group[0].verse}</sup>
        {words.map((w, i) => (
          <span key={i}>
            <button type="button" className={`rw${picked.has(i) ? ' on' : ''}${mark(i)}`} aria-pressed={picked.has(i)} disabled={checked} onClick={() => toggle(i)}>{bareWord(w[0])}</button>{' '}
          </span>
        ))}
      </div>
      {checked && (
        <div className={`feedback ${found === group.length && !wrong ? 'good' : 'bad'}`} role="status">
          <strong>{found === group.length && !wrong ? 'You found them all' : `You found ${found} of ${group.length}${wrong ? `, and ${wrong} ${wrong === 1 ? 'word that isn’t a verb' : 'words that aren’t verbs'}` : ''}`}</strong>
          <ul className="verb-rows">
            {group.map((v) => (
              <li key={v.id}>
                <span className="greek verb-form" lang="el">{v.form}</span>
                <VerbFacts verb={v} />
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="actions">
        {at > 0 && <button onClick={() => go(at - 1)}>← Verse {verses[at - 1][0].verse}</button>}
        {!checked
          ? <button className="primary" disabled={!picked.size} onClick={() => setChecked(true)}>Check</button>
          : at < verses.length - 1
            ? <button className="primary" onClick={() => go(at + 1)}>Verse {verses[at + 1][0].verse} →</button>
            : <button className="primary" onClick={() => go(0)}>Start the chapter again</button>}
      </div>
    </div>
  )
}

const ROUND = 10

function ParseVerbs({ verbs, chapter }: { verbs: JohnVerb[]; chapter: number }) {
  // Start with the forms the course has taught; the rest are a tick away.
  const [all, setAll] = useState(false)
  const pool = verbs.filter((v) => all || v.taught <= chapter)
  const deal = (from: JohnVerb[]) => pickWeakest(from, (v) => v.id, ROUND).map((verb) => ({ verb, lemmas: lemmaChoices(verb), english: englishChoices(verb) }))
  const [round, setRound] = useState(() => deal(pool))
  const [at, setAt] = useState(0)
  const [right, setRight] = useState(0)
  const restart = (from: JohnVerb[]) => {
    setRound(deal(from))
    setAt(0)
    setRight(0)
  }
  const q = round[at]
  return (
    <>
      <label className="check verb-hide">
        <input type="checkbox" checked={all} onChange={(e) => {
          setAll(e.target.checked)
          restart(verbs.filter((v) => e.target.checked || v.taught <= chapter))
        }} />
        <span>Include forms taught after chapter {chapter} of Mounce</span>
      </label>
      {q ? (
        <>
          <p className="muted">{at + 1} of {round.length} · {right} right</p>
          <ParseOne key={`${at}-${q.verb.id}`} verb={q.verb} lemmas={q.lemmas} english={q.english}
            onAnswer={(ok) => { record(q.verb.id, ok); if (ok) setRight((r) => r + 1) }} onNext={() => setAt((i) => i + 1)} />
        </>
      ) : round.length ? (
        <div className="done">
          <h3>{right} of {round.length} parsed correctly</h3>
          <p>The ones you missed come first next time.</p>
          <button className="primary" onClick={() => restart(pool)}>Go again</button>
        </div>
      ) : <p>Every verb form here is ahead of you. Tick the box to try them.</p>}
    </>
  )
}

function ParseOne({ verb, lemmas, english, onAnswer, onNext }: { verb: JohnVerb; lemmas: string[]; english: string[]; onAnswer: (ok: boolean) => void; onNext: () => void }) {
  const [answer, setAnswer] = useState<Partial<Record<PartName, string>>>({})
  const [checked, setChecked] = useState(false)
  const parts = parseParts(verb, answer.mood, lemmas, english)
  const complete = !!answer.mood && parts.every((p) => answer[p.name])
  const ok = parts.every((p) => p.right.includes(answer[p.name] ?? ''))
  return (
    <div className="parse-one">
      <div className="parse-prompt"><span className="greek big" lang="el">{verb.form}</span></div>
      <Verse of={verb} marked={new Set([verb.index])} />
      {parts.map((p) => {
        // With the wrong mood, what follows from it (person, or case and gender) has no right answer to show.
        const graded = checked && (verb.mood === answer.mood || ['tense', 'voice', 'mood', 'lemma', 'english'].includes(p.name))
        return (
          <div key={p.name} className="parse-row" role="group" aria-label={p.label}>
            <span className="parse-label">{p.label}</span>
            <div className="chips">
              {p.options.map((o) => {
                const on = answer[p.name] === o.key
                const result = !graded ? '' : p.right.includes(o.key) ? (on || !p.right.includes(answer[p.name] ?? '') ? ' right' : '') : on ? ' wrong' : ''
                return (
                  <button key={o.key} className={`chip${on ? ' on' : ''}${result}${p.name === 'lemma' ? ' greek' : ''}`} aria-pressed={on} disabled={checked}
                    onClick={() => setAnswer((a) => ({ ...a, [p.name]: o.key }))}>{o.label}</button>
                )
              })}
            </div>
          </div>
        )
      })}
      {checked ? (
        <div className={`feedback ${ok ? 'good' : 'bad'}`} role="status">
          <strong>{ok ? 'Correct' : 'Not quite'}</strong>
          <p><span className="greek" lang="el">{verb.form}</span>, <strong>“{verb.english}”</strong>: {verb.parsing}, from <span className="greek" lang="el">{verb.lemma}</span> “{verb.gloss}” <AudioButton lemma={verb.lemma} /></p>
          <ul>{verbClues(verb).map((c) => <li key={c}>{c}</li>)}</ul>
          <div className="actions"><button className="primary" onClick={onNext}>Next</button></div>
        </div>
      ) : (
        <div className="actions">
          <button className="primary" disabled={!complete} onClick={() => { setChecked(true); onAnswer(ok) }}>Check</button>
        </div>
      )}
    </div>
  )
}
