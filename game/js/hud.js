// HUD and screen rendering: counters, dots, timer bar, markers, scene
// cards and the completion card. Everything the player reads at a glance.

import { formatClock, isLowTime } from './clock.js';
import { remainingCount, starsFor, statsLine, summaryLine } from './session.js';

export function showScreen(name) {
  for (const id of ['screen-title', 'screen-play', 'screen-complete']) {
    document.getElementById(id).classList.toggle('hidden', id !== name);
  }
}

export function renderSceneCards(container, scenes, previewFor, onPick, bestFor) {
  container.innerHTML = '';
  for (const scene of scenes) {
    const card = document.createElement('button');
    card.className = 'scene-card';
    card.dataset.scene = scene.key;
    const best = bestFor ? bestFor(scene.key) : null;
    const meta = best
      ? `9 differences · Best ${best.score} · ${'★'.repeat(best.stars)}${'☆'.repeat(3 - best.stars)}`
      : '9 differences · Not played yet';
    card.innerHTML = `<span class="scene-thumb">${previewFor(scene)}</span>`
      + `<span class="scene-name">${scene.title}</span>`
      + `<span class="scene-tag">${scene.tagline}</span>`
      + `<span class="scene-meta">${meta}</span>`;
    card.addEventListener('click', () => onPick(scene.key));
    container.appendChild(card);
  }
}

export function renderProgress(container, scenes, bestFor) {
  if (!container) return;
  let completed = 0;
  let stars = 0;
  for (const scene of scenes) {
    const best = bestFor ? bestFor(scene.key) : null;
    if (best) {
      completed += 1;
      stars += best.stars;
    }
  }
  const pct = Math.round((completed / scenes.length) * 100);
  container.innerHTML = `<span class="progress-text">Progress: ${completed} of ${scenes.length} scenes completed · ${stars}★ earned</span>`
    + `<span class="progress-track"><span class="progress-fill" style="width:${pct}%"></span></span>`;
}

export function renderFoundChips(session) {
  const box = document.getElementById('found-chips');
  if (!box) return;
  const found = session.spots.filter((entry) => session.foundKeys.has(entry.key));
  if (found.length === 0) {
    box.innerHTML = `<span class="chip chip-empty">Nothing found yet — ${session.spots.length} differences hiding.</span>`;
    return;
  }
  box.innerHTML = found
    .map((entry) => `<span class="chip">✓ ${entry.label}</span>`)
    .join('');
}

export function renderHud(session) {
  const found = session.foundKeys.size;
  const total = session.spots.length;
  document.getElementById('hud-scene-name').textContent = session.scene.title;
  const foundEl = document.getElementById('hud-found-count');
  foundEl.textContent = `${found} of ${total}`;
  foundEl.setAttribute('aria-label', `${found} of ${total} differences found`);
  document.getElementById('hud-left-count').textContent = `${remainingCount(session)} left`;
  document.getElementById('hud-score-value').textContent = String(session.score);
  document.getElementById('hint-count').textContent = `(${session.hintsLeft})`;
  const dots = document.getElementById('hud-dots');
  dots.innerHTML = session.spots
    .map((entry) => `<span class="dot${session.foundKeys.has(entry.key) ? ' dot-found' : ''}"></span>`)
    .join('');
  const streakEl = document.getElementById('streak-text');
  streakEl.textContent = session.streak >= 2 ? `Streak x${session.streak}!` : '';
  renderTimer(session);
}

export function renderTimer(session) {
  const fraction = Math.max(0, session.secondsLeft / session.difficulty.seconds);
  const bar = document.getElementById('timer-bar');
  bar.style.width = `${fraction * 100}%`;
  bar.classList.toggle('timer-low', isLowTime(session));
  document.getElementById('timer-text').textContent = formatClock(session.secondsLeft);
}

export function setStatus(message) {
  document.getElementById('status').textContent = message;
}

export function renderComplete(session) {
  const stars = starsFor(session);
  document.getElementById('complete-title').textContent = session.won
    ? 'Scene complete!'
    : 'Out of time';
  document.getElementById('complete-stars').innerHTML = [1, 2, 3]
    .map((n) => `<span class="star${n <= stars ? ' star-on' : ''}">★</span>`)
    .join('');
  document.getElementById('complete-summary').textContent = summaryLine(session);
  document.getElementById('complete-stats').textContent = statsLine(session);
  const labels = session.spots
    .filter((entry) => session.foundKeys.has(entry.key))
    .map((entry) => entry.label);
  document.getElementById('complete-found').textContent = labels.length
    ? `You spotted: ${labels.join('; ')}.`
    : 'No differences found this time — the postcards win this round.';
}
