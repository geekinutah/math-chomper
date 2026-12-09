# B-034 Level clear always waits for a keypress; no 3-level breather card

Found during: post-T-045 review (2026-11-09).
Risk: medium. Spec §8 says "Short pause, score popup, next board", and §3 says every 3 levels a one-second breather card with the score, skippable with Space. The implementation shows a level-clear overlay and only advances from the extra window key handler in `src/main.ts:156-162`; there is no timer-based advance and no every-third-level card.

Evidence: `src/main.ts:156-162` dispatches `next-level` only on `" "` or `Enter`; no `setTimeout`/`simTime` advance exists. `src/ui/screens.ts:223-226` always renders `Level Clear! +${bonus}` for every level. A player who does not press a key sits on the overlay indefinitely; the "one-second breather, skippable" shape from §3 is absent.

Direction: auto-advance after a short pause, keep Space/Enter as a skip, and add the every-3-levels score card; decide whether the card replaces or supplements the per-level clear overlay and record that in the spec if needed.
State: resolved (see docs/tasks/BACKLOG.md).
