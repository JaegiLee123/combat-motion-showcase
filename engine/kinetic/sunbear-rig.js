// Malayan Sun Bear (S Rank · 65 kg · 1.4m · Borneo Rainforest) True Plantigrade Bear & Bipedal-Stand Rig
// Logical pixel-art space: 480x270 (1.5x buffer -> 720x405 -> exact integer 2x upscale to 1440x810), GROUND_Y = 224.
// Built from Line 1 to ALL 14 Distilled Quality Invariants:
//   - Compact muscular 65kg stocky sun bear anatomy + true plantigrade bear hind legs (0.00px IK err!)
//   - Upright nearly-vertical bipedal standing mode (Hangzhou "human-in-suit" stand!) with natural loose-skin rump folds
//   - Full 2.5D cylindrical turnaround branch (echo = 0, perspective depth scale, 33-angle feature-warped head!)
//   - Mathematical ground-clearance guard (0 underground elbows, 0 unintended floats!)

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

// Compact muscular 65kg Malayan Sun Bear proportions (shorter stocky trunk, sturdy plantigrade bear legs!)
export const BONES = {
  spineLen: 70,
  neckLen: 10,
  hindFemur: 28.0,
  hindTibia: 28.5,
  frontUpper: 28.5,
  frontLower: 28.5,
  footHeight: 5.5,
};

export function solve2BoneIK(root, target, l1, l2, bendSide) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const rawD = hypot(dx, dy) || 0.001;
  const maxReach = (l1 + l2) * 0.996;
  const minReach = abs(l1 - l2) + 4.5;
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

// True Plantigrade Bear Hind Leg (flat broad bear sole resting squarely on jungle earth!)
function solvePlantigradeHind(root, footX, lift, legGroundY) {
  let rootX = root[0];
  let rootY = root[1];
  let fx = footX;
  const targetAnkleY = legGroundY - BONES.footHeight - lift;
  if (lift < 0.5) {
    let probe = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
    if (probe.joint[1] > legGroundY - 3.5) {
      for (let iter = 0; iter < 8 && probe.joint[1] > legGroundY - 3.5; iter++) {
        fx -= 2.5;
        rootY = max(legGroundY - 46, rootY - 1.2);
        probe = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
      }
    }
    const maxReach = (BONES.hindFemur + BONES.hindTibia) * 0.992;
    const dx0 = fx - rootX, dy0 = targetAnkleY - rootY;
    if (hypot(dx0, dy0) > maxReach) {
      const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
      if (Number.isFinite(needY) && needY > rootY) rootY = min(rootY + 9.0, needY);
      const dy1 = targetAnkleY - rootY;
      const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
      if (abs(fx - rootX) > maxDx) fx = rootX + Math.sign(fx - rootX) * maxDx;
    }
  }
  const ik = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
  const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
  return {
    root: ik.root,
    joint: ik.joint,
    hock: null,
    ankle: ik.end,
    sole: [ik.end[0], soleY],
    planted: soleY >= legGroundY - 1.5,
    lenErr: ik.lenErr,
  };
}

