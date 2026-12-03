# T-058: One Rule/Board Generation Source (B-038)

Phase: — (drift removal; frees `state.ts` from its 249-line ceiling)
Depends on: T-050 (merged). File-disjoint from T-059 (`main.ts`/`audio`) and T-060 (`screens.ts`).
Round: 1
Source: B-038 (backlog, post-T-045 review). Production uses `genRule` in `src/game/state.ts`; `src/game/board.ts` exports `generateRule`/`generateBoardForRule` that only `test/board.test.ts` uses. Two copies of the same generation logic can drift.

## Required behavior

1. `src/game/board.ts` becomes the only rule/board generator.
   - `generateRule(mode: Mode, level: number, rng: () => number, band: Band): Rule` — `band` becomes **required**. Delete `DEFAULT_K` and the optional fallback.
   - `generateBoardForRule(rule: Rule, rng: () => number, band: Band): Cell[]` — `band` becomes **required**. Delete `DEFAULT_CONFIG`.
   - No behavior change: the old defaults were exactly the Standard band (`k` 2–12, numbers 1–60, all four ops, operands 0–12), so every former no-band call is equivalent to passing `STANDARD`.
2. `src/game/state.ts` deletes its private `genRule` and imports `generateRule` from `@/game/board`. `startGame` and the `next-level` case call it with `getBand(state.band)` / the local `band`.
   - Keep `nextChallengeMode` in `state.ts` (challenge rotation is not generation).
   - Remove imports that become unused (`getKRange`, `ruleKRange`, `ruleKRange`'s type if any) so `noUnusedLocals` stays clean.
3. `test/board.test.ts`: pass `STANDARD` to every `generateRule`/`generateBoardForRule` call that omits a band. Keep the EASY/HARD cases as they are. No assertion changes.
4. Add two tests proving the shipped path uses the shared generator (add them to `test/board.test.ts` if it stays under 250 lines, otherwise to a new `test/state/rule-generation.test.ts`). **Round 2 correction (2026-12-03):** the original seeds (`seededRng(7)`, `seededRng(11)`) both put the expected `k` at the band floor, so a `{ mode, k: band.kMin }` stub passed. Use these decisive cases instead, and assert the **board** as well as the rule so both halves of the dedupe are bound:
   - **Start:** `const after = reduce(createInitialState(), { type: "start", mode: "multiples", band: "standard" }, quietRng)`; then with a fresh `quietRng` stream compute `const rule = generateRule("multiples", 1, q, STANDARD); const board = generateBoardForRule(rule, q, STANDARD);` and expect `after.rule` to equal `rule` and `after.board` to equal `board`. (`quietRng` = 0.5 yields `k = 3`, not the floor 2.)
   - **Next level:** `const s = makeState({ phase: "level-clear", level: 2, mode: "equality", band: "hard" })`; `const after = reduce(s, { type: "next-level" }, seededRng(11))`; then with a fresh `seededRng(11)` stream compute `generateRule("equality", 3, r, HARD)` followed by `generateBoardForRule(rule, r, HARD)` on the **same** stream (the shipped path draws `k` first, then the board) and expect `after.rule`/`after.board` to equal them. Equality/HARD has `k` 13–20, so a `band.kMin` (2) stub or a Standard-band call fails.
   - These must fail if `state` stops calling `board.generateRule`/`generateBoardForRule` (the verifier will mutate both).

## Files

- `src/game/board.ts`
- `src/game/state.ts`
- `test/board.test.ts` (and optionally new `test/state/rule-generation.test.ts` for the two new tests)

Do not touch `src/game/tick.ts`, `src/ui/*`, `src/main.ts`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base is 385 (T-050 merged); expect 385 + your new tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `rg -n "function genRule" src/` | No match — the private copy is gone. |
| 5 | `rg -n "generateRule" src/game/state.ts` | The only generation import/use; no local definition. |
| 6 | `wc -l src/game/state.ts src/game/board.ts test/board.test.ts` | All under 250; `state.ts` must be **smaller than 249** (it should drop ~15 lines). |
| 7 | `git diff --name-only` | Only the contract files. |

## Red evidence

Before the change, `rg -n "function genRule" src/` shows the duplicate, and `rg -n "generateRule\|generateBoardForRule" src/ test/` shows board.ts's versions referenced only by tests. Paste both, then the post-change `rg` results. The two new equivalence tests should pass before and after (they prove agreement, not sharing); the mutation is what proves the sharing.

## Edges

- Do not change the generation algorithm, draw order, or band config. The Standard substitution must leave every existing deterministic test green.
- `test/board.test.ts` must not exceed 250 lines; split the two new tests out if needed.
- No `any`, named exports.

## Out of scope

Any generation behavior change, B-033 (floating score), B-049 (enemy-cleared pause), and any UI file.
