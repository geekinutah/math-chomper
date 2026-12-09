import type { Cell, Mode, Rule } from "@/rules/types";
import { matches } from "@/rules/match";
import { generateBoardForRule, generateRule } from "@/game/board";
import type { Enemy, Refuge } from "@/game/enemies";
import { handleTick } from "@/game/tick";
import { playerStepDelay } from "@/game/player";
import { getBand, type BandName } from "@/content/bands";
import { clearPauseMs } from "@/game/clear";
import { BOARD_SIZE, CENTER, COLS } from "@/game/grid";
import { CHALLENGE_MODES, handleEnemyHit, nextLevel } from "@/game/transitions";

export { BOARD_SIZE, COLS, ROWS } from "@/game/grid";

export type Dir = "up" | "down" | "left" | "right";
export type Phase = "title" | "playing" | "level-clear" | "game-over" | "paused";
export type PlayerPos = { col: number; row: number };
export type GameMode = Mode | "challenge";

export type GameState = {
  phase: Phase;
  mode: GameMode;
  band: BandName;
  level: number;
  score: number;
  lives: number;
  reserveLives: number;
  streak: number;
  nextLifeThreshold: number;
  rule: Rule;
  board: Cell[];
  playerPos: PlayerPos;
  enemies: Enemy[];
  refuge: Refuge | null;
  simTime: number;
  freezeTimer: number;
  stepTimer: number;
  pendingDir: Dir | null;
  queuedDir: Dir | null;
  pendingSpawnAt: number | null;
  clearTimer: number;
  lastEat: { col: number; row: number; points: number; at: number } | null;
};

export type Action =
  | { type: "start"; mode: GameMode; band: BandName }
  | { type: "move"; dir: Dir }
  | { type: "eat" }
  | { type: "tick"; dt: number }
  | { type: "enemy-hit" }
  | { type: "next-level" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "restart" }
  | { type: "title" };

let lcgState = 1;
function defaultRng(): number {
  lcgState = (lcgState * 16807) % 2147483647;
  return (lcgState - 1) / 2147483646;
}

function cellIndex(pos: PlayerPos): number {
  return pos.row * COLS + pos.col;
}

function freshBoard(): Cell[] {
  return Array.from({ length: BOARD_SIZE }, () => ({ kind: "empty" as const }));
}

export function createInitialState(): GameState {
  return {
    phase: "title",
    mode: "multiples",
    band: "standard",
    level: 1,
    score: 0,
    lives: 3,
    reserveLives: 0,
    streak: 0,
    nextLifeThreshold: 1000,
    rule: { mode: "multiples", k: 3 },
    board: freshBoard(),
    playerPos: CENTER,
    enemies: [],
    refuge: null,
    simTime: 0,
    freezeTimer: 0,
    stepTimer: 0,
    pendingDir: null,
    queuedDir: null,
    pendingSpawnAt: null,
    clearTimer: 0,
    lastEat: null,
  };
}

function startGame(mode: GameMode, bandName: BandName, rng: () => number): GameState {
  const band = getBand(bandName);
  const ruleMode = mode === "challenge" ? CHALLENGE_MODES[0] : mode;
  const rule = generateRule(ruleMode, 1, rng, band);
  const board = generateBoardForRule(rule, rng, band);
  return {
    ...createInitialState(),
    phase: "playing",
    mode,
    band: bandName,
    rule,
    board,
  };
}

function handleMove(state: GameState, dir: Dir): GameState {
  if (state.stepTimer === 0) {
    return { ...state, pendingDir: dir, stepTimer: playerStepDelay(state.level) };
  }
  return { ...state, queuedDir: dir };
}

function handleEat(state: GameState, rng: () => number): GameState {
  const idx = cellIndex(state.playerPos);
  const cell = state.board[idx];
  if (cell.kind === "empty") return state;

  const board = [...state.board];
  board[idx] = { kind: "empty" };

  if (matches(state.rule, cell)) {
    const points = state.streak >= 3 ? 15 : 10;
    const lastEat = { col: state.playerPos.col, row: state.playerPos.row, points, at: state.simTime };
    let score = state.score + points;
    let streak = state.streak + 1;
    let lives = state.lives;
    let reserveLives = state.reserveLives;
    let nextLifeThreshold = state.nextLifeThreshold;
    let phase: Phase = state.phase;
    let clearTimer = state.clearTimer;

    const hasRemaining = board.some((c) => matches(state.rule, c));
    if (!hasRemaining) {
      score += 25 + 5 * state.level;
      phase = "level-clear";
      clearTimer = clearPauseMs(state.level);
    }

    if (score >= nextLifeThreshold) {
      reserveLives = Math.min(reserveLives + 1, 2);
      nextLifeThreshold += 1000;
    }

    return { ...state, board, score, streak, lives, reserveLives, nextLifeThreshold, phase, clearTimer, lastEat };
  }

  return handleEnemyHit({ ...state, board }, rng);
}

export function reduce(state: GameState, action: Action, rng?: () => number): GameState {
  const r = rng ?? defaultRng;

  switch (action.type) {
    case "start":
      return startGame(action.mode, action.band, r);
    case "move":
      if (state.phase !== "playing") return state;
      return handleMove(state, action.dir);
    case "eat":
      if (state.phase !== "playing") return state;
      return handleEat(state, r);
    case "tick":
      return handleTick(state, action, r);
    case "enemy-hit":
      if (state.phase !== "playing") return state;
      return handleEnemyHit(state, r);
    case "next-level":
      if (state.phase !== "level-clear") return state;
      return nextLevel(state, r);
    case "pause":
      if (state.phase !== "playing") return state;
      return { ...state, phase: "paused" };
    case "resume":
      if (state.phase !== "paused") return state;
      return { ...state, phase: "playing" };
    case "restart":
      return startGame(state.mode, state.band, r);
    case "title":
      return createInitialState();
  }
}
