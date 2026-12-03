# T-069: One Keydown, One Action — the Level-Clear Card Must Show (critic finding, B-061)

Phase: 6 (critic follow-up — a phase-6 objective that unit tests missed)
Depends on: T-050/T-056 (the card and timer) and T-066 (merged; `main.ts` free). File-disjoint from nothing in flight.
Round: 1
Source: phase-6 critic play pass on `b669ca1` (NOT MET). Three level clears via Space never showed the card: `attachKeyboard`'s Space handler dispatches `eat`, which synchronously sets `phase: "level-clear"`, and the separate `onAdvanceKey` window listener — registered later on the same event — then sees that phase and dispatches `next-level`. One keypress both eats the last match and skips the card it caused. Touch clears show the card; keyboard clears never do.

## Required behavior

1. `src/input/keyboard.ts` gains a pure mapping function and uses it in the handler:

```ts
export function keyAction(key: string, phase: Phase): Action | null;
```

   - Move keys (`MOVE_KEYS`): `{ type: "move", dir }` only when `phase === "playing"`, else `null`.
   - `" "` / `"Enter"`: `{ type: "eat" }` when `playing`; `{ type: "next-level" }` when `level-clear`; else `null`.
   - `"Escape"`: `{ type: "pause" }` when `playing`; `{ type: "resume" }` when `paused`; else `null`.
   - `"r"` / `"R"`: `{ type: "restart" }` when `game-over`; else `null`.
   - Anything else: `null`.

   The handler reads `getPhase()` **once**, computes the single action, and dispatches it. The phase that decides Space is therefore the phase **before** the dispatch; a keypress that eats the last match cannot also advance.

2. Preserve today's `preventDefault` behavior: arrows, Space, and Enter always prevent default; Escape always prevents default; `r`/`R` prevents default only on game-over. Preserve the `e.repeat` guard for Escape and `r`/`R`.
3. `src/main.ts`: delete the `onAdvanceKey` function and its `window.addEventListener("keydown", onAdvanceKey)`. The skip now lives in the keyboard handler. Nothing else changes.

## Files

- `src/input/keyboard.ts`
- `src/main.ts`
- `test/input/keyboard.test.ts` (new; pure-function tests, no jsdom needed)

Do not edit `src/game/*`, `src/ui/*`, `PRODUCT_SPEC.md`, `STATUS.md`, `docs/tasks/BACKLOG.md`.

## Tests (`test/input/keyboard.test.ts`)

1. **Space at the moment of a clear eats only.** `keyAction(" ", "playing")` equals `{ type: "eat" }` — never `next-level`. (This is the bug: the old design produced both.)
2. **Space on the card skips.** `keyAction(" ", "level-clear")` equals `{ type: "next-level" }`.
3. **Enter mirrors Space** in both phases.
4. **Space elsewhere is inert.** `title`, `paused`, `game-over` → `null`.
5. **Arrows only move while playing.** `ArrowLeft`/`a` at `playing` → `{ type: "move", dir: "left" }`; at `level-clear`/`paused` → `null`.
6. **Esc toggles pause.** `playing` → pause; `paused` → resume; `level-clear` → `null`.
7. **R restarts only on game-over.** `game-over` → `{ type: "restart" }`; `playing` → `null`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 414; expect 414 + your tests. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `git diff --name-only` | Only `src/input/keyboard.ts`, `src/main.ts`, `test/input/keyboard.test.ts`. |
| 5 | `grep -n "onAdvanceKey" src/main.ts` | No match. |
| 6 | `grep -n "next-level" src/input/keyboard.ts` | Present in the Space/Enter branch. |
| 7 | `wc -l src/input/keyboard.ts src/main.ts test/input/keyboard.test.ts` | All under 250. |

## Red evidence

Write test 1 first against the current design. The pure function does not exist yet, so add only its signature with the **old split behavior** modelled (`keyAction(" ", "playing")` returning eat and a separate `next-level` path) or, more directly, show the live bug with Playwright if available: clear a level with Space and observe `phase` never stays `level-clear`. Paste whichever evidence you produce; do not invent test output.

## Edges

- One keydown must produce at most one action in every phase.
- The card's auto-advance (T-050) is unchanged; Space remains a skip once the card is up.
- No `any`, named exports.

## Out of scope

The card's content (T-056), auto-advance timing (T-050), the floater (T-068), and every other critic note.
