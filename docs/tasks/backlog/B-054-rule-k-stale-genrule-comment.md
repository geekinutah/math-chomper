# B-054 `rule-k.ts` comment still names the deleted `genRule`

Found during: T-058 (verifier, round 1)
Risk: low (misleading comment only; no behavior)
Evidence: `src/rules/rule-k.ts:6` — "generateRule (board.ts) and genRule (state.ts) — do not re-derive it at a call site." T-058 deleted `src/game/state.ts`'s private `genRule`; `rg -n "genRule" src/` now returns only this comment. The helper's only caller is `src/game/board.ts:8`.
Direction: Reword to name the single caller, e.g. "used by generateRule in board.ts", so the comment does not send a reader looking for a second copy.
State: resolved (see docs/tasks/BACKLOG.md).
