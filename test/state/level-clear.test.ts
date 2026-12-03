import { describe, it, expect } from "vitest";
import { createInitialState, reduce, type GameState } from "@/game/state";
import { boardWithCell, makeEnemy, makeState, seededRng } from "../test-helpers";

const POS = { col: 2, row: 2 };

function clearLevel(level: number, overrides: Partial<GameState> = {}): GameState {
  const board = boardWithCell(POS, { kind: "number", value: 6 });
  const s = makeState({ board, level, ...overrides });
  const after = reduce(s, { type: "eat" }, seededRng(7));
  expect(after.phase).toBe("level-clear");
  return after;
}

describe("level clear auto-advance", () => {
  it("a level 1 clear sets a 900 ms pause", () => {
    expect(createInitialState().clearTimer).toBe(0);
    expect(clearLevel(1).clearTimer).toBe(900);
  });

  it("only every third level pauses 1000 ms", () => {
    expect(clearLevel(3).clearTimer).toBe(1000);
    expect(clearLevel(6).clearTimer).toBe(1000);
    expect(clearLevel(4).clearTimer).toBe(900);
  });

  it("the countdown holds the card", () => {
    const clear = clearLevel(1);
    const after = reduce(clear, { type: "tick", dt: 0.5 }, seededRng(1));
    expect(after.phase).toBe("level-clear");
    expect(after.clearTimer).toBe(400);
  });

  it("expiry advances exactly one level", () => {
    const clear = clearLevel(1);
    const after = reduce(clear, { type: "tick", dt: 0.9 }, seededRng(42));
    expect(after.phase).toBe("playing");
    expect(after.level).toBe(2);
    expect(after.clearTimer).toBe(0);
    expect(after.streak).toBe(0);
    expect(after.board).toHaveLength(30);
    expect(after.board).not.toBe(clear.board);

    const again = reduce(after, { type: "tick", dt: 0.1 }, seededRng(42));
    expect(again.level).toBe(2);
  });

  it("the paused card does not move anything", () => {
    const enemy = makeEnemy({ pos: { col: 0, row: 0 }, stepTimer: 1 });
    const clear: GameState = { ...clearLevel(1), pendingDir: "right", enemies: [enemy] };
    const after = reduce(clear, { type: "tick", dt: 0.5 }, seededRng(1));
    expect(after.phase).toBe("level-clear");
    expect(after.playerPos).toEqual(clear.playerPos);
    expect(after.enemies[0].pos).toEqual(enemy.pos);
    expect(after.enemies[0].stepTimer).toBe(1);
    expect(after.simTime).toBe(clear.simTime);
  });

  it("skipping is still immediate", () => {
    const after = reduce(clearLevel(1), { type: "next-level" }, seededRng(42));
    expect(after.phase).toBe("playing");
    expect(after.level).toBe(2);
    expect(after.clearTimer).toBe(0);
  });

  it("other phases are unaffected", () => {
    const paused = makeState({ phase: "paused" });
    expect(reduce(paused, { type: "tick", dt: 0.5 }, seededRng(1))).toBe(paused);
  });
});
