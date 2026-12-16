// Rendering: twin ponds, sandy banks, HUD with the big remaining counter,
// found markers on BOTH ponds, hint glow, overlays for every game state.

import { VIEW, PANEL, LEVELS } from './pond-palettes-and-levels.js';
import { drawObject } from './draw-koi-and-pondlife.js';
import { state, level, remaining, foundCount, starsFor } from './hunt-state-streaks-hints.js';

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function drawPondContent(ctx, objects, pal, t) {
  const { deco } = state.scene;
  const grad = ctx.createLinearGradient(0, 0, PANEL.w * 0.4, PANEL.h);
  grad.addColorStop(0, pal.water[0]); grad.addColorStop(0.55, pal.water[1]); grad.addColorStop(1, pal.water[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // caustic light blobs
  for (const [x, y, r, ph] of deco.caustics) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${0.16 + 0.06 * Math.sin(t + ph)})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  for (const [x, y, r, s] of deco.pebbles) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, s * 3, 0, 7);
    ctx.fillStyle = s > 0.5 ? 'rgba(255,255,255,.20)' : 'rgba(0,40,50,.16)'; ctx.fill();
  }
  // sandy bank + rim stones
  ctx.strokeStyle = pal.sand; ctx.lineWidth = 26;
  ctx.strokeRect(6, 6, PANEL.w - 12, PANEL.h - 12);
  ctx.strokeStyle = 'rgba(120,90,40,.35)'; ctx.lineWidth = 2;
  ctx.strokeRect(19, 19, PANEL.w - 38, PANEL.h - 38);
  for (let i = 0; i < 44; i++) {
    const p = i / 44, per = 2 * (PANEL.w + PANEL.h);
    let d = p * per, x, y;
    if (d < PANEL.w) { x = d; y = 8; } else if (d < PANEL.w + PANEL.h) { x = PANEL.w - 8; y = d - PANEL.w; }
    else if (d < 2 * PANEL.w + PANEL.h) { x = PANEL.w - (d - PANEL.w - PANEL.h); y = PANEL.h - 8; }
    else { x = 8; y = PANEL.h - (d - 2 * PANEL.w - PANEL.h); }
    ctx.beginPath(); ctx.ellipse(x, y, 13 + (i % 3) * 3, 9 + (i % 2) * 3, i, 0, 7);
    ctx.fillStyle = i % 2 ? pal.stone : '#a7b3ab'; ctx.fill();
    ctx.strokeStyle = 'rgba(40,55,55,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  // creatures, back to front by y
  const sorted = [...objects].filter((o) => !o.hidden).sort((a, b) => a.y - b.y);
  for (const o of sorted) {
    ctx.beginPath(); ctx.ellipse(o.x + 4, o.y + 16, 30 * o.size, 9 * o.size, 0, 0, 7);
    ctx.fillStyle = 'rgba(0,45,55,.18)'; ctx.fill();
    drawObject(ctx, o, pal, t);
  }
  for (const [x, y, r, ph] of deco.sparkles) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(t * 1.4 + ph));
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x - r, y); ctx.lineTo(x + r, y);
    ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
  }
}

function drawMarkers(ctx, side) {
  for (const d of state.scene.diffs) {
    if (!d.found) continue;
    const x = side === 0 ? d.lx : d.rx, y = side === 0 ? d.ly : d.ry;
    ctx.beginPath(); ctx.arc(x, y, 40, 0, 7);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 47, 0, 7);
    ctx.strokeStyle = 'rgba(255,209,102,.45)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 34, y - 34, 13, 0, 7);
    ctx.fillStyle = '#06d6a0'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 28, y - 34); ctx.lineTo(x + 33, y - 29); ctx.lineTo(x + 41, y - 40);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
  }
  for (const b of state.bursts) {
    const r = 14 + b.t * 90;
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, 7);
    ctx.strokeStyle = `rgba(255,209,102,${Math.max(0, 0.9 - b.t)})`;
    ctx.lineWidth = 4; ctx.stroke();
  }
  for (const m of state.misses) {
    ctx.strokeStyle = `rgba(232,72,85,${Math.max(0, 1 - m.t * 1.2)})`;
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 14, m.y - 14); ctx.lineTo(m.x + 14, m.y + 14);
    ctx.moveTo(m.x + 14, m.y - 14); ctx.lineTo(m.x - 14, m.y + 14); ctx.stroke();
  }
  if (state.hintGlow) {
    const g = state.hintGlow, pulse = 105 + Math.sin(g.t * 5) * 14;
    const grad = ctx.createRadialGradient(g.x, g.y, 10, g.x, g.y, pulse);
    grad.addColorStop(0, 'rgba(255,209,102,.42)');
    grad.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(g.x, g.y, pulse, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(g.x, g.y, pulse * 0.82, 0, 7);
    ctx.strokeStyle = 'rgba(255,209,102,.8)'; ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
  }
}

