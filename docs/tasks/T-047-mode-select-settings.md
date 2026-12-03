# T-047: Mode Select Honors Settings (B-030)

Phase: 6 (remediation — the §13 parent controls are placebos on the current tree; see B-046)
Depends on: none (file-disjoint from T-046: this contract touches `src/ui/*`, not `src/game/*` or `src/main.ts`)
Round: 1
Source: B-030 (backlog, post-T-045 review). `docs/how-this-was-built.md` "What to try first" names B-030 explicitly as a small, bounded item; B-046 directs scheduling B-029 through B-034.

## Why (the gap)

`PRODUCT_SPEC.md` §11.2 ("Band picker ... Remembers last choice") and §13 ("Band", "Modes enabled (all on by default)") make band and enabled-modes parent settings that must affect what the player can pick. The settings screen persists both (`src/storage.ts:84-114`), but the mode picker never reads them: `src/ui/mode-select.ts:122-123` hardcodes `mode: "multiples", band: "standard"`, and the renderer takes no `Settings`. A browser check on 2026-11-09 set band Hard and unchecked Factors, yet the picker still started Multiples/Standard and offered Factors.

Scope note: this contract makes the picker **honor** the settings for the current session. Persisting the player's own last pick across reloads is B-031 (separate contract).

## Required behavior

`renderModeSelect` gains a required `settings` parameter:

```ts
export function renderModeSelect(
  container: HTMLElement,
  settings: Settings,
  onModeSelect: (mode: GameMode, band: BandName) => void,
  onBack: () => void,
): void
```

Import `Settings` as a **type-only** import from `@/storage` (`import type { Settings } from "@/storage";`). `src/ui/settings.ts` already imports `GAME_MODES` from this module at runtime, so a value import here would create a module cycle; the type import erases.

1. **Enabled set.** A mode is enabled when `settings.modes[id] === true`. Disabled mode buttons get `disabled = true` and the class `mc-choice-disabled`; enabled buttons get `disabled = false` and no such class. Clicking a disabled button must not change the selection (the browser suppresses click on a disabled button; add a defensive early return in the handler too).
2. **All-disabled fallback (fail open).** If every mode is disabled, treat all six as enabled. A misconfigured parent must not leave the game unplayable.
3. **Initial selection.** On first build the selected mode is the first enabled mode in `GAME_MODES` order, and the selected band is `settings.band`.
4. **Mode selection survives re-render.** On later renders, keep the previously selected mode if it is still enabled; otherwise fall back to the first enabled mode. (The mode-select screen is re-rendered on every animation frame, so a selection must not be reset by an unrelated render.)
5. **Band selection.** Apply `settings.band` when the screen is first built and whenever the `settings` object identity differs from the last one applied (`refs.settings !== settings`). Do **not** re-apply a band the player just tapped when the same `settings` object is rendered again.
6. **Play** dispatches the currently selected mode and band, filtered as above.
7. **Back** is unchanged.

## Files (change only these)

- `src/ui/mode-select.ts` — signature, enabled filtering, initial selection, band rule.
- `src/ui/screens.ts` — pass `settings ?? DEFAULT_SETTINGS` into `renderModeSelect`. **`screens.ts` is 249 lines and the 250-line rule is `< 250`:** this edit must be line-neutral (fold the new argument onto an existing line) or shorter. If you cannot do it without adding a line, report BLOCKED — do not split `screens.ts` in this contract.
- `test/ui/mode-select.test.ts` — update the three existing calls for the new signature and add the tests below.

Do **not** touch `src/main.ts`, `src/storage.ts`, `src/game/*`, or `src/ui/settings.ts`. Do not edit `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Tests to write (`test/ui/mode-select.test.ts`, `// @vitest-environment jsdom`)

Build settings locally. A fresh `document.createElement("div")` container per test (the module caches refs in a `WeakMap` keyed by container, so a shared container would leak state):

```ts
function makeSettings(overrides: Partial<Settings> = {}): Settings {
  return {
    band: "standard",
    modes: { multiples: true, factors: true, primes: true, equality: true, inequality: true, challenge: true },
    mute: false,
    touch: "auto",
    ...overrides,
  };
}
```

1. **Defaults → multi/standard.** `renderModeSelect(host, makeSettings(), onSelect, onBack)`, click Play. Expect `onSelect("multiples", "standard")`.
2. **A chosen mode + band is dispatched.** Click `"Factors"`, click `"Hard"`, click `"Play"`. Expect `onSelect("factors", "hard")`.
3. **Settings band is the default.** `makeSettings({ band: "hard" })`, click Play immediately. Expect `onSelect("multiples", "hard")` (proves the literal `"standard"` default is gone).
4. **A disabled mode is disabled and not selectable.** `const modes = { ...allOn, factors: false }`; `makeSettings({ modes })`. Expect `buttonByText(host, "Factors").disabled === true`. Click `"Factors"`, then `"Play"`. Expect `onSelect("multiples", "standard")` — not factors.
5. **Enabled modes are not disabled.** With default settings, `buttonByText(host, "Factors").disabled === false`.
6. **All modes disabled → fail open.** `makeSettings({ modes: { multiples: false, factors: false, primes: false, equality: false, inequality: false, challenge: false } })`. Every one of the six mode buttons has `disabled === false`, and Play dispatches `("multiples", "standard")`.
7. **Selection survives a same-settings re-render.** Call `renderModeSelect` once with a settings object, click `"Primes"`, call `renderModeSelect` again with the **same** object, click Play. Expect `onSelect("primes", "standard")`.
8. **Band tap survives a same-settings re-render.** Click `"Easy"`, re-render with the same object, click Play. Expect `onSelect("multiples", "easy")`.
9. **A changed settings object re-applies its band.** Render with `makeSettings({ band: "easy" })`, then render with a **new** `makeSettings({ band: "hard" })`, click Play. Expect `onSelect("multiples", "hard")`.
10. **Back** still dispatches `onBack` once and never `onModeSelect`.

Use the existing `test/ui/dom.ts` helper `buttonByText(root, text)`. Keep the file under 250 lines; if it grows, split the settings-related cases into `test/ui/mode-select-settings.test.ts` (both new files are in scope if you split; say so in the report).

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Baseline is 335 (this contract replaces 3 existing mode-select tests and adds the new ones). |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/ui/mode-select.ts`, `src/ui/screens.ts`, `test/ui/mode-select.test.ts` (plus a split `test/ui/mode-select-settings.test.ts` if used). |
| 5 | `wc -l src/ui/screens.ts src/ui/mode-select.ts test/ui/mode-select*.ts` | Every file under 250 lines. `screens.ts` must stay at 249 or fewer. |
| 6 | `npm test -- test/ui/screens.test.ts` | All pass unchanged — `renderScreens` with `settings` omitted still renders the picker with `DEFAULT_SETTINGS`. |

## Red evidence to capture

Add test 3 first (settings band `"hard"` → Play expects `"hard"`). Against the unmodified code it fails with `"standard"` (the literal default). Add test 4; the disabled-mode assertion fails because the button does not exist as disabled and Factors is still selectable. Paste the trimmed failures, then the pass.

## Edges

- `settings.modes` is a complete `Record<GameMode, boolean>` from `loadSettings`, but the type permits a partial literal only via `as`; do not weaken the type.
- The button label is the only handle the tests use; do not rename labels.
- Do not add CSS; `disabled` is the functional state. Restyling is B-041-adjacent and out of scope.
- Named exports, no default exports, no `any`.

## Out of scope

B-031 (persist the last pick across reloads), B-035 (separate How to Play screen), any `src/main.ts` or storage change, and any spec/ledger edit.
