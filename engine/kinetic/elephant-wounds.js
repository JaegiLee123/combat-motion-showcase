// African Savanna Bull Elephant (Z Rank · 6,000 kg) YouTube-Safe Per-Zone Hide Scars & Battle Abrasion Renderer
// Calibrated specifically for thick weathered charcoal-slate elephant leather:
//   - Unmistakable "heavily battle-worn ancient bull" read at 100% via pale-ash hide scrapes,
//     savanna red-ochre dust bruises, shallow dried-terracotta lion/T-Rex claw rakes & scuffed skin fissures!
//   - ZERO dripping bright crimson gore (100% YouTube ad/policy safe margin!)
//   - 5 independent zones (head, neck, torso, frontLegs, hindLegs) + randomize seed!
//   - Amber eyes & mouth interior strictly EXCLUDED on all 7 head expressions!

import { clamp, mix } from './elephant-rig.js?v=20261221_092647_codex';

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

// Organic curved shallow hide-scrape across thick cracked elephant leather (pale-ash outer rim + muted terracotta core!)
function drawHideScratch(c, cx, cy, len, ang, curv, maxW, alpha, seed) {
  if (alpha < 0.04 || len < 2.2) return;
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
  // 1) Pale chalky-ash torn leather rim (pops crisply on slate-charcoal elephant skin!)
  c.strokeStyle = `rgba(196, 188, 174, ${(alpha * 0.54).toFixed(3)})`;
  c.lineWidth = Math.max(0.95, maxW * 1.42);
  c.beginPath();
  c.moveTo(pts[0][0] + nx * 0.5, pts[0][1] + ny * 0.5);
  for (let i = 1; i <= steps; i++) c.lineTo(pts[i][0] + nx * 0.5, pts[i][1] + ny * 0.5);
  c.stroke();

  // 2) Muted dusty-terracotta / dried-russet shallow dermis graze (YouTube-safe, zero bright blood!)
  c.strokeStyle = `rgba(136, 72, 64, ${(alpha * 0.74).toFixed(3)})`;
  c.lineWidth = Math.max(0.65, maxW * 0.80);
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= steps; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();

  // 3) Deep charcoal leather fissure along middle third
  c.strokeStyle = `rgba(34, 28, 30, ${(alpha * 0.78).toFixed(3)})`;
  c.lineWidth = Math.max(0.45, maxW * 0.40);
  c.beginPath();
  c.moveTo(pts[1][0], pts[1][1]);
  for (let i = 2; i < steps; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.stroke();
  c.restore();
}

// Savanna dirt/hide abrasion bruise patch along scrape direction (never flat polka-dots!)
function drawHideScuff(c, cx, cy, rx, ry, ang, alpha) {
  if (alpha < 0.05) return;
  c.save();
  c.translate(cx, cy);
  c.rotate(ang);
  const g = c.createRadialGradient(0, 0, 0.3, 0, 0, Math.max(rx, ry));
  g.addColorStop(0.0, `rgba(132, 76, 66, ${(alpha * 0.28).toFixed(3)})`);
  g.addColorStop(0.55, `rgba(156, 142, 126, ${(alpha * 0.22).toFixed(3)})`);
  g.addColorStop(1.0, 'rgba(156, 142, 126, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, rx * 1.18, ry * 0.56, 0, 0, PI * 2);
  c.fill();
  c.restore();
}

function drawClawRakeCluster(c, cx, cy, baseLen, baseAng, count, spread, alpha, seed) {
  const nx = -sin(baseAng), ny = cos(baseAng);
  const curv = (hash(seed * 7 + 3) - 0.5) * baseLen * 0.20;
  for (let k = 0; k < count; k++) {
    const off = (k - (count - 1) * 0.5) * spread + (hash(seed + k * 17) - 0.5) * 1.15;
    const jx = (hash(seed + k * 19) - 0.5) * 2.5;
    const jy = (hash(seed + k * 23) - 0.5) * 2.5;
    const kLen = baseLen * (0.58 + hash(seed + k * 11) * 0.52);
    const kAng = baseAng + (hash(seed + k * 13) - 0.5) * 0.38;
    const w = 0.62 + hash(seed + k * 5) * 0.44;
    drawHideScratch(c, cx + nx * off + jx, cy + ny * off + jy, kLen, kAng, curv, w, alpha * (0.78 + hash(seed + k * 31) * 0.22), seed + k * 41);
  }
}

export function drawElephantTorsoWounds(c, rig, P) {
  const dmg = normalizeDamage(rig.damage);
  const seed = dmg.seed;
  if (dmg.torso <= 0 && dmg.neck <= 0) return;

  if (dmg.torso > 0) {
    const t = dmg.torso;
    const spots = [
      [0.44, -14, 18,  0.48, 3, 0.08, 2.9, 'rake'],
      [0.18,   8, 15, -0.92, 2, 0.16, 2.6, 'rake'],
      [0.64,  -6, 16,  1.28, 3, 0.25, 2.7, 'rake'],
      [0.32, -24, 14, -0.22, 2, 0.34, 2.4, 'scuff'],
      [0.10, -12, 16,  0.96, 3, 0.44, 2.7, 'rake'],
      [0.52,  18, 14, -1.20, 2, 0.54, 2.3, 'scuff'],
      [0.36,   6, 16,  0.18, 3, 0.64, 2.6, 'rake'],
      [0.24,  -6, 13, -0.58, 2, 0.74, 2.2, 'scuff'],
      [0.70,  12, 15,  0.74, 3, 0.84, 2.5, 'rake'],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr, spr, kind] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.22, 0, 1);
      const jU = (hash(seed * 13 + i * 17) - 0.5) * 0.10;
      const jV = (hash(seed * 19 + i * 23) - 0.5) * 9.0;
      const pt = P(clamp(u0 + jU, 0.05, 0.80), clamp(v0 + jV, -30, 28));
      const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.95;
      if (kind === 'scuff') {
        drawHideScuff(c, pt[0], pt[1], len0 * 0.66, len0 * 0.40, ang, a * 0.90);
        drawHideScratch(c, pt[0], pt[1], len0 * 0.85, ang + 0.4, 0.7, 0.80, a * 0.78, seed * 37 + i * 13);
      } else {
        drawHideScuff(c, pt[0], pt[1], len0 * 0.50, len0 * 0.32, ang, a * 0.58);
        drawClawRakeCluster(c, pt[0], pt[1], len0, ang, cnt, spr, a * 0.88, seed * 43 + i * 19);
      }
    }
  }

  if (dmg.neck > 0) {
    const t = dmg.neck;
    const spots = [
      [0.84, -12, 11.0,  0.42, 2, 0.08],
      [0.95,   5, 10.0, -0.78, 2, 0.28],
      [0.80,  10,  9.0,  1.15, 2, 0.50],
      [1.02,  -6,  9.5, -0.28, 3, 0.72],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [u0, v0, len0, ang0, cnt, thr] = spots[i];
      if (t <= thr) continue;
      const a = clamp((t - thr) / 0.26, 0, 1);
      const pt = P(u0 + (hash(seed * 11 + i * 13) - 0.5) * 0.05, v0 + (hash(seed * 17 + i * 19) - 0.5) * 5.0);
      drawHideScuff(c, pt[0], pt[1], 6.8, 4.0, ang0, a * 0.82);
      drawClawRakeCluster(c, pt[0], pt[1], len0, ang0 + (hash(seed + i * 7) - 0.5) * 0.75, cnt, 2.2, a * 0.86, seed * 61 + i);
    }
  }
}

