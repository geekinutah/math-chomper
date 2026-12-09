# T-074: Require the Reducer RNG, Drop the Hidden Default Stream (B-043)

Phase: 6 (v1 closeout wave 2 — structural)
Depends on: **T-073** (it rewrites `state.ts`; do not start before T-073 is merged). File-disjoint from T-075/T-076/T-077.
Round: 1
Source: B-043. `src/game/state.ts` keeps `let lcgState = 1` at module scope and `defaultRng()` advances it whenever `reduce` is called without an explicit rng. Production (`main.ts`) and every test pass a seeded rng, so the fallback is dead code with hidden global state — a violation of the "do not call Math.random inside `src/rules`/deterministic generation" rule if it ever awakens.

## Required behavior

1. `reduce(state: GameState, action: Action, rng: () => number): GameState` — `rng` becomes **required**. Delete `lcgState`, `defaultRng`, and the `rng ?? defaultRng` fallback.
2. No caller should need a change (all already pass an rng); `npm run typecheck` proves it. If a caller does need one, add the seeded stream at that call site — do not restore a default.
3. Add a test that pins the signature surface and determinism:
   - `reduce.length === 3` (a required third parameter; this is the regression guard — an optional `rng?` makes it 2);
   - two independent `seededRng(seed)` streams driving `reduce({type:"start"...})` and the same action sequence produce deep-equal states;
   - different seeds are allowed to differ (assert only that determinism holds for equal seeds; do not assert inequality, which can collide).

## Files (change only these)

- `src/game/state.ts` — delete the fallback and make `rng` required.
- `test/state/reduce-signature.test.ts` (new) — the tests below.

Do **not** touch `src/game/tick.ts`, `src/game/transitions.ts`, `src/main.ts`, any existing test, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests (`test/state/reduce-signature.test.ts`)

Use `seededRng` from `../test-helpers`; do not call `Math.random`.

1. **The third parameter is required.** `expect(reduce.length).toBe(3)`.
2. **Equal seeds replay identically.** Build two states with `reduce(createInitialState(), { type: "start", mode: "multiples", band: "standard" }, seededRng(7))`, then feed both the same move/eat/tick sequence with two fresh `seededRng(11)` streams; expect the two results `toEqual`.
3. **No hidden global stream.** Call `reduce` once with `seededRng(1)` from a clean state, then again with `seededRng(1)` from the same clean state; the two results are `toEqual` (a module-level stream would make the second differ).

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. The fork point (after T-073/T-075/T-076/T-077) is 42 files / 448 tests; expect 448 + your tests. |
| 2 | `npm run typecheck` | Exit 0 — proves no caller relied on the optional rng. |
| 3 | `npm run build` | Exit 0. |
| 4 | `rg -n "defaultRng|lcgState" src/` | No match. |
| 5 | `rg -n "rng\?:|rng \?\?" src/game/state.ts` | No match. |
| 6 | `git diff --name-only` | Only `src/game/state.ts` and `test/state/reduce-signature.test.ts`. |
| 7 | `wc -l src/game/state.ts test/state/reduce-signature.test.ts` | Both under 250. |

## Red evidence

Write test 1 first against post-T-073 `state.ts`: `reduce.length` is 2 (the optional parameter), so it fails. Paste that. Then make `rng` required and paste the pass. For the mutation-flavored red, temporarily restore `rng?: () => number` with the old fallback and show test 1 fails again; revert before commit.

## Edges

- Keep `createInitialState` and every action branch unchanged.
- Do not add a default parameter (`rng: () => number = ...`) — that keeps `length === 2` and fails test 1.
- No `any`, named exports.

## Out of scope

Anything from T-073 (grid/transitions layout), the PRNG implementation in `src/game/rng.ts`, and any spec or ledger edit.
