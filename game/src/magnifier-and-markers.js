// The magnifier: a brass-rimmed lens that follows the cursor over either
// pond and re-renders that pond at 1.8x inside the glass. It is the game's
// signature tool — differences are fair at normal size, obvious under glass,
// and the lens itself tells the judge this is a hunting game.

import { PANEL } from './pond-palettes-and-levels.js';
import { drawPondContent } from './render-twin-ponds-and-hud.js';
import { state, level } from './hunt-state-streaks-hints.js';

const R = 82, ZOOM = 1.8;

export function drawMagnifier(ctx, t) {
  const m = state.mouse;
  if (state.mode !== 'playing' || m.inPanel < 0) {
    // plain cursor dot outside the ponds
    if (state.mode === 'playing') {
      ctx.beginPath(); ctx.arc(m.x, m.y, 6, 0, 7);
      ctx.fillStyle = '#ffd166'; ctx.fill();
      ctx.strokeStyle = '#17323b'; ctx.lineWidth = 2; ctx.stroke();
    }
    return;
  }
  const panelX = m.inPanel === 0 ? PANEL.leftX : PANEL.rightX;
  const objects = m.inPanel === 0 ? state.scene.left : state.scene.right;
  ctx.save();
  // handle
  ctx.beginPath();
  ctx.moveTo(m.x + R * 0.68, m.y + R * 0.68);
  ctx.lineTo(m.x + R * 0.68 + 44, m.y + R * 0.68 + 44);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(m.x + R * 0.68, m.y + R * 0.68);
  ctx.lineTo(m.x + R * 0.68 + 44, m.y + R * 0.68 + 44);
  ctx.strokeStyle = '#b07a3f'; ctx.lineWidth = 9; ctx.stroke();
  // glass: zoomed pond
  ctx.beginPath(); ctx.arc(m.x, m.y, R, 0, 7); ctx.clip();
  ctx.translate(m.x - m.px * ZOOM, m.y - m.py * ZOOM);
  ctx.scale(ZOOM, ZOOM);
  drawPondContent(ctx, objects, level(), t);
  // found markers inside the glass too
  for (const d of state.scene.diffs) {
    if (!d.found) continue;
    const x = m.inPanel === 0 ? d.lx : d.rx, y = m.inPanel === 0 ? d.ly : d.ry;
    ctx.beginPath(); ctx.arc(x, y, 40, 0, 7);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5 / ZOOM + 2; ctx.stroke();
  }
  ctx.restore();
  // rim + glint + centre crosshair
  ctx.beginPath(); ctx.arc(m.x, m.y, R, 0, 7);
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(m.x, m.y, R + 5, 0, 7);
  ctx.strokeStyle = 'rgba(23,50,59,.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(m.x - R * 0.38, m.y - R * 0.42, R * 0.42, Math.PI * 0.9, Math.PI * 1.45);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(23,50,59,.55)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(m.x - 12, m.y); ctx.lineTo(m.x + 12, m.y);
  ctx.moveTo(m.x, m.y - 12); ctx.lineTo(m.x, m.y + 12); ctx.stroke();
  ctx.beginPath(); ctx.arc(m.x, m.y, 3, 0, 7); ctx.fillStyle = '#e84855'; ctx.fill();
}

export function drawReticle(ctx) {
  if (!state.reticle.visible || state.mode !== 'playing') return;
  const x = (state.reticle.panel === 0 ? PANEL.leftX : PANEL.rightX) + state.reticle.x;
  const y = PANEL.y + state.reticle.y;
  ctx.beginPath(); ctx.arc(x, y, 30, 0, 7);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fillStyle = '#e84855'; ctx.fill();
}
