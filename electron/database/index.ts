import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'

const MIGRATIONS_DIR = path.join(__dirname, '../../database/migrations')
const SEEDS_DIR = path.join(__dirname, '../../database/seeds')
const DEMO_SEEDS_DIR = path.join(__dirname, '../../database/seeds-demo')

let connection: Database.Database | null = null
let activeDbPath: string | null = null

function sqlFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    throw new Error(`Database folder not found: ${dir}`)
  }
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.sql'))
    .sort()
}

function readSql(dir: string, file: string): string {
  return fs.readFileSync(path.join(dir, file), 'utf8')
}

export function openDatabase(dbPath: string): Database.Database {
  if (connection) {
    return connection
  }
  fs.mkdirSync(path.dirname(dbPath), { recursive: true })
  connection = new Database(dbPath)
  activeDbPath = dbPath
  connection.pragma('journal_mode = WAL')
  // FULL fsyncs on commit so a power cut cannot lose the last few sales.
  // Reads back as 2; the SQLite default is 1 (NORMAL).
  connection.pragma('synchronous = FULL')
  connection.pragma('foreign_keys = ON')
  return connection
}

export function getDatabasePath(): string {
  if (!activeDbPath) {
    throw new Error('Database path is not available. Open the database first.')
  }
  return activeDbPath
}

export function getDatabase(): Database.Database {
  if (!connection) {
    throw new Error('Database is not open.')
  }
  return connection
}

export function closeDatabase(): void {
  if (connection) {
    connection.close()
    connection = null
    activeDbPath = null
  }
}

export function runMigrations(db: Database.Database = getDatabase()): string[] {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`)

  const alreadyApplied = new Set(
    (db.prepare('SELECT name FROM schema_migrations').all() as Array<{ name: string }>).map(
      (row) => row.name,
    ),
  )

  const pending = sqlFiles(MIGRATIONS_DIR).filter((file) => !alreadyApplied.has(file))

  for (const file of pending) {
    const sql = readSql(MIGRATIONS_DIR, file)
    const apply = db.transaction(() => {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (name) VALUES (?)').run(file)
    })
    apply()
  }

  return pending
}

export interface SeedOptions {
  /**
   * Apply the demo folder as well. Packaged installs must never pass true:
   * fake customers and orders would sync to head office as real sales.
   */
  includeDemo?: boolean
}

function tableExists(db: Database.Database, name: string): boolean {
  return Boolean(
    db.prepare(`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?`).get(name),
  )
}

/**
 * A demo seed must never be added to a database that already holds business
 * records. Existing installs predate the seeds-demo split, so they are marked
 * as applied instead of being given duplicate fake rows.
 */
function canApplyDemoSeeds(db: Database.Database): boolean {
  if (!tableExists(db, 'customers')) {
    return true
  }
  const row = db.prepare('SELECT COUNT(*) AS count FROM customers').get() as { count: number }
  return row.count === 0
}

export function runSeeds(
  db: Database.Database = getDatabase(),
  options: SeedOptions = {},
): number {
  db.exec(`CREATE TABLE IF NOT EXISTS seed_history (
    name TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`)

  const alreadyApplied = new Set(
    (db.prepare('SELECT name FROM seed_history').all() as Array<{ name: string }>).map(
      (row) => row.name,
    ),
  )

  let appliedCount = 0

  function applyFolder(dir: string, run: boolean): void {
    for (const file of sqlFiles(dir)) {
      if (alreadyApplied.has(file)) {
        continue
      }
      if (run) {
        db.exec(readSql(dir, file))
        appliedCount += 1
      }
      db.prepare('INSERT INTO seed_history (name) VALUES (?)').run(file)
      alreadyApplied.add(file)
    }
  }

  applyFolder(SEEDS_DIR, true)

  if (options.includeDemo && fs.existsSync(DEMO_SEEDS_DIR)) {
    applyFolder(DEMO_SEEDS_DIR, canApplyDemoSeeds(db))
  }

  return appliedCount
}
