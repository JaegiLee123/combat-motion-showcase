// Hippopotamus (XXX Rank · 1,800 kg) YouTube-Safe Battle-Scarred 16-Bit Damage Renderer
// Tuned strictly to the YouTube Advertiser-Friendly sweet spot (Green Icon safe even at 100%!):
//   - ZERO dripping blood streaks, ZERO bright crimson pools, ZERO open gore cavities!
//   - Maximizes "와 진짜 많이 다쳤다" visual impact via authentic 5cm bull-hippo hide trauma:
//       1) Dense overlapping shallow pale-chalk / ash-rose hide scratches & cross-hatched rakes
//       2) Wide feathered subdermal plum-charcoal / umber blunt-impact bruises & swollen brow
//       3) Rough abraded hide scuffs, dust/dried-mud battle smears & frayed ear notch
//       4) Hairline muted dried-umber scab cores ONLY inside deepest 65..100% scratches (low red saturation)
// Independent 0..100% across 5 zones: head · neck · torso · frontLegs · hindLegs.

import { clamp, mix, smooth } from './hippo-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, min, max, hypot, pow, atan2 } = Math;

export const DEFAULT_DAMAGE = Object.freeze({
  head: 0,
  neck: 0,
  torso: 0,
  frontLegs: 0,
  hindLegs: 0,
});

export function normalizeDamage(d) {
  if (!d) return { ...DEFAULT_DAMAGE };
  return {
    head:      clamp(Number(d.head) || 0, 0, 100),
    neck:      clamp(Number(d.neck) || 0, 0, 100),
    torso:     clamp(Number(d.torso) || 0, 0, 100),
    frontLegs: clamp(Number(d.frontLegs) || 0, 0, 100),
    hindLegs:  clamp(Number(d.hindLegs) || 0, 0, 100),
  };
}

const tier = (pct, startPct, fullPct) => smooth(clamp((pct - startPct) / max(1, fullPct - startPct), 0, 1));

const hash01 = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Pure radial-feathered elliptical tint (ZERO hard box or oval borders!)
function drawSoftTint(c, x, y, rx, ry, r, g, b, alpha, rot = 0) {
  if (alpha <= 0.01) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, ry / max(0.5, rx));
  const rg = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
  rg.addColorStop(0.0, `rgba(${r},${g},${b},${alpha.toFixed(3)})`);
  rg.addColorStop(0.46, `rgba(${r},${g},${b},${(alpha * 0.56).toFixed(3)})`);
  rg.addColorStop(0.80, `rgba(${r},${g},${b},${(alpha * 0.16).toFixed(3)})`);
  rg.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
  c.fillStyle = rg;
  c.beginPath(); c.arc(0, 0, rx, 0, PI * 2); c.fill();
  c.restore();
}

// 1) Subdermal thick-hide blunt-force bruise (muted charcoal-plum / slate-umber — 0% gore!)
function drawBruise(c, x, y, rx, ry, alpha, rot = 0) {
  drawSoftTint(c, x, y, rx, ry, 52, 34, 46, alpha * 0.64, rot);
}

// 2) Battle dust / dried mud scuff smudge (adds gritty combat wear without red blood!)
function drawDustScuff(c, x, y, rx, ry, alpha, rot = 0, far = false) {
  if (alpha <= 0.01) return;
  const dm = far ? 0.60 : 1.0;
  drawSoftTint(c, x, y, rx, ry, 148, 128, 114, alpha * 0.34 * dm, rot);
  drawSoftTint(c, x + rx * 0.14, y + ry * 0.1, rx * 0.62, ry * 0.58, 92, 74, 68, alpha * 0.30 * dm, rot);
}

// Build a razor-tapered lens polygon along a curved quadratic arc (0px sharp tips at both ends)
function fillTaperedLens(c, pa, mx, my, pb, halfWidth, fillStyle, ox = 0, oy = 0, seed = 1) {
  const M = 9;
  const left = [];
  const right = [];
  for (let i = 0; i <= M; i++) {
    const t = i / M;
    const u = 1 - t;
    const px = u * u * pa[0] + 2 * u * t * mx + t * t * pb[0];
    const py = u * u * pa[1] + 2 * u * t * my + t * t * pb[1];
    const tx = 2 * u * (mx - pa[0]) + 2 * t * (pb[0] - mx);
    const ty = 2 * u * (my - pa[1]) + 2 * t * (pb[1] - my);
    const tl = hypot(tx, ty) || 1;
    const nx = -ty / tl, ny = tx / tl;

    const env = pow(sin(PI * t), 1.38);
    const jag = 0.84 + hash01(seed * 17.3 + i * 5.9) * 0.32;
    const w = halfWidth * env * jag;

    left.push([px + ox + nx * w, py + oy + ny * w]);
    right.push([px + ox - nx * w, py + oy - ny * w]);
  }
  c.beginPath();
  c.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= M; i++) c.lineTo(left[i][0], left[i][1]);
  for (let i = M - 1; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
  c.closePath();
  c.fillStyle = fillStyle;
  c.fill();
}

