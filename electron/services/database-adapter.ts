import { closeDatabase, getDatabase } from '../database/index'

export interface ExecuteResult {
  changes: number
  lastInsertRowid: number
}

/**
 * A small database interface. The SQLite implementation is used today.
 * A future PostgreSQL or MongoDB adapter can implement the same shape
 * without changing the services that call it.
 */
export interface DatabaseAdapter {
  readonly name: string
  execute(sql: string, params?: unknown[]): ExecuteResult
  query<T>(sql: string, params?: unknown[]): T[]
  queryOne<T>(sql: string, params?: unknown[]): T | undefined
  transaction<T>(work: () => T): T
  close(): void
}

class SqliteAdapter implements DatabaseAdapter {
  readonly name = 'sqlite'

  execute(sql: string, params: unknown[] = []): ExecuteResult {
    const result = getDatabase().prepare(sql).run(...params)
    return {
      changes: result.changes,
      lastInsertRowid: Number(result.lastInsertRowid),
    }
  }

  query<T>(sql: string, params: unknown[] = []): T[] {
    return getDatabase().prepare(sql).all(...params) as T[]
  }

  queryOne<T>(sql: string, params: unknown[] = []): T | undefined {
    return getDatabase().prepare(sql).get(...params) as T | undefined
  }

  transaction<T>(work: () => T): T {
    return getDatabase().transaction(work)()
  }

  close(): void {
    closeDatabase()
  }
}

export const sqliteAdapter: DatabaseAdapter = new SqliteAdapter()
