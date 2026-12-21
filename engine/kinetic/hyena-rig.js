// African Spotted Hyena (S+ Rank · 72 kg Alpha Matriarch · 1,100 PSI Bone-Crushing Jaws)
// True Crocuta crocuta Sloping-Back, Tall-Straight-Forelimb, Lower-Croup & Thick-Bull-Neck IK Rig
// Calibrated 1:1 against spotted_hyena_sprite_1797744558230.jpg (W/H=1.348, slope_dy=0.126*H!)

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
  if (u < 0.38) {
    const t = u / 0.38;
    return -1 + 2 * (t * t * (3 - 2 * t));
  }
  if (u < 0.45) return 1;
  const t = (u - 0.45) / 0.55;
  return 1 - 2 * (1 - Math.pow(1 - t, 2.1));
}

// Calibrated 1:1 to Canonical Reference + User Spec (10% Shorter & 10% Thicker Sturdy Legs!):
// - Tall straight muscular forelimbs (31.5 + 34.2 = 65.7px vs ~65px vertical -> proud vertical stance!)
// - Sturdy, grounded athletic hindlimbs (26.1 + 25.2 + 15.8 -> crisp natural hock, ZERO frog squat!)
// - Dramatic downward-sloping backline (-0.18 rad -> high muscular withers +14px above croup!)
export const BONES = {
  spineLen: 78,
  neckLen: 21,
  hindFemur: 26.1,
  hindTibia: 25.2,
  hindMeta: 15.8,
  frontUpper: 31.5,
  frontLower: 34.2,
  footHeight: 5.0,
  tailSeg: 8.8,
};

export function solve2BoneIK(root, target, l1, l2, bendSide) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const rawD = hypot(dx, dy) || 0.001;
  const maxReach = (l1 + l2) * 0.996;
  const minReach = abs(l1 - l2) + 4.0;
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

function solveDigitigradeHind(root, pawTargetX, lift, toePitch, legGroundY, crouch, prone) {
  let rootX = root[0];
  let rootY = root[1];
  let footX = pawTargetX;
  const soleTargetY = legGroundY - lift;
  const ankleY = soleTargetY - BONES.footHeight;

  const airStretch = clamp(lift / 26, 0, 1);
  // Crisp natural hock angle (nearly vertical lower shin when standing like Ref, sloping back on crouch/prone!)
  const metaAng = prone > 0.45
    ? PI * 0.84
    : mix(PI * 0.525, PI * 0.72, crouch) - airStretch * 0.14 + toePitch * 0.30;
  const metaX = cos(metaAng) * BONES.hindMeta;
  const metaY = -sin(metaAng) * BONES.hindMeta;

  let hockX = footX + metaX;
  let hockY = ankleY + metaY;

  if (lift < 0.5) {
    const maxReach = (BONES.hindFemur + BONES.hindTibia) * 0.992;
    const dx0 = hockX - rootX;
    const dy0 = hockY - rootY;
    if (hypot(dx0, dy0) > maxReach) {
      const needY = hockY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
      if (Number.isFinite(needY) && needY > rootY) {
        rootY = min(rootY + 9.0, needY);
      }
      const dy1 = hockY - rootY;
      const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
      if (abs(hockX - rootX) > maxDx) {
        hockX = rootX + Math.sign(hockX - rootX) * maxDx;
        footX = hockX - metaX;
      }
    }
  }

  const ik = solve2BoneIK([rootX, rootY], [hockX, hockY], BONES.hindFemur, BONES.hindTibia, -1);
  const actualHock = ik.end;
  const actualAnkle = [actualHock[0] - metaX, min(legGroundY - BONES.footHeight, actualHock[1] - metaY)];
  const soleY = min(legGroundY, actualAnkle[1] + BONES.footHeight);

  return {
    root: ik.root,
    joint: [ik.joint[0], min(legGroundY - 5, ik.joint[1])],
    hock: [actualHock[0], min(legGroundY - 5, actualHock[1])],
    ankle: actualAnkle,
    sole: [actualAnkle[0], soleY],
    planted: soleY >= legGroundY - 1.5,
    lenErr: ik.lenErr,
  };
}

