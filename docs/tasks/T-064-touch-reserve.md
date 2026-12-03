# T-064: Touch Controls Do Not Cover the Board (B-048)

Phase: 6 (remediation — a phone play check the phase-6 critic requires)
Depends on: T-051 (merged) and T-059 (merged; `main.ts` is free). File-disjoint from T-063 (`src/game/*`, `src/render/canvas.ts`).
Round: 1
Source: B-048 (verifier-filed during T-051). `applyScale` reserves only HUD + 20 px, while the fixed d-pad occupies the bottom-left 180×180; on short/landscape phone viewports it covers the playfield.

## Required behavior

1. `src/input/touch.ts` exports a pure visibility helper and uses it internally:

```ts
export function touchVisible(mode: TouchMode, viewportWidth: number): boolean {
  return mode === "always" || viewportWidth < AUTO_VIEWPORT_PX;
}
```

   `attachTouch`'s `applyVisibility` uses `touchVisible(mode, window.innerWidth)` (same behavior as today: always, or under 800 px).
2. `src/main.ts` `applyScale` reserves the d-pad's height when it is visible:
   - `const TOUCH_RESERVE_PX = 190;`
   - `const reserve = touchVisible(settings.touch, availW) ? TOUCH_RESERVE_PX : 0;`
   - `availBoardH = availH - hudH - reserve - 20;`
   - `document.body.style.paddingBottom = reserve + "px";` so the flex-centred game sits above the reserved strip (the global `box-sizing: border-box` makes the body's content box shrink).
   - Set the padding to `"0px"` when no reserve, so toggling the setting restores the layout.
3. `onSettingsChange` in `main.ts` re-runs `applyScale()` after `attachTouchControls` when `s.touch !== settings.touch`, so changing the touch setting re-lays out immediately.

No CSS file changes; the d-pad and eat button keep their fixed positions.

## Files

- `src/input/touch.ts`
- `src/main.ts`
- `test/input/touch-visibility.test.ts` (new)

Do not edit `src/input/touch.css`, `src/ui/*`, `src/render/*`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Tests (`test/input/touch-visibility.test.ts`)

1. **Always is visible at any width.** `touchVisible("always", 0)`, `("always", 390)`, `("always", 2000)` → true.
2. **Auto is visible below 800.** `touchVisible("auto", 799)` → true; `("auto", 390)` → true.
3. **Auto is hidden at and above 800.** `touchVisible("auto", 800)` → false; `("auto", 1200)` → false.
4. **The reserve fits the phone case.** A pure arithmetic check: with `availW = 390`, `availH = 844`, `hudH = 40`, `reserve = 190`, `960 * computeScale(390, 844 - 40 - 190 - 20) <= 390` and `600 * computeScale(...) <= 844 - 40 - 190 - 20` (import `computeScale` from `@/render/scale`). Proves the board fits above the d-pad.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 397 (or 397 + T-063's tests if merged first); expect the base + your 4 tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/input/touch.ts`, `src/main.ts`, `test/input/touch-visibility.test.ts`. |
| 5 | `wc -l src/input/touch.ts src/main.ts test/input/touch-visibility.test.ts` | All under 250. |
| 6 | `grep -n "TOUCH_RESERVE_PX" src/main.ts` | Present, used once for the reserve and once for the padding. |

## Red evidence

Write tests 1–3 first; against the unmodified code `touchVisible` does not exist, so add only the exported helper returning `false` first, run (tests 1–2 fail), then implement. Paste the trimmed red and the pass. The browser-level layout is the phase-6 critic's check; this contract is gated by the unit tests and the build.

## Edges

- `availW`/`availH` are `window.innerWidth`/`innerHeight`; the helper takes the width only.
- Do not reserve space when touch is hidden (`mode: "auto"` at ≥800 px).
- `onSettingsChange` must not call `applyScale` before `settings = s` (the reserve reads the new mode). Place the call after the assignment.
- No `any`, named exports.

## Out of scope

Moving the d-pad into document flow, restyling it, the canvas scale rule itself, and every other backlog item.
