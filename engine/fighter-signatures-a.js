// fighter-signatures-a.js — Bespoke 0.01% Signature Animations for Fighters 1–6 (12 Moves)
//   1. Alex Pereira   : sig-pereira-left-hook (90F), sig-pereira-shortcut-calf (86F)
//   2. Sergei Pavlovich: sig-pavlovich-sledge-blitz (98F), sig-pavlovich-russian-upper (92F)
//   3. Tom Aspinall   : sig-aspinall-blitz-12 (88F), sig-aspinall-speed-tackle (104F)
//   4. Francis Ngannou: sig-ngannou-escort-upper (96F), sig-ngannou-predator-hook (98F)
//   5. Mike Tyson     : sig-tyson-peekaboo-64 (96F), sig-tyson-gazelle-hook (92F)
//   6. Jon Jones      : sig-jones-oblique-elbow (98F), sig-jones-standing-guillotine (104F)
//
// ALL 12 moves run strictly on the canonical make-weight MYTHIC_RIG with:
//   - Height-adaptive targeting (170cm..218cm), 0px foot slide (dashFoot), 0 flamingo knees
//   - Controlled Sakuga craft (stretch <= 0.32, gloveLen <= 1.60, exagRun <= 2F, squash 0.88..1.12)
//   - Full 3-branch reactivity (yield / guard / evade) & context-aware 6-expression choreography

import { sampleStrike } from './skill-strikes.js?v=20261219_224021_gemini';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';

export const whipEase = t => { t = Math.max(0, Math.min(1, t)); return 1 - (1 - t) ** 3.4; };
export const coilEase = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) * (.45 + .55 * t); };
export function settleSpring(f, landF, amp = 3.8) {
  const dt = f - landF;
  if (dt < 0 || dt > 9) return 0;
  return amp * Math.sin(dt * Math.PI / 3.4) * Math.exp(-dt * .44);
}

// Shared v2 height-adaptive solver: computes defender crouch/duck + closing steps so ANY height pairing
// (193 vs 191, 178 vs 218, etc.) buries power strikes DEEP across jaw in foreground (+10..+12px past chin, 0px whiff!)
export function solveStrikeGeometry(a0, b0, handJ, idealYOffset, reachScale, clean, guard, R, aHipBaseDx = 0, aLeanAtHit = 10) {
  const { rigBody, dist, clamp } = R;
  const d = a0.d || 1;
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const uLen = dist(a0.shoulders[handJ], a0.elbows[handJ]);
  const fLen = dist(a0.elbows[handJ], a0.hands[handJ]);
  const fistLen = dist(a0.hands[handJ], a0.fists[handJ]);
  const reachX = (uLen + fLen) * reachScale + fistLen;

  const aPreview = rigBody(a0, [a0.hip[0] + d * aHipBaseDx, a0.hip[1] + 2.2 * aLeg], aLeanAtHit, { headDelta: -aLeanAtHit * 0.4 });
  const idealY = aPreview.head[1] + idealYOffset * aPreview.size.head;

  let bDuckHipY = 0, bDuckLean = 0;
  if (clean || guard) {
    const baseLean = clean ? 6 : 4;
    const test0 = rigBody(b0, [b0.hip[0], b0.hip[1] + (clean ? 2.4 * bLeg : 1.6 * bLeg)], baseLean, { headDelta: clean ? 2 : 0 });
    const refY0 = clean ? (test0.head[1] + 2.0) : test0.chin[1];
    const dyNeed = idealY - refY0;
    if (dyNeed > 0) {
      bDuckHipY = (clean ? 2.4 * bLeg : 1.6 * bLeg) + clamp(dyNeed * 0.65, 0, 22.0);
      const rem = Math.max(0, dyNeed - clamp(dyNeed * 0.65, 0, 22.0));
      bDuckLean = clamp(baseLean + rem * 2.8, baseLean, clean ? 36 : 20);
    } else {
      bDuckHipY = clamp((clean ? 2.4 * bLeg : 1.6 * bLeg) + dyNeed, -2.5, 4.5 * bLeg);
      bDuckLean = baseLean;
    }
    const test1 = rigBody(b0, [b0.hip[0], b0.hip[1] + bDuckHipY], bDuckLean, { headDelta: clean ? bDuckLean * 0.25 : 0 });
    const refY1 = clean ? (test1.head[1] + 2.0) : test1.chin[1];
    bDuckHipY = clamp(bDuckHipY + (idealY - refY1), -3.0, 28.5);
  }
  const bPreview = rigBody(b0, [b0.hip[0], b0.hip[1] + bDuckHipY], bDuckLean, { headDelta: clean ? bDuckLean * 0.25 : 0 });
  const deepJawX = clean ? (bPreview.head[0] - d * 1.6) : bPreview.chin[0];
  const rawXGap = (deepJawX - aPreview.shoulders[handJ][0]) * d - reachX;
  const aStepClose = clamp(rawXGap * 0.68, -6 * aLeg, 30 * aLeg);
  const bStumbleClose = clean ? clamp(rawXGap - aStepClose, -12, 22 * bLeg)
    : guard ? clamp(rawXGap - aStepClose - 14, -14, 10 * bLeg) : 0;
  return { reachX, idealY, bDuckHipY, bDuckLean, aStepClose, bStumbleClose };
}

// Clean non-occluding standing guard for Right/Left defenders (replaces guardArms(b,b0,0,0) which dragged near forearm across own face!)
export function idleDefGuard(b, b0, R, low = 0) {
  const { setArmFlush, plus } = R;
  const bd = b.d || -1;
  const bArm = b.size?.arm || 1;
  const bHead = b.size?.head || 1;
  // Near guard hand (j=0) tucked cleanly at jaw/chest level — 0% own-face occlusion!
  setArmFlush(b, b0, 0, plus(b.shoulders[0], bd * 6.0 * bArm, (5.5 + low) * bArm), plus(b.shoulders[0], -bd * 2.0 * bArm, 15.5 * bArm));
  // Far lead hand (j=1) probing cleanly forward below brow line
  setArmFlush(b, b0, 1, plus(b.head, bd * 14.5 * bHead, (3.5 + low * 0.5) * bHead), plus(b.shoulders[1], bd * 4.0 * bArm, 14.5 * bArm));
}

// Shin-relative airborne foot normalization (permanently eliminates both -20deg elf-shoe curl & ballerina toe-point!)
export function fixAirborneFootNatural(p, j, R, deltaDeg = 10, minPitch = 2, maxPitch = 20) {
  const { setSoleClean, clamp } = R;
  const d = p.d || 1;
  const k = p.knees[j], an = p.ankles[j];
  const shinAng = Math.atan2(an[1] - k[1], (an[0] - k[0]) * d) * 180 / Math.PI;
  const pitch = clamp(shinAng - 90 + deltaDeg, minPitch, maxPitch);
  const rad = Math.PI / 180;
  const scale = p.size.foot * (j ? 0.93 : 1);
  const offX = (5.45 * scale * Math.cos(pitch * rad) - 7.2 * Math.sin(pitch * rad)) * d;
  const offY = 5.45 * scale * Math.sin(pitch * rad) + 7.2 * Math.cos(pitch * rad);
  const ballY = Math.min(139.2, an[1] + offY);
  setSoleClean(p, j, [an[0] + offX, ballY], pitch, false);
  p.ankles[j] = p.soles[j](-1.45, -4.9);
}

// Low-skimming athletic stride (3.8px max lift, flat/dorsiflexed airborne sole -> ZERO ballerina stumble talons!)
export function dashFoot(homeX, steps, f, R, baseY = 140.4) {
  const { clamp, lerp } = R;
  let x = homeX;
  for (const [a, b, toX, lift = 4.2] of steps) {
    if (f < a) return { x, y: baseY, pitch: 0, grounded: true };
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const prog = whipEase(clamp((t - .15) / .68, 0, 1));
    const y = baseY - clamp(lift, 3.0, 4.2) * arc;
    return { x: lerp(x, toX, prog), y, pitch: -2.0 * arc, grounded: y >= 137.4 };
  }
  return { x, y: baseY, pitch: 0, grounded: true };
}

// Controlled Sakuga strike punch — respects athletic proportions (stretch <= 0.34, gloveLen <= 1.62)
export function applySigPunch(p, base, j, target, pole, opts, R) {
  const { setFistExact, dist, local, rad } = R;
  const { stretch = 0, gloveLen = 1, gloveWid = 1, drive = 1, sakuga = false } = opts || {};
  setFistExact(p, base, j, target, pole, 0);
  if (drive > 0) {
    p.handDrive = p.handDrive ? p.handDrive.slice() : [0, 0];
    p.handDrive[j] = drive;
  }
  const sClamped = Math.min(0.32, Math.max(0, stretch));
  if (sClamped > 0) {
    const sh = p.shoulders[j];
    const extend = pt => [sh[0] + (pt[0] - sh[0]) * (1 + sClamped), sh[1] + (pt[1] - sh[1]) * (1 + sClamped)];
    p.elbows[j] = extend(p.elbows[j]);
    p.hands[j] = extend(p.hands[j]);
    const fa = Math.atan2(p.hands[j][1] - p.elbows[j][1], (p.hands[j][0] - p.elbows[j][0]) * p.d) / rad;
    p.fistAngles[j] = fa;
    p.fists[j] = local(p.hands[j], p.d, fa)(dist(base.hands[j], base.fists[j]) * Math.min(1.32, Math.max(1, gloveLen * .82)), 0);
  }
  const gl = Math.min(1.62, gloveLen), gw = Math.min(1.42, gloveWid);
  if (gl > 1.01 || gw > 1.01) p.impactGlove = { hand: j, length: gl, width: gw };
  if (sakuga) p.sakugaArm = j;
}

export function applySigElbow(p, base, j, target, opts, R) {
  const { dist, local, plus, rad } = R;
  const { exag = 1, scaleEl = 1, scaleSh = 1, accent = 0, foldDx = -11, foldDy = 5, sakuga = false } = opts || {};
  const sh = p.shoulders[j], uLen = dist(base.shoulders[j], base.elbows[j]), fLen = dist(base.elbows[j], base.hands[j]);
  const dx = target[0] - sh[0], dy = target[1] - sh[1], sp = Math.max(.01, Math.hypot(dx, dy));
  const len = Math.min(uLen * Math.min(1.22, exag), sp);
  p.elbows[j] = [sh[0] + dx * len / sp, sh[1] + dy * len / sp];
  const foldW = plus(p.elbows[j], p.d * foldDx, foldDy);
  const fDx = foldW[0] - p.elbows[j][0], fDy = foldW[1] - p.elbows[j][1], fSp = Math.max(.01, Math.hypot(fDx, fDy));
  p.hands[j] = [p.elbows[j][0] + fDx * fLen / fSp, p.elbows[j][1] + fDy * fLen / fSp];
  const fa = Math.atan2(p.hands[j][1] - p.elbows[j][1], (p.hands[j][0] - p.elbows[j][0]) * p.d) / rad;
  p.fistAngles[j] = fa;
  p.fists[j] = local(p.hands[j], p.d, fa)(dist(base.hands[j], base.fists[j]), 0);
  if (scaleEl > 1.01 || scaleSh > 1.01) {
    p.partScales = { ...(p.partScales || {}), ['shoulders/' + j]: Math.min(1.18, scaleSh), ['elbows/' + j]: Math.min(1.24, scaleEl) };
  }
  if (accent > 0) p.elbowAccent = { hand: j, amount: accent };
  if (sakuga) p.sakugaArm = j;
}

export function exactGuardFist(p, base, j, wristPt, pole, R) {
  R.setArmFlush(p, base, j, wristPt, pole);
  return p.fists[j].slice();
}

export function blendDefArmsToIdle(b, b0, w0, p0, w1, p1, outT, R) {
  if (outT <= 0.001) {
    R.setArmFlush(b, b0, 0, w0, p0);
    R.setArmFlush(b, b0, 1, w1, p1);
    return;
  }
  idleDefGuard(b, b0, R);
  const g0 = b.hands[0].slice(), g1 = b.hands[1].slice();
  const gp0 = b.elbows[0].slice(), gp1 = b.elbows[1].slice();
  R.setArmFlush(b, b0, 0, R.mix(w0, g0, outT), R.mix(p0, gp0, outT));
  R.setArmFlush(b, b0, 1, R.mix(w1, g1, outT), R.mix(p1, gp1, outT));
}

export function snapHead(p, dx, dy) {
  const hs = p.size?.head || 1, len = Math.hypot(dx, dy);
  if (len > 4.2) { dx *= 4.2 / len; dy *= 4.2 / len; }
  p.head = [p.head[0] + dx * hs, p.head[1] + dy * hs];
  p.chin = [p.chin[0] + dx * hs, p.chin[1] + dy * hs];
}

export function getIdleEnds(data, looks, f, blendStart, R) {
  const { idlePose, BASE_IDS } = R;
  const idleLen0 = data.clips.idle[BASE_IDS[looks[0].base]].length;
  const idleLen1 = data.clips.idle[BASE_IDS[looks[1].base]].length;
  return [
    idlePose(data, Math.max(0, f - blendStart) % idleLen0, looks[0], 0),
    idlePose(data, Math.max(0, f - blendStart) % idleLen1, looks[1], 1),
  ];
}

