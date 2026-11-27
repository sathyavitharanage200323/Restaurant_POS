import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'

const MIGRATIONS_DIR = path.join(__dirname, '../../database/migrations')
const SEEDS_DIR = path.join(__dirname, '../../database/seeds')

let connection: Database.Database | null = null
let activeDbPath: string | null = null

export interface DbTestRow {
  id: number
  message: string
  created_at: string
}

export interface DatabaseStatus {
  migrations: number
  rows: number
}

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

export function runSeeds(db: Database.Database = getDatabase()): number {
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
  for (const file of sqlFiles(SEEDS_DIR)) {
    if (alreadyApplied.has(file)) {
      continue
    }
    db.exec(readSql(SEEDS_DIR, file))
    db.prepare('INSERT INTO seed_history (name) VALUES (?)').run(file)
    appliedCount += 1
  }
  return appliedCount
}

export function insertTestRow(
  message: string,
  db: Database.Database = getDatabase(),
): DbTestRow {
  const result = db.prepare('INSERT INTO db_test (message) VALUES (?)').run(message)
  const id = Number(result.lastInsertRowid)
  return getTestRow(id, db)
}

export function getTestRow(id: number, db: Database.Database = getDatabase()): DbTestRow {
  return db
    .prepare('SELECT id, message, created_at FROM db_test WHERE id = ?')
    .get(id) as DbTestRow
}

export function listTestRows(db: Database.Database = getDatabase()): DbTestRow[] {
  return db
    .prepare('SELECT id, message, created_at FROM db_test ORDER BY id')
    .all() as DbTestRow[]
}

export function databaseStatus(db: Database.Database = getDatabase()): DatabaseStatus {
  const migrations = (
    db.prepare('SELECT COUNT(*) AS count FROM schema_migrations').get() as { count: number }
  ).count
  const rows = (db.prepare('SELECT COUNT(*) AS count FROM db_test').get() as { count: number })
    .count
  return { migrations, rows }
}
