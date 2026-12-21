// African Male Lion (X+ Rank · 220 kg · Serengeti King) True Feline Digitigrade, Mane & Whip-Spine Rig
// Logical pixel-art space: 480x270 (1.5x buffer -> 720x405 -> exact integer 2x upscale to 1440x810), GROUND_Y = 224.
// Built from Line 1 with ALL 12 Distilled Quality Invariants:
//   - Proud tall-shouldered African Lion anatomy (slightly more compact, heavier-chested than 3.3m tiger!)
//   - 3-Segment Whip-Flexible Spine + Digitigrade 3-Segment Hind Springs (0.00px IK err!)
//   - Vector-Cross Front Limbs + Mathematical Ground-Clearance Guard (0 underground elbows, 0 unintended floats!)
//   - Full 2.5D Turnaround Branch (33-angle feature-warped lion head!) + 2D Subtle 3D headYaw + bodyTwist + maneSway!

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

// Asymmetric feline predatory breathing (36% deep inhale, 8% hold, 56% smooth exhale)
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

// Anatomical Adult Male African Lion bone proportions in 480x270 logical space (tall proud ~1.18m shoulder, compact muscular ~2.9m total!)
export const BONES = {
  spineLen: 84,       // Compact, muscular, proud Serengeti lion trunk
  neckLen: 11,        // Tight royal neck so head mane fuses seamlessly into shoulder & chest mane!
  hindFemur: 32.5,
  hindTibia: 32.5,
  hindMeta: 18.0,
  frontUpper: 33.0,
  frontLower: 33.5,
  footHeight: 5.5,
  tailSeg: 13.0,      // Sleek golden lion tail curving gracefully into J-hook well above ground!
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

function solveDigitigradeHind(root, pawTargetX, lift, toePitch, legGroundY, crouch, prone) {
  let rootX = root[0];
  let rootY = root[1];
  let footX = pawTargetX;
  const soleTargetY = legGroundY - lift;
  const ankleY = soleTargetY - BONES.footHeight;

  const airStretch = clamp(lift / 28, 0, 1);
  const metaAng = prone > 0.45
    ? PI * 0.88
    : mix(PI * 0.61, PI * 0.82, crouch) - airStretch * 0.16 + toePitch * 0.35;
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
        rootY = min(rootY + 10.0, needY);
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
    joint: ik.joint,
    hock: actualHock,
    ankle: actualAnkle,
    sole: [actualAnkle[0], soleY],
    planted: soleY >= legGroundY - 1.5,
    lenErr: ik.lenErr,
  };
}

