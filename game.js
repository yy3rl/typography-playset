const columns = 16;
const rows = 13;
const pieces = [
  { label: 'Title', x: 2, y: 5, w: 9, h: 2, fill: '#ffb66b', stroke: '#ff941f', font: 72, labelX: 32, baseline: 116, peg: 21 },
  { label: 'Body text', x: 2, y: 7, w: 7, h: 2, fill: '#c76af7', stroke: '#a11fff', font: 22, labelX: 33, baseline: 48, peg: 21 },
  { label: 'Byline', x: 5, y: 11, w: 5, h: 1, fill: '#79aef9', stroke: '#247dff', font: 32, labelX: 22, baseline: 47, peg: 16 },
];
const board = document.querySelector('.board');
const silhouette = document.querySelector('.candidate');
const status = document.querySelector('#status');
const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
let move;
let gesture;
function artwork(piece, candidate = false) {
  const width = piece.w * 74;
  const height = piece.h * 74;
  const body = piece.label === 'Body text';
  const cx = width / 2 - (body ? 20 : 0);
  const cy = height / 2;
  const r = piece.peg;
  const paint = `class="shell" fill="${piece.fill}" stroke="${piece.stroke}" stroke-width="5"`;
  const shape = body
    ? `<path ${paint} d="M22 12 H494 Q509 12 502 26 L449 128 Q445 136 435 136 H22 Q12 136 12 126 V22 Q12 12 22 12Z"/>`
    : `<rect ${paint} x="12" y="12" width="${width - 24}" height="${height - 24}" rx="10"/>`;
  if (candidate) {
    return `<svg viewBox="0 0 ${width} ${height}">
      ${shape}
      <clipPath id="drop-shape">${shape}</clipPath>
      <pattern id="warning-bars" patternUnits="userSpaceOnUse" width="50" height="50" patternTransform="skewX(-39)">
        <rect width="28" height="50" fill="#a0a0a0" fill-opacity=".42"/>
      </pattern>
      <g class="warning" clip-path="url(#drop-shape)">
        <rect class="warning-track" x="-50" width="${width + 50}" height="${height}" fill="url(#warning-bars)"/>
      </g>
    </svg>`;
  }
  return `<svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
    ${shape}
    <text x="${piece.labelX}" y="${piece.baseline}" fill="currentColor" font-size="${piece.font}" font-weight="700">${piece.label}</text>
    <circle cx="${cx + 4}" cy="${cy + 6}" r="${r}" fill="#000" opacity=".11"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#474747"/>
    <path d="M${cx - r * .76},${cy - r * .19} Q${cx - r * .54},${cy - r * .77} ${cx + r * .05},${cy - r * .81}" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}
function position(el, { x, y }, { w, h }) {
  for (const [key, value] of Object.entries({ x, y, w, h })) el.style.setProperty(`--${key}`, value);
}
for (const piece of pieces) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'piece';
  button.setAttribute('aria-label', piece.label);
  button.innerHTML = artwork(piece);
  position(button, piece, piece);
  board.append(button);
  piece.button = button;
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const p = point(event);
    gesture = { piece, id: event.pointerId, clientX: event.clientX, clientY: event.clientY, dx: p.x - piece.x, dy: p.y - piece.y };
  });
}
function placementError(piece, { x, y }) {
  if (x < 0 || y < 0 || x + piece.w > columns || y + piece.h > rows) return 'Not enough room.';
  const overlap = pieces.find(other => other !== piece &&
    x < other.x + other.w && x + piece.w > other.x &&
    y < other.y + other.h && y + piece.h > other.y);
  return overlap ? `Overlaps ${overlap.label}.` : '';
}
function coordinates({ x, y }) {
  return x >= 0 && x < columns && y >= 0 && y < rows
    ? `column ${String.fromCharCode(65 + x)}, row ${y + 1}` : 'outside the board';
}
function start(piece, mode) {
  clear();
  move = { piece, mode, target: { x: piece.x, y: piece.y } };
  piece.button.classList.add('selected');
  silhouette.innerHTML = artwork(piece, true);
  if (mode === 'keyboard') preview(move.target);
  status.textContent = `${piece.label} picked up at ${coordinates(piece)}.`;
}
function preview(target, outside = false, raw) {
  move.target = target;
  const { piece } = move;
  const error = outside ? 'Not enough room.' : placementError(piece, target);
  // Offset the unsnapped warning so it peeks out from behind the lifted piece.
  const anchor = error && raw ? { x: raw.x - .45, y: raw.y - .25 } : target;
  position(silhouette, anchor, piece);
  silhouette.hidden = false;
  silhouette.classList.toggle('invalid', Boolean(error));
  const message = `${coordinates(target)}. ${error}`;
  if (status.textContent !== message) status.textContent = message;
}
function clear() {
  if (!move) return;
  const { piece } = move;
  position(piece.button, piece, piece);
  piece.button.classList.remove('selected', 'lifted');
  silhouette.hidden = true;
  move = undefined;
}
function cancel() {
  if (!move) return;
  const { piece } = move;
  clear();
  piece.button.focus({ preventScroll: true });
  status.textContent = `${piece.label} returned to ${coordinates(piece)}.`;
}
function place(target, outside = false) {
  const { piece, mode } = move;
  const error = outside ? 'Not enough room.' : placementError(piece, target);
  if (error) {
    if (mode === 'drag') clear();
    else preview(target);
    status.textContent = error;
    return;
  }
  Object.assign(piece, target);
  clear();
  piece.button.focus({ preventScroll: true });
  status.textContent = `${piece.label} placed at ${coordinates(piece)}.`;
}
function point(event) {
  const rect = board.getBoundingClientRect();
  return { x: (event.clientX - rect.left) * columns / rect.width, y: (event.clientY - rect.top) * rows / rect.height };
}
function dragTarget(event) {
  const p = point(event);
  const raw = { x: p.x - gesture.dx, y: p.y - gesture.dy };
  const outside = p.x < 0 || p.y < 0 || p.x >= columns || p.y >= rows;
  return { raw, target: { x: Math.round(raw.x), y: Math.round(raw.y) }, outside };
}
window.addEventListener('pointermove', event => {
  if (event.pointerId !== gesture?.id) return;
  const { piece } = gesture;
  if (move?.mode !== 'drag') {
    if (Math.hypot(event.clientX - gesture.clientX, event.clientY - gesture.clientY) < 5) return;
    piece.button.setPointerCapture(event.pointerId);
    start(piece, 'drag');
    piece.button.classList.add('lifted');
  }
  const { raw, target, outside } = dragTarget(event);
  position(piece.button, raw, piece);
  preview(target, outside, raw);
});
window.addEventListener('pointerup', event => {
  if (event.pointerId !== gesture?.id) return;
  if (move?.mode === 'drag') {
    const { target, outside } = dragTarget(event);
    place(target, outside);
  }
  gesture = undefined;
});
function abandonGesture() {
  gesture = undefined;
  if (move?.mode === 'drag') cancel();
}
window.addEventListener('pointercancel', event => {
  if (event.pointerId === gesture?.id) abandonGesture();
});
window.addEventListener('blur', abandonGesture);
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && move) {
    event.preventDefault();
    gesture = undefined;
    cancel();
    return;
  }
  const piece = pieces.find(item => item.button === event.target);
  if (!piece || move?.mode === 'drag') return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (event.repeat) return;
    if (move?.piece === piece && move.mode === 'keyboard') place(move.target);
    else start(piece, 'keyboard');
  } else if (Object.hasOwn(arrows, event.key) && move?.piece === piece && move.mode === 'keyboard') {
    event.preventDefault();
    const [dx, dy] = arrows[event.key];
    const { x, y } = move.target;
    preview({ x: Math.max(-1, Math.min(columns - piece.w + 1, x + dx)), y: Math.max(-1, Math.min(rows - piece.h + 1, y + dy)) });
  }
});
