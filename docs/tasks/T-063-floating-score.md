# T-063: Floating `+10` / `+15` on a Correct Eat (B-033)

Phase: 6 (remediation — §3/§10 explicitly promise the floater)
Depends on: T-058 (merged; `state.ts` is 227 lines). File-disjoint from T-064 (`src/input/touch.ts`, `src/main.ts`).
Round: 1
Source: B-033 (backlog, post-T-045 review). §3: "+10 for every correct eat ... **Floating `+10` on the cell**." §10: "Show a floating `+10` or `+15` on a correct eat." Nothing renders one today.

## Required behavior

1. `GameState` gains `lastEat: { col: number; row: number; points: number; at: number } | null`.
   - `createInitialState()` sets `null`.
   - Add `lastEat: null` to the `IDLE_STEP` constant (so hits and `next-level` clear it).
   - In `handleEat`'s **correct-eat** branch, set `lastEat = { col: state.playerPos.col, row: state.playerPos.row, points, at: state.simTime }` (`points` is the 10/15 already computed).
   - Wrong eat, empty eat, and non-playing phases leave it as the reducer's normal behavior (wrong eat clears it via `IDLE_STEP`; empty eat is a no-op).
2. `src/render/canvas.ts` draws the floater in `renderBoard`, after the actors:
   - Only when `state.phase === "playing"` and `state.lastEat !== null`.
   - Only while `0 <= state.simTime - state.lastEat.at < 600` ms.
   - A `+${points}` label centred on the eaten cell, rising about 20 px over the 600 ms (linear), font `20px monospace`, colour `#3ddc6e`.
   - Draw nothing outside that window; do not mutate state.
3. Fixtures: add `lastEat: null` to the full-state literals in `test/test-helpers.ts`, `test/enemies.test.ts`, `test/render.test.ts` (one line each; no assertion changes).

## Files

- `src/game/state.ts`
- `src/render/canvas.ts`
- `test/state/floaters.test.ts` (new)
- `test/test-helpers.ts`, `test/enemies.test.ts`, `test/render.test.ts` (one fixture line each)

Do not edit `src/ui/*`, `src/main.ts`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Tests

### `test/state/floaters.test.ts`
1. **Correct eat records the floater.** Two-match board, `simTime: 1234`; eat → `lastEat` equals `{ col, row, points: 10, at: 1234 }` at the player's cell.
2. **Streak floater is +15.** Same with `streak: 3` → `points: 15`.
3. **Wrong eat clears it.** Start `lastEat: {…}`; wrong eat → `lastEat === null`.
4. **Empty eat leaves it alone.** Start `lastEat: null`; eat empty → `lastEat === null` and nothing else changes.

### `test/render.test.ts` (extend)
5. **A fresh floater is drawn.** `phase: "playing"`, `lastEat: { col: 2, row: 2, points: 10, at: 0 }`, `simTime: 100` → a `fillText("+10", x, y)` with `x === 430` (cell (2,2) centre); `y` less than 300 (it rises).
6. **It expires.** Same with `simTime: 700` → no `"+10"` fillText.
7. **Not during level-clear.** Same as 5 with `phase: "level-clear"` → no `"+10"`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 397; expect 397 + your tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only the six contracted files. |
| 5 | `wc -l src/game/state.ts src/render/canvas.ts test/state/floaters.test.ts test/render.test.ts` | All under 250. |
| 6 | `git diff -- test/render.test.ts \| rg "^[-+].*expect"` | Only added assertions; no existing assertion changed. |

## Red evidence

Write test 1 and test 5 first. Test 1 fails (`lastEat` is undefined / not in the type — add the type field without the assignment first so the failure is behavioral, not a compile error). Test 5 fails (no `"+10"` fillText). Paste the trimmed failures, then the pass.

## Edges

- `simTime` only advances on ticks, so a floater persists through a paused frame; the `phase === "playing"` guard covers pause/level-clear.
- The label is text on the canvas; the HUD score is untouched.
- No `any`, named exports.

## Out of scope

The score rules themselves, HUD changes, B-049 (enemy-cleared pause), and any other backlog item.
