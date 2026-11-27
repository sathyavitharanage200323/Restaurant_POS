export type IpcResult<T> = { ok: true; data: T } | { ok: false; error: string; code?: string }

export interface AuthIdentity {
  userId: number
  username: string
  fullName: string
  roles: string[]
  permissions: string[]
}

export interface PublicUser {
  id: number
  username: string
  fullName: string
  isActive: boolean
}

export interface RoleInfo {
  id: number
  key: string
  name: string
}

export interface PermissionInfo {
  id: number
  key: string
  description: string | null
}

export interface FeatureDefinition {
  key: string
  name: string
  classification: 'CORE' | 'OPTIONAL'
  enabled: boolean
  dependencies: string[]
}

export interface PresetInfo {
  key: string
  name: string
  description: string | null
}

export interface BackupInfo {
  filePath: string
  sizeBytes: number
  validated: boolean
  createdAt: string
}

export interface ElectronApi {
  getAppVersion(): Promise<string>
  auth: {
    hashPolicy(): Promise<IpcResult<{ algorithm: string; keyLength: number }>>
    setupOwner(input: {
      username: string
      fullName: string
      password: string
    }): Promise<IpcResult<AuthIdentity>>
    login(username: string, password: string): Promise<IpcResult<{ token: string; identity: AuthIdentity }>>
    logout(token: string): Promise<IpcResult<{ signedOut: boolean }>>
    session(token: string): Promise<IpcResult<AuthIdentity>>
    listUsers(token: string): Promise<IpcResult<PublicUser[]>>
    createUser(
      token: string,
      input: { username: string; fullName: string; password: string; roleKeys: string[] },
    ): Promise<IpcResult<PublicUser>>
    setUserActive(
      token: string,
      userId: number,
      isActive: boolean,
    ): Promise<IpcResult<PublicUser>>
  }
  rbac: {
    listRoles(token: string): Promise<IpcResult<RoleInfo[]>>
    listPermissions(token: string): Promise<IpcResult<PermissionInfo[]>>
    assignRole(
      token: string,
      userId: number,
      roleKey: string,
    ): Promise<IpcResult<{ assigned: boolean }>>
  }
  features: {
    list(token: string): Promise<IpcResult<FeatureDefinition[]>>
    listPresets(token: string): Promise<IpcResult<PresetInfo[]>>
    set(token: string, key: string, enabled: boolean): Promise<IpcResult<FeatureDefinition>>
    applyPreset(token: string, presetKey: string): Promise<IpcResult<FeatureDefinition[]>>
  }
  settings: {
    get(token: string): Promise<IpcResult<Record<string, unknown>>>
    update(
      token: string,
      changes: Record<string, unknown>,
    ): Promise<IpcResult<Record<string, unknown>>>
  }
  audit: {
    list(token: string, limit?: number): Promise<IpcResult<unknown[]>>
  }
  backup: {
    create(token: string): Promise<IpcResult<BackupInfo>>
    list(token: string): Promise<IpcResult<BackupInfo[]>>
    restore(token: string, filePath: string): Promise<IpcResult<{ message: string; restoredAt: string }>>
  }
  dbTest: {
    insert(token: string, message: string): Promise<IpcResult<{ id: number; message: string; created_at: string }>>
    list(token: string): Promise<IpcResult<Array<{ id: number; message: string; created_at: string }>>>
    status(token: string): Promise<IpcResult<{ migrations: number; rows: number }>>
  }
}

declare global {
  interface Window {
    electronAPI: ElectronApi
  }
}
