# B-047 The reserve-life hit-sound wiring in `main.ts` is untested

Found during: T-046 (verification, round 1).

Risk: low. T-046 required `playForTransition` to treat a reserve spend as a life loss, and it now calls `lostLife(prev, next)` (`src/main.ts:77`). That call is the only thing that makes a hit which spends a reserve life play the hit sound; without it the hit is silent. The predicate itself is tested (`test/state/reserve-life.test.ts` test 5), but no test imports `src/main.ts` (it opens audio, renders the DOM, and starts the loop on import), so reverting line 77 to `next.lives < prev.lives` would leave `npm test` green while a reserve hit goes silent. That contradicts spec §12 (hit sound) and T-046 required behavior 5. This does not contradict T-046's acceptance: its test list is explicit and every listed test exists and passes. It is the usual presentation-wiring gap (compare B-025 and B-028).

Evidence: `src/main.ts:77`; `rg -ln "main" test/` returns no matches; `npm test` is green at 341 tests on candidate `9c6ecae`.

Direction: extract the transition-to-sound decision into a pure function, e.g. `soundForTransition(action, prev, next): Sound | null`, in its own module, unit-test reserve hit, wrong eat with a reserve, correct eat, level clear, and next-level, and have `src/main.ts` play the returned sound. Watch the 250-line file limit (B-022) and keep it out of `audio.ts` if that file is already near it.
State: resolved (see docs/tasks/BACKLOG.md).