// ═════════════════════════════════════════════════════════════════════════════
// 1. ALEX PEREIRA ①: sig-pereira-left-hook (90F · feint@14, hook@36 hold 6)
//    v2 Real-Fight Craft: Silent Moai step-in -> genuine low-lead body bait (F14)
//    pulling defender's hands down -> compact chest-height coil (0 face occlusion)
//    -> lead-foot pivot + deep foreground 90° stone-hand jaw bury (+10..+12px)
//    -> continuous live crush (F36..42) -> violent stagger & non-ballerina footwork!
// ═════════════════════════════════════════════════════════════════════════════
function sigPereiraLeftHook(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, clamp } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1;

  const geom = solveStrikeGeometry(a0, b0, 0, 8.0, 0.885, clean, guard, R, 4.0, 10.0);
  const shDrop = 2.6 * a0.size.torso;

  // ── Defender (b): visibly bites low on Poatan's body feint (F12..34) -> IMMEDIATE violent jaw snap on F36 -> clean flat-footed stagger!
  const baitDrop = phase(f, 10, 14) * (1 - phase(f, 35, 37));
  const bCloseProg = ease(phase(f, 10, 26)) * (1 - phase(f, 42, 52));
  const bCrush = clean ? (f < 36 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 36, 41))) * (1 - phase(f, 42, 45))) : 0;
  const bWhip = clean ? whipEase(phase(f, 42, 46)) * (1 - ease(phase(f, 56, 72))) : 0;
  const bStagOut = clean ? whipEase(phase(f, 43, 55)) * (1 - ease(phase(f, 65, 78))) : 0;
  const bEv = evade ? phase(f, 26, 34) * (1 - phase(f, 62, 76)) : 0;
  const bGuardPush = guard ? whipEase(phase(f, 42, 47)) * (1 - ease(phase(f, 56, 70))) : 0;

  let bX, bY, bLean, bHeadDelta;
  if (clean) {
    const preDuckW = phase(f, 10, 20) * (1 - phase(f, 35, 36));
    bX = b0.hip[0] - d * geom.bStumbleClose * bCloseProg + d * (1.8 * bLeg * bCrush + 20 * bLeg * bStagOut);
    bY = b0.hip[1] + geom.bDuckHipY * phase(f, 10, 22) * (1 - phase(f, 42, 56))
      + (2.4 * bLeg * bCrush + 3.4 * bLeg * bWhip + settleSpring(f, 54, 1.8) * bLeg);
    bLean = geom.bDuckLean * preDuckW + 7.0 * baitDrop * (1 - phase(f, 34, 36)) - 4.5 * bCrush - 20.5 * bWhip;
    bHeadDelta = geom.bDuckLean * 0.25 * preDuckW - 32.0 * bCrush - 26.0 * bWhip;
  } else if (evade) {
    bX = b0.hip[0] + d * 24 * bLeg * bEv;
    bY = b0.hip[1];
    bLean = -15 * bEv;
    bHeadDelta = 0;
  } else {
    const gW = phase(f, 14, 28) * (1 - phase(f, 56, 70));
    bX = b0.hip[0] - d * geom.bStumbleClose * bCloseProg + d * 7 * bLeg * bGuardPush;
    bY = b0.hip[1] + geom.bDuckHipY * gW + 2.0 * bLeg * bGuardPush;
    bLean = geom.bDuckLean * gW - 5.5 * bGuardPush;
    bHeadDelta = 0;
  }
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
  if (clean && (bCrush > 0.1 || bWhip > 0.2)) {
    snapHead(b, 2.2 * bCrush + 2.8 * bWhip, -1.4 * bCrush - 1.0 * bWhip);
  }

  // Backward stagger biomechanics: low-lift flat-sole shuffle with athletic airDev=-6 (ZERO ballerina rear-foot talon!)
  if (clean) {
    const bFrontIn = bf0 - d * geom.bStumbleClose;
    const bRearIn = bf1 - d * geom.bStumbleClose * 0.65;
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[11, 20, bFrontIn, 3.4], [47, 54, bf0 + d * 20 * bLeg, 3.4], [65, 75, bf0, 3.8]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[15, 24, bRearIn, 3.4], [43, 50, bf1 + d * 20 * bLeg, 3.4], [68, 78, bf1, 3.8]], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 24 * bLeg, 4.0], [62, 73, bf0, 4.0]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 24 * bLeg, 4.0], [65, 76, bf1, 4.0]], f, R), -6);
  } else {
    const bGFront = bf0 - d * geom.bStumbleClose;
    const bGRear = bf1 - d * geom.bStumbleClose * 0.6;
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[12, 22, bGFront, 3.6], [42, 48, bf0 + d * 7 * bLeg, 3.6], [58, 70, bf0, 3.6]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[16, 26, bGRear, 3.6], [44, 50, bf1 + d * 7 * bLeg, 3.6], [61, 73, bf1, 3.6]], f, R), -6);
  }

  if (guard && f >= 30 && f <= 56) {
    guardArms(b, b0, 8, 5);
    b.expression = 'fierce';
  } else if (clean && f >= 36 && f <= 68) {
    const rw = phase(f, 35, 38) * (1 - phase(f, 54, 62));
    const outW = ease(phase(f, 58, 68));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -10, 2 + 4 * (1 - rw)), plus(b.shoulders[0], -4, 15), plus(b.shoulders[1], -11, 5), plus(b.shoulders[1], -3, 16), outW, R);
    if (f <= 62) { b.hurt = 1; b.expression = 'hurt'; }
  } else if (baitDrop > 0.15 && !evade) {
    // Defender unmistakably drops BOTH hands low in front of ribs to parry Poatan's low body jab feint (forward-facing, |fa|<55deg!)
    const bd = b.d;
    setArmFlush(b, b0, 0, mix(plus(b.shoulders[0], bd * 14, 4.5), plus(b.shoulders[0], bd * 14, 13.5), baitDrop), plus(b.shoulders[0], bd * 2, 16));
    setArmFlush(b, b0, 1, mix(plus(b.shoulders[1], bd * 14, 3.5), plus(b.shoulders[1], bd * 15, 12.5), baitDrop), plus(b.shoulders[1], bd * 4, 16));
    b.expression = 'startle';
  } else {
    idleDefGuard(b, b0, R);
  }

  // ── Attacker (a): Silent Moai step-in -> level-drop low bait (F14) -> compact chest coil (F26..33) -> deep 90° left hook (F36..42)!
  const stepProg = whipEase(phase(f, 3, 16));
  const stepBack = ease(phase(f, 60, 76));
  const feintDip = pulse(f, 8, 14, 24);
  const hookCoil = phase(f, 23, 33) * (1 - phase(f, 34, 36));
  let hookSnap = 0;
  if (f === 34) hookSnap = 0.08;
  else if (f === 35) hookSnap = 0.54;
  else if (f >= 36 && f <= 42) hookSnap = 1.0;
  else if (f === 43) hookSnap = 0.72;
  else if (f === 44) hookSnap = 0.44;
  else if (f === 45) hookSnap = 0.22;
  else if (f > 45 && f <= 56) hookSnap = 0.22 * (1 - ease(phase(f, 45, 56)));

  const pivotTurn = f < 33 ? 0 : f <= 36 ? ease(phase(f, 33, 36)) : f <= 42 ? 1.0 : (1 - ease(phase(f, 42, 56)));
  const aFollowCrush = clean ? (f < 36 ? 0 : (0.78 + 0.22 * whipEase(phase(f, 36, 41))) * (1 - phase(f, 42, 54))) : 0;
  const aX = a0.hip[0] + d * (geom.aStepClose * stepProg * (1 - stepBack) - 3.6 * hookCoil + 4.4 * hookSnap + 11.2 * aLeg * aFollowCrush);
  const aY = a0.hip[1] + (5.2 * feintDip + 3.4 * hookCoil + 2.2 * pivotTurn + settleSpring(f, 44, 1.4)) * aLeg;
  const aLean = 7.5 * feintDip - 7.0 * hookCoil + 10.0 * pivotTurn;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.42 });
  if (hookCoil > 0.02 || pivotTurn > 0.02) {
    a.hipYaw = 0.24 * hookCoil - 0.52 * pivotTurn - 0.08 * aFollowCrush;
    a.chestYaw = 0.30 * hookCoil - 0.36 * pivotTurn;
    a.supportYaw = 0.72 * pivotTurn;
    a.shoulders[0] = [a.shoulders[0][0] + d * (-2.0 * hookCoil + 1.2 * pivotTurn), a.shoulders[0][1] + shDrop * pivotTurn];
  }

  const stepLead = dashFoot(af0, [[3, 12, Math.min(af0 + d * (geom.aStepClose + 1), bf0 - d * geom.bStumbleClose - d * 9.5), 4.0], [60, 72, af0, 4.0]], f, R);
  const stepRear = dashFoot(af1, [[8, 17, af1 + d * (geom.aStepClose - 1), 4.0], [64, 76, af1, 4.0]], f, R);
  if (pivotTurn > 0.02 && stepLead.grounded) stepLead.pitch += 5 * pivotTurn;
  if (pivotTurn > 0.02 && stepRear.grounded) stepRear.pitch += 8 * pivotTurn;
  applyWalkLeg(a, a0, 0, stepLead, -4);
  applyWalkLeg(a, a0, 1, stepRear, -4);

  // Rear guard hand (j=1) clearly visible beside chest/chin WITHOUT jamming behind opponent's forehead!
  setArmFlush(a, a0, 1, plus(a.shoulders[1], d * 12.0 * aArm, 4.5 * aArm), plus(a.shoulders[1], d * 5, 14));

  // Lead left hand (j=0): clear extended low body-jab feint (F14) -> compact chest coil -> deep foreground 90° jaw bury!
  const lowGuardFist = plus(a.hip, d * 17 * aArm, -10 * a.size.torso);
  const feintFist = plus(a.hip, d * 30 * aArm, -8 * a.size.torso);
  const coilFist = plus(a.shoulders[0], d * 2.5 * aArm, 6.0 * aArm);
  const hookY = a.head[1] + 8.0 * a.size.head;
  let hookTarget;
  if (clean) {
    hookTarget = [b.head[0] - d * 1.6, clamp(b.head[1] + 2.2, a.head[1] + 7.6 * a.size.head, a.head[1] + 9.2 * a.size.head)];
  } else if (guard) {
    hookTarget = [b.fists[0][0] - d * 0.5, clamp(b.fists[0][1], a.head[1] + 6.8 * a.size.head, a.head[1] + 9.4 * a.size.head)];
  } else {
    hookTarget = [a.shoulders[0][0] + d * geom.reachX, hookY];
  }
  const hookPole = plus(a.shoulders[0], d * 2.5 * aArm, 11.2 * aArm);
  const coilPole = plus(a.shoulders[0], -d * 7.5 * aArm, 13.0 * aArm);

  if (clean && (f === 36 || f === 37)) {
    a.impactGlove = { hand: 0, length: f === 36 ? 1.22 : 1.12, width: f === 36 ? 1.14 : 1.06 };
  }

  if (f <= 22) {
    const startW = mix(lowGuardFist, feintFist, feintDip);
    setFistExact(a, a0, 0, startW, hookPole, 0);
  } else if (f <= 33) {
    const toCoil = ease(phase(f, 23, 33));
    setFistExact(a, a0, 0, mix(lowGuardFist, coilFist, toCoil), mix(hookPole, coilPole, toCoil), 0);
  } else if (f <= 42) {
    const arcY = f === 35 ? 2.2 * aArm : 0;
    const goal = [lerp(coilFist[0], hookTarget[0], hookSnap), lerp(coilFist[1], hookTarget[1], hookSnap) + arcY];
    setFistExact(a, a0, 0, goal, mix(coilPole, hookPole, hookSnap), 0);
    a.handDrive = [hookSnap, 0];
    a.frontArm = 0;
  } else if (f <= 56) {
    const retProg = f === 43 ? 0.34 : f === 44 ? 0.64 : f === 45 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 45, 56));
    const arcY = (f === 43 || f === 44) ? 2.4 * aArm : 0;
    setFistExact(a, a0, 0, [lerp(hookTarget[0], lowGuardFist[0], retProg), lerp(hookTarget[1], lowGuardFist[1], retProg) + arcY], hookPole, 0);
    a.handDrive = [Math.max(0, 1 - retProg), 0];
    a.frontArm = 0;
  } else {
    setFistExact(a, a0, 0, lowGuardFist, hookPole, 0);
  }

  if (f >= 14 && f <= 62) a.expression = 'fierce';
  if (f >= 35 && f <= 41) a.roar = 1;

  if (f >= 77) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 77, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 77, 89);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[0].slice();
  const trail = f >= 34 && f <= 39 ? [coilFist, plus(a.shoulders[0], d * 16, 4), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 36 || f === 37)
    ? { phase: f - 36, ink: '#0f172a', accent: f === 36 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.14 }
    : null;
  const hitstopJitter = clean && f >= 38 && f <= 40 ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. ALEX PEREIRA ②: sig-pereira-shortcut-calf (86F · calf@26 hold 3, hook@48 hold 6)
