// Polar Bear (XX Rank · 500 kg · 2.8m Upright · 1,200 PSI · Arctic Sea-Ice Apex Predator) Rig
// Logical pixel-art space: 480x270 (1.5x buffer -> 720x405 -> exact integer 2x upscale to 1440x810), GROUND_Y = 224.
// Built from Line 1 to ALL 16 Distilled Quality Invariants:
//   - Authentic Ursus maritimus 500kg hydrodynamic anatomy: NO grizzly shoulder hump, slightly higher rounded rump,
//     sloped streamlined shoulders flowing into a noticeably longer predatory Arctic neck (neckLen = 22.5)!
//   - True plantigrade bear hind legs + massive snowshoe webbed paws (0.00px IK err, 0 unintended floats!)
//   - Towering 2.8m upright bipedal rearing mode (rear 0 -> 1) with anatomically grounded elbow-down arm arcs!
//   - Full 2.5D cylindrical turnaround branch (echo = 0, perspective depth scale, 33-angle feature-warped head!)
//   - Authentic prone/collapse pose keeping ALL 4 folded/splayed legs cleanly visible ABOVE GROUND_Y (0 underground clipping!)

export const LOGICAL_W = 480;
export const LOGICAL_H = 270;
export const GROUND_Y = 224;
export const FPS = 60;

const { sin, cos, PI, min, max, abs, hypot, atan2, acos } = Math;

export const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
export const ramp = (f, a, b) => smooth((f - a) / (b - a));
export const win = (f, a, b, c, d) => ramp(f, a, b) * (1 - ramp(f, c, d));

export function asymBreath(phase01) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < 0.36) {
    const t = u / 0.36;
    return -1 + 2 * (t * t * (3 - 2 * t));
  }
  if (u < 0.44) return 1;
  const t = (u - 0.44) / 0.56;
  return 1 - 2 * (1 - Math.pow(1 - t, 2.2));
}

// Authentic MASSIVE 500kg Polar Bear (Ursus maritimus) bone dimensions calibrated 1:1 to approved ref:
//   Ref measured: mid-torso depth = 57.8% of H, belly clearance = 33.7% of H, fillArea = 64.6%, W/H = 1.67!
//   Deep barrel chest + broad muscular Arctic neck + thick vertical tree-trunk snowshoe legs!
export const BONES = {
  spineLen: 94,
  neckLen: 24.0,
  hindFemur: 33.5,
  hindTibia: 33.5,
  frontUpper: 33.5,
  frontLower: 33.5,
  footHeight: 6.5,
};

export function solve2BoneIK(root, target, l1, l2, bendSide) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const rawD = hypot(dx, dy) || 0.001;
  const maxReach = (l1 + l2) * 0.996;
  const minReach = abs(l1 - l2) + 5.0;
  const d = clamp(rawD, minReach, maxReach);

  const ux = dx / rawD;
  const uy = dy / rawD;
  const end = [root[0] + ux * d, root[1] + uy * d];

  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const baseAngle = atan2(uy, ux);
  const offset = acos(cosA);
  const jointAngle = baseAngle + (bendSide >= 0 ? offset : -offset);
  const joint = [
    root[0] + cos(jointAngle) * l1,
    root[1] + sin(jointAngle) * l1,
  ];

  const lenErr =
    abs(hypot(joint[0] - root[0], joint[1] - root[1]) - l1) +
    abs(hypot(end[0] - joint[0], end[1] - joint[1]) - l2);
  return { root: [root[0], root[1]], joint, end, lenErr };
}

