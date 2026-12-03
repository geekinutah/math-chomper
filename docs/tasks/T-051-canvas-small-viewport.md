# T-051: Canvas Fits Small Viewports (B-032)

Phase: 6 (remediation — the phase-6 checklist requires a viewport under 800 px)
Depends on: T-046 (merged). `src/main.ts` is free. File-disjoint from T-050 (`state`/`tick`), T-052 (`src/ui/*`), T-048, T-049.
Round: 1
Source: B-032 (backlog, post-T-045 review). §6 "Touch works on a phone"; §12 "Canvas internal resolution 960×600, integer-scaled to fit the window"; `docs/agents/critic.md`: phase 6 requires "a viewport under 800 px".

## The spec conflict, and the controller's ruling

§12's "integer-scaled to fit the window" cannot hold when the window is smaller than 960×600: no positive integer scale fits 390 px. `src/main.ts:178` resolves that contradiction by clamping to `Math.max(1, ...)`, which keeps a 960 px canvas on a 390 px phone and clips the board. That is the bug.

**Ruling:** "fit the window" wins below 1×; integers win at and above 1×. Upscaling stays whole-step (crisp pixels); below the design size the scale is fractional so the whole board and HUD fit. This is the only reading that satisfies §6 and the critic checklist. It is recorded as a §12 amendment proposal awaiting Mike in `STATUS.md`; the implementation does not edit the spec.

## Required behavior

1. New module `src/render/scale.ts`:

```ts
export const DESIGN_W = 960;
export const DESIGN_H = 600;

/** Whole steps at or above 1×; a fractional fit below it. */
export function computeScale(availW: number, availH: number): number;
```

   - `fit = Math.min(availW / DESIGN_W, availH / DESIGN_H)`.
   - If `fit` is not finite or `<= 0`, return `1` (degenerate window; the callers still set a size).
   - If `fit >= 1`, return `Math.floor(fit)` (never upscale by a fraction).
   - Otherwise return `fit` unchanged (fractional downscale).
2. `src/main.ts` `applyScale` uses `computeScale(availW, availBoardH)` instead of its inline `Math.max(1, Math.min(Math.floor(...)))`. Everything else in `applyScale` (HUD max width, board wrap, `#game` width) stays.
3. `index.html` adds a belt-and-braces rule to the existing `<style>` block: `#board { max-width: 100%; height: auto; }`. Do not touch `src/ui/styles.css` (B-041).

## Files (change only these)

- `src/render/scale.ts` (new)
- `src/main.ts`
- `index.html`
- `test/render/scale.test.ts` (new)

Do not edit `src/ui/styles.css`, `src/render/canvas.ts`, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to write (`test/render/scale.test.ts`)

1. **Whole-step upscale.** `computeScale(1920, 1200) === 2`; `computeScale(2500, 1300) === 2` (2.6 × and 2.16 × floor to 2); `computeScale(2880, 1800) === 3`.
2. **Exactly 1× and the 1× plateau.** `computeScale(960, 600) === 1`; `computeScale(1000, 700) === 1`; `computeScale(1919, 1199) === 1`.
3. **Phone width fits.** `computeScale(390, 844)` is `390 / 960` (`toBeCloseTo`), and `960 * computeScale(390, 844) <= 390`.
4. **Height-constrained downscale.** `computeScale(1200, 300) === 0.5`; `computeScale(4000, 500)` is `500 / 600` (`toBeCloseTo`), and `600 * computeScale(4000, 500) <= 500`.
5. **Both dimensions fit.** For a sample grid of `availW`/`availH` pairs (`390×844`, `768×1024`, `960×600`, `1366×768`, `1920×1080`): `960 * scale <= availW + 1e-9` and `600 * scale <= availH + 1e-9`.
6. **Degenerate inputs.** `computeScale(0, 0) === 1`; `computeScale(-10, 600) === 1`; `computeScale(NaN, 600) === 1`; `computeScale(960, Infinity)` returns `1` or a finite value that does not overflow (assert `Number.isFinite`).

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Baseline on this branch is 349; expect 349 + your new tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/render/scale.ts`, `src/main.ts`, `index.html`, `test/render/scale.test.ts`. |
| 5 | `wc -l src/render/scale.ts src/main.ts test/render/scale.test.ts` | All under 250. |
| 6 | `grep -n "Math.max(1" src/main.ts` | No match — the clamp-to-1 is gone. |

## Red evidence to capture

Write test 3 first. Against the unmodified code there is no `computeScale` (import error is not acceptable red), so first add the module as a **one-line passthrough** `export function computeScale(w,h){ return Math.max(1, Math.min(Math.floor(w/960), Math.floor(h/600))); }`, run test 3 (it fails: 390 → 1, width 960 > 390), then implement the real rule. Paste the trimmed red and the pass.

## Edges

- Keep `availBoardH = availH - hudH - 20` in `main.ts`; the helper takes the already-reserved height.
- Do not change the canvas's internal `width`/`height` (still 960×600) — only the CSS size.
- `Infinity`/`NaN` must not produce `Infinity`-wide CSS.
- No `any`, named exports only.

## Out of scope

CSS refactoring (B-041), the touch d-pad layout, and the actual browser screenshot check — that belongs to the phase-6 critic pass. This contract is verified by the unit tests plus the merged gate.
