# Phase 6 critic — 2026-12-03

## Final result: MET (after T-069)

Two passes. The first completed pass on `b669ca1` reported **NOT MET** on one objective: a Space clear skipped the level-clear card (the eat keydown and the skip listener fired on the same event). T-069 fixed it (one `keyAction` per keydown). The final re-check on `187f26b` reports **MET**: the card appeared 9 ms after the clearing eat and stayed **901 ms** ("Level 1 clear! +30" / "Score 75"), then auto-advanced; a second Space while the card was up hid it ~11 ms later and advanced exactly one level. Spot-checks: the floater renders above the sprite (+10 at y=257 on a cell centred at 300), and at 390×844 `scrollWidth === clientWidth`, with the d-pad clear of `#board-wrap`. The earlier pass's pause, mute, 8-row strip, empty/wrong eat, game-over, 390 px and build-artifact results stand.

## Result: NOT MET (candidate `b669ca1`), then the blocker was fixed in T-069

One critic pass, completed after a step-limit resume. Worktree `critic-phase6-recovered` at `b669ca1`; dev server on port 5199.

## Play log (met)

- Rule line read correctly (`Multiples of 3`, later 4/2/5). Correct eats scored +10 and emptied cells; wrong eat (3 under multiples of 2) cost a life, reset the streak, emptied the cell and respawned; eating an empty cell did nothing; walking over wrong cells without Space was safe.
- Died to an enemy; survived another by stepping aside. Esc paused (dim overlay, `Paused / Press Esc to resume`) and resumed. Mute toggled Off→On with `mathchomper.settings.v1` persisting; audio not audibly judged.
- Game over → initials `CRIT` saved to `mathchomper.scores.v1`, list showed `1 CRIT 20 Mult H`, title strip matched. Seeding 8 score rows and reloading rendered **8** `.mc-score-row`s.
- How to Play is a separate six-line screen with Back. Settings Hard + Factors off carried into the picker (Hard preselected, Factors disabled). Choosing Equality + reload preselected Equality/Hard.
- 390×844: `scrollWidth === clientWidth === 390`, no vertical overflow, canvas 390×244 at y 229–473, d-pad 16–196 × 648–828 and EAT 290–370 × 736–816 — no overlap with the playfield. The rule line wraps to two lines at that width.

## Objective missed

**The level-clear card never appeared on three clears.** A single Space press eats the last match and advances the level in the same keydown: `attachKeyboard` dispatches `eat` (phase becomes `level-clear` synchronously), then the separately registered `onAdvanceKey` listener sees that phase and dispatches `next-level`. In-page sampling never observed `level-clear`; the score jumped by eat+bonus in one frame. Keyboard clears are therefore a skip with no card; touch clears would show it. This was met by unit tests only — the B-046 trap. Fixed by **T-069** (one `keyAction(key, phase)` per keydown; skip lives in the keyboard handler; `onAdvanceKey` deleted).

## Partial at the time

Floating `+10` rendered only after the player left the cell; at the eat moment it was the player's own green behind the sprite. Fixed by **T-067/T-068** (board text colour, label above the sprite).

## Spec proposals (awaiting Mike)

1. **§8** — replace "Level advance: … Short pause, score popup, next board." with: "Level advance: … A 0.9 s card shows the clear bonus and the running score (1.0 s at levels 3, 6, 9…), then the next board. The card is already up before Space can skip it; the eat that clears the level must not also advance it."
2. **§3** — replace "Floating `+10` on the cell." with: "Floating `+10` on the cell, above the player sprite so it is legible at the moment of the eat."

## Experience notes

- At 390 px the rule line wraps mid-phrase; `white-space: nowrap` with a smaller rule font would keep it on one line.
- 390 px digits are ~11 px — playable but near the comfortable floor.
- Game Over does not dim/hide the HUD, so the score appears three times over a live board.
- Title strip mode/band abbreviations (`Mult`, `Eq`, `E/S/H`) have no legend.
- A straight enemy can visibly stall at a corner for ~2 steps.

## Backlog

- `B-061` — level-clear card skipped by the eat key (resolved by T-069).
- The floater finding is `B-058`/`B-059`, both resolved (T-067/T-068).
