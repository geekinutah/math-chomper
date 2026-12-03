import type { Action, GameState } from "@/game/state";
import { lostLife } from "@/game/lives";

export type Sound = "eat" | "wrong" | "hit" | "level-clear" | "refuge";

export function soundForTransition(action: Action, prev: GameState, next: GameState): Sound | null {
  if (next.phase === "level-clear" && prev.phase !== "level-clear") {
    return "level-clear";
  }
  if (lostLife(prev, next)) {
    return action.type === "eat" ? "wrong" : "hit";
  }
  if (next.score > prev.score) {
    return "eat";
  }
  if (next.refuge !== null && prev.refuge === null) {
    return "refuge";
  }
  return null;
}
