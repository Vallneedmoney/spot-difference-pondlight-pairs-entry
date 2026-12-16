// Seeded pond layout + Miso's changes. The same seed always grows the same
// twin ponds; the right pond is a clone with N semantic mutations applied —
// a spot stolen, a lotus closed, a frog's crown pinched — never pixel noise.

import { PANEL, KOI_COLORS } from './pond-palettes-and-levels.js';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TYPES = [
  ['koi', 22], ['lily', 18], ['lotus', 10], ['reeds', 12], ['stone', 12],
  ['frog', 6], ['turtle', 5], ['dragonfly', 7], ['ripple', 8],
  ['snail', 5], ['bubbles', 7],
];
function pickType(r) {
  const total = TYPES.reduce((s, [, w]) => s + w, 0);
  let roll = r() * total;
  for (const [type, w] of TYPES) { roll -= w; if (roll <= 0) return type; }
  return 'koi';
}

function makeObject(r, type, x, y) {
  const o = {
    type, x, y,
    rot: r() * Math.PI * 2,
    size: 0.8 + r() * 0.45,
    phase: r() * Math.PI * 2,
    flip: false,
  };
  if (type === 'koi') {
    const [c1, c2] = KOI_COLORS[Math.floor(r() * KOI_COLORS.length)];
    o.c1 = c1; o.c2 = c2; o.spots = 1 + Math.floor(r() * 3);
  } else if (type === 'lily') {
    o.notch = 0.32 + r() * 0.3; o.size = 0.85 + r() * 0.6;
  } else if (type === 'lotus') {
    o.open = r() < 0.65; o.rot = 0;
    if (r() < 0.3) { o.c1 = '#fff3d6'; o.c2 = '#ffb347'; }
  } else if (type === 'reeds') {
    o.blades = 4 + Math.floor(r() * 4); o.cattails = r() < 0.6; o.rot = 0;
  } else if (type === 'stone') {
    o.pts = [];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, rad = 22 + r() * 12;
      o.pts.push([Math.cos(a) * rad, Math.sin(a) * rad * 0.78]);
    }
    o.moss = r() < 0.45;
  } else if (type === 'frog') {
    o.crown = r() < 0.4; o.rot = (r() - 0.5) * 0.7;
  } else if (type === 'turtle') {
    if (r() < 0.35) { o.c1 = '#7d5ba6'; o.c2 = '#a984c7'; }
  } else if (type === 'dragonfly') {
    const cols = [['#3a86ff', '#14232b'], ['#e84855', '#7d1f2d'], ['#8338ec', '#2b2d42'], ['#06d6a0', '#0b5a63']];
    [o.c1, o.c2] = cols[Math.floor(r() * cols.length)];
  } else if (type === 'ripple') {
    o.rings = 2 + Math.floor(r() * 3); o.rot = 0;
  } else if (type === 'snail') {
    o.c1 = ['#ffafcc', '#ffd166', '#a2d2ff', '#ffc8dd'][Math.floor(r() * 4)];
    o.rot = (r() - 0.5) * 1.2;
  } else if (type === 'bubbles') {
    o.bubs = [];
    const n = 3 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) o.bubs.push([(r() - 0.5) * 52, (r() - 0.5) * 40, 5 + r() * 9]);
    o.rot = 0;
  }
  return o;
}

