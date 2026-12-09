# B-066 `createBoardCanvas` 960×600 size is never asserted

Found during: T-076
Risk: low
Evidence: `src/render/canvas.ts:11-12` sets `canvas.width = 960` / `canvas.height = 600`, and T-076's "Required behavior" states the canvas "must still start at 960×600". The only `createBoardCanvas` test (`test/render.test.ts:100-105`) asserts the initial `fillStyle` only; `rg -n "width|height"` over `test/` finds no 960/600 assertion, and `test/example.test.ts:7` only checks `typeof createBoardCanvas`. A regression changing either dimension would keep the gate green.
Direction: assert `canvas.width === 960` and `canvas.height === 600` in the new test (or a sibling), so the size invariant is guarded.
State: open
