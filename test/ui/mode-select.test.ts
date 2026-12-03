// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { renderModeSelect, type GameMode } from "@/ui/mode-select";
import type { BandName } from "@/content/bands";
import type { Settings } from "@/storage";
import { buttonByText } from "./dom";

const allOn = {
  multiples: true,
  factors: true,
  primes: true,
  equality: true,
  inequality: true,
  challenge: true,
};

function makeSettings(overrides: Partial<Settings> = {}): Settings {
  return {
    band: "standard",
    modes: { ...allOn },
    mute: false,
    touch: "auto",
    lastMode: "multiples",
    ...overrides,
  };
}

function mount(settings: Settings) {
  const host = document.createElement("div");
  const onSelect = vi.fn<(mode: GameMode, band: BandName) => void>();
  const onBack = vi.fn<() => void>();
  renderModeSelect(host, settings, onSelect, onBack);
  return { host, onSelect, onBack };
}

describe("mode-select settings", () => {
  it("defaults dispatch multiples on the standard band", () => {
    const { host, onSelect } = mount(makeSettings());
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("multiples", "standard");
  });

  it("a chosen mode and band is dispatched", () => {
    const { host, onSelect } = mount(makeSettings());
    buttonByText(host, "Factors").click();
    buttonByText(host, "Hard").click();
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("factors", "hard");
  });

  it("settings band is the default band", () => {
    const { host, onSelect } = mount(makeSettings({ band: "hard" }));
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("multiples", "hard");
  });

  it("a disabled mode is disabled and not selectable", () => {
    const { host, onSelect } = mount(makeSettings({ modes: { ...allOn, factors: false } }));
    const factors = buttonByText(host, "Factors");
    expect(factors.disabled).toBe(true);
    expect(factors.classList.contains("mc-choice-disabled")).toBe(true);
    factors.click();
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("multiples", "standard");
  });

  it("enabled modes are not disabled", () => {
    const { host } = mount(makeSettings());
    const factors = buttonByText(host, "Factors");
    expect(factors.disabled).toBe(false);
    expect(factors.classList.contains("mc-choice-disabled")).toBe(false);
  });

  it("all modes disabled fails open", () => {
    const { host, onSelect } = mount(
      makeSettings({
        modes: {
          multiples: false,
          factors: false,
          primes: false,
          equality: false,
          inequality: false,
          challenge: false,
        },
      }),
    );
    for (const label of ["Multiples", "Factors", "Primes", "Equality", "Inequality", "Challenge"]) {
      expect(buttonByText(host, label).disabled).toBe(false);
    }
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("multiples", "standard");
  });

  it("initial selection skips disabled modes", () => {
    const { host, onSelect } = mount(makeSettings({ modes: { ...allOn, multiples: false, factors: false } }));
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("primes", "standard");
  });

  it("selection survives a same-settings re-render", () => {
    const settings = makeSettings();
    const { host, onSelect } = mount(settings);
    buttonByText(host, "Primes").click();
    renderModeSelect(host, settings, onSelect, vi.fn());
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("primes", "standard");
  });

  it("band tap survives a same-settings re-render", () => {
    const settings = makeSettings();
    const { host, onSelect } = mount(settings);
    buttonByText(host, "Easy").click();
    renderModeSelect(host, settings, onSelect, vi.fn());
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("multiples", "easy");
  });

  it("a changed settings object re-applies its band", () => {
    const { host, onSelect } = mount(makeSettings({ band: "easy" }));
    renderModeSelect(host, makeSettings({ band: "hard" }), onSelect, vi.fn());
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("multiples", "hard");
  });

  it("lastMode is the initial pick", () => {
    const { host, onSelect } = mount(makeSettings({ lastMode: "factors" }));
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("factors", "standard");
  });

  it("a disabled lastMode falls back to the first enabled mode", () => {
    const { host, onSelect } = mount(makeSettings({ lastMode: "factors", modes: { ...allOn, factors: false } }));
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("multiples", "standard");
  });

  it("a changed settings object re-seeds the mode from lastMode", () => {
    const { host, onSelect } = mount(makeSettings({ lastMode: "multiples" }));
    buttonByText(host, "Primes").click();
    renderModeSelect(host, makeSettings({ lastMode: "factors" }), onSelect, vi.fn());
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("factors", "standard");
  });

  it("a same-object re-render keeps the tapped mode", () => {
    const settings = makeSettings({ lastMode: "multiples" });
    const { host, onSelect } = mount(settings);
    buttonByText(host, "Primes").click();
    renderModeSelect(host, settings, onSelect, vi.fn());
    buttonByText(host, "Play").click();
    expect(onSelect).toHaveBeenCalledWith("primes", "standard");
  });

  it("Back dispatches onBack and does not select a mode", () => {
    const { host, onSelect, onBack } = mount(makeSettings());
    buttonByText(host, "Back").click();
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
