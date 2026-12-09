// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import type { ScoreEntry } from "@/storage";
import { renderScreens } from "@/ui/screens";
import { makeState } from "../test-helpers";
import { buttonByText } from "./dom";

function titleScreen(container: HTMLElement): Element {
  const el = container.querySelector(".screen-title");
  if (!el) throw new Error("missing .screen-title");
  return el;
}

function overScreen(container: HTMLElement): Element {
  const el = container.querySelector(".screen-game-over");
  if (!el) throw new Error("missing .screen-game-over");
  return el;
}

function clearText(container: HTMLElement): Element {
  const el = container.querySelector(".mc-clear-text");
  if (!el) throw new Error("missing .mc-clear-text");
  return el;
}

function clearScore(container: HTMLElement): Element {
  const el = container.querySelector(".mc-clear-score");
  if (!el) throw new Error("missing .mc-clear-score");
  return el;
}

describe("screens dispatch", () => {
  it("game-over Menu dispatches { type: 'title' }", () => {
    const container = document.createElement("div");
    const onAction = vi.fn();
    renderScreens(container, { state: makeState({ phase: "game-over" }), onAction });
    buttonByText(overScreen(container), "Menu").click();
    expect(onAction).toHaveBeenCalledWith({ type: "title" });
  });

  it("game-over Play Again dispatches { type: 'restart' }", () => {
    const container = document.createElement("div");
    const onAction = vi.fn();
    renderScreens(container, { state: makeState({ phase: "game-over" }), onAction });
    buttonByText(overScreen(container), "Play Again").click();
    expect(onAction).toHaveBeenCalledWith({ type: "restart" });
  });

  it("title Play with a sub-screen handler opens mode-select and skips onAction", () => {
    const container = document.createElement("div");
    const onAction = vi.fn();
    const onOpenSubScreen = vi.fn();
    renderScreens(container, { state: makeState({ phase: "title" }), onAction, subScreen: "none", onOpenSubScreen });
    buttonByText(titleScreen(container), "Play").click();
    expect(onOpenSubScreen).toHaveBeenCalledWith("mode-select");
    expect(onAction).not.toHaveBeenCalled();
  });

  it("title Play without a sub-screen handler starts the default game", () => {
    const container = document.createElement("div");
    const onAction = vi.fn();
    renderScreens(container, { state: makeState({ phase: "title" }), onAction });
    buttonByText(titleScreen(container), "Play").click();
    expect(onAction).toHaveBeenCalledWith({ type: "start", mode: "multiples", band: "standard" });
  });

  it("title Settings with a sub-screen handler opens settings and skips onAction", () => {
    const container = document.createElement("div");
    const onAction = vi.fn();
    const onOpenSubScreen = vi.fn();
    renderScreens(container, { state: makeState({ phase: "title" }), onAction, subScreen: "none", onOpenSubScreen });
    buttonByText(titleScreen(container), "Settings").click();
    expect(onOpenSubScreen).toHaveBeenCalledWith("settings");
    expect(onAction).not.toHaveBeenCalled();
  });

  it("reads the Settings callback from the options object without a subScreen", () => {
    const container = document.createElement("div");
    const onOpenSubScreen = vi.fn();
    renderScreens(container, { state: makeState({ phase: "title" }), onAction: vi.fn(), onOpenSubScreen });
    buttonByText(titleScreen(container), "Settings").click();
    expect(onOpenSubScreen).toHaveBeenCalledWith("settings");
  });

  it("title How to play opens the how-to-play sub-screen", () => {
    const container = document.createElement("div");
    const onAction = vi.fn();
    const onOpenSubScreen = vi.fn();
    renderScreens(container, { state: makeState({ phase: "title" }), onAction, subScreen: "none", onOpenSubScreen });
    buttonByText(titleScreen(container), "How to play").click();
    expect(onOpenSubScreen).toHaveBeenCalledWith("how-to-play");
  });

  it("title screen does not show the how-to-play lines", () => {
    const container = document.createElement("div");
    renderScreens(container, { state: makeState({ phase: "title" }), onAction: vi.fn(), subScreen: "none" });
    expect(titleScreen(container).querySelectorAll(".mc-howto-lines li")).toHaveLength(0);
  });

  it("how-to-play sub-screen shows its content and Back returns to none", () => {
    const container = document.createElement("div");
    const onOpenSubScreen = vi.fn();
    renderScreens(container, {
      state: makeState({ phase: "title" }),
      onAction: vi.fn(),
      subScreen: "how-to-play",
      onOpenSubScreen,
    });
    const screen = container.querySelector(".screen-how-to-play");
    if (!screen) throw new Error("missing .screen-how-to-play");
    expect(screen.classList.contains("hidden")).toBe(false);
    expect(screen.querySelectorAll(".mc-howto-lines li")).toHaveLength(6);
    buttonByText(screen, "Back").click();
    expect(onOpenSubScreen).toHaveBeenCalledWith("none");
  });

  it("title phase shows .screen-title and hides .screen-game-over", () => {
    const container = document.createElement("div");
    renderScreens(container, { state: makeState({ phase: "title" }), onAction: vi.fn() });
    expect(titleScreen(container).classList.contains("hidden")).toBe(false);
    expect(overScreen(container).classList.contains("hidden")).toBe(true);
  });

  it("game-over phase hides .screen-title and shows .screen-game-over", () => {
    const container = document.createElement("div");
    renderScreens(container, { state: makeState({ phase: "game-over" }), onAction: vi.fn() });
    expect(titleScreen(container).classList.contains("hidden")).toBe(true);
    expect(overScreen(container).classList.contains("hidden")).toBe(false);
  });
});

