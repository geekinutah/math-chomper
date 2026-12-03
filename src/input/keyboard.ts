import type { Action, Dir, Phase } from "@/game/state";

const MOVE_KEYS: Record<string, Dir> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
  W: "up",
  S: "down",
  A: "left",
  D: "right",
};

export function keyAction(key: string, phase: Phase): Action | null {
  const dir = MOVE_KEYS[key];
  if (dir !== undefined) {
    return phase === "playing" ? { type: "move", dir } : null;
  }

  if (key === " " || key === "Enter") {
    if (phase === "playing") return { type: "eat" };
    if (phase === "level-clear") return { type: "next-level" };
    return null;
  }

  if (key === "Escape") {
    if (phase === "playing") return { type: "pause" };
    if (phase === "paused") return { type: "resume" };
    return null;
  }

  if (key === "r" || key === "R") {
    return phase === "game-over" ? { type: "restart" } : null;
  }

  return null;
}

export function attachKeyboard(
  dispatch: (action: Action) => void,
  getPhase: () => Phase
): () => void {
  function handler(e: KeyboardEvent): void {
    if (e.repeat && (e.key === "Escape" || e.key === "r" || e.key === "R")) return;

    // One phase read per keydown: the action cannot react to state its own dispatch changes.
    const phase = getPhase();
    const action = keyAction(e.key, phase);

    if (
      MOVE_KEYS[e.key] !== undefined ||
      e.key === " " ||
      e.key === "Enter" ||
      e.key === "Escape"
    ) {
      e.preventDefault();
    } else if ((e.key === "r" || e.key === "R") && phase === "game-over") {
      e.preventDefault();
    }

    if (action !== null) dispatch(action);
  }

  window.addEventListener("keydown", handler);

  return () => {
    window.removeEventListener("keydown", handler);
  };
}