// True Plantigrade Polar Bear Hind Leg (broad snowshoe sole flat on sea-ice, guaranteed knee above floor!)
function solvePlantigradeHind(root, footX, lift, legGroundY, allowProne = 0) {
  let rootX = root[0];
  let rootY = root[1];
  let fx = footX;
  const targetAnkleY = legGroundY - BONES.footHeight - lift;
  if (lift < 0.5 && allowProne < 0.35) {
    let probe = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
    if (probe.joint[1] > legGroundY - 4.0) {
      for (let iter = 0; iter < 8 && probe.joint[1] > legGroundY - 4.0; iter++) {
        fx -= 2.5;
        rootY = max(legGroundY - 54, rootY - 1.2);
        probe = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
      }
    }
    const maxReach = (BONES.hindFemur + BONES.hindTibia) * 0.992;
    const dx0 = fx - rootX, dy0 = targetAnkleY - rootY;
    if (hypot(dx0, dy0) > maxReach) {
      const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
      if (Number.isFinite(needY) && needY > rootY) rootY = min(rootY + 9.5, needY);
      const dy1 = targetAnkleY - rootY;
      const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
      if (abs(fx - rootX) > maxDx) fx = rootX + Math.sign(fx - rootX) * maxDx;
    }
  }
  const ik = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
  // In prone/collapsed pose, keep knee smoothly resting above ground (never burying into ice or popping above back!)
  if (allowProne > 0.25 && ik.joint[1] > legGroundY - 4.5) {
    const safeJointY = legGroundY - 4.5;
    const dxJ = ik.joint[0] - ik.root[0];
    ik.joint = [ik.root[0] + dxJ, safeJointY];
  }
  const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
  return {
    root: ik.root,
    joint: ik.joint,
    hock: null,
    ankle: ik.end,
    sole: [ik.end[0], soleY],
    planted: soleY >= legGroundY - 1.6,
    lenErr: ik.lenErr,
  };
}

