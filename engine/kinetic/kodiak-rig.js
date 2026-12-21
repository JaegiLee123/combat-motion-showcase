// Kodiak Grizzly Bear (XX Rank · 600 kg · 2.9m Upright) Procedural Quadruped + Bipedal Rearing + 2.5D Turn IK Rig
// Logical pixel-art space: 480x270 (1.5x buffer -> 720x405 -> exact integer 2x upscale to 1440x810), GROUND_Y = 224.
// Key anatomical signatures:
//   1) Iconic elevated muscular shoulder hump (shoulder sits higher than pelvis on all fours!)
//   2) Continuous Quadruped <-> 2.9m Bipedal Rearing morph (`rear` 0..1) pivoting cleanly over planted flat hind paws
//   3) True 2.5D cylindrical skeleton projection (`yaw` 0..PI) with local-space 2-Bone IK for seamless 3D snap turns
//   4) Anatomical prone ground-fold (`prone` 0..1) & grounded-planting compliance (0.00px unintended floating feet!)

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

// Asymmetric heavy mammal breathing wave: 38% inhale, 6% hold, 56% exhale
export function asymBreath(phase01) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < 0.38) {
    const t = u / 0.38;
    return -1 + 2 * (t * t * (3 - 2 * t));
  }
  if (u < 0.44) return 1;
  const t = (u - 0.44) / 0.56;
  return 1 - 2 * (1 - Math.pow(1 - t, 2.15));
}

// Anatomical Kodiak Bear bone proportions in 480x270 logical pixels (1px ~ 1.65cm -> 1.5m shoulder / 2.9m upright!)
export const BONES = {
  spineLen: 86,       // pelvis <-> shoulder core length
  neckLen: 17,        // ultra-thick muscular shaggy Kodiak neck tucked cleanly into shoulder hump
  hindUpper: 28.5,    // hip -> knee (massive stout vertical bear thigh + bipedal support!)
  hindLower: 26.0,    // knee -> plantigrade heel/ankle (total 54.5px -> upright muscular column, zero hyena crouch!)
  frontUpper: 31.5,   // shoulder -> elbow (massive swiping upper arm)
  frontLower: 28.5,   // elbow -> wrist (total 60.0px -> vertical pillar from elevated shoulder hump to ground!)
  footHeight: 6.0,    // ankle above plantigrade paw sole
};

// Analytical 2-Bone IK using TRUE ANATOMICAL VECTOR-CROSS SIDE (never breaks when arms rise/swipe!)
// bendSide = +1 -> joint bends +offset (CCW from root->target = elbow bends POSTERIORLY/DOWNWARD for right-facing arms!)
// bendSide = -1 -> joint bends -offset (CW  from root->target = knee  bends ANTERIORLY/FORWARD  for right-facing hind legs!)
export function solveLegIK(root, footTarget, l1, l2, bendSide, legGroundY) {
  const dx = footTarget[0] - root[0];
  const dy = footTarget[1] - root[1];
  const rawD = hypot(dx, dy) || 0.001;
  const maxReach = (l1 + l2) * 0.996;
  const minReach = abs(l1 - l2) + 5;
  const d = clamp(rawD, minReach, maxReach);

  const ux = dx / rawD;
  const uy = dy / rawD;
  const ankle = [root[0] + ux * d, root[1] + uy * d];

  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const baseAngle = atan2(uy, ux);
  const offset = acos(cosA);

  const jointAngle = baseAngle + (bendSide >= 0 ? offset : -offset);
  const joint = [
    root[0] + cos(jointAngle) * l1,
    root[1] + sin(jointAngle) * l1,
  ];

  const soleY = min(legGroundY, ankle[1] + BONES.footHeight);
  return {
    root: [root[0], root[1]],
    joint,
    ankle,
    sole: [ankle[0], soleY],
    planted: soleY >= legGroundY - 1.5,
    lenErr: abs(hypot(joint[0] - root[0], joint[1] - root[1]) - l1) +
            abs(hypot(ankle[0] - joint[0], ankle[1] - joint[1]) - l2),
  };
}

