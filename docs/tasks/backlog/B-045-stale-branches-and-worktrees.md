# B-045 Stale task branches and worktrees remain after completion

Found during: post-T-045 review (2026-11-09).
Risk: low (housekeeping). `AGENTS.md` says to remove a worktree after its branch is merged or its critic report is recorded. The main checkout is clean and has no extra worktrees, but several task branches remain locally/remotely: local `t-033-spawn-sig` (not merged into `main`), `integrate-t-001`, and remote `t-038-menu-button`, `t-039-replacement-spawn`, `t-040-ctx-dedup`, `t-041-rule-k-dedup`, `t-033-spawn-sig`.

Evidence: `git worktree list` shows only the main checkout; `git branch -a --no-merged main` shows `t-033-spawn-sig`; `git branch -a` lists the remote task branches above. All corresponding ledger tasks are `done`.

Direction: verify each branch is fully represented on `main`, then delete the merged local/remote branches; archive or delete `t-033-spawn-sig` only after confirming it is not unmerged work that was lost.
State: resolved (see docs/tasks/BACKLOG.md).
