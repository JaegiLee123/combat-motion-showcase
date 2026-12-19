// Hippopotamus (XXX Rank · 1,800 kg) Procedural Quadruped Skeleton & 2-Bone IK Rig
// Logical pixel-art space: 480x270 (integer 3x upscale -> 1440x810), GROUND_Y = 224.
// Proportions & stout columnar pillar legs calibrated directly against the 1.82:1 bull hippo reference.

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

// Asymmetric breathing wave: 38% inhale, 6% hold, 56% exhale (no symmetric sine!)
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

// Anatomical bone lengths in 480x270 logical pixels (stout columnar hippo legs with realistic scapular/stride headroom!)
export const BONES = {
  spineHalf: 51,      // pelvis <-> midSpine <-> shoulder (~102px barrel trunk core)
  neckLen: 22,        // short ultra-thick muscular bull neck tucked into shoulder girdle
  hindUpper: 26.0,    // hip -> stifle
  hindLower: 23.5,    // stifle -> ankle (total 49.5px -> natural columnar bend + zero over-stretch lift during stride!)
  frontUpper: 25.0,   // shoulder -> elbow
  frontLower: 23.0,   // elbow -> wrist (total 48.0px -> stays 100% planted through yawns, lunges & strides!)
  footHeight: 5.5,    // ankle joint above ground sole
  tailSeg: 10.0,      // 3-segment paddle tail (~30px)
};

