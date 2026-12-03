# T-055: Mode Select Remembers the Last Choice (B-031)

Phase: 6 (remediation)
Depends on: T-047 (merged — the picker already takes `Settings`), T-051 (merged — `main.ts` free). File-disjoint from T-050 (`src/game/*`, `test/test-helpers.ts`) and T-056 (`src/ui/screens.ts`).
Round: 1
Source: B-031 (backlog, post-T-045 review). §11.2: "Mode select. Five modes + Challenge. Band picker ... **Remembers last choice.**" Today the choice lives only in the `WeakMap` refs and resets to Multiples/Standard on reload.

## Why (the gap)

`src/ui/mode-select.ts` seeds from `settings.band` and the first enabled mode (T-047), and `main.ts` saves settings only from the settings sub-screen. Starting a run with Factors/Hard does not persist either choice, so a reload presents Multiples/Standard again.

## Required behavior

1. `Settings` (in `src/storage.ts`) gains a required `lastMode: GameMode`.
   - `defaultSettings()` adds `lastMode: "multiples"`.
   - `loadSettings` accepts `obj.lastMode` only when `isGameMode` is true; otherwise it uses the default. Legacy payloads without the field load as `"multiples"`.
   - `DEFAULT_SETTINGS` keeps the same shape.
2. `src/ui/mode-select.ts`: the initial selected mode is `settings.lastMode` **when that mode is enabled**, otherwise the first enabled mode. On a render where the settings object identity changed (`refs.settings !== settings`, the T-047 rule), re-seed the selected mode the same way; a same-object re-render keeps the player's current selection.
3. `src/main.ts`: when a run starts (the `onModeSelect` callback passed to `renderScreens`), persist the chosen mode and band **before** dispatching `start`:
   ```ts
   settings = { ...settings, band, lastMode: mode };
   saveSettings(settings);
   ```
   Then `subScreen = "none"; dispatch({ type: "start", mode, band }); renderAll(state);` as today. Do not save from anywhere else.
4. Nothing else changes: the band still comes from `settings.band` (T-047), the enabled-mode filter and all-disabled fail-open still apply, and the settings sub-screen's own persistence is untouched.

## Files (change only these)

- `src/storage.ts`
- `src/ui/mode-select.ts`
- `src/main.ts`
- `test/storage.test.ts`
- `test/ui/mode-select.test.ts`
- `test/ui/settings.test.ts`

The three test files are in scope only to add `lastMode` to their `Settings` object literals (required field) and to add the tests below; do not change their existing assertions.

Do not edit `src/ui/screens.ts` (T-056), `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to write

### `test/storage.test.ts`
1. **Defaults include `lastMode: "multiples"`.** Extend the existing `DEFAULT_SETTINGS` equality test.
2. **Round-trip.** `saveSettings({ ...DEFAULT_SETTINGS, band: "hard", lastMode: "factors" })` then `loadSettings()` equals it.
3. **Invalid `lastMode` is ignored.** Write `{"lastMode":"bogus"}` (plus a valid band) to the settings key; `loadSettings().lastMode === "multiples"`.
4. **Legacy payload without `lastMode`.** Write a valid pre-B-031 payload (band/modes/mute/touch only); `loadSettings().lastMode === "multiples"` and the other fields survive.

### `test/ui/mode-select.test.ts`
5. **`lastMode` is the initial pick.** `makeSettings({ lastMode: "factors" })`; click Play with no mode tap; expect `onSelect("factors", "standard")`.
6. **A disabled `lastMode` falls back.** `makeSettings({ lastMode: "factors", modes: { ...allOn, factors: false } })`; Play → `onSelect("multiples", "standard")`.
7. **A changed settings object re-seeds from `lastMode`.** Render with `makeSettings({ lastMode: "multiples" })`, click "Primes", render again with a **new** object `makeSettings({ lastMode: "factors" })`, Play → `"factors"` (the new settings win).
8. **A same-object re-render keeps the tap.** Render once, click "Primes", re-render the same object, Play → `"primes"` (regression for T-047's rule).

### `test/ui/settings.test.ts`
9. No new behavior test: only add `lastMode: "multiples"` to the `Settings` literal so it compiles, and keep every existing assertion. (The settings screen does not edit `lastMode`.)

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Rebase onto current `origin/main` (367 at claim time); expect that baseline + your new tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only origin/main` | Only the six files above. |
| 5 | `grep -n "saveSettings" src/main.ts` | Still exactly two call sites: the existing `onSettingsChange` and the new start-run save. No other save. |
| 6 | `wc -l src/storage.ts src/ui/mode-select.ts src/main.ts` | All under 250. |

## Red evidence to capture

Write tests 2 and 5 first. Against the unmodified code test 2 fails (the saved object has no `lastMode`, or `loadSettings` drops it) and test 5 fails (`onSelect` receives `"multiples"`, not `"factors"`). Paste the trimmed failures, then the pass.

## Edges

- A corrupt/absent `lastMode` must never crash `loadSettings`.
- `lastMode` must never bypass the enabled-mode filter or the all-disabled fail-open.
- The save happens once per run start, not per frame.
- No `any`, named exports only.

## Out of scope

The score card (T-056), the settings sub-screen's UI (it does not expose `lastMode`), the enemy-cleared-level pause, and every other backlog item.
