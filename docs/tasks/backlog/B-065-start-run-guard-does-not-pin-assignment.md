# B-065 The start-run save guard does not pin the assignment, so discarding the helper result keeps the gate green

Found during: T-077
Risk: low-medium. The guard added by T-077 pins the call order but not the `settings = ` receiver, so
`void settingsForRunStart(settings, mode, band);` (helper called, result thrown away) satisfies it.
`band`/`lastMode` then never land in `settings`, `saveSettings(settings)` writes the stale object, and
`src/ui/mode-select.ts:167` (`settings.lastMode`) shows the old choice after a reload — the exact B-063
symptom, still invisible to the gate. This is the same class of residue T-077 was opened to close.
Evidence: in the verifier's disposable worktree at `edfab9f`, replacing
`settings = settingsForRunStart(settings, mode, band);` (`src/main.ts:157`) with
`void settingsForRunStart(settings, mode, band);` left
`test/input/keyboard-wiring.test.ts` at `Test Files 1 passed (1) / Tests 12 passed (12)`.
The assertion at `test/input/keyboard-wiring.test.ts:136` is the contract's literal regex
`/settingsForRunStart\(settings,\s*mode,\s*band\);\s*saveSettings\(settings\);/`, which has no anchor
before the call.
Direction: widen the assertion to
`/settings\s*=\s*settingsForRunStart\(settings,\s*mode,\s*band\);\s*saveSettings\(settings\);/`
(or assert `"settings = settingsForRunStart(settings, mode, band);"` is in the source first), so a
dropped assignment fails in the same place a dropped call or reorder already does.
State: resolved (see docs/tasks/BACKLOG.md).
