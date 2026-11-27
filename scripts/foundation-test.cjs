const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const dbModule = require('../dist-electron/database/index.js')
const { sqliteAdapter } = require('../dist-electron/services/database-adapter.js')
const auth = require('../dist-electron/services/auth-service.js')
const rbac = require('../dist-electron/services/rbac-service.js')
const features = require('../dist-electron/services/feature-service.js')
const settings = require('../dist-electron/services/settings-service.js')
const audit = require('../dist-electron/services/audit-service.js')
const backup = require('../dist-electron/services/backup-service.js')

const results = []

async function test(name, work) {
  try {
    await work()
    results.push({ name, ok: true })
  } catch (error) {
    results.push({ name, ok: false, error: error instanceof Error ? error.message : String(error) })
  }
}

function expectCode(work, code) {
  let thrown = null
  try {
    work()
  } catch (error) {
    thrown = error
  }
  assert.ok(thrown, `Expected an error with code ${code}`)
  assert.equal(thrown.code, code)
}

async function main() {
  const root = path.join(os.tmpdir(), 'restaurant_pos_step5_tests', String(Date.now()))
  const dbPath = path.join(root, 'test.db')
  const backupDir = path.join(root, 'backups')
  fs.mkdirSync(root, { recursive: true })

  const db = dbModule.openDatabase(dbPath)
  dbModule.runMigrations(db)
  const seedCount = dbModule.runSeeds(db)

  let owner = null
  let ownerToken = ''
  let cashierIdentity = null
  let backupInfo = null

  await test('1. Database adapter connects and reuses SQLite', () => {
    assert.equal(sqliteAdapter.name, 'sqlite')
    assert.deepEqual(sqliteAdapter.queryOne('SELECT 1 AS ok'), { ok: 1 })
    assert.ok(seedCount >= 2, 'foundation seeds were applied')
  })

  await test('2. Authentication: owner setup, login and session', () => {
    owner = auth.setupOwner({
      username: 'owner_test',
      fullName: 'Test Owner',
      password: 'StrongOwnerPass123!',
    })
    assert.ok(owner.roles.includes('owner'))
    assert.ok(owner.permissions.includes('features.manage'))

    const session = auth.login('owner_test', 'StrongOwnerPass123!')
    ownerToken = session.token
    assert.equal(session.identity.userId, owner.userId)
    assert.equal(auth.validateSession(ownerToken).userId, owner.userId)
    expectCode(() => auth.login('owner_test', 'WrongPassword123!'), 'UNAUTHORIZED')
    auth.logout(ownerToken)
    expectCode(() => auth.validateSession(ownerToken), 'SESSION_EXPIRED')
    expectCode(() => auth.setupOwner({
      username: 'second_owner',
      fullName: 'Second Owner',
      password: 'StrongOwnerPass123!',
    }), 'SETUP_CLOSED')
  })

  await test('3. Passwords are salted and scrypt-hashed', () => {
    const row = sqliteAdapter.queryOne(
      'SELECT password_hash, password_salt FROM users WHERE id = ?',
      [owner.userId],
    )
    assert.ok(row)
    assert.notEqual(row.password_hash, 'StrongOwnerPass123!')
    assert.match(row.password_salt, /^[0-9a-f]{32}$/)
    assert.match(row.password_hash, /^[0-9a-f]{128}$/)
    assert.equal(auth.verifyPassword('StrongOwnerPass123!', row.password_salt, row.password_hash), true)
    assert.equal(auth.verifyPassword('WrongPassword123!', row.password_salt, row.password_hash), false)

    const cashier = auth.createUser(
      {
        username: 'cashier_test',
        fullName: 'Test Cashier',
        password: 'StrongOwnerPass123!',
        roleKeys: ['cashier'],
      },
      owner,
    )
    const cashierRow = sqliteAdapter.queryOne(
      'SELECT password_salt FROM users WHERE id = ?',
      [cashier.id],
    )
    assert.notEqual(cashierRow.password_salt, row.password_salt, 'each user gets a unique salt')
    cashierIdentity = auth.validateSession(auth.login('cashier_test', 'StrongOwnerPass123!').token)
  })

  await test('4. Roles and permissions are checked from the database', () => {
    assert.deepEqual(rbac.listRoles().map((role) => role.key), [
      'owner', 'branch_manager', 'cashier', 'captain', 'waiter', 'kitchen_staff',
      'bartender', 'storekeeper', 'accountant', 'delivery_rider', 'system_admin',
    ])
    assert.ok(rbac.listPermissions().some((permission) => permission.key === 'settings.manage'))
    assert.ok(cashierIdentity.roles.includes('cashier'))
    assert.ok(rbac.hasPermission(cashierIdentity, 'app.access'))
    assert.equal(rbac.hasPermission(cashierIdentity, 'features.manage'), false)
    assert.ok(rbac.getPermissionsForUser(cashierIdentity.userId).includes('app.access'))
  })

  await test('5. Unauthorized actions are rejected in the service layer', () => {
    expectCode(() => features.setFeatureEnabled('localization', true, cashierIdentity), 'FORBIDDEN')
    expectCode(() => settings.updateSettings({ 'restaurant.name': 'Hacked' }, cashierIdentity), 'FORBIDDEN')
    expectCode(() => auth.createUser({
      username: 'bad_user', fullName: 'Bad User', password: 'StrongPass123!', roleKeys: ['cashier'],
    }, cashierIdentity), 'FORBIDDEN')
    expectCode(() => rbac.assignRoleToUser(cashierIdentity.userId, 'owner', cashierIdentity), 'FORBIDDEN')
  })

  await test('6. Feature flags enable, disable and check dependencies', () => {
    assert.equal(features.isFeatureEnabled('localization'), false)
    features.setFeatureEnabled('localization', true, owner)
    assert.equal(features.isFeatureEnabled('localization'), true)
    features.assertFeatureWritable('localization')

    features.setFeatureEnabled('localization', false, owner)
    assert.equal(features.isFeatureEnabled('localization'), false)
    expectCode(() => features.assertFeatureWritable('localization'), 'FEATURE_DISABLED')

    expectCode(() => features.setFeatureEnabled('cash_rounding', true, owner), 'DEPENDENCY_REQUIRED')
    features.setFeatureEnabled('taxes', true, owner)
    features.setFeatureEnabled('cash_rounding', true, owner)
    expectCode(() => features.setFeatureEnabled('taxes', false, owner), 'DEPENDENCY_BLOCKED')
    expectCode(() => features.setFeatureEnabled('auth', false, owner), 'CORE_FEATURE')

    assert.equal(features.listPresets().length, 8)
    const cafe = features.applyPreset('cafe', owner)
    assert.equal(cafe.find((feature) => feature.key === 'service_charge').enabled, true)
    assert.equal(cafe.find((feature) => feature.key === 'cash_rounding').enabled, false)
  })

  await test('7. Settings save, load and validate', () => {
    assert.equal(settings.getSettings()['localization.currency'], 'LKR')
    settings.updateSettings({
      'restaurant.name': 'Test Restaurant',
      'billing.taxRate': 12.5,
      'billing.taxEnabled': true,
    }, owner)
    const reloaded = settings.getSettings()
    assert.equal(reloaded['restaurant.name'], 'Test Restaurant')
    assert.equal(reloaded['billing.taxRate'], 12.5)
    assert.equal(reloaded['billing.taxEnabled'], true)
    expectCode(() => settings.updateSettings({ 'billing.taxRate': 150 }, owner), 'VALIDATION_ERROR')
  })

  await test('8. Audit events are recorded and read-only', () => {
    assert.deepEqual(Object.keys(audit).sort(), ['listAudit', 'recordAudit'])
    const actions = new Set(audit.listAudit(200).map((entry) => entry.action))
    for (const expected of [
      'owner.setup', 'login.success', 'login.failed', 'user.created',
      'feature.enabled', 'feature.disabled', 'settings.updated',
    ]) {
      assert.ok(actions.has(expected), `missing audit action: ${expected}`)
    }
  })

  await test('9. Backup is created, validated and listed', async () => {
    backupInfo = await backup.createBackup(backupDir, owner)
    assert.equal(backupInfo.validated, true)
    assert.ok(fs.existsSync(backupInfo.filePath))
    assert.ok(backupInfo.sizeBytes > 0)
    assert.ok(backup.listBackups().some((item) => item.filePath === backupInfo.filePath))

    const outsideFile = path.join(root, 'outside.db')
    fs.copyFileSync(backupInfo.filePath, outsideFile)
    expectCode(() => backup.restoreBackup(outsideFile, backupDir, owner), 'VALIDATION_ERROR')
  })

  await test('10. Restore replaces the database and preserves backed-up data', () => {
    dbModule.insertTestRow('row-added-after-backup', dbModule.getDatabase())
    assert.ok(
      dbModule.listTestRows().some((row) => row.message === 'row-added-after-backup'),
    )

    const result = backup.restoreBackup(backupInfo.filePath, backupDir, owner)
    assert.equal(result.message, 'Backup restored successfully.')

    const rows = dbModule.listTestRows()
    assert.equal(rows.some((row) => row.message === 'row-added-after-backup'), false)
    assert.ok(rows.some((row) => row.message === 'sample-row-from-seed'))

    const restoredSettings = settings.getSettings()
    assert.equal(restoredSettings['restaurant.name'], 'Test Restaurant')
    assert.equal(restoredSettings['billing.taxRate'], 12.5)
    assert.equal(sqliteAdapter.queryOne('SELECT 1 AS ok').ok, 1)
  })

  dbModule.closeDatabase()

  console.log('\nStep 5 foundation test results')
  console.log('------------------------------')
  for (const result of results) {
    console.log(`${result.ok ? 'PASS' : 'FAIL'}  ${result.name}`)
    if (!result.ok) console.log(`       ${result.error}`)
  }
  const failures = results.filter((result) => !result.ok).length
  console.log(`\n${results.length - failures}/${results.length} checks passed`)
  process.exitCode = failures === 0 ? 0 : 1
}

main().catch((error) => {
  console.error('Foundation test setup failed:', error)
  process.exitCode = 1
})
