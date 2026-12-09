# T-072: Start-Run Settings Helper, Tested (B-051)

Phase: 6 (remediation — v1 closeout)
Depends on: T-055 (merged; `Settings.lastMode` and the picker read it) and T-047 (merged; band/mode filtering). File-disjoint from T-070 and T-071 (`main.ts` is free; T-071 is test-only and does not edit it).
Round: 1
Source: B-051 (verifier finding on T-055). The only thing that makes "Remembers last choice" survive a reload is three inline lines in `src/main.ts:155-158`: `settings = { ...settings, band, lastMode: mode }; saveSettings(settings);`. Deleting `lastMode: mode` (or the save) from that callback leaves `npm test` at 374 passing and `tsc` at 0, because `main.ts` cannot be imported by a test.

## Why (the gap)

The persistence rule owns a pure data transform (`band` + `lastMode`) and a save call, but both live in an unimportable bootstrap. Moving the transform into a named module function gives the gate something real to test; `main.ts` keeps only the assignment and the save.

## Required behavior

1. New module `src/settings-run.ts` exports exactly:

```ts
export function settingsForRunStart(settings: Settings, mode: GameMode, band: BandName): Settings;
```

   It returns a **new** object with `band` and `lastMode` set from the arguments and every other field (`modes`, `mute`, `touch`) preserved exactly. It must not mutate the input. Type-only imports; no runtime dependency on `main.ts`.

2. `src/main.ts` uses it in the mode-select start callback:

```ts
settings = settingsForRunStart(settings, mode, band);
saveSettings(settings);
```

   No other behavior changes: `subScreen = "none"`, `dispatch({ type: "start", mode, band })`, and `renderAll(state)` stay in the same order.
3. A test proves the transform and the persistence round trip through `saveSettings`/`loadSettings`.

## Files (change only these)

- `src/settings-run.ts` (new)
- `src/main.ts` (the three inline lines only)
- `test/settings-run.test.ts` (new)

Do **not** touch `src/storage.ts`, `src/ui/mode-select.ts`, `src/game/*`, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to write (`test/settings-run.test.ts`)

Use a fixture with values distinct from the defaults so a dropped field is visible, e.g.:

```ts
const base: Settings = {
  band: "easy",
  modes: { multiples: true, factors: false, primes: false, equality: true, inequality: false, challenge: false },
  mute: true,
  touch: "always",
  lastMode: "primes",
};
```

1. **Sets both fields for several picks.** `settingsForRunStart(base, "challenge", "hard")` → `band === "hard"`, `lastMode === "challenge"`. Repeat for `("factors", "easy")` and `("equality", "standard")`.
2. **Preserves the parent settings.** For each result: `modes` deep-equals `base.modes`, `mute` and `touch` match. Changing the result's `mute`/`touch` must not change `base` (or assert `base` deep-equals a frozen copy after the calls).
3. **Returns a new object and does not mutate the input.** `result !== base`; `base` still has `band: "easy"`, `lastMode: "primes"` after the call.
4. **Round-trips through storage.** Install a localStorage mock (copy the `store` / `installStorage` pattern from `test/storage.test.ts`), call `saveSettings(settingsForRunStart(base, "inequality", "hard"))`, then `loadSettings()` and expect `band === "hard"`, `lastMode === "inequality"`, and the other fields unchanged. This is the B-051 symptom end to end: pick a mode, save, reload.
5. **Pure function.** Two calls with the same arguments produce deep-equal results and neither call changes the other's argument.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 421; expect 421 + your tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/settings-run.ts`, `src/main.ts`, `test/settings-run.test.ts`. |
| 5 | `rg -n "settingsForRunStart" src/main.ts` | Shows the assignment; the next line is `saveSettings(settings);`. |
| 6 | `rg -n "lastMode: mode" src/main.ts` | No match (the inline literal is gone). |
| 7 | `wc -l src/settings-run.ts src/main.ts test/settings-run.test.ts` | Every file under 250. |

## Red evidence to capture

Write test 4 first. On the base branch `src/settings-run.ts` does not exist, so the import fails — paste that trimmed failure as the red, then add the module and paste the pass. For a mutation-flavored red, after the module exists temporarily remove `lastMode: mode` from the return and show test 4 fails (`loadSettings().lastMode` reverts to the stored value), then restore it. Do not commit the mutation.

## Edges

- `GameMode` includes `"challenge"`; the helper must not special-case it.
- The returned `modes` object may be shared by reference with the input (the existing `main.ts` spread shares it); do not deep-clone unless a test needs it. Do not mutate it.
- No `any`, no non-null assertions, named exports only.

## Out of scope

The settings screen UI, band/mode filtering in `renderModeSelect` (T-047), the `Settings` type, storage schema/versioning, and any spec or ledger edit. A broader `main.ts` wiring test is T-071's source guard, not this contract.
