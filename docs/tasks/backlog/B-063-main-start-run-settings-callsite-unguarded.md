# B-063 `main.ts` can stop calling `settingsForRunStart` (or stop saving) with the gate still green

Found during: T-072
Risk: low-medium. T-072 moved the transform into a tested module, but the call site is still the only thing that makes "Remembers last choice" (§11.2) survive a reload, and nothing under `test/` exercises it. Deleting both callback lines reintroduces the exact B-051 symptom — pick a mode, reload, the picker reverts — while `npm test` stays at 426 passing and `tsc` exits 0. T-072's contract scoped a broader `main.ts` guard out ("T-071's source guard"), but T-071's guard only counts `keydown` listeners, so this line is uncovered.
Evidence: in a disposable worktree at `0450984`, replacing `settings = settingsForRunStart(settings, mode, band); saveSettings(settings);` (`src/main.ts:157-158`) with no-op statements left `Test Files 39 passed (39) / Tests 426 passed (426)` and `npm run typecheck` exit 0. The only protection is acceptance grep row 5 (`rg -n "settingsForRunStart" src/main.ts`), which is not part of the gate.
Direction: a T-071-style source-invariant test (`readFileSync("src/main.ts")`) asserting the mode-select start callback contains the helper call immediately followed by `saveSettings(settings);`, or extract the callback body into a small module function and unit-test it. Do not boot `main.ts` in a test.
State: open
