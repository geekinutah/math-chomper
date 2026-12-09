# T-078: Close the Remaining `main.ts` Wiring-Guard Gaps (B-065, B-068)

Phase: 6 (v1 closeout wave 2 — test-only)
Depends on: T-077 (merged; the `main.ts` guard block exists) and T-075 (merged; the `renderScreens` options literal). File-disjoint from T-074 (`state.ts` + new test).
Round: 1
Source: **B-065** (verifier on T-077): the start-run regex pins the call and the save but not the `settings = ` receiver, so `void settingsForRunStart(settings, mode, band);` passes all 12 tests. **B-068** (verifier on T-075): deleting the single `settings,` field from the `renderScreens(screensEl, { ... })` literal leaves 441 tests green and typecheck 0, so the Settings screen would show (and then save) `DEFAULT_SETTINGS` over the stored parent settings.

## Required behavior

Two assertions added/tightened in the existing `src/main.ts` source-invariant block of `test/input/keyboard-wiring.test.ts`. No `src/` change, no new test file.

1. **Pin the assignment (B-065).** Widen the existing start-run assertion from
   `/settingsForRunStart\(settings,\s*mode,\s*band\);\s*saveSettings\(settings\);/`
   to
   `/settings\s*=\s*settingsForRunStart\(settings,\s*mode,\s*band\);\s*saveSettings\(settings\);/`.
2. **Pin the `settings` option (B-068).** Add an assertion that the `renderScreens` call still receives `settings`:
   `expect(source).toMatch(/renderScreens\(screensEl,\s*\{[^}]*?\bsettings,/);`
   The `[^}]*?` window stops at the first `}` anywhere inside the literal (not at the literal's end), so it is decisive only while `settings,` precedes the first brace-bodied callback. The guard is positional; see B-071 for the structural fix. `state`, `onAction`, and `subScreen` are already required/positional by the type or caught by `noUnusedLocals`; this closes the one optional field TypeScript cannot catch.

Keep every other test and assertion unchanged. Name the new assertion so a failure names the dropped field.

## Files (change only this)

- `test/input/keyboard-wiring.test.ts`

`git diff --name-only -- src/` must be empty. Do not edit `src/main.ts` or any other file.

## Red evidence

Produce both reds by mutation in your worktree, then revert (`git checkout -- src/main.ts`):

- **B-065:** replace `settings = settingsForRunStart(settings, mode, band);` with `void settingsForRunStart(settings, mode, band);`; the tightened regex must fail (the old one accepted it). Paste the failure.
- **B-068:** delete the `settings,` line from the `renderScreens` options literal; the new assertion must fail while `npm run typecheck` stays green (paste both). This proves the guard catches what the type system cannot.

Confirm `git diff --name-only -- src/` is empty before the final gate.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass, 448 tests (no new tests beyond the two assertions; the fork point is 42 files / 448 tests). |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `test/input/keyboard-wiring.test.ts`. |
| 5 | `git diff --name-only -- src/` | Empty. |
| 6 | `rg -n "settings.*settingsForRunStart" test/input/keyboard-wiring.test.ts` | The tightened regex (with `settings\s*=\s*`) is present. |
| 7 | `rg -n "renderScreens.*screensEl" test/input/keyboard-wiring.test.ts` | The `settings,` field guard is present. |
| 8 | `wc -l test/input/keyboard-wiring.test.ts` | Under 250. |

## Edges

- This is a deliberate source guard (main.ts cannot be imported without booting the DOM/audio/loop); keep the assertions readable with a comment naming B-065/B-068.
- Do not broaden the guard to `attachTouch`.
- No `any`; no `src/` change.

## Out of scope

Any `src/` refactor, T-074, B-066/B-067, and every other backlog item.
