// Every pond creature and plant, drawn procedurally on canvas — no images.
// Each draw function takes a seeded object so both twin ponds render the
// exact same creature unless Miso (the difference engine) changed it.

function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function circle(ctx, x, y, r, fill) { ellipse(ctx, x, y, r, r, 0, fill); }

export function drawKoi(ctx, o, t) {
  const sway = Math.sin(t * 1.6 + o.phase) * 0.08;
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot + sway); ctx.scale(o.size, o.size);
  if (o.flip) ctx.scale(-1, 1);
  // tail fan
  ctx.beginPath();
  ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-46, -17, -52, -6);
  ctx.quadraticCurveTo(-44, 0, -52, 6); ctx.quadraticCurveTo(-46, 17, -26, 0);
  ctx.fillStyle = o.c2; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
  // fins
  ellipse(ctx, 2, -15, 13, 6, -0.7, o.c2); ellipse(ctx, 2, 15, 13, 6, 0.7, o.c2);
  // body: tapered teardrop
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.bezierCurveTo(22, -15, -8, -17, -28, -6);
  ctx.bezierCurveTo(-34, -2, -34, 2, -28, 6);
  ctx.bezierCurveTo(-8, 17, 22, 15, 34, 0);
  ctx.fillStyle = o.c1; ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,50,.25)'; ctx.lineWidth = 1.6; ctx.stroke();
  // spots (the classic thing Miso steals)
  ctx.save(); ctx.clip();
  if (o.spots > 0) circle(ctx, 12, -5, 9, o.c2);
  if (o.spots > 1) circle(ctx, -8, 6, 8, o.c2);
  if (o.spots > 2) circle(ctx, -20, -4, 6, o.c2);
  ellipse(ctx, 26, 0, 9, 10, 0, 'rgba(255,255,255,.35)');
  ctx.restore();
  // eye + whisker
  circle(ctx, 24, -6, 2.6, '#14232b'); circle(ctx, 24, 6, 2.6, '#14232b');
  ctx.beginPath(); ctx.moveTo(33, -3); ctx.quadraticCurveTo(40, -7, 43, -5);
  ctx.moveTo(33, 3); ctx.quadraticCurveTo(40, 7, 43, 5);
  ctx.strokeStyle = 'rgba(20,35,43,.6)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.restore();
}

export function drawLily(ctx, o, pal) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot); ctx.scale(o.size, o.size);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 30, o.notch, Math.PI * 2 - o.notch);
  ctx.closePath();
  ctx.fillStyle = o.c1 || pal.lily; ctx.fill();
  ctx.strokeStyle = 'rgba(10,60,35,.45)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) {
    const a = o.notch + 0.5 + i * ((Math.PI * 2 - o.notch * 2 - 1) / 4);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.stroke();
  }
  circle(ctx, 0, 0, 3.5, '#e9f5c9');
  ctx.restore();
}

export function drawLotus(ctx, o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.size, o.size);
  const open = o.open ? 1 : 0.35;
  for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.rotate(i * 0.5 * open);
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(-11, -8, 0, -26 - (2 - Math.abs(i)) * 4);
    ctx.quadraticCurveTo(11, -8, 0, 8);
    ctx.fillStyle = i === 0 ? (o.c1 || '#ffd6e8') : (o.c2 || '#ff8fb2');
    ctx.fill(); ctx.strokeStyle = 'rgba(150,40,90,.35)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }
  if (o.open) { circle(ctx, 0, -4, 6, '#ffd166'); circle(ctx, -3, -7, 2, '#f2a65a'); circle(ctx, 3, -7, 2, '#f2a65a'); }
  ellipse(ctx, 0, 10, 16, 5, 0, 'rgba(20,90,60,.5)');
  ctx.restore();
}

