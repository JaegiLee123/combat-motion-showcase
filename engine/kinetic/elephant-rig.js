// African Savanna Bull Elephant (Z Rank · 6,000 kg · 3.5m Shoulder · 2.2m Ivory Tusks · Land Apex Titan) Rig
// Logical pixel-art space: 480x270 (1.5x buffer -> 720x405 -> exact integer 2x upscale to 1440x810), GROUND_Y = 228.
// Built from Line 1 to ALL 16 Distilled Quality Invariants + Ref Bulk-Parity Invariant:
//   - Ref measured (african_bull_elephant_16bit_v2): W/H = 1.610, midTorso/H = 0.596, bellyClear/H = 0.340,
//     fillArea = 0.608, shoulderTop = 0.004 (HIGHEST), saddleTop = 0.064 (concave dip), rumpTop = 0.037!
//   - Authentic Loxodonta africana anatomy:
//     * HIGHEST point at massive muscular shoulders, gentle concave saddle back, rounded descending rump!
//     * True columnar pillar legs: front elbow bends BACK (+1), hind stifle knee bends FORWARD (-1) with flat cushioned feet!
//     * Dynamic 6-segment muscular trunk IK/spline starting seamlessly at skull trunk-root (zero head detach, zero floor clip!)
//     * Articulated giant African-continent ears (earFlare / earFlap / earPin) + twin 2.2m upward-curved ivory tusks!
//     * Full 2.5D cylindrical turnaround branch (echo = 0, twin 3D flared ears & tusks & trunk, 33-angle zero-ghost skull!)
//     * Authentic prone/collapse keeping ALL 4 massive pillar legs & trunk cleanly visible ABOVE GROUND_Y!

export const LOGICAL_W = 480;
export const LOGICAL_H = 270;
export const GROUND_Y = 228;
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
  if (u < 0.46) return 1;
  const t = (u - 0.46) / 0.54;
  return 1 - 2 * (1 - Math.pow(1 - t, 2.1));
}

// Calibrated 1:1 to approved 6,000kg African Savanna Bull reference:
// Standing shoulder peak ~ GROUND_Y - 144 (H ~ 146px, W ~ 232px -> W/H ~ 1.59, midTorso ~ 59% H, bellyClear ~ 33.5% H!)
// Standing rootY -> ankleY matches (l1+l2)*0.985 so legs stand as MASSIVE VERTICAL TREE-TRUNK PILLARS (ZERO spider-crouch!)
export const BONES = {
  spineLen: 100,
  neckLen: 19.5,
  hindFemur: 34.65,  // -10% from 38.5 -> stockier, heavier 6-ton tree-trunk pillars!
  hindTibia: 34.20,  // -10% from 38.0
  frontUpper: 37.80, // -10% from 42.0
  frontLower: 37.80, // -10% from 42.0
  footHeight: 8.5,
  trunkSegLen: 10.6, // 6 segments = ~64px muscular trunk from skull bridge to twin-finger tip!
};

export function solve2BoneIK(root, target, l1, l2, bendSide) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const rawD = hypot(dx, dy) || 0.001;
  const maxReach = (l1 + l2) * 0.996;
  const minReach = abs(l1 - l2) + 6.0;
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

