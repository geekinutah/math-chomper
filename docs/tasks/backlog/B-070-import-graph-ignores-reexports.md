# B-070 The import-graph guard cannot see runtime re-exports or dynamic imports

Found during: T-073
Risk: low. `test/game/import-graph.test.ts:10` matches only lines starting with `import` and resolving from a string literal, exactly as the T-073 contract specifies. A real ESM cycle created with a re-export (`export { createInitialState } from "./state";` in `tick.ts`) leaves all four tests green. Dynamic `import("./state")` is likewise invisible. The current graph is acyclic under a stricter parse (verified independently, re-exports included), so nothing is broken today; the guard is just narrower than "the decisive check" it is described as.

Evidence: in a disposable worktree at `222e35b`, appending `export { createInitialState } from "./state";` to `src/game/tick.ts` yields `npx vitest run test/game/import-graph.test.ts` → `4 passed`; a strict parser over imports plus `export … from` reports `cycle: state.ts -> tick.ts -> state.ts`.

Direction: extend the parser (and the edge assertion) to `export … from` statements and `import(` call sites; the DFS itself needs no change.
State: open
