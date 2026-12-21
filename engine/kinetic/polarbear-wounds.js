// Polar Bear (XX Rank · 500 kg) YouTube-Safe Per-Zone Battle Scars & Ruffled Fur Abrasion Renderer
// Specifically calibrated for creamy ivory-white Polar Bear fur:
//   - Visible, unmistakable "heavily battle-worn" read at 100% via parted slate-grey underfur mats,
//     tangled frost-stained scruff scuffs & thin muted dusty-rose/terracotta shallow scratches (ZERO gore / ZERO bright dripping red!)
//   - 5 independent zones (head, neck, torso, frontLegs, hindLegs) + randomize seed!
//   - Eyes, black nose leather & mouth strictly EXCLUDED on all 7 head expressions!

import { clamp, mix } from './polarbear-rig.js?v=20261221_092647_codex';

const { sin, cos, PI, floor } = Math;

function hash(n) {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - floor(s);
}

export function normalizeDamage(damage) {
  if (!damage) return { head: 0, neck: 0, torso: 0, frontLegs: 0, hindLegs: 0, seed: 1 };
  const n = (v) => clamp((Number(v) || 0) / 100, 0, 1);
  return {
    head: n(damage.head),
    neck: n(damage.neck),
    torso: n(damage.torso),
    frontLegs: n(damage.frontLegs),
    hindLegs: n(damage.hindLegs),
    seed: Math.max(1, Number(damage.seed) || 1),
  };
}

// Irregular organic shallow scratch across white-ivory Arctic fur (exposes dark skin & parted grey underfur, YouTube-safe!)
function drawArcticFurScratch(c, cx, cy, len, ang, curv, maxW, alpha, seed) {
  if (alpha < 0.04 || len < 2.0) return;
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  const steps = 5;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = (t - 0.5) * len;
    const jitter = (hash(seed + i * 19.7) - 0.5) * 1.45;
    const bend = sin(t * PI) * curv + jitter;
    pts.push([cx + dx * s + nx * bend, cy + dy * s + ny * bend]);
  }

  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  // 1) Parted cool-slate ruffled fur edge (reads crisply against ivory fur!)
  c.strokeStyle = `rgba(92, 108, 124, ${(alpha * 0.62).toFixed(3)})`;
  c.lineWidth = Math.max(0.85, maxW * 1.35);
  c.beginPath();
  c.moveTo(pts[0][0] + nx * 0.45, pts[0][1] + ny * 0.45);
  for (let i = 1; i <= steps; i++) c.lineTo(pts[i][0] + nx * 0.45, pts[i][1] + ny * 0.45);
  c.stroke();

  // 2) Thin muted dried-russet / dusty-plum shallow abrasion core (clear injury without graphic crimson!)
  c.strokeStyle = `rgba(138, 72, 68, ${(alpha * 0.78).toFixed(3)})`;
  c.lineWidth = Math.max(0.60, maxW * 0.78);
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();

  // 3) Dark polar-bear black-skin crevice along center third (polar bears famously have dark charcoal skin beneath white fur!)
  c.strokeStyle = `rgba(38, 30, 34, ${(alpha * 0.76).toFixed(3)})`;
  c.lineWidth = Math.max(0.45, maxW * 0.38);
  c.beginPath();
  c.moveTo(pts[1][0], pts[1][1]);
  for (let i = 2; i < steps; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.restore();
}

// Scuffed/matted subtle fur abrasion along scratch direction (NEVER polka-dot blobs!)
function drawArcticFurScuff(c, cx, cy, rx, ry, ang, alpha, seed) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(cx, cy);
  c.rotate(ang);
  const g = c.createRadialGradient(0, 0, 0.3, 0, 0, Math.max(rx, ry));
  g.addColorStop(0.0, `rgba(132, 82, 78, ${(alpha * 0.24).toFixed(3)})`);
  g.addColorStop(0.55, `rgba(116, 130, 146, ${(alpha * 0.18).toFixed(3)})`);
  g.addColorStop(1.0, 'rgba(116, 130, 146, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, rx * 1.15, ry * 0.55, 0, 0, PI * 2);
  c.fill();
  c.restore();
}

