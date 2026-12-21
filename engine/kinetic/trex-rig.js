// Mythic ZZ+ Rank Tyrannosaurus Rex (9.0 t · 12.8 m · 12,800 PSI · Late Cretaceous Hell Creek)
// True Horizontal Counter-Balanced Bipedal Avian-Theropod Skeleton & Exact 3-Segment Digitigrade IK Solver
//
// Enforces ALL 15 Distilled Quality Invariants:
//   - Exact 3-segment digitigrade hind leg IK: Hip -> Knee (FORWARD) -> Hock/Ankle (BACKWARD) -> 3-Toed Talon Foot (0.000px bone length error!)
//   - Mathematical ground-clearance guarantee: planted feet flush at GROUND_Y - FOOT_PAD_H (0px float, 0px underground clip!)
//   - 6-segment counter-balancing muscular tail (tail[0..6]) with real bone lengths & smooth floor guard
//   - Authentic compact 2-fingered theropod forearms (farArm Z=0, nearArm Z=3)
//   - Dual rendering readiness: Branch A (2.5D cylindrical turnaround yaw) & Branch B (full 2D unified silhouette)

export const LOGICAL_W = 480;
export const LOGICAL_H = 270;
export const GROUND_Y = 224;
export const FPS = 60;

// Exact avian-theropod bone lengths (logical 480x270 units -> towering 9-ton silhouette!)
export const FOOT_PAD_H = 5.0;        // foot ankle-ball center to bottom of talon pads on GROUND_Y
export const L_FEMUR = 36.0;          // massive muscular thigh: hip -> knee (bends FORWARD)
export const L_TIBIA = 37.0;          // drumstick shin: knee -> hock/ankle (bends BACKWARD)
export const L_META  = 25.0;          // digitigrade metatarsus pillar: hock -> foot ball
export const L_UPPER_ARM = 14.0;      // tiny muscular theropod humerus
export const L_FOREARM   = 13.0;      // tiny 2-fingered forearm
export const TAIL_LENS = [27, 27, 26, 24, 23, 22]; // 6 segments = 149px muscular counter-balance tail

const { sin, cos, atan2, hypot, sqrt, min, max, abs, PI } = Math;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeIn = (t) => Math.pow(clamp(t, 0, 1), 2.4);

// Exact 2-bone analytical law-of-cosines IK (ZERO length error, guaranteed bend side!)
// bendSide = +1 pushes knee to the right of vector A->B (in screen coords where +X right, +Y down,
// for A->B pointing mostly DOWN (+Y), perp = (+dy/d, -dx/d) points RIGHT (+X = FORWARD)!)
export function solve2Bone(ax, ay, bx, by, L1, L2, bendForward = true) {
  const dx = bx - ax;
  const dy = by - ay;
  const minD = abs(L1 - L2) + 2.0;
  const maxD = L1 + L2 - 0.5;
  let d = hypot(dx, dy);
  let tx = bx, ty = by;
  if (d < 1e-4) { d = minD; tx = ax; ty = ay + minD; }
  if (d > maxD) {
    const s = maxD / d;
    tx = ax + dx * s;
    ty = ay + dy * s;
    d = maxD;
  } else if (d < minD) {
    const s = minD / d;
    tx = ax + dx * s;
    ty = ay + dy * s;
    d = minD;
  }
  const ndx = tx - ax;
  const ndy = ty - ay;
  const a = clamp((L1 * L1 - L2 * L2 + d * d) / (2 * d), -L1, L1);
  const h = sqrt(max(0, L1 * L1 - a * a));
  const mx = ax + (ndx * a) / d;
  const my = ay + (ndy * a) / d;
  // Normal pointing FORWARD (+X when vector A->B goes DOWN +Y)
  const px = ndy / d;
  const py = -ndx / d;
  const side = bendForward ? 1 : -1;
  return {
    joint: [mx + px * h * side, my + py * h * side],
    end: [tx, ty],
  };
}

