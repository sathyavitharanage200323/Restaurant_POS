# Phase 2: Cloud and upload

Goal: everything a branch owns reaches the cloud by itself. Needs phase 1.

**In simple words:** the till writes to its own database as always. It also keeps a list of what changed. A background job sends that list to our server whenever it can.

## 2.1 Server

**Why:** the cloud side doesn't exist yet.

**Ask a senior to review.** Don't create paid AWS resources without the owner's approval.

**Files:** new folder `server/`

**Steps**
1. Create a Node + TypeScript project with Fastify and `pg`.
2. Add one endpoint, `GET /health`, that checks the database and returns `{ ok: true }`.
3. Write `server/Dockerfile` and `server/docker-compose.yml` with four containers:

| Container | Job |
|---|---|
| `proxy` (Caddy) | HTTPS; the only one open to the internet (ports 80, 443) |
| `api` | Our server |
| `db` | Postgres, with data on a separate disk (EBS), no public port |
| `backup` | Runs `pg_dump` every night and uploads it to S3 |

4. Put passwords in a `.env` file. Add it to `.gitignore` and commit a `.env.example` instead.
5. Get it working on your own machine with `docker compose up`.
6. Create the S3 bucket: private, versioning on, old files expire. The server may add files but not delete them.
7. Deploy to EC2 with a senior.
8. Restore one backup into an empty database. Write the steps in `server/README.md`.

**Done when:** `/health` works over HTTPS, and a backup from S3 has been restored and checked.

## 2.2 Cloud tables

**Why:** the cloud needs a place for each kind of branch data.

**Files:** `server/migrations/`

**Steps**
1. For each table that gets a `uid` in task 1.3, create a matching Postgres table.
2. Primary key is `uid`. Add `branch_id` and `received_at`.
3. Where the branch stores a number pointing to another record (like `order_id`), the cloud stores that record's `uid` (like `order_uid`).
4. No foreign keys between synced tables, so records can arrive in any order.
5. Money is `bigint` cents. Times are `timestamptz`; branch times are UTC.
6. Add indexes on `(branch_id, created_at)` for sales and orders.
7. Add a script that runs the migrations.

**Done when:** the script builds all tables in an empty database, and a child record can be inserted before its parent.

## 2.3 Connecting a branch

**Why:** the server must know which branch is sending, and refuse everyone else.

**Ask a senior to review.** This is security.

**Steps**
1. Tables: `branches`, `branch_codes` (hash, expiry, used), `branch_tokens` (hash, revoked).
2. A command-line script creates a branch and prints a one-time code valid for 24 hours. (A website comes in phase 3.)
3. `POST /v1/branches/connect` takes the code and returns a random 32-byte token, plus the branch name and code.
4. Store only hashes of codes and tokens, never the values.
5. On the branch PC, add a "Connect to head office" box in settings (needs `settings.manage`). Store the token with Electron `safeStorage`.
6. Every other endpoint reads the token from the `Authorization` header and finds the branch from it. **Never** take a branch ID from the request body.
7. Add a script to revoke a token.
8. Tests: code works once; fails after use and after 24 hours; revoked token refused.

**Done when:** all tests pass.

## 2.4 Recording what changed (branch)

**Why:** to send changes later, we must remember them as they happen.

**Files:** a new migration

**Steps**
1. Create the two tables:

```sql
CREATE TABLE sync_outbox (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name TEXT NOT NULL,
  row_uid TEXT NOT NULL,
  op TEXT NOT NULL CHECK (op IN ('upsert','delete')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE sync_state (id INTEGER PRIMARY KEY CHECK (id = 1), applying INTEGER NOT NULL DEFAULT 0,
  pull_cursor TEXT, last_success_at TEXT, last_error TEXT);
INSERT INTO sync_state (id) VALUES (1);
```

2. Add three triggers to every branch-owned table (see "Who owns each piece of data" in the overview). Example for `customers`:

