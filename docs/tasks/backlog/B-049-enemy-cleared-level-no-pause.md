# B-049 Enemy-cleared levels skip the level-clear pause

Found during: T-050 (verification, round 2).

Risk: medium. Spec §8 says the short pause applies when "all current matches [are] eaten (by player or by an eater-enemy)", but only the player-eat path sets `clearTimer`. When an eater or rewriter clears the last match, `handleTick` sets `phase = "level-clear"` and adds the bonus without setting `clearTimer` (`src/game/tick.ts:113-128`; eater at 114-124, rewriter at 126-135). `clearTimer` is still `0` from `IDLE_STEP`, so the next tick takes the new expiry branch (`src/game/tick.ts:53-57`) and calls `next-level` immediately. The card is never held for 900/1000 ms, and the every-third-level 1000 ms pause is absent too. T-050 explicitly leaves this path alone; this item tracks the follow-up.

Evidence: `src/game/tick.ts:113-128` has no `clearTimer` assignment on either clear path; the only assignment is `src/game/state.ts:167-171` in `handleEat`; the timer branch is `src/game/tick.ts:53-57`.

Direction: when `allMatchesCleared` sets `phase = "level-clear"` in the eater/rewriter paths, set the same `state.level % 3 === 0 ? 1000 : 900` pause, ideally through a small shared helper so the rule cannot drift. Add tick tests for both enemy kinds, including the level-3 1000 ms case and a check that the enemy-clear card holds for 0.5 s before advancing. Watch `state.ts`'s 249-line ceiling (B-022).
State: resolved (see docs/tasks/BACKLOG.md).
