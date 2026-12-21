// African Spotted Hyena (S+ Rank · 72 kg) Realistic Organic Per-Zone Battle Damage Renderer (YouTube-Safe!)
// Enforces Invariant #3 & #17:
//   - Multi-directional curved tapered claw rakes, parted sandy-ochre fur scuffs, canine punctures
//   - Seed randomization (`상처 위치 섞기`)
//   - Eyes, wet black muzzle, mouth & teeth strictly EXCLUDED per expression (exact measured hyena-heads.png coords!)

import { clamp, mix } from './hyena-rig.js?v=20261221_092647_codex';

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

function drawCurvedClawScratch(c, cx, cy, len, ang, curv, maxW, alpha, seed) {
  if (alpha < 0.04 || len < 2.2) return;
  const dx = cos(ang), dy = sin(ang);
  const nx = -dy, ny = dx;
  const steps = 6;
  const midPts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = (t - 0.5) * len;
    const bend = sin(t * PI) * curv + (hash(seed + i * 17) - 0.5) * 0.7;
    midPts.push([cx + dx * s + nx * bend, cy + dy * s + ny * bend]);
  }

  c.save();
  // Subtle parted sandy-ochre fur edge
  c.strokeStyle = `rgba(228, 198, 152, ${(alpha * 0.34).toFixed(3)})`;
  c.lineWidth = Math.max(0.6, maxW * 0.72);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(midPts[0][0] + nx * 0.55, midPts[0][1] + ny * 0.55);
  for (let i = 1; i <= steps; i++) c.lineTo(midPts[i][0] + nx * 0.55, midPts[i][1] + ny * 0.55);
  c.stroke();

  // Muted russet-umber dry abrasion groove (YouTube-safe, ZERO bright red gore!)
  const left = [], right = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const w = maxW * 0.70 * (0.12 + 0.88 * sin(t * PI)) * (0.85 + hash(seed + i * 29) * 0.25);
    left.push([midPts[i][0] + nx * w, midPts[i][1] + ny * w]);
    right.push([midPts[i][0] - nx * w, midPts[i][1] - ny * w]);
  }
  c.beginPath();
  c.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(left[i][0], left[i][1]);
  for (let i = steps; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
  c.closePath();
  c.fillStyle = `rgba(110, 50, 32, ${(alpha * 0.78).toFixed(3)})`;
  c.fill();

  c.strokeStyle = `rgba(44, 20, 14, ${(alpha * 0.72).toFixed(3)})`;
  c.lineWidth = Math.max(0.55, maxW * 0.35);
  c.beginPath();
  c.moveTo(midPts[1][0], midPts[1][1]);
  for (let i = 2; i < steps; i++) c.lineTo(midPts[i][0], midPts[i][1]);
  c.stroke();
  c.restore();
}

function drawClawRakeCluster(c, cx, cy, baseLen, baseAng, count, spread, alpha, seed) {
  const nx = -sin(baseAng), ny = cos(baseAng);
  const curv = (hash(seed * 7 + 3) - 0.5) * baseLen * 0.38;
  for (let k = 0; k < count; k++) {
    const off = (k - (count - 1) * 0.5) * spread;
    const jx = (hash(seed + k * 19) - 0.5) * 2.0;
    const jy = (hash(seed + k * 23) - 0.5) * 2.0;
    const kLen = baseLen * (0.72 + hash(seed + k * 11) * 0.36);
    const kAng = baseAng + (hash(seed + k * 13) - 0.5) * 0.24;
    drawCurvedClawScratch(c, cx + nx * off + jx, cy + ny * off + jy, kLen, kAng, curv, 0.80 + hash(seed + k * 5) * 0.50, alpha * (0.80 + hash(seed + k * 31) * 0.20), seed + k * 41);
  }
}

