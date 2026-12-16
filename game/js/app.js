// App wiring: owns the live session, connects panels, controls, the zoom
// lens and the keyboard ring, and exposes a small hook for screenshots.

import { SCENE_LIST, sceneByKey } from './scene-data.js';
import { buildMiniSvg, buildPanelSvg, cursorSvg, markerSvg, missSvg } from './picture.js';
import { createSession, guessAt, tickDown, useHint } from './session.js';
import { createClock } from './clock.js';
import { createToneEngine } from './tones.js';
import { createKeyboardRing, panelPoint } from './pointer.js';
import { renderComplete, renderFoundChips, renderHud, renderProgress, renderSceneCards, renderTimer, setStatus, showScreen } from './hud.js';
import { accuracyPercent, starsFor } from './session.js';

const tones = createToneEngine();
const ringControl = createKeyboardRing(200, 150);
let session = null;
let chosenDifficulty = 'medium';
let zoomOn = false;
let blinkOn = false;
let blinkTimer = null;
let blinkShowsOriginal = false;
let lastWholeSecond = -1;

// Best score per scene, kept on this device so the scene cards can show
// progress across visits. Storage failures (private mode) just mean the
// cards read "Not played yet".
const BEST_KEY = 'double-take-best-v1';
function loadBest() {
  try {
    return JSON.parse(window.localStorage.getItem(BEST_KEY) || '{}');
  } catch {
    return {};
  }
}
function bestForScene(sceneKey) {
  const all = loadBest();
  let best = null;
  for (const difficultyKey of ['easy', 'medium', 'hard']) {
    const entry = all[`${sceneKey}:${difficultyKey}`];
    if (entry && (!best || entry.score > best.score)) best = entry;
  }
  return best;
}
function saveBest(finished) {
  if (!finished.won) return;
  try {
    const all = loadBest();
    const key = `${finished.scene.key}:${finished.difficulty.key}`;
    const stars = starsFor(finished);
    if (!all[key] || finished.score > all[key].score) {
      all[key] = { score: finished.score, stars };
      window.localStorage.setItem(BEST_KEY, JSON.stringify(all));
    }
  } catch {
    // Progress display is a nicety, never a blocker.
  }
}
function paintSceneCards() {
  renderSceneCards(
    document.getElementById('scene-cards'),
    SCENE_LIST,
    (scene) => buildMiniSvg(scene),
    (sceneKey) => startRound(sceneKey),
    bestForScene,
  );
  renderProgress(document.getElementById('menu-progress'), SCENE_LIST, bestForScene);
}

const leftFrame = document.querySelector('#panel-left .panel-frame');
const rightFrame = document.querySelector('#panel-right .panel-frame');
const lens = document.getElementById('zoom-lens');
const lensInner = document.getElementById('zoom-inner');

const clock = createClock({
  onFrame(delta) {
    if (!session) return true;
    const expired = tickDown(session, delta);
    renderTimer(session);
    const whole = Math.ceil(session.secondsLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 5 && whole > 0) tones.playTick();
    }
    return expired;
  },
  onExpire() {
    finishRound();
  },
});

function paintPanels() {
  leftFrame.innerHTML = buildPanelSvg(session.scene, 'left', session.spots)
    + '<div class="overlay-slot"></div>';
  rightFrame.innerHTML = buildPanelSvg(session.scene, 'right', session.spots)
    + '<div class="overlay-slot"></div>';
  paintOverlays();
}

// Blink compare: flicker the right picture between its changed rendering
// and the original one, so every unfound difference pulses in place.
function paintBlinkFrame() {
  if (!session) return;
  const side = blinkShowsOriginal ? 'left' : 'right';
  rightFrame.innerHTML = buildPanelSvg(session.scene, side, session.spots)
    + '<div class="overlay-slot"></div>';
  paintOverlays();
}

