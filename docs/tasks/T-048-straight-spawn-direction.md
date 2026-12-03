# T-048: Straight Enemies Pick a Legal Spawn Direction (B-036)

Phase: — (behavior fix; low risk)
Depends on: none. File-disjoint from T-046 (`src/game/state.ts`, `src/main.ts`, `src/game/lives.ts`), T-047 (`src/ui/*`), and T-049 (`src/input/touch.ts`). All share the same `src/` tree, but this contract touches only `src/game/spawn.ts` and a **new** test file.
Round: 1
Source: B-036 (backlog, post-T-045 review). §9:228: a straight enemy "On spawn, pick a cardinal direction."

## Why (the gap)

`spawnEnemy` hardcodes `dir: "down"` for every kind (`src/game/spawn.ts:75`). A straight enemy spawned on the bottom edge is immediately blocked and must spend a step turning; its initial direction is never random. `test/spawn.test.ts` checks kind, position, and timer, but not direction, so the constant is unguarded. That file is 248 lines, so new tests go in a **new** file rather than growing it past 250.

## Required behavior

1. Add a pure exported helper to `src/game/spawn.ts`:

```ts
export function legalSpawnDirs(pos: PlayerPos): Dir[]
```

It returns the cardinal directions whose next cell is inside the 6×5 board, in the fixed order `["up", "down", "left", "right"]`. "Legal" is the same in-bounds test `stepStraight` uses (§9: move if the next cell is in bounds and not a refuge). It filters, it does not throw: any cell has at least one legal direction because the board is larger than 1×1. A mid-edge cell has three in-bounds neighbours; that is expected, not a bug.

2. `spawnEnemy` chooses `dir` for a `straight` enemy uniformly at random from `legalSpawnDirs(pos)` using the passed `rng`, with `?? "down"` as the type-safe fallback (the helper never returns empty, but avoid a non-null assertion).
3. Other kinds (`shy`, `eater`, `rewriter`, `chaser`) ignore `dir`; keep `dir: "down"` for them so the change is minimal and existing tests stay valid.
4. Do **not** change spawn position selection, the player/refuge exclusions, `stepTimer`, `stepStraight`, or any other enemy behavior. A straight enemy's first step is already handled by `stepStraight` (move if forward is legal, else turn); making the spawn direction legal means its first step can move.

## Files (change only these)

- `src/game/spawn.ts` — add `legalSpawnDirs`, use it in `spawnEnemy` for straight only. Import `Dir` as a type (it is already exported by `@/game/state`).
- `test/spawn-direction.test.ts` (new) — the tests below. **Do not edit `test/spawn.test.ts`** (248 lines).

Do not edit `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to write (`test/spawn-direction.test.ts`)

Import `legalSpawnDirs`, `spawnEnemy` from `@/game/spawn`; `createInitialState` from `@/game/state`; use `seededRng` from `./test-helpers` (not a local copy).

1. **Top-left corner.** `legalSpawnDirs({ col: 0, row: 0 })` equals `["down", "right"]` (order fixed by the helper).
2. **Bottom-right corner.** `legalSpawnDirs({ col: 5, row: 4 })` equals `["up", "left"]`.
3. **Mid-edge cells (corrected 2026-12-03 — the original row was wrong).** "Legal" means in-bounds, per §9's step rule; a mid-edge cell on a 6×5 board has three in-bounds neighbours. `legalSpawnDirs({ col: 3, row: 0 })` → `["down", "left", "right"]`; `{ col: 3, row: 4 }` → `["up", "left", "right"]`; `{ col: 0, row: 2 }` → `["up", "down", "right"]`; `{ col: 5, row: 2 }` → `["up", "down", "left"]`. (The original contract said `["down"]` etc.; that was an error — those cells are not corners. Adjudicated in favour of the prose and `B-036`'s "keep the first step legal", which is a bounds rule, not an inward rule. Do not add an "always head inward" preference: §9 does not ask for one.)
4. **All four directions are reachable at spawn.** The union of `legalSpawnDirs` over the four corners equals `["up", "down", "left", "right"]` as a set (proves a straight spawn can face any direction; do not rely on a random sweep for this).
5. **Every straight spawn faces a legal direction.** With `seededRng(2026)`, call `spawnEnemy("straight", createInitialState(), rng)` 200 times. For every non-null enemy: `legalSpawnDirs(enemy.pos)` contains `enemy.dir`. Assert that at least two distinct directions occurred across the 200 (the old constant `"down"` fails this).
6. **Non-straight kinds keep `dir: "down"`.** For each of `"shy"`, `"eater"`, `"rewriter"`, `"chaser"`: `spawnEnemy(kind, createInitialState(), seededRng(7))` yields `dir === "down"`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Baseline on the corrected branch is 349; expect 349 + your six new tests (355). (The original "335" predated the T-046/T-047 merges; corrected at integration.) |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/game/spawn.ts` and `test/spawn-direction.test.ts`. |
| 5 | `wc -l src/game/spawn.ts test/spawn-direction.test.ts test/spawn.test.ts` | All under 250 (spawn.test.ts must remain 248). |
| 6 | `git diff --stat -- test/spawn.test.ts` | Empty — the existing test file is untouched. |

## Red evidence to capture

Write test 5 first against the unmodified `spawn.ts`. It must fail because every enemy is `dir: "down"` (either fewer than two distinct directions, or a bottom-edge spawn with an illegal `"down"`). Paste the trimmed failure, then the pass.

## Edges

- `legalSpawnDirs` order is part of the contract; the tests compare arrays.
- `pickRandom` returns `T | null`; use `?? "down"`, not a non-null assertion.
- `Dir` is imported as a type only.
- No `any`, named exports only.

## Out of scope

`stepStraight`/turn preference, spawn cadence, refuge logic, `test/spawn.test.ts`, and every other backlog item. B-044 (duplicate fill cells) is unrelated.
