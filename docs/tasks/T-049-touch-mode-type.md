# T-049: Single `TouchMode` Type (B-040)

Phase: — (cleanup; low risk)
Depends on: none. File-disjoint from T-046 (`src/game/*`, `src/main.ts`), T-047 (`src/ui/*`), and T-048 (`src/game/spawn.ts`).
Round: 1
Source: B-040 (backlog, post-T-045 review).

## Why (the gap)

`src/input/touch.ts:4-6` carries a comment about a T-023 worktree that merged long ago and declares its own `export type TouchMode = "always" | "auto";`. `src/storage.ts:4` already exports the same type and `src/main.ts` imports it from storage. Two structural copies can drift.

## Required behavior

`src/input/touch.ts` must use the `TouchMode` type from `@/storage` and must not declare its own.

- Replace the local declaration and the stale comment with:
  ```ts
  import type { TouchMode } from "@/storage";
  export type { TouchMode } from "@/storage";
  ```
  The `export type` keeps `attachTouch`'s public signature source-compatible for any caller that imports `TouchMode` from `@/input/touch`; the import alone would not re-export it.
- Both are type-only, so the built module gains no runtime import of `@/storage` and no module cycle.
- No other line of `touch.ts` changes. `attachTouch`'s signature `mode: TouchMode` must stay exactly as is.

## Files (change only these)

- `src/input/touch.ts`

No test file is added: this is a type-only de-duplication with no runtime behavior to assert. The verifier checks it by `tsc` plus a source scan. (If you believe a test is required, report BLOCKED instead of inventing one.)

Do not edit `src/storage.ts`, `src/main.ts`, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm run typecheck` | Exit 0. |
| 2 | `npm run build` | Exit 0. |
| 3 | `npm test` | All pass, unchanged count (349 on this base; no test behavior changes — the parenthetical "335" in the original row predated the T-046/T-047/T-048 merges and was corrected by the controller at integration). |
| 4 | `grep -rnE "^(export )?type TouchMode" src/` | Exactly one match, and it is `src/storage.ts:4`. (The literal pattern `type TouchMode` also matches the import member `type TouchMode,` in `src/main.ts:27`; anchor the pattern so the criterion measures declarations, not imports. Contract corrected at integration after the implementer flagged it — the implementation is unaffected.) |
| 5 | `grep -n "T-023" src/input/touch.ts` | No match (stale comment gone). |
| 6 | `git diff --name-only` | Only `src/input/touch.ts`. |
| 7 | `wc -l src/input/touch.ts` | Under 250. |

## Red evidence to capture

Before the edit, run `grep -rnE "^(export )?type TouchMode" src/` and paste the two matches (`src/storage.ts:4`, `src/input/touch.ts:6`). After the edit, paste the single match.

## Edges

- `export type { TouchMode } from "@/storage";` is a type-only re-export; do not convert it to a value import.
- `attachTouch` must still accept `"always" | "auto"` — the assignment-compatibility check is `npm run typecheck`.
- No comment explaining the obvious is needed; the lines speak for themselves.

## Out of scope

Any behavior change to touch input, `touch.css`, the auto-visibility viewport rule, and every other backlog item. B-032 (small-viewport scaling) is separate.
