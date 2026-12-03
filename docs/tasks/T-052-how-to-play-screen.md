# T-052: A Separate How to Play Screen (B-035)

Phase: 6 (remediation; the spec lists this as its own screen)
Depends on: T-047 (merged; `screens.ts` is free at 249 lines). File-disjoint from T-050 (`state`/`tick`) and T-051 (`main.ts`, `index.html`, `render/scale.ts`).
Round: 1
Source: B-035 (backlog, post-T-045 review). §11: title screen entries are Name, Play, **How to play**, Settings; screen 3 is "**How to play.** Six lines." Today the six lines are inlined under the title with no navigation control.

## Required behavior

1. New module `src/ui/how-to-play.ts`:

```ts
export const HOW_TO_PLAY_LINES: readonly string[];

export function renderHowToPlay(container: HTMLElement, onBack: () => void): void;
```

   It builds, once per container, a `.screen.screen-how-to-play` containing the heading "How to Play", a `ul.mc-howto-lines` with the six existing lines in their existing order (move them, do not rewrite them), and a `"Back"` `.mc-btn`. Each call stores the new `onBack` (a `WeakMap<HTMLElement, () => void>` or a refs object) and does not append a second screen. The six lines are:
   - "Arrow keys or WASD to move."
   - "Space or Enter to eat."
   - "Eat only what the rule names."
   - "Wrong eats cost a life."
   - "Enemies hurt you."
   - "Clear all matches to advance."
2. `src/ui/screens.ts`:
   - `SubScreen` gains `"how-to-play"`.
   - Remove the `HOW_TO_PLAY` constant and the inline `howTo` block from `buildScreens` (the title must no longer show the six lines).
   - Add a `"How to play"` button to the title, **between Play and Settings**, that calls `onOpenSubScreen("how-to-play")`.
   - Add a `howToPlayHost` `.mc-subscreen.hidden` div to the built screens and to `ScreenRefs`.
   - In `renderScreens`: show the host only when `state.phase === "title" && ss === "how-to-play"`, and call `renderHowToPlay(refs.howToPlayHost, () => refs.onOpenSubScreen?.("none"))` while it is visible.
   - `screens.ts` must stay **under 250 lines** (it is 249; this change should net negative by moving the markup out). If it cannot, report BLOCKED — do not split the file in this contract.
3. The title's Play and Settings buttons are unchanged.

## Files (change only these)

- `src/ui/how-to-play.ts` (new)
- `src/ui/screens.ts`
- `test/ui/how-to-play.test.ts` (new)
- `test/ui/screens.test.ts` (extend)

Do not edit `src/main.ts` (the `SubScreen` type flows through) or `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Tests to write

### `test/ui/how-to-play.test.ts` (`// @vitest-environment jsdom`)
1. **Six lines, in order.** `renderHowToPlay(host, onBack)` into a fresh div; read `.mc-howto-lines li` text contents; expect exactly the six strings above in order.
2. **Heading and no duplicate build.** Call `renderHowToPlay` twice on the same container; expect exactly one `.screen-how-to-play` in the container and one `ul`.
3. **The latest Back callback is used.** Render with `onBack1`, then re-render the same container with `onBack2`; click `"Back"` (use `buttonByText` from `./dom`); expect `onBack2` called once and `onBack1` not called.

### `test/ui/screens.test.ts` (extend; keep it under 250 lines)
4. **The title opens the screen.** `renderScreens(container, makeState({ phase: "title" }), onAction, "none", undefined, onOpenSubScreen)`; click the title's `"How to play"` button; expect `onOpenSubScreen` called with `"how-to-play"`.
5. **The six lines are not on the title.** With `subScreen === "none"`, the title screen contains no `.mc-howto-lines` item (the inline list is gone).
6. **The screen shows its content.** `renderScreens(..., "how-to-play", ...)`; expect the `.screen-how-to-play` not `.hidden` and six `.mc-howto-lines li`; click `"Back"` and expect `onOpenSubScreen("none")`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Baseline on this branch is 349; expect 349 + your new tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/ui/how-to-play.ts`, `src/ui/screens.ts`, `test/ui/how-to-play.test.ts`, `test/ui/screens.test.ts`. |
| 5 | `wc -l src/ui/screens.ts src/ui/how-to-play.ts test/ui/how-to-play.test.ts test/ui/screens.test.ts` | All under 250. |
| 6 | `grep -c "HOW_TO_PLAY" src/ui/screens.ts` | 0 — the constant moved out. |

## Red evidence to capture

Write test 4 and test 5 first: against the unmodified code there is no "How to play" button (query returns nothing) and the title contains six `.mc-howto-lines li` items. Paste the trimmed failures, then the pass.

## Edges

- Per-container caching: a second `renderHowToPlay` on the same element must not append another screen (test 2), and must update the callback (test 3).
- `renderScreens` keyboards no-ops? None — no key handling lives here.
- Do not change `main.ts`; `SubScreen` is imported as a type there and widens automatically.
- No `any`, named exports only.

## Out of scope

Restyling (the existing `.mc-howto*` CSS classes are reused), any settings/mode-select change, and B-041 (CSS length). B-034's level-clear card is T-056.
