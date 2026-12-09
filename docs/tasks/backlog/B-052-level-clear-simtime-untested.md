# B-052 Level-clear test does not assert `simTime` is held

Found during: T-050 (verification, round 1).
Risk: low. Required behavior 4 says the paused card must change nothing, including `simTime`. `test/state/level-clear.test.ts` test 5 asserts `playerPos`, the enemy `pos`, and the enemy `stepTimer`, but not `simTime`. A mutation that decrements only `simTime` in the hold branch passes all seven tests. The shipped implementation is correct (`return { ...state, clearTimer }`), so this is test coverage, not a product defect.

Evidence: `src/game/tick.ts` level-clear hold branch; `test/state/level-clear.test.ts` test 5; T-050 verifier mutation "decrement simTime alone → 7 passed".
Direction: add `expect(after.simTime).toBe(clear.simTime)` to test 5 (and consider asserting `simTime` unchanged for the whole paused card). One line; no `src/` change.
State: resolved (see docs/tasks/BACKLOG.md).
