# B-038 Two rule/board generation implementations exist; `board.ts` copies are test-only

Found during: post-T-045 review (2026-11-09).
Risk: medium (drift risk). `src/game/board.ts:17-38` exports `generateRule` and `generateBoardForRule`, while production uses a second implementation in `src/game/state.ts:71-137` (`genRule` + `generateBoard`). Both now share `ruleKRange`, but the draw expressions, defaults, and config plumbing are duplicated.

Evidence: `rg -n "generateRule|generateBoardForRule" src test` shows production imports only `allMatchesCleared` from `board.ts`; `generateRule`/`generateBoardForRule` are referenced by `test/board.test.ts` only. `src/game/board.ts:15` also carries its own `DEFAULT_K`/`DEFAULT_CONFIG` solely for those test-only paths.

Direction: make production call the `board.ts` generators (or delete them and test the real state path), so there is one rule-and-board generation source of truth; keep the tests pointed at the shipped path.
State: resolved (see docs/tasks/BACKLOG.md).
