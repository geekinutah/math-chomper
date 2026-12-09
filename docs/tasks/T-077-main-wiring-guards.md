# T-077: Close the Two `main.ts` Wiring-Guard Gaps (B-063, B-064)

Phase: 6 (v1 closeout wave 2 — test-only)
Depends on: T-071 (merged; `test/input/keyboard-wiring.test.ts` exists, 130 lines) and T-072 (merged; `settingsForRunStart` call in `main.ts`). File-disjoint from T-073/T-074/T-075/T-076.
Round: 1
Source: both gaps were filed by the wave-1 verifiers. **B-064**: adding a second `attachKeyboard(dispatch, () => state.phase);` to `src/main.ts` leaves all 10 wiring tests green — the exact B-061 symptom returns invisibly. **B-063**: replacing `settings = settingsForRunStart(settings, mode, band); saveSettings(settings);` (`src/main.ts:157-158`) with no-ops leaves 440 tests green and the picker reverts after a reload.

## Required behavior

Extend the existing source-invariant block in `test/input/keyboard-wiring.test.ts`. No `src/` change, no new file.

Add two assertions to the `src/main.ts` guard:

1. **Exactly one keyboard install.** `src.match(/attachKeyboard\(/g)?.length === 1`. (Today `main.ts` calls it once; the four existing source assertions do not pin the count.)
2. **The start-run save is wired.** A regex over `src/main.ts` must find the helper call followed by the save, allowing indentation/whitespace:
   `/settingsForRunStart\(settings,\s*mode,\s*band\);\s*saveSettings\(settings\);/` — i.e. the assignment `settings = settingsForRunStart(settings, mode, band);` and the very next statement `saveSettings(settings);`. Fails if either half is dropped or reordered.

Name the assertions so a failure says which invariant broke. Keep the existing seven tests and four source assertions unchanged.

## Files (change only this)

- `test/input/keyboard-wiring.test.ts`

`git diff --name-only -- src/` must be empty. Do not edit `src/main.ts`, other tests, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to add

- `registers exactly one attachKeyboard call in main.ts` — count assertion above.
- `saves the start-run band and lastMode through settingsForRunStart` — regex assertion above.

Both live in the existing `src/main.ts …` describe block; keep the file under 250 lines (it is 130).

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 440; expect 440 + 2. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `test/input/keyboard-wiring.test.ts`. |
| 5 | `git diff --name-only -- src/` | Empty. |
| 6 | `wc -l test/input/keyboard-wiring.test.ts` | Under 250. |

## Red evidence

Produce both reds by mutation in your worktree, then revert before committing:

- **B-064:** add a second `attachKeyboard(dispatch, () => state.phase);` after the first in `src/main.ts`; `npx vitest run test/input/keyboard-wiring.test.ts` must fail the count assertion (paste it), then `git checkout -- src/main.ts`.
- **B-063:** replace lines 157-158 with `void settings;`; the save-guard test must fail (paste it), then revert.

Confirm `git diff --name-only -- src/` is empty before the final gate.

## Edges

- The guard is intentionally a source check (the file cannot be imported without booting the DOM/audio/loop); keep the assertion messages explicit.
- Do not broaden it to `attachTouch` (that path has no behavioral guard yet; out of scope).
- No `any`; no `src/` change.

## Out of scope

Any `src/` refactor, a bootable `main.ts` seam, `attachTouch` wiring, and every other backlog item.
