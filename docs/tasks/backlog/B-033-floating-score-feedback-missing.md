# B-033 Correct eats have no floating +10 / +15 feedback

Found during: post-T-045 review (2026-11-09).
Risk: medium. Spec §3 says "+10 for every correct eat ... Floating `+10` on the cell", and §10 says "Show a floating `+10` or `+15` on a correct eat." Scoring is implemented in `src/game/state.ts:154-174`, but nothing renders a transient floater. `src/render/canvas.ts` only draws the current board/actors, `src/ui/hud.ts` only shows the running total, and `rg "floating|popup|\\+10|\\+15" src` finds no render path.

Evidence: `src/game/state.ts:155-156` computes `points`; `src/render/canvas.ts:68-89` has no score-delta drawing. The player sees the HUD number change but not the per-eat reward the spec asks for.

Direction: add a short-lived score-popup effect on correct eats (a small `render/floaters` module or a transient field in view state), showing `+10` or `+15` at the eaten cell; keep score truth in the reducer.
State: resolved (see docs/tasks/BACKLOG.md).