function drawPanel(ctx, side, t) {
  const pal = level();
  const x = side === 0 ? PANEL.leftX : PANEL.rightX;
  ctx.save();
  rr(ctx, x - 5, PANEL.y - 5, PANEL.w + 10, PANEL.h + 10, 22);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  rr(ctx, x, PANEL.y, PANEL.w, PANEL.h, 18); ctx.clip();
  ctx.translate(x, PANEL.y);
  drawPondContent(ctx, side === 0 ? state.scene.left : state.scene.right, pal, t);
  drawMarkers(ctx, side);
  ctx.restore();
  // pond label tab
  rr(ctx, x + 14, PANEL.y + 12, side === 0 ? 168 : 196, 34, 17);
  ctx.fillStyle = 'rgba(4,38,48,.78)'; ctx.fill();
  text(ctx, side === 0 ? '\u25CF  THE HONEST POND' : '\u25CF  AFTER MISO \uD83E\uDDA6', x + 28, PANEL.y + 30, 15, '#d9f6ef');
}

function drawHud(ctx, t) {
  const pal = level(), lv = level();
  text(ctx, 'PONDLIGHT PAIRS', 26, 34, 31, '#ffffff');
  text(ctx, `Pond ${state.level + 1} of 5 \u00B7 ${lv.name}`, 26, 66, 18, '#9fe8d8', 'left', 600);
  // big remaining counter, centre
  const left = remaining(), total = state.scene.diffs.length;
  rr(ctx, 478, 12, 324, 76, 20);
  ctx.fillStyle = left <= 2 && state.mode === 'playing' ? '#e84855' : '#ffd166'; ctx.fill();
  text(ctx, `${left} LEFT`, 640, 42, 40, '#17323b', 'center', 900);
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(640 - (total - 1) * 11 + i * 22, 74, 7, 0, 7);
    ctx.fillStyle = i < foundCount() ? '#06d6a0' : 'rgba(23,50,59,.30)'; ctx.fill();
    ctx.strokeStyle = 'rgba(23,50,59,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // score + streak
  text(ctx, `SCORE ${state.score.toLocaleString()}`, 1254, 30, 24, '#ffffff', 'right', 900);
  if (state.streak >= 2) {
    const flick = 1 + Math.sin(t * 9) * 0.06;
    ctx.save(); ctx.translate(1254, 62); ctx.scale(flick, flick);
    text(ctx, `\uD83D\uDD25 STREAK \u00D7${state.streak}  (+${100 + state.streak * 40} next)`, 0, 0, 19, '#ffb347', 'right', 900);
    ctx.restore();
  } else {
    text(ctx, state.message, 1254, 62, 15.5, '#bfe9dd', 'right', 600);
  }
  // timer bar
  const frac = Math.max(0, state.timeLeft / lv.seconds);
  rr(ctx, 24, 96, 1232, 16, 8); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
  if (frac > 0) {
    rr(ctx, 24, 96, Math.max(16, 1232 * frac), 16, 8);
    ctx.fillStyle = state.timeLeft <= 15 ? (Math.sin(t * 8) > 0 ? '#e84855' : '#ff8fa3') : '#06d6a0';
    ctx.fill();
  }
  text(ctx, `\u23F1 ${Math.ceil(state.timeLeft)}s`, 640, 104, 15, '#ffffff', 'center', 900);
  // bottom strip: progress map, hints, help
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 44 + i * 92;
    ctx.beginPath(); ctx.arc(x, 726, 17, 0, 7);
    ctx.fillStyle = i === state.level ? '#ffd166' : i < state.level || i <= state.unlocked && i < state.level ? '#06d6a0' : 'rgba(255,255,255,.22)';
    ctx.fill();
    text(ctx, String(i + 1), x, 727, 17, i === state.level ? '#17323b' : '#ffffff', 'center', 900);
    if (i < LEVELS.length - 1) {
      ctx.beginPath(); ctx.moveTo(x + 19, 726); ctx.lineTo(x + 73, 726);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  text(ctx, LEVELS.map((l) => l.diffs).join(' + ') + ' = 55 differences', 44, 762, 15, '#9fe8d8', 'left', 600);
  // hint button
  const hx = 1010, hy = 700;
  rr(ctx, hx, hy, 246, 52, 16);
  ctx.fillStyle = state.hintsLeft > 0 && state.hintCooldown <= 0 ? '#3a86ff' : 'rgba(255,255,255,.18)';
  ctx.fill();
  const hintLabel = state.hintCooldown > 0
    ? `\uD83D\uDCA1 HINT in ${Math.ceil(state.hintCooldown)}s`
    : `\uD83D\uDCA1 HINT \u00D7${state.hintsLeft}  (H, \u2212150)`;
  text(ctx, hintLabel, hx + 123, hy + 27, 19, '#ffffff', 'center', 900);
  text(ctx, 'Click either pond \u00B7 hover = magnifier \u00B7 wrong \u22125s \u00B7 H hint \u00B7 P pause \u00B7 R restart', 736, 726, 15.5, '#d9f6ef', 'center', 600);
  text(ctx, 'Find every change Miso the otter made before the light goes.', 640, 756, 15, '#8fc9bb', 'center', 600);
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t);
    const sideX = state.mouse.inPanel === 1 ? PANEL.rightX : PANEL.leftX;
    text(ctx, f.text, sideX + f.x, PANEL.y + f.y - f.t * 42, 26, f.bad ? '#ff8fa3' : '#ffd166', 'center', 900);
    ctx.globalAlpha = 1;
  }
}