// 3) Authentic YouTube-Safe Shallow Thick-Hide Scratch / Scar
// Emphasizes pale chalky/dusty-rose abraded epidermis + subtle umber shadow groove.
// Only when `scab > 0` (deepest 65..100% heavy scratches) adds a hairline muted rust-umber core (NEVER bright blood!)
function drawScratch(c, a, b, intensity, opts = {}) {
  if (intensity <= 0.02) return;
  const scale = opts.scale ?? 1.0;
  const bend = opts.bend ?? 1.1;
  const seed = opts.seed ?? (a[0] * 0.37 + b[1] * 0.53);
  const scab = opts.scab ?? 0; // 0 = pure shallow pale scratch; 0..1 = hairline dried-umber crease
  const dm = opts.far ? 0.62 : 1.0;

  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const mx = (a[0] + b[0]) * 0.5 + nx * bend;
  const my = (a[1] + b[1]) * 0.5 + ny * bend;

  const grow = mix(0.48, 1.0, smooth(clamp(intensity / 0.55, 0, 1)));
  const pa = [mix(mx, a[0], grow), mix(my, a[1], grow)];
  const pb = [mix(mx, b[0], grow), mix(my, b[1], grow)];

  c.save();

  // Subtle narrow bruised tint only under heavier scratches
  if (scab > 0.25 && intensity > 0.45) {
    drawBruise(c, mx, my, len * 0.38, (2.2 + intensity * 1.4) * scale, scab * intensity * 0.28 * dm, atan2(dy, dx));
  }

  // Primary visual signature of real scarred bull hippos: crisp pale chalky-pink abraded epidermis ridge!
  const paleW = (0.58 + intensity * 0.54) * scale;
  const paleA = clamp(0.46 + intensity * 0.44) * dm;
  fillTaperedLens(
    c, pa, mx, my, pb, paleW,
    `rgba(202, 174, 166, ${paleA.toFixed(3)})`,
    0.42 * scale, 0.48 * scale, seed + 1
  );

  // Shallow incised groove shadow (warm umber-grey for shallow scratches; muted dried-umber for deepest scab)
  const grooveW = (0.32 + intensity * (0.34 + scab * 0.26)) * scale;
  const grooveA = clamp(0.36 + intensity * 0.48) * dm;
  const grooveCol = scab > 0.30
    ? `rgba(92, 46, 48, ${grooveA.toFixed(3)})`     // muted dried rust-umber (low saturation, YT-safe!)
    : `rgba(76, 58, 62, ${(grooveA * 0.90).toFixed(3)})`; // weathered slate-umber shadow
  fillTaperedLens(c, pa, mx, my, pb, grooveW, grooveCol, -0.05 * scale, -0.05 * scale, seed + 2);

  // Hairline dark recessed fissure ONLY on the heaviest 70..100% scratches (<= 0.45px half-width -> NO gore!)
  if (scab > 0.50 && intensity > 0.55) {
    const hairW = (0.20 + scab * 0.24) * scale;
    const hairA = clamp((scab - 0.50) * 1.6) * intensity * 0.68 * dm;
    fillTaperedLens(c, pa, mx, my, pb, hairW, `rgba(62, 30, 34, ${hairA.toFixed(3)})`, -0.08 * scale, -0.08 * scale, seed + 3);
  }

  c.restore();
}

