// Picture rendering: turns scene data into the two side-by-side SVG
// postcards. The left panel always shows each spot's original fragment,
// the right panel swaps in the altered fragment for the spots in play.

import { CANVAS_H, CANVAS_W } from './scene-data.js';

// Gradient ids carry a per-instance suffix: url(#id) resolves to the first
// matching element in the document, and a paint server inside a hidden
// screen (the title cards) would otherwise steal the panels' sky.
function gradientDefs(scene, suffix) {
  const gid = `sky-${scene.key}-${suffix}`;
  return `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">`
    + `<stop offset="0" stop-color="${scene.sky[0]}"/>`
    + `<stop offset="1" stop-color="${scene.sky[1]}"/></linearGradient></defs>`;
}

export function buildPanelSvg(scene, side, spotsInPlay) {
  const gid = `sky-${scene.key}-${side}`;
  const fragments = spotsInPlay
    .map((entry) => (side === 'right' ? entry.right : entry.left))
    .join('');
  return `<svg viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" role="img" aria-label="${scene.title} ${side} picture">`
    + gradientDefs(scene, side)
    + `<rect x="0" y="0" width="${CANVAS_W}" height="${CANVAS_H}" fill="url(#${gid})"/>`
    + scene.backdrop
    + fragments
    + '</svg>';
}

export function buildMiniSvg(scene) {
  const fragments = scene.spots.map((entry) => entry.left).join('');
  const gid = `sky-${scene.key}-mini`;
  return `<svg viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
    + gradientDefs(scene, 'mini')
    + `<rect x="0" y="0" width="${CANVAS_W}" height="${CANVAS_H}" fill="url(#${gid})"/>`
    + scene.backdrop
    + fragments
    + '</svg>';
}

export function markerSvg(entry, kind) {
  const ring = kind === 'found'
    ? `<circle cx="${entry.x}" cy="${entry.y}" r="${entry.r - 6}" fill="none" stroke="#2a9d5c" stroke-width="4"/>`
      + `<path d="M ${entry.x - 9} ${entry.y + 1} l 7 7 l 13 -14" fill="none" stroke="#2a9d5c" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<circle cx="${entry.x}" cy="${entry.y}" r="${entry.r - 6}" fill="none" stroke="#f2a65a" stroke-width="4" stroke-dasharray="7 6"/>`;
  return `<svg class="marker-layer" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" aria-hidden="true">${ring}</svg>`;
}

export function missSvg(x, y) {
  return `<svg class="marker-layer" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" aria-hidden="true">`
    + `<path d="M ${x - 10} ${y - 10} L ${x + 10} ${y + 10} M ${x + 10} ${y - 10} L ${x - 10} ${y + 10}" stroke="#d64545" stroke-width="4.4" stroke-linecap="round"/></svg>`;
}

export function cursorSvg(x, y) {
  return `<svg class="marker-layer" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" aria-hidden="true">`
    + `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#22304a" stroke-width="3.4"/>`
    + `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="4 5"/>`
    + `<circle cx="${x}" cy="${y}" r="2.4" fill="#22304a"/></svg>`;
}
