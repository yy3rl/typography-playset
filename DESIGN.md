# Type Fleet
**Web game design · MVP**
Type Fleet is a single-player typography playset. Move a Title, Body text, and Byline around a pegboard to compose a miniature editorial layout. It borrows Battleship’s tactile grid and differently sized pieces, not its combat or guessing. The point is to try an arrangement, see how it reads, and try another. There is no timer, score, or correct answer.
## The play experience
The game opens directly onto the board with all three pieces in place. A quiet hint below it says: **“Move the pieces to make a layout.”**
1. **Pick up** a piece by its dark peg or anywhere on its face. It rises above the board with a soft shadow, leaving a gray silhouette at its starting position.
2. **Move** the piece freely while an outline marks where it will snap. Size and orientation stay fixed.
3. **Place** it by releasing. A valid drop snaps into place; an invalid drop returns the piece to its origin without moving anything else.
4. **Compare and rearrange.** Align the left edges, leave more space between title and body, or put the byline above the title. The same three pieces can read differently without changing a word.
The starting layout is deliberately unfinished: Title and Body text share a left edge, while Byline sits farther down and to the right. This gives the player something obvious to change without teaching a single “correct” layout.
## Art direction
Use the supplied image as the visual target: a light-gray tabletop, an even field of darker-gray dots, and three bright pieces surrounded by generous negative space. Put the hint below the board; no toolbar is needed. Avoid permanent coordinate labels and visible cell lines.
| Element | Visual treatment |
|---|---|
| Board | Light gray (`#E4E4E4`), muted gray dots (`#999999`), a fine dark perimeter, and generous margins. |
| Title | Wide orange rounded rectangle; fill `#FFB66B`, outline `#FF941F`. Oversized bold sans-serif label, left-aligned and sitting low in the piece. |
| Body text | Purple piece with rounded corners and a right edge that slopes inward toward the bottom; fill `#C76AF7`, outline `#A11FFF`. Small bold label near the upper left. |
| Byline | Shallow blue rounded rectangle; fill `#79AEF9`, outline `#247DFF`. Medium bold label, left-aligned and vertically centered. |
| Pegs | One charcoal circular grip per piece with a small upper-left highlight; use a smaller peg on Byline. |
| Lifted piece | Soft offset shadow, drawn above other pieces. The reference shows Body text mid-drag; on load, all pieces are settled and there is no origin silhouette. |
Start with the reference palette, but don’t treat its white labels as a requirement. Use dark labels or adjust fills where needed for WCAG AA contrast. Labels, silhouettes, and distinct outline styles keep the board readable without relying on color alone.
## Board and placement
The board has **16 columns × 13 rows**. Each dot marks the center of a cell. A piece’s anchor is the top-left cell of its footprint; the coordinates below are zero-based. Inset the artwork slightly from the footprint so touching pieces still have a visible gap.
| Piece | Footprint (columns × rows) | Starting anchor (column, row) |
|---|---:|---:|
| Title | 9 × 2 | (2, 5) |
| Body text | 7 × 2 | (2, 7) |
| Byline | 5 × 1 | (5, 11) |
- Snap to the nearest anchor without changing the pointer’s offset from the piece on pickup. The peg is a visual grip, not a separate control.
- Reserve the full rectangular footprint of each piece, including Body text’s cut-away corner. Pieces may touch but cannot share cells. Ignore the active piece’s original footprint when checking its own move.
- A candidate is invalid if any part of its footprint is off the board or overlaps another piece. Use a dashed outline and a short reason, such as **“Overlaps Title”** or **“Not enough room.”** Canceling, dropping outside the board, or placing at the original anchor leaves the layout unchanged.
- Start with the same arrangement each time the game loads.
## Input, accessibility, and small screens
| Input | Behavior |
|---|---|
| Mouse or touch drag | Drag from any part of a piece. A gesture on empty board does nothing. |
| Tap or click to place | Select a piece, then tap or click a board cell to use it as the top-left anchor. Mark the selected piece clearly. Tap or click it again to cancel. |
| Keyboard | Tab to a named piece; Enter or Space picks it up; arrow keys move the candidate one cell; Enter or Space places it; Escape cancels. An invalid placement leaves it picked up so the player can correct it. Return focus to the piece after placement or cancellation. |
Show visible focus and announce pickup, candidate coordinates, invalid moves, and placements to assistive technology (for example, “Byline placed at column F, row 12”). With reduced motion, switch states without animated travel.
Keep the entire board visible without scrolling or panning. Scale it uniformly to fit the available width and height, reduce the surrounding margins on small screens, and keep the labels legible. Do not change the grid or piece footprints.
## MVP scope and build notes
**Ship:** One board, three fixed pieces, pointer and keyboard movement, tap-to-place, and placement feedback. Use short role labels rather than editable article copy.
**Defer:** Rotation, resizing, overlapping layers, more pieces, editable copy, exports, and layout challenges. First learn whether rearranging three pieces is satisfying on its own.
Render the dots and shaped pieces with SVG or CSS and expose the pieces as focusable HTML controls. Store integer anchors as the layout state and derive screen positions from one shared cell size. Keep the candidate separate from the committed layout so drag, tap, and keyboard all use the same placement rules.
## Acceptance checks
- The first screen is recognizable next to the reference: even dots, generous empty space, three colored silhouettes, and dark grips. The gray origin silhouette and lift shadow appear during a drag, not at rest.
- A valid move lands in the same cell by drag, tap-to-place, or keyboard. An overlap or edge overflow cannot be committed. The purple corner follows the same footprint rule as the rest of the piece.
- An invalid drop or cancellation leaves all pieces where they were. Reloading returns to the starting arrangement.
- Players can rearrange all three pieces without dragging, without a mouse, and without relying on color. The full board stays visible without scrolling on narrow and short viewports. Resizing does not change the arrangement.
- In a first-use playtest, ask the player to “make this read like a magazine opener” without explaining the controls. Watch whether they discover how to move a piece and make a deliberate change to alignment, spacing, or reading order.
