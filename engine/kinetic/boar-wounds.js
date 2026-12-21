// Giant Eurasian Wild Boar (X Rank · 250 kg) Organic Per-Zone Battle Damage Renderer (YouTube-Safe!)
// Enforces Invariants #3 & #17:
//   - Multi-directional curved tapered tusk/claw slashes, parted coarse bristle scuffs, puncture marks
//   - Seed randomization (`상처 위치 섞기`)
//   - Eyes (y~62..80), wet rooting snout disc, ivory tusks & mouth strictly EXCLUDED per expression!

import { clamp, mix } from './boar-rig.js?v=20261221_092647_codex';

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

function drawCurvedSlash(c, cx, cy, len, ang, curv, maxW, alpha, seed) {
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
  // Parted russet-silver bristle edge highlighting scar cleanly against dark charcoal hide
  c.strokeStyle = `rgba(176, 144, 114, ${(alpha * 0.42).toFixed(3)})`;
  c.lineWidth = Math.max(0.65, maxW * 0.76);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(midPts[0][0] + nx * 0.60, midPts[0][1] + ny * 0.60);
  for (let i = 1; i <= steps; i++) c.lineTo(midPts[i][0] + nx * 0.60, midPts[i][1] + ny * 0.60);
  c.stroke();

  // Muted dusty-crimson/russet hide graze (YouTube-safe — ZERO bright neon gore!)
  const left = [], right = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const w = maxW * 0.72 * (0.14 + 0.86 * sin(t * PI)) * (0.85 + hash(seed + i * 29) * 0.25);
    left.push([midPts[i][0] + nx * w, midPts[i][1] + ny * w]);
    right.push([midPts[i][0] - nx * w, midPts[i][1] - ny * w]);
  }
  c.beginPath();
  c.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(left[i][0], left[i][1]);
  for (let i = steps; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
  c.closePath();
  c.fillStyle = `rgba(124, 58, 42, ${(alpha * 0.82).toFixed(3)})`;
  c.fill();

  c.strokeStyle = `rgba(38, 16, 12, ${(alpha * 0.78).toFixed(3)})`;
  c.lineWidth = Math.max(0.55, maxW * 0.36);
  c.beginPath();
  c.moveTo(midPts[1][0], midPts[1][1]);
  for (let i = 2; i < steps; i++) c.lineTo(midPts[i][0], midPts[i][1]);
  c.stroke();
  c.restore();
}

function drawSlashCluster(c, cx, cy, baseLen, baseAng, count, spread, alpha, seed) {
  const nx = -sin(baseAng), ny = cos(baseAng);
  const curv = (hash(seed * 7 + 3) - 0.5) * baseLen * 0.36;
  for (let k = 0; k < count; k++) {
    const off = (k - (count - 1) * 0.5) * spread;
    const jx = (hash(seed + k * 19) - 0.5) * 2.0;
    const jy = (hash(seed + k * 23) - 0.5) * 2.0;
    const kLen = baseLen * (0.72 + hash(seed + k * 11) * 0.36);
    const kAng = baseAng + (hash(seed + k * 13) - 0.5) * 0.26;
    drawCurvedSlash(c, cx + nx * off + jx, cy + ny * off + jy, kLen, kAng, curv, 0.85 + hash(seed + k * 5) * 0.50, alpha * (0.80 + hash(seed + k * 31) * 0.20), seed + k * 41);
  }
}

