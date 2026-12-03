import { describe, it, expect } from "vitest";
import { COLS, reduce } from "@/game/state";
import { lostLife } from "@/game/lives";
import { boardWithCell, makeEnemy, makeState, seededRng } from "../test-helpers";

const rng = seededRng(42);

const enemy = (): ReturnType<typeof makeEnemy> => makeEnemy({ pos: { col: 3, row: 2 } });

describe("reserve lives", () => {
  it("a hit spends a reserve life, not an active life", () => {
    const s = makeState({
      lives: 3,
      reserveLives: 2,
      enemies: [enemy()],
    });
    const after = reduce(s, { type: "enemy-hit" }, rng);
    expect(after.lives).toBe(3);
    expect(after.reserveLives).toBe(1);
    expect(after.phase).toBe("playing");
    expect(after.freezeTimer).toBe(700);
    expect(after.streak).toBe(0);
  });

  it("spends reserve first, then active lives", () => {
    const s = makeState({ lives: 3, reserveLives: 1, enemies: [enemy()] });
    const first = reduce(s, { type: "enemy-hit" }, rng);
    expect(first.lives).toBe(3);
    expect(first.reserveLives).toBe(0);
    expect(first.phase).toBe("playing");

    const second = reduce(first, { type: "enemy-hit" }, rng);
    expect(second.lives).toBe(2);
    expect(second.reserveLives).toBe(0);
    expect(second.phase).toBe("playing");
  });

  it("triggers game over only when both pools are empty", () => {
    const empty = makeState({ lives: 1, reserveLives: 0, enemies: [enemy()] });
    const over = reduce(empty, { type: "enemy-hit" }, rng);
    expect(over.phase).toBe("game-over");
    expect(over.lives).toBe(0);
    expect(over.reserveLives).toBe(0);

    const withReserve = makeState({ lives: 1, reserveLives: 1, enemies: [enemy()] });
    const after = reduce(withReserve, { type: "enemy-hit" }, rng);
    expect(after.phase).toBe("playing");
    expect(after.lives).toBe(1);
    expect(after.reserveLives).toBe(0);
  });

  it("a wrong eat spends a reserve life too", () => {
    const pos = { col: 2, row: 2 };
    const board = boardWithCell(pos, { kind: "number", value: 7 });
    const s = makeState({ board, lives: 3, reserveLives: 1, score: 50 });
    const after = reduce(s, { type: "eat" }, rng);
    expect(after.lives).toBe(3);
    expect(after.reserveLives).toBe(0);
    expect(after.score).toBe(50);
    expect(after.phase).toBe("playing");
    expect(after.board[pos.row * COLS + pos.col]).toEqual({ kind: "empty" });
  });

  it("lostLife is true for a reserve spend and false for a scoring eat", () => {
    const prev = makeState({ lives: 3, reserveLives: 1, enemies: [enemy()] });
    const hit = reduce(prev, { type: "enemy-hit" }, rng);
    expect(lostLife(prev, hit)).toBe(true);

    const pos = { col: 2, row: 2 };
    const twoMatches = boardWithCell(pos, { kind: "number", value: 6 });
    twoMatches[pos.row * COLS + pos.col + 1] = { kind: "number", value: 12 };
    const eating = makeState({ board: twoMatches, lives: 3, reserveLives: 1 });
    const scored = reduce(eating, { type: "eat" }, rng);
    expect(lostLife(eating, scored)).toBe(false);

    const blank = makeState({ lives: 3, reserveLives: 1 });
    const emptyEat = reduce(blank, { type: "eat" }, rng);
    expect(lostLife(blank, emptyEat)).toBe(false);
  });

  it("the 3 + 2 pool is five lives", () => {
    const s = makeState({ lives: 3, reserveLives: 2, enemies: [enemy()] });
    const first = reduce(s, { type: "enemy-hit" }, rng);
    const second = reduce(first, { type: "enemy-hit" }, rng);
    expect(second.phase).toBe("playing");
    expect(second.lives).toBe(3);
    expect(second.reserveLives).toBe(0);

    const third = reduce(second, { type: "enemy-hit" }, rng);
    expect(third.phase).toBe("playing");
    expect(third.lives).toBe(2);
    expect(third.reserveLives).toBe(0);
  });
});
