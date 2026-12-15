// Tiny WebAudio tone engine: no audio files, every sound is synthesized.
// A find pops upward, a miss thuds, a hint chimes, a win arpeggiates.

export function createToneEngine() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const Factory = window.AudioContext || window.webkitAudioContext;
      if (!Factory) return null;
      context = new Factory();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function blip(frequency, startOffset, duration, type, gainValue) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const startAt = ctx.currentTime + startOffset;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(gainValue, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + duration + 0.02);
  }

  return {
    setMuted(value) { muted = value; },
    isMuted: () => muted,
    playFind(streak) {
      const lift = Math.min(streak, 6) * 30;
      blip(660 + lift, 0, 0.12, 'sine', 0.16);
      blip(990 + lift, 0.07, 0.16, 'sine', 0.14);
    },
    playMiss() {
      blip(150, 0, 0.18, 'triangle', 0.18);
      blip(110, 0.05, 0.2, 'triangle', 0.12);
    },
    playHint() {
      blip(880, 0, 0.1, 'sine', 0.12);
      blip(1175, 0.09, 0.14, 'sine', 0.1);
    },
    playSelect() {
      blip(520, 0, 0.08, 'sine', 0.1);
      blip(780, 0.06, 0.1, 'sine', 0.09);
    },
    playTick() {
      blip(1200, 0, 0.05, 'square', 0.05);
    },
    playWin() {
      [523, 659, 784, 1047].forEach((freq, index) => blip(freq, index * 0.11, 0.22, 'sine', 0.15));
    },
    playLose() {
      [392, 330, 262].forEach((freq, index) => blip(freq, index * 0.14, 0.24, 'triangle', 0.13));
    },
  };
}