export function drawReeds(ctx, o, pal) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.size, o.size);
  for (let i = 0; i < o.blades; i++) {
    const bx = (i - (o.blades - 1) / 2) * 9;
    const lean = Math.sin(o.phase + i * 1.7) * 14 + (o.lean || 0);
    const h = 52 + ((i * 37 + Math.floor(o.phase * 10)) % 26);
    ctx.beginPath(); ctx.moveTo(bx, 22);
    ctx.quadraticCurveTo(bx + lean * 0.3, 22 - h * 0.6, bx + lean, 22 - h);
    ctx.strokeStyle = i % 2 ? pal.reed : '#57b26a'; ctx.lineWidth = 5;
    ctx.lineCap = 'round'; ctx.stroke();
    if (o.cattails && i % 2 === 0) {
      ellipse(ctx, bx + lean * 0.82, 22 - h * 0.78, 5, 13, lean * 0.01, '#7a4a21');
    }
  }
  ellipse(ctx, 0, 24, 26, 6, 0, 'rgba(10,60,70,.35)');
  ctx.restore();
}

export function drawStone(ctx, o, pal) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot); ctx.scale(o.size, o.size);
  ctx.beginPath();
  const pts = o.pts;
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1];
    ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
  }
  ctx.closePath();
  ctx.fillStyle = o.c1 || pal.stone; ctx.fill();
  ctx.strokeStyle = 'rgba(30,45,50,.4)'; ctx.lineWidth = 2; ctx.stroke();
  ellipse(ctx, -8, -9, 14, 7, -0.5, 'rgba(255,255,255,.4)');
  if (o.moss) { circle(ctx, 10, 6, 8, 'rgba(70,160,90,.75)'); circle(ctx, 17, 1, 5, 'rgba(70,160,90,.6)'); }
  ctx.restore();
}

export function drawFrog(ctx, o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot); ctx.scale(o.size, o.size);
  ellipse(ctx, -16, 12, 12, 7, 0.6, '#2e8b57'); ellipse(ctx, 16, 12, 12, 7, -0.6, '#2e8b57');
  ellipse(ctx, 0, 2, 21, 17, 0, o.c1 || '#57cc7a');
  ellipse(ctx, 0, 9, 13, 9, 0, '#e9f5c9');
  circle(ctx, -11, -13, 8, o.c1 || '#57cc7a'); circle(ctx, 11, -13, 8, o.c1 || '#57cc7a');
  circle(ctx, -11, -14, 4.6, '#ffffff'); circle(ctx, 11, -14, 4.6, '#ffffff');
  circle(ctx, -11, -14, 2.4, '#14232b'); circle(ctx, 11, -14, 2.4, '#14232b');
  ctx.beginPath(); ctx.arc(0, -2, 9, 0.25, Math.PI - 0.25);
  ctx.strokeStyle = '#1d5c38'; ctx.lineWidth = 2.2; ctx.stroke();
  if (o.crown) { // the frog prince — Miso loves stealing this
    ctx.beginPath();
    ctx.moveTo(-9, -20); ctx.lineTo(-9, -30); ctx.lineTo(-4, -23); ctx.lineTo(0, -32);
    ctx.lineTo(4, -23); ctx.lineTo(9, -30); ctx.lineTo(9, -20); ctx.closePath();
    ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  circle(ctx, -15, -2, 4, 'rgba(255,140,160,.55)'); circle(ctx, 15, -2, 4, 'rgba(255,140,160,.55)');
  ctx.restore();
}

export function drawTurtle(ctx, o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot); ctx.scale(o.size, o.size);
  ellipse(ctx, -18, -16, 10, 6, -0.7, '#7fb069'); ellipse(ctx, -18, 16, 10, 6, 0.7, '#7fb069');
  ellipse(ctx, 16, -17, 10, 6, 0.7, '#7fb069'); ellipse(ctx, 16, 17, 10, 6, -0.7, '#7fb069');
  circle(ctx, 32, 0, 9, '#95c47c');
  circle(ctx, 35, -3, 2, '#14232b'); circle(ctx, 35, 3, 2, '#14232b');
  ellipse(ctx, 0, 0, 30, 24, 0, o.c1 || '#4a7c59');
  ellipse(ctx, 0, 0, 24, 18, 0, o.c2 || '#6aa84f');
  ctx.strokeStyle = 'rgba(20,50,30,.5)'; ctx.lineWidth = 1.8;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.ellipse(i * 13, 0, 8, 15, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(24, 0); ctx.stroke();
  ctx.restore();
}

