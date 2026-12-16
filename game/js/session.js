// Session rules: scoring, streaks, hints, miss penalties and star rating.
// Pure logic with no DOM access, so the Node test suite can drive it.

import { DIFFICULTIES, activeSpots } from './scene-data.js';

export const MISS_TIME_PENALTY = 3;
export const HINT_SCORE_COST = 50;
export const HINTS_PER_ROUND = 3;
export const BASE_FIND_POINTS = 100;
export const TIME_BONUS_PER_SECOND = 2;
export const STREAK_BONUS_STEP = 15;
export const RANK_BONUS_STEP = 25;

export function createSession(scene, difficultyKey) {
  const difficulty = DIFFICULTIES[difficultyKey] || DIFFICULTIES.medium;
  const spots = activeSpots(scene, difficulty.key);
  return {
    scene,
    difficulty,
    spots,
    foundKeys: new Set(),
    misses: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    hintsLeft: HINTS_PER_ROUND,
    hintsUsed: 0,
    secondsLeft: difficulty.seconds,
    elapsedSeconds: 0,
    finished: false,
    won: false,
  };
}

export function remainingCount(session) {
  return session.spots.length - session.foundKeys.size;
}

export function findSpotAt(session, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const entry of session.spots) {
    if (session.foundKeys.has(entry.key)) continue;
    const distance = Math.hypot(x - entry.x, y - entry.y);
    if (distance <= entry.r && distance < bestDistance) {
      best = entry;
      bestDistance = distance;
    }
  }
  return best;
}

export function guessAt(session, x, y) {
  if (session.finished) return { kind: 'over' };
  const hit = findSpotAt(session, x, y);
  if (hit) {
    session.foundKeys.add(hit.key);
    session.streak += 1;
    session.bestStreak = Math.max(session.bestStreak, session.streak);
    const streakBonus = Math.min(session.streak - 1, 5) * STREAK_BONUS_STEP;
    const gained = BASE_FIND_POINTS + streakBonus + (hit.rank - 1) * RANK_BONUS_STEP;
    session.score += gained;
    if (remainingCount(session) === 0) {
      session.finished = true;
      session.won = true;
      session.score += Math.round(session.secondsLeft) * TIME_BONUS_PER_SECOND;
    }
    return { kind: 'found', spot: hit, gained, streak: session.streak };
  }
  session.misses += 1;
  session.streak = 0;
  session.secondsLeft = Math.max(0, session.secondsLeft - MISS_TIME_PENALTY);
  session.score = Math.max(0, session.score - 10);
  if (session.secondsLeft <= 0) {
    session.finished = true;
    session.won = false;
  }
  return { kind: 'miss', x, y, penalty: MISS_TIME_PENALTY };
}

export function useHint(session) {
  if (session.finished || session.hintsLeft <= 0) return null;
  const open = session.spots.filter((entry) => !session.foundKeys.has(entry.key));
  if (open.length === 0) return null;
  const target = open.reduce((hardest, entry) => (entry.rank > hardest.rank ? entry : hardest), open[0]);
  session.hintsLeft -= 1;
  session.hintsUsed += 1;
  session.score = Math.max(0, session.score - HINT_SCORE_COST);
  return target;
}

export function tickDown(session, deltaSeconds) {
  if (session.finished) return false;
  session.elapsedSeconds += deltaSeconds;
  session.secondsLeft = Math.max(0, session.secondsLeft - deltaSeconds);
  if (session.secondsLeft <= 0) {
    session.finished = true;
    session.won = false;
    return true;
  }
  return false;
}

export function starsFor(session) {
  if (!session.won) return 0;
  let stars = 1;
  if (session.misses <= 3) stars += 1;
  if (session.misses <= 1 && session.hintsUsed === 0) stars += 1;
  else if (session.secondsLeft >= session.difficulty.seconds * 0.35 && session.misses <= 2) stars += 1;
  return Math.min(3, stars);
}

export function accuracyPercent(session) {
  const guesses = session.foundKeys.size + session.misses;
  if (guesses === 0) return 100;
  return Math.round((session.foundKeys.size / guesses) * 100);
}

export function summaryLine(session) {
  const found = session.foundKeys.size;
  const total = session.spots.length;
  if (session.won) {
    return `All ${total} differences found with ${Math.ceil(session.secondsLeft)}s to spare. `
      + `Misses: ${session.misses}. Best streak: ${session.bestStreak}. Score: ${session.score}.`;
  }
  return `Time ran out at ${found} of ${total}. Misses: ${session.misses}. Score: ${session.score}.`;
}

export function statsLine(session) {
  const used = Math.round(session.elapsedSeconds);
  return `Accuracy ${accuracyPercent(session)}% · Time used ${used}s · Best streak x${session.bestStreak} · Hints used ${session.hintsUsed}`;
}
