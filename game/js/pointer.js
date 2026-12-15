// Pointer and keyboard aiming: converts clicks into canvas coordinates
// and moves the keyboard ring that mirrors on both panels.

import { CANVAS_H, CANVAS_W } from './scene-data.js';

export function panelPoint(frameElement, clientX, clientY) {
  const rect = frameElement.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
  const y = ((clientY - rect.top) / rect.height) * CANVAS_H;
  return {
    x: Math.max(0, Math.min(CANVAS_W, x)),
    y: Math.max(0, Math.min(CANVAS_H, y)),
  };
}

export function createKeyboardRing(startX, startY) {
  const ring = { x: startX, y: startY, visible: false };

  function handleKey(event) {
    const step = event.shiftKey ? 4 : 14;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (moves[event.key]) {
      ring.x = Math.max(8, Math.min(CANVAS_W - 8, ring.x + moves[event.key][0]));
      ring.y = Math.max(8, Math.min(CANVAS_H - 8, ring.y + moves[event.key][1]));
      ring.visible = true;
      event.preventDefault();
      return 'move';
    }
    if (event.key === 'Enter' || event.key === ' ') {
      ring.visible = true;
      event.preventDefault();
      return 'guess';
    }
    return null;
  }

  return { ring, handleKey };
}
