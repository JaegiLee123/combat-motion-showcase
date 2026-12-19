// African Male Lion (X+ Rank · 220 kg) Realistic Organic Per-Zone Battle Damage Renderer (YouTube-Safe!)
// Strictly enforces Invariant #3:
//   - Multi-directional curved tapered claw rakes (-65°..+118°), ruffled parted sandy-gold fur scuffs, canine punctures
//   - Seed randomization (`상처 위치 섞기`)
//   - Eyes, nose, mouth & teeth strictly EXCLUDED per expression (exact measured lion-heads.png coords!)

import { clamp, mix } from './lion-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, hypot, floor, abs } = Math;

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

  // 1) Delicate hairline parted golden fur rim (subtle — ZERO chunky banana/comma blobs!)
  c.save();
  c.strokeStyle = `rgba(244, 212, 152, ${(alpha * 0.36).toFixed(3)})`;
  c.lineWidth = Math.max(0.6, maxW * 0.75);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(midPts[0][0] + nx * 0.55, midPts[0][1] + ny * 0.55);
  for (let i = 1; i <= steps; i++) c.lineTo(midPts[i][0] + nx * 0.55, midPts[i][1] + ny * 0.55);
  c.stroke();

  // 2) Sleek tapered wild-lion dry abrasion groove (YouTube-safe muted russet-umber)
  const left = [], right = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const w = maxW * 0.72 * (0.12 + 0.88 * sin(t * PI)) * (0.85 + hash(seed + i * 29) * 0.25);
    left.push([midPts[i][0] + nx * w, midPts[i][1] + ny * w]);
    right.push([midPts[i][0] - nx * w, midPts[i][1] - ny * w]);
  }
  c.beginPath();
  c.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(left[i][0], left[i][1]);
  for (let i = steps; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
  c.closePath();
  c.fillStyle = `rgba(116, 54, 32, ${(alpha * 0.78).toFixed(3)})`;
  c.fill();

  // 3) Crisp shadowed hairline crease core inside the scratch
  c.strokeStyle = `rgba(48, 22, 14, ${(alpha * 0.72).toFixed(3)})`;
  c.lineWidth = Math.max(0.55, maxW * 0.36);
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
    const jx = (hash(seed + k * 19) - 0.5) * 2.2;
    const jy = (hash(seed + k * 23) - 0.5) * 2.2;
    const kLen = baseLen * (0.72 + hash(seed + k * 11) * 0.36);
    const kAng = baseAng + (hash(seed + k * 13) - 0.5) * 0.22;
    drawCurvedClawScratch(c, cx + nx * off + jx, cy + ny * off + jy, kLen, kAng, curv, 0.85 + hash(seed + k * 5) * 0.55, alpha * (0.80 + hash(seed + k * 31) * 0.20), seed + k * 41);
  }
}

