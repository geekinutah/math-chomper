# T-046: Reserve Lives Are Consumed (B-029)

Phase: 6 (remediation — phase 6 was marked complete with this rule broken; see B-046)
Depends on: none (all `src` files free)
Round: 1
Source: B-029 (backlog, post-T-045 review). Owner direction from `docs/how-this-was-built.md` "What to try first": take a backlog item through the loop. `docs/tasks/backlog/B-046-phase-6-verification-gap.md` explicitly directs scheduling B-029.

## Why (the gap)

`PRODUCT_SPEC.md` §3 and §10 promise **3 lives plus up to 2 in reserve (5 total)**, with an extra life every 1,000 points. The game grants reserve lives correctly (`src/game/state.ts:169-171` on a correct eat) and the HUD draws them (`src/ui/hud.ts:28-40`), but `handleEnemyHit` (`src/game/state.ts:180-194`) only decrements `state.lives`. A player who earns 1,000 and 2,000 points still dies on the third hit; the earned lives are cosmetic.

## Required behavior

Reserve lives are spent **before** the active lives. On any life loss (enemy contact or wrong eat — both route through `handleEnemyHit`):

1. If `reserveLives > 0`: `reserveLives -= 1`; `lives` is unchanged; the run continues.
2. Else: `lives -= 1`.
3. Game over only when `lives` reaches 0 with `reserveLives === 0`.
4. Everything else about a hit stays exactly as today: streak resets to 0, `freezeTimer = 700`, the player respawns on a random non-enemy, non-refuge cell, and the wrong-eat cell is emptied (the wrong-eat path already clears the cell before calling `handleEnemyHit`).
5. A hit that spends a reserve life must be treated by the presentation layer as a life loss (hit sound). Today `src/main.ts:76` detects a life loss with `next.lives < prev.lives`, which is false when only `reserveLives` drops. Add the shared predicate below and use it there.

## Files (change only these)

- `src/game/lives.ts` (new) — the pure predicate `lostLife(prev, next)`.
- `src/game/state.ts` — reserve-first logic in `handleEnemyHit`.
- `src/main.ts` — `playForTransition` uses `lostLife(...)` instead of the inline `next.lives < prev.lives` comparison.
- `test/state/reserve-life.test.ts` (new) — the tests below.

Do **not** touch `src/game/tick.ts`, `src/ui/hud.ts`, scoring, spawn, or the settings/UI modules. Do not edit `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## `src/game/lives.ts`

```ts
import type { GameState } from "@/game/state";

// A reserve life is spent before the active three, so a hit can cost a life
// without changing state.lives.
export function lostLife(prev: GameState, next: GameState): boolean {
  return next.lives < prev.lives || next.reserveLives < prev.reserveLives;
}
```

Type-only import, so no runtime import cycle is introduced. `src/game/state.ts` stays under 250 lines by putting this helper in its own module rather than growing `state.ts` (it is at 243 lines).

## Tests to write (`test/state/reserve-life.test.ts`)

Import `{ reduce }` from `@/game/state`, `{ lostLife }` from `@/game/lives`, and `{ boardWithCell, makeEnemy, makeState, seededRng }` from `../test-helpers`. Build every enemy with `makeEnemy({ pos: { col: 3, row: 2 } })` and put the player on a different cell unless a test says otherwise. Use a fixed `seededRng(42)`.

1. **A hit spends a reserve life, not an active life.** `makeState({ lives: 3, reserveLives: 2, enemies: [makeEnemy()] })`; `reduce(s, { type: "enemy-hit" }, rng)`. Expect: `lives === 3`, `reserveLives === 1`, `phase === "playing"`, `freezeTimer === 700`, `streak === 0`.
2. **Reserve first, then active.** Start `{ lives: 3, reserveLives: 1 }`; one `enemy-hit` → `{ lives: 3, reserveLives: 0 }`, phase `playing`; a second `enemy-hit` on that result → `{ lives: 2, reserveLives: 0 }`, phase `playing`. (`reserveLives === 0` on the second hit proves the first hit did not also spend an active life.)
3. **Game over only when both pools are empty.** `{ lives: 1, reserveLives: 0 }` + hit → `phase === "game-over"`, `lives === 0`, `reserveLives === 0`. And `{ lives: 1, reserveLives: 1 }` + hit → `phase === "playing"`, `lives === 1`, `reserveLives === 0`.
4. **Wrong eat spends a reserve life too.** Board with a non-matching `{ kind: "number", value: 7 }` on the player's cell, rule multiples of 6, `{ lives: 3, reserveLives: 1, score: 50 }`; `reduce(s, { type: "eat" })`. Expect `lives === 3`, `reserveLives === 0`, `score === 50`, `phase === "playing"`, the eaten cell `{ kind: "empty" }`.
5. **`lostLife` is true for a reserve spend and false for a scoring eat.** Drive the state through `reduce`: `prev = makeState({ lives: 3, reserveLives: 1, enemies: [...] })`, `next = reduce(prev, { type: "enemy-hit" }, rng)` → `lostLife(prev, next) === true`. A correct eat on a two-match board → `lostLife(prev, next) === false`. An empty-cell eat → `lostLife(prev, next) === false`.
6. **The 3 + 2 pool is five lives.** `{ lives: 3, reserveLives: 2 }`; apply `enemy-hit` twice → still `phase === "playing"`, `lives === 3`, `reserveLives === 0`; a third hit → `lives === 2`, `reserveLives === 0`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Baseline is 335; expect 335 + your new tests, all green. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/game/lives.ts`, `src/game/state.ts`, `src/main.ts`, `test/state/reserve-life.test.ts`. |
| 5 | `wc -l src/game/lives.ts src/game/state.ts src/main.ts test/state/reserve-life.test.ts` | Every file under 250 lines. |
| 6 | `git diff -- test/state/enemy-hit.test.ts test/state/eat.test.ts` | Empty — existing tests are not edited to accommodate this change. |

## Red evidence to capture

Write test 1 first and run it against the unmodified code. Current code returns `lives: 2, reserveLives: 2`; the test expects `lives: 3, reserveLives: 1`. Paste the trimmed failure, then the pass after the change.

## Edges

- `lives` can never go negative: the game-over branch already clamps to 0. With reserve-first this is unchanged.
- The extra-life award cap (`reserveLives` max 2) is existing behavior; do not change it.
- `lostLife` must not fire on an ordinary correct eat, on an empty-cell eat, or on a level clear.
- No `any`, no non-null assertions, named exports only.

## Out of scope

B-030/B-031/B-032/B-033/B-034 (separate contracts), `src/game/tick.ts`, the HUD, and any spec or ledger edit. A reserve life is not displayed differently in the HUD beyond the existing outline-dot rendering.
