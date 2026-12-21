// Siberian (Amur) Tiger (X+ Rank · 270 kg · 3.3m Body+Tail) True Feline Digitigrade & Whip-Spine Rig
// Logical pixel-art space: 480x270 (1.5x buffer -> 720x405 -> exact integer 2x upscale to 1440x810), GROUND_Y = 224.
// Next-generation feline anatomy (distinct from Hippo columnar tank & Kodiak plantigrade bruiser):
//   1) 3-Segment Whip-Flexible Feline Spine (pelvis -> lumbar -> ribcage -> scapula) with rising predator scapulae in crouch!
//   2) True DIGITIGRADE Hind Legs (hip -> forward stifle/knee -> elevated rear hock -> spring-loaded padded paw, 0.00px IK err!)
//   3) Athletic Vector-Cross Front Limbs (elbow strictly posterior/down) + Retractable 10cm Curved Razor Claws (`clawsOut: 0..1`)
//   4) 7-Segment Counterbalance Striped Tail with traveling S-wave inertia lag
//   5) Grounded-planting compliance (0.00px unintended foot floats) + Visible Prone Collapse + 2.5D Turn support from Day 1!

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

// Asymmetric feline predatory breathing (36% silent inhale, 8% coiled hold, 56% smooth exhale)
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

// Anatomical Siberian Tiger bone proportions in 480x270 logical pixels (1px ~ 1.45cm -> tall regal ~1.12m shoulder, ~2.2m body + 1.0m tail!)
export const BONES = {
  spineLen: 92,       // Sleek, athletic, whip-flexible Amur tiger trunk
  neckLen: 17,        // Muscular predatory neck connecting seamlessly into winter ruff
  hindFemur: 33.5,    // hip -> stifle/knee (long powerful feline thigh!)
  hindTibia: 33.5,    // stifle/knee -> elevated hock/heel (graceful digitigrade S-curve!)
  hindMeta: 18.5,     // elevated hock -> spring-loaded digitigrade paw pad
  frontUpper: 34.0,   // shoulder -> elbow (tall athletic feline humerus!)
  frontLower: 34.5,   // elbow -> wrist (long muscular feline forearm!)
  footHeight: 5.5,    // wrist/metatarsal ankle above padded paw sole
  tailSeg: 14.8,      // 7 segments = ~104px iconic striped Amur counterbalance tail!
};

// Analytical 2-Bone IK with strict anatomical vector-cross bendSide (0.00px length error!)
// bendSide = +1 -> joint bends +offset (front elbow strictly back/down)
// bendSide = -1 -> joint bends -offset (hind stifle/knee strictly forward)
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

// True 3-segment Digitigrade Feline Hind Leg Solver:
// Computes elevated rear hock cleanly above-behind paw pad, then solves exact 2-Bone IK (hip -> knee -> hock)!
function solveDigitigradeHind(root, pawTargetX, lift, toePitch, legGroundY, crouch, prone) {
  let rootX = root[0];
  let rootY = root[1];
  let footX = pawTargetX;
  const soleTargetY = legGroundY - lift;
  const ankleY = soleTargetY - BONES.footHeight;

  // Feline metatarsus angle: tall proud graceful slope when standing, folding low during ambush crouch or prone!
  const airStretch = clamp(lift / 28, 0, 1);
  const metaAng = prone > 0.45
    ? PI * 0.88 // Tucked cleanly flat along snowy earth when collapsed!
    : mix(PI * 0.61, PI * 0.82, crouch) - airStretch * 0.16 + toePitch * 0.35;
  const metaX = cos(metaAng) * BONES.hindMeta; // negative (hock sits behind paw!)
  const metaY = -sin(metaAng) * BONES.hindMeta; // negative (hock sits ABOVE paw!)

  let hockX = footX + metaX;
  let hockY = ankleY + metaY;

  // Grounded-planting compliance (0.00px unintended floating feet!)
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
    joint: ik.joint,       // Stifle / forward knee!
    hock: actualHock,      // Elevated feline hock / rear heel!
    ankle: actualAnkle,
    sole: [actualAnkle[0], soleY],
    planted: soleY >= legGroundY - 1.5,
    lenErr: ik.lenErr,
  };
}