function overlayCard(ctx, title, lines, button) {
  ctx.fillStyle = 'rgba(3,26,34,.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rr(ctx, 340, 196, 600, 408, 26);
  ctx.fillStyle = '#0a3d4a'; ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, title, 640, 262, 42, '#ffffff', 'center', 900);
  lines.forEach((ln, i) => text(ctx, ln, 640, 322 + i * 34, 20, '#d9f6ef', 'center', 600));
  if (button) {
    rr(ctx, 490, 512, 300, 60, 18); ctx.fillStyle = '#ffd166'; ctx.fill();
    text(ctx, button, 640, 543, 24, '#17323b', 'center', 900);
  }
}

function drawOverlay(ctx) {
  if (state.mode === 'title') {
    overlayCard(ctx, '\uD83E\uDDA6 Pondlight Pairs', [
      'Two twin ponds. One mischievous otter named Miso.',
      '5 ponds \u00B7 55 differences \u00B7 a magnifier on your cursor',
      'Koi lose spots, lotuses close, frogs lose crowns\u2026',
      'Click either pond to mark a change. Wrong clicks cost 5s.',
      'Streaks pay more. Hints glow a region, never the spot.',
    ], 'START THE HUNT  \u25B6');
  } else if (state.mode === 'paused') {
    overlayCard(ctx, '\u23F8 Paused', ['The ponds hold their breath.', 'Press P to keep hunting.'], 'RESUME');
  } else if (state.mode === 'complete' || state.mode === 'victory') {
    const stars = '\u2605'.repeat(starsFor()) + '\u2606'.repeat(3 - starsFor());
    const recap = state.scene.diffs.slice(0, 3).map((d) => `\u2022 ${d.label}`);
    overlayCard(ctx, state.mode === 'victory' ? '\uD83C\uDFC6 Every Pond Solved!' : `${level().name} Solved!`, [
      `${stars}   Score ${state.score.toLocaleString()}   (time bonus +${state.timeBonus || 0})`,
      `Best streak \u00D7${state.bestStreak} \u00B7 ${state.wrong} wrong clicks`,
      'What Miso did:', ...recap,
    ], state.mode === 'victory' ? 'PLAY AGAIN' : `NEXT POND \u25B6`);
  } else if (state.mode === 'gameover') {
    overlayCard(ctx, '\uD83C\uDF19 The Light Went', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} still hide in ${level().name}.`,
      `Score ${state.score.toLocaleString()} \u00B7 found ${foundCount()} of ${state.scene.diffs.length}`,
      'Miso wins this round. The ponds refill at dawn.',
    ], 'TRY THIS POND AGAIN');
  }
}

export function render(ctx, t) {
  const pal = level();
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, pal.sky); bg.addColorStop(1, '#04161d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // fireflies / drifting motes
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(t * 0.6 + i) * 22) % VIEW.w;
    const y = 30 + ((i * 97) % 720) + Math.cos(t * 0.8 + i * 2) * 10;
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7);
    ctx.fillStyle = `rgba(255,230,150,${0.25 + 0.3 * Math.abs(Math.sin(t + i))})`; ctx.fill();
  }
  drawPanel(ctx, 0, t);
  drawPanel(ctx, 1, t);
  drawHud(ctx, t);
  if (state.mode !== 'playing') drawOverlay(ctx);
}
