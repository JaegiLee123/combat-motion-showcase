// ufc335-combos.js — v2 Real-Fight Craft Upgrades for the 4 UFC 335 Pereira & Pavlovich Dedicated Combos:
//   1. poatan-seuk-ppak       (84F · feint@15, body@24 h1, hook@40 h6)
//   2. poatan-calf-hook       (79F · calf@22 h2, hook@43 h5)
//   3. pavlovich-sledge-blitz (93F · straight@16 h1, hook@31 h3, upper@49 h6)
//   4. pavlovich-piston-cross (82F · straight@16 h1, straight@29 h1, straight@46 h5)
//
// Dispatched cleanly via mythic-skills.js WITHOUT altering a single line of canonical skill-strikes.js!
// Built on v1+v2 hardgate invariants: deep foreground jaw/body bury, live impact crush, shoulder protraction
// daylight spacing, 0 own-face occlusion, natural gravity-drooped airborne feet, and full 3-branch reactivity.

import { sampleStrike } from './skill-strikes.js?v=20261219_224021_gemini';
import {
  dashFoot, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard, fixAirborneFootNatural,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

export const UFC335_COMBO_IDS = new Set([
  'poatan-seuk-ppak',
  'poatan-calf-hook',
  'pavlovich-sledge-blitz',
  'pavlovich-piston-cross',
]);

function solveShinTargetLocal(a, root, goal, shinContact) {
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

// ═════════════════════════════════════════════════════════════════════════════
// 1. poatan-seuk-ppak (84F · feint@15, body@24 h1, hook@40 h6)
//    Silent Moai level-drop feint -> genuine flush liver/solar-plexus body hook
//    pulling defender's guard down -> explosive 90° left hook burying +11px across jaw!
// ═════════════════════════════════════════════════════════════════════════════
function poatanSeukPpak(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, clamp } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1;

  // Height-adaptive hook target with real boxing shoulder protraction (+6.5px -> clean head daylight!)
  const gHk = solveStrikeGeometry(a0, b0, 0, 8.0, 0.90, clean, guard, R, 9.5, 10.0);
  const shDrop = 2.6 * a0.size.torso;

  const step1 = gHk.aStepClose;
  const bIn1 = -d * gHk.bStumbleClose;

  // ── Defender (b): folds onto liver shot (F24..39), hands stay HIGH on F24..25 for pure skin contrast, drop low F26..39 -> IMMEDIATE jaw snap F40!
  const bBodyFold = clean ? (f < 24 ? 0 : (0.55 + 0.45 * whipEase(phase(f, 24, 27))) * (1 - phase(f, 38, 41))) : 0;
  const bCrush = clean ? (f < 40 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 40, 45))) * (1 - phase(f, 46, 49))) : 0;
  const bWhip = clean ? whipEase(phase(f, 46, 50)) * (1 - ease(phase(f, 60, 72))) : 0;
  const bStag = clean ? whipEase(phase(f, 47, 57)) * (1 - ease(phase(f, 64, 75))) : 0;
  const bEv = evade ? phase(f, 20, 28) * (1 - phase(f, 62, 74)) : 0;
  const bGuard = guard ? phase(f, 22, 28) * (1 - phase(f, 58, 70)) : 0;

  let bX, bY, bLean, bHeadDelta;
  if (clean) {
    const pIn = ease(phase(f, 8, 21)) * (1 - ease(phase(f, 47, 58)));
    const duckW = phase(f, 14, 26) * (1 - ease(phase(f, 46, 58)));
    const preDuckL = phase(f, 14, 26) * (1 - phase(f, 39, 40));
    bX = b0.hip[0] + bIn1 * pIn + d * (1.2 * aLeg * bBodyFold + 1.8 * aLeg * bCrush + 19 * bLeg * bStag);
    bY = b0.hip[1] + gHk.bDuckHipY * duckW + (3.2 * bBodyFold + 2.4 * bCrush + 3.2 * bWhip) * bLeg;
    bLean = gHk.bDuckLean * preDuckL + 10.5 * bBodyFold * preDuckL - 4.5 * bCrush - 20.5 * bWhip;
    bHeadDelta = gHk.bDuckLean * 0.25 * preDuckL + 4.5 * bBodyFold * preDuckL - 32.0 * bCrush - 26.0 * bWhip;
  } else if (evade) {
    bX = b0.hip[0] + d * 24 * bLeg * bEv;
    bY = b0.hip[1]; bLean = -15 * bEv; bHeadDelta = 0;
  } else {
    const pIn = ease(phase(f, 8, 21)) * (1 - ease(phase(f, 56, 68)));
    bX = b0.hip[0] + bIn1 * pIn + d * 6 * bLeg * bGuard;
    bY = b0.hip[1] + gHk.bDuckHipY * bGuard + 2.0 * bLeg * bGuard;
    bLean = gHk.bDuckLean * bGuard - 4.5 * bGuard; bHeadDelta = 0;
  }
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
  if (clean && (bCrush > 0.1 || bWhip > 0.2)) {
    snapHead(b, 2.2 * bCrush + 2.8 * bWhip, -1.4 * bCrush - 1.0 * bWhip);
  }

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[9, 19, bf0 + bIn1, 3.4], [51, 58, bf0 + d * 19 * bLeg, 3.4], [64, 74, bf0, 3.8]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 22, bf1 + bIn1 * 0.7, 3.4], [47, 54, bf1 + d * 19 * bLeg, 3.4], [67, 77, bf1, 3.8]], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[20, 28, bf0 + d * 24 * bLeg, 4.0], [62, 72, bf0, 4.0]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[22, 30, bf1 + d * 24 * bLeg, 4.0], [65, 75, bf1, 4.0]], f, R), -6);
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[9, 19, bf0 + bIn1, 3.6], [46, 53, bf0 + d * 6 * bLeg, 3.6], [60, 70, bf0, 3.6]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 22, bf1 + bIn1 * 0.7, 3.6], [48, 55, bf1 + d * 6 * bLeg, 3.6], [63, 73, bf1, 3.6]], f, R), -6);
  }

  if (guard && f >= 20 && f <= 58) {
    guardArms(b, b0, 9, 5); b.expression = 'fierce';
  } else if (clean && f >= 40 && f <= 68) {
    const rw = phase(f, 39, 42) * (1 - phase(f, 55, 63));
    const outW = ease(phase(f, 58, 68));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -10, 2 + 4 * (1 - rw)), plus(b.shoulders[0], -4, 15), plus(b.shoulders[1], -11, 5), plus(b.shoulders[1], -3, 16), outW, R);
    if (f <= 62) { b.hurt = 1; b.expression = 'hurt'; }
  } else if (clean && f >= 24 && f < 40) {
    // At F24..25 Pavlovich's gloves stay HIGH guarding his head -> Pereira's black liver glove digs cleanly into BARE RIBS (0 glove mush!),
    // then on F26..39 Pavlovich doubles over clutching his hurt ribs -> chin WIDE OPEN!
    const clutchW = phase(f, 25, 28);
    setArmFlush(b, b0, 0, mix(plus(b.shoulders[0], -4, -1), plus(b.hip, -9, -11), clutchW), plus(b.shoulders[0], 3, 12));
    setArmFlush(b, b0, 1, mix(plus(b.head, -13, 1), plus(b.shoulders[1], -8, 9), clutchW), plus(b.shoulders[1], -1, 15));
    b.hurt = 1;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // ── Attacker (a): Silent Moai stalk -> level-drop feint (F15) -> flush liver body hook (F24..25) -> 90° left hook (F40..46)!
  const stepProg = whipEase(phase(f, 3, 16));
  const stepBack = ease(phase(f, 60, 73));
  const feintDip = pulse(f, 9, 15, 21);
  const bodyDip = pulse(f, 19, 24, 31);
  const bodySnap = f === 22 ? 0.12 : f === 23 ? 0.56 : (f >= 24 && f <= 25) ? 1.0 : (f > 25 && f <= 31) ? (1 - ease(phase(f, 25, 31))) : 0;
  const hkCoil = phase(f, 30, 37) * (1 - phase(f, 38, 40));
  const hkSnap = f === 38 ? 0.08 : f === 39 ? 0.54 : (f >= 40 && f <= 46) ? 1.0
    : f === 47 ? 0.72 : f === 48 ? 0.44 : f === 49 ? 0.22 : (f > 49 && f <= 58) ? 0.22 * (1 - ease(phase(f, 49, 58))) : 0;

  const pivotTurn = f < 37 ? 0 : f <= 40 ? ease(phase(f, 37, 40)) : f <= 46 ? 1.0 : (1 - ease(phase(f, 46, 58)));
  const aFollowCrush = clean ? (f < 40 ? 0 : (0.78 + 0.22 * whipEase(phase(f, 40, 45))) * (1 - phase(f, 46, 56))) : 0;
  const aX = a0.hip[0] + d * (step1 * stepProg * (1 - stepBack) + 8.5 * bodySnap - 3.2 * hkCoil + 4.6 * hkSnap + 11.2 * aLeg * aFollowCrush);
  const aY = a0.hip[1] + (4.2 * feintDip + 6.5 * bodyDip + 3.2 * hkCoil + 2.2 * pivotTurn + settleSpring(f, 48, 1.4)) * aLeg;
  const aLean = 7.0 * feintDip + 8.5 * bodyDip - 6.8 * hkCoil + 10.0 * pivotTurn;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.40 });

  if (bodySnap > 0.02) {
    a.hipYaw = -0.34 * bodySnap; a.chestYaw = -0.26 * bodySnap;
    a.shoulders[0] = [a.shoulders[0][0] + d * 6.5 * a0.size.chest * bodySnap, a.shoulders[0][1] + 2.0 * bodySnap];
  }
  if (hkCoil > 0.02 || pivotTurn > 0.02) {
    a.hipYaw = 0.24 * hkCoil - 0.52 * pivotTurn - 0.08 * aFollowCrush;
    a.chestYaw = 0.30 * hkCoil - 0.36 * pivotTurn;
    a.supportYaw = 0.72 * pivotTurn;
    a.shoulders[0] = [a.shoulders[0][0] + d * (-2.0 * hkCoil + 6.8 * a0.size.chest * pivotTurn), a.shoulders[0][1] + shDrop * pivotTurn];
  }

  const sL = dashFoot(af0, [[3, 12, af0 + d * (step1 + 2), 4.8], [60, 71, af0, 4.8]], f, R);
  const sR = dashFoot(af1, [[8, 17, af1 + d * (step1 - 1), 4.8], [63, 74, af1, 4.8]], f, R);
  if (pivotTurn > 0.02 && sL.grounded) sL.pitch += 5 * pivotTurn;
  if (pivotTurn > 0.02 && sR.grounded) sR.pitch += 8 * pivotTurn;
  applyWalkLeg(a, a0, 0, sL, -4);
  applyWalkLeg(a, a0, 1, sR, -4);

  setArmFlush(a, a0, 1, plus(a.shoulders[1], d * 12.0 * aArm, 4.5 * aArm), plus(a.shoulders[1], d * 5, 14));

  const lowGuardFist = plus(a.hip, d * 17 * aArm, -10 * a.size.torso);
  const feintFist = plus(a.hip, d * 23 * aArm, -6 * a.size.torso);
  const coilFist = plus(a.shoulders[0], d * 2.5 * aArm, 6.0 * aArm);
  const hookPole = plus(a.shoulders[0], d * 2.5 * aArm, 12.2 * aArm);
  const coilPole = plus(a.shoulders[0], -d * 7.5 * aArm, 13.0 * aArm);

  if (f <= 21) {
    setFistExact(a, a0, 0, mix(lowGuardFist, feintFist, feintDip), hookPole, 0);
  } else if (f <= 30) {
    // Beat 1: Flush lower-rib / liver body hook right onto defender's bare torso spine (clean skin contrast!)
    const shMid = [(b.shoulders[0][0] + b.shoulders[1][0]) * 0.5, (b.shoulders[0][1] + b.shoulders[1][1]) * 0.5];
    const liverPt = mix(b.hip, shMid, 0.48);
    const bodyTarget = clean ? [liverPt[0] - d * 0.4, liverPt[1]] : guard ? [b.elbows[0][0] - d * 2, b.elbows[0][1] + 2] : [a.shoulders[0][0] + d * gHk.reachX * 0.9, a.hip[1] - 6];
    const bPole = plus(a.shoulders[0], d * 2 * aArm, 17.5 * aArm);
    setFistExact(a, a0, 0, mix(lowGuardFist, bodyTarget, bodySnap), bPole, 0);
    a.handDrive = [bodySnap, 0]; a.frontArm = 0;
    if (clean && f === 24) a.impactGlove = { hand: 0, length: 1.18, width: 1.10 };
  } else if (f <= 37) {
    setFistExact(a, a0, 0, mix(lowGuardFist, coilFist, hkCoil), mix(hookPole, coilPole, hkCoil), 0);
  } else if (f <= 46) {
    // Beat 2: Explosive 90° Stone-Hand Left Hook burying +10.8px across jaw!
    const hookTarget = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 2.2, a.head[1] + 7.6 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, clamp(b.fists[0][1], a.head[1] + 6.8 * a.size.head, a.head[1] + 9.4 * a.size.head)]
        : [a.shoulders[0][0] + d * gHk.reachX, a.head[1] + 8.0 * a.size.head];
    const arcY = f === 39 ? 2.2 * aArm : 0;
    setFistExact(a, a0, 0, [lerp(coilFist[0], hookTarget[0], hkSnap), lerp(coilFist[1], hookTarget[1], hkSnap) + arcY], mix(coilPole, hookPole, hkSnap), 0);
    a.handDrive = [hkSnap, 0]; a.frontArm = 0;
    if (clean && (f === 40 || f === 41)) a.impactGlove = { hand: 0, length: f === 40 ? 1.24 : 1.13, width: f === 40 ? 1.15 : 1.06 };
  } else if (f <= 58) {
    const hookTarget = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 2.2, a.head[1] + 7.6 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : [a.shoulders[0][0] + d * gHk.reachX, a.head[1] + 8.0 * a.size.head];
    const retP = f === 47 ? 0.34 : f === 48 ? 0.64 : f === 49 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 49, 58));
    setFistExact(a, a0, 0, [lerp(hookTarget[0], lowGuardFist[0], retP), lerp(hookTarget[1], lowGuardFist[1], retP) + (f <= 48 ? 2.2 * aArm : 0)], hookPole, 0);
    a.handDrive = [Math.max(0, 1 - retP), 0];
  } else {
    setFistExact(a, a0, 0, lowGuardFist, hookPole, 0);
  }

  if (f >= 21 && f <= 52) a.expression = 'fierce';
  if (f >= 39 && f <= 45) a.roar = 1;

  if (f >= 72) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 72, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 72, 83);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[0].slice();
  const trail = f >= 38 && f <= 43 ? [coilFist, plus(a.shoulders[0], d * 16, 4), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 40 || f === 41)
    ? { phase: f - 40, ink: '#0f172a', accent: f === 40 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 }
    : null;
  const hitstopJitter = clean && f >= 42 && f <= 44 ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. poatan-calf-hook (79F · calf@22 h2, hook@43 h5)