//    Derived from canonical calf-kick (sampleStrike) + canonical check-hook/short-hook
//    biomechanics. Pereira differences layered on top: no switch step, upright zero-tell
//    torso, low lead guard, upper-half front-shin calf hit, tight chin-height left hook
//    with elbow below shoulder (0 own-face occlusion) and pinned hold-window contact.
// ═════════════════════════════════════════════════════════════════════════════
const PEREIRA_CALF_PROTO = {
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

function solveShinTarget(a, root, goal, shinContact, kneeHint) {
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
  // Forward knee bend (side = -1 for d=+1)
  const side = -(a.d || 1);
  const knee = [midX - side * vy * bend / len, midY + side * vx * bend / len];
  const ankle = [knee[0] + (goal[0] - knee[0]) / shinContact, knee[1] + (goal[1] - knee[1]) / shinContact];
  return { knee, ankle };
}

export function samplePereiraCalfPhase(data, looks, f, response, R) {
  const { clonePose, setArmFlush, setSoleClean, placeLeg, ensureShortsSafe, phase, mix, plus } = R;
  const beat0 = PEREIRA_CALF_PROTO.beats[0];
  const raw = sampleStrike(data, looks, PEREIRA_CALF_PROTO, f, beat0, { response });
  const a = clonePose(raw.poses[0]);
  const b = clonePose(raw.poses[1]);
  const clean = response === 'yield', guard = response === 'guard';
  const aLeg = a.size?.leg || 1, bLeg = b.size?.leg || 1;
  const d = a.d || 1;

  // 1. Proximal-to-distal kinematic chain (pelvis F22..23 -> knee F25 -> ankle F26)
  //    Keep clean daylight between kicking leg and support leg on F24..F25 (no vertical leg merge or shorts pinch!)
  if (f >= 19 && f <= 34) {
    const pelvLead = phase(f, 20, 23) * (1 - phase(f, 29, 34));
    a.hipYaw = (a.hipYaw || 0) - 0.22 * pelvLead * (1 - phase(f, 24, 26));
    if (f === 24 || f === 25) {
      const u = Math.hypot(a.knees[0][0] - a.roots[0][0], a.knees[0][1] - a.roots[0][1]);
      const v = Math.hypot(a.ankles[0][0] - a.knees[0][0], a.ankles[0][1] - a.knees[0][1]);
      const rad = Math.PI / 180;
      // F24: rear thigh cocked clearly behind support leg; F25: knee drives ahead while preserving pelvis->knee->ankle peak order!
      const thighDeg = f === 24 ? 106 : 62;
      const shinDeg = f === 24 ? 148 : 130;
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

  // 2. Live calf-kick knee-buckle & hip drop STARTING AT F27 (during shin contact, zero mannequin freeze!)
  //    Run BEFORE solveShinTarget so Pereira's chopping shin stays 0.0px locked onto Pavlovich's buckling upper shin!
  if (clean && f >= 27 && f <= 34) {
    const buck = phase(f, 26, 31);
    const dropY = 4.8 * bLeg * buck;
    const pitchFwd = 9.0 * buck;
    const bRearBall = b.soles[1](4, 2.3);
    const bFrontBall = b.soles[0](4, 2.3);
    // Start inward buckle on F27..29 (during contact!) before full hop/recoil on F30..34
    const inBuckleX = f <= 29 ? d * 2.2 * phase(f, 26, 29) : 0;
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
    const frontGrounded = bFrontBall[1] >= 139.2 && f <= 29;
    placeLeg(b, raw.poses[1], 0, [bFrontBall[0] + inBuckleX, bFrontBall[1]], 0, frontGrounded, 20);
    // Force natural gravity-drooped airborne ankle on F30..34 while preserving pushed-back bFrontBall X (S4 force transfer!)
    if (!frontGrounded) {
      setSoleClean(b, 0, [bFrontBall[0] + inBuckleX, bFrontBall[1]], 6, false);
      b.ankles[0] = b.soles[0](-1.45, -4.9);
    }
    // Defender reacts to calf kick by dropping lead glove slightly toward hurt leg (real MMA opening for left hook!)
    if (f >= 30) {
      const checkDrop = phase(f, 29, 34);
      setArmFlush(b, b, 0, mix(b.hands[0], plus(b.shoulders[0], -5, 13), checkDrop * 0.75), plus(b.shoulders[0], -1, 16));
    }
  }

  // 3. Refine clean calf-kick impact onto upper half of defender's front shin (t ~ 0.36 <= 0.55)
  //    Full snap lands ON F26 (held F26..F29) with extended Muay Thai instep (pitch=+4, ankleDev~+40 deg — zero rigid elf-shoe!).
  if (clean && f >= 26 && f <= 30) {
    const wAim = f <= 29 ? 1.0 : 0.45;
    const upperShin = mix(b.knees[0], b.ankles[0], 0.36);
    const solved = solveShinTarget(a, a.roots[1], upperShin, 0.74, a.knees[1]);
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

  // Unconditionally normalize retracting kicking foot on F29..33 & separate kicking leg from support leg (ZERO monopod stack on F31!)
  if (f >= 29 && f <= 33) {
    const sep = (f === 30 || f === 31) ? 5.5 : 3.5;
    a.knees[1] = [a.knees[1][0] - d * sep * 0.7, a.knees[1][1]];
    a.ankles[1] = [a.ankles[1][0] - d * sep, a.ankles[1][1]];
    fixAirborneFootNatural(a, 1, R, 12, 4, 20);
  }
  // Keep defender's non-hurt standing guard cleanly off his own face on early calf frames
  if (f < 30 && !guard) {
    idleDefGuard(b, raw.poses[1], R);
  }

  // 4. Pereira low lead guard + genuine Muay Thai kicking-side counterbalance whip & visibly framed far guard hand (0 vanished arm!)
  const lowW = phase(f, 1, 8);
  const kickBal = phase(f, 22, 26) * (1 - phase(f, 29, 34));
  const lowWrist = mix(plus(a.hip, d * 15 * a.size.arm, -10 * a.size.torso), plus(a.shoulders[0], -d * 6 * a.size.arm, 11 * a.size.arm), 0.72 * kickBal);
  const idleLead = a.hands[0];
  setArmFlush(a, a, 0, mix(idleLead, lowWrist, lowW), plus(a.shoulders[0], -d * 2 * kickBal, 16));
  // Keep far guard glove (j=1) visibly framed forward-high beside cheek/chest so BOTH gloves read cleanly on F24..31!
  const rearCheck = plus(a.head, d * 15.5 * a.size.head, 2.5 * a.size.head);
  setArmFlush(a, a, 1, mix(a.hands[1], rearCheck, lowW), plus(a.shoulders[1], d * 5, 14));

  if (f >= 20 && f <= 34) a.expression = 'fierce';
  if (f >= 25 && f <= 28) a.roar = 1;
  if (clean && f >= 26 && f <= 34) b.hurt = 1;
  if (guard && f >= 23 && f <= 31) b.expression = 'fierce';
  ensureShortsSafe(a, raw.poses[0], 0, true, 18);
  ensureShortsSafe(a, raw.poses[0], 1, f < 17 || f >= 34, 18);
  return { a, b, actor0: raw.poses[0], rival0: raw.poses[1] };
}

function sigPereiraShortcutCalf(data, looks, f, beat, response, R) {
  const {
    rigBody, shiftPose, applyWalkLeg, ensureShortsSafe,
    setArmFlush, setFistExact, guardArms, blendToIdle, phase, ease, lerp, mix, plus, clamp, dist
  } = R;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  // Phase 1 (F0..F34): canonical calf-kick derivation with Pereira signature differences
  if (f <= 34) {
    const p1 = samplePereiraCalfPhase(data, looks, f, response, R);
    const { a, b } = p1;
    const point = mix(a.knees[1], a.ankles[1], 0.74);
    const trail = f >= 23 && f <= 29 ? [[a.hip[0] + 8, 134], [a.hip[0] + 22, 130], point.slice()] : [];
    return {
      poses: [a, b],
      point,
      trail,
      impactFrame: null,
      hitstopJitter: 0,
      defenderSquash: null,
      response,
      order: [1, 0],
      layers: [[1, 63], [0, 63]],
    };
  }

  // Phase 2 (F35..F85): seamless handoff from F34 landing -> compact chin-height check left hook (F48, hold 6)
  const p0Raw = sampleStrike(data, looks, PEREIRA_CALF_PROTO, 0, PEREIRA_CALF_PROTO.beats[0], { response });
  const a0 = p0Raw.poses[0];
  const b0 = p0Raw.poses[1];
  const p34 = samplePereiraCalfPhase(data, looks, 34, response, R);
  const a34 = p34.a, b34 = p34.b;
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const aArm = a0.size?.arm || 1;
  const d = a0.d || 1;

  const a0LeadX = a0.soles[0](4, 2.3)[0], a0RearX = a0.soles[1](4, 2.3)[0];
  const a34LeadX = a34.soles[0](4, 2.3)[0], a34RearX = a34.soles[1](4, 2.3)[0];
  const b0LeadX = b0.soles[0](4, 2.3)[0], b0RearX = b0.soles[1](4, 2.3)[0];
  const b34LeadX = b34.soles[0](4, 2.3)[0], b34RearX = b34.soles[1](4, 2.3)[0];

  const uLen = dist(a0.shoulders[0], a0.elbows[0]);
  const fLen = dist(a0.elbows[0], a0.hands[0]);
  const fistLen = dist(a0.hands[0], a0.fists[0]);
  // 0.87 arm span gives unmistakable bent-elbow hook silhouette while keeping elbow_y - sh_y <= 9.5 & 0% face occlusion
  const compactReachX = (uLen + fLen) * 0.886 + fistLen;

  // Compute exact attacker F48 torso pose (before closing step) & target hook height below own head center
  const a34Dx = a34.hip[0] - a0.hip[0];
  const aHookPreview = rigBody(a0, [a34.hip[0] + d * 4.2, a0.hip[1] + 2.2 * aLeg], 9.0, { headDelta: -3.6 });
  const shDrop = 2.6 * a0.size.torso;
  const idealHookY = aHookPreview.head[1] + 8.1 * aHookPreview.size.head;

  // Height-adaptive defender crouch/buckle at F48 (exact solver so b.head[1] + 2.0 === idealHookY on BOTH pereira/pavlovich AND tyson/choi!)
  let bDuckHipY = 0, bDuckLean = 0;
  if (clean || guard) {
    const baseLean = clean ? 7 : 5;
    const test0 = rigBody(b0, [b0.hip[0], b0.hip[1] + (clean ? 3.2 * bLeg : 2.0 * bLeg)], baseLean, { headDelta: clean ? 2 : 0 });
    const refY0 = clean ? (test0.head[1] + 2.0) : test0.chin[1];
    const dyNeed = idealHookY - refY0;
    if (dyNeed > 0) {
      bDuckHipY = (clean ? 3.2 * bLeg : 2.0 * bLeg) + clamp(dyNeed * 0.65, 0, 22.0);
      const rem = Math.max(0, dyNeed - clamp(dyNeed * 0.65, 0, 22.0));
      bDuckLean = clamp(baseLean + rem * 2.8, baseLean, clean ? 38 : 22);
    } else {
      bDuckHipY = clamp((clean ? 3.2 * bLeg : 2.0 * bLeg) + dyNeed, -1.5, 4.5 * bLeg);
      bDuckLean = baseLean;
    }
    const test1 = rigBody(b0, [b0.hip[0], b0.hip[1] + bDuckHipY], bDuckLean, { headDelta: clean ? bDuckLean * 0.28 : 0 });
    const refY1 = clean ? (test1.head[1] + 2.0) : test1.chin[1];
    bDuckHipY = clamp(bDuckHipY + (idealHookY - refY1), -2.0, 28.5);
  }
  const bHookPreview = rigBody(b0, [b0.hip[0], b0.hip[1] + bDuckHipY], bDuckLean, { headDelta: clean ? bDuckLean * 0.28 : 0 });

  // Exact horizontal gap solver so at F48, Pereira's fist drives DEEP across defender's jaw/cheek
  // (b.head[0] - d * 1.6 = +11px past outer chin outline -> S8 foreground bite + S9 deep jaw penetration!)
  const deepJawX = clean ? (bHookPreview.head[0] - d * 1.6) : bHookPreview.chin[0];
  const rawXGap = (deepJawX - aHookPreview.shoulders[0][0]) * d - compactReachX;
  const aStepClose = clamp(rawXGap * 0.64, 0, 26 * aLeg);
  const bStumbleClose = clean ? clamp(rawXGap - aStepClose, -10, 22 * bLeg)
    : guard ? clamp(rawXGap - aStepClose - 15, -14, 10 * bLeg) : 0;

  // ── Defender (b) F35..F85 ───────────────────────────────────────────────────
  // LIVE IMPACT CRUSH starting IMMEDIATELY ON F48 (0.72 immediate violent head snap -> zero frozen upright F48!)
  const bSettleFrom34 = phase(f, 34, 43);
  const bCrush = clean ? (f < 48 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 48, 53))) * (1 - phase(f, 54, 57))) : 0;
  const bWhip = clean ? whipEase(phase(f, 54, 58)) * (1 - ease(phase(f, 65, 78))) : 0;
  const bStagOut = clean ? whipEase(phase(f, 55, 65)) * (1 - ease(phase(f, 69, 80))) : 0;
  const bEvadeOut = evade ? phase(f, 38, 46) * (1 - phase(f, 64, 76)) : 0;
  const bGuardPush = guard ? whipEase(phase(f, 54, 59)) * (1 - ease(phase(f, 64, 76))) : 0;

  const b34HipDx = b34.hip[0] - b0.hip[0];
  const b34HipDy = b34.hip[1] - b0.hip[1];
  let bHipX, bHipY, bLean, bHeadDelta;
  if (clean) {
    // Defender stays visibly hunched & grimacing from calf kick RIGHT INTO F48 (zero upright calm reset at F45..47!)
    const preDuckW = 1 - phase(f, 47, 48);
    const wob = f >= 36 && f <= 47 ? Math.sin(phase(f, 36, 47) * Math.PI * 2.2) * (1 - phase(f, 45, 48)) : 0;
    const preStumbleX = lerp(b34HipDx, -d * bStumbleClose, bSettleFrom34) * (1 - phase(f, 54, 62));
    bHipX = b0.hip[0] + preStumbleX + d * (1.8 * wob + 1.8 * bLeg * bCrush + 18 * bLeg * bStagOut);
    bHipY = b0.hip[1] + lerp(b34HipDy, Math.max(bDuckHipY, 3.6 * bLeg), bSettleFrom34) * (1 - phase(f, 54, 66))
      + (1.2 * Math.abs(wob) + 2.4 * bLeg * bCrush + 3.2 * bLeg * bWhip);
    bLean = lerp(b34.lean - b0.lean, Math.max(bDuckLean, 10.5), bSettleFrom34) * preDuckW
      + 3.5 * wob - 4.5 * bCrush - 20.5 * bWhip;
    bHeadDelta = lerp(-4, Math.max(bDuckLean * 0.28, 3), bSettleFrom34) * preDuckW
      + 2.0 * wob - 32.0 * bCrush - 26.0 * bWhip;
  } else if (evade) {
    bHipX = b0.hip[0] + lerp(b34HipDx, 0, bSettleFrom34) + d * 24 * bLeg * bEvadeOut;
    bHipY = b0.hip[1] + lerp(b34HipDy, 0, bSettleFrom34);
    bLean = lerp(b34.lean - b0.lean, 0, bSettleFrom34) - 14 * bEvadeOut;
    bHeadDelta = 0;
  } else {
    const gBrace = phase(f, 35, 45) * (1 - phase(f, 62, 75));
    const gPreX = lerp(b34HipDx, -d * bStumbleClose, bSettleFrom34) * (1 - phase(f, 62, 74));
    bHipX = b0.hip[0] + gPreX + d * 6 * bLeg * bGuardPush;
    bHipY = b0.hip[1] + lerp(b34HipDy, bDuckHipY, gBrace);
    bLean = lerp(b34.lean - b0.lean, bDuckLean, gBrace) - 5 * bGuardPush;
    bHeadDelta = 0;
  }

  let b = rigBody(b0, [bHipX, bHipY], bLean, { headDelta: bHeadDelta });
  if (clean && (bCrush > 0.1 || bWhip > 0.25)) {
    snapHead(b, 2.2 * bCrush + 2.8 * bWhip, -1.4 * bCrush - 1.0 * bWhip);
  }

  if (clean) {
    const bStumbleFrontX = b0LeadX - d * bStumbleClose;
    const bStumbleRearX = b0RearX - d * bStumbleClose * 0.65;
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [
      [34, 40, bStumbleFrontX, 3.4],
      [59, 65, b0LeadX + d * 18 * bLeg, 3.4],
      [71, 79, b0LeadX, 3.8],
    ], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [
      [36, 42, bStumbleRearX, 3.4],
      [55, 61, b0RearX + d * 18 * bLeg, 3.4],
      [69, 77, b0RearX, 3.8],
    ], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [
      [34, 38, b0LeadX, 3.8],
      [39, 46, b0LeadX + d * 24 * bLeg, 4.0],
      [64, 74, b0LeadX, 4.0],
    ], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [
      [38, 45, b0RearX + d * 24 * bLeg, 4.0],
      [66, 76, b0RearX, 4.0],
    ], f, R), -6);
  } else {
    const bGFrontX = b0LeadX - d * bStumbleClose;
    const bGRearX = b0RearX - d * bStumbleClose * 0.6;
    applyWalkLeg(b, b0, 0, dashFoot(b34LeadX, [
      [34, 40, bGFrontX, 3.6],
      [54, 60, b0LeadX + d * 6 * bLeg, 3.6],
      [65, 74, b0LeadX, 3.6],
    ], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(b34RearX, [
      [36, 42, bGRearX, 3.6],
      [56, 62, b0RearX + d * 6 * bLeg, 3.6],
      [67, 76, b0RearX, 3.6],
    ], f, R), -6);
  }

  if (guard && f >= 41 && f <= 62) {
    guardArms(b, b0, 7, 5);
    b.expression = 'fierce';
  } else if (clean && f >= 48 && f <= 74) {
    const reactW = phase(f, 47, 50) * (1 - phase(f, 60, 68));
    const outW = ease(phase(f, 64, 74));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -10, 1 + 4 * (1 - reactW)), plus(b.shoulders[0], -4, 15), plus(b.shoulders[1], -11, 5), plus(b.shoulders[1], -3, 16), outW, R);
    if (f <= 68) { b.hurt = 1; b.expression = 'hurt'; }
  } else if (clean && f < 48) {
    // Smoothly blend from calf-kick handoff b34.hands -> hurt-low arms over F34..40 (ZERO F34->35 20px snap!)
    const hW = ease(phase(f, 34, 40));
    setArmFlush(b, b0, 0, mix(b34.hands[0], plus(b.shoulders[0], -5, 13.5), hW), mix(b34.elbows[0], plus(b.shoulders[0], -1, 16), hW));
    setArmFlush(b, b0, 1, mix(b34.hands[1], plus(b.shoulders[1], -9, 10), hW), mix(b34.elbows[1], plus(b.shoulders[1], -1, 16), hW));
    b.hurt = 1;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // ── Attacker (a) F35..F85 ───────────────────────────────────────────────────
  // Continuous combo flow off calf-kick landing: immediately steps in & loads compact chest-height coil (zero dead pause at F34..42!)
  const stepInProg = ease(phase(f, 35, 43));
  const stepBackProg = ease(phase(f, 65, 76));
  const hookCoil = phase(f, 36, 44) * (1 - phase(f, 46, 48));
  let hookSnap = 0;
  if (f === 46) hookSnap = 0.06;
  else if (f === 47) hookSnap = 0.54;
  else if (f >= 48 && f <= 54) hookSnap = 1.0;
  else if (f === 55) hookSnap = 0.74;
  else if (f === 56) hookSnap = 0.48;
  else if (f === 57) hookSnap = 0.26;
  else if (f > 57 && f <= 66) hookSnap = 0.26 * (1 - ease(phase(f, 57, 66)));

  const pivotTurn = f < 45 ? 0 : f <= 48 ? ease(phase(f, 45, 48)) : f <= 54 ? 1.0 : (1 - ease(phase(f, 54, 66)));
  const aFollowCrush = clean ? (f < 48 ? 0 : (0.78 + 0.22 * whipEase(phase(f, 48, 53))) * (1 - phase(f, 54, 64))) : 0;
  const aCloseX = d * aStepClose * stepInProg * (1 - stepBackProg);
  const aHipX = a0.hip[0] + lerp(a34Dx, 0, stepBackProg) + aCloseX + d * (-3.8 * hookCoil + 4.4 * hookSnap + 11.4 * aLeg * aFollowCrush);
  const aHipY = a0.hip[1] + (3.6 * hookCoil + 2.4 * pivotTurn + settleSpring(f, 44, 1.4)) * aLeg;
  const aLean = -8.5 * hookCoil + 9.0 * pivotTurn;
  let a = rigBody(a0, [aHipX, aHipY], aLean, { headDelta: -aLean * 0.40 });
  if (hookCoil > 0.02 || pivotTurn > 0.02) {
    a.hipYaw = 0.26 * hookCoil - 0.48 * pivotTurn - 0.08 * aFollowCrush;
    a.chestYaw = 0.32 * hookCoil - 0.34 * pivotTurn;
    a.supportYaw = 0.65 * pivotTurn;
    // Settle lead shoulder cleanly below chin line during horizontal hook drive (zero shoulder shrug / zero own-face occlusion)
    a.shoulders[0] = [a.shoulders[0][0] + d * (-2.2 * hookCoil + 1.2 * pivotTurn), a.shoulders[0][1] + shDrop * pivotTurn];
  }

  const stepLead = dashFoot(a34LeadX, [
    [35, 41, a34LeadX + d * aStepClose, 4.8],
    [65, 74, a0LeadX, 4.8],
  ], f, R);
  const stepRear = dashFoot(a34RearX, [
    [38, 44, a34RearX + d * aStepClose, 4.8],
    [68, 77, a0RearX, 4.8],
  ], f, R);
  // Visible athletic lower-body hook torque (capped heel pivot -> zero ballerina rear-foot spike!)
  if (pivotTurn > 0.02 && stepLead.grounded) stepLead.pitch += 5 * pivotTurn;
  if (pivotTurn > 0.02 && stepRear.grounded) stepRear.pitch += 8 * pivotTurn;
  applyWalkLeg(a, a0, 0, stepLead, -4);
  applyWalkLeg(a, a0, 1, stepRear, -4);

  // Rear hand (j=1) smoothly transitions from calf-kick handoff a34.hands[1] over F34..40 (ZERO F34->35 18px snap!)
  const aHandoffW = ease(phase(f, 34, 40));
  setArmFlush(a, a0, 1, mix(a34.hands[1], plus(a.shoulders[1], d * 12.0 * aArm, 4.5 * aArm), aHandoffW), mix(a34.elbows[1], plus(a.shoulders[1], d * 5, 14), aHandoffW));

  // Lead left hand (j=0): smooth from a34.fists[0] -> compact CHEST/SHOULDER-HEIGHT coil -> deep foreground jaw bury!
  const lowGuardFist = plus(a.hip, d * 17 * aArm, -10 * a.size.torso);
  const coilFist = plus(a.shoulders[0], d * 2.5 * aArm, 6.0 * aArm);
  const hookY = a.head[1] + 7.4 * a.size.head;
  let hookTarget;
  if (clean) {
    // Deep foreground jaw commit: knuckles bury +10px past outer cheek right across center jaw/mouth (b.head[0] - d*1.6)!
    hookTarget = [b.head[0] - d * 1.6, clamp(b.head[1] + 1.5, a.head[1] + 7.0 * a.size.head, a.head[1] + 9.4 * a.size.head)];
  } else if (guard) {
    hookTarget = [b.fists[0][0] - d * 0.5, clamp(b.fists[0][1], a.head[1] + 6.8 * a.size.head, a.head[1] + 9.5 * a.size.head)];
  } else {
    hookTarget = [a.shoulders[0][0] + d * compactReachX, hookY];
  }
  const hookPole = plus(a.shoulders[0], d * 2.5 * aArm, 11.2 * aArm);
  const coilPole = plus(a.shoulders[0], -d * 7.5 * aArm, 13.0 * aArm);

  // 2-frame heavyweight stone-hand impact weight (exagRun = 2 < 5, proper impactGlove API!)
  if (clean && (f === 48 || f === 49)) {
    a.impactGlove = { hand: 0, length: f === 48 ? 1.22 : 1.12, width: f === 48 ? 1.14 : 1.06 };
  }

  if (f <= 45) {
    const toCoil = ease(phase(f, 36, 44));
    const baseStartF = mix(a34.fists[0], lowGuardFist, aHandoffW);
    const startW = mix(baseStartF, coilFist, toCoil);
    const basePole = mix(a34.elbows[0], hookPole, aHandoffW);
    setFistExact(a, a0, 0, startW, mix(basePole, coilPole, toCoil), 0);
  } else if (f <= 54) {
    const arcY = f === 47 ? 2.4 * aArm : 0;
    const goal = [
      lerp(coilFist[0], hookTarget[0], hookSnap),
      lerp(coilFist[1], hookTarget[1], hookSnap) + arcY,
    ];
    setFistExact(a, a0, 0, goal, mix(coilPole, hookPole, hookSnap), 0);
    a.handDrive = [hookSnap, 0];
    a.frontArm = 0;
  } else if (f <= 68) {
    // Direct retraction from hookTarget back to forward low guard (no awkward loop behind the hip!)
    const retProg = f === 55 ? 0.34 : f === 56 ? 0.64 : f === 57 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 57, 68));
    const arcY = (f === 55 || f === 56) ? 2.6 * aArm : 0;
    const goal = [
      lerp(hookTarget[0], lowGuardFist[0], retProg),
      lerp(hookTarget[1], lowGuardFist[1], retProg) + arcY,
    ];
    setFistExact(a, a0, 0, goal, hookPole, 0);
    a.handDrive = [Math.max(0, 1 - retProg), 0];
    a.frontArm = 0;
  } else {
    setFistExact(a, a0, 0, lowGuardFist, hookPole, 0);
  }

  // Continuous killer focus through recoil payoff (no calm neutral face while defender is reeling!)
  if (f <= 66) a.expression = 'fierce';
  if (f >= 47 && f <= 53) a.roar = 1;

  if (f >= 76) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 76, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 76, 85);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18);
    ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[0].slice();
  const trail = f >= 46 && f <= 51 ? [coilFist, plus(a.shoulders[0], d * 16, 4), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 48 || f === 49)
    ? { phase: f - 48, ink: '#0f172a', accent: f === 48 ? '#f59e0b' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 }
    : null;
  const hitstopJitter = clean && f >= 50 && f <= 52 ? (f % 2 ? 1.7 : -1.4) : 0;
  // Zero 1-frame vertical pop on defenderSquash (FX OFF stays pure geometry!)
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 3. SERGEI PAVLOVICH ①: sig-pavlovich-sledge-blitz (98F · straight@18 h2, hook@38 h4, upper@58 h6)
//    v2 Real-Fight Craft: 84" blinding piston jab (F18) -> heavy marching foreground
//    overhand right (F38, frontArm=1, deep jaw bury) -> genuine knee-dip rising pocket
//    uppercut (F58, elbow LOW driving UP under chin) with continuous hurt chain (0 reset)!
// ═════════════════════════════════════════════════════════════════════════════
function sigPavlovichSledgeBlitz(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, ease, lerp, mix, plus, clamp } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1;

  // Height-adaptive contact geometry:
  //   Beat 1 (Jab j=0): clean daylight straight piston jab
  //   Beat 2 (Overhand Right j=1, frontArm=0!): looping overhead chop from FAR shoulder (elbow HIGH above shoulder!)
  //   Beat 3 (Rising Lead Uppercut j=0): low-crouched rising vertical forearm (-60deg UP under upright chin, 0 foot overlap!)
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

  // ── Defender (b): IMMEDIATE violent head snap (0.60!) + UNMISTAKABLY ROCKED posture F18..74 (ZERO calm upright reset!) ──
  const rocked = clean ? phase(f, 18, 20) * (1 - ease(phase(f, 74, 85))) : 0;
  const c1 = clean ? (f < 18 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 18, 20))) * (1 - phase(f, 22, 27))) : 0;
  const c2 = clean ? (f < 38 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 38, 41))) * (1 - phase(f, 43, 47))) : 0;
  const c3 = clean ? (f < 58 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 58, 63))) * (1 - phase(f, 64, 67))) : 0;
  const w3 = clean ? whipEase(phase(f, 64, 69)) * (1 - ease(phase(f, 76, 87))) : 0;
  const stag3 = clean ? whipEase(phase(f, 65, 74)) * (1 - ease(phase(f, 77, 88))) : 0;
  const bEv = evade ? phase(f, 12, 20) * (1 - phase(f, 74, 86)) : 0;
  const bGuard = guard ? phase(f, 16, 22) * (1 - phase(f, 70, 82)) : 0;

  let bX, bY, bLean, bHeadDelta;
  if (clean) {
    const p1 = ease(phase(f, 6, 16));
    const p2 = ease(phase(f, 21, 35));
    const p3 = ease(phase(f, 43, 55));
    const pRet = ease(phase(f, 77, 88));
    const baseBx = lerp(lerp(lerp(0, bIn1, p1), bIn2, p2), bIn3, p3) * (1 - pRet);
    const duckY = lerp(lerp(lerp(0, gJab.bDuckHipY, p1), gOvh.bDuckHipY, p2), 0, p3) * (1 - ease(phase(f, 64, 78)));
    const duckL = lerp(lerp(lerp(0, gJab.bDuckLean, p1), gOvh.bDuckLean, p2), 0, p3) * (1 - phase(f, 17, 18));
    bX = b0.hip[0] + baseBx + d * (1.8 * aLeg * c1 + 2.0 * aLeg * c2 + 2.0 * aLeg * c3 + 18 * bLeg * stag3);
    bY = b0.hip[1] + duckY + (3.4 * rocked + 1.4 * c1 + 2.2 * c2 - 2.4 * c3 + 2.5 * w3) * bLeg;
    // Persistent staggered back-lean (-5.5deg) + dazed chin-up head (-22deg) + low arms between ALL hits -> ZERO upright reset!
    bLean = duckL - 5.5 * rocked - 3.5 * c1 - 4.0 * c2 - 4.5 * c3 - 16.0 * w3;
    bHeadDelta = duckL * 0.25 - 22.0 * rocked - 24.0 * c1 - 26.0 * c2 - 26.0 * c3 - 18.0 * w3;
  } else if (evade) {
    bX = b0.hip[0] + d * 26 * bLeg * bEv;
    bY = b0.hip[1];
    bLean = -14 * bEv;
    bHeadDelta = 0;
  } else {
    const p1 = ease(phase(f, 6, 16));
    const p2 = ease(phase(f, 21, 35));
    const p3 = ease(phase(f, 43, 55));
    const pRet = ease(phase(f, 72, 84));
    const baseBx = lerp(lerp(lerp(0, bIn1, p1), bIn2, p2), bIn3, p3) * (1 - pRet);
    bX = b0.hip[0] + baseBx + d * 5 * bLeg * bGuard;
    bY = b0.hip[1] + gOvh.bDuckHipY * bGuard + 2.0 * bLeg * bGuard;
    bLean = gOvh.bDuckLean * bGuard - 4.0 * bGuard;
    bHeadDelta = 0;
  }
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
  if (clean && (c1 > 0.15 || c2 > 0.1 || c3 > 0.1 || w3 > 0.2)) {
    snapHead(b, 2.0 * c1 + 2.2 * c2 + 2.2 * c3 + 2.6 * w3, -1.2 * c1 - 1.4 * c2 - 2.6 * c3 - 1.2 * w3);
  }

  // Wide 12.5px lead-foot daylight clamp (ZERO touching/overlapping lead toes on F14/18/55/58!)
  const bFoot1 = bf0 + bIn1, bFoot2 = bf0 + bIn2, bFoot3 = bf0 + bIn3;
  const aLead1 = Math.min(af0 + d * (step1 + 1.0), bFoot1 - d * 12.5);
  const aLead2 = Math.min(af0 + d * (step2 + 1.0), bFoot2 - d * 12.5);
  const aLead3 = Math.min(af0 + d * (step3 + 1.0), bFoot3 - d * 12.5);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[6, 15, bFoot1, 3.4], [22, 31, bFoot2, 3.4], [44, 52, bFoot3, 3.4], [68, 75, bf0 + d * 18 * bLeg, 3.4], [78, 87, bf0, 3.8]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[9, 17, bf1 + bIn1 * 0.7, 3.4], [25, 34, bf1 + bIn2 * 0.85, 3.4], [47, 55, bf1 + bIn3 * 0.9, 3.4], [64, 71, bf1 + d * 18 * bLeg, 3.4], [80, 89, bf1, 3.8]], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[12, 20, bf0 + d * 26 * bLeg, 4.0], [74, 84, bf0, 4.0]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[14, 22, bf1 + d * 26 * bLeg, 4.0], [76, 86, bf1, 4.0]], f, R), -6);
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[6, 15, bFoot1, 3.6], [23, 32, bFoot2, 3.6], [44, 53, bFoot3 + d * 5 * bLeg, 3.6], [72, 83, bf0, 3.6]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[9, 17, bf1 + bIn1 * 0.7, 3.6], [26, 35, bf1 + bIn2 * 0.85, 3.6], [47, 56, bf1 + bIn3 + d * 5 * bLeg, 3.6], [75, 86, bf1, 3.6]], f, R), -6);
  }

  if (guard && f >= 14 && f <= 74) {
    guardArms(b, b0, 9, 5);
    b.expression = 'fierce';
  } else if (clean && f >= 18 && f <= 82) {
    const hitPeak = Math.max(c1, c2, c3, w3);
    const outW = ease(phase(f, 70, 82));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -9, 11 - 5 * hitPeak), plus(b.shoulders[0], -3, 16), plus(b.shoulders[1], -11, 10 - 4 * hitPeak), plus(b.shoulders[1], -3, 16), outW, R);
    if (f <= 74) { b.hurt = 1; b.expression = 'hurt'; }
  } else {
    idleDefGuard(b, b0, R);
  }

  // ── Attacker (a): 3-beat alternating combo (Lead Jab j=0 -> Far Overhand Right j=1 -> Rising Lead Uppercut j=0) ──
  const aP1 = whipEase(phase(f, 3, 15));
  const aP2 = whipEase(phase(f, 23, 35));
  const aP3 = whipEase(phase(f, 45, 55));
  const aRet = ease(phase(f, 75, 87));
  const baseAx = lerp(lerp(lerp(0, step1, aP1), step2, aP2), step3, aP3) * (1 - aRet);

  const jabSnap = f === 16 ? 0.08 : f === 17 ? 0.54 : (f >= 18 && f <= 20) ? 1.0 : (f > 20 && f <= 25) ? (1 - ease(phase(f, 20, 25))) : 0;
  const ovCoil = ease(phase(f, 27, 35)) * (1 - phase(f, 36, 38));
  const ovSnap = f === 36 ? 0.08 : f === 37 ? 0.56 : (f >= 38 && f <= 42) ? 1.0 : (f === 43 ? 0.68 : f === 44 ? 0.38 : f === 45 ? 0.16 : 0);
  const upDip = coilEase(phase(f, 47, 55)) * (1 - phase(f, 56, 58));
  const upSnap = f === 56 ? 0.08 : f === 57 ? 0.52 : (f >= 58 && f <= 64) ? 1.0 : (f === 65 ? 0.72 : f === 66 ? 0.44 : f === 67 ? 0.22 : f > 67 && f <= 76 ? 0.22 * (1 - ease(phase(f, 67, 76))) : 0);

  // Beat 3 stays cleanly outside defender's torso (zero body overlap!) + shoulder drops cleanly below chin (0 own-face occlusion!)
  const aX = a0.hip[0] + d * (baseAx + 6.5 * jabSnap + 7.5 * aLeg * c1 - 2.4 * ovCoil + 9.0 * ovSnap + 11.5 * aLeg * c2 - 2.0 * upDip + 8.5 * upSnap + 8.0 * aLeg * c3);
  const aY = a0.hip[1] + (1.8 * jabSnap + 3.0 * ovCoil + 2.2 * ovSnap + 8.5 * upDip + 2.4 * upSnap + settleSpring(f, 66, 1.5)) * aLeg;
  const aLean = 7.0 * jabSnap - 6.0 * ovCoil + 12.0 * ovSnap + 9.0 * upDip + 3.5 * upSnap;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.38 });

  if (jabSnap > 0.02) {
    a.hipYaw = -0.26 * jabSnap; a.chestYaw = -0.22 * jabSnap;
    a.shoulders[0] = [a.shoulders[0][0] + d * 7.8 * a0.size.chest * jabSnap, a.shoulders[0][1] + (shDrop + 1.8) * jabSnap];
  }
  if (ovCoil > 0.02 || ovSnap > 0.02) {
    a.hipYaw = -0.24 * ovCoil + 0.52 * ovSnap;
    a.chestYaw = -0.30 * ovCoil + 0.42 * ovSnap;
    a.supportYaw = 0.60 * ovSnap;
    a.shoulders[1] = [a.shoulders[1][0] + d * (-2.2 * ovCoil + 2.6 * ovSnap), a.shoulders[1][1] + 0.4 * ovSnap];
  }
  if (upDip > 0.02 || upSnap > 0.02) {
    a.hipYaw = 0.28 * upDip - 0.46 * upSnap;
    a.chestYaw = 0.24 * upDip - 0.34 * upSnap;
    a.supportYaw = 0.55 * upSnap;
    // Lower near shoulder +3.6px so uppercut bicep NEVER grazes attacker's own chin/mouth!
    a.shoulders[0] = [a.shoulders[0][0] + d * (-1.5 * upDip + 8.8 * a0.size.chest * upSnap), a.shoulders[0][1] + 3.6 * upSnap];
  }

  const sL = dashFoot(af0, [[3, 12, aLead1, 3.8], [24, 33, aLead2, 3.8], [46, 54, aLead3, 3.8], [75, 85, af0, 3.8]], f, R);
  const sR = dashFoot(af1, [[8, 16, af1 + d * (step1 - 1), 3.8], [28, 36, af1 + d * (step2 - 1), 3.8], [49, 57, af1 + d * (step3 - 1), 3.8], [78, 88, af1, 3.8]], f, R);
  const pwrTurn = Math.max(ovSnap, upSnap);
  if (pwrTurn > 0.02 && sR.grounded) sR.pitch += 6.0 * pwrTurn;
  if (pwrTurn > 0.02 && sL.grounded) sL.pitch += 4.0 * pwrTurn;
  applyWalkLeg(a, a0, 0, sL, -4);
  applyWalkLeg(a, a0, 1, sR, -4);

  // Exact fist positions matching setArmFlush(gL/gR) so ZERO solver-swap / pole-flip teleports EVER occur!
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

  // Arm 1 (Far Right): guard (F0..26) -> forward-facing overhand load (F27..35, ZERO -178deg upside-down glove!) -> strike (F36..42) -> retract!
  if (f >= 27 && f <= 49) {
    const oCoilPt = plus(a.shoulders[1], d * 3.5 * aArm, -1.5 * aArm);
    const oTarg = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 1.5, a.head[1] + 6.6 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1]] : [a.shoulders[1][0] + d * gOvh.reachX, a.head[1] + 8.0 * a.size.head];
    if (f <= 35) {
      setFistExact(a, a0, 1, mix(gRFist, oCoilPt, ovCoil), mix(gRPole, ovCoilPole, ovCoil), 0);
    } else if (f <= 42) {
      const arcLift = f === 37 ? -8.5 * aArm : 0;
      setFistExact(a, a0, 1, [lerp(oCoilPt[0], oTarg[0], ovSnap), lerp(oCoilPt[1], oTarg[1], ovSnap) + arcLift], mix(ovCoilPole, ovPole, ovSnap), 0);
      a.handDrive = [0, ovSnap];
      if (clean && (f === 38 || f === 39)) a.impactGlove = { hand: 1, length: f === 38 ? 1.24 : 1.14, width: f === 38 ? 1.15 : 1.07 };
    } else {
      const ovRet = ease(phase(f, 42, 49));
      setFistExact(a, a0, 1, mix(oTarg, gRFist, ovRet), mix(ovPole, gRPole, ovRet), 0);
      a.handDrive = [0, Math.max(0, 1 - ovRet)];
    }
  } else {
    setArmFlush(a, a0, 1, gR, gRPole);
  }

  // Arm 0 (Near Left): Jab (F0..26) -> guard (F27..46) -> Uppercut (F47..76, retracting to EXACT gLFist!) -> guard!
  if (f <= 26) {
    const jTarg = clean ? [b.head[0] - d * 1.4, clamp(b.head[1] + 2.0, a.head[1] + 6.5 * a.size.head, a.head[1] + 9.2 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1]] : [a.shoulders[0][0] + d * gJab.reachX, a.head[1] + 7.2 * a.size.head];
    setFistExact(a, a0, 0, mix(gLFist, jTarg, jabSnap), mix(gLPole, poleLow0, jabSnap), 0);
    a.handDrive = [jabSnap, 0];
    if (clean && f === 18) a.impactGlove = { hand: 0, length: 1.16, width: 1.08 };
  } else if (f >= 47 && f <= 76) {
    const uCoilPt = plus(a.hip, d * 10 * aArm, -1.5 * a.size.torso);
    const uTarg = clean ? [b.head[0] - d * 1.6, b.head[1] + 2.4]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1] + 2] : [a.shoulders[0][0] + d * gUpp.reachX, a.head[1] + 3.5 * a.size.head];
    if (f <= 55) {
      setFistExact(a, a0, 0, mix(gLFist, uCoilPt, upDip), mix(gLPole, upperPole, upDip), 0);
    } else if (f <= 64) {
      setFistExact(a, a0, 0, [lerp(uCoilPt[0], uTarg[0], upSnap), lerp(uCoilPt[1], uTarg[1], upSnap)], upperPole, 0);
      a.handDrive = [upSnap, 0];
      if (clean && (f === 58 || f === 59)) a.impactGlove = { hand: 0, length: f === 58 ? 1.26 : 1.14, width: f === 58 ? 1.16 : 1.07 };
    } else {
      const retP = f === 65 ? 0.34 : f === 66 ? 0.64 : f === 67 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 67, 76));
      setFistExact(a, a0, 0, mix(uTarg, gLFist, retP), mix(upperPole, gLPole, retP), 0);
      a.handDrive = [Math.max(0, 1 - retP), 0];
    }
  } else {
    setArmFlush(a, a0, 0, gL, gLPole);
  }
  a.frontArm = 0;

  if (f >= 14 && f <= 68) a.expression = 'fierce';
  if ((f >= 37 && f <= 42) || (f >= 57 && f <= 63)) a.roar = 1;

  if (f >= 86) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 86, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 86, 97);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'hook' ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'hook' && f >= 36 && f <= 41 ? [plus(a.shoulders[1], 0, -4), plus(a.shoulders[1], d * 16, -2), a.fists[1].slice()]
    : beat.kind === 'upper' && f >= 56 && f <= 61 ? [plus(a.hip, d * 10, -1), plus(a.shoulders[0], d * 14, 4), a.fists[0].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 38 || f === 39)) impactFrame = { phase: f - 38, ink: '#14080c', accent: f === 38 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.20 };
  if (clean && (f === 58 || f === 59)) impactFrame = { phase: f - 58, ink: '#14060a', accent: f === 58 ? '#f43f5e' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  const hitstopJitter = clean && ((f >= 40 && f <= 41) || (f >= 60 && f <= 62)) ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. SERGEI PAVLOVICH ②: sig-pavlovich-russian-upper (92F · upper@32 h5, hook@54 h6)
//    v2 Real-Fight Craft: Deep vertical knee squat dip (Triple Extension) ->
//    explosive centerline rear uppercut (j=1 @ F32, frontArm=1, elbow LOW driving UP!)
//    -> rocked open defender -> compact deep foreground lead hook (j=0 @ F54, 0 face occ)!
// ═════════════════════════════════════════════════════════════════════════════
function sigPavlovichRussianUpper(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, ease, lerp, mix, plus, clamp } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1, aArm = a0.size?.arm || 1;

  const gUpp = solveStrikeGeometry(a0, b0, 1, 1.5, 0.78, clean, guard, R, 3.0, -3.0);
  const gHk = solveStrikeGeometry(a0, b0, 0, 8.1, 0.915, clean, guard, R, 12.5, 10.0);
  const shDrop = 2.6 * a0.size.torso;

  const march2 = 6 * aLeg;
  const step1 = gUpp.aStepClose + 7.5 * aLeg;
  const step2 = gHk.aStepClose + march2 + 8.5 * aLeg;
  const bIn1 = -d * gUpp.bStumbleClose;
  const bIn2 = -d * gHk.bStumbleClose + d * march2;

  // ── Defender (b): IMMEDIATE head snap (0.60!) + UNMISTAKABLY ROCKED posture F32..70 (ZERO calm upright reset at F51/53!) ──
  const rocked = clean ? phase(f, 32, 34) * (1 - ease(phase(f, 70, 81))) : 0;
  const c1 = clean ? (f < 32 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 32, 36))) * (1 - phase(f, 38, 43))) : 0;
  const c2 = clean ? (f < 54 ? 0 : (0.60 + 0.40 * whipEase(phase(f, 54, 59))) * (1 - phase(f, 60, 63))) : 0;
  const w2 = clean ? whipEase(phase(f, 60, 64)) * (1 - ease(phase(f, 71, 82))) : 0;
  const stag2 = clean ? whipEase(phase(f, 61, 70)) * (1 - ease(phase(f, 72, 83))) : 0;
  const bEv = evade ? phase(f, 20, 29) * (1 - phase(f, 68, 80)) : 0;
  const bGuard = guard ? phase(f, 26, 33) * (1 - phase(f, 64, 76)) : 0;

  let bX, bY, bLean, bHeadDelta;
  if (clean) {
    const p1 = ease(phase(f, 8, 22));
    const p2 = ease(phase(f, 38, 50));
    const pRet = ease(phase(f, 72, 83));
    const baseBx = lerp(lerp(0, bIn1, p1), bIn2, p2) * (1 - pRet);
    const duckY = lerp(0, gHk.bDuckHipY, p2) * (1 - ease(phase(f, 60, 74)));
    bX = b0.hip[0] + baseBx + d * (2.0 * aLeg * c1 + 2.0 * aLeg * c2 + 19 * bLeg * stag2);
    bY = b0.hip[1] + duckY + (3.4 * rocked - 2.6 * c1 + 2.2 * c2 + 3.2 * w2) * bLeg;
    // Stay visibly staggered back (-5.5deg) with dazed chin-up tilt (-22deg) & low arms between F36 and F54!
    bLean = -5.5 * rocked - 4.5 * c1 - 4.0 * c2 - 16.0 * w2;
    bHeadDelta = -22.0 * rocked - 24.0 * c1 - 26.0 * c2 - 18.0 * w2;
  } else if (evade) {
    bX = b0.hip[0] + d * 26 * bLeg * bEv;
    bY = b0.hip[1];
    bLean = -14 * bEv;
    bHeadDelta = 0;
  } else {
    const p1 = ease(phase(f, 8, 22));
    const p2 = ease(phase(f, 38, 50));
    const pRet = ease(phase(f, 66, 78));
    const baseBx = lerp(lerp(0, bIn1, p1), bIn2, p2) * (1 - pRet);
    bX = b0.hip[0] + baseBx + d * 6 * bLeg * bGuard;
    bY = b0.hip[1] + gHk.bDuckHipY * bGuard + 2.0 * bLeg * bGuard;
    bLean = gHk.bDuckLean * bGuard - 4.5 * bGuard;
    bHeadDelta = 0;
  }
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadDelta });
  if (clean && (c1 > 0.1 || c2 > 0.1 || w2 > 0.2)) {
    snapHead(b, 2.2 * c1 + 2.2 * c2 + 2.6 * w2, -2.6 * c1 - 1.2 * c2 - 1.0 * w2);
  }

  // Wide 12.5px lead-foot daylight clamp across ALL panels (ZERO touching toes on F24..F64!)
  const bFoot1 = bf0 + bIn1, bFoot2 = bf0 + bIn2;
  const aLead1 = Math.min(af0 + d * (step1 + 1.0), bFoot1 - d * 12.5);
  const aLead2 = Math.min(af0 + d * (step2 + 1.0), bFoot2 - d * 12.5);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[9, 20, bFoot1, 3.4], [39, 48, bFoot2, 3.4], [64, 71, bf0 + d * 19 * bLeg, 3.4], [74, 83, bf0, 3.8]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 23, bf1 + bIn1 * 0.7, 3.4], [42, 51, bf1 + bIn2 * 0.85, 3.4], [60, 67, bf1 + d * 19 * bLeg, 3.4], [76, 85, bf1, 3.8]], f, R), -6);
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[20, 29, bf0 + d * 26 * bLeg, 4.0], [68, 79, bf0, 4.0]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[22, 31, bf1 + d * 26 * bLeg, 4.0], [70, 81, bf1, 4.0]], f, R), -6);
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[9, 20, bFoot1, 3.6], [39, 48, bFoot2 + d * 6 * bLeg, 3.6], [66, 77, bf0, 3.6]], f, R), -6);
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[12, 23, bf1 + bIn1 * 0.7, 3.6], [42, 51, bf1 + bIn2 + d * 6 * bLeg, 3.6], [69, 80, bf1, 3.6]], f, R), -6);
  }

  if (guard && f >= 26 && f <= 68) {
    guardArms(b, b0, 9, 5);
    b.expression = 'fierce';
  } else if (clean && f >= 32 && f <= 78) {
    const hitPeak = Math.max(c1, c2, w2);
    const outW = ease(phase(f, 66, 78));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -9, 11 - 5 * hitPeak), plus(b.shoulders[0], -3, 16), plus(b.shoulders[1], -11, 10 - 4 * hitPeak), plus(b.shoulders[1], -3, 16), outW, R);
    if (f <= 70) { b.hurt = 1; b.expression = 'hurt'; }
  } else {
    idleDefGuard(b, b0, R);
  }

  // ── Attacker (a): Low knee squat (F10..28) -> Vertical Rising Rear Uppercut (j=1, frontArm=0 @ F32) -> Compact Lead Hook (j=0 @ F54)! ──
  const aP1 = whipEase(phase(f, 3, 18));
  const aP2 = whipEase(phase(f, 40, 50));
  const aRet = ease(phase(f, 70, 81));
  const baseAx = lerp(lerp(0, step1, aP1), step2, aP2) * (1 - aRet);

  const dip = ease(phase(f, 5, 28)) * (1 - phase(f, 29, 32));
  const upSnap = f === 30 ? 0.08 : f === 31 ? 0.54 : (f >= 32 && f <= 37) ? 1.0 : (f === 38 ? 0.68 : f === 39 ? 0.36 : f === 40 ? 0.14 : 0);
  const hkCoil = phase(f, 42, 51) * (1 - phase(f, 52, 54));
  const hkSnap = f === 52 ? 0.08 : f === 53 ? 0.54 : (f >= 54 && f <= 60) ? 1.0 : (f === 61 ? 0.72 : f === 62 ? 0.44 : f === 63 ? 0.22 : f > 63 && f <= 72 ? 0.22 * (1 - ease(phase(f, 63, 72))) : 0);

  const aX = a0.hip[0] + d * (baseAx - 2.0 * dip + 8.5 * upSnap + 8.5 * aLeg * c1 - 3.6 * hkCoil + 8.5 * hkSnap + 11.5 * aLeg * c2);
  const aY = a0.hip[1] + (9.0 * dip + 4.8 * upSnap + 3.4 * hkCoil + 2.2 * hkSnap + settleSpring(f, 62, 1.4)) * aLeg;
  const aLean = 11.0 * dip + 1.5 * upSnap - 7.0 * hkCoil + 10.0 * hkSnap;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.38 });

  if (dip > 0.02 || upSnap > 0.02) {
    a.hipYaw = -0.22 * dip + 0.48 * upSnap;
    a.chestYaw = -0.18 * dip + 0.38 * upSnap;
    a.supportYaw = 0.56 * upSnap;
    a.shoulders[1] = [a.shoulders[1][0] + d * 1.5 * upSnap, a.shoulders[1][1] + 2.4 * upSnap];
  }
  if (hkCoil > 0.02 || hkSnap > 0.02) {
    a.hipYaw = 0.24 * hkCoil - 0.50 * hkSnap - 0.08 * c2;
    a.chestYaw = 0.30 * hkCoil - 0.36 * hkSnap;
    a.supportYaw = 0.68 * hkSnap;
    // Drop near shoulder cleanly below chin on F54 (0 own-face occlusion!)
    a.shoulders[0] = [a.shoulders[0][0] + d * (-2.0 * hkCoil + 6.8 * a0.size.chest * hkSnap), a.shoulders[0][1] + 4.0 * a0.size.torso * hkSnap];
  }

  const sL = dashFoot(af0, [[3, 13, aLead1, 3.8], [41, 49, aLead2, 3.8], [70, 80, af0, 3.8]], f, R);
  const sR = dashFoot(af1, [[8, 17, af1 + d * (step1 - 1), 3.8], [44, 52, af1 + d * (step2 + 2), 3.8], [73, 83, af1, 3.8]], f, R);
  const pwrTurn = Math.max(upSnap, hkSnap);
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
  const poleLow0 = plus(a.shoulders[0], -d * 7.5 * aArm, 13.5 * aArm);
  const hookPole0 = plus(a.shoulders[0], d * 2.5 * aArm, 9.5 * aArm);
  const upperPole1 = plus(a.shoulders[1], d * 6.5 * aArm, 24.0 * aArm);

  // Arm 1 (Far Right): Rising Uppercut (F0..43, retracting DIRECTLY to gRFist -> 0px snap at F43->44!)
  if (f <= 43) {
    const uCoilPt = plus(a.hip, d * 14.5 * aArm, -3.0 * a.size.torso);
    const uTarg = clean ? [b.head[0] - d * 1.6, b.head[1] + 2.4]
      : guard ? [b.fists[0][0] - d * 0.5, b.fists[0][1] + 2] : [a.shoulders[1][0] + d * gUpp.reachX, a.head[1] + 3.5 * a.size.head];
    if (f <= 29) {
      setFistExact(a, a0, 1, mix(gRFist, uCoilPt, dip), mix(gRPole, upperPole1, dip), 0);
    } else if (f <= 37) {
      setFistExact(a, a0, 1, mix(uCoilPt, uTarg, upSnap), upperPole1, 0);
      a.handDrive = [0, upSnap];
      if (clean && (f === 32 || f === 33)) a.impactGlove = { hand: 1, length: f === 32 ? 1.24 : 1.14, width: f === 32 ? 1.15 : 1.07 };
    } else {
      const upRet = ease(phase(f, 37, 43));
      setFistExact(a, a0, 1, mix(uTarg, gRFist, upRet), mix(upperPole1, gRPole, upRet), 0);
      a.handDrive = [0, Math.max(0, 1 - upRet)];
    }
  } else {
    setArmFlush(a, a0, 1, gR, gRPole);
  }

  // Arm 0 (Near Left): Guard (F0..41) -> Lead Hook (F42..72, forward-facing compact load & 0px snap!)
  if (f >= 42 && f <= 72) {
    const hCoilPt = plus(a.shoulders[0], d * 2.5 * aArm, 6.5 * aArm);
    const hTarg = clean ? [b.head[0] - d * 1.6, clamp(b.head[1] + 2.3, a.head[1] + 8.3 * a.size.head, a.head[1] + 9.6 * a.size.head)]
      : guard ? [b.fists[0][0] - d * 0.5, clamp(b.fists[0][1], a.head[1] + 7.2 * a.size.head, a.head[1] + 9.6 * a.size.head)]
        : [a.shoulders[0][0] + d * gHk.reachX, a.head[1] + 8.4 * a.size.head];
    if (f <= 51) {
      setFistExact(a, a0, 0, mix(gLFist, hCoilPt, hkCoil), mix(gLPole, poleLow0, hkCoil), 0);
    } else if (f <= 60) {
      const arcY = f === 53 ? 3.0 * aArm : 0;
      setFistExact(a, a0, 0, [lerp(hCoilPt[0], hTarg[0], hkSnap), lerp(hCoilPt[1], hTarg[1], hkSnap) + arcY], mix(poleLow0, hookPole0, hkSnap), 0);
      a.handDrive = [hkSnap, 0];
      if (clean && (f === 54 || f === 55)) a.impactGlove = { hand: 0, length: f === 54 ? 1.24 : 1.14, width: f === 54 ? 1.15 : 1.07 };
    } else {
      const retP = f === 61 ? 0.34 : f === 62 ? 0.64 : f === 63 ? 0.84 : 0.84 + 0.16 * ease(phase(f, 63, 72));
      setFistExact(a, a0, 0, [lerp(hTarg[0], gLFist[0], retP), lerp(hTarg[1], gLFist[1], retP) + (f <= 62 ? 2.2 * aArm : 0)], mix(hookPole0, gLPole, retP), 0);
      a.handDrive = [Math.max(0, 1 - retP), 0];
    }
  } else {
    setArmFlush(a, a0, 0, gL, gLPole);
  }
  a.frontArm = 0;

  if (f >= 26 && f <= 64) a.expression = 'fierce';
  if ((f >= 31 && f <= 36) || (f >= 53 && f <= 59)) a.roar = 1;

  if (f >= 80) {
    const [aIdleRaw, bIdleRaw] = getIdleEnds(data, looks, f, 80, R);
    const aIdleShift = shiftPose(aIdleRaw, a0.hip[0] - aIdleRaw.hip[0], 0);
    const bIdleShift = shiftPose(bIdleRaw, b0.hip[0] - bIdleRaw.hip[0], 0);
    const wIdle = phase(f, 80, 91);
    a = blendToIdle(a, aIdleShift, wIdle);
    b = blendToIdle(b, bIdleShift, wIdle);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'upper' ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'upper' && f >= 30 && f <= 35 ? [plus(a.hip, d * 8, -1), plus(a.shoulders[1], d * 12, 4), a.fists[1].slice()]
    : beat.kind === 'hook' && f >= 52 && f <= 57 ? [plus(a.shoulders[0], -d * 3, 5), plus(a.shoulders[0], d * 16, 4), a.fists[0].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 32 || f === 33)) impactFrame = { phase: f - 32, ink: '#14060a', accent: f === 32 ? '#ef4444' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.24 };
  if (clean && (f === 54 || f === 55)) impactFrame = { phase: f - 54, ink: '#14060a', accent: f === 54 ? '#f97316' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.18 };
  const hitstopJitter = clean && ((f >= 34 && f <= 36) || (f >= 56 && f <= 58)) ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 5. TOM ASPINALL ①: sig-aspinall-blitz-12 (88F · feint@12, jab@24, cross@39)
