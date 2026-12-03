// App state: my challenges, saved in the browser on every change, plus today's date.

import { useCallback, useEffect, useState } from 'react'
import { load, save, askToPersist } from '@/lib/storage'
import { dayKey } from '@/lib/days'
import * as tracker from '@/lib/tracker'

// Today's day key (3am day end). Re-checked every minute so the app rolls over at 3am.
export function useToday() {
  const [today, setToday] = useState(() => dayKey(new Date()))
  useEffect(() => {
    const t = setInterval(() => setToday(dayKey(new Date())), 60_000)
    return () => clearInterval(t)
  }, [])
  return today
}

const newId = () =>
  globalThis.crypto?.randomUUID?.() ?? `c-${Date.now()}-${Math.random().toString(36).slice(2)}`

export function useStore() {
  const [state, setState] = useState(() => load())

  useEffect(() => {
    save(state)
  }, [state])

  useEffect(() => {
    askToPersist()
  }, [])

  // Returns { ok, reason? }
  const start = useCallback(
    (preset, today, opts = {}) => {
      const r = tracker.startChallenge(state.challenges, preset, today, { ...opts, id: newId() })
      if (r.ok) setState((s) => ({ ...s, challenges: [...s.challenges, r.challenge] }))
      return r
    },
    [state.challenges],
  )

  // Apply a tracker change (tick, untick, stop) to one challenge.
  const update = useCallback(
    (id, fn) => {
      const current = state.challenges.find((c) => c.id === id)
      if (!current) return { ok: false, reason: 'Not found' }
      const result = fn(current)
      if (result.ok) {
        setState((s) => ({ ...s, challenges: s.challenges.map((c) => (c.id === id ? result.challenge : c)) }))
      }
      return result
    },
    [state.challenges],
  )

  const replaceAll = useCallback((next) => setState(next), [])

  return { challenges: state.challenges, state, start, update, replaceAll }
}
