import { app, ipcMain } from 'electron'
import path from 'node:path'

import { getDatabase, insertTestRow, listTestRows, databaseStatus } from '../database/index'
import {
  createUser,
  listUsers,
  login,
  logout as logoutSession,
  requirePermission,
  setUserActive,
  setupOwner,
  validateSession,
} from '../services/auth-service'
import { listBackups, createBackup, restoreBackup } from '../services/backup-service'
import { handleIpc, handleIpcAsync } from '../services/error-handling'
import {
  applyPreset,
  listFeatures,
  listPresets,
  setFeatureEnabled,
} from '../services/feature-service'
import { listAudit } from '../services/audit-service'
import { assignRoleToUser, listPermissions, listRoles } from '../services/rbac-service'
import { createPosSale } from '../services/pos-sales-service'
import { getSettings, updateSettings } from '../services/settings-service'
import { registerTablesIpcHandlers } from './tables-handlers'

function backupDirectory(): string {
  const configured = getSettings()['system.backupLocation']
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured
  }
  return path.join(app.getPath('userData'), 'backups')
}

export function registerIpcHandlers(): void {
  ipcMain.handle('app:get-version', () => app.getVersion())

  ipcMain.handle('auth:hashPolicy', () => handleIpc(() => ({ algorithm: 'scrypt', keyLength: 64 })))

  ipcMain.handle('auth:setupOwner', (_event, input: unknown) =>
    handleIpc(() => {
      if (typeof input !== 'object' || input === null) {
        throw new Error('Invalid setup details.')
      }
      const value = input as Record<string, unknown>
      return setupOwner({
        username: value.username,
        fullName: value.fullName,
        password: value.password,
      })
    }),
  )

  ipcMain.handle('auth:login', (_event, username: unknown, password: unknown) =>
    handleIpc(() => login(username, password)),
  )

  ipcMain.handle('auth:logout', (_event, token: unknown) =>
    handleIpc(() => {
      logoutSession(token)
      return { signedOut: true }
    }),
  )

  ipcMain.handle('auth:session', (_event, token: unknown) =>
    handleIpc(() => validateSession(token)),
  )

  ipcMain.handle('auth:listUsers', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'users.view')
      return listUsers()
    }),
  )

  ipcMain.handle('auth:createUser', (_event, token: unknown, input: unknown) =>
    handleIpc(() => {
      const actor = requirePermission(token, 'users.manage')
      if (typeof input !== 'object' || input === null) {
        throw new Error('Invalid user details.')
      }
      const value = input as Record<string, unknown>
      return createUser(
        {
          username: value.username,
          fullName: value.fullName,
          password: value.password,
          roleKeys: value.roleKeys,
        },
        actor,
      )
    }),
  )

  ipcMain.handle('auth:setUserActive', (_event, token: unknown, userId: unknown, isActive: unknown) =>
    handleIpc(() => {
      const actor = requirePermission(token, 'users.manage')
      if (typeof userId !== 'number' || typeof isActive !== 'boolean') {
        throw new Error('Invalid user update request.')
      }
      return setUserActive(userId, isActive, actor)
    }),
  )

  ipcMain.handle('rbac:listRoles', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'roles.manage')
      return listRoles()
    }),
  )

  ipcMain.handle('rbac:listPermissions', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'roles.manage')
      return listPermissions()
    }),
  )

  ipcMain.handle('rbac:assignRole', (
    _event,
    token: unknown,
    userId: unknown,
    roleKey: unknown,
  ) =>
    handleIpc(() => {
      const actor = requirePermission(token, 'roles.manage')
      if (typeof userId !== 'number' || typeof roleKey !== 'string') {
        throw new Error('Invalid role assignment request.')
      }
      assignRoleToUser(userId, roleKey, actor)
      return { assigned: true }
    }),
  )

  ipcMain.handle('features:list', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'app.access')
      return listFeatures()
    }),
  )

  ipcMain.handle('features:listPresets', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'app.access')
      return listPresets()
    }),
  )

  ipcMain.handle('features:set', (_event, token: unknown, key: unknown, enabled: unknown) =>
    handleIpc(() => {
      const actor = requirePermission(token, 'features.manage')
      if (typeof key !== 'string' || typeof enabled !== 'boolean') {
        throw new Error('Invalid feature update request.')
      }
      return setFeatureEnabled(key, enabled, actor)
    }),
  )

  ipcMain.handle('features:applyPreset', (_event, token: unknown, presetKey: unknown) =>
    handleIpc(() => {
      const actor = requirePermission(token, 'features.manage')
      if (typeof presetKey !== 'string') {
        throw new Error('Invalid preset request.')
      }
      return applyPreset(presetKey, actor)
    }),
  )

  ipcMain.handle('settings:get', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'settings.view')
      return getSettings()
    }),
  )

  ipcMain.handle('settings:update', (_event, token: unknown, changes: unknown) =>
    handleIpc(() => {
      const actor = requirePermission(token, 'settings.manage')
      if (typeof changes !== 'object' || changes === null || Array.isArray(changes)) {
        throw new Error('Invalid settings request.')
      }
      return updateSettings(changes as Record<string, unknown>, actor)
    }),
  )

  ipcMain.handle('audit:list', (_event, token: unknown, limit: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'audit.view')
      return listAudit(typeof limit === 'number' ? limit : 100)
    }),
  )

  ipcMain.handle('backup:create', (_event, token: unknown) =>
    handleIpcAsync(async () => {
      const actor = requirePermission(token, 'backup.create')
      return createBackup(backupDirectory(), actor)
    }),
  )

  ipcMain.handle('backup:list', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'backup.create')
      return listBackups()
    }),
  )

  ipcMain.handle('backup:restore', (_event, token: unknown, filePath: unknown) =>
    handleIpc(() => {
      const actor = requirePermission(token, 'backup.restore')
      if (typeof filePath !== 'string') {
        throw new Error('Invalid backup path.')
      }
      return restoreBackup(filePath, backupDirectory(), actor)
    }),
  )

  ipcMain.handle('db:test:insert', (_event, token: unknown, message: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'db.test')
      if (typeof message !== 'string' || message.trim().length === 0) {
        throw new Error('Message must be a non-empty string.')
      }
      return insertTestRow(message.trim(), getDatabase())
    }),
  )

  ipcMain.handle('db:test:list', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'db.test')
      return listTestRows(getDatabase())
    }),
  )

  ipcMain.handle('db:test:status', (_event, token: unknown) =>
    handleIpc(() => {
      requirePermission(token, 'db.test')
      return databaseStatus(getDatabase())
    }),
  )

  ipcMain.handle('pos:createSale', (_event, token: unknown, input: unknown) =>
    handleIpc(() => {
      const actor = requirePermission(token, 'pos.access')
      return createPosSale(input, actor)
    }),
  )

  registerTablesIpcHandlers()
}
