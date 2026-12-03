export const CLEAR_PAUSE_MS = 900;
export const BREATHER_PAUSE_MS = 1000;

/** One second on every third level, a shorter pause otherwise. */
export function clearPauseMs(level: number): number {
  return level % 3 === 0 ? BREATHER_PAUSE_MS : CLEAR_PAUSE_MS;
}
