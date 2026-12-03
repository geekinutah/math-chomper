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
4. Add two tests proving the shipped path uses the shared generator (add them to `test/board.test.ts` if it stays under 250 lines, otherwise to a new `test/state/rule-generation.test.ts`). **Round 3 correction (2026-12-03):** the round-2 oracle called `generateBoardForRule` itself, so mutating that function changed the expected board and the shipped board together (the assertion stayed green), and equality/HARD does not vary with level, so the `level + 1` increment was untested. Use an **independent** board oracle and a **level-sensitive** mode:
   - Import `generateBoard` from `@/rules/generate` and `getGenConfig` from `@/content/bands`; build the expected board with those, not with `generateBoardForRule`.
   - **Start:** `const after = reduce(createInitialState(), { type: "start", mode: "multiples", band: "standard" }, quietRng)`; with a fresh `quietRng` stream compute `const rule = generateRule("multiples", 1, q, STANDARD); const board = generateBoard(rule, q, getGenConfig(STANDARD));`. Assert `after.rule` equals `rule`, `after.rule` is `{ mode: "multiples", k: 3 }`, and `after.board` equals `board`.
   - **Next level (level-sensitive):** `const s = makeState({ phase: "level-clear", level: 2, mode: "multiples", band: "standard" })`; `const after = reduce(s, { type: "next-level" }, seededRng(108600))` (first draw ≈ 0.84994). With a fresh `seededRng(108600)` stream compute `generateRule("multiples", 3, r, STANDARD)` then `generateBoard(rule, r, getGenConfig(STANDARD))` on the same stream. Assert `after.rule` is `{ mode: "multiples", k: 6 }` (level 3 range 2–6; the stale `state.level` would yield 5), and `after.board` equals `board`.
   - These must fail if `state` stops calling `board.generateRule`/`board.generateBoardForRule`, if `board.generateBoardForRule` changes its internal config, or if the next-level call uses `state.level` instead of `state.level + 1`.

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
