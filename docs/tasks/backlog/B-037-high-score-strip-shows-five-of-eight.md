# B-037 Title high-score strip shows 5 of the 8 stored scores

Found during: post-T-045 review (2026-11-09).
Risk: low, possibly intentional. Spec §3 and §10 keep a local top 8; §11 says the title shows a "High score strip" without a count. `renderScreens` slices the title strip to 5 (`src/ui/screens.ts:203`), while the game-over list and storage use 8 (`src/ui/scores.ts:5`, `src/storage.ts:23`).

Evidence: `src/ui/screens.ts:203` — `renderScoreList(refs.titleScores, (scores ?? []).slice(0, 5))`. A player with 8 saved scores sees only the top 5 on the title.

Direction: decide whether the title strip is intentionally short; if not, render all 8 or show a "+3 more" hint. If intentional, note it in the spec so it is not re-filed.
State: resolved (see docs/tasks/BACKLOG.md).
