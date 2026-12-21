import {alignFace} from './face-sampling.js?v=20261221_092647_codex';
// sunbear-pixels.js — v17 Wildlife-Documentary 23-Bone Spine Malayan Sun Bear (Helarctos malayanus)
// Renders natively at 640x320 (SCALE=2, 1px #15111e ink outline, Capcom/make-weight 5-tone pixel shading):
//   - 23-Bone Spine Hierarchy:
//       pelvis (rump + gravity-sagged upright hip skin folds + stub tail)
//       -> spine_lumbar (flexible C/S-curve waist: arches in rotary gallop, curves upright!)
//       -> spine_thoracic (deep barrel ribcage + iconic golden-amber U-shaped chest crescent)
//       -> scapula_near / scapula_far (TRUE FLOATING shoulder blades sliding up/back on load & forward on reach!)
//       -> humerus -> elbow(ALWAYS BACKWARD!) -> radius/ulna -> carpus/wrist(dynamic wrist-break!) -> bowed paw + 10cm sickle claws
//       -> neck_scruff (loose elastic wrinkled skin collar that lags & shears independently during 180° twist!)
//       -> neck_cervical (mobile inner neck lunging forward to bite / arching back to roar)
//       -> head_skull (broad 21.5x17.3cm bulldog cranium, 3-phase 0°/90°/180° turnaround) + jaw_mandible + tongue + ears
//       -> hind_hip -> femur -> knee(ALWAYS FORWARD!) -> tibia -> calcaneus/hock heel + flat plantigrade hind sole!
//   - Hard Mathematical Joint Guarantees:
//       * Hind knees ALWAYS satisfy (T x S)*d >= 0 (forward stifle — ZERO Chucky backwards knees!)
//       * Front elbows ALWAYS satisfy (T x S)*d <= 0 (backward olecranon — ZERO praying-mantis elbows!)

import { local, segment, mix, clamp, dist, MAT_Y } from './build.js?v=20261221_092647_codex';
import { PixelLayer, packed, SCALE } from './fighter-pixels.js?v=20261221_092647_codex';

const RAD = Math.PI / 180;

export const bearParts = {
  farHind: 1,
  farFront: 2,
  body: 4,
  looseNeck: 8,
  head: 16,
  nearHind: 32,
  nearFront: 64,
};
export const ALL_BEAR_PARTS = 1 | 2 | 4 | 8 | 16 | 32 | 64;

const PAL = {
  ink:      packed('15111e'),
  furDeep:  packed('1b1728'),
  furDark:  packed('28233a'),
  furMid:   packed('3c3756'),
  furHi:    packed('59537c'),
  furSpec:  packed('847eb0'),
  // Golden-amber iconic U-shaped Sun Bear chest crescent
  sunDark:  packed('b04f0e'),
  sunMid:   packed('ef8c18'),
  sunGold:  packed('ffd03b'),
  sunHi:    packed('fff6b8'),
  // Warm tan short bear muzzle & brow mask
  muzDark:  packed('6d4f3a'),
  muzMid:   packed('b38760'),
  muzLight: packed('e4bc90'),
  muzHi:    packed('ffedd0'),
  // 10cm curved ivory sickle claws & 883N canine fangs
  clawDark: packed('948977'),
  clawMid:  packed('e4dac5'),
  clawHi:   packed('fffef4'),
  // Open roaring maw, long sun-bear tongue, eye glint
  mawDeep:  packed('440e1b'),
  mawRed:   packed('ae1e38'),
  tongue:   packed('f05b73'),
  eyeGold:  packed('ffd43b'),
  eyeWhite: packed('fff9e6'),
  nose:     packed('13101a'),
};

function lerp(a, b, t) { return a + (b - a) * t; }
function easeSmooth(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }

// Strictly verified anatomical 2-bone IK solver:
//   bendSign = +1 -> joint bends FORWARD (+d when vertical, UPWARD when reaching forward): HIND KNEE! (T x S)*d >= 0
//   bendSign = -1 -> joint bends BACKWARD (-d when vertical, DOWNWARD when reaching forward): FRONT ELBOW! (T x S)*d <= 0
function anatomicalBearIK(start, end, a, b, d, bendSign) {
  const dx = end[0] - start[0], dy = end[1] - start[1];
  const span = Math.max(0.001, Math.hypot(dx, dy));
  const reach = clamp(span, Math.abs(a - b) + 0.05, a + b - 0.05);
  const along = (a * a - b * b + reach * reach) / (2 * reach);
  const off = Math.sqrt(Math.max(0, a * a - along * along));
  const ux = dx / span, uy = dy / span;
  // Perpendicular (+d*uy, -d*ux) points FORWARD (+d) when pointing down (ux=0, uy=+1), and UP (-y) when pointing forward (ux=d, uy=0)!
  const s = d * bendSign;
  return [
    start[0] + ux * along + s * uy * off,
    start[1] + uy * along - s * ux * off,
  ];
}

export function bearFrontElbow(shoulder, wrist, uF, lF, d) {
  return anatomicalBearIK(shoulder, wrist, uF, lF, d, -1); // STRICT backward/downward olecranon!
}
export function bearHindKnee(hip, ankle, uH, lH, d) {
  return anatomicalBearIK(hip, ankle, uH, lH, d, +1);      // STRICT forward/upward stifle knee!
}

// Grounded lifted bear paw step helper (ZERO ice-skating across the forest floor!)
export function bearStepPaw(homeX, steps, f, baseY = MAT_Y - 2.0) {
  let x = homeX;
  for (const [a, b, toX, lift = 6.4] of steps) {
    if (f < a) return [x, baseY];
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const prog = 1 - Math.pow(1 - clamp((t - 0.08) / 0.80, 0, 1), 2.6);
    return [lerp(x, toX, prog), baseY - lift * arc];
  }
  return [x, baseY];
}

