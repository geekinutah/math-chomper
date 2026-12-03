# B-044 Small factors/multiples targets force duplicate matching cells

Found during: post-T-045 review (2026-11-09).
Risk: low (board-quality, spec ambiguity). `generateBoard` targets 4–10 matches, but some rules cannot produce that many distinct values in the band. When draws run out it calls `fillMatchCell`, which duplicates one known-valid cell (`src/rules/generate.ts:85-107`). For example, Factors of 2 can only match 1 and 2 in a 1–30 board, so the fill produces four or more copies of 1/2; Easy Multiples of 9 in 1–30 has only 9, 18, 27, so the fill repeats 18.

Evidence: `src/rules/generate.ts:85-107` (`fillMatchCell` returns `2 * rule.k`, `rule.k`, `"12+12"`, etc.); `src/rules/generate.ts:157-164` fills up to the target after the draw cap. `AGENTS.md` only says at least 4 matches, and §7 caps matches at 10, but does not require distinct values.

Direction: decide whether repeated identical match cells are acceptable for small-key boards. If not, lower the target to the number of distinct matches available (down to the 4 minimum) or vary the fill; if yes, note it in §7 so it is not re-filed.
State: open
