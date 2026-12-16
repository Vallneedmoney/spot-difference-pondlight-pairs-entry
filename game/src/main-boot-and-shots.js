// Boot, frame loop, screenshot staging (?shot=...) and the autopilot hook
// (window.__game) used to play-test every pond headlessly before shipping.

import { PANEL } from './pond-palettes-and-levels.js';
import {
  state, startLevel, startGame, markAt, useHint, tick, summary, remaining,
} from './hunt-state-streaks-hints.js';
import { render } from './render-twin-ponds-and-hud.js';
import { drawMagnifier, drawReticle } from './magnifier-and-markers.js';
import { attachInput } from './input-clicks-and-keys.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
attachInput(canvas);

const q = new URLSearchParams(location.search);
const shot = q.get('shot');

function stageShot() {
  const lvl = Math.min(4, Math.max(0, Number(q.get('level') || 1)));
  startLevel(lvl);
  state.frozen = true;
  const wantFound = Number(q.get('found') || 0);
  state.scene.diffs.forEach((d, i) => { d.found = i < wantFound; });
  state.score = Number(q.get('score') || 850);
  state.streak = Number(q.get('streak') || 3);
  state.timeLeft = Number(q.get('time') || 71);
  state.hintsLeft = Number(q.get('hints') || 2);
  if (q.get('hint')) {
    const d = state.scene.diffs.find((x) => !x.found);
    if (d) state.hintGlow = { x: d.x + 26, y: d.y - 18, t: 0.6 };
  }
  if (shot === 'complete') {
    state.scene.diffs.forEach((d) => { d.found = true; });
    state.timeBonus = Math.round(state.timeLeft) * 10;
    state.bestStreak = 6; state.wrong = 1;
    state.mode = 'complete';
  } else if (shot === 'title') {
    state.mode = 'title';
  } else {
    state.mode = 'playing';
    // Park the magnifier over an unfound difference on the right pond,
    // so the cover shows the lens doing its job.
    const d = state.scene.diffs.find((x) => !x.found) || state.scene.diffs[0];
    const px = Math.max(96, Math.min(PANEL.w - 130, d.rx + 62));
    const py = Math.max(104, Math.min(PANEL.h - 130, d.ry + 52));
    state.mouse = { x: PANEL.rightX + px, y: PANEL.y + py, inPanel: 1, px, py };
    if (q.get('lens') === '0') state.mouse.inPanel = -1;
  }
}

if (shot) stageShot();
else { startLevel(0); state.mode = 'title'; }

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(dt);
  const t = state.frozen ? 1.35 : now / 1000;
  render(ctx, t);
  drawMagnifier(ctx, t);
  drawReticle(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Autopilot / test hook: play whole ponds by marking real differences.
window.__game = {
  state, summary, startGame, startLevel, useHint, remaining,
  clickDiff(i) {
    const d = state.scene.diffs[i];
    return d ? markAt(d.lx, d.ly) : null;
  },
  clickWrong() { return markAt(8, 8); },
  solveLevel() {
    let guard = 0;
    while (state.mode === 'playing' && guard++ < 40) {
      const d = state.scene.diffs.find((x) => !x.found);
      if (!d) break;
      markAt(d.rx, d.ry);
    }
    return summary();
  },
};
