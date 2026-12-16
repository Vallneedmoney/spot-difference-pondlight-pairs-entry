// Input: clicks on either pond, the hint button, overlay buttons,
// keyboard reticle (arrows + Enter), H/P/R/M and 1-5 pond jumps.

import { VIEW, PANEL } from './pond-palettes-and-levels.js';
import {
  state, markAt, useHint, startLevel, startGame, nextLevel,
} from './hunt-state-streaks-hints.js';
import { toggleMute } from './chime-sounds.js';

function toGame(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (VIEW.w / r.width),
    y: (e.clientY - r.top) * (VIEW.h / r.height),
  };
}

export function panelAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return -1;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) return 0;
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) return 1;
  return -1;
}

export function attachInput(canvas) {
  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(canvas, e);
    state.mouse.x = p.x; state.mouse.y = p.y;
    state.mouse.inPanel = panelAt(p.x, p.y);
    if (state.mouse.inPanel >= 0) {
      const ox = state.mouse.inPanel === 0 ? PANEL.leftX : PANEL.rightX;
      state.mouse.px = p.x - ox; state.mouse.py = p.y - PANEL.y;
    }
  });
  canvas.addEventListener('click', (e) => {
    const p = toGame(canvas, e);
    if (state.mode === 'title') { startGame(); return; }
    if (state.mode === 'paused') { state.mode = 'playing'; return; }
    if (state.mode === 'complete') { nextLevel(); return; }
    if (state.mode === 'victory') { startGame(); return; }
    if (state.mode === 'gameover') { startLevel(state.level); return; }
    if (p.x >= 1010 && p.x <= 1256 && p.y >= 700 && p.y <= 752) { useHint(); return; }
    const panel = panelAt(p.x, p.y);
    if (panel < 0) return;
    const ox = panel === 0 ? PANEL.leftX : PANEL.rightX;
    markAt(p.x - ox, p.y - PANEL.y);
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (state.mode === 'title' && (k === 'enter' || k === ' ')) { startGame(); return; }
    if (k === 'h') useHint();
    else if (k === 'p') {
      if (state.mode === 'playing') state.mode = 'paused';
      else if (state.mode === 'paused') state.mode = 'playing';
    } else if (k === 'r' && state.mode !== 'title') startLevel(state.level);
    else if (k === 'm') toggleMute();
    else if (k >= '1' && k <= '5') {
      const i = Number(k) - 1;
      if (i <= state.unlocked) startLevel(i);
    } else if (k.startsWith('arrow')) {
      e.preventDefault();
      state.reticle.visible = true;
      const step = e.shiftKey ? 8 : 26;
      if (k === 'arrowleft') state.reticle.x -= step;
      if (k === 'arrowright') state.reticle.x += step;
      if (k === 'arrowup') state.reticle.y -= step;
      if (k === 'arrowdown') state.reticle.y += step;
      if (state.reticle.x < 0) { state.reticle.panel = 0; state.reticle.x = 0; }
      if (state.reticle.x > PANEL.w) {
        if (state.reticle.panel === 0) { state.reticle.panel = 1; state.reticle.x = 10; }
        else state.reticle.x = PANEL.w;
      }
      state.reticle.y = Math.max(0, Math.min(PANEL.h, state.reticle.y));
    } else if (k === 'enter' && state.mode === 'playing') {
      markAt(state.reticle.x, state.reticle.y);
    } else if (k === 'enter' && state.mode === 'complete') nextLevel();
  });
}