function setBlink(on) {
  blinkOn = on;
  const button = document.getElementById('btn-blink');
  button.setAttribute('aria-pressed', String(on));
  rightFrame.classList.toggle('blinking', on);
  if (blinkTimer) {
    clearInterval(blinkTimer);
    blinkTimer = null;
  }
  if (on && session && !session.finished) {
    blinkShowsOriginal = false;
    blinkTimer = setInterval(() => {
      blinkShowsOriginal = !blinkShowsOriginal;
      paintBlinkFrame();
    }, 550);
    setStatus('Blink compare on — watch the right picture flicker; changes pulse.');
  } else {
    blinkShowsOriginal = false;
    if (session) paintBlinkFrame();
    if (!on) setStatus('Blink compare off.');
  }
}

function paintOverlays(extraLeft = '', extraRight = '') {
  const foundMarkers = session.spots
    .filter((entry) => session.foundKeys.has(entry.key))
    .map((entry) => markerSvg(entry, 'found'))
    .join('');
  const ring = ringControl.ring.visible ? cursorSvg(ringControl.ring.x, ringControl.ring.y) : '';
  leftFrame.querySelector('.overlay-slot').innerHTML = foundMarkers + ring + extraLeft;
  rightFrame.querySelector('.overlay-slot').innerHTML = foundMarkers + ring + extraRight;
}

function flashMiss(x, y) {
  paintOverlays(missSvg(x, y), missSvg(x, y));
  document.getElementById('panels').classList.add('shake');
  setTimeout(() => {
    document.getElementById('panels').classList.remove('shake');
    if (session && !session.finished) paintOverlays();
  }, 420);
}

function applyGuess(x, y) {
  if (!session || session.finished) return;
  const result = guessAt(session, x, y);
  if (result.kind === 'found') {
    tones.playFind(result.streak);
    paintOverlays();
    renderFoundChips(session);
    setStatus(`Found it — ${result.spot.label}. +${result.gained} points.`);
  } else if (result.kind === 'miss') {
    tones.playMiss();
    flashMiss(x, y);
    setStatus(`Not there. −${result.penalty}s on the clock.`);
  }
  renderHud(session);
  if (session.finished) finishRound();
}

function finishRound() {
  if (blinkOn) setBlink(false);
  clock.stop();
  saveBest(session);
  if (session.won) tones.playWin();
  else tones.playLose();
  paintOverlays();
  renderHud(session);
  renderComplete(session);
  showScreen('screen-complete');
  setStatus(session.won ? 'Every difference found. Nicely spotted!' : 'The clock won this round.');
}

function startRound(sceneKey, difficultyKey) {
  if (blinkOn) setBlink(false);
  session = createSession(sceneByKey(sceneKey), difficultyKey || chosenDifficulty);
  tones.playSelect();
  ringControl.ring.visible = false;
  ringControl.ring.x = 200;
  ringControl.ring.y = 150;
  lastWholeSecond = -1;
  paintPanels();
  renderHud(session);
  renderFoundChips(session);
  showScreen('screen-play');
  setStatus(`Find ${session.spots.length} differences in ${session.scene.title}. Click either picture.`);
  clock.start();
}

function askHint() {
  if (!session || session.finished) return;
  const target = useHint(session);
  if (!target) {
    setStatus('No hints left — trust your eyes.');
    return;
  }
  tones.playHint();
  paintOverlays(markerSvg(target, 'hint'), markerSvg(target, 'hint'));
  setStatus(`Hint: look near "${target.label}".`);
  renderHud(session);
  setTimeout(() => {
    if (session && !session.finished) paintOverlays();
  }, 1600);
}

function moveLens(frame, event) {
  if (!zoomOn || !session) return;
  const point = panelPoint(frame, event.clientX, event.clientY);
  const rect = frame.getBoundingClientRect();
  lens.classList.remove('hidden');
  lens.style.left = `${event.clientX - 75}px`;
  lens.style.top = `${event.clientY - 75}px`;
  const side = frame === rightFrame ? 'right' : 'left';
  lensInner.innerHTML = buildPanelSvg(session.scene, side, session.spots);
  const scale = 2.2;
  lensInner.style.width = `${rect.width * scale}px`;
  lensInner.style.height = `${rect.height * scale}px`;
  lensInner.style.transform = `translate(${75 - (point.x / 400) * rect.width * scale}px, ${75 - (point.y / 300) * rect.height * scale}px)`;
}

