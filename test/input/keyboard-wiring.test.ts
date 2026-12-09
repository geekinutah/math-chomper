// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { attachKeyboard } from "@/input/keyboard";
import type { Action, Phase } from "@/game/state";

type Harness = {
  actions: Action[];
  keydown: (key: string, repeat?: boolean) => KeyboardEvent;
  setPhase: (next: Phase) => void;
  detach: () => void;
};

let detachCurrent: (() => void) | null = null;

afterEach(() => {
  if (detachCurrent !== null) detachCurrent();
  detachCurrent = null;
});

function setup(
  phase: Phase,
  onAction?: (action: Action, setPhase: (next: Phase) => void) => void,
): Harness {
  let current: Phase = phase;
  const actions: Action[] = [];
  const setPhase = (next: Phase): void => {
    current = next;
  };

  const detach = attachKeyboard((action) => {
    actions.push(action);
    onAction?.(action, setPhase);
  }, () => current);
  detachCurrent = detach;

  return {
    actions,
    keydown: (key, repeat = false) => {
      const event = new KeyboardEvent("keydown", { key, repeat, cancelable: true });
      window.dispatchEvent(event);
      return event;
    },
    setPhase,
    detach: () => {
      detach();
      detachCurrent = null;
    },
  };
}

describe("attachKeyboard", () => {
  it("one keydown produces one action", () => {
    const h = setup("playing");

    h.keydown(" ");

    expect(h.actions).toEqual([{ type: "eat" }]);
  });

  it("a dispatch that changes the phase cannot produce a second action", () => {
    const h = setup("playing", (_action, setPhase) => setPhase("level-clear"));

    h.keydown(" ");

    expect(h.actions).toHaveLength(1);
    expect(h.actions).toEqual([{ type: "eat" }]);
  });

  it("moves dispatch only while playing", () => {
    const h = setup("playing");

    h.keydown("ArrowLeft");
    h.setPhase("level-clear");
    h.keydown("ArrowRight");

    expect(h.actions).toEqual([{ type: "move", dir: "left" }]);
  });

  it("ignores repeated Escape but accepts the first press", () => {
    const h = setup("playing");

    h.keydown("Escape", true);
    expect(h.actions).toEqual([]);

    h.keydown("Escape");
    expect(h.actions).toEqual([{ type: "pause" }]);
  });

  it("detach removes the listener", () => {
    const h = setup("playing");

    h.detach();
    h.keydown(" ");

    expect(h.actions).toEqual([]);
  });

  it("preventDefault matches the mapping", () => {
    const h = setup("playing");

    expect(h.keydown(" ").defaultPrevented).toBe(true);

    h.setPhase("game-over");
    expect(h.keydown("r").defaultPrevented).toBe(true);

    h.setPhase("playing");
    expect(h.keydown("r").defaultPrevented).toBe(false);
  });
});

describe("src/main.ts keydown invariant", () => {
  const source = readFileSync("src/main.ts", "utf8");

  it("has no legacy onAdvanceKey handler", () => {
    expect(source).not.toContain("onAdvanceKey");
  });

  it("does not dispatch next-level itself", () => {
    expect(source).not.toContain("next-level");
  });

  it("registers exactly one keydown listener, for the audio unlock", () => {
    expect(source.match(/addEventListener\("keydown"/g)?.length).toBe(1);
  });

  it("routes keys through attachKeyboard(dispatch", () => {
    expect(source).toContain("attachKeyboard(dispatch");
  });

  it("registers exactly one attachKeyboard call in main.ts", () => {
    expect(source.match(/attachKeyboard\(/g)?.length).toBe(1);
  });

  it("saves the start-run band and lastMode through settingsForRunStart", () => {
    // B-065: pin the assignment too, so `void settingsForRunStart(...)` cannot pass this guard.
    expect(source).toMatch(/settings\s*=\s*settingsForRunStart\(settings,\s*mode,\s*band\);\s*saveSettings\(settings\);/);
    // B-068: `settings` is optional in the options type, so only a source guard catches the
    // dropped field; renderScreens would then fall back to DEFAULT_SETTINGS and save it.
    expect(source, "renderScreens must still receive settings (B-068)").toMatch(
      /renderScreens\(screensEl,\s*\{[^}]*?\bsettings,/,
    );
  });
});
