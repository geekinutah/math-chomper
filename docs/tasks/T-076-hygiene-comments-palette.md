# T-076: Comment and Palette Hygiene (B-053, B-054, B-060)

Phase: 6 (v1 closeout wave 2 — non-behavioral)
Depends on: none (all three files free). File-disjoint from T-073/T-074/T-075/T-077.
Round: 1
Source: three verified low items. B-053: `src/ui/styles-scores.css:46` still says "top 5" after T-060 made the title strip render `MAX_SCORES` (8). B-054: `src/rules/rule-k.ts:6` still names the deleted `genRule`, sending readers to a second generator that no longer exists. B-060: `src/render/canvas.ts:13` creates the canvas with the bare literal `#000000` instead of the palette `BG` (`#0d1110`, spec §12).

## Required behavior

No intended behavior change. Three corrections, each with a command that proves it:

1. **B-053** — in `src/ui/styles-scores.css`, change the comment `/* Title score strip (top 5, compact) */` to `/* Title score strip (top 8 = MAX_SCORES, compact) */`. Do not change any rule; confirm the eight compact rows still fit by inspection (the strip is compact at 12 px rows).
2. **B-054** — in `src/rules/rule-k.ts`, reword the comment so it names the single caller: `generateRule` in `board.ts`. Remove every mention of `genRule`/`state.ts`.
3. **B-060** — in `src/render/canvas.ts`, hoist the palette constants above `createBoardCanvas` and use `BG` for the initial fill instead of the `"#000000"` literal. The canvas must still start at 960×600 and the first `renderBoard` repaint is unchanged. No other drawing value changes.

## Files (change only these)

- `src/ui/styles-scores.css`
- `src/rules/rule-k.ts`
- `src/render/canvas.ts`
- `test/render.test.ts` (one new test for B-060)

Do **not** touch any other file, `PRODUCT_SPEC.md`, `STATUS.md`, or `docs/tasks/BACKLOG.md`.

## Test to add (`test/render.test.ts`)

The file already has a `FakeCtx` that records `{ method, args, fillStyle }`. Add one test:

```ts
it("createBoardCanvas fills the palette background, not black", () => {
  const fake = new FakeCtx();
  const canvas = { width: 0, height: 0, getContext: () => fake } as unknown as HTMLCanvasElement;
  createBoardCanvas(canvas);
  expect(fake.calls[0]).toMatchObject({ method: "fillRect", fillStyle: "#0d1110" });
});
```

Import `createBoardCanvas` from `@/render/canvas` (add it to the existing import). Keep `test/render.test.ts` under 250 lines (it is 226). No `any`.

## Acceptance

| # | Command | Expected result |
|---|---------|-----------------|
| 1 | `npm test 2>&1 \| rg "Tests \|Test Files "` | All pass. Base 440; expect 440 + 1. |
| 2 | `npm run typecheck` | Exit 0. |
| 3 | `npm run build` | Exit 0. |
| 4 | `rg -n "top 5" src/ui/styles-scores.css` | No match. |
| 5 | `rg -n "genRule" src/` | No match. |
| 6 | `rg -n "#000000" src/render/canvas.ts` | No match; `BG` used before `createBoardCanvas`. |
| 7 | `git diff --name-only` | Exactly the four contract files. |
| 8 | `wc -l test/render.test.ts src/render/canvas.ts` | Both under 250. |

## Red evidence

Write the B-060 test first against unmodified `canvas.ts`: `fake.calls[0].fillStyle` is `"#000000"`, so it fails with `expected '#000000' to be '#0d1110'` (paste the trimmed output). The two comment items have no red; prove them with the grep rows before and after (paste both). Then paste the passing gate.

## Edges

- The comment text may mention `MAX_SCORES` but do not import it into CSS; it is a comment only.
- Do not reorder unrelated palette constants or change `#000000` anywhere else (there should be no other use).
- No `any`, no behavior change.

## Out of scope

The title strip's markup/`slice(0, MAX_SCORES)` behavior, the CSS layout beyond the comment, any other palette value, and every other backlog item.
