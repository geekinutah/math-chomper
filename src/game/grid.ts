export const COLS = 6;
export const ROWS = 5;
export const BOARD_SIZE = COLS * ROWS;

export const CENTER = { col: 2, row: 2 };

export const IDLE_STEP = {
  stepTimer: 0,
  pendingDir: null,
  queuedDir: null,
  clearTimer: 0,
  lastEat: null,
};