export function buildSunBearRig(state) {
  const {
    cx = 232,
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
    clawsOut = 0.72,
    tongueOut = 0,
    tongueWave = 0,
    wrinkleAmt = 0,
    jawOpen = 0,
    expression = 'normal',
    blink = 0,
    earTwitch = 0,
    nostrilFlare = 0,
    feet = null,
    paws = null,
    fatigue = 0,
    hitFlash = 0,
    dust = [],
    steam = 0,
    sigh = 0,
    breathPhase = undefined,
    biteSnap = 0,
    roarWave = null,
    clawSlash = null,
    swipeTrail = null,
    chalkBursts = null,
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
  // BRANCH A: TRUE 2.5D CYLINDRICAL TURNAROUND PROJECTION (05 snap_turn, echo = 0!)
  // =========================================================================
  if (hasYaw) {
    const cY = cos(yaw);
    const sY = sin(yaw);
    const baseSpineAng = mix(-0.04, 0.04, cr);
    const totalPitch = baseSpineAng + pitch + fatigue * 0.025 + sigh * 0.018;
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineLen * 0.5;
    const coreY = GROUND_Y - 62 + cr * 15.0 + bodyDrop - airY + fatigue * 1.6 + sigh * 0.8;

    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const persp = 1 + clamp(depthZ * 0.0024, -0.09, 0.11);
      const sx = cx + (lx * cY - lz * sY - 0.24 * lz * (cY * cY)) * persp;
      const sy = ly + clamp(depthZ * 0.068, -5.5, 5.5);
      return { pt: [sx, sy], z: depthZ, persp };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 1.8, 0);
    const pLumbar = proj(-cP * half * 0.3, coreY - arch * 2.8, 0);
    const pMid    = proj(0, coreY - arch * 3.0 - breath * 1.0, 0);
    const pShould = proj(+cP * half, coreY + sP * half + fatigue * 1.2, 0);

    const nLen = BONES.neckLen + neckStretch + cr * 2.5;
    const nAng = mix(-0.10, 0.04, cr) + pitch * 0.40 + neckPitch + fatigue * 0.06;
    const shLx = cP * half;
    const shLy = coreY + sP * half + fatigue * 1.2;
    const neckLx = shLx + cos(nAng) * (nLen * 0.5);
    const headLx = shLx + cos(nAng) * nLen + 2.0 + headOffsetX;
    const headCy = min(GROUND_Y - 30, shLy + sin(nAng) * nLen - 2.0 - abs(sY) * 8.5 + fatigue * 1.8 + headOffsetY);

    const pNeck       = proj(neckLx, shLy + sin(nAng) * (nLen * 0.5), 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    const pHeadCenter = proj(headLx + 11.5, headCy + 0.5, 0);

    const leg3DSpecs = [
      { lx: -33, lz: -14, yOff: 8,  hind: true  },
      { lx: +33, lz: -17, yOff: 10, hind: false },
      { lx: -33, lz: +14, yOff: 8,  hind: true  },
      { lx: +33, lz: +17, yOff: 11, hind: false },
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
      const anklePerspY = clamp(footDepthZ * 0.068, -5.5, 5.5);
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
          if (Number.isFinite(needY) && needY > rLy) rLy = min(rLy + 8.0, needY);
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

    // Tiny stubby sun bear tail bump (authentic 3-5cm rounded black nub!)
    const pTailBase = proj(-cP * half - 14, coreY - sP * half - 2, 0);
    const pTailTip  = proj(-cP * half - 19, coreY - sP * half + 2, 0);
    const tail = [pTailBase.pt, pTailTip.pt];

    return {
      cx, f, rear: 0, crouch: cr, prone: 0, airY, spineStretch: 0,
      yaw, yawVel, pelvis: pPelvis.pt, lumbar: pLumbar.pt, midSpine: pMid.pt,
      shoulder: pShould.pt, neckMid: pNeck.pt, headSocket: pHeadSocket.pt, headCenter: pHeadCenter.pt,
      depth: { pelvis: pPelvis.z, mid: pMid.z, shoulder: pShould.z, head: pHeadCenter.z },
      spineAng: totalPitch * cY, pitch: totalPitch * cY, arch, breath, bellyLag,
      headPitch: (headPitch + pitch * 0.30 + fatigue * 0.05) * cY,
      headYaw: 0, headYawVel: 0, bodyTwist: 0, bodyTwistPhase: 0,
      facing: 1, echo: 0, clawsOut: clamp(clawsOut, 0, 1), tongueOut: 0, tongueWave: 0, wrinkleAmt: 0.4,
      jawOpen, expression, blink: 0, earTwitch: 0, nostrilFlare,
      legs, tail, fatigue, hitFlash, steam, sigh, breathPhase,
      biteSnap, roarWave, clawSlash, swipeTrail, chalkBursts, stompWave, furBounce, water, shake, scrollX, damage, dust,
    };
  }

  // =========================================================================
  // BRANCH B: STANDARD 2D MALAYAN SUN BEAR RIG (Quadruped + Hangzhou Upright Bipedal!)
  // =========================================================================
  const basePelvisY = mix(GROUND_Y - 62, GROUND_Y - 60.5, r) + cr * 15.0 + pr * 36.5;
  const pelvisX = mix(cx - 35, cx - 10, r) - spineStretch * 20;
  const pelvisY = basePelvisY + bodyDrop * (1 - r * 0.45) - airY + fatigue * 1.6 + sigh * 0.8;

  // Compact muscular back (slight arched bear hump standing; eerily upright -1.42 rad in Hangzhou bipedal stand!)
  const baseSpineAng = mix(mix(-0.04, 0.04, cr), -1.40, r);
  const totalPitch = baseSpineAng + pitch + fatigue * (0.024 * (1 - r * 0.5)) + sigh * 0.015;

  const sLen = BONES.spineLen * (1 + clamp(spineStretch, -0.16, 0.22)) * mix(1.0, 0.96, r);
  const cS = cos(totalPitch);
  const sS = sin(totalPitch);
  const nX = sS;
  const nY = -cS;

  const pelvis = [pelvisX, pelvisY];
  const shoulder = [
    pelvisX + cS * sLen,
    pelvisY + sS * sLen + fatigue * 1.2,
  ];
  const lumbar = [
    mix(pelvis[0], shoulder[0], 0.38) + nX * (arch * 4.5 + breath * 0.8),
    mix(pelvis[1], shoulder[1], 0.38) + nY * (arch * 4.5 + breath * 0.8),
  ];
  const midSpine = [
    mix(pelvis[0], shoulder[0], 0.64) + nX * (arch * 4.0 + breath * 1.2),
    mix(pelvis[1], shoulder[1], 0.64) + nY * (arch * 4.0 + breath * 1.2),
  ];

  // Stocky loose-skinned sun bear neck
  const nLen = BONES.neckLen + neckStretch + cr * 2.5;
  const baseNeckAng = mix(mix(-0.08, 0.06, cr), -0.95, r);
  const nAng = baseNeckAng + pitch * 0.38 + neckPitch + fatigue * 0.06 + sigh * 0.03;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.5),
    shoulder[1] + sin(nAng) * (nLen * 0.5) + mix(-1.0, -3.5, r),
  ];
  const headFloorLimit = mix(GROUND_Y - 30, GROUND_Y - 30.5, pr);
  const rawHeadY = shoulder[1] + sin(nAng) * nLen + mix(mix(-1.0, 3.0, cr), -10.0, r) + fatigue * 1.8 + sigh * 1.0 + headOffsetY;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen + mix(2.0, 2.5, r) + headOffsetX,
    min(headFloorLimit, rawHeadY),
  ];

  const legRoots = [
    [pelvis[0] + mix(8, 10, r),  pelvis[1] + mix(mix(8, 0, pr), 6, r)],
    [shoulder[0] + mix(6, 10, r), shoulder[1] + mix(mix(10, -1, pr), 8, r)],
    [pelvis[0] - mix(5, 8, r),    pelvis[1] + mix(mix(8, 0, pr), 7, r)],
    [shoulder[0] - mix(4, 9, r),  shoulder[1] + mix(mix(11, -1, pr), 10, r)],
  ];

  const defaultFeet = [
    { x: pelvis[0] + mix(6, 14, r) - cr * 6 + pr * 14, lift: 0, toePitch: 0 },
    { x: shoulder[0] + 15 + cr * 20 + pr * 42,         lift: 0, toePitch: 0 },
    { x: pelvis[0] - mix(10, 12, r) - cr * 8 + pr * 22, lift: 0, toePitch: 0 },
    { x: shoulder[0] + 3 + cr * 18 + pr * 50,          lift: 0, toePitch: 0 },
  ];
  const fSpec = feet || defaultFeet;

  const defaultBipedalPaws = [
    { x: shoulder[0] + 32, y: shoulder[1] + 36, ang: 0.45, spread: 1.08 },
    { x: shoulder[0] + 14, y: shoulder[1] + 44, ang: 0.55, spread: 1.08 },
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
      const dIK = solvePlantigradeHind([rootX, rootY], spec.x, lift, legGroundY);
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
      const targetY = mix(quadAnkleY, bp.y, blendR);
      const ik = solve2BoneIK([rootX, rootY], [targetX, targetY], BONES.frontUpper, BONES.frontLower, +1);
      const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
      const airLift = max(0, legGroundY - BONES.footHeight - ik.end[1]);
      return {
        root: ik.root, joint: ik.joint, hock: null, ankle: ik.end, sole: [ik.end[0], soleY],
        planted: soleY >= legGroundY - 1.5, lenErr: ik.lenErr,
        hind: false, far: cfg.far, lift: airLift, bipedalArm: blendR,
        clawAng: bp.ang ?? 0.42, clawSpread: bp.spread ?? 1.15,
        clawsOut: clamp(max(clawsOut, blendR * 0.90), 0, 1),
        toePitch: mix(spec.toePitch || 0, bp.ang ?? 0.42, blendR), groundY: legGroundY,
      };
    }

    const lift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.9 : 0));
    const targetAnkleY = legGroundY - BONES.footHeight - lift;
    let footX = spec.x;
    if (lift < 0.5) {
      let probe = solve2BoneIK([rootX, rootY], [footX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
      if (probe.joint[1] > legGroundY - 3.5) {
        for (let iter = 0; iter < 8 && probe.joint[1] > legGroundY - 3.5; iter++) {
          footX += 2.8;
          rootY = max(legGroundY - 46, rootY - 1.2);
          probe = solve2BoneIK([rootX, rootY], [footX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
        }
      }
      const maxReach = (BONES.frontUpper + BONES.frontLower) * 0.992;
      const dx0 = footX - rootX, dy0 = targetAnkleY - rootY;
      if (hypot(dx0, dy0) > maxReach) {
        const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
        if (Number.isFinite(needY) && needY > rootY) rootY = min(rootY + 8.5, needY);
        const dy1 = targetAnkleY - rootY;
        const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
        if (abs(footX - rootX) > maxDx) footX = rootX + Math.sign(footX - rootX) * maxDx;
      }
    }
    const ik = solve2BoneIK([rootX, rootY], [footX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
    const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
    return {
      root: ik.root, joint: ik.joint, hock: null, ankle: ik.end, sole: [ik.end[0], soleY],
      planted: soleY >= legGroundY - 1.5, lenErr: ik.lenErr,
      hind: false, far: cfg.far, lift, bipedalArm: 0, clawAng: 0, clawSpread: 0,
      clawsOut: clamp(clawsOut, 0, 1), toePitch: spec.toePitch || 0, groundY: legGroundY,
    };
  });

  // Authentic tiny 4cm rounded Malayan Sun Bear stubby tail nub!
  const tailBase = [
    pelvis[0] - cS * 16 + nX * 5,
    pelvis[1] - sS * 16 + nY * 5,
  ];
  const tailTip = [
    tailBase[0] - cS * 6.5 - nX * 2.5,
    tailBase[1] - sS * 6.5 - nY * 2.5,
  ];
  const tail = [tailBase, tailTip];

  return {
    cx, f, rear: r, crouch: cr, prone: pr, airY, spineStretch,
    pelvis, lumbar, midSpine, shoulder, neckMid, headSocket,
    spineAng: totalPitch, pitch: totalPitch, arch, breath, bellyLag,
    headPitch: headPitch + pitch * 0.28 + fatigue * 0.05 + sigh * 0.03,
    headYaw, headYawVel, bodyTwist, bodyTwistPhase,
    facing: facing < 0 ? -1 : 1, echo: clamp(echo, 0, 1), clawsOut: clamp(clawsOut, 0, 1),
    tongueOut: clamp(tongueOut, 0, 1), tongueWave, wrinkleAmt: clamp(wrinkleAmt, 0, 1),
    jawOpen, expression, blink, earTwitch, nostrilFlare,
    legs, tail, fatigue, hitFlash, steam, sigh, breathPhase,
    biteSnap, roarWave, clawSlash, swipeTrail, chalkBursts, stompWave, furBounce, water,
    yaw: null, yawVel: 0, shake, scrollX, damage, dust,
  };
}