// Build a continuous, 23-bone anatomically verified Malayan Sun Bear pose
export function makeSunBearPose(opts = {}) {
  const {
    cx = 205,
    floorY = MAT_Y,
    d = -1,
    bodyTurn = 0,       // 0 = normal facing d, 0.5 = mid-turn foreshortened, 1 = flipped to -d
    rear01 = 0,         // 0 = sleek low quadruped, 1 = full upright plantigrade bear stance
    pitchExtra = 0,     // extra thoracic tilt in deg
    lumbarFlex = 0,     // -1..+1 explicit spine flex (+ arches C-curve / hunches, - extends/stretches flat!)
    chestTorque = 0,    // -1..+1 thoracic twist for hooking swipes (slides near/far scapula apart!)
    neckExtend = 0,     // -0.5..+1 cervical neck lunge extension (lunges head forward on bite!)
    scale = 1.0,        // 1.0 = 55kg adult male, 1.15 = 75kg max male
    stride = 0,         // rotary gallop phase in radians
    strideAmp = 0,      // 0 = standing, 1 = 48km/h rotary gallop
    jawOpen = 0.15,     // 0 = closed, 1 = full 883N roaring/biting gape
    headPitch = 0,      // head angle delta in deg
    headTwist = 0,      // 0 = forward, 0.5 = 90° front-3/4 turn, 1.0 = 180° reversed forearm bite!
    neckPinch = 0,      // 0..1 outer loose neck skin bunching inside Yoon's 98kg RNC grip
    clawSpread = 0.25,  // 0..1 10cm curved sickle claw flare
    pawTargets = null,  // optional { front0, front1, hind0, hind1 } world coords
    clawBiasDeg = null, // optional [deg0, deg1] wrist/paw rotation bias for front paws
    clawBoost = null,   // optional [scale0, scale1] 1..2F Sakuga claw/forearm strike boost
    hurt = 0,
    shock = 0,          // 0..1 wide-eyed shock (e.g. on sudden RNC snap-clamp!)
    ko = false,         // true = unconscious flat bear (eyes shut, slack jaw)
    pinned = 0,         // 0..1 flattened onto floor under 98kg/150kg top mount!
    earsBack = 0,       // 0..1 ears pinned flat in aggression/pain
  } = opts;

  const s = scale;
  const r = clamp(rear01, 0, 1);
  const pin = clamp(pinned, 0, 1);
  const bt = clamp(bodyTurn, 0, 1);
  const turnCos = Math.cos(bt * Math.PI);
  const effD = turnCos >= 0 ? d : -d;
  const bodyDepth = clamp(Math.abs(turnCos), 0.34, 1.0);

  // Rotary gallop spine wave: lumbar compresses (C-arch) when hind paws gather, extends flat in airborne suspension!
  const gallopWave = Math.sin(stride) * strideAmp * (1 - r) * (1 - pin);
  const gallopBounce = Math.max(0, Math.cos(stride - 0.5)) * 3.8 * strideAmp * (1 - r) * (1 - pin);
  const flex = clamp(lumbarFlex + gallopWave * 0.65, -1.2, 1.2);

  // 1. PELVIS (Root of spine — drops solidly over plantigrade hind heels when rearing!)
  const hipX = cx - effD * lerp(15.5, 5.2, r) * s * bodyDepth;
  const hipY = floorY - lerp(lerp(20.8, 22.8, r), 9.0, pin) * s - gallopBounce + r * 1.4 * Math.max(0, flex);

  // 2. THREE-SEGMENT ARTICULATED SPINE: pelvis -> spine_lumbar -> spine_thoracic -> neck_cervical
  // Real sun bear upright posture has forward-tilted pelvis (-56°), curved lumbar (-68°), broad chest (-62°), forward neck!
  const pelvisDeg   = lerp(lerp(-6, -54, r), 4, pin) + pitchExtra * 0.45 + flex * 12;
  const lumbarDeg   = lerp(lerp(-10, -70, r), 3, pin) + pitchExtra * 0.85 - flex * 16 + gallopWave * 10;
  const thoracicDeg = lerp(lerp(-6, -64, r), 2, pin) + pitchExtra * 1.15 - flex * 8  - gallopWave * 6;

  const lenLumbar   = lerp(15.2, 15.8, r) * s * (0.44 + 0.56 * bodyDepth) * (1 - flex * 0.08);
  const lenThoracic = lerp(15.4, 15.8, r) * s * (0.44 + 0.56 * bodyDepth) * (1 - flex * 0.04);

  const pelFrame = local([hipX, hipY], effD, pelvisDeg);
  const lumbar   = pelFrame(lenLumbar, -lerp(2.4, 0.4, pin) * s - flex * 2.2 * s);
  const lumFrame = local(lumbar, effD, lumbarDeg);
  const chest    = lumFrame(lenThoracic, -lerp(1.2, 0, pin) * s);
  const thoFrame = local(chest, effD, thoracicDeg);

  // 3. NECK SCRUFF (loose skin collar) & INNER CERVICAL NECK (extends forward on bite!)
  const neckExtPx = clamp(neckExtend, -0.5, 1.2) * 5.2 * s * bodyDepth;
  const neckBase  = thoFrame(5.8 * s * bodyDepth, -lerp(2.4, 0.8, pin) * s);
  const neckTip   = [
    neckBase[0] + effD * (5.2 * s * bodyDepth + neckExtPx),
    neckBase[1] - lerp(1.6, 4.2, r) * s + lerp(0, 1.4, pin) * s + clamp(headPitch, -25, 25) * 0.08 * s,
  ];

  // 4. HEAD SKULL & JAW (Broad 21.5x17.3cm bulldog cranium; spins 0° -> 90° -> 180° inside loose scruff!)
  const tw = clamp(headTwist, 0, 1);
  const headOffX = lerp(4.6, -2.4, easeSmooth(tw)) * s * bodyDepth;
  const headOffY = lerp(-0.6, -4.6, Math.sin(tw * Math.PI)) * s - lerp(0, 1.4, tw) * s;
  const headAngle = lerp(thoracicDeg * 0.25 + 6, 4, r) + headPitch + lerp(0, -6, tw);
  const head = [
    neckTip[0] + effD * headOffX,
    neckTip[1] + headOffY,
  ];
  const headDir = tw > 0.52 ? -effD : effD;
  const headJaw = local(head, headDir, headAngle)(12.8 * s, 2.2 * s);

  // 5. HINDLIMBS (Pelvis -> Femur -> Forward Stifle Knee -> Tibia -> Plantigrade Calcaneus Heel & Flat Sole!)
  const hindHips = [
    [hipX - effD * 1.4 * s * bodyDepth, hipY + 2.4 * s],
    [hipX + effD * 4.4 * s * bodyDepth, hipY + 0.8 * s],
  ];
  const uH = 12.6 * s, lH = 12.0 * s;
  const maxHindReach = (uH + lH) * 1.10;

  const hindPaws = [0, 1].map(j => {
    let pt;
    if (pawTargets?.['hind' + j]) {
      pt = pawTargets['hind' + j].slice();
    } else {
      const ph = stride + Math.PI + (j ? 0.62 : 0);
      const gx = Math.cos(ph) * 14.5 * strideAmp * s * effD;
      const gy = -Math.max(0, Math.sin(ph)) * 8.2 * strideAmp * s;
      if (pin > 0.35) {
        pt = [hipX - effD * (9.5 + j * 6.5) * s, floorY - 2.0];
      } else {
        // Wide stable plantigrade stance when upright (near foot back/planted, far foot forward for boxing/wrestling base!)
        const baseOff = r > 0.35 ? (j ? 9.5 : -5.5) : (j ? 6.5 : -5.0);
        pt = [hipX + effD * baseOff * s * bodyDepth + gx, floorY - 2.0 + gy];
      }
    }
    pt[1] = Math.min(pt[1], floorY - 1.6);
    // Ankle/hock target sits just behind/above the plantigrade paw ball!
    const hh = hindHips[j];
    const sp = dist(hh, pt);
    if (sp > maxHindReach) pt = mix(hh, pt, maxHindReach / sp);
    return pt;
  });

  // Compute plantigrade ankle (tarsus) & calcaneus heel for each hind leg:
  // Grounded -> flat sole heel-to-toe; airborne push-off -> heel rolls up naturally!
  const hindAnkles = [0, 1].map(j => {
    const paw = hindPaws[j];
    const lift = Math.max(0, (floorY - 2.6) - paw[1]);
    const heelRoll = clamp(lift / 6.0, 0, 1);
    return [
      paw[0] - effD * lerp(3.4, 2.2, heelRoll) * s,
      paw[1] - lerp(2.2, 4.4, heelRoll) * s,
    ];
  });
  const hindHeels = [0, 1].map(j => {
    const paw = hindPaws[j];
    const lift = Math.max(0, (floorY - 2.6) - paw[1]);
    const heelRoll = clamp(lift / 6.0, 0, 1);
    return [
      paw[0] - effD * lerp(5.4, 3.8, heelRoll) * s,
      Math.min(floorY - 0.8, paw[1] + lerp(1.0, -2.0, heelRoll) * s),
    ];
  });
  // STRICT FORWARD KNEE IK ((T x S)*d >= 0)!
  const hindKnees = [0, 1].map(j => bearHindKnee(hindHips[j], hindAnkles[j], uH, lH, effD));

  // 6. FLOATING SCAPULAE & 3-SEGMENT FORELIMBS (Scapula -> Humerus -> Backward Elbow -> Ulna -> Wrist -> Paw + 10cm Claws!)
  const uF = 11.8 * s, lF = 12.2 * s;
  const maxFrontReach = (uF + lF) * 1.12;

  // Base shoulder-blade roots on dorsal-lateral thoracic ribcage
  const scapBase = [
    [chest[0] - effD * (2.6 + chestTorque * 3.5) * s * bodyDepth, chest[1] - 1.2 * s],
    [chest[0] + effD * (4.6 + chestTorque * 2.5) * s * bodyDepth, chest[1] - 2.2 * s],
  ];

  // First determine front paw target positions
  const rawFrontPaws = [0, 1].map(j => {
    let pt;
    if (pawTargets?.['front' + j]) {
      pt = pawTargets['front' + j].slice();
    } else {
      const ph = stride + (j ? 0.68 : 0);
      const gx = Math.cos(ph) * 16.0 * strideAmp * s * effD;
      const gy = -Math.max(0, Math.sin(ph)) * 10.5 * strideAmp * s;
      if (pin > 0.35) {
        pt = [chest[0] + effD * (11.5 + j * 8.0) * s, floorY - 2.0];
      } else if (r > 0.12) {
        const quad = [chest[0] + effD * (4.0 + j * 7.5) * s * bodyDepth + gx, floorY - 2.1 + gy];
        // Upright ursid wrestling clinch guard: inward-hooking muscular forearms poised ready to grab/swipe!
        const rearP = [
          chest[0] + effD * (j ? 16.5 : 12.0) * s * bodyDepth,
          chest[1] + (j ? -3.5 : 6.5) * s,
        ];
        pt = mix(quad, rearP, r);
      } else {
        pt = [chest[0] + effD * (3.5 + j * 7.5) * s * bodyDepth + gx, floorY - 2.1 + gy];
      }
    }
    pt[1] = Math.min(pt[1], floorY - 1.6);
    return pt;
  });

  // Floating scapula dynamically slides UP/BACK under ground load, and FORWARD/UP toward high reaches/slashes!
  const scapulas = [0, 1].map(j => {
    const sb = scapBase[j];
    const paw = rawFrontPaws[j];
    const grounded = paw[1] >= floorY - 3.6;
    const dxToPaw = (paw[0] - sb[0]) * effD;
    const dyToPaw = paw[1] - sb[1];
    // Weight load pushes dorsal scapula ridge UP (-Y) and slightly BACK; high/forward reach slides glenoid socket toward paw!
    const loadUp = grounded ? -2.2 * s : clamp(dyToPaw * 0.10, -4.2 * s, 2.2 * s);
    const reachFwd = clamp(dxToPaw * 0.14, -3.6 * s, 4.8 * s);
    return [
      sb[0] + effD * reachFwd,
      sb[1] + loadUp,
    ];
  });
  // Glenoid shoulder joint sits at lower-front tip of floating scapula!
  const frontShoulders = [0, 1].map(j => [
    scapulas[j][0] + effD * 1.4 * s * bodyDepth,
    scapulas[j][1] + 4.2 * s,
  ]);

  // Clamp front paw reach (with explicit 1..2F Sakuga over-penetrating claw boost!) & compute articulated wrist (carpus)
  const frontPaws = [0, 1].map(j => {
    let pt = rawFrontPaws[j].slice();
    const sh = frontShoulders[j];
    const boostJ = clamp(clawBoost?.[j] || 1, 1, 2.55);
    const reachLimit = boostJ > 1.05 ? (uF + lF) * (1.12 + (boostJ - 1) * 1.18) : maxFrontReach;
    const sp = dist(sh, pt);
    if (sp > reachLimit) pt = mix(sh, pt, reachLimit / sp);
    return pt;
  });

  // Wrist (carpus) sits slightly behind paw center; allows authentic downward wrist-break droop during airborne reach!
  const frontWrists = [0, 1].map(j => {
    const sh = frontShoulders[j], paw = frontPaws[j];
    const dx = paw[0] - sh[0], dy = paw[1] - sh[1];
    const sp = Math.max(1, Math.hypot(dx, dy));
    const grounded = paw[1] >= floorY - 3.4;
    const off = grounded ? 2.4 * s : 3.2 * s;
    return [
      paw[0] - (dx / sp) * off,
      paw[1] - (dy / sp) * off - (grounded ? 1.4 * s : 0),
    ];
  });

  // STRICT BACKWARD ELBOW IK ((T x S)*d <= 0 — ZERO Chucky inverted elbows!)
  const frontElbows = [0, 1].map(j => {
    const boostJ = clamp(clawBoost?.[j] || 1, 1, 2.55);
    const stretchK = boostJ > 1.05 ? 1 + (boostJ - 1) * 0.66 : 1;
    return bearFrontElbow(frontShoulders[j], frontWrists[j], uF * stretchK, lF * stretchK, effD);
  });

  return {
    isBear: true,
    d: effD, baseDir: d, bodyTurn: bt, bodyDepth,
    scale: s, rear01: r, pinned: pin,
    lumbarFlex: flex, chestTorque, neckExtend,
    hip: [hipX, hipY], lumbar, midBack: lumbar, chest, neckBase, neckTip, head, chin: headJaw,
    pelvisDeg, lumbarDeg, thoracicDeg, spineDeg: thoracicDeg,
    headAngle, headTwist: tw, headDir, neckPinch: clamp(neckPinch, 0, 1),
    jawOpen: ko ? 0.14 : clamp(jawOpen, 0, 1),
    clawSpread: ko ? 0.10 : clamp(clawSpread, 0, 1),
    clawBiasDeg: clawBiasDeg || [0, 0],
    clawBoost: clawBoost || [1, 1],
    scapulas, frontShoulders, frontElbows, frontWrists, frontPaws,
    hindHips, hindKnees, hindAnkles, hindHeels, hindPaws,
    hands: frontPaws, fists: frontPaws, feet: hindPaws,
    hurt: ko ? 1 : hurt, shock: clamp(shock, 0, 1), ko,
    earsBack: clamp(earsBack || (hurt ? 0.88 : jawOpen * 0.68), 0, 1),
  };
}

