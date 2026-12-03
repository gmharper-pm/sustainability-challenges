// Tick controls for the three kinds of challenge. Tapping a done circle again undoes it (2-day window).

import { dailyWeek, dayName, tripOptions, weeklyCircles } from '@/lib/views'
import { weekday } from '@/lib/days'

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// 44px tap area, 36px circle inside so seven fit side by side on a phone.
const hit = 'grid size-11 place-items-center'
const circle =
  'grid size-9 place-items-center rounded-full border-2 font-heading text-[13px] transition-colors duration-300'
const circleStyles = {
  done: 'border-saved bg-saved text-background',
  today: 'border-today bg-today text-background',
  open: 'border-today text-today',
  missed: 'border-divider/60 text-muted-foreground/60',
  future: 'border-divider text-muted-foreground',
  none: 'border-transparent text-muted-foreground/40',
}

const dayLabel = (d) => DAY_NAMES[weekday(d.key)]

export function DailyTicks({ ch, today, onTick, onUntick }) {
  const days = dailyWeek(ch, today)
  return (
    <ol className="mt-3 flex justify-between" aria-label="Days">
      {days.map((d) => {
        const label = `${dayLabel(d)}${d.isToday ? ' (today)' : ''}: ${d.state === 'done' ? 'done' : d.state === 'none' ? 'not part of this challenge' : 'not done'}`
        return (
          <li key={d.key} className="flex flex-col items-center gap-1">
            {d.tickable ? (
              <button
                type="button"
                aria-label={`${label}. Tap to ${d.state === 'done' ? 'undo' : 'tick'}`}
                aria-pressed={d.state === 'done'}
                onClick={() => (d.state === 'done' ? onUntick(d.key) : onTick(d.key))}
                className={hit}
              >
                <span className={`${circle} ${circleStyles[d.state]}`}>{d.state === 'done' ? '✓' : ''}</span>
              </button>
            ) : (
              <span aria-label={label} className={hit}>
                <span className={`${circle} ${circleStyles[d.state]}`}>{d.state === 'done' ? '✓' : ''}</span>
              </span>
            )}
            <span aria-hidden="true" className={`text-tag ${d.isToday ? 'text-today' : 'text-muted-foreground'}`}>
              {d.letter}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function WeeklyTicks({ ch, today, onTick, onUntick }) {
  const weeks = weeklyCircles(ch, today)
  return (
    <ol className="mt-3 flex flex-wrap gap-2" aria-label="Weeks">
      {weeks.map((w) => {
        const label = `Week ${w.index + 1}: ${w.state === 'done' ? 'done' : 'not done'}`
        return (
          <li key={w.index} className="flex flex-col items-center gap-1">
            {w.tickable ? (
              <button
                type="button"
                aria-label={`${label}. Tap to ${w.state === 'done' ? 'undo' : 'tick'}`}
                aria-pressed={w.state === 'done'}
                onClick={() => (w.state === 'done' ? onUntick(w.doneKey) : onTick(w.tickKey))}
                className={hit}
              >
                <span className={`${circle} ${circleStyles[w.state]}`}>{w.state === 'done' ? '✓' : ''}</span>
              </button>
            ) : (
              <span aria-label={label} className={hit}>
                <span className={`${circle} ${circleStyles[w.state]}`}>{w.state === 'done' ? '✓' : ''}</span>
              </span>
            )}
            <span aria-hidden="true" className="text-tag text-muted-foreground">{w.label}</span>
          </li>
        )
      })}
    </ol>
  )
}

export function TripCounter({ ch, today, onTick, onUntick }) {
  const { addable, undoKey, count, target } = tripOptions(ch, today)
  const [first, ...earlier] = addable
  return (
    <div className="mt-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!first}
          onClick={() => onTick(first)}
          className="h-11 rounded-full border-2 border-saved px-5 font-heading text-saved disabled:border-divider disabled:text-muted-foreground"
        >
          {first === today ? '+1 trip' : first ? `+1 trip ${dayName(first, today)}` : 'Counted today'}
        </button>
        <span className="font-heading text-title" aria-live="polite">
          {count} <span className="text-muted-foreground">/ {target}</span>
        </span>
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 text-[13px]">
        {first === today &&
          earlier.map((k) => (
            <button key={k} type="button" onClick={() => onTick(k)} className="h-9 text-muted-foreground underline underline-offset-2">
              Add one for {dayName(k, today)}
            </button>
          ))}
        {undoKey && (
          <button type="button" onClick={() => onUntick(undoKey)} className="h-9 text-muted-foreground underline underline-offset-2">
            {dayName(undoKey, today).endsWith('ago') ? `Undo the trip from ${dayName(undoKey, today)}` : `Undo ${dayName(undoKey, today)}'s trip`}
          </button>
        )}
      </div>
    </div>
  )
}