//    Biomechanics: Middleweight-fast 114kg elastic SSC bounce + shoulder micro-feint ->
//    blinding step-in jab -> linear pipe right cross -> explosive bounce-out!
// ═════════════════════════════════════════════════════════════════════════════
function sigAspinallBlitz12(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 77, R);

  const jabH = clean ? pulse(f, 23, 25, 34) : 0;
  const crsH = clean ? (f < 39 ? 0 : f === 39 ? 1.0 : f === 40 ? .95 : pulse(f, 38, 43, 66)) : 0;
  const bEv = evade ? phase(f, 20, 29) * (1 - phase(f, 64, 77)) : 0;
  const bX = b0.hip[0] + (clean ? (9 * whipEase(phase(f, 25, 33)) + 24 * whipEase(phase(f, 40, 50)) - 33 * ease(phase(f, 64, 77))) : evade ? 28 * bEv : 8 * pulse(f, 38, 43, 58));
  const bY = b0.hip[1] + (clean ? (3 * jabH + 6.5 * pulse(f, 41, 49, 64)) * bLeg : guard ? 4 * pulse(f, 38, 43, 58) * bLeg : 0);
  const bLean = clean ? (-14 * jabH - 36 * crsH) : evade ? -15 * bEv : 8 * pulse(f, 38, 43, 58);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-22 * jabH - 52 * crsH) : 0 });
  if (clean && crsH > .45) snapHead(b, 8 * crsH, -2 * crsH);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 32, bf0 + 9, 5.0], [40, 49, bf0 + 33, 5.2], [64, 76, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 34, bf1 + 9, 5.0], [42, 51, bf1 + 33, 5.2], [67, 79, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[20, 28, bf0 + 28, 5.2], [64, 75, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[22, 30, bf1 + 28, 5.2], [67, 78, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[38, 45, bf0 + 8, 5.0], [58, 69, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[40, 47, bf1 + 8, 5.0], [61, 72, bf1, 5.0]], f, R));
  }

  if (guard && f >= 22 && f <= 58) { guardArms(b, b0, 10, 6); b.expression = 'fierce'; }
  else if (clean && (jabH > .2 || crsH > .2)) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -5), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 13, -3), plus(b.shoulders[1], 7, 13));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: Explosive SSC bounce load (F4..14) -> lightning blitz-in (F16..39) -> crisp athletic bounce-out (F54..72)!
  const sscDip = pulse(f, 5, 11, 16);
  const blitzX = Math.round(25 * Math.min(1, aLeg));
  const inProg = whipEase(phase(f, 15, 24)) * .68 + whipEase(phase(f, 29, 39)) * .32;
  const outProg = whipEase(phase(f, 54, 70));
  const aX = a0.hip[0] + blitzX * inProg * (1 - outProg);
  const aY = a0.hip[1] + (5.2 * sscDip - 3.5 * pulse(f, 16, 20, 24) + 3.5 * pulse(f, 35, 39, 48) - 3.2 * pulse(f, 56, 62, 69) + settleSpring(f, 70, 2.2)) * aLeg;
  const aLean = 12 * sscDip + 16 * whipEase(phase(f, 34, 39)) * (1 - phase(f, 46, 58));
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .4 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[14, 22, af0 + Math.round(blitzX * .72), 5.0], [30, 38, af0 + blitzX + 2, 5.0], [54, 66, af0, 5.2]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[17, 25, af1 + Math.round(blitzX * .64), 5.0], [33, 41, af1 + blitzX - 4, 5.0], [58, 70, af1, 5.2]], f, R));

  // Feint twitch (F8..15) -> Lightning Jab (j=0 @ F24) -> Linear Pipe Right Cross (j=1 @ F39)
  if (f <= 16) {
    setArmFlush(a, a0, 0, plus(a.head, 13 + 6 * sscDip, 2 - 2 * sscDip), plus(a.shoulders[0], 4, 15));
    setArmFlush(a, a0, 1, plus(a.head, 9, 3), plus(a.shoulders[1], 2, 16));
  } else if (f <= 32) {
    const jSnap = f < 22 ? 0 : f === 22 ? .58 : f <= 26 ? 1.0 : 1 - phase(f, 26, 32);
    const jTarg = clean ? plus(b.head, 4, -2) : guard ? plus(b.fists[0], -2, 0) : plus(a.head, 30, -2);
    applySigPunch(a, a0, 0, mix(plus(a.head, 12, 2), jTarg, whipEase(jSnap)), plus(a.shoulders[0], 5, 13), {
      stretch: clean && f === 24 ? .22 : 0, gloveLen: clean && f === 24 ? 1.38 : 1, gloveWid: clean && f === 24 ? 1.22 : 1, drive: 1,
    }, R);
    setArmFlush(a, a0, 1, plus(a.head, 8 - 3 * phase(f, 24, 32), 2), plus(a.shoulders[1], 0, 15));
  } else if (f <= 58) {
    const cSnap = f < 37 ? 0 : f === 37 ? .52 : f === 38 ? .88 : f <= 43 ? 1.0 : 1 - phase(f, 43, 58);
    const cTarg = clean ? plus(b.chin, 6, -2) : guard ? plus(b.fists[0], -2, -1) : plus(a.head, 32, -2);
    setArmFlush(a, a0, 0, plus(a.head, 10, 3), plus(a.shoulders[0], 2, 16));
    applySigPunch(a, a0, 1, mix(plus(a.shoulders[1], 2, 1), cTarg, whipEase(cSnap)), plus(a.shoulders[1], 5, 12), {
      stretch: clean ? (f === 39 ? .30 : f === 40 ? .14 : 0) : 0,
      gloveLen: clean ? (f === 39 ? 1.56 : f === 40 ? 1.32 : 1) : 1,
      gloveWid: clean ? (f === 39 ? 1.36 : f === 40 ? 1.18 : 1) : 1,
      drive: 1, sakuga: clean && (f === 39 || f === 40),
    }, R);
  } else guardArms(a, a0, 0, 0);

  if (f >= 21 && f <= 46) a.expression = 'fierce';
  if (f >= 77) {
    a = blendToIdle(a, aIdle, phase(f, 77, 87));
    b = blendToIdle(b, bIdle, phase(f, 77, 87));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'straight' && beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = f >= 37 && f <= 42 ? [plus(a.shoulders[1], 4, 0), plus(a.head, 18, -1), a.fists[1].slice()] : [];
  const impactFrame = clean && (f === 39 || f === 40)
    ? { phase: f - 39, ink: '#0a1024', accent: f === 39 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.10 }
    : null;
  const hitstopJitter = clean && f >= 41 && f <= 43 ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = clean && f === 39 ? { sx: .89, sy: 1.10 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 6. TOM ASPINALL ②: sig-aspinall-speed-tackle (104F · feint@12, slam@40, pound@62, pound@76)
//    Biomechanics: Identical striking shoulder-feint prefix -> lightning level-change
//    blast double-leg lift & slam -> rapid full-mount 2-piece GnP!
// ═════════════════════════════════════════════════════════════════════════════
function sigAspinallSpeedTackle(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, beltDownAxis, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 93, R);

  if (!clean) {
    const rush = pulse(f, 12, 24, 48);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 18 : 26) * rush, a0.hip[1] + 9.5 * rush * aLeg], 22 * rush, { headDelta: -6 * rush });
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[10, 21, af0 + (guard ? 18 : 26), 5.0], [34, 46, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[14, 25, af1 + (guard ? 14 : 20), 5.0], [38, 50, af1, 5.0]], f, R));
    const bBack = evade ? 28 * phase(f, 14, 24) * (1 - phase(f, 40, 54)) : 6 * pulse(f, 18, 25, 42);
    let b = rigBody(b0, [b0.hip[0] + bBack, b0.hip[1] + (guard ? 8 * pulse(f, 18, 25, 42) * bLeg : 0)], guard ? 18 * pulse(f, 18, 25, 42) : -10 * pulse(f, 14, 24, 46));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[14, 23, bf0 + 28, 5.2], [40, 52, bf0, 5.2]] : guard ? [[18, 25, bf0 + 6, 5.0], [36, 45, bf0, 5.0]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[16, 25, bf1 + 28, 5.2], [43, 55, bf1, 5.2]] : guard ? [[20, 27, bf1 + 12, 5.0], [38, 47, bf1, 5.0]] : [], f, R));
    if (guard && rush > .08) {
      a.grip = .9 * rush; b.expression = 'fierce';
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 4), plus(b.hip, -4, 6), rush), plus(a.shoulders[0], 6, 14));
      setArmFlush(a, a0, 1, mix(plus(a.head, 8, 6), plus(b.hip, 2, 8), rush), plus(a.shoulders[1], 2, 14));
      setArmFlush(b, b0, 0, plus(a.head, 2, -2), plus(b.shoulders[0], -5, 12));
      setArmFlush(b, b0, 1, plus(a.shoulders[0], 4, -2), plus(b.shoulders[1], -3, 12));
    } else {
      guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0);
    }
    if (f >= 52) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 52, R)[0], phase(f, 52, 64));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 52, R)[1], phase(f, 52, 64));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Clean: F4..14 shoulder feint -> F15..26 blast shoot -> F27..40 double-leg lift & slam -> F48..84 mount GnP -> F85..103 standup!
  const stepA = Math.round(24 * Math.min(1, aLeg));
  const feint = pulse(f, 5, 11, 16);
  const p1 = pulse(f, 56, 62, 68), p2 = pulse(f, 70, 76, 83);
  let aX, aY, aLean, bX, bY, bLean, bFull = false;
  if (f <= 26) {
    const sh = whipEase(phase(f, 14, 25));
    aX = a0.hip[0] + stepA * sh;
    aY = a0.hip[1] + (4 * feint + 9.5 * sh) * aLeg;
    aLean = 10 * feint + 24 * sh;
    bX = b0.hip[0]; bY = b0.hip[1]; bLean = 0;
  } else if (f <= 43) {
    const sl = whipEase(phase(f, 27, 40));
    const apex = Math.sin(Math.PI * phase(f, 27, 40));
    const bnc = pulse(f, 41, 42.5, 45) * 4.5;
    aX = lerp(a0.hip[0] + stepA, 166, sl);
    aY = lerp(a0.hip[1] + 9.5 * aLeg, 122, ease(phase(f, 33, 40))) - 6 * apex;
    aLean = lerp(24, 28, sl);
    bX = lerp(b0.hip[0], 188, sl);
    bY = f <= 40 ? lerp(b0.hip[1], 132, ease(phase(f, 32, 40))) - 22 * apex : 132 - bnc;
    bLean = f <= 40 ? lerp(0, -68, sl) : -68;
    bFull = f >= 30;
  } else if (f <= 86) {
    aX = 168 + 3 * p1 + 3 * p2;
    aY = 122 + 3 * p1 + 3 * p2;
    aLean = 22 + 12 * p1 + 12 * p2;
    bX = 188; bY = 132; bLean = -68; bFull = true;
  } else {
    const rec = ease(phase(f, 86, 97));
    aX = lerp(168, a0.hip[0], rec); aY = lerp(122, a0.hip[1], rec); aLean = lerp(22, 0, rec);
    bX = lerp(188, b0.hip[0], rec); bY = lerp(132, b0.hip[1], rec); bLean = lerp(-68, 0, rec);
    bFull = f <= 92;
  }

  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .3 });
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: bFull, headDelta: (f >= 40 && f <= 84) ? -8 : 0 });

  if (f <= 26) {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[13, 23, af0 + stepA + 2, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[16, 25, af1 + stepA - 4, 5.0]], f, R));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [], f, R));
  } else if (f <= 39) {
    placeLeg(a, a0, 0, [lerp(af0 + stepA + 2, 174, phase(f, 27, 39)), 140.2], 0, true, 18);
    placeLeg(a, a0, 1, [lerp(af1 + stepA - 4, 152, phase(f, 27, 39)), 140.4], 0, true, 18);
    const { ux, uy } = beltDownAxis(b);
    placeLeg(b, b0, 0, [b.roots[0][0] + ux * 20, Math.min(136, b.roots[0][1] + uy * 20)], 20, false, 26);
    placeLeg(b, b0, 1, [b.roots[1][0] + ux * 22, Math.min(137, b.roots[1][1] + uy * 22)], 24, false, 28);
  } else if (f <= 86) {
    a.matContact = 1; b.matContact = 1;
    placeLeg(a, a0, 0, [a.hip[0] + 10, 140.2], 0, true, 22);
    placeLeg(a, a0, 1, [a.hip[0] - 18, 140.4], 0, true, 22);
    placeLeg(b, b0, 0, [b.hip[0] - 20 * bLeg, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [b.hip[0] - 30 * bLeg, 140.4], 0, true, 18);
    ensureShortsSafe(a, a0, 0, true, 20); ensureShortsSafe(a, a0, 1, true, 20);
  } else {
    a.matContact = Math.max(0, 1 - phase(f, 86, 94));
    b.matContact = Math.max(0, 1 - phase(f, 86, 94));
    const u = ease(phase(f, 86, 96));
    placeLeg(a, a0, 0, [lerp(178, af0, u), 140.2 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
    placeLeg(a, a0, 1, [lerp(150, af1, u), 140.4 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
    placeLeg(b, b0, 0, [lerp(188 - 20 * bLeg, bf0, u), 140.2 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
    placeLeg(b, b0, 1, [lerp(188 - 30 * bLeg, bf1, u), 140.4 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
  }

  // Arms: Double-leg thigh wrap (F18..43) -> Rapid Mount GnP right (F62) & left (F76)!
  if (f >= 18 && f <= 45) {
    a.grip = .92;
    setFistExact(a, a0, 0, plus(b.hip, -3, 6), plus(a.shoulders[0], 6, 14));
    setFistExact(a, a0, 1, plus(b.hip, 4, 8), plus(a.shoulders[1], 2, 14));
  } else if (f >= 46 && f <= 85) {
    const rCoil = coilEase(phase(f, 50, 59)) * (1 - phase(f, 60, 62));
    const rSnap = f < 60 ? 0 : f === 60 ? .55 : f <= 64 ? 1.0 : 1 - phase(f, 64, 70);
    const lCoil = coilEase(phase(f, 66, 73)) * (1 - phase(f, 74, 76));
    const lSnap = f < 74 ? 0 : f === 74 ? .55 : f <= 78 ? 1.0 : 1 - phase(f, 78, 85);
    const headT = plus(b.head, 0, -2);
    if (rSnap > .05) {
      applySigPunch(a, a0, 1, mix(plus(a.head, -4, -14), headT, whipEase(rSnap)), plus(a.shoulders[1], 8, -8), {
        stretch: f === 62 ? .24 : 0, gloveLen: f === 62 ? 1.50 : 1, gloveWid: f === 62 ? 1.32 : 1, drive: 1, sakuga: f === 62 || f === 63,
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 10, 4), plus(a.head, -4, -14), rCoil), plus(a.shoulders[1], -2, -6));
    if (lSnap > .05) {
      applySigPunch(a, a0, 0, mix(plus(a.head, -2, -14), headT, whipEase(lSnap)), plus(a.shoulders[0], 8, -8), {
        stretch: f === 76 ? .26 : 0, gloveLen: f === 76 ? 1.54 : 1, gloveWid: f === 76 ? 1.36 : 1, drive: 1, sakuga: f === 76 || f === 77,
      }, R);
    } else setArmFlush(a, a0, 0, mix(plus(a.head, 12, 6), plus(a.head, -2, -14), lCoil), plus(a.shoulders[0], -2, -6));
  } else guardArms(a, a0, 0, 0);

  if (f >= 30 && f <= 86) {
    setArmFlush(b, b0, 0, plus(b.head, -8, -4), plus(b.shoulders[0], -6, 10));
    setArmFlush(b, b0, 1, plus(b.head, 6, -4), plus(b.shoulders[1], 6, 10));
    if (f >= 40) b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  if (f >= 20 && f <= 80) a.expression = 'fierce';
  if (f >= 93) {
    a = blendToIdle(a, aIdle, phase(f, 93, 103));
    b = blendToIdle(b, bIdle, phase(f, 93, 103));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
    ensureShortsSafe(b, b0, 0, true, 18); ensureShortsSafe(b, b0, 1, true, 18);
  }

  const layers = f >= 20 && f <= 44 ? [[0, 1 | 2 | 4 | 8], [1, 63], [0, 16 | 32]] : [[1, 63], [0, 63]];
  const point = beat.kind === 'slam' ? [b.hip[0], MAT_Y - 2] : beat.kind === 'pound' ? (beat.hand ? a.fists[1] : a.fists[0]).slice() : a.hands[0].slice();
  const trail = beat.kind === 'pound' && ((f >= 60 && f <= 64) || (f >= 74 && f <= 78)) ? [plus(a.head, 2, -14), point.slice()] : [];
  let impactFrame = null;
  if (f === 40 || f === 41) impactFrame = { phase: f - 40, ink: '#0a0f1f', accent: f === 40 ? '#38bdf8' : '#e2e8f0', rim: '#ffffff', cx: point[0], cy: point[1], rot: .15 };
  if (f === 76 || f === 77) impactFrame = { phase: f - 76, ink: '#14060a', accent: f === 76 ? '#ef4444' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.20 };
  const hitstopJitter = (f >= 42 && f <= 44) || (f >= 63 && f <= 65) || (f >= 78 && f <= 80) ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = (f === 40 || f === 76) ? { sx: 1.10, sy: .89 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// 7. FRANCIS NGANNOU ①: sig-ngannou-escort-upper (96F · upper@38)
//    Biomechanics: Deep coiled rear-to-lead mass transfer (Ford Escort 120kg launch) ->
//    devastating shovel lead uppercut lifting defender skyward (-24px) before stagger!
// ═════════════════════════════════════════════════════════════════════════════
function sigNgannouEscortUpper(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, beltDownAxis, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  // Defender: Launched cleanly airborne (-24px) at F38..54 by Ford Escort uppercut!
  const airLaunch = clean ? pulse(f, 38, 46, 58) : 0;
  const hitSt = clean ? (f < 38 ? 0 : f <= 42 ? 1.0 : pulse(f, 37, 45, 76)) : 0;
  const bEv = evade ? phase(f, 26, 36) * (1 - phase(f, 68, 84)) : 0;
  const bX = b0.hip[0] + (clean ? (28 * whipEase(phase(f, 39, 58)) * (1 - ease(phase(f, 70, 84)))) : evade ? 28 * bEv : 10 * pulse(f, 37, 42, 60));
  const bY = b0.hip[1] + (clean ? (-24 * airLaunch + settleSpring(f, 58, 4.2) * bLeg) : guard ? 5 * pulse(f, 37, 42, 60) * bLeg : 0);
  const bLean = clean ? (-42 * hitSt) : evade ? -16 * bEv : 10 * pulse(f, 37, 42, 60);
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: clean && airLaunch > .35, headDelta: clean ? -54 * hitSt : 0 });
  if (clean && hitSt > .5) snapHead(b, 6 * hitSt, -6 * hitSt);

  if (clean) {
    if (f >= 39 && f <= 57) {
      const { ux, uy } = beltDownAxis(b);
      placeLeg(b, b0, 0, [b.roots[0][0] + ux * 20, Math.min(138, b.roots[0][1] + uy * 20)], 18, false, 24);
      placeLeg(b, b0, 1, [b.roots[1][0] + ux * 22, Math.min(139, b.roots[1][1] + uy * 22)], 22, false, 26);
    } else {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[57, 63, bf0 + 28, 5.0], [70, 83, bf0, 5.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[58, 65, bf1 + 28, 5.0], [73, 86, bf1, 5.0]], f, R));
    }
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 35, bf0 + 28, 5.2], [68, 81, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 37, bf1 + 28, 5.2], [71, 84, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[37, 45, bf0 + 10, 5.0], [58, 70, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[39, 47, bf1 + 10, 5.0], [61, 73, bf1, 5.0]], f, R));
  }

  if (guard && f >= 34 && f <= 62) { guardArms(b, b0, 10, 6); b.expression = 'fierce'; }
  else if (clean && f >= 38 && f <= 74) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -10), plus(b.shoulders[0], -6, 10));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 14, -8), plus(b.shoulders[1], 8, 12));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: Heavy coiled dip (F10..32) with micro tension quiver -> explosive skyward shovel uppercut (F38)!
  const stepIn = Math.round(22 * Math.min(1, aLeg));
  const coil = coilEase(phase(f, 10, 32)) * (1 - phase(f, 34, 38));
  const launch = whipEase(phase(f, 35, 39)) * (1 - phase(f, 47, 68));
  const ret = ease(phase(f, 70, 86));
  const quiv = f >= 27 && f <= 33 ? (f % 2 ? .9 : -.9) : 0;
  const aX = a0.hip[0] + (stepIn * whipEase(phase(f, 4, 20)) + 6 * launch) * (1 - ret) + quiv * .35;
  const aY = a0.hip[1] + (8.8 * coil - 8.0 * launch + settleSpring(f, 52, 2.5)) * aLeg;
  const aLean = 18 * coil - 20 * launch;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + stepIn + 3, 5.0], [70, 83, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 20, af1 + stepIn - 2, 5.0], [74, 87, af1, 5.0]], f, R));

  setArmFlush(a, a0, 1, plus(a.head, 10, 2), plus(a.shoulders[1], 2, 16));
  const uCoil = plus(a.hip, 2, 9);
  const uTarg = clean ? plus(b.chin, 6, -8) : guard ? plus(b.fists[0], -2, 2) : plus(a.head, 26, -14);
  if (f <= 34) {
    setArmFlush(a, a0, 0, mix(plus(a.head, 12, 3), uCoil, coil), plus(a.shoulders[0], -4, 18));
  } else if (f <= 66) {
    const snap = f === 35 ? .40 : f === 36 ? .74 : f === 37 ? .92 : f <= 43 ? 1.0 : 1 - phase(f, 43, 66);
    applySigPunch(a, a0, 0, mix(uCoil, uTarg, whipEase(snap)), plus(a.shoulders[0], 4, 18), {
      stretch: clean ? (f === 38 ? .30 : f === 39 ? .15 : 0) : 0,
      gloveLen: clean ? (f === 38 ? 1.60 : f === 39 ? 1.36 : 1) : 1,
      gloveWid: clean ? (f === 38 ? 1.40 : f === 39 ? 1.20 : 1) : 1,
      drive: 1, sakuga: clean && (f === 38 || f === 39),
    }, R);
  } else guardArms(a, a0, 0, 0);

  if (f >= 30 && f <= 48) { a.expression = 'fierce'; if (f >= 36 && f <= 41) a.roar = 1; }
  if (f >= 85) {
    a = blendToIdle(a, aIdle, phase(f, 85, 95));
    b = blendToIdle(b, bIdle, phase(f, 85, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[0].slice();
  const trail = f >= 35 && f <= 42 ? [uCoil, plus(a.shoulders[0], 12, 4), plus(a.head, 16, -4), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 38 || f === 39)
    ? { phase: f - 38, ink: '#140804', accent: f === 38 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.32 }
    : null;
  const hitstopJitter = clean && f >= 40 && f <= 43 ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && f === 38 ? { sx: .88, sy: 1.12 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 8. FRANCIS NGANNOU ②: sig-ngannou-predator-hook (98F · hook@30, pound@64)
//    Biomechanics: Lead-foot pivot check left hook dropping defender onto mat ->
//    Predator signature diving downward hammerfist finish!
// ═════════════════════════════════════════════════════════════════════════════
function sigNgannouPredatorHook(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 87, R);

  if (!clean) {
    const hSnap = f < 28 ? 0 : f === 28 ? .55 : f <= 34 ? 1.0 : 1 - phase(f, 34, 48);
    const step = Math.round(18 * Math.min(1, aLeg));
    const adv = whipEase(phase(f, 4, 18)) * (1 - ease(phase(f, 48, 62)));
    let a = rigBody(a0, [a0.hip[0] + step * adv, a0.hip[1] + 4 * adv * aLeg], 14 * hSnap);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + step, 5.0], [48, 60, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + step - 2, 5.0], [52, 64, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 20, 29) * (1 - phase(f, 52, 64)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 8 * pulse(f, 29, 34, 48)), b0.hip[1] + (guard ? 4 * pulse(f, 29, 34, 48) * bLeg : 0)], evade ? -14 * bEv : 9 * pulse(f, 29, 34, 48));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[20, 28, bf0 + 26, 5.2], [52, 63, bf0, 5.2]] : guard ? [[29, 36, bf0 + 8, 5.0], [48, 58, bf0, 5.0]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[22, 30, bf1 + 26, 5.2], [55, 66, bf1, 5.2]] : guard ? [[31, 38, bf1 + 8, 5.0], [51, 61, bf1, 5.0]] : [], f, R));
    setArmFlush(a, a0, 1, plus(a.head, 10, 2), plus(a.shoulders[1], 2, 16));
    if (hSnap > .05) applySigPunch(a, a0, 0, guard ? plus(b.fists[0], -2, 0) : plus(a.head, 28, -2), plus(a.shoulders[0], 10, -2), { drive: 1 }, R);
    else guardArms(a, a0, 0, 0);
    if (guard && f >= 26 && f <= 48) { guardArms(b, b0, 10, 6); b.expression = 'fierce'; } else guardArms(b, b0, 0, 0);
    if (f >= 62) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 62, R)[0], phase(f, 62, 74));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 62, R)[1], phase(f, 62, 74));
    }
    return { poses: [a, b], point: a.fists[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Clean: Check left hook (F30) drops defender to mat by F48 -> Predator diving downward hammerfist (F64)!
  const step1 = Math.round(18 * Math.min(1, aLeg));
  const dropT = ease(phase(f, 32, 48));
  const bRec = ease(phase(f, 78, 92));
  let bX, bY, bLean, bFull = false;
  if (f <= 30) { bX = b0.hip[0]; bY = b0.hip[1]; bLean = 0; }
  else if (f <= 78) {
    bX = lerp(b0.hip[0], 192, dropT);
    bY = lerp(b0.hip[1], 132, dropT) - 4 * pulse(f, 48, 50, 53);
    bLean = lerp(0, -68, dropT);
    bFull = f >= 36;
  } else {
    bX = lerp(192, b0.hip[0], bRec); bY = lerp(132, b0.hip[1], bRec); bLean = lerp(-68, 0, bRec);
    bFull = f <= 85;
  }
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: bFull, headDelta: f >= 30 && f <= 78 ? -16 : 0 });
  if (f === 30 || f === 31) snapHead(b, 8, -2);

  if (f <= 34) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [], f, R));
  } else if (f <= 78) {
    if (f >= 46) b.matContact = 1;
    placeLeg(b, b0, 0, [b.hip[0] - 20 * bLeg, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [b.hip[0] - 30 * bLeg, 140.4], 0, true, 18);
  } else {
    b.matContact = Math.max(0, 1 - phase(f, 78, 86));
    const u = ease(phase(f, 78, 90));
    placeLeg(b, b0, 0, [lerp(192 - 20 * bLeg, bf0, u), 140.2 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
    placeLeg(b, b0, 1, [lerp(192 - 30 * bLeg, bf1, u), 140.4 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
  }
  if (f >= 30 && f <= 82) {
    setArmFlush(b, b0, 0, plus(b.head, -8, -4), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.head, 8, -2), plus(b.shoulders[1], 6, 12));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: F4..30 check left hook -> F44..64 lunge forward & dive hammerfist -> F76..92 bounce back
  const lunge = whipEase(phase(f, 44, 62)) * (1 - ease(phase(f, 76, 90)));
  const hkFire = pulse(f, 27, 30, 38);
  const hmCoil = coilEase(phase(f, 50, 61)) * (1 - phase(f, 62, 64));
  const hmDrop = whipEase(phase(f, 62, 65)) * (1 - phase(f, 70, 82));
  const aX = a0.hip[0] + step1 * whipEase(phase(f, 4, 18)) * (1 - ease(phase(f, 76, 90))) + 24 * lunge;
  const aY = a0.hip[1] + (4 * hkFire + 12 * hmDrop + 6 * lunge) * aLeg;
  const aLean = 14 * hkFire - 10 * hmCoil + 36 * hmDrop;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .3 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 14, af0 + step1 + 2, 5.0], [44, 56, af0 + step1 + 26, 5.0], [76, 88, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 18, af1 + step1 - 2, 5.0], [48, 60, af1 + step1 + 18, 5.0], [80, 92, af1, 5.0]], f, R));

  if (f <= 42) {
    const hSnap = f < 28 ? 0 : f === 28 ? .52 : f === 29 ? .88 : f <= 34 ? 1.0 : 1 - phase(f, 34, 42);
    setArmFlush(a, a0, 1, plus(a.head, 10, 2), plus(a.shoulders[1], 2, 16));
    applySigPunch(a, a0, 0, mix(plus(a.shoulders[0], 4, 4), plus(b.chin, 5, -2), whipEase(hSnap)), plus(a.shoulders[0], 10, -2), {
      stretch: f === 30 ? .26 : f === 31 ? .12 : 0, gloveLen: f === 30 ? 1.56 : f === 31 ? 1.30 : 1, gloveWid: f === 30 ? 1.36 : 1, drive: 1, sakuga: f === 30 || f === 31,
    }, R);
  } else if (f <= 80) {
    const hmSnap = f < 62 ? 0 : f === 62 ? .55 : f === 63 ? .88 : f <= 68 ? 1.0 : 1 - phase(f, 68, 80);
    setArmFlush(a, a0, 0, plus(a.hip, 12, 2), plus(a.shoulders[0], 4, 14));
    const skyFist = plus(a.shoulders[1], -16, -16);
    const matHead = plus(b.head, -2, -2);
    if (hmSnap > .05) {
      applySigPunch(a, a0, 1, mix(skyFist, matHead, whipEase(hmSnap)), plus(a.shoulders[1], 10, -10), {
        stretch: f === 64 ? .28 : f === 65 ? .14 : 0, gloveLen: f === 64 ? 1.58 : f === 65 ? 1.34 : 1, gloveWid: f === 64 ? 1.38 : 1, drive: 1, sakuga: f === 64 || f === 65,
      }, R);
    } else {
      setArmFlush(a, a0, 1, mix(plus(a.head, 10, 2), skyFist, hmCoil), plus(a.shoulders[1], -4, -8));
    }
  } else guardArms(a, a0, 0, 0);

  if ((f >= 26 && f <= 36) || (f >= 56 && f <= 70)) { a.expression = 'fierce'; if (f >= 62 && f <= 67) a.roar = 1; }
  if (f >= 87) {
    a = blendToIdle(a, aIdle, phase(f, 87, 97));
    b = blendToIdle(b, bIdle, phase(f, 87, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'pound' ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'hook' && f >= 28 && f <= 33 ? [plus(a.shoulders[0], 4, 4), plus(a.shoulders[0], 18, -2), a.fists[0].slice()]
    : beat.kind === 'pound' && f >= 61 && f <= 67 ? [plus(a.head, -2, -22), plus(a.head, 14, -8), a.fists[1].slice()] : [];
  let impactFrame = null;
  if (f === 30 || f === 31) impactFrame = { phase: f - 30, ink: '#140804', accent: f === 30 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.16 };
  if (f === 64 || f === 65) impactFrame = { phase: f - 64, ink: '#140608', accent: f === 64 ? '#ef4444' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: .30 };
  const hitstopJitter = ((f >= 32 && f <= 34) || (f >= 66 && f <= 69)) ? (f % 2 ? 1.9 : -1.6) : 0;
  const defenderSquash = (f === 30 || f === 64) ? { sx: 1.09, sy: .89 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 9. MIKE TYSON ①: sig-tyson-peekaboo-64 (96F · slip@16, body@36 [rear 6], upper@58 [SAME rear 4])
//    Biomechanics: Authentic Cus D'Amato 6-4! Deep peek-a-boo pendulum slip under jab ->
//    REAR RIGHT (j=1) liver body hook (6) -> vertical hip recoil loading SAME REAR RIGHT (j=1)
//    devastating chin uppercut (4)!
// ═════════════════════════════════════════════════════════════════════════════
function sigTysonPeekaboo64(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  // Defender throws incoming jab (F8..20) -> folded over by Tyson's Rear Right Body (F36) -> launched by SAME Rear Right Uppercut (F58)!
  const jabOut = pulse(f, 7, 15, 22);
  const bodyFold = clean ? (f < 36 ? 0 : f <= 48 ? whipEase(phase(f, 36, 42)) : 1 - phase(f, 48, 58)) : 0;
  const upHit = clean ? (f < 58 ? 0 : f === 58 ? 1.0 : f === 59 ? .95 : pulse(f, 57, 63, 78)) : 0;
  const bEv = evade ? phase(f, 28, 37) * (1 - phase(f, 72, 85)) : 0;
  const bX = b0.hip[0] + (clean ? (-4 * jabOut + 24 * whipEase(phase(f, 59, 69)) * (1 - ease(phase(f, 72, 85)))) : evade ? 28 * bEv : 8 * pulse(f, 57, 62, 74));
  const bY = b0.hip[1] + (clean ? (6.5 * bodyFold - 10 * pulse(f, 58, 61, 67) + 6 * pulse(f, 67, 72, 80)) * bLeg : guard ? 5 * pulse(f, 36, 58, 74) * bLeg : 0);
  const bLean = clean ? (10 * jabOut + 26 * bodyFold - 36 * upHit) : evade ? -14 * bEv : 10 * pulse(f, 36, 58, 74);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (14 * bodyFold - 54 * upHit) : 0 });
  if (clean && upHit > .5) snapHead(b, 6 * upHit, -6 * upHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[59, 68, bf0 + 24, 5.2], [72, 84, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[61, 70, bf1 + 24, 5.2], [75, 87, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[28, 36, bf0 + 28, 5.2], [72, 83, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[30, 38, bf1 + 28, 5.2], [75, 86, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[57, 64, bf0 + 8, 5.0], [70, 80, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[59, 66, bf1 + 8, 5.0], [73, 83, bf1, 5.0]], f, R));
  }

  if (f >= 7 && f <= 22 && !evade) {
    setArmFlush(b, b0, 0, mix(plus(b.head, -10, 2), plus(b.head, -34, -5), whipEase(jabOut)), plus(b.shoulders[0], -4, 12));
    setArmFlush(b, b0, 1, plus(b.head, -8, 4), plus(b.shoulders[1], 2, 16));
  } else if (guard && f >= 32 && f <= 70) {
    guardArms(b, b0, 10, 6); b.expression = 'fierce';
  } else if (clean && f >= 36 && f <= 56) {
    // Defender clutches folded liver -> chin completely exposed for the SAME-HAND uppercut!
    setArmFlush(b, b0, 0, plus(b.hip, -10, -10), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.hip, -4, -8), plus(b.shoulders[1], 2, 12));
    b.hurt = 1;
  } else if (clean && f >= 58 && f <= 76) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -6), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 13, -4), plus(b.shoulders[1], 7, 13));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker (Tyson): Deep pendulum slip (F8..24) -> sink into Rear Right Body (F36) -> vertical spring reload SAME Rear Right Uppercut (F58)!
  const stepIn = Math.round(23 * Math.min(1, aLeg));
  const slip = pulse(f, 8, 16, 25);
  const bCoil = coilEase(phase(f, 24, 33)) * (1 - phase(f, 34, 36));
  const uReload = coilEase(phase(f, 44, 54)) * (1 - phase(f, 55, 58));
  const uBurst = whipEase(phase(f, 55, 59)) * (1 - phase(f, 66, 78));
  const ret = ease(phase(f, 72, 86));
  const aX = a0.hip[0] + stepIn * whipEase(phase(f, 4, 20)) * (1 - ret) + 4 * uBurst;
  const aY = a0.hip[1] + (8.5 * slip + 8.0 * bCoil + 7.5 * uReload - 6.5 * uBurst + settleSpring(f, 68, 2.2)) * aLeg;
  const aLean = 22 * slip + 16 * bCoil + 12 * uReload - 16 * uBurst;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + stepIn + 3, 5.0], [72, 84, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 20, af1 + stepIn - 2, 5.0], [76, 88, af1, 5.0]], f, R));

  // Lead Left (j=0) stays tucked tight in Peek-a-Boo cheek armor throughout the entire 6-4!
  a.handDrive = [1, 1];
  setArmFlush(a, a0, 0, plus(a.head, 11, 2), plus(a.shoulders[0], 3, 16));
  // SAME REAR RIGHT (j=1) fires BOTH Beat 1 (6 = Body) and Beat 2 (4 = Uppercut)!
  if (f <= 24) {
    setArmFlush(a, a0, 1, plus(a.head, 12, 2), plus(a.shoulders[1], 5, 16));
  } else if (f <= 45) {
    const bSnap = f < 34 ? 0 : f === 34 ? .55 : f === 35 ? .88 : f <= 40 ? 1.0 : 1 - phase(f, 40, 45);
    const coil6 = plus(a.hip, -2, 2);
    const targ6 = clean ? plus(b.hip, -5, -14) : guard ? plus(b.fists[0], -2, 8) : plus(a.hip, 28, -12);
    if (bSnap > .05) {
      applySigPunch(a, a0, 1, mix(coil6, targ6, whipEase(bSnap)), plus(a.shoulders[1], 2, 16), {
        stretch: clean ? (f === 36 ? .26 : f === 37 ? .12 : 0) : 0,
        gloveLen: clean ? (f === 36 ? 1.50 : f === 37 ? 1.28 : 1) : 1,
        gloveWid: clean ? (f === 36 ? 1.32 : 1) : 1,
        drive: 1, sakuga: clean && (f === 36 || f === 37),
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 12, 2), coil6, bCoil), plus(a.shoulders[1], -2, 16));
  } else if (f <= 74) {
    const uSnap = f < 56 ? 0 : f === 56 ? .52 : f === 57 ? .88 : f <= 62 ? 1.0 : 1 - phase(f, 62, 74);
    const coil4 = plus(a.hip, 4, 7);
    const targ4 = clean ? plus(b.chin, 5, -6) : guard ? plus(b.fists[0], -2, 0) : plus(a.head, 24, -10);
    if (uSnap > .05) {
      applySigPunch(a, a0, 1, mix(coil4, targ4, whipEase(uSnap)), plus(a.shoulders[1], 4, 18), {
        stretch: clean ? (f === 58 ? .30 : f === 59 ? .14 : 0) : 0,
        gloveLen: clean ? (f === 58 ? 1.58 : f === 59 ? 1.34 : 1) : 1,
        gloveWid: clean ? (f === 58 ? 1.38 : f === 59 ? 1.20 : 1) : 1,
        drive: 1, sakuga: clean && (f === 58 || f === 59),
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.hip, 8, -4), coil4, uReload), plus(a.shoulders[1], -2, 18));
  } else guardArms(a, a0, 0, 0);

  if (f >= 32 && f <= 64) { a.expression = 'fierce'; if (f >= 56 && f <= 62) a.roar = 1; }
  if (f >= 85) {
    a = blendToIdle(a, aIdle, phase(f, 85, 95));
    b = blendToIdle(b, bIdle, phase(f, 85, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'slip' ? a.head.slice() : a.fists[1].slice();
  const trail = beat.kind === 'body' && f >= 34 && f <= 39 ? [plus(a.hip, -2, 2), plus(a.hip, 14, -4), a.fists[1].slice()]
    : beat.kind === 'upper' && f >= 56 && f <= 61 ? [plus(a.hip, 4, 7), plus(a.shoulders[1], 14, 0), a.fists[1].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 36 || f === 37)) impactFrame = { phase: f - 36, ink: '#140608', accent: f === 36 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .12 };
  if (clean && (f === 58 || f === 59)) impactFrame = { phase: f - 58, ink: '#14050a', accent: f === 58 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.28 };
  const hitstopJitter = clean && ((f >= 38 && f <= 40) || (f >= 60 && f <= 63)) ? (f % 2 ? 1.9 : -1.6) : 0;
  const defenderSquash = clean && (f === 36 || f === 58) ? { sx: .89, sy: 1.11 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 10. MIKE TYSON ②: sig-tyson-gazelle-hook (92F · hook@34 [airborne Gazelle], straight@56)
//     Biomechanics: Deep spring squat -> explosive diagonal airborne leaping Gazelle
//     Left Hook closing distance -> landing whip Right Cross!
// ═════════════════════════════════════════════════════════════════════════════
function sigTysonGazelleHook(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setSoleClean, anatomicalBend, legLens, clampAnkleFinal, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 81, R);

  const gHit = clean ? (f < 34 ? 0 : f <= 38 ? 1.0 : pulse(f, 33, 38, 49)) : 0;
  const cHit = clean ? (f < 56 ? 0 : f === 56 ? 1.0 : f === 57 ? .95 : pulse(f, 55, 60, 76)) : 0;
  const bEv = evade ? phase(f, 24, 33) * (1 - phase(f, 68, 81)) : 0;
  const bX = b0.hip[0] + (clean ? (12 * whipEase(phase(f, 35, 44)) + 22 * whipEase(phase(f, 57, 66)) - 34 * ease(phase(f, 69, 81))) : evade ? 28 * bEv : 8 * pulse(f, 34, 56, 70));
  const bY = b0.hip[1] + (clean ? (-9 * pulse(f, 34, 37, 43) + 6 * pulse(f, 57, 64, 74)) * bLeg : guard ? 4.5 * pulse(f, 34, 56, 70) * bLeg : 0);
  const bLean = clean ? (-30 * gHit - 34 * cHit) : evade ? -14 * bEv : 9 * pulse(f, 34, 56, 70);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-46 * gHit - 50 * cHit) : 0 });
  if (clean && gHit > .5) snapHead(b, 6 * gHit, -5 * gHit);
  if (clean && cHit > .5) snapHead(b, 8 * cHit, 1 * cHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[35, 43, bf0 + 12, 5.0], [57, 66, bf0 + 34, 5.2], [69, 80, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[37, 45, bf1 + 12, 5.0], [59, 68, bf1 + 34, 5.2], [72, 83, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[24, 32, bf0 + 28, 5.2], [68, 79, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[26, 34, bf1 + 28, 5.2], [71, 82, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 41, bf0 + 8, 5.0], [60, 72, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 43, bf1 + 8, 5.0], [63, 75, bf1, 5.0]], f, R));
  }

  if (guard && f >= 30 && f <= 66) { guardArms(b, b0, 10, 6); b.expression = 'fierce'; }
  else if (clean && (gHit > .2 || cHit > .2)) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -5), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 13, -3), plus(b.shoulders[1], 7, 13));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: Deep spring squat (F8..26) -> airborne diagonal Gazelle leap (F28..42, hit @ F34) -> grounded whip cross (F56)!
  const leapDist = Math.round(28 * Math.min(1, aLeg));
  const squat = coilEase(phase(f, 8, 26)) * (1 - phase(f, 27, 30));
  const air = pulse(f, 28, 35, 43);
  const ret = ease(phase(f, 68, 82));
  let aX, aY, aLean;
  if (f <= 27) {
    aX = a0.hip[0] + 4 * squat;
    aY = a0.hip[1] + 9.0 * squat * aLeg;
    aLean = 18 * squat;
  } else if (f <= 43) {
    const lt = whipEase(phase(f, 28, 41));
    aX = lerp(a0.hip[0] + 4, a0.hip[0] + leapDist, lt);
    aY = a0.hip[1] - 15 * air + settleSpring(f, 42, 3.6) * aLeg;
    aLean = lerp(12, -16, pulse(f, 28, 34, 41));
  } else {
    const cFire = whipEase(phase(f, 53, 57)) * (1 - phase(f, 62, 72));
    aX = lerp(a0.hip[0] + leapDist, a0.hip[0], ret) + 5 * cFire;
    aY = a0.hip[1] + (4.5 * cFire + settleSpring(f, 43, 2.5)) * aLeg;
    aLean = 18 * cFire;
  }
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  if (f <= 27) {
    placeLeg(a, a0, 0, [af0 + 2, 140.2], 0, true, 18);
    placeLeg(a, a0, 1, [af1, 140.4], 0, true, 18);
  } else if (f <= 41) {
    // Smooth athletic Gazelle hop (zero ankle kink!)
    const hopT = ease(phase(f, 28, 41));
    const [uL, lL] = legLens(a0);
    const hopF = (j, x0, x1, liftH, maxP) => {
      const bx = lerp(x0, x1, hopT), by = Math.min(140.2, 140.4 - liftH * air);
      setSoleClean(a, j, [bx, by], maxP * air, false);
      const rawK = anatomicalBend(a.roots[j], a.ankles[j], uL, lL, a.d);
      a.knees[j] = j === 1 ? mix(rawK, mix(a.roots[j], a.ankles[j], .5), .3) : rawK;
      clampAnkleFinal(a, j, -42, 54, false, 22);
      ensureShortsSafe(a, a0, j, false, 16, by);
    };
    hopF(0, af0 + 2, af0 + leapDist + 2, 13, 10);
    hopF(1, af1, af1 + leapDist - 2, 11, 14);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0 + leapDist + 2, [[68, 80, af0, 5.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1 + leapDist - 2, [[71, 83, af1, 5.2]], f, R));
  }

  a.handDrive = [1, 1];
  if (f <= 44) {
    const gSnap = f < 32 ? 0 : f === 32 ? .55 : f === 33 ? .88 : f <= 38 ? 1.0 : 1 - phase(f, 38, 44);
    const gCoil = plus(a.hip, -2, 6);
    const gTarg = clean ? plus(b.chin, 5, -4) : guard ? plus(b.fists[0], -2, 0) : plus(a.head, 26, -6);
    setArmFlush(a, a0, 1, plus(a.head, 11, 2), plus(a.shoulders[1], 4, 16));
    if (gSnap > .05) {
      applySigPunch(a, a0, 0, mix(gCoil, gTarg, whipEase(gSnap)), plus(a.shoulders[0], 4, 16), {
        stretch: clean ? (f === 34 ? .28 : f === 35 ? .14 : 0) : 0,
        gloveLen: clean ? (f === 34 ? 1.56 : f === 35 ? 1.32 : 1) : 1,
        gloveWid: clean ? (f === 34 ? 1.36 : f === 35 ? 1.18 : 1) : 1,
        drive: 1, sakuga: clean && (f === 34 || f === 35),
      }, R);
    } else setArmFlush(a, a0, 0, mix(plus(a.head, 12, 2), gCoil, squat), plus(a.shoulders[0], -3, 18));
  } else if (f <= 70) {
    const cSnap = f < 54 ? 0 : f === 54 ? .55 : f === 55 ? .88 : f <= 60 ? 1.0 : 1 - phase(f, 60, 70);
    const cTarg = clean ? plus(b.head, 5, -1) : guard ? plus(b.fists[0], -2, -1) : plus(a.head, 28, -2);
    setArmFlush(a, a0, 0, plus(a.head, 10, 3), plus(a.shoulders[0], 2, 16));
    applySigPunch(a, a0, 1, mix(plus(a.shoulders[1], 0, 2), cTarg, whipEase(cSnap)), plus(a.shoulders[1], 5, 12), {
      stretch: clean ? (f === 56 ? .28 : f === 57 ? .14 : 0) : 0,
      gloveLen: clean ? (f === 56 ? 1.56 : f === 57 ? 1.32 : 1) : 1,
      gloveWid: clean ? (f === 56 ? 1.36 : f === 57 ? 1.18 : 1) : 1,
      drive: 1, sakuga: clean && (f === 56 || f === 57),
    }, R);
  } else guardArms(a, a0, 0, 0);

  if (f >= 28 && f <= 62) { a.expression = 'fierce'; if (f >= 33 && f <= 37) a.roar = 1; }
  if (f >= 81) {
    a = blendToIdle(a, aIdle, phase(f, 81, 91));
    b = blendToIdle(b, bIdle, phase(f, 81, 91));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'hook' ? a.fists[0].slice() : a.fists[1].slice();
  const trail = beat.kind === 'hook' && f >= 32 && f <= 37 ? [plus(a.hip, -2, 6), plus(a.shoulders[0], 14, 0), a.fists[0].slice()]
    : beat.kind === 'straight' && f >= 54 && f <= 59 ? [plus(a.shoulders[1], 4, 2), plus(a.head, 18, -1), a.fists[1].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 34 || f === 35)) impactFrame = { phase: f - 34, ink: '#14060a', accent: f === 34 ? '#f43f5e' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.24 };
  if (clean && (f === 56 || f === 57)) impactFrame = { phase: f - 56, ink: '#14060a', accent: f === 56 ? '#ef4444' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .16 };
  const hitstopJitter = clean && ((f >= 36 && f <= 38) || (f >= 58 && f <= 60)) ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = clean && (f === 34 || f === 56) ? { sx: .89, sy: 1.10 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 11. JON JONES ①: sig-jones-oblique-elbow (98F · oblique@26, elbow@54)
//     Biomechanics: 84.5" range oblique stomp kick pinning opponent's lead knee ->
//     lead-foot step-in pivot 180° razor spinning back-elbow!
// ═════════════════════════════════════════════════════════════════════════════
function sigJonesObliqueElbow(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 87, R);

  const obHit = clean ? pulse(f, 25, 28, 39) : 0;
  const elHit = clean ? (f < 54 ? 0 : f === 54 ? 1.0 : f === 55 ? .95 : pulse(f, 53, 59, 78)) : 0;
  const bEv = evade ? phase(f, 20, 29) * (1 - phase(f, 74, 87)) : 0;
  const bX = b0.hip[0] + (clean ? (6 * obHit + 24 * whipEase(phase(f, 55, 66)) * (1 - ease(phase(f, 74, 87)))) : evade ? 28 * bEv : 8 * pulse(f, 53, 58, 72));
  const bY = b0.hip[1] + (clean ? (6 * obHit + 6 * pulse(f, 55, 62, 76)) * bLeg : guard ? 4.5 * pulse(f, 53, 58, 72) * bLeg : 0);
  const bLean = clean ? (14 * obHit - 36 * elHit) : evade ? -14 * bEv : 9 * pulse(f, 53, 58, 72);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * obHit - 19 * elHit) : 0 });
  if (clean && elHit > .45) snapHead(b, 8 * elHit, -3 * elHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 33, bf0 + 6, 4.8], [55, 65, bf0 + 28, 5.2], [74, 86, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 35, bf1 + 6, 4.8], [57, 67, bf1 + 28, 5.2], [77, 89, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[20, 28, bf0 + 28, 5.2], [74, 85, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[22, 30, bf1 + 28, 5.2], [77, 88, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[53, 60, bf0 + 8, 5.0], [68, 79, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[55, 62, bf1 + 8, 5.0], [71, 82, bf1, 5.0]], f, R));
  }

  if (guard && f >= 48 && f <= 68) { guardArms(b, b0, 10, 6); b.expression = 'fierce'; }
  else if (clean && (obHit > .2 || elHit > .2)) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -5), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 13, -3), plus(b.shoulders[1], 7, 13));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: Long lead oblique stomp (F14..34) -> CANONICAL make-weight turnBackspin 360° Spinning Back-Elbow (F35..70, elbow@54)!
  const stepOb = Math.round(28 * Math.min(1, aLeg));
  const stepSpin = Math.round(22 * Math.min(1, aLeg));
  const obArc = pulse(f, 15, 26, 35);
  let a;
  if (f <= 34) {
    const aX = a0.hip[0] + stepOb * whipEase(phase(f, 3, 14));
    const aY = a0.hip[1] + 3 * obArc * aLeg;
    const aLean = -12 * obArc;
    a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });
    if (f >= 15) {
      placeLeg(a, a0, 1, [af1 + stepOb - 4, 140.4], 0, true, 18);
      const kneeTarg = clean ? [b.knees[0][0] + 4, Math.min(130, b.knees[0][1] + 2)] : [a.hip[0] + 38, 122];
      const kProg = f < 24 ? phase(f, 15, 24) * .6 : f <= 28 ? 1.0 : 1 - phase(f, 28, 34);
      setKickLeg(a, a0, 0, mix([af0 + stepOb, 139.5], kneeTarg, whipEase(kProg)), 6, true, 1.06, kProg * .92);
      ensureShortsSafe(a, a0, 0, false, 16);
    } else {
      applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 12, af0 + stepOb, 5.0]], f, R));
      applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 14, af1 + stepOb - 4, 5.0]], f, R));
    }
    // Jon Jones signature long open-hand range frame during oblique kick!
    a.grip = f >= 14 ? .8 : 0;
    setArmFlush(a, a0, 0, plus(a.head, 16, -2), plus(a.shoulders[0], 4, 14));
    setArmFlush(a, a0, 1, plus(a.head, 10, 2), plus(a.shoulders[1], 2, 16));
  } else {
    const spinStartX = stepOb;
    const eTarg = clean ? plus(b.head, 2, -2) : guard ? plus(b.fists[0], -2, -2) : plus(a0.head, spinStartX + stepSpin + 26, -2);
    const turnTime=f<45?f:f<=51?45+(f-45)*.74:f<54?49.44+(f-51)*1.52:Math.min(f,70);
    const spinEndPose = canonicalSpinElbow(a0, turnTime, {
      startX: spinStartX, travel: stepSpin, startF: 35, hitF: 54, turnFrames: 8, hold: 5, endF: 70,
      target: eTarg, hand: 1, clean, guard, leanPeak: 16, sinkPeak: 3.4,
      homeBallOffsets: [stepOb, stepOb - 4],
    });
    a = f <= 70 ? spinEndPose : blendToIdle(spinEndPose, aIdle, phase(f, 70, 96));
    if(f<43){
      // Carry the open lead guard into the turn without resetting the pelvis.
      const pre=sigJonesObliqueElbow(data,looks,34,beat,response,R).poses[0];
      a=R.blendPosesClean(pre,a,ease(phase(f,34,43)),a0);
    }
    if(f>70&&f<96){
      for(const j of [0,1]){
        const startX=spinEndPose.soles[j](4,2.3)[0],endX=aIdle.soles[j](4,2.3)[0];
        const dx=(endX-startX)/2,start=j===1?70:76;
        const st=dashFoot(startX,[[start,start+7,startX+dx,5],[start+13,start+20,endX,5]],f,R);
        R.setSoleClean(a,j,[st.x,st.y],st.pitch||0);
        a.knees[j]=R.anatomicalBend(a.roots[j],a.ankles[j],...R.legLens(a0),1);
      }
    }
  }

  if ((f >= 23 && f <= 30) || (f >= 50 && f <= 60)) a.expression = 'fierce';
  if (f >= 87) {
    a = blendToIdle(a, aIdle, phase(f, 87, 97));
    b = blendToIdle(b, bIdle, phase(f, 87, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'oblique' ? a.feet[0].slice() : a.elbows[1].slice();
  const trail = beat.kind === 'elbow' && f >= 51 && f <= 57 ? [plus(a.shoulders[1], -10, -4), plus(a.head, 6, -6), a.elbows[1].slice()] : [];
  const impactFrame = clean && (f === 54 || f === 55)
    ? { phase: f - 54, ink: '#120a18', accent: f === 54 ? '#eab308' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.18 }
    : null;
  const hitstopJitter = clean && f >= 56 && f <= 59 ? (f % 2 ? 1.9 : -1.6) : 0;
  const defenderSquash = clean && f === 54 ? { sx: .89, sy: 1.10 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 12. JON JONES ②: sig-jones-standing-guillotine (104F · clinch@20, choke@46, slam@78)
//     Biomechanics: Iconic Machida-style high-elbow standing guillotine! Collar-tie snap ->
//     under-chin forearm lock + arched hip crank (defender hurt -> unconscious @ F58) ->
//     release & limp drop onto mat!
// ═════════════════════════════════════════════════════════════════════════════
function sigJonesStandingGuillotine(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 93, R);

  if (!clean) {
    const reach = pulse(f, 6, 20, 44);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 18 : 24) * reach, a0.hip[1] + 4 * reach * aLeg], 16 * reach);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 16, af0 + (guard ? 18 : 24), 5.0], [32, 44, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 20, af1 + (guard ? 14 : 20), 5.0], [36, 48, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 38, 50)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 5 * pulse(f, 16, 22, 38)), b0.hip[1]], evade ? -12 * bEv : 10 * pulse(f, 16, 22, 38));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 21, bf0 + 26, 5.2], [38, 49, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 23, bf1 + 26, 5.2], [41, 52, bf1, 5.2]] : [], f, R));
    if (guard && reach > .1) {
      guardArms(a,a0,0,0);guardArms(b,b0,0,0);
      const before=[R.clonePose(a),R.clonePose(b)];
      a.grip = .9 * reach; b.expression = 'fierce';
      setArmFlush(a, a0, 0, plus(b.head, -4, 4), plus(a.shoulders[0], 8, 8));
      setArmFlush(a, a0, 1, plus(b.head, 0, 6), plus(a.shoulders[1], 4, 10));
      setArmFlush(b, b0, 0, plus(a.shoulders[0], 0, -2), plus(b.shoulders[0], -6, 12));
      setArmFlush(b, b0, 1, plus(a.head, 4, 0), plus(b.shoulders[1], -4, 12));
      const close=ease(phase(reach,.1,.85));
      for(const [i,q] of [a,b].entries()){
       for(const k of ['elbows','hands'])q[k]=q[k].map((v,j)=>mix(before[i][k][j],v,close));
       R.syncAllWrists(q,i?b0:a0);
      }
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 50) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 50, R)[0], phase(f, 50, 62));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 50, R)[1], phase(f, 50, 62));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Clean: F4..20 clinch step -> F24..46 snap neck down & lock guillotine -> F46..70 deep high-elbow crank (unconscious @ F58!) -> F72..82 release & limp drop!
  const stepA = Math.round(20 * Math.min(1, aLeg));
  const crank = phase(f, 34, 52) * (1 - phase(f, 70, 76));
  const drop = ease(phase(f, 72, 81));
  const rec = ease(phase(f, 85, 96));
  const struggle = f >= 44 && f <= 57 ? Math.sin(f * 1.4) * 1.4 : 0;

  const aX = a0.hip[0] + stepA * whipEase(phase(f, 4, 18)) * (1 - rec) - 6 * crank;
  const aY = a0.hip[1] + (3 * pulse(f, 16, 24, 34) - 2 * crank) * aLeg;
  const aLean = 12 * pulse(f, 14, 22, 32) - 22 * crank;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  let bX, bY, bLean, bFull = false;
  if (f <= 71) {
    const pull = phase(f, 20, 36);
    bX = lerp(b0.hip[0], aX + 31, pull) + struggle * .4;
    bY = b0.hip[1] + (8 * pull - 5 * crank) * bLeg;
    bLean = 34 * pull - 8 * crank;
  } else if (f <= 85) {
    bX = lerp(aX + 31, 186, drop);
    bY = lerp(b0.hip[1] + 5 * bLeg, 132, drop);
    bLean = lerp(26, 68, drop); // Limp face-forward drop to mat!
    bFull = f >= 75;
  } else {
    // A settled landing holds to the cut, without a rewind up to standing.
    bX=186; bY=132-.8*pulse(f,86,88,92); bLean=68; bFull=true;
  }
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: bFull, headDelta: f >= 34 && f <= 71 ? 16 : 0 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + stepA + 2, 5.0], [85, 96, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + stepA - 4, 5.0], [88, 99, af1, 5.0]], f, R));

  if (f <= 72) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[20, 34, bf0 - 12, 4.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[24, 38, bf1 - 8, 4.8]], f, R));
  } else {
    if (f >= 79) b.matContact = 1;
    placeLeg(b, b0, 0, [b.hip[0] + 20 * bLeg, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [b.hip[0] + 30 * bLeg, 140.4], 0, true, 18);
  }

  // Attacker arms: High-elbow guillotine wrap around defender's chin/neck (F20..71) -> Machida cold walk-off drop!
  if (f >= 18 && f <= 74) {
    const releaseT=ease(phase(f,64,74));
    const lk=ease(phase(f,18,28));
    a.grip = .95 * lk*(1-releaseT);
    // Near arm wraps under chin, far arm clasps wrist with high elbow crank!
    setFistExact(a, a0, 0, mix(plus(a.head, 12, 3), plus(b.chin, -4, 4), lk), plus(a.shoulders[0], -7, 16 - 3 * crank));
    setFistExact(a, a0, 1, mix(plus(a.head, 9, 4), plus(b.chin, 8, 1), lk), plus(a.shoulders[1], -5, 14 - 5 * crank));
    if(releaseT>0){
     // Open the clasp from the shoulder instead of dragging an IK target
     // through the elbow pole as the two centers separate.
     const guardPose=R.clonePose(a);
     guardArms(guardPose,a0,0,0);
     for(const j of [0,1]){
      const u=j?releaseT:ease(phase(f,66,74));
      for(const key of ['hands','elbows'])a[key][j]=mix(a[key][j],guardPose[key][j],u);
     }
     R.syncAllWrists(a,a0);
    }
  } else guardArms(a, a0, 0, 0);

  // Hands find the wrist, struggle, then release over seven drawings.
  guardArms(b,b0,0,0);
  const catchT=ease(phase(f,30,38)),release=ease(phase(f,55,63));
  for(const j of [0,1]){
    const grip=plus(a.hands[j],j?2:-2,j?4-struggle:2+struggle);
    const fall=plus(b.shoulders[j],j?6:-4,18);
    fall[1]=Math.min(MAT_Y-5,fall[1]);
    if(catchT>0)setArmFlush(b,b0,j,mix(mix(b.hands[j],grip,catchT),fall,release),plus(b.shoulders[j],-6,13));
  }
  if(f>=36)b.hurt=1;
  if(f>=58)b.expression='unconscious';

  if (f >= 36 && f <= 72) a.expression = 'fierce';
  if (f >= 93) {
    a = blendToIdle(a, aIdle, phase(f, 93, 103));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
    ensureShortsSafe(b, b0, 0, true, 18); ensureShortsSafe(b, b0, 1, true, 18);
  }

  const layers = [[0,5],[1,15],[0,10],[1,16],[0,48],[1,32]];
  const point = beat.kind === 'slam' ? [b.hip[0], MAT_Y - 2] : b.chin.slice();
  const impactFrame = f === 78 || f === 79
    ? { phase: f - 78, ink: '#0a0814', accent: f === 78 ? '#eab308' : '#e2e8f0', rim: '#ffffff', cx: point[0], cy: point[1], rot: .12 }
    : null;
  const hitstopJitter = (f >= 46 && f <= 52) ? (f % 2 ? 1.2 : -1.0) : (f >= 80 && f <= 82) ? (f % 2 ? 1.6 : -1.3) : 0;
  const defenderSquash = f === 78 ? { sx: 1.09, sy: .89 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers };
}

