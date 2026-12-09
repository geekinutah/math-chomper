# B-071 The `renderScreens` `settings` guard is positional, not structural: it passes a dropped field and fails valid code once the literal is reordered

Found during: T-078 (verifier, round 1). Renumbered from the verifier's local B-071 on merge (T-074's verifier also used B-071; that one is B-072).

Risk: low-medium. The T-078 guard at `test/input/keyboard-wiring.test.ts:140-142` is
`/renderScreens\(screensEl,\s*\{[^}]*?\bsettings,/`. `[^}]*?` stops at the first `}`, which is not
the end of the options literal: it is the end of the first brace-bodied callback. Two consequences, both reproduced:
- False negative. If a callback before the field is written without a block body, the window reaches
  into the next callback and is satisfied by `settingsForRunStart(settings, mode, band)` — the
  B-068 bug (optional field dropped, `renderScreens` falls back to `DEFAULT_SETTINGS`) ships with the
  gate green.
- False positive. If the literal is reordered so a brace-bodied callback precedes `settings,`, the
  guard fails while the code is correct and the shipped field is present.

Evidence: disposable worktree at `0da7248`, `npm install`, then in `src/main.ts`:
1. Delete `    settings,` (`src/main.ts:155`) and write the preceding handler as
   `onOpenSubScreen: (ss: SubScreen) => (subScreen = ss, renderAll(state)),` (no block body).
   `npm run typecheck` exit 0; `npx vitest run test/input/keyboard-wiring.test.ts` → `Test Files 1 passed (1) / Tests 12 passed (12)`, vitest exit 0. The guard matched `(settings,` inside
   `settings = settingsForRunStart(settings, mode, band);` at `src/main.ts:158`.
2. Keep `settings,` but move it after the brace-bodied `onOpenSubScreen` handler.
   `npx vitest run test/input/keyboard-wiring.test.ts` → 1 failed, 11 passed, vitest exit 1:
   `AssertionError: renderScreens must still receive settings (B-068)`.
The unmodified single-line deletion (`settings,` removed, layout unchanged) is still caught: 1 failed,
11 passed, typecheck 0. That is why T-078 passes; the guard is decisive only for today's formatting.

Direction: bracket the literal instead of trusting the first `}`. Slice `src/main.ts` from
`renderScreens(screensEl, {` and walk the braces to depth 0, then assert `settings,` appears at depth 1
(a ~6-line helper in the test file, no new module). The sturdier alternative is behavioral: call
`renderScreens(screensEl, { state, onAction })` with `settings` omitted and assert the settings screen
renders the stored value rather than the default — that imports `@/ui/screens`, never boots `main.ts`,
and tests the consequence instead of the text.

State: open
