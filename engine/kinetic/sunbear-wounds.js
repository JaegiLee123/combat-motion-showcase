// Malayan Sun Bear (S Rank · 65 kg) Organic Battle-Scarred Velvet Fur Damage Renderer (YouTube-Safe!)
// Round 1 Forensic Upgrade:
//   - Replaces uniform orange curves with varied, organic parted silvery-slate underfur scuffs, jagged micro-nicks & thin muted dry-russet scratches
//   - 8+ randomized angles & irregular lengths + seed randomization (`상처 위치 섞기`)
//   - Eyes, golden snout tip, nose & mouth strictly EXCLUDED per expression!

import { clamp, mix } from './sunbear-rig.js?v=20261219_224021_gemini';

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

// Irregular hand-drawn jagged claw nick / parted-fur scratch (ZERO uniform banana curves!)
function drawOrganicVelvetScratch(c, cx, cy, len, ang, curv, maxW, alpha, seed) {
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
  // 1) Parted matte dusty-taupe underfur rim (natural ruffled black velvet fur edge!)
  c.strokeStyle = `rgba(138, 128, 122, ${(alpha * 0.52).toFixed(3)})`;
  c.lineWidth = Math.max(0.75, maxW * 1.15);
  c.beginPath();
  c.moveTo(pts[0][0] + nx * 0.45, pts[0][1] + ny * 0.45);
  for (let i = 1; i <= steps; i++) c.lineTo(pts[i][0] + nx * 0.45, pts[i][1] + ny * 0.45);
  c.stroke();

  // 2) Narrow muted dry-russet abrasion core (YouTube-safe, subtle & organic!)
  c.strokeStyle = `rgba(116, 62, 48, ${(alpha * 0.78).toFixed(3)})`;
  c.lineWidth = Math.max(0.55, maxW * 0.72);
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();

  // 3) Deep shadowed scratch crevice along middle third
  c.strokeStyle = `rgba(20, 11, 10, ${(alpha * 0.80).toFixed(3)})`;
  c.lineWidth = Math.max(0.45, maxW * 0.36);
  c.beginPath();
  c.moveTo(pts[1][0], pts[1][1]);
  for (let i = 2; i < steps; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.restore();
}

// Irregular torn-fur mat / scuffed velvet patch (adds organic realism between claw scratches!)
function drawVelvetFurScuff(c, cx, cy, rx, ry, ang, alpha, seed) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(cx, cy);
  c.rotate(ang);
  const g = c.createRadialGradient(0, 0, 0.3, 0, 0, Math.max(rx, ry));
  g.addColorStop(0.0, `rgba(108, 72, 62, ${(alpha * 0.46).toFixed(3)})`);
  g.addColorStop(0.55, `rgba(116, 110, 108, ${(alpha * 0.30).toFixed(3)})`);
  g.addColorStop(1.0, 'rgba(92, 86, 86, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, rx, ry, 0, 0, PI * 2);
  c.fill();
  // Tiny ruffled hair flecks inside scuff
  c.strokeStyle = `rgba(148, 140, 134, ${(alpha * 0.45).toFixed(3)})`;
  c.lineWidth = 0.7;
  for (let k = 0; k < 4; k++) {
    const a = (hash(seed + k * 13) - 0.5) * 2.2;
    const ox = (hash(seed + k * 29) - 0.5) * rx;
    const oy = (hash(seed + k * 37) - 0.5) * ry;
    c.beginPath();
    c.moveTo(ox, oy);
    c.lineTo(ox + cos(a) * 2.4, oy + sin(a) * 2.4);
    c.stroke();
  }
  c.restore();
}

function drawClawRakeCluster(c, cx, cy, baseLen, baseAng, count, spread, alpha, seed) {
  const nx = -sin(baseAng), ny = cos(baseAng);
  const curv = (hash(seed * 7 + 3) - 0.5) * baseLen * 0.18; // Subtle natural bend, NEVER banana arcs!
  for (let k = 0; k < count; k++) {
    const off = (k - (count - 1) * 0.5) * spread + (hash(seed + k * 17) - 0.5) * 1.1;
    const jx = (hash(seed + k * 19) - 0.5) * 2.4;
    const jy = (hash(seed + k * 23) - 0.5) * 2.4;
    const kLen = baseLen * (0.58 + hash(seed + k * 11) * 0.52);
    const kAng = baseAng + (hash(seed + k * 13) - 0.5) * 0.34;
    const w = 0.55 + hash(seed + k * 5) * 0.42;
    drawOrganicVelvetScratch(c, cx + nx * off + jx, cy + ny * off + jy, kLen, kAng, curv, w, alpha * (0.78 + hash(seed + k * 31) * 0.22), seed + k * 41);
  }
}

export function drawSunBearTorsoWounds(c, rig, P) {
  const dmg = normalizeDamage(rig.damage);
  const seed = dmg.seed;
  if (dmg.torso <= 0 && dmg.neck <= 0) return;

  if (dmg.torso > 0) {
    const t = dmg.torso;
    // Wildly varied positions, sizes (4px nicks to 13px rakes), angles & styles (scuffs + 1..3 claw marks)
    const spots = [
      [0.46, -7,  11,  0.48, 3, 0.08, 2.1, 'rake'],
      [0.20,  5,   8, -0.92, 1, 0.16, 2.0, 'scuff'],
      [0.60, -2,   9,  1.38, 2, 0.26, 2.2, 'rake'],
      [0.32, -13,  7, -0.18, 2, 0.36, 1.9, 'scuff'],
      [0.12, -6,  10,  0.96, 3, 0.46, 2.0, 'rake'],
      [0.52,  9,   7, -1.25, 1, 0.56, 1.8, 'scuff'],
      [0.36,  4,   9,  0.14, 2, 0.66, 2.1, 'rake'],
      [0.26, -3,   6, -0.58, 1, 0.76, 1.8, 'scuff'],
      [0.66,  5,   8,  0.74, 2, 0.86, 2.0, 'rake'],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr, spr, kind] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.22, 0, 1);
      const jU = (hash(seed * 13 + i * 17) - 0.5) * 0.10;
      const jV = (hash(seed * 19 + i * 23) - 0.5) * 6.0;
      const pt = P(clamp(u0 + jU, 0.04, 0.72), clamp(v0 + jV, -16, 13));
      const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.95;
      if (kind === 'scuff') {
        drawVelvetFurScuff(c, pt[0], pt[1], len0 * 0.62, len0 * 0.36, ang, a * 0.92, seed * 31 + i * 11);
        drawOrganicVelvetScratch(c, pt[0], pt[1], len0 * 0.85, ang + 0.4, 0.7, 0.72, a * 0.80, seed * 37 + i * 13);
      } else {
        drawVelvetFurScuff(c, pt[0], pt[1], len0 * 0.46, len0 * 0.28, ang, a * 0.55, seed * 29 + i * 7);
        drawClawRakeCluster(c, pt[0], pt[1], len0, ang, cnt, spr, a * 0.85, seed * 43 + i * 19);
      }
    }
  }

  if (dmg.neck > 0) {
    const t = dmg.neck;
    const spots = [
      [0.78, -9,  8.5,  0.42, 2, 0.08],
      [0.86,  4,  7.5, -0.78, 2, 0.28],
      [0.74,  7,  7.0,  1.15, 1, 0.50],
      [0.90, -5,  8.0, -0.28, 3, 0.72],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.26, 0, 1);
      const pt = P(u0 + (hash(seed * 11 + i * 13) - 0.5) * 0.05, v0 + (hash(seed * 17 + i * 19) - 0.5) * 4.5);
      drawVelvetFurScuff(c, pt[0], pt[1], 5.5, 3.4, ang0, a * 0.85, seed * 41 + i);
      drawClawRakeCluster(c, pt[0], pt[1], len0, ang0 + (hash(seed + i * 7) - 0.5) * 0.75, cnt, 1.9, a * 0.82, seed * 61 + i);
    }
  }
}

