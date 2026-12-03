import { describe, it, expect } from "vitest";
import { createInitialState, reduce } from "@/game/state";
import { generateBoardForRule, generateRule } from "@/game/board";
import { HARD, STANDARD } from "@/content/bands";
import { makeState, quietRng, seededRng } from "../test-helpers";

describe("shipped rule generation", () => {
  it("start game uses board.generateRule and board.generateBoardForRule", () => {
    const after = reduce(
      createInitialState(),
      { type: "start", mode: "multiples", band: "standard" },
      quietRng,
    );
    const rule = generateRule("multiples", 1, quietRng, STANDARD);
    const board = generateBoardForRule(rule, quietRng, STANDARD);
    expect(rule).toEqual({ mode: "multiples", k: 3 });
    expect(after.rule).toEqual(rule);
    expect(after.board).toEqual(board);
  });

  it("next level uses board.generateRule and board.generateBoardForRule", () => {
    const s = makeState({ phase: "level-clear", level: 2, mode: "equality", band: "hard" });
    const after = reduce(s, { type: "next-level" }, seededRng(11));
    const r = seededRng(11);
    const rule = generateRule("equality", 3, r, HARD);
    const board = generateBoardForRule(rule, r, HARD);
    expect(rule).toEqual({ mode: "equality", k: 13 });
    expect(after.rule).toEqual(rule);
    expect(after.board).toEqual(board);
  });
});