function drawClawRakeCluster(c, cx, cy, baseLen, baseAng, count, spread, alpha, seed) {
  const nx = -sin(baseAng), ny = cos(baseAng);
  const curv = (hash(seed * 7 + 3) - 0.5) * baseLen * 0.18;
  for (let k = 0; k < count; k++) {
    const off = (k - (count - 1) * 0.5) * spread + (hash(seed + k * 17) - 0.5) * 1.1;
    const jx = (hash(seed + k * 19) - 0.5) * 2.4;
    const jy = (hash(seed + k * 23) - 0.5) * 2.4;
    const kLen = baseLen * (0.58 + hash(seed + k * 11) * 0.52);
    const kAng = baseAng + (hash(seed + k * 13) - 0.5) * 0.36;
    const w = 0.58 + hash(seed + k * 5) * 0.42;
    drawArcticFurScratch(c, cx + nx * off + jx, cy + ny * off + jy, kLen, kAng, curv, w, alpha * (0.78 + hash(seed + k * 31) * 0.22), seed + k * 41);
  }
}

export function drawPolarBearTorsoWounds(c, rig, P) {
  const dmg = normalizeDamage(rig.damage);
  const seed = dmg.seed;
  if (dmg.torso <= 0 && dmg.neck <= 0) return;

  if (dmg.torso > 0) {
    const t = dmg.torso;
    const spots = [
      [0.46, -12, 16,  0.46, 3, 0.08, 2.7, 'rake'],
      [0.18,   8, 13, -0.94, 2, 0.16, 2.5, 'rake'],
      [0.62,  -4, 14,  1.34, 2, 0.25, 2.6, 'rake'],
      [0.32, -20, 12, -0.20, 2, 0.34, 2.3, 'scuff'],
      [0.10, -10, 15,  0.98, 3, 0.44, 2.6, 'rake'],
      [0.54,  16, 12, -1.24, 2, 0.54, 2.2, 'scuff'],
      [0.36,   6, 14,  0.16, 3, 0.64, 2.5, 'rake'],
      [0.26,  -5, 11, -0.60, 2, 0.74, 2.1, 'scuff'],
      [0.68,  10, 13,  0.76, 3, 0.84, 2.4, 'rake'],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr, spr, kind] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.22, 0, 1);
      const jU = (hash(seed * 13 + i * 17) - 0.5) * 0.10;
      const jV = (hash(seed * 19 + i * 23) - 0.5) * 8.0;
      const pt = P(clamp(u0 + jU, 0.04, 0.78), clamp(v0 + jV, -26, 24));
      const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.95;
      if (kind === 'scuff') {
        drawArcticFurScuff(c, pt[0], pt[1], len0 * 0.64, len0 * 0.38, ang, a * 0.90, seed * 31 + i * 11);
        drawArcticFurScratch(c, pt[0], pt[1], len0 * 0.85, ang + 0.4, 0.7, 0.75, a * 0.78, seed * 37 + i * 13);
      } else {
        drawArcticFurScuff(c, pt[0], pt[1], len0 * 0.48, len0 * 0.30, ang, a * 0.56, seed * 29 + i * 7);
        drawClawRakeCluster(c, pt[0], pt[1], len0, ang, cnt, spr, a * 0.86, seed * 43 + i * 19);
      }
    }
  }

  if (dmg.neck > 0) {
    const t = dmg.neck;
    const spots = [
      [0.84, -9,  9.5,  0.42, 2, 0.08],
      [0.95,  4,  8.5, -0.78, 2, 0.28],
      [0.80,  8,  7.5,  1.15, 1, 0.50],
      [1.04, -5,  8.5, -0.28, 3, 0.72],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.26, 0, 1);
      const pt = P(u0 + (hash(seed * 11 + i * 13) - 0.5) * 0.05, v0 + (hash(seed * 17 + i * 19) - 0.5) * 4.5);
      drawArcticFurScuff(c, pt[0], pt[1], 6.0, 3.6, ang0, a * 0.82, seed * 41 + i);
      drawClawRakeCluster(c, pt[0], pt[1], len0, ang0 + (hash(seed + i * 7) - 0.5) * 0.75, cnt, 2.0, a * 0.84, seed * 61 + i);
    }
  }
}

