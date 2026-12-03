import type { GameState } from "@/game/state";

// A reserve life is spent before the active three, so a hit can cost a life
// without changing state.lives.
export function lostLife(prev: GameState, next: GameState): boolean {
  return next.lives < prev.lives || next.reserveLives < prev.reserveLives;
}
