# B-053 Title score strip CSS still describes a top-5 strip

Found during: T-060
Risk: low (cosmetic; misleads the next edit to the strip)
Evidence: `src/ui/styles-scores.css:46` — `/* Title score strip (top 5, compact) */`. T-060 changed the title strip to render `MAX_SCORES` (8) rows (`src/ui/screens.ts:194`), so the comment now contradicts the behavior it labels. The compact sizing below it (12px rows, `src/ui/styles-scores.css:47-55`) was chosen for 5 rows.
Direction: update the comment to say top 8 (`MAX_SCORES`) and confirm eight compact rows still fit the title screen, or remove the count from the comment so it cannot go stale again.
State: resolved (see docs/tasks/BACKLOG.md).
