# B-030 Settings band and "modes enabled" controls have no effect

Found during: post-T-045 review (2026-11-09).
Risk: high. Spec §11.2 and §13 make band and enabled modes parent-facing settings that must affect what the player can pick. The settings screen persists both (`src/storage.ts:84-114`), but the mode picker never reads them: `src/ui/mode-select.ts:122-123` hardcodes `mode: "multiples", band: "standard"`, and `renderModeSelect` (`:130-142`) takes no `Settings`. `src/main.ts:143` passes settings only into `renderScreens` for the title/settings path, so the mode-select screen still offers every mode and starts on Standard.

Evidence: browser check on 2026-11-09 — Settings → Band "Hard" + uncheck "Factors" → Back → Play. `localStorage["mathchomper.settings.v1"]` contained `{"band":"hard","modes":{"factors":false,...}}`, but mode select highlighted Multiples/Standard, offered Factors, and started Standard. This makes the §13 parent controls placebos.

Direction: pass `Settings` into the mode picker, default the selected band from `settings.band`, disable/hide modes whose `settings.modes[id]` is false, and define a fallback for the all-disabled case; add UI tests for both filtered and defaulted choices.
State: resolved (see docs/tasks/BACKLOG.md).
