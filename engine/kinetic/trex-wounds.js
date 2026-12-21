// Mythic ZZ+ T-Rex Organic YouTube-Safe Battle Scars (0% ~ 100%)
// Invariant #3:
//   - Realistic prehistoric scale scrapes, dusty-olive under-hide scuffs & muted russet battle scratches
//   - Multi-angled curved paths (NEVER parallel straight CSS lines!)
//   - Eyes, nostrils, and teeth 100% excluded on head cell
//   - YouTube-safe (zero arterial gore, dripping puddles, or graphic wounds — max 100% = weathered battle-scarred apex rex!)

import { clamp } from './trex-rig.js?v=20261221_092647_codex';

const { sin, cos, PI, hypot, floor } = Math;

function h01(n) {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
}

export function normalizeDamage(d) {
  if (!d) return { head: 0, neck: 0, torso: 0, tail: 0, legs: 0, seed: 1 };
  return {
    head:  clamp(Number(d.head)  || 0, 0, 100),
    neck:  clamp(Number(d.neck)  || 0, 0, 100),
    torso: clamp(Number(d.torso) || 0, 0, 100),
    tail:  clamp(Number(d.tail)  || 0, 0, 100),
    legs:  clamp(Number(d.legs)  || 0, 0, 100),
    seed:  Number(d.seed) || 1,
  };
}

// Single organic curved reptilian scale scrape (pale peeled scale edge + shadowed raw furrow + dusty scuff)
function drawScaleScar(c, x, y, len, ang, width, severity, seed) {
  const bend = (h01(seed + 3.1) - 0.5) * len * 0.42;
  const ca = cos(ang), sa = sin(ang);
  const nx = -sa, ny = ca;
  const x0 = x - ca * len * 0.5, y0 = y - sa * len * 0.5;
  const x1 = x + ca * len * 0.5, y1 = y + sa * len * 0.5;
  const cx = x + nx * bend,      cy = y + ny * bend;

  c.save();
  c.lineCap = 'round';
  // Pale chalky scraped-scale rim (looks like cracked keratin osteoderms!)
  c.strokeStyle = `rgba(198, 186, 148, ${(0.34 + severity * 0.36).toFixed(3)})`;
  c.lineWidth = width + 1.1;
  c.beginPath();
  c.moveTo(x0 + nx * 0.5, y0 + ny * 0.5);
  c.quadraticCurveTo(cx + nx * 0.5, cy + ny * 0.5, x1 + nx * 0.5, y1 + ny * 0.5);
  c.stroke();

  // Deep olive-umber bruised recess
  c.strokeStyle = `rgba(42, 30, 22, ${(0.52 + severity * 0.34).toFixed(3)})`;
  c.lineWidth = width * 0.92;
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo(cx, cy, x1, y1);
  c.stroke();

  // Muted russet-terracotta shallow scratch core (strictly YouTube-safe — never neon crimson!)
  if (severity > 0.25) {
    c.strokeStyle = `rgba(128, 60, 44, ${(0.28 + severity * 0.44).toFixed(3)})`;
    c.lineWidth = Math.max(0.75, width * 0.52);
    c.beginPath();
    c.moveTo(x0 + ca * len * 0.14, y0 + sa * len * 0.14);
    c.quadraticCurveTo(cx, cy, x1 - ca * len * 0.14, y1 - sa * len * 0.14);
    c.stroke();
  }
  c.restore();
}

function drawScuffPatch(c, x, y, rx, ry, ang, severity, seed) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.fillStyle = `rgba(176, 162, 126, ${(0.18 + severity * 0.26).toFixed(3)})`;
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, PI * 2); c.fill();
  c.fillStyle = `rgba(68, 52, 38, ${(0.24 + severity * 0.30).toFixed(3)})`;
  c.beginPath(); c.ellipse(rx * 0.12, ry * 0.1, rx * 0.62, ry * 0.58, 0.3, 0, PI * 2); c.fill();
  c.restore();
}