function wirePanels() {
  for (const frame of [leftFrame, rightFrame]) {
    frame.addEventListener('click', (event) => {
      const point = panelPoint(frame, event.clientX, event.clientY);
      applyGuess(point.x, point.y);
    });
    frame.addEventListener('mousemove', (event) => moveLens(frame, event));
    frame.addEventListener('mouseleave', () => lens.classList.add('hidden'));
  }
}

function wireControls() {
  document.querySelectorAll('.diff-btn').forEach((button) => {
    button.addEventListener('click', () => {
      chosenDifficulty = button.dataset.difficulty;
      document.querySelectorAll('.diff-btn').forEach((other) => {
        other.classList.toggle('selected', other === button);
        other.setAttribute('aria-checked', other === button ? 'true' : 'false');
      });
    });
  });
  document.getElementById('btn-hint').addEventListener('click', askHint);
  document.getElementById('btn-restart').addEventListener('click', () => {
    if (session) startRound(session.scene.key, session.difficulty.key);
  });
  document.getElementById('btn-scenes').addEventListener('click', () => {
    if (blinkOn) setBlink(false);
    clock.stop();
    paintSceneCards();
    showScreen('screen-title');
  });
  document.getElementById('btn-blink').addEventListener('click', () => {
    setBlink(!blinkOn);
  });
  document.getElementById('btn-zoom').addEventListener('click', (event) => {
    zoomOn = !zoomOn;
    event.currentTarget.setAttribute('aria-pressed', String(zoomOn));
    if (!zoomOn) lens.classList.add('hidden');
    setStatus(zoomOn ? 'Zoom lens on — hover a picture to inspect it.' : 'Zoom lens off.');
  });
  document.getElementById('btn-sound').addEventListener('click', (event) => {
    const muted = !tones.isMuted();
    tones.setMuted(muted);
    event.currentTarget.textContent = muted ? 'Sound off' : 'Sound on';
    event.currentTarget.setAttribute('aria-pressed', String(!muted));
  });
  document.getElementById('btn-next').addEventListener('click', () => {
    const index = SCENE_LIST.findIndex((scene) => scene.key === session.scene.key);
    const next = SCENE_LIST[(index + 1) % SCENE_LIST.length];
    startRound(next.key, session.difficulty.key);
  });
  document.getElementById('btn-replay').addEventListener('click', () => {
    startRound(session.scene.key, session.difficulty.key);
  });
  document.getElementById('btn-complete-scenes').addEventListener('click', () => {
    paintSceneCards();
    showScreen('screen-title');
  });
  document.addEventListener('keydown', (event) => {
    if (!session || session.finished) return;
    if (document.getElementById('screen-play').classList.contains('hidden')) return;
    const action = ringControl.handleKey(event);
    if (action === 'move') paintOverlays();
    else if (action === 'guess') applyGuess(ringControl.ring.x, ringControl.ring.y);
    else if (event.key === 'h' || event.key === 'H') askHint();
    else if (event.key === 'z' || event.key === 'Z') document.getElementById('btn-zoom').click();
    else if (event.key === 'b' || event.key === 'B') setBlink(!blinkOn);
  });
}

paintSceneCards();
wirePanels();
wireControls();
showScreen('screen-title');
setStatus('Pick a scene to start hunting.');

// Screenshot and test hook: lets the maker stage real mid-game states.
window.__doubleTake = {
  start: (sceneKey, difficultyKey) => startRound(sceneKey, difficultyKey),
  guess: (x, y) => applyGuess(x, y),
  hint: () => askHint(),
  blink: (on) => setBlink(on),
  blinkState: () => ({ on: blinkOn, showsOriginal: blinkShowsOriginal }),
  findByKey: (key) => {
    const entry = session.spots.find((candidate) => candidate.key === key);
    if (entry) applyGuess(entry.x, entry.y);
  },
  snapshot: () => ({
    scene: session.scene.key,
    difficulty: session.difficulty.key,
    found: session.foundKeys.size,
    total: session.spots.length,
    score: session.score,
    misses: session.misses,
    accuracy: accuracyPercent(session),
    bestStreak: session.bestStreak,
    finished: session.finished,
    won: session.won,
  }),
};