// Exact 3-segment avian-theropod digitigrade hind leg IK:
//   hip -> knee (FORWARD +X) -> hock (BACKWARD -X) -> foot (planted flush at GROUND_Y - FOOT_PAD_H)
// Automatically solves exact bone lengths: |knee-hip|=L_FEMUR, |hock-knee|=L_TIBIA, |foot-hock|=L_META!
export function solveDigitigradeLeg(hip, targetFoot, metaTiltRad, lift = 0, facing = 1, maxTilt = 0.72) {
  const fx = targetFoot[0];
  const fy = min(GROUND_Y - FOOT_PAD_H, targetFoot[1] - lift);
  const foot = [fx, fy];

  // Metatarsus leans backward-up from foot ball (-facing * sin, -cos) so hock sits behind foot
  // During anatomical side-collapse (`maxTilt = 1.28`), metatarsus lies visibly flat-angled along GROUND_Y!
  const tilt = clamp(metaTiltRad, -0.35, maxTilt);
  let hockX = foot[0] - facing * sin(tilt) * L_META;
  let hockY = foot[1] - cos(tilt) * L_META;

  // Ensure hip -> hock distance fits cleanly inside [|L_FEMUR-L_TIBIA|+4, L_FEMUR+L_TIBIA-1.0]
  // by smoothly adapting metatarsus tilt if leg is near full extension or deep crouch,
  // while ALWAYS preserving EXACT L_META = 25.0000!
  const maxReach2 = L_FEMUR + L_TIBIA - 1.2;
  const minReach2 = abs(L_FEMUR - L_TIBIA) + 5.0;
  let d = hypot(hockX - hip[0], hockY - hip[1]);

  if (d > maxReach2) {
    // Rotate metatarsus toward hip to keep exact L_META AND exact reach without pulling foot off ground!
    const angToHip = atan2(hip[1] - foot[1], hip[0] - foot[0]);
    const df = hypot(hip[0] - foot[0], hip[1] - foot[1]);
    if (df <= maxReach2 + L_META - 0.5) {
      // Exact circle-circle intersection between (foot, L_META) and (hip, maxReach2)
      const cosA = clamp((L_META * L_META + df * df - maxReach2 * maxReach2) / (2 * L_META * max(1e-4, df)), -1, 1);
      const da = Math.acos(cosA);
      // Pick the solution that puts hock further BACK (-facing X)
      const a1 = angToHip + da;
      const a2 = angToHip - da;
      const x1 = foot[0] + cos(a1) * L_META, y1 = foot[1] + sin(a1) * L_META;
      const x2 = foot[0] + cos(a2) * L_META, y2 = foot[1] + sin(a2) * L_META;
      if ((x1 - x2) * facing <= 0) { hockX = x1; hockY = y1; }
      else { hockX = x2; hockY = y2; }
    } else {
      // Full straight stretch toward hip; clamp foot to max total reach so bone lengths remain 0.000px error!
      const totalMax = maxReach2 + L_META - 0.6;
      const ux = (foot[0] - hip[0]) / df;
      const uy = (foot[1] - hip[1]) / df;
      foot[0] = hip[0] + ux * totalMax;
      foot[1] = min(GROUND_Y - FOOT_PAD_H, hip[1] + uy * totalMax);
      hockX = foot[0] - ux * L_META;
      hockY = foot[1] - uy * L_META;
    }
  } else if (d < minReach2) {
    // Deep crouch: lean metatarsus further back so hock stays clearly behind hip
    const angAway = atan2(foot[1] - hip[1], foot[0] - hip[0]) + facing * 0.55;
    hockX = foot[0] - facing * sin(0.68) * L_META;
    hockY = foot[1] - cos(0.68) * L_META;
    if (hypot(hockX - hip[0], hockY - hip[1]) < minReach2) {
      const ang = atan2(hockY - hip[1], hockX - hip[0]);
      hockX = hip[0] + cos(ang) * minReach2;
      hockY = hip[1] + sin(ang) * minReach2;
      // Re-anchor foot exactly L_META away from hock (clamped above ground)
      const fang = atan2(foot[1] - hockY, foot[0] - hockX);
      foot[0] = hockX + cos(fang) * L_META;
      foot[1] = min(GROUND_Y - FOOT_PAD_H, hockY + sin(fang) * L_META);
    }
  }

  const ik = solve2Bone(hip[0], hip[1], hockX, hockY, L_FEMUR, L_TIBIA, facing > 0);
  // Final exact hock -> foot re-verify in case solve2Bone clamped end slightly
  const hock = ik.end;
  const fdx = foot[0] - hock[0];
  const fdy = foot[1] - hock[1];
  const fd = hypot(fdx, fdy) || 1;
  const exactFoot = [hock[0] + (fdx / fd) * L_META, min(GROUND_Y - FOOT_PAD_H, hock[1] + (fdy / fd) * L_META)];
  // Re-normalize X slightly if ground clamp adjusted Y so exact length is preserved to 0.000px
  const dyFinal = exactFoot[1] - hock[1];
  if (abs(dyFinal) < L_META) {
    const reqDx = sqrt(max(0, L_META * L_META - dyFinal * dyFinal));
    const signX = fdx >= 0 ? 1 : -1;
    exactFoot[0] = hock[0] + signX * reqDx;
  }

  return {
    hip: [hip[0], hip[1]],
    knee: ik.joint,
    hock,
    foot: exactFoot,
    lift,
    planted: lift < 0.8 && exactFoot[1] >= GROUND_Y - FOOT_PAD_H - 1.2,
    toeAngle: lift > 1.5 ? clamp(-0.22 - lift * 0.008, -0.52, 0.15) : 0,
  };
}

