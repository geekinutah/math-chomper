import { describe, it, expect } from "vitest";
import { reduce, COLS } from "@/game/state";
import { boardWithCell, makeState, seededRng } from "../test-helpers";

const rng = seededRng(42);

describe("floating score", () => {
  it("correct eat records the floater", () => {
    const pos = { col: 2, row: 2 };
    const board = boardWithCell(pos, { kind: "number", value: 6 });
    board[pos.row * COLS + pos.col + 1] = { kind: "number", value: 12 };
    const s = makeState({ board, simTime: 1234 });
    const after = reduce(s, { type: "eat" }, rng);
    expect(after.lastEat).toEqual({ col: 2, row: 2, points: 10, at: 1234 });
  });

  it("streak floater is +15", () => {
    const pos = { col: 2, row: 2 };
    const board = boardWithCell(pos, { kind: "number", value: 6 });
    board[pos.row * COLS + pos.col + 1] = { kind: "number", value: 12 };
    const s = makeState({ board, streak: 3, simTime: 1234 });
    const after = reduce(s, { type: "eat" }, rng);
    expect(after.lastEat).toEqual({ col: 2, row: 2, points: 15, at: 1234 });
  });

  it("wrong eat clears it", () => {
    const pos = { col: 2, row: 2 };
    const board = boardWithCell(pos, { kind: "number", value: 7 });
    const s = makeState({
      board,
      simTime: 1234,
      lastEat: { col: 2, row: 2, points: 10, at: 900 },
    });
    const after = reduce(s, { type: "eat" }, rng);
    expect(after.lastEat).toBeNull();
  });

  it("empty eat leaves it alone", () => {
    const s = makeState({ simTime: 1234, lastEat: null });
    const after = reduce(s, { type: "eat" }, rng);
    expect(after.lastEat).toBeNull();
    expect(after).toEqual(s);
  });
});
