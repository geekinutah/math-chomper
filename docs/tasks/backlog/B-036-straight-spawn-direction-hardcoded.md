# B-036 Straight enemies always spawn facing down

Found during: post-T-045 review (2026-11-09).
Risk: low. Spec §9 says a straight enemy, "On spawn, pick a cardinal direction." `spawnEnemy` hardcodes `dir: "down"` for every enemy kind (`src/game/spawn.ts:75`). For a straight enemy spawned on the bottom edge this means it is immediately blocked and must turn before it ever moves, and the initial direction is never random.

Evidence: `src/game/spawn.ts:75` — `return { id: 0, kind, pos, dir: "down", stepTimer: ... }`. `test/spawn.test.ts` checks kind, position, and timer but not spawn direction, so the constant is unguarded.

Direction: pick a random legal cardinal direction at spawn for straight enemies (other kinds do not use `dir`), add a seeded test that all directions can occur, and keep the first step legal.
State: resolved (see docs/tasks/BACKLOG.md).
