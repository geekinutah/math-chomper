# T-065: Enemy-Cleared Levels Pause Too (B-049)

Phase: 6 (remediation — §8 says the pause applies to either clearing path)
Depends on: T-050 (the `clearTimer` mechanism) and T-063 (merged; `state.ts` is 236 lines). File-disjoint from T-064 (`src/input/touch.ts`, `src/main.ts`).
Round: 1
Source: B-049 (verifier-filed during T-050). §8: "Level advance: all current matches eaten (by player or by an eater-enemy). Short pause, score popup, next board." `tick.ts` sets `phase: "level-clear"` from the eater and rewriter paths but never sets `clearTimer`, so the next tick advances immediately with no pause.

## Required behavior

1. New `src/game/clear.ts`:

```ts
export const CLEAR_PAUSE_MS = 900;
export const BREATHER_PAUSE_MS = 1000;

/** One second on every third level, a shorter pause otherwise. */
export function clearPauseMs(level: number): number;
```

2. `src/game/state.ts` imports `clearPauseMs` and replaces its inline `state.level % 3 === 0 ? 1000 : 900` with `clearPauseMs(state.level)`. No behavior change.
3. `src/game/tick.ts` sets the pause when an **eater** or **rewriter** clears the last match:
   - Track `let clearTimer = state.clearTimer;` alongside the existing locals.
   - In both `if (allMatchesCleared(newBoard, state.rule))` blocks (the eater branch and the rewriter branch), after `phase = "level-clear";` and the score bonus, set `clearTimer = clearPauseMs(state.level);`.
   - Include `clearTimer` in the function's final returned state (the player-entry `handleEnemyHit` call already spreads the state, so it inherits the current value).
4. Nothing else changes: the player-eat pause path, the countdown branch, skip, spawning, and scoring are untouched.

## Files

- `src/game/clear.ts` (new)
- `src/game/state.ts`
- `src/game/tick.ts`
- `test/tick/level-clear-enemy.test.ts` (new)

Do not edit `src/main.ts`, `src/ui/*`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Tests (`test/tick/level-clear-enemy.test.ts`)

Use `makeState`, `makeEnemy`, `boardWithCell`, `seededRng`, `quietRng` from `../test-helpers`, `handleTick`/`reduce` from the game modules, and a one-match board on the enemy's cell with the player far away.

1. **Eater clears the last match → a 900 ms pause.** Level 1, one match (multiple of 6) under the eater; `handleTick(s, { type: "tick", dt: 0.5 }, seededRng(3))` → `phase === "level-clear"`, `clearTimer === 900`, and the clear bonus was added exactly once.
2. **Every third level is 1000 ms.** Same with `level: 3` → `clearTimer === 1000`.
3. **Rewriter turns the last match into a non-match → the pause is set.** Rewriter on the last match with `quietRng` (0.5), level 1 → `phase === "level-clear"`, `clearTimer === 900`.
4. **The pause actually holds.** From the enemy-cleared state, one more `tick dt 0.5` → still `level-clear` with `clearTimer` reduced; a second `tick dt 0.5` → `phase === "playing"`, level advanced by one.
5. **A non-last-match eater step does not pause.** Two matches, the eater empties one → `phase === "playing"`, `clearTimer === 0`.
6. **`clearPauseMs` direct check.** `clearPauseMs(1) === 900`, `clearPauseMs(3) === 1000`, `clearPauseMs(6) === 1000`, `clearPauseMs(4) === 900`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 404 (or 404 + T-064's 4 if merged first); expect the base + your tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only the four contracted files. |
| 5 | `wc -l src/game/clear.ts src/game/state.ts src/game/tick.ts test/tick/level-clear-enemy.test.ts` | All under 250; `state.ts` ≤249. |
| 6 | `rg -n "clearPauseMs" src/game/state.ts src/game/tick.ts` | Used in both; no inline `% 3` pause expression remains in either. |

## Red evidence

Write tests 1 and 3 first. Against the unmodified code the tick returns `clearTimer === 0` (the field exists from T-050 but these paths never set it) and the next tick advances immediately. Paste the trimmed failures, then the pass.

## Edges

- Do not double-add the clear bonus; the existing `score += 25 + 5 * state.level` lines stay.
- `clearPauseMs` must be the only place the 900/1000 rule lives after this change.
- The countdown branch at the top of `handleTick` must keep working for both clearing paths.
- No `any`, named exports.

## Out of scope

The card content (T-056), the player-eat pause (T-050), and any other backlog item.