export function drawPolarBearLegWounds(c, leg, rig, far) {
  const dmg = normalizeDamage(rig.damage);
  const t = leg.hind ? dmg.hindLegs : dmg.frontLegs;
  if (t <= 0) return;
  const seed = dmg.seed + (leg.hind ? 200 : 100) + (far ? 50 : 0);
  const alphaScale = far ? 0.50 : 0.88;
  const p0 = leg.root, p1 = leg.joint, p2 = leg.ankle;

  const marks = [
    [p0, p1, 0.44, 7.6,  0.35, 2, 0.10],
    [p0, p1, 0.72, 7.0, -0.82, 2, 0.34],
    [p1, p2, 0.44, 6.5,  0.94, 2, 0.58],
    [p1, p2, 0.72, 5.8, -0.45, 1, 0.78],
  ];
  for (let i = 0; i < marks.length; i++) {
    const [aPt, bPt, frac, len0, ang0, cnt, thr] = marks[i];
    if (t <= thr) continue;
    const a = clamp((t - thr) / 0.25, 0, 1) * alphaScale;
    const fJ = clamp(frac + (hash(seed + i * 17) - 0.5) * 0.14, 0.25, 0.84);
    const x = mix(aPt[0], bPt[0], fJ) + (hash(seed + i * 23) - 0.5) * 3.0;
    const y = mix(aPt[1], bPt[1], fJ) + (hash(seed + i * 29) - 0.5) * 3.0;
    const ang = ang0 + (hash(seed + i * 31) - 0.5) * 0.85;
    if (i % 2 === 0) {
      drawArcticFurScuff(c, x, y, len0 * 0.52, len0 * 0.34, ang, a * 0.65, seed + i * 37);
      drawClawRakeCluster(c, x, y, len0, ang, cnt, 1.9, a, seed + i * 41);
    } else {
      drawArcticFurScuff(c, x, y, len0 * 0.60, len0 * 0.38, ang, a * 0.84, seed + i * 47);
      drawArcticFurScratch(c, x, y, len0 * 0.78, ang + 0.3, 0.6, 0.72, a * 0.78, seed + i * 53);
    }
  }
}

export function drawPolarBearHeadCellWounds(c, expr, headAmt, seed = 1) {
  if (headAmt <= 0) return;
  const isFront = expr === 'front';
  // Strictly avoids eye sockets, black nose & mouth!
  const spots = isFront
    ? [
        [62,  84, 12,  0.52, 2, 0.10],
        [130, 84, 12, -0.58, 2, 0.26],
        [96,  36, 10,  0.18, 2, 0.44],
        [54,  58,  9, -0.85, 1, 0.62],
        [138, 58,  9,  0.85, 1, 0.78],
      ]
    : [
        [66,  86, 13,  0.48, 2, 0.08],
        [86,  36, 11, -0.32, 2, 0.24],
        [54,  68, 11,  1.12, 1, 0.40],
        [78, 108, 10, -0.68, 2, 0.56],
        [108, 36,  9,  0.74, 1, 0.72],
        [64, 118, 10,  0.22, 2, 0.84],
      ];

  for (let i = 0; i < spots.length; i++) {
    const [x0, y0, len0, ang0, cnt, thr] = spots[i];
    if (headAmt <= thr) continue;
    const a = clamp((headAmt - thr) / 0.24, 0, 1);
    const x = x0 + (hash(seed * 13 + i * 19) - 0.5) * 5.0;
    const y = y0 + (hash(seed * 17 + i * 23) - 0.5) * 4.5;
    const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.65;
    drawArcticFurScuff(c, x, y, len0 * 0.58, len0 * 0.36, ang, a * 0.78, seed * 31 + i);
    drawClawRakeCluster(c, x, y, len0, ang, cnt, 2.8, a * 0.84, seed * 43 + i);
  }
}
