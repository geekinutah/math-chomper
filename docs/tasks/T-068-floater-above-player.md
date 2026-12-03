# T-068: Lift the Floating Score Above the Player (B-059)

Phase: 6 (critic follow-up)
Depends on: T-067 (merged). File-disjoint from nothing in flight.
Round: 1
Source: B-059 (verifier-filed during T-067). After T-067 the floater is the board text colour, but it still starts 20–40 px above the cell centre — inside the player circle (radius 30) — so white text sits on bright green (~1.6:1 contrast). The label is legible only by luck.

## Required behavior

1. `src/render/canvas.ts`: the floater's vertical position moves above the sprite. Change the label's y from `y + CELL / 2 - 20 - rise` to `y + 8 - rise` (near the top edge of the eaten cell; with the player circle's top at `y + 20`, the 20 px label clears it). Everything else (x centred, `TEXT` colour, `20px monospace`, 20 px rise over 600 ms, playing-phase guard) is unchanged.
2. `test/render.test.ts`: the "a fresh floater is drawn" test additionally asserts the label's y is **above the player circle's top** for cell row 2 — i.e. `y < 270` (cell y=250, centre 300, circle top 270) — so a regression back onto the sprite fails.

## Files

- `src/render/canvas.ts`
- `test/render.test.ts`

Do not touch `src/render/sprites.ts`, `src/game/*`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass, 414 (assertions changed, no new test). |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/render/canvas.ts`, `test/render.test.ts`. |
| 5 | `grep -n "y + 8 - rise" src/render/canvas.ts` | One match. |

## Red evidence

Add the `y < 270` assertion first: against T-067's position it fails with `expected 276.67 to be less than 270`. Paste it, then the pass.

## Edges

- Keep the rise direction (upward) and the 600 ms window; only the starting y changes.
- The label may overlap the cell above as it rises; that is normal floating-text behaviour.
- No `any`, named exports.

## Out of scope

Any other critic or verifier finding (B-060 initial fill, game-over dimming, title legend).