//    Derived from canonical calf-kick (hit@22, hold 2) + v2 check left hook (hit@43, hold 5)!
// ═════════════════════════════════════════════════════════════════════════════
const PEREIRA_CALF_22_PROTO = {
  id: 'calf-kick',
  count: 54,
  hit: 22,
  hold: 2,
  beats: [{
    kind: 'calf',
    frame: 22,
    power: 3,
    hand: 1,
    hold: 2,
    start: 0,
    end: 53,
    kickTiming: { stepStart: 2, planted: 4, loaded: 8, swing: 14, land: 29, guard: 36 },
  }],
};

function sampleCalf22Phase(data, looks, f, response, R) {
  const { clonePose, setArmFlush, setSoleClean, placeLeg, ensureShortsSafe, phase, mix, plus } = R;
  const beat0 = PEREIRA_CALF_22_PROTO.beats[0];
  const raw = sampleStrike(data, looks, PEREIRA_CALF_22_PROTO, f, beat0, { response });
  const a = clonePose(raw.poses[0]);
  const b = clonePose(raw.poses[1]);
  const clean = response === 'yield', guard = response === 'guard';
  const bLeg = b.size?.leg || 1;
  const d = a.d || 1;

  if (f >= 16 && f <= 29) {
    const pelvLead = phase(f, 17, 20) * (1 - phase(f, 25, 29));
    a.hipYaw = (a.hipYaw || 0) - 0.22 * pelvLead * (1 - phase(f, 20, 22));
    if (f === 20 || f === 21) {
      const u = Math.hypot(a.knees[0][0] - a.roots[0][0], a.knees[0][1] - a.roots[0][1]);
      const v = Math.hypot(a.ankles[0][0] - a.knees[0][0], a.ankles[0][1] - a.knees[0][1]);
      const rad = Math.PI / 180;
      const thighDeg = f === 20 ? 106 : 62;
      const shinDeg = f === 20 ? 148 : 130;
      const root1 = a.roots[1];
      const k1 = [root1[0] + d * u * Math.cos(thighDeg * rad), root1[1] + u * Math.sin(thighDeg * rad)];
      const an1 = [k1[0] + d * v * Math.cos(shinDeg * rad), k1[1] + v * Math.sin(shinDeg * rad)];
      a.knees[1] = k1; a.ankles[1] = an1;
      const pitch = f === 20 ? 18 : 8;
      const scale = a.size.foot * 0.93;
      const offX = (5.45 * scale * Math.cos(pitch * rad) - 7.2 * Math.sin(pitch * rad)) * d;
      const offY = 5.45 * scale * Math.sin(pitch * rad) + 7.2 * Math.cos(pitch * rad);
      setSoleClean(a, 1, [an1[0] + offX, Math.min(138.8, an1[1] + offY)], pitch, false);
      a.ankles[1] = an1; a.frontLeg = f === 21 ? 1 : 0;
    }
  }

  if (clean && f >= 23 && f <= 29) {
    const buck = phase(f, 22, 27);
    const dropY = 4.6 * bLeg * buck;
    const pitchFwd = 8.5 * buck;
    const bRearBall = b.soles[1](4, 2.3);
    const bFrontBall = b.soles[0](4, 2.3);
    const inBuckleX = f <= 24 ? d * 2.2 * phase(f, 22, 24) : 0;
    b.hip = [b.hip[0], b.hip[1] + dropY];
    b.head = [b.head[0] - b.d * (-1.6 * buck), b.head[1] + dropY + 1.4 * buck];
    b.chin = [b.chin[0] - b.d * (-1.6 * buck), b.chin[1] + dropY + 1.4 * buck];
    b.lean = (b.lean || 0) + pitchFwd;
    b.shoulders = b.shoulders.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.elbows = b.elbows.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.hands = b.hands.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.fists = b.fists.map(pt => [pt[0], pt[1] + dropY + 0.8 * buck]);
    b.roots = b.roots.map(pt => [pt[0], pt[1] + dropY]);
    const oldBelt = b.belt;
    b.belt = (x, y) => { const v = oldBelt(x, y); return [v[0], v[1] + dropY]; };
    placeLeg(b, raw.poses[1], 1, [bRearBall[0], Math.min(140.5, bRearBall[1])], 0, true, 16);
    const frontGrounded = bFrontBall[1] >= 139.2 && f <= 24;
    placeLeg(b, raw.poses[1], 0, [bFrontBall[0] + inBuckleX, bFrontBall[1]], 0, frontGrounded, 20);
    if (!frontGrounded) {
      setSoleClean(b, 0, [bFrontBall[0] + inBuckleX, bFrontBall[1]], 6, false);
      b.ankles[0] = b.soles[0](-1.45, -4.9);
    }
    if (f >= 25) {
      const cd = phase(f, 24, 29);
      setArmFlush(b, b, 0, mix(b.hands[0], plus(b.shoulders[0], -5, 13), cd * 0.75), plus(b.shoulders[0], -1, 16));
    }
  }

  if (clean && f >= 22 && f <= 25) {
    const wAim = f <= 24 ? 1.0 : 0.45;
    const upperShin = mix(b.knees[0], b.ankles[0], 0.36);
    const solved = solveShinTargetLocal(a, a.roots[1], upperShin, 0.74);
    a.knees[1] = mix(a.knees[1], solved.knee, wAim);
    const targetAnkle = mix(a.ankles[1], solved.ankle, wAim);
    const pitch = f <= 23 ? 6 : 12;
    const rad = Math.PI / 180;
    const scale = a.size.foot * 0.93;
    const offX = (5.45 * scale * Math.cos(pitch * rad) - 7.2 * Math.sin(pitch * rad)) * d;
    const offY = 5.45 * scale * Math.sin(pitch * rad) + 7.2 * Math.cos(pitch * rad);
    setSoleClean(a, 1, [targetAnkle[0] + offX, Math.min(140.2, targetAnkle[1] + offY)], pitch, false);
    a.ankles[1] = targetAnkle; a.frontLeg = 1;
  }

  if (f >= 25 && f <= 28) {
    const sep = (f === 26 || f === 27) ? 5.5 : 3.5;
    a.knees[1] = [a.knees[1][0] - d * sep * 0.7, a.knees[1][1]];
    a.ankles[1] = [a.ankles[1][0] - d * sep, a.ankles[1][1]];
    fixAirborneFootNatural(a, 1, R, 12, 4, 20);
  }
  if (f < 25 && !guard) {
    idleDefGuard(b, raw.poses[1], R);
  }

  const lowW = phase(f, 1, 7);
  const kickBal = phase(f, 18, 22) * (1 - phase(f, 24, 29));
  const lowWrist = mix(plus(a.hip, d * 15 * a.size.arm, -10 * a.size.torso), plus(a.shoulders[0], -d * 6 * a.size.arm, 11 * a.size.arm), 0.72 * kickBal);
  setArmFlush(a, a, 0, mix(a.hands[0], lowWrist, lowW), plus(a.shoulders[0], -d * 2 * kickBal, 16));
  const rearCheck = plus(a.head, d * 15.5 * a.size.head, 2.5 * a.size.head);
  setArmFlush(a, a, 1, mix(a.hands[1], rearCheck, lowW), plus(a.shoulders[1], d * 5, 14));

  if (f >= 16 && f <= 29) a.expression = 'fierce';
  if (f >= 21 && f <= 24) a.roar = 1;
  if (clean && f >= 22 && f <= 29) b.hurt = 1;
  if (guard && f >= 19 && f <= 26) b.expression = 'fierce';
  ensureShortsSafe(a, raw.poses[0], 0, true, 18);
  ensureShortsSafe(a, raw.poses[0], 1, f < 14 || f >= 29, 18);
  return { a, b };
}