export function drawSunBearLegWounds(c, leg, rig, far) {
  const dmg = normalizeDamage(rig.damage);
  const t = leg.hind ? dmg.hindLegs : dmg.frontLegs;
  if (t <= 0) return;
  const seed = dmg.seed + (leg.hind ? 200 : 100) + (far ? 50 : 0);
  const alphaScale = far ? 0.52 : 0.88;
  const p0 = leg.root, p1 = leg.joint, p2 = leg.ankle;

  const marks = [
    [p0, p1, 0.44, 7.2,  0.35, 2, 0.10],
    [p0, p1, 0.72, 6.8, -0.82, 2, 0.34],
    [p1, p2, 0.44, 6.2,  0.94, 2, 0.58],
    [p1, p2, 0.72, 5.6, -0.45, 1, 0.78],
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
      drawVelvetFurScuff(c, x, y, len0 * 0.50, len0 * 0.32, ang, a * 0.65, seed + i * 37);
      drawClawRakeCluster(c, x, y, len0, ang, cnt, 1.8, a, seed + i * 41);
    } else {
      drawVelvetFurScuff(c, x, y, len0 * 0.58, len0 * 0.36, ang, a * 0.86, seed + i * 47);
      drawOrganicVelvetScratch(c, x, y, len0 * 0.75, ang + 0.3, 0.6, 0.68, a * 0.78, seed + i * 53);
    }
  }
}

export function drawSunBearHeadCellWounds(c, expr, headAmt, seed = 1) {
  if (headAmt <= 0) return;
  const isFront = expr === 'front';
  const spots = isFront
    ? [
        [62,  82, 12,  0.52, 2, 0.10],
        [130, 82, 12, -0.58, 2, 0.26],
        [96,  38, 10,  0.18, 2, 0.44],
        [56,  52,  9, -0.85, 1, 0.62],
        [136, 52,  9,  0.85, 1, 0.78],
      ]
    : [
        [68,  86, 13,  0.48, 2, 0.08],
        [88,  38, 11, -0.32, 2, 0.24],
        [58,  66, 11,  1.12, 1, 0.40],
        [76, 108, 10, -0.68, 2, 0.56],
        [114, 38,  9,  0.74, 1, 0.72],
        [66, 122, 10,  0.22, 2, 0.84],
      ];

  for (let i = 0; i < spots.length; i++) {
    const [x0, y0, len0, ang0, cnt, thr] = spots[i];
    if (headAmt <= thr) continue;
    const a = clamp((headAmt - thr) / 0.24, 0, 1);
    const x = x0 + (hash(seed * 13 + i * 19) - 0.5) * 5.0;
    const y = y0 + (hash(seed * 17 + i * 23) - 0.5) * 4.5;
    const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.65;
    drawVelvetFurScuff(c, x, y, len0 * 0.58, len0 * 0.36, ang, a * 0.80, seed * 31 + i);
    drawClawRakeCluster(c, x, y, len0, ang, cnt, 2.8, a * 0.84, seed * 43 + i);
  }
}
