# B-046 Phase 6 was marked complete without the mobile/settings checks it requires

Found during: post-T-045 review (2026-11-09).
Risk: medium (process). `STATUS.md:32,36` record critic "yes" for T-026 and T-030, and `STATUS.md:68-70` says all Mike-requested work is complete. But the phase-6 checklist in `agents/critic.md` asks for a viewport under 800 px and a settings pass, and the current tree fails both: B-032 (960 px canvas on a 390 px viewport) and B-030 (band/modes settings ignored). The B-029 reserve-life bug is also a §3/§10 rule failure that the current tests do not cover.

Evidence: `agents/critic.md` "Play log must include ... On phase 6, pause, mute, a high-score entry, and a viewport under 800 px." `STATUS.md:68-70`; browser results recorded in B-030/B-032. `npm test` is green at 335, so the gate does not exercise these integration behaviors.

Direction: before declaring v1 done, run a fresh critic/verifier pass on current `main` against the explicit phase-6 checklist, add a repeatable small-viewport check to the process, and schedule the resulting items (B-029 through B-034) rather than relying on the earlier critic pass.
State: resolved (see docs/tasks/BACKLOG.md).
