// fighter-signatures-hwanginsu.js — Hwang In-su (황인수 · ROAD FC 8대 미들급 챔피언 · 182cm · 92kg · 4oz MMA Gloves)
// Bespoke 6-Signature Combat Suite — v2.0 Full 60fps Seamless Overhaul (Mr. Satan+ Benchmark · T1~T3 0-Pop Certified):
//   H1. sig-hwang-calf-overhand     (96F)  : Canonical Calf Kick -> 4F Blended Handoff -> Deep High-Arc One-Punch Overhand Right
//   H2. sig-hwang-one-punch-12      (96F)  : Snapping Lead Jab -> Driving Straight Cross -> Continuous Coil Sweeping One-Punch Hook
//   H3. sig-hwang-slip-check-counter(98F)  : Freestyle Low Feint -> 3D Deep Slip -> Left Liver Hook (j=1) -> 90° Right Shovel Uppercut (j=0)
//   H4. sig-hwang-low-high-kick     (98F)  : Canonical Calf Kick Low Trap -> Synchronized-Pelvis TRUE Head-Height High Kick (0px teleport!)
//   H5. sig-hwang-sprawl-gnp-slam   (147F) : Canonical Double-Leg Slam -> 100% FORWARD-ONLY Full-Mount 2-Hit One-Punch GnP (0% time rewind!)
//   H6. sig-hwang-teep-blitz-hook   (96F)  : Zero-Teleport Piston Front Teep -> Forward Blitz Step -> Deep Back-Coil One-Punch Hook
//
// Standards:
//   - T1~T3 Temporal Continuity: 0 foot/arm teleports, 0 `ensureShortsSafe` leg drops, 0 early kick freezes, 0 mount rewind snaps!
//   - Zero inverted elbows (`enforcePairElbows`) · Zero moonwalk (`M1/M2 = 0`) · Full G0~G8 PASS across yield / guard / evade & d = ±1
//   - Full 4-Tier Local Game Juice (`defenderFlash` 2F pure-white, `defenderSquash`, `hitstopJitter`, `impactFrame`)

import { local } from './build.js?v=20261219_224021_gemini';
import { fighterParts as P } from './fighter-pixels.js?v=20261219_224021_gemini';
import { sampleStrike } from './skill-strikes.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard, fixAirborneFootNatural,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

const HWANG_CALF_PROTO = {
  id: 'calf-kick',
  count: 60,
  hit: 26,
  hold: 3,
  beats: [{
    kind: 'calf',
    frame: 26,
    power: 3,
    hand: 1,
    hold: 3,
    start: 0,
    end: 59,
    kickTiming: { stepStart: 3, planted: 5, loaded: 10, swing: 17, land: 34, guard: 42 },
  }],
};

const CANON_FAULT_LINE_HWANG = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};

function addCleanStepLift(p, j, liftPx) {
  if (!(liftPx > 0.05)) return;
  const origSole = p.soles[j];
  p.soles[j] = (u, v) => {
    const pt = origSole(u, v);
    return [pt[0], pt[1] - liftPx];
  };
  p.feet[j] = [p.feet[j][0], p.feet[j][1] - liftPx];
  p.ankles[j] = [p.ankles[j][0], p.ankles[j][1] - liftPx];
  p.knees[j] = [p.knees[j][0], p.knees[j][1] - liftPx * 0.55];
}

function enforceAnatomicalElbow(p, base, j, R) {
  if (!p || !p.shoulders || !p.elbows || !p.hands) return;
  if (Math.sin(p.chestYaw || 0) > 0.30 || Math.sin(p.turnAngle || 0) > 0.30) return;
  const d = p.d || 1;
  let sh = p.shoulders[j], el = p.elbows[j], ha = p.hands[j];
  if (ha[1] < sh[1] - 10 && (ha[0] - sh[0]) * d < -4) return;
  let ux = el[0] - sh[0], uy = el[1] - sh[1];
  let fx = ha[0] - el[0], fy = ha[1] - el[1];
  let ul = Math.hypot(ux, uy), fl = Math.hypot(fx, fy);
  if (ul < 3 || fl < 3) {
    R.setArmFlush(p, base, j, ha, [sh[0] - d * 7, sh[1] + 14]);
    sh = p.shoulders[j]; el = p.elbows[j]; ha = p.hands[j];
    ux = el[0] - sh[0]; uy = el[1] - sh[1];
    fx = ha[0] - el[0]; fy = ha[1] - el[1];
    ul = Math.hypot(ux, uy); fl = Math.hypot(fx, fy);
  }
  if (ul < 0.8 || fl < 0.8) return;
  const sinBend = ((ux * fy - uy * fx) / (ul * fl)) * d;
  if (sinBend <= 0.08) return;

  const cx = ha[0] - sh[0], cy = ha[1] - sh[1];
  const c2 = cx * cx + cy * cy;
  if (c2 < 1) {
    R.setArmFlush(p, base, j, ha, [sh[0] - d * 7, sh[1] + 14]);
    return;
  }
  const t = ((el[0] - sh[0]) * cx + (el[1] - sh[1]) * cy) / c2;
  const px = sh[0] + t * cx, py = sh[1] + t * cy;
  const newEl = [2 * px - el[0], 2 * py - el[1]];
  p.elbows[j] = newEl;

  const rad = Math.PI / 180;
  const fa = Math.atan2(ha[1] - newEl[1], (ha[0] - newEl[0]) * d) / rad;
  p.fistAngles[j] = fa;
  const fLen = R.dist(base.hands[j], base.fists[j]);
  p.fists[j] = local(ha, d, fa)(fLen, 0);
}

function setArmAnatomical(p, base, j, wrist, pole, R) {
  R.setArmFlush(p, base, j, wrist, pole);
  enforceAnatomicalElbow(p, base, j, R);
}

