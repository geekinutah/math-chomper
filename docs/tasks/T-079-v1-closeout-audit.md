# T-079: v1 Closeout Acceptance Audit

Phase: 6 (final acceptance — no code changes)
Depends on: T-074 and T-078 merged (this audit is the last gate before the `v1.0.0` tag).
Round: 1
Source: the 2026-12-09 v1 closeout. Wave 1 (T-070/T-071/T-072) and wave 2 (T-073/T-075/T-076/T-077, plus T-074/T-078) took the post-critic backlog through the loop. This audit checks the **integrated result**, not any single candidate.

## Role

This is a **verifier-only** task. Read `AGENTS.md`, `PRODUCT_SPEC.md`, `docs/agents/protocol.md`, `docs/agents/verifier.md`, `STATUS.md`, and `docs/tasks/BACKLOG.md`. Do not edit source, tests, the spec, the ledger, or the backlog index. You may write one backlog file in your worktree if you find a gap.

## Required checks

1. **Gate on the frozen commit.** Run `npm test`, `npm run typecheck`, `npm run build`; paste the actual output. Confirm the measured test/file count matches `STATUS.md`'s closeout line.
2. **Hygiene.** `git status --porcelain` empty; no file under `src/`, `test/`, or `src/ui/*.css` at 250+ lines (`wc -l`); no `.skip`, `.only`, `.todo`, `xit`, `xdescribe`, `@ts-ignore`, `@ts-nocheck`, or `eslint-disable` in `src/` or `test/`. The single deliberate `// @ts-expect-error rng is required` in `test/state/reduce-signature.test.ts` (T-074) is required and **exempt**: it asserts an error rather than suppressing one.
3. **Ledger truth.** For every task marked `done` in `STATUS.md` since T-046, `docs/tasks/evidence/T-0NN.md` exists. For every backlog item marked `resolved` by a T-0NN contract, the item file states that resolution. The only `open`/`accepted` items should be the documented lows: B-020, B-027, B-044, B-066, B-067, B-069, B-070, B-071 (and any item filed by this audit). B-072 is a resolved contract-wording conflict. Flag any high/medium item still open.
4. **Guard mutations** in a disposable worktree (`git worktree add --detach … <commit>`, install, mutate, remove+prune). Each must fail its named test:
   - duplicate `attachKeyboard(dispatch, () => state.phase);` in `src/main.ts` → `test/input/keyboard-wiring.test.ts` count assertion;
   - `void settingsForRunStart(settings, mode, band);` → the start-run assignment assertion (B-065);
   - delete the `settings,` line from the `renderScreens` options literal → the settings-field assertion (B-068), while `tsc` stays green;
   - reintroduce `import { COLS } from "./state"` in `src/game/tick.ts` → `test/game/import-graph.test.ts`.
5. **Shipped build.** Confirm `dist/index.html` references relative `./assets/...` paths (no absolute `/assets`), and that `npm run build` emits the three expected files. Do not require a browser.
6. **Spec spot-checks** (read-only, from the built source): reserve-first life consumption (`state.ts`/`transitions.ts`), no spawn on a level-clearing tick (`tick.ts`), 900/1000 ms card + `pendingSpawnAt` cleared on `next-level`, settings band/lastMode persistence path, and `COLS/ROWS/BOARD_SIZE = 6/5/30`. Name the file:line you checked.

## Files

No source or test edits. The only permitted write is one new `docs/tasks/backlog/B-###-slug.md` in the verifier worktree if a real gap appears.

## Acceptance

| # | Check | Expected |
|---|-------|----------|
| 1 | gate | All tests pass, typecheck 0, build 0; counts match the ledger. |
| 2 | hygiene | Clean tree, all files < 250, no skipped/relaxed tests. |
| 3 | ledger | Every `done` task has evidence; open items are only the documented lows. |
| 4 | mutations | All four mutations fail their named test (paste each). |
| 5 | build | `dist/index.html` uses `./assets/…`, three assets emitted. |
| 6 | spec | Each spot-check matches the spec text; no drift. |

## Report

Use the verifier format from `docs/agents/protocol.md`: Result (PASS/FAIL/BLOCKED), Task, Candidate, Commands run, Mutation check, Findings, Backlog items. PASS only if every check passes. This audit PASS is the last gate before the controller tags `v1.0.0`.

## Out of scope

Any code or test change, a new critic play session, the open lows B-066/B-067/B-069/B-070 (they are post-v1), and any spec edit.