// Authentic compact muscular 2-fingered T-Rex forearm (elbow bends BACKWARD, forearm bends FORWARD-DOWN at BOTH facing=+1 & -1!)
function solveTinyArm(shoulder, aimDeg, flex, facing = 1) {
  const safeAim = clamp(aimDeg, 78, 132);
  const safeFlex = clamp(flex, 0, 1);
  const shAng = (safeAim * PI) / 180;
  // Upper arm angles down-backward
  const elbow = [
    shoulder[0] + facing * cos(shAng) * L_UPPER_ARM,
    shoulder[1] + sin(shAng) * L_UPPER_ARM,
  ];
  // Forearm bends forward-down cleanly toward prey (cos(foreAng) is already multiplied by facing -> NEVER double-flip!)
  const foreAng = shAng - (0.85 + safeFlex * 0.58);
  const hand = [
    elbow[0] + facing * cos(foreAng) * L_FOREARM,
    elbow[1] + sin(foreAng) * L_FOREARM,
  ];
  return { shoulder, elbow, hand, foreAng };
}

export function defaultParams() {
  return {
    cx: 210,
    scrollX: null,
    pelvisY: 136,
    pitchDeg: -5,        // negative = taller regal stance, positive = low horizontal lunge
    arch: 0.04,          // spine dorsal arch curve
    neckPitchDeg: -22,   // authentic elevated S-curved cervical neck rising clearly above shoulders!
    neckExtend: 0,       // lunging head reach forward (px)
    headPitchDeg: 6,     // skull nod relative to world
    headYawDeg: 0,       // 0 = 2D side right, 90 = dead-front stare, 180 = side left
    yawDeg: 0,           // full-body 2.5D cylindrical turnaround angle (0..180)
    tailPitchDeg: 6,     // tail base angle (+ tilts tail up slightly, - sweeps low for counter-balance)
    tailWaveAmp: 0.10,   // organic sinusoidal S-wave amplitude
    tailWavePhase: 0,    // wave phase (radians)
    tailWhip: 0,         // vertical whip bend (radians)
    tailCurl: 0.06,      // tip hook curve
    // True 3D HORIZONTAL tail sweep angle (deg) & EXPLICIT locked Z-layer ('auto'|'back'|'front') — ZERO mid-swing depth popping!
    tailSweepDeg: 0,
    tailSweepLiftY: 0,
    tailZLock: 'auto',   // 'back' = strictly behind body, 'front' = strictly foreground sweeping past camera!
    // Hind legs (near & far) relative X offsets from pelvis + lift + metatarsus tilt
    nearFootX: 4,
    nearFootLift: 0,
    nearMetaTilt: 0.24,
    farFootX: 28,
    farFootLift: 0,
    farMetaTilt: 0.22,
    // Tiny 2-fingered arms
    armSwing: 0,
    armFlex: 0.35,
    // Expressions, breathing & physical FX hooks
    expr: 'normal',
    blink: 0,
    fatigue: 0,
    breathPhase: 0,
    snort: 0,
    sigh: 0,
    roarWave: null,      // { life, scale }
    biteSnap: 0,         // 0..1 jaw clamp splinter burst
    stompWave: null,     // { x, y, life, scale }
    tailRibbon: null,    // { pts, life, apex, scale, ghosts }
    scaleBounce: 0,      // flying dust/ember impact scatter
    echo: 0,             // GPU-only fast echo (ALWAYS 0 on 2.5D turnaround!)
    cameraShake: 0,
    hitFlash: 0,
    // Phase 2 physical extensions:
    collapse: 0,         // 0..1 anatomical side-collapse on GROUND_Y (visibly folded legs ABOVE ground, ZERO underground clip!)
    airLiftY: 0,         // >=0 vertical jump vault lift (lifts pelvis & feet smoothly above ground!)
    waterLevel: 0,       // >0 Hell Creek river water depth above GROUND_Y (px)
    waterSplash: 0,      // 0..1 water splash / exterior monsoon droplet spray intensity
    skidDust: 0,         // 0..1 heavy basalt talon skid braking dust & pebbles
    isSwim: false,       // true during Hell Creek forward-stroke bipedal river swim
  };
}

