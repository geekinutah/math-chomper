import { describe, it, expect } from "vitest";
import { createInitialState, reduce, type Action, type GameState } from "@/game/state";
import { seededRng } from "../test-helpers";

const startAction: Action = { type: "start", mode: "multiples", band: "standard" };

const sequence: Action[] = [
  { type: "move", dir: "right" },
  { type: "tick", dt: 0.2 },
  { type: "eat" },
  { type: "tick", dt: 1 },
  { type: "move", dir: "down" },
  { type: "tick", dt: 0.2 },
  { type: "eat" },
  { type: "tick", dt: 0.5 },
  { type: "move", dir: "left" },
  { type: "tick", dt: 0.2 },
];

function play(state: GameState): GameState {
  const rng = seededRng(11);
  return sequence.reduce((s, action) => reduce(s, action, rng), state);
}

const callWithoutRng = (): GameState =>
  // @ts-expect-error rng is required
  reduce(createInitialState(), { type: "start", mode: "multiples", band: "standard" });

describe("reduce signature", () => {
  it("requires the rng argument at the type level", () => {
    expect(typeof callWithoutRng).toBe("function");
  });

  it("rejects the default-parameter form", () => {
    expect(reduce.length).toBe(3);
  });

  it("replays identically when both streams share a seed", () => {
    const first = play(reduce(createInitialState(), startAction, seededRng(7)));
    const second = play(reduce(createInitialState(), startAction, seededRng(7)));
    expect(second).toEqual(first);
  });

  it("keeps no hidden global stream between calls", () => {
    const first = reduce(createInitialState(), startAction, seededRng(1));
    const second = reduce(createInitialState(), startAction, seededRng(1));
    expect(second).toEqual(first);
  });
});