// Authentic Columnar African Elephant Hind Leg:
// Stifle knee bends FORWARD (bendSide = -1) clearly below belly line, cushioned flat pad on savanna floor!
function solveElephantHind(root, footX, lift, legGroundY, allowProne = 0) {
  let rootX = root[0];
  let rootY = root[1];
  let fx = footX;
  const targetAnkleY = legGroundY - BONES.footHeight - lift;
  if (lift < 0.5 && allowProne < 0.35) {
    let probe = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
    if (probe.joint[1] > legGroundY - 6.0) {
      for (let iter = 0; iter < 8 && probe.joint[1] > legGroundY - 6.0; iter++) {
        fx -= 2.5;
        rootY = max(legGroundY - 59, rootY - 1.4);
        probe = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
      }
    }
    const maxReach = (BONES.hindFemur + BONES.hindTibia) * 0.992;
    const dx0 = fx - rootX, dy0 = targetAnkleY - rootY;
    if (hypot(dx0, dy0) > maxReach) {
      const needY = targetAnkleY - Math.sqrt(max(1, maxReach * maxReach - dx0 * dx0));
      if (Number.isFinite(needY) && needY > rootY) rootY = min(rootY + 10.0, needY);
      const dy1 = targetAnkleY - rootY;
      const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
      if (abs(fx - rootX) > maxDx) fx = rootX + Math.sign(fx - rootX) * maxDx;
    }
  }
  const ik = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.hindFemur, BONES.hindTibia, -1);
  if (allowProne > 0.25 && ik.joint[1] > legGroundY - 5.5) {
    ik.joint = [ik.joint[0], legGroundY - 5.5];
  }
  const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
  return {
    root: ik.root,
    joint: ik.joint,
    ankle: ik.end,
    sole: [ik.end[0], soleY],
    planted: soleY >= legGroundY - 1.8,
    lenErr: ik.lenErr,
  };
}

// Build 6-segment flexible muscular elephant trunk starting deep inside the skull's intact nasal bridge!
// C1-continuous forehead-to-trunk curve: segment 0->1 exits along the natural nasal bridge tangent
// (adapting cleanly to roar's upward brow!) before smoothly sweeping up/down/inward -> ZERO notch at ANY trunk angle!
function buildTrunkChain(basePt, headPitch, trunkSpec, fatigue, f, floorY = GROUND_Y - 4, bridgeAngBase = 1.24) {
  const lift  = trunkSpec.lift  ?? 0;    // -0.45 (ground scoop) .. 0 (relaxed drape) .. +1.35 (sky trumpet!)
  const curl  = trunkSpec.curl  ?? 0.35; // -0.9 (tucked under chest for charge) .. +1.2 (curled high/inward)
  const reach = trunkSpec.reach ?? 1.0;  // 0.72 .. 1.32 extension multiplier
  const sway  = trunkSpec.sway  ?? 0;    // gentle lateral/forward swing
  const whip  = trunkSpec.whip  ?? 0;    // S-wave whip propagation
  const segLen = (BONES.trunkSegLen + 1.0) * clamp(reach, 0.72, 1.34);

  // Natural upper nasal bridge exit angle (blends smoothly with lift so roar & high-lift NEVER pinch against brow!)
  const bridgeAng = bridgeAngBase + headPitch * 0.85 - max(0, lift) * 0.34;
  // Target mid-trunk angle: relaxed points down-forward (~1.38); trumpet sweeps smoothly up-forward (~-0.65)!
  const targetBaseAng = 1.38 + headPitch * 0.85 - lift * 1.44 + fatigue * 0.14 + sway * 0.25;
  const pts = [[basePt[0], basePt[1]]];
  for (let i = 1; i <= 6; i++) {
    const u = i / 6;
    // C1 root-exit blend: i=1 exits cleanly along nasal bridge, i=2 transitions smoothly, i>=3 full expressive sweep!
    const rootBlend = i === 1 ? 0.42 : (i === 2 ? 0.82 : 1.0);
    const segBase = mix(bridgeAng, targetBaseAng, rootBlend);
    const tipCurve = (lift > 0.35)
      ? (-curl * 0.44 * Math.pow(u, 1.22))          // curling up/back in sky-high trumpet!
      : (curl < 0
          ? (abs(curl) * 0.36 * Math.pow(u, 1.15))  // tucked tightly inward beneath chest during charge!
          : (-curl * 0.38 * Math.pow(u, 1.55)));    // natural forward/upward graceful tip hook in idle!
    const wave = sin(u * 4.2 - f * 0.16) * whip * 0.26 * u + sway * 0.14 * u;
    const ang = segBase + tipCurve * (max(0, i - 0.65) * 0.76) + wave;
    const prev = pts[i - 1];
    let nx = prev[0] + cos(ang) * segLen;
    let ny = prev[1] + sin(ang) * segLen;
    // Floor guard: trunk curls cleanly along the savanna earth instead of piercing underground!
    if (ny > floorY) {
      ny = floorY;
      const rem = max(2, Math.sqrt(max(0, segLen * segLen - (ny - prev[1]) * (ny - prev[1]))));
      nx = prev[0] + (curl < 0 ? -rem : rem * 0.85);
    }
    pts.push([nx, ny]);
  }
  return pts;
}

