const os = require('node:os')
const path = require('node:path')
const db = require('../dist-electron/database/index.js')

const mode = process.argv[2] || 'write'
const dbPath =
  process.argv[3] || path.join(os.tmpdir(), 'restaurant_pos_step4_smoke.db')
const message = process.argv[4] || 'persistence-check'

function main() {
  const database = db.openDatabase(dbPath)
  const appliedMigrations = db.runMigrations(database)

  const result = {
    mode,
    dbPath,
    appliedMigrationsThisRun: appliedMigrations,
  }

  if (mode === 'write') {
    result.seededRows = db.runSeeds(database)
    result.inserted = db.insertTestRow(message, database)
  }

  result.rows = db.listTestRows(database)
  result.status = db.databaseStatus(database)

  console.log(JSON.stringify(result, null, 2))
  db.closeDatabase()
}

try {
  main()
} catch (error) {
  console.error(
    JSON.stringify(
      { ok: false, error: error instanceof Error ? error.message : String(error) },
      null,
      2,
    ),
  )
  process.exitCode = 1
}
