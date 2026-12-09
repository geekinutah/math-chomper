# B-035 "How to play" is inline on the title instead of a screen

Found during: post-T-045 review (2026-11-09).
Risk: low. Spec §11 lists "How to play" as title screen entry #3 and a separate "How to play" screen with six lines. The implementation has no How to play button and no separate screen; `src/ui/screens.ts:77-90` appends the six lines directly under the title's Play/Settings buttons.

Evidence: `src/ui/screens.ts:10-17` defines `HOW_TO_PLAY`; `:77-90` appends it to the `title` element. The browser snapshot of the title shows the "How to Play" list inline with no navigation control. Content is correct, information architecture is not.

Direction: either move the list into its own title-level sub-screen with a "How to play" button, or amend §11 to say the six lines live on the title; pick one so the spec and UI agree.
State: resolved (see docs/tasks/BACKLOG.md).
