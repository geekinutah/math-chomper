# B-032 Canvas never scales below 960 px, so the board is clipped on phones

Found during: post-T-045 review (2026-11-09).
Risk: high. Spec §6 requires touch to work on a phone and §12 requires the 960×600 canvas to be scaled to fit the window; phase 6 in §16 repeats "integer scaling". `applyScale` (`src/main.ts:173-187`) computes `Math.max(1, Math.min(Math.floor(availW / 960), Math.floor(availBoardH / 600)))`, so every viewport under 960 px clamps to scale 1 and keeps a 960 px-wide canvas.

Evidence: Playwright at 390×844 on 2026-11-09 reported `canvasRect = [960, 600]`, `innerWidth = 390`, `bodyScrollWidth = 675`; the screenshot showed the board clipped on both sides and the level/score/lives HUD off-screen. Touch controls appeared but the playfield was unusable. `agents/critic.md` explicitly lists a viewport under 800 px as a phase-6 play check.

Direction: make the game fit below 960 px (fractional CSS scale, `max-width: 100%` with preserved aspect ratio, or a second small-screen layout), and add a check that the board plus HUD fits at 390 px without horizontal scrolling.
State: resolved (see docs/tasks/BACKLOG.md).
