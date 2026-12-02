const columns = 16;
const rows = 13;
const pieces = [
  { label: 'Title', x: 3, y: 4, w: 9, h: 2, fill: '#ffb66b', stroke: '#ff941f', font: 72, labelX: 26.064, baseline: 116, peg: 21 },
  { label: 'Byline', x: 3, y: 6, w: 5, h: 1, fill: '#79aef9', stroke: '#247dff', font: 32, labelX: 24.792, baseline: 47, peg: 16 },
  { label: 'Body text', x: 3, y: 7, w: 7, h: 2, fill: '#c76af7', stroke: '#a11fff', font: 22, labelX: 25.482, baseline: 48, peg: 21 },
];
const board = document.querySelector('.board');
const silhouette = document.querySelector('.candidate');
const status = document.querySelector('#status');
const viewSwitch = document.querySelector('#view');
const viewTabs = document.querySelector('.view-tabs');
const viewButtons = [...viewTabs.querySelectorAll('button')];
const main = board.closest('main');
const wallToggle = document.querySelector('.wall-toggle');
const wallPreview = document.querySelector('.wall-preview');
const wallPoster = document.querySelector('.wall-poster');
const viewNames = ['Blocks', 'Grid', 'Display'];
const viewport = document.querySelector('.board-viewport');
const mobile = matchMedia('(max-width: 767px), (max-width: 1000px) and (any-pointer: coarse)');
const portrait = matchMedia('(orientation: portrait)');
const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
// Piece artwork is drawn at this many SVG units per cell; the fixed path coordinates below assume it.
const cellArt = 74;
let move;
let gesture;
function artwork(piece, candidate = false, preview = false) {
  const width = piece.w * cellArt;
  const height = piece.h * cellArt;
  const body = piece.label === 'Body text';
  const flipped = body && piece.alignRight;
  const mirror = flipped ? ` transform="translate(${width} 0) scale(-1 1)"` : '';
  const cx = width / 2 + (body ? (flipped ? 20 : -20) : 0);
  const cy = height / 2;
  const r = piece.peg;
  const anchor = piece.alignRight ? 'end' : 'start';
  const paint = `class="shell" fill="${piece.fill}" stroke="${piece.stroke}" stroke-width="5"`;
  const shape = body
    ? `<path ${paint}${mirror} d="M22 12 H494 Q509 12 502 26 L449 128 Q445 136 435 136 H22 Q12 136 12 126 V22 Q12 12 22 12Z"/>`
    : `<rect ${paint} x="12" y="12" width="${width - 24}" height="${height - 24}" rx="10"/>`;
  if (preview) {
    const right = body ? 502 : width - 12;
    const lowerRight = body ? 445 : right;
    const lines = body ? [
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do',
      'eiusmod tempor incididunt ut labore et dolore magna aliqua.',
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco',
      'laboris nisi ut aliquip ex ea commodo consequat. Duis aute',
      'irure dolor in reprehenderit in voluptate velit esse cillum',
      'dolore eu fugiat nulla pariatur.',
    ] : [piece.label === 'Title' ? 'Lorem ipsum' : 'Lorem ipsum dolor'];
    const font = body ? 16.25 : piece.label === 'Title' ? 94 : 37;
    const baseline = body ? 27 : piece.label === 'Byline' ? 39 : height - 12;
    const textX = piece.alignRight ? (body ? width - 17 : right) : (body ? 17 : 12);
    const text = lines.map((line, i) => `<tspan x="${textX}" dy="${i ? 19.75 : 0}">${line}</tspan>`).join('');
    return `<svg class="typeset" viewBox="0 0 ${width} ${height}" role="img" aria-label="${piece.label}: ${lines.join(' ')}">
      <path class="wire"${mirror} d="M12 12 H${right} L${lowerRight} ${height - 12} H12 Z M12 12 L${lowerRight} ${height - 12} M${right} 12 L12 ${height - 12}"/>
      <text y="${baseline}" text-anchor="${anchor}" font-size="${font}" font-weight="700">${text}</text>
    </svg>`;
  }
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
    <text x="${piece.alignRight ? width - piece.labelX : piece.labelX}" y="${piece.baseline}" text-anchor="${anchor}" fill="#fff" font-size="${piece.font}" font-weight="700">${piece.label}</text>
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
  button.insertAdjacentHTML('beforeend', artwork(piece, false, true));
  button.addEventListener('dblclick', () => {
    if (!piece.didDrag) toggleAlignment(piece);
  });
  button.addEventListener('blur', () => {
    if (move?.mode !== 'keyboard' || move.piece !== piece) return;
    cancel(false);
  });
  button.addEventListener('pointerdown', event => {
    if (gesture || !event.isPrimary || event.button !== 0 || piece.fallAnimation || boardPinch) return;
    piece.didDrag = false;
    piece.pressFade?.cancel();
    button.classList.add('pressed');
    const rect = button.getBoundingClientRect();
    gesture = {
      piece, id: event.pointerId, clientX: event.clientX, clientY: event.clientY,
      dx: (event.clientX - rect.left) / rect.width * piece.w,
      dy: (event.clientY - rect.top) / rect.height * piece.h,
    };
  });
}
function toggleAlignment(piece) {
  if (piece.button.disabled || piece.fallAnimation || move) return;
  piece.alignRight = !piece.alignRight;
  piece.button.innerHTML = artwork(piece) + artwork(piece, false, true);
  // Mirroring Body text shifts its horizontal insets, which can change what rests on it.
  if (piece.fallen) stackFallenPieces(true);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    piece.button.querySelector(main.dataset.view === 'grid' ? '.typeset' : 'svg').animate([
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(-9px) scale(1.045)', offset: .36, easing: 'ease-in' },
      { transform: 'translateY(0) scale(1.025, .975)', offset: .75, easing: 'ease-out' },
      { transform: 'translateY(0) scale(1)' },
    ], { duration: 300 });
  }
  status.textContent = `${piece.label} aligned ${piece.alignRight ? 'right' : 'left'}.`;
}
let viewIndex = 0;
let switchDrag;
let suppressSwitchClick = false;
let requestedView = 0;
let viewTransition;
function setView(index, crossfade = false) {
  if (index === requestedView && (crossfade || !viewTransition)) return;
  requestedView = index;
  viewTransition?.skipTransition();
  viewTransition = undefined;
  if (crossfade && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const transition = document.startViewTransition(() => {
      if (viewTransition === transition) applyView(index);
    });
    viewTransition = transition;
    transition.finished.then(() => {
      if (viewTransition === transition) viewTransition = undefined;
    });
  } else {
    applyView(index);
  }
}
function setWallPreview(open) {
  if (open) {
    boardTouches.clear();
    boardPinch = undefined;
  }
  if (open && getComputedStyle(wallPreview).visibility === 'hidden') {
    wallPoster.style.transition = 'none';
    const source = board.getBoundingClientRect();
    const frame = wallPreview.getBoundingClientRect();
    const posterWidth = parseFloat(getComputedStyle(wallPoster).width);
    wallPoster.style.setProperty('--poster-x', `${source.left + (source.width - frame.width) / 2 - frame.left}px`);
    wallPoster.style.setProperty('--poster-y', `${source.top + (source.height - frame.height) / 2 - frame.top}px`);
    wallPoster.style.setProperty('--poster-scale', source.width / posterWidth);
    wallPoster.replaceChildren(...pieces.filter(piece => !piece.fallen).map(piece => {
      const element = document.createElement('div');
      element.className = 'piece';
      position(element, piece, piece);
      element.innerHTML = artwork(piece, false, true);
      return element;
    }));
    // Commit the aligned starting transform before switching to the wall position.
    wallPoster.getBoundingClientRect();
    wallPoster.style.removeProperty('transition');
  }
  main.classList.toggle('presenting', open);
  viewport.inert = viewSwitch.parentElement.inert = viewTabs.inert = open;
  wallPreview.inert = !open;
  wallToggle.setAttribute('aria-pressed', String(open));
  wallToggle.setAttribute('aria-label', open ? 'Return to Display' : 'Show layout on brick wall');
}
wallToggle.addEventListener('click', () => setWallPreview(wallPreview.inert));
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !wallPreview.inert) {
    setWallPreview(false);
    wallToggle.focus();
  }
});
function applyView(index) {
  if (index === viewIndex) return;
  abandonGesture();
  clear();
  if (!wallPreview.inert) setWallPreview(false);
  viewIndex = index;
  const view = viewNames[viewIndex];
  const next = viewNames[(viewIndex + 1) % viewNames.length];
  viewSwitch.setAttribute('aria-label', `Board view: ${view}. Switch to ${next}.`);
  main.dataset.view = view.toLowerCase();
  wallToggle.hidden = view !== 'Display';
  viewButtons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  for (const piece of pieces) {
    piece.button.disabled = view === 'Display';
  }
}
viewSwitch.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressSwitchClick = false;
  switchDrag = { id: event.pointerId, y: event.clientY };
  viewSwitch.setPointerCapture(event.pointerId);
});
viewSwitch.addEventListener('pointermove', event => {
  if (switchDrag?.id !== event.pointerId) return;
  if (!suppressSwitchClick && Math.abs(event.clientY - switchDrag.y) < 5) return;
  suppressSwitchClick = true;
  const { top, height } = viewSwitch.getBoundingClientRect();
  const fraction = (event.clientY - top) / height;
  setView(fraction < .38 ? 0 : fraction > .62 ? 2 : 1);
});
viewSwitch.addEventListener('lostpointercapture', event => {
  if (switchDrag?.id === event.pointerId) switchDrag = undefined;
});
viewSwitch.addEventListener('click', event => {
  if (!suppressSwitchClick || event.detail === 0) setView((requestedView + 1) % viewNames.length, true);
});
viewButtons.forEach((button, i) => button.addEventListener('click', () => setView(i, true)));
function outOfBounds(piece, { x, y }) {
  return x < 0 || y < 0 || x + piece.w > columns || y + piece.h > rows;
}
function placementError(piece, { x, y }) {
  if (outOfBounds(piece, { x, y })) return 'Not enough room.';
  const overlap = pieces.find(other => other !== piece && !other.fallen &&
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
  move = { piece, mode, target: { x: piece.x, y: piece.y }, error: '' };
  piece.button.classList.add('selected');
  silhouette.innerHTML = artwork(piece, true);
  if (mode === 'keyboard') preview(move.target);
  status.textContent = `${piece.label} picked up at ${piece.fallen ? 'the bottom of the screen' : coordinates(piece)}.`;
}
function preview(target, outside = false, raw) {
  move.target = target;
  const { piece } = move;
  const error = outside ? 'Not enough room.' : placementError(piece, target);
  // Offset the unsnapped warning so it peeks out from behind the lifted piece.
  const anchor = error && raw ? { x: raw.x - .45, y: raw.y - .25 } : target;
  const dragging = move.mode === 'drag';
  silhouette.classList.toggle('drag-preview', dragging);
  if (dragging) positionOverlay(silhouette, anchor, piece);
  else position(silhouette, anchor, piece);
  silhouette.hidden = false;
  silhouette.classList.toggle('invalid', Boolean(error));
  if (move.mode === 'keyboard' && mobile.matches) {
    silhouette.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  // Dragging announces only changes in placement problems; the keyboard announces each candidate cell.
  if (dragging) {
    if (error !== move.error) status.textContent = move.error = error;
  } else {
    const message = `${coordinates(target)}. ${error}`;
    if (status.textContent !== message) status.textContent = message;
  }
}
function clear() {
  if (!move) return;
  const { piece } = move;
  if (piece.fallen) dock(piece);
  else position(piece.button, piece, piece);
  piece.button.classList.remove('selected', 'lifted');
  silhouette.hidden = true;
  move = undefined;
}
function cancel(restoreFocus = true) {
  if (!move) return;
  const { piece } = move;
  clear();
  if (restoreFocus) piece.button.focus({ preventScroll: true });
  status.textContent = `${piece.label} returned to ${piece.fallen ? 'the bottom of the screen' : coordinates(piece)}.`;
}
function place(target) {
  const { piece, mode } = move;
  const error = placementError(piece, target);
  if (error) {
    if (mode === 'drag') {
      clear();
      status.textContent = `${error} ${piece.label} returned to ${piece.fallen ? 'the bottom of the screen' : coordinates(piece)}.`;
    } else {
      preview(target);
      status.textContent = error;
    }
    return;
  }
  Object.assign(piece, target);
  piece.fallen = false;
  if (piece.button.parentElement !== board) {
    board.append(piece.button);
    piece.button.classList.remove('fallen');
    stackFallenPieces(true);
  }
  clear();
  piece.button.focus({ preventScroll: true });
  status.textContent = `${piece.label} placed at ${coordinates(piece)}.`;
}
function dock(piece) {
  const { button } = piece;
  if (button.classList.contains('fallen')) return;
  board.closest('main').append(button);
  button.classList.add('fallen');
  stackFallenPieces();
}
function stackFallenPieces(animate = false) {
  const supports = [];
  const floor = viewTabs.offsetHeight + 8;
  for (const button of document.querySelectorAll('.piece.fallen')) {
    const shell = button.querySelector('.shell');
    const { x, y, width, height } = shell.getBBox();
    const viewBox = shell.ownerSVGElement.viewBox.baseVal;
    const scale = button.getBoundingClientRect().width / viewBox.width;
    const stroke = parseFloat(getComputedStyle(shell).strokeWidth) / 2;
    const origin = parseFloat(getComputedStyle(button).left);
    const inset = shell.hasAttribute('transform') ? viewBox.width - x - width : x;
    const left = origin + (inset - stroke) * scale;
    const right = origin + (inset + width + stroke) * scale;
    const bottom = supports.reduce((level, support) =>
      left < support.right && right > support.left ? Math.max(level, support.top) : level, floor);
    const bottomInset = (viewBox.height - y - height - stroke) * scale;
    const offset = `${bottom - bottomInset}px`;
    if (button.style.getPropertyValue('--fallen-bottom') !== offset) {
      const from = animate ? button.getBoundingClientRect() : null;
      button.style.setProperty('--fallen-bottom', offset);
      if (from) animateFall(pieces.find(piece => piece.button === button), from);
    }
    supports.push({ left, right, top: bottom + (height + 2 * stroke) * scale });
  }
}
window.addEventListener('resize', () => {
  stackFallenPieces();
  syncDrag();
});
function positionOverlay(element, { x, y }, { w, h }) {
  const rect = board.getBoundingClientRect();
  const cell = rect.width / columns;
  const { style } = element;
  style.setProperty('--drag-left', `${rect.left + x * cell}px`);
  style.setProperty('--drag-top', `${rect.top + y * cell}px`);
  style.setProperty('--drag-width', `${w * cell}px`);
  style.setProperty('--drag-height', `${h * cell}px`);
}
function fall(raw) {
  const { piece } = move;
  const { button } = piece;
  positionOverlay(piece.button, raw, piece);
  const from = button.getBoundingClientRect();
  button.style.setProperty('--fallen-x', `${from.left}px`);
  button.style.setProperty('--fallen-width', `${from.width}px`);
  button.style.setProperty('--fallen-ratio', piece.w / piece.h);
  piece.fallen = true;
  clear();
  button.focus({ preventScroll: true });
  status.textContent = `${piece.label} fell below the board.`;
  animateFall(piece, from);
}
function animateFall(piece, from) {
  piece.fallAnimation?.cancel();
  const { button } = piece;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = button.getBoundingClientRect();
  const distance = to.top - from.top;
  if (distance <= 0) return;
  const gravity = 4800; // CSS pixels per second squared.
  const duration = 1000 * Math.sqrt(2 * distance / gravity);
  // With x linear in time, this curve gives y = t squared.
  const animation = piece.fallAnimation = button.animate([
    { transform: `translate(${from.left - to.left}px, ${-distance}px)` },
    { transform: 'translate(0, 0)' },
  ], { duration, easing: 'cubic-bezier(.333333, 0, .666667, .333333)' });
  const finish = () => {
    if (piece.fallAnimation === animation) piece.fallAnimation = undefined;
  };
  animation.finished.then(finish, finish);
}
const boardTouches = new Map();
let boardScale = 1;
let boardPinch;
function updateVisibleHeight() {
  const visible = window.visualViewport;
  if (visible && visible.scale !== 1) return;
  main.style.setProperty('--visible-height', `${visible?.height ?? window.innerHeight}px`);
  if (mobile.matches) stackFallenPieces();
}
function centerBoard() {
  if (!mobile.matches) return;
  viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
  viewport.scrollTop = (viewport.scrollHeight - viewport.clientHeight) / 2;
}
function resetBoardCamera() {
  boardScale = 1;
  viewport.style.removeProperty('--board-scale');
  centerBoard();
}
window.addEventListener('resize', updateVisibleHeight);
window.visualViewport?.addEventListener('resize', updateVisibleHeight);
updateVisibleHeight();
mobile.addEventListener('change', resetBoardCamera);
portrait.addEventListener('change', resetBoardCamera);
centerBoard();
function pinchPoints() {
  const [a, b] = boardTouches.values();
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    distance: Math.hypot(a.x - b.x, a.y - b.y),
  };
}
viewport.addEventListener('pointerdown', event => {
  if (!mobile.matches || event.pointerType !== 'touch' || boardTouches.size >= 2) return;
  const onPiece = event.target.closest('.piece');
  boardTouches.set(event.pointerId, { x: event.clientX, y: event.clientY, pan: !onPiece });
  if (boardTouches.size !== 2) return;
  abandonGesture();
  const { x, y, distance } = pinchPoints();
  const rect = board.getBoundingClientRect();
  const fitScale = boardScale * Math.min((viewport.clientWidth - 24) / rect.width,
    (viewport.clientHeight - 24) / rect.height);
  boardPinch = {
    distance: Math.max(distance, 1), scale: boardScale, minScale: Math.min(.75, fitScale),
    x: (x - rect.left) / rect.width, y: (y - rect.top) / rect.height,
  };
}, true);
window.addEventListener('pointermove', event => {
  const touch = boardTouches.get(event.pointerId);
  if (!touch) return;
  const { clientX: x, clientY: y } = event;
  if (!boardPinch && touch.pan) {
    viewport.scrollLeft += touch.x - x;
    viewport.scrollTop += touch.y - y;
  }
  touch.x = x;
  touch.y = y;
  if (!boardPinch) return;
  const center = pinchPoints();
  boardScale = Math.max(boardPinch.minScale, Math.min(4, boardPinch.scale * center.distance / boardPinch.distance));
  viewport.style.setProperty('--board-scale', boardScale);
  // Keep the same board point under the midpoint as the scrollable stage resizes.
  const rect = board.getBoundingClientRect();
  viewport.scrollLeft += rect.left + boardPinch.x * rect.width - center.x;
  viewport.scrollTop += rect.top + boardPinch.y * rect.height - center.y;
});
function endBoardTouch(event) {
  if (!boardTouches.delete(event.pointerId) || !boardPinch) return;
  if (boardTouches.size >= 2) return;
  boardPinch = undefined;
  for (const touch of boardTouches.values()) touch.pan = true;
}
window.addEventListener('pointerup', endBoardTouch);
window.addEventListener('pointercancel', endBoardTouch);
window.addEventListener('blur', () => {
  boardTouches.clear();
  boardPinch = undefined;
});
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
function updateDrag(pointer) {
  const { raw, target, outside } = dragTarget(pointer);
  positionOverlay(gesture.piece.button, raw, gesture.piece);
  preview(target, outside, raw);
}
function syncDrag() {
  if (move?.mode === 'drag' && gesture?.last) updateDrag(gesture.last);
}
viewport.addEventListener('scroll', syncDrag);
let edgeScroll;
let edgeScrollTime;
// Scroll the pannable board while a dragged piece is held near the edge of the visible board area.
// Only edges the pointer has moved toward since pickup count, so grabbing a piece near an edge
// (such as a fallen piece docked above the tabs) does not scroll the board away.
function scrollAtEdge(time) {
  const elapsed = Math.min(50, time - (edgeScrollTime ?? time - 16));
  edgeScroll = edgeScrollTime = undefined;
  if (move?.mode !== 'drag' || !gesture?.last || !mobile.matches) return;
  const { clientX, clientY } = gesture.last;
  const rect = viewport.getBoundingClientRect();
  const zone = 48;
  // Up to 720 CSS pixels per second, faster the deeper the pointer is in the edge zone.
  const step = (low, high, value, start) => {
    const depth = value < Math.min(start, low + zone) ? value - low - zone
      : value > Math.max(start, high - zone) ? value - high + zone : 0;
    return Math.sign(depth) * Math.ceil(Math.min(720, Math.abs(depth) * 15) * elapsed / 1000);
  };
  const { scrollLeft, scrollTop } = viewport;
  viewport.scrollLeft += step(rect.left, rect.right, clientX, gesture.clientX);
  viewport.scrollTop += step(rect.top, rect.bottom, clientY, gesture.clientY);
  if (viewport.scrollLeft === scrollLeft && viewport.scrollTop === scrollTop) return;
  edgeScrollTime = time;
  edgeScroll = requestAnimationFrame(scrollAtEdge);
}
window.addEventListener('pointermove', event => {
  if (event.pointerId !== gesture?.id) return;
  const { piece } = gesture;
  if (move?.mode !== 'drag') {
    if (Math.hypot(event.clientX - gesture.clientX, event.clientY - gesture.clientY) < 5) return;
    piece.didDrag = true;
    start(piece, 'drag');
    if (piece.fallen) {
      board.append(piece.button);
      piece.button.classList.remove('fallen');
      stackFallenPieces(true);
    }
    piece.button.setPointerCapture(event.pointerId);
    piece.button.classList.add('lifted');
  }
  gesture.last = { clientX: event.clientX, clientY: event.clientY };
  updateDrag(gesture.last);
  if (mobile.matches && !edgeScroll) edgeScroll = requestAnimationFrame(scrollAtEdge);
});
window.addEventListener('pointerup', event => {
  if (event.pointerId !== gesture?.id) return;
  const { piece } = gesture;
  piece.button.classList.remove('pressed');
  if (move?.mode === 'drag') {
    const { raw, target, outside } = dragTarget(event);
    if (outside || outOfBounds(move.piece, target)) fall(raw);
    else place(target);
  } else if (main.dataset.view === 'grid' && piece.button.contains(document.elementFromPoint(event.clientX, event.clientY)) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const wire = piece.button.querySelector('.wire');
    piece.pressFade = wire.animate([
      { fillOpacity: getComputedStyle(wire).fillOpacity },
      { fillOpacity: .68, offset: .25 },
      { fillOpacity: 0 },
    ], { duration: 240, easing: 'ease-out' });
  }
  gesture = undefined;
});
function abandonGesture() {
  gesture?.piece.button.classList.remove('pressed');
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
    abandonGesture();
    cancel();
    return;
  }
  const piece = pieces.find(item => item.button === event.target);
  if (!piece || piece.button.disabled || piece.fallAnimation || move?.mode === 'drag') return;
  if (event.key.toLowerCase() === 'a' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    if (!event.repeat) toggleAlignment(piece);
  } else if (event.key === 'Enter' || event.key === ' ') {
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
