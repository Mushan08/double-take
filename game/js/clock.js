// Countdown clock: drives the session timer with requestAnimationFrame
// deltas so the bar drains smoothly, and formats mm:ss labels.

export const LOW_TIME_SECONDS = 20;

export function isLowTime(session) {
  return session.secondsLeft <= LOW_TIME_SECONDS;
}

export function formatClock(totalSeconds) {
  const whole = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(whole / 60);
  const seconds = whole % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function createClock({ onFrame, onExpire }) {
  let rafId = 0;
  let lastStamp = 0;
  let running = false;

  function step(stamp) {
    if (!running) return;
    const delta = lastStamp ? Math.min(0.25, (stamp - lastStamp) / 1000) : 0;
    lastStamp = stamp;
    const expired = onFrame(delta);
    if (expired) {
      stop();
      onExpire();
      return;
    }
    rafId = requestAnimationFrame(step);
  }

  function start() {
    if (running) return;
    running = true;
    lastStamp = 0;
    rafId = requestAnimationFrame(step);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  return { start, stop, isRunning: () => running };
}
