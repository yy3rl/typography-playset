# Type Fleet
**Web game design · MVP**
Type Fleet is a single-player typography playset. Move a Title, Body text, and Byline around a pegboard to compose a miniature editorial layout. It borrows Battleship’s tactile grid and differently sized pieces, not its combat or guessing. The point is to try an arrangement, see how it reads, and try another. There is no timer, score, or correct answer.
## The play experience
The game opens directly onto the board with all three pieces in place.
1. **Pick up** a piece by its dark peg or anywhere on its face. It rises above the board with a soft shadow.
2. **Move** the piece freely while a gray silhouette of the piece marks its snapped destination. Size and orientation stay fixed.
3. **Place** it by releasing. A valid drop snaps into place. An overlapping drop returns the piece to its origin. A piece released off the board falls to the bottom of the screen or lands on another fallen piece in its path. Fallen pieces stay off the grid until picked up again; removing a support makes the pieces above fall into the gap. Fallen pieces may overlap the board’s bottom rows, but pieces placed on the board always draw above them and stay clickable. With reduced motion, it moves there immediately.
4. **Compare and rearrange.** Align the left edges, leave more space between title and body, or put the byline above the title. The same three pieces can read differently without changing a word.
The starting layout is deliberately unfinished: Title and Body text share a left edge, while Byline sits farther down and to the right. This gives the player something obvious to change without teaching a single “correct” layout.
## Art direction
Use the reference image (kept outside this repository) as the visual target: a light-gray tabletop, an even field of darker-gray dots, and three bright pieces surrounded by generous negative space. Keep the board free of footer text and permanent coordinate labels. On desktop, click the vertical switch on the right to cycle through the views with a brief crossfade, or drag it to select a view directly. On phones, choose a view from the floating tabs at the bottom: **Blocks** (the editable pegboard), **Grid** (movable wireframes with dummy copy; grid lines soften beneath a pressed or held piece), and **Display** (the same dummy copy with no lines). Display is read-only and shows only pieces on the grid. Blocks and Grid share the same arrangement.
| Element | Visual treatment |
|---|---|
| Board | Light gray (`#E4E4E4`), muted gray dots (`#999999`), no border, and generous margins. |
| Title | Wide orange rounded rectangle; fill `#FFB66B`, outline `#FF941F`. Oversized bold sans-serif label, left-aligned and sitting low in the piece. |
| Body text | Purple piece with rounded corners and a right edge that slopes inward toward the bottom; fill `#C76AF7`, outline `#A11FFF`. Small bold label near the upper left. |
| Byline | Shallow blue rounded rectangle; fill `#79AEF9`, outline `#247DFF`. Medium bold label, left-aligned and vertically centered. |
| Pegs | One charcoal circular grip per piece with a small upper-left highlight; use a smaller peg on Byline. |
| Lifted piece | Soft offset shadow, drawn above other pieces. The reference shows Body text mid-drag; on load, all pieces are settled and there is no drop silhouette. |
Use white Helvetica Neue Bold labels, as in the reference. Silhouettes, warning patterns, and screen-reader announcements distinguish placement states without relying on color alone.
## Board and placement
The board has **16 columns × 13 rows**. Each dot marks the center of a cell. A piece’s anchor is the top-left cell of its footprint; the coordinates below are zero-based. Inset the artwork slightly from the footprint so touching pieces still have a visible gap.
| Piece | Footprint (columns × rows) | Starting anchor (column, row) |
|---|---:|---:|
| Title | 9 × 2 | (2, 5) |
| Body text | 7 × 2 | (2, 7) |
| Byline | 5 × 1 | (5, 11) |
- Snap to the nearest anchor without changing the pointer’s offset from the piece on pickup. The peg is a visual grip, not a separate control.
- Reserve the full rectangular footprint of each piece, including Body text’s cut-away corner. Pieces may touch but cannot share cells. Ignore the active piece’s original footprint when checking its own move.
- A candidate is invalid if any part of its footprint is off the board or overlaps another piece. Replace the silhouette with scrolling diagonal warning bars for any invalid candidate. During a drag, the warning follows the piece without snapping, offset so it remains visible behind the piece. The warning can extend beyond the grid, but the piece cannot be placed there. Announce the reason to assistive technology without displaying footer text. Canceling or placing at the original anchor leaves the layout unchanged. Fallen pieces no longer occupy grid cells.
- Start with the same arrangement each time the game loads.
## Input, accessibility, and small screens
| Input | Behavior |
|---|---|
| Double-click or press A on a focused piece | Toggle that piece between left and right text alignment in Blocks or Grid. Display reflects the same alignment. |
| Mouse or touch drag | Drag from any part of a piece. On small portrait screens, swipe empty board space to pan; holding a dragged piece near the edge of the visible board scrolls it. |
| Keyboard | Tab to a named piece; Enter or Space picks it up; arrow keys move the candidate one cell; Enter or Space places it; Escape cancels. An invalid placement leaves it picked up so the player can correct it. Return focus to the piece after placement or cancellation. |
Show visible focus and announce pickup, invalid moves, and placements to assistive technology; keyboard moves also announce each candidate cell (for example, “Byline placed at column F, row 12”). With reduced motion, switch states without animated travel.
On portrait screens up to 767 CSS pixels wide, start with cells at least 44 CSS pixels square and allow the board to pan horizontally or vertically as needed. On phones, players can pinch to zoom in up to 4×, or out to 75% or to the size that fits the whole board, whichever is smaller. On larger or landscape screens, fit the entire board without panning. Do not change the grid or piece footprints.
## MVP scope and build notes
**Ship:** One board, three fixed pieces, pointer and keyboard movement, and placement feedback. Use short role labels rather than editable article copy.
**Defer:** Rotation, resizing, overlapping layers, more pieces, editable copy, exports, and layout challenges. First learn whether rearranging three pieces is satisfying on its own.
Render the dots and shaped pieces with SVG or CSS and expose the pieces as focusable HTML controls. Store integer anchors as the layout state and derive screen positions from one shared cell size. Keep the candidate separate from the committed layout so drag and keyboard all use the same placement rules.
## Acceptance checks
- The first screen is recognizable next to the reference: even dots, generous empty space, three colored silhouettes, and dark grips. During a drag, the gray silhouette follows the snapped destination, not the starting position. The lift shadow and silhouette disappear when the drag ends.
- A valid move lands in the same cell by drag or keyboard. Tapping a piece and then the board does not move it. An overlap or edge overflow cannot be committed. The purple corner follows the same footprint rule as the rest of the piece.
- An overlapping drop or cancellation returns the piece to where it was picked up. An off-board drop leaves it at the bottom of the screen. Reloading returns to the starting arrangement.
- Players can rearrange all three pieces without dragging, without a mouse, and without relying on color. Every cell is reachable by panning on small portrait screens. Landscape and larger screens show the entire board without scrolling. Resizing does not change the arrangement.
- In a first-use playtest, ask the player to “make this read like a magazine opener” without explaining the controls. Watch whether they discover how to move a piece and make a deliberate change to alignment, spacing, or reading order.
