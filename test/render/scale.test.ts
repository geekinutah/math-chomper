import { describe, expect, it } from "vitest";
import { computeScale, DESIGN_H, DESIGN_W } from "@/render/scale";

describe("computeScale", () => {
  it("upscales by whole steps only", () => {
    expect(computeScale(1920, 1200)).toBe(2);
    expect(computeScale(2500, 1300)).toBe(2);
    expect(computeScale(2880, 1800)).toBe(3);
  });

  it("holds at 1x until a full second step fits", () => {
    expect(computeScale(960, 600)).toBe(1);
    expect(computeScale(1000, 700)).toBe(1);
    expect(computeScale(1919, 1199)).toBe(1);
  });

  it("fits a phone-width viewport", () => {
    const scale = computeScale(390, 844);
    expect(scale).toBeCloseTo(390 / 960);
    expect(DESIGN_W * scale).toBeLessThanOrEqual(390);
  });

  it("downscales fractionally when height is the constraint", () => {
    expect(computeScale(1200, 300)).toBe(0.5);
    const scale = computeScale(4000, 500);
    expect(scale).toBeCloseTo(500 / 600);
    expect(DESIGN_H * scale).toBeLessThanOrEqual(500);
  });

  it("fits both dimensions across common viewports", () => {
    const viewports: Array<[number, number]> = [
      [390, 844],
      [768, 1024],
      [960, 600],
      [1366, 768],
      [1920, 1080],
    ];
    for (const [availW, availH] of viewports) {
      const scale = computeScale(availW, availH);
      expect(DESIGN_W * scale).toBeLessThanOrEqual(availW + 1e-9);
      expect(DESIGN_H * scale).toBeLessThanOrEqual(availH + 1e-9);
    }
  });

  it("returns 1 for degenerate input without overflowing", () => {
    expect(computeScale(0, 0)).toBe(1);
    expect(computeScale(-10, 600)).toBe(1);
    expect(computeScale(NaN, 600)).toBe(1);
    expect(Number.isFinite(computeScale(960, Infinity))).toBe(true);
  });
});
