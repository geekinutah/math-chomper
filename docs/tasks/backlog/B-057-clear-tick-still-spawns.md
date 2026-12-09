# B-057 The level-clearing tick still runs enemy, refuge, and replacement spawn rolls

Found during: T-065 (verification, round 1).

Risk: low. When an eater or rewriter clears the last match, `handleTick` sets `phase = "level-clear"` partway through the enemy loop but keeps executing the rest of the tick. Only the player-collision check is guarded (`src/game/tick.ts:185`). The remaining enemies still step (`src/game/tick.ts:141-148`), the scheduled replacement can fire (`src/game/tick.ts:171-178`), the refuge expiry and spawn roll run (`src/game/tick.ts:196-210`), and the 0.002 random spawn roll runs (`src/game/tick.ts:212-219`). The resulting `level-clear` state therefore can contain a brand-new enemy and refuge, which the pause branch then preserves for the 900/1000 ms card (`src/game/tick.ts:54-57`). The rolls also consume the RNG, shifting later spawns, and `next-level` spreads `...state` + `IDLE_STEP` (`src/game/state.ts:213-224`) without clearing `pendingSpawnAt`, so a replacement scheduled on the clearing tick can fire at the start of the next level.

Evidence: a throwaway probe (level 4, one eater on the only match, `() => 0` rng) returned `phase === "level-clear"` with `refuge !== null` and `enemies.length === 2`; the second enemy and the refuge were created after the level had already been won. Candidate `src/game/tick.ts` has no `phase` guard on the refuge/spawn blocks.

Direction: once `phase !== "playing"`, skip the remaining enemy loop, the replacement spawn, the refuge roll, and the random spawn roll for that tick (or `break` out of the enemy loop and wrap 171-219 in `if (phase === "playing")`). Also clear `pendingSpawnAt` in `next-level`. Add a tick test that a clearing tick leaves `enemies`, `refuge`, and `pendingSpawnAt` unchanged.
State: resolved (see docs/tasks/BACKLOG.md).
