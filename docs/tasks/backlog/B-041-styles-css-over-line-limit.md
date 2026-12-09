# B-041 `src/ui/styles.css` exceeds the 250-line file limit

Found during: post-T-045 review (2026-11-09).
Risk: low. `AGENTS.md` says "Files under 250 lines. Split rather than grow." `src/ui/styles.css` is 331 lines; the largest TS files were split in T-042 to satisfy the same rule, but CSS was not audited.

Evidence: `wc -l src/ui/styles.css` → 331. The repo's verifier files note "no file over 250" primarily against `.ts`; `STATUS.md:65` records the T-042 audit as TS-only.

Direction: split the stylesheet by concern (base/HUD, screens, mode select, settings, scores, touch) or record in `AGENTS.md` that the limit applies only to TS. Prefer splitting, since the file is still growing.
State: resolved (see docs/tasks/BACKLOG.md).
