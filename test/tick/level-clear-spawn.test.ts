import { describe, it, expect } from "vitest";
import { handleTick } from "@/game/tick";
import { COLS } from "@/game/state";
import { boardWithCell, makeEnemy, makeState, quietRng } from "../test-helpers";

const EATER_POS = { col: 0, row: 0 };
const REWRITER_POS = { col: 5, row: 4 };
const SAFE_PLAYER = { col: 3, row: 1 };

function lastMatchBoard() {
  return boardWithCell(EATER_POS, { kind: "number", value: 6 });
}

function clearingEater() {
  return makeEnemy({ id: 1, kind: "eater", pos: EATER_POS, dir: "right", stepTimer: 420 });
}

describe("a level-clearing tick stops spawning", () => {
  it("does not step later enemies, spawn a refuge, or add an enemy", () => {
    const board = boardWithCell(REWRITER_POS, { kind: "number", value: 7 }, lastMatchBoard());
    const rewriter = makeEnemy({ id: 2, kind: "rewriter", pos: REWRITER_POS, dir: "left", stepTimer: 420 });
    const s = makeState({ enemies: [clearingEater(), rewriter], board, playerPos: SAFE_PLAYER });

    const after = handleTick(s, { type: "tick", dt: 0.5 }, () => 0);

    expect(after.phase).toBe("level-clear");
    expect(after.clearTimer).toBe(900);
    expect(after.refuge).toBeNull();
    expect(after.enemies).toHaveLength(2);

    const untouched = after.enemies.filter((e) => e.id === 2);
    expect(untouched).toHaveLength(1);
    expect(untouched[0].pos).toEqual(REWRITER_POS);
    expect(untouched[0].stepTimer).toBe(420);
    expect(after.board[REWRITER_POS.row * COLS + REWRITER_POS.col]).toEqual({ kind: "number", value: 7 });
  });

  it("does not fire or reschedule a due replacement", () => {
    const s = makeState({
      board: lastMatchBoard(),
      enemies: [clearingEater()],
      playerPos: SAFE_PLAYER,
      simTime: 100,
      pendingSpawnAt: 50,
    });

    const after = handleTick(s, { type: "tick", dt: 0.5 }, () => 0);

    expect(after.phase).toBe("level-clear");
    expect(after.enemies).toHaveLength(1);
    expect(after.pendingSpawnAt).toBe(50);
  });

  it("next-level drops a pending replacement timer", () => {
    const s = makeState({ phase: "level-clear", clearTimer: 0, pendingSpawnAt: 5000, level: 1 });

    const after = handleTick(s, { type: "tick", dt: 0.016 }, quietRng);

    expect(after.phase).toBe("playing");
    expect(after.level).toBe(2);
    expect(after.pendingSpawnAt).toBeNull();
  });

  it("a playing tick that does not clear still runs the spawn rolls", () => {
    const board = boardWithCell(REWRITER_POS, { kind: "number", value: 6 }, lastMatchBoard());
    const s = makeState({ board, enemies: [clearingEater()], playerPos: SAFE_PLAYER });

    const after = handleTick(s, { type: "tick", dt: 0.5 }, () => 0);

    expect(after.phase).toBe("playing");
    expect(after.refuge).not.toBeNull();
  });
});
