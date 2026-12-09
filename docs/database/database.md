# Database notes (Step 5)

## One connection, one migration system

The application uses one SQLite connection, created in:

`electron/database/index.ts`

The database file lives in Electron's `userData` folder on Windows:

`%APPDATA%\Electron\restaurant_pos.db`

`electron/services/database-adapter.ts` wraps this connection. It does not open another one.

## Migrations and seeds

- `database/migrations/002_foundation_tables.sql` — Step 5 foundation tables
- `database/seeds/002_foundation_seed.sql` — roles, permissions, feature definitions, presets and default settings

Migration and seed files are applied in filename order. Applied files are recorded in `schema_migrations` and `seed_history`, so restarting the app does not re-apply them.

Seed statements use `INSERT OR IGNORE`, so they are safe to run more than once.

## Foundation tables

| Table | Purpose |
|---|---|
| `roles` / `permissions` / `role_permissions` | Configurable RBAC data |
| `users` / `user_roles` | Accounts and role assignments |
| `user_sessions` | Session token hashes, expiry and revocation |
| `feature_definitions` | Feature keys, CORE/OPTIONAL class, enabled state, dependencies |
| `preset_definitions` / `preset_features` | Restaurant presets and their feature choices |
| `settings` | Key/value settings stored as JSON |
| `audit_logs` | Insert-only activity records |
| `backup_history` | Local backup file records |

## Settings

Settings are stored as JSON text in `settings`. `settings-service.ts` validates every allowed key before writing:

- Localization: `en` / `si` / `ta`, `LKR`, `DD/MM/YYYY`, `Asia/Colombo`
- Billing: tax enabled/rate, service charge enabled/rate, cash rounding mode

Rates are configurable values, not constants used by business logic. No billing code exists yet.

## Transactions

The following operations are wrapped in SQLite transactions:

- Owner setup and user creation (user row + role assignments)
- Setting multiple values at once
- Applying a restaurant preset
- Role assignment

Transactions prevent a half-finished change if one step fails.