function drawRuffledFurScuff(c, cx, cy, rx, ry, ang, alpha, seed) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(cx, cy);
  c.rotate(ang);
  const g = c.createRadialGradient(0, 0, 0.5, 0, 0, Math.max(rx, ry));
  g.addColorStop(0.0, `rgba(88, 44, 28, ${(alpha * 0.48).toFixed(3)})`);
  g.addColorStop(0.6, `rgba(112, 62, 38, ${(alpha * 0.26).toFixed(3)})`);
  g.addColorStop(1.0, 'rgba(88, 44, 28, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, PI * 2);
  c.fill();

  c.lineCap = 'round';
  const tufts = 4 + floor(hash(seed * 13) * 4);
  for (let i = 0; i < tufts; i++) {
    const a = hash(seed + i * 19) * PI * 2;
    const d = hash(seed + i * 29) * 0.65;
    const tx = cos(a) * rx * d;
    const ty = sin(a) * ry * d;
    const fa = (hash(seed + i * 7) - 0.5) * 2.4;
    const fl = 1.4 + hash(seed + i * 11) * 1.7;
    c.strokeStyle = i % 2 === 0
      ? `rgba(112, 54, 34, ${(alpha * 0.54).toFixed(3)})`
      : `rgba(48, 24, 16, ${(alpha * 0.56).toFixed(3)})`;
    c.lineWidth = 0.72;
    c.beginPath();
    c.moveTo(tx, ty);
    c.lineTo(tx + cos(fa) * fl, ty + sin(fa) * fl);
    c.stroke();
  }
  c.restore();
}