function poatanCalfHook(data, looks, f, beat, response, R) {
  const { rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, ease, lerp, mix, plus, clamp, dist } = R;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  if (f <= 29) {
    const { a, b } = sampleCalf22Phase(data, looks, f, response, R);
    const point = mix(a.knees[1], a.ankles[1], 0.74);
    const trail = f >= 19 && f <= 24 ? [[a.hip[0] + 8, 134], [a.hip[0] + 22, 130], point.slice()] : [];
    return { poses: [a, b], point, trail, impactFrame: null, hitstopJitter: 0, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const p0Raw = sampleStrike(data, looks, PEREIRA_CALF_22_PROTO, 0, PEREIRA_CALF_22_PROTO.beats[0], { response });
  const a0 = p0Raw.poses[0], b0 = p0Raw.poses[1];
  const { a: a29, b: b29 } = sampleCalf22Phase(data, looks, 29, response, R);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1;
  const d = a0.d || 1;

  const a0LeadX = a0.soles[0](4, 2.3)[0], a0RearX = a0.soles[1](4, 2.3)[0];
  const a29LeadX = a29.soles[0](4, 2.3)[0], a29RearX = a29.soles[1](4, 2.3)[0];
  const b0LeadX = b0.soles[0](4, 2.3)[0], b0RearX = b0.soles[1](4, 2.3)[0];
  const b29LeadX = b29.soles[0](4, 2.3)[0], b29RearX = b29.soles[1](4, 2.3)[0];

  const a29Dx = a29.hip[0] - a0.hip[0];
  const geom = solveStrikeGeometry(a0, b0, 0, 8.1, 0.886, clean, guard, R, a29Dx * d + 4.2, 9.0);
  const shDrop = 2.6 * a0.size.torso;

  const bSettle = phase(f, 29, 38);
  const bCrush = clean ? (f < 43 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 43, 47))) * (1 - phase(f, 48, 51))) : 0;
  const bWhip = clean ? whipEase(phase(f, 48, 52)) * (1 - ease(phase(f, 60, 71))) : 0;
  const bStagOut = clean ? whipEase(phase(f, 49, 59)) * (1 - ease(phase(f, 62, 73))) : 0;
  const bEv = evade ? phase(f, 33, 41) * (1 - phase(f, 58, 70)) : 0;
  const bGuardPush = guard ? whipEase(phase(f, 48, 53)) * (1 - ease(phase(f, 58, 70))) : 0;

  const b29HipDx = b29.hip[0] - b0.hip[0], b29HipDy = b29.hip[1] - b0.hip[1];
  let bHipX, bHipY, bLean, bHeadDelta;
  if (clean) {
    const preDuckW = 1 - phase(f, 42, 43);
    const wob = f >= 31 && f <= 42 ? Math.sin(phase(f, 31, 42) * Math.PI * 2.0) * (1 - phase(f, 40, 43)) : 0;
    const preX = lerp(b29HipDx, -d * geom.bStumbleClose, bSettle) * (1 - phase(f, 48, 56));
    bHipX = b0.hip[0] + preX + d * (1.6 * wob + 1.8 * bLeg * bCrush + 18 * bLeg * bStagOut);
    bHipY = b0.hip[1] + lerp(b29HipDy, Math.max(geom.bDuckHipY, 3.6 * bLeg), bSettle) * (1 - phase(f, 48, 60)) + (1.0 * Math.abs(wob) + 2.4 * bLeg * bCrush + 3.2 * bLeg * bWhip);
    bLean = lerp(b29.lean - b0.lean, Math.max(geom.bDuckLean, 10.5), bSettle) * preDuckW + 3.0 * wob - 4.5 * bCrush - 20.5 * bWhip;
    bHeadDelta = lerp(-4, Math.max(geom.bDuckLean * 0.25, 3), bSettle) * preDuckW + 2.0 * wob - 32.0 * bCrush - 26.0 * bWhip;
  } else if (evade) {
    bHipX = b0.hip[0] + lerp(b29HipDx, 0, bSettle) + d * 24 * bLeg * bEv;
    bHipY = b0.hip[1] + lerp(b29HipDy, 0, bSettle);
    bLean = lerp(b29.lean - b0.lean, 0, bSettle) - 14 * bEv; bHeadDelta = 0;
  } else {
    const gW = phase(f, 30, 40) * (1 - phase(f, 56, 68));
    bHipX = b0.hip[0] + lerp(b29HipDx, -d * geom.bStumbleClose, bSettle) * (1 - phase(f, 56, 68)) + d * 6 * bLeg * bGuardPush;
    bHipY = b0.hip[1] + lerp(b29HipDy, geom.bDuckHipY, gW);
    bLean = lerp(b29.lean - b0.lean, geom.bDuckLean, gW) - 5 * bGuardPush; bHeadDelta = 0;
  }
  let b = rigBody(b0, [bHipX, bHipY], bLean, { headDelta: bHeadDelta });
  if (clean && (bCrush > 0.1 || bWhip > 0.2)) snapHead(b, 2.2 * bCrush + 2.8 * bWhip, -1.4 * bCrush - 1.0 * bWhip);

  if (clean) {
    const bSF = b0LeadX - d * geom.bStumbleClose, bSR = b0RearX - d * geom.bStumbleClose * 0.65;
    applyWalkLeg(b, b0, 0, dashFoot(b29LeadX, [[29, 35, bSF, 3.4], [53, 59, b0LeadX + d * 18 * bLeg, 3.4], [63, 72, b0LeadX, 3.8]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b29RearX, [[31, 37, bSR, 3.4], [49, 55, b0RearX + d * 18 * bLeg, 3.4], [62, 71, b0RearX, 3.8]], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(b29LeadX, [[29, 33, b0LeadX, 3.8], [34, 41, b0LeadX + d * 24 * bLeg, 4.0], [58, 68, b0LeadX, 4.0]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b29RearX, [[33, 40, b0RearX + d * 24 * bLeg, 4.0], [60, 70, b0RearX, 4.0]], f, R), -6);
  } else {
    const bGF = b0LeadX - d * geom.bStumbleClose, bGR = b0RearX - d * geom.bStumbleClose * 0.6;
    applyWalkLeg(b, b0, 0, dashFoot(b29LeadX, [[29, 35, bGF, 3.6], [48, 54, b0LeadX + d * 6 * bLeg, 3.6], [59, 68, b0LeadX, 3.6]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b29RearX, [[31, 37, bGR, 3.6], [50, 56, b0RearX + d * 6 * bLeg, 3.6], [61, 70, b0RearX, 3.6]], f, R), -6);
  }

  if (guard && f >= 36 && f <= 56) { guardArms(b, b0, 7, 5); b.expression = 'fierce'; }
  else if (clean && f >= 43 && f <= 68) {
    const rw = phase(f, 42, 45) * (1 - phase(f, 54, 62));
    const outW = ease(phase(f, 58, 68));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -10, 1 + 4 * (1 - rw)), plus(b.shoulders[0], -4, 15), plus(b.shoulders[1], -11, 5), plus(b.shoulders[1], -3, 16), outW, R);
    if (f <= 62) { b.hurt = 1; b.expression = 'hurt'; }
  } else if (clean && f < 43) {
    const hW = ease(phase(f, 29, 35));
    setArmFlush(b, b0, 0, mix(b29.hands[0], plus(b.shoulders[0], -5, 13.5), hW), mix(b29.elbows[0], plus(b.shoulders[0], -1, 16), hW));
    setArmFlush(b, b0, 1, mix(b29.hands[1], plus(b.shoulders[1], -9, 10), hW), mix(b29.elbows[1], plus(b.shoulders[1], -1, 16), hW));
    b.hurt = 1;
    b.expression = 'hurt';
  } else idleDefGuard(b, b0, R);

  const stepInProg = ease(phase(f, 30, 38));
  const stepBackProg = ease(phase(f, 59, 69));
  const hookCoil = phase(f, 31, 39) * (1 - phase(f, 41, 43));
  const hookSnap = f === 41 ? 0.06 : f === 42 ? 0.54 : (f >= 43 && f <= 48) ? 1.0
    : f === 49 ? 0.74 : f === 50 ? 0.48 : f === 51 ? 0.26 : (f > 51 && f <= 60) ? 0.26 * (1 - ease(phase(f, 51, 60))) : 0;

  const pivotTurn = f < 40 ? 0 : f <= 43 ? ease(phase(f, 40, 43)) : f <= 48 ? 1.0 : (1 - ease(phase(f, 48, 60)));
  const aFollowCrush = clean ? (f < 43 ? 0 : (0.78 + 0.22 * whipEase(phase(f, 43, 47))) * (1 - phase(f, 48, 58))) : 0;
  const aCloseX = d * geom.aStepClose * stepInProg * (1 - stepBackProg);
  const aHipX = a0.hip[0] + lerp(a29Dx, 0, stepBackProg) + aCloseX + d * (-3.8 * hookCoil + 4.4 * hookSnap + 11.4 * aLeg * aFollowCrush);
  const aHipY = a0.hip[1] + (3.6 * hookCoil + 2.4 * pivotTurn + settleSpring(f, 40, 1.4)) * aLeg;
  const aLean = -8.5 * hookCoil + 9.0 * pivotTurn;
  let a = rigBody(a0, [aHipX, aHipY], aLean, { headDelta: -aLean * 0.40 });
  if (hookCoil > 0.02 || pivotTurn > 0.02) {
    a.hipYaw = 0.26 * hookCoil - 0.48 * pivotTurn - 0.08 * aFollowCrush;
    a.chestYaw = 0.32 * hookCoil - 0.34 * pivotTurn;
    a.supportYaw = 0.65 * pivotTurn;
    a.shoulders[0] = [a.shoulders[0][0] + d * (-2.2 * hookCoil + 1.2 * pivotTurn), a.shoulders[0][1] + shDrop * pivotTurn];
  }

  const sL = dashFoot(a29LeadX, [[30, 36, a29LeadX + d * geom.aStepClose, 4.8], [59, 68, a0LeadX, 4.8]], f, R);
  const sR = dashFoot(a29RearX, [[33, 39, a29RearX + d * geom.aStepClose, 4.8], [62, 71, a0RearX, 4.8]], f, R);
  if (pivotTurn > 0.02 && sL.grounded) sL.pitch += 5 * pivotTurn;
  if (pivotTurn > 0.02 && sR.grounded) sR.pitch += 8 * pivotTurn;
  applyWalkLeg(a, a0, 0, sL, -4);
  applyWalkLeg(a, a0, 1, sR, -4);

  const aHandoffW = ease(phase(f, 29, 35));
  setArmFlush(a, a0, 1, mix(a29.hands[1], plus(a.shoulders[1], d * 12.0 * aArm, 4.5 * aArm), aHandoffW), mix(a29.elbows[1], plus(a.shoulders[1], d * 5, 14), aHandoffW));
  const lowGuardFist = plus(a.hip, d * 17 * aArm, -10 * a.size.torso);
  const coilFist = plus(a.shoulders[0], d * 2.5 * aArm, 6.0 * aArm);
  const hookPole = plus(a.shoulders[0], d * 2.5 * aArm, 12.6 * aArm);
  const coilPole = plus(a.shoulders[0], -d * 7.5 * aArm, 13.0 * aArm);
  const hookTarget = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 1.5, a.head[1] + 7.0 * a.size.head, a.head[1] + 9.4 * a.size.head)]
    : guard ? [b.fists[0][0] - d * 0.5, clamp(b.fists[0][1], a.head[1] + 6.8 * a.size.head, a.head[1] + 9.5 * a.size.head)]
      : [a.shoulders[0][0] + d * geom.reachX, a.head[1] + 7.4 * a.size.head];

  if (clean && (f === 43 || f === 44)) a.impactGlove = { hand: 0, length: f === 43 ? 1.22 : 1.12, width: f === 43 ? 1.14 : 1.06 };
  if (f <= 40) {
    const startF = mix(a29.fists[0], lowGuardFist, aHandoffW);
    const tc = ease(phase(f, 31, 39));
    const baseP = mix(a29.elbows[0], hookPole, aHandoffW);
    setFistExact(a, a0, 0, mix(startF, coilFist, tc), mix(baseP, coilPole, tc), 0);
  } else if (f <= 48) {
    const arcY = f === 42 ? 2.4 * aArm : 0;
    setFistExact(a, a0, 0, [lerp(coilFist[0], hookTarget[0], hookSnap), lerp(coilFist[1], hookTarget[1], hookSnap) + arcY], mix(coilPole, hookPole, hookSnap), 0);
    a.handDrive = [hookSnap, 0]; a.frontArm = 0;
  } else if (f <= 61) {
    const retP = f === 49 ? 0.34 : f === 50 ? 0.64 : f === 51 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 51, 61));
    setFistExact(a, a0, 0, [lerp(hookTarget[0], lowGuardFist[0], retP), lerp(hookTarget[1], lowGuardFist[1], retP) + (f <= 50 ? 2.4 * aArm : 0)], hookPole, 0);
    a.handDrive = [Math.max(0, 1 - retP), 0];
  } else {
    setFistExact(a, a0, 0, lowGuardFist, hookPole, 0);
  }

  if (f <= 62) a.expression = 'fierce';
  if (f >= 42 && f <= 47) a.roar = 1;

  if (f >= 69) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 69, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 69, 78);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[0].slice();
  const trail = f >= 41 && f <= 46 ? [coilFist, plus(a.shoulders[0], d * 16, 4), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 43 || f === 44)
    ? { phase: f - 43, ink: '#0f172a', accent: f === 43 ? '#f59e0b' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 }
    : null;
  const hitstopJitter = clean && f >= 45 && f <= 47 ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. pavlovich-sledge-blitz (93F · straight@16 h1, hook@31 h3, upper@49 h6)
