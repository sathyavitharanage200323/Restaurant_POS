import { contextBridge, ipcRenderer } from 'electron'

type IpcResult<T> = { ok: true; data: T } | { ok: false; error: string; code?: string }

interface AuthIdentity {
  userId: number
  username: string
  fullName: string
  roles: string[]
  permissions: string[]
}

interface FeatureDefinition {
  key: string
  name: string
  classification: 'CORE' | 'OPTIONAL'
  enabled: boolean
  dependencies: string[]
}

interface DbTestRow {
  id: number
  message: string
  created_at: string
}

// Only these explicit functions are available to React.
// No database object, no filesystem, no Node.js modules, no arbitrary SQL.
contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),

  auth: {
    hashPolicy: (): Promise<IpcResult<{ algorithm: string; keyLength: number }>> =>
      ipcRenderer.invoke('auth:hashPolicy'),
    setupOwner: (input: {
      username: string
      fullName: string
      password: string
    }): Promise<IpcResult<AuthIdentity>> => ipcRenderer.invoke('auth:setupOwner', input),
    login: (username: string, password: string): Promise<IpcResult<{ token: string; identity: AuthIdentity }>> =>
      ipcRenderer.invoke('auth:login', username, password),
    logout: (token: string): Promise<IpcResult<{ signedOut: boolean }>> =>
      ipcRenderer.invoke('auth:logout', token),
    session: (token: string): Promise<IpcResult<AuthIdentity>> =>
      ipcRenderer.invoke('auth:session', token),
    listUsers: (token: string): Promise<IpcResult<Array<{
      id: number
      username: string
      fullName: string
      isActive: boolean
    }>>> => ipcRenderer.invoke('auth:listUsers', token),
    createUser: (
      token: string,
      input: { username: string; fullName: string; password: string; roleKeys: string[] },
    ): Promise<IpcResult<{ id: number; username: string; fullName: string; isActive: boolean }>> =>
      ipcRenderer.invoke('auth:createUser', token, input),
    setUserActive: (
      token: string,
      userId: number,
      isActive: boolean,
    ): Promise<IpcResult<{ id: number; username: string; fullName: string; isActive: boolean }>> =>
      ipcRenderer.invoke('auth:setUserActive', token, userId, isActive),
  },

  rbac: {
    listRoles: (token: string): Promise<IpcResult<Array<{ id: number; key: string; name: string }>>> =>
      ipcRenderer.invoke('rbac:listRoles', token),
    listPermissions: (
      token: string,
    ): Promise<IpcResult<Array<{ id: number; key: string; description: string | null }>>> =>
      ipcRenderer.invoke('rbac:listPermissions', token),
    assignRole: (
      token: string,
      userId: number,
      roleKey: string,
    ): Promise<IpcResult<{ assigned: boolean }>> =>
      ipcRenderer.invoke('rbac:assignRole', token, userId, roleKey),
  },

  features: {
    list: (token: string): Promise<IpcResult<FeatureDefinition[]>> =>
      ipcRenderer.invoke('features:list', token),
    listPresets: (
      token: string,
    ): Promise<IpcResult<Array<{ key: string; name: string; description: string | null }>>> =>
      ipcRenderer.invoke('features:listPresets', token),
    set: (token: string, key: string, enabled: boolean): Promise<IpcResult<FeatureDefinition>> =>
      ipcRenderer.invoke('features:set', token, key, enabled),
    applyPreset: (token: string, presetKey: string): Promise<IpcResult<FeatureDefinition[]>> =>
      ipcRenderer.invoke('features:applyPreset', token, presetKey),
  },

  settings: {
    get: (token: string): Promise<IpcResult<Record<string, unknown>>> =>
      ipcRenderer.invoke('settings:get', token),
    update: (
      token: string,
      changes: Record<string, unknown>,
    ): Promise<IpcResult<Record<string, unknown>>> =>
      ipcRenderer.invoke('settings:update', token, changes),
  },

  audit: {
    list: (token: string, limit?: number): Promise<IpcResult<unknown[]>> =>
      ipcRenderer.invoke('audit:list', token, limit ?? 100),
  },

  backup: {
    create: (token: string): Promise<IpcResult<{
      filePath: string
      sizeBytes: number
      validated: boolean
      createdAt: string
    }>> => ipcRenderer.invoke('backup:create', token),
    list: (token: string): Promise<IpcResult<unknown[]>> =>
      ipcRenderer.invoke('backup:list', token),
    restore: (
      token: string,
      filePath: string,
    ): Promise<IpcResult<{ message: string; restoredAt: string }>> =>
      ipcRenderer.invoke('backup:restore', token, filePath),
  },

  dbTest: {
    insert: (token: string, message: string): Promise<IpcResult<DbTestRow>> =>
      ipcRenderer.invoke('db:test:insert', token, message),
    list: (token: string): Promise<IpcResult<DbTestRow[]>> =>
      ipcRenderer.invoke('db:test:list', token),
    status: (token: string): Promise<IpcResult<{ migrations: number; rows: number }>> =>
      ipcRenderer.invoke('db:test:status', token),
  },
})