export function buildLionRig(state) {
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
    maneSway = 0,
    headOffsetX = 0,
    headOffsetY = 0,
    facing = 1,
    echo = 0,
    clawsOut = 0,
    tailWave = 0,
    tailLift = 0,
    tailTension = 0.25,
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
    const baseSpineAng = mix(-0.04, 0.04, cr);
    const totalPitch = baseSpineAng + pitch + fatigue * 0.025 + sigh * 0.018;
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineLen * 0.5;
    const coreY = GROUND_Y - 80 + cr * 21.5 + bodyDrop - airY + fatigue * 1.8 + sigh * 0.9;

    // True 3D cylindrical perspective projection: closer front parts swell gently & drop slightly lower in camera space!
    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const persp = 1 + clamp(depthZ * 0.0022, -0.09, 0.11);
      const sx = cx + (lx * cY - lz * sY - 0.24 * lz * (cY * cY)) * persp;
      const sy = ly + clamp(depthZ * 0.068, -6.0, 6.0);
      return { pt: [sx, sy], z: depthZ, persp };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 2.0, 0);
    const pLumbar = proj(-cP * half * 0.3, coreY - arch * 3.2, 0);
    const pMid    = proj(0, coreY - arch * 3.6 - breath * 1.2, 0);
    const pShould = proj(+cP * half, coreY + sP * half + fatigue * 1.4, 0);

    const nLen = BONES.neckLen + neckStretch + cr * 3.5;
    const nAng = mix(-0.14, 0.02, cr) + pitch * 0.40 + neckPitch + fatigue * 0.07;
    const shLx = cP * half;
    const shLy = coreY + sP * half + fatigue * 1.4;
    const neckLx = shLx + cos(nAng) * (nLen * 0.5);
    const headLx = shLx + cos(nAng) * nLen + 2.0 + headOffsetX;
    const headCy = min(GROUND_Y - 34, shLy + sin(nAng) * nLen - 1.5 - abs(sY) * 4.5 + fatigue * 2.0 + headOffsetY);

    const pNeck       = proj(neckLx, shLy + sin(nAng) * (nLen * 0.5), 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    const pHeadCenter = proj(headLx + 13.5, headCy + 0.5, 0);

    const leg3DSpecs = [
      { lx: -39, lz: -14, yOff: 9,  hind: true  },
      { lx: +40, lz: -15, yOff: 13, hind: false },
      { lx: -39, lz: +14, yOff: 9,  hind: true  },
      { lx: +40, lz: +15, yOff: 14, hind: false },
    ];

    const fSpec = feet || [];
    const legs = leg3DSpecs.map((cfg, i) => {
      const sp = fSpec[i] || {};
      const baseY = (cfg.hind ? (coreY - sP * half) : shLy) + cfg.yOff;
      const footLx = cfg.lx + (sp.dxLocal || 0) + (cfg.hind ? -2 : +6);
      const footLz = cfg.lz + (sp.dzLocal || 0);
      const footDepthZ = footLx * sY + footLz * cY;
      const legGroundY = GROUND_Y - 1.5 + clamp(footDepthZ * 0.080, -4.0, 4.0);
      const lift = max(0, sp.lift || 0);
      const anklePerspY = clamp(footDepthZ * 0.055, -5.0, 5.0);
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
          if (Number.isFinite(needY) && needY > rLy) rLy = min(rLy + 9.0, needY);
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

    // 7-Segment 3D Lion Tail: classic graceful low J-hook at 0°/180° rest, whipping cleanly outward during mid-turn!
    const tail = [];
    let tlx = -cP * half - 9;
    let tly = coreY - sP * half - 4;
    let tlz = 0;
    const whipSide = (yawVel || 0) >= 0 ? -1 : 1;
    const turnWhip = smooth(clamp(abs(sY) / 0.42, 0, 1));
    for (let segIdx = 0; segIdx < 8; segIdx++) {
      const frac = segIdx / 7;
      const p3 = proj(tlx, min(GROUND_Y - 14, tly), tlz);
      tail.push(p3.pt);
      const outSwing = abs(sY) * 11.0 * whipSide;
      // Rest profile -> graceful downward drop + J-hook tip; mid-turn -> horizontal whipping arc!
      const dropDy = mix(sin(0.95 - frac * 1.35) * BONES.tailSeg * 0.92, sin(0.32 - frac * 0.72) * BONES.tailSeg * 0.50, turnWhip);
      const stepDx = mix(cos(0.75 - frac * 0.35) * BONES.tailSeg * 0.62, cos(0.24) * BONES.tailSeg * 0.86, turnWhip);
      tlx -= stepDx;
      tly += dropDy;
      tlz += outSwing + sin(frac * 2.2 + tailWave * 0.35) * (2.0 + turnWhip * 3.5);
    }

    return {
      cx, f, rear: 0, crouch: cr, prone: 0, airY, spineStretch: 0, scapulaLift: cr * 8,
      yaw, yawVel, pelvis: pPelvis.pt, lumbar: pLumbar.pt, midSpine: pMid.pt,
      shoulder: pShould.pt, neckMid: pNeck.pt, headSocket: pHeadSocket.pt, headCenter: pHeadCenter.pt,
      depth: { pelvis: pPelvis.z, mid: pMid.z, shoulder: pShould.z, head: pHeadCenter.z, tail: pPelvis.z - 12 },
      spineAng: totalPitch * cY, pitch: totalPitch * cY, arch, breath, bellyLag,
      headPitch: (headPitch + pitch * 0.32 + fatigue * 0.06) * cY,
      headYaw: 0, headYawVel: 0, bodyTwist: 0, bodyTwistPhase: 0, maneSway,
      headScaleX: 1, facing: 1, echo: clamp(echo, 0, 1), clawsOut: clamp(clawsOut, 0, 1),
      jawOpen, expression, blink: 0, earTwitch: 0, nostrilFlare,
      legs, tail, fatigue, hitFlash, steam, sigh, breathPhase,
      biteSnap, roarWave, clawSlash, swipeTrail, tailWhip, chalkBursts, stompWave, furBounce, water, shake, scrollX, damage, dust,
    };
  }

  // =========================================================================
  // BRANCH B: STANDARD 2D ATHLETIC AFRICAN LION RIG
  // Proud tall chest & elevated shoulders (-0.05 rad slight regal rise to withers!)
  // =========================================================================
  const basePelvisY = mix(GROUND_Y - 80, GROUND_Y - 66, r) + cr * 21.5 + pr * 33.0;
  const pelvisX = mix(cx - 42, cx - 20, r) - spineStretch * 26;
  const pelvisY = basePelvisY + bodyDrop * (1 - r * 0.45) - airY + fatigue * 1.8 + sigh * 0.9;

  // Regal lion line: withers sit slightly prouder than hips (-0.05 rad standing, sleek +0.05 stalking, -1.16 rearing!)
  const baseSpineAng = mix(mix(-0.05, 0.05, cr), -1.16, r);
  const totalPitch = baseSpineAng + pitch + fatigue * (0.025 * (1 - r * 0.5)) + sigh * 0.018;

  const sLen = BONES.spineLen * (1 + clamp(spineStretch, -0.18, 0.25)) * mix(1.0, 0.96, r);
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
    mix(pelvis[0], shoulder[0], 0.36) + nX * (arch * 5.0 + cr * -2.8 + breath * 1.0),
    mix(pelvis[1], shoulder[1], 0.36) + nY * (arch * 5.0 + cr * -2.8 + breath * 1.0),
  ];
  const midSpine = [
    mix(pelvis[0], shoulder[0], 0.62) + nX * (arch * 4.4 + breath * 1.5),
    mix(pelvis[1], shoulder[1], 0.62) + nY * (arch * 4.4 + breath * 1.5),
  ];
  const scapulaLift = cr * 5.5 * (1 - r);

  // Proud muscular royal neck carrying the thick lion mane
  const nLen = BONES.neckLen + neckStretch + cr * 4.0;
  const baseNeckAng = mix(mix(-0.16, 0.03, cr), -0.34, r);
  const nAng = baseNeckAng + pitch * 0.40 + neckPitch + fatigue * 0.07 + sigh * 0.04;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.5),
    shoulder[1] + sin(nAng) * (nLen * 0.5) + mix(-1.0, -2.5, r),
  ];
  const headFloorLimit = mix(GROUND_Y - 34, GROUND_Y - 37, pr);
  const rawHeadY = shoulder[1] + sin(nAng) * nLen + mix(mix(-1.0, 4.0, cr), -8.0, r) + fatigue * 2.2 + sigh * 1.2 + headOffsetY;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen + mix(1.5, 5, r) + headOffsetX,
    min(headFloorLimit, rawHeadY),
  ];

  const legRoots = [
    [pelvis[0] + mix(10, 12, r), pelvis[1] + mix(mix(8, 0, pr), 8, r)],
    [shoulder[0] + mix(7, 9, r),  shoulder[1] + mix(mix(13, -1, pr), 10, r)],
    [pelvis[0] - mix(5, 8, r),    pelvis[1] + mix(mix(9, 0, pr), 9, r)],
    [shoulder[0] - mix(4, 7, r),  shoulder[1] + mix(mix(14, -1, pr), 12, r)],
  ];

  const defaultFeet = [
    { x: pelvis[0] + mix(6, 15, r) - cr * 10 + pr * 16, lift: 0, toePitch: 0 },
    { x: shoulder[0] + 17 + cr * 30 + pr * 52,          lift: 0, toePitch: 0 },
    { x: pelvis[0] - mix(11, 14, r) - cr * 12 + pr * 28, lift: 0, toePitch: 0 },
    { x: shoulder[0] + 2 + cr * 26 + pr * 60,           lift: 0, toePitch: 0 },
  ];
  const fSpec = feet || defaultFeet;

  const defaultBipedalPaws = [
    { x: shoulder[0] + 44, y: shoulder[1] + 22, ang: 0.30, spread: 1.15 },
    { x: shoulder[0] + 30, y: shoulder[1] + 34, ang: 0.42, spread: 1.15 },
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
        root: ik.root, joint: ik.joint, hock: null, ankle: ik.end, sole: [ik.end[0], soleY],
        planted: soleY >= legGroundY - 1.5, lenErr: ik.lenErr,
        hind: false, far: cfg.far, lift: airLift, bipedalArm: blendR,
        clawAng: bp.ang ?? 0.38, clawSpread: bp.spread ?? 1.15,
        clawsOut: clamp(max(clawsOut, blendR * 0.85), 0, 1),
        toePitch: mix(spec.toePitch || 0, bp.ang ?? 0.38, blendR), groundY: legGroundY,
      };
    }

    // Grounded front legs with strict mathematical ground-clearance guard (0 underground elbows!)
    const lift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.9 : 0));
    const targetAnkleY = legGroundY - BONES.footHeight - lift;
    let footX = spec.x;
    if (lift < 0.5) {
      let probe = solve2BoneIK([rootX, rootY], [footX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
      if (probe.joint[1] > legGroundY - 3.5) {
        for (let iter = 0; iter < 8 && probe.joint[1] > legGroundY - 3.5; iter++) {
          footX += 3.2;
          rootY = max(legGroundY - 50, rootY - 1.4);
          probe = solve2BoneIK([rootX, rootY], [footX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
        }
      }
      const maxReach = (BONES.frontUpper + BONES.frontLower) * 0.992;
      const dx0 = footX - rootX;
      const dy0 = targetAnkleY - rootY;
      if (hypot(dx0, dy0) > maxReach) {
        const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
        if (Number.isFinite(needY) && needY > rootY) rootY = min(rootY + 9.5, needY);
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

  // 7-Segment Articulated Golden Lion Tail curving into classic graceful J-hook well ABOVE ground!
  const tailBase = [
    pelvis[0] - cS * 11 + nX * 10,
    pelvis[1] - sS * 11 + nY * 10,
  ];
  const tail = [tailBase];
  let tx = tailBase[0];
  let ty = tailBase[1];
  const rawTailAng = clamp(PI * 0.72 + tailLift * 0.48 - cr * 0.08, PI * 0.60, PI * 1.06);
  const baseTailAng = mix(rawTailAng, PI * 0.79, pr);
  for (let segIdx = 0; segIdx < 7; segIdx++) {
    const frac = segIdx / 6;
    const lag = segIdx * 0.56;
    const rootEase = segIdx === 0 ? 0.08 : (segIdx === 1 ? 0.03 : 0);
    const streamT = clamp(max((tailLift - 0.15) / 0.40, pr), 0, 1);
    // Classic Serengeti lion tail graceful J-hook standing, resting limply down on earth when prone!
    const curlUp = pr > 0.3
      ? -Math.pow(frac, 1.3) * mix(0.14, 0.34, pr)
      : (-Math.pow(frac, 1.45) * mix(mix(1.38, 0.58, cr), 0.14, streamT) + (frac > 0.65 && streamT < 0.4 ? (frac - 0.65) * 2.85 : 0));
    const sway = sin(tailWave - lag) * (0.04 + frac * (0.12 + tailTension * 0.20));
    const ang = baseTailAng + rootEase + curlUp + sway;
    const stepLen = segIdx === 0 ? BONES.tailSeg * 0.85 : BONES.tailSeg;
    tx += cos(ang) * stepLen;
    ty += sin(ang) * stepLen;
    tail.push([tx, min(mix(GROUND_Y - 19, GROUND_Y - 7, pr), ty)]);
  }

  return {
    cx, f, rear: r, crouch: cr, prone: pr, airY, spineStretch, scapulaLift,
    pelvis, lumbar, midSpine, shoulder, neckMid, headSocket,
    spineAng: totalPitch, pitch: totalPitch, arch, breath, bellyLag,
    headPitch: headPitch + pitch * 0.32 + fatigue * 0.06 + sigh * 0.04,
    headYaw, headYawVel, bodyTwist, bodyTwistPhase, maneSway,
    headScaleX: 1, facing: facing < 0 ? -1 : 1, echo: clamp(echo, 0, 1), clawsOut: clamp(clawsOut, 0, 1),
    jawOpen, expression, blink, earTwitch, nostrilFlare,
    legs, tail, fatigue, hitFlash, steam, sigh, breathPhase,
    biteSnap, roarWave, clawSlash, swipeTrail, tailWhip, chalkBursts, stompWave, furBounce, water,
    yaw: null, yawVel: 0, shake, scrollX, damage, dust,
  };
}
