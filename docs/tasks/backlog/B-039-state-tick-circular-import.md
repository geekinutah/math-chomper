# B-039 `state.ts` and `tick.ts` import each other

Found during: post-T-045 review (2026-11-09).
Risk: low. `src/game/state.ts:5` imports `handleTick` from `./tick`, and `src/game/tick.ts:2` imports `handleEnemyHit` from `./state`. The cycle works at runtime because the calls are deferred, but it blurs which module owns collision/life-loss behavior and makes the files harder to split.

Evidence: `src/game/state.ts:5` — `import { handleTick } from "@/game/tick";`; `src/game/tick.ts:2` — `import { COLS, handleEnemyHit } from "./state";`. `tsc --noEmit` accepts it; no test pins the dependency direction.

Direction: move collision/life-loss handling into a leaf module that both reducers import, or invert the tick dependency with a callback, so `state` and `tick` are one-way.
State: resolved (see docs/tasks/BACKLOG.md).
