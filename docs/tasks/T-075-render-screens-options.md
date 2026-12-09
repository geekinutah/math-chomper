# T-075: Replace `renderScreens`' Ten Positional Parameters with an Options Object (B-042)

Phase: 6 (v1 closeout wave 2 — structural)
Depends on: T-072 (merged; `main.ts` is at 212 lines and must stay under 250). File-disjoint from T-073/T-076/T-077.
Round: 1
Source: B-042. `src/ui/screens.ts:149-160` declares ten parameters, several optional and same-shaped (`scores`, `settings`, and five callbacks). `src/main.ts:151-166` passes them positionally with no names; the UI tests fill in `undefined` placeholders (`test/ui/screens.test.ts:53,71,81,88,95,135,145`). Reordering one is easy to mis-wire and hard to read.

## Required behavior

1. Add an exported interface in `src/ui/screens.ts`:

```ts
export interface ScreenOptions {
  state: GameState;
  onAction: (a: Action) => void;
  subScreen?: SubScreen;
  settings?: Settings;
  onOpenSubScreen?: (s: SubScreen) => void;
  onModeSelect?: (mode: GameMode, band: BandName) => void;
  onSettingsChange?: (s: Settings) => void;
  onResetScores?: () => void;
  scores?: ScoreEntry[];
  onScoreSave?: (name: string) => void;
}
```

2. Change the signature to `export function renderScreens(container: HTMLElement, options: ScreenOptions): void`. Inside, read the fields from `options` (destructure at the top is fine). The body's behavior is unchanged: same refs assignment, same visibility rules, same defaults (`subScreen ?? "none"`).
3. `src/main.ts`: convert the call to a single object literal with the same argument order/values:
   `renderScreens(screensEl, { state: s, onAction: dispatch, subScreen, settings, onOpenSubScreen: …, onModeSelect: …, onSettingsChange, onResetScores, scores, onScoreSave: showInitials ? onScoreSave : undefined })`.
4. `test/ui/screens.test.ts`: convert every call to the object form; remove the `undefined` placeholders. Do not change what any test asserts.

## Files (change only these)

- `src/ui/screens.ts`
- `src/main.ts`
- `test/ui/screens.test.ts`

If `screens.ts` would exceed 250 lines (it is at 244), move `ScreenOptions` into a new `src/ui/screen-options.ts` and import it — but only if needed; otherwise keep it in `screens.ts`. Do not touch any other test or `src/` file, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to write / update

No new behavior, so no new assertions are required — but add one small test that the options path is wired, e.g. pass `{ onOpenSubScreen }` (no `subScreen`) and assert clicking **Settings** invokes it (`"settings"`), proving the callback is read from the object rather than a positional slot. Keep every existing test and assertion intact otherwise.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 440; expect 440 + your new test (if added). |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/ui/screens.ts`, `src/main.ts`, `test/ui/screens.test.ts` (plus `src/ui/screen-options.ts` only if the line limit forced it). |
| 5 | `rg -n "renderScreens\(" src test` | Two-argument calls only (`container`, options object); no positional `"none"` / `undefined` placeholders in `test/ui/screens.test.ts`. |
| 6 | `wc -l src/ui/screens.ts src/main.ts test/ui/screens.test.ts` | Every file under 250. |
| 7 | `git diff -- test/ui/screens.test.ts \| rg "^-.*expect\\("` | Empty — no assertion removed. |

## Red evidence

There is no behavioral red for a signature refactor. Capture a compile-level red: change the signature to the options object **first**, run `npm run typecheck`, and paste the errors at the unchanged `main.ts`/test call sites. Then update the call sites and paste the green gate. Do not invent output.

## Edges

- `SubScreen` now includes `"how-to-play"`; the options interface must keep `subScreen?: SubScreen`, not a narrower literal union.
- `onScoreSave` stays optional so `showInitials ? onScoreSave : undefined` keeps working.
- Do not add a second exported render function; change the one call path.
- No `any`, named exports.

## Out of scope

The screen internals (title/mode-select/settings/scores behavior), `renderModeSelect`, the main loop, B-039/B-043/B-053/B-054/B-060/B-063/B-064, and any spec or ledger edit.
