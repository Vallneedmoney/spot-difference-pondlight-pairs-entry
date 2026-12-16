// Tiny WebAudio chimes — a plip for a find, a low bloop for a miss.
// No audio files, created lazily on first user gesture.

let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type = 'sine', gain = 0.16, when = 0, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* sound is a garnish, never a blocker */ }
}

export const sfx = {
  find(streak = 1) {
    const base = 620 + Math.min(streak, 8) * 60;
    tone(base, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.22, 'sine', 0.14, 0.07);
  },
  miss() { tone(180, 0.25, 'triangle', 0.14, 0, -90); },
  hint() { tone(880, 0.3, 'sine', 0.1); tone(1174, 0.35, 'sine', 0.08, 0.12); },
  tick() { tone(1046, 0.07, 'square', 0.045); },
  complete() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'sine', 0.16, i * 0.13)); },
  gameover() { [392, 330, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, i * 0.18)); },
};
