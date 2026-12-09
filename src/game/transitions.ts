import type { Mode, Rule } from "@/rules/types";
import { generateBoardForRule, generateRule } from "./board";
import { getBand } from "@/content/bands";
import { CENTER, COLS, IDLE_STEP, ROWS } from "./grid";
import type { GameState, PlayerPos } from "./state";

export const CHALLENGE_MODES: readonly Mode[] = ["multiples", "factors", "primes", "equality", "inequality"];

function nextChallengeMode(rule: Rule): Mode {
  const idx = CHALLENGE_MODES.indexOf(rule.mode);
  return CHALLENGE_MODES[(idx + 1) % CHALLENGE_MODES.length];
}

export function handleEnemyHit(state: GameState, rng: () => number): GameState {
  const spendReserve = state.reserveLives > 0;
  const lives = spendReserve ? state.lives : state.lives - 1;
  const reserveLives = spendReserve ? state.reserveLives - 1 : state.reserveLives;
  if (lives <= 0) {
    return { ...state, ...IDLE_STEP, lives: 0, streak: 0, freezeTimer: 700, phase: "game-over" };
  }
  const blocked = new Set<string>();
  for (const e of state.enemies) blocked.add(`${e.pos.col},${e.pos.row}`);
  if (state.refuge) blocked.add(`${state.refuge.pos.col},${state.refuge.pos.row}`);
  const cells: PlayerPos[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (!blocked.has(`${c},${r}`)) cells.push({ col: c, row: r });
  const pos = cells.length > 0 ? cells[Math.floor(rng() * cells.length)] : CENTER;
  return { ...state, ...IDLE_STEP, lives, reserveLives, streak: 0, freezeTimer: 700, playerPos: pos };
}

export function nextLevel(state: GameState, rng: () => number): GameState {
  const band = getBand(state.band);
  const nextMode: Mode = state.mode === "challenge" ? nextChallengeMode(state.rule) : state.mode;
  const rule = generateRule(nextMode, state.level + 1, rng, band);
  const board = generateBoardForRule(rule, rng, band);
  return {
    ...state,
    ...IDLE_STEP,
    phase: "playing",
    level: state.level + 1,
    rule,
    board,
    playerPos: CENTER,
    streak: 0,
    enemies: [],
    refuge: null,
    pendingSpawnAt: null,
  };
}
