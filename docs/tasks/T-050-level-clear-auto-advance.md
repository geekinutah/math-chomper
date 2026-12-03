# T-050: Level Clear Auto-Advance (B-034, part 1 of 2)

Phase: 6 (remediation)
Depends on: T-046 (merged; `state.ts` is at 245 lines and must stay ≤249)
Round: 1
Source: B-034 (backlog, post-T-045 review). §8: "Level advance: all current matches eaten ... Short pause, score popup, next board." §3: "Every 3 levels, a one-second breather card with the score, skippable with Space."

**Split note:** this contract is the timer/auto-advance half. The card's score line is T-056 (a `screens.ts` contract) because `screens.ts` is in flight for T-052. B-034 stays open until both land.

## Why (the gap)

`phase: "level-clear"` is entered when the last match is eaten, but nothing advances it. `src/main.ts:156-162` dispatches `next-level` only on Space/Enter, so a player who touches nothing sits on the overlay forever. There is no every-3-level timing distinction.

## Required behavior

1. Add `clearTimer: number` to `GameState` — milliseconds remaining in the level-clear pause, `0` otherwise.
2. Initial state: `clearTimer: 0`. Add `clearTimer: 0` to the existing `IDLE_STEP` constant so `next-level` and every hit reset it.
3. In `handleEat`, when the last match is eaten (`!hasRemaining`), set the pause: **1000 ms if `state.level % 3 === 0`, else 900 ms.** The level-clear bonus and `phase` are unchanged. A correct eat that does not clear the level leaves `clearTimer` alone (it is 0 during play).
4. In `handleTick`, **before** the existing `if (state.phase !== "playing") return state;`:
   - If `state.phase !== "level-clear"`, fall through to today's behavior unchanged.
   - If `phase === "level-clear"`: subtract `action.dt * 1000` from `clearTimer`. If the result is `> 0`, return `{ ...state, clearTimer }` and do nothing else (no player movement, no enemy steps, no refuge/spawn work, no `simTime` change — this is a paused card).
   - If the result is `<= 0`, return `reduce({ ...state, clearTimer: 0 }, { type: "next-level" }, rng)`. `reduce` is already exported from `state.ts`; `tick.ts` already imports from `state.ts`, so this adds no new module edge.
5. Space/Enter skipping is unchanged (`main.ts` dispatches `next-level`, which now also zeroes `clearTimer` through `IDLE_STEP`).
6. `state.ts` must stay **≤ 249 lines** (it is 245). If the change cannot fit, report BLOCKED — do not refactor `state.ts` in this contract.

## Files (change only these)

- `src/game/state.ts` — field, init, `IDLE_STEP`, `handleEat` pause assignment.
- `src/game/tick.ts` — the level-clear countdown branch.
- `test/state/level-clear.test.ts` (new) — the tests below.
- `test/test-helpers.ts` — add `clearTimer: 0` to the full `GameState` fixture (required field; corrected at integration 2026-12-03).
- `test/enemies.test.ts` — add `clearTimer: 0` to its full `GameState` fixture.
- `test/render.test.ts` — add `clearTimer: 0` to its full `GameState` fixture.

The three fixture files were added by controller correction: a required field on `GameState` invalidates every full object literal, and those three files contain one. Adding only the default line there is in scope; do not change any assertion in those files.

Do **not** edit `src/main.ts` (the loop already dispatches `tick` every frame in every phase), `src/ui/screens.ts` (T-052/T-056), `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to write (`test/state/level-clear.test.ts`)

Use `makeState`, `boardWithCell`, `seededRng` from `../test-helpers`, and `reduce`/`COLS` from `@/game/state`. Build a one-match board (a single matching cell at the player) to clear a level.

1. **Level 1 clear sets a 900 ms pause.** Rule multiples of 6, one match `6` on the player's cell, `level: 1`; `reduce(s, { type: "eat" })`. Expect `phase === "level-clear"` and `clearTimer === 900`.
2. **A multiple-of-3 level sets 1000 ms.** Same board, `level: 3` → `clearTimer === 1000`. Also assert `level: 6` → 1000 and `level: 4` → 900 (the rule is every third level, not `>= 3`).
3. **The countdown holds the card.** From the level-1 clear state, `reduce(clear, { type: "tick", dt: 0.5 })` → still `phase === "level-clear"` and `clearTimer === 400`.
4. **Expiry advances exactly one level.** From the level-1 clear state, `reduce(clear, { type: "tick", dt: 0.9 })` → `phase === "playing"`, `level === 2`, `clearTimer === 0`, `streak === 0`, and a fresh 30-cell board. A second `tick` at `dt: 0.1` must **not** increment the level again (still level 2).
5. **The paused card does not move anything.** Clear state with `pendingDir: "right"` and an enemy with `stepTimer: 1`; `tick` with `dt: 0.5` → `playerPos` and the enemy's `pos` unchanged, enemy `stepTimer` unchanged (the early branch returns before any movement).
6. **Skipping is still immediate.** From the clear state, `reduce(clear, { type: "next-level" })` → `phase === "playing"`, `level === 2`, `clearTimer === 0`.
7. **Other phases are unaffected.** A `tick` in `game-over`/`paused` still returns the same state (spot-check `paused`).

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Rebase onto current `origin/main` first (367 tests at claim time); expect that baseline + your seven new tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only origin/main` | Only `src/game/state.ts`, `src/game/tick.ts`, `test/state/level-clear.test.ts`, `test/test-helpers.ts`, `test/enemies.test.ts`, `test/render.test.ts` (the last three add one fixture line each). |
| 5 | `wc -l src/game/state.ts src/game/tick.ts test/state/level-clear.test.ts` | All under 250. `state.ts` must be ≤249. |
| 6 | `git diff origin/main -- test/state/eat.test.ts test/tick/*.test.ts` | Empty — existing behavior tests are not edited. |

## Red evidence to capture

Write test 1 first: against the unmodified code `clearTimer` does not exist / is `undefined`, and test 4's tick leaves the phase at `level-clear` forever. Paste the trimmed failures, then the pass.

## Edges

- `dt` is in **seconds**; convert with `* 1000`.
- Do not decrement `simTime` in the paused branch — the card is frozen, and the existing tick already owns `simTime`.
- Do not auto-advance from any phase other than `level-clear`.
- No `any`, no non-null assertions, named exports.

## Out of scope

The card's score/level text (T-056), `main.ts`, `screens.ts`, the every-3-level visual distinction beyond duration, and every other backlog item.

**Known adjacent gap (do not fix here):** `src/game/tick.ts:113-128` also enters `level-clear` when an eater/rewriter clears the last match, and that path does not set `clearTimer`, so an enemy-cleared level advances with no pause. §8 says the short pause applies to "all current matches eaten (by player or by an eater-enemy)". The verifier will file this as a backlog item; a follow-up contract will set the same pause on those paths. Leave it alone in T-050.
