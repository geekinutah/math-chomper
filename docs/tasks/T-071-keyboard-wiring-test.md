# T-071: Behavioral Test for the Keyboard Wiring (B-062)

Phase: 6 (remediation — v1 closeout)
Depends on: T-069 (merged; `keyAction` + `attachKeyboard` are the single dispatch path). File-disjoint from T-070 and T-072 (this contract changes **no** `src/` file).
Round: 1
Source: B-062 (verifier finding on T-069). `test/input/keyboard.test.ts` imports only the pure `keyAction`. Nothing exercises `attachKeyboard`, and nothing pins that `src/main.ts` has only one keydown path. Restoring the exact `onAdvanceKey` block T-069 deleted left `npm test` at 421 passing and `tsc` at 0 — the play-level bug would return invisibly.

## Why (the gap)

T-069 fixed a duplicated keydown path, but the suite only guards the pure mapping. The wiring (`attachKeyboard`, one phase read per keydown) and the `main.ts` invariant (no second dispatching listener) are covered by manual greps in acceptance tables, not by the gate. A future edit can re-add a second window listener and every test still passes.

## Required behavior

Add one new jsdom test file that drives the **real** `attachKeyboard` through real `KeyboardEvent`s, plus a small source-invariant guard for `src/main.ts`. No source file changes.

## Files (change only this)

- `test/input/keyboard-wiring.test.ts` (new)

Do **not** edit `src/input/keyboard.ts`, `src/main.ts`, any other test file, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`. `git diff --name-only -- src/` must be empty.

## Tests to write (`test/input/keyboard-wiring.test.ts`)

Start the file with `// @vitest-environment jsdom`. Import `{ afterEach, describe, expect, it }` from `vitest`, `{ attachKeyboard }` from `@/input/keyboard`, and `type Action, type Phase` from `@/game/state`. Import `readFileSync` from `node:fs` for the guard.

Set up a fresh harness per test: a mutable `phase: Phase`, an `actions: Action[]` array, `const detach = attachKeyboard((a) => actions.push(a), () => phase)`. Always call `detach()` in `afterEach` so listeners do not leak between tests. Fire events with `window.dispatchEvent(new KeyboardEvent("keydown", { key, cancelable: true }))`.

1. **One keydown, one action.** `phase = "playing"`; dispatch `" "`. Expect `actions` equals `[{ type: "eat" }]`.
2. **A dispatch that changes the phase cannot produce a second action.** `phase = "playing"`; the dispatch callback sets `phase = "level-clear"` after recording the action (mirroring the T-069 bug: the eat clears the level synchronously). Dispatch `" "` once. Expect exactly one recorded action, `{ type: "eat" }` — never a following `next-level`.
3. **Moves dispatch only while playing.** `phase = "playing"`; `ArrowLeft` → `{ type: "move", dir: "left" }`; set `phase = "level-clear"`; `ArrowRight` → no new action.
4. **Repeat is ignored for Escape.** `phase = "playing"`; dispatch `Escape` with `repeat: true`. Expect zero actions. Dispatch a non-repeat `Escape`; expect one `{ type: "pause" }`.
5. **Detach removes the listener.** Call `detach()`; dispatch `" "`; expect zero actions.
6. **preventDefault matches the mapping.** With `phase = "playing"`, a `" "` event is `defaultPrevented`; with `phase = "game-over"`, `"r"` is `defaultPrevented`; with `phase = "playing"`, `"r"` is not. (`KeyboardEvent` needs `cancelable: true`.)
7. **`src/main.ts` has exactly one keydown path.** Read `src/main.ts` with `readFileSync` (cwd is the worktree root). Assert:
   - it does **not** contain `onAdvanceKey`;
   - it does **not** dispatch `next-level` (no `"next-level"` string);
   - `src.match(/addEventListener\("keydown"/g)?.length === 1` (only the audio unlock);
   - it contains `attachKeyboard(dispatch`.
   This is the regression T-069 fixed and B-062 recorded; it is intentionally a source invariant because `main.ts` opens the DOM, audio, and the loop on import and cannot be imported by a unit test.

Mutations the tests must catch: re-adding the deleted `onAdvanceKey` block (or any second `window.addEventListener("keydown", …)` in `main.ts`) fails test 7; making `attachKeyboard` read the phase again after dispatch and dispatch a second action fails test 2; deleting `detach()`'s `removeEventListener` fails test 5.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 421; expect 421 + your tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `test/input/keyboard-wiring.test.ts`. |
| 5 | `git diff --name-only -- src/` | Empty. |
| 6 | `wc -l test/input/keyboard-wiring.test.ts` | Under 250. |
| 7 | `rg -n "onAdvanceKey" src/` | No match. |

## Red evidence to capture

This contract adds coverage for working code, so there is no natural red on the base branch. Produce the red by mutation in your worktree, then **revert it before committing**:

1. Re-add the exact T-069 block to `src/main.ts` after the `attachKeyboard(...)` call: an `onAdvanceKey` function that dispatches `{ type: "next-level" }` on Space/Enter in `level-clear`, plus `window.addEventListener("keydown", onAdvanceKey)`.
2. Run `npx vitest run test/input/keyboard-wiring.test.ts`; paste the failing assertion (test 7).
3. Revert `src/main.ts` (`git checkout -- src/main.ts`) and paste the passing run.

Do not commit the mutation. Do not invent output.

## Edges

- No `any`; named exports are not required for a test-only file.
- Keep the guard's assertions readable and named in the test title; it is a deliberate source check, not a substitute for behavior tests.
- Do not add a `main.ts` import or a jsdom harness that boots the app.

## Out of scope

Any `src/` change, a `main.ts` refactor, B-051 (T-072), B-057 (T-070), touch wiring, and any spec or ledger edit.
