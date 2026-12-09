# B-067 `MAX_SCORES` is defined twice and can drift

Found during: T-076
Risk: low
Evidence: `src/storage.ts:24` has a private `const MAX_SCORES = 8;` and `src/ui/scores.ts:5` has `export const MAX_SCORES = 8;`, two independent constants. The title strip renders `(scores ?? []).slice(0, MAX_SCORES)` from `src/ui/screens.ts:194` (UI copy) while storage keeps its own top-8 cap (`src/storage.ts:142`). If either constant changes alone, the title strip and the stored list disagree — the exact regression B-037 fixed. The CSS comment at `src/ui/styles-scores.css:46` now names `MAX_SCORES` without saying which one.
Direction: export a single constant (or derive both) from one module and import it in the other layer.
State: open
