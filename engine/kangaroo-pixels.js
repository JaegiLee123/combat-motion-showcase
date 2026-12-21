import {alignFace} from './face-sampling.js?v=20261221_092647_codex';
// kangaroo-pixels.js — Animatable 24-Bone Adult Male Red Kangaroo (Osphranter rufus) Renderer (v2 Polished)
// Architecture matches sunbear-pixels.js / savanna / panthera:
//   - Body: Fully animatable procedural multi-bone 2D skeletal PixelLayer body (SCALE=2, 1px #18121c ink outline,
//           5-tone rust-terracotta + warm cream belly/chest shading, seamless continuous spline tail, unified joins)
//   - Head: Realistic 2D pixel-art caricature head sprite (art/kangaroo-head.png) dynamically mounted flush on p.head
//           with p.d & p.headAngle (neck-free, zero soft blur, matching cheetah-heads.png & panthera/faces.png!)

import { local, segment, mix, clamp, dist } from './build.js?v=20261221_092647_codex';
import { PixelLayer, packed, SCALE } from './fighter-pixels.js?v=20261221_092647_codex';

const RAD = Math.PI / 180;
export const KANGAROO_MAT_Y = 141;

export const kangarooParts = {
  tail: 1,
  farHind: 2,
  farFront: 4,
  body: 8,
  head: 16,
  nearHind: 32,
  nearFront: 64,
};
export const ALL_KANGAROO_PARTS = 1 | 2 | 4 | 8 | 16 | 32 | 64;

const PAL = {
  ink:        packed('18121c'),
  // 5-tone adult male Red Kangaroo rust-terracotta fur (calibrated to match art/kangaroo-head.png!)
  furDeep:    packed('4f1e13'),
  furDark:    packed('7f311b'),
  furMid:     packed('b74d24'),
  furHi:      packed('db7238'),
  furSpec:    packed('f09c60'),
  // Warm cream / sand chest, belly, inner thigh & ventral tail
  creamDeep:  packed('876a50'),
  creamDark:  packed('b09070'),
  creamMid:   packed('d7ba98'),
  creamHi:    packed('efe0c5'),
  // Dark umber-charcoal paws, hock soles & 4th-toe dagger claws
  pawDark:    packed('2a1f1e'),
  pawMid:     packed('4d3834'),
  pawHi:      packed('75564d'),
  clawDark:   packed('2e2624'),
  clawMid:    packed('7d7367'),
  clawHi:     packed('ded6c6'),
  nose:       packed('1d161b'),
  eyeAmber:   packed('e69d2c'),
};

function lerp(a, b, t) { return a + (b - a) * t; }
function easeSmooth(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }

function anatomicalIK(start, end, a, b, d, bendSign) {
  const dx = end[0] - start[0], dy = end[1] - start[1];
  const span = Math.max(0.001, Math.hypot(dx, dy));
  const reach = clamp(span, Math.abs(a - b) + 0.05, a + b - 0.05);
  const along = (a * a - b * b + reach * reach) / (2 * reach);
  const off = Math.sqrt(Math.max(0, a * a - along * along));
  const ux = dx / span, uy = dy / span;
  const s = d * bendSign;
  return [
    start[0] + ux * along + s * uy * off,
    start[1] + uy * along - s * ux * off,
  ];
}

export function kangarooFrontElbow(shoulder, wrist, uF, lF, d) {
  return anatomicalIK(shoulder, wrist, uF, lF, d, -1);
}
export function kangarooHindKnee(hip, hock, uH, lH, d) {
  return anatomicalIK(hip, hock, uH, lH, d, +1);
}