// 4) Dense Parallel Shallow Rake / Scraped Hide Cluster (looks unmistakably battered, 0% gore!)
// Replaces bloody abrasion patches with 4..6 tightly clustered pale/umber shallow drag scratches + bruised dust scuff!
function drawRakeCluster(c, x, y, len, spread, intensity, rot = 0, seed = 1, far = false, scab = 0) {
  if (intensity <= 0.02) return;
  const s = mix(0.60, 1.0, intensity);
  const rx = len * s;
  const ry = spread * s;
  const dm = far ? 0.62 : 1.0;

  c.save();
  c.translate(x, y);
  c.rotate(rot);

  // Soft dusky-bruise & rough-hide abrasion underlay (muted warm taupe-pink — zero bright red!)
  drawBruise(c, 0, 0, rx * 1.25, ry * 1.65, 0.36 * intensity * dm, 0);
  drawSoftTint(c, 0, 0, rx * 0.88, ry * 0.96, far ? 116 : 158, far ? 94 : 122, far ? 92 : 116, 0.34 * intensity * dm, 0);

  // 5 organic parallel shallow scratches (tusk/weapon/rock drag marks across 5cm hide!)
  const count = 5;
  for (let i = 0; i < count; i++) {
    const f = (i / (count - 1)) - 0.5;
    const yy = f * ry * 1.45 + (hash01(seed * 11 + i * 3.7) - 0.5) * 1.1;
    const halfL = rx * (0.58 + hash01(seed * 23 + i * 7.1) * 0.40) * (1 - Math.abs(f) * 0.45);
    const ox = (hash01(seed * 31 + i * 5.3) - 0.5) * rx * 0.25;
    const tilt = (hash01(seed * 41 + i * 4.1) - 0.5) * 1.3;
    const pa = [ox - halfL, yy - tilt];
    const pb = [ox + halfL, yy + tilt];
    const mx = ox;
    const my = yy + (hash01(seed * 53 + i * 2.9) - 0.5) * 1.4;

    // Crisp pale scratched epidermis
    fillTaperedLens(c, pa, mx, my, pb, 0.46 * s, `rgba(204, 178, 170, ${(0.58 * intensity * dm).toFixed(3)})`, 0.32, 0.38, seed + i * 4);
    // Subtle dark-umber scratch furrow (slightly warmer dried-rust only at high scab)
    const furrow = scab > 0.40 && (i === 2)
      ? `rgba(96, 48, 50, ${(0.64 * intensity * dm).toFixed(3)})`
      : `rgba(74, 54, 58, ${(0.56 * intensity * dm).toFixed(3)})`;
    fillTaperedLens(c, pa, mx, my, pb, 0.30 * s, furrow, 0, 0, seed + i * 4 + 1);
  }
  c.restore();
}

