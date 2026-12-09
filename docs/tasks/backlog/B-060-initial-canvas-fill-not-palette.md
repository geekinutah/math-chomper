# B-060 The canvas is created with `#000000`, not the `#0d1110` palette background

Found during: T-067
Risk: low
Evidence: `src/render/canvas.ts:13` (`ctx.fillStyle = "#000000"`) is a bare literal in `createBoardCanvas`, outside the `BG` constant defined at `src/render/canvas.ts:22`. `PRODUCT_SPEC.md` §12 locks the background to `#0d1110`. The value is a one-frame flash before the first `renderBoard` repaint, but it is a palette literal no constant owns.
Direction: use `BG` in `createBoardCanvas`, which requires hoisting the constants above the function; no behavior change is expected.
State: resolved (see docs/tasks/BACKLOG.md).
