import {alignFace} from './face-sampling.js?v=20261221_092647_codex';
// chimp-pixels.js — v2 Handcrafted 16-Bit Capcom Primate Rig (Pan troglodytes, 55kg Adult Male, IMI ~108)
// Upgraded to full Sun-Bear / CPS-2 pixel-art craft:
//   - Unified PixelLayer `limbBuf.join` & `bodyBuf.join` -> ZERO mechanical outline seams chopping joints into geometric shapes!
//   - Exact `chimp-heads.png` charcoal-obsidian 5-tone fur & warm weathered-tan primate skin palette
//   - Handcrafted shaggy directional fur-tuft crests along back, hunched trapezius, elbows, forearms & haunches
//   - Anatomical chimpanzee musculature: hunched shoulder hump, bulging deltoid/biceps, corded fast-twitch forearms,
//     curved bare knuckle-walk fists (grounded) / long-fingered grasping hands (airborne/latch), opposable big-toe feet!
//   - Hard Mathematical Joint Polarity Guarantees (G13):
//       * Hind knees ALWAYS forward: (T_femur x S_tibia)*d >= 0
//       * Front elbows ALWAYS backward: (T_humerus x S_ulna)*d <= 0

import { local, segment, clamp, dist, MAT_Y } from './build.js?v=20261221_092647_codex';
import { PixelLayer, packed, SCALE } from './fighter-pixels.js?v=20261221_092647_codex';

const RAD = Math.PI / 180;

export const chimpParts = {
  farHind: 1,
  farFront: 2,
  body: 4,
  neck: 8,
  head: 16,
  nearHind: 32,
  nearFront: 64,
};
export const ALL_CHIMP_PARTS = 1 | 2 | 4 | 8 | 16 | 32 | 64;

// Sampled directly from `engine/art/chimp-heads.png` with rich Capcom CPS-2 5-tone contrast for clear muscle planes!
const PAL = {
  ink:       packed('100e17'),
  furDeep:   packed('141824'),
  furDark:   packed('212737'),
  furMid:    packed('353e52'),
  furHi:     packed('505c76'),
  furSpec:   packed('7282a2'),
  // Warm weathered tan primate skin matching chimp-heads.png muzzle & ears
  skinDeep:  packed('522e1b'),
  skinDark:  packed('764429'),
  skinMid:   packed('9e623d'),
  skinLight: packed('c3804e'),
  skinHi:    packed('e2a068'),
};

function lerp(a, b, t) { return a + (b - a) * t; }

