# B-068 `main.ts` can drop the `settings` field from the `renderScreens` options with the gate still green

Found during: T-075 (B-042 options-object conversion). Renumbered from the verifier's local B-065 on merge.
Risk: low-medium. After T-075 the call site is an object literal, so an optional field can be omitted without shifting anything. Removing `settings,` from `src/main.ts:155` leaves `scores`/`subScreen` and the callbacks intact; TypeScript accepts it because `settings` is still read at `src/main.ts:126` (`s.touch !== settings.touch`), so `noUnusedLocals` never fires. (Removing `scores,` or `subScreen,` *is* caught, by TS6133.)

Evidence: in a disposable worktree at `838f642`, deleting the single line `    settings,` from the `renderScreens(screensEl, { ... })` literal gave `Test Files 41 passed (41) / Tests 441 passed (441)`, `npm run typecheck` exit 0, `npm run build` exit 0. Runtime consequence: `renderScreens` falls back to `settings ?? DEFAULT_SETTINGS` (`src/ui/screens.ts:195,203`) and `renderSettings` assigns `refs.last = settings` (`src/ui/settings.ts:180`), so the parent Settings screen would display defaults and the next band/mute/touch change would commit a `DEFAULT_SETTINGS` copy over the stored values — the §13 "stored in localStorage" behavior silently reverts.

Direction: a `readFileSync("src/main.ts")` source-invariant test that the `renderScreens(screensEl, { ... })` literal still passes `settings,` (the same guard family as T-077). Do not boot `main.ts` in a test.
State: resolved (see docs/tasks/BACKLOG.md).
