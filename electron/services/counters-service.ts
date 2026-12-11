import { sqliteAdapter } from './database-adapter'

/**
 * Increment a named counter and return the new value.
 *
 * The single UPSERT is atomic, so concurrent callers on the same database
 * cannot read the same value. Call it inside the transaction that saves the
 * document: if that transaction rolls back, the number is not consumed.
 */
export function nextCounter(name: string): number {
  const row = sqliteAdapter.queryOne<{ value: number }>(
    `INSERT INTO counters (name, value) VALUES (?, 1)
     ON CONFLICT(name) DO UPDATE SET value = value + 1
     RETURNING value`,
    [name],
  )
  if (!row) {
    throw new Error(`Counter "${name}" did not return a value.`)
  }
  return row.value
}