function drawBristleScuff(c, cx, cy, rx, ry, ang, alpha, seed) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(cx, cy);
  c.rotate(ang);
  const g = c.createRadialGradient(0, 0, 0.5, 0, 0, Math.max(rx, ry));
  g.addColorStop(0.0, `rgba(116, 56, 38, ${(alpha * 0.52).toFixed(3)})`);
  g.addColorStop(0.6, `rgba(136, 86, 62, ${(alpha * 0.28).toFixed(3)})`);
  g.addColorStop(1.0, 'rgba(116, 56, 38, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, PI * 2);
  c.fill();

  c.lineCap = 'round';
  const tufts = 5 + floor(hash(seed * 13) * 4);
  for (let i = 0; i < tufts; i++) {
    const a = hash(seed + i * 19) * PI * 2;
    const d = hash(seed + i * 29) * 0.65;
    const tx = cos(a) * rx * d;
    const ty = sin(a) * ry * d;
    const fa = (hash(seed + i * 7) - 0.5) * 2.4;
    const fl = 1.6 + hash(seed + i * 11) * 1.9;
    c.strokeStyle = i % 2 === 0
      ? `rgba(166, 134, 102, ${(alpha * 0.56).toFixed(3)})`
      : `rgba(42, 20, 14, ${(alpha * 0.60).toFixed(3)})`;
    c.lineWidth = 0.78;
    c.beginPath();
    c.moveTo(tx, ty);
    c.lineTo(tx + cos(fa) * fl, ty + sin(fa) * fl);
    c.stroke();
  }
  c.restore();
}

function drawTuskPuncture(c, cx, cy, ang, alpha, seed) {
  if (alpha < 0.05) return;
  const dx = cos(ang), dy = sin(ang);
  for (const s of [-2.8, 2.8]) {
    const px = cx + dx * s + (hash(seed + s) - 0.5) * 1.1;
    const py = cy + dy * s + (hash(seed + s * 3) - 0.5) * 1.1;
    c.fillStyle = `rgba(132, 62, 42, ${(alpha * 0.72).toFixed(3)})`;
    c.beginPath(); c.arc(px, py, 1.8, 0, PI * 2); c.fill();
    c.fillStyle = `rgba(34, 14, 10, ${(alpha * 0.90).toFixed(3)})`;
    c.beginPath(); c.arc(px, py, 0.95, 0, PI * 2); c.fill();
  }
}

export function drawBoarTorsoWounds(c, rig, P) {
  const dmg = normalizeDamage(rig.damage);
  const seed = dmg.seed;
  if (dmg.torso <= 0 && dmg.neck <= 0) return;

  if (dmg.torso > 0) {
    const t = dmg.torso;
    const spots = [
      [0.48, -6,  15,  0.52, 3, 0.08, 2.7],
      [0.24,  4,  13, -0.78, 2, 0.18, 2.6],
      [0.62,  3,  14,  1.22, 3, 0.30, 2.6],
      [0.34, -12, 12, -0.28, 2, 0.42, 2.5],
      [0.14, -4,  13,  0.94, 3, 0.54, 2.6],
      [0.54,  9,  11, -1.12, 2, 0.66, 2.5],
      [0.38,  8,  12,  0.22, 3, 0.78, 2.5],
      [0.28, -2,  13, -0.46, 2, 0.88, 2.6],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr, spr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.24, 0, 1);
      const jU = (hash(seed * 13 + i * 17) - 0.5) * 0.08;
      const jV = (hash(seed * 19 + i * 23) - 0.5) * 5.0;
      const pt = P(clamp(u0 + jU, 0.06, 0.70), clamp(v0 + jV, -18, 16));
      const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.72;
      if (i % 3 === 1) {
        drawBristleScuff(c, pt[0], pt[1], len0 * 0.62, len0 * 0.38, ang, a * 0.86, seed * 31 + i * 11);
        drawCurvedSlash(c, pt[0], pt[1], len0 * 0.88, ang + 0.4, 1.6, 0.92, a * 0.76, seed * 37 + i * 13);
      } else {
        drawSlashCluster(c, pt[0], pt[1], len0, ang, cnt, spr, a * 0.84, seed * 43 + i * 19);
      }
      if (t > 0.55 && i % 4 === 0) {
        drawTuskPuncture(c, pt[0] + 3.5, pt[1] + 2.5, ang + 0.8, (t - 0.50) * 1.4, seed * 53 + i);
      }
    }
  }

  // 3cm Cartilage Shoulder Shield & Thick Neck battle scars (iconic pale-edged boar shield scars!)
  if (dmg.neck > 0) {
    const t = dmg.neck;
    const spots = [
      [0.74, -10, 13,  0.42, 3, 0.08],
      [0.82,   4, 12, -0.64, 2, 0.26],
      [0.70,   9, 11,  1.06, 2, 0.48],
      [0.88,  -7, 11, -0.22, 3, 0.70],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.26, 0, 1);
      const pt = P(u0 + (hash(seed * 11 + i * 13) - 0.5) * 0.05, v0 + (hash(seed * 17 + i * 19) - 0.5) * 4.5);
      drawBristleScuff(c, pt[0], pt[1], 7.4, 4.6, ang0, a * 0.85, seed * 41 + i);
      drawSlashCluster(c, pt[0], pt[1], len0, ang0 + (hash(seed + i * 7) - 0.5) * 0.6, cnt, 2.5, a * 0.80, seed * 61 + i);
    }
  }
}