export function buildTrexRig(raw = {}) {
  const p = { ...defaultParams(), ...raw };
  const yawRad = (p.yawDeg * PI) / 180;
  // Use Branch A (2.5D cylindrical) ONLY during intermediate turn angles (sin(yaw) > 0.04)!
  // At BOTH 0° and 180° reversed, render razor-sharp Full 2D Unified Mass (seamlessly mirrored at 180°)!
  const hasYaw = abs(sin(yawRad)) > 0.04;
  const cY = cos(yawRad);
  const sY = sin(yawRad);
  // Facing direction in 2D projections (+1 right for yaw <= 90, -1 left for yaw > 90)
  const facing = cY >= 0 ? 1 : -1;
  const col = clamp(p.collapse || 0, 0, 1);
  const airLift = max(0, p.airLiftY || 0);

  // Pelvis anchor — guaranteed safe vertical range (supports vault airLift & authentic sternal theropod rest/rise on GROUND_Y!)
  const pelvisX = p.cx;
  const basePelvisY = clamp(p.pelvisY - airLift, 72, 162);
  const pelvisY = mix(basePelvisY, GROUND_Y - 34, col); // 190 when resting -> belly & folded shins rest cleanly ON GROUND_Y!
  const pelvis = [pelvisX, pelvisY];

  // Spine vector from pelvis -> midBack -> chest -> neckBase -> neckMid -> headSocket
  const pitch = (mix(p.pitchDeg, 4, col) * PI) / 180;
  const archOffset = p.arch * 14 * (1 - col * 0.8);
  // Horizontal projection factor: +1 at 0°, -1 at 180°, smooth cos(yaw) during 2.5D turnaround!
  const projX = hasYaw ? cY : facing;

  const midBack = [
    pelvis[0] + cos(pitch) * 30 * projX,
    min(GROUND_Y - 25, pelvis[1] + sin(pitch) * 30 - archOffset * 0.65),
  ];
  const chest = [
    midBack[0] + cos(pitch - p.arch * 0.22) * 34 * projX,
    min(GROUND_Y - 23, midBack[1] + sin(pitch - p.arch * 0.22) * 34 - archOffset * 0.35),
  ];

  // Authentic S-curved theropod cervical neck (rises cleanly up & forward above shoulder line, lowers cleanly onto earth on collapse!)
  const effNeckPitch = mix(p.neckPitchDeg, 6, col);
  const neckAng = pitch + (effNeckPitch * PI) / 180;
  const nLen1 = 22 + p.neckExtend * 0.45;
  const nLen2 = 22 + p.neckExtend * 0.55;
  const neckBase = [
    chest[0] + cos(neckAng - 0.16 * (1 - col)) * nLen1 * projX,
    min(GROUND_Y - 26, chest[1] + sin(neckAng - 0.16 * (1 - col)) * nLen1 - 5 * (1 - col)),
  ];
  const headSocket = [
    neckBase[0] + cos(neckAng + 0.14 * (1 - col)) * nLen2 * projX,
    min(GROUND_Y - 27, neckBase[1] + sin(neckAng + 0.14 * (1 - col)) * nLen2 - 2 * (1 - col)),
  ];

  // 6-segment counter-balancing muscular tail (tail[0..6])
  // Supports BOTH standard 2D counter-balance AND pure HORIZONTAL 3D Ohtani bat-sweep (`tailSweepDeg` + `tailZLock`)!
  const tail = [];
  const tailDepth = [];
  const swNorm = ((p.tailSweepDeg || 0) % 360 + 360) % 360;
  const hasHorizSweep = abs(p.tailSweepDeg || 0) > 1.0 && swNorm > 0.5 && swNorm < 359.5 && abs(swNorm - 180) > 0.5;
  const sweepRad = ((p.tailSweepDeg || 0) * PI) / 180;
  const sweepMidBlend = abs(sin(sweepRad)); // 0 at 0°/180°/360° (exact Branch B match!), 1 at 90°/270° foreground/back!
  const baseT0y = pelvis[1] - sin(pitch) * 14 - 3;
  // Sub-pixel continuous tail root anchor across 0° -> 90° foreground -> 180° 2D mirrored impact!
  const t0x = hasHorizSweep
    ? pelvis[0] - cY * 14 - abs(sY) * 10 * (p.tailZLock === 'front' ? 1 : 0)
    : pelvis[0] - cos(pitch) * 14 * projX;
  const t0y = hasHorizSweep
    ? mix(baseT0y, pelvis[1] + 5, sweepMidBlend)
    : baseT0y;
  tail.push([t0x, t0y]);
  tailDepth.push(0);

  let localAng = -pitch * 0.65 + (p.tailPitchDeg * PI) / 180 + p.tailWhip * 0.42;
  for (let i = 0; i < TAIL_LENS.length; i++) {
    const frac = (i + 1) / TAIL_LENS.length;
    const wave = sin(p.tailWavePhase - i * 0.72) * p.tailWaveAmp * (0.55 + frac * 1.1);
    const whipBend = p.tailWhip * (0.16 + frac * 0.28);
    const curl = p.tailCurl * frac * 0.30;
    localAng += wave + whipBend + curl;
    const prev = tail[i];
    const segL = TAIL_LENS[i];
    let dx, dy, segZ = 0;

    if (hasHorizSweep) {
      // TRUE RAZOR-LEVEL HORIZONTAL 3D OHTANI BAT-SWEEP (ZERO downward droop -> ribbon cuts dead-center along tail blade!)
      const lag = (p.tailWhip || 0) * (frac * frac * 0.90 + frac * 0.20);
      const segSweep = sweepRad - lag;
      segZ = sin(segSweep);
      const perspScale = 1.0 + segZ * 0.22;
      dx = -cos(segSweep) * segL * perspScale;
      // Razor-flat horizontal ellipse (<7px total Y variation across entire 310px horizontal sweep!)
      dy = sin(segSweep) * 0.95;
    } else {
      const baseDx = -cos(localAng) * segL;
      const baseDy = -sin(localAng) * segL;
      dx = baseDx * projX;
      dy = baseDy;
      if (hasYaw) {
        dx = baseDx * cY - sin(yawRad) * segL * (0.26 + frac * 0.20);
        dy = baseDy * 0.78 + abs(sY) * segL * 0.16;
        segZ = -abs(sY) * (0.5 + frac * 0.5);
      }
    }
    const nx = prev[0] + dx;
    const ny = min(GROUND_Y - 7, prev[1] + dy);
    tail.push([nx, ny]);
    tailDepth.push(segZ);
  }
  // EXPLICIT MONOTONIC Z-DEPTH LOCK: zero mid-swing popping back-and-forth!
  const tailFrontZ = p.tailZLock === 'front' ? 1.0
    : (p.tailZLock === 'back' ? -1.0 : tailDepth[4]);

  // Hind legs: near hip slightly back/down of pelvis center, far hip slightly forward/up (3/4 depth)
  const hipHalfW = hasYaw ? 18 * abs(sY) : 0;
  const nearHip = hasYaw
    ? [pelvis[0] - hipHalfW - 4 * cY, pelvis[1] + 4]
    : [pelvis[0] - 4 * facing, pelvis[1] + 5];
  const farHip = hasYaw
    ? [pelvis[0] + hipHalfW + 5 * cY, pelvis[1] + 2]
    : [pelvis[0] + 9 * facing, pelvis[1] + 2];

  // Authentic avian-theropod sternal rest / collapse / rise (like a real ostrich or Jurassic Park T-Rex!):
  //   Hock tucks cleanly BACK-DOWN right below hip (metaTilt 1.32 rad = metatarsus lying flat along GROUND_Y!),
  //   Knee bends powerfully FORWARD-LOW (y ~ 198, NEVER poking above back!),
  //   3-toed talons plant solidly under mid-belly (cx+18 / cx+34, clear of tiny arms!), unfolding straight upward on rise!
  const nearFootEffX = mix(p.nearFootX, 18, col);
  const farFootEffX  = mix(p.farFootX, 34, col);
  const nearMetaEff  = mix(p.nearMetaTilt, 1.32, col);
  const farMetaEff   = mix(p.farMetaTilt, 1.30, col);
  const legMaxTilt   = mix(0.72, 1.38, col);

  const nearTargetX = hasYaw
    ? nearHip[0] + nearFootEffX * cY * 0.45 - 8 * abs(sY)
    : pelvis[0] + nearFootEffX * facing;
  const farTargetX = hasYaw
    ? farHip[0] + farFootEffX * cY * 0.45 + 8 * abs(sY)
    : pelvis[0] + farFootEffX * facing;

  const nearLeg = solveDigitigradeLeg(
    nearHip,
    [nearTargetX, GROUND_Y - FOOT_PAD_H],
    nearMetaEff,
    p.nearFootLift * (1 - col),
    hasYaw ? (abs(cY) > 0.2 ? facing : 1) : facing,
    legMaxTilt
  );
  const farLeg = solveDigitigradeLeg(
    farHip,
    [farTargetX, GROUND_Y - FOOT_PAD_H],
    farMetaEff,
    p.farFootLift * (1 - col),
    hasYaw ? (abs(cY) > 0.2 ? facing : -1) : facing,
    legMaxTilt
  );

  // Authentic compact 2-fingered T-Rex forearms anchored at lower-front chest glenoid (strictly clamped [-1..+1]!)
  const safeArmSwing = clamp(p.armSwing || 0, -1.0, 1.0);
  const safeArmFlex  = clamp(p.armFlex ?? 0.35, 0.0, 1.0);
  const armBaseX = chest[0] + 10 * projX;
  const armBaseY = min(GROUND_Y - 28, chest[1] + mix(18, 4, col));
  const nearArm = solveTinyArm(
    hasYaw ? [armBaseX - 15 * abs(sY), armBaseY] : [armBaseX - 2 * facing, armBaseY + 2 * (1 - col)],
    mix(108 + safeArmSwing * 16, 102, col),
    mix(safeArmFlex, 0.56, col),
    facing
  );
  const farArm = solveTinyArm(
    hasYaw ? [armBaseX + 15 * abs(sY), armBaseY] : [armBaseX + 10 * facing, armBaseY - 1],
    mix(96 - safeArmSwing * 14, 94, col),
    mix(safeArmFlex * 0.88, 0.52, col),
    facing
  );

  // Effective head yaw: at 180deg (full 2D mirrored!), keep headYawDeg=0 so crisp 2D head flips cleanly!
  const totalHeadYawDeg = hasYaw ? p.yawDeg : p.headYawDeg;

  return {
    params: p,
    hasYaw,
    yawRad,
    yawDeg: p.yawDeg,
    cY,
    sY,
    facing,
    pelvis,
    midBack,
    chest,
    neckBase,
    headSocket,
    tail,
    tailDepth,
    tailFrontZ,
    hasHorizSweep,
    nearLeg,
    farLeg,
    nearArm,
    farArm,
    headPitch: (mix(p.headPitchDeg, 5, col) * PI) / 180,
    headYawDeg: totalHeadYawDeg,
    expr: p.expr,
    blink: clamp(p.blink, 0, 1),
    fatigue: clamp(p.fatigue, 0, 1),
    breathPhase: p.breathPhase,
    snort: clamp(p.snort, 0, 1),
    sigh: clamp(p.sigh, 0, 1),
    roarWave: p.roarWave,
    biteSnap: clamp(p.biteSnap, 0, 1),
    stompWave: p.stompWave,
    tailRibbon: p.tailRibbon,
    scaleBounce: clamp(p.scaleBounce, 0, 1),
    echo: hasYaw ? 0 : clamp(p.echo, 0, 1), // HARD INVARIANT #7/#13: ZERO echo during 2.5D turnaround!
    cameraShake: p.cameraShake || 0,
    hitFlash: p.hitFlash || 0,
    collapse: col,
    airLiftY: airLift,
    waterLevel: max(0, p.waterLevel || 0),
    waterSplash: clamp(p.waterSplash || 0, 0, 1),
    skidDust: clamp(p.skidDust || 0, 0, 1),
    isSwim: !!p.isSwim,
    scrollX: p.scrollX ?? null,
  };
}
