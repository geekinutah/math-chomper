# B-040 `touch.ts` keeps a stale T-023 comment and a duplicate `TouchMode` type

Found during: post-T-045 review (2026-11-09).
Risk: low. `src/input/touch.ts:4-6` says "T-023 will own this type in src/storage.ts once that worktree merges" and defines a local `TouchMode`, but T-023 is long merged and `src/storage.ts:4` already exports the same type. Main imports `TouchMode` from storage for `attachTouchControls` (`src/main.ts:27,105`), while `attachTouch` declares its own structurally identical type.

Evidence: `src/input/touch.ts:4-6`; `src/storage.ts:4` — `export type TouchMode = "always" | "auto";`. The comment names a completed task and the duplicate type can drift.

Direction: import `TouchMode` from `@/storage` in `touch.ts` and delete the stale comment/local alias.
State: resolved (see docs/tasks/BACKLOG.md).
