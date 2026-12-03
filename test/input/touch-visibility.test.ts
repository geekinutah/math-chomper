import { describe, it, expect } from "vitest";
import { touchVisible } from "@/input/touch";
import { computeScale } from "@/render/scale";

describe("touchVisible", () => {
  it("always is visible at any width", () => {
    expect(touchVisible("always", 0)).toBe(true);
    expect(touchVisible("always", 390)).toBe(true);
    expect(touchVisible("always", 2000)).toBe(true);
  });

  it("auto is visible below 800 px", () => {
    expect(touchVisible("auto", 799)).toBe(true);
    expect(touchVisible("auto", 390)).toBe(true);
  });

  it("auto is hidden at and above 800 px", () => {
    expect(touchVisible("auto", 800)).toBe(false);
    expect(touchVisible("auto", 1200)).toBe(false);
  });

  it("reserving the d-pad band keeps a 390x844 phone board above it", () => {
    const availW = 390;
    const availH = 844;
    const hudH = 40;
    const reserve = 190;
    const availBoardH = availH - hudH - reserve - 20;
    const scale = computeScale(availW, availBoardH);
    expect(960 * scale).toBeLessThanOrEqual(availW);
    expect(600 * scale).toBeLessThanOrEqual(availBoardH);
  });
});
