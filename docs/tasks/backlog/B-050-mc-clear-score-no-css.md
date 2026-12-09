# B-050 The level-clear score line has no CSS rule

Found during: T-056
Risk: low
Evidence: `src/ui/styles.css:132` styles `.mc-clear-text { font-size: 24px; color: var(--mc-accent); }` only; `src/ui/screens.ts:82` adds `mc-clear-score` and no rule for it exists in `src/ui/styles.css` (`rg "mc-clear-score" src` matches only `screens.ts` and its test). With no rule the second line inherits the 16px body size and `--mc-text`, so the run score renders smaller and in a different colour than the bonus line above it on the same card.
Direction: after T-057 splits `styles.css`, add a `.mc-clear-score` rule sized/coloured to sit under `.mc-clear-text` (for example 18px, `var(--mc-text)`) or fold both lines into one styled block.
State: resolved (see docs/tasks/BACKLOG.md).
