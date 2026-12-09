# B-064 The `main.ts` invariant guard misses a duplicated `attachKeyboard` call

Found during: T-071
Risk: med (the same user-visible symptom as B-061 returns — a second dispatch in the same keydown turns a Space clear into an instant `next-level` — while the gate stays green)
Evidence: In a disposable worktree at `2eca7f6` a second identical `attachKeyboard(dispatch, () => state.phase);` was added at `src/main.ts:177-178`. `npx vitest run test/input/keyboard-wiring.test.ts` reported `Test Files 1 passed (1) / Tests 10 passed (10)`. The four source assertions at `test/input/keyboard-wiring.test.ts:115-129` still hold: no `onAdvanceKey`, no `next-level`, the `addEventListener("keydown"` count in `main.ts` is still 1 (the audio unlock at `src/main.ts:70`), and `attachKeyboard(dispatch` is still present. Two handlers means every keydown dispatches twice; the second handler reads the phase after the first dispatch and, on a clearing eat, sees `level-clear` and dispatches `next-level`, so the card is skipped again.
Direction: Pin the number of `attachKeyboard(` call sites in `main.ts` to exactly one in the T-071 guard (or expose a bootable wiring seam so the count is behavioral), and add the same assertion for `attachTouch` once that path is guarded.
State: resolved (see docs/tasks/BACKLOG.md).
