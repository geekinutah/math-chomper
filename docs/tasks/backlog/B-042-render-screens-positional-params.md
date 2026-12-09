# B-042 `renderScreens` takes ten positional parameters

Found during: post-T-045 review (2026-11-09).
Risk: low. `src/ui/screens.ts:159-171` declares ten parameters, several optional and same-shaped (`scores`, `settings`, `onOpenSubScreen`, `onModeSelect`, `onSettingsChange`, `onResetScores`, `onScoreSave`). `src/main.ts:138-148` passes them positionally, so adding or reordering one is easy to mis-wire and hard to read. The file is 249 lines, one edit away from the 250-line rule.

Evidence: `src/ui/screens.ts:159-171`; call site `src/main.ts:138-148` includes consecutive callback arguments with no names. Existing UI tests call the function with blank `undefined` placeholders (`test/ui/screens.test.ts:40,58`), which is the symptom.

Direction: replace the positional list with a single options object (`{ state, onAction, subScreen, settings, ... }`), update the call site and UI tests, and keep the file under the limit.
State: resolved (see docs/tasks/BACKLOG.md).
