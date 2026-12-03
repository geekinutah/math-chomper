import type { Action, GameState } from "@/game/state";
import type { BandName } from "@/content/bands";
import type { ScoreEntry } from "@/storage";
import { renderModeSelect, type GameMode } from "@/ui/mode-select";
import { renderSettings, DEFAULT_SETTINGS, type Settings } from "@/ui/settings";
import { renderInitialsEntry, renderScoreList, MAX_SCORES } from "@/ui/scores";
import { renderHowToPlay } from "@/ui/how-to-play";

export type SubScreen = "none" | "mode-select" | "settings" | "how-to-play";

interface ScreenRefs {
  title: HTMLElement; titleScores: HTMLElement;
  levelClear: HTMLElement;
  levelClearText: HTMLElement;
  levelClearScore: HTMLElement;
  gameOver: HTMLElement;
  gameOverScore: HTMLElement;
  gameOverLevel: HTMLElement;
  gameOverInitials: HTMLElement; gameOverScores: HTMLElement;
  paused: HTMLElement;
  modeSelectHost: HTMLElement;
  settingsHost: HTMLElement;
  howToPlayHost: HTMLElement;
  scoreEntered: boolean; initialsShown: boolean;
  displayScores: ScoreEntry[] | null;
  onAction: (a: Action) => void;
  onOpenSubScreen?: (s: SubScreen) => void;
  onModeSelect?: (mode: GameMode, band: BandName) => void;
  onSettingsChange?: (s: Settings) => void;
  onResetScores?: () => void;
  onScoreSave?: (name: string) => void;
}

const screenRefs = new WeakMap<HTMLElement, ScreenRefs>();

function makeButton(label: string, onClick: () => void): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.className = "mc-btn";
  btn.textContent = label;
  btn.addEventListener("click", onClick);
  return btn;
}

function buildScreens(
  container: HTMLElement,
  onAction: (a: Action) => void,
): ScreenRefs {
  const title = document.createElement("div");
  title.className = "screen screen-title";
  const titleName = document.createElement("h1");
  titleName.className = "mc-title";
  titleName.textContent = "Math Chomper";
  title.appendChild(titleName);
  const playBtn = makeButton("Play", () => {
    const r = screenRefs.get(container);
    if (!r) return;
    if (r.onOpenSubScreen) {
      r.onOpenSubScreen("mode-select");
    } else {
      r.onAction({ type: "start", mode: "multiples", band: "standard" });
    }
  });
  title.appendChild(playBtn);
  const howToBtn = makeButton("How to play", () => {
    screenRefs.get(container)?.onOpenSubScreen?.("how-to-play");
  });
  title.appendChild(howToBtn);
  const settingsBtn = makeButton("Settings", () => {
    screenRefs.get(container)?.onOpenSubScreen?.("settings");
  });
  title.appendChild(settingsBtn);
  const titleScores = document.createElement("div");
  titleScores.className = "mc-title-scores hidden";
  title.appendChild(titleScores);

  const levelClear = document.createElement("div");
  levelClear.className = "screen screen-level-clear";
  const levelClearText = document.createElement("div");
  levelClearText.className = "mc-clear-text";
  levelClear.appendChild(levelClearText);
  const levelClearScore = document.createElement("div");
  levelClearScore.className = "mc-clear-score";
  levelClear.appendChild(levelClearScore);

  const gameOver = document.createElement("div");
  gameOver.className = "screen screen-game-over";
  const goHeading = document.createElement("h1");
  goHeading.className = "mc-overline";
  goHeading.textContent = "Game Over";
  gameOver.appendChild(goHeading);
  const gameOverScore = document.createElement("div");
  gameOverScore.className = "mc-stat";
  gameOver.appendChild(gameOverScore);
  const gameOverLevel = document.createElement("div");
  gameOverLevel.className = "mc-stat";
  gameOver.appendChild(gameOverLevel);
  const gameOverInitials = document.createElement("div");
  gameOverInitials.className = "mc-over-initials hidden";
  gameOver.appendChild(gameOverInitials);
  const gameOverScores = document.createElement("div");
  gameOverScores.className = "mc-over-scores hidden";
  gameOver.appendChild(gameOverScores);
  const againBtn = makeButton("Play Again", () => {
    screenRefs.get(container)?.onAction({ type: "restart" });
  });
  gameOver.appendChild(againBtn);
  const menuBtn = makeButton("Menu", () => {
    screenRefs.get(container)?.onAction({ type: "title" });
  });
  gameOver.appendChild(menuBtn);

  const paused = document.createElement("div");
  paused.className = "screen screen-paused";
  const pausedText = document.createElement("div");
  pausedText.className = "mc-paused-text";
  pausedText.textContent = "Paused";
  paused.appendChild(pausedText);
  const resumeHint = document.createElement("div");
  resumeHint.className = "mc-hint";
  resumeHint.textContent = "Press Esc to resume";
  paused.appendChild(resumeHint);

  const modeSelectHost = document.createElement("div");
  modeSelectHost.className = "mc-subscreen hidden";
  const settingsHost = document.createElement("div");
  settingsHost.className = "mc-subscreen hidden";
  const howToPlayHost = document.createElement("div");
  howToPlayHost.className = "mc-subscreen hidden";

  container.append(title, levelClear, gameOver, paused, modeSelectHost, settingsHost, howToPlayHost);

  const r: ScreenRefs = {
    title, titleScores,
    levelClear, levelClearText, levelClearScore,
    gameOver, gameOverScore, gameOverLevel,
    gameOverInitials, gameOverScores,
    paused,
    modeSelectHost,
    settingsHost,
    howToPlayHost,
    scoreEntered: false, initialsShown: false,
    displayScores: null,
    onAction,
  };
  screenRefs.set(container, r);
  return r;
}