export function buildTigerRig(state) {
  const {
    cx = 228,
    rear = 0,           // 0 = agile quadruped, 1 = towering rearing/leaping feline slash!
    crouch = 0,         // 0 = athletic standing, 1 = lethal low ambush stalking crouch (shoulder blades rise!)
    prone = 0,          // 0 = active, 1 = collapsed prone with visible folded feline limbs
    spineStretch = 0,   // -0.16 (compressed coil) .. +0.24 (hyper-extended aerial bound!)
    airY = 0,           // upward aerial leap elevation (> 0 lifts whole body into graceful mid-air arc!)
    bodyDrop = 0,
    pitch = 0,
    arch = 0,
    breath = 0,
    bellyLag = 0,
    neckPitch = 0,
    neckStretch = 0,
    headPitch = 0,
    headYaw = 0,        // Subtle 3D head turn on 2D body (-0.45 away .. +1.25 toward camera using 33-angle sheet!)
    headYawVel = 0,     // Rotational angular velocity for subtle 3D motion shear
    bodyTwist = 0,      // Subtle 3D cylindrical torso stripe roll amplitude (0..1)
    bodyTwistPhase = 0, // Traveling torsional wave phase along spine (neck -> ribs -> rump!)
    headOffsetX = 0,
    headOffsetY = 0,
    facing = 1,
    echo = 0,
    clawsOut = 0,       // 0 = claws sheathed in soft white paws, 1 = gleaming 10cm razor claws UNSHEATHED!
    tailWave = 0,       // continuous traveling wave phase
    tailLift = 0,       // -0.5 (low stalking sweep) .. +0.9 (high aggressive whip / balance!)
    tailTension = 0.25, // tip flick energy
    jawOpen = 0,
    expression = 'normal',
    blink = 0,
    earTwitch = 0,
    nostrilFlare = 0,
    feet = null,
    paws = null,        // raised front paw targets during rearing slash / mid-air pounce
    fatigue = 0,
    wetness = 0.25,
    hitFlash = 0,
    dust = [],
    steam = 0,
    sigh = 0,
    breathPhase = undefined,
    biteSnap = 0,
    roarWave = null,    // { life, scale } — ALWAYS anchored dynamically to landmarks.mouth!
    clawSlash = null,   // { x, y, life, ang, scale, flip }
    swipeTrail = null,  // Ohtani-grade path-sampled multi-layer claw/tail swing trail & apex flash config
    chalkBursts = null, // Ohtani-style ground pivot/brake snow-chalk shard bursts [{ x, y, age, dir, scale }]
    stompWave = null,   // { x, y, life, scale }
    furBounce = 0,
    shake = null,
    scrollX = null,
    damage = null,
    water = null,
    furShake = 0,
    yaw = null,
    yawVel = 0,
    f = 0,
  } = state;

  const r = smooth(clamp(rear, 0, 1));
  const cr = smooth(clamp(crouch, 0, 1));
  const pr = clamp(prone, 0, 1);
  const hasYaw = yaw !== null && yaw !== undefined;

  // =========================================================================
  // BRANCH A: TRUE 2.5D CYLINDRICAL TURNAROUND PROJECTION (for 14 snap_turn!)
  // Calibrated 1:1 to Siberian Tiger 2D athletic proportions + 33-angle fierce head!
  // =========================================================================
  if (hasYaw) {
    const cY = cos(yaw);
    const sY = sin(yaw);
    const baseSpineAng = mix(-0.03, 0.05, cr);
    const totalPitch = baseSpineAng + pitch + fatigue * 0.025 + sigh * 0.018;
    const cP = cos(totalPitch);
    const sP = sin(totalPitch);
    const half = BONES.spineLen * 0.5;
    const coreY = GROUND_Y - 82 + cr * 22.5 + bodyDrop - airY + fatigue * 1.8 + sigh * 0.9;

    const proj = (lx, ly, lz) => {
      const depthZ = lx * sY + lz * cY;
      const sx = cx + lx * cY - lz * sY - 0.28 * lz * (cY * cY);
      const sy = ly + clamp(depthZ * 0.055, -5.0, 5.0);
      return { pt: [sx, sy], z: depthZ };
    };

    const pPelvis = proj(-cP * half, coreY - sP * half + arch * 2.0, 0);
    const pLumbar = proj(-cP * half * 0.3, coreY - arch * 3.5, 0);
    const pMid    = proj(0, coreY - arch * 4.0 - breath * 1.2, 0);
    const pShould = proj(+cP * half, coreY + sP * half + fatigue * 1.4, 0);

    const nLen = BONES.neckLen + neckStretch + cr * 4.0;
    const nAng = mix(-0.10, 0.04, cr) + pitch * 0.42 + neckPitch + fatigue * 0.07;
    const shLx = cP * half;
    const shLy = coreY + sP * half + fatigue * 1.4;
    const neckLx = shLx + cos(nAng) * (nLen * 0.5);
    const headLx = shLx + cos(nAng) * nLen + 1.5 + headOffsetX;
    const headCy = min(GROUND_Y - 30, shLy + sin(nAng) * nLen + 2.0 - abs(sY) * 4.5 + fatigue * 2.0 + headOffsetY);

    const pNeck       = proj(neckLx, shLy + sin(nAng) * (nLen * 0.5) + 1.0, 0);
    const pHeadSocket = proj(headLx, headCy, 0);
    const pHeadCenter = proj(headLx + 15.0, headCy + 0.5, 0);

    const leg3DSpecs = [
      { lx: -41, lz: -14, yOff: 9,  hind: true  }, // 0: Left Hind
      { lx: +43, lz: -15, yOff: 13, hind: false }, // 1: Left Front
      { lx: -41, lz: +14, yOff: 9,  hind: true  }, // 2: Right Hind
      { lx: +43, lz: +15, yOff: 14, hind: false }, // 3: Right Front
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

    // 7-Segment 3D Whipping Striped Tiger Tail matching 2D J-curve proportions 1:1 at 0°/180° & sweeping outward at 90°!
    const tail = [];
    let tlx = -cP * half - 10;
    let tly = coreY - sP * half - 10;
    let tlz = 0;
    const whipSide = (yawVel || 0) >= 0 ? -1 : 1;
    const rawTailAng25 = clamp(PI * 0.74 + tailLift * 0.32 - cr * 0.08, PI * 0.62, PI * 0.96);
    for (let segIdx = 0; segIdx < 7; segIdx++) {
      const frac = segIdx / 6;
      const p3 = proj(tlx, min(GROUND_Y - 7, tly), tlz);
      tail.push(p3.pt);
      const outSwing = abs(sY) * 10.5 * whipSide;
      const curlUp = -Math.pow(frac, 1.50) * mix(1.08, 0.36, clamp(abs(sY) + tailLift, 0, 1));
      const ang = rawTailAng25 + curlUp + sin(frac * 2.2 + tailWave * 0.25) * 0.06;
      const stepLen = segIdx === 0 ? BONES.tailSeg * 0.80 : BONES.tailSeg * 0.92;
      tlx += cos(ang) * stepLen;
      tly += sin(ang) * stepLen;
      tlz += outSwing + sin(frac * 2.2 + tailWave * 0.35) * 3.5;
    }

    return {
      cx, f, rear: 0, crouch: cr, prone: 0, airY, spineStretch: 0, scapulaLift: cr * 8,
      yaw, yawVel, pelvis: pPelvis.pt, lumbar: pLumbar.pt, midSpine: pMid.pt,
      shoulder: pShould.pt, neckMid: pNeck.pt, headSocket: pHeadSocket.pt, headCenter: pHeadCenter.pt,
      depth: { pelvis: pPelvis.z, mid: pMid.z, shoulder: pShould.z, head: pHeadCenter.z, tail: pPelvis.z - 12 },
      spineAng: totalPitch * cY, pitch: totalPitch * cY, arch, breath, bellyLag,
      headPitch: (headPitch + pitch * 0.32 + fatigue * 0.06) * cY,
      headScaleX: 1, facing: 1, echo: clamp(echo, 0, 1), clawsOut: clamp(clawsOut, 0, 1),
      jawOpen, expression, blink: 0, earTwitch: 0, nostrilFlare,
      legs, tail, fatigue, wetness, hitFlash, steam, sigh, breathPhase,
      biteSnap, roarWave, clawSlash, stompWave, furBounce, furShake, water, shake, scrollX, damage, dust,
    };
  }

  // Proud tall regal Amur tiger stance: pelvis sits ~82px high (drops cleanly onto snow at ~186px when prone!)
  const basePelvisY = mix(GROUND_Y - 82, GROUND_Y - 68, r) + cr * 22.5 + pr * 34.0;
  const pelvisX = mix(cx - 45, cx - 22, r) - spineStretch * 28;
  const pelvisY = basePelvisY + bodyDrop * (1 - r * 0.45) - airY + fatigue * 1.8 + sigh * 0.9;

  // Spine angle: proud athletic tiger line (-0.03 rad standing, sleek stealth +0.05 rad stalking so elbows clear snow cleanly, upright -1.16 rad rearing!)
  const baseSpineAng = mix(mix(-0.03, 0.05, cr), -1.16, r);
  const totalPitch = baseSpineAng + pitch + fatigue * (0.025 * (1 - r * 0.5)) + sigh * 0.018;

  const sLen = BONES.spineLen * (1 + clamp(spineStretch, -0.18, 0.26)) * mix(1.0, 0.96, r);
  const cS = cos(totalPitch);
  const sS = sin(totalPitch);
  const nX = sS;
  const nY = -cS;

  const pelvis = [pelvisX, pelvisY];
  const shoulder = [
    pelvisX + cS * sLen,
    pelvisY + sS * sLen + fatigue * 1.4,
  ];
  // 3-segment flexible feline spine landmarks (lumbar + ribcage!)
  const lumbar = [
    mix(pelvis[0], shoulder[0], 0.36) + nX * (arch * 5.2 + cr * -3.0 + breath * 1.0),
    mix(pelvis[1], shoulder[1], 0.36) + nY * (arch * 5.2 + cr * -3.0 + breath * 1.0),
  ];
  const midSpine = [
    mix(pelvis[0], shoulder[0], 0.62) + nX * (arch * 4.5 + breath * 1.5),
    mix(pelvis[1], shoulder[1], 0.62) + nY * (arch * 4.5 + breath * 1.5),
  ];
  // Iconic feline stalking anatomy: shoulder blades (scapulae) visibly rise above the spine when crouching low!
  const scapulaLift = cr * 10.0 * (1 - r);

  // Muscular predatory neck leading cleanly into the white-ruffed Siberian tiger head
  const nLen = BONES.neckLen + neckStretch + cr * 4.5;
  const baseNeckAng = mix(mix(-0.10, 0.04, cr), -0.34, r);
  const nAng = baseNeckAng + pitch * 0.42 + neckPitch + fatigue * 0.07 + sigh * 0.04;
  const neckMid = [
    shoulder[0] + cos(nAng) * (nLen * 0.5),
    shoulder[1] + sin(nAng) * (nLen * 0.5) + mix(0.5, -2.5, r),
  ];
  // Strict chin-above-ground floor limit (Invariant #6: chin NEVER sinks below GROUND_Y when prone or pinning!)
  const headFloorLimit = mix(GROUND_Y - 33, GROUND_Y - 36, pr);
  const rawHeadY = shoulder[1] + sin(nAng) * nLen + mix(mix(1.5, 4.5, cr), -8.0, r) + fatigue * 2.2 + sigh * 1.2 + headOffsetY;
  const headSocket = [
    shoulder[0] + cos(nAng) * nLen + mix(1.5, 5, r) + headOffsetX,
    min(headFloorLimit, rawHeadY),
  ];

  // True feline hip & shoulder joint sockets (elevate cleanly into torso flank when prone so folded limbs stay 100% visible above snow!)
  const legRoots = [
    [pelvis[0] + mix(10, 12, r), pelvis[1] + mix(mix(8, 0, pr), 8, r)],         // 0: farHind
    [shoulder[0] + mix(8, 10, r), shoulder[1] + mix(mix(13, -1, pr), 10, r)],  // 1: farFront
    [pelvis[0] - mix(5, 8, r), pelvis[1] + mix(mix(9, 0, pr), 9, r)],          // 2: nearHind
    [shoulder[0] - mix(4, 7, r), shoulder[1] + mix(mix(14, -1, pr), 12, r)],   // 3: nearFront
  ];

  const defaultFeet = [
    { x: pelvis[0] + mix(6, 16, r) - cr * 10 + pr * 16, lift: 0, toePitch: 0 },
    { x: shoulder[0] + 18 + cr * 32 + pr * 52,          lift: 0, toePitch: 0 },
    { x: pelvis[0] - mix(12, 14, r) - cr * 12 + pr * 28, lift: 0, toePitch: 0 },
    { x: shoulder[0] + 2 + cr * 28 + pr * 60,           lift: 0, toePitch: 0 },
  ];
  const fSpec = feet || defaultFeet;

  const defaultBipedalPaws = [
    { x: shoulder[0] + 46, y: shoulder[1] + 22, ang: 0.30, spread: 1.15 },
    { x: shoulder[0] + 32, y: shoulder[1] + 34, ang: 0.42, spread: 1.15 },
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

    // 1) Hind legs -> True 3-segment DIGITIGRADE feline solver!
    if (cfg.hind) {
      const lift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.85 : 0));
      const dIK = solveDigitigradeHind([rootX, rootY], spec.x, lift, spec.toePitch || 0, legGroundY, cr, pr);
      return {
        ...dIK,
        hind: true,
        far: cfg.far,
        lift,
        bipedalArm: 0,
        clawAng: 0,
        clawSpread: 0,
        clawsOut: clamp(clawsOut, 0, 1),
        toePitch: spec.toePitch || 0,
        groundY: legGroundY,
      };
    }

    // 2) Raised bipedal/pouncing front feline arms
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
        root: ik.root,
        joint: ik.joint,
        hock: null,
        ankle: ik.end,
        sole: [ik.end[0], soleY],
        planted: soleY >= legGroundY - 1.5,
        lenErr: ik.lenErr,
        hind: false,
        far: cfg.far,
        lift: airLift,
        bipedalArm: blendR,
        clawAng: bp.ang ?? 0.38,
        clawSpread: bp.spread ?? 1.15,
        clawsOut: clamp(max(clawsOut, blendR * 0.85), 0, 1),
        toePitch: mix(spec.toePitch || 0, bp.ang ?? 0.38, blendR),
        groundY: legGroundY,
      };
    }

    // 3) Grounded / running / crouching / prone feline front legs (vector-cross elbow strictly posterior & ABOVE snow!)
    const lift = max(0, (spec.lift || 0) + (airY > 1 ? airY * 0.9 : 0));
    const targetAnkleY = legGroundY - BONES.footHeight - lift;
    let footX = spec.x;
    if (lift < 0.5 && !water) {
      // Mathematical ground-clearance guard: prevent front elbow from ever dipping underground below legGroundY - 3!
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
      root: ik.root,
      joint: ik.joint,
      hock: null,
      ankle: ik.end,
      sole: [ik.end[0], soleY],
      planted: soleY >= legGroundY - 1.5,
      lenErr: ik.lenErr,
      hind: false,
      far: cfg.far,
      lift,
      bipedalArm: 0,
      clawAng: 0,
      clawSpread: 0,
      clawsOut: clamp(clawsOut, 0, 1),
      toePitch: spec.toePitch || 0,
      groundY: legGroundY,
    };
  });

  // 7-Segment Articulated Striped Siberian Tiger Counterbalance Tail
  // Starts DEEP inside the upper rump (pelvis - 10px) and exits TANGENT to the rump curve (ZERO sharp V-notch or sticking-up horn!)
  const tailBase = [
    pelvis[0] - cS * 12 + nX * 11,
    pelvis[1] - sS * 12 + nY * 11,
  ];
  const tail = [tailBase];
  let tx = tailBase[0];
  let ty = tailBase[1];
  // Smooth tangent exit angle: PI*0.77 relaxed; +tailLift lifts horizontally; prone trails gracefully along snow (ZERO clipped black stump!)
  const rawTailAng = clamp(PI * 0.77 + tailLift * 0.46 - cr * 0.08, PI * 0.62, PI * 1.06);
  const baseTailAng = mix(rawTailAng, PI * 0.94, pr);
  for (let segIdx = 0; segIdx < 7; segIdx++) {
    const frac = segIdx / 6;
    const lag = segIdx * 0.58;
    const rootEase = segIdx === 0 ? 0.08 : (segIdx === 1 ? 0.03 : 0);
    // When tail is streaming horizontally or prone, keep it sleek & trailing cleanly above snow!
    const streamT = clamp(max((tailLift - 0.15) / 0.40, pr), 0, 1);
    const curlUp = -Math.pow(frac, 1.55) * mix(mix(1.06, 0.42, cr), 0.12, streamT);
    const sway = sin(tailWave - lag) * (0.04 + frac * (0.12 + tailTension * 0.20));
    const ang = baseTailAng + rootEase + curlUp + sway;
    const stepLen = segIdx === 0 ? BONES.tailSeg * 0.85 : BONES.tailSeg;
    tx += cos(ang) * stepLen;
    ty += sin(ang) * stepLen;
    tail.push([tx, min(GROUND_Y - 7, ty)]);
  }

  return {
    cx,
    f,
    rear: r,
    crouch: cr,
    prone: pr,
    airY,
    spineStretch,
    scapulaLift,
    pelvis,
    lumbar,
    midSpine,
    shoulder,
    neckMid,
    headSocket,
    spineAng: totalPitch,
    pitch: totalPitch,
    arch,
    breath,
    bellyLag,
    headPitch: headPitch + pitch * 0.32 + fatigue * 0.06 + sigh * 0.04,
    headYaw,
    headYawVel,
    bodyTwist,
    bodyTwistPhase,
    headScaleX: 1, // Strictly 1.0 — zero rubber head stretching!
    facing: facing < 0 ? -1 : 1,
    echo: clamp(echo, 0, 1),
    clawsOut: clamp(clawsOut, 0, 1),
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
    roarWave,
    clawSlash,
    swipeTrail,
    chalkBursts,
    stompWave,
    furBounce,
    furShake,
    water,
    yaw: null,
    yawVel: 0,
    shake,
    scrollX,
    damage,
    dust,
  };
}
