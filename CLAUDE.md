# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

LankaServe RMS: an offline-first restaurant POS for Sri Lankan restaurants (React 19 + Vite, Electron, SQLite via better-sqlite3).

@RULES.md

## Commands

```bash
npm run dev               # renderer only, in a browser (localhost:5173), backed by browserMock
npm run electron:dev      # full desktop app
npm run build             # tsc -b + vite build (renderer type-check)
npm run electron:compile  # main/preload type-check + emit to dist-electron/ (CommonJS)
npm run lint              # oxlint
npm run test:foundation   # service tests: auth, RBAC, features, settings, audit, backup
npm run test:tables       # service tests: tables, reservations, table orders
npm run test:ipc          # end-to-end IPC through a hidden sandboxed window
npm run test:tables:ui    # UI QA of the tables screen
```

There is no test framework or name filter. Each suite is a script in `scripts/` that runs against compiled `dist-electron/` and a temp database. Service tests must run under Electron's Node (the `run-*-test.cjs` wrappers set `ELECTRON_RUN_AS_NODE=1`) so the `better-sqlite3` native module matches. To run one case, comment out the other `test(...)` blocks.

## Known breakage (checked 2026-12-09; delete this section once fixed)

- `npm run build` fails: type errors in `src/features/products/` and `src/hooks/useToast.ts`.
- `npm run electron:compile` fails: `electron/services/product-service.ts` and `electron/ipc/products-handlers.ts`. So `electron:dev` and all `test:*` scripts stop here.
- `database/migrations/005_products_module.sql` has a SQL syntax error (`'Chef\'s Pick'`; SQLite escapes a quote as `''`), so migrations fail on a fresh database and the app quits at startup.

## Architecture

```
src/ (React) → window.electronAPI → electron/preload → electron/ipc → electron/services → DatabaseAdapter → SQLite
```

The renderer is sandboxed and never touches SQLite or Node. `docs/` describes the foundation layer (auth, RBAC, feature flags, backup) but predates the tables, products and POS-sales work.

**Adding or changing an IPC method** touches all of: the service, a handler in `electron/ipc/`, `electron/preload/index.ts`, `src/types/electron-api.d.ts`, and `src/services/browserMock.ts`. The mock implements the same `ElectronApi` type and is used whenever `window.electronAPI` is absent. Renderer code gets the API through `getElectronApi()` and `unwrap()` from `src/services/ipc.ts`.

**Main-process rules**
- Handlers return `{ ok, data } | { ok, error, code }` via `handleIpc` / `handleIpcAsync`. Throw `AppError` for messages the user should see; anything else is replaced with a generic message.
- Treat IPC arguments as `unknown` and validate them. Permission checks (`requirePermission`) happen in the main process; renderer gating is cosmetic.
- Feature-flagged writes call `assertFeatureWritable()`; mutations call `recordAudit()`.
- Database access goes through `sqliteAdapter`.

**Migrations and seeds** (`database/migrations/`, `database/seeds/`) are applied in filename order at startup and recorded by filename, so editing an already-applied file has no effect on an existing database: add a new one. Seeds use `INSERT OR IGNORE`. `database/schema/` is reference only.

**Renderer shell.** `src/features/shell/` owns routing (`HashRouter`). A new screen needs entries in `navigation.ts` (nav item, `ROUTE_PATHS`, `resolveRoute`, `pathForView`) and in `AppShell.tsx` (permission gate and `<Route>`). Without a signed-in session the shell runs in demo mode: all features on, `DEMO_PERMISSIONS` applied.

**What is actually persisted.** Auth, settings, feature flags, tables/reservations/table orders and POS sale creation go through IPC. The POS catalog (`pos/data/sampleData.ts` plus localStorage), dashboard and orders screens use demo data. The products backend is unfinished: `products-handlers.ts` is never imported, preload exposes no `products` API, and `products/services/menuApi.ts` is a stub.