// =========================================================================
// ZONE 1: TORSO (등 · 옆구리 · 복부) + NECK/BRISKET + RUMP PORTION OF HIND LEGS
// =========================================================================
export function drawTorsoAndNeckWounds(c, rig, P, anchors) {
  const dmg = normalizeDamage(rig.damage);
  const tPct = dmg.torso;
  const nPct = dmg.neck;
  const hPct = dmg.hindLegs;

  // --- A) TORSO / FLANK / BACK (0..100%) ---
  if (tPct > 0) {
    const t1 = tier(tPct, 1, 32);
    const t2 = tier(tPct, 22, 60);
    const t3 = tier(tPct, 46, 82);
    const t4 = tier(tPct, 68, 100);

    // Subtle warm stressed hippo-skin flush + widespread blunt ribcage bruising (0% gore, high impact!)
    if (t2 > 0) {
      drawBruise(c, ...P(0.46,   4), 22, 15, t2 * 0.54, -0.15);
      drawBruise(c, ...P(0.24, -14), 19, 13, t2 * 0.48,  0.22);
      drawBruise(c, ...P(0.69,  10), 18, 13, t2 * 0.50,  0.10);
    }
    if (t3 > 0) {
      // Dusty battle grime & dried mud scuffs along lower flank & barrel belly
      drawDustScuff(c, ...P(0.36, 22), 26, 11, t3 * 0.90, -0.06);
      drawDustScuff(c, ...P(0.64, 24), 22, 10, t3 * 0.85,  0.08);
      drawSoftTint(c, ...P(0.46, -6), 62, 34, 146, 86, 82, t3 * 0.14, -0.04); // faint natural pink stress-sweat
    }
    if (t4 > 0) {
      drawBruise(c, ...P(0.54,  20), 22, 12, t4 * 0.56,  0.05);
      drawBruise(c, ...P(0.35, -24), 20, 11, t4 * 0.50, -0.10);
      drawDustScuff(c, ...P(0.18, 14), 18, 10, t4 * 0.85, 0.18);
    }

    // Tier 1 (1..32%): Classic X-scrape & crisp initial shallow pale scratches
    drawScratch(c, P(0.73,  -9), P(0.83,  6), t1 * 0.82, { bend: 1.2, seed: 11, scab: t3 * 0.55 });
    drawScratch(c, P(0.83,  -9), P(0.74,  7), tier(tPct, 7, 38) * 0.85, { bend: -1.1, seed: 12, scab: t3 * 0.60 });
    drawScratch(c, P(0.27, -13), P(0.24,  0), t1 * 0.72, { bend: 0.9, seed: 13 });
    drawScratch(c, P(0.43,  -5), P(0.51,  5), tier(tPct, 10, 42) * 0.76, { bend: 1.0, seed: 14 });
    drawScratch(c, P(0.12,  -4), P(0.20,  4), tier(tPct, 14, 46) * 0.70, { bend: -0.7, seed: 15 });

    // Tier 2 (22..60%): Many overlapping long/medium shallow curved battle rakes across back & flank
    if (t2 > 0) {
      drawScratch(c, P(0.30, -18), P(0.51,  7), t2 * 0.96, { bend: 3.0, scale: 1.12, seed: 21, scab: t3 * 0.75 });
      drawScratch(c, P(0.34, -20), P(0.49, -1), t2 * 0.74, { bend: 2.2, scale: 0.86, seed: 24 }); // parallel sister scratch
      drawScratch(c, P(0.54, -10), P(0.68, 13), tier(tPct, 28, 66) * 0.92, { bend: -2.2, scale: 1.08, seed: 22, scab: t4 * 0.72 });
      drawScratch(c, P(0.58, -11), P(0.69,  5), tier(tPct, 32, 70) * 0.72, { bend: -1.6, scale: 0.84, seed: 25 });
      drawScratch(c, P(0.11, -24), P(0.37, -17), tier(tPct, 30, 68) * 0.88, { bend: -1.8, scale: 1.02, seed: 23, scab: t4 * 0.55 });
      drawScratch(c, P(0.16, -27), P(0.33, -22), tier(tPct, 35, 72) * 0.70, { bend: -1.2, scale: 0.82, seed: 26 });
      drawScratch(c, P(0.38,  10), P(0.53, 18), tier(tPct, 34, 70) * 0.78, { bend: 1.3, scale: 0.92, seed: 27 });
    }

    // Tier 3 (46..82%): Dense parallel rake clusters & criss-cross shallow scuff networks!
    if (t3 > 0) {
      drawRakeCluster(c, ...P(0.42,   1), 13.5, 4.8, t3,  0.46, 31, false, t4 * 0.65);
      drawRakeCluster(c, ...P(0.66,   9), 11.5, 4.2, tier(tPct, 52, 86), -0.36, 32, false, t4 * 0.55);
      drawRakeCluster(c, ...P(0.21,  -4), 11.0, 3.8, tier(tPct, 56, 88),  0.24, 33, false, t4 * 0.50);

      // Extra shallow criss-cross battle marks so the hide reads visibly covered in impacts
      drawScratch(c, P(0.48, -26), P(0.64, -14), t3 * 0.85, { bend: 1.6, scale: 0.94, seed: 34 });
      drawScratch(c, P(0.62, -25), P(0.50, -13), tier(tPct, 54, 88) * 0.80, { bend: -1.4, scale: 0.88, seed: 35 });
      drawScratch(c, P(0.19,   7), P(0.35,  17), tier(tPct, 50, 84) * 0.84, { bend: 1.5, scale: 0.92, seed: 36 });
      drawScratch(c, P(0.76,  14), P(0.88,  22), tier(tPct, 58, 92) * 0.78, { bend: -1.0, scale: 0.88, seed: 37 });
    }

    // Tier 4 (68..100%): Full battle-battered dense network of shallow pale/umber scars + dorsal/belly rakes!
    if (t4 > 0) {
      drawRakeCluster(c, ...P(0.56, -18), 12.5, 4.2, t4 * 0.94, -0.22, 54, false, 0.70);
      drawRakeCluster(c, ...P(0.31,  16), 11.5, 3.8, t4 * 0.90,  0.28, 55, false, 0.55);
      drawScratch(c, P(0.54, -30), P(0.78, -16), t4 * 0.96, { bend: -2.2, scale: 1.10, seed: 51, scab: 0.82 });
      drawScratch(c, P(0.14,  10), P(0.39,  24), t4 * 0.94, { bend: 2.0, scale: 1.06, seed: 52, scab: 0.76 });
      drawScratch(c, P(0.46,  11), P(0.65,  25), tier(tPct, 74, 100) * 0.92, { bend: -1.7, scale: 1.04, seed: 53, scab: 0.72 });
      // Dense micro-scratches across remaining clean hide pockets
      drawScratch(c, P(0.06, -16), P(0.18,  -7), t4 * 0.82, { bend: 1.0, scale: 0.86, seed: 56 });
      drawScratch(c, P(0.28, -32), P(0.46, -26), t4 * 0.80, { bend: -0.9, scale: 0.86, seed: 57 });
      drawScratch(c, P(0.71, -24), P(0.84, -13), t4 * 0.82, { bend: 1.1, scale: 0.88, seed: 58 });
      drawScratch(c, P(0.36,   2), P(0.25,  12), t4 * 0.84, { bend: -1.2, scale: 0.88, seed: 59 });
      drawScratch(c, P(0.63,  -3), P(0.75,   2), t4 * 0.78, { bend: 0.8, scale: 0.84, seed: 60 });
    }
  }

  // --- B) NECK & CHEST BRISKET (0..100%) ---
  if (nPct > 0 && anchors) {
    const { shCrest, napePt, chestFloor, throatPt } = anchors;
    const N = (u, v) => {
      const top = [mix(shCrest[0], napePt[0], u), mix(shCrest[1], napePt[1], u)];
      const bot = [mix(chestFloor[0], throatPt[0], u), mix(chestFloor[1], throatPt[1], u)];
      return [mix(top[0], bot[0], v), mix(top[1], bot[1], v)];
    };

    const n1 = tier(nPct, 1, 34);
    const n2 = tier(nPct, 24, 64);
    const n3 = tier(nPct, 48, 86);
    const n4 = tier(nPct, 70, 100);

    if (n2 > 0) {
      drawBruise(c, ...N(0.52, 0.54), 15, 16, n2 * 0.50,  0.14);
      drawBruise(c, ...N(0.60, 0.82), 14,  9, n2 * 0.48, -0.10);
    }
    if (n3 > 0) {
      drawDustScuff(c, ...N(0.56, 0.84), 16, 8, n3 * 0.85, -0.08);
    }

    drawScratch(c, N(0.28, 0.28), N(0.70, 0.47), n1 * 0.82, { bend: 1.5, seed: 101, scab: n3 * 0.55 });
    drawScratch(c, N(0.36, 0.63), N(0.80, 0.78), tier(nPct, 10, 44) * 0.82, { bend: -1.2, seed: 102 });

    if (n2 > 0) {
      drawScratch(c, N(0.18, 0.17), N(0.68, 0.38), n2 * 0.94, { bend: -1.8, scale: 1.06, seed: 103, scab: n3 * 0.70 });
      drawScratch(c, N(0.42, 0.47), N(0.84, 0.65), tier(nPct, 32, 72) * 0.92, { bend: 1.6, scale: 1.04, seed: 104, scab: n4 * 0.68 });
      drawScratch(c, N(0.24, 0.54), N(0.58, 0.69), tier(nPct, 36, 74) * 0.78, { bend: 1.1, scale: 0.88, seed: 105 });
    }

    if (n3 > 0) {
      drawRakeCluster(c, ...N(0.48, 0.44), 11.0, 3.8, n3,  0.52, 111, false, n4 * 0.62);
      drawRakeCluster(c, ...N(0.62, 0.76), 10.0, 3.4, tier(nPct, 58, 94), -0.25, 112, false, n4 * 0.55);
      drawScratch(c, N(0.56, 0.22), N(0.34, 0.42), n3 * 0.80, { bend: -1.1, scale: 0.88, seed: 115 });
    }

    if (n4 > 0) {
      drawScratch(c, N(0.16, 0.46), N(0.60, 0.80), n4 * 0.96, { bend: 2.0, scale: 1.10, seed: 121, scab: 0.78 });
      drawScratch(c, N(0.50, 0.15), N(0.86, 0.34), n4 * 0.92, { bend: -1.4, scale: 1.02, seed: 122, scab: 0.68 });
      drawScratch(c, N(0.26, 0.74), N(0.66, 0.88), n4 * 0.84, { bend: 1.2, scale: 0.90, seed: 124 });
      drawScratch(c, N(0.64, 0.38), N(0.88, 0.50), n4 * 0.80, { bend: -0.9, scale: 0.86, seed: 125 });
    }
  }

  // --- C) RUMP / HAUNCH PORTION OF HIND LEGS (0..100%) ---
  if (hPct > 0) {
    const h1 = tier(hPct, 1, 34);
    const h2 = tier(hPct, 24, 64);
    const h3 = tier(hPct, 48, 86);
    const h4 = tier(hPct, 70, 100);

    if (h2 > 0) drawBruise(c, ...P(-0.14, 4), 17, 14, h2 * 0.52, -0.2);
    if (h3 > 0) drawDustScuff(c, ...P(-0.18, 16), 15, 9, h3 * 0.85, 0.12);

    drawScratch(c, P(-0.20, -10), P(-0.04, 1), h1 * 0.82, { bend: -1.2, seed: 201, scab: h3 * 0.55 });
    drawScratch(c, P(-0.26,   2), P(-0.08, 13), tier(hPct, 10, 44) * 0.82, { bend: 1.4, seed: 202 });

    if (h2 > 0) {
      drawScratch(c, P(-0.27, -14), P(-0.02, 7), h2 * 0.94, { bend: 2.2, scale: 1.08, seed: 203, scab: h3 * 0.70 });
      drawScratch(c, P(-0.22,  -4), P(-0.08, 9), h2 * 0.76, { bend: 1.4, scale: 0.86, seed: 204 });
    }

    if (h3 > 0) {
      drawRakeCluster(c, ...P(-0.16, 2), 11.5, 4.0, h3, 0.45, 211, false, h4 * 0.62);
      drawScratch(c, P(-0.09, -15), P(-0.22, -2), h3 * 0.82, { bend: -1.1, scale: 0.90, seed: 214 });
    }

    if (h4 > 0) {
      drawScratch(c, P(-0.23, -21), P(-0.05, -7), h4 * 0.94, { bend: -1.5, scale: 1.06, seed: 221, scab: 0.76 });
      drawScratch(c, P(-0.27,  11), P(-0.06, 24), h4 * 0.94, { bend: 1.4, scale: 1.04, seed: 222, scab: 0.70 });
      drawScratch(c, P(-0.16, -24), P(-0.04, -15), h4 * 0.80, { bend: 0.9, scale: 0.86, seed: 223 });
    }
  }
}

