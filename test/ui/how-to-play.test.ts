// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { renderHowToPlay } from "@/ui/how-to-play";
import { buttonByText } from "./dom";

const EXPECTED_LINES = [
  "Arrow keys or WASD to move.",
  "Space or Enter to eat.",
  "Eat only what the rule names.",
  "Wrong eats cost a life.",
  "Enemies hurt you.",
  "Clear all matches to advance.",
];

describe("how to play screen", () => {
  it("shows the six lines in order", () => {
    const host = document.createElement("div");
    renderHowToPlay(host, vi.fn());
    const items = [...host.querySelectorAll(".mc-howto-lines li")].map((li) => li.textContent);
    expect(items).toEqual(EXPECTED_LINES);
  });

  it("builds one screen with the heading, even when rendered twice", () => {
    const host = document.createElement("div");
    renderHowToPlay(host, vi.fn());
    renderHowToPlay(host, vi.fn());
    expect(host.querySelectorAll(".screen-how-to-play")).toHaveLength(1);
    expect(host.querySelectorAll(".mc-howto-lines")).toHaveLength(1);
    const heading = host.querySelector(".screen-how-to-play h1");
    expect(heading?.textContent).toBe("How to Play");
  });

  it("uses the latest Back callback", () => {
    const host = document.createElement("div");
    const onBack1 = vi.fn();
    const onBack2 = vi.fn();
    renderHowToPlay(host, onBack1);
    renderHowToPlay(host, onBack2);
    buttonByText(host, "Back").click();
    expect(onBack2).toHaveBeenCalledTimes(1);
    expect(onBack1).not.toHaveBeenCalled();
  });
});