export function drawTrexTorsoWounds(c, rig, damage) {
  const d = normalizeDamage(damage);
  const seed = d.seed * 37.3;

  // 1) Torso & flank scars (ribcage + dorsal back + hip muscle)
  if (d.torso > 1) {
    const pct = d.torso / 100;
    const count = Math.max(1, Math.round(pct * 16));
    for (let i = 0; i < count; i++) {
      const s = seed + i * 19.7;
      const t = 0.08 + h01(s + 1) * 0.86;
      const bx = rig.pelvis[0] + (rig.chest[0] - rig.pelvis[0]) * t;
      const by = rig.pelvis[1] + (rig.chest[1] - rig.pelvis[1]) * t + (h01(s + 2) - 0.45) * 32;
      const ang = (h01(s + 4) - 0.5) * 2.5 + (i % 3 === 0 ? 0.85 : -0.65);
      const len = 5.5 + h01(s + 5) * (9.5 + pct * 7.5);
      if (i % 4 === 3) drawScuffPatch(c, bx, by, 4.5 + pct * 3.5, 2.8 + pct * 2.0, ang, pct, s);
      else drawScaleScar(c, bx, by, len, ang, 1.0 + h01(s + 6) * 0.9, pct, s);
    }
  }

  // 2) Thick muscular neck scars
  if (d.neck > 1) {
    const pct = d.neck / 100;
    const count = Math.max(1, Math.round(pct * 10));
    for (let i = 0; i < count; i++) {
      const s = seed + 300 + i * 23.1;
      const t = 0.12 + h01(s + 1) * 0.78;
      const bx = rig.chest[0] + (rig.headSocket[0] - rig.chest[0]) * t + (h01(s + 2) - 0.5) * 8;
      const by = rig.chest[1] + (rig.headSocket[1] - rig.chest[1]) * t + (h01(s + 3) - 0.42) * 20;
      const ang = (h01(s + 4) - 0.5) * 2.2 + 0.5;
      drawScaleScar(c, bx, by, 4.5 + h01(s + 5) * 8.0, ang, 0.9 + h01(s + 6) * 0.7, pct, s);
    }
  }

  // 3) Counter-balance 6-segment tail scars
  if (d.tail > 1) {
    const pct = d.tail / 100;
    const count = Math.max(1, Math.round(pct * 13));
    for (let i = 0; i < count; i++) {
      const s = seed + 600 + i * 17.9;
      const segIdx = Math.min(rig.tail.length - 2, Math.floor(h01(s + 1) * (rig.tail.length - 1)));
      const u = h01(s + 2);
      const a = rig.tail[segIdx], b = rig.tail[segIdx + 1];
      const thickness = (1 - segIdx / rig.tail.length) * 18 + 3;
      const bx = a[0] + (b[0] - a[0]) * u;
      const by = a[1] + (b[1] - a[1]) * u + (h01(s + 3) - 0.5) * thickness * 0.85;
      const ang = (h01(s + 4) - 0.5) * 2.4;
      drawScaleScar(c, bx, by, 4.0 + (1 - segIdx / 6) * 7.5, ang, 0.85 + h01(s + 5) * 0.65, pct, s);
    }
  }

  // 4) Muscular digitigrade hind-leg thigh & shin scars
  if (d.legs > 1) {
    const pct = d.legs / 100;
    const count = Math.max(1, Math.round(pct * 12));
    const leg = rig.nearLeg;
    for (let i = 0; i < count; i++) {
      const s = seed + 900 + i * 29.3;
      const onThigh = h01(s + 1) < 0.68;
      const p0 = onThigh ? leg.hip : leg.knee;
      const p1 = onThigh ? leg.knee : leg.hock;
      const u = 0.15 + h01(s + 2) * 0.72;
      const spread = onThigh ? 18 : 9;
      const bx = p0[0] + (p1[0] - p0[0]) * u + (h01(s + 3) - 0.5) * spread;
      const by = p0[1] + (p1[1] - p0[1]) * u + (h01(s + 4) - 0.5) * 7;
      const ang = (h01(s + 5) - 0.5) * 2.4;
      drawScaleScar(c, bx, by, 4.5 + h01(s + 6) * 7.5, ang, 0.9 + h01(s + 7) * 0.7, pct, s);
    }
  }
}

// Head-cell localized battle scars (strictly masked to head alpha, eyes/nostrils/teeth 100% excluded!)
export function drawTrexHeadCellWounds(hctx, expr, damage) {
  const d = normalizeDamage(damage);
  if (d.head <= 1) return;
  const pct = d.head / 100;
  const seed = d.seed * 53.7;
  const isFront = expr === 'front';

  // Safe anatomical scale zones on 192x168 head cell (avoids eye y=34..52, nostril, and tooth row!)
  const zones = isFront
    ? [
        { x: 96, y: 26, rx: 22, ry: 7 },  // forehead ridge
        { x: 96, y: 66, rx: 14, ry: 12 }, // nasal bridge
        { x: 64, y: 78, rx: 10, ry: 16 }, // left cheek
        { x: 128, y: 78, rx: 10, ry: 16 }, // right cheek
        { x: 96, y: 124, rx: 18, ry: 8 }, // chin
      ]
    : [
        { x: 54, y: 66, rx: 16, ry: 22 },  // jaw muscle / rear cheek
        { x: 108, y: 66, rx: 18, ry: 11 }, // mid snout bridge (below brow, above teeth!)
        { x: 62, y: 106, rx: 16, ry: 12 }, // lower mandible cheek
        { x: 40, y: 108, rx: 12, ry: 18 }, // upper neck throat scales
        { x: 98, y: 27, rx: 18, ry: 5 },   // dorsal snout crest
      ];

  hctx.save();
  hctx.globalCompositeOperation = 'source-atop';
  const count = Math.max(1, Math.round(pct * 12));
  for (let i = 0; i < count; i++) {
    const s = seed + i * 31.1;
    const z = zones[i % zones.length];
    const x = z.x + (h01(s + 1) * 2 - 1) * z.rx;
    const y = z.y + (h01(s + 2) * 2 - 1) * z.ry;
    const ang = (h01(s + 3) - 0.5) * 2.5;
    const len = 10 + h01(s + 4) * (14 + pct * 10);
    drawScaleScar(hctx, x, y, len, ang, 1.8 + h01(s + 5) * 1.4, pct, s);
  }
  hctx.restore();
}
