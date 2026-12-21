// Giant Eurasian / Korean Wild Boar (X Rank · 250 kg Sus scrofa ussuricus · 48 km/h · 12 cm Tusks · 3 cm Cartilage Shield)
// True Bulldozer-Wedge Ungulate IK Rig calibrated 1:1 to Canonical Full-Body Ref
//   (W/H=1.516, fillArea=0.569, midDepth=0.614*H, bellyClear=0.302*H, withers slope_dy=0.145*H)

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
  if (u < 0.39) {
    const t = u / 0.39;
    return -1 + 2 * (t * t * (3 - 2 * t));
  }
  if (u < 0.46) return 1;
  const t = (u - 0.46) / 0.54;
  return 1 - 2 * (1 - Math.pow(1 - t, 2.05));
}

// Calibrated 1:1 to Canonical Wild Boar Ref:
// - Short, stout, muscular cloven-hoofed ungulate legs (low 30% belly clearance!)
// - Ultra-short thick bull-wedge neck seamlessly welding massive skull into towering bristled shoulder hump
// - High-set whippy tufted tail (5 segments) clear of hind thigh!
export const BONES = {
  spineLen: 74,
  neckLen: 9.5,
  hindFemur: 18.8,
  hindTibia: 18.2,
  hindMeta: 14.2,
  frontUpper: 24.8,
  frontLower: 24.8,
  footHeight: 6.2,
  tailSeg: 7.4,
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

function solveUngulateHind(root, hoofTargetX, lift, toePitch, legGroundY, crouch, prone) {
  let rootX = root[0];
  let rootY = root[1];
  let footX = hoofTargetX;
  const soleTargetY = legGroundY - lift;
  const ankleY = soleTargetY - BONES.footHeight;

  const airStretch = clamp(lift / 24, 0, 1);
  // Crisp proud vertical ungulate cannon bone matching Ref, sloping cleanly when crouched/prone
  const metaAng = prone > 0.45
    ? PI * 0.85
    : mix(PI * 0.55, PI * 0.72, crouch) - airStretch * 0.14 + toePitch * 0.28;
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
        rootY = min(rootY + 8.5, needY);
      }
      const dy1 = hockY - rootY;
      const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
      if (abs(hockX - rootX) > maxDx) {
        hockX = rootX + Math.sign(hockX - rootX) * maxDx;
        footX = hockX - metaX;
      }
    }
  }

  // Hind knee bends FORWARD (-1 in screen coords with +Y down!)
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

