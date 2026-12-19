// Kodiak Grizzly Bear (XX Rank · 600 kg) Anatomically-Locked, Fur-Integrated 16-Bit Battle Damage Renderer
// Strictly YouTube green-icon safe even at 100% (ZERO dripping blood / gore / bright red pools!):
//   - Per-expression anatomical head zones strictly AVOIDING eyes, glossy black nose leather, and open mouth/teeth!
//   - Scars sit organically INSIDE the brown fur coat (dark parted-fur trench + muted warm-ochre exposed undercoat
//     + dark matted fur smudges + hairline muted dried-umber core only at 65..100%), never bright pasted sticks!
// Independent 0..100% across 5 zones: head · neck · torso · frontLegs · hindLegs.

import { clamp, mix, smooth } from './kodiak-rig.js?v=20261219_224021_gemini';

const { sin, cos, PI, min, max, hypot, pow } = Math;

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

const tier = (pct, a, b) => smooth(clamp((pct - a) / max(1, b - a), 0, 1));
const hash01 = (n) => {
  const s = sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function drawSoftTint(c, x, y, rx, ry, r, g, b, alpha, rot = 0) {
  if (alpha <= 0.01) return;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, ry / max(0.5, rx));
  const rg = c.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
  rg.addColorStop(0.0, `rgba(${r},${g},${b},${alpha.toFixed(3)})`);
  rg.addColorStop(0.5, `rgba(${r},${g},${b},${(alpha * 0.50).toFixed(3)})`);
  rg.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
  c.fillStyle = rg;
  c.beginPath(); c.arc(0, 0, rx, 0, PI * 2); c.fill();
  c.restore();
}

// Dark matted wet-fur clump + muted mountain-earth battle dust scuff
function drawFurMatting(c, x, y, rx, ry, alpha, rot = 0, far = false) {
  if (alpha <= 0.01) return;
  const dm = far ? 0.62 : 1.0;
  drawSoftTint(c, x, y, rx, ry, 34, 20, 13, alpha * 0.54 * dm, rot);
  drawSoftTint(c, x + rx * 0.12, y - ry * 0.10, rx * 0.58, ry * 0.50, 126, 104, 84, alpha * 0.22 * dm, rot);
}

