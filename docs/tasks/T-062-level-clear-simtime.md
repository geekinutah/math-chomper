# T-062: The Level-Clear Test Asserts `simTime` Is Held (B-052)

Phase: — (test gap; zero `src/` change)
Depends on: none. File-disjoint from T-058 (which is on `src/game/*` and `test/board.test.ts` / `test/state/rule-generation.test.ts`) — this contract touches only `test/state/level-clear.test.ts`.
Round: 1
Source: B-052 (verifier-filed during T-050). The paused level-clear card must change nothing, including `simTime`; a mutation that decrements only `simTime` in the hold branch passed all seven tests.

## Required behavior

**Tests only. Do not change `src/`.** In `test/state/level-clear.test.ts`, test 5 ("the paused card does not move anything") must also assert that the tick's `simTime` did not change:

```ts
expect(after.simTime).toBe(clear.simTime);
```

where `clear` is the level-clear state built by the test and `after` is the result of the hold tick. Keep every existing assertion.

## Files

- `test/state/level-clear.test.ts`

No other file. No source change, no config change.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base is 395; the count is unchanged (this adds an assertion, not a test). |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `git diff --name-only` | Only `test/state/level-clear.test.ts`. |
| 4 | `git diff --stat -- src/` | Empty. |

## Red evidence

Make the shipped `handleTick` decrement `simTime` in the level-clear hold branch **in a disposable copy only** (do not commit it), run the updated test 5, and show it fails (`expected <clear.simTime - dt*1000> to be <clear.simTime>`). Restore the copy (or work in a scratch checkout) and show the pass. If you prefer not to touch `src/` at all, state that and show the test passes on the shipped code plus the exact assertion added; the verifier will run the mutation in its own disposable worktree.

## Edges

- `simTime` is in milliseconds; the hold branch must leave it unchanged, so the equality is exact.
- Do not weaken or reorder the existing test-5 assertions.

## Out of scope

Any `src/` change, B-033 (floating score), B-049 (enemy-cleared pause), and every other backlog item.
