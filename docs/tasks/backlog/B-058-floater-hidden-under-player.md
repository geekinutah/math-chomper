# B-058 Floating score is drawn under the player in the player's own green

Found during: phase-6 critic (2026-12-03).
Risk: low (visual feedback only). §3/§10 require a floating `+10`/`+15` on a correct eat. `drawFloater` paints at the eaten-cell centre, which is also the player's cell, in `#3ddc6e` — the same colour as the `drawPlayer` circle (radius 30). The text is camouflaged inside the sprite for most of its 600 ms life; the critic saw no floater in three captures.

Evidence: `src/render/canvas.ts` (`drawFloater` position/colour), `src/render/sprites.ts:5-18` (`PLAYER_GREEN = "#3ddc6e"`, radius `cellSize * 0.3`); critic play log 2026-12-03.
Direction: resolved by T-067 — the floater now uses the board text colour (`TEXT` = `#f4f1e8`) and a render assertion pins the colour so it cannot regress to the player green. A further rise above the sprite would be cosmetic, not required.
State: resolved (see docs/tasks/BACKLOG.md).
