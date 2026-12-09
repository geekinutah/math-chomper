# T-070: A Level-Clearing Tick Stops Spawning (B-057)

Phase: 6 (remediation — v1 closeout)
Depends on: T-065 (merged; the eater/rewriter clearTimer paths) and T-069 (merged; keyboard/level-clear card). File-disjoint from T-071 and T-072.
Round: 1
Source: B-057 (verifier finding on T-065). `handleTick` sets `phase = "level-clear"` partway through the enemy loop but keeps executing the rest of the tick. Only the player-collision check is guarded (`src/game/tick.ts:185`). A throwaway probe in the backlog item returned a `level-clear` state containing a newly spawned enemy and a newly spawned refuge, both created after the level was already won.

## Why (the gap)

When an eater or rewriter clears the last match, the remaining tick still:
1. steps every later enemy,
2. fires a due replacement spawn (`pendingSpawnAt`),
3. schedules a new replacement when dedup removed one (`removedCount > 0`),
4. expires/spawns a refuge (consuming RNG),
5. runs the 0.002 random spawn roll (consuming RNG).

So a won level can show a brand-new enemy and refuge for the 900/1000 ms card, later spawn timing is shifted by the extra RNG draws, and `next-level` spreads `...state` without clearing `pendingSpawnAt`, so a replacement scheduled on the clearing tick can fire instantly at the start of the next level.

## Required behavior

1. Once a step in the enemy loop sets `phase = "level-clear"` during a tick, the rest of that tick must not change enemies or spawn anything:
   - later enemies keep their pre-tick position and stepTimer (carry them into the returned `enemies` array unchanged; do not drop them);
   - the replacement-spawn block does not fire and no new replacement is scheduled;
   - the refuge-expiry and refuge-spawn block does not run;
   - the 0.002 random spawn roll does not run.
2. The clearing step itself is preserved exactly as today: the eater empties the cell it left / the rewriter rewrites it, the level-clear bonus is added once, `phase` becomes `level-clear`, and `clearTimer = clearPauseMs(level)`.
3. The player-collision guard stays as today: no `handleEnemyHit` after the level is won.
4. `reduce`'s `next-level` branch returns `pendingSpawnAt: null` so a replacement timer never survives a level change. Do not add it to `IDLE_STEP` (a hit must keep its pending spawn schedule).
5. A clearing tick must not consume RNG in the skipped spawn/refuge rolls. (Gating the blocks is enough; do not reorder the eater/rewriter step itself.)

## Files (change only these)

- `src/game/tick.ts` — guard the post-loop spawn/refuge blocks and stop the enemy loop after the clearing iteration, carrying the untouched tail.
- `src/game/state.ts` — `next-level` return gains `pendingSpawnAt: null` (this one line only).
- `test/tick/level-clear-spawn.test.ts` (new) — the tests below.

Do **not** touch `src/game/tick.ts`'s existing spawn cadence, `test/tick/level-clear-enemy.test.ts`, the player step, dedup rules, `src/ui/*`, `src/main.ts`, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Size constraint

`src/game/tick.ts` is 243 lines. It must stay **under 250 lines** (hard repo rule). If the guard cannot fit, extract a small local helper (e.g. the refuge/spawn block) rather than growing the file past the limit. Do not reformat unrelated code.

## Tests to write (`test/tick/level-clear-spawn.test.ts`)

Use `makeState`, `makeEnemy`, `boardWithCell` from `../test-helpers`. Keep the player off the cleared/enemy cells.

1. **No refuge and no random enemy after a clearing eat.** Eater at `(0,0)`, `dir: "right"`, `stepTimer: 420`, on a board whose only match is `{ kind: "number", value: 6 }` at `(0,0)` (default rule is multiples of 6). Put a second, non-clearing rewriter at `(5,4)` with `stepTimer: 420`, and a non-matching `{ kind: "number", value: 7 }` at `(5,4)`. Player at `(3,1)`. Run `handleTick(s, { type: "tick", dt: 0.5 }, () => 0)`.
   - Expect `phase === "level-clear"`, `clearTimer === 900`, `refuge === null`, `enemies.length === 2`.
   - Expect the rewriter is still at `(5,4)` with `stepTimer === 420` and the cell at `(5,4)` is still `{ kind: "number", value: 7 }` (proves it did not step or rewrite).
   - With `rng = () => 0` the old code spawns a refuge and an extra enemy, so this test fails before the fix for the right reason.
2. **A due replacement does not fire on a clearing tick.** Same clearing eater setup with one eater only, `simTime: 100`, `pendingSpawnAt: 50`.
   - Expect `enemies.length === 1`, `pendingSpawnAt === 50`, `phase === "level-clear"`.
3. **`next-level` clears `pendingSpawnAt`.** State `{ phase: "level-clear", clearTimer: 0, pendingSpawnAt: 5000, level: 1 }`; `handleTick(s, { type: "tick", dt: 0.016 }, quietRng)`.
   - Expect `phase === "playing"`, `level === 2`, `pendingSpawnAt === null`.
4. **A normal playing tick still spawns.** Control: the same board/state but phase `playing` and a fresh `() => 0` rng; a playing tick that does **not** clear may spawn (assert only that the spawn/refuge code is reachable, e.g. `refuge !== null` or `enemies.length > 1`). If this is awkward to make deterministic, assert instead that the existing `test/tick/level-clear-enemy.test.ts` suite still passes; do not weaken test 1.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 421; expect 421 + your tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/game/tick.ts`, `src/game/state.ts`, `test/tick/level-clear-spawn.test.ts`. |
| 5 | `wc -l src/game/tick.ts src/game/state.ts test/tick/level-clear-spawn.test.ts` | Every file under 250. |
| 6 | `git diff -- test/tick/level-clear-enemy.test.ts` | Empty (T-065's tests are not edited). |
| 7 | `rg -n "pendingSpawnAt: null" src/game/state.ts` | Present in the `next-level` branch only. |

## Red evidence to capture

Write test 1 and test 2 first and run them against unmodified `tick.ts`. Paste the trimmed failures (expected: a spawned refuge/extra enemy and a fired replacement). Then paste the pass after the guard. Do not invent output.

## Edges

- The dedup pass still runs over the enemies collected before the clear, so ids/positions stay consistent.
- A tick that starts in `level-clear` is unchanged (the existing pause branch returns early).
- No `any`, no non-null assertions, named exports, integers only.

## Out of scope

B-062 (keyboard wiring test, T-071), B-051 (start-run settings helper, T-072), B-039 (the `state`/`tick` import cycle), dedup survivor rules, spawn cadence, and any spec or ledger edit.
