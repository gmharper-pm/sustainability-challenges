// Saving in the browser, and the backup file. Only ticks and challenge records are stored;
// totals and the forest are worked out on load.

export const STORAGE_KEY = 'sustainability-challenges'
export const VERSION = 1

export const emptyState = () => ({ version: VERSION, challenges: [] })

export function serialize(state) {
  return JSON.stringify({ version: VERSION, challenges: state.challenges })
}

// Checks a parsed object looks like our data. Returns an error message or null.
function problem(data) {
  if (!data || typeof data !== 'object') return 'Not a backup file'
  if (typeof data.version !== 'number') return 'Not a backup file'
  if (data.version > VERSION) return 'This backup is from a newer version of the app'
  if (!Array.isArray(data.challenges)) return 'Not a backup file'
  for (const c of data.challenges) {
    if (!c || typeof c.id !== 'string' || typeof c.startKey !== 'string' || !Array.isArray(c.ticks) || !c.frozen) {
      return 'The backup file is damaged'
    }
  }
  return null
}

// Upgrades older data to the current version. Nothing to do yet at version 1.
function migrate(data) {
  return { version: VERSION, challenges: data.challenges }
}

// Returns { ok: true, state } or { ok: false, error }. Never touches the current data.
export function parse(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: 'Not a backup file' }
  }
  const err = problem(data)
  return err ? { ok: false, error: err } : { ok: true, state: migrate(data) }
}

export function load(store = globalThis.localStorage) {
  const text = store?.getItem(STORAGE_KEY)
  if (!text) return emptyState()
  const r = parse(text)
  return r.ok ? r.state : emptyState()
}

export function save(state, store = globalThis.localStorage) {
  store?.setItem(STORAGE_KEY, serialize(state))
}

export function backupFileName(today) {
  return `sustainability-challenges-backup-${today}.json`
}

// Ask the browser to keep our data (Safari can clear it after 7 days without a visit).
export async function askToPersist() {
  try {
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}
