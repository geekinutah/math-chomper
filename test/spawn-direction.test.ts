import { describe, it, expect } from "vitest";
import { legalSpawnDirs, spawnEnemy, type EnemyKind } from "@/game/spawn";
import { createInitialState, type Dir } from "@/game/state";
import { seededRng } from "./test-helpers";

const corners = [
  { col: 0, row: 0 },
  { col: 5, row: 0 },
  { col: 0, row: 4 },
  { col: 5, row: 4 },
];

describe("legalSpawnDirs", () => {
  it("top-left corner -> down, right", () => {
    expect(legalSpawnDirs({ col: 0, row: 0 })).toEqual(["down", "right"]);
  });

  it("bottom-right corner -> up, left", () => {
    expect(legalSpawnDirs({ col: 5, row: 4 })).toEqual(["up", "left"]);
  });

  it("mid-edge cells -> three directions", () => {
    expect(legalSpawnDirs({ col: 3, row: 0 })).toEqual(["down", "left", "right"]);
    expect(legalSpawnDirs({ col: 3, row: 4 })).toEqual(["up", "left", "right"]);
    expect(legalSpawnDirs({ col: 0, row: 2 })).toEqual(["up", "down", "right"]);
    expect(legalSpawnDirs({ col: 5, row: 2 })).toEqual(["up", "down", "left"]);
  });

  it("all four directions are reachable from the corners", () => {
    const union = new Set<Dir>();
    for (const corner of corners) {
      for (const dir of legalSpawnDirs(corner)) union.add(dir);
    }
    expect([...union].sort()).toEqual(["down", "left", "right", "up"]);
  });
});

describe("straight spawn direction", () => {
  it("every straight spawn faces a legal direction", () => {
    const rng = seededRng(2026);
    const dirs = new Set<Dir>();
    for (let i = 0; i < 200; i++) {
      const enemy = spawnEnemy("straight", createInitialState(), rng);
      expect(enemy).not.toBeNull();
      if (enemy) {
        expect(legalSpawnDirs(enemy.pos)).toContain(enemy.dir);
        dirs.add(enemy.dir);
      }
    }
    expect(dirs.size).toBeGreaterThanOrEqual(2);
  });

  it("non-straight kinds keep dir down", () => {
    const kinds: EnemyKind[] = ["shy", "eater", "rewriter", "chaser"];
    for (const kind of kinds) {
      const enemy = spawnEnemy(kind, createInitialState(), seededRng(7));
      expect(enemy).not.toBeNull();
      if (enemy) expect(enemy.dir).toBe("down");
    }
  });
});
