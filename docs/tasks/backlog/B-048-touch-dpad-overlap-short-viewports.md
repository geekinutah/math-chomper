# B-048 Touch d-pad overlays the board on short/landscape phone viewports

Found during: T-051
Risk: med
Evidence: `src/input/touch.css:15-20` positions `.mc-dpad` `position: fixed; bottom: 16px` inside a `pointer-events: none` full-viewport layer, so it reserves no layout height. `src/input/touch.ts:37` shows it under 800 px wide (auto mode). `src/main.ts:178-179` reserves only the HUD height plus 20 px (`availBoardH = availH - hudH - 20`), so after T-051 the board fills the remaining height and the d-pad sits on top of it. Static example at 740×390: scale = min(740/960, (390-40-20)/600) = 0.55, board 528×330 at y≈60..390; the d-pad occupies y≈194..374, x≈16..196 — the bottom-left of the playfield is covered by controls while a game is in progress. Not a regression from T-051 (the old clamp clipped more), and T-051's contract explicitly leaves "the touch d-pad layout" out of scope.
Direction: when touch controls are visible, subtract the d-pad/eat-button band (or a fixed reserved height) from `availBoardH` in `applyScale`, or anchor the board above the fixed controls; confirm in the phase-6 critic's browser pass.
State: resolved (see docs/tasks/BACKLOG.md).
