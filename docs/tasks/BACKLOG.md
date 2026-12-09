# Backlog

Index only. One line per item. The verifier or critic writes the item file in its own worktree. The controller dedupes and updates this index on merge. An item here is not authorization to build it.

| Id | Title | Found during | State |
|---|---|---|---|
| B-001 | Contract typo: 0÷5 test name | T-003 | resolved (contract doc corrected) |
| B-002 | GenConfig operand range: per-op vs uniform | T-005 | resolved (§8 band tables win; §7 annotated, no code change) |
| B-003 | generateBoard: no max-iteration guard | T-006 | resolved (T-029: 1000-draw cap + known-valid fill) |
| B-004 | Loop createLoop signature: 3 params vs contract 2 | T-007 | resolved (contract doc corrected) |
| B-005 | Keyboard param named isPlaying but returns Phase | T-008 | resolved (T-037: getPhase, verifier PASS r1) |
| B-006 | Game-over "Menu" button dispatches restart | T-010 | resolved (T-038: new `title` action; Menu dispatches it; verifier PASS r2) |
| B-007 | generateRule ignores level parameter | T-011 | resolved |
| B-008 | Screens container blocks pointer events | T-012 | resolved |
| B-009 | Fixed LCG seed makes first board identical | T-012 | resolved (T-032: time-seeded production stream, 275 tests) |
| B-010 | Enemy dedup does not schedule replacement spawn | T-015 | resolved (T-039: `pendingSpawnAt` timer, 2–4 s, cap-guarded; verifier PASS r1) |
| B-011 | Local type duplication in spawn.ts | T-014 | resolved (T-033: spawn functions take GameState; verifier PASS r1) |
| B-012 | Contract perimeter count error (22 vs 18) | T-014 | resolved (contract doc corrected) |
| B-013 | T-027 contract omits closePath from FakeCtx list | T-027 | resolved (contract doc corrected) |
| B-014 | Dev-dependency audit: vitest transitive vulns, unapproved install scripts | T-027 | resolved (T-031: vitest 5.0.3, 0 vulns, esbuild/fsevents approved) |
| B-015 | Player has no step duration (spec §6: ~140 ms, floor 80 ms) | T-028 | resolved (T-030: 140 ms ×0.85/level, floor 80 ms, single-slot buffer) |
| B-016 | Duplicated rule-k logic in generateRule/genRule | T-029 | resolved (T-041: shared `ruleKRange` helper; 420 k-sequences byte-identical; verifier PASS r1) |
| B-017 | Fallback/fill expr cells outside band operand grammar | T-029 | resolved (T-034: fallback + fills derive from GenConfig; verifier PASS r1) |
| B-018 | Enemy AI targets the pre-resolution player position (one-cell lag) | T-030 | resolved (T-036: step ctx from resolved playerPos; verifier PASS r1) |
| B-019 | Wrong eat never respawns or freezes (spec §9 "same respawn rule") | T-030 | resolved (T-035: respawn + 700 ms freeze; verifier PASS r1) |
| B-020 | allowScripts keys are version-pinned; a future vite/esbuild/fsevents bump re-surfaces the warning | T-031 | open (advisory; no action on the current tree) |
| B-021 | stepEnemy Ctx/`as StepCtx` cast bridges null→undefined refuge | T-033 | resolved (T-040: `Ctx`/`StepCtx` dropped, `stepEnemy` takes `GameState`, `isRefuge` `!== null`; verifier PASS r1) |
| B-022 | Test files exceed the 250-line limit (state 693, tick 443, generate 328) | T-034/T-036 | resolved (T-042: shared `test/test-helpers.ts` + per-behavior splits; 126 names preserved, all files < 250, 312 tests) |
| B-023 | Wrong-eat respawn test samples one seeded draw; blocked-cell exclusions unguarded | T-035 | resolved (T-038: 200-seed window 61537..61736; verifier confirmed power via mutation) |
| B-024 | T-034 contract standard-band fallback cycle unreachable as written | T-034 | resolved (contract table corrected at merge) |
| B-025 | No unit test imports `src/ui`; screen button dispatch (e.g. game-over Menu) unguarded | T-038 | resolved (T-044: jsdom 30.1.2 dev-dep + `test/ui/{screens,mode-select}` — 10 exact-dispatch tests, mutation-confirmed; 0 audit vulns) |
| B-026 | Dedup survivor keeps first-in-array; spec §9:237 says the arriving one removes the resident | T-039 | resolved (T-043: §9 kept as written, dedup now prefers the arriver via start-of-tick positions; 314 tests; spec not edited) |
| B-027 | `ruleKRange` can report `min > max` with no guard/test; no shipped band triggers it | T-041 | open (advisory — decide: document as degenerate behavior, or add a defensive clamp) |
| B-028 | Settings sub-screen + initials-entry confirm dispatch untested (adjacent to B-025) | T-044 | resolved (T-045: `test/ui/{settings,scores}.test.ts` — 11 exact-dispatch/sanitize tests, both mutation-confirmed; 0 src/dep change) |
| B-029 | Reserve lives are granted but never consumed | Review 2026-11-09 | resolved (T-046: reserve-first consumption, 6 tests, mutation-confirmed; 341 tests) |
| B-030 | Settings band + "modes enabled" controls have no effect | Review 2026-11-09 | resolved (T-047: mode select reads settings band + enabled modes, fail-open; 11 tests, 3 mutations; 343 tests) |
| B-031 | Mode select does not remember the last choice across reloads | Review 2026-11-09 | resolved (T-055: `settings.lastMode` + start-run save; 7 tests, 5 mutations; end-to-end save glue untested → B-051) |
| B-032 | Canvas never scales below 960 px; board clipped on phones | Review 2026-11-09 | resolved (T-051: `computeScale` whole-step ≥1× / fractional below; 6 tests, 3 mutations; §12 amendment proposed as STATUS #9) |
| B-033 | Correct eats have no floating +10 / +15 feedback | Review 2026-11-09 | resolved (T-063: `lastEat` + canvas floater, 600 ms rise; 7 tests, 7 mutations) |
| B-034 | Level clear always waits for a keypress; no 3-level breather card | Review 2026-11-09 | resolved (T-050: 900 ms auto-advance, 1000 ms every third level, skip unchanged; T-056: card shows the run score; 11 tests, 11 mutations total) |
| B-035 | "How to play" is inline on the title instead of a screen | Review 2026-11-09 | resolved (T-052: `src/ui/how-to-play.ts` + title sub-screen; 6 tests, 4 mutations) |
| B-036 | Straight enemies always spawn facing down | Review 2026-11-09 | resolved (T-048: `legalSpawnDirs` + seeded straight spawn direction; 6 tests, 4 mutations; round 2 after a contract-test correction) |
| B-037 | Title high-score strip shows 5 of the 8 stored scores | Review 2026-11-09 | resolved (T-060: `slice(0, MAX_SCORES)`; 2 tests, 3 mutations) |
| B-038 | Two rule/board generation implementations; `board.ts` copies are test-only | Review 2026-11-09 | resolved (T-058: board.ts is the single generator, band required; state.ts 249→227; 2 decisive tests, 4 mutations; round 3 of 3) |
| B-039 | `state.ts` and `tick.ts` import each other | Review 2026-11-09 | resolved (T-073: grid/transitions leaves + acyclic import-graph test; verifier PASS r1, 7 mutations) |
| B-040 | `touch.ts` keeps a stale T-023 comment and a duplicate `TouchMode` type | Review 2026-11-09 | resolved (T-049: type-only import + re-export from storage; bundle byte-identical; verifier PASS r1) |
| B-041 | `src/ui/styles.css` exceeds the 250-line file limit | Review 2026-11-09 | resolved (T-057: split into base/screens/scores, byte-identical move, bundle unchanged; verifier PASS r1) |
| B-042 | `renderScreens` takes ten positional parameters | Review 2026-11-09 | resolved (T-075: `ScreenOptions` object; body byte-identical; verifier PASS r1, 5 mutations) |
| B-043 | `defaultRng` is mutable module-level state in the reducer layer | Review 2026-11-09 | resolved (T-074 r2: rng required, hidden stream deleted, type-level `@ts-expect-error` guard; verifier PASS, 3 mutations) |
| B-044 | Small factors/multiples targets force duplicate matching cells | Review 2026-11-09 | open (low) |
| B-045 | Stale task branches and worktrees remain after completion | Review 2026-11-09 | resolved (2026-12-03: every named local/remote branch merged-and-deleted or confirmed superseded; `main` is the only branch, one worktree) |
| B-046 | Phase 6 was marked complete without the mobile/settings checks it requires | Review 2026-11-09 | resolved (2026-12-03: two full critic passes; 390 px/settings/pause/mute/8-row verified; level-clear card bug fixed by T-069; final critic MET) |
| B-047 | Reserve-life hit-sound wiring in `main.ts` is untested | T-046 | resolved (T-059: pure `soundForTransition` + 8 tests, 6 mutations; `main.ts` dispatch mapping remains inspection-only) |
| B-048 | Touch d-pad overlaps the playfield on short/landscape phone viewports | T-051 | resolved (T-064: 190 px reserve + body padding when touch visible; 4 tests; 390x844 arithmetic) |
| B-049 | Enemy-cleared level enters `level-clear` with no pause (`tick.ts` does not set `clearTimer`) | T-050 | resolved (T-065: shared `clearPauseMs`; both the eater and rewriter paths set `clearTimer`; 6 tests, 5 mutations) |
| B-050 | `.mc-clear-score` has no CSS rule; the score line renders at body size | T-056 | resolved (T-061: one rule, 18 px `--mc-faint`; bundled-CSS grep verified) |
| B-051 | Mode-select start-run choice save in `main.ts` is untested end-to-end | T-055 | resolved (T-072: `settingsForRunStart` + 5 tests incl. save/load round trip; verifier PASS r1, 2 mutations; call-site wiring gap → B-063) |
| B-052 | Level-clear test does not assert `simTime` is held | T-050 | resolved (T-062: exact `simTime` assertion; mutation-confirmed) |
| B-053 | `styles-scores.css` comment says the title strip is "top 5" | T-060 | resolved (T-076: comment says top 8 = MAX_SCORES; verifier PASS r1) |
| B-054 | `rule-k.ts` comment still names the deleted `genRule` | T-058 | resolved (T-076: comment names only generateRule/board.ts; verifier PASS r1) |
| B-056 | `applyScale` is not re-run when the HUD appears | T-064 | resolved (T-066: hoisted `applyScale` + HUD-change re-scale; live Playwright overflow check) |
| B-057 | The level-clearing tick still spawns enemies and refuges; `next-level` leaves `pendingSpawnAt` set | T-065 | resolved (T-070: one `phase === "playing"` gate + carried tail + `next-level` clears the timer; 4 tests, verifier PASS r1, 3 mutations) |
| B-058 | Floating score is drawn under the player in the player's own green | Critic 2026-12-03 | resolved (T-067: board text colour + fillStyle assertion) |
| B-059 | Floating score still overlaps the player sprite; white on bright green is low contrast | T-067 | resolved (T-068: label starts above the sprite, `y < 270` assertion) |
| B-060 | Initial canvas fill is `#000000`, not the palette background | T-067 | resolved (T-076: BG hoisted + initial fill test; verifier PASS r1, mutation-confirmed) |
| B-061 | Level-clear card is skipped instantly by the Space that clears the level | Critic 2026-12-03 | resolved (T-069: one `keyAction` per keydown; `onAdvanceKey` deleted; 7 tests + live check) |
| B-062 | Keyboard wiring has no behavioral test; a re-added second keydown listener would be invisible to the gate | T-069 | resolved (T-071: 10 jsdom behavior + `main.ts` source-guard tests; verifier PASS r1, 4 mutations; duplicate-call gap → B-064) |
| B-063 | `main.ts` can drop the `settingsForRunStart`/`saveSettings` call with the gate green | T-072 | resolved (T-077: source guard for the call+save pair; verifier PASS r1; receiver-anchor gap → B-065) |
| B-064 | The `main.ts` invariant guard misses a duplicated `attachKeyboard` call | T-071 | resolved (T-077: exact-one `attachKeyboard(` count; verifier PASS r1, duplicate install now red) |
| B-065 | The start-run guard does not pin the `settings =` assignment | T-077 | resolved (T-078: assignment anchored; verifier PASS r1, mutation-confirmed) |
| B-066 | `createBoardCanvas` 960×600 size is never asserted | T-076 | open (low) |
| B-067 | `MAX_SCORES` is defined twice and can drift | T-076 | open (low) |
| B-068 | `main.ts` can drop the `settings` field from the renderScreens options with the gate green | T-075 | resolved (T-078: settings-field guard; verifier PASS r1, mutation-confirmed) |
| B-069 | `enemies.ts` still defines its own `COLS`/`ROWS` | T-073 | open (low) |
| B-070 | The import-graph guard cannot see runtime re-exports or dynamic imports | T-073 | open (low) |
| B-071 | The `renderScreens` `settings` guard is positional, not structural | T-078 | open (low-med) |
| B-072 | T-079 hygiene rule could be read as banning the mandated `@ts-expect-error` | T-074 | resolved (controller: T-079 wording fixed before the audit) |
| B-073 | `npm audit` reports 2 high-severity dev-dependency advisories (vite, undici) | T-079 | open (low-med, dev-only) |

States: `open`, `accepted`, `resolved`, `declined`.

Item file: `docs/tasks/backlog/B-###-slug.md`

```text
# B-### Title

Found during: T-###
Risk: low | med | high
Evidence: file:line or command output
Direction: one sentence, advisory
State: open
```