describe("title score strip", () => {
  function entry(i: number): ScoreEntry {
    return { name: `P${i}`, mode: "multiples", band: "standard", score: 1000 - i, level: 1 };
  }

  function visibleRows(container: HTMLElement): number {
    const strip = container.querySelector(".mc-title-scores");
    if (!strip) throw new Error("missing .mc-title-scores");
    return [...strip.querySelectorAll(".mc-score-row")].filter(
      (row) => !row.classList.contains("hidden"),
    ).length;
  }

  it("shows all eight stored scores", () => {
    const container = document.createElement("div");
    const scores = Array.from({ length: 8 }, (_, i) => entry(i));
    renderScreens(
      container, { state: makeState({ phase: "title" }), onAction: vi.fn(), subScreen: "none", scores },
    );
    expect(visibleRows(container)).toBe(8);
  });

  it("shows exactly the three stored scores with no padding", () => {
    const container = document.createElement("div");
    const scores = Array.from({ length: 3 }, (_, i) => entry(i));
    renderScreens(
      container, { state: makeState({ phase: "title" }), onAction: vi.fn(), subScreen: "none", scores },
    );
    expect(visibleRows(container)).toBe(3);
  });
});

describe("level-clear card", () => {
  it("shows the level and the bonus", () => {
    const container = document.createElement("div");
    renderScreens(container, { state: makeState({ phase: "level-clear", level: 4, score: 120 }), onAction: vi.fn() });
    const text = clearText(container).textContent ?? "";
    expect(text).toContain("Level 4");
    expect(text).toContain("+45");
  });

  it("shows the run score", () => {
    const container = document.createElement("div");
    renderScreens(container, { state: makeState({ phase: "level-clear", level: 4, score: 120 }), onAction: vi.fn() });
    expect(clearScore(container).textContent).toContain("120");
  });

  it("every-third-level card also carries the score", () => {
    const container = document.createElement("div");
    renderScreens(container, { state: makeState({ phase: "level-clear", level: 3, score: 1000 }), onAction: vi.fn() });
    expect(clearText(container).textContent).toContain("+40");
    expect(clearScore(container).textContent).toContain("1000");
  });

  it("is hidden outside level-clear", () => {
    const container = document.createElement("div");
    renderScreens(container, { state: makeState({ phase: "playing", level: 4, score: 120 }), onAction: vi.fn() });
    const card = container.querySelector(".screen-level-clear");
    if (!card) throw new Error("missing .screen-level-clear");
    expect(card.classList.contains("hidden")).toBe(true);
  });
});