// One mutation, described in plain words for the "what Miso did" recap.
function mutate(r, o) {
  // Only mutations the renderer actually shows for this creature — an
  // invisible difference is an unfair one.
  const options = ['vanish', 'resize', 'nudge'];
  if (!['ripple', 'bubbles', 'reeds'].includes(o.type)) options.push('recolor');
  if (['koi', 'turtle', 'dragonfly', 'frog', 'snail', 'stone', 'lily'].includes(o.type)) options.push('flip');
  if (o.type === 'koi') options.push('spot', 'spot');
  if (o.type === 'lotus') options.push('openclose', 'openclose');
  if (o.type === 'frog') options.push('crown');
  if (o.type === 'reeds') options.push('cattail', 'lean');
  if (o.type === 'stone') options.push('moss');
  if (o.type === 'ripple') options.push('rings');
  if (o.type === 'bubbles') options.push('bubcount');
  if (o.type === 'lily') options.push('notch');
  const kind = options[Math.floor(r() * options.length)];
  const name = { koi: 'koi', lily: 'lily pad', lotus: 'lotus', reeds: 'reeds', stone: 'stone', frog: 'frog', turtle: 'turtle', dragonfly: 'dragonfly', ripple: 'ripple', snail: 'snail', bubbles: 'bubbles' }[o.type];
  switch (kind) {
    case 'vanish': o.hidden = true; return `a ${name} vanished entirely`;
    case 'recolor': {
      const swap = { '#e84855': '#3a86ff', '#3a86ff': '#e84855', '#ffb347': '#8338ec', '#ffd166': '#06d6a0', '#ff8fb2': '#ffd166', '#57cc7a': '#f2a65a', '#4a7c59': '#7d5ba6', '#ffafcc': '#a2d2ff' };
      o.c1 = swap[o.c1] || '#e84855'; if (o.c2) o.c2 = swap[o.c2] || o.c2;
      return `a ${name} changed colour`;
    }
    case 'flip': o.flip = !o.flip; o.rot += Math.PI; return `a ${name} turned around`;
    case 'resize': o.size *= o.size > 1 ? 0.62 : 1.5; return `a ${name} ${o.size > 1 ? 'grew' : 'shrank'}`;
    case 'nudge':
      o.x = Math.max(52, Math.min(PANEL.w - 52, o.x + (r() < 0.5 ? -1 : 1) * (38 + r() * 24)));
      o.y = Math.max(52, Math.min(PANEL.h - 52, o.y + (r() - 0.5) * 40));
      return `a ${name} drifted sideways`;
    case 'spot': o.spots = o.spots > 1 ? o.spots - 1 : o.spots + 2; return `a koi ${o.spots > 2 ? 'gained' : 'lost'} a spot`;
    case 'openclose': o.open = !o.open; return `a lotus ${o.open ? 'opened' : 'closed'}`;
    case 'crown': o.crown = !o.crown; return o.crown ? 'a frog gained a crown' : 'the frog prince lost his crown';
    case 'cattail': o.cattails = !o.cattails; return `the reeds ${o.cattails ? 'grew' : 'lost'} their cattails`;
    case 'lean': o.lean = (o.lean || 0) + 30; return 'the reeds leaned over';
    case 'moss': o.moss = !o.moss; return `a stone ${o.moss ? 'grew moss' : 'lost its moss'}`;
    case 'rings': o.rings = o.rings >= 4 ? 2 : o.rings + 2; return 'a ripple gained rings';
    case 'bubcount': o.bubs = o.bubs.slice(0, Math.max(1, o.bubs.length - 3)); return 'bubbles popped';
    case 'notch': o.notch = o.notch > 0.45 ? 0.18 : 0.85; return 'a lily pad\u2019s notch widened';
    default: o.hidden = true; return `a ${name} vanished`;
  }
}

export function buildScene(level, seed) {
  const r = rng(seed);
  const objects = [];
  let guard = 0;
  while (objects.length < level.objects && guard++ < 4000) {
    const x = 58 + r() * (PANEL.w - 116);
    const y = 56 + r() * (PANEL.h - 112);
    if (objects.some((o) => Math.hypot(o.x - x, o.y - y) < 74)) continue;
    objects.push(makeObject(r, pickType(r), x, y));
  }
  // Shared decoration: pebbles, sparkles, caustic light — identical twins.
  const deco = { pebbles: [], sparkles: [], caustics: [] };
  for (let i = 0; i < 46; i++) deco.pebbles.push([r() * PANEL.w, r() * PANEL.h, 3 + r() * 8, r()]);
  for (let i = 0; i < 34; i++) deco.sparkles.push([r() * PANEL.w, r() * PANEL.h, 2 + r() * 4, r() * 6.28]);
  for (let i = 0; i < 16; i++) deco.caustics.push([r() * PANEL.w, r() * PANEL.h, 40 + r() * 90, r() * 6.28]);

  // Choose difference targets spread across the pond, not huddled together.
  const order = objects.map((_, i) => i).sort(() => r() - 0.5);
  const chosen = [];
  for (const i of order) {
    if (chosen.length >= level.diffs) break;
    const o = objects[i];
    if (chosen.some((j) => Math.hypot(objects[j].x - o.x, objects[j].y - o.y) < 96)) continue;
    chosen.push(i);
  }
  for (const i of order) { // top up if the spread rule starved us
    if (chosen.length >= level.diffs) break;
    if (!chosen.includes(i)) chosen.push(i);
  }

  const right = JSON.parse(JSON.stringify(objects));
  const diffs = chosen.map((i) => {
    const label = mutate(r, right[i]);
    // Marker sits midway so a nudged creature is findable from either pond.
    return {
      index: i, label, found: false,
      x: (objects[i].x + right[i].x) / 2,
      y: (objects[i].y + right[i].y) / 2,
      lx: objects[i].x, ly: objects[i].y, rx: right[i].x, ry: right[i].y,
      r: 46,
    };
  });
  return { left: objects, right, diffs, deco };
}
