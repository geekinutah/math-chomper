# T-066: Re-Scale When the HUD Appears (B-056)

Phase: 6 (remediation — layout correctness on height-constrained windows)
Depends on: T-064 (merged; `main.ts` is free). File-disjoint from T-065 (`src/game/*`).
Round: 1
Source: B-056 (verifier-filed during T-064). `applyScale` runs once at module init, when the title hides the HUD, so it reserves `hudH = 0`; starting a run shows a ~40 px HUD but the board is never re-sized, so on a height-constrained window the board can overflow the viewport.

## Required behavior

1. Convert `applyScale` in `src/main.ts` from a `const` arrow to a **hoisted function declaration** (`function applyScale(): void { ... }`) so `renderAll`, which runs at module init before the current definition, can call it.
2. Track the last HUD visibility at module scope: `let lastHudHidden: boolean | null = null;`.
3. In `renderAll`, after `hudEl.classList.toggle("hidden", s.phase === "title")`, re-scale only when the value changed:
   ```ts
   const hudHidden = s.phase === "title";
   hudEl.classList.toggle("hidden", hudHidden);
   if (hudHidden !== lastHudHidden) {
     lastHudHidden = hudHidden;
     applyScale();
   }
   ```
   Replace the existing `hudEl.classList.toggle(...)` line with this block. Do **not** call `applyScale` on every frame.
4. Keep the existing `window.addEventListener("resize", applyScale)` and the standalone initial `applyScale()` call. Everything else in `applyScale` is unchanged.

## Files

- `src/main.ts`

No test file: this is DOM layout wiring with no importable seam (the same class as B-047/B-051). The verifier will check the source and may mutate it; the phase-6 critic confirms the layout in a browser at a height-constrained viewport.

Do not edit `src/input/*`, `src/game/*`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass, unchanged count (base 408 or 408 + T-065's tests if merged first). |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/main.ts`. |
| 5 | `grep -n "function applyScale" src/main.ts` | One match (the hoisted declaration). |
| 6 | `grep -n "lastHudHidden" src/main.ts` | Declaration + the comparison + the assignment (3 occurrences). |
| 7 | `grep -c "applyScale()" src/main.ts` | At least 3: the initial call, the resize listener reference is without parens, the renderAll call, and the settings-change call. Report the exact count. |

## Red evidence

Describe the boot sequence in the report: `applyScale()` at module init runs while `#hud` has the `hidden` class (title phase), so `hudH = 0`; after `start`, the HUD is visible but nothing re-sizes. Optionally prove it with a quick Node/Playwright probe if available; otherwise state the source-level reasoning. No fake test output.

## Edges

- `renderAll` runs on every frame; the change must not cause per-frame layout writes.
- The first `renderAll` call must set `lastHudHidden` (null → `true`) and call `applyScale`; the start transition (`true` → `false`) must call it again.
- `applyScale` must be callable before its textual position (function declaration, not `const`).
- No `any`, no default export.

## Out of scope

The touch reserve computation (T-064), the canvas scale rule (T-051), and any other backlog item.
