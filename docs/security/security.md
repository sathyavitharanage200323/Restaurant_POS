# Security and operations notes (Step 5)

## Electron settings

`electron/main/index.ts` keeps the secure settings from Step 3 unchanged:

- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true`

React receives only the explicit methods on `window.electronAPI`. It cannot require Node modules, open files, run SQL, or call arbitrary IPC channels.

## Authentication flow

1. On first run, there are no users. The Owner uses `auth.setupOwner` with a username, full name and password. This call is refused once any user exists.
2. The password is hashed with Node's built-in `crypto.scryptSync` using a unique random 16-byte salt. Stored value: 64-byte hash as hex. Plain text is never written to SQLite.
3. `auth.login` verifies the password with a timing-safe comparison. On success it creates a random token.
4. Only a **SHA-256 hash of the token** is stored in `user_sessions`. The raw token is returned once to the renderer.
5. Sessions expire after 8 hours and can be revoked by `logout`.
6. `validateSession()` is called by sensitive IPC handlers before they do work.

The renderer currently stores the raw token in `localStorage` via `useAuth`. This is acceptable for the Step 5 foundation, but it is worth reviewing before production because renderer-side scripts could read it if an XSS issue were ever introduced.

## RBAC

- 11 roles are seeded: Owner/Director, Branch Manager, Cashier, Captain, Waiter, Kitchen Staff, Bartender, Storekeeper, Accountant, Delivery Rider, System Administrator.
- Permissions are stored separately from roles and joined through `role_permissions`.
- Users receive roles through `user_roles`.
- `requirePermission()` runs in the **main process** inside IPC handlers. Hiding a button in React is never the security check.
- `rbac.assignRoleToUser()` requires `roles.manage` and writes an audit record.

## Feature flags

- CORE features cannot be disabled.
- OPTIONAL features can be toggled only by a user with `features.manage`.
- Dependencies are checked both when enabling and disabling. Example: `cash_rounding` needs `taxes`; `taxes` cannot be disabled while `cash_rounding` is on.
- Disabled features stay read-only: service code calls `assertFeatureWritable()` before writes.
- `FeatureGate` hides disabled UI, but the main-process check remains the real protection.
- Eight presets are seeded: Kade, Café, Bakery, Family Restaurant, Fine Dining, Bar, Hotel Restaurant, Chain.
- Applying or toggling a feature writes an audit record.

## Audit logs

`audit-service.ts` exposes only `recordAudit()` and `listAudit()`. There is deliberately no update or delete function, so ordinary application code cannot edit audit history.

Recorded events include:

- `owner.setup`, `login.success`, `login.failed`, `logout`
- `user.created`, `user.activated`, `user.deactivated`, `user.role_assigned`
- `feature.enabled`, `feature.disabled`, `feature.preset_applied`
- `settings.updated`
- `backup.created`, `backup.restored`

Each record stores user ID, action, module, timestamp, optional record reference, and before/after JSON.

## Backup and restore

- Backups are local files only. Nothing is uploaded anywhere.
- `backup.create` writes a timestamped file to the configured backup location (defaults to `%APPDATA%\Electron\backups`).
- Every backup is validated with SQLite `integrity_check` and a check for `schema_migrations`.
- Restore accepts files **only from the configured backup folder**.
- Before restoring, the main process closes the SQLite connection, keeps a temporary `.pre-restore` copy, replaces the database, removes stale `-wal`/`-shm` files, reopens the connection, re-applies migrations/seeds, and validates again.
- If any step fails, the temporary copy is restored automatically.
- Success and failure are returned through the normal safe IPC result format.

Restore is designed for a single open window. If multiple windows are added later, the restore flow should coordinate with all of them before closing the connection.
