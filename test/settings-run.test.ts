import { beforeEach, describe, expect, it } from "vitest";
import { loadSettings, saveSettings, type Settings } from "@/storage";
import { settingsForRunStart } from "@/settings-run";

const store: Record<string, string> = {};

const localStorageMock = {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => {
    store[k] = v;
  },
  removeItem: (k: string) => {
    delete store[k];
  },
};

// configurable so each test can swap the property again.
function installStorage(): void {
  Object.defineProperty(globalThis, "localStorage", { value: localStorageMock, configurable: true });
}

beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  installStorage();
});

// Distinct from DEFAULT_SETTINGS so a dropped field shows up in a diff.
const base: Settings = {
  band: "easy",
  modes: { multiples: true, factors: false, primes: false, equality: true, inequality: false, challenge: false },
  mute: true,
  touch: "always",
  lastMode: "primes",
};

const baseSnapshot: Settings = {
  band: "easy",
  modes: { multiples: true, factors: false, primes: false, equality: true, inequality: false, challenge: false },
  mute: true,
  touch: "always",
  lastMode: "primes",
};

describe("settingsForRunStart", () => {
  it("sets band and lastMode for several picks", () => {
    const challenge = settingsForRunStart(base, "challenge", "hard");
    expect(challenge.band).toBe("hard");
    expect(challenge.lastMode).toBe("challenge");

    const factors = settingsForRunStart(base, "factors", "easy");
    expect(factors.band).toBe("easy");
    expect(factors.lastMode).toBe("factors");

    const equality = settingsForRunStart(base, "equality", "standard");
    expect(equality.band).toBe("standard");
    expect(equality.lastMode).toBe("equality");
  });

  it("preserves the parent settings", () => {
    const results = [
      settingsForRunStart(base, "challenge", "hard"),
      settingsForRunStart(base, "factors", "easy"),
      settingsForRunStart(base, "equality", "standard"),
    ];
    for (const result of results) {
      expect(result.modes).toEqual(baseSnapshot.modes);
      expect(result.mute).toBe(baseSnapshot.mute);
      expect(result.touch).toBe(baseSnapshot.touch);
    }
    expect(base).toEqual(baseSnapshot);
  });

  it("returns a new object and does not mutate the input", () => {
    const result = settingsForRunStart(base, "challenge", "hard");
    expect(result).not.toBe(base);
    expect(base.band).toBe("easy");
    expect(base.lastMode).toBe("primes");
  });

  it("round-trips a picked mode and band through storage", () => {
    saveSettings(settingsForRunStart(base, "inequality", "hard"));
    const loaded = loadSettings();
    expect(loaded.band).toBe("hard");
    expect(loaded.lastMode).toBe("inequality");
    expect(loaded.modes).toEqual(base.modes);
    expect(loaded.mute).toBe(base.mute);
    expect(loaded.touch).toBe(base.touch);
  });

  it("is pure: same arguments give deep-equal results and leave them alone", () => {
    const first = settingsForRunStart(base, "multiples", "standard");
    const second = settingsForRunStart(base, "multiples", "standard");
    expect(first).toEqual(second);
    expect(base).toEqual(baseSnapshot);
  });
});
