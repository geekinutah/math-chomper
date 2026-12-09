# B-031 Mode select does not remember the last choice across reloads

Found during: post-T-045 review (2026-11-09).
Risk: medium. Spec §11.2 says mode select "Remembers last choice." The mode/band selection lives only in the `ModeSelectRefs` WeakMap (`src/ui/mode-select.ts:31-40, 119-126`), so it survives while the page is open but resets to Multiples/Standard on reload. Choosing a band or mode does not call `saveSettings`; `main.ts` only saves when the settings sub-screen calls `onSettingsChange`.

Evidence: `src/ui/mode-select.ts:122-123` initialises `mode: "multiples", band: "standard"`; no `storage` import exists in that module. `rg "saveSettings" src` finds only `src/main.ts:117` (settings screen). Browser check: start a Factors/Hard run, reload, reopen Play → Multiples/Standard are selected.

Direction: persist the last mode and band (either in the existing settings record or a dedicated `mathchomper.lastRun.v1` key) when a run starts, and seed the mode picker from it on boot.
State: resolved (see docs/tasks/BACKLOG.md).
