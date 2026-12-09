# B-061 The level-clear card is skipped by the same Space press that eats the last match

Found during: phase-6 critic rerun on `edb61a4` (2026-12-03).
Risk: high (visible spec behavior missing on the default keyboard path).

Eating is bound to Space. Clearing a level is eating the last match. In `src/main.ts:177-185`
(`attachKeyboard`, then `onAdvanceKey`) both listeners see the same `keydown`. The keyboard
handler runs first, dispatches `eat`, and the reduce sets `phase: "level-clear"` synchronously;
the `onAdvanceKey` listener then reads the already-updated phase and dispatches `next-level`.
So the clear card is dismissed before the first frame can paint it. Result: on a keyboard the
`level-clear` overlay ("Level N clear! +30", "Score X") is never visible, and the every-third-level
1 s breather card is unreachable for the same reason. Touch `EAT` is unaffected, because no
second listener listens for a touch eat.

Evidence (Playwright, `npm run dev`, 1200x800): clear via keyboard Space -> sampled every 20 ms
after the last eat: at t+23 ms the HUD already reads `Level 2`, `.screen-level-clear` never gets
the `hidden` class removed, `.mc-clear-text` stays empty. Clear the same way but press the touch
`EAT` button for the final eat -> card appears 23 ms later, text "Level 1 clear! +30" /
"Score 120", stays visible ~892 ms, then auto-advances to Level 2 (`Factors of 9`).

Expected: `PRODUCT_SPEC.md:220` "Level advance: all current matches eaten (by player or by an
eater-enemy). Short pause, score popup, next board." and `:87` "Every 3 levels, a one-second
breather card with the score, skippable with Space."

Direction: only treat Space as a skip when it did not just dispatch an eat (e.g. set a flag from
the keyboard handler for that event and ignore it in `onAdvanceKey`, or listen for skip on the
frame after the card renders). Add a DOM-level test or a recorded play step that clears a level
with Space and asserts the card was visible for roughly `clearPauseMs`.
State: resolved (see docs/tasks/BACKLOG.md).
