# Application architecture (Step 5)

This document explains how the project is organised after Step 5. Step 5 is a **foundation**: it adds reusable plumbing only. No billing, orders, inventory, tables or dashboard screens were added.

## The three layers

```
React renderer (src/)
        |
        | window.electronAPI.*  (typed, narrow methods)
        v
Preload bridge (electron/preload/index.ts)
        |
        | ipcRenderer.invoke(channel, ...args)
        v
Main process (electron/main + electron/ipc + electron/services)
        |
        | DatabaseAdapter
        v
SQLite database (electron/database + database/*.sql)
```

Simple version: React never talks to SQLite. React asks the preload bridge for a small, named action. The main process checks the request, runs a service, and returns a safe result.

## Folder structure

```
electron/
  main/index.ts          Creates the window, starts the DB, registers IPC
  preload/index.ts       The only API exposed to React (contextBridge)
  ipc/index.ts           All IPC handlers; validates input and permissions
  services/              Business logic: auth, RBAC, features, settings, audit, backup
  database/index.ts      The single SQLite connection, migrations and seeds

src/
  components/common/     Small reusable components (FeatureGate)
  components/ui/         Reserved for future shared UI primitives
  layouts/               Reserved for future app layouts
  features/              Reserved for future feature folders
  hooks/                 useAuth, useFeatureFlags
  services/ipc.ts        unwrap() helper for IPC results
  store/                 Reserved for future state management
  styles/                Reserved for shared styles
  types/                 Window.electronAPI TypeScript declarations
  utils/                 Reserved for small helpers

database/
  migrations/            Numbered SQL migrations
  schema/                Reference schema snapshots
  seeds/                 Numbered, repeat-safe seed data

docs/
  architecture/          This folder
  database/              Database notes
  security/              Security and operations notes
```

Empty folders contain `.gitkeep` files only so the intended structure exists without adding unused code.

## Database adapter

`electron/services/database-adapter.ts` defines a small interface:

- `execute()` — INSERT / UPDATE / DELETE, returns changes and last ID
- `query()` / `queryOne()` — SELECT
- `transaction()` — runs several writes atomically
- `close()` — closes the connection

The current implementation is `SqliteAdapter`, and it **wraps the existing connection** in `electron/database/index.ts`. There is no second connection.

A future PostgreSQL or MongoDB adapter can implement the same interface. Services depend on the interface, not on `better-sqlite3` directly (except the connection and backup modules, which are intentionally SQLite-specific for now).

## Error handling

`electron/services/error-handling.ts` provides:

- `AppError` with a stable code such as `FORBIDDEN` or `VALIDATION_ERROR`
- `handleIpc()` / `handleIpcAsync()` wrappers used by every IPC handler
- `publicError()` — logs full details in the main process but sends only a friendly message to React

All IPC results have the shape `{ ok: true, data }` or `{ ok: false, error, code? }`. Use `unwrap()` in `src/services/ipc.ts` to turn that into a normal value or a thrown error.

## Test scripts

- `npm run test:foundation` — 10 service-level checks on a temporary database
- `npm run test:ipc` — end-to-end check through a hidden Electron window with sandboxing on
- `npm run build` — React/TypeScript production build
- `npm run electron:compile` — Electron main/preload TypeScript build
