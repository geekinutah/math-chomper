# T-067: Make the Floating Score Visible (critic finding, B-058)

Phase: 6 (critic follow-up)
Depends on: T-063 (merged). File-disjoint from nothing in flight (all worktrees are clean).
Round: 1
Source: phase-6 critic play pass on `b669ca1`. The critic could not see any `+10` in three captures and noted the floater is drawn at the eaten cell **in the player's own green under the player sprite**. Geometry confirms it: `drawPlayer` is a `#3ddc6e` circle of radius 30 at the cell centre, and `drawFloater` paints `#3ddc6e` text at centre − 20…− 40 px, i.e. inside the circle for most of its 600 ms. The contract's colour choice was wrong.

## Required behavior

1. `src/render/canvas.ts`: the floater's `fillStyle` changes from `#3ddc6e` to the board text colour `#f4f1e8` (the `TEXT` constant already in the module). Keep the position, rise, font, size, 600 ms window, and playing-phase guard unchanged.
2. `test/render.test.ts`: make the fake context record the `fillStyle` active for each call, and assert the floater's `fillText` call used `#f4f1e8` (not the player green). This is the visibility guarantee; a colour regression then fails a test.

## Files

- `src/render/canvas.ts`
- `test/render.test.ts`

Do not touch `src/game/*`, `src/render/sprites.ts`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Tests

1. In the existing "a fresh floater is drawn" test, assert the `+10` fillText's recorded `fillStyle` is `#f4f1e8`.
2. Add a direct assertion that the colour is **not** `#3ddc6e` (the player colour), so the specific defect cannot return.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 414; expect 414 (assertions added, no new test) or 414 + any test you add. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/render/canvas.ts`, `test/render.test.ts`. |
| 5 | `grep -n "3ddc6e" src/render/canvas.ts` | No match (the floater no longer uses the player green). |
| 6 | `grep -n "TEXT" src/render/canvas.ts` | The one `TEXT` definition is used at both the cell and floater `fillStyle` sites (corrected at integration; the original count row was wrong). |

## Red evidence

Write the fillStyle assertion first against the current code: it fails with `expected "#3ddc6e" to be "#f4f1e8"`. Paste it, then the pass after the one-line change.

## Edges

- `FakeCtx` in `test/render.test.ts` records `{ method, args }`; extend it to `{ method, args, fillStyle }` (or a parallel field) without changing any existing assertion.
- The cell numbers also use `TEXT`; do not change them.
- No `any`, named exports.

## Out of scope

Any other critic finding, the game-over dimming, the title strip legend, and every other backlog item.
