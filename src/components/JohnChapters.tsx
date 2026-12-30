import { JOHN_CHAPTERS } from '../lib/firstJohn'

/** Pick a chapter of 1 John (or, where `onAll` is given, the whole letter). */
export function JohnChapters({ current, onPick, onAll }: { current: number | 'all'; onPick: (n: number) => void; onAll?: () => void }) {
  const chip = (on: boolean, label: string, onClick: () => void) => (
    <button key={label} type="button" className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={onClick}>{label}</button>
  )
  return (
    <div className="chips john-chapters" role="group" aria-label="Chapters of 1 John">
      {Array.from({ length: JOHN_CHAPTERS }, (_, i) => i + 1).map((n) => chip(current === n, `Chapter ${n}`, () => onPick(n)))}
      {onAll && chip(current === 'all', 'Whole letter', onAll)}
    </div>
  )
}
