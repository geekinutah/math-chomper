# T-057: Split `styles.css` Under the 250-Line Rule (B-041)

Phase: — (process/cleanup)
Depends on: T-051 (merged; `index.html` is free). File-disjoint from T-050 (`src/game/*`, test fixtures), T-055 (`storage`/`mode-select`/`main`), T-056 (`src/ui/screens.ts`).
Round: 1
Source: B-041 (backlog, post-T-045 review). `AGENTS.md`: "Files under 250 lines. Split rather than grow." `src/ui/styles.css` is 331 lines; T-042 split the large TS files but CSS was never audited.

## Required behavior

Split `src/ui/styles.css` into three files **without changing any rule**, preserving cascade order:

- `src/ui/styles.css` — keep original lines 1–78 (variables, reset, body, `.hidden`, HUD, `.life`).
- `src/ui/styles-screens.css` — original lines 79–251 (screens, `.mc-btn`, how-to, clear text, overline/stat, paused/hint, sub-screen host, `.mc-choice`, mode select, settings, actions).
- `src/ui/styles-scores.css` — original lines 252–331 (high scores, title strip, initials).

**The split must be a pure move:** `cat src/ui/styles.css src/ui/styles-screens.css src/ui/styles-scores.css` must be **byte-identical** to the original `styles.css`. Do not reorder, reformat, rename, add, or delete a rule or comment. (This is the acceptance check; it is why the boundary lines are given exactly.)

`index.html` replaces the single stylesheet link with three links, in that same order:
```html
<link rel="stylesheet" href="/src/ui/styles.css" />
<link rel="stylesheet" href="/src/ui/styles-screens.css" />
<link rel="stylesheet" href="/src/ui/styles-scores.css" />
```
Leave the existing `<link>` for `/src/input/touch.css` where it is.

## Files (change only these)

- `src/ui/styles.css` (truncated to lines 1–78)
- `src/ui/styles-screens.css` (new)
- `src/ui/styles-scores.css` (new)
- `index.html` (three links in order)

Do not touch any `.ts` file, `src/input/touch.css`, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `cat src/ui/styles.css src/ui/styles-screens.css src/ui/styles-scores.css \| diff - <(git show origin/main:src/ui/styles.css)` | Empty diff — the move is byte-identical. |
| 2 | `wc -l src/ui/styles.css src/ui/styles-screens.css src/ui/styles-scores.css` | Each under 250 (expected 78 / 173 / 80). |
| 3 | `npm run build` | Exit 0; the CSS bundle is the same rules (size ≈ 4.9 kB, not materially smaller). |
| 4 | `npm test` | All pass, unchanged count (367 at claim time). |
| 5 | `npm run typecheck` | Exit 0. |
| 6 | `git diff --name-only origin/main` | Only `index.html`, `src/ui/styles.css`, `src/ui/styles-screens.css`, `src/ui/styles-scores.css`. |
| 7 | `git diff -- src/ui/styles.css` | Only the removed tail (the kept head is unchanged). |

## Red evidence to capture

Before the split: `wc -l src/ui/styles.css` → 331 (the violation). After: three counts under 250 plus the empty byte-identity diff. Paste both.

## Edges

- `@import` is **not** used; separate `<link>` tags keep the cascade order explicit and avoid import-order rules.
- Keep line endings exactly as the original file (LF).
- If a browser loads the dev server, the three links must each resolve (Vite serves `/src/ui/*.css`); the build is the automated proxy.
- No rule may be duplicated into two files.

## Out of scope

Any visual restyle, `touch.css`, `src/ui/screens.ts`, and every other backlog item.
