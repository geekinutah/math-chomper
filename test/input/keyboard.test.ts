import { describe, it, expect } from "vitest";
import { keyAction } from "@/input/keyboard";

describe("keyAction", () => {
  it("Space at the moment of a clear eats only", () => {
    expect(keyAction(" ", "playing")).toEqual({ type: "eat" });
  });

  it("Space on the card skips", () => {
    expect(keyAction(" ", "level-clear")).toEqual({ type: "next-level" });
  });

  it("Enter mirrors Space", () => {
    expect(keyAction("Enter", "playing")).toEqual({ type: "eat" });
    expect(keyAction("Enter", "level-clear")).toEqual({ type: "next-level" });
  });

  it("Space is inert elsewhere", () => {
    expect(keyAction(" ", "title")).toBeNull();
    expect(keyAction(" ", "paused")).toBeNull();
    expect(keyAction(" ", "game-over")).toBeNull();
  });

  it("arrows only move while playing", () => {
    expect(keyAction("ArrowLeft", "playing")).toEqual({ type: "move", dir: "left" });
    expect(keyAction("a", "playing")).toEqual({ type: "move", dir: "left" });
    expect(keyAction("ArrowLeft", "level-clear")).toBeNull();
    expect(keyAction("ArrowLeft", "paused")).toBeNull();
  });

  it("Esc toggles pause", () => {
    expect(keyAction("Escape", "playing")).toEqual({ type: "pause" });
    expect(keyAction("Escape", "paused")).toEqual({ type: "resume" });
    expect(keyAction("Escape", "level-clear")).toBeNull();
  });

  it("R restarts only on game-over", () => {
    expect(keyAction("r", "game-over")).toEqual({ type: "restart" });
    expect(keyAction("R", "game-over")).toEqual({ type: "restart" });
    expect(keyAction("r", "playing")).toBeNull();
  });
});