export function buildBoarRig(state = {}) {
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
    maneFlare = 0.35,
    maneSway = 0,
    headOffsetX = 0,
    headOffsetY = 0,
    facing = 1,
    echo = 0,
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
    tuskSlash = null,
    roarWave = null,
    swipeTrail = null,
    apexFlash = null,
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
  // BRANCH A: TRUE 2.5D CYLINDRICAL TURNAROUND PROJECTION (10 snap_turn!)
  // =========================================================================
  if (hasYaw) {
    const cY = cos(yaw);
    const sY = sin(yaw);
    const baseSpineAng = mix(-0.10, -0.02, cr);
    const totalPitch = baseSpineAng + pitch + fatigue * 0.03 + sigh * 0.02;
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineLen * 0.5;
    const coreY = GROUND_Y - 62.5 + cr * 11.5 + bodyDrop - airY + fatigue * 1.4 + sigh * 0.8;

    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const persp = 1 + clamp(depthZ * 0.0022, -0.09, 0.11);
      const sx = cx + (lx * cY - lz * sY - 0.22 * lz * (cY * cY)) * persp;
      const sy = ly + clamp(depthZ * 0.062, -5.5, 5.5);
      return { pt: [sx, sy], z: depthZ, persp };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 1.8, 0);
    const pLumbar = proj(-cP * half * 0.3, coreY - arch * 2.8, 0);
    const pMid    = proj(0, coreY - arch * 3.0 - breath * 1.0, 0);
    const pShould = proj(+cP * half, coreY + sP * half + fatigue * 1.0, 0);

    const nStretch = clamp(neckStretch || 0, -1.8, 1.8);
    const hOffX = clamp(headOffsetX || 0, -2.0, 1.8);
    const nLen = BONES.neckLen + nStretch + cr * 0.8;
    const nAng = mix(0.05, 0.20, cr) + pitch * 0.35 + neckPitch + fatigue * 0.06;
    const shLx = cP * half;
    const shLy = coreY + sP * half + fatigue * 1.0;
    const neckLx = shLx + cos(nAng) * (nLen * 0.50);
    const headLx = shLx + cos(nAng) * nLen - 1.5 + hOffX;
    const headCy = min(GROUND_Y - 28, shLy + sin(nAng) * nLen + 2.5 - abs(sY) * 2.2 + fatigue * 1.6 + headOffsetY);

    const pNeck       = proj(neckLx, shLy + sin(nAng) * (nLen * 0.50), 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    const pHeadCenter = proj(headLx + 11.0, headCy + 2.0, 0);

    const leg3DSpecs = [
      { lx: -34, footBase: -35, lz: -13, yOff: 6,  hind: true  },
      { lx: +36, footBase: +39, lz: -14, yOff: 15, hind: false },
      { lx: -41, footBase: -48, lz: +13, yOff: 6,  hind: true  },
      { lx: +33, footBase: +26, lz: +14, yOff: 15, hind: false },
    ];

    const fSpec = feet || [];
    const legs = leg3DSpecs.map((cfg, i) => {
      const sp = fSpec[i] || {};
      const baseY = (cfg.hind ? (coreY - sP * half) : shLy) + cfg.yOff;
      // Blend smoothly from exact 2D staggered stance at profile angles (0/180 deg) to symmetric front stance at 90 deg!
      const symFoot = cfg.hind ? -39 : +33;
      const footLx = mix(cfg.footBase, symFoot, abs(sY)) + (sp.dxLocal || 0);
      const footLz = cfg.lz + (sp.dzLocal || 0);
      const footDepthZ = footLx * sY + footLz * cY;
      const legGroundY = min(GROUND_Y, GROUND_Y - 1.5 + clamp(footDepthZ * 0.072, -3.6, 1.5));
      const lift = max(0, sp.lift || 0);
      const anklePerspY = clamp(footDepthZ * 0.048, -4.4, 4.4);
      const localGroundY = legGroundY - anklePerspY;

      if (cfg.hind) {
        const dIK = solveUngulateHind([cfg.lx, baseY], footLx, lift, sp.toePitch || 0, localGroundY, cr, 0);
        const rootP  = proj(dIK.root[0],  dIK.root[1],  cfg.lz);
        const jointP = proj(dIK.joint[0], dIK.joint[1], mix(cfg.lz, footLz, 0.45));
        const hockP  = proj(dIK.hock[0],  dIK.hock[1],  mix(cfg.lz, footLz, 0.78));
        const ankleP = proj(dIK.ankle[0], dIK.ankle[1], footLz);
        const soleY  = min(legGroundY, ankleP.pt[1] + BONES.footHeight);
        return {
          root: rootP.pt, joint: jointP.pt, hock: hockP.pt, ankle: ankleP.pt,
          sole: [ankleP.pt[0], soleY], planted: lift < 1.5, lenErr: dIK.lenErr,
          hind: true, far: rootP.z < -2, depthZ: (rootP.z + footDepthZ) * 0.5,
          lift, bipedalArm: 0, toePitch: (sp.toePitch || 0) * cY, groundY: legGroundY,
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
      const jointP = proj(ik.joint[0], ik.joint[1], mix(cfg.lz, footLz, 0.5));
      const ankleP = proj(ik.end[0],   ik.end[1],   footLz);
      const soleY  = min(legGroundY, ankleP.pt[1] + BONES.footHeight);
      return {
        root: rootP.pt, joint: jointP.pt, hock: null, ankle: ankleP.pt,
        sole: [ankleP.pt[0], soleY], planted: lift < 1.5, lenErr: ik.lenErr,
        hind: false, far: rootP.z < -2, depthZ: (rootP.z + footDepthZ) * 0.5,
        lift, bipedalArm: 0, toePitch: (sp.toePitch || 0) * cY, groundY: legGroundY,
      };
    });

    // Natural downward-draping tufted boar tail curving smoothly along rounded rump (NEVER stiff horizontal stick!)
    const tail = [];
    let tlx = -cP * half - 13.5;
    let tly = coreY - sP * half - 6.0;
    let tlz = 0;
    const whipSide = (yawVel || 0) >= 0 ? -1 : 1;
    const turnWhip = smooth(clamp(abs(sY) / 0.45, 0, 1));
    for (let segIdx = 0; segIdx < 5; segIdx++) {
      const frac = segIdx / 4;
      const p3 = proj(tlx, min(GROUND_Y - 12, tly), tlz);
      tail.push(p3.pt);
      const outSwing = abs(sY) * 4.5 * whipSide;
      const dropDy = mix(BONES.tailSeg * mix(0.82, 0.98, frac), BONES.tailSeg * 0.68, turnWhip);
      const stepDx = mix(BONES.tailSeg * mix(0.50, 0.14, frac), BONES.tailSeg * 0.46, turnWhip);
      tlx -= stepDx;
      tly += dropDy;
      tlz += outSwing + sin(frac * 2.2 + tailWave * 0.45) * (1.1 + turnWhip * 1.8);
    }

    return {
      cx, f, rear: 0, crouch: cr, prone: 0, airY, spineStretch: 0, scapulaLift: cr * 5,
      yaw, yawVel, turnMeta: { coreY, totalPitch, half, shLx, shLy, nLen, nAng },
      pelvis: pPelvis.pt, lumbar: pLumbar.pt, midSpine: pMid.pt,
      shoulder: pShould.pt, neckMid: pNeck.pt, headSocket: pHeadSocket.pt, headCenter: pHeadCenter.pt,
      depth: { pelvis: pPelvis.z, mid: pMid.z, shoulder: pShould.z, head: pHeadCenter.z, tail: pPelvis.z - 12 },
      spineAng: totalPitch * cY, pitch: totalPitch * cY, arch, breath, bellyLag,
      headPitch: (headPitch + pitch * 0.28 + fatigue * 0.05) * cY,
      headYaw: 0, headYawVel: 0, bodyTwist: 0, bodyTwistPhase: 0, maneFlare, maneSway,
      headScaleX: 1, facing: 1, echo: 0,
      jawOpen, expression, blink: 0, earTwitch: 0, nostrilFlare,
      legs, tail, fatigue, hitFlash, steam, sigh, breathPhase,
      biteSnap, tuskSlash, roarWave, swipeTrail, apexFlash, chalkBursts, stompWave,
      furBounce, water, dust, shake, scrollX, damage,
    };
  }

  // =========================================================================
  // BRANCH B: STANDARD 2D HIGH-SPEED ORGANIC UNGULATE RIG
  // =========================================================================
  const sLen = BONES.spineLen + spineStretch;
  const half = sLen * 0.5;
  // Bulldozer-wedge slight forward-rising withers slope (-0.10 rad -> shoulder hump towers above rump!)
  const baseSpineAng = mix(mix(-0.10, -0.02, cr), -0.78, r) * (1 - pr * 0.90);
  const totalPitch = baseSpineAng + pitch + fatigue * 0.03 + sigh * 0.02;

  // Low muscular barrel-chest core Y calibrated directly to Ref bellyClear=0.302*H!
  const coreYBase = mix(
    mix(GROUND_Y - 62.5, GROUND_Y - 51.5, cr),
    GROUND_Y - 80.5,
    r
  );
  // Prone keeps belly & jaw cleanly ABOVE GROUND_Y with all 4 folded hooved legs visible!
  const coreY = mix(coreYBase, GROUND_Y - 28.5, pr) + bodyDrop - airY + fatigue * 1.4 + sigh * 0.7;

  const cP = cos(totalPitch);
  const sP = sin(totalPitch);

  const pelvis = [
    cx - cP * half - r * 12,
    min(GROUND_Y - 22, coreY - sP * half + arch * 1.8 + r * 20),
  ];
  const shoulder = [
    cx + cP * half - r * 8,
    min(GROUND_Y - 26, coreY + sP * half - r * 14 + fatigue * 1.0),
  ];
  const lumbar = [
    mix(pelvis[0], shoulder[0], 0.34),
    mix(pelvis[1], shoulder[1], 0.34) - arch * 3.0 - breath * 0.6,
  ];
  const midSpine = [
    mix(pelvis[0], shoulder[0], 0.58),
    mix(pelvis[1], shoulder[1], 0.58) - arch * 3.2 - breath * 1.0,
  ];

  // Authentic zero-neck giant wild boar skull bolted DIRECTLY into massive 3cm shoulder shield!
  // Hard-clamped dynamic stretch so NO motion can ever elongate the neck or detach the head!
  const nStretch = clamp(neckStretch || 0, -1.8, 1.8);
  const hOffX = clamp(headOffsetX || 0, -2.0, 1.8);
  const nLen = BONES.neckLen + nStretch + cr * 0.8 - pr * 1.2;
  const nAng = mix(mix(0.05, 0.20, cr), -0.16, r) + pitch * 0.35 + neckPitch + fatigue * 0.06 + pr * 0.12;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.50),
    shoulder[1] + sin(nAng) * (nLen * 0.50) + 1.8,
  ];
  // Strictly clamp headSocket above ground in prone so snout/tusks NEVER clip below GROUND_Y!
  const headFloorLimit = GROUND_Y - 28.0;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen - 1.5 + hOffX,
    min(headFloorLimit, shoulder[1] + sin(nAng) * nLen + 2.5 + fatigue * 1.6 + headOffsetY),
  ];
  const headCenter = [headSocket[0] + 13, headSocket[1] + 2];

  const defaultX = [
    cx - 35, // 0: farHind
    cx + 39, // 1: farFront
    cx - 48, // 2: nearHind
    cx + 26, // 3: nearFront
  ];

  const fSpec = feet || [];
  const pSpec = paws || [];
  const legGroundYs = [GROUND_Y - 3.0, GROUND_Y - 3.0, GROUND_Y, GROUND_Y];
  const proneBlend = smooth(clamp((pr - 0.08) / 0.78, 0, 1));
  const lerp2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

  const legs = [0, 1, 2, 3].map((i) => {
    const hind = i === 0 || i === 2;
    const far = i === 0 || i === 1;
    const sp = fSpec[i] || {};
    const lgY = legGroundYs[i];
    const lift = max(0, sp.lift || 0);

    // Compute prone folded pose cleanly ON TOP of ground (visible joints + cloven hooves!)
    let proneLeg = null;
    if (proneBlend > 0.001) {
      const fx = sp.x !== undefined ? sp.x : defaultX[i];
      if (hind) {
        const root = [pelvis[0] + (far ? 6 : -3), pelvis[1] + 9];
        const knee = [root[0] + (far ? 13 : 9), min(lgY - 8, root[1] + 12)];
        const hock = [root[0] - 13, min(lgY - 6, root[1] + 15)];
        const ankle = [mix(hock[0] + 11, fx, 0.30), min(lgY - 4.8, lgY - 5.2)];
        const sole = [ankle[0] + 3.8, lgY];
        proneLeg = { root, joint: knee, hock, ankle, sole, planted: true, lenErr: 0, hind: true, far, lift: 0, bipedalArm: 0, toePitch: 0, groundY: lgY };
      } else {
        const root = [shoulder[0] + (far ? 7 : -3), shoulder[1] + 12];
        const elbow = [root[0] - 8, min(lgY - 8, root[1] + 13)];
        const ankle = [root[0] + (far ? 16 : 11), lgY - 4.8];
        const sole = [ankle[0] + 3.8, lgY];
        proneLeg = { root, joint: elbow, hock: null, ankle, sole, planted: true, lenErr: 0, hind: false, far, lift: 0, bipedalArm: 0, toePitch: 0, groundY: lgY };
      }
      if (proneBlend >= 0.999) return proneLeg;
    }

    let standLeg;
    if (hind) {
      // High muscular ham socket -> proud straighter ~23° ungulate hind leg matching Ref 1:1!
      const root = [pelvis[0] + (far ? 5 : -4), pelvis[1] + 6 + r * 6];
      const targetX = sp.x !== undefined ? sp.x : (defaultX[i] + (sp.dx || 0));
      const dIK = solveUngulateHind(root, targetX, lift, sp.toePitch || 0, lgY, cr, pr);
      standLeg = {
        ...dIK,
        hind: true, far, lift, bipedalArm: 0,
        toePitch: sp.toePitch || 0, groundY: lgY,
      };
    } else {
      // Front leg (supports hoof stomp / rearing lift when pSpec[i] or r > 0.15!)
      const root = [shoulder[0] + (far ? 7 : -2), shoulder[1] + 15 - r * 5];
      const pawTarget = pSpec[i];
      if (pawTarget && (pawTarget.active || r > 0.12)) {
        const tx = pawTarget.x !== undefined ? pawTarget.x : (root[0] + 20);
        const ty = min(lgY - BONES.footHeight, pawTarget.y !== undefined ? pawTarget.y : (root[1] + 18));
        const ik = solve2BoneIK(root, [tx, ty], BONES.frontUpper, BONES.frontLower, +1);
        standLeg = {
          root: ik.root, joint: ik.joint, hock: null, ankle: ik.end,
          sole: [ik.end[0] + 3, min(lgY, ik.end[1] + BONES.footHeight)],
          planted: false, lenErr: ik.lenErr, hind: false, far, lift: max(8, lgY - ty),
          bipedalArm: clamp(pawTarget.bipedal ?? r, 0, 1),
          toePitch: pawTarget.toePitch ?? 0.35, groundY: lgY,
        };
      } else {
        let rX = root[0], rY = root[1];
        let targetX = sp.x !== undefined ? sp.x : (defaultX[i] + (sp.dx || 0));
        const targetAnkleY = lgY - BONES.footHeight - lift;
        if (lift < 0.5) {
          const maxReach = (BONES.frontUpper + BONES.frontLower) * 0.992;
          const dx0 = targetX - rX;
          const dy0 = targetAnkleY - rY;
          if (hypot(dx0, dy0) > maxReach) {
            const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
            if (Number.isFinite(needY) && needY > rY) rY = min(rY + 8.0, needY);
            const dy1 = targetAnkleY - rY;
            const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
            if (abs(targetX - rX) > maxDx) targetX = rX + Math.sign(targetX - rX) * maxDx;
          }
        }
        // Front elbow bends BACKWARD (+1 in screen coords with +Y down!)
        const ik = solve2BoneIK([rX, rY], [targetX, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
        const soleY = min(lgY, ik.end[1] + BONES.footHeight);
        standLeg = {
          root: ik.root, joint: ik.joint, hock: null, ankle: ik.end,
          sole: [ik.end[0], soleY],
          planted: soleY >= lgY - 1.5, lenErr: ik.lenErr,
          hind: false, far, lift, bipedalArm: 0,
          toePitch: sp.toePitch || 0, groundY: lgY,
        };
      }
    }

    if (!proneLeg) return standLeg;
    // Continuous C2 smooth interpolation from standing IK -> prone folded pose (ZERO 1-frame snap!)
    return {
      ...standLeg,
      root:  lerp2(standLeg.root,  proneLeg.root,  proneBlend),
      joint: lerp2(standLeg.joint, proneLeg.joint, proneBlend),
      hock:  hind ? lerp2(standLeg.hock, proneLeg.hock, proneBlend) : null,
      ankle: lerp2(standLeg.ankle, proneLeg.ankle, proneBlend),
      sole:  lerp2(standLeg.sole,  proneLeg.sole,  proneBlend),
      planted: standLeg.planted || proneBlend > 0.4,
      lenErr: standLeg.lenErr * (1 - proneBlend),
      lift: standLeg.lift * (1 - proneBlend),
    };
  });

  // Natural slender tufted boar tail: curves gently off upper rump then drapes vertically downward at rest
  // (matching Ref 1:1!), snapping upright like a warning antenna ONLY during high-speed charge (tailLift -> 1)!
  const tail = [];
  let tx = pelvis[0] - 14.5;
  let ty = pelvis[1] - 7.5 + pr * 6;
  const tLift = clamp(tailLift, 0, 1);
  for (let s = 0; s < 5; s++) {
    const frac = s / 4;
    tail.push([tx, min(GROUND_Y - 10, ty)]);
    const restAng = mix(PI * 0.68, PI * 0.50, frac);    // curves gently out, then drapes vertically downward!
    const raisedAng = mix(PI * 1.12, PI * 1.38, frac);  // upright charge antenna!
    const segAng = mix(restAng, raisedAng, tLift)
      + sin(tailWave - frac * 1.8) * (0.09 + (1 - tailTension) * 0.08);
    tx += cos(segAng) * BONES.tailSeg;
    ty += sin(segAng) * BONES.tailSeg;
  }

  return {
    cx, f, rear: r, crouch: cr, prone: pr, airY, spineStretch,
    scapulaLift: cr * 5 + (maneFlare || 0) * 2.5,
    yaw: null, yawVel: 0,
    pelvis, lumbar, midSpine, shoulder, neckMid, headSocket, headCenter,
    spineAng: totalPitch, pitch: totalPitch, arch, breath, bellyLag,
    headPitch: headPitch + pitch * 0.25 + fatigue * 0.05,
    headYaw, headYawVel, bodyTwist, bodyTwistPhase, maneFlare, maneSway,
    headScaleX: 1, facing, echo,
    jawOpen, expression, blink, earTwitch, nostrilFlare,
    legs, tail, fatigue, hitFlash, steam, sigh, breathPhase,
    biteSnap, tuskSlash, roarWave, swipeTrail, apexFlash, chalkBursts, stompWave,
    furBounce, water, dust, shake, scrollX, damage,
  };
}