// Build a continuous, 24-bone anatomically verified adult male Red Kangaroo pose
export function makeKangarooPose(opts = {}) {
  const {
    cx = 160,
    floorY = KANGAROO_MAT_Y,
    d = 1,
    scale = 1.0,
    kick01 = 0,
    clinch01 = 0,
    toppled01 = 0,
    breathPhase = 0,
    headPitch = 0,
    tailLift = 0,
    pawTargets = null,
  } = opts;

  const s = scale;
  const k = clamp(kick01, 0, 1);
  const kEase = easeSmooth(k);
  const cl = clamp(clinch01, 0, 1);
  const top = clamp(toppled01, 0, 1);
  const tEase = easeSmooth(top);
  const breath = Math.sin(breathPhase) * 0.75 * s * (1 - tEase);

  // 1. PELVIS ROOT
  const hipX = cx + d * lerp(lerp(-2.5, -13.5, kEase), -5.0, tEase) * s;
  const hipY = floorY - lerp(lerp(28.5, 31.5, kEase), 11.2, tEase) * s + breath * 0.35;

  // 2. THREE-SEGMENT UPRIGHT MACROPOD S-SPINE: pelvis -> lumbar -> chest -> muscular compact neck -> head
  const pelvisDeg   = lerp(lerp(-78, -115, kEase), -162, tEase);
  const lumbarDeg   = lerp(lerp(-82, -108, kEase), -166, tEase);
  const thoracicDeg = lerp(lerp(-66,  -92, kEase), -154, tEase);

  const lenLumbar   = 15.6 * s;
  const lenThoracic = 15.8 * s;

  const pelFrame = local([hipX, hipY], d, pelvisDeg);
  const lumbar   = pelFrame(lenLumbar, 0);
  const lumFrame = local(lumbar, d, lumbarDeg);
  const chest    = lumFrame(lenThoracic, 0);
  const thoFrame = local(chest, d, thoracicDeg);

  // Compact muscular cervical neck bridging smoothly into rear cranium & jawline (ZERO lollipop-neck gap!)
  const neckBase  = thoFrame(3.8 * s, -0.4 * s);
  const neckDeg   = lerp(lerp(-68, -78, kEase), -140, tEase);
  const neckFrame = local(neckBase, d, neckDeg);
  const neckTip   = neckFrame(6.2 * s, 0);

  // Head anchor sits right inside the top of the cervical column so jawline locks organically into chest/neck!
  const head = [
    neckTip[0] + d * lerp(lerp(1.4, 0.8, kEase), -0.6, tEase) * s,
    neckTip[1] - lerp(lerp(1.2, 0.8, kEase), 0.2, tEase) * s + breath * 0.4,
  ];
  const headAngle = lerp(lerp(2, -7, kEase), -34, tEase) + headPitch;

  // 3. FIVE-SEGMENT CONTINUOUS MUSCULAR PENTAPEDAL TRIPOD TAIL (tail[0..4])
  const tailBase = [
    hipX - d * lerp(3.6, 2.0, tEase) * s,
    hipY + lerp(3.6, 1.4, tEase) * s,
  ];
  const tailYFloor = floorY - 2.4 * s - tailLift * 10.0 * s;
  const tail = [
    tailBase,
    [
      hipX - d * lerp(lerp(13.2, 11.2, kEase), 14.0, tEase) * s,
      lerp(lerp(hipY + 10.6 * s, floorY - 14.0 * s, kEase), floorY - 6.8 * s, tEase),
    ],
    [
      hipX - d * lerp(lerp(22.8, 16.8, kEase), 25.5, tEase) * s,
      Math.min(floorY - 2.5 * s, lerp(lerp(floorY - 6.2 * s, floorY - 4.0 * s, kEase), floorY - 3.4 * s, tEase)),
    ],
    [
      hipX - d * lerp(lerp(33.5, 26.5, kEase), 36.2, tEase) * s,
      Math.min(floorY - 2.0 * s, tailYFloor + lerp(0, 0.4 * s, kEase)),
    ],
    [
      hipX - d * lerp(lerp(44.5, 37.5, kEase), 46.0, tEase) * s,
      Math.min(floorY - 1.5 * s, tailYFloor - lerp(0.8 * s, 0.0, kEase) + tEase * 0.6 * s),
    ],
  ];

  // 4. HYPERTROPHIED MALE FORELIMBS (jacked adult male Red Kangaroo arms poised in tight grappling guard!)
  const frontShoulders = [
    [chest[0] - d * lerp(2.0, 1.2, tEase) * s, chest[1] + lerp(1.4, 2.0, tEase) * s],
    [chest[0] + d * lerp(5.0, 3.6, tEase) * s, chest[1] + lerp(-0.2, -1.6, tEase) * s],
  ];
  const uF = 11.6 * s;
  const lF = 11.2 * s;
  const maxFrontReach = (uF + lF) * 0.96;

  const frontWrists = [0, 1].map(j => {
    let pt;
    if (pawTargets?.['front' + j]) {
      pt = pawTargets['front' + j].slice();
    } else {
      const gX = j === 0
        ? lerp(lerp(11.5, 18.0, cl), 15.0, kEase)
        : lerp(lerp(19.5, 24.0, cl), 20.5, kEase);
      const gY = j === 0
        ? lerp(lerp(6.4, 2.4, cl), 2.8, kEase)
        : lerp(lerp(3.8, -1.5, cl), 0.8, kEase);
      const guardPt = [
        frontShoulders[j][0] + d * gX * s,
        frontShoulders[j][1] + gY * s + breath * (j ? 0.6 : 0.9),
      ];
      const topPt = [
        frontShoulders[j][0] + d * (j ? 10.5 : 4.5) * s,
        frontShoulders[j][1] - (j ? 11.5 : 9.0) * s,
      ];
      pt = mix(guardPt, topPt, tEase);
    }
    const sh = frontShoulders[j];
    const sp = dist(sh, pt);
    if (sp > maxFrontReach) pt = mix(sh, pt, maxFrontReach / sp);
    return pt;
  });

  const frontElbows = [0, 1].map(j => kangarooFrontElbow(frontShoulders[j], frontWrists[j], uF, lF, d));
  const frontPaws = [0, 1].map(j => {
    const wri = frontWrists[j];
    const elb = frontElbows[j];
    const ang = Math.atan2(wri[1] - elb[1], (wri[0] - elb[0]) * d);
    const pawAng = ang * 0.45 + 0.36;
    return [
      wri[0] + d * Math.cos(pawAng) * 3.5 * s,
      wri[1] + Math.sin(pawAng) * 3.5 * s,
    ];
  });

  // 5. MASSIVE MACROPOD HINDLIMBS
  const hindHips = [
    [hipX - d * 1.4 * s, hipY + 2.6 * s],
    [hipX + d * 4.6 * s, hipY + 1.0 * s],
  ];
  const uH = 16.6 * s;
  const lH = 21.4 * s;
  const maxHindReach = (uH + lH) * 0.95;

  const hindHocks = [0, 1].map(j => {
    let hock;
    if (pawTargets?.['hind' + j]) {
      hock = pawTargets['hind' + j].slice();
    } else {
      const standHock = [
        hipX + d * (j ? 4.8 : -4.4) * s,
        floorY - 3.6 * s,
      ];
      const kickHock = [
        hipX + d * (j ? 26.8 : 21.8) * s,
        hipY - (j ? 5.8 : 1.8) * s,
      ];
      const topHock = [
        hipX + d * (j ? 23.0 : 15.0) * s,
        floorY - (j ? 16.5 : 22.0) * s,
      ];
      hock = mix(mix(standHock, kickHock, kEase), topHock, tEase);
    }
    const hh = hindHips[j];
    const sp = dist(hh, hock);
    if (sp > maxHindReach) hock = mix(hh, hock, maxHindReach / sp);
    hock[1] = Math.min(hock[1], floorY - 2.6 * s);
    return hock;
  });

  const hindKnees = [0, 1].map(j => kangarooHindKnee(hindHips[j], hindHocks[j], uH, lH, d));

  const footLen = 17.8 * s;
  const hindToes = [0, 1].map(j => {
    const hock = hindHocks[j];
    const fDeg = lerp(lerp(4, j ? -10 : -4, kEase), j ? -28 : -40, tEase) * RAD;
    const tip = [
      hock[0] + d * Math.cos(fDeg) * footLen,
      hock[1] + Math.sin(fDeg) * footLen,
    ];
    tip[1] = Math.min(tip[1], floorY - 1.4 * s);
    return tip;
  });

  return {
    isKangaroo: true,
    d, scale: s,
    kick01: k, clinch01: cl, toppled01: top,
    hip: [hipX, hipY], lumbar, chest, neckBase, neckTip, head,
    pelvisDeg, lumbarDeg, thoracicDeg, neckDeg, headAngle,
    tail,
    frontShoulders, frontElbows, frontWrists, frontPaws,
    hindHips, hindKnees, hindHocks, hindToes,
    shoulders: frontShoulders, elbows: frontElbows, hands: frontWrists, fists: frontPaws,
    knees: hindKnees, ankles: hindHocks, feet: hindToes,
  };
}

