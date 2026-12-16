// Hunt state: score, streak multiplier, timer, hints, level flow.
// Pure rules — rendering and input live in their own files.

import { LEVELS } from './pond-palettes-and-levels.js';
import { buildScene } from './scene-seeder-and-differences.js';
import { sfx } from './chime-sounds.js';

export const state = {
  mode: 'title', // title | playing | paused | complete | gameover | victory
  level: 0, unlocked: 0, seed: 20261216,
  scene: null, score: 0, streak: 0, bestStreak: 0,
  timeLeft: 0, hintsLeft: 0, hintCooldown: 0, hintGlow: null,
  wrong: 0, clicks: 0, lastTickSecond: -1,
  bursts: [], misses: [], floaters: [],
  mouse: { x: 640, y: 400, inPanel: -1, px: 0, py: 0 },
  reticle: { x: 302, y: 274, panel: 0, visible: false },
  frozen: false, // screenshot staging
  message: '',
};

export function level() { return LEVELS[state.level]; }
export function remaining() { return state.scene.diffs.filter((d) => !d.found).length; }
export function foundCount() { return state.scene.diffs.filter((d) => d.found).length; }

export function startLevel(index, seed = state.seed + index * 7919) {
  state.level = index;
  state.scene = buildScene(LEVELS[index], seed);
  state.timeLeft = LEVELS[index].seconds;
  state.hintsLeft = LEVELS[index].hints;
  state.hintCooldown = 0; state.hintGlow = null;
  state.streak = 0; state.wrong = 0; state.clicks = 0;
  state.bursts = []; state.misses = []; state.floaters = [];
  state.mode = 'playing';
  state.message = LEVELS[index].story;
}

export function startGame() {
  state.score = 0; state.bestStreak = 0; state.unlocked = 0;
  startLevel(0);
}

// Click at panel-local coords. Returns 'found' | 'miss' | 'already' | null.
export function markAt(px, py) {
  if (state.mode !== 'playing') return null;
  state.clicks++;
  const hit = state.scene.diffs.find(
    (d) => !d.found && (Math.hypot(d.lx - px, d.ly - py) < d.r || Math.hypot(d.rx - px, d.ry - py) < d.r),
  );
  if (hit) {
    hit.found = true;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 40;
    state.score += gained;
    state.bursts.push({ x: hit.lx, y: hit.ly, t: 0 }, { x: hit.rx, y: hit.ry, t: 0 });
    state.floaters.push({ x: px, y: py - 30, text: `+${gained}`, t: 0 });
    if (state.hintGlow && Math.hypot(state.hintGlow.x - hit.x, state.hintGlow.y - hit.y) < 150) state.hintGlow = null;
    sfx.find(state.streak);
    if (remaining() === 0) finishLevel();
    return 'found';
  }
  if (state.scene.diffs.some((d) => d.found && Math.hypot(d.x - px, d.y - py) < d.r)) return 'already';
  state.wrong++;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.score = Math.max(0, state.score - 60);
  state.misses.push({ x: px, y: py, t: 0 });
  state.floaters.push({ x: px, y: py - 26, text: '\u22125s', t: 0, bad: true });
  sfx.miss();
  if (state.timeLeft <= 0) gameOver();
  return 'miss';
}

export function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0 || state.hintCooldown > 0) return false;
  const left = state.scene.diffs.filter((d) => !d.found);
  if (!left.length) return false;
  const d = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft--;
  state.hintCooldown = 12;
  state.score = Math.max(0, state.score - 150);
  // Glow a generous region around it — never the exact spot.
  state.hintGlow = { x: d.x + (Math.random() - 0.5) * 70, y: d.y + (Math.random() - 0.5) * 70, t: 0 };
  sfx.hint();
  return true;
}

export function starsFor() {
  if (state.wrong === 0 && state.timeLeft > level().seconds * 0.35) return 3;
  if (state.wrong <= 3) return 2;
  return 1;
}

function finishLevel() {
  const bonus = Math.round(state.timeLeft) * 10;
  state.score += bonus;
  state.timeBonus = bonus;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.level + 1));
  state.mode = state.level === LEVELS.length - 1 ? 'victory' : 'complete';
  sfx.complete();
}

function gameOver() {
  state.mode = 'gameover';
  sfx.gameover();
}

export function nextLevel() {
  if (state.level < LEVELS.length - 1) startLevel(state.level + 1);
}

export function tick(dt) {
  for (const b of state.bursts) b.t += dt;
  for (const m of state.misses) m.t += dt;
  for (const f of state.floaters) f.t += dt;
  state.bursts = state.bursts.filter((b) => b.t < 0.9);
  state.misses = state.misses.filter((m) => m.t < 0.8);
  state.floaters = state.floaters.filter((f) => f.t < 1.2);
  if (state.hintGlow) { state.hintGlow.t += dt; if (state.hintGlow.t > 4) state.hintGlow = null; }
  if (state.mode !== 'playing' || state.frozen) return;
  state.timeLeft -= dt;
  state.hintCooldown = Math.max(0, state.hintCooldown - dt);
  const sec = Math.ceil(state.timeLeft);
  if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) { state.lastTickSecond = sec; sfx.tick(); }
  if (state.timeLeft <= 0) { state.timeLeft = 0; gameOver(); }
}

export function summary() {
  return {
    mode: state.mode, level: state.level, levelName: level().name,
    diffs: state.scene ? state.scene.diffs.length : 0,
    found: state.scene ? foundCount() : 0,
    remaining: state.scene ? remaining() : 0,
    score: state.score, streak: state.streak,
    timeLeft: Math.round(state.timeLeft), hintsLeft: state.hintsLeft,
    labels: state.scene ? state.scene.diffs.map((d) => d.label) : [],
  };
}
