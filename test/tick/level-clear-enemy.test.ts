import { describe, it, expect } from "vitest";
import { handleTick } from "@/game/tick";
import { COLS } from "@/game/state";
import { clearPauseMs } from "@/game/clear";
import { boardWithCell, makeEnemy, makeState, quietRng, seededRng } from "../test-helpers";

const EATER_POS = { col: 0, row: 0 };
const FAR_PLAYER = { col: 5, row: 4 };

function lastMatchEater(level: number) {
  const board = boardWithCell(EATER_POS, { kind: "number", value: 6 });
  const enemy = makeEnemy({ kind: "eater", pos: EATER_POS, dir: "right", stepTimer: 420 });
  return makeState({ enemies: [enemy], board, level, playerPos: FAR_PLAYER });
}

describe("enemy-cleared level pause", () => {
  it("eater clearing the last match sets a 900 ms pause on level 1", () => {
    const after = handleTick(lastMatchEater(1), { type: "tick", dt: 0.5 }, seededRng(3));
    expect(after.phase).toBe("level-clear");
    expect(after.clearTimer).toBe(900);
    expect(after.score).toBe(30);
  });

  it("every third level is 1000 ms", () => {
    const after = handleTick(lastMatchEater(3), { type: "tick", dt: 0.5 }, seededRng(3));
    expect(after.phase).toBe("level-clear");
    expect(after.clearTimer).toBe(1000);
  });

  it("rewriter clearing the last match sets the pause", () => {
    const board = boardWithCell(EATER_POS, { kind: "number", value: 6 });
    const enemy = makeEnemy({ kind: "rewriter", pos: EATER_POS, dir: "right", stepTimer: 420 });
    const s = makeState({ enemies: [enemy], board, level: 1, playerPos: FAR_PLAYER });
    const after = handleTick(s, { type: "tick", dt: 0.5 }, quietRng);
    expect(after.phase).toBe("level-clear");
    expect(after.clearTimer).toBe(900);
  });

  it("the enemy-cleared pause actually holds", () => {
    const clear = handleTick(lastMatchEater(1), { type: "tick", dt: 0.5 }, seededRng(3));
    const held = handleTick(clear, { type: "tick", dt: 0.5 }, seededRng(1));
    expect(held.phase).toBe("level-clear");
    expect(held.clearTimer).toBe(400);
    expect(held.level).toBe(1);

    const next = handleTick(held, { type: "tick", dt: 0.5 }, seededRng(1));
    expect(next.phase).toBe("playing");
    expect(next.level).toBe(2);
  });

  it("a non-last-match eater step does not pause", () => {
    const board = boardWithCell(EATER_POS, { kind: "number", value: 6 });
    const other = { col: 5, row: 4 };
    board[other.row * COLS + other.col] = { kind: "number", value: 12 };
    const enemy = makeEnemy({ kind: "eater", pos: EATER_POS, dir: "right", stepTimer: 420 });
    const s = makeState({ enemies: [enemy], board, level: 1, playerPos: { col: 2, row: 2 } });
    const after = handleTick(s, { type: "tick", dt: 0.5 }, seededRng(3));
    expect(after.phase).toBe("playing");
    expect(after.clearTimer).toBe(0);
  });

  it("clearPauseMs is 900 normally and 1000 on every third level", () => {
    expect(clearPauseMs(1)).toBe(900);
    expect(clearPauseMs(3)).toBe(1000);
    expect(clearPauseMs(6)).toBe(1000);
    expect(clearPauseMs(4)).toBe(900);
  });
});