// Helper: build a continuous smooth ribbon polygon along polyline pts[] with per-point (topW, botW) half-widths!
function tailRibbonPoly(pts, topWidths, botWidths, d) {
  const n = pts.length;
  const upper = [], lower = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const tx = next[0] - prev[0], ty = next[1] - prev[1];
    const len = Math.max(0.001, Math.hypot(tx, ty));
    // Consistent dorsal normal pointing UP/BACK (-Y when going backward -d!)
    let nx = -ty / len, ny = tx / len;
    if (ny > 0) { nx = -nx; ny = -ny; } // ensure dorsal side is always -Y (top)!
    upper.push(pts[i][0] + nx * topWidths[i], pts[i][1] + ny * topWidths[i]);
    lower.push([pts[i][0] - nx * botWidths[i], pts[i][1] - ny * botWidths[i]]);
  }
  // Taper tip smoothly beyond last node
  const last = pts[n - 1], prev = pts[n - 2];
  const dx = last[0] - prev[0], dy = last[1] - prev[1];
  const dl = Math.max(0.001, Math.hypot(dx, dy));
  const tipX = last[0] + (dx / dl) * Math.max(1.2, topWidths[n - 1] * 1.4);
  const tipY = last[1] + (dy / dl) * Math.max(0.5, topWidths[n - 1] * 0.6);
  upper.push(tipX, tipY);
  for (let i = n - 1; i >= 0; i--) {
    upper.push(lower[i][0], lower[i][1]);
  }
  return upper;
}

