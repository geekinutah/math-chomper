# B-059 The floating score still sits on top of the player sprite at ~1.6:1 contrast

Found during: T-067
Risk: low
Evidence: `src/render/canvas.ts:76-82` draws `+N` at the eaten cell centre minus a 0-20 px rise; `src/render/sprites.ts:3,19` draws the player as a `#3ddc6e` disc of radius `CELL * 0.3` (30 px) at that same centre, so the floater overlaps the player for its whole 600 ms. T-067 changed the text from `#3ddc6e` to `#f4f1e8`, which fixes the identical-colour case; the relative luminance of `#f4f1e8` (0.880) against `#3ddc6e` (0.533) is about 1.60:1, and the floater's dark eyes and mouth sit under the ascending text.
Direction: if the critic still finds the popup hard to read, offset the floater by a few pixels from the cell centre, or draw a dark one-pixel outline/2 px backing rect behind the glyphs; keep the colour, font, rise, and 600 ms window as T-067 set them.
State: resolved (see docs/tasks/BACKLOG.md).