export function drawDragonfly(ctx, o, t) {
  const bob = Math.sin(t * 2.4 + o.phase) * 3;
  ctx.save(); ctx.translate(o.x, o.y + bob); ctx.rotate(o.rot); ctx.scale(o.size, o.size);
  const flap = 0.55 + Math.sin(t * 26 + o.phase) * 0.18;
  ctx.fillStyle = 'rgba(220,245,255,.65)';
  for (const s of [-1, 1]) {
    ellipse(ctx, 2, s * 20 * flap, 24, 7, s * 0.5, 'rgba(220,245,255,.6)');
    ellipse(ctx, -8, s * 17 * flap, 18, 6, s * 0.9, 'rgba(220,245,255,.45)');
  }
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(-34, 0);
  ctx.strokeStyle = o.c1 || '#3a86ff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-34, 0);
  ctx.strokeStyle = o.c2 || '#14232b'; ctx.lineWidth = 6; ctx.setLineDash([5, 6]); ctx.stroke();
  ctx.setLineDash([]);
  circle(ctx, 22, -4, 5, o.c1 || '#3a86ff'); circle(ctx, 22, 4, 5, o.c1 || '#3a86ff');
  circle(ctx, 24, -4, 2, '#14232b'); circle(ctx, 24, 4, 2, '#14232b');
  ctx.restore();
}

export function drawRipple(ctx, o, t) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.size, o.size);
  for (let i = 0; i < o.rings; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 12 + i * 11, 7 + i * 6.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${0.75 - i * 0.18})`;
    ctx.lineWidth = 2.6; ctx.stroke();
  }
  circle(ctx, 0, 0, 3, 'rgba(255,255,255,.9)');
  ctx.restore();
}

export function drawSnail(ctx, o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot); ctx.scale(o.size, o.size);
  ellipse(ctx, 2, 10, 26, 8, 0, '#cdb4db');
  circle(ctx, -6, -4, 19, o.c1 || '#ffafcc');
  ctx.strokeStyle = 'rgba(120,40,80,.55)'; ctx.lineWidth = 2.4;
  for (const r of [14, 9, 4.5]) { ctx.beginPath(); ctx.arc(-6, -4, r, 0.4, Math.PI * 1.85); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(22, 4); ctx.quadraticCurveTo(30, -12, 34, -16);
  ctx.moveTo(16, 4); ctx.quadraticCurveTo(20, -12, 22, -18);
  ctx.strokeStyle = '#a984c7'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
  circle(ctx, 34, -17, 3.4, '#5a3d7a'); circle(ctx, 22, -19, 3.4, '#5a3d7a');
  ctx.restore();
}

export function drawBubbles(ctx, o) {
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.size, o.size);
  for (const [bx, by, br] of o.bubs) {
    circle(ctx, bx, by, br, 'rgba(230,250,255,.35)');
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.8; ctx.stroke();
    circle(ctx, bx - br * 0.35, by - br * 0.35, br * 0.28, 'rgba(255,255,255,.95)');
  }
  ctx.restore();
}

export function drawObject(ctx, o, pal, t) {
  switch (o.type) {
    case 'koi': return drawKoi(ctx, o, t);
    case 'lily': return drawLily(ctx, o, pal);
    case 'lotus': return drawLotus(ctx, o);
    case 'reeds': return drawReeds(ctx, o, pal);
    case 'stone': return drawStone(ctx, o, pal);
    case 'frog': return drawFrog(ctx, o);
    case 'turtle': return drawTurtle(ctx, o);
    case 'dragonfly': return drawDragonfly(ctx, o, t);
    case 'ripple': return drawRipple(ctx, o, t);
    case 'snail': return drawSnail(ctx, o);
    case 'bubbles': return drawBubbles(ctx, o);
  }
}