export function buildElephantRig(state) {
  const {
    cx = 216,
    rear = 0,         // semi-bipedal front-quarter rear for 6-ton Titan Stomp Crush! (0..0.75)
    crouch = 0,       // lowered combat / headbutt stance
    prone = 0,        // fallen/collapsed state (0..1)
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
    earFlare = 0.20,  // 0 relaxed .. 1 HUGE battle-shield flare!
    earPin = 0,       // 0 normal .. 1 pinned flat back along neck for full-speed charge!
    earFlap = 0,      // smooth rhythmic cooling wave (-1..+1)
    trunk = null,     // { lift, curl, reach, sway, whip }
    tuskLen = 1.0,    // 2.2m bull tusks scale
    jawOpen = 0,
    expression = 'normal',
    blink = 0,
    nostrilFlare = 0,
    feet = null,
    paws = null,
    fatigue = 0,
    wetness = 0,
    hitFlash = 0,
    dust = [],
    dustToss = null,  // savanna dust-bath cloud over back!
    waterSpray = null,// high-pressure trunk water cannon!
    steam = 0,
    sigh = 0,
    breathPhase = undefined,
    tuskSpark = 0,
    roarWave = null,
    tuskSlash = null,
    swipeTrail = null, // { mode: 'tusk' | 'trunk', f0, f1, span, life, apex, dir, scale }
    rockShards = null,
    stompWave = null,
    water = null,
    shake = null,
    scrollX = null,
    damage = null,
    yaw = null,
    yawVel = 0,
    tailWag = 0,
    f = 0,
  } = state;

  const r = smooth(clamp(rear, 0, 1));
  const cr = smooth(clamp(crouch, 0, 1));
  const pr = clamp(prone, 0, 1);
  const hasYaw = yaw !== null && yaw !== undefined;
  const trunkSpec = trunk || { lift: 0.04, curl: 0.42, reach: 1.0, sway: 0, whip: 0 };

  // =========================================================================
  // BRANCH A: TRUE 2.5D CYLINDRICAL TURNAROUND (09 snap_turn, echo = 0!)
  // Projects massive barrel torso, 4 pillar legs, BOTH giant flapping African ears,
  // BOTH 2.2m curved ivory tusks & 6-segment trunk in real 3D perspective!
  // =========================================================================
  if (hasYaw) {
    const cY = cos(yaw);
    const sY = sin(yaw);
    // Authentic African Savanna Elephant spine slopes slightly UP from pelvis toward highest shoulder (-0.09 rad)
    const baseSpineAng = mix(-0.09, -0.02, cr);
    const totalPitch = baseSpineAng + pitch + fatigue * 0.02 + sigh * 0.015;
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineLen * 0.5;
    const coreY = GROUND_Y - 99.5 + cr * 13.5 + bodyDrop - airY + fatigue * 2.0 + sigh * 1.0;

    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const persp = 1 + clamp(depthZ * 0.0022, -0.09, 0.11);
      const sx = cx + (lx * cY - lz * sY - 0.22 * lz * (cY * cY)) * persp;
      const sy = ly + clamp(depthZ * 0.062, -5.5, 5.5);
      return { pt: [sx, sy], z: depthZ, persp };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 1.6, 0);
    // Iconic African concave saddle back dip along mid-back!
    const pLumbar = proj(-cP * half * 0.28, coreY + 3.2 - arch * 2.6, 0);
    const pMid    = proj(+cP * half * 0.14, coreY + 2.6 - arch * 2.8 - breath * 1.1, 0);
    const pShould = proj(+cP * half, coreY + sP * half + fatigue * 1.2, 0);

    const nLen = BONES.neckLen + neckStretch + cr * 2.0;
    const nAng = mix(-0.06, 0.06, cr) + pitch * 0.32 + neckPitch + fatigue * 0.05;
    const shLx = cP * half;
    const shLy = coreY + sP * half + fatigue * 1.2;
    const neckLx = shLx + cos(nAng) * (nLen * 0.5);
    const headLx = shLx + cos(nAng) * nLen + 3.0 + headOffsetX;
    // Keep mighty bull skull proud & commanding even at 90° dead-front!
    const headCy = min(GROUND_Y - 46, shLy + sin(nAng) * nLen - 1.5 - abs(sY) * 9.0 + fatigue * 2.0 + headOffsetY);

    const pNeck       = proj(neckLx, shLy + sin(nAng) * (nLen * 0.5), 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    const pHeadCenter = proj(headLx + 10.0, headCy + 2.0, 0);

    const leg3DSpecs = [
      { lx: -35, lz: -20, yOff: 22, hind: true  }, // 0: Left Hind (tucked cleanly inside rounded rump!)
      { lx: +44, lz: -22, yOff: 22, hind: false }, // 1: Left Front
      { lx: -35, lz: +20, yOff: 22, hind: true  }, // 2: Right Hind
      { lx: +44, lz: +22, yOff: 22, hind: false }, // 3: Right Front
    ];

    const fSpec = feet || [];
    const legs = leg3DSpecs.map((cfg, i) => {
      const sp = fSpec[i] || {};
      const baseY = (cfg.hind ? (coreY - sP * half) : shLy) + cfg.yOff;
      const footLx = cfg.lx + (sp.dxLocal || 0) + (cfg.hind ? -2 : +3);
      const footLz = cfg.lz + (sp.dzLocal || 0);
      const footDepthZ = footLx * sY + footLz * cY;
      const legGroundY = GROUND_Y - 1.5 + clamp(footDepthZ * 0.075, -4.0, 4.0);
      const lift = max(0, sp.lift || 0);
      const anklePerspY = clamp(footDepthZ * 0.062, -5.5, 5.5);
      const localGroundY = legGroundY - anklePerspY;

      if (cfg.hind) {
        const dIK = solveElephantHind([cfg.lx, baseY], footLx, lift, localGroundY);
        const rootP  = proj(dIK.root[0],  dIK.root[1],  cfg.lz);
        const jointP = proj(dIK.joint[0], dIK.joint[1], mix(cfg.lz, footLz, 0.50));
        const ankleP = proj(dIK.ankle[0], dIK.ankle[1], footLz);
        const soleY  = min(legGroundY, ankleP.pt[1] + BONES.footHeight);
        return {
          root: rootP.pt, joint: jointP.pt, ankle: ankleP.pt,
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
          if (Number.isFinite(needY) && needY > rLy) rLy = min(rLy + 9.0, needY);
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
        root: rootP.pt, joint: jointP.pt, ankle: ankleP.pt,
        sole: [ankleP.pt[0], soleY], planted: lift < 1.5, lenErr: ik.lenErr,
        hind: false, far: rootP.z < -2, depthZ: (rootP.z + footDepthZ) * 0.5,
        lift, bipedalArm: 0, toePitch: (sp.toePitch || 0) * cY, groundY: legGroundY,
      };
    });

    // 3D Projected 6-segment Trunk (anchored deep inside nasal bridge; graceful forward drape at 90° dead-front!)
    const absSY = abs(sY);
    const trunkBaseLocal = [headLx + mix(21.5, 11.0, absSY), headCy + mix(10.0, 16.0, absSY)];
    const trunk3DSpec = absSY > 0.35
      ? {
          ...trunkSpec,
          lift: mix(trunkSpec.lift ?? 0, 0.04, absSY * 0.82),
          curl: mix(trunkSpec.curl ?? 0.35, 0.22, absSY * 0.75),
          reach: mix(trunkSpec.reach ?? 1.0, 0.78, absSY * 0.75),
        }
      : trunkSpec;
    const trunkLocalPts = buildTrunkChain(trunkBaseLocal, headPitch, trunk3DSpec, fatigue, f, GROUND_Y - 12);
    const trunk3D = trunkLocalPts.map((pt, idx) => proj(pt[0], pt[1], sin(idx * 0.4) * 1.5));

    // 3D Projected Twin 2.2m Ivory Tusks (seated cleanly inside upper cheek sockets!)
    const buildTusk3D = (lzSign) => {
      const lz0 = lzSign * 12.5;
      const baseX = headLx + 15;
      const baseY = headCy + 16;
      const len = 49 * tuskLen;
      const pts = [];
      for (let k = 0; k <= 5; k++) {
        const u = k / 5;
        const lx = baseX + u * len;
        const ly = baseY + sin(u * PI * 0.72) * 12 - pow2(u) * 20;
        const lz = lz0 + lzSign * (u * 23.0);
        pts.push(proj(lx, ly, lz));
      }
      return pts;
    };
    const tuskLeft3D  = buildTusk3D(-1);
    const tuskRight3D = buildTusk3D(+1);

    // 3D Ear Hinge anchors seated tightly at upper bull skull temples & rotated 1:1 with headPitch!
    const cHP = cos(headPitch), sHP = sin(headPitch);
    const earLxOff = -3.0 * cHP - (-12.5) * sHP;
    const earLyOff = -3.0 * sHP + (-12.5) * cHP;
    const earLeft3D  = proj(headLx + earLxOff, headCy + earLyOff, -14.5);
    const earRight3D = proj(headLx + earLxOff, headCy + earLyOff, +14.5);

    // Thin bristled African Elephant tail attached HIGH at true anatomical rump tailhead (smooth parabolic curve, tucked inside 0° & 180° rump!)
    const pTail0 = proj(-cP * half - 20, coreY - sP * half - 7, 0);
    const pTail1 = proj(-cP * half - 27, coreY - sP * half + 12, 0);
    const pTail2 = proj(-cP * half - 30 - sin(f * 0.08) * 2.5, coreY - sP * half + 36, 0);
    const pTail3 = proj(-cP * half - 31 - sin(f * 0.08 - 0.5) * 3.5, min(GROUND_Y - 18, coreY - sP * half + 54), 0);

    return {
      cx, f, rear: 0, crouch: cr, prone: 0, airY, spineStretch: 0,
      yaw, yawVel, pelvis: pPelvis.pt, lumbar: pLumbar.pt, midSpine: pMid.pt,
      shoulder: pShould.pt, neckMid: pNeck.pt, headSocket: pHeadSocket.pt, headCenter: pHeadCenter.pt,
      depth: { pelvis: pPelvis.z, mid: pMid.z, shoulder: pShould.z, head: pHeadCenter.z },
      spineAng: totalPitch * cY, pitch: totalPitch * cY, arch, breath, bellyLag,
      headPitch: (headPitch + pitch * 0.28 + fatigue * 0.04) * cY,
      headYaw: 0, headYawVel: 0, bodyTwist: 0, bodyTwistPhase: 0,
      facing: 1, echo: 0, // Invariant #13: ZERO echo on 2.5D snap_turn!
      earFlare: clamp(earFlare, 0, 1.3), earPin: clamp(earPin, 0, 1), earFlap,
      earLeft3D, earRight3D,
      trunkSpec, trunkPts: trunk3D.map((p) => p.pt), trunkZ: trunk3D.map((p) => p.z),
      tuskLen, tuskLeft3D, tuskRight3D,
      jawOpen, expression, blink: 0, nostrilFlare,
      legs, tail: [pTail0.pt, pTail1.pt, pTail2.pt, pTail3.pt],
      fatigue, wetness, hitFlash, steam, sigh, breathPhase,
      tuskSpark, roarWave, tuskSlash, swipeTrail, rockShards, stompWave,
      water, shake, scrollX, damage, dust, dustToss, waterSpray,
    };
  }

  // =========================================================================
  // BRANCH B: STANDARD 2D 6,000KG AFRICAN SAVANNA BULL ELEPHANT RIG
  // =========================================================================
  // Standing pelvis at GROUND_Y - 94.5, shoulder higher at GROUND_Y - 104 -> stocky, massive vertical tree-trunk pillars!
  // Prone lowers pelvis to GROUND_Y - 46 -> massive 6-ton barrel rests solidly ON TOP of savanna earth!
  const basePelvisY = mix(GROUND_Y - 94.5, GROUND_Y - 78.5, r) + cr * 13.5 + pr * 48.5;
  const pelvisX = mix(cx - 52, cx - 32, r) - spineStretch * 20;
  const pelvisY = basePelvisY + bodyDrop * (1 - r * 0.40) - airY + fatigue * 2.0 + sigh * 1.1;

  // Authentic African Savanna Elephant spine slopes UP toward massive shoulders (-0.095 rad standing)!
  const baseSpineAng = mix(mix(-0.095, -0.02, cr), -0.68, r);
  const totalPitch = baseSpineAng + pitch + fatigue * (0.022 * (1 - r * 0.4)) + sigh * 0.015;

  const sLen = BONES.spineLen * (1 + clamp(spineStretch, -0.10, 0.14)) * mix(1.0, 0.92, r);
  const cS = cos(totalPitch);
  const sS = sin(totalPitch);
  const nX = sS;
  const nY = -cS;

  const pelvis = [pelvisX, pelvisY];
  const shoulder = [
    pelvisX + cS * sLen,
    pelvisY + sS * sLen + fatigue * 1.4,
  ];
  // Concave African saddle dip along mid-back (slightly dipped downward vs shoulder & rump peaks!)
  const lumbar = [
    mix(pelvis[0], shoulder[0], 0.36) + nX * (-2.6 + arch * 4.0 + breath * 0.8),
    mix(pelvis[1], shoulder[1], 0.36) + nY * (-2.6 + arch * 4.0 + breath * 0.8),
  ];
  const midSpine = [
    mix(pelvis[0], shoulder[0], 0.64) + nX * (-3.2 + arch * 3.8 + breath * 1.2),
    mix(pelvis[1], shoulder[1], 0.64) + nY * (-3.2 + arch * 3.8 + breath * 1.2),
  ];

  // Short, immensely powerful fused bull neck supporting a 1-ton skull + 2.2m tusks!
  const nLen = BONES.neckLen + neckStretch + cr * 2.5;
  const baseNeckAng = mix(mix(-0.05, 0.10, cr), -0.34, r);
  const nAng = baseNeckAng + pitch * 0.34 + neckPitch + fatigue * 0.06 + sigh * 0.03;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.5),
    shoulder[1] + sin(nAng) * (nLen * 0.5) + mix(-1.5, -3.5, r),
  ];
  const headFloorLimit = mix(GROUND_Y - 40, GROUND_Y - 36.0, pr);
  const rawHeadY = shoulder[1] + sin(nAng) * nLen + mix(mix(-1.5, 4.5, cr), -8.0, r) + fatigue * 2.2 + sigh * 1.1 + headOffsetY;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen + mix(3.0, 5.0, r) + headOffsetX,
    min(headFloorLimit, rawHeadY),
  ];

  const legRoots = [
    [pelvis[0] + mix(16, 18, r),   pelvis[1] + mix(mix(20, 4, pr), 14, r)],   // 0: farHind (tucked inside rump!)
    [shoulder[0] + mix(10, 12, r), shoulder[1] + mix(mix(22, 4, pr), 18, r)], // 1: farFront
    [pelvis[0] - mix(2, 4, r),     pelvis[1] + mix(mix(20, 6, pr), 15, r)],   // 2: nearHind (tucked cleanly inside buttock curve!)
    [shoulder[0] - mix(6, 10, r),  shoulder[1] + mix(mix(22, 6, pr), 21, r)], // 3: nearFront (cleanly below ear flap!)
  ];

  // Heavy tree-trunk columnar feet planted squarely straight beneath hips & shoulders (ZERO outward buttock overhang!)
  const defaultFeet = [
    { x: pelvis[0] + mix(18, 22, r) - cr * 4 - pr * 12,   lift: 0, toePitch: 0 },
    { x: shoulder[0] + 15 + cr * 10 + pr * 28,            lift: 0, toePitch: 0 },
    { x: pelvis[0] - mix(4, 8, r) - cr * 6 - pr * 26,     lift: 0, toePitch: 0 },
    { x: shoulder[0] - 4 + cr * 8 + pr * 42,              lift: 0, toePitch: 0 },
  ];
  const fSpec = feet || defaultFeet;

  // Commanding extended stomping front pillars when semi-bipedal rearing (ZERO stubby tucked T-Rex arms!)
  const defaultRearFronts = [
    { x: shoulder[0] + 49, y: shoulder[1] + 52 },
    { x: shoulder[0] + 31, y: shoulder[1] + 60 },
  ];

  const legConfigs = [
    { hind: true,  far: true  },
    { hind: false, far: true  },
    { hind: true,  far: false },
    { hind: false, far: false },
  ];

  const legs = legConfigs.map((cfg, i) => {
    const spec = fSpec[i] || defaultFeet[i];
    const farGroundLift = cfg.far ? 3.5 : 0;
    const legGroundY = GROUND_Y - farGroundLift;
    let rootX = legRoots[i][0];
    let rootY = legRoots[i][1];

    if (cfg.hind) {
      const lift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.85 : 0));
      const dIK = solveElephantHind([rootX, rootY], spec.x, lift, legGroundY, pr);
      return {
        ...dIK,
        hind: true, far: cfg.far, lift, bipedalArm: 0,
        toePitch: spec.toePitch || 0, groundY: legGroundY,
      };
    }

    const frontIdx = i === 1 ? 0 : 1;
    const customPaw = paws && paws[frontIdx] ? paws[frontIdx] : null;
    if (r > 0.02 || customPaw) {
      const quadFootX = spec.x;
      const quadLift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.9 : 0));
      const quadAnkleY = legGroundY - BONES.footHeight - quadLift;
      const bp = customPaw || defaultRearFronts[frontIdx];
      const blendR = customPaw ? (customPaw.weight ?? max(r, 1)) : r;
      const targetX = mix(quadFootX, bp.x, blendR);
      const targetY = min(legGroundY - BONES.footHeight, mix(quadAnkleY, bp.y, blendR));
      const ik = solve2BoneIK([rootX, rootY], [targetX, targetY], BONES.frontUpper, BONES.frontLower, +1);
      if (ik.joint[1] > legGroundY - 6.0) ik.joint = [ik.joint[0], legGroundY - 6.0];
      const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
      const airLift = max(0, legGroundY - BONES.footHeight - ik.end[1]);
      return {
        root: ik.root, joint: ik.joint, ankle: ik.end, sole: [ik.end[0], soleY],
        planted: soleY >= legGroundY - 1.8, lenErr: ik.lenErr,
        hind: false, far: cfg.far, lift: airLift, bipedalArm: blendR,
        toePitch: mix(spec.toePitch || 0, bp.ang ?? 0.25, blendR), groundY: legGroundY,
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
        if (Number.isFinite(needY) && needY > rootY) rootY = min(rootY + 15.0, needY);
        const dy1 = targetAnkleY - rootY;
        const maxDx = Math.sqrt(max(0, maxReach * maxReach - dy1 * dy1));
        if (abs(fx - rootX) > maxDx) fx = rootX + Math.sign(fx - rootX) * maxDx;
      }
    }
    const ik = solve2BoneIK([rootX, rootY], [fx, targetAnkleY], BONES.frontUpper, BONES.frontLower, +1);
    // Universal ground clearance guard on elbow/knee during deep crouch or prone (ZERO underground joints!)
    if (ik.joint[1] > legGroundY - 6.0) {
      ik.joint = [ik.joint[0], legGroundY - 6.0];
    }
    const soleY = min(legGroundY, ik.end[1] + BONES.footHeight);
    return {
      root: ik.root, joint: ik.joint, ankle: ik.end, sole: [ik.end[0], soleY],
      planted: soleY >= legGroundY - 1.8, lenErr: ik.lenErr,
      hind: false, far: cfg.far, lift, bipedalArm: 0,
      toePitch: spec.toePitch || 0, groundY: legGroundY,
    };
  });

  // Authentic long thin African Elephant tail curving smoothly off HIGH anatomical rump tailhead (clearly ABOVE hind leg!)
  const wag = sin(f * 0.085) * (2.6 + abs(tailWag) * 7.0) + tailWag * 9.0;
  const tail0 = [
    pelvis[0] - cS * 26 + nX * 15,
    pelvis[1] - sS * 26 + nY * 15,
  ];
  const tail1 = [
    tail0[0] - 6.5 + wag * 0.25,
    min(GROUND_Y - 48, tail0[1] + 19),
  ];
  const tail2 = [
    tail1[0] - 3.2 + wag * 0.65,
    min(GROUND_Y - 26, tail1[1] + 22),
  ];
  const tail3 = [
    tail2[0] - 1.4 + wag * 1.0,
    min(GROUND_Y - 14, tail2[1] + 17),
  ];

  const finalHeadPitch = headPitch + pitch * 0.26 + fatigue * 0.045 + sigh * 0.025;
  // Exact 2D trunk base anchored deep inside the skull's upper nasal bridge — seamlessly blends into trimmed skull!
  const isRoarExpr = expression === 'roar';
  const isFrontExpr = expression === 'front';
  const yawFront = isFrontExpr ? 1.0 : sin(clamp(abs(headYaw || 0), 0, PI));
  // Align trunk root 1:1 to intact skull nasal bridge (higher & forward on roar so brow NEVER shows a gap!)
  const sideTbX = isRoarExpr ? 22.0 : 21.5;
  const sideTbY = isRoarExpr ? 2.0  : 10.5;
  // On 45° 3D headYaw (0.45..0.90), nose bridge sits slightly right (+5.5px) matching 45° sprite nose axis!
  const mid45X = isFrontExpr ? 0.0 : sin(clamp(abs(headYaw || 0), 0, PI) * 2) * 5.0;
  const tbLocalX = mix(sideTbX, 0.0, yawFront) + mid45X * (1 - abs(yawFront - 0.7) * 1.4 > 0 ? 1 : 0);
  const tbLocalY = mix(sideTbY, 16.0, yawFront);
  const effHeadPitch = finalHeadPitch * (1 - yawFront * 0.7);
  const chp = cos(effHeadPitch), shp = sin(effHeadPitch);
  const trunkBase2D = [
    headSocket[0] + tbLocalX * chp - tbLocalY * shp,
    headSocket[1] + tbLocalX * shp + tbLocalY * chp,
  ];
  const bridgeAngBase = isRoarExpr ? 0.92 : 1.18;
  const trunkPts = buildTrunkChain(
    trunkBase2D,
    effHeadPitch,
    yawFront > 0.35
      ? {
          ...trunkSpec,
          lift: mix(trunkSpec.lift ?? 0, min(0.18, max(-0.08, trunkSpec.lift ?? 0)), yawFront * 0.80),
          curl: mix(trunkSpec.curl ?? 0.35, 0.16, yawFront * 0.78),
          reach: mix(trunkSpec.reach ?? 1.0, 0.78, yawFront * 0.75),
          sway: (trunkSpec.sway ?? 0) * (1 - yawFront * 0.45),
        }
      : trunkSpec,
    fatigue,
    f,
    GROUND_Y - 4,
    bridgeAngBase
  );

  return {
    cx, f, rear: r, crouch: cr, prone: pr, airY, spineStretch,
    yaw: null, yawVel: 0,
    pelvis, lumbar, midSpine, shoulder, neckMid, headSocket,
    spineAng: totalPitch, pitch: totalPitch, arch, breath, bellyLag,
    headPitch: finalHeadPitch,
    headYaw, headYawVel, bodyTwist, bodyTwistPhase,
    facing: facing < 0 ? -1 : 1,
    echo: clamp(echo, 0, 1),
    earFlare: clamp(earFlare, 0, 1.3),
    earPin: clamp(earPin, 0, 1),
    earFlap,
    trunkSpec, trunkPts, trunkZ: null,
    tuskLen, tuskLeft3D: null, tuskRight3D: null,
    earLeft3D: null, earRight3D: null,
    jawOpen, expression, blink, nostrilFlare,
    legs, tail: [tail0, tail1, tail2, tail3],
    fatigue, wetness, hitFlash, steam, sigh, breathPhase,
    tuskSpark, roarWave, tuskSlash, swipeTrail, rockShards, stompWave,
    water, shake, scrollX, damage, dust, dustToss, waterSpray,
  };
}

function pow2(x) { return x * x; }