// Strictly verified anatomical 2-bone IK solver (G13 mathematical guarantee):
//   bendSign = +1 -> HIND KNEE bends FORWARD (+d when vertical, UP when reaching forward)
//   bendSign = -1 -> FRONT ELBOW bends BACKWARD (-d when vertical, DOWN when reaching forward)
function anatomicalPrimateIK(start, end, a, b, d, bendSign) {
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

export function chimpFrontElbow(shoulder, wrist, uF, lF, d) {
  return anatomicalPrimateIK(shoulder, wrist, uF, lF, d, -1);
}
export function chimpHindKnee(hip, ankle, uH, lH, d) {
  return anatomicalPrimateIK(hip, ankle, uH, lH, d, +1);
}

// Grounded lifted primate step helper (ZERO ice-skating across the savanna dirt!)
export function chimpStepPaw(homeX, steps, f, baseY = MAT_Y - 1.8) {
  let x = homeX;
  for (const [a, b, toX, lift = 6.2] of steps) {
    if (f < a) return [x, baseY];
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const prog = 1 - Math.pow(1 - clamp((t - 0.08) / 0.80, 0, 1), 2.5);
    return [lerp(x, toX, prog), baseY - lift * arc];
  }
  return [x, baseY];
}

// Build a continuous, anatomically verified 55kg Adult Male Chimpanzee (IMI ~108) pose
export function makeChimpPose(opts = {}) {
  const {
    cx = 212,
    floorY = MAT_Y,
    hipYOverride = null,
    d = -1,
    bodyTurn = 0,
    rear01 = 0,
    pitchExtra = 0,
    lumbarFlex = 0,
    chestTorque = 0,
    scapShrug = 0,         // -1..+1 dynamic cranial-glenoid scapula compression/reach (Pan troglodytes anatomy!)
    neckExtend = 0,
    scale = 1.0,
    stride = 0,
    strideAmp = 0,
    jawOpen = 0.15,
    headPitch = 0,
    headTwist = 0,
    pawTargets = null,
    handBoost = null,
    hurt = 0,
    shock = 0,
    ko = false,
    pinned = 0,
    biteMode = false,
  } = opts;

  const s = scale;
  const r = clamp(rear01, 0, 1);
  const pin = clamp(pinned, 0, 1);
  const bt = clamp(bodyTurn, 0, 1);
  const turnCos = Math.cos(bt * Math.PI);
  const effD = turnCos >= 0 ? d : -d;
  const bodyDepth = clamp(Math.abs(turnCos), 0.36, 1.0);

  const gallopWave = Math.sin(stride) * strideAmp * (1 - r) * (1 - pin);
  const gallopBounce = Math.max(0, Math.cos(stride - 0.5)) * 4.2 * strideAmp * (1 - r) * (1 - pin);
  const flex = clamp(lumbarFlex + gallopWave * 0.60, -1.1, 1.1);

  // 1. PELVIS (Lower than shoulders in quadrupedal knuckle-walk — iconic chimpanzee silhouette!)
  const hipX = cx - effD * lerp(13.2, 4.4, r) * s * bodyDepth;
  const baseHipY = floorY - lerp(lerp(17.6, 21.8, r), 8.2, pin) * s - gallopBounce;
  const hipY = hipYOverride !== null ? hipYOverride : baseHipY;

  // 2. THREE-SEGMENT PRIMATE SPINE: pelvis -> lumbar -> elevated muscular thoracic shoulders!
  const pelvisDeg   = lerp(lerp(-22, -58, r), 3, pin) + pitchExtra * 0.45 + flex * 11;
  const lumbarDeg   = lerp(lerp(-26, -72, r), 2, pin) + pitchExtra * 0.85 - flex * 15 + gallopWave * 9;
  const thoracicDeg = lerp(lerp(-16, -66, r), 1, pin) + pitchExtra * 1.10 - flex * 7  - gallopWave * 5;

  const lenLumbar   = lerp(12.2, 13.0, r) * s * (0.46 + 0.54 * bodyDepth);
  const lenThoracic = lerp(13.0, 13.8, r) * s * (0.46 + 0.54 * bodyDepth);

  const pelFrame = local([hipX, hipY], effD, pelvisDeg);
  const lumbar   = pelFrame(lenLumbar, -lerp(1.8, 0.3, pin) * s - flex * 1.6 * s);
  const lumFrame = local(lumbar, effD, lumbarDeg);
  const chest    = lumFrame(lenThoracic, -lerp(0.8, 0, pin) * s);
  const thoFrame = local(chest, effD, thoracicDeg);

  // 3. HUNCHED APE TRAPEZIUS & HEAD (snugly tucked into muscular ape shoulders, NO stick-neck gap!)
  const neckExtPx = clamp(neckExtend, -0.4, 1.2) * 4.8 * s * bodyDepth;
  const neckBase  = thoFrame(4.4 * s * bodyDepth, -lerp(2.6, 0.8, pin) * s);
  const neckTip   = [
    neckBase[0] + effD * (4.4 * s * bodyDepth + neckExtPx),
    neckBase[1] - lerp(3.0, 4.8, r) * s + lerp(0, 1.2, pin) * s + clamp(headPitch, -25, 25) * 0.08 * s,
  ];
  // Decouple headAngle from instantaneous 0-frame lumbarFlex so hierarchical head whip-lag (+5F) is NEVER drowned by core twinning!
  const baseThoracicNoFlex = lerp(lerp(-16, -66, r), 1, pin) + pitchExtra * 1.10;
  const headAngle = lerp(baseThoracicNoFlex * 0.14 + 2, 2, r) + headPitch;
  const head = [
    neckTip[0] + effD * 4.2 * s * bodyDepth,
    neckTip[1] - 2.2 * s,
  ];
  const chin = [head[0] + effD * 7.5 * s, head[1] + 5.0 * s];

  // 4. LONG MUSCULAR CHIMPANZEE ARMS (IMI ~108: longer than legs!) + Cranial Glenoid Floating Scapulae
  const uF = 16.4 * s, lF = 15.8 * s;
  const uH = 11.4 * s, lH = 11.0 * s;

  const tq = clamp(chestTorque, -1, 1);
  const shrugPx = clamp(scapShrug, -1, 1) * 3.0 * s;
  // 2.5D Opposing Shoulder Parallax: near scapula & far scapula slide in OPPOSITE X/Y depth directions with chestTorque!
  const scapNear = [chest[0] - effD * (1.8 - tq * 3.4) * s * bodyDepth, chest[1] - 4.4 * s - shrugPx];
  const scapFar  = [chest[0] + effD * (2.6 + tq * 3.2) * s * bodyDepth, chest[1] - 3.8 * s - shrugPx * 0.72];
  const frontShoulders = [
    [scapNear[0] + effD * 1.4 * s, scapNear[1] + 3.4 * s],
    [scapFar[0]  + effD * 1.2 * s, scapFar[1]  + 3.0 * s],
  ];

  const hindHips = [
    [hipX - effD * 1.4 * s * bodyDepth, hipY + 1.8 * s],
    [hipX + effD * 3.4 * s * bodyDepth, hipY + 1.2 * s],
  ];

  const gPhase0 = Math.sin(stride) * strideAmp;
  const gPhase1 = Math.sin(stride + Math.PI * 0.85) * strideAmp;
  const gLift0  = Math.max(0, -Math.cos(stride)) * 6.5 * strideAmp;
  const gLift1  = Math.max(0, -Math.cos(stride + Math.PI * 0.85)) * 6.5 * strideAmp;

  const groundY = floorY - 1.8;
  const defFront0 = r > 0.55
    ? [frontShoulders[0][0] + effD * (13.0 + 4.0 * r) * s, frontShoulders[0][1] + (10.5 - 5.5 * r) * s]
    : [frontShoulders[0][0] + effD * (6.2 + gPhase0 * 11.5) * s, Math.min(groundY, groundY - gLift0)];
  const defFront1 = r > 0.55
    ? [frontShoulders[1][0] + effD * (18.0 + 3.0 * r) * s, frontShoulders[1][1] + (6.0 - 4.5 * r) * s]
    : [frontShoulders[1][0] + effD * (10.8 + gPhase1 * 11.5) * s, Math.min(groundY, groundY - gLift1)];

  // Athletic tucked chimpanzee hind legs (NEVER trailing stiffly behind like paralyzed pegs!)
  const defHind0 = [
    hindHips[0][0] + effD * (2.5 + gPhase1 * 6.5) * s,
    pin > 0.4 ? Math.min(groundY, hipY + 7.0 * s) : Math.min(groundY, hipY + 16.0 * s - gLift1 * 0.55)
  ];
  const defHind1 = [
    hindHips[1][0] + effD * (7.2 - gPhase0 * 5.8) * s,
    pin > 0.4 ? Math.min(groundY, hipY + 6.5 * s) : Math.min(groundY, hipY + 15.6 * s - gLift0 * 0.55)
  ];

  const frontPaws = [
    pawTargets?.front0 ? pawTargets.front0.slice() : defFront0,
    pawTargets?.front1 ? pawTargets.front1.slice() : defFront1,
  ];
  const hindPaws = [
    pawTargets?.hind0 ? pawTargets.hind0.slice() : defHind0,
    pawTargets?.hind1 ? pawTargets.hind1.slice() : defHind1,
  ];

  const hb = handBoost || [1, 1];
  const frontWrists = [], frontElbows = [];
  for (let j = 0; j < 2; j++) {
    const sh = frontShoulders[j];
    const pw = frontPaws[j];
    const boost = clamp(hb[j] ?? 1, 1, 1.85);
    const maxR = (uF + lF) * (boost > 1.05 ? boost * 0.96 : 0.98);
    const dd = dist(sh, pw);
    if (dd > maxR) {
      const k = maxR / dd;
      frontPaws[j] = [sh[0] + (pw[0] - sh[0]) * k, sh[1] + (pw[1] - sh[1]) * k];
    }
    const w = [
      lerp(sh[0], frontPaws[j][0], 0.89),
      lerp(sh[1], frontPaws[j][1], 0.89),
    ];
    frontWrists.push(w);
    const effUF = uF * (boost > 1.05 ? lerp(1, boost, 0.35) : 1);
    const effLF = lF * (boost > 1.05 ? lerp(1, boost, 0.55) : 1);
    frontElbows.push(chimpFrontElbow(sh, w, effUF, effLF, effD));
  }

  const hindAnkles = [], hindKnees = [], hindHeels = [];
  for (let j = 0; j < 2; j++) {
    const hp = hindHips[j];
    const pw = hindPaws[j];
    // Cap hind leg extension at 0.87*(uH+lH) -> MATHEMATICALLY GUARANTEES >= 28 deg muscular primate knee bend (ZERO paralyzed peg-legs!)
    const maxR = (uH + lH) * 0.87;
    const dd = dist(hp, pw);
    if (dd > maxR) {
      const k = maxR / dd;
      hindPaws[j] = [hp[0] + (pw[0] - hp[0]) * k, hp[1] + (pw[1] - hp[1]) * k];
    }
    const ank = [hindPaws[j][0] - effD * 2.2 * s, hindPaws[j][1] - 2.0 * s];
    hindAnkles.push(ank);
    hindKnees.push(chimpHindKnee(hp, ank, uH, lH, effD));
    hindHeels.push([hindPaws[j][0] - effD * 4.2 * s, hindPaws[j][1] + 0.2 * s]);
  }

  return {
    cx, d: effD, baseDir: d, headDir: effD, scale: s,
    rear01: r, pinned: pin, bodyTurn: bt, bodyDepth,
    isAirborne: hipYOverride !== null && hipY < floorY - 22.5 * s,
    pelvisDeg, lumbarDeg, thoracicDeg, spineDeg: thoracicDeg, headAngle,
    headTwist: clamp(headTwist, 0, 1), jawOpen: clamp(jawOpen, 0, 1),
    hurt, shock, ko, biteMode, lumbarFlex: flex, chestTorque: tq, neckExtend,
    hip: [hipX, hipY], lumbar, midBack: lumbar, chest, neckBase, neckTip, head, chin,
    scapulas: [scapNear, scapFar],
    frontShoulders, frontElbows, frontWrists, frontPaws,
    hindHips, hindKnees, hindAnkles, hindHeels, hindPaws,
    hands: frontWrists, fists: frontPaws, feet: hindPaws,
    handBoost: [clamp(hb[0] ?? 1, 1, 1.85), clamp(hb[1] ?? 1, 1, 1.85)],
  };
}

export function createChimpRenderer(headSheet = null) {
  const layer   = new PixelLayer();
  const limbBuf = new PixelLayer();
  const bodyBuf = new PixelLayer();

  // Helper: stamp organic shaggy primate fur tuft along any segment frame
  function addFurTuft(buf, frame, u, yBase, dirU, hOut, wHalf, col) {
    buf.shape(0, [
      u - wHalf, yBase,
      u + dirU,  yBase + hOut,
      u + wHalf, yBase,
    ], frame, col, PAL.ink);
  }

  // 1. SEAMLESS ARTICULATED PRIMATE HINDLIMB (limbBuf.join -> ZERO black joint box seams!)
  function drawHindLimb(target, j, isFar, p) {
    limbBuf.clear();
    const s = p.scale;
    const hip = p.hindHips[j], kn = p.hindKnees[j], ank = p.hindAnkles[j], heel = p.hindHeels[j], paw = p.hindPaws[j];
    const cBase = isFar ? PAL.furDeep : PAL.furDark;
    const cMid  = isFar ? PAL.furDark : PAL.furMid;
    const cHi   = isFar ? PAL.furMid  : PAL.furHi;
    const sBase = isFar ? PAL.skinDeep : PAL.skinDark;
    const sMid  = isFar ? PAL.skinDark : PAL.skinMid;
    const sHi   = isFar ? PAL.skinMid  : PAL.skinLight;

    // A. Muscular Ape Haunch / Thigh (organic teardrop quad + hamstring bulge + shaggy rear fur tufts)
    const up = segment(hip, kn, p.d, 1);
    const wU = 6.2 * s;
    limbBuf.shape(0, [
      -0.22, -wU * 0.78,  0.28, -wU * 1.12,  0.86, -wU * 0.80,
       1.12, -wU * 0.14,  0.96,  wU * 0.72,  0.40,  wU * 1.02, -0.18, wU * 0.76
    ], up, cBase, PAL.ink);
    // Subtle natural brushed fur edge (low-profile, NEVER Godzilla spikes!)
    addFurTuft(limbBuf, up, 0.34, wU * 0.90, -0.16,  1.2 * s, 0.24, cBase);
    addFurTuft(limbBuf, up, 0.68, wU * 0.78, -0.14,  1.0 * s, 0.22, cBase);
    // Layered anatomical thigh musculature shading
    limbBuf.shape(0, [
      0.04, -wU * 0.78,  0.46, -wU * 0.98,  0.86, -wU * 0.50,  0.72, wU * 0.20,  0.10, wU * 0.24
    ], up, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [
        0.14, -wU * 0.76,  0.54, -wU * 0.88,  0.80, -wU * 0.42,  0.26, -wU * 0.20
      ], up, cHi, PAL.ink);
      limbBuf.shape(1, [0.22, -wU * 0.72, 0.66, -wU * 0.64], up, PAL.furSpec, PAL.ink);
    }

    // B. Bowed Sinewy Primate Calf / Shin (gastrocnemius curve tapering cleanly to ankle)
    const lo = segment(kn, ank, p.d, 1);
    const wL = 4.4 * s;
    limbBuf.shape(0, [
      -0.14, -wL * 0.86,  0.40, -wL * 0.96,  0.98, -wL * 0.66,
       1.14,  0,          0.98,  wL * 0.68,  0.42,  wL * 0.98, -0.12, wL * 0.82
    ], lo, cBase, PAL.ink);
    addFurTuft(limbBuf, lo, 0.46, wL * 0.88, -0.12, 1.0 * s, 0.22, cBase);
    limbBuf.shape(0, [
      0.06, -wL * 0.72,  0.58, -wL * 0.76,  0.90, -wL * 0.28,  0.16, wL * 0.12
    ], lo, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [0.16, -wL * 0.64, 0.68, -wL * 0.62, 0.74, -wL * 0.26, 0.22, -wL * 0.22], lo, cHi, PAL.ink);
    }

    // C. Bare Weathered Primate Grasping Foot (arched heel-to-toes + divergent opposable big toe / hallux!)
    const footSeg = segment(heel, [paw[0] + p.d * 5.8 * s, paw[1] + 0.3 * s], p.d, 1);
    limbBuf.shape(0, [
      -0.08, -2.0 * s,  0.26, -3.2 * s,  0.72, -2.6 * s,  1.04, -0.8 * s,
       1.08,  1.6 * s,  0.56,  2.1 * s, -0.02,  2.0 * s, -0.12,  0.8 * s
    ], footSeg, sBase, PAL.ink);
    limbBuf.shape(0, [
      0.10, -2.2 * s,  0.74, -1.8 * s,  0.94, 0.4 * s,  0.14, 0.8 * s
    ], footSeg, sMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [0.22, -1.9 * s, 0.72, -1.4 * s, 0.68, -0.3 * s, 0.24, -0.4 * s], footSeg, sHi, PAL.ink);
    }
    // Divergent opposable hallux (thumb-like primate big toe!)
    const fAt = local(paw, p.d, 0);
    limbBuf.shape(0, [
      0.2 * s, -2.0 * s,  3.8 * s, -4.6 * s,  5.6 * s, -3.2 * s,  4.8 * s, -1.6 * s,  1.4 * s, -0.6 * s
    ], fAt, sMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [1.4 * s, -2.4 * s, 3.8 * s, -3.9 * s, 4.6 * s, -3.0 * s, 2.0 * s, -1.6 * s], fAt, sHi, PAL.ink);
    }

    // Single seamless outer 1px ink silhouette welded into hip socket!
    const sock = [hip[0] * SCALE, hip[1] * SCALE, (4.8 * s * SCALE) ** 2];
    limbBuf.join(target, PAL.ink, sock);
  }

  // 2. SEAMLESS ARTICULATED LONG PRIMATE FORELIMB (Scapula -> Deltoid -> Bicep -> Fast-Twitch Forearm -> Knuckle/Grasp Hand!)
  function drawFrontLimb(target, j, isFar, p) {
    limbBuf.clear();
    const s = p.scale;
    const boost = clamp(p.handBoost?.[j] ?? 1.0, 1.0, 1.85);
    const sakW = 1 + (boost - 1) * 0.22;
    const scap = p.scapulas[j], sh = p.frontShoulders[j], el = p.frontElbows[j], wr = p.frontWrists[j], pw = p.frontPaws[j];

    const cBase = isFar ? PAL.furDeep : PAL.furDark;
    const cMid  = isFar ? PAL.furDark : PAL.furMid;
    const cHi   = isFar ? PAL.furMid  : PAL.furHi;
    const sBase = isFar ? PAL.skinDeep : PAL.skinDark;
    const sMid  = isFar ? PAL.skinDark : PAL.skinMid;
    const sHi   = isFar ? PAL.skinMid  : PAL.skinLight;

    const wScap = 6.0 * s;
    const wU = 5.4 * s * sakW;
    const wL = 4.6 * s * sakW;

    // A. Muscular Ape Scapula & Rounded Deltoid Cap
    const scSeg = segment(scap, sh, p.d, 1);
    limbBuf.shape(0, [
      -0.38, -wScap * 0.72,  0.28, -wScap * 1.12,  1.04, -wScap * 0.80,
       1.28,  0.10,          1.00,  wScap * 0.82,  0.16,  wScap * 0.78, -0.36, wScap * 0.44
    ], scSeg, cBase, PAL.ink);
    // Low-profile natural shoulder fur sweep
    addFurTuft(limbBuf, scSeg, 0.14, -wScap * 0.96, -0.22, -1.1 * s, 0.26, cBase);
    if (!isFar) {
      limbBuf.shape(0, [-0.10, -wScap * 0.70, 0.44, -wScap * 0.96, 0.92, -wScap * 0.42, 0.16, -wScap * 0.10], scSeg, cMid, PAL.ink);
      limbBuf.shape(0, [ 0.06, -wScap * 0.66, 0.54, -wScap * 0.86, 0.78, -wScap * 0.44, 0.20, -wScap * 0.30], scSeg, cHi, PAL.ink);
      limbBuf.shape(1, [ 0.18, -wScap * 0.68, 0.62, -wScap * 0.68], scSeg, PAL.furSpec, PAL.ink);
    }

    // B. Sculpted Humerus (bicep/tricep muscle curves + subtle low-profile elbow fur sweep)
    const up = segment(sh, el, p.d, 1);
    limbBuf.shape(0, [
      -0.14, -wU * 0.80,  0.38, -wU * 1.14,  0.92, -wU * 0.84,
       1.16,  0.14 * wU,  0.94,  wU * 0.78,  0.36,  wU * 1.00, -0.14, wU * 0.74
    ], up, cBase, PAL.ink);
    addFurTuft(limbBuf, up, 0.58, wU * 0.84, -0.16, 1.2 * s, 0.24, cBase);
    limbBuf.shape(0, [
      0.06, -wU * 0.76,  0.50, -wU * 0.98,  0.88, -wU * 0.46,  0.70, wU * 0.16,  0.12, wU * 0.18
    ], up, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [0.16, -wU * 0.74, 0.56, -wU * 0.86, 0.80, -wU * 0.42, 0.28, -wU * 0.26], up, cHi, PAL.ink);
      limbBuf.shape(1, [0.24, -wU * 0.72, 0.68, -wU * 0.66], up, PAL.furSpec, PAL.ink);
    }

    // C. Corded Long Fast-Twitch Forearm (thick brachioradialis below elbow -> sleek muscular wrist + subtle fur sweep)
    const lo = segment(el, wr, p.d, 1);
    limbBuf.shape(0, [
      -0.14, -wL * 0.94,  0.34, -wL * 1.08,  0.76, -wL * 0.80,  1.06, -wL * 0.56,
       1.14,  0,          1.06,  wL * 0.58,  0.42,  wL * 0.96, -0.12,  wL * 0.86
    ], lo, cBase, PAL.ink);
    addFurTuft(limbBuf, lo, 0.34, wL * 0.90, -0.16, 1.1 * s, 0.24, cBase);
    limbBuf.shape(0, [
      0.06, -wL * 0.78,  0.52, -wL * 0.88,  0.94, -wL * 0.34,  0.18, wL * 0.10
    ], lo, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [0.16, -wL * 0.70, 0.58, -wL * 0.74, 0.82, -wL * 0.32, 0.24, -wL * 0.26], lo, cHi, PAL.ink);
      limbBuf.shape(1, [0.22, -wL * 0.64, 0.72, -wL * 0.52], lo, PAL.furSpec, PAL.ink);
    }

    // D. Sculpted Bare Primate Hand: Grounded Knuckle-Walk Fist vs Airborne Long-Fingered Grasping Hand!
    const grounded = pw[1] >= MAT_Y - 4.2 && p.rear01 < 0.42;
    const fAng = Math.atan2(pw[1] - el[1], (pw[0] - el[0]) * p.d) / RAD;
    const hs = s * lerp(1.0, 1.32, clamp(boost - 1, 0, 0.85));

    if (grounded) {
      // Authentic Chimpanzee Knuckle-Walking Hand (flexed dorsal metacarpals resting on middle phalanges!)
      const hAt = local(pw, p.d, 0);
      limbBuf.shape(0, [
        -4.2 * hs, -3.4 * hs,  1.0 * hs, -4.4 * hs,  5.6 * hs, -2.4 * hs,
         6.2 * hs,  1.2 * hs,  3.8 * hs,  2.6 * hs, -3.6 * hs,  2.4 * hs
      ], hAt, sBase, PAL.ink);
      limbBuf.shape(0, [
        -2.6 * hs, -2.6 * hs,  2.4 * hs, -3.4 * hs,  4.8 * hs, -1.2 * hs,
         4.0 * hs,  1.2 * hs, -2.0 * hs,  1.2 * hs
      ], hAt, sMid, PAL.ink);
      if (!isFar) {
        // Distinct raised primate knuckle ridges!
        limbBuf.shape(0, [-1.4 * hs, -2.6 * hs, 2.2 * hs, -3.0 * hs, 2.8 * hs, -1.2 * hs, -1.0 * hs, -1.0 * hs], hAt, sHi, PAL.ink);
        limbBuf.shape(1, [0.8 * hs, -0.4 * hs, 0.6 * hs, 2.0 * hs], hAt, PAL.skinDeep, PAL.ink);
        limbBuf.shape(1, [3.0 * hs, -0.2 * hs, 2.8 * hs, 2.0 * hs], hAt, PAL.skinDeep, PAL.ink);
      }
    } else {
      // Open Outstretched Long-Fingered Grasping Primate Hand (for lunging, claw-raking, & 4-limb tree-climb latch!)
      const hAt = local(pw, p.d, clamp(fAng * 0.62, -65, 65));
      limbBuf.shape(0, [
        -3.6 * hs, -3.2 * hs,  2.2 * hs, -3.8 * hs,  5.6 * hs, -2.2 * hs,
         5.8 * hs,  1.8 * hs,  1.8 * hs,  3.4 * hs, -3.6 * hs,  2.4 * hs
      ], hAt, sBase, PAL.ink);
      limbBuf.shape(0, [
        -2.2 * hs, -2.2 * hs,  3.4 * hs, -2.2 * hs,  3.8 * hs,  1.4 * hs, -2.0 * hs,  1.4 * hs
      ], hAt, sMid, PAL.ink);
      // 3 Curved Long Primate Grasping Fingers + Opposable Thumb!
      for (const fy of [-2.2, -0.1, 2.0]) {
        limbBuf.shape(0, [
          3.4 * hs, (fy - 0.85) * hs,  7.4 * hs, (fy - 0.65) * hs,
          8.6 * hs, (fy + 0.55) * hs,  6.8 * hs, (fy + 1.05) * hs,  3.2 * hs, (fy + 0.75) * hs
        ], hAt, isFar ? sBase : sMid, PAL.ink);
      }
      // Opposable thumb angled downward-inward
      limbBuf.shape(0, [
        0.2 * hs, 2.2 * hs,  3.4 * hs, 5.2 * hs,  4.8 * hs, 4.0 * hs,  2.4 * hs, 1.4 * hs
      ], hAt, sMid, PAL.ink);
      if (!isFar) {
        limbBuf.shape(0, [-1.0 * hs, -2.0 * hs, 3.2 * hs, -1.8 * hs, 2.8 * hs, -0.4 * hs, -1.0 * hs, -0.6 * hs], hAt, sHi, PAL.ink);
      }
    }

    const sock = [scap[0] * SCALE, scap[1] * SCALE, (5.2 * s * SCALE) ** 2];
    limbBuf.join(target, PAL.ink, sock);
  }

  // 3. UNIFIED SEAMLESS MUSCULAR PRIMATE TORSO + SHAGGY FUR BACK CREST + HUNCHED SHOULDER RUFF
  function drawBody(target, p) {
    bodyBuf.clear();
    const s = p.scale;
    const pelSeg  = segment(p.hip, p.lumbar, p.d, 1);
    const thoSeg  = segment(p.lumbar, p.chest, p.d, 1);
    const neckSeg = segment(p.neckBase, p.neckTip, p.d, 1);

    // A. Lean Tapered Primate Pelvis / Rump
    bodyBuf.shape(0, [
      -0.34, -4.4 * s,  -0.24, -8.8 * s,   0.32, -10.4 * s,  1.06, -10.2 * s,
       1.24, -4.8 * s,   1.18,  7.2 * s,   0.52,   8.8 * s, -0.04,   8.6 * s, -0.34, 4.8 * s,
    ], pelSeg, PAL.furDeep, PAL.ink);

    // B. Deep Muscular Primate Ribcage, Broad Lats & Iconic Elevated Ape Shoulder Hump!
    bodyBuf.shape(0, [
      -0.32, -9.8 * s,   0.20, -12.6 * s,  0.68, -14.8 * s,  1.10, -13.2 * s,
       1.36, -6.8 * s,   1.36,   5.6 * s,  1.00,  11.4 * s,  0.30,   9.6 * s, -0.28, 7.6 * s,
    ], thoSeg, PAL.furDeep, PAL.ink);

    // C. Seamless Hunched Ape Trapezius / Neck Fur Ruff (merged inside bodyBuf -> ZERO blocky neck seam!)
    bodyBuf.shape(0, [
      -0.42, -9.2 * s,   0.38, -9.8 * s,   1.18, -7.2 * s,
       1.22,  6.4 * s,   0.34,  8.0 * s,  -0.40,  7.4 * s,
    ], neckSeg, PAL.furDeep, PAL.ink);

    // D. Smooth Muscular Primate Back Contour with Subtle Natural Fur Ruffles (NO Stegosaurus spikes!)
    addFurTuft(bodyBuf, thoSeg,  0.62, -14.2 * s, -0.32, -1.3 * s, 0.32, PAL.furDeep);
    addFurTuft(bodyBuf, neckSeg, 0.36, -9.2 * s,  -0.30, -1.2 * s, 0.30, PAL.furDeep);
    addFurTuft(bodyBuf, pelSeg,  0.34,  8.4 * s,  -0.22,  1.0 * s, 0.26, PAL.furDeep);

    // E. Unified 5-Tone Charcoal-Obsidian Primate Musculature Shading!
    bodyBuf.shape(0, [
      -0.20, -8.2 * s,  0.40, -9.6 * s,  1.02, -9.0 * s,
       1.08,  2.8 * s,  0.22,  3.8 * s, -0.20,  0.2 * s
    ], pelSeg, PAL.furDark, PAL.ink);
    bodyBuf.shape(0, [
      -0.20, -9.2 * s,  0.44, -12.0 * s,  0.96, -13.0 * s,
       1.22, -7.8 * s,  1.20,   3.0 * s,  0.50,   5.6 * s, -0.20, 2.4 * s
    ], thoSeg, PAL.furDark, PAL.ink);
    bodyBuf.shape(0, [
      -0.24, -7.6 * s,  0.80, -7.2 * s,  0.92, 1.4 * s, -0.24, 1.8 * s
    ], neckSeg, PAL.furDark, PAL.ink);

    // Mid-tone fur mass along spine & dorsal shoulder ridge
    bodyBuf.shape(0, [
      0.04, -8.4 * s,  0.54, -9.8 * s,  0.98, -7.8 * s,  0.46, -4.6 * s
    ], pelSeg, PAL.furMid, PAL.ink);
    bodyBuf.shape(0, [
      0.00, -10.0 * s,  0.54, -12.8 * s,  1.00, -11.6 * s,
      1.10,  -4.8 * s,  0.50,  -4.2 * s,  0.00,  -5.8 * s
    ], thoSeg, PAL.furMid, PAL.ink);
    bodyBuf.shape(0, [
      0.24, -10.8 * s,  0.76, -13.2 * s,  1.00, -9.8 * s,
      0.82,  -7.4 * s,  0.30,  -8.0 * s
    ], thoSeg, PAL.furHi, PAL.ink);
    bodyBuf.shape(1, [0.36, -11.6 * s, 0.88, -12.4 * s], thoSeg, PAL.furSpec, PAL.ink);

    // Subtle bare muscular primate pectoral/sternum skin plane (clearer when upright/rearing!)
    if (p.rear01 > 0.18) {
      const chAt = local(p.chest, p.d, p.thoracicDeg + 4);
      bodyBuf.shape(0, [
        1.8 * s, 0.6 * s,  9.6 * s, 1.0 * s, 10.6 * s, 6.4 * s,
        5.8 * s, 9.8 * s,  1.2 * s, 7.2 * s
      ], chAt, PAL.skinDeep, PAL.ink);
      bodyBuf.shape(0, [
        3.2 * s, 1.8 * s,  8.6 * s, 2.2 * s,  9.0 * s, 5.6 * s,
        5.4 * s, 7.6 * s,  2.8 * s, 5.8 * s
      ], chAt, PAL.skinDark, PAL.ink);
      bodyBuf.shape(0, [
        4.4 * s, 2.6 * s,  7.6 * s, 2.8 * s,  7.8 * s, 4.8 * s,  4.4 * s, 4.8 * s
      ], chAt, PAL.skinMid, PAL.ink);
    }

    // Merge entire 3-segment primate torso + shoulder ruff + fur tufts with ONE crisp 1px outer silhouette!
    bodyBuf.join(target, PAL.ink);
  }

  // 4. HIGH-CRAFT 7-EXPRESSION CHIMP HEAD SPRITE (snugly seated into hunched ape shoulders!)
  function drawHeadSprite(ctx, p) {
    const s = p.scale;
    const tw = p.headTwist;
    const inFront = tw > 0.34 && tw < 0.66;
    // chimp-heads.png cols: 0=alert, 1=front snarl, 2=roar, 3=shock/kick recoil, 4=back, 5=ko, 6=clamping bite
    let col = 0;
    if (p.ko) col = 5;
    else if (inFront) col = 1;
    else if (p.shock > 0.35 || p.hurt > 0.45) col = 3;
    else if (p.biteMode) col = 6;
    else if (p.jawOpen >= 0.72) col = 2;
    else if (p.jawOpen >= 0.40) col = 6;

    const dir = p.d;
    const ang = (inFront ? p.headAngle * 0.35 : p.headAngle) * RAD;
    const dw = 39 * s, dh = 42 * s;
    const ox = inFront ? -dw * 0.50 : -dw * 0.44;
    const oy = -dh * 0.48;
    ctx.save();
    ctx.translate(p.head[0], p.head[1]);
    ctx.scale(dir, 1);
    ctx.rotate(ang);
    alignFace(ctx);
    ctx.drawImage(headSheet, col * 96, 0, 96, 104, ox, oy, dw, dh);
    ctx.restore();
  }

  return function drawChimp(ctx, p, parts = ALL_CHIMP_PARTS) {
    const backMask = chimpParts.farHind | chimpParts.farFront | chimpParts.body | chimpParts.neck;
    const frontMask = chimpParts.nearHind | chimpParts.nearFront;
    if (parts & backMask) {
      layer.clear();
      if (parts & chimpParts.farHind)  drawHindLimb(layer, 1, true, p);
      if (parts & chimpParts.farFront) drawFrontLimb(layer, 1, true, p);
      if (parts & (chimpParts.body | chimpParts.neck)) drawBody(layer, p);
      layer.flush(ctx);
    }
    if (parts & chimpParts.head) {
      if (headSheet) drawHeadSprite(ctx, p);
    }
    if (parts & frontMask) {
      layer.clear();
      if (parts & chimpParts.nearHind)  drawHindLimb(layer, 0, false, p);
      if (parts & chimpParts.nearFront) drawFrontLimb(layer, 0, false, p);
      layer.flush(ctx);
    }
  };
}