function enforcePairElbows(a, a0, b, b0, R, skipAttackerSpin = false) {
  if (!skipAttackerSpin) {
    enforceAnatomicalElbow(a, a0, 0, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  }
  enforceAnatomicalElbow(b, b0, 0, R);
  enforceAnatomicalElbow(b, b0, 1, R);
}

function swingArc(p0, p1, t, dropY = 14) {
  const s = Math.max(0, Math.min(1, t));
  return [
    p0[0] + (p1[0] - p0[0]) * s,
    p0[1] + (p1[1] - p0[1]) * s + Math.sin(Math.PI * s) * dropY,
  ];
}

// Smooth 4-stage continuous kick trajectory (ZERO `ensureShortsSafe` leg drops, ZERO early-freeze, ZERO landing teleport!):
//   fStart -> fChamber : lift smoothly from planted floor foot into thigh-safe chamber
//   fChamber -> fHit   : explosive 4-5F whip extension arriving at `targetPt` RIGHT ON `fHit` (never early!)
//   fHit -> fHoldEnd   : crisp 2-3F contact follow-through
//   fHoldEnd -> fRetr  : controlled knee fold back to chamber
//   fRetr -> fEnd      : smooth foot descent straight onto `landPt` on the floor (0px landing seam!)
function applySmoothKickLeg(a, a0, j, f, cfg, R) {
  const { setKickLeg, placeLeg, phase, ease, mix } = R;
  const {
    fStart, fChamber, fHit, fHoldEnd, fRetract, fEnd,
    startPt, chamberPt, targetPt, landPt,
    ankleDev = 24, useHeel = false, maxSpan = 1.10,
  } = cfg;

  let footPt, straightB, curDev;
  if (f <= fChamber) {
    const t = ease(phase(f, fStart, fChamber));
    footPt = mix(startPt, chamberPt, t);
    straightB = 0.06 + 0.08 * t;
    curDev = Math.round(ankleDev * (0.35 + 0.35 * t));
  } else if (f <= fHit) {
    const t = whipEase(phase(f, fChamber, fHit));
    footPt = mix(chamberPt, targetPt, t);
    straightB = 0.14 + 0.82 * t;
    curDev = Math.round(ankleDev * (0.70 + 0.30 * t));
  } else if (f <= fHoldEnd) {
    const t = phase(f, fHit, fHoldEnd);
    footPt = [targetPt[0] + (a.d || 1) * 1.5 * Math.sin(Math.PI * t), targetPt[1]];
    straightB = 0.96;
    curDev = ankleDev;
  } else if (f <= fRetract) {
    const t = ease(phase(f, fHoldEnd, fRetract));
    footPt = mix(targetPt, chamberPt, t);
    straightB = 0.96 - 0.82 * t;
    curDev = Math.round(ankleDev * (1.0 - 0.35 * t));
  } else {
    const t = ease(phase(f, fRetract, fEnd));
    footPt = mix(chamberPt, landPt, t);
    // Final 2 frames transition directly onto flat planted foot via `placeLeg` so F_end -> F_end+1 has 0px seam!
    if (t >= 0.72) {
      const groundBlend = (t - 0.72) / 0.28;
      const gY = footPt[1] + (landPt[1] - footPt[1]) * groundBlend;
      placeLeg(a, a0, j, [footPt[0], gY], (1 - groundBlend) * 6, gY >= 139.6, 16, true);
      return;
    }
    straightB = 0.14 * (1 - t);
    curDev = Math.round(ankleDev * 0.65 * (1 - t));
  }

  // First 2 lift frames also blend smoothly off floor `placeLeg` so F_start-1 -> F_start has 0px seam!
  const tLift = phase(f, fStart, fChamber);
  if (f < fStart + 2 && tLift < 0.26) {
    placeLeg(a, a0, j, footPt, 6 * tLift, false, 16, true);
    return;
  }

  setKickLeg(a, a0, j, footPt, curDev, useHeel, maxSpan, straightB);
  a.shinOverShorts = true;
}

function solveShinTarget(a, root, goal, shinContact) {
  const u = Math.hypot(a.knees[0][0] - a.roots[0][0], a.knees[0][1] - a.roots[0][1]);
  const v = Math.hypot(a.ankles[0][0] - a.knees[0][0], a.ankles[0][1] - a.knees[0][1]);
  const vx = goal[0] - root[0], vy = goal[1] - root[1];
  const len = Math.max(0.001, Math.hypot(vx, vy));
  const seg2 = shinContact * v;
  const reach = Math.max(Math.abs(u - seg2) + 0.01, Math.min(u + seg2 - 0.01, len));
  const along = (u * u - seg2 * seg2 + reach * reach) / (2 * reach);
  const bend = Math.sqrt(Math.max(0, u * u - along * along));
  const midX = root[0] + vx * (along / reach);
  const midY = root[1] + vy * (along / reach);
  const side = -(a.d || 1);
  const knee = [midX - side * vy * bend / len, midY + side * vx * bend / len];
  const ankle = [knee[0] + (goal[0] - knee[0]) / shinContact, knee[1] + (goal[1] - knee[1]) / shinContact];
  return { knee, ankle };
}

// Shared Hwang In-su Canonical Calf Kick Phase (F0..F34) derived directly from `sampleStrike('calf-kick')`
function sampleHwangCalfPhase(data, looks, f, response, R) {
  const { clonePose, setArmFlush, setSoleClean, placeLeg, ensureShortsSafe, phase, mix, plus } = R;
  const beat0 = HWANG_CALF_PROTO.beats[0];
  const raw = sampleStrike(data, looks, HWANG_CALF_PROTO, f, beat0, { response });
  const a = clonePose(raw.poses[0]);
  const b = clonePose(raw.poses[1]);
  const clean = response === 'yield', guard = response === 'guard';
  const bLeg = b.size?.leg || 1;
  const d = a.d || 1;
  const bd = b.d || -d;

  if (f >= 19 && f <= 34) {
    const pelvLead = phase(f, 20, 23) * (1 - phase(f, 29, 34));
    a.hipYaw = (a.hipYaw || 0) - 0.24 * pelvLead * (1 - phase(f, 24, 26));
    if (f === 24 || f === 25) {
      const u = Math.hypot(a.knees[0][0] - a.roots[0][0], a.knees[0][1] - a.roots[0][1]);
      const v = Math.hypot(a.ankles[0][0] - a.knees[0][0], a.ankles[0][1] - a.knees[0][1]);
      const rad = Math.PI / 180;
      const thighDeg = f === 24 ? 105 : 60;
      const shinDeg = f === 24 ? 148 : 128;
      const root1 = a.roots[1];
      const k1 = [root1[0] + d * u * Math.cos(thighDeg * rad), root1[1] + u * Math.sin(thighDeg * rad)];
      const an1 = [k1[0] + d * v * Math.cos(shinDeg * rad), k1[1] + v * Math.sin(shinDeg * rad)];
      a.knees[1] = k1;
      a.ankles[1] = an1;
      const pitch = f === 24 ? 18 : 8;
      const scale = a.size.foot * 0.93;
      const offX = (5.45 * scale * Math.cos(pitch * rad) - 7.2 * Math.sin(pitch * rad)) * d;
      const offY = 5.45 * scale * Math.sin(pitch * rad) + 7.2 * Math.cos(pitch * rad);
      setSoleClean(a, 1, [an1[0] + offX, Math.min(138.8, an1[1] + offY)], pitch, false);
      a.ankles[1] = an1;
      a.frontLeg = f === 25 ? 1 : 0;
    }
  }

  if (clean && f >= 27 && f <= 34) {
    const buck = phase(f, 26, 31);
    const dropY = 5.0 * bLeg * buck;
    const pitchFwd = 9.5 * buck;
    const bRearBall = b.soles[1](4, 2.3);
    const bFrontBall = b.soles[0](4, 2.3);
    const inBuckleX = f <= 29 ? d * 2.4 * phase(f, 26, 29) : 0;
    b.hip = [b.hip[0], b.hip[1] + dropY];
    b.head = [b.head[0] + d * 1.4 * buck, b.head[1] + dropY + 1.4 * buck];
    b.chin = [b.chin[0] + d * 1.4 * buck, b.chin[1] + dropY + 1.4 * buck];
    b.lean = (b.lean || 0) + pitchFwd;
    b.shoulders = b.shoulders.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.elbows = b.elbows.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.hands = b.hands.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.fists = b.fists.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.roots = b.roots.map(pt => [pt[0], pt[1] + dropY]);
    const oldBelt = b.belt;
    b.belt = (x, y) => { const v = oldBelt(x, y); return [v[0], v[1] + dropY]; };
    placeLeg(b, raw.poses[1], 1, [bRearBall[0], Math.min(140.5, bRearBall[1])], 0, true, 16);
    const frontGrounded = bFrontBall[1] >= 139.2 && f <= 29;
    placeLeg(b, raw.poses[1], 0, [bFrontBall[0] + inBuckleX, bFrontBall[1]], 0, frontGrounded, 20);
    if (!frontGrounded) {
      setSoleClean(b, 0, [bFrontBall[0] + inBuckleX, bFrontBall[1]], 6, false);
      b.ankles[0] = b.soles[0](-1.45, -4.9);
    }
    if (f >= 30) {
      const checkDrop = phase(f, 29, 34);
      setArmFlush(b, raw.poses[1], 0, mix(b.hands[0], plus(b.shoulders[0], bd * 5, 13), checkDrop * 0.78), plus(b.shoulders[0], -bd * 1, 16));
    }
  }

  if (clean && f >= 26 && f <= 30) {
    const wAim = f <= 29 ? 1.0 : 0.45;
    const upperShin = mix(b.knees[0], b.ankles[0], 0.36);
    const solved = solveShinTarget(a, a.roots[1], upperShin, 0.74);
    a.knees[1] = mix(a.knees[1], solved.knee, wAim);
    const targetAnkle = mix(a.ankles[1], solved.ankle, wAim);
    const pitch = f <= 27 ? 6 : f <= 29 ? 12 : 8;
    const rad = Math.PI / 180;
    const scale = a.size.foot * 0.93;
    const offX = (5.45 * scale * Math.cos(pitch * rad) - 7.2 * Math.sin(pitch * rad)) * d;
    const offY = 5.45 * scale * Math.sin(pitch * rad) + 7.2 * Math.cos(pitch * rad);
    setSoleClean(a, 1, [targetAnkle[0] + offX, Math.min(140.2, targetAnkle[1] + offY)], pitch, false);
    a.ankles[1] = targetAnkle;
    a.frontLeg = 1;
  }

  if (f >= 29 && f <= 33) {
    const sep = (f === 30 || f === 31) ? 5.5 : 3.5;
    const airArc = Math.sin(Math.PI * ((f - 28.5) / 5.5));
    const liftY = 5.5 * airArc;
    a.knees[1] = [a.knees[1][0] - d * sep * 0.7, a.knees[1][1] - liftY * 0.6];
    a.ankles[1] = [a.ankles[1][0] - d * sep, a.ankles[1][1] - liftY];
    fixAirborneFootNatural(a, 1, R, 12, 4, 20);
    const curBall = a.soles[1](4, 2.3);
    if (curBall[1] > 137.0) {
      const dropFix = curBall[1] - 137.0;
      setSoleClean(a, 1, [curBall[0], 137.0], 8, false);
      a.ankles[1] = a.soles[1](-1.45, -4.9);
      a.knees[1] = [a.knees[1][0], a.knees[1][1] - dropFix * 0.5];
    }
  }
  if (f < 30 && !guard) {
    idleDefGuard(b, raw.poses[1], R);
  }

  const kickBal = phase(f, 20, 26) * (1 - phase(f, 29, 34));
  const transLoad = phase(f, 30, 34);
  if (kickBal > 0.02) {
    a.lean = (a.lean || 0) - 9.5 * kickBal;
    a.hipYaw = (a.hipYaw || 0) - 0.16 * kickBal;
  }
  if (transLoad > 0.02) {
    a.lean = (a.lean || 0) + 4.5 * transLoad;
  }
  const tightGuard0 = plus(a.shoulders[0], d * 10.5 * a.size.arm, 4.5 * a.size.arm);
  const whipCounter0 = plus(a.shoulders[0], -d * 5.0 * a.size.arm, 11.5 * a.size.arm);
  const loadBack0 = plus(a.shoulders[0], d * 4.0 * a.size.arm, 7.5 * a.size.arm);
  const targetArm0 = transLoad > 0.02 ? mix(mix(tightGuard0, whipCounter0, kickBal * 0.85), loadBack0, transLoad) : mix(tightGuard0, whipCounter0, kickBal * 0.85);
  setArmAnatomical(a, raw.poses[0], 0, targetArm0, plus(a.shoulders[0], -d * 4, 15.5), R);
  const highCheck1 = plus(a.head, d * 14.5 * a.size.head, 2.5 * a.size.head);
  setArmAnatomical(a, raw.poses[0], 1, mix(highCheck1, plus(a.shoulders[1], d * 9.0 * a.size.arm, 5.0 * a.size.arm), transLoad * 0.6), plus(a.shoulders[1], d * 4, 14.5), R);

  if (f >= 18 && f <= 34) {
    a.expression = 'fierce';
    if (f >= 22) a.roar = 1;
  }
  if (clean && f >= 26 && f <= 34) { b.hurt = 1; b.expression = 'hurt'; }
  if (guard && f >= 23 && f <= 31) b.expression = 'fierce';
  ensureShortsSafe(a, raw.poses[0], 0, true, 18);
  ensureShortsSafe(a, raw.poses[0], 1, f < 17 || f >= 34, 18);
  enforcePairElbows(a, raw.poses[0], b, raw.poses[1], R);
  return { a, b, actor0: raw.poses[0], rival0: raw.poses[1] };
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (6 Bespoke Hwang In-su Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const HWANGINSU_SIGNATURE_DEFS = [
  {
    id: 'sig-hwang-calf-overhand',
    ownerId: 'hwanginsu',
    ownerKo: '황인수',
    ko: '[황인수] 카프킥 → 원펀맨 오버핸드 라이트!!',
    tier: 6,
    count: 96,
    description: '명현만전 3R TKO 핵심 승리 공식! 날카로운 아웃사이드 카프킥으로 상대 앞다리를 꺾어 가드를 내리게 만든 직후, 무끊김 딥 레벨드롭에서 높은 포물선을 그리는 원펀맨 오버핸드 라이트로 턱을 내리꽂는다.',
    beats: [b('calf', 26, 3, 1, 3), b('hook', 56, 4, 0, 6)],
    poses: [
      [0, '미들급 챔피언 대치'],
      [18, '무예고 카프킥 스위칭'],
      [26, '★1타 · 아웃사이드 카프킥!!'],
      [46, '딥 레벨드롭 오버핸드 장전'],
      [56, '★필살 · 고각 원펀맨 오버핸드!!'],
      [95, '킥복싱 가드 복귀'],
    ],
    afterimage: { windows: [[23, 29], [52, 61]], trails: [[3, '#7f1d1d', .24], [1, '#ef4444', .42], [1, '#fbbf24', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-hwang-one-punch-12',
    ownerId: 'hwanginsu',
    ownerKo: '황인수',
    ko: '[황인수] 원펀맨 1-2-3 폭격 (잽 → 크로스 → 왼손 체크훅!!)',
    tier: 6,
    count: 96,
    description: 'ROAD FC 미들급 챔피언의 정통 교대 3연타 콤보! 리드 왼손 잽으로 시야를 열어젖힌 뒤 오른손 정중선 크로스를 꽂고, 리로드 끊김 없이 곧바로 왼손 리드 체크훅으로 턱을 돌려버린다.',
    beats: [b('straight', 22, 2, 1, 2), b('straight', 42, 3, 0, 3), b('hook', 64, 4, 1, 6)],
    poses: [
      [0, '미들급 챔피언 대치'],
      [22, '★1타 · 리드 스냅 잽'],
      [42, '★2타 · 정중선 관통 크로스'],
      [55, '교대 왼손 체크훅 코일'],
      [64, '★3타 · 왼손 리드 체크훅!!'],
      [95, '킥복싱 가드 복귀'],
    ],
    afterimage: { windows: [[19, 25], [39, 46], [60, 69]], trails: [[3, '#7f1d1d', .24], [1, '#ef4444', .42], [1, '#fde047', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-hwang-slip-check-counter',
    ownerId: 'hwanginsu',
    ownerKo: '황인수',
    ko: '[황인수] 프리스타일 딥 슬립 → 왼손 리버·수직 어퍼!!',
    tier: 6,
    count: 98,
    description: '프리스타일 로우 페인트로 상대의 전진 잽을 끌어낸 뒤 펀치 아래로 깊게 아웃사이드 슬립! 왼손 리버 바디 훅으로 옆구리를 접고 곧바로 오른손 90° L자 수직 셔블 어퍼컷으로 턱을 뚫어 올린다.',
    beats: [b('feint', 14, 1, 0, 1), b('slip', 30, 1, 0, 1), b('body', 44, 3, 1, 3), b('upper', 62, 4, 0, 5)],
    poses: [
      [0, '미들급 챔피언 대치'],
      [14, '프리스타일 로우 페인트'],
      [30, '★상대 잽 아래 딥 슬립!'],
      [44, '★1타 · 왼손 카운터 리버 훅'],
      [56, '90° 오른손 어퍼 딥 코일'],
      [62, '★필살 · 턱 관통 수직 어퍼컷!!'],
      [97, '킥복싱 가드 복귀'],
    ],
    afterimage: { windows: [[26, 33], [59, 66]], trails: [[3, '#7f1d1d', .22], [1, '#fbbf24', .40], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-hwang-low-high-kick',
    ownerId: 'hwanginsu',
    ownerKo: '황인수',
    ko: '[황인수] 하이-로우 트랩 (카프킥 → 리얼 헤드 하이킥!!)',
    tier: 6,
    count: 98,
    description: '킥복싱 챔피언의 상하단 레벨 체인지! 날카로운 카프킥으로 가드를 하단으로 끌어내린 직후, 골반-상체 동기 후경 체임버에서 실제 턱·관자놀이 높이까지 채찍처럼 올려 차는 헤드 하이킥으로 피니시한다.',
    beats: [b('calf', 26, 3, 1, 3), b('high', 56, 4, 0, 6)],
    poses: [
      [0, '미들급 챔피언 대치'],
      [26, '★1타 · 하단 카프킥 셋업'],
      [41, '무끊김 스위치 리셋'],
      [50, '골반 동기 하이 체임버'],
      [56, '★필살 · 관자놀이 헤드 하이킥!!'],
      [97, '킥복싱 가드 복귀'],
    ],
    afterimage: { windows: [[23, 29], [52, 61]], trails: [[3, '#7f1d1d', .24], [1, '#ef4444', .44], [1, '#fbbf24', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-hwang-sprawl-gnp-slam',
    ownerId: 'hwanginsu',
    ownerKo: '황인수',
    ko: '[황인수] 챔피언 더블레그 슬램 → 풀마운트 2연 파운딩!!',
    tier: 6,
    count: 147,
    description: '폭발적 레벨 체인지 더블레그로 92kg 파워 리프트 후 매트에 꽂아 넣고, 역재생 없는 100% 정방향 풀마운트에서 4oz 글러브 2연속 원펀치 파운딩으로 경기를 끝낸다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 5), b('pound', 136, 4, 0, 6)],
    poses: [
      [0, '미들급 챔피언 압박 진입'],
      [25, '★레벨체인지 더블레그 포획'],
      [46, '★92kg 하이-크로치 수직 리프트'],
      [73, '★옥타곤 매트 파쇄 슬램!!'],
      [103, '★풀마운트 1타 파운딩!!'],
      [136, '★풀마운트 2타 피니시 파운딩!!'],
    ],
    afterimage: { windows: [[44, 76], [100, 108], [133, 141]], trails: [[3, '#7f1d1d', .24], [1, '#fbbf24', .42]], both: true },
    slamFrames: [73, 103, 136],
  },
  {
    id: 'sig-hwang-teep-blitz-hook',
    ownerId: 'hwanginsu',
    ownerKo: '황인수',
    ko: '[황인수] 명치 프론트 팁킥 → 돌파 원펀치 훅!!',
    tier: 6,
    count: 96,
    description: '무끊김 체임버에서 2프레임 폭발로 꽂히는 정중선 프론트 팁킥으로 명치를 꿰뚫어 호흡을 무너뜨린 직후, 자연스러운 전진 착지와 함께 원펀치 라이트 훅으로 턱을 강타한다.',
    beats: [b('front', 28, 3, 0, 4), b('hook', 56, 4, 0, 6)],
    poses: [
      [0, '미들급 챔피언 대치'],
      [21, '동기 후경 프론트 체임버'],
      [28, '★1타 · 명치 관통 프론트 팁킥!!'],
      [38, '부드러운 전진 착지 · 딥 코일'],
      [56, '★필살 · 돌파 원펀치 훅!!'],
      [95, '킥복싱 가드 복귀'],
    ],
    afterimage: { windows: [[24, 32], [52, 61]], trails: [[3, '#7f1d1d', .24], [1, '#ef4444', .44], [1, '#fbbf24', .36]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// H1. sig-hwang-calf-overhand (96F · calf@26, overhand hook@56)
//     Canonical calf-kick -> 4F `blendPosesClean` handoff (ZERO F34->35 pop!)
//     -> Deep level-drop + HIGH-ARC looping 12-to-4 Overhand Right!
// ═════════════════════════════════════════════════════════════════════════════
function sigHwangCalfOverhand(data, looks, f, beat, response, R) {
  const {
    rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus,
  } = R;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  if (f <= 34) {
    const p1 = sampleHwangCalfPhase(data, looks, f, response, R);
    const { a, b } = p1;
    const d = a.d || 1;
    const point = mix(a.knees[1], a.ankles[1], 0.74);
    const trail = f >= 23 && f <= 29 ? [[a.hip[0] + d * 8, 134], [a.hip[0] + d * 22, 130], point.slice()] : [];
    const defenderFlash = clean ? (f === 26 ? 0.72 : f === 27 ? 0.34 : 0) : 0;
    const hitstopJitter = clean && (f >= 27 && f <= 29) ? (f % 2 ? 1.8 : -1.5) : 0;
    const defenderSquash = clean && f === 26 ? { sx: 0.91, sy: 1.09 } : null;
    return {
      poses: [a, b], point, trail, impactFrame: null, hitstopJitter, defenderSquash,
      defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
    };
  }

  const p0Raw = sampleStrike(data, looks, HWANG_CALF_PROTO, 0, HWANG_CALF_PROTO.beats[0], { response });
  const a0 = p0Raw.poses[0], b0 = p0Raw.poses[1];
  const p34 = sampleHwangCalfPhase(data, looks, 34, response, R);
  const a34 = p34.a, b34 = p34.b;
  const d = a0.d || 1;
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 80, R);

  const a0LeadX = a0.soles[0](4, 2.3)[0], a0RearX = a0.soles[1](4, 2.3)[0];
  const a34LeadX = a34.soles[0](4, 2.3)[0], a34RearX = a34.soles[1](4, 2.3)[0];
  const b0LeadX = b0.soles[0](4, 2.3)[0], b0RearX = b0.soles[1](4, 2.3)[0];
  const b34LeadX = b34.soles[0](4, 2.3)[0], b34RearX = b34.soles[1](4, 2.3)[0];

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const a34Dx = (a34.hip[0] - a0.hip[0]) * d;
  const geom2 = solveStrikeGeometry(a0, b0, 0, 4.5, 0.90, clean, guard, R, a34Dx + 10, 16);
  const step2 = Math.round(Math.max(a34Dx + 12, baseGap - 45 * aLeg + Math.max(0, geom2.aStepClose * 0.25)));

  const carryHurt = clean ? (1 - phase(f, 34, 56)) : 0;
  const h2 = clean ? (f < 56 ? 0 : f === 56 ? 0.42 : f <= 64 ? 1.0 : pulse(f, 55, 64, 80)) : 0;
  const bEv = evade ? phase(f, 40, 49) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? pulse(f, 55, 60, 74) : 0;

  const b34Dx = (b34.hip[0] - b0.hip[0]) * d;
  const bDuck = (clean || guard) ? geom2.bDuckHipY * 0.45 * phase(f, 35, 48) * (1 - phase(f, 66, 78)) : 0;
  const bX = b0.hip[0] + d * (clean
    ? (b34Dx + 27 * whipEase(phase(f, 57, 68))) * (1 - ease(phase(f, 73, 84)))
    : evade ? (b34Dx * (1 - ease(phase(f, 40, 49))) + 28 * bEv) : (b34Dx * (1 - ease(phase(f, 70, 81))) + 8 * bGp));
  const bY = b0.hip[1] + bDuck + (clean
    ? (4.2 * carryHurt + 6.8 * pulse(f, 57, 64, 76) + settleSpring(f, 68, 2.2))
    : guard ? 3.5 * bGp : 0) * bLeg;
  const bLean = clean ? (9.0 * carryHurt - 30 * h2) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (5 * carryHurt - 28 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 3.4 * h2, -1.9 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [[57, 68, b34LeadX + d * 27, 3.4], [73, 83, b0LeadX, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [[59, 70, b34RearX + d * 27, 3.4], [75, 84, b0RearX, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [[40, 49, b0LeadX + d * 28, 3.6], [70, 81, b0LeadX, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [[42, 51, b0RearX + d * 28, 3.6], [72, 83, b0RearX, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [[55, 63, b0LeadX + d * 9, 3.2], [70, 81, b0LeadX, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [[57, 65, b0RearX + d * 9, 3.2], [72, 83, b0RearX, 3.2]], f, R));
  }

  if (guard && f <= 74) {
    const gw = pulse(f, 38, 56, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f <= 79) {
    const outT = ease(phase(f, 70, 79));
    if (f < 56) {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 5, 12), plus(b.shoulders[0], d * 3, 16), plus(b.shoulders[1], -d * 10, 8), plus(b.shoulders[1], d * 4, 15), 0, R);
      b.hurt = 1; b.expression = 'hurt';
    } else {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Smooth level-drop overhand coil (F35..50) -> HIGH-ARCING 12-to-4 Overhand Bomb (F51..56) -> Diagonal Follow-through!
  const ovCoil = coilEase(phase(f, 35, 50)) * (1 - phase(f, 51, 56));
  const ovHit = whipEase(phase(f, 51, 56)) * (1 - ease(phase(f, 65, 76)));
  const ovFollow = whipEase(phase(f, 57, 63)) * (1 - ease(phase(f, 65, 75)));
  const ret = ease(phase(f, 72, 82));

  const stepProg = whipEase(phase(f, 39, 53));
  const aX = a0.hip[0] + d * (a34Dx * (1 - stepProg) + step2 * stepProg + 6 * ovHit) * (1 - ret);
  const aY = a0.hip[1] + (14.5 * ovCoil + 6.5 * ovHit) * aLeg;
  const aLean = -18 * ovCoil + 28 * ovHit;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.36 });
  if (f >= 35 && f <= 68) a.hipYaw = 0.46 * ovCoil - 0.54 * ovHit;

  applyWalkLeg(a, a0, 0, dashFoot(a34LeadX, [[39, 52, a0LeadX + d * step2, 3.8], [72, 81, a0LeadX, 3.8]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(a34RearX, [[41, 54, a0RearX + d * (step2 - 6), 3.8], [73, 82, a0RearX, 3.8]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  // Distinct High-Arcing 12-to-4 Overhand Right (loops HIGH OVER guard apex `-24px` and crashes down into jaw!)
  const ovCoilPt = [a.shoulders[0][0] - d * 16, a.shoulders[0][1] + 9];
  const ovY = Math.max(a.shoulders[0][1] - 4.0, a.head[1] + 2.0, clean ? b.chin[1] - 2.5 : a.head[1] + 4.5);
  const ovT = clean ? [b.head[0] + d * 3.0, ovY] : guard ? [b.fists[0][0] - d * 2, ovY] : [a.head[0] + d * 30, ovY];
  const ovFollowT = [a.shoulders[0][0] + d * 15, ovY + 15];

  if (f <= 76) {
    const basePt = f < 51
      ? swingArc(g0F, ovCoilPt, ovCoil, 12)
      : f > 65
        ? mix(g0F, ovFollowT, ovHit)
        : swingArc(ovCoilPt, ovT, ovHit, -24);
    const finalPt = (f >= 57 && f <= 65) ? mix(basePt, ovFollowT, ovFollow) : basePt;
    applySigPunch(a, a0, 0, finalPt, plus(a.shoulders[0], -d * 8, 13), {
      stretch: clean && (f === 56 || f === 57) ? (f === 56 ? 0.24 : 0.11) : 0,
      gloveLen: clean && (f === 56 || f === 57) ? (f === 56 ? 1.54 : 1.26) : 1,
      gloveWid: clean && (f === 56 || f === 57) ? (f === 56 ? 1.34 : 1.15) : 1,
      drive: ovHit,
      sakuga: clean && (f === 56 || f === 57),
    }, R);
    a.handGrip = [0, 0];
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 8), Math.max(ovCoil, ovHit)), plus(a.shoulders[1], -d * 5, 15), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // 4-frame seamless handoff from F34 `sampleHwangCalfPhase` -> Phase 2 (0px seam pop!)
  if (f <= 38) {
    const ht = ease(phase(f, 34, 38));
    a = blendPosesClean(a34, a, ht, a0);
    b = blendPosesClean(b34, b, ht, b0);
  }

  if (f <= 68) { a.expression = 'fierce'; a.roar = 1; } else { a.expression = 0; }
  if (f >= 80) {
    const aIdleShift = shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0);
    const bIdleShift = shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0);
    a = blendToIdle(a, aIdleShift, phase(f, 80, 95));
    b = blendToIdle(b, bIdleShift, phase(f, 80, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const trail = f >= 51 && f <= 60 ? [ovCoilPt, plus(a.head, d * 10, -10), point] : [];
  const impactFrame = clean && (f === 56 || f === 57)
    ? { phase: f - 56, ink: '#140c10', accent: f === 56 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = clean ? (f === 56 ? 0.92 : f === 57 ? 0.45 : 0) : 0;
  const hitstopJitter = clean && (f >= 57 && f <= 61) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && f === 56 ? { sx: 0.86, sy: 1.14 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// H2. sig-hwang-one-punch-12 (96F · straight@22 [j=1], straight@42 [j=0], hook@64 [j=0])
//     Zero F49->50 arm snap: Cross flows continuously through guard-retract into wide low-hip hook coil!
// ═════════════════════════════════════════════════════════════════════════════
function sigHwangOnePunch12(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geom3 = solveStrikeGeometry(a0, b0, 0, 4.5, 0.90, clean, guard, R, 8, 15);
  const step1 = Math.round(Math.max(24, baseGap - 54 * aLeg));
  const step2 = Math.round(Math.max(33, baseGap - 46 * aLeg));
  const step3 = Math.round(Math.max(39, baseGap - 42 * aLeg + Math.max(0, geom3.aStepClose * 0.25)));

  const h1 = clean ? (f < 22 ? 0 : f === 22 ? 0.55 : f <= 29 ? 1.0 : pulse(f, 21, 29, 43)) : 0;
  const h2 = clean ? (f < 42 ? 0 : f === 42 ? 0.55 : f <= 50 ? 1.0 : pulse(f, 41, 50, 64)) : 0;
  const h3 = clean ? (f < 64 ? 0 : f === 64 ? 0.38 : f <= 71 ? 1.0 : pulse(f, 63, 71, 82)) : 0;
  const bEv = evade ? phase(f, 34, 43) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? (pulse(f, 22, 26, 33) * 0.5 + pulse(f, 42, 46, 54) * 0.7 + pulse(f, 64, 69, 78)) : 0;

  const bDuck = (clean || guard) ? geom3.bDuckHipY * 0.50 * phase(f, 10, 22) * (1 - phase(f, 72, 83)) : 0;
  const bX = b0.hip[0] + d * (clean
    ? (5 * whipEase(phase(f, 23, 30)) + 8 * whipEase(phase(f, 43, 51)) + 26 * whipEase(phase(f, 65, 74))) * (1 - ease(phase(f, 75, 84)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + bDuck + (clean
    ? (3.2 * h1 + 5.0 * h2 + 6.5 * pulse(f, 65, 72, 80) + settleSpring(f, 74, 2.1))
    : guard ? 3.5 * bGp : 0) * bLeg;
  const bLean = clean ? (-14 * h1 - 20 * h2 - 30 * h3) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-18 * h1 - 22 * h2 - 28 * h3) : 0 });
  if (clean && Math.max(h1, h2, h3) > 0.35) snapHead(b, 3.0 * Math.max(h1 * 0.5, h2 * 0.7, h3), -1.7 * Math.max(h1 * 0.4, h2 * 0.7, h3));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[23, 30, bf0 + d * 5, 2.8], [43, 51, bf0 + d * 13, 3.0], [65, 74, bf0 + d * 38, 3.4], [75, 83, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[25, 32, bf1 + d * 5, 2.8], [45, 53, bf1 + d * 13, 3.0], [67, 76, bf1 + d * 38, 3.4], [76, 84, bf1, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 28, 3.6], [70, 81, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 28, 3.6], [72, 83, bf1, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[42, 50, bf0 + d * 5, 3.0], [64, 72, bf0 + d * 9, 3.2], [74, 83, bf0, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[44, 52, bf1 + d * 5, 3.0], [66, 74, bf1 + d * 9, 3.2], [76, 84, bf1, 3.2]], f, R));
  }

  if (guard && f >= 16 && f <= 78) {
    const gw = pulse(f, 16, 24, 78);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 22 && f <= 82) {
    const outT = ease(phase(f, 73, 82));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Smooth continuous timing: Beat 2 cross finishes retracting cleanly by F50 BEFORE Beat 3 coil begins at F50!
  const p1 = whipEase(phase(f, 17, 22)) * (1 - ease(phase(f, 25, 33)));
  const p2 = whipEase(phase(f, 37, 42)) * (1 - ease(phase(f, 45, 50)));
  const hkCoil = coilEase(phase(f, 50, 58)) * (1 - phase(f, 59, 64));
  const p3 = whipEase(phase(f, 59, 64)) * (1 - ease(phase(f, 72, 81)));
  const hkFollow = whipEase(phase(f, 65, 70)) * (1 - ease(phase(f, 72, 79)));
  const ret = ease(phase(f, 74, 83));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 16))
    + (step2 - step1) * whipEase(phase(f, 29, 39))
    + (step3 - step2) * whipEase(phase(f, 53, 62))
    + 4 * p3
  ) * (1 - ret);
  const aY = a0.hip[1] + (3.0 * p1 + 4.5 * p2 + 8.0 * hkCoil + 3.5 * p3) * aLeg;
  const aLean = 11 * p1 + 16 * p2 + 6 * hkCoil - 10 * p3;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.36 });
  if (f >= 17 && f <= 30) a.hipYaw = -0.22 * p1;
  if (f >= 36 && f <= 49) a.hipYaw = -0.36 * p2;
  if (f >= 50 && f <= 74) a.hipYaw = -0.44 * hkCoil + 0.50 * p3;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 15, af0 + d * step1, 3.0], [29, 38, af0 + d * step2, 2.8], [53, 62, af0 + d * (step3 + 2), 3.0], [74, 82, af0, 3.2]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 18, af1 + d * (step1 - 4), 3.0], [31, 40, af1 + d * (step2 - 5), 2.8], [55, 63, af1 + d * (step3 - 6), 3.0], [75, 83, af1, 3.2]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 11, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const jabY = Math.max(a.shoulders[1][1] - 2.5, a.head[1] + 2.5, clean ? b.chin[1] - 3.0 : a.head[1] + 4.0);
  const jabT = clean ? [b.head[0] + d * 1.5, jabY] : guard ? [b.fists[0][0] - d * 2, jabY] : [a.head[0] + d * 28, jabY];

  const crossY = Math.max(a.shoulders[0][1] - 2.5, a.head[1] + 2.5, clean ? b.chin[1] - 2.5 : a.head[1] + 4.5);
  const crossT = clean ? [b.head[0] + d * 2.5, crossY] : guard ? [b.fists[0][0] - d * 2, crossY] : [a.head[0] + d * 30, crossY];

  // TRUE ALTERNATING LEFT LEAD CHECK HOOK (`j = 1`, `frontArm = 1`!) — ZERO double-right reload, 100% distinct from H1/H6!
  const hkCoilPt = [a.shoulders[1][0] - d * 12, a.shoulders[1][1] + 10];
  const hkY = Math.max(a.shoulders[1][1] - 3.0, a.head[1] + 2.5, clean ? b.chin[1] - 2.0 : a.head[1] + 4.5);
  const hkT = clean ? [b.head[0] + d * 3.0, hkY] : guard ? [b.fists[0][0] - d * 2, hkY] : [a.head[0] + d * 30, hkY];
  const hkFollowT = [a.shoulders[1][0] + d * 17, hkY + 8];

  // Independent continuous L/R arms across all 3 alternating beats: Left Jab (j=1) -> Right Cross (j=0) -> Left Check Hook (j=1)
  if (f >= 34 && f <= 52) {
    applySigPunch(a, a0, 0, mix(g0F, crossT, p2), plus(a.shoulders[0], -d * 7, 14), {
      stretch: clean && (f === 42 || f === 43) ? (f === 42 ? 0.20 : 0.10) : 0,
      gloveLen: clean && (f === 42 || f === 43) ? (f === 42 ? 1.44 : 1.22) : 1,
      drive: p2, sakuga: clean && (f === 42 || f === 43),
    }, R);
  } else {
    const tightRightGuard = mix(g0W, plus(a.shoulders[0], d * 10, -1), Math.max(p1 * 0.4, hkCoil * 0.5, p3 * 0.6));
    setArmAnatomical(a, a0, 0, tightRightGuard, g0P, R);
  }

  if (f >= 14 && f <= 33) {
    applySigPunch(a, a0, 1, mix(g1F, jabT, p1), plus(a.shoulders[1], -d * 6, 15), {
      stretch: clean && f === 22 ? 0.16 : 0, gloveLen: clean && f === 22 ? 1.38 : 1, drive: p1, sakuga: clean && f === 22,
    }, R);
  } else if (f >= 50 && f <= 81) {
    const baseHPt = f < 59 ? swingArc(g1F, hkCoilPt, hkCoil, 10) : f > 72 ? mix(g1F, hkFollowT, p3) : mix(hkCoilPt, hkT, p3);
    const hPt = (f >= 65 && f <= 72) ? mix(baseHPt, hkFollowT, hkFollow) : baseHPt;
    applySigPunch(a, a0, 1, hPt, plus(a.shoulders[1], -d * 8, 15), {
      stretch: clean && (f === 64 || f === 65) ? (f === 64 ? 0.24 : 0.12) : 0,
      gloveLen: clean && (f === 64 || f === 65) ? (f === 64 ? 1.56 : 1.28) : 1,
      gloveWid: clean && (f === 64 || f === 65) ? (f === 64 ? 1.34 : 1.16) : 1,
      drive: p3, sakuga: clean && (f === 64 || f === 65),
    }, R);
  } else {
    const leadPull = phase(f, 34, 42) * (1 - phase(f, 45, 50));
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 5, 7), leadPull), g1P, R);
  }

  if (f >= 19 && f <= 72) { a.expression = 'fierce'; a.roar = 1; } else { a.expression = 0; }
  if (f >= 82) {
    a = blendToIdle(a, aIdle, phase(f, 82, 95));
    b = blendToIdle(b, bIdle, phase(f, 82, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'hook' && f >= 60 && f <= 68
    ? [hkCoilPt, plus(a.head, d * 14, 5), point]
    : beat.frame === 42 && f >= 38 && f <= 45 ? [g0F, point] : [];
  let impactFrame = null;
  if (clean && (f === 42 || f === 43)) impactFrame = { phase: f - 42, ink: '#140c10', accent: f === 42 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.05 };
  if (clean && (f === 64 || f === 65)) impactFrame = { phase: f - 64, ink: '#140c10', accent: f === 64 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.12 };
  const defenderFlash = clean ? (
    f === 22 ? 0.56 : f === 23 ? 0.24 :
    f === 42 ? 0.78 : f === 43 ? 0.36 :
    f === 64 ? 0.92 : f === 65 ? 0.45 : 0
  ) : 0;
  const hitstopJitter = clean && ((f >= 23 && f <= 24) || (f >= 43 && f <= 45) || (f >= 65 && f <= 69)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 22 || f === 42 || f === 64) ? { sx: 0.87, sy: 1.13 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// H3. sig-hwang-slip-check-counter (98F · feint@14, slip@30, body@44 [left j=1], upper@62 [right j=0])
//     Distinct Freestyle Rhythm: Low Lead Feint -> Outside Deep Slip -> Left Liver Hook (j=1)
//     -> Explosive Right 90° L-Shovel Uppercut (j=0)! (Alternating left-right torque, 0 seam pop!)
// ═════════════════════════════════════════════════════════════════════════════
function sigHwangSlipCheckCounter(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geomU = solveStrikeGeometry(a0, b0, 0, 4.0, 0.88, clean, guard, R, 8, 10);
  const step1 = Math.round(Math.max(12, baseGap - 66 * aLeg));
  const step2 = Math.round(Math.max(24, baseGap - 55 * aLeg + Math.max(0, geomU.aStepClose * 0.16)));

  const bJab = whipEase(phase(f, 20, 29)) * (1 - ease(phase(f, 32, 40)));
  const h1 = clean ? (f < 43 ? 0 : f === 43 ? 0.55 : f <= 54 ? 1.0 : pulse(f, 43, 54, 61)) : 0;
  const h2 = clean ? (f < 62 ? 0 : f === 62 ? 0.65 : f <= 70 ? 1.0 : pulse(f, 61, 70, 84)) : 0;
  const bEv = evade ? phase(f, 36, 44) * (1 - phase(f, 72, 84)) : 0;
  const bGp = guard ? (pulse(f, 44, 48, 55) * 0.65 + pulse(f, 62, 67, 78)) : 0;

  const bStepIn = -4 * whipEase(phase(f, 18, 28)) * (1 - ease(phase(f, 36, 43)));
  const bDuck = (clean || guard) ? geomU.bDuckHipY * 0.42 * phase(f, 40, 56) * (1 - phase(f, 70, 82)) : 0;
  const bX = b0.hip[0] + d * (
    bStepIn + (clean
      ? (12 * whipEase(phase(f, 44, 52)) + 22 * whipEase(phase(f, 63, 74))) * (1 - ease(phase(f, 75, 85)))
      : evade ? 26 * bEv : 8 * bGp)
  );
  const bY = b0.hip[1] + bDuck + (4.0 * bJab + (clean ? (7.5 * h1 - 4.0 * h2 + 4.0 * pulse(f, 65, 72, 81) + settleSpring(f, 74, 1.8)) : guard ? 3.5 * bGp : 0)) * bLeg;
  const bLean = 14 * bJab + (clean ? (20 * h1 - 26 * h2) : evade ? -14 * bEv : -6 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * h1 - 26 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 2.8 * h2, -1.6 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.6], [44, 52, bf0 + d * 12, 2.8], [63, 73, bf0 + d * 34, 2.8], [75, 84, bf0, 2.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.6], [46, 54, bf1 + d * 12, 2.8], [65, 75, bf1 + d * 34, 2.8], [77, 86, bf1, 2.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.6], [36, 44, bf0 + d * 24, 2.8], [72, 83, bf0, 2.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.6], [38, 46, bf1 + d * 24, 2.8], [74, 85, bf1, 2.8]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.6], [44, 52, bf0 + d * 4, 2.6], [62, 70, bf0 + d * 8, 2.6], [74, 84, bf0, 2.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.6], [46, 54, bf1 + d * 4, 2.6], [64, 72, bf1 + d * 8, 2.6], [76, 86, bf1, 2.6]], f, R));
  }

  const feintW = pulse(f, 8, 14, 22);
  const slipW = whipEase(phase(f, 22, 29)) * (1 - ease(phase(f, 33, 39)));
  const p1 = whipEase(phase(f, 39, 44)) * (1 - ease(phase(f, 47, 52)));
  const uCoil = coilEase(phase(f, 48, 56)) * (1 - phase(f, 57, 62));
  const p2 = whipEase(phase(f, 57, 62)) * (1 - ease(phase(f, 68, 79)));
  const ret = ease(phase(f, 74, 84));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 15))
    + (step2 - step1) * whipEase(phase(f, 33, 42))
    + 22 * whipEase(phase(f, 55, 62))
  ) * (1 - ret);
  const aY = a0.hip[1] + (3.5 * feintW + 17.5 * slipW + 9.0 * p1 + 11.5 * uCoil - 4.5 * p2) * aLeg;
  const aLean = 8 * feintW + 25 * slipW + 14 * p1 + 13 * uCoil - 11 * p2;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: slipW > 0.2 ? -10 * slipW : -aLean * 0.32 });
  if (f >= 23 && f <= 37) a.hipYaw = -0.26 * slipW;
  if (f >= 40 && f <= 50) a.hipYaw = 0.32 * p1;
  if (f >= 51 && f <= 71) a.hipYaw = 0.26 * uCoil - 0.44 * p2;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + d * step1, 2.8], [33, 42, af0 + d * step2, 2.8], [55, 62, af0 + d * (step2 + 21), 3.6], [74, 83, af0, 3.6]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (step1 - 4), 2.8], [35, 44, af1 + d * (step2 - 5), 2.8], [56, 63, af1 + d * (step2 + 15), 3.6], [75, 84, af1, 3.6]], f, R));

  if (bJab > 0.04) {
    idleDefGuard(b, b0, R);
    const jabT = [a.head[0] - d * 4, Math.min(b.shoulders[0][1] - 4, a.head[1] - 18)];
    const gStart = exactGuardFist(b, b0, 0, plus(b.shoulders[0], -d * 10, 5), plus(b.shoulders[0], d * 4, 15), R);
    applySigPunch(b, b0, 0, mix(gStart, jabT, bJab), plus(b.shoulders[0], d * 6, 14), {
      stretch: 0.12 * bJab, gloveLen: 1 + 0.18 * bJab, drive: bJab, sakuga: false,
    }, R);
    b.expression = bJab > 0.4 ? 'fierce' : 0;
  } else if (guard && f >= 39 && f <= 78) {
    const gw = pulse(f, 39, 45, 78);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 43 && f <= 83) {
    const outT = ease(phase(f, 74, 83));
    if (f < 62) {
      blendDefArmsToIdle(b, b0, plus(b.hip, -d * 8, -8), plus(b.shoulders[0], d * 6, 15), plus(b.hip, -d * 5, -7), plus(b.shoulders[1], d * 8, 15), 0, R);
      b.hurt = 1; b.expression = f <= 53 ? 'hurt' : 0;
    } else {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -5), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 4), plus(b.shoulders[1], d * 6, 15), outT, R);
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const bodyY = Math.max(a.shoulders[1][1] + 5.0, clean ? b.hip[1] - 11.0 : a.shoulders[1][1] + 8.0);
  const bodyT = clean ? [b.hip[0] - d * 1.5, bodyY] : guard ? [b.fists[1][0] - d * 2, bodyY] : [a.hip[0] + d * 30, bodyY];
  const uCoilPt = [a.shoulders[0][0] + d * 1.0, a.shoulders[0][1] + 15];
  const upperY = Math.max(a.shoulders[0][1] - 20.0, clean ? b.chin[1] - 3.0 : a.head[1] - 6.0);
  const upperT = clean ? [b.head[0] + d * 1.5, upperY] : guard ? [b.fists[0][0] - d * 2, b.chin[1] + 1] : [a.head[0] + d * 20, a.head[1] - 8];

  // Independent continuous left/right arm evaluation -> ZERO arm seam switches!
  // Left Arm (j=1): Low Feint (F8..22) -> Counter Left Liver Hook (F38..52) -> Guard Pull
  if (f >= 8 && f <= 22) {
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 14, 3), feintW), g1P, R);
  } else if (f >= 38 && f <= 52) {
    applySigPunch(a, a0, 1, mix(g1F, bodyT, p1), plus(a.shoulders[1], -d * 7, 16), {
      stretch: clean && f === 44 ? 0.14 : 0, gloveLen: clean && f === 44 ? 1.36 : 1, drive: p1, sakuga: clean && f === 44,
    }, R);
  } else {
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], -d * 2, 8), p2), g1P, R);
  }

  // Right Arm (j=0): Guard -> Smooth Deep L-Coil (F48..56) -> 90° Vertical Shovel Uppercut (F57..79)
  if (f >= 8 && f <= 22) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 13, 8), feintW), g0P, R);
  } else if (f >= 48 && f <= 79) {
    const uPt = f < 57 ? mix(g0F, uCoilPt, uCoil) : f > 68 ? mix(g0F, upperT, p2) : mix(uCoilPt, upperT, p2);
    const uPole = mix(plus(a.shoulders[0], -d * 6, 16), plus(a.shoulders[0], d * 7, 21), phase(f, 55, 60));
    applySigPunch(a, a0, 0, uPt, uPole, {
      stretch: clean && (f === 62 || f === 63) ? (f === 62 ? 0.16 : 0.08) : 0,
      gloveLen: clean && (f === 62 || f === 63) ? (f === 62 ? 1.46 : 1.24) : 1,
      gloveWid: clean && (f === 62 || f === 63) ? (f === 62 ? 1.28 : 1.14) : 1,
      drive: p2, sakuga: clean && (f === 62 || f === 63),
    }, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  if (f >= 41 && f <= 70) { a.expression = 'fierce'; a.roar = 1; } else { a.expression = 0; }
  if (f >= 84) {
    a = blendToIdle(a, aIdle, phase(f, 84, 97));
    b = blendToIdle(b, bIdle, phase(f, 84, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'body' ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'upper' && f >= 58 && f <= 66
    ? [uCoilPt, plus(a.hip, d * 18, -2), point]
    : beat.kind === 'body' && f >= 41 && f <= 47 ? [plus(a.shoulders[1], d * 4, 10), point] : [];
  const impactFrame = clean && (f === 62 || f === 63)
    ? { phase: f - 62, ink: '#140c10', accent: f === 62 ? '#fbbf24' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.46 } : null;
  const defenderFlash = clean ? (f === 44 ? 0.65 : f === 45 ? 0.28 : f === 62 ? 0.88 : f === 63 ? 0.44 : 0) : 0;
  const hitstopJitter = clean && ((f >= 45 && f <= 46) || (f >= 63 && f <= 67)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 44 || f === 62) ? (f === 44 ? { sx: 0.90, sy: 1.10 } : { sx: 0.87, sy: 1.13 }) : null;
  const layers = bJab > 0.20 ? [[1, 63 ^ P.nearArm], [0, 63], [1, P.nearArm]] : [[1, 63], [0, 63]];
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers,
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// H4. sig-hwang-low-high-kick (98F · calf@26, high@56)
//     4F Blended Calf Handoff -> Synchronized-Pelvis Chamber -> TRUE HEAD-HEIGHT High Kick
//     (ZERO `ensureShortsSafe` leg drop, ZERO early freeze, ZERO 50px landing teleport!)
// ═════════════════════════════════════════════════════════════════════════════
function sigHwangLowHighKick(data, looks, f, beat, response, R) {
  const {
    rigBody, shiftPose, applyWalkLeg, placeLeg, ensureShortsSafe, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus,
  } = R;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  if (f <= 34) {
    const p1 = sampleHwangCalfPhase(data, looks, f, response, R);
    const { a, b } = p1;
    const d = a.d || 1;
    const point = mix(a.knees[1], a.ankles[1], 0.74);
    const trail = f >= 23 && f <= 29 ? [[a.hip[0] + d * 8, 134], [a.hip[0] + d * 22, 130], point.slice()] : [];
    const defenderFlash = clean ? (f === 26 ? 0.70 : f === 27 ? 0.32 : 0) : 0;
    const hitstopJitter = clean && (f >= 27 && f <= 29) ? (f % 2 ? 1.8 : -1.5) : 0;
    const defenderSquash = clean && f === 26 ? { sx: 0.91, sy: 1.09 } : null;
    return {
      poses: [a, b], point, trail, impactFrame: null, hitstopJitter, defenderSquash,
      defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
    };
  }

  const p0Raw = sampleStrike(data, looks, HWANG_CALF_PROTO, 0, HWANG_CALF_PROTO.beats[0], { response });
  const a0 = p0Raw.poses[0], b0 = p0Raw.poses[1];
  const p34 = sampleHwangCalfPhase(data, looks, 34, response, R);
  const a34 = p34.a, b34 = p34.b;
  const d = a0.d || 1;
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const a0LeadX = a0.soles[0](4, 2.3)[0], a0RearX = a0.soles[1](4, 2.3)[0];
  const a34LeadX = a34.soles[0](4, 2.3)[0], a34RearX = a34.soles[1](4, 2.3)[0];
  const b0LeadX = b0.soles[0](4, 2.3)[0], b0RearX = b0.soles[1](4, 2.3)[0];
  const b34LeadX = b34.soles[0](4, 2.3)[0], b34RearX = b34.soles[1](4, 2.3)[0];

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const a34Dx = (a34.hip[0] - a0.hip[0]) * d;
  const b34Dx = (b34.hip[0] - b0.hip[0]) * d;
  const stepKick = Math.round(Math.max(a34Dx + 7, baseGap - 48 * aLeg));

  const carryHurt = clean ? (1 - phase(f, 34, 56)) : 0;
  const h2 = clean ? (f < 56 ? 0 : f === 56 ? 0.36 : f <= 63 ? 1.0 : pulse(f, 55, 63, 79)) : 0;
  const bEv = evade ? phase(f, 40, 49) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? pulse(f, 55, 60, 74) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (b34Dx + 28 * whipEase(phase(f, 57, 68))) * (1 - ease(phase(f, 73, 84)))
    : evade ? (b34Dx * (1 - ease(phase(f, 40, 49))) + 28 * bEv) : (b34Dx * (1 - ease(phase(f, 70, 81))) + 9 * bGp));
  const bY = b0.hip[1] + (clean
    ? (4.2 * carryHurt + 6.0 * h2 + settleSpring(f, 68, 2.0))
    : guard ? 3.5 * bGp : 0) * bLeg;
  const bLean = clean ? (9.0 * carryHurt - 30 * h2) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (5 * carryHurt - 30 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 3.6 * h2, -2.0 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [[57, 68, b34LeadX + d * 28, 3.6], [73, 83, b0LeadX, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [[59, 70, b34RearX + d * 28, 3.6], [75, 84, b0RearX, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [[40, 49, b0LeadX + d * 28, 3.6], [70, 81, b0LeadX, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [[42, 51, b0RearX + d * 28, 3.6], [72, 83, b0RearX, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [[55, 63, b0LeadX + d * 9, 3.2], [70, 81, b0LeadX, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [[57, 65, b0RearX + d * 9, 3.2], [72, 83, b0RearX, 3.2]], f, R));
  }

  if (guard && f <= 74) {
    const gw = pulse(f, 38, 56, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f <= 79) {
    const outT = ease(phase(f, 70, 79));
    if (f < 56) {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 5, 13), plus(b.shoulders[0], d * 3, 16), plus(b.shoulders[1], -d * 9, 10), plus(b.shoulders[1], d * 4, 15), 0, R);
      b.hurt = 1; b.expression = 'hurt';
    } else {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -4), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 4), plus(b.shoulders[1], d * 6, 15), outT, R);
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  // CRITICAL: Synchronize torso lean & pelvis tilt WITH the knee lift starting at F43 and HOLD pelvis open through retract (ZERO `ensureShortsSafe` leg drops across yield/guard/evade!)
  const kickEnv = ease(phase(f, 43, 50)) * (1 - ease(phase(f, 65, 72)));
  const kickWhip = whipEase(phase(f, 51, 56)) * (1 - ease(phase(f, 63, 70)));
  const ret = ease(phase(f, 73, 83));

  const stepProg = whipEase(phase(f, 36, 43));
  const aX = a0.hip[0] + d * (a34Dx * (1 - stepProg) + stepKick * stepProg + 4 * kickWhip) * (1 - ret);
  const aY = a0.hip[1] + (2.5 * kickEnv) * aLeg;
  const aLean = -16 * kickEnv - 16 * kickWhip;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -26 * kickEnv - 28 * kickWhip, headDelta: -aLean * 0.40 });
  if (f >= 43 && f <= 72) a.hipYaw = 0.24 * kickEnv + 0.32 * kickWhip;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (f >= 43 && f <= 72) {
    placeLeg(a, a0, 1, [a0RearX + d * (stepKick - 3), groundY], 0, true, 18, true);
    // TRUE HEAD-HEIGHT Roundhouse High Kick targeting jaw/temple (`b.head[1] + 3`), smooth 4-stage lift->whip->retract->land!
    const kickY = Math.max(a.roots[0][1] - 43, clean ? b.head[1] + 2.5 : guard ? b.head[1] + 4.5 : a.head[1] + 5.0);
    const guardDx = Math.max(36, (b.fists[0][0] - a.roots[0][0]) * d - 1);
    const kTarg = clean ? [b.head[0] + d * 2.5, kickY] : guard ? [a.roots[0][0] + d * guardDx, kickY] : [a.roots[0][0] + d * 42, kickY];
    const floorPt = [a0LeadX + d * stepKick, groundY];
    const chamberPt = [a.hip[0] + d * 11, a.hip[1] + 22];
    applySmoothKickLeg(a, a0, 0, f, {
      fStart: 43, fChamber: 51, fHit: 56, fHoldEnd: 58, fRetract: 66, fEnd: 72,
      startPt: floorPt, chamberPt, targetPt: kTarg, landPt: floorPt,
      ankleDev: 44, useHeel: false, maxSpan: 1.14,
    }, R);
    if (clean && (f === 56 || f === 57)) {
      a.partScales = { 'knees/0': f === 56 ? 1.18 : 1.08, 'feet/0': f === 56 ? 1.30 : 1.14 };
    }
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(a34LeadX, [[36, 43, a0LeadX + d * stepKick, 3.8], [73, 82, a0LeadX, 3.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(a34RearX, [[37, 43, a0RearX + d * (stepKick - 3), 3.8], [74, 83, a0RearX, 3.8]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 10, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const whipArmW = Math.max(kickEnv * 0.85, kickWhip);
  setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 8, 13), whipArmW), plus(a.shoulders[0], -d * 8, 15), R);
  setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 12, 1), whipArmW), plus(a.shoulders[1], -d * 4, 14), R);

  // 4-frame seamless handoff from F34 `sampleHwangCalfPhase` -> Phase 2 (0px seam pop!)
  if (f <= 38) {
    const ht = ease(phase(f, 34, 38));
    a = blendPosesClean(a34, a, ht, a0);
    b = blendPosesClean(b34, b, ht, b0);
  }

  if (f <= 68) { a.expression = 'fierce'; a.roar = 1; } else { a.expression = 0; }
  if (f >= 82) {
    const aIdleShift = shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0);
    const bIdleShift = shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0);
    a = blendToIdle(a, aIdleShift, phase(f, 82, 97));
    b = blendToIdle(b, bIdleShift, phase(f, 82, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.feet[0].slice();
  const trail = f >= 52 && f <= 60 ? [plus(a.hip, d * 18, -2), plus(a.hip, d * 26, -20), point] : [];
  const impactFrame = clean && (f === 56 || f === 57)
    ? { phase: f - 56, ink: '#140c10', accent: f === 56 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.24 } : null;
  const defenderFlash = clean ? (f === 56 ? 0.92 : f === 57 ? 0.45 : 0) : 0;
  const hitstopJitter = clean && (f >= 57 && f <= 61) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && f === 56 ? { sx: 0.86, sy: 1.14 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// H5. sig-hwang-sprawl-gnp-slam (147F · shoot@25, lift@46, slam@73, pound@103, pound@136)
//     100% FORWARD-ONLY! Zero `gFrame` time-rewind (`108->94` BUG ELIMINATED!):
//     F0..104: Canonical `fault-line` shoot -> lift -> slam -> 1st GnP smash@103.
//     F105..146: Locks canonical mount base at gFrame=104 (0px/0deg body jump!) and drives
//     a dedicated forward torso-coil & 2nd One-Punch GnP smash@136 with defender recoil!
// ═════════════════════════════════════════════════════════════════════════════
function sigHwangSprawlGnpSlam(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d0 = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 6, 25, 52);
    const stepX = d0 * (guard ? 26 : 32);
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 15 * sh * aLeg], 30 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 21, af0 + stepX, 4.2], [36, 52, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 25, af1 + stepX - d0 * 6, 4.2], [40, 56, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 12, 25) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d0 * (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 24, bf0 + d0 * 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[14, 25, bf0 + d0 * 10, 4.2], [36, 50, bf0, 4.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 26, bf1 + d0 * 28, 4.2], [47, 59, bf1, 4.2]] : guard ? [[16, 27, bf1 + d0 * 14, 4.2], [38, 52, bf1, 4.2]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d0 * 11, 5), plus(b.hip, -d0 * 4, 4), sh), plus(a.shoulders[0], -d0 * 5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d0 * 9, 3), plus(b.hip, d0 * 2, 6), sh), plus(a.shoulders[1], -d0 * 5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], d0 * 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + d0 * 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], d0 * 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d0 * 11, 5), plus(a.shoulders[0], -d0 * 3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d0 * 9, 3), plus(a.shoulders[1], -d0 * 4, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 60) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 60, R)[0], phase(f, 60, 76));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 60, R)[1], phase(f, 60, 76));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Strictly monotonic forward `gFrame` (clamped at F104 mount anchor — ZERO backwards time-rewind!)
  const gFrame = Math.min(f, 104);
  const g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_HWANG, gFrame, beat, { response: 'yield' });
  const [a, b] = g.poses;
  const d = a.d || 1;
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 3.1 * Math.sin(Math.PI * phase(f, 2, 27)));

  const liftHold = phase(f, 35, 40) * (1 - phase(f, 65, 69));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_HWANG, 40, beat, { response: 'yield' }).poses[0];
    const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
    const stepArcLift = (f >= 35 && f < 40) ? 3.2 * Math.sin(Math.PI * phase(f, 35, 40))
      : (f > 65 && f <= 69) ? 3.2 * Math.sin(Math.PI * phase(f, 65, 69)) : 0;
    for (let j = 0; j < 2; j++) {
      const curBall = a.soles[j](4, 2.3);
      const refBall = refA.soles[j](4, 2.3);
      if (curBall[1] < groundY - 0.8 || refBall[1] < groundY - 0.8) {
        const pinX = refBall[0] + d * (j === 0 ? 4 : -4);
        const footY = curBall[1] + (groundY - curBall[1]) * liftHold - stepArcLift;
        applyWalkLeg(a, a0, j, {
          x: curBall[0] + (pinX - curBall[0]) * liftHold,
          y: footY, pitch: 0, grounded: stepArcLift < 0.6 && liftHold > 0.45,
        });
      }
    }
  }

  // Forward-only smooth 2-hit mount GnP (F84..146):
  //   Hit 1: F84..96 windup -> F97..103 smash -> F104..109 hold
  //   Hit 2: F110..126 smooth rise & wide rear windup (torso lifts smoothly -12° forward!) -> F127..136 smash -> F137..146 dominant hold!
  if (f >= 84 && f <= 146) {
    a.headTurn = null;
    a.chestYaw = null;
    a.turnAngle = 0;

    // Gentle forward torso rise on 2nd re-cock (F109..126) & drive down on 2nd smash (F127..136) — 100% smooth (< 1.5°/F)!
    if (f > 104) {
      const rise2 = coilEase(phase(f, 108, 128)) * (1 - whipEase(phase(f, 129, 136)));
      const dUp = 5.5 * rise2;
      const dBack = -d * 3.5 * rise2;
      a.lean = (a.lean || 0) - 14.0 * rise2;
      a.head = [a.head[0] + dBack, a.head[1] - dUp];
      a.chin = [a.chin[0] + dBack, a.chin[1] - dUp];
      a.shoulders = a.shoulders.map(pt => [pt[0] + dBack * 0.7, pt[1] - dUp * 0.75]);
      // Defender head bounce + arms go limp onto mat beside torso on 2nd KO smash (F136..146, zero ponytail-glove behind head!)
      const hit2Bounce = pulse(f, 135, 138, 145);
      if (hit2Bounce > 0.02) {
        b.head = [b.head[0] + d * 2.2 * hit2Bounce, b.head[1] + 1.8 * hit2Bounce];
        b.chin = [b.chin[0] + d * 2.2 * hit2Bounce, b.chin[1] + 1.8 * hit2Bounce];
      }
      if (f >= 135) {
        const koArmT = ease(phase(f, 135, 142));
        const bd = b.d || -d;
        const bOrig0 = b.hands[0].slice(), bOrig1 = b.hands[1].slice();
        const bLimp0 = [b.shoulders[0][0] + bd * 14, Math.min(138.5, b.shoulders[0][1] + 6)];
        const bLimp1 = [b.shoulders[1][0] + bd * 10, Math.min(138.5, b.shoulders[1][1] + 7)];
        R.setArmFlush(b, b0, 0, mix(bOrig0, bLimp0, koArmT), plus(b.shoulders[0], bd * 6, 10));
        R.setArmFlush(b, b0, 1, mix(bOrig1, bLimp1, koArmT), plus(b.shoulders[1], bd * 4, 11));
      }
    }

    const orig0 = a.hands[0].slice(), orig1 = a.hands[1].slice();
    const pinW = phase(f, 84, 90);
    const postPt = [b.shoulders[0][0] - d * 2, Math.min(132, b.shoulders[0][1] - 3)];
    const postPole = plus(a.shoulders[1], d * 2, 10);
    const windPt = [a.shoulders[0][0] - d * 22, a.shoulders[0][1] - 10];
    const windPole = plus(a.shoulders[0], -d * 15, 8);
    const smashPt = [b.head[0] - d * 2.5, b.head[1] - 2.0];
    const smashPole = plus(a.shoulders[0], -d * 4, 10);

    let h0Target, h0Pole, smashDrive = 0;
    if (f <= 96) {
      const w1 = coilEase(phase(f, 84, 96));
      h0Target = mix(orig0, windPt, w1);
      h0Pole = mix(plus(a.shoulders[0], -d * 6, 12), windPole, w1);
    } else if (f <= 108) {
      const s1 = whipEase(phase(f, 96, 103));
      h0Target = mix(windPt, smashPt, s1);
      h0Pole = mix(windPole, smashPole, s1);
      smashDrive = s1;
    } else if (f <= 129) {
      // Heavy, deliberate 21-frame re-cock behind shoulder -> crisp 7-frame explosive whip into F136 (matching Hit 1 F96..103!)
      const w2 = ease(phase(f, 108, 129));
      h0Target = mix(smashPt, windPt, w2);
      h0Pole = mix(smashPole, windPole, w2);
    } else {
      const s2 = whipEase(phase(f, 129, 136));
      h0Target = mix(windPt, smashPt, s2);
      h0Pole = mix(windPole, smashPole, s2);
      smashDrive = s2;
    }

    R.setArmFlush(a, a0, 0, h0Target, h0Pole);
    R.setArmFlush(a, a0, 1, mix(orig1, postPt, pinW), postPole);
    a.frontArm = 0;
    a.handDrive = [smashDrive, 0];
    a.drive = smashDrive;
    if (f === 103 || f === 104 || f === 136 || f === 137) {
      const isPeak = (f === 103 || f === 136);
      a.impactGlove = { hand: 0, length: isPeak ? 1.28 : 1.14, width: isPeak ? 1.18 : 1.08 };
    }
  }

  if (f >= 14) a.expression = 'fierce';
  if ((f >= 40 && f <= 66) || (f >= 68 && f <= 146)) a.roar = 1;
  if (f >= 22) { b.hurt = 1; b.expression = f >= 137 ? 'unconscious' : 'hurt'; }

  const point = (beat.kind === 'pound' && f >= 84) ? a.fists[0].slice() : g.point;
  let impactFrame = null;
  if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#140c10', accent: f === 73 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 };
  if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#140c10', accent: f === 103 ? '#fbbf24' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  if (f === 136 || f === 137) impactFrame = { phase: f - 136, ink: '#140c10', accent: f === 136 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  const defenderFlash = f === 73 ? 0.86 : f === 74 ? 0.42 : (f === 103 || f === 136) ? 0.92 : (f === 104 || f === 137) ? 0.46 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108) || (f >= 137 && f <= 141)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = (f === 73 || f === 103 || f === 136) ? { sx: 1.14, sy: 0.86 } : null;
  const layers = (f === 73 || f === 74 || f === 103 || f === 104 || f === 136 || f === 137) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, point, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// H6. sig-hwang-teep-blitz-hook (96F · front teep@28, hook@56)
