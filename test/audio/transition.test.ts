import { describe, expect, it } from "vitest";
import { COLS, reduce, type GameState } from "@/game/state";
import { soundForTransition } from "@/audio/transition";
import { boardWithCell, makeEnemy, makeState, quietRng, seededRng } from "../test-helpers";

const POS = { col: 2, row: 2 };

function eatAt(value: number, overrides: Partial<GameState> = {}): GameState {
  return makeState({ board: boardWithCell(POS, { kind: "number", value }), ...overrides });
}

describe("soundForTransition", () => {
  it("correct eat plays the eat sound", () => {
    const board = boardWithCell(POS, { kind: "number", value: 6 });
    board[POS.row * COLS + POS.col + 1] = { kind: "number", value: 12 };
    const prev = makeState({ board });
    const next = reduce(prev, { type: "eat" }, seededRng(1));

    expect(next.score).toBe(10);
    expect(soundForTransition({ type: "eat" }, prev, next)).toBe("eat");
  });

  it("wrong eat plays the wrong sound", () => {
    const prev = eatAt(7);
    const next = reduce(prev, { type: "eat" }, seededRng(1));

    expect(next.lives).toBe(2);
    expect(soundForTransition({ type: "eat" }, prev, next)).toBe("wrong");
  });

  it("enemy hit plays the hit sound", () => {
    const prev = makeState({ enemies: [makeEnemy({ pos: { col: 3, row: 2 } })] });
    const next = reduce(prev, { type: "enemy-hit" }, seededRng(1));

    expect(next.lives).toBe(2);
    expect(soundForTransition({ type: "enemy-hit" }, prev, next)).toBe("hit");
  });

  it("reserve hit plays the hit sound (B-047)", () => {
    const prev = makeState({
      lives: 3,
      reserveLives: 1,
      enemies: [makeEnemy({ pos: { col: 3, row: 2 } })],
    });
    const next = reduce(prev, { type: "enemy-hit" }, seededRng(1));

    expect(next.lives).toBe(3);
    expect(next.reserveLives).toBe(0);
    expect(soundForTransition({ type: "enemy-hit" }, prev, next)).toBe("hit");
  });

  it("last match plays level-clear over the score sound", () => {
    const prev = eatAt(6);
    const next = reduce(prev, { type: "eat" }, seededRng(7));

    expect(next.phase).toBe("level-clear");
    expect(next.score).toBeGreaterThan(prev.score);
    expect(soundForTransition({ type: "eat" }, prev, next)).toBe("level-clear");
  });

  it("refuge appearing plays the refuge sound", () => {
    const prev = makeState({ refuge: null });
    const next: GameState = { ...prev, refuge: { pos: { col: 0, row: 0 }, expiresAt: 5000 } };

    expect(next.score).toBe(prev.score);
    expect(next.lives).toBe(prev.lives);
    expect(soundForTransition({ type: "tick", dt: 0.016 }, prev, next)).toBe("refuge");
  });

  it("a no-op tick plays nothing", () => {
    const prev = makeState();
    const next = reduce(prev, { type: "tick", dt: 0.016 }, quietRng);

    expect(soundForTransition({ type: "tick", dt: 0.016 }, prev, next)).toBe(null);
  });

  it("next-level plays nothing", () => {
    const clear = reduce(eatAt(6), { type: "eat" }, seededRng(7));
    expect(clear.phase).toBe("level-clear");
    const next = reduce(clear, { type: "next-level" }, seededRng(42));

    expect(next.phase).toBe("playing");
    expect(next.score).toBe(clear.score);
    expect(next.refuge).toBe(null);
    expect(soundForTransition({ type: "next-level" }, clear, next)).toBe(null);
  });
});
