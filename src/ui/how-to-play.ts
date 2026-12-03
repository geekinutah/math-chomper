export const HOW_TO_PLAY_LINES: readonly string[] = [
  "Arrow keys or WASD to move.",
  "Space or Enter to eat.",
  "Eat only what the rule names.",
  "Wrong eats cost a life.",
  "Enemies hurt you.",
  "Clear all matches to advance.",
];

interface HowToPlayRefs {
  root: HTMLElement;
  onBack?: () => void;
}

const howToPlayRefs = new WeakMap<HTMLElement, HowToPlayRefs>();

function buildHowToPlay(container: HTMLElement): HowToPlayRefs {
  const root = document.createElement("div");
  root.className = "screen screen-how-to-play";

  const panel = document.createElement("div");
  panel.className = "mc-howto";

  const heading = document.createElement("h1");
  heading.className = "mc-overline";
  heading.textContent = "How to Play";
  panel.appendChild(heading);

  const list = document.createElement("ul");
  list.className = "mc-howto-lines";
  for (const line of HOW_TO_PLAY_LINES) {
    const li = document.createElement("li");
    li.textContent = line;
    list.appendChild(li);
  }
  panel.appendChild(list);

  root.appendChild(panel);

  const back = document.createElement("button");
  back.className = "mc-btn";
  back.textContent = "Back";
  back.addEventListener("click", () => {
    howToPlayRefs.get(container)?.onBack?.();
  });
  root.appendChild(back);

  container.appendChild(root);

  const refs: HowToPlayRefs = { root };
  howToPlayRefs.set(container, refs);
  return refs;
}

export function renderHowToPlay(container: HTMLElement, onBack: () => void): void {
  const refs = howToPlayRefs.get(container) ?? buildHowToPlay(container);
  refs.onBack = onBack;
}
