# B-029 Reserve lives are granted but never consumed

Found during: post-T-045 review (2026-11-09).
Risk: high. Spec §3 and §10 promise 3 starting lives plus up to 2 reserve lives, with an extra life every 1,000 points. `handleEat` correctly adds to `reserveLives` (`src/game/state.ts:169-171`) and `renderHud` draws the reserve as outline dots (`src/ui/hud.ts:28-40`), but `handleEnemyHit` only decrements `state.lives` (`src/game/state.ts:180-194`) and never promotes a reserve life. A player who earns 1,000 and 2,000 points still dies after three hits; the earned lives are cosmetic.

Evidence: `src/game/state.ts:180-194` — `const lives = state.lives - 1; if (lives <= 0) { ... phase: "game-over" }` with no `reserveLives` branch. `test/state/eat.test.ts:108-138` asserts only that `reserveLives` increments and caps at 2; no test asserts a reserve life is spent on death. `npm test` is green at 335 tests, so the life economy is not guarded end to end.

Direction: on a life loss, if `reserveLives > 0` decrement it and keep playing instead of advancing `lives` toward game over; add tests for the 3+2 maximum, reserve-first consumption, and game over when both pools are empty.
State: resolved (see docs/tasks/BACKLOG.md).
