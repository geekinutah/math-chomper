# B-056 `applyScale` is not re-run when the HUD appears, so the board is sized with `hudH = 0`

Found during: T-064
Risk: low
Evidence: `src/main.ts:165` toggles the HUD in `renderAll`, but `applyScale` (`src/main.ts:191-210`) is called only at module init (`:209`, initial phase `"title"` — `src/game/state.ts:80` — so the HUD is hidden and `hudH = 0`), on `resize` (`:210`), and when the touch setting changes (`:128`). Starting a run makes the HUD visible without rescaling: at 1200x620 the title-sized board is `computeScale(1200, 620 - 0 - 20) = 1` and 600 px tall, but with the ~33 px HUD the content is 633 px tall in a 620 px viewport, so the page overflows by 13 px (flex centring clips roughly 6.5 px at each end, and the bottom 13 px sits below the fold); the play-correct scale is `computeScale(1200, 567) = 0.945`. At 390x844 the board is width-limited (`scale = 0.40625`) so the audited phone case is unaffected, and at 740x390 the oversized board does not reach the d-pad horizontally.
Direction: call `applyScale()` at the end of `renderAll` after the HUD visibility toggle (or observe the HUD with a `ResizeObserver`) so the canvas is sized against the HUD that just appeared; if a regression test is wanted, extract the sizing arithmetic into a pure helper next to `computeScale`.
State: resolved (see docs/tasks/BACKLOG.md).