// =========================================================================
// ZONE 2 & 3: FRONT LEGS & HIND LEGS (IK Bone-Locked! Tracks walk/charge/bite!)
// =========================================================================
export function drawLegWounds(c, leg, rig, far) {
  const dmg = normalizeDamage(rig.damage);
  const pct = leg.hind ? dmg.hindLegs : dmg.frontLegs;
  if (pct <= 0) return;

  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;

  const L = (seg, t, off) => {
    const a = seg === 0 ? [rx, ry] : [jx, jy];
    const b = seg === 0 ? [jx, jy] : [ax, ay];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = hypot(dx, dy) || 1;
    const nx = dy / l, ny = -dx / l;
    return [a[0] + dx * t + nx * off, a[1] + dy * t + ny * off];
  };

  const seedOff = leg.hind ? 300 : 400;
  const l1 = tier(pct, 1, 34);
  const l2 = tier(pct, 24, 64);
  const l3 = tier(pct, 48, 86);
  const l4 = tier(pct, 70, 100);

  // Blunt joint bruising + muddy/dusty knee & shin battle scuffs
  if (l2 > 0) drawBruise(c, ...L(0, 0.86, 1.5), 11, 9, l2 * (far ? 0.36 : 0.54), 0.1);
  if (l3 > 0) drawDustScuff(c, ...L(1, 0.46, 1.0), 10, 7, l3 * 0.90, 0.15, far);
  if (l4 > 0) {
    drawBruise(c, ...L(1, 0.86, 0), 9.5, 6.0, l4 * (far ? 0.35 : 0.52), 0);
    drawDustScuff(c, ...L(1, 0.85, 0), 11, 5.5, l4 * 0.95, 0, far);
  }

  // Tier 1: Pale shallow shin/thigh scratches
  drawScratch(c, L(0, 0.50, -6.5), L(0, 0.78,  7.5), l1 * 0.82, { bend: 1.1, far, seed: seedOff + 1, scab: l3 * 0.50 });
  drawScratch(c, L(1, 0.22, -5.5), L(1, 0.52,  6.5), tier(pct, 10, 44) * 0.80, { bend: -1.0, far, seed: seedOff + 2 });

  // Tier 2: Overlapping diagonal cuts across upper/lower leg
  if (l2 > 0) {
    drawScratch(c, L(0, 0.34,  8.0), L(0, 0.88, -7.0), l2 * 0.94, { bend: 1.7, scale: 1.04, far, seed: seedOff + 3, scab: l3 * 0.68 });
    drawScratch(c, L(1, 0.38,  7.0), L(1, 0.78, -6.0), tier(pct, 34, 72) * 0.90, { bend: -1.2, scale: 0.98, far, seed: seedOff + 4, scab: l4 * 0.62 });
    drawScratch(c, L(0, 0.62, -5.0), L(0, 0.86,  4.0), tier(pct, 30, 68) * 0.76, { bend: 0.9, scale: 0.86, far, seed: seedOff + 5 });
  }

  // Tier 3: Dense rough scrape rake cluster on upper knee/forearm
  if (l3 > 0) {
    drawRakeCluster(c, ...L(0, 0.70, 1.0), 8.5, 3.2, l3, 0.42, seedOff + 11, far, l4 * 0.60);
    drawScratch(c, L(1, 0.12,  5.0), L(1, 0.42, -5.5), l3 * 0.82, { bend: 0.8, scale: 0.88, far, seed: seedOff + 14 });
  }

  // Tier 4: Heavily scuffed lower shin & cross-scratches right down to ankle cuff
  if (l4 > 0) {
    drawRakeCluster(c, ...L(1, 0.58, 1.5), 7.6, 3.0, l4, -0.32, seedOff + 51, far, 0.68);
    drawScratch(c, L(1, 0.14, -6.5), L(1, 0.68, 6.5), l4 * 0.94, { bend: 1.4, scale: 1.04, far, seed: seedOff + 61, scab: 0.76 });
    drawScratch(c, L(0, 0.24, -6.0), L(0, 0.54, 6.0), l4 * 0.84, { bend: -1.1, scale: 0.90, far, seed: seedOff + 62 });
  }
}