function drawCaninePuncture(c, cx, cy, ang, alpha, seed) {
  if (alpha < 0.05) return;
  const dx = cos(ang), dy = sin(ang);
  for (const s of [-2.6, 2.6]) {
    const px = cx + dx * s + (hash(seed + s) - 0.5) * 1.1;
    const py = cy + dy * s + (hash(seed + s * 3) - 0.5) * 1.1;
    c.fillStyle = `rgba(114, 52, 34, ${(alpha * 0.66).toFixed(3)})`;
    c.beginPath(); c.arc(px, py, 1.7, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(38, 16, 12, ${(alpha * 0.88).toFixed(3)})`;
    c.beginPath(); c.arc(px, py, 0.9, 0, PI * 2); c.fill();
  }
}

export function drawHyenaTorsoWounds(c, rig, P) {
  const dmg = normalizeDamage(rig.damage);
  const seed = dmg.seed;
  if (dmg.torso <= 0 && dmg.neck <= 0) return;

  if (dmg.torso > 0) {
    const t = dmg.torso;
    const spots = [
      [0.46, -5,  14,  0.54, 3, 0.08, 2.6],
      [0.24,  3,  12, -0.82, 2, 0.18, 2.5],
      [0.58,  2,  13,  1.24, 3, 0.30, 2.5],
      [0.34, -10, 11, -0.26, 2, 0.42, 2.4],
      [0.15, -5,  12,  0.96, 3, 0.54, 2.5],
      [0.52,  7,  10, -1.14, 2, 0.66, 2.4],
      [0.38,  6,  11,  0.18, 3, 0.78, 2.4],
      [0.28, -1,  12, -0.48, 2, 0.88, 2.5],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr, spr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.24, 0, 1);
      const jU = (hash(seed * 13 + i * 17) - 0.5) * 0.08;
      const jV = (hash(seed * 19 + i * 23) - 0.5) * 5.0;
      const pt = P(clamp(u0 + jU, 0.06, 0.68), clamp(v0 + jV, -16, 12));
      const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.72;
      if (i % 3 === 1) {
        drawRuffledFurScuff(c, pt[0], pt[1], len0 * 0.60, len0 * 0.36, ang, a * 0.85, seed * 31 + i * 11);
        drawCurvedClawScratch(c, pt[0], pt[1], len0 * 0.88, ang + 0.4, 1.6, 0.90, a * 0.72, seed * 37 + i * 13);
      } else {
        drawClawRakeCluster(c, pt[0], pt[1], len0, ang, cnt, spr, a * 0.82, seed * 43 + i * 19);
      }
      if (t > 0.55 && i % 4 === 0) {
        drawCaninePuncture(c, pt[0] + 3.5, pt[1] + 2.5, ang + 0.8, (t - 0.50) * 1.4, seed * 53 + i);
      }
    }
  }

  // Thick Bull-Neck & Dorsal Mane battle scuffs
  if (dmg.neck > 0) {
    const t = dmg.neck;
    const spots = [
      [0.74, -8,  11,  0.40, 3, 0.08],
      [0.84,  4,  10, -0.66, 2, 0.28],
      [0.70,  7,   9,  1.08, 2, 0.50],
      [0.88, -6,  10, -0.24, 3, 0.72],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.26, 0, 1);
      const pt = P(u0 + (hash(seed * 11 + i * 13) - 0.5) * 0.05, v0 + (hash(seed * 17 + i * 19) - 0.5) * 4.5);
      drawRuffledFurScuff(c, pt[0], pt[1], 6.8, 4.2, ang0, a * 0.82, seed * 41 + i);
      drawClawRakeCluster(c, pt[0], pt[1], len0, ang0 + (hash(seed + i * 7) - 0.5) * 0.6, cnt, 2.4, a * 0.76, seed * 61 + i);
    }
  }
}

export function drawHyenaLegWounds(c, leg, rig, far) {
  const dmg = normalizeDamage(rig.damage);
  const t = leg.hind ? dmg.hindLegs : dmg.frontLegs;
  if (t <= 0) return;
  const seed = dmg.seed + (leg.hind ? 200 : 100) + (far ? 50 : 0);
  const alphaScale = far ? 0.54 : 0.86;
  const p0 = leg.root, p1 = leg.joint, p2 = leg.hock || leg.ankle;

  const marks = [
    [p0, p1, 0.42, 8.2,  0.35, 2, 0.10],
    [p0, p1, 0.72, 7.4, -0.78, 3, 0.34],
    [p1, p2, 0.44, 6.8,  0.88, 2, 0.58],
    [p1, p2, 0.72, 6.2, -0.40, 2, 0.78],
  ];
  for (let i = 0; i < marks.length; i++) {
    const [aPt, bPt, frac, len0, ang0, cnt, thr] = marks[i];
    if (t <= thr) continue;
    const a = clamp((t - thr) / 0.25, 0, 1) * alphaScale;
    const fJ = clamp(frac + (hash(seed + i * 17) - 0.5) * 0.14, 0.25, 0.84);
    const x = mix(aPt[0], bPt[0], fJ) + (hash(seed + i * 23) - 0.5) * 3.0;
    const y = mix(aPt[1], bPt[1], fJ) + (hash(seed + i * 29) - 0.5) * 3.0;
    const ang = ang0 + (hash(seed + i * 31) - 0.5) * 0.7;
    if (i % 2 === 0) drawClawRakeCluster(c, x, y, len0, ang, cnt, 2.0, a, seed + i * 41);
    else drawRuffledFurScuff(c, x, y, len0 * 0.58, len0 * 0.34, ang, a * 0.84, seed + i * 47);
  }
}

// Per-expression facial safe-zone wounds strictly avoiding eyes (x~95..156, y~64..84), wet black muzzle & teeth!
export function drawHyenaHeadCellWounds(c, expr, headPct, seed = 1) {
  if (headPct <= 0.02) return;
  const isFront = expr === 'front';
  // Strictly cheek, forehead dome above brows, lower jaw hinge & ear rim (ZERO overlap with eyes/nose/mouth!)
  const zones = isFront
    ? [
        [62,  94, 15,  0.58, 2, 0.08], // left cheek
        [130, 94, 15, -0.58, 2, 0.20], // right cheek
        [96,  46, 16,  0.22, 3, 0.36], // upper forehead crest
        [52,  66, 12,  1.10, 2, 0.54], // left temple
        [140, 66, 12, -1.10, 2, 0.72], // right temple
      ]
    : [
        [72, 102, 18,  0.62, 3, 0.08], // muscular lower cheek behind mouth
        [98,  44, 16, -0.34, 2, 0.22], // broad forehead dome above eye
        [56,  82, 15,  1.05, 2, 0.38], // ear-base / upper neck cheek
        [82, 122, 14, -0.55, 2, 0.56], // heavy jaw angle below cheek
        [64,  58, 13,  0.30, 2, 0.74], // temple behind ear
      ];

  for (let i = 0; i < zones.length; i++) {
    const [zx, zy, len0, ang0, cnt, thr] = zones[i];
    if (headPct <= thr) continue;
    const a = clamp((headPct - thr) / 0.25, 0, 1);
    const jx = (hash(seed * 23 + i * 11) - 0.5) * 6.0;
    const jy = (hash(seed * 29 + i * 17) - 0.5) * 5.0;
    const ang = ang0 + (hash(seed * 13 + i * 7) - 0.5) * 0.55;
    if (i % 2 === 0) {
      drawClawRakeCluster(c, zx + jx, zy + jy, len0, ang, cnt, 3.2, a * 0.82, seed * 71 + i * 19);
    } else {
      drawRuffledFurScuff(c, zx + jx, zy + jy, len0 * 0.55, len0 * 0.36, ang, a * 0.76, seed * 83 + i * 23);
      drawCurvedClawScratch(c, zx + jx, zy + jy, len0 * 0.85, ang + 0.35, 2.2, 1.35, a * 0.72, seed * 97 + i * 31);
    }
  }
}
