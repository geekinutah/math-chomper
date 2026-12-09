# T-073: Break the `state` ↔ `tick` Runtime Import Cycle (B-039)

Phase: 6 (v1 closeout wave 2 — structural)
Depends on: T-070 (merged; `tick.ts` is 249 lines, so this refactor must shrink it). File-disjoint from T-075/T-076/T-077 and from T-074 (which depends on this).
Round: 1
Source: B-039. `src/game/state.ts:5` runtime-imports `handleTick` from `./tick`; `src/game/tick.ts:2` runtime-imports `COLS`, `handleEnemyHit`, and `reduce` from `./state`. `player.ts` and `spawn.ts` also runtime-import `COLS/ROWS` from `state`, so the cycle is real through three paths. It works at runtime only because the calls are deferred, but it blurs ownership and blocks future splits.

## Required behavior

No user-visible behavior changes. Every existing test must pass **unchanged** (only new files are added). The runtime import graph under `src/game` must become acyclic.

1. New `src/game/grid.ts` (leaf, no imports): `COLS = 6`, `ROWS = 5`, `BOARD_SIZE = COLS * ROWS`, `CENTER = { col: 2, row: 2 }`, and `IDLE_STEP = { stepTimer: 0, pendingDir: null, queuedDir: null, clearTimer: 0, lastEat: null }`.
2. `src/game/state.ts`:
   - re-export `COLS`, `ROWS`, `BOARD_SIZE` from `./grid` so every existing importer (render, tests) keeps working;
   - import `CENTER`/`IDLE_STEP` from `./grid` instead of defining them;
   - keep `export type` definitions (`GameState`, `Action`, `Dir`, `Phase`, `PlayerPos`, `GameMode`) in `state.ts`;
   - import `handleEnemyHit` and `nextLevel` from `./transitions`; the `next-level` action case calls `nextLevel(state, r)`;
   - `CHALLENGE_MODES` moves to `transitions.ts`; `state.ts` imports it for `startGame`.
3. New `src/game/transitions.ts` (leaf w.r.t. `state`: **type-only** import of `GameState`/`Mode` if needed):
   - `export const CHALLENGE_MODES`;
   - `export function handleEnemyHit(state: GameState, rng: () => number): GameState` — moved verbatim from `state.ts`, including reserve-first logic, the 700 ms freeze, streak reset, and the random respawn cell;
   - `export function nextLevel(state: GameState, rng: () => number): GameState` — the body of the current `next-level` case, including the challenge rotation, `pendingSpawnAt: null`, and the fresh board;
   - runtime imports only from `./grid`, `./board`, `@/content/bands`, `@/rules/*`; **no** runtime import of `./state`, `./tick`, `./player`, or `./spawn`.
4. `src/game/tick.ts`:
   - import `COLS` from `./grid`, and `handleEnemyHit`/`nextLevel` from `./transitions`;
   - delete the `reduce` import; the `level-clear` timer branch calls `nextLevel(state, rng)` directly;
   - the only import from `./state` is `import type { GameState, Phase }`.
5. `src/game/player.ts` and `src/game/spawn.ts`: import `COLS`/`ROWS` from `./grid`; their `state` imports become type-only.
6. New `test/game/import-graph.test.ts` — the decisive check:
   - `readdirSync("src/game")` for `*.ts`; for each file, parse top-level `import … from "…"` statements and keep only **runtime** imports (skip any statement beginning `import type`);
   - resolve `./x` and `@/game/x` to `x.ts` (ignore `@/rules/*`, `@/content/*`, and other aliases); assert every resolved target exists;
   - run a DFS over the graph and assert there is **no cycle**. On the base commit this fails (`state → tick → state`, and through `player`/`spawn`).

## Files (change only these)

- `src/game/grid.ts` (new)
- `src/game/transitions.ts` (new)
- `src/game/state.ts`
- `src/game/tick.ts`
- `src/game/player.ts`
- `src/game/spawn.ts`
- `test/game/import-graph.test.ts` (new)

Do **not** touch any other `src/` file, any existing test, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`. `render/canvas.ts` may keep importing `COLS/ROWS` from `state` (the re-export keeps it valid).

## Size constraints

- `src/game/tick.ts` is 249 lines: it must **shrink** (removing the `reduce` branch and imports) and stay well under 250.
- `src/game/state.ts` is 238 lines: moving two functions out must shrink it.
- `src/game/transitions.ts` and `src/game/grid.ts` must each be under 250 (they will be far smaller).

## Tests to write (`test/game/import-graph.test.ts`)

1. **No runtime import cycle in `src/game`.** Build the graph as above and assert DFS finds none (report the cycle path in the failure message).
2. **The known pair is one-way.** Assert `state.ts` has a runtime edge to `tick.ts`, and `tick.ts` has **no** runtime edge to `state.ts` (only `import type`). This keeps the failure message specific if the general check is refactored.
3. **Every resolved edge points at a real file.** Guards against a parser that silently drops an import it cannot resolve (a hollow pass).

The test must use `node:fs`/`node:path`; cwd is the worktree root. No `any`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 440; expect 440 + your tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Exactly the seven contract files (new ones may show as untracked). |
| 5 | `wc -l src/game/state.ts src/game/tick.ts src/game/transitions.ts src/game/grid.ts` | All under 250; `tick.ts` < 249. |
| 6 | `rg -n "from \"\\./state\"" src/game/tick.ts` | Only the `import type` line (no value import). |
| 7 | `rg -n "reduce" src/game/tick.ts` | No match. |
| 8 | `git diff --name-only -- test/` | Only `test/game/import-graph.test.ts`. |

## Red evidence to capture

Write `test/game/import-graph.test.ts` first and run it on the unmodified tree: paste the failure naming the `state ↔ tick` cycle (and the `player`/`spawn` paths if your message lists them). Then refactor and paste the pass. Do not weaken the test to skip a module.

## Edges

- Behavior preservation is mandatory: reserve lives, freeze, respawn cell, challenge rotation, `pendingSpawnAt: null`, and the level-clear timer branch must be byte-for-byte equivalent in behavior. The existing 440 tests are the guard; do not edit them.
- `export type`ness matters: any runtime value moved out of `state.ts` that a leaf module needs must come from `grid.ts`/`transitions.ts`, never from `state.ts`.
- No `any`, named exports, integers only.

## Out of scope

B-043 (T-074, which removes `defaultRng` from the post-refactor `state.ts`), B-042 (T-075), the hygiene items (T-076), the wiring guards (T-077), and any spec or ledger edit.
