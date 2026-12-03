# T-056: The Level-Clear Card Shows the Score (B-034, part 2 of 2)

Phase: 6 (remediation)
Depends on: T-050 (auto-advance timer) and T-052 (screens host changes) — T-052 is merged; T-050 is in flight on `src/game/*` and does not touch `screens.ts`. File-disjoint from T-055 (`storage`/`mode-select`/`main`).
Round: 1
Source: B-034 (backlog). §3: "Every 3 levels, a one-second breather card **with the score**". §8: "Short pause, **score popup**, next board."

## Why (the gap)

`src/ui/screens.ts` renders the level-clear card as one line, `Level Clear! +${bonus}` (`renderScreens`, the `state.phase === "level-clear"` branch). The card never shows the run's score, so it is not the "breather card with the score" §3 asks for. T-050 owns the pause length (900 ms, 1000 ms every third level) and the auto-advance; this contract owns the card's content.

## Required behavior

1. Add a second line element to the level-clear screen, `levelClearScore`, class `mc-clear-score`, appended after the existing `levelClearText`.
2. In `renderScreens`' level-clear branch:
   - `refs.levelClearText.textContent = \`Level ${state.level} clear! +${bonus}\`` where `bonus = 25 + 5 * state.level` (same bonus arithmetic; the old text "Level Clear!" is fine to normalise to "Level N clear!").
   - `refs.levelClearScore.textContent = \`Score ${state.score}\``.
3. The card is shown/hidden exactly as today (`show(refs.levelClear, state.phase === "level-clear")`); no timer logic here.
4. No other screen changes. `screens.ts` is 239 lines and must stay under 250.

## Files (change only these)

- `src/ui/screens.ts`
- `test/ui/screens.test.ts`

Do not edit `src/game/*`, `src/main.ts`, `src/ui/how-to-play.ts`, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to write (`test/ui/screens.test.ts`)

1. **Bonus line.** Render `makeState({ phase: "level-clear", level: 4, score: 120 })`; the `.mc-clear-text` contains `"Level 4"` and `"+45"` (25 + 5×4).
2. **Score line.** Same render; the `.mc-clear-score` contains `"120"`.
3. **Every-third-level card also carries the score.** `{ phase: "level-clear", level: 3, score: 1000 }` → `.mc-clear-text` contains `"+40"` and `.mc-clear-score` contains `"1000"`.
4. **The card is not visible outside level-clear.** `makeState({ phase: "playing", level: 4, score: 120 })` → the `.screen-level-clear` has `.hidden` (the existing visibility behavior; guards against leaking the card into play).

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Rebase onto current `origin/main` (367 at claim time; T-050 may make it higher); expect the baseline + your new tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only origin/main` | Only `src/ui/screens.ts`, `test/ui/screens.test.ts`. |
| 5 | `wc -l src/ui/screens.ts test/ui/screens.test.ts` | Both under 250. |
| 6 | `grep -n "mc-clear-score" src/ui/screens.ts test/ui/screens.test.ts` | Present in both. |

## Red evidence to capture

Write test 2 first: against the unmodified code there is no `.mc-clear-score` element (query returns null). Paste the trimmed failure, then the pass.

## Edges

- Keep the existing level-clear text element and class; add the score line, do not replace the bonus line.
- The score is the run total, not the bonus.
- No timer/auto-advance logic in `screens.ts` — T-050 owns it.
- No `any`, named exports only.

## Out of scope

The pause length/auto-advance (T-050), enemy-cleared-level pauses, any styling beyond the new class name, and every other backlog item.
