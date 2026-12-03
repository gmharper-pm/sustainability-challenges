import { useRef, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { backupFileName, parse, serialize } from '@/lib/storage'
import { kgText } from '@/lib/format'
import { totalSavedKg } from '@/lib/tracker'

// Your data: download a backup file, or load one (e.g. on another device).
// Restoring checks the file first and asks before replacing anything.
export default function YourData({ state, today, onRestore, onBack }) {
  const fileInput = useRef(null)
  const [pending, setPending] = useState(null) // a checked backup waiting for "Replace"
  const [message, setMessage] = useState(null) // { kind: 'ok' | 'error', text }

  const backUp = () => {
    const blob = new Blob([serialize(state)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = backupFileName(today)
    a.click()
    URL.revokeObjectURL(url)
    setMessage({ kind: 'ok', text: `Downloaded ${backupFileName(today)}.` })
  }

  const pick = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // so picking the same file again still works
    if (!file) return
    const r = parse(await file.text())
    if (!r.ok) {
      setPending(null)
      setMessage({ kind: 'error', text: `${r.error}. Nothing was changed.` })
      return
    }
    setMessage(null)
    setPending(r.state)
  }

  const replace = () => {
    onRestore(pending)
    setMessage({ kind: 'ok', text: `Restored ${count(pending.challenges.length)}.` })
    setPending(null)
  }

  return (
    <div>
      <button type="button" onClick={onBack} className="-ml-1 mb-3 flex h-11 items-center gap-1 text-muted-foreground">
        <ChevronLeft strokeWidth={1.8} className="size-5" aria-hidden="true" />
        Today
      </button>
      <h1 className="font-heading text-[26px] font-bold">Your data</h1>
      <p className="mt-2 text-muted-foreground">
        Your challenges are saved in this browser only. Back up to keep a copy, or restore one on another device.
      </p>

      <section className="mt-4 rounded-card bg-surface p-4" aria-labelledby="backup-heading">
        <h2 id="backup-heading" className="font-heading text-title">Back up</h2>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Downloads a file with {count(state.challenges.length)} ({kgText(totalSavedKg(state.challenges))} saved).
        </p>
        <Button className="mt-3 h-11 w-full" onClick={backUp} disabled={state.challenges.length === 0}>
          Back up
        </Button>
      </section>

      <section className="mt-4 rounded-card bg-surface p-4" aria-labelledby="restore-heading">
        <h2 id="restore-heading" className="font-heading text-title">Restore</h2>
        <p className="mt-1 text-[14px] text-muted-foreground">Loads a backup file and replaces what's on this device.</p>
        <input ref={fileInput} type="file" accept="application/json,.json" onChange={pick} className="sr-only" aria-label="Backup file" tabIndex={-1} />
        {pending ? (
          <div role="group" aria-label="Replace your data?" className="mt-3 rounded-card border-2 border-dotted border-divider p-3">
            <p className="text-[14px]">
              Replace {count(state.challenges.length)} on this device with the backup's {count(pending.challenges.length)} (
              {kgText(totalSavedKg(pending.challenges))} saved)? This can't be undone.
            </p>
            <div className="mt-2 flex gap-2">
              <Button variant="destructive" className="h-11 flex-1" onClick={replace}>Replace</Button>
              <Button className="h-11 flex-1" onClick={() => setPending(null)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" className="mt-3 h-11 w-full" onClick={() => fileInput.current?.click()}>
            Choose a backup file
          </Button>
        )}
      </section>

      {message && (
        <p role="status" className={`mt-3 text-[14px] ${message.kind === 'error' ? 'text-today' : 'text-saved'}`}>
          {message.text}
        </p>
      )}
    </div>
  )
}

const count = (n) => (n === 1 ? '1 challenge' : `${n} challenges`)
