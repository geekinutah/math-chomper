# T-061: Style the Level-Clear Score Line (B-050)

Phase: — (visual polish; one CSS rule)
Depends on: T-056 (the `.mc-clear-score` element) and T-057 (the stylesheet split) — both merged. File-disjoint from T-058, T-059, T-060.
Round: 1
Source: B-050 (verifier-filed during T-056). `src/ui/screens.ts` renders `.mc-clear-score` but no rule exists; it inherits body text (~16 px) while `.mc-clear-text` is 24 px accent, so the score line reads as a different kind of text.

## Required behavior

Add one rule to `src/ui/styles-screens.css`, immediately after the existing `.mc-clear-text` rule:

```css
.mc-clear-score {
  font-size: 18px;
  color: var(--mc-faint);
  margin-top: 4px;
}
```

No other rule changes. Do not touch `src/ui/styles.css` (base/HUD) or `src/ui/styles-scores.css`.

## Files

- `src/ui/styles-screens.css`

No TypeScript, no test file, no index.html change.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `grep -n "mc-clear-score" src/ui/styles-screens.css` | The rule is present, once. |
| 2 | `npm run build` | Exit 0. |
| 3 | `grep -c "mc-clear-score" dist/assets/*.css` | `1` — the rule survives the bundle. |
| 4 | `npm test` | All pass, unchanged count (385). |
| 5 | `wc -l src/ui/styles-screens.css` | Under 250 (173 + 6 = 179; the blank-line separator counts). |
| 6 | `git diff --name-only` | Only `src/ui/styles-screens.css`. |

## Red evidence

Before: `grep -n "mc-clear-score" src/ui/styles-screens.css` → no match, and `grep -n "mc-clear-text" src/ui/styles-screens.css` shows the 24 px accent rule the score line should sit under. Paste both, then the post-change grep and the bundled-CSS count.

## Edges

- Use the existing `--mc-faint` variable; no new variables.
- Keep the rule adjacent to `.mc-clear-text` so the card's two lines are styled together.
- No `!important`, no selector changes elsewhere.

## Out of scope

Any other styling, the d-pad (B-048), and every other backlog item.