export function drawElephantLegWounds(c, leg, rig, far) {
  const dmg = normalizeDamage(rig.damage);
  const t = leg.hind ? dmg.hindLegs : dmg.frontLegs;
  if (t <= 0) return;
  const seed = dmg.seed + (leg.hind ? 200 : 100) + (far ? 50 : 0);
  const alphaScale = far ? 0.48 : 0.88;
  const p0 = leg.root, p1 = leg.joint, p2 = leg.ankle;

  const marks = [
    [p0, p1, 0.42, 8.8,  0.35, 2, 0.10],
    [p0, p1, 0.72, 8.2, -0.82, 2, 0.34],
    [p1, p2, 0.44, 7.6,  0.94, 2, 0.58],
    [p1, p2, 0.74, 6.8, -0.45, 2, 0.78],
  ];
  for (let i = 0; i < marks.length; i++) {
    const [aPt, bPt, frac, len0, ang0, cnt, thr] = marks[i];
    if (t <= thr) continue;
    const a = clamp((t - thr) / 0.25, 0, 1) * alphaScale;
    const fJ = clamp(frac + (hash(seed + i * 17) - 0.5) * 0.14, 0.25, 0.84);
    const x = mix(aPt[0], bPt[0], fJ) + (hash(seed + i * 23) - 0.5) * 3.5;
    const y = mix(aPt[1], bPt[1], fJ) + (hash(seed + i * 29) - 0.5) * 3.5;
    const ang = ang0 + (hash(seed + i * 31) - 0.5) * 0.85;
    if (i % 2 === 0) {
      drawHideScuff(c, x, y, len0 * 0.54, len0 * 0.36, ang, a * 0.65);
      drawClawRakeCluster(c, x, y, len0, ang, cnt, 2.0, a, seed + i * 41);
    } else {
      drawHideScuff(c, x, y, len0 * 0.62, len0 * 0.40, ang, a * 0.84);
      drawHideScratch(c, x, y, len0 * 0.82, ang + 0.3, 0.65, 0.78, a * 0.78, seed + i * 53);
    }
  }
}