export function buildKodiakRig(state) {
  const {
    cx = 224,
    rear = 0,           // 0 = all-fours quadruped, 1 = 2.9m upright bipedal rearing!
    prone = 0,          // 0 = standing, 1 = collapsed prone on Alaskan earth!
    yaw = null,         // null = standard 2D profile; 0..PI = true 2.5D cylindrical turnaround!
    yawVel = 0,
    bodyDrop = 0,
    pitch = 0,
    arch = 0,
    breath = 0,
    bellyLag = 0,
    neckPitch = 0,
    neckStretch = 0,
    headPitch = 0,
    headOffsetX = 0,
    headOffsetY = 0,
    facing = 1,
    echo = 0,
    jawOpen = 0,
    expression = 'normal',
    blink = 0,
    earTwitch = 0,
    nostrilFlare = 0,
    feet = null,
    paws = null,        // optional explicit raised front paw targets during bipedal rear / swipe: [{x, y, ang, open}, ...]
    fatigue = 0,
    wetness = 0.35,
    hitFlash = 0,
    dust = [],
    steam = 0,
    sigh = 0,
    breathPhase = undefined,
    biteSnap = 0,
    jawPop = 0,
    shoulderRam = 0,
    furShake = 0,
    furBounce = 0,
    digDebris = null,
    water = null,
    roarWave = null,    // { x, y, life, scale }
    clawSlash = null,   // { x, y, life, ang, scale }
    stompWave = null,   // { x, y, life, scale }
    shake = null,
    scrollX = null,
    damage = null,
    f = 0,
  } = state;

  const r = smooth(clamp(rear, 0, 1));
  const pr = clamp(prone, 0, 1);
  const hasYaw = yaw !== null && yaw !== undefined;

  // =========================================================================
  // BRANCH A: TRUE 2.5D CYLINDRICAL TURNAROUND PROJECTION (for 11 snap_turn!)
  // =========================================================================
  if (hasYaw) {
    const cY = cos(yaw);
    const sY = sin(yaw);
    const baseSpineAng = -0.11;
    const totalPitch = baseSpineAng + pitch + fatigue * 0.032 + sigh * 0.020;
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineLen * 0.5;
    // Match exact standing pelvis/shoulder heights at yaw=0: pelvisY = GROUND_Y - 73, shoulderY = GROUND_Y - 82.4
    const coreY = GROUND_Y - 77.7 + bodyDrop + fatigue * 2.0 + sigh * 1.0;

    // Mirror-invariant 3D projection: yaw=0 matches right 2D profile, yaw=PI/2 symmetric dead-front, yaw=PI exact left mirror!
    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const sx = cx + lx * cY - lz * sY - 0.30 * lz * (cY * cY);
      const sy = ly + clamp(depthZ * 0.060, -5.5, 5.5);
      return { pt: [sx, sy], z: depthZ };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 2.0, 0);
    const pMid    = proj(0, coreY - arch * 4.5 - breath * 1.3, 0);
    const pShould = proj(+cP * half, coreY + sP * half + fatigue * 1.5, 0);

    const nLen = BONES.neckLen + neckStretch;
    const nAng = 0.14 + pitch * 0.45 + neckPitch + fatigue * 0.08 + sigh * 0.05;
    const shLx = cP * half;
    const shLy = coreY + sP * half + fatigue * 1.5;
    const neckLx = shLx + cos(nAng) * (nLen * 0.5);
    const headLx = shLx + cos(nAng) * nLen + 2 + headOffsetX;
    // Counteract 2.5D vertical perspective drop so head stays proud & predatory at 45°..90° (never drooping like a bison!)
    const headCy = min(GROUND_Y - 30, shLy + sin(nAng) * nLen + 4.5 - abs(sY) * 5.5 + fatigue * 2.2 + sigh * 1.2 + headOffsetY);

    const pNeck       = proj(neckLx, shLy + sin(nAng) * (nLen * 0.5) + 2.5, 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    // Exact skull visual center matching kodiak-heads.png (cell0 cx=82.5 vs anchor=56 -> +12.6px forward!)
    const pHeadCenter = proj(headLx + 13.5, headCy + 0.5, 0);

    // 4 real mirror-symmetric 3D bear leg sockets (lz < 0 = Left side, lz > 0 = Right side)
    const leg3DSpecs = [
      { lx: -40, lz: -18, yOff: 14.5, l1: BONES.hindUpper,  l2: BONES.hindLower,  bendSide: -1, hind: true  }, // 0: Left Hind
      { lx: +44, lz: -19, yOff: 18.5, l1: BONES.frontUpper, l2: BONES.frontLower, bendSide: +1, hind: false }, // 1: Left Front
      { lx: -40, lz: +18, yOff: 15.0, l1: BONES.hindUpper,  l2: BONES.hindLower,  bendSide: -1, hind: true  }, // 2: Right Hind
      { lx: +44, lz: +19, yOff: 19.5, l1: BONES.frontUpper, l2: BONES.frontLower, bendSide: +1, hind: false }, // 3: Right Front
    ];

    const fSpec = feet || [];
    const legs = leg3DSpecs.map((cfg, i) => {
      const sp = fSpec[i] || {};
      const baseY = (cfg.hind ? (coreY - sP * half) : shLy) + cfg.yOff;
      const footLx = cfg.lx + (sp.dxLocal || 0) + (cfg.hind ? -1 : +2);
      const footLz = cfg.lz + (sp.dzLocal || 0);
      const footDepthZ = footLx * sY + footLz * cY;

      // Ground-plane perspective + exact inverse shift so planted paws hit legGroundY at 0.00px!
      const legGroundY = GROUND_Y - 1.5 + clamp(footDepthZ * 0.085, -4.5, 4.5);
      const lift = max(0, sp.lift || 0);
      const anklePerspY = clamp(footDepthZ * 0.060, -5.5, 5.5);
      const localGroundY = legGroundY - anklePerspY;
      const localTargetAnkleY = localGroundY - BONES.footHeight - lift;

      let rLx = cfg.lx;
      let rLy = baseY;
      let fLx = footLx;
      if (lift < 0.5) {
        const maxReach = (cfg.l1 + cfg.l2) * 0.992;
        const dx0 = fLx - rLx;
        const dy0 = localTargetAnkleY - rLy;
        if (hypot(dx0, dy0) > maxReach) {
          const needY = localTargetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
          if (Number.isFinite(needY) && needY > rLy) rLy = min(rLy + 9.0, needY);
          const dy1 = localTargetAnkleY - rLy;
          const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
          if (abs(fLx - rLx) > maxDx) fLx = rLx + Math.sign(fLx - rLx) * maxDx;
        }
      }

      const localIK = solveLegIK([rLx, rLy], [fLx, localTargetAnkleY], cfg.l1, cfg.l2, cfg.bendSide, localGroundY);
      const rootP  = proj(localIK.root[0],  localIK.root[1],  cfg.lz);
      const jointP = proj(localIK.joint[0], localIK.joint[1], mix(cfg.lz, footLz, 0.5));
      const ankleP = proj(localIK.ankle[0], localIK.ankle[1], footLz);
      const soleY  = min(legGroundY, ankleP.pt[1] + BONES.footHeight);

      return {
        root: rootP.pt,
        joint: jointP.pt,
        ankle: ankleP.pt,
        sole: [ankleP.pt[0], soleY],
        planted: lift < 1.5,
        lenErr: localIK.lenErr,
        hind: cfg.hind,
        far: rootP.z < -2,
        depthZ: (rootP.z + footDepthZ) * 0.5,
        lift,
        bipedalArm: 0,
        clawAng: 0,
        clawSpread: 0,
        toePitch: (sp.toePitch || 0) * cY,
        groundY: legGroundY,
      };
    });

    const tailBaseP = proj(-half - 24, coreY - sP * half + 4, 0);
    const tailTipP  = proj(-half - 31, min(GROUND_Y - 10, coreY - sP * half + 9), 0);

    return {
      cx,
      f,
      rear: 0,
      prone: 0,
      yaw,
      yawVel,
      pelvis: pPelvis.pt,
      midSpine: pMid.pt,
      shoulder: pShould.pt,
      neckMid: pNeck.pt,
      headSocket: pHeadSocket.pt,
      headCenter: pHeadCenter.pt,
      depth: {
        pelvis: pPelvis.z,
        mid: pMid.z,
        shoulder: pShould.z,
        head: pHeadCenter.z,
        tail: tailBaseP.z,
      },
      spineAng: totalPitch * cY,
      pitch: totalPitch * cY,
      arch,
      breath,
      bellyLag,
      headPitch: (headPitch + pitch * 0.35 + fatigue * 0.08 + sigh * 0.05) * cY,
      headScaleX: 1,
      facing: 1,
      echo: clamp(echo, 0, 1),
      jawOpen,
      expression,
      blink,
      earTwitch,
      nostrilFlare,
      legs,
      tail: [tailBaseP.pt, tailTipP.pt],
      fatigue,
      wetness,
      hitFlash,
      steam,
      sigh,
      breathPhase,
      biteSnap,
      jawPop,
      shoulderRam,
      furShake,
      furBounce,
      digDebris,
      water,
      roarWave,
      clawSlash,
      stompWave,
      shake,
      scrollX,
      damage,
      dust,
    };
  }

  // =========================================================================
  // BRANCH B: STANDARD 2D QUADRUPED / 2.9M BIPEDAL REARING / PRONE RIG
  // =========================================================================
  const pelvisX = mix(cx - 42, cx - 18, r);
  const pelvisY = mix(GROUND_Y - 73, GROUND_Y - 67, r) + bodyDrop * (1 - r * 0.5) + fatigue * 2.2 + sigh * 1.0;

  const baseSpineAng = mix(-0.11, -1.24, r);
  const totalPitch = baseSpineAng + pitch + fatigue * (0.032 * (1 - r * 0.5)) + sigh * 0.020;

  const sLen = BONES.spineLen * mix(1.0, 0.96, r);
  const cS = cos(totalPitch);
  const sS = sin(totalPitch);
  const nX = sS;
  const nY = -cS;

  const pelvis = [pelvisX, pelvisY];
  const shoulder = [
    pelvisX + cS * sLen,
    pelvisY + sS * sLen + fatigue * 1.6,
  ];
  const midSpine = [
    (pelvis[0] + shoulder[0]) * 0.5 + nX * (arch * 5.0 + breath * 1.3),
    (pelvis[1] + shoulder[1]) * 0.5 + nY * (arch * 5.0 + breath * 1.3),
  ];

  const nLen = BONES.neckLen + neckStretch;
  const baseNeckAng = mix(0.18, -0.32, r);
  const nAng = baseNeckAng + pitch * 0.45 + neckPitch + fatigue * 0.08 + sigh * 0.05;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.5),
    shoulder[1] + sin(nAng) * (nLen * 0.5) + mix(3.5, -3.0, r),
  ];
  const headFloorLimit = mix(GROUND_Y - 28, GROUND_Y - 33, pr);
  const rawHeadY = shoulder[1] + sin(nAng) * nLen + mix(7.0, -9.0, r) + fatigue * 2.5 + sigh * 1.5 + headOffsetY;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen + mix(2, 6, r) + headOffsetX,
    min(headFloorLimit, rawHeadY),
  ];

  const legRoots = [
    [pelvis[0] + mix(12, 13, r), pelvis[1] + mix(14, 11, r)],      // 0: farHind
    [shoulder[0] + mix(10, 12, r), shoulder[1] + mix(18, 13, r)],  // 1: farFront
    [pelvis[0] - mix(5, 9, r), pelvis[1] + mix(15, 12, r)],        // 2: nearHind
    [shoulder[0] - mix(4, 8, r), shoulder[1] + mix(20, 15, r)],    // 3: nearFront
  ];

  const defaultFeet = [
    { x: pelvis[0] + mix(14, 18, r), lift: 0, toePitch: 0 },
    { x: shoulder[0] + 15, lift: 0, toePitch: 0 },
    { x: pelvis[0] - mix(8, 15, r), lift: 0, toePitch: 0 },
    { x: shoulder[0] - 4, lift: 0, toePitch: 0 },
  ];
  const fSpec = feet || defaultFeet;

  const defaultBipedalPaws = [
    { x: shoulder[0] + 44, y: shoulder[1] + 30, ang: 0.35, spread: 1 },
    { x: shoulder[0] + 30, y: shoulder[1] + 40, ang: 0.48, spread: 1 },
  ];

  const legConfigs = [
    { l1: BONES.hindUpper,  l2: BONES.hindLower,  bendSide: -1, hind: true,  far: true  },
    { l1: BONES.frontUpper, l2: BONES.frontLower, bendSide: +1, hind: false, far: true  },
    { l1: BONES.hindUpper,  l2: BONES.hindLower,  bendSide: -1, hind: true,  far: false },
    { l1: BONES.frontUpper, l2: BONES.frontLower, bendSide: +1, hind: false, far: false },
  ];

  const legs = legConfigs.map((cfg, i) => {
    const spec = fSpec[i] || defaultFeet[i];
    const farGroundLift = cfg.far ? 3 : 0;
    const legGroundY = GROUND_Y - farGroundLift;
    let rootX = legRoots[i][0];
    let rootY = legRoots[i][1];

    const frontIdx = i === 1 ? 0 : (i === 3 ? 1 : -1);
    const customPaw = frontIdx >= 0 && paws && paws[frontIdx] ? paws[frontIdx] : null;
    if (frontIdx >= 0 && (r > 0.02 || customPaw)) {
      const quadFootX = spec.x;
      const quadLift = max(0, spec.lift || 0);
      const quadAnkleY = legGroundY - BONES.footHeight - quadLift;
      const bp = customPaw || defaultBipedalPaws[frontIdx];
      const blendR = customPaw ? (customPaw.weight ?? max(r, 1)) : r;
      const targetX = mix(quadFootX, bp.x, blendR);
      const targetY = mix(quadAnkleY, bp.y, blendR);
      const bendSide = spec.bendSide !== undefined ? spec.bendSide : cfg.bendSide;
      const ik = solveLegIK([rootX, rootY], [targetX, targetY], cfg.l1, cfg.l2, bendSide, legGroundY);
      const airLift = max(0, legGroundY - BONES.footHeight - ik.ankle[1]);
      return {
        ...ik,
        hind: false,
        far: cfg.far,
        lift: airLift,
        bipedalArm: blendR,
        clawAng: bp.ang ?? 0.45,
        clawSpread: bp.spread ?? 1,
        toePitch: mix(spec.toePitch || 0, bp.ang ?? 0.45, blendR),
        groundY: legGroundY,
      };
    }

    const lift = max(0, spec.lift || 0);
    const targetAnkleY = legGroundY - BONES.footHeight - lift;
    const bendSide = spec.bendSide !== undefined ? spec.bendSide : cfg.bendSide;
    let footX = spec.x;

    // Grounded-planting compliance (0.00px unintended floating guarantee across standing & prone!)
    if (lift < 0.5 && !water) {
      const maxReach = (cfg.l1 + cfg.l2) * 0.992;
      const dx0 = footX - rootX;
      const dy0 = targetAnkleY - rootY;
      if (hypot(dx0, dy0) > maxReach) {
        const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
        if (Number.isFinite(needY) && needY > rootY) {
          rootY = min(rootY + 10.0, needY);
        }
        const dy1 = targetAnkleY - rootY;
        const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
        if (abs(footX - rootX) > maxDx) {
          footX = rootX + Math.sign(footX - rootX) * maxDx;
        }
      }
    }

    const ik = solveLegIK([rootX, rootY], [footX, targetAnkleY], cfg.l1, cfg.l2, bendSide, legGroundY);
    return {
      ...ik,
      hind: cfg.hind,
      far: cfg.far,
      lift,
      bipedalArm: 0,
      clawAng: 0,
      clawSpread: 0,
      toePitch: spec.toePitch || 0,
      groundY: legGroundY,
    };
  });

  const tailBase = [
    pelvis[0] - cS * 25 + nX * 5,
    pelvis[1] - sS * 25 + nY * 5,
  ];
  const tailTip = [
    tailBase[0] - cS * 7 - 2,
    min(GROUND_Y - 10, tailBase[1] - sS * 7 + 5),
  ];

  return {
    cx,
    f,
    rear: r,
    prone: pr,
    yaw: null,
    yawVel: 0,
    pelvis,
    midSpine,
    shoulder,
    neckMid,
    headSocket,
    spineAng: totalPitch,
    pitch: totalPitch,
    arch,
    breath,
    bellyLag,
    headPitch: headPitch + pitch * 0.35 + fatigue * 0.08 + sigh * 0.05,
    headScaleX: 1,
    facing: facing < 0 ? -1 : 1,
    echo: clamp(echo, 0, 1),
    jawOpen,
    expression,
    blink,
    earTwitch,
    nostrilFlare,
    legs,
    tail: [tailBase, tailTip],
    fatigue,
    wetness,
    hitFlash,
    steam,
    sigh,
    breathPhase,
    biteSnap,
    jawPop,
    shoulderRam,
    furShake,
    furBounce,
    digDebris,
    water,
    roarWave,
    clawSlash,
    stompWave,
    shake,
    scrollX,
    damage,
    dust,
  };
}
