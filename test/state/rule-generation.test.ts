import { describe, it, expect } from "vitest";
import { createInitialState, reduce } from "@/game/state";
import { generateRule } from "@/game/board";
import { generateBoard } from "@/rules/generate";
import { getGenConfig, STANDARD } from "@/content/bands";
import { makeState, quietRng, seededRng } from "../test-helpers";

describe("shipped rule generation", () => {
  it("start game uses board.generateRule and board.generateBoardForRule", () => {
    const after = reduce(
      createInitialState(),
      { type: "start", mode: "multiples", band: "standard" },
      quietRng,
    );
    const rule = generateRule("multiples", 1, quietRng, STANDARD);
    const board = generateBoard(rule, quietRng, getGenConfig(STANDARD));
    expect(rule).toEqual({ mode: "multiples", k: 3 });
    expect(after.rule).toEqual(rule);
    expect(after.board).toEqual(board);
  });

  it("next level uses board.generateRule and board.generateBoardForRule at level + 1", () => {
    const s = makeState({ phase: "level-clear", level: 2, mode: "multiples", band: "standard" });
    const after = reduce(s, { type: "next-level" }, seededRng(108600));
    const r = seededRng(108600);
    const rule = generateRule("multiples", 3, r, STANDARD);
    const board = generateBoard(rule, r, getGenConfig(STANDARD));
    expect(rule).toEqual({ mode: "multiples", k: 6 });
    expect(after.rule).toEqual(rule);
    expect(after.board).toEqual(board);
  });
});