//     Zero-Teleport Synchronized-Pelvis Piston Front Teep (`applySmoothKickLeg`)
//     -> Smooth Forward Blitz Landing -> Deep Back-Coil One-Punch Power Hook!
// ═════════════════════════════════════════════════════════════════════════════
function sigHwangTeepBlitzHook(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, placeLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 80, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geom2 = solveStrikeGeometry(a0, b0, 0, 4.6, 0.90, clean, guard, R, 10, 14);
  const step1 = Math.round(Math.max(20, baseGap - 54 * aLeg));
  const step2 = Math.round(Math.max(30, baseGap - 48 * aLeg + Math.max(0, geom2.aStepClose * 0.18)));

  const tpHit = clean ? (f < 28 ? 0 : f === 28 ? 0.72 : f <= 49 ? (f <= 38 ? 1.0 : 1.0 - 0.30 * phase(f, 38, 49)) : 0.70 * (1 - phase(f, 49, 55))) : 0;
  const hkHit = clean ? (f < 56 ? 0 : f === 56 ? 0.62 : f <= 63 ? 1.0 : pulse(f, 55, 63, 79)) : 0;
  const bEv = evade ? phase(f, 16, 26) * (1 - phase(f, 66, 80)) : 0;
  const bGp = guard ? (pulse(f, 24, 28, 38) * 0.7 + pulse(f, 54, 58, 70)) : 0;

  const bDuck = (clean || guard) ? geom2.bDuckHipY * 0.36 * phase(f, 32, 48) * (1 - phase(f, 68, 82)) : 0;
  const bX = b0.hip[0] + d * (clean
    ? (11 * whipEase(phase(f, 28, 37)) + 26 * whipEase(phase(f, 56, 68))) * (1 - ease(phase(f, 73, 83)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + bDuck + (clean ? (6.5 * tpHit + 5.5 * hkHit + settleSpring(f, 68, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (18 * tpHit - 28 * hkHit) : evade ? -15 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * tpHit - 26 * hkHit) : 0 });
  if (clean && hkHit > 0.35) snapHead(b, 3.0 * hkHit, -1.7 * hkHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[28, 37, bf0 + d * 11, 3.4], [56, 68, bf0 + d * 37, 3.6], [73, 82, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[30, 39, bf1 + d * 11, 3.4], [58, 70, bf1 + d * 37, 3.6], [74, 83, bf1, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 25, bf0 + d * 28, 3.6], [66, 78, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 27, bf1 + d * 28, 3.6], [68, 80, bf1, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[27, 35, bf0 + d * 4, 3.2], [55, 63, bf0 + d * 9, 3.2], [70, 81, bf0, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[29, 37, bf1 + d * 4, 3.2], [57, 65, bf1 + d * 9, 3.2], [72, 83, bf1, 3.2]], f, R));
  }

  if (guard && f >= 18 && f <= 72) {
    const gw = pulse(f, 18, 28, 72);
    const lowBlk = f < 40 ? 9 : 4;
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, lowBlk), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, lowBlk), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 28 && f <= 79) {
    const outT = ease(phase(f, 70, 79));
    if (f < 55) {
      blendDefArmsToIdle(b, b0, plus(b.hip, -d * 7, -10), plus(b.shoulders[0], d * 6, 15), plus(b.hip, -d * 4, -9), plus(b.shoulders[1], d * 8, 15), 0, R);
      b.hurt = 1; b.expression = 'hurt';
    } else {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  // Synchronized lean & pelvis tilt starting at F14 (ZERO `ensureShortsSafe` leg drops!)
  const teepEnv = ease(phase(f, 14, 21)) * (1 - ease(phase(f, 33, 39)));
  const teepThrust = whipEase(phase(f, 22, 28)) * (1 - ease(phase(f, 31, 36)));
  const hkCoil = coilEase(phase(f, 39, 49)) * (1 - phase(f, 50, 56));
  const hkSnap = whipEase(phase(f, 50, 56)) * (1 - ease(phase(f, 65, 76)));
  const hkFollow = whipEase(phase(f, 57, 62)) * (1 - ease(phase(f, 65, 75)));
  const ret = ease(phase(f, 73, 83));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 13))
    + 4 * teepThrust
    + (step2 - step1) * ease(phase(f, 35, 45))
    + 3 * hkSnap
  ) * (1 - ret);
  const aY = a0.hip[1] + (1.5 * teepEnv + 8.5 * hkCoil + 3.0 * hkSnap) * aLeg;
  const aLean = -10 * teepEnv - 10 * teepThrust - 15 * hkCoil + 18 * hkSnap;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -20 * teepEnv - 16 * teepThrust, headDelta: -aLean * 0.36 });
  if (f >= 15 && f <= 38) a.hipYaw = 0.24 * teepThrust;
  if (f >= 39 && f <= 68) a.hipYaw = 0.44 * hkCoil - 0.48 * hkSnap;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (f >= 14 && f <= 39) {
    placeLeg(a, a0, 1, [af1 + d * (step1 - 3), groundY], 0, true, 18, true);
    const teepY = Math.max(a.roots[0][1] - 24, clean ? b.hip[1] - 12.0 : a.hip[1] - 12.0);
    const tTarg = clean ? [b.hip[0] - d * 1.0, teepY] : guard ? [b.fists[0][0] - d * 2, teepY] : [a.hip[0] + d * 42, teepY];
    const startPt = [af0 + d * step1, groundY];
    const landPt = [af0 + d * step2, groundY];
    const chamberPt = [a.hip[0] + d * 12, a.hip[1] + 21];
    applySmoothKickLeg(a, a0, 0, f, {
      fStart: 14, fChamber: 22, fHit: 28, fHoldEnd: 30, fRetract: 35, fEnd: 39,
      startPt, chamberPt, targetPt: tTarg, landPt,
      ankleDev: 14, useHeel: true, maxSpan: 1.09,
    }, R);
    if (clean && (f === 28 || f === 29)) {
      a.partScales = { 'knees/0': f === 28 ? 1.14 : 1.06, 'feet/0': f === 28 ? 1.24 : 1.12 };
    }
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 13, af0 + d * step1, 3.8], [39, 40, af0 + d * step2, 3.8], [73, 82, af0, 3.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[5, 13, af1 + d * (step1 - 3), 3.8], [39, 46, af1 + d * (step2 - 5), 3.8], [74, 83, af1, 3.8]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  const coilPt = [a.shoulders[0][0] - d * 16, a.shoulders[0][1] + 12];
  const hookY = Math.max(a.shoulders[0][1] + 0.5, a.head[1] + 4.5, clean ? b.chin[1] - 0.5 : a.head[1] + 5.0);
  const hookT = clean ? [b.chin[0] + d * 2.5, hookY] : guard ? [b.fists[0][0] - d * 2, hookY] : [a.head[0] + d * 30, hookY];
  const hookFollowT = [a.shoulders[0][0] + d * 17, hookY + 9];

  // Continuous seamless arm flow across Teep counterbalance -> Deep Back-Coil -> Blitz Hook (ZERO F36/F39 seam pop!)
  const balEndPt = plus(a.shoulders[0], -d * 6, 12);
  if (f >= 14 && f < 39) {
    const balW = ease(phase(f, 14, 21));
    const balOut = ease(phase(f, 34, 39));
    const arm0Pt = mix(mix(g0W, balEndPt, balW), mix(balEndPt, coilPt, 0.25), balOut);
    setArmAnatomical(a, a0, 0, arm0Pt, plus(a.shoulders[0], -d * 7, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 12, 2), teepEnv), plus(a.shoulders[1], -d * 3, 14), R);
  } else if (f >= 39 && f <= 76) {
    const startF = exactGuardFist(a, a0, 0, mix(balEndPt, coilPt, 0.25), plus(a.shoulders[0], -d * 7, 15), R);
    const baseHPt = f < 50 ? swingArc(startF, coilPt, hkCoil, 6) : f > 65 ? mix(g0F, hookFollowT, hkSnap) : mix(coilPt, hookT, hkSnap);
    const hPt = (f >= 57 && f <= 65) ? mix(baseHPt, hookFollowT, hkFollow) : baseHPt;
    applySigPunch(a, a0, 0, hPt, plus(a.shoulders[0], -d * 8, 15), {
      stretch: clean ? (f === 56 ? 0.16 : f === 57 ? 0.08 : 0) : 0,
      gloveLen: clean ? (f === 56 ? 1.46 : f === 57 ? 1.24 : 1) : 1,
      gloveWid: clean ? (f === 56 ? 1.28 : f === 57 ? 1.13 : 1) : 1,
      drive: hkSnap, sakuga: clean && (f === 56 || f === 57),
    }, R);
    a.handGrip = [0, 0];
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 8), Math.max(hkCoil, hkSnap)), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 20 && f <= 68) { a.expression = 'fierce'; a.roar = 1; } else { a.expression = 0; }
  if (f >= 80) {
    const aIdleShift = shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0);
    const bIdleShift = shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0);
    a = blendToIdle(a, aIdleShift, phase(f, 80, 95));
    b = blendToIdle(b, bIdleShift, phase(f, 80, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const isTp = beat.kind === 'front';
  const point = isTp ? a.feet[0].slice() : a.fists[0].slice();
  const trail = isTp && f >= 24 && f <= 31
    ? [plus(a.hip, d * 12, -8), point]
    : !isTp && f >= 52 && f <= 60 ? [coilPt, plus(a.head, d * 14, 5), point] : [];
  let impactFrame = null;
  if (clean && (f === 28 || f === 29)) impactFrame = { phase: f - 28, ink: '#140c10', accent: f === 28 ? '#fbbf24' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.10 };
  if (clean && (f === 56 || f === 57)) impactFrame = { phase: f - 56, ink: '#140c10', accent: f === 56 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.10 };
  const defenderFlash = clean ? (
    f === 28 ? 0.78 : f === 29 ? 0.35 :
    f === 56 ? 0.92 : f === 57 ? 0.45 : 0
  ) : 0;
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 57 && f <= 61)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 28 || f === 56) ? (f === 28 ? { sx: 0.89, sy: 1.11 } : { sx: 0.86, sy: 1.14 }) : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

export function sampleHwangInSuSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-hwang-calf-overhand': return sigHwangCalfOverhand(data, looks, f, beat, response, R);
    case 'sig-hwang-one-punch-12': return sigHwangOnePunch12(data, looks, f, beat, response, R);
    case 'sig-hwang-slip-check-counter': return sigHwangSlipCheckCounter(data, looks, f, beat, response, R);
    case 'sig-hwang-low-high-kick': return sigHwangLowHighKick(data, looks, f, beat, response, R);
    case 'sig-hwang-sprawl-gnp-slam': return sigHwangSprawlGnpSlam(data, looks, f, beat, response, R);
    case 'sig-hwang-teep-blitz-hook': return sigHwangTeepBlitzHook(data, looks, f, beat, response, R);
    default: return null;
  }
}
