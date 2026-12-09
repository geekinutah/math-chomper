# B-043 `defaultRng` is mutable module-level state in the reducer layer

Found during: post-T-045 review (2026-11-09).
Risk: low. `src/game/state.ts:56-60` keeps `lcgState` at module scope and advances it whenever `reduce` is called without an explicit rng. Production always passes the `main.ts` rng, and tests pass seeded rngs, so the fallback is mostly dead — but if anything ever calls `reduce` without an rng it silently shares hidden global state across all callers, undermining the deterministic-generation rule.

Evidence: `src/game/state.ts:56-60` — module-scoped `let lcgState = 1`; `:196-197` — `const r = rng ?? defaultRng;`. `src/main.ts:31,95` always supplies `rng`. No test exercises the fallback path.

Direction: remove the fallback (make `rng` required) or construct a fresh seeded stream per call; do not keep mutable hidden state in `src/game`.
State: resolved (see docs/tasks/BACKLOG.md).