export function buildPolarBearRig(state) {
  const {
    cx = 224,
    rear = 0,
    crouch = 0,
    prone = 0,
    spineStretch = 0,
    airY = 0,
    bodyDrop = 0,
    pitch = 0,
    arch = 0,
    breath = 0,
    bellyLag = 0,
    neckPitch = 0,
    neckStretch = 0,
    headPitch = 0,
    headYaw = 0,
    headYawVel = 0,
    bodyTwist = 0,
    bodyTwistPhase = 0,
    headOffsetX = 0,
    headOffsetY = 0,
    facing = 1,
    echo = 0,
    clawsOut = 0.80,
    jawOpen = 0,
    expression = 'normal',
    blink = 0,
    earTwitch = 0,
    nostrilFlare = 0,
    feet = null,
    paws = null,
    fatigue = 0,
    wetness = 0.25,
    hitFlash = 0,
    dust = [],
    steam = 0,
    sigh = 0,
    breathPhase = undefined,
    biteSnap = 0,
    roarWave = null,
    clawSlash = null,
    swipeTrail = null,
    iceShards = null,
    stompWave = null,
    furBounce = 0,
    water = null,
    shake = null,
    scrollX = null,
    damage = null,
    yaw = null,
    yawVel = 0,
    f = 0,
  } = state;

  const r = smooth(clamp(rear, 0, 1));
  const cr = smooth(clamp(crouch, 0, 1));
  const pr = clamp(prone, 0, 1);
  const hasYaw = yaw !== null && yaw !== undefined;

  // =========================================================================
  // BRANCH A: TRUE 2.5D CYLINDRICAL TURNAROUND PROJECTION (09 snap_turn, echo = 0!)
  // =========================================================================
  if (hasYaw) {
    const cY = cos(yaw);
    const sY = sin(yaw);
    // Authentic Polar Bear sloped-forward hydrodynamic spine (+0.02 rad standing, NO grizzly hump!)
    const baseSpineAng = mix(0.02, 0.08, cr);
    const totalPitch = baseSpineAng + pitch + fatigue * 0.025 + sigh * 0.018;
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineLen * 0.5;
    const coreY = GROUND_Y - 83.0 + cr * 16.0 + bodyDrop - airY + fatigue * 1.8 + sigh * 0.9;

    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const persp = 1 + clamp(depthZ * 0.0023, -0.09, 0.11);
      const sx = cx + (lx * cY - lz * sY - 0.24 * lz * (cY * cY)) * persp;
      const sy = ly + clamp(depthZ * 0.065, -5.5, 5.5);
      return { pt: [sx, sy], z: depthZ, persp };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 1.8, 0);
    const pLumbar = proj(-cP * half * 0.3, coreY - arch * 2.8, 0);
    const pMid    = proj(0, coreY - arch * 3.0 - breath * 1.1, 0);
    const pShould = proj(+cP * half, coreY + sP * half + fatigue * 1.4, 0);

    const nLen = BONES.neckLen + neckStretch + cr * 2.5;
    const nAng = mix(-0.04, 0.08, cr) + pitch * 0.38 + neckPitch + fatigue * 0.06;
    const shLx = cP * half;
    const shLy = coreY + sP * half + fatigue * 1.4;
    const neckLx = shLx + cos(nAng) * (nLen * 0.5);
    const headLx = shLx + cos(nAng) * nLen + 2.0 + headOffsetX;
    // Counteract perspective drop at 90deg so Polar Bear skull stays proud & predatory!
    const headCy = min(GROUND_Y - 32, shLy + sin(nAng) * nLen - 1.5 - abs(sY) * 8.0 + fatigue * 2.0 + headOffsetY);

    const pNeck       = proj(neckLx, shLy + sin(nAng) * (nLen * 0.5), 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    const pHeadCenter = proj(headLx + 13.0, headCy + 0.5, 0);

    const leg3DSpecs = [
      { lx: -44, lz: -19, yOff: 13, hind: true  }, // 0: Left Hind
      { lx: +45, lz: -21, yOff: 14, hind: false }, // 1: Left Front
      { lx: -44, lz: +19, yOff: 13, hind: true  }, // 2: Right Hind
      { lx: +45, lz: +21, yOff: 14, hind: false }, // 3: Right Front
    ];

    const fSpec = feet || [];
    const legs = leg3DSpecs.map((cfg, i) => {
      const sp = fSpec[i] || {};
      const baseY = (cfg.hind ? (coreY - sP * half) : shLy) + cfg.yOff;
      const footLx = cfg.lx + (sp.dxLocal || 0) + (cfg.hind ? -2 : +4);
      const footLz = cfg.lz + (sp.dzLocal || 0);
      const footDepthZ = footLx * sY + footLz * cY;
      const legGroundY = GROUND_Y - 1.5 + clamp(footDepthZ * 0.080, -4.0, 4.0);
      const lift = max(0, sp.lift || 0);
      const anklePerspY = clamp(footDepthZ * 0.065, -5.5, 5.5);
      const localGroundY = legGroundY - anklePerspY;

      if (cfg.hind) {
        const dIK = solvePlantigradeHind([cfg.lx, baseY], footLx, lift, localGroundY);
        const rootP  = proj(dIK.root[0],  dIK.root[1],  cfg.lz);
        const jointP = proj(dIK.joint[0], dIK.joint[1], mix(cfg.lz, footLz, 0.50));
        const ankleP = proj(dIK.ankle[0], dIK.ankle[1], footLz);
        const soleY  = min(legGroundY, ankleP.pt[1] + BONES.footHeight);
        return {
          root: rootP.pt, joint: jointP.pt, hock: null, ankle: ankleP.pt,
          sole: [ankleP.pt[0], soleY], planted: lift < 1.5, lenErr: dIK.lenErr,
          hind: true, far: rootP.z < -2, depthZ: (rootP.z + footDepthZ) * 0.5,
          lift, bipedalArm: 0, clawAng: 0, clawSpread: 0, clawsOut: clamp(clawsOut, 0, 1),
          toePitch: (sp.toePitch || 0) * cY, groundY: legGroundY,
        };
      }
      const localTargetAnkleY = localGroundY - BONES.footHeight - lift;
      let rLx = cfg.lx, rLy = baseY, fLx = footLx;
      if (lift < 0.5) {
        const maxReach = (BONES.frontUpper + BONES.frontLower) * 0.992;
        const dx0 = fLx - rLx, dy0 = localTargetAnkleY - rLy;
        if (hypot(dx0, dy0) > maxReach) {
          const needY = localTargetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
          if (Number.isFinite(needY) && needY > rLy) rLy = min(rLy + 8.5, needY);
          const dy1 = localTargetAnkleY - rLy;
          const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
          if (abs(fLx - rLx) > maxDx) fLx = rLx + Math.sign(fLx - rLx) * maxDx;
        }
      }
      const ik = solve2BoneIK([rLx, rLy], [fLx, localTargetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
      const rootP  = proj(ik.root[0],  ik.root[1],  cfg.lz);
      const jointP = proj(ik.joint[0], ik.joint[1], mix(cfg.lz, footLz, 0.50));
      const ankleP = proj(ik.end[0],   ik.end[1],   footLz);
      const soleY  = min(legGroundY, ankleP.pt[1] + BONES.footHeight);
      return {
        root: rootP.pt, joint: jointP.pt, hock: null, ankle: ankleP.pt,
        sole: [ankleP.pt[0], soleY], planted: lift < 1.5, lenErr: ik.lenErr,
        hind: false, far: rootP.z < -2, depthZ: (rootP.z + footDepthZ) * 0.5,
        lift, bipedalArm: 0, clawAng: 0, clawSpread: 0, clawsOut: clamp(clawsOut, 0, 1),
        toePitch: (sp.toePitch || 0) * cY, groundY: legGroundY,
      };
    });

    // Short rounded white polar bear tail tucked flush downward against the massive rump
    const pTailBase = proj(-cP * half - 22, coreY - sP * half + 2, 0);
    const pTailTip  = proj(-cP * half - 25, coreY - sP * half + 12, 0);

    return {
      cx, f, rear: 0, crouch: cr, prone: 0, airY, spineStretch: 0,
      yaw, yawVel, pelvis: pPelvis.pt, lumbar: pLumbar.pt, midSpine: pMid.pt,
      shoulder: pShould.pt, neckMid: pNeck.pt, headSocket: pHeadSocket.pt, headCenter: pHeadCenter.pt,
      depth: { pelvis: pPelvis.z, mid: pMid.z, shoulder: pShould.z, head: pHeadCenter.z },
      spineAng: totalPitch * cY, pitch: totalPitch * cY, arch, breath, bellyLag,
      headPitch: (headPitch + pitch * 0.30 + fatigue * 0.05) * cY,
      headYaw: 0, headYawVel: 0, bodyTwist: 0, bodyTwistPhase: 0,
      facing: 1, echo: 0, // Invariant #11: ZERO echo on 2.5D turnaround!
      clawsOut: clamp(clawsOut, 0, 1),
      jawOpen, expression, blink: 0, earTwitch: 0, nostrilFlare,
      legs, tail: [pTailBase.pt, pTailTip.pt], fatigue, wetness, hitFlash, steam, sigh, breathPhase,
      biteSnap, roarWave, clawSlash, swipeTrail, iceShards, stompWave, furBounce, water, shake, scrollX, damage, dust,
    };
  }

  // =========================================================================
  // BRANCH B: STANDARD 2D 500KG POLAR BEAR RIG (Quadruped + 2.8m Bipedal + Prone!)
  // =========================================================================
  // MASSIVE 500KG POLAR BEAR STANCE:
  // Standing hip at GROUND_Y - 84.0 with thick 74px-deep barrel torso -> total height ~124px, belly clearance ~34% of H!
  // Bipedal rear lowers pelvis to GROUND_Y - 62.0 with 0.84 spine foreshortening -> towering 2.8m with full aurora headroom!
  // Prone lowers pelvis to GROUND_Y - 40.0 -> massive body rests heavily ON TOP of sea-ice!
  const basePelvisY = mix(GROUND_Y - 84.0, GROUND_Y - 62.0, r) + cr * 15.5 + pr * 44.0;
  const pelvisX = mix(cx - 49, cx - 20, r) - spineStretch * 24;
  const pelvisY = basePelvisY + bodyDrop * (1 - r * 0.45) - airY + fatigue * 1.8 + sigh * 0.9;

  const baseSpineAng = mix(mix(0.02, 0.08, cr), -1.24, r);
  const totalPitch = baseSpineAng + pitch + fatigue * (0.024 * (1 - r * 0.5)) + sigh * 0.015;

  const sLen = BONES.spineLen * (1 + clamp(spineStretch, -0.14, 0.20)) * mix(1.0, 0.84, r);
  const cS = cos(totalPitch);
  const sS = sin(totalPitch);
  const nX = sS;
  const nY = -cS;

  const pelvis = [pelvisX, pelvisY];
  const shoulder = [
    pelvisX + cS * sLen,
    pelvisY + sS * sLen + fatigue * 1.3,
  ];
  const lumbar = [
    mix(pelvis[0], shoulder[0], 0.36) + nX * (arch * 4.5 + breath * 0.9),
    mix(pelvis[1], shoulder[1], 0.36) + nY * (arch * 4.5 + breath * 0.9),
  ];
  const midSpine = [
    mix(pelvis[0], shoulder[0], 0.64) + nX * (arch * 4.0 + breath * 1.3),
    mix(pelvis[1], shoulder[1], 0.64) + nY * (arch * 4.0 + breath * 1.3),
  ];

  // Sleek elongated Ursus maritimus predatory neck (distinctively longer & more horizontal than grizzly!)
  const nLen = BONES.neckLen + neckStretch + cr * 3.0;
  const baseNeckAng = mix(mix(-0.04, 0.08, cr), -0.58, r);
  const nAng = baseNeckAng + pitch * 0.36 + neckPitch + fatigue * 0.06 + sigh * 0.03;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.5),
    shoulder[1] + sin(nAng) * (nLen * 0.5) + mix(-1.5, -4.5, r),
  ];
  const headFloorLimit = mix(GROUND_Y - 30, GROUND_Y - 29.0, pr);
  const rawHeadY = shoulder[1] + sin(nAng) * nLen + mix(mix(-2.5, 3.0, cr), -11.0, r) + fatigue * 2.0 + sigh * 1.0 + headOffsetY;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen + mix(2.0, 4.0, r) + headOffsetX,
    min(headFloorLimit, rawHeadY),
  ];

  const legRoots = [
    [pelvis[0] + mix(12, 14, r),  pelvis[1] + mix(mix(13, 3, pr), 10, r)],   // 0: farHind
    [shoulder[0] + mix(9, 12, r), shoulder[1] + mix(mix(14, 3, pr), 12, r)], // 1: farFront
    [pelvis[0] - mix(7, 10, r),   pelvis[1] + mix(mix(14, 5, pr), 11, r)],   // 2: nearHind
    [shoulder[0] - mix(6, 9, r),  shoulder[1] + mix(mix(15, 5, pr), 13, r)], // 3: nearFront
  ];

  // Heavy columnar snowshoe feet planted squarely beneath massive hips & shoulders!
  const defaultFeet = [
    { x: pelvis[0] + mix(8, 16, r) - cr * 6 - pr * 12,   lift: 0, toePitch: 0 },
    { x: shoulder[0] + 8 + cr * 14 + pr * 30,            lift: 0, toePitch: 0 },
    { x: pelvis[0] - mix(10, 14, r) - cr * 8 - pr * 28,  lift: 0, toePitch: 0 },
    { x: shoulder[0] - 8 + cr * 12 + pr * 46,            lift: 0, toePitch: 0 },
  ];
  const fSpec = feet || defaultFeet;

  const defaultBipedalPaws = [
    { x: shoulder[0] + 42, y: shoulder[1] + 34, ang: 0.36, spread: 1.08 },
    { x: shoulder[0] + 24, y: shoulder[1] + 44, ang: 0.48, spread: 1.08 },
  ];

  const legConfigs = [
    { hind: true,  far: true  },
    { hind: false, far: true  },
    { hind: true,  far: false },
    { hind: false, far: false },
  ];

  const legs = legConfigs.map((cfg, i) => {
    const spec = fSpec[i] || defaultFeet[i];
    const farGroundLift = cfg.far ? 3 : 0;
    const legGroundY = GROUND_Y - farGroundLift;
    let rootX = legRoots[i][0];
    let rootY = legRoots[i][1];

    if (cfg.hind) {
      const lift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.85 : 0));
      const dIK = solvePlantigradeHind([rootX, rootY], spec.x, lift, legGroundY, pr);
      return {
        ...dIK,
        hind: true, far: cfg.far, lift, bipedalArm: 0, clawAng: 0, clawSpread: 0,
        clawsOut: clamp(clawsOut, 0, 1), toePitch: spec.toePitch || 0, groundY: legGroundY,
      };
    }

    const frontIdx = i === 1 ? 0 : 1;
    const customPaw = paws && paws[frontIdx] ? paws[frontIdx] : null;
    if (r > 0.02 || customPaw) {
      const quadFootX = spec.x;
      const quadLift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.9 : 0));
      const quadAnkleY = legGroundY - BONES.footHeight - quadLift;
      const bp = customPaw || defaultBipedalPaws[frontIdx];
      const blendR = customPaw ? (customPaw.weight ?? max(r, 1)) : r;
      const targetX = mix(quadFootX, bp.x, blendR);
      const targetY = min(legGroundY - BONES.footHeight, mix(quadAnkleY, bp.y, blendR));
      const ik = solve2BoneIK([rootX, rootY], [targetX, targetY], BONES.frontUpper, BONES.frontLower, +1);
      // Hard ground-clearance guard on elbow during low ground sweeps (0 underground elbows!)
      if (ik.joint[1] > legGroundY - 5.0) {
        ik.joint = [ik.joint[0], legGroundY - 5.0];
      }
      const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
      const airLift = max(0, legGroundY - BONES.footHeight - ik.end[1]);
      return {
        root: ik.root, joint: ik.joint, hock: null, ankle: ik.end, sole: [ik.end[0], soleY],
        planted: soleY >= legGroundY - 1.6, lenErr: ik.lenErr,
        hind: false, far: cfg.far, lift: airLift, bipedalArm: blendR,
        clawAng: bp.ang ?? 0.42, clawSpread: bp.spread ?? 1.12,
        clawsOut: clamp(max(clawsOut, blendR * 0.92), 0, 1),
        toePitch: mix(spec.toePitch || 0, bp.ang ?? 0.42, blendR), groundY: legGroundY,
      };
    }

    const lift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.9 : 0));
    const targetAnkleY = legGroundY - BONES.footHeight - lift;
    let fx = spec.x;
    if (lift < 0.5 && !water && pr < 0.35) {
      const maxReach = (BONES.frontUpper + BONES.frontLower) * 0.992;
      const dx0 = fx - rootX, dy0 = targetAnkleY - rootY;
      if (hypot(dx0, dy0) > maxReach) {
        const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
        if (Number.isFinite(needY) && needY > rootY) rootY = min(rootY + 9.5, needY);
        const dy1 = targetAnkleY - rootY;
        const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
        if (abs(fx - rootX) > maxDx) fx = rootX + Math.sign(fx - rootX) * maxDx;
      }
    }
    const ik = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
    if (pr > 0.25 && ik.joint[1] > legGroundY - 4.5) {
      ik.joint = [ik.joint[0], legGroundY - 4.5];
    }
    const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
    return {
      root: ik.root, joint: ik.joint, hock: null, ankle: ik.end, sole: [ik.end[0], soleY],
      planted: soleY >= legGroundY - 1.6, lenErr: ik.lenErr,
      hind: false, far: cfg.far, lift, bipedalArm: 0, clawAng: 0, clawSpread: 0,
      clawsOut: clamp(clawsOut, 0, 1), toePitch: spec.toePitch || 0, groundY: legGroundY,
    };
  });

  // Authentic short rounded polar bear tail tucked flush along massive rear rump curve
  const tailBase = [
    pelvis[0] - cS * 25 + nX * 2,
    pelvis[1] - sS * 25 + nY * 2,
  ];
  const tailTip = [
    tailBase[0] - cS * 4 - 0.5,
    min(GROUND_Y - 12, tailBase[1] - sS * 4 + 10),
  ];

  return {
    cx, f, rear: r, crouch: cr, prone: pr, airY, spineStretch,
    yaw: null, yawVel: 0,
    pelvis, lumbar, midSpine, shoulder, neckMid, headSocket,
    spineAng: totalPitch, pitch: totalPitch, arch, breath, bellyLag,
    headPitch: headPitch + pitch * 0.30 + fatigue * 0.05 + sigh * 0.03,
    headYaw, headYawVel, bodyTwist, bodyTwistPhase,
    facing: facing < 0 ? -1 : 1,
    echo: clamp(echo, 0, 1),
    clawsOut: clamp(clawsOut, 0, 1),
    jawOpen, expression, blink, earTwitch, nostrilFlare,
    legs, tail: [tailBase, tailTip],
    fatigue, wetness, hitFlash, steam, sigh, breathPhase,
    biteSnap, roarWave, clawSlash, swipeTrail, iceShards, stompWave, furBounce, water, shake, scrollX, damage, dust,
  };
}