export function drawBoarLegWounds(c, leg, rig, far) {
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
    const x = mix(aPt[0], bPt[0], fJ) + (hash(seed + i * 23) - 0.5) * 2.8;
    const y = mix(aPt[1], bPt[1], fJ) + (hash(seed + i * 29) - 0.5) * 2.8;
    const ang = ang0 + (hash(seed + i * 31) - 0.5) * 0.7;
    if (i % 2 === 0) drawSlashCluster(c, x, y, len0, ang, cnt, 2.0, a, seed + i * 41);
    else drawBristleScuff(c, x, y, len0 * 0.58, len0 * 0.34, ang, a * 0.84, seed + i * 47);
  }
}

// Per-expression facial safe-zone wounds strictly avoiding eyes (x~84..142, y~62..80), snout disc & tusks!
export function drawBoarHeadCellWounds(c, expr, headPct, seed = 1) {
  if (headPct <= 0.02) return;
  const isFront = expr === 'front';
  const zones = isFront
    ? [
        [62,  94, 14,  0.60, 2, 0.08], // left bristled cheek
        [130, 94, 14, -0.60, 2, 0.20], // right bristled cheek
        [96,  44, 16,  0.22, 3, 0.36], // upper forehead crest above brow
        [52,  68, 12,  1.10, 2, 0.54], // left temple
        [140, 68, 12, -1.10, 2, 0.72], // right temple
      ]
    : [
        [68, 104, 17,  0.60, 3, 0.08], // thick bristled cheek behind tusk
        [98,  44, 15, -0.34, 2, 0.22], // broad forehead ridge above eye
        [54,  82, 14,  1.04, 2, 0.38], // ear-base / upper neck cheek
        [78, 124, 13, -0.52, 2, 0.56], // heavy lower jaw beard
        [62,  56, 13,  0.28, 2, 0.74], // temple behind ear
      ];

  for (let i = 0; i < zones.length; i++) {
    const [zx, zy, len0, ang0, cnt, thr] = zones[i];
    if (headPct <= thr) continue;
    const a = clamp((headPct - thr) / 0.25, 0, 1);
    const jx = (hash(seed * 23 + i * 11) - 0.5) * 5.5;
    const jy = (hash(seed * 29 + i * 17) - 0.5) * 4.5;
    const ang = ang0 + (hash(seed * 13 + i * 7) - 0.5) * 0.55;
    if (i % 2 === 0) {
      drawSlashCluster(c, zx + jx, zy + jy, len0, ang, cnt, 3.0, a * 0.86, seed * 51 + i * 19);
    } else {
      drawBristleScuff(c, zx + jx, zy + jy, len0 * 0.56, len0 * 0.34, ang, a * 0.84, seed * 67 + i * 23);
      drawCurvedSlash(c, zx + jx, zy + jy, len0 * 0.84, ang + 0.35, 1.8, 1.05, a * 0.78, seed * 73 + i * 29);
    }
  }
}