export function renderScreens(
  container: HTMLElement,
  state: GameState,
  onAction: (a: Action) => void,
  subScreen?: SubScreen,
  settings?: Settings,
  onOpenSubScreen?: (s: SubScreen) => void,
  onModeSelect?: (mode: GameMode, band: BandName) => void,
  onSettingsChange?: (s: Settings) => void,
  onResetScores?: () => void,
  scores?: ScoreEntry[],
  onScoreSave?: (name: string) => void,
): void {
  let refs = screenRefs.get(container);
  if (!refs) {
    refs = buildScreens(container, onAction);
  }
  refs.onAction = onAction;
  refs.onOpenSubScreen = onOpenSubScreen;
  refs.onModeSelect = onModeSelect;
  refs.onSettingsChange = onSettingsChange;
  refs.onResetScores = onResetScores;
  refs.onScoreSave = onScoreSave;

  const ss = subScreen ?? "none";
  const onTitle = state.phase === "title";

  const show = (el: HTMLElement, visible: boolean): void => {
    el.classList.toggle("hidden", !visible);
  };

  if (state.phase !== "game-over") {
    refs.scoreEntered = false; refs.initialsShown = false; refs.displayScores = null;
    show(refs.gameOverInitials, false); show(refs.gameOverScores, false);
  }

  show(refs.title, onTitle && ss === "none");
  show(refs.modeSelectHost, onTitle && ss === "mode-select");
  show(refs.settingsHost, onTitle && ss === "settings");
  show(refs.howToPlayHost, onTitle && ss === "how-to-play");
  show(refs.paused, state.phase === "paused");
  show(refs.gameOver, state.phase === "game-over");
  show(refs.levelClear, state.phase === "level-clear");

  if (onTitle && ss === "none") {
    renderScoreList(refs.titleScores, (scores ?? []).slice(0, MAX_SCORES)); show(refs.titleScores, true);
  }

  if (onTitle && ss === "mode-select") {
    renderModeSelect(
      refs.modeSelectHost, settings ?? DEFAULT_SETTINGS,
      (mode, band) => refs.onModeSelect?.(mode, band),
      () => refs.onOpenSubScreen?.("none"),
    );
  }
  if (onTitle && ss === "settings") {
    renderSettings(
      refs.settingsHost,
      settings ?? DEFAULT_SETTINGS,
      (s) => refs.onSettingsChange?.(s),
      () => refs.onResetScores?.(),
      () => refs.onOpenSubScreen?.("none"),
    );
  }
  if (onTitle && ss === "how-to-play") {
    renderHowToPlay(refs.howToPlayHost, () => refs.onOpenSubScreen?.("none"));
  }

  if (state.phase === "level-clear") {
    const bonus = 25 + 5 * state.level;
    refs.levelClearText.textContent = `Level ${state.level} clear! +${bonus}`;
    refs.levelClearScore.textContent = `Score ${state.score}`;
  }
  if (state.phase === "game-over") {
    refs.gameOverScore.textContent = `Score: ${state.score}`;
    refs.gameOverLevel.textContent = `Level ${state.level}`;
    const list = scores ?? [];
    const qualifies = state.score > 0 && (list.length < MAX_SCORES || state.score > list[list.length - 1].score);
    if (qualifies && !refs.scoreEntered) {
      if (!refs.initialsShown) {
        refs.initialsShown = true;
        renderInitialsEntry(refs.gameOverInitials, (name) => {
          refs.onScoreSave?.(name);
          const entry: ScoreEntry = { name, mode: state.mode, band: state.band, score: state.score, level: state.level };
          refs.displayScores = [...list, entry].sort((a, b) => b.score - a.score).slice(0, MAX_SCORES);
          refs.scoreEntered = true;
          show(refs.gameOverInitials, false); renderScoreList(refs.gameOverScores, refs.displayScores);
        }, state.score, state.level);
        show(refs.gameOverInitials, true); show(refs.gameOverScores, false);
      }
    } else if (refs.scoreEntered) {
      renderScoreList(refs.gameOverScores, refs.displayScores ?? list);
      show(refs.gameOverScores, true);
    }
  }
}