// =========================================================================
// ZONE 4: HEAD / FACE / EAR (0..100%, source-atop clipped inside 192x168 cell!)
// =========================================================================
const HEAD_WOUND_ZONES = {
  normal: {
    ear:   [54, 30],
    brow:  [88, 56],
    cheek: [68, 104],
    snout: [[116, 70], [148, 80]],
    gash1: [[56, 84], [88, 114]],
    gash2: [[102, 58], [134, 78]],
    gash3: [[64, 118], [98, 136]],
    jaw:   [114, 134],
  },
  fierce: {
    ear:   [50, 30],
    brow:  [88, 54],
    cheek: [66, 100],
    snout: [[118, 66], [150, 76]],
    gash1: [[54, 82], [86, 112]],
    gash2: [[102, 56], [134, 74]],
    gash3: [[62, 116], [96, 132]],
    jaw:   [112, 132],
  },
  yawn: {
    ear:   [34, 46],
    brow:  [84, 34],
    cheek: [62, 92],
    snout: [[118, 22], [146, 28]],
    gash1: [[48, 74], [78, 106]],
    gash2: [[70, 62], [86, 98]],
    gash3: [[52, 110], [82, 132]],
    jaw:   [108, 146],
  },
  bite: {
    ear:   [50, 22],
    brow:  [84, 46],
    cheek: [60, 92],
    snout: [[120, 52], [152, 60]],
    gash1: [[46, 76], [76, 108]],
    gash2: [[98, 42], [128, 56]],
    gash3: [[54, 112], [80, 128]],
    jaw:   [106, 142],
  },
  hurt: {
    ear:   [48, 30],
    brow:  [86, 56],
    cheek: [66, 100],
    snout: [[116, 68], [148, 78]],
    gash1: [[54, 82], [86, 112]],
    gash2: [[102, 56], [134, 76]],
    gash3: [[62, 114], [94, 130]],
    jaw:   [110, 132],
  },
  tired: {
    ear:   [44, 42],
    brow:  [86, 62],
    cheek: [66, 104],
    snout: [[116, 74], [148, 84]],
    gash1: [[54, 86], [86, 116]],
    gash2: [[102, 62], [134, 80]],
    gash3: [[62, 118], [94, 134]],
    jaw:   [112, 136],
  },
  front: {
    ear:   [56, 24],
    brow:  [76, 54],
    cheek: [64, 102],
    snout: [[98, 74], [132, 88]],
    gash1: [[52, 86], [84, 116]],
    gash2: [[86, 54], [116, 76]],
    gash3: [[62, 116], [92, 134]],
    jaw:   [112, 136],
  },
};

