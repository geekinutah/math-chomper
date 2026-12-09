# B-069 `enemies.ts` still defines its own `COLS`/`ROWS`

Found during: T-073
Risk: low. `src/game/enemies.ts:18-19` declares `export const COLS = 6; export const ROWS = 5;` while the new `src/game/grid.ts:1-2` is now the single source for the same two numbers. `state.ts`, `player.ts`, and `spawn.ts` all read grid; only `enemies.ts` diverges. No runtime cycle exists (enemies imports `state` type-only), so this did not block T-073. If the board size ever changes, `isInBounds` (`enemies.ts:46`) silently keeps the old 6x5.

Evidence: `rg -n "COLS|ROWS" src/game/enemies.ts` → lines 18, 19, 46; `src/game/grid.ts:1-2`.

Direction: import `COLS`/`ROWS` from `./grid` in `enemies.ts`, which stays leaf-safe because it only type-imports `state`.
State: open
