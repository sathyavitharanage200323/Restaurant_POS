# Rules

Mandatory for all work in this repository.

## Offline first

- The till must work fully without an internet connection. No screen, sale or sign-in may wait on the network.
- Write to the local database first; the cloud is synced from it in the background.
- Syncing must not interrupt the user, and must be safe to retry: the same record sent twice is stored once.

## Builds: from `main` only

- Run builds (`npm run build`, `npm run electron:build`) from `main`, after `git switch main && git pull --ff-only`. Never ship or hand over a build made from another branch.
- On a feature branch, check types with `npx tsc -b` and `npm run electron:compile` instead.
- `main` must always build: after merging, run both builds and the tests there.

## Lint: zero errors, zero warnings

- Before calling any task done, run `npm run lint -- --deny-warnings`. It must exit 0.
- Fix the cause. Do not silence it with disable comments or by turning rules off in `.oxlintrc.json`.

## Implementation: the best way, not the habitual one

- Before building a feature, check for a better fit than the traditional pattern: something already in this codebase, then a built-in React 19 or platform feature, then an installed dependency.
- Hooks: derive during render instead of syncing with `useEffect`; consider `useSyncExternalStore` (browser or external stores), `useActionState` / `useTransition` (pending and error state), `useOptimistic`, `useDeferredValue` and `useEffectEvent` before hand-rolling the same thing.
- "Best" means correct, simplest and fastest. Do not add a hook or abstraction that buys nothing.

## Algorithms: best Big-O

- Use the method with the best time complexity for the job, then the best space complexity.
- Build a `Map` or `Set` for repeated lookups; no `find` / `includes` inside a loop.
- Let SQLite filter, join, sort and aggregate, with an index for the columns used. No query inside a loop.
- When two options have the same Big-O, take the simpler one.

## Code search: graphify and semble, not grep

- Do not use `grep`, `rg` or shell text scraping to search the code.
- Relationships (what calls what, how a flow works): `graphify query "<question>"`, `graphify path "<A>" "<B>"`, `graphify explain "<name>"`.
- Finding an implementation: the semble `search` and `find_related` tools, or `semble search "<query>" .`.
- Fall back to `grep` only when both fail to answer, and say so.
- After changing code, run `graphify update .` so the graph stays current.
