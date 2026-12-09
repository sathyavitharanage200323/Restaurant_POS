# Phase 4: Tablets on branch Wi-Fi

Goal: tills and tablets use the branch PC over Wi-Fi, with no internet. Needs phase 1.

**In simple words:** the desktop app can't be installed on Android. Instead, the branch PC shares the app like a small website, and the tablet opens it in Chrome. All data stays on the PC.

## 4.1 Spike first: HTTPS on a local network

**Why:** browsers only allow safe sign-in over HTTPS, which is awkward on a local network. We must find a way that works before building.

**Ask a senior to help.** This is research: the code is thrown away.

**Steps**
1. Make a tiny HTTPS page served from your PC.
2. Option A: create your own certificate authority (for example with `mkcert`) and install it on the tablet.
3. Option B: use a real domain name that points to the PC's local address, with a normal certificate.
4. For each, try on a real Android tablet: does Chrome show a warning? Can you "add to home screen"?
5. Unplug the internet and try again. For option B, what happens when the certificate must be renewed and there is no internet for weeks?
6. Write one page: what worked, setup steps per tablet, your recommendation.

**Never** send passwords over plain HTTP.

**Done when:** the owner has read the report and chosen an option.

## 4.2 Serve the app

**Why:** tablets need to load the screens and talk to the database.

**Files:** `electron/main/index.ts`, `electron/ipc/`, `src/services/ipc.ts`

**Steps**
1. Start an HTTPS server in the main process that serves the built screens (the `dist/` folder).
2. Add one endpoint that receives a method name and arguments and calls the **same** function the IPC handler calls. Don't copy business logic.
3. Allow only method names on a fixed list (see 4.3).
4. In `getElectronApi()`, when there is no `window.electronAPI` and the page came from the branch PC, return a version that calls that endpoint.
5. Add a manager setting, off by default. When on, show the address as a QR code.

**Done when:** a tablet can sign in and complete a sale, and nothing listens until a manager turns it on.

## 4.3 Security

**Why:** today only the app's own window can call these methods. On Wi-Fi, anyone connected could try.

**Do this with a senior.** Finish it **before** 4.2 is used in a real restaurant.

**Steps**
1. List every IPC method in a table: who may call it, and does it check a session?
2. Every method on the web list must require a valid session, including read-only ones.
3. Never put on the list: first owner setup, backup and restore, printer settings, server settings.
4. Limit repeated sign-in attempts and the size of requests.
5. A manager must pair a new device (for example with a code) before it can connect.
6. Write a test that calls every listed method without a session.

**Done when:** that test is refused every time, unlisted methods can't be reached, and an unpaired device is refused.

## 4.4 Several devices at once

**Why:** two people may touch the same order.

**Steps**
1. When data changes, the server tells connected screens to reload (server-sent events).
2. Give each order a version number that increases on every change.
3. A change must send the version it was based on. If it is old, answer "This order changed. Please reload." Don't overwrite.
4. When Wi-Fi drops, show a clear banner and don't pretend anything was saved.
5. Test with two browser windows open on the same table.

**Done when:** neither device can silently overwrite the other, and a disconnected tablet says it hasn't saved.

## 4.5 Tablet layout

**Why:** the screens were made for a desktop.

**Files:** the CSS for the POS screen in `src/features/pos/`

**Seen at tablet sizes in the desktop app** (not yet on a real tablet)
- Landscape 1280×800: **Continue to Payment** is cut off.
- Portrait 800×1280: the order panel is pushed far down.

**Steps**
1. Run `npm run dev -- --host` on a trusted Wi-Fi and open it on a tablet, or use Chrome's device mode. It shows sample data only.
2. Fix landscape: the payment button must always be visible.
3. Fix portrait: the order must be easy to reach, for example a button that opens it.
4. Make buttons big enough for fingers (at least 44×44 pixels).
5. Nothing may need a mouse hover or a keyboard.
6. Check the desktop layout still looks the same.

**Done when:** a full sale works in both directions on a real tablet. Final check for the phase: with the internet unplugged, a waiter takes an order on one tablet, the cashier completes payment on another device, and the sale reaches the cloud after reconnecting.