// Analytical 2-Bone IK with strict bone-length invariance and ground-aware planting
export function solveLegIK(root, footTarget, l1, l2, bendDir, legGroundY) {
  const dx = footTarget[0] - root[0];
  const dy = footTarget[1] - root[1];
  const rawD = hypot(dx, dy) || 0.001;
  const maxReach = (l1 + l2) * 0.996;
  const minReach = abs(l1 - l2) + 4;
  const d = clamp(rawD, minReach, maxReach);

  const ux = dx / rawD;
  const uy = dy / rawD;
  const ankle = [root[0] + ux * d, root[1] + uy * d];

  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const baseAngle = atan2(uy, ux);
  const offset = acos(cosA);

  const k1 = [root[0] + cos(baseAngle + offset) * l1, root[1] + sin(baseAngle + offset) * l1];
  const k2 = [root[0] + cos(baseAngle - offset) * l1, root[1] + sin(baseAngle - offset) * l1];

  const midX = (root[0] + ankle[0]) * 0.5;
  const score1 = (k1[0] - midX) * bendDir;
  const score2 = (k2[0] - midX) * bendDir;
  const joint = score1 >= score2 ? k1 : k2;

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

export function buildHippoRig(state) {
  const {
    cx = 220,
    bodyDrop = 0,
    pitch = 0,
    arch = 0,
    breath = 0,
    bellyLag = 0,
    neckPitch = 0,
    neckStretch = 0,
    headPitch = 0,
    headScaleX = 1,
    headOffsetX = 0,
    headOffsetY = 0,
    spineScale = 1,
    facing = 1,
    yaw = null,
    yawVel = 0,
    flankRoll = 0,
    prone = 0,
    echo = 0,
    earSpin = 0,
    water = null,
    camZoom = 1,
    armorBounce = null,
    shoulderSlam = null,
    jawOpen = 0,
    expression = 'normal',
    blink = 0,
    earTwitch = 0,
    nostrilFlare = 0,
    tailWave = 0,
    tailLift = 0,
    feet = null,
    fatigue = 0,
    wetness = 0.58,
    hitFlash = 0,
    dust = [],
    steam = 0,
    sigh = 0,
    breathPhase = undefined,
    biteSnap = 0,
    jawClap = 0,
    sweepArc = null,
    stompWave = null,
    shakeOff = 0,
    heatSweat = 0,
    incomingDebris = null,
    shake = null,
    scrollX = null,
    damage = null,
    f = 0,
  } = state;

  // Standing spine height calibrated so legs stand as stout, nearly vertical columns even at 100% fatigue + sigh!
  // Also cleanly supports full prone collapses (bodyDrop up to +32px) with zero ground clipping.
  const coreY = GROUND_Y - 70 + bodyDrop + fatigue * 2.5 + sigh * 1.0;
  const totalPitch = pitch + fatigue * 0.030 + sigh * 0.016;
  const hasYaw = yaw !== null && yaw !== undefined;

  if (hasYaw) {
    // True 2.5D cylindrical skeleton projection (modeled after field-facing.js in General game)
    // yaw = 0 (facing right) -> PI/2 (dead-front toward camera) -> PI (facing left)
    const cY = cos(yaw);
    const sY = sin(yaw);
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineHalf;

    // Mirror-invariant 3D projection: at yaw=0 matches right 2D stance, at yaw=PI/2 symmetric dead-front, at yaw=PI exact left mirror!
    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const sx = cx + lx * cY - lz * sY - 0.30 * lz * (cY * cY);
      const sy = ly + clamp(depthZ * 0.062, -5.5, 5.5);
      return { pt: [sx, sy], z: depthZ };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 2.2 + fatigue * 1.5, 0);
    const pMid    = proj(0, coreY - arch * 5.0 - breath * 1.2, 0);
    const pShould = proj(+cP * half, coreY + sP * half + arch * 1.0 + fatigue * 2.0, 0);

    const nLen = BONES.neckLen + neckStretch;
    const nAng = totalPitch + neckPitch + 0.03 + fatigue * 0.06 + sigh * 0.04;
    const neckLx = cP * half + cos(nAng) * (nLen * 0.5);
    const headLx = cP * half + cos(nAng) * nLen + headOffsetX;
    const headCy = min(GROUND_Y - 24, coreY + sP * half + sin(nAng) * nLen - 5.5 + fatigue * 2.6 + sigh * 1.4 + headOffsetY);

    const pNeck       = proj(neckLx, coreY + sP * half + sin(nAng) * (nLen * 0.5) - 2.5 + fatigue * 0.9, 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    // Skull visual center sits +20px ahead of headSocket along the 3D snout axis (matches HEAD_ANCHOR_X=48 at yaw=0 & PI!)
    const pHeadCenter = proj(headLx + 20.0, headCy + 1.0, 0);

    // 4 real 3D leg sockets (lz < 0 = Left side [far at yaw=0, near at yaw=PI]; lz > 0 = Right side [near at yaw=0, far at yaw=PI])
    const leg3DSpecs = [
      { lx: -47, lz: -19, yOff: 19, l1: BONES.hindUpper,  l2: BONES.hindLower,  bend: +1, hind: true  }, // 0: Left Hind
      { lx: +53, lz: -20, yOff: 19, l1: BONES.frontUpper, l2: BONES.frontLower, bend: -1, hind: false }, // 1: Left Front
      { lx: -47, lz: +19, yOff: 20, l1: BONES.hindUpper,  l2: BONES.hindLower,  bend: +1, hind: true  }, // 2: Right Hind
      { lx: +53, lz: +20, yOff: 21, l1: BONES.frontUpper, l2: BONES.frontLower, bend: -1, hind: false }, // 3: Right Front
    ];

    const fSpec = feet || [];
    const legs = leg3DSpecs.map((cfg, i) => {
      const sp = fSpec[i] || {};
      const baseY = (cfg.hind ? coreY - sP * half : coreY + sP * half) + cfg.yOff;
      const footLx = cfg.lx + (sp.dxLocal || 0) + (cfg.hind ? -2 : +2);
      const footLz = cfg.lz + (sp.dzLocal || 0);
      const footDepthZ = footLx * sY + footLz * cY;

      // Authentic 2.5D ground-plane perspective: closer feet plant slightly lower, far feet higher!
      const legGroundY = GROUND_Y - 1.5 + clamp(footDepthZ * 0.085, -4.5, 4.5);
      const lift = max(0, sp.lift || 0);

      // Solve 2-Bone IK in TRUE LOCAL 3D HIPPO SIDE-PLANE (lx, ly) FIRST, then project root/joint/ankle into 2.5D!
      // Match localGroundY to the inverse vertical perspective shift so planted hooves hit legGroundY at 0.00px!
      const anklePerspY = clamp(footDepthZ * 0.062, -5.5, 5.5);
      const localGroundY = legGroundY - anklePerspY;
      const localTargetAnkleY = localGroundY - BONES.footHeight - lift;
      const localIK = solveLegIK([cfg.lx, baseY], [footLx, localTargetAnkleY], cfg.l1, cfg.l2, cfg.bend, localGroundY);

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
        toePitch: (sp.toePitch || 0) * cY,
        groundY: legGroundY,
      };
    });

    // 3D projected paddle tail matching exact side-view root & sweep (swings cleanly BEHIND barrel at 90°!)
    const tailBaseP = proj(-half - 25, coreY - sP * half + 3, 0);
    const tail = [tailBaseP.pt];
    let tlx = -half - 25;
    let tly = coreY - sP * half + 3;
    let tlz = 0;
    const baseTailAng = PI * 0.61 + tailLift * 0.38;
    for (let seg = 0; seg < 3; seg++) {
      const lag = seg * 0.72;
      const sway = sin(tailWave - lag) * (0.11 + seg * 0.11) * (1 + tailLift * 0.65);
      const a = baseTailAng + seg * 0.06 + sway;
      tlx += cos(a) * BONES.tailSeg;
      tly += sin(a) * BONES.tailSeg;
      tlz += sin(tailWave - lag) * 3.0;
      const tp = proj(tlx, min(GROUND_Y - 5, tly), tlz);
      tail.push(tp.pt);
    }

    return {
      cx,
      f,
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
      yaw,
      yawVel,
      pitch: totalPitch * cY,
      arch,
      breath,
      bellyLag,
      headPitch: (headPitch + totalPitch * 0.42 + fatigue * 0.08 + sigh * 0.05) * cY,
      headScaleX: 1,
      spineScale: clamp(abs(cY), 0.36, 1.0),
      facing: 1, // No whole-canvas mirror flip in true 3D yaw mode!
      flankRoll,
      prone: 0,
      echo: clamp(echo, 0, 1),
      earSpin: clamp(earSpin, 0, 1),
      water,
      camZoom: clamp(camZoom, 0.85, 2.0),
      armorBounce,
      shoulderSlam,
      jawOpen,
      expression,
      blink,
      earTwitch,
      nostrilFlare,
      legs,
      tail,
      fatigue,
      wetness,
      hitFlash,
      steam,
      sigh,
      breathPhase,
      biteSnap,
      jawClap,
      sweepArc,
      stompWave,
      shakeOff,
      heatSweat,
      incomingDebris,
      shake,
      scrollX,
      damage,
      dust,
    };
  }

  const half = BONES.spineHalf * clamp(spineScale, 0.36, 1.15);
  const cP = cos(totalPitch);
  const sP = sin(totalPitch);

  const midSpine = [cx, coreY - arch * 5.0 - breath * 1.2];
  const pelvis = [
    cx - cP * half,
    coreY - sP * half + arch * 2.2 + fatigue * 1.5,
  ];
  const shoulder = [
    cx + cP * half,
    coreY + sP * half + arch * 1.0 + fatigue * 2.0,
  ];

  // Short massive bull neck bolting snugly into the shoulder girdle & rear cheek of hippo-heads.png
  // Drops progressively lower with fatigue & deep sigh while keeping chin safely above ground!
  const nLen = (BONES.neckLen + neckStretch) * clamp(spineScale, 0.45, 1.15);
  const nAng = totalPitch + neckPitch + 0.03 + fatigue * 0.06 + sigh * 0.04;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.5),
    shoulder[1] + sin(nAng) * (nLen * 0.5) - 2.5 + fatigue * 0.9,
  ];
  const rawHeadY = shoulder[1] + sin(nAng) * nLen - 5.5 + fatigue * 2.6 + sigh * 1.4 + headOffsetY;
  const maxHeadY = water ? GROUND_Y - 12 : GROUND_Y - 26;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen + headOffsetX,
    min(maxHeadY, rawHeadY),
  ];

  // 4 leg root sockets anchored cleanly inside the muscular lower pelvis & shoulder girdle
  const rootScale = clamp(spineScale, 0.45, 1.12);
  const legRoots = [
    [pelvis[0] + 10 * rootScale, pelvis[1] + 20 - flankRoll * 2.5],     // 0: farHind
    [shoulder[0] + 11 * rootScale, shoulder[1] + 20 - flankRoll * 2.5], // 1: farFront
    [pelvis[0] - 3 * rootScale, pelvis[1] + 21 + flankRoll * 2.5],      // 2: nearHind (tucked smoothly inside rounded rump)
    [shoulder[0] - 4 * rootScale, shoulder[1] + 22 + flankRoll * 2.5],  // 3: nearFront
  ];

  // Standing feet sit squarely beneath their sockets (columnar bull hippo stance!)
  const defaultFeet = [
    { x: pelvis[0] + 14 * rootScale, lift: 0, toePitch: 0 },
    { x: shoulder[0] + 15 * rootScale, lift: 0, toePitch: 0 },
    { x: pelvis[0] - 6 * rootScale, lift: 0, toePitch: 0 },
    { x: shoulder[0] - 3 * rootScale, lift: 0, toePitch: 0 },
  ];
  const fSpec = feet || defaultFeet;

  const legConfigs = [
    { l1: BONES.hindUpper,  l2: BONES.hindLower,  bend: +1, hind: true,  far: true  },
    { l1: BONES.frontUpper, l2: BONES.frontLower, bend: -1, hind: false, far: true  },
    { l1: BONES.hindUpper,  l2: BONES.hindLower,  bend: +1, hind: true,  far: false },
    { l1: BONES.frontUpper, l2: BONES.frontLower, bend: -1, hind: false, far: false },
  ];

  const legs = legConfigs.map((cfg, i) => {
    const spec = fSpec[i] || defaultFeet[i];
    const farGroundLift = cfg.far ? 3 : 0;
    const legGroundY = GROUND_Y - farGroundLift;
    const lift = max(0, spec.lift || 0);
    const targetAnkleY = legGroundY - BONES.footHeight - lift;
    const bendDir = spec.bend !== undefined ? spec.bend : cfg.bend;

    // Grounded-planting compliance: a 1,800 kg planted hoof (lift === 0) NEVER levitates off dirt when
    // the shoulder pitches up or strides wide! Allow natural scapular/hip muscular slide inside the torso
    // and ground-plane clamping so soleY stays strictly pinned to legGroundY with 0.00px bone error!
    let rootX = legRoots[i][0];
    let rootY = legRoots[i][1];
    let footX = spec.x;
    if (lift < 0.5 && !water && prone < 0.25) {
      const maxReach = (cfg.l1 + cfg.l2) * 0.992;
      const dx0 = footX - rootX;
      const dy0 = targetAnkleY - rootY;
      if (hypot(dx0, dy0) > maxReach) {
        // First apply vertical muscular scapular/hip drop inside the deep torso pocket (up to +9px)
        const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
        if (Number.isFinite(needY) && needY > rootY) {
          rootY = min(rootY + 9.0, needY);
        }
        // If horizontal stride is still beyond reach after scapular drop, slide foot along ground plane (never into air!)
        const dy1 = targetAnkleY - rootY;
        const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
        if (abs(footX - rootX) > maxDx) {
          footX = rootX + Math.sign(footX - rootX) * maxDx;
        }
      }
    }

    const ik = solveLegIK([rootX, rootY], [footX, targetAnkleY], cfg.l1, cfg.l2, bendDir, legGroundY);
    return {
      ...ik,
      hind: cfg.hind,
      far: cfg.far,
      lift,
      toePitch: spec.toePitch || 0,
      groundY: legGroundY,
    };
  });

  // 3-segment S-wave paddle tail hanging cleanly out of the massive rounded rump (zero root notch!)
  const tailBase = [pelvis[0] - 25 * rootScale, pelvis[1] + 3];
  const baseTailAng = PI * 0.61 + tailLift * 0.38;
  const tail = [tailBase];
  let tx = tailBase[0];
  let ty = tailBase[1];
  for (let s = 0; s < 3; s++) {
    const lag = s * 0.72;
    const sway = sin(tailWave - lag) * (0.11 + s * 0.11) * (1 + tailLift * 0.65);
    const a = baseTailAng + s * 0.06 + sway;
    tx += cos(a) * BONES.tailSeg;
    ty += sin(a) * BONES.tailSeg;
    tail.push([tx, min(GROUND_Y - 5, ty)]);
  }

  return {
    cx,
    f,
    pelvis,
    midSpine,
    shoulder,
    neckMid,
    headSocket,
    pitch: totalPitch,
    arch,
    breath,
    bellyLag,
    headPitch: headPitch + totalPitch * 0.42 + fatigue * 0.08 + sigh * 0.05,
    headScaleX: clamp(headScaleX, 0.55, 1.25),
    spineScale: clamp(spineScale, 0.36, 1.15),
    facing: facing < 0 ? -1 : 1,
    yaw: null,
    yawVel: 0,
    flankRoll,
    prone: clamp(prone, 0, 1),
    echo: clamp(echo, 0, 1),
    earSpin: clamp(earSpin, 0, 1),
    water,
    camZoom: clamp(camZoom, 0.85, 2.0),
    armorBounce,
    shoulderSlam,
    jawOpen,
    expression,
    blink,
    earTwitch,
    nostrilFlare,
    legs,
    tail,
    fatigue,
    wetness,
    hitFlash,
    steam,
    sigh,
    breathPhase,
    biteSnap,
    jawClap,
    sweepArc,
    stompWave,
    shakeOff,
    heatSweat,
    incomingDebris,
    shake,
    scrollX,
    damage,
    dust,
  };
}