export function createSunBearRenderer(headSheet = null) {
  const layer = new PixelLayer();
  const limbBuf = new PixelLayer();
  const bodyBuf = new PixelLayer();

  // Draw 3 gleaming curved 10cm ivory sickle claws fanning naturally from the paw!
  function drawClaws(buf, paw, dir, angleDeg, spread, scale, isFar) {
    const at = local(paw, dir, angleDeg);
    const cMain = isFar ? PAL.clawDark : PAL.clawMid;
    const cTip  = isFar ? PAL.clawMid  : PAL.clawHi;
    for (const k of [-1, 0, 1]) {
      const aSpread = k * (11 + spread * 18);
      const cAt = local(at(3.6 * scale, k * 2.1 * scale), dir, angleDeg + aSpread);
      const len = (6.2 + spread * 3.2) * scale;
      // Authentic sickle hook curve!
      const clawPoly = [
        0, -1.05 * scale,
        len * 0.52, -1.55 * scale,
        len * 0.88, -0.35 * scale,
        len, 1.35 * scale,
        len * 0.62, 0.45 * scale,
        0, 0.92 * scale,
      ];
      buf.shape(2, clawPoly, (x, y) => cAt(x, y), cMain, PAL.ink);
      buf.shape(1, [len * 0.25, -0.85 * scale, len * 0.82, 0.15 * scale], (x, y) => cAt(x, y), cTip, PAL.ink);
    }
  }

  // Draw 3-segment articulated FORELIMB (Scapula deltoid cap -> Humerus -> Olecranon Elbow -> Forearm -> Wrist-Break Paw + 10cm Claws!)
  function drawFrontLimb(target, jIdx, isFar, p) {
    limbBuf.clear();
    const s = p.scale;
    const scap = p.scapulas[jIdx];
    const sh   = p.frontShoulders[jIdx];
    const elb  = p.frontElbows[jIdx];
    const wri  = p.frontWrists[jIdx];
    const paw  = p.frontPaws[jIdx];
    const boost = clamp(p.clawBoost?.[jIdx] || 1, 1, 2.55);
    const sakW = 1 + (boost - 1) * 0.30;

    const cBase = isFar ? PAL.furDeep : PAL.furDark;
    const cMid  = isFar ? PAL.furDark : PAL.furMid;
    const cHi   = isFar ? PAL.furMid  : PAL.furHi;

    const wScap = 6.2 * s;
    const wU = 5.6 * s * sakW;
    const wL = 4.6 * s * sakW;

    // 1. Floating Muscular Scapula / Deltoid Cap (bridges ribcage ridge smoothly into humerus!)
    const scSeg = segment(scap, sh, p.d, 1);
    limbBuf.shape(0, [
      -0.35, -wScap * 0.72,  0.30, -wScap * 1.05,  1.05, -wScap * 0.78,
       1.25,  0.10,          1.00,  wScap * 0.84,  0.20,  wScap * 0.80, -0.35, wScap * 0.48
    ], scSeg, cBase, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [
        -0.10, -wScap * 0.65,  0.42, -wScap * 0.90,  0.90, -wScap * 0.40,  0.18, -wScap * 0.12
      ], scSeg, cMid, PAL.ink);
      limbBuf.shape(0, [
        0.06, -wScap * 0.62,  0.52, -wScap * 0.80,  0.76, -wScap * 0.44,  0.22, -wScap * 0.34
      ], scSeg, cHi, PAL.ink);
    }

    // 2. Muscular Humerus (thick triceps/biceps bulge leading to backward-projecting olecranon elbow!)
    const up = segment(sh, elb, p.d, 1);
    limbBuf.shape(0, [
      -0.12, -wU * 0.82,  0.38, -wU * 1.12,  0.94, -wU * 0.86,
       1.16,  0.18 * wU,  0.92,  wU * 0.76,  0.34,  wU * 0.96, -0.12, wU * 0.74
    ], up, cBase, PAL.ink);
    limbBuf.shape(0, [
      0.08, -wU * 0.76,  0.52, -wU * 0.94,  0.88, -wU * 0.46,  0.72, wU * 0.14,  0.14, wU * 0.16
    ], up, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [
        0.18, -wU * 0.72,  0.58, -wU * 0.84,  0.82, -wU * 0.42,  0.32, -wU * 0.28
      ], up, cHi, PAL.ink);
    }

    // 3. Thick Bowed Forearm (Radius/Ulna tapering cleanly into flexible carpus/wrist!)
    const lo = segment(elb, wri, p.d, 1);
    limbBuf.shape(0, [
      -0.12, -wL * 0.92,  0.42, -wL * 1.02,  0.98, -wL * 0.68,
       1.12,  0,          0.98,  wL * 0.68,  0.40,  wL * 0.92, -0.10, wL * 0.82
    ], lo, cBase, PAL.ink);
    limbBuf.shape(0, [
      0.06, -wL * 0.74,  0.62, -wL * 0.78,  0.92, -wL * 0.30,  0.18, wL * 0.08
    ], lo, cMid, PAL.ink);
    if (!isFar && boost > 1.2) {
      limbBuf.shape(0, [0.20, -wL * 0.64, 0.78, -wL * 0.60, 0.84, -wL * 0.25, 0.26, -wL * 0.24], lo, cHi, PAL.ink);
    }

    // 4. Articulated Wrist-Break Bowed Paw (flat on floor when grounded; wrist curls & hooks along strike arc in air!)
    const grounded = paw[1] >= MAT_Y - 3.6;
    let pawDeg = 0;
    if (!grounded) {
      const fAng = Math.atan2(wri[1] - elb[1], (wri[0] - elb[0]) * p.d) / RAD;
      // Natural wrist break (+14° inward hook / gravity droop) + explicit strike clawBiasDeg!
      pawDeg = clamp(fAng * 0.68 + 12 + (p.clawBiasDeg?.[jIdx] || 0), -68, 72);
    }
    const ps = s * (1 + (boost - 1) * 0.68);
    const pawAt = local(paw, p.d, pawDeg);
    limbBuf.shape(0, [
      -4.6 * ps, -2.5 * ps,  0.8 * ps, -3.8 * ps,  5.8 * ps, -1.8 * ps,
       6.4 * ps,  1.8 * ps,  1.4 * ps,  2.8 * ps, -4.8 * ps,  2.2 * ps
    ], pawAt, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [-2.6 * ps, -2.2 * ps, 3.8 * ps, -1.6 * ps, 3.2 * ps, 0.3 * ps, -2.0 * ps, -0.2 * ps], pawAt, cHi, PAL.ink);
    }

    const sock = [scap[0] * SCALE, scap[1] * SCALE, (5.4 * s * SCALE) ** 2];
    limbBuf.join(target, PAL.ink, sock);

    drawClaws(target, paw, p.d, pawDeg + (grounded ? 6 : 14), p.clawSpread, s * (1 + (boost - 1) * 0.80), isFar);
  }

  // Draw 3-segment Plantigrade HINDLIMB (Muscular Haunch/Femur -> Forward Knee -> Stout Tibia -> Calcaneus Heel & Flat Plantigrade Foot!)
  function drawHindLimb(target, jIdx, isFar, p) {
    limbBuf.clear();
    const s = p.scale;
    const hip  = p.hindHips[jIdx];
    const knee = p.hindKnees[jIdx];
    const ank  = p.hindAnkles[jIdx];
    const heel = p.hindHeels[jIdx];
    const paw  = p.hindPaws[jIdx];

    const cBase = isFar ? PAL.furDeep : PAL.furDark;
    const cMid  = isFar ? PAL.furDark : PAL.furMid;
    const cHi   = isFar ? PAL.furMid  : PAL.furHi;

    const wU = 6.8 * s; // Thick ursid haunch
    const wL = 4.6 * s; // Stout tibia/calf

    // 1. Muscular Femur / Haunch (with loose upright skin folds near top!)
    const up = segment(hip, knee, p.d, 1);
    limbBuf.shape(0, [
      -0.14, -wU * 0.90,  0.34, -wU * 1.12,  0.90, -wU * 0.72,
       1.08,  0,          0.90,  wU * 0.78,  0.34,  wU * 1.02, -0.14, wU * 0.84
    ], up, cBase, PAL.ink);
    limbBuf.shape(0, [
      0.06, -wU * 0.80,  0.48, -wU * 0.94,  0.84, -wU * 0.46,  0.70, wU * 0.18,  0.12, wU * 0.22
    ], up, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [
        0.16, -wU * 0.76,  0.54, -wU * 0.84,  0.78, -wU * 0.42,  0.32, -wU * 0.26
      ], up, cHi, PAL.ink);
    }

    // 2. Stout Tibia (Knee -> Ankle/Tarsus)
    const lo = segment(knee, ank, p.d, 1);
    limbBuf.shape(0, [
      -0.10, -wL * 0.88,  0.45, -wL * 0.96,  0.98, -wL * 0.74,
       1.12,  0,          0.98,  wL * 0.78,  0.42,  wL * 0.86, -0.10, wL * 0.78
    ], lo, cBase, PAL.ink);
    limbBuf.shape(0, [
      0.08, -wL * 0.74,  0.64, -wL * 0.76,  0.90, -wL * 0.30,  0.18, wL * 0.08
    ], lo, cMid, PAL.ink);

    // 3. Authentic Long Flat Plantigrade Hind Foot (Calcaneus Heel -> Metatarsals -> Toes!)
    const footSeg = segment(heel, [paw[0] + p.d * 4.8 * s, paw[1] + 0.6 * s], p.d, 1);
    limbBuf.shape(0, [
      -0.08, -2.2 * s,  0.28, -3.4 * s,  0.86, -2.6 * s,
       1.06,  0.4 * s,  0.96,  2.0 * s,  0.04,  2.1 * s, -0.12, 1.0 * s
    ], footSeg, cMid, PAL.ink);
    if (!isFar) {
      limbBuf.shape(0, [0.12, -2.4 * s, 0.76, -1.9 * s, 0.74, -0.2 * s, 0.14, -0.4 * s], footSeg, cHi, PAL.ink);
    }

    const sock = [hip[0] * SCALE, hip[1] * SCALE, (5.4 * s * SCALE) ** 2];
    limbBuf.join(target, PAL.ink, sock);

    // Shorter grounded hind claws
    const grounded = paw[1] >= MAT_Y - 3.4;
    drawClaws(target, [paw[0] + p.d * 1.4 * s, paw[1] + 0.2 * s], p.d, grounded ? 8 : 18, 0.06, s * 0.56, isFar);
  }

  // Draw 3-Segment Articulated Bear Torso via unified bodyBuf.join (ZERO waist ink seam — 1 seamless organic silhouette!)
  function drawBody(target, p) {
    bodyBuf.clear();
    const s = p.scale;
    const pelSeg = segment(p.hip, p.lumbar, p.d, 1);
    const thoSeg = segment(p.lumbar, p.chest, p.d, 1);

    // Stub vestigial bear tail (3-9cm!)
    const tailAt = local(p.hip, p.d, p.pelvisDeg);
    bodyBuf.shape(0, [-7.2 * s, -3.4 * s, -11.4 * s, -1.4 * s, -10.8 * s, 2.2 * s, -6.5 * s, 2.6 * s], tailAt, PAL.furDark, PAL.ink);

    // 1. PELVIS & FLEXIBLE LUMBAR BASE (smoothly overlaps thoracic ribcage with ZERO dividing seam!)
    bodyBuf.shape(0, [
      -0.36, -4.8 * s,
      -0.22, -10.6 * s,
       0.32, -12.4 * s,
       1.08, -12.2 * s,
       1.28, -5.8 * s,
       1.22,  8.6 * s,
       0.62,  9.8 * s,
       0.02, 10.6 * s,
      -0.34,  6.4 * s,
    ], pelSeg, PAL.furDeep, PAL.ink);

    // 2. DEEP BARREL THORACIC RIBCAGE & MUSCULAR SCAPULA HUMP BASE!
    bodyBuf.shape(0, [
      -0.32, -11.0 * s,
       0.18, -13.0 * s,
       0.68, -15.2 * s,
       1.08, -13.6 * s,
       1.36, -7.4 * s,
       1.38,  5.2 * s,
       1.04, 12.2 * s,
       0.32, 10.6 * s,
      -0.28,  8.6 * s,
    ], thoSeg, PAL.furDeep, PAL.ink);

    // Unified 5-tone musculature shading across pelvis -> lumbar -> thoracic!
    bodyBuf.shape(0, [
      -0.20, -9.2 * s,  0.38, -11.0 * s,  1.04, -10.6 * s,
       1.10,  3.2 * s,  0.22,   4.4 * s, -0.20,  0.2 * s
    ], pelSeg, PAL.furDark, PAL.ink);
    bodyBuf.shape(0, [
      -0.20, -9.8 * s,  0.44, -12.6 * s,  0.96, -13.4 * s,
       1.22, -8.8 * s,  1.24,   2.8 * s,  0.54,   6.2 * s, -0.20, 3.0 * s
    ], thoSeg, PAL.furDark, PAL.ink);
    bodyBuf.shape(0, [
      0.04, -9.6 * s,  0.54, -11.2 * s,  1.00, -9.0 * s,  0.48, -5.4 * s
    ], pelSeg, PAL.furMid, PAL.ink);
    bodyBuf.shape(0, [
      0.00, -10.6 * s,  0.56, -13.2 * s,  1.02, -12.2 * s,
      1.12,  -5.6 * s,  0.52,  -4.8 * s,  0.00,  -6.4 * s
    ], thoSeg, PAL.furMid, PAL.ink);
    bodyBuf.shape(0, [
      0.28, -11.4 * s,  0.78, -13.6 * s,  1.02, -10.4 * s,
      0.86,  -8.0 * s,  0.34,  -8.6 * s
    ], thoSeg, PAL.furHi, PAL.ink);
    bodyBuf.shape(1, [0.42, -12.0 * s, 0.90, -12.8 * s], thoSeg, PAL.furSpec, PAL.ink);

    // 3. ICONIC BRIGHT GOLDEN-AMBER U-SHAPED SUN BEAR CHEST CRESCENT (vivid in ALL stances & chest torque!)
    const chAt = local(p.chest, p.d, p.thoracicDeg + 4);
    const tShift = clamp(p.chestTorque || 0, -1, 1) * 2.2 * s;
    bodyBuf.shape(0, [
       1.4 * s + tShift,  1.0 * s, 10.2 * s + tShift,  0.6 * s, 12.6 * s + tShift,  7.0 * s,
       7.6 * s + tShift, 13.0 * s,  0.4 * s + tShift, 11.2 * s,  3.4 * s + tShift,  6.2 * s,
    ], chAt, PAL.sunDark, PAL.ink);
    bodyBuf.shape(0, [
       2.6 * s + tShift,  1.8 * s,  9.5 * s + tShift,  1.8 * s, 11.4 * s + tShift,  6.8 * s,
       7.2 * s + tShift, 11.6 * s,  2.0 * s + tShift,  9.8 * s,  4.6 * s + tShift,  5.8 * s,
    ], chAt, PAL.sunMid, PAL.ink);
    bodyBuf.shape(0, [
       3.8 * s + tShift,  2.8 * s,  9.0 * s + tShift,  3.0 * s, 10.0 * s + tShift,  6.6 * s,
       6.4 * s + tShift, 10.0 * s,  3.6 * s + tShift,  8.4 * s,  5.4 * s + tShift,  5.6 * s,
    ], chAt, PAL.sunGold, PAL.ink);
    bodyBuf.shape(1, [6.2 * s + tShift, 3.4 * s, 8.8 * s + tShift, 6.6 * s, 5.8 * s + tShift, 9.2 * s], chAt, PAL.sunHi, PAL.ink);

    // Merge entire 3-segment spine torso with a single clean 1px outer silhouette!
    bodyBuf.join(target, PAL.ink);

    // ICONIC UPRIGHT SUN BEAR LOOSE WRINKLED HIP SKIN FOLDS (soft subtle folds on top of seamless rump!)
    if (p.rear01 > 0.35) {
      const foldVis = clamp((p.rear01 - 0.35) / 0.50, 0, 1);
      for (let k = 0; k < 2; k++) {
        const yF = (-5.8 + k * 4.2) * s;
        target.shape(1, [
          -0.22, yF + 1.0 * s * foldVis,
           0.12, yF + 2.0 * s * foldVis,
           0.44, yF + 0.6 * s * foldVis,
        ], pelSeg, PAL.furDeep, PAL.ink);
        target.shape(1, [
          -0.16, yF + 0.1 * s * foldVis,
           0.14, yF + 1.1 * s * foldVis,
           0.40, yF - 0.3 * s * foldVis,
        ], pelSeg, PAL.furHi, PAL.ink);
      }
    }
  }

  // SEPARATED outer loose wrinkled neck hide collar + mobile inner cervical neck (shears dramatically during 180° twist!)
  function drawLooseNeck(target, p) {
    const s = p.scale;
    const pinch = p.neckPinch;
    const neckSeg = segment(p.neckBase, p.neckTip, p.d, 1);
    const bulge = 1 + pinch * 0.46;

    // Inner cervical muscular bridge (visible when lunging head forward to bite!)
    target.shape(2, [
      -0.35, -8.8 * s,  0.45, -9.2 * s,  1.15, -7.2 * s,
       1.20,  6.8 * s,  0.35,  8.6 * s, -0.35,  7.8 * s,
    ], neckSeg, PAL.furDeep, PAL.ink);

    // Outer baggy loose scruff collar centered at neckBase (lags behind skull & ripples!)
    const at = local(p.neckBase, p.d, p.thoracicDeg * 0.42);
    target.shape(2, [
      -6.6 * s, -10.8 * s * bulge,
       3.2 * s, -10.4 * s * bulge,
       8.2 * s,  -6.2 * s,
       7.6 * s,   6.8 * s * bulge,
       1.2 * s,  10.4 * s * bulge,
      -6.6 * s,   8.8 * s,
    ], at, PAL.furDark, PAL.ink);
    target.shape(0, [
      -5.0 * s, -8.8 * s * bulge,  4.0 * s, -8.2 * s * bulge,
       5.8 * s, -1.2 * s,         -4.5 * s, -0.8 * s
    ], at, PAL.furMid, PAL.ink);

    // Animated shear-wrinkle skin bands proving skull rotates INSIDE pinned outer hide!
    const folds = pinch > 0.1 ? 4 : 2;
    for (let k = 0; k < folds; k++) {
      const yOff = (-5.8 + k * 3.6) * s * bulge;
      const twistSkew = p.headTwist * 5.6 * s;
      target.shape(1, [
        -4.6 * s, yOff,
         0.6 * s, yOff + 1.6 * s + twistSkew * 0.35,
         5.8 * s, yOff - 0.6 * s + twistSkew * 0.65
      ], at, PAL.ink, PAL.ink);
      target.shape(1, [
        -4.0 * s, yOff - 1.1 * s,
         0.8 * s, yOff + 0.4 * s + twistSkew * 0.35,
         5.0 * s, yOff - 1.6 * s + twistSkew * 0.65
      ], at, pinch > 0.2 ? PAL.furSpec : PAL.furHi, PAL.ink);
    }
  }

  // True 3-Phase 3D Broad Bulldog Sun Bear Skull (21.5 x 17.3 cm heavy cranium + short pale-tan snout + 883N jaws!)
  function drawHead(target, p) {
    const s = p.scale;
    const tw = p.headTwist;
    const jaw = p.jawOpen;
    const earTilt = p.earsBack * 2.8 * s;

    // PHASE B: Genuine Front-3/4 Mid-Turnaround Cel (0.34 < tw < 0.66)
    if (tw > 0.34 && tw < 0.66) {
      const midBias = (0.5 - tw) / 0.16;
      const at = local(p.head, p.d, p.headAngle * 0.4);
      const nx = midBias * 3.2 * s;

      for (const side of [-1, 1]) {
        target.shape(2, [
          side * 6.2 * s, -9.2 * s,  side * 10.2 * s, -12.0 * s + earTilt,
          side * 11.8 * s, -7.8 * s + earTilt,  side * 7.8 * s, -5.5 * s
        ], at, PAL.furMid, PAL.ink);
      }
      target.shape(2, [
        -10.8 * s, -5.2 * s,  -6.8 * s, -10.8 * s,   6.8 * s, -10.8 * s,
         10.8 * s, -5.2 * s,  10.0 * s,   4.2 * s,   5.4 * s,   8.8 * s,
        - 5.4 * s,  8.8 * s, -10.0 * s,   4.2 * s
      ], at, PAL.furDark, PAL.ink);
      target.shape(0, [-7.6 * s, -9.0 * s, 7.6 * s, -9.0 * s, 6.4 * s, -3.5 * s, -6.4 * s, -3.5 * s], at, PAL.furMid, PAL.ink);
      target.shape(0, [-4.8 * s, -8.6 * s, 4.8 * s, -8.6 * s, 3.8 * s, -5.8 * s, -3.8 * s, -5.8 * s], at, PAL.furHi, PAL.ink);

      for (const side of [-1, 1]) {
        const ex = nx * 0.55 + side * 4.9 * s;
        target.shape(0, [ex - 2.1 * s, -5.2 * s, ex + 2.1 * s, -5.2 * s, ex + 1.9 * s, -2.5 * s, ex - 1.9 * s, -2.5 * s], at, PAL.muzDark, PAL.ink);
        target.shape(0, [ex - 1.3 * s, -4.6 * s, ex + 1.3 * s, -4.6 * s, ex + 1.1 * s, -3.1 * s, ex - 1.1 * s, -3.1 * s], at, PAL.ink, PAL.ink);
        if (!p.ko) {
          target.shape(0, [ex - 0.65 * s, -4.4 * s, ex + 0.65 * s, -4.4 * s, ex + 0.55 * s, -3.4 * s, ex - 0.55 * s, -3.4 * s], at, PAL.eyeGold, PAL.ink);
        }
      }

      const drop = jaw * 6.0 * s;
      target.shape(2, [
        nx - 7.0 * s, -1.8 * s,  nx + 7.0 * s, -1.8 * s,
        nx + 6.0 * s,  3.2 * s,  nx - 6.0 * s,  3.2 * s
      ], at, PAL.muzMid, PAL.ink);
      target.shape(0, [
        nx - 5.4 * s, -1.2 * s,  nx + 5.4 * s, -1.2 * s,
        nx + 4.5 * s,  1.2 * s,  nx - 4.5 * s,  1.2 * s
      ], at, PAL.muzLight, PAL.ink);
      target.shape(2, [nx - 3.1 * s, -2.2 * s, nx + 3.1 * s, -2.2 * s, nx + 2.3 * s, 0.8 * s, nx - 2.3 * s, 0.8 * s], at, PAL.nose, PAL.ink);

      if (jaw > 0.10) {
        target.shape(2, [
          nx - 5.4 * s, 2.6 * s,  nx + 5.4 * s, 2.6 * s,
          nx + 4.5 * s, 4.6 * s + drop,  nx - 4.5 * s, 4.6 * s + drop
        ], at, PAL.mawDeep, PAL.ink);
        target.shape(0, [
          nx - 3.4 * s, 4.0 * s,  nx + 3.4 * s, 4.0 * s,
          nx + 2.7 * s, 4.2 * s + drop * 0.85,  nx - 2.7 * s, 4.2 * s + drop * 0.85
        ], at, PAL.mawRed, PAL.ink);
        for (const side of [-1, 1]) {
          target.shape(2, [nx + side * 3.9 * s - 1.0 * s, 2.6 * s, nx + side * 3.9 * s, 6.4 * s, nx + side * 3.9 * s + 1.0 * s, 2.6 * s], at, PAL.clawHi, PAL.ink);
          target.shape(2, [nx + side * 3.5 * s - 0.9 * s, 4.8 * s + drop, nx + side * 3.5 * s, 2.1 * s + drop, nx + side * 3.5 * s + 0.9 * s, 4.8 * s + drop], at, PAL.clawHi, PAL.ink);
        }
      }
      target.shape(2, [
        nx - 5.2 * s, 4.6 * s + drop,  nx + 5.2 * s, 4.6 * s + drop,
        nx + 3.9 * s, 7.8 * s + drop,  nx - 3.9 * s, 7.8 * s + drop
      ], at, PAL.muzDark, PAL.ink);
      return;
    }

    // PHASE A / C: Crisp 16-bit Side / 3/4 Profile (0° forward OR 180° reversed forearm bite!)
    const turnCos = Math.cos(tw * Math.PI);
    const dir = turnCos >= 0 ? p.d : -p.d;
    const foreshorten = clamp(0.76 + 0.24 * Math.abs(turnCos), 0.76, 1.0);
    const atRaw = local(p.head, dir, p.headAngle);
    const at = (x, y) => atRaw(x * foreshorten, y);

    // Far rounded bear ear
    target.shape(2, [
      -1.5 * s - earTilt * 0.5, -10.6 * s + earTilt * 0.6,
       1.9 * s - earTilt * 0.6, -13.4 * s + earTilt,
       5.0 * s - earTilt * 0.4, -11.6 * s + earTilt * 0.8,
       4.4 * s, -7.8 * s
    ], at, PAL.furDeep, PAL.ink);

    // Broad muscular bulldog cranium (heavier brow & sagittal crest for 883N jaw muscles!)
    target.shape(2, [
      -10.2 * s, -6.6 * s,  -5.8 * s, -11.2 * s,  2.8 * s, -10.6 * s,
        8.0 * s, -6.6 * s,   8.6 * s,   1.6 * s,  4.8 * s,   7.4 * s,
       -4.8 * s,  8.4 * s, -10.2 * s,   3.8 * s
    ], at, PAL.furDark, PAL.ink);
    target.shape(0, [
      -7.8 * s, -6.0 * s,  -3.6 * s, -9.6 * s,  3.6 * s, -8.8 * s,
       5.6 * s, -3.5 * s,  -5.8 * s, -1.4 * s
    ], at, PAL.furMid, PAL.ink);
    target.shape(0, [
      -5.0 * s, -8.8 * s,  2.0 * s, -8.5 * s,  3.4 * s, -5.8 * s, -3.4 * s, -6.0 * s
    ], at, PAL.furHi, PAL.ink);

    // Near small rounded sun bear ear (pins flat back aggressively!)
    target.shape(2, [
      -7.4 * s - earTilt * 0.5, -9.4 * s + earTilt * 0.6,
      -4.9 * s - earTilt * 0.8, -12.8 * s + earTilt,
      -1.2 * s - earTilt * 0.4, -11.6 * s + earTilt * 0.7,
      -1.6 * s, -7.2 * s
    ], at, PAL.furMid, PAL.ink);
    target.shape(0, [-5.8 * s - earTilt * 0.4, -11.0 * s + earTilt * 0.8, -3.1 * s - earTilt * 0.3, -11.2 * s + earTilt * 0.8, -2.9 * s, -8.8 * s], at, PAL.muzDark, PAL.ink);

    // Hinged roaring/biting jaw cavity
    const jawDropDeg = 8 + jaw * 50;
    const jawAt = local(at(1.6 * s, 3.2 * s), dir, p.headAngle + jawDropDeg);

    if (jaw > 0.08) {
      const ulip = at(13.6 * s, 0.6 * s);
      const llip = jawAt(11.4 * s * foreshorten, -0.5 * s);
      const throat = at(2.0 * s, 2.0 * s);
      const backLo = jawAt(1.0 * s, 2.5 * s);
      target.shape(0, [
        throat[0], throat[1] - 2.6 * s, ulip[0], ulip[1], llip[0], llip[1], backLo[0], backLo[1]
      ], (x, y) => [x, y], PAL.mawDeep, PAL.ink);
      target.shape(0, [
        throat[0] + dir * 2 * s, throat[1],
        lerp(throat[0], ulip[0], 0.72), lerp(throat[1], ulip[1], 0.72) + 1.5 * s,
        lerp(backLo[0], llip[0], 0.78), lerp(backLo[1], llip[1], 0.78) - 0.8 * s,
        backLo[0] + dir * 2 * s, backLo[1] - 0.8 * s
      ], (x, y) => [x, y], PAL.mawRed, PAL.ink);
      // Iconic long Sun Bear tongue flickering out on full roar!
      if (jaw > 0.42 && !p.ko) {
        const tAt = local(jawAt(5.5 * s * foreshorten, -0.4 * s), dir, p.headAngle + jawDropDeg * 0.62);
        target.shape(0, [
          0, -1.2 * s, (6.0 + jaw * 4.2) * s, -0.5 * s,
          (7.0 + jaw * 4.2) * s, 1.5 * s, 0, 1.4 * s
        ], tAt, PAL.tongue, PAL.ink);
      }
    }

    // Lower articulated mandible + lower canine fang
    target.shape(2, [
      -1.5 * s, -1.2 * s, 11.8 * s * foreshorten, -1.0 * s,
      11.0 * s * foreshorten, 2.8 * s, 4.6 * s * foreshorten, 4.0 * s, -2.2 * s, 2.9 * s
    ], jawAt, PAL.muzDark, PAL.ink);
    target.shape(0, [
      2.0 * s, -0.4 * s, 10.4 * s * foreshorten, -0.2 * s,
      9.6 * s * foreshorten, 1.8 * s, 2.2 * s, 2.0 * s
    ], jawAt, PAL.muzMid, PAL.ink);
    if (jaw > 0.12) {
      target.shape(2, [
        8.2 * s * foreshorten, -0.6 * s, 9.6 * s * foreshorten, -4.8 * s, 11.0 * s * foreshorten, -0.6 * s
      ], jawAt, PAL.clawHi, PAL.ink);
    }

    // Upper pale-tan Sun Bear muzzle + black nose + upper 883N canine fangs!
    target.shape(2, [
      3.5 * s, -6.4 * s, 13.0 * s, -5.2 * s, 15.6 * s, -2.2 * s,
      14.6 * s, 1.7 * s, 4.2 * s, 2.3 * s, 2.2 * s, -1.8 * s
    ], at, PAL.muzMid, PAL.ink);
    target.shape(0, [
      4.5 * s, -5.4 * s, 12.4 * s, -4.4 * s, 13.9 * s, -1.6 * s, 5.0 * s, -1.2 * s
    ], at, PAL.muzLight, PAL.ink);
    target.shape(1, [6.0 * s, -4.6 * s, 11.8 * s, -3.8 * s], at, PAL.muzHi, PAL.ink);
    target.shape(2, [12.2 * s, -5.3 * s, 15.9 * s, -4.4 * s, 16.1 * s, -1.8 * s, 12.8 * s, -1.6 * s], at, PAL.nose, PAL.ink);

    if (jaw > 0.12) {
      target.shape(2, [10.4 * s, 1.0 * s, 12.0 * s, 6.2 * s, 13.5 * s, 1.0 * s], at, PAL.clawHi, PAL.ink);
      target.shape(0, [6.6 * s, 1.0 * s, 8.0 * s, 3.8 * s, 9.4 * s, 1.0 * s], at, PAL.clawMid, PAL.ink);
    }

    // Eye: glaring amber glint normally; wide white shock pop on choke snap-clamp; flat shut line on KO!
    target.shape(0, [1.5 * s, -7.4 * s, 6.0 * s, -7.2 * s, 5.8 * s, -4.2 * s, 1.8 * s, -4.6 * s], at, PAL.muzDark, PAL.ink);
    if (p.ko) {
      target.shape(1, [2.2 * s, -5.4 * s, 5.6 * s, -5.2 * s], at, PAL.ink, PAL.ink);
    } else if (p.shock > 0.4) {
      target.shape(2, [2.0 * s, -7.2 * s, 5.8 * s, -7.0 * s, 5.6 * s, -4.2 * s, 2.2 * s, -4.4 * s], at, PAL.eyeWhite, PAL.ink);
      target.shape(0, [3.5 * s, -6.2 * s, 4.6 * s, -6.1 * s, 4.5 * s, -5.1 * s, 3.4 * s, -5.2 * s], at, PAL.ink, PAL.ink);
    } else {
      target.shape(0, [2.6 * s, -6.5 * s, 5.4 * s, -6.1 * s, 5.0 * s, -4.6 * s, 2.6 * s, -5.0 * s], at, PAL.ink, PAL.ink);
      target.shape(0, [3.5 * s, -6.1 * s, 5.0 * s, -5.9 * s, 4.7 * s, -4.9 * s, 3.4 * s, -5.1 * s], at, PAL.eyeGold, PAL.ink);
    }
  }

  function drawHeadSprite(ctx, p) {
    const s = p.scale;
    const tw = p.headTwist;
    const turnCos = Math.cos(tw * Math.PI);
    const inFront = tw > 0.34 && tw < 0.66;
    let col = 0;
    if (p.ko) col = 5;
    else if (inFront) col = 1;
    else if (p.shock > 0.35) col = 3;
    else if (p.hurt > 0.35) col = 4;
    else if (p.jawOpen >= 0.78) col = (tw > 0.65 || p.headPitch > 10) ? 6 : 2;
    else if (p.jawOpen >= 0.42) col = 6;

    const dir = inFront ? p.d : (turnCos >= 0 ? p.d : -p.d);
    const foreshorten = inFront ? 1.0 : clamp(0.82 + 0.18 * Math.abs(turnCos), 0.82, 1.0);
    const ang = (inFront ? p.headAngle * 0.35 : p.headAngle) * RAD;
    const dw = 42 * s, dh = 45.5 * s;
    const ox = inFront ? -dw * 0.50 : -dw * 0.43;
    const oy = -dh * 0.45;
    ctx.save();
    ctx.translate(p.head[0], p.head[1]);
    ctx.scale(dir * foreshorten, 1);
    ctx.rotate(ang);
    alignFace(ctx);
    ctx.drawImage(headSheet, col * 96, 0, 96, 104, ox, oy, dw, dh);
    ctx.restore();
  }

  return function drawSunBear(ctx, p, parts = ALL_BEAR_PARTS) {
    const backMask = bearParts.farHind | bearParts.farFront | bearParts.body | bearParts.looseNeck;
    const frontMask = bearParts.nearHind | bearParts.nearFront;
    if (parts & backMask) {
      layer.clear();
      if (parts & bearParts.farHind)   drawHindLimb(layer, 1, true, p);
      if (parts & bearParts.farFront)  drawFrontLimb(layer, 1, true, p);
      if (parts & bearParts.body)      drawBody(layer, p);
      if (parts & bearParts.looseNeck) drawLooseNeck(layer, p);
      layer.flush(ctx);
    }
    if (parts & bearParts.head) {
      if (headSheet) {
        drawHeadSprite(ctx, p);
      } else {
        layer.clear();
        drawHead(layer, p);
        layer.flush(ctx);
      }
    }
    if (parts & frontMask) {
      layer.clear();
      if (parts & bearParts.nearHind)  drawHindLimb(layer, 0, false, p);
      if (parts & bearParts.nearFront) drawFrontLimb(layer, 0, false, p);
      layer.flush(ctx);
    }
  };
}