//    Fast-cadence UFC 335 3-piece Russian blitz with clean shoulder-protraction daylight!
// ═════════════════════════════════════════════════════════════════════════════
function pavlovichSledgeBlitzCombo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, ease, lerp, mix, plus, clamp } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1;

  const gJab = solveStrikeGeometry(a0, b0, 0, 6.8, 0.96, clean, guard, R, 9.5, 6.0);
  const gOvh = solveStrikeGeometry(a0, b0, 1, 7.6, 0.94, clean, guard, R, 4.5, 10.5);
  const gUpp = solveStrikeGeometry(a0, b0, 0, 1.5, 0.90, clean, guard, R, 8.5, 2.0);
  const shDrop = 2.4 * a0.size.torso;

  const march2 = 5 * aLeg, march3 = 9 * aLeg;
  const step1 = gJab.aStepClose + 5.5 * aLeg;
  const step2 = gOvh.aStepClose + march2 + 6.5 * aLeg;
  const step3 = gUpp.aStepClose + march3 + 1.0 * aLeg;
  const bIn1 = -d * gJab.bStumbleClose;
  const bIn2 = -d * gOvh.bStumbleClose + d * march2;
  const bIn3 = -d * gUpp.bStumbleClose + d * march3;

  const rocked = clean ? phase(f, 16, 18) * (1 - ease(phase(f, 68, 79))) : 0;
  const c1 = clean ? (f < 16 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 16, 18))) * (1 - phase(f, 19, 24))) : 0;
  const c2 = clean ? (f < 31 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 31, 34))) * (1 - phase(f, 36, 40))) : 0;
  const c3 = clean ? (f < 49 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 49, 54))) * (1 - phase(f, 55, 58))) : 0;
  const w3 = clean ? whipEase(phase(f, 55, 60)) * (1 - ease(phase(f, 70, 81))) : 0;
  const stag3 = clean ? whipEase(phase(f, 56, 66)) * (1 - ease(phase(f, 71, 82))) : 0;
  const bEv = evade ? phase(f, 10, 18) * (1 - phase(f, 68, 80)) : 0;
  const bGuard = guard ? phase(f, 14, 20) * (1 - phase(f, 64, 76)) : 0;

  let bX, bY, bLean, bHeadDelta;
  if (clean) {
    const p1 = ease(phase(f, 4, 14)), p2 = ease(phase(f, 18, 28)), p3 = ease(phase(f, 36, 46)), pRet = ease(phase(f, 71, 82));
    const baseBx = lerp(lerp(lerp(0, bIn1, p1), bIn2, p2), bIn3, p3) * (1 - pRet);
    const duckY = lerp(lerp(lerp(0, gJab.bDuckHipY, p1), gOvh.bDuckHipY, p2), 0, p3) * (1 - ease(phase(f, 55, 70)));
    const duckL = lerp(lerp(lerp(0, gJab.bDuckLean, p1), gOvh.bDuckLean, p2), 0, p3) * (1 - phase(f, 15, 16));
    bX = b0.hip[0] + baseBx + d * (1.8 * aLeg * c1 + 2.0 * aLeg * c2 + 2.0 * aLeg * c3 + 18 * bLeg * stag3);
    bY = b0.hip[1] + duckY + (3.4 * rocked + 1.4 * c1 + 2.2 * c2 - 2.4 * c3 + 2.5 * w3) * bLeg;
    bLean = duckL - 5.5 * rocked - 3.5 * c1 - 4.0 * c2 - 4.5 * c3 - 16.0 * w3;
    bHeadDelta = duckL * 0.25 - 22.0 * rocked - 24.0 * c1 - 26.0 * c2 - 26.0 * c3 - 18.0 * w3;
  } else if (evade) {
    bX = b0.hip[0] + d * 26 * bLeg * bEv; bY = b0.hip[1]; bLean = -14 * bEv; bHeadDelta = 0;
  } else {
    const p1 = ease(phase(f, 4, 14)), p2 = ease(phase(f, 18, 28)), p3 = ease(phase(f, 36, 46)), pRet = ease(phase(f, 66, 78));
    bX = b0.hip[0] + lerp(lerp(lerp(0, bIn1, p1), bIn2, p2), bIn3, p3) * (1 - pRet) + d * 5 * bLeg * bGuard;
    bY = b0.hip[1] + gOvh.bDuckHipY * bGuard + 2.0 * bLeg * bGuard;
    bLean = gOvh.bDuckLean * bGuard - 4.0 * bGuard; bHeadDelta = 0;
  }
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
  if (clean && (c1 > 0.15 || c2 > 0.1 || c3 > 0.1 || w3 > 0.2)) {
    snapHead(b, 2.0 * c1 + 2.2 * c2 + 2.2 * c3 + 2.6 * w3, -1.2 * c1 - 1.4 * c2 - 2.6 * c3 - 1.2 * w3);
  }

  const bFoot1 = bf0 + bIn1, bFoot2 = bf0 + bIn2, bFoot3 = bf0 + bIn3;
  const aLead1 = Math.min(af0 + d * (step1 + 1.0), bFoot1 - d * 12.5);
  const aLead2 = Math.min(af0 + d * (step2 + 1.0), bFoot2 - d * 12.5);
  const aLead3 = Math.min(af0 + d * (step3 + 1.0), bFoot3 - d * 12.5);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 13, bFoot1, 3.4], [19, 27, bFoot2, 3.4], [37, 45, bFoot3, 3.4], [59, 66, bf0 + d * 18 * bLeg, 3.4], [72, 81, bf0, 3.8]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 15, bf1 + bIn1 * 0.7, 3.4], [22, 30, bf1 + bIn2 * 0.85, 3.4], [40, 47, bf1 + bIn3 * 0.9, 3.4], [55, 62, bf1 + d * 18 * bLeg, 3.4], [74, 83, bf1, 3.8]], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[10, 18, bf0 + d * 26 * bLeg, 4.0], [68, 78, bf0, 4.0]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 20, bf1 + d * 26 * bLeg, 4.0], [70, 80, bf1, 4.0]], f, R), -6);
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 13, bFoot1, 3.6], [19, 27, bFoot2, 3.6], [37, 45, bFoot3 + d * 5 * bLeg, 3.6], [66, 77, bf0, 3.6]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 15, bf1 + bIn1 * 0.7, 3.6], [22, 30, bf1 + bIn2 * 0.85, 3.6], [40, 48, bf1 + bIn3 + d * 5 * bLeg, 3.6], [69, 80, bf1, 3.6]], f, R), -6);
  }

  if (guard && f >= 12 && f <= 66) { guardArms(b, b0, 9, 5); b.expression = 'fierce'; }
  else if (clean && f >= 16 && f <= 74) {
    const hp = Math.max(c1, c2, c3, w3);
    const outW = ease(phase(f, 64, 74));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -9, 11 - 5 * hp), plus(b.shoulders[0], -3, 16), plus(b.shoulders[1], -11, 10 - 4 * hp), plus(b.shoulders[1], -3, 16), outW, R);
    if (f <= 66) { b.hurt = 1; b.expression = 'hurt'; }
  } else idleDefGuard(b, b0, R);

  const aP1 = whipEase(phase(f, 2, 13)), aP2 = whipEase(phase(f, 19, 28)), aP3 = whipEase(phase(f, 38, 46)), aRet = ease(phase(f, 69, 81));
  const baseAx = lerp(lerp(lerp(0, step1, aP1), step2, aP2), step3, aP3) * (1 - aRet);

  const jabSnap = f === 14 ? 0.08 : f === 15 ? 0.54 : (f >= 16 && f <= 17) ? 1.0 : (f > 17 && f <= 22) ? (1 - ease(phase(f, 17, 22))) : 0;
  const ovCoil = ease(phase(f, 22, 28)) * (1 - phase(f, 29, 31));
  const ovSnap = f === 29 ? 0.08 : f === 30 ? 0.56 : (f >= 31 && f <= 34) ? 1.0 : (f === 35 ? 0.68 : f === 36 ? 0.38 : f === 37 ? 0.16 : 0);
  const upDip = coilEase(phase(f, 38, 46)) * (1 - phase(f, 47, 49));
  const upSnap = f === 47 ? 0.08 : f === 48 ? 0.52 : (f >= 49 && f <= 55) ? 1.0 : (f === 56 ? 0.72 : f === 57 ? 0.44 : f === 58 ? 0.22 : f > 58 && f <= 68 ? 0.22 * (1 - ease(phase(f, 58, 68))) : 0);

  const aX = a0.hip[0] + d * (baseAx + 6.5 * jabSnap + 7.5 * aLeg * c1 - 2.4 * ovCoil + 9.0 * ovSnap + 11.5 * aLeg * c2 - 2.0 * upDip + 8.5 * upSnap + 8.0 * aLeg * c3);
  const aY = a0.hip[1] + (1.8 * jabSnap + 3.0 * ovCoil + 2.2 * ovSnap + 8.5 * upDip + 2.4 * upSnap + settleSpring(f, 58, 1.5)) * aLeg;
  const aLean = 7.0 * jabSnap - 6.0 * ovCoil + 12.0 * ovSnap + 9.0 * upDip + 3.5 * upSnap;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.38 });

  if (jabSnap > 0.02) {
    a.hipYaw = -0.26 * jabSnap; a.chestYaw = -0.22 * jabSnap;
    a.shoulders[0] = [a.shoulders[0][0] + d * 7.8 * a0.size.chest * jabSnap, a.shoulders[0][1] + (shDrop + 1.8) * jabSnap];
  }
  if (ovCoil > 0.02 || ovSnap > 0.02) {
    a.hipYaw = -0.24 * ovCoil + 0.52 * ovSnap; a.chestYaw = -0.30 * ovCoil + 0.42 * ovSnap; a.supportYaw = 0.60 * ovSnap;
    a.shoulders[1] = [a.shoulders[1][0] + d * (-2.2 * ovCoil + 2.6 * ovSnap), a.shoulders[1][1] + 0.4 * ovSnap];
  }
  if (upDip > 0.02 || upSnap > 0.02) {
    a.hipYaw = 0.28 * upDip - 0.46 * upSnap; a.chestYaw = 0.24 * upDip - 0.34 * upSnap; a.supportYaw = 0.55 * upSnap;
    a.shoulders[0] = [a.shoulders[0][0] + d * (-1.5 * upDip + 8.8 * a0.size.chest * upSnap), a.shoulders[0][1] + 3.6 * upSnap];
  }

  const sL = dashFoot(af0, [[2, 10, aLead1, 3.8], [19, 27, aLead2, 3.8], [38, 46, aLead3, 3.8], [69, 79, af0, 3.8]], f, R);
  const sR = dashFoot(af1, [[6, 14, af1 + d * (step1 - 1), 3.8], [22, 30, af1 + d * (step2 - 1), 3.8], [41, 48, af1 + d * (step3 - 1), 3.8], [72, 82, af1, 3.8]], f, R);
  const pwrTurn = Math.max(ovSnap, upSnap);
  if (pwrTurn > 0.02 && sR.grounded) sR.pitch += 6.0 * pwrTurn;
  if (pwrTurn > 0.02 && sL.grounded) sL.pitch += 4.0 * pwrTurn;
  applyWalkLeg(a, a0, 0, sL, -4);
  applyWalkLeg(a, a0, 1, sR, -4);

  const gL = plus(a.shoulders[0], d * 5.0 * aArm, 6.5 * aArm);
  const gLPole = plus(a.shoulders[0], -d * 2.0 * aArm, 15.5 * aArm);
  const gR = plus(a.shoulders[1], d * 12.5 * aArm, 4.5 * aArm);
  const gRPole = plus(a.shoulders[1], d * 5.0 * aArm, 14.5 * aArm);
  const gLFist = exactGuardFist(a, a0, 0, gL, gLPole, R);
  const gRFist = exactGuardFist(a, a0, 1, gR, gRPole, R);
  const poleLow0 = plus(a.shoulders[0], d * 2.5 * aArm, 14.5 * aArm);
  const ovCoilPole = plus(a.shoulders[1], -d * 8.0 * aArm, 9.0 * aArm);
  const ovPole = plus(a.shoulders[1], d * 4.0 * aArm, -3.5 * aArm);
  const upperPole = plus(a.shoulders[0], d * 6.5 * aArm, 24.0 * aArm);

  if (f >= 22 && f <= 41) {
    const oCoilPt = plus(a.shoulders[1], d * 3.5 * aArm, -1.5 * aArm);
    const oTarg = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 1.5, a.head[1] + 6.6 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1]] : [a.shoulders[1][0] + d * gOvh.reachX, a.head[1] + 8.0 * a.size.head];
    if (f <= 28) {
      setFistExact(a, a0, 1, mix(gRFist, oCoilPt, ovCoil), mix(gRPole, ovCoilPole, ovCoil), 0);
    } else if (f <= 34) {
      const arcLift = f === 30 ? -8.5 * aArm : 0;
      setFistExact(a, a0, 1, [lerp(oCoilPt[0], oTarg[0], ovSnap), lerp(oCoilPt[1], oTarg[1], ovSnap) + arcLift], mix(ovCoilPole, ovPole, ovSnap), 0);
      a.handDrive = [0, ovSnap];
      if (clean && (f === 31 || f === 32)) a.impactGlove = { hand: 1, length: f === 31 ? 1.24 : 1.14, width: f === 31 ? 1.15 : 1.07 };
    } else {
      const ovRet = ease(phase(f, 34, 41));
      setFistExact(a, a0, 1, mix(oTarg, gRFist, ovRet), mix(ovPole, gRPole, ovRet), 0);
      a.handDrive = [0, Math.max(0, 1 - ovRet)];
    }
  } else {
    setArmFlush(a, a0, 1, gR, gRPole);
  }

  if (f <= 22) {
    const jTarg = clean ? [b.head[0] - d * 1.4, clamp(b.head[1] + 2.0, a.head[1] + 6.5 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1]] : [a.shoulders[0][0] + d * gJab.reachX, a.head[1] + 7.2 * a.size.head];
    setFistExact(a, a0, 0, mix(gLFist, jTarg, jabSnap), mix(gLPole, poleLow0, jabSnap), 0);
    a.handDrive = [jabSnap, 0];
    if (clean && f === 16) a.impactGlove = { hand: 0, length: 1.16, width: 1.08 };
  } else if (f >= 38 && f <= 68) {
    const uCoilPt = plus(a.hip, d * 10 * aArm, -1.5 * a.size.torso);
    const uTarg = clean ? [b.head[0] - d * 1.6, b.head[1] + 2.4]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1] + 2] : [a.shoulders[0][0] + d * gUpp.reachX, a.head[1] + 3.5 * a.size.head];
    if (f <= 46) setFistExact(a, a0, 0, mix(gLFist, uCoilPt, upDip), mix(gLPole, upperPole, upDip), 0);
    else if (f <= 55) {
      setFistExact(a, a0, 0, mix(uCoilPt, uTarg, upSnap), upperPole, 0);
      a.handDrive = [upSnap, 0];
      if (clean && (f === 49 || f === 50)) a.impactGlove = { hand: 0, length: f === 49 ? 1.26 : 1.14, width: f === 49 ? 1.16 : 1.07 };
    } else {
      const retP = f === 56 ? 0.34 : f === 57 ? 0.64 : f === 58 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 58, 68));
      setFistExact(a, a0, 0, mix(uTarg, gLFist, retP), mix(upperPole, gLPole, retP), 0);
      a.handDrive = [Math.max(0, 1 - retP), 0];
    }
  } else {
    setArmFlush(a, a0, 0, gL, gLPole);
  }
  a.frontArm = 0;

  if (f >= 12 && f <= 60) a.expression = 'fierce';
  if ((f >= 30 && f <= 35) || (f >= 48 && f <= 54)) a.roar = 1;

  if (f >= 80) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 80, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 80, 92);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'hook' ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'hook' && f >= 29 && f <= 34 ? [plus(a.shoulders[1], 0, -4), plus(a.shoulders[1], d * 16, -2), a.fists[1].slice()]
    : beat.kind === 'upper' && f >= 47 && f <= 52 ? [plus(a.hip, d * 10, -1), plus(a.shoulders[0], d * 14, 4), a.fists[0].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 31 || f === 32)) impactFrame = { phase: f - 31, ink: '#14080c', accent: f === 31 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.20 };
  if (clean && (f === 49 || f === 50)) impactFrame = { phase: f - 49, ink: '#14060a', accent: f === 49 ? '#f43f5e' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  const hitstopJitter = clean && ((f >= 33 && f <= 34) || (f >= 51 && f <= 53)) ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. pavlovich-piston-cross (82F · straight@16 h1, straight@29 h1, straight@46 h5)
//    84" double piston jab stepping opponent back -> thunderous rear straight cross (+11px jaw bury)!
// ═════════════════════════════════════════════════════════════════════════════
function pavlovichPistonCross(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, ease, lerp, mix, plus, clamp } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1;

  const gJab = solveStrikeGeometry(a0, b0, 0, 6.8, 0.96, clean, guard, R, 9.5, 6.0);
  const gCross = solveStrikeGeometry(a0, b0, 1, 7.2, 0.95, clean, guard, R, 5.5, 11.5);
  const shDrop = 2.4 * a0.size.torso;

  const march2 = 5 * aLeg, march3 = 10 * aLeg;
  const step1 = gJab.aStepClose + 5.0 * aLeg;
  const step2 = gJab.aStepClose + march2 + 9.5 * aLeg;
  const step3 = gCross.aStepClose + march3 + 8.5 * aLeg;
  const bIn1 = -d * gJab.bStumbleClose;
  const bIn2 = -d * gJab.bStumbleClose + d * march2;
  const bIn3 = -d * gCross.bStumbleClose + d * march3;

  const rocked = clean ? phase(f, 16, 18) * (1 - ease(phase(f, 62, 72))) : 0;
  const c1 = clean ? (f < 16 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 16, 18))) * (1 - phase(f, 19, 24))) : 0;
  const c2 = clean ? (f < 29 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 29, 31))) * (1 - phase(f, 32, 37))) : 0;
  const c3 = clean ? (f < 46 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 46, 50))) * (1 - phase(f, 51, 54))) : 0;
  const w3 = clean ? whipEase(phase(f, 51, 56)) * (1 - ease(phase(f, 64, 73))) : 0;
  const stag3 = clean ? whipEase(phase(f, 52, 62)) * (1 - ease(phase(f, 64, 74))) : 0;
  const bEv = evade ? phase(f, 10, 18) * (1 - phase(f, 62, 73)) : 0;
  const bGuard = guard ? phase(f, 14, 20) * (1 - phase(f, 58, 70)) : 0;

  let bX, bY, bLean, bHeadDelta;
  if (clean) {
    const p1 = ease(phase(f, 4, 14)), p2 = ease(phase(f, 18, 26)), p3 = ease(phase(f, 32, 43)), pRet = ease(phase(f, 64, 74));
    const baseBx = lerp(lerp(lerp(0, bIn1, p1), bIn2, p2), bIn3, p3) * (1 - pRet);
    const duckY = lerp(lerp(lerp(0, gJab.bDuckHipY, p1), gJab.bDuckHipY, p2), gCross.bDuckHipY, p3) * (1 - ease(phase(f, 51, 64)));
    const duckL = lerp(lerp(lerp(0, gJab.bDuckLean, p1), gJab.bDuckLean, p2), gCross.bDuckLean, p3) * (1 - phase(f, 15, 16));
    bX = b0.hip[0] + baseBx + d * (1.8 * aLeg * c1 + 1.8 * aLeg * c2 + 2.0 * aLeg * c3 + 19 * bLeg * stag3);
    bY = b0.hip[1] + duckY + (3.4 * rocked + 1.4 * c1 + 1.6 * c2 + 2.4 * c3 + 3.2 * w3) * bLeg;
    bLean = duckL - 5.5 * rocked - 3.5 * c1 - 4.0 * c2 - 4.5 * c3 - 16.0 * w3;
    bHeadDelta = duckL * 0.25 - 22.0 * rocked - 24.0 * c1 - 24.0 * c2 - 26.0 * c3 - 18.0 * w3;
  } else if (evade) {
    bX = b0.hip[0] + d * 26 * bLeg * bEv; bY = b0.hip[1]; bLean = -14 * bEv; bHeadDelta = 0;
  } else {
    const p1 = ease(phase(f, 4, 14)), p2 = ease(phase(f, 18, 26)), p3 = ease(phase(f, 32, 43)), pRet = ease(phase(f, 60, 71));
    bX = b0.hip[0] + lerp(lerp(lerp(0, bIn1, p1), bIn2, p2), bIn3, p3) * (1 - pRet) + d * 6 * bLeg * bGuard;
    bY = b0.hip[1] + gCross.bDuckHipY * bGuard + 2.0 * bLeg * bGuard;
    bLean = gCross.bDuckLean * bGuard - 4.5 * bGuard; bHeadDelta = 0;
  }
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
  if (clean && (c1 > 0.15 || c2 > 0.15 || c3 > 0.1 || w3 > 0.2)) {
    snapHead(b, 2.0 * c1 + 2.0 * c2 + 2.2 * c3 + 2.6 * w3, -1.2 * c1 - 1.2 * c2 - 1.4 * c3 - 1.0 * w3);
  }

  const bFoot1 = bf0 + bIn1, bFoot2 = bf0 + bIn2, bFoot3 = bf0 + bIn3;
  const aLead1 = Math.min(af0 + d * (step1 + 1.0), bFoot1 - d * 12.5);
  const aLead2 = Math.min(af0 + d * (step2 + 1.0), bFoot2 - d * 12.5);
  const aLead3 = Math.min(af0 + d * (step3 + 1.0), bFoot3 - d * 12.5);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 13, bFoot1, 3.4], [18, 25, bFoot2, 3.4], [33, 42, bFoot3, 3.4], [55, 62, bf0 + d * 19 * bLeg, 3.4], [65, 74, bf0, 3.8]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 15, bf1 + bIn1 * 0.7, 3.4], [21, 28, bf1 + bIn2 * 0.85, 3.4], [36, 44, bf1 + bIn3 * 0.9, 3.4], [51, 58, bf1 + d * 19 * bLeg, 3.4], [67, 76, bf1, 3.8]], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[10, 18, bf0 + d * 26 * bLeg, 4.0], [62, 72, bf0, 4.0]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 20, bf1 + d * 26 * bLeg, 4.0], [64, 74, bf1, 4.0]], f, R), -6);
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 13, bFoot1, 3.6], [18, 25, bFoot2, 3.6], [33, 42, bFoot3 + d * 6 * bLeg, 3.6], [60, 70, bf0, 3.6]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 15, bf1 + bIn1 * 0.7, 3.6], [21, 28, bf1 + bIn2 * 0.85, 3.6], [36, 44, bf1 + bIn3 + d * 6 * bLeg, 3.6], [63, 73, bf1, 3.6]], f, R), -6);
  }

  if (guard && f >= 12 && f <= 62) { guardArms(b, b0, 9, 5); b.expression = 'fierce'; }
  else if (clean && f >= 16 && f <= 70) {
    const hp = Math.max(c1, c2, c3, w3);
    const outW = ease(phase(f, 60, 70));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -9, 11 - 5 * hp), plus(b.shoulders[0], -3, 16), plus(b.shoulders[1], -11, 10 - 4 * hp), plus(b.shoulders[1], -3, 16), outW, R);
    if (f <= 62) { b.hurt = 1; b.expression = 'hurt'; }
  } else idleDefGuard(b, b0, R);

  const aP1 = whipEase(phase(f, 2, 13)), aP2 = whipEase(phase(f, 18, 26)), aP3 = whipEase(phase(f, 33, 43)), aRet = ease(phase(f, 62, 72));
  const baseAx = lerp(lerp(lerp(0, step1, aP1), step2, aP2), step3, aP3) * (1 - aRet);

  const j1Snap = f === 14 ? 0.08 : f === 15 ? 0.54 : (f >= 16 && f <= 17) ? 1.0 : (f > 17 && f <= 22) ? (1 - ease(phase(f, 17, 22))) : 0;
  const j2Snap = f === 27 ? 0.08 : f === 28 ? 0.54 : (f >= 29 && f <= 30) ? 1.0 : (f > 30 && f <= 35) ? (1 - ease(phase(f, 30, 35))) : 0;
  const crCoil = ease(phase(f, 35, 43)) * (1 - phase(f, 44, 46));
  const crSnap = f === 44 ? 0.08 : f === 45 ? 0.52 : (f >= 46 && f <= 51) ? 1.0
    : f === 52 ? 0.72 : f === 53 ? 0.44 : f === 54 ? 0.22 : (f > 54 && f <= 63) ? 0.22 * (1 - ease(phase(f, 54, 63))) : 0;

  const jAny = Math.max(j1Snap, j2Snap);
  const aX = a0.hip[0] + d * (baseAx + 6.5 * jAny + 7.5 * aLeg * (c1 + c2) - 2.6 * crCoil + 10.0 * crSnap + 12.0 * aLeg * c3);
  const aY = a0.hip[1] + (1.8 * jAny + 2.8 * crCoil + 2.4 * crSnap + settleSpring(f, 54, 1.4)) * aLeg;
  const aLean = 7.0 * jAny - 5.5 * crCoil + 12.5 * crSnap;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.38 });

  if (jAny > 0.02) {
    a.hipYaw = -0.26 * jAny; a.chestYaw = -0.22 * jAny;
    a.shoulders[0] = [a.shoulders[0][0] + d * 7.8 * a0.size.chest * jAny, a.shoulders[0][1] + (shDrop + 1.8) * jAny];
  }
  if (crCoil > 0.02 || crSnap > 0.02) {
    a.hipYaw = -0.24 * crCoil + 0.54 * crSnap; a.chestYaw = -0.28 * crCoil + 0.44 * crSnap; a.supportYaw = 0.65 * crSnap;
    a.shoulders[1] = [a.shoulders[1][0] + d * (-2.0 * crCoil + 3.5 * crSnap), a.shoulders[1][1] + 0.8 * crSnap];
  }

  const sL = dashFoot(af0, [[2, 10, aLead1, 3.8], [18, 25, aLead2, 3.8], [34, 42, aLead3, 3.8], [62, 71, af0, 3.8]], f, R);
  const sR = dashFoot(af1, [[6, 14, af1 + d * (step1 - 1), 3.8], [21, 28, af1 + d * (step2 - 1), 3.8], [37, 45, af1 + d * (step3 + 2), 3.8], [65, 74, af1, 3.8]], f, R);
  if (crSnap > 0.02 && sR.grounded) sR.pitch += 6.0 * crSnap;
  if (crSnap > 0.02 && sL.grounded) sL.pitch += 4.0 * crSnap;
  applyWalkLeg(a, a0, 0, sL, -4);
  applyWalkLeg(a, a0, 1, sR, -4);

  const gL = plus(a.shoulders[0], d * 5.0 * aArm, 6.5 * aArm);
  const gLPole = plus(a.shoulders[0], -d * 2.0 * aArm, 15.5 * aArm);
  const gR = plus(a.shoulders[1], d * 12.5 * aArm, 4.5 * aArm);
  const gRPole = plus(a.shoulders[1], d * 5.0 * aArm, 14.5 * aArm);
  const gLFist = exactGuardFist(a, a0, 0, gL, gLPole, R);
  const gRFist = exactGuardFist(a, a0, 1, gR, gRPole, R);
  const poleLow0 = plus(a.shoulders[0], d * 2.5 * aArm, 14.5 * aArm);
  const crCoilPole = plus(a.shoulders[1], -d * 8.5 * aArm, 12.0 * aArm);
  const crPole = plus(a.shoulders[1], d * 3.5 * aArm, 12.0 * aArm);

  if (f <= 35) {
    const jTarg = clean ? [b.head[0] - d * 1.4, clamp(b.head[1] + 2.0, a.head[1] + 6.5 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1]] : [a.shoulders[0][0] + d * gJab.reachX, a.head[1] + 7.2 * a.size.head];
    setFistExact(a, a0, 0, mix(gLFist, jTarg, jAny), mix(gLPole, poleLow0, jAny), 0);
    setArmFlush(a, a0, 1, gR, gRPole);
    a.handDrive = [jAny, 0]; a.frontArm = 0;
    if (clean && (f === 16 || f === 29)) a.impactGlove = { hand: 0, length: 1.16, width: 1.08 };
  } else if (f <= 63) {
    const crCoilPt = plus(a.shoulders[1], d * 2.0 * aArm, 1.5 * aArm);
    const crTarg = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 2.0, a.head[1] + 7.0 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1]] : [a.shoulders[1][0] + d * gCross.reachX, a.head[1] + 7.4 * a.size.head];
    setArmFlush(a, a0, 0, gL, gLPole);
    a.frontArm = 0;
    if (f <= 43) { setFistExact(a, a0, 1, mix(gRFist, crCoilPt, crCoil), mix(gRPole, crCoilPole, crCoil), 0); }
    else if (f <= 51) {
      setFistExact(a, a0, 1, mix(crCoilPt, crTarg, crSnap), mix(crCoilPole, crPole, crSnap), 0);
      a.handDrive = [0, crSnap];
      if (clean && (f === 46 || f === 47)) a.impactGlove = { hand: 1, length: f === 46 ? 1.24 : 1.14, width: f === 46 ? 1.15 : 1.07 };
    } else {
      const retP = f === 52 ? 0.34 : f === 53 ? 0.64 : f === 54 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 54, 63));
      setFistExact(a, a0, 1, mix(crTarg, gRFist, retP), mix(crPole, gRPole, retP), 0);
      a.handDrive = [0, Math.max(0, 1 - retP)];
    }
  } else {
    setArmFlush(a, a0, 0, gL, gLPole);
    setArmFlush(a, a0, 1, gR, gRPole);
  }

  if (f >= 12 && f <= 56) a.expression = 'fierce';
  if (f >= 45 && f <= 50) a.roar = 1;

  if (f >= 70) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 70, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 70, 81);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.frame >= 46 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = f >= 44 && f <= 49 ? [plus(a.shoulders[1], d * 2, 4), plus(a.shoulders[1], d * 18, 3), a.fists[1].slice()] : [];
  const impactFrame = clean && (f === 46 || f === 47)
    ? { phase: f - 46, ink: '#14080c', accent: f === 46 ? '#ef4444' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 }
    : null;
  const hitstopJitter = clean && f >= 48 && f <= 50 ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleUFC335Combo(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'poatan-seuk-ppak':       return poatanSeukPpak(data, looks, f, beat, response, R);
    case 'poatan-calf-hook':       return poatanCalfHook(data, looks, f, beat, response, R);
    case 'pavlovich-sledge-blitz': return pavlovichSledgeBlitzCombo(data, looks, f, beat, response, R);
    case 'pavlovich-piston-cross': return pavlovichPistonCross(data, looks, f, beat, response, R);
    default: return null;
  }
}