```sql
CREATE TRIGGER trg_customers_sync_ins AFTER INSERT ON customers
WHEN NEW.uid IS NOT NULL AND (SELECT applying FROM sync_state) = 0
BEGIN INSERT INTO sync_outbox (table_name, row_uid, op) VALUES ('customers', NEW.uid, 'upsert'); END;

CREATE TRIGGER trg_customers_sync_upd AFTER UPDATE ON customers
WHEN NEW.uid IS NOT NULL AND (SELECT applying FROM sync_state) = 0
BEGIN INSERT INTO sync_outbox (table_name, row_uid, op) VALUES ('customers', NEW.uid, 'upsert'); END;

CREATE TRIGGER trg_customers_sync_del AFTER DELETE ON customers
WHEN OLD.uid IS NOT NULL AND (SELECT applying FROM sync_state) = 0
BEGIN INSERT INTO sync_outbox (table_name, row_uid, op) VALUES ('customers', OLD.uid, 'delete'); END;
```

   Keep the `NEW.uid IS NOT NULL` check. A new row gets its `uid` a moment after insert, and that update is what records it. So each new row appears once.
3. `applying = 1` is used later, so data arriving from the cloud isn't sent back.
4. At the end of the migration, add all existing rows to the outbox.
5. Don't add triggers to `user_sessions` or `backup_history`.
6. Tests: insert, update and delete each add one entry; nothing is added while `applying = 1`.

**Done when:** the tests pass for every table.

## 2.5 Sending (branch)

**Why:** this is what actually gets data to the cloud.

**Files:** new `electron/services/sync-service.ts`, `server/` push endpoint

**Steps (branch)**
1. Take the oldest 500 outbox entries. If a record appears twice, keep one.
2. For each table, read those rows **as they are now** with one query (`WHERE uid IN (...)`). Never one query per row.
3. Replace local ID numbers that point to other records with their `uid`.
4. `POST /v1/sync/push` with a time limit.
5. **Only after** the server says yes, delete the outbox entries up to the last `seq` you sent.
6. Run every 15 seconds, and shortly after a sale. Never make a sale wait for it.
7. If it fails, wait longer each time, up to 5 minutes. Show no pop-up.
8. Never run two sends at once.
9. Don't check "am I online?". Just try.

**Steps (server)**
1. Apply a whole batch in one database transaction.
2. Insert or update by `uid` (`ON CONFLICT (uid) DO UPDATE`).
3. Only accept rows for the token's branch.

**Never send:** sessions, backup history, printer, terminal or backup location settings.

**Done when:** with the server stopped, sales work normally; when it starts, the outbox empties; sending a batch twice changes nothing.

## 2.6 Telling the user, quietly

**Why:** staff shouldn't have to think about syncing, but a silent failure for weeks would be bad.

**Files:** `src/features/shell/components/TopNavigation.tsx`, sync service, IPC

**Steps**
1. Add an IPC method that returns last success time, number waiting and last error. (See "Work rules" for the five files.)
2. Show a small "Synced 2 min ago" in the top bar.
3. Show a warning only if nothing has synced for 4 hours, or the token is refused.
4. Show the number waiting and the last error to managers only.

**Done when:** changing the stored time to 5 hours ago shows the warning, and a normal sync removes it.

## 2.7 Tests

**Why:** syncing bugs only appear when things fail, so we make them fail on purpose.

**Steps**
1. Write a test script that starts the server and Postgres in Docker and uses a temporary branch database.
2. Add one test per row:

| Case | Expected |
|---|---|
| Server stopped, make 100 sales, start it | All 100 arrive once |
| Connection cut after the server saves but before it answers | Batch is sent again; no duplicates |
| App killed during a send | Continues after restart |
| A record changed twice while offline | Cloud has the newest |
| A record deleted | Deleted in the cloud |
| Revoked token | Nothing accepted; till keeps working; warning shown |
| Backup restored on the branch | No duplicates in the cloud |
| One bad row in a batch | It is reported and doesn't block later records forever |

**Done when:** all eight pass.