function drawRuffledFurScuff(c, cx, cy, rx, ry, ang, alpha, seed) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(cx, cy);
  c.rotate(ang);
  const g = c.createRadialGradient(0, 0, 0.5, 0, 0, Math.max(rx, ry));
  g.addColorStop(0.0, `rgba(92, 48, 30, ${(alpha * 0.50).toFixed(3)})`);
  g.addColorStop(0.6, `rgba(116, 68, 42, ${(alpha * 0.28).toFixed(3)})`);
  g.addColorStop(1.0, 'rgba(92, 48, 30, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, PI * 2);
  c.fill();

  c.lineCap = 'round';
  // Subtle muted russet-umber hair-scuff micro-ticks (ZERO bright cream feather scales!)
  const tufts = 4 + floor(hash(seed * 13) * 4);
  for (let i = 0; i < tufts; i++) {
    const a = hash(seed + i * 19) * PI * 2;
    const d = hash(seed + i * 29) * 0.65;
    const tx = cos(a) * rx * d;
    const ty = sin(a) * ry * d;
    const fa = (hash(seed + i * 7) - 0.5) * 2.4;
    const fl = 1.4 + hash(seed + i * 11) * 1.8;
    c.strokeStyle = i % 2 === 0
      ? `rgba(116, 56, 34, ${(alpha * 0.55).toFixed(3)})`
      : `rgba(54, 28, 18, ${(alpha * 0.58).toFixed(3)})`;
    c.lineWidth = 0.75;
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
  for (const s of [-2.8, 2.8]) {
    const px = cx + dx * s + (hash(seed + s) - 0.5) * 1.2;
    const py = cy + dy * s + (hash(seed + s * 3) - 0.5) * 1.2;
    c.fillStyle = `rgba(120, 56, 36, ${(alpha * 0.68).toFixed(3)})`;
    c.beginPath(); c.arc(px, py, 1.8, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(42, 18, 14, ${(alpha * 0.88).toFixed(3)})`;
    c.beginPath(); c.arc(px, py, 0.95, 0, PI * 2); c.fill();
  }
}

export function drawLionTorsoWounds(c, rig, P) {
  const dmg = normalizeDamage(rig.damage);
  const seed = dmg.seed;
  if (dmg.torso <= 0 && dmg.neck <= 0) return;

  if (dmg.torso > 0) {
    const t = dmg.torso;
    const spots = [
      [0.44, -6,  16,  0.52, 3, 0.08, 2.8],
      [0.24,  4,  13, -0.78, 2, 0.18, 2.7],
      [0.56,  2,  14,  1.28, 3, 0.30, 2.6],
      [0.34, -12, 12, -0.25, 2, 0.42, 2.5],
      [0.14, -7,  13,  0.94, 3, 0.54, 2.7],
      [0.50,  8,  11, -1.12, 2, 0.66, 2.5],
      [0.38,  7,  12,  0.18, 3, 0.78, 2.5],
      [0.28, -1,  14, -0.48, 2, 0.88, 2.6],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr, spr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.24, 0, 1);
      const jU = (hash(seed * 13 + i * 17) - 0.5) * 0.09;
      const jV = (hash(seed * 19 + i * 23) - 0.5) * 6.0;
      const pt = P(clamp(u0 + jU, 0.06, 0.68), clamp(v0 + jV, -18, 14));
      const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.75;
      if (i % 3 === 1) {
        drawRuffledFurScuff(c, pt[0], pt[1], len0 * 0.62, len0 * 0.38, ang, a * 0.85, seed * 31 + i * 11);
        drawCurvedClawScratch(c, pt[0], pt[1], len0 * 0.9, ang + 0.4, 1.8, 0.95, a * 0.72, seed * 37 + i * 13);
      } else {
        drawClawRakeCluster(c, pt[0], pt[1], len0, ang, cnt, spr, a * 0.82, seed * 43 + i * 19);
      }
      if (t > 0.55 && i % 4 === 0) {
        drawCaninePuncture(c, pt[0] + 4, pt[1] + 3, ang + 0.8, (t - 0.50) * 1.4, seed * 53 + i);
      }
    }
  }

  // Neck & Mane battle scuffs (strictly over shoulder/mane edge)
  if (dmg.neck > 0) {
    const t = dmg.neck;
    const spots = [
      [0.74, -10, 11,  0.42, 3, 0.08],
      [0.82,  4,  10, -0.68, 2, 0.28],
      [0.70,  8,   9,  1.10, 2, 0.50],
      [0.86, -8,  10, -0.22, 3, 0.72],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.26, 0, 1);
      const pt = P(u0 + (hash(seed * 11 + i * 13) - 0.5) * 0.05, v0 + (hash(seed * 17 + i * 19) - 0.5) * 5.0);
      drawRuffledFurScuff(c, pt[0], pt[1], 7.0, 4.4, ang0, a * 0.82, seed * 41 + i);
      drawClawRakeCluster(c, pt[0], pt[1], len0, ang0 + (hash(seed + i * 7) - 0.5) * 0.6, cnt, 2.5, a * 0.76, seed * 61 + i);
    }
  }
}

export function drawLionLegWounds(c, leg, rig, far) {
  const dmg = normalizeDamage(rig.damage);
  const t = leg.hind ? dmg.hindLegs : dmg.frontLegs;
  if (t <= 0) return;
  const seed = dmg.seed + (leg.hind ? 200 : 100) + (far ? 50 : 0);
  const alphaScale = far ? 0.55 : 0.88;
  const p0 = leg.root, p1 = leg.joint, p2 = leg.hock || leg.ankle;

  const marks = [
    [p0, p1, 0.42, 9.0,  0.35, 2, 0.10],
    [p0, p1, 0.72, 8.0, -0.78, 3, 0.34],
    [p1, p2, 0.44, 7.5,  0.88, 2, 0.58],
    [p1, p2, 0.72, 6.8, -0.40, 2, 0.78],
  ];
  for (let i = 0; i < marks.length; i++) {
    const [aPt, bPt, frac, len0, ang0, cnt, thr] = marks[i];
    if (t <= thr) continue;
    const a = clamp((t - thr) / 0.25, 0, 1) * alphaScale;
    const fJ = clamp(frac + (hash(seed + i * 17) - 0.5) * 0.14, 0.25, 0.84);
    const x = mix(aPt[0], bPt[0], fJ) + (hash(seed + i * 23) - 0.5) * 3.5;
    const y = mix(aPt[1], bPt[1], fJ) + (hash(seed + i * 29) - 0.5) * 3.5;
    const ang = ang0 + (hash(seed + i * 31) - 0.5) * 0.7;
    if (i % 2 === 0) drawClawRakeCluster(c, x, y, len0, ang, cnt, 2.2, a, seed + i * 41);
    else drawRuffledFurScuff(c, x, y, len0 * 0.6, len0 * 0.36, ang, a * 0.85, seed + i * 47);
  }
}

// Per-expression head wounds in native 192x168 lion-heads.png space (eyes, nose & mouth strictly EXCLUDED!)
export function drawLionHeadCellWounds(c, expr, headAmt, seed = 1) {
  if (headAmt <= 0) return;
  const isFront = expr === 'front';
  const spots = isFront
    ? [
        [66,  84, 15,  0.52, 3, 0.10], // left cheek (safely below eye 72,64!)
        [126, 84, 15, -0.58, 3, 0.26], // right cheek
        [96,  44, 13,  0.18, 2, 0.44], // forehead bridge (safely above eyes!)
        [60,  52, 12, -0.85, 2, 0.62], // left brow/temple mane edge
        [132, 52, 12,  0.85, 2, 0.78], // right brow/temple mane edge
      ]
    : [
        [76,  86, 16,  0.48, 3, 0.08], // muscular near cheek below eye (eye at 100,65!)
        [92,  44, 14, -0.32, 2, 0.24], // upper brow ridge above eye
        [68,  66, 14,  1.12, 2, 0.40], // temple / cheek mane border
        [86, 102, 13, -0.68, 3, 0.56], // lower jaw / whisker pad rear
        [114, 48, 12,  0.74, 2, 0.72], // upper muzzle bridge above eyes
        [74, 118, 12,  0.22, 2, 0.84], // lower throat ruff edge
      ];

  for (let i = 0; i < spots.length; i++) {
    const [x0, y0, len0, ang0, cnt, thr] = spots[i];
    if (headAmt <= thr) continue;
    const a = clamp((headAmt - thr) / 0.24, 0, 1);
    const x = x0 + (hash(seed * 13 + i * 19) - 0.5) * 6.0;
    const y = y0 + (hash(seed * 17 + i * 23) - 0.5) * 5.0;
    const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.55;
    if (i % 3 === 2) {
      drawRuffledFurScuff(c, x, y, len0 * 0.68, len0 * 0.42, ang, a * 0.84, seed * 31 + i);
      drawCurvedClawScratch(c, x, y, len0 * 0.9, ang + 0.3, 2.2, 1.5, a * 0.78, seed * 37 + i);
    } else {
      drawClawRakeCluster(c, x, y, len0, ang, cnt, 3.6, a * 0.85, seed * 43 + i);
    }
  }
}