export function sampleFighterSignaturesA(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-pereira-left-hook': return sigPereiraLeftHook(data, looks, f, beat, response, R);
    case 'sig-pereira-shortcut-calf': return sigPereiraShortcutCalf(data, looks, f, beat, response, R);
    case 'sig-pavlovich-sledge-blitz': return sigPavlovichSledgeBlitz(data, looks, f, beat, response, R);
    case 'sig-pavlovich-russian-upper': return sigPavlovichRussianUpper(data, looks, f, beat, response, R);
    case 'sig-aspinall-blitz-12': return sigAspinallBlitz12(data, looks, f, beat, response, R);
    case 'sig-aspinall-speed-tackle': return sigAspinallSpeedTackle(data, looks, f, beat, response, R);
    case 'sig-ngannou-escort-upper': return sigNgannouEscortUpper(data, looks, f, beat, response, R);
    case 'sig-ngannou-predator-hook': return sigNgannouPredatorHook(data, looks, f, beat, response, R);
    case 'sig-tyson-peekaboo-64': return sigTysonPeekaboo64(data, looks, f, beat, response, R);
    case 'sig-tyson-gazelle-hook': return sigTysonGazelleHook(data, looks, f, beat, response, R);
    case 'sig-jones-oblique-elbow': return sigJonesObliqueElbow(data, looks, f, beat, response, R);
    case 'sig-jones-standing-guillotine': return sigJonesStandingGuillotine(data, looks, f, beat, response, R);
    default: return null;
  }
}
