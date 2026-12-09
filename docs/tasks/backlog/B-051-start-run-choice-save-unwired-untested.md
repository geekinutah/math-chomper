# B-051 The start-run `lastMode`/band save in `main.ts` is untested

Found during: T-055 (verification, round 1).

Risk: low. T-055 required the `onModeSelect` callback in `src/main.ts` to persist the chosen mode and band before dispatching `start` (`src/main.ts:146-147`). That is the only thing that makes "Remembers last choice" (§11.2) survive the next launch: `renderModeSelect` reads `settings.lastMode`, and `loadSettings`/`saveSettings` are tested, but the three lines that mutate and save the settings object on Play are reached only through `renderScreens` inside a callback that no test can import — `src/main.ts` opens the DOM, audio, and the loop on import, so nothing under `test/` imports it. Deleting `lastMode: mode` from the start-run payload, or the whole `saveSettings(settings)` line, leaves `npm test`, `npm run typecheck`, and `npm run build` all green while the picker reverts to the default on reload. T-055 never asked for a test of this wiring, so it does not contradict that contract — it is the same presentation-wiring gap as B-047 (compare B-025 and B-028).

Evidence: `src/main.ts:145-151`; mutation `settings = { ...settings, band };` (drop `lastMode`) on candidate `47bb783` leaves `npm test` at 374 passing and `npm run typecheck` exit 0; `rg -ln "main" test/` returns no matches.

Direction: pull the "play with the current pick" step into a pure helper, e.g. `settingsAfterRunStart(settings, mode, band): Settings` in its own module next to the storage helpers, unit-test that it sets both fields and leaves `modes`/`mute`/`touch` alone, and have `main.ts` assign and save the returned object. If a broader fix for B-047 lands (a pure function extracted from `main.ts`'s transition handling), consider one `main.ts` wiring module rather than a second one-off.
State: resolved (see docs/tasks/BACKLOG.md).
