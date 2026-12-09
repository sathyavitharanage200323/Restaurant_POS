# Phase 3: Menu, head office and branch switches

Goal: a real menu, a website for the owner, and per-branch permissions. Needs phase 2. The switches and "who writes what" are in the [README](README.md).

**In simple words:** the owner changes the menu on a website, every branch receives it, and the owner decides what each branch is allowed to change.

## 3.1 Real menu in the branch app

**Why:** the till sells from a sample list inside the code. Added items are only kept in the browser's storage.

**Files:** `src/features/pos/data/sampleData.ts`, `src/features/pos/hooks/useProductCatalog.ts`, `database/migrations/005_products_module.sql` (read it), new `electron/services/products-service.ts`

**Steps**
1. The tables `product_categories` and `products` already exist but nothing uses them. Write a service to list, add, edit and archive.
2. Add the IPC method in all five places (see "Work rules"). Check permission `menu.manage` for changes.
3. Add a migration: a column `origin_branch_uid` on categories and products (empty = head office item), and:

```sql
CREATE TABLE branch_product_state (
  uid TEXT PRIMARY KEY, product_uid TEXT NOT NULL UNIQUE,
  is_sold_out INTEGER NOT NULL DEFAULT 0, price_override_cents INTEGER
);
```

4. Make the till and Products screen read from the service instead of `sampleData.ts` and browser storage.
5. Selling price = the branch override (only if `menu.overridePrices` is on), otherwise the product price.
6. Save pictures as files on the branch PC so they show offline.
7. In `createPosSale`, look up each item's price and reject a wrong one (this finishes task 1.6).
8. Old receipts must keep the name and price from the day of sale.

**Done when:** the till works with no internet including pictures, a wrong price is rejected, and old receipts don't change.

## 3.2 Receiving from the cloud

**Why:** menu and rule changes made at head office must reach the branches.

**Files:** `electron/services/sync-service.ts`, `server/` pull endpoint

**Steps**
1. Server: give every change an increasing number.
2. `GET /v1/sync/pull?since=<number>` returns changes after that number for this branch: menu, tax settings, permissions, feature switches, manager accounts. Send them in pages.
3. Branch: apply one page inside one transaction:
   - set `sync_state.applying = 1`
   - save the records
   - save the new number in `pull_cursor`
   - set `applying = 0`
4. A new PC starts from number 0 and gets everything.
5. Never delete a product that has sales; mark it archived.
6. Refresh screens quietly. An order already open keeps its prices.

**Done when:** a new PC receives everything, a second pull brings nothing, and killing the app mid-way leaves no half-applied page.

## 3.3 Branch permissions

**Why:** the owner decides what each branch may change.

**Ask a senior to review.**

**Files:** new `electron/services/policy-service.ts`, the services that change menu, staff, tax and features

**Steps**
1. Cloud tables: `policy_defaults(key, enabled)` and `branch_policies(branch_id, key, enabled)`.
2. The server works out each branch's value: its own setting if present, otherwise the default.
3. Branch table `branch_policies(key, enabled)` holds those values, received by pull.
4. Write `isPolicyEnabled(key)` and `assertPolicy(key)`. Copy the style of `assertFeatureWritable` in `feature-service.ts`.
5. Call `assertPolicy` in every service write it covers, next to the permission check. The user needs **both**.
6. On screen, disable what is off and say "Controlled by head office". Hiding a button is **not** enough on its own.
7. A branch not yet connected allows everything.
8. Follow the "When a switch is turned off" table in the overview.
9. The server refuses uploads that were never allowed, but accepts work done offline before the branch heard about a change.

**Done when:** every switch has a test that calls the service with the switch off and is refused.

## 3.4 Web admin

**Why:** the owner needs somewhere to manage all branches.

**Ask a senior to review** the sign-in and permission code.

**Files:** new folder `admin/` (React + Vite), served by the same server

**Steps** (build in this order, one pull request each)
1. Sign in. Create the first owner with a command-line script.
2. Branches: add, show connect code, revoke, last sync time.
3. Menu: categories, items, prices, pictures, archive; show branch local items.
4. Tax and service charge, and rounding.
5. Permissions: a grid of switches by branch, with a default column.
6. Staff: create and disable branch managers.
7. Reports: sales by day, branch, item and payment type; repeated receipt numbers.

**Security rules**
- Hash passwords with scrypt.
- Session cookie must be `httpOnly` and secure.
- Limit repeated sign-in attempts.
- Check the session on **every** endpoint, on the server.
- Record every change in an audit log.

**Done when:** the owner can do each step above, and every endpoint refuses a request without a valid session.

## 3.5 Staff accounts

**Why:** staff must sign in even with no internet.

**Files:** `electron/services/auth-service.ts`, sync service

**Steps**
1. Head office accounts come down with their password hash and salt. Use the same scrypt settings as `hashPassword` in `auth-service.ts`.
2. Staff created at a branch are sent up.
3. A branch cannot edit head office accounts, or create an owner or system administrator.
4. Usernames are unique within a branch. If one clashes, the head office account wins and the local one is flagged to be renamed.
5. When head office disables an account, end its sessions at the next sync.
6. Never write a password or hash into a log.

**Done when:** a head office manager signs in at a branch with no internet, and the branch cannot edit that account.

## 3.6 Tests

**Why:** to prove branches and head office stay correct when connections drop.

**Steps:** add one automated test per row.

| Case | Expected |
|---|---|
| Price changed at head office while branch offline | Applied after reconnect; earlier sales unchanged |
| Branch marks sold out, then head office edits the item | Stays sold out |
| Switch off, branch calls the IPC method directly | Rejected |
| Switch turned off while a branch is offline | Works until it syncs, then blocked |
| Price override switched off, then on | Head office price, then the override again |
| New PC connected to an existing branch | Gets menu, settings, staff and permissions |
| Branch A's token asks for branch B's data | Refused |

**Done when:** all pass and the owner has tried the website with two branches.

Dashboard, orders and inventory screens still show sample data. Those are planned separately.