function fillTaperedLens(c, pa, mx, my, pb, halfWidth, fillStyle, ox = 0, oy = 0, seed = 1) {
  const M = 8;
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
    const env = pow(sin(PI * t), 1.45);
    const jag = 0.82 + hash01(seed * 17.3 + i * 5.9) * 0.34;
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

// Organic fur-parted grizzly scar (blends naturally into brown coat — muted warm-tan undercoat, zero bright white tape!)
function drawFurScar(c, a, b, intensity, opts = {}) {
  if (intensity <= 0.02) return;
  const scale = opts.scale ?? 1.0;
  const bend = opts.bend ?? 1.0;
  const seed = opts.seed ?? (a[0] * 0.37 + b[1] * 0.53);
  const scab = opts.scab ?? 0;
  const dm = opts.far ? 0.62 : 1.0;

  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const mx = (a[0] + b[0]) * 0.5 + nx * bend;
  const my = (a[1] + b[1]) * 0.5 + ny * bend;

  const grow = mix(0.46, 1.0, smooth(clamp(intensity / 0.58, 0, 1)));
  const pa = [mix(mx, a[0], grow), mix(my, a[1], grow)];
  const pb = [mix(mx, b[0], grow), mix(my, b[1], grow)];

  // 1) Deep parted-fur shadow cleft (anchors scar inside the coat)
  fillTaperedLens(c, pa, mx, my, pb, 1.35 * scale, `rgba(34, 19, 12, ${(0.58 * intensity * dm).toFixed(3)})`, 0, 0, seed + 1);
  // 2) Subtle warm-ochre exposed undercoat / abraded skin rim (natural value matched to bear palette!)
  fillTaperedLens(c, pa, mx, my, pb, 0.68 * scale, `rgba(164, 124, 90, ${(0.54 * intensity * dm).toFixed(3)})`, nx * 0.42 * scale, ny * 0.42 * scale, seed + 2);
  // 3) Hairline muted dried-umber core only at heavy 65..100% trauma (low red saturation — 100% YouTube safe!)
  if (scab > 0.05) {
    fillTaperedLens(c, pa, mx, my, pb, 0.42 * scale, `rgba(98, 44, 34, ${(0.64 * scab * intensity * dm).toFixed(3)})`, 0, 0, seed + 3);
  }
}

export function drawBearTorsoWounds(c, rig, P) {
  const dmg = normalizeDamage(rig.damage);
  const tPct = dmg.torso;
  const nPct = dmg.neck;
  const hPct = dmg.hindLegs;

  if (tPct > 0) {
    const t1 = tier(tPct, 5, 34);
    const t2 = tier(tPct, 30, 68);
    const t3 = tier(tPct, 62, 100);
    if (t1 > 0.02) {
      drawFurMatting(c, ...P(0.56, -12), 14, 10, t1 * 0.72, -0.15);
      // Paired short shoulder-rib claw rakes
      drawFurScar(c, P(0.48, -16), P(0.62, -7), t1, { scale: 0.92, bend: 1.2, scab: t3 * 0.72 });
      drawFurScar(c, P(0.51, -11), P(0.64, -2), t1 * 0.88, { scale: 0.82, bend: 1.0, scab: t3 * 0.55 });
    }
    if (t2 > 0.02) {
      drawFurMatting(c, ...P(0.28, 6), 18, 11, t2 * 0.78, 0.14);
      drawFurScar(c, P(0.20, -4), P(0.34, 10), t2, { scale: 0.90, bend: -1.1, scab: t3 * 0.78 });
      drawFurScar(c, P(0.25, -8), P(0.38, 6), t2 * 0.85, { scale: 0.78, bend: -0.9, scab: t3 * 0.60 });
      drawFurScar(c, P(0.70, -22), P(0.82, -10), t2, { scale: 0.92, bend: 1.1, scab: t3 * 0.74 });
    }
    if (t3 > 0.02) {
      drawFurMatting(c, ...P(0.46, 12), 20, 12, t3 * 0.82, -0.06);
      drawFurMatting(c, ...P(0.74, -20), 15, 10, t3 * 0.75, 0.12);
      drawFurScar(c, P(0.36, -24), P(0.50, -15), t3, { scale: 0.96, bend: 1.3, scab: 0.84 });
      drawFurScar(c, P(0.56, 6), P(0.72, 16), t3, { scale: 0.88, bend: -1.0, scab: 0.78 });
      drawFurScar(c, P(0.14, 6), P(0.26, 17), t3 * 0.90, { scale: 0.82, bend: 0.9, scab: 0.72 });
    }
  }

  if (nPct > 0) {
    const n1 = tier(nPct, 6, 38);
    const n2 = tier(nPct, 35, 72);
    const n3 = tier(nPct, 66, 100);
    if (n1 > 0.02) {
      drawFurMatting(c, ...P(0.92, 4), 14, 11, n1 * 0.74, 0.2);
      drawFurScar(c, P(0.86, -6), P(0.98, 6), n1, { scale: 0.86, bend: 1.0, scab: n3 * 0.72 });
    }
    if (n2 > 0.02) {
      drawFurScar(c, P(0.88, -14), P(1.00, -4), n2, { scale: 0.82, bend: -0.9, scab: n3 * 0.74 });
      drawFurScar(c, P(0.88, 10), P(1.01, 20), n2 * 0.88, { scale: 0.78, bend: 0.9, scab: n3 * 0.65 });
    }
    if (n3 > 0.02) {
      drawFurMatting(c, ...P(0.95, 14), 15, 11, n3 * 0.78, -0.1);
      drawFurScar(c, P(0.84, 0), P(0.98, 12), n3, { scale: 0.90, bend: 1.2, scab: 0.82 });
    }
  }

  if (hPct > 0) {
    const h1 = tier(hPct, 8, 45);
    const h2 = tier(hPct, 42, 100);
    if (h1 > 0.02) {
      drawFurMatting(c, ...P(0.00, 4), 14, 11, h1 * 0.66, -0.2);
      drawFurScar(c, P(-0.08, -6), P(0.06, 8), h1, { scale: 0.86, bend: 1.0, scab: h2 * 0.72 });
    }
    if (h2 > 0.02) {
      drawFurScar(c, P(-0.04, -12), P(0.09, 2), h2, { scale: 0.88, bend: -0.9, scab: 0.78 });
    }
  }
}

export function drawBearLegWounds(c, leg, rig, far) {
  const dmg = normalizeDamage(rig.damage);
  const pct = leg.hind ? dmg.hindLegs : dmg.frontLegs;
  if (pct <= 0) return;

  const [rx, ry] = leg.root;
  const [jx, jy] = leg.joint;
  const [ax, ay] = leg.ankle;

  const t1 = tier(pct, 6, 38);
  const t2 = tier(pct, 34, 72);
  const t3 = tier(pct, 65, 100);

  if (t1 > 0.02) {
    drawFurMatting(c, mix(rx, jx, 0.55), mix(ry, jy, 0.55), 9, 7, t1 * 0.70, 0.2, far);
    drawFurScar(c, [mix(rx, jx, 0.42) - 4, mix(ry, jy, 0.42)], [mix(rx, jx, 0.72) + 4, mix(ry, jy, 0.72)], t1, { scale: 0.78, far, scab: t3 * 0.68 });
  }
  if (t2 > 0.02) {
    drawFurMatting(c, mix(jx, ax, 0.45), mix(jy, ay, 0.45), 8, 7, t2 * 0.72, -0.15, far);
    drawFurScar(c, [mix(jx, ax, 0.28) - 4, mix(jy, ay, 0.28)], [mix(jx, ax, 0.64) + 4, mix(jy, ay, 0.64)], t2, { scale: 0.74, far, scab: t3 * 0.74 });
  }
  if (t3 > 0.02) {
    drawFurScar(c, [jx - 5, jy - 2], [jx + 5, jy + 3], t3, { scale: 0.80, far, scab: 0.78 });
  }
}

// Per-expression anatomically-measured head scar coordinates in 192x168 cell space:
// STRICTLY avoids eyeballs, wet black nose leather, and lips/mouth/teeth!
// Every scar sits naturally on: cheek fur, brow ridge ABOVE eye, snout bridge BEHIND nose, jaw ruff, or ear rim!
const HEAD_WOUND_MAP = {
  // Profile closed/snarl/hurt/tired expressions (eye around [84..96, 67..86], nose around [126..148, 94..118], mouth [116..142, 120..144])
  profile: {
    cheekMat:   [56, 106, 18, 13],
    browMat:    [80,  48, 16,  9],
    jawMat:     [68, 134, 18, 10],
    cheekScars: [
      [[42, 92], [66, 106]],   // mid cheek fur rake (well behind & below eye!)
      [[46, 104], [72, 118]],  // parallel lower cheek rake
    ],
    browScars: [
      [[64, 46], [88, 52]],    // forehead scar cleanly ABOVE brow/eye!
      [[72, 39], [92, 44]],    // upper forehead nick
    ],
    bridgeScars: [
      [[104, 80], [120, 88]],  // short snout-bridge scratch strictly behind wet nose!
    ],
    jawScars: [
      [[54, 126], [78, 136]],  // shaggy jaw ruff scuff
    ],
    earNick: [34, 38],
  },
  // Roar cell (head pitched up: eye [78,56], high nose [138,34], open roaring mouth [106..144, 58..134])
  roar: {
    cheekMat:   [50, 96, 18, 14],
    browMat:    [66, 38, 14,  8],
    jawMat:     [56, 128, 16, 10],
    cheekScars: [
      [[34, 82], [58, 96]],
      [[38, 96], [62, 110]],
    ],
    browScars: [
      [[54, 36], [74, 40]],
    ],
    bridgeScars: [
      [[92, 40], [108, 36]],
    ],
    jawScars: [
      [[44, 120], [66, 134]],
    ],
    earNick: [24, 54],
  },
  // Bite cell (eye [98,66], nose [144,72], open mouth [104..148, 86..136])
  bite: {
    cheekMat:   [56, 98, 18, 13],
    browMat:    [84, 44, 15,  8],
    jawMat:     [64, 128, 16, 10],
    cheekScars: [
      [[40, 86], [66, 100]],
      [[44, 98], [70, 112]],
    ],
    browScars: [
      [[70, 42], [92, 48]],
    ],
    bridgeScars: [
      [[112, 62], [128, 66]],
    ],
    jawScars: [
      [[52, 122], [74, 134]],
    ],
    earNick: [36, 38],
  },
  // Dead-front cell (eyes [74,74] & [118,74], nose [96,108], mouth [96,132])
  front: {
    cheekMat:   [56, 104, 15, 12],
    browMat:    [96,  48, 18,  9],
    jawMat:     [134, 106, 15, 12],
    cheekScars: [
      [[44, 94], [64, 108]],   // left cheek fur (well outside left eye!)
      [[128, 96], [146, 108]], // right cheek fur (well outside right eye!)
    ],
    browScars: [
      [[78, 44], [104, 50]],   // forehead scar cleanly above both eyes!
    ],
    bridgeScars: [
      [[88, 86], [104, 90]],   // tiny bridge scratch between eyes & nose!
    ],
    jawScars: [
      [[60, 130], [80, 140]],
    ],
    earNick: [42, 32],
  },
};

export function drawBearHeadCellWounds(c, expr, pct) {
  if (pct <= 0) return;
  const t1 = tier(pct, 6, 36);
  const t2 = tier(pct, 32, 68);
  const t3 = tier(pct, 62, 100);
  const m = HEAD_WOUND_MAP[expr] || HEAD_WOUND_MAP.profile;

  // Tier 1 (6..36%): Cheek fur scuff + first short cheek rake (100% away from eye!)
  if (t1 > 0.02) {
    drawFurMatting(c, m.cheekMat[0], m.cheekMat[1], m.cheekMat[2], m.cheekMat[3], t1 * 0.62, 0.15);
    drawFurScar(c, m.cheekScars[0][0], m.cheekScars[0][1], t1, { scale: 1.35, bend: 1.4, scab: t3 * 0.68 });
  }
  // Tier 2 (32..68%): Parallel lower cheek rake + brow ridge bruise/scar ABOVE eye + snout bridge nick
  if (t2 > 0.02) {
    drawFurMatting(c, m.browMat[0], m.browMat[1], m.browMat[2], m.browMat[3], t2 * 0.56, -0.1);
    if (m.cheekScars[1]) {
      drawFurScar(c, m.cheekScars[1][0], m.cheekScars[1][1], t2 * 0.92, { scale: 1.20, bend: 1.2, scab: t3 * 0.72 });
    }
    drawFurScar(c, m.browScars[0][0], m.browScars[0][1], t2, { scale: 1.25, bend: -1.1, scab: t3 * 0.75 });
    drawFurScar(c, m.bridgeScars[0][0], m.bridgeScars[0][1], t2 * 0.85, { scale: 1.05, bend: 0.8, scab: t3 * 0.55 });
  }
  // Tier 3 (62..100%): Jaw-ruff matted fur + jaw scuff + upper forehead/ear veteran marks
  if (t3 > 0.02) {
    drawFurMatting(c, m.jawMat[0], m.jawMat[1], m.jawMat[2], m.jawMat[3], t3 * 0.68, 0.1);
    drawFurScar(c, m.jawScars[0][0], m.jawScars[0][1], t3, { scale: 1.22, bend: -1.2, scab: 0.80 });
    if (m.browScars[1]) {
      drawFurScar(c, m.browScars[1][0], m.browScars[1][1], t3 * 0.88, { scale: 1.08, bend: 0.9, scab: 0.72 });
    }
    // Subtle dark veteran ear-rim battle nick (never gore)
    drawSoftTint(c, m.earNick[0], m.earNick[1], 7, 5, 36, 20, 14, t3 * 0.65);
    drawFurScar(c, [m.earNick[0] - 5, m.earNick[1] - 2], [m.earNick[0] + 6, m.earNick[1] + 4], t3 * 0.9, { scale: 1.0, scab: 0.70 });
  }
}