export function createKangarooRenderer(headImg = null) {
  const layer = new PixelLayer();
  const limbBuf = new PixelLayer();
  const bodyBuf = new PixelLayer();
  const idMap = (x, y) => [x, y];

  // Draw tightly-anchored curved grasping foreclaws (ZERO gap between paw and claws!)
  function drawForeClaws(target, paw, dir, deg, scale, isFar) {
    const at = local(paw, dir, deg);
    const cMain = isFar ? PAL.clawDark : PAL.clawMid;
    const cTip  = isFar ? PAL.clawMid  : PAL.clawHi;
    for (const k of [-1, 0, 1]) {
      const cAt = local(at(0.3 * scale, k * 1.25 * scale), dir, deg + k * 12 + 12);
      const len = 3.6 * scale;
      target.shape(2, [
        -0.4 * scale, -0.65 * scale,
        len * 0.55, -0.80 * scale,
        len, 0.70 * scale,
        len * 0.45, 0.48 * scale,
        -0.4 * scale, 0.60 * scale,
      ], (x, y) => cAt(x, y), cMain, PAL.ink);
      target.shape(1, [len * 0.25, -0.35 * scale, len * 0.85, 0.25 * scale], (x, y) => cAt(x, y), cTip, PAL.ink);
    }
  }

  // Draw iconic oversized 4th-toe lethal dagger claw (7-10cm macropod weapon!)
  function drawFourthToeClaw(target, toe, dir, deg, scale, isFar, kickBoost) {
    const at = local(toe, dir, deg);
    const len = (6.4 + kickBoost * 2.2) * scale;
    const cMain = isFar ? PAL.clawDark : PAL.clawMid;
    const cTip  = isFar ? PAL.clawMid  : PAL.clawHi;
    target.shape(2, [
      -1.2 * scale, -1.35 * scale,
       len * 0.50,  -1.50 * scale,
       len * 0.92,  -0.30 * scale,
       len,          0.92 * scale,
       len * 0.55,   0.72 * scale,
      -1.0 * scale,  1.15 * scale,
    ], at, cMain, PAL.ink);
    target.shape(1, [len * 0.15, -0.80 * scale, len * 0.85, 0.05 * scale], at, cTip, PAL.ink);
    const subAt = local(at(-0.8 * scale, 1.2 * scale), dir, deg + 12);
    target.shape(2, [
      -0.4 * scale, -0.58 * scale, len * 0.50, -0.45 * scale, len * 0.54, 0.62 * scale, -0.4 * scale, 0.58 * scale,
    ], (x, y) => subAt(x, y), PAL.clawDark, PAL.ink);
  }

  // 1. HYPERTROPHIED MALE FORELIMB (Jacked Deltoid/Bicep -> Vascular Forearm -> Blended Umber Forepaw!)
  function drawFrontLimb(target, jIdx, isFar, p) {
    limbBuf.clear();
    const s = p.scale;
    const sh  = p.frontShoulders[jIdx];
    const elb = p.frontElbows[jIdx];
    const wri = p.frontWrists[jIdx];
    const paw = p.frontPaws[jIdx];

    const cDeep = isFar ? PAL.furDeep : PAL.furDark;
    const cMid  = isFar ? PAL.furDark : PAL.furMid;
    const cHi   = isFar ? PAL.furMid  : PAL.furHi;
    const cSpec = isFar ? PAL.furHi   : PAL.furSpec;

    const wU = 5.5 * s; // Signature jacked adult male Red Kangaroo shoulder & bicep!
    const wL = 4.2 * s; // Muscular grappling forearm

    // Muscular Humerus (smooth organic 9-point contour)
    const up = segment(sh, elb, p.d, 1);
    limbBuf.shape(0, [
      -0.22, -wU * 0.78,  0.08, -wU * 1.12,  0.42, -wU * 1.18,  0.80, -wU * 0.86,
       1.12, -0.06 * wU,  0.94,  wU * 0.84,  0.54,  wU * 1.06,  0.14,  wU * 0.96, -0.20, wU * 0.66,
    ], up, cDeep, PAL.ink);
    limbBuf.shape(0, [
      0.00, -wU * 0.78,  0.34, -wU * 1.04,  0.76, -wU * 0.68,  0.86, -wU * 0.16,  0.56, wU * 0.28,  0.06, wU * 0.24,
    ], up, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [
        0.10, -wU * 0.76,  0.44, -wU * 0.94,  0.74, -wU * 0.48,  0.24, -wU * 0.24,
      ], up, cHi, PAL.ink);
      limbBuf.shape(1, [0.20, -wU * 0.80, 0.56, -wU * 0.76], up, cSpec, PAL.ink);
    }

    // Thick Tapered Forearm
    const lo = segment(elb, wri, p.d, 1);
    limbBuf.shape(0, [
      -0.12, -wL * 0.86,  0.28, -wL * 1.06,  0.68, -wL * 0.88,  0.98, -wL * 0.58,
       1.10,  0,          0.98,  wL * 0.62,  0.62,  wL * 0.88,  0.24,  wL * 0.94, -0.12, wL * 0.74,
    ], lo, cDeep, PAL.ink);
    limbBuf.shape(0, [
      0.04, -wL * 0.74,  0.46, -wL * 0.84,  0.88, -wL * 0.34,  0.78, wL * 0.16,  0.12, wL * 0.18,
    ], lo, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [0.14, -wL * 0.68, 0.58, -wL * 0.64, 0.76, -wL * 0.24, 0.20, -wL * 0.22], lo, cHi, PAL.ink);
    }

    // Naturally blended dark umber-brown forepaw (warm transition collar at wrist!)
    const pawSeg = segment(wri, paw, p.d, 1);
    limbBuf.shape(0, [
      -0.25, -2.5 * s,  0.25, -3.0 * s,  0.85, -2.6 * s,  1.22, -1.3 * s,
       1.25,  1.2 * s,  0.75,  2.5 * s,  0.15,  2.6 * s, -0.25,  2.1 * s,
    ], pawSeg, isFar ? PAL.pawDark : PAL.pawMid, PAL.ink);
    limbBuf.shape(0, [
      0.20, -2.2 * s,  1.05, -1.6 * s,  1.15,  0.9 * s,  0.28,  1.9 * s,
    ], pawSeg, PAL.pawDark, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [0.12, -2.0 * s, 0.82, -1.5 * s, 0.72, -0.2 * s, 0.14, -0.4 * s], pawSeg, PAL.pawHi, PAL.ink);
    }

    const sock = [sh[0] * SCALE, sh[1] * SCALE, (5.4 * s * SCALE) ** 2];
    limbBuf.join(target, PAL.ink, sock);

    const pawDeg = Math.atan2(paw[1] - wri[1], (paw[0] - wri[0]) * p.d) / RAD;
    drawForeClaws(target, paw, p.d, pawDeg, s, isFar);
  }

  // 2. MASSIVE ORGANIC MACROPOD HINDLIMB (Smooth Curved Haunch -> Muscular Gastrocnemius/Achilles -> Elongated Foot!)
  function drawHindLimb(target, jIdx, isFar, p) {
    limbBuf.clear();
    const s = p.scale;
    const hip  = p.hindHips[jIdx];
    const knee = p.hindKnees[jIdx];
    const hock = p.hindHocks[jIdx];
    const toe  = p.hindToes[jIdx];

    const cDeep = isFar ? PAL.furDeep : PAL.furDark;
    const cMid  = isFar ? PAL.furDark : PAL.furMid;
    const cHi   = isFar ? PAL.furMid  : PAL.furHi;
    const cSpec = isFar ? PAL.furHi   : PAL.furSpec;
    const cBel  = isFar ? PAL.creamDeep : PAL.creamMid;

    const wU = 8.6 * s;
    const wL = 4.8 * s;

    // 1) Smooth Curved Teardrop Haunch / Femur (10-point curved organic silhouette!)
    const up = segment(hip, knee, p.d, 1);
    limbBuf.shape(0, [
      -0.28, -wU * 0.76,  -0.02, -wU * 1.12,  0.34, -wU * 1.20,  0.68, -wU * 0.96,  0.96, -wU * 0.56,
       1.12,  0.04 * wU,   0.92,  wU * 0.62,  0.58,  wU * 0.98,  0.18,  wU * 1.06, -0.24,  wU * 0.78,
    ], up, cDeep, PAL.ink);
    limbBuf.shape(0, [
      -0.12, -wU * 0.78,  0.22, -wU * 1.04,  0.58, -wU * 0.88,  0.88, -wU * 0.42,
       0.78,  wU * 0.18,  0.32,  wU * 0.36, -0.06,  wU * 0.24,
    ], up, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [
        0.06, -wU * 0.80,  0.42, -wU * 0.94,  0.76, -wU * 0.48,  0.54, -wU * 0.16,  0.16, -wU * 0.22,
      ], up, cHi, PAL.ink);
      limbBuf.shape(1, [0.16, -wU * 0.80, 0.54, -wU * 0.76], up, cSpec, PAL.ink);
      // Warm cream lower-thigh blend
      limbBuf.shape(0, [0.24, wU * 0.38, 0.76, wU * 0.24, 0.74, wU * 0.56, 0.26, wU * 0.72], up, cBel, PAL.ink);
    }

    // 2) Long Spring Tibia + Thick Upper Gastrocnemius tapering into Achilles Tendon
    const lo = segment(knee, hock, p.d, 1);
    limbBuf.shape(0, [
      -0.12, -wL * 0.96,  0.18, -wL * 1.18,  0.48, -wL * 0.96,  0.78, -wL * 0.62,  1.06, -wL * 0.48,
       1.14,  0.16 * wL,  1.00,  wL * 0.58,  0.64,  wL * 0.68,  0.24,  wL * 0.96, -0.10,  wL * 0.82,
    ], lo, cDeep, PAL.ink);
    limbBuf.shape(0, [
      0.02, -wL * 0.84,  0.34, -wL * 0.94,  0.78, -wL * 0.44,  0.92, -wL * 0.18,  0.76, wL * 0.16,  0.12, wL * 0.22,
    ], lo, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [0.10, -wL * 0.80, 0.42, -wL * 0.78, 0.72, -wL * 0.34, 0.20, -wL * 0.24], lo, cHi, PAL.ink);
    }

    // 3) Elongated Metatarsal Kangaroo Foot + Curved Hock Heel + Dark Toe Pad
    const footSeg = segment(hock, toe, p.d, 1);
    limbBuf.shape(0, [
      -0.14, -2.1 * s,  0.10, -3.1 * s,  0.52, -2.6 * s,  0.88, -2.0 * s,  1.06, -1.2 * s,
       1.08,  1.2 * s,  0.84,  2.1 * s,  0.06,  2.2 * s, -0.14,  1.0 * s,
    ], footSeg, isFar ? PAL.creamDeep : PAL.creamDark, PAL.ink);
    limbBuf.shape(0, [
      0.04, -2.2 * s, 0.72, -1.7 * s, 0.74, 0.3 * s, 0.04, 0.5 * s,
    ], footSeg, isFar ? PAL.creamDark : PAL.creamMid, PAL.ink);
    limbBuf.shape(0, [
      0.72, -1.9 * s, 1.04, -1.2 * s, 1.06, 1.2 * s, 0.72, 1.8 * s,
    ], footSeg, PAL.pawDark, PAL.ink);

    const sock = [hip[0] * SCALE, hip[1] * SCALE, (6.8 * s * SCALE) ** 2];
    limbBuf.join(target, PAL.ink, sock);

    const footDeg = Math.atan2(toe[1] - hock[1], (toe[0] - hock[0]) * p.d) / RAD;
    drawFourthToeClaw(target, toe, p.d, footDeg + 3, s, isFar, p.kick01);
  }

  // 3. SEAMLESS UNIFIED TORSO + CONTINUOUS SPLINE TAIL + MUSCULAR NECK (ZERO RECTANGULAR SEAMS!)
  function drawBodyAndTail(target, p) {
    bodyBuf.clear();
    const s = p.scale;
    const pelSeg  = segment(p.hip, p.lumbar, p.d, 1);
    const thoSeg  = segment(p.lumbar, p.chest, p.d, 1);
    const neckSeg = segment(p.neckBase, p.neckTip, p.d, 1);

    // A. CONTINUOUS 5-NODE MUSCULAR TAIL RIBBON (ZERO rectangular block cuts, smooth tapered dark tip!)
    const tFull = tailRibbonPoly(p.tail, [6.6*s, 5.2*s, 3.8*s, 2.5*s, 1.2*s], [6.4*s, 5.0*s, 3.6*s, 2.3*s, 1.1*s], p.d);
    const tMid  = tailRibbonPoly(p.tail, [5.4*s, 4.2*s, 3.0*s, 1.8*s, 0.7*s], [1.4*s, 1.0*s, 0.6*s, 0.3*s, 0.1*s], p.d);
    const tHi   = tailRibbonPoly(p.tail.slice(0, 4), [4.6*s, 3.5*s, 2.3*s, 1.2*s], [-1.4*s, -1.0*s, -0.6*s, -0.2*s], p.d);
    const tVent = tailRibbonPoly(p.tail.slice(0, 4), [-1.8*s, -1.5*s, -1.1*s, -0.7*s], [5.8*s, 4.5*s, 3.2*s, 1.9*s], p.d);
    const tTip  = tailRibbonPoly(p.tail.slice(3, 5), [2.5*s, 1.2*s], [2.3*s, 1.1*s], p.d);

    bodyBuf.shape(0, tFull, idMap, PAL.furDark, PAL.ink);
    bodyBuf.shape(0, tMid,  idMap, PAL.furMid,  PAL.ink);
    bodyBuf.shape(0, tHi,   idMap, PAL.furHi,   PAL.ink);
    bodyBuf.shape(0, tVent, idMap, PAL.creamDark, PAL.ink);
    bodyBuf.shape(0, tTip,  idMap, PAL.pawDark, PAL.ink);

    // B. HEAVY PEAR-SHAPED PELVIS & LOWER BELLY
    bodyBuf.shape(0, [
      -0.38, -8.8 * s,  0.12, -12.6 * s,  0.82, -11.4 * s,  1.24, -8.4 * s,
       1.26,  9.6 * s,  0.64,  12.4 * s,  0.04,  12.6 * s, -0.36,  8.8 * s,
    ], pelSeg, PAL.furDark, PAL.ink);

    // C. MUSCULAR MALE THORACIC CHEST
    bodyBuf.shape(0, [
      -0.28, -9.8 * s,  0.22, -11.0 * s,  0.84, -9.8 * s,  1.28, -6.8 * s,
       1.32,  7.8 * s,  0.88,  10.8 * s,  0.28, 10.6 * s, -0.24,  8.8 * s,
    ], thoSeg, PAL.furDark, PAL.ink);

    // D. COMPACT MUSCULAR CERVICAL NECK (flares smoothly into shoulders at base & locks into head cranium at tip!)
    bodyBuf.shape(0, [
      -0.32, -7.8 * s,  0.34, -7.0 * s,  1.15, -5.8 * s,
       1.22,  6.2 * s,  0.38,  7.2 * s, -0.30,  7.6 * s,
    ], neckSeg, PAL.furDark, PAL.ink);

    // E. MULTI-TONE RUST-TERRACOTTA DORSAL FUR SHADING
    bodyBuf.shape(0, [
      -0.18, -10.6 * s,  0.34, -11.6 * s,  0.96, -9.8 * s,
       0.92,   2.2 * s,  0.18,   3.0 * s, -0.18,  0.4 * s,
    ], pelSeg, PAL.furMid, PAL.ink);
    bodyBuf.shape(0, [
      -0.14, -9.4 * s,  0.38, -10.0 * s,  0.98, -8.6 * s,
       1.00,  2.0 * s,  0.28,   2.6 * s, -0.14,  1.4 * s,
    ], thoSeg, PAL.furMid, PAL.ink);
    bodyBuf.shape(0, [
      -0.14, -6.4 * s,  0.52, -5.8 * s,  1.08, -4.8 * s,
       1.04,  2.0 * s, -0.10,  2.8 * s,
    ], neckSeg, PAL.furMid, PAL.ink);

    // Sunlit rust-orange back & shoulder highlights
    bodyBuf.shape(0, [
      0.04, -10.6 * s,  0.52, -10.4 * s,  0.88, -7.8 * s,  0.36, -6.2 * s,
    ], pelSeg, PAL.furHi, PAL.ink);
    bodyBuf.shape(0, [
      0.06, -9.0 * s,  0.58, -9.2 * s,  0.94, -6.8 * s,  0.44, -5.2 * s,
    ], thoSeg, PAL.furHi, PAL.ink);
    bodyBuf.shape(0, [
      0.06, -5.6 * s,  0.76, -5.0 * s,  0.84, -2.4 * s,  0.14, -2.8 * s,
    ], neckSeg, PAL.furHi, PAL.ink);
    bodyBuf.shape(1, [0.18, -8.6 * s, 0.78, -8.2 * s], thoSeg, PAL.furSpec, PAL.ink);

    // F. ICONIC WARM CREAM / SAND CHEST & LOWER BELLY FUR PATCH
    bodyBuf.shape(0, [
      0.06,  3.2 * s,  0.98,  2.6 * s,  1.14,  8.6 * s,
      0.66, 11.4 * s,  0.08, 11.2 * s,
    ], pelSeg, PAL.creamDark, PAL.ink);
    bodyBuf.shape(0, [
      0.18,  4.8 * s,  0.96,  4.2 * s,  1.06,  8.8 * s,
      0.62, 10.6 * s,  0.18,  9.8 * s,
    ], pelSeg, PAL.creamMid, PAL.ink);
    bodyBuf.shape(0, [
      0.34,  6.4 * s,  0.86,  6.0 * s,  0.90,  8.8 * s,  0.40, 9.2 * s,
    ], pelSeg, PAL.creamHi, PAL.ink);

    bodyBuf.shape(0, [
      0.04,  2.4 * s,  1.08,  2.0 * s,  1.18,  7.4 * s,
      0.78,  9.8 * s,  0.14,  9.6 * s,
    ], thoSeg, PAL.creamDark, PAL.ink);
    bodyBuf.shape(0, [
      0.16,  3.6 * s,  1.06,  3.2 * s,  1.10,  7.4 * s,
      0.72,  9.0 * s,  0.22,  8.6 * s,
    ], thoSeg, PAL.creamMid, PAL.ink);
    bodyBuf.shape(0, [
      0.32,  4.8 * s,  0.96,  4.6 * s,  0.98,  7.4 * s,  0.42, 7.8 * s,
    ], thoSeg, PAL.creamHi, PAL.ink);

    // Cream throat strip flowing cleanly up into head's cream chin/cheek
    bodyBuf.shape(0, [
      -0.06, 2.2 * s,  1.06, 1.8 * s,  1.12, 5.4 * s,  -0.04, 6.2 * s,
    ], neckSeg, PAL.creamMid, PAL.ink);

    bodyBuf.join(target, PAL.ink);
  }

  function drawProceduralHead(target, p) {
    const s = p.scale;
    const at = local(p.head, p.d, p.headAngle);
    target.shape(2, [-3 * s, -6 * s, -7 * s, -22 * s, -2 * s, -23 * s, 2 * s, -8 * s], at, PAL.furDark, PAL.ink);
    target.shape(2, [-6 * s, -6 * s, -12 * s, -20 * s, -7 * s, -22 * s, -1 * s, -7 * s], at, PAL.furMid, PAL.ink);
    target.shape(2, [
      -8 * s, -6 * s, -2 * s, -9 * s, 7 * s, -6 * s, 16 * s, -2 * s,
      15 * s,  3 * s,  5 * s,  6 * s, -5 * s,  6 * s, -9 * s,  1 * s,
    ], at, PAL.furMid, PAL.ink);
    target.shape(0, [4 * s, -1 * s, 14 * s, 0 * s, 13 * s, 3 * s, 4 * s, 4 * s], at, PAL.creamHi, PAL.ink);
    target.shape(2, [13.5 * s, -2.5 * s, 16.5 * s, -1.5 * s, 16 * s, 1 * s, 13.5 * s, 0.5 * s], at, PAL.nose, PAL.ink);
    target.shape(0, [2 * s, -5 * s, 5.5 * s, -4.5 * s, 5 * s, -2 * s, 2 * s, -2.5 * s], at, PAL.ink, PAL.ink);
    target.shape(0, [3.2 * s, -4.3 * s, 4.4 * s, -4.1 * s, 4.2 * s, -3.1 * s, 3.1 * s, -3.3 * s], at, PAL.eyeAmber, PAL.ink);
  }

  // Mount realistic 2D pixel-art caricature Red Kangaroo head flush onto compact muscular neck!
  function drawHeadSprite(ctx, p) {
    const s = p.scale;
    const iw = headImg.naturalWidth || headImg.width;
    const ih = headImg.naturalHeight || headImg.height;
    const dh = 35.5 * s;
    const dw = dh * (iw / Math.max(1, ih));
    // Lower pivot (-0.68 instead of -0.74) locks head flush down into upper neck with ZERO step/lollipop look!
    const ox = -dw * 0.42;
    const oy = -dh * 0.68;
    ctx.save();
    ctx.translate(p.head[0], p.head[1]);
    ctx.scale(p.d, 1);
    ctx.rotate(p.headAngle * RAD);
    alignFace(ctx);
    ctx.drawImage(headImg, ox, oy, dw, dh);
    ctx.restore();
  }

  return function drawKangaroo(ctx, p, parts = ALL_KANGAROO_PARTS) {
    const backMask = kangarooParts.farHind | kangarooParts.farFront | kangarooParts.body | kangarooParts.tail;
    const frontMask = kangarooParts.nearHind | kangarooParts.nearFront;

    if (parts & backMask) {
      layer.clear();
      if (parts & kangarooParts.farHind)  drawHindLimb(layer, 1, true, p);
      if (parts & kangarooParts.farFront) drawFrontLimb(layer, 1, true, p);
      if (parts & (kangarooParts.body | kangarooParts.tail)) drawBodyAndTail(layer, p);
      layer.flush(ctx);
    }
    if (parts & kangarooParts.head) {
      if (headImg) {
        drawHeadSprite(ctx, p);
      } else {
        layer.clear();
        drawProceduralHead(layer, p);
        layer.flush(ctx);
      }
    }
    if (parts & frontMask) {
      layer.clear();
      if (parts & kangarooParts.nearHind)  drawHindLimb(layer, 0, false, p);
      if (parts & kangarooParts.nearFront) drawFrontLimb(layer, 0, false, p);
      layer.flush(ctx);
    }
  };
}
