# T-060: Title Score Strip Shows All 8 (B-037)

Phase: — (display fix)
Depends on: T-056 (merged; `screens.ts` is 244 lines). File-disjoint from T-058 and T-059.
Round: 1
Source: B-037 (backlog, post-T-045 review). §3: "High scores: **top 8**". `renderScreens` renders the title strip with `(scores ?? []).slice(0, 5)`.

## Required behavior

1. In `src/ui/screens.ts`, the title strip renders up to `MAX_SCORES` (the existing `ui/scores` constant, 8) instead of the hardcoded 5: `(scores ?? []).slice(0, MAX_SCORES)`.
2. No other behavior changes. The game-over screen already uses `MAX_SCORES`.
3. `screens.ts` must stay under 250 lines (244 now).

## Files

- `src/ui/screens.ts`
- `test/ui/screens.test.ts`

## Tests (`test/ui/screens.test.ts`)

1. **Eight stored scores → eight visible rows.** Build 8 `ScoreEntry`s, render `renderScreens(container, makeState({ phase: "title" }), onAction, "none", undefined, undefined, undefined, undefined, undefined, entries)`; count the non-hidden `.mc-score-row` elements under `.mc-title-scores` → 8.
2. **Three stored scores → three rows.** Same with 3 entries → 3 (no padding).
3. Keep every existing test unchanged.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 385; expect 385 + your new tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `rg -n "slice\(0, 5\)" src/ui/screens.ts` | No match. |
| 5 | `git diff --name-only` | Only `src/ui/screens.ts`, `test/ui/screens.test.ts`. |
| 6 | `wc -l src/ui/screens.ts test/ui/screens.test.ts` | Both under 250. |

## Red evidence

Write test 1 first: against the unmodified code, 8 entries render 5 rows. Paste the failure (expected 8, received 5), then the pass.

## Edges

- The title strip is hidden when the score list is empty; do not change that.
- Use the existing `MAX_SCORES` export; do not hardcode 8.
- No `any`, named exports.

## Out of scope

The game-over list, the score storage cap, B-050 (clear-score CSS), and any other backlog item.
