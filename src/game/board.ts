import type { Cell, Mode, Rule } from "@/rules/types";
import { matches } from "@/rules/match";
import { generateBoard } from "@/rules/generate";
import { getGenConfig, getKRange, type Band } from "@/content/bands";
import { ruleKRange } from "@/rules/rule-k";

export function generateRule(mode: Mode, level: number, rng: () => number, band: Band): Rule {
  const { min: kMin, max: top } = ruleKRange(mode, level, getKRange(band), band.exprMinResult ?? 0);
  const k = kMin + Math.floor(rng() * (top - kMin + 1));
  switch (mode) {
    case "primes":
      return { mode };
    case "multiples":
      return { mode, k };
    case "factors":
      return { mode, k };
    case "equality":
      return { mode, k };
    case "inequality":
      return { mode, k };
  }
}

export function generateBoardForRule(rule: Rule, rng: () => number, band: Band): Cell[] {
  return generateBoard(rule, rng, getGenConfig(band));
}

export function countMatches(board: Cell[], rule: Rule): number {
  let count = 0;
  for (const cell of board) {
    if (matches(rule, cell)) count += 1;
  }
  return count;
}

export function allMatchesCleared(board: Cell[], rule: Rule): boolean {
  return countMatches(board, rule) === 0;
}