export function buildHyenaRig(state) {
  const {
    cx = 228,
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
    maneFlare = 0.25,
    maneSway = 0,
    headOffsetX = 0,
    headOffsetY = 0,
    facing = 1,
    echo = 0,
    clawsOut = 0,
    tailWave = 0,
    tailLift = 0,
    tailTension = 0.30,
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
    tailWhip = null,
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
  // BRANCH A: TRUE 2.5D CYLINDRICAL TURNAROUND PROJECTION (05 snap_turn!)
  // =========================================================================
  if (hasYaw) {
    const cY = cos(yaw);
    const sY = sin(yaw);
    const baseSpineAng = mix(-0.18, -0.05, cr);
    const totalPitch = baseSpineAng + pitch + fatigue * 0.03 + sigh * 0.02;
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineLen * 0.5;
    const coreY = GROUND_Y - 75 + cr * 16.0 + bodyDrop - airY + fatigue * 1.6 + sigh * 0.8;

    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const persp = 1 + clamp(depthZ * 0.0022, -0.09, 0.11);
      const sx = cx + (lx * cY - lz * sY - 0.24 * lz * (cY * cY)) * persp;
      const sy = ly + clamp(depthZ * 0.066, -5.8, 5.8);
      return { pt: [sx, sy], z: depthZ, persp };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 2.0, 0);
    const pLumbar = proj(-cP * half * 0.3, coreY - arch * 3.0, 0);
    const pMid    = proj(0, coreY - arch * 3.4 - breath * 1.1, 0);
    const pShould = proj(+cP * half, coreY + sP * half + fatigue * 1.2, 0);

    const nLen = BONES.neckLen + neckStretch + cr * 3.0;
    const nAng = mix(-0.28, -0.06, cr) + pitch * 0.40 + neckPitch + fatigue * 0.08;
    const shLx = cP * half;
    const shLy = coreY + sP * half + fatigue * 1.2;
    const neckLx = shLx + cos(nAng) * (nLen * 0.5);
    const headLx = shLx + cos(nAng) * nLen + 2.0 + headOffsetX;
    const headCy = min(GROUND_Y - 34, shLy + sin(nAng) * nLen - 1.5 - abs(sY) * 3.5 + fatigue * 2.0 + headOffsetY);

    const pNeck       = proj(neckLx, shLy + sin(nAng) * (nLen * 0.5), 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    const pHeadCenter = proj(headLx + 11.5, headCy + 0.5, 0);

    const leg3DSpecs = [
      { lx: -37, lz: -12, yOff: 7,  hind: true  },
      { lx: +39, lz: -13, yOff: 11, hind: false },
      { lx: -37, lz: +12, yOff: 7,  hind: true  },
      { lx: +37, lz: +13, yOff: 11, hind: false },
    ];

    const fSpec = feet || [];
    const legs = leg3DSpecs.map((cfg, i) => {
      const sp = fSpec[i] || {};
      const baseY = (cfg.hind ? (coreY - sP * half) : shLy) + cfg.yOff;
      const footLx = cfg.lx + (sp.dxLocal || 0) + (cfg.hind ? -2 : -5);
      const footLz = cfg.lz + (sp.dzLocal || 0);
      const footDepthZ = footLx * sY + footLz * cY;
      const legGroundY = min(GROUND_Y, GROUND_Y - 1.5 + clamp(footDepthZ * 0.075, -3.8, 1.5));
      const lift = max(0, sp.lift || 0);
      const anklePerspY = clamp(footDepthZ * 0.052, -4.8, 4.8);
      const localGroundY = legGroundY - anklePerspY;

      if (cfg.hind) {
        const dIK = solveDigitigradeHind([cfg.lx, baseY], footLx, lift, sp.toePitch || 0, localGroundY, cr, 0);
        const rootP  = proj(dIK.root[0],  dIK.root[1],  cfg.lz);
        const jointP = proj(dIK.joint[0], dIK.joint[1], mix(cfg.lz, footLz, 0.45));
        const hockP  = proj(dIK.hock[0],  dIK.hock[1],  mix(cfg.lz, footLz, 0.78));
        const ankleP = proj(dIK.ankle[0], dIK.ankle[1], footLz);
        const soleY  = min(legGroundY, ankleP.pt[1] + BONES.footHeight);
        return {
          root: rootP.pt, joint: jointP.pt, hock: hockP.pt, ankle: ankleP.pt,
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
      const jointP = proj(ik.joint[0], ik.joint[1], mix(cfg.lz, footLz, 0.5));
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

    const tail = [];
    let tlx = -cP * half - 7;
    let tly = coreY - sP * half + 2;
    let tlz = 0;
    const whipSide = (yawVel || 0) >= 0 ? -1 : 1;
    const turnWhip = smooth(clamp(abs(sY) / 0.45, 0, 1));
    for (let segIdx = 0; segIdx < 5; segIdx++) {
      const frac = segIdx / 4;
      const p3 = proj(tlx, min(GROUND_Y - 12, tly), tlz);
      tail.push(p3.pt);
      const outSwing = abs(sY) * 8.0 * whipSide;
      const dropDy = mix(sin(0.96 - frac * 0.35) * BONES.tailSeg * 0.85, sin(0.25) * BONES.tailSeg * 0.45, turnWhip);
      const stepDx = mix(cos(0.75) * BONES.tailSeg * 0.65, BONES.tailSeg * 0.88, turnWhip);
      tlx -= stepDx;
      tly += dropDy;
      tlz += outSwing + sin(frac * 2.0 + tailWave * 0.4) * (1.8 + turnWhip * 2.8);
    }

    return {
      cx, f, rear: 0, crouch: cr, prone: 0, airY, spineStretch: 0, scapulaLift: cr * 6,
      yaw, yawVel, turnMeta: { coreY, totalPitch, half, shLx, shLy, nLen, nAng },
      pelvis: pPelvis.pt, lumbar: pLumbar.pt, midSpine: pMid.pt,
      shoulder: pShould.pt, neckMid: pNeck.pt, headSocket: pHeadSocket.pt, headCenter: pHeadCenter.pt,
      depth: { pelvis: pPelvis.z, mid: pMid.z, shoulder: pShould.z, head: pHeadCenter.z, tail: pPelvis.z - 10 },
      spineAng: totalPitch * cY, pitch: totalPitch * cY, arch, breath, bellyLag,
      headPitch: (headPitch + pitch * 0.30 + fatigue * 0.06) * cY,
      headYaw: 0, headYawVel: 0, bodyTwist: 0, bodyTwistPhase: 0, maneFlare, maneSway,
      headScaleX: 1, facing: 1, echo: 0, clawsOut: clamp(clawsOut, 0, 1),
      jawOpen, expression, blink: 0, earTwitch: 0, nostrilFlare,
      legs, tail, fatigue, hitFlash, steam, sigh, breathPhase,
      biteSnap, roarWave, clawSlash, swipeTrail, tailWhip, chalkBursts, stompWave, furBounce, water, shake, scrollX, damage, dust,
    };
  }

  // =========================================================================
  // BRANCH B: STANDARD 2D ATHLETIC SPOTTED HYENA RIG (10% Shorter & Thicker Sturdy Legs!)
  // Pelvis sits at GROUND_Y - 68 (156), Withers rise +14px higher to 142!
  // Front legs stand sturdy, thick & straight vertical matching Crocuta crocuta!
  // =========================================================================
  const basePelvisY = mix(GROUND_Y - 68, GROUND_Y - 58, r) + cr * 16.5 + pr * 32.0;
  const pelvisX = mix(cx - 39, cx - 20, r) - spineStretch * 22;
  const pelvisY = basePelvisY + bodyDrop * (1 - r * 0.42) - airY + fatigue * 1.6 + sigh * 0.8;

  const baseSpineAng = mix(mix(-0.18, -0.04, cr), -1.08, r);
  const totalPitch = baseSpineAng + pitch + fatigue * (0.03 * (1 - r * 0.5)) + sigh * 0.02;

  const sLen = BONES.spineLen * (1 + clamp(spineStretch, -0.18, 0.24)) * mix(1.0, 0.96, r);
  const cS = cos(totalPitch);
  const sS = sin(totalPitch);
  const nX = sS;
  const nY = -cS;

  const pelvis = [pelvisX, pelvisY];
  const shoulder = [
    pelvisX + cS * sLen,
    pelvisY + sS * sLen + fatigue * 1.4,
  ];
  const lumbar = [
    mix(pelvis[0], shoulder[0], 0.36) + nX * (arch * 4.5 + cr * -2.2 + breath * 0.9),
    mix(pelvis[1], shoulder[1], 0.36) + nY * (arch * 4.5 + cr * -2.2 + breath * 0.9),
  ];
  const midSpine = [
    mix(pelvis[0], shoulder[0], 0.62) + nX * (arch * 4.0 + breath * 1.4),
    mix(pelvis[1], shoulder[1], 0.62) + nY * (arch * 4.0 + breath * 1.4),
  ];
  const scapulaLift = cr * 4.8 * (1 - r);

  // Thick upward-sloping muscular hyena bull-neck seamlessly meeting skull collar
  const nLen = BONES.neckLen + neckStretch + cr * 4.0;
  const baseNeckAng = mix(mix(-0.28, -0.05, cr), -0.34, r);
  const nAng = baseNeckAng + pitch * 0.42 + neckPitch + fatigue * 0.09 + sigh * 0.05;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.5),
    shoulder[1] + sin(nAng) * (nLen * 0.5) + mix(-1.0, -2.0, r),
  ];
  const headFloorLimit = mix(GROUND_Y - 31, GROUND_Y - 34, pr);
  const rawHeadY = shoulder[1] + sin(nAng) * nLen + mix(mix(-1.0, 3.0, cr), -7.0, r) + fatigue * 2.2 + sigh * 1.2 + headOffsetY;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen + mix(1.0, 4.0, r) + headOffsetX,
    min(headFloorLimit, rawHeadY),
  ];

  // Leg sockets calibrated for 10% shorter, thicker vertical forelimbs & grounded hindlimbs!
  const legRoots = [
    [pelvis[0] + mix(8, 10, r),    pelvis[1] + mix(mix(7, 2, pr), 6, r)],
    [shoulder[0] + mix(10, 10, r), shoulder[1] + mix(mix(10, 1, pr), 8, r)],
    [pelvis[0] - mix(5, 7, r),     pelvis[1] + mix(mix(8, 2, pr), 7, r)],
    [shoulder[0] + mix(1, 4, r),   shoulder[1] + mix(mix(11, 1, pr), 9, r)],
  ];

  const defaultFeet = [
    { x: pelvis[0] + mix(12, 16, r) - cr * 8 + pr * 16,   lift: 0, toePitch: 0 },
    { x: shoulder[0] + 5 + cr * 20 + pr * 48,             lift: 0, toePitch: 0 },
    { x: pelvis[0] - mix(4, 10, r) - cr * 9 + pr * 24,    lift: 0, toePitch: 0 },
    { x: shoulder[0] - 6 + cr * 18 + pr * 56,             lift: 0, toePitch: 0 },
  ];
  const fSpec = feet || defaultFeet;

  const defaultBipedalPaws = [
    { x: shoulder[0] + 42, y: shoulder[1] + 20, ang: 0.30, spread: 1.1 },
    { x: shoulder[0] + 30, y: shoulder[1] + 30, ang: 0.40, spread: 1.1 },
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
      const dIK = solveDigitigradeHind([rootX, rootY], spec.x, lift, spec.toePitch || 0, legGroundY, cr, pr);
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
        root: ik.root, joint: [ik.joint[0], min(legGroundY - 4, ik.joint[1])], hock: null, ankle: ik.end, sole: [ik.end[0], soleY],
        planted: soleY >= legGroundY - 1.5, lenErr: ik.lenErr,
        hind: false, far: cfg.far, lift: airLift, bipedalArm: blendR,
        clawAng: bp.ang ?? 0.36, clawSpread: bp.spread ?? 1.1,
        clawsOut: clamp(max(clawsOut, blendR * 0.85), 0, 1),
        toePitch: mix(spec.toePitch || 0, bp.ang ?? 0.36, blendR), groundY: legGroundY,
      };
    }

    // Grounded front legs with strict ground-clearance guard (ZERO underground elbows even at prone=1.0!)
    const lift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.9 : 0));
    const targetAnkleY = legGroundY - BONES.footHeight - lift;
    let footX = spec.x;
    if (lift < 0.5) {
      let probe = solve2BoneIK([rootX, rootY], [footX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
      if (probe.joint[1] > legGroundY - 5.0) {
        // Only adjust rootY during standing/crouching so planted foot NEVER slips; allow footX slide only when prone!
        for (let iter = 0; iter < 12 && probe.joint[1] > legGroundY - 5.0; iter++) {
          if (pr > 0.35) footX += 3.5;
          rootY = max(legGroundY - 54, rootY - 2.2);
          probe = solve2BoneIK([rootX, rootY], [footX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
        }
      }
      const maxReach = (BONES.frontUpper + BONES.frontLower) * 0.992;
      const dx0 = footX - rootX;
      const dy0 = targetAnkleY - rootY;
      if (hypot(dx0, dy0) > maxReach) {
        const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
        if (Number.isFinite(needY) && needY > rootY) rootY = min(rootY + 9.0, needY);
        const dy1 = targetAnkleY - rootY;
        const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
        if (abs(footX - rootX) > maxDx) footX = rootX + Math.sign(footX - rootX) * maxDx;
      }
    }
    const ik = solve2BoneIK([rootX, rootY], [footX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
    const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
    const safeJointY = min(legGroundY - 4.5, ik.joint[1]);
    return {
      root: ik.root, joint: [ik.joint[0], safeJointY], hock: null, ankle: ik.end, sole: [ik.end[0], soleY],
      planted: soleY >= legGroundY - 1.5, lenErr: ik.lenErr,
      hind: false, far: cfg.far, lift, bipedalArm: 0, clawAng: 0, clawSpread: 0,
      clawsOut: clamp(clawsOut, 0, 1), toePitch: spec.toePitch || 0, groundY: legGroundY,
    };
  });

  // Short Stubby 4-Segment Bushy Black-Tipped Tail emerging cleanly from upper croup!
  const tailBase = [
    pelvis[0] - cS * 12 + nX * 7,
    pelvis[1] - sS * 12 + nY * 7,
  ];
  const tail = [tailBase];
  let tx = tailBase[0];
  let ty = tailBase[1];
  const rawTailAng = clamp(PI * 0.64 + tailLift * 0.90 - cr * 0.08, PI * 0.56, PI * 1.46);
  const baseTailAng = mix(rawTailAng, PI * 0.78, pr);
  for (let segIdx = 0; segIdx < 4; segIdx++) {
    const frac = segIdx / 3;
    const lag = segIdx * 0.52;
    const curl = tailLift > 0.35 && pr < 0.2
      ? frac * 0.28 * clamp((tailLift - 0.35) / 0.5, 0, 1)
      : -frac * 0.06;
    const sway = sin(tailWave - lag) * (0.04 + frac * (0.10 + tailTension * 0.16));
    const ang = baseTailAng + curl + sway;
    const stepLen = segIdx === 0 ? BONES.tailSeg * 0.85 : BONES.tailSeg;
    tx += cos(ang) * stepLen;
    ty += sin(ang) * stepLen;
    tail.push([tx, min(mix(GROUND_Y - 16, GROUND_Y - 6, pr), ty)]);
  }

  return {
    cx, f, rear: r, crouch: cr, prone: pr, airY, spineStretch, scapulaLift,
    pelvis, lumbar, midSpine, shoulder, neckMid, headSocket,
    spineAng: totalPitch, pitch: totalPitch, arch, breath, bellyLag,
    headPitch: headPitch + pitch * 0.30 + fatigue * 0.06 + sigh * 0.04,
    headYaw, headYawVel, bodyTwist, bodyTwistPhase, maneFlare, maneSway,
    headScaleX: 1, facing: facing < 0 ? -1 : 1, echo: clamp(echo, 0, 1), clawsOut: clamp(clawsOut, 0, 1),
    jawOpen, expression, blink, earTwitch, nostrilFlare,
    legs, tail, fatigue, hitFlash, steam, sigh, breathPhase,
    biteSnap, roarWave, clawSlash, swipeTrail, tailWhip, chalkBursts, stompWave, furBounce, water,
    yaw: null, yawVel: 0, shake, scrollX, damage, dust,
  };
}