// Scars strictly inside head skull safe zones (avoiding amber eyes at y~69..81 and roaring mouth!)
export function drawElephantHeadCellWounds(c, expr, headAmt, seed = 1) {
  if (headAmt <= 0) return;
  const isFront = expr === 'front';
  const spots = isFront
    ? [
        [96,  38, 16,  0.22, 2, 0.08],
        [70, 108, 13,  0.55, 2, 0.24],
        [122,108, 13, -0.55, 2, 0.42],
        [96, 128, 12,  0.08, 2, 0.62],
        [74,  48, 11, -0.75, 1, 0.80],
      ]
    : [
        [68,  34, 15,  0.34, 2, 0.08],
        [56,  92, 14, -0.48, 2, 0.24],
        [96,  32, 13,  0.76, 2, 0.42],
        [64, 114, 13,  0.22, 2, 0.58],
        [124, 96, 12, -0.30, 2, 0.74],
        [46,  64, 11,  1.05, 1, 0.86],
      ];

  for (let i = 0; i < spots.length; i++) {
    const [x0, y0, len0, ang0, cnt, thr] = spots[i];
    if (headAmt <= thr) continue;
    const a = clamp((headAmt - thr) / 0.24, 0, 1);
    const x = x0 + (hash(seed * 13 + i * 19) - 0.5) * 4.5;
    const y = y0 + (hash(seed * 17 + i * 23) - 0.5) * 4.5;
    const ang = ang0 + (hash(seed * 7 + i * 29) - 0.5) * 0.65;
    drawHideScuff(c, x, y, len0 * 0.58, len0 * 0.36, ang, a * 0.78);
    drawClawRakeCluster(c, x, y, len0, ang, cnt, 2.8, a * 0.86, seed * 43 + i);
  }
}

// Scars on articulated giant African ear (linked to neck/ear & head damage!)
export function drawElephantEarWounds(c, earW, earH, amt, seed = 1) {
  if (amt <= 0.05) return;
  const spots = [
    [earW * 0.42, earH * 0.34, 18,  0.46, 2, 0.12],
    [earW * 0.58, earH * 0.56, 16, -0.64, 2, 0.34],
    [earW * 0.34, earH * 0.64, 15,  0.88, 2, 0.58],
    [earW * 0.68, earH * 0.76, 14, -0.32, 2, 0.78],
  ];
  for (let i = 0; i < spots.length; i++) {
    const [x0, y0, len0, ang0, cnt, thr] = spots[i];
    if (amt <= thr) continue;
    const a = clamp((amt - thr) / 0.25, 0, 1);
    drawHideScuff(c, x0, y0, len0 * 0.55, len0 * 0.34, ang0, a * 0.68);
    drawClawRakeCluster(c, x0, y0, len0, ang0 + (hash(seed + i * 11) - 0.5) * 0.5, cnt, 3.0, a * 0.84, seed * 71 + i);
  }
}

// Scars on dynamic muscular trunk (linked to head damage!)
export function drawElephantTrunkWounds(c, pts, headAmt, seed = 1) {
  if (!pts || pts.length < 6 || headAmt <= 0.15) return;
  for (let i = 1; i <= 4; i++) {
    const thr = 0.15 + (i - 1) * 0.20;
    if (headAmt <= thr) continue;
    const a = clamp((headAmt - thr) / 0.25, 0, 1);
    const p = pts[i];
    const ang = 0.4 + (hash(seed * 19 + i * 7) - 0.5) * 1.4;
    drawHideScratch(c, p[0], p[1], 7.5, ang, 0.5, 0.72, a * 0.80, seed * 97 + i);
  }
}