export function drawHeadCellWounds(c, expr, headPct) {
  if (headPct <= 0) return;
  const z = HEAD_WOUND_ZONES[expr] || HEAD_WOUND_ZONES.normal;

  const w1 = tier(headPct, 1, 34);
  const w2 = tier(headPct, 24, 64);
  const w3 = tier(headPct, 48, 86);
  const w4 = tier(headPct, 70, 100);

  // Heavy orbital brow & cheek contusions + subtle dusty snout wear (zero bright blood!)
  if (w2 > 0) {
    drawBruise(c, z.brow[0], z.brow[1], 21, 14, w2 * 0.68, -0.15);
    drawBruise(c, z.cheek[0], z.cheek[1], 22, 17, w2 * 0.50, 0.2);
  }
  if (w3 > 0) {
    drawDustScuff(c, z.cheek[0] + 6, z.cheek[1] + 10, 22, 14, w3 * 0.78, 0.15);
    drawSoftTint(c, z.cheek[0] + 18, z.cheek[1] - 16, 52, 44, 148, 88, 84, w3 * 0.14, 0);
  }
  if (w4 > 0) {
    drawBruise(c, z.jaw[0], z.jaw[1], 20, 12, w4 * 0.58, 0.1);
  }

  // Tier 1: Pale cheek & snout-bridge battle scratches
  drawScratch(c, z.gash1[0], z.gash1[1], w1 * 0.84, { bend: 2.8, scale: 1.9, seed: 501, scab: w3 * 0.58 });
  drawScratch(c, z.snout[0], z.snout[1], tier(headPct, 10, 44) * 0.80, { bend: -2.0, scale: 1.75, seed: 502 });

  // Tier 2: Crossed snout/cheek shallow scars + forehead scratch
  if (w2 > 0) {
    drawScratch(c, z.gash2[0], z.gash2[1], w2 * 0.94, { bend: 3.0, scale: 1.95, seed: 503, scab: w3 * 0.70 });
    drawScratch(c, z.gash3[0], z.gash3[1], tier(headPct, 34, 72) * 0.90, { bend: -2.2, scale: 1.85, seed: 504, scab: w4 * 0.62 });
    drawScratch(c, [z.gash1[0][0] + 8, z.gash1[0][1] - 8], [z.gash1[1][0] + 6, z.gash1[1][1] - 6], w2 * 0.74, { bend: 2.0, scale: 1.55, seed: 506 });
  }

  // Tier 3: Frayed left ear notch + parallel cheek scrape rake cluster
  if (w3 > 0) {
    drawScratch(c, [z.ear[0] - 6, z.ear[1] - 3], [z.ear[0] + 7, z.ear[1] + 5], w3 * 0.94, { bend: -1.2, scale: 1.7, seed: 505, scab: 0.72 });
    drawRakeCluster(c, z.cheek[0], z.cheek[1], 18.0, 6.4, w3, 0.55, 509, false, w4 * 0.65);
    drawScratch(c, [z.brow[0] - 12, z.brow[1] - 10], [z.brow[0] + 10, z.brow[1] + 2], w3 * 0.82, { bend: -1.5, scale: 1.6, seed: 512 });
  }

  // Tier 4: Heavy battle-worn snout scrape, cross-cheek scars & jaw scuffs (100% battered, 0% gore!)
  if (w4 > 0) {
    drawRakeCluster(c, mix(z.snout[0][0], z.snout[1][0], 0.5), mix(z.snout[0][1], z.snout[1][1], 0.5), 15.0, 5.0, w4 * 0.92, 0.22, 547, false, 0.62);
    drawScratch(c, [z.gash1[0][0] + 22, z.gash1[0][1] - 4], [z.gash1[1][0] - 18, z.gash1[1][1] + 8], w4 * 0.96, { bend: -2.8, scale: 1.95, seed: 551, scab: 0.78 });
    drawScratch(c, [z.jaw[0] - 16, z.jaw[1] - 6], [z.jaw[0] + 14, z.jaw[1] + 5], w4 * 0.92, { bend: 2.0, scale: 1.8, seed: 552, scab: 0.68 });
    drawScratch(c, [z.snout[0][0] + 4, z.snout[0][1] + 10], [z.snout[1][0] - 4, z.snout[1][1] + 8], w4 * 0.82, { bend: 1.6, scale: 1.55, seed: 554 });
  }
}
