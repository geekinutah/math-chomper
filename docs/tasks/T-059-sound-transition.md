# T-059: Pure Sound-Transition Decision (B-047)

Phase: — (coverage)
Depends on: T-050/T-055 (merged). File-disjoint from T-058 (`state`/`board`) and T-060 (`screens.ts`).
Round: 1
Source: B-047 (verifier-filed during T-046). A reserve-spending hit is silent unless `src/main.ts` calls `lostLife`, and no test imports `main.ts` (`rg -ln "main" test/` is empty), so reverting that line leaves the gate green.

## Required behavior

1. New `src/audio/transition.ts`:

```ts
import type { Action, GameState } from "@/game/state";

export type Sound = "eat" | "wrong" | "hit" | "level-clear" | "refuge";

export function soundForTransition(action: Action, prev: GameState, next: GameState): Sound | null;
```

Decision order (must match the shipped `playForTransition`):
1. `next.phase === "level-clear" && prev.phase !== "level-clear"` → `"level-clear"`.
2. A life was lost (`lostLife(prev, next)` from `@/game/lives`) → `action.type === "eat" ? "wrong" : "hit"`.
3. `next.score > prev.score` → `"eat"`.
4. `next.refuge !== null && prev.refuge === null` → `"refuge"`.
5. Otherwise `null`.

2. `src/main.ts`: `playForTransition` calls `soundForTransition` and maps the result to the existing `playEat`/`playWrong`/`playHit`/`playLevelClear`/`playRefuge` in a `switch`. Keep the existing `runQualifies` game-over check (`next.phase === "game-over" && next.score > 0` when a life was lost) outside the sound mapping; it is not a sound.

## Files

- `src/audio/transition.ts` (new)
- `src/main.ts`
- `test/audio/transition.test.ts` (new)

Do not touch `src/audio/beeps.ts`, `src/game/*`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Tests (`test/audio/transition.test.ts`)

Build states with `makeState`/`boardWithCell`/`makeEnemy`/`seededRng` from `../test-helpers`, then drive `reduce` to get real `(prev, next)` pairs, or construct pairs directly where clearer.

1. **Correct eat → `"eat"`.** Two-match board, eat one (score 0 → 10).
2. **Wrong eat → `"wrong"`.** Non-matching `7` under multiples of 6.
3. **Enemy hit → `"hit"`.** `{ type: "enemy-hit" }`.
4. **Reserve hit → `"hit"`.** `{ lives: 3, reserveLives: 1 }` + `enemy-hit` (lives unchanged, reserve drops) — this is the B-047 case.
5. **Last match → `"level-clear"`.** One-match board: the level-clear sound wins over the score sound.
6. **Refuge appears → `"refuge"`.** `prev.refuge === null`, `next.refuge` set, no score/life change.
7. **No-op tick → `null`.** A playing state ticked with no movement.
8. **`next-level` → `null`.** From `level-clear` to `playing`, score unchanged, no refuge.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 385; expect 385 + your 8 tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `rg -n "playEat\|playWrong\|playHit\|playLevelClear\|playRefuge" src/main.ts` | Only the `switch` mapping (one occurrence each). |
| 5 | `git diff --name-only` | Only `src/audio/transition.ts`, `src/main.ts`, `test/audio/transition.test.ts`. |
| 6 | `wc -l src/audio/transition.ts src/main.ts test/audio/transition.test.ts` | All under 250. |

## Red evidence

Write test 4 (reserve hit) first: it passes only because `main.ts` already calls `lostLife`; the point of this contract is that the decision becomes testable. Show that test 4 fails if `soundForTransition` uses `next.lives < prev.lives` instead of `lostLife` (temporarily), then the pass. Paste both.

## Edges

- `Sound` is a string union; no default export.
- The level-clear rule must precede the score rule (a clearing eat also raises the score).
- `runQualifies` behavior must not change; it is the only reason `playForTransition` still reads `next.phase`/`next.score`.

## Out of scope

Changing any sound file or volume, B-048 (d-pad), B-051 (start-run save), and any other backlog item.
