import { describe, it, expect } from "vitest";
import { createInitialState, reduce } from "@/game/state";
import { generateRule } from "@/game/board";
import { HARD, STANDARD } from "@/content/bands";
import { makeState, seededRng } from "../test-helpers";

describe("shipped rule generation", () => {
  it("start game uses board.generateRule", () => {
    const state = reduce(
      createInitialState(),
      { type: "start", mode: "multiples", band: "standard" },
      seededRng(7),
    );
    expect(state.rule).toEqual(generateRule("multiples", 1, seededRng(7), STANDARD));
  });

  it("next level uses board.generateRule", () => {
    const state = reduce(
      makeState({ phase: "level-clear", level: 2, mode: "factors", band: "hard" }),
      { type: "next-level" },
      seededRng(11),
    );
    expect(state.rule).toEqual(generateRule("factors", 3, seededRng(11), HARD));
  });
});
