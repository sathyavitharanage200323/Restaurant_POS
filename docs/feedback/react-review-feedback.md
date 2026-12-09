# React code review: feedback for the team

From the review of this codebase, December 2026. All the problems below are fixed on `main` (commits `8abe316`, `a6c5010`, `a67bc13`). Run `git show a67bc13` to see the full changes.

This is about the code, not about anyone. Most of these are very common React mistakes. "Why it was easy to miss" is our best guess, written to help you spot the next one.

## What was done well

- The screens never touch the database. Everything goes through one typed API, with a browser mock behind it.
- Permissions are checked in the main process, not only hidden on screen.
- Code is organised by feature (`pos/`, `tables/`, `customers/`), so things were easy to find.
- The tables backend came with real tests.

## The big lesson

Most bugs below only show **the second time** something happens: the second render, the second save, the hundredth order. The screen looked right the first time.

**Before you say "done", use your feature twice.** Type in the form while the app updates. Change a setting and go to the screen that uses it. Close and reopen. Add a lot of data.

---

## 1. An effect cleanup that ran on every render

**Seen by the user:** voice search stopped as soon as it started.

```tsx
// Before
const stopVoice = useCallback(() => { /* ... */ }, [ui])   // `ui` is a new object every render
useEffect(() => () => stopVoice(), [stopVoice])            // so this cleanup ran every render
```

```tsx
// After: cleanup only when leaving the page
useEffect(() => () => recognitionRef.current?.stop(), [])
```

**Why it was easy to miss:** the line reads like "stop voice when the page closes". And `useCallback` looks like it keeps the function the same, but it can't if a dependency changes every time.

**Rule:** an effect's cleanup runs **every time a dependency changes**, not only on close. Check what each dependency really is.

## 2. A dialog that stole the cursor

**Seen by the user:** typing in a table dialog could jump back to the first field.

```tsx
// Before
useEffect(() => {
  document.addEventListener('keydown', onKeyDown)
  firstField?.focus()
  return () => document.removeEventListener('keydown', onKeyDown)
}, [onClose])   // parent passes a new function each render, so focus() runs again
```

```tsx
// After
const close = useEffectEvent(() => onClose())   // always the latest, not a dependency
useEffect(() => { /* same body, calls close() */ }, [])
```

**Why it was easy to miss:** it only happens if the parent re-renders while you type.

**Rule:** if an effect needs the latest function but shouldn't restart because of it, use `useEffectEvent`.

## 3. Two copies of the same data

**Seen by the user:** a new tax rate was saved but the till kept using the old one until sign-in or restart.

The Settings page loaded its own copy. The rest of the app held another copy that was never told.

**Fix:** after saving, the page tells the owner of the shared copy: `onSaved(updated)`.

**Why it was easy to miss:** the Settings page itself showed the new value, so saving looked correct.

**Rule:** each piece of data has **one owner**. After changing it, ask: who else is showing this?

## 4. Side effects that can fail inside a state update

**Seen by the user:** adding product pictures could blank the whole app once browser storage filled up.

**Fix:** save to storage **first**, inside `try/catch`, and only then update state. Show the error message.

**Why it was easy to miss:** storage never fills up during normal testing.

**Rule:** state updater functions must only calculate the next state. Anything that can throw (storage, network) goes outside, with error handling.

## 5. A slow old answer overwriting a new one

If two loads run, the **older** one can finish **last** and show stale data.

```tsx
useEffect(() => {
  let active = true
  load(token).then((data) => { if (active) setData(data) })
  return () => { active = false }
}, [token])
```

**Why it was easy to miss:** on your machine, answers arrive in order.

**Rule:** every load that can run twice must ignore old answers. Handle the error case the same way.

## 6. Timers that never moved, and showed the wrong time

Elapsed time was calculated while drawing the screen, but nothing redrew it. It was also 5½ hours out, because the database stores UTC without saying so.

**Fix:** `useSyncExternalStore` to redraw each minute (`useMinuteTick.ts`), and read database times as UTC.

**Why it was easy to miss:** other clicks redraw the screen, so the timer seems to work.

**Rule:** if something changes by itself (time, network, window size), React has to **subscribe** to it. `useSyncExternalStore` does that. Always test dates with Sri Lanka time in mind.

## 7. State that didn't need to be state

```tsx
// Before: an extra render, and it can get out of step
const [loading, setLoading] = useState(true)
useEffect(() => { setSidebarExpanded(false) }, [locationKey])
```

```tsx
// After: work it out while rendering
const loading = loadedToken !== token
```

**Rule:** if a value can be calculated from other values, calculate it. Don't store it and don't sync it with `useEffect`.

## 8. `useCallback` everywhere

Many handlers in the POS page were wrapped in `useCallback`, but passed to ordinary elements, and their dependencies changed every render anyway. They did nothing, and one of them hid bug 1.

**Rule:** write a plain function first. Add `useMemo`, `useCallback` or `memo` only when you can say what it saves, and ideally after measuring. We measured the till: it responds in under 8 ms, so no `memo` was needed.

## 9. Hand-written busy and error states

Sign-in and checkout each managed `busy` and `error` by hand, passed down through props.

**Fix:** `useActionState` gives both, inside the dialog that needs them.

**Rule:** before writing your own pattern, check whether React 19 already has it: `useActionState`, `useTransition`, `useOptimistic`, `useDeferredValue`, `useEffectEvent`, `useSyncExternalStore`, `lazy`.

## 10. Code that gets slower as the business grows

```ts
// Before: for every customer, search every reservation
customers.map((c) => reservations.filter((r) => r.customerId === c.id))
```

```ts
// After: one pass to group them, then a direct lookup
const byCustomer = new Map()
for (const r of reservations) { /* add to byCustomer */ }
customers.map((c) => byCustomer.get(c.id))
```

The same happened in the backend: one database query per staff member, and the whole order history sent on every action.

**Why it was easy to miss:** with 10 test rows everything is instant.

**Rule:** no `find` or `filter` inside a loop, and no query inside a loop. Ask "what happens with a year of data?"

## 11. Repeated and dead code

- The same product filter was written twice (now `filterProducts.ts`).
- Device status was checked in two places, polling twice (now once, passed down).
- Eight near-identical permission lines (now one table, `GATES`).
- An unused component, and a large products backend that was never connected.
- Starter files from the React and Electron templates.

**Rule:** search before writing. Delete what nothing uses; git remembers it.

## 12. A broken build and ignored warnings

`main` did not build, there were 14 lint warnings, and one warning had been silenced with a comment.

**Why it was easy to miss:** `npm run dev` runs even when type checking fails.

**Rule:** a warning is the tool telling you about a bug early. Fix the cause. Never disable the rule.

---

## Check this before opening a pull request

- [ ] `npm run lint -- --deny-warnings`, `npx tsc -b` and `npm run electron:compile` pass
- [ ] The tests pass
- [ ] I used the feature **twice**, and typed while it was updating
- [ ] I changed data and checked every screen that shows it
- [ ] I tried the failure: no data, a lot of data, an error from the backend
- [ ] Every `useEffect` is really needed, and I checked each dependency
- [ ] No value is stored in state that could be calculated
- [ ] No `find`, `filter` or query inside a loop
- [ ] No copied code and nothing unused

## Good reading

- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
- [useEffectEvent](https://react.dev/reference/react/useEffectEvent), [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore), [useActionState](https://react.dev/reference/react/useActionState)

Questions or disagreement are welcome. Ask in your pull request.
