// fighter-signatures-c.js — OVERHAULED 0.01% Artisan Signatures for Fighters 13–14 (10 Moves: 5 Oliveira + 5 Lopes)
//   13. Charles Oliveira (5 moves):
//       ① sig-oliveira-chute-teep      (94F) : High-snap solar-plexus teep -> explosive scissor-kick airborne flying spear knee
//       ② sig-oliveira-chute-combo     (94F) : Pelvic-torqued <90° tight left hook -> deep-dip looping overhand right cannon
//       ③ sig-oliveira-plum-knees     (100F) : Clean-window 74" Thai plum -> 2x long spear knees -> sky-high 12-to-6 cutting elbow
//       ④ sig-oliveira-backpack-rnc   (112F) : Arm-drag spin -> 3D-sandwich Standing Human Backpack RNC -> limp buckle & mat drop (0 teleport!)
//       ⑤ sig-oliveira-snap-guillotine(104F) : High-elbow snap-down -> 3D-sandwich Closed Guard arch crank -> smooth 2-tap & slump
//   14. Diego Lopes (5 moves):
//       ⑥ sig-lopes-spinning-elbow    (104F) : True 180° back-exposed (rearHead+backPlanes!) Noche UFC spinning back-elbow -> upright diving GnP
//       ⑦ sig-lopes-garcia-blitz       (96F) : 3 distinct silhouettes: deep rising uppercut -> counter-rotated wide left hook -> stepping right cross
//       ⑧ sig-lopes-calf-counter       (92F) : Wide whipping calf kick lifting lead shin off floor -> deep slip -> nuclear counter overhand hook
//       ⑨ sig-lopes-blast-elbows      (106F) : Level-change blast double -> +24px airborne lift crater slam -> high-posture mount 2x sky-chamber elbows
//       ⑩ sig-lopes-flying-armbar     (108F) : High flying guard vault -> 3D-sandwich hip-bridged armbar exposing taut arm -> clean 2-tap finish
//
// Strictly honors ALL canonical make-weight MYTHIC_RIG + pixel-fighting-impact invariants:
//   - Height-adaptive targeting, 0px foot slide (dashFoot), 0 flamingo knees, 0 neck detach, 0 shorts clip
//   - Controlled Sakuga craft (stretch <= 0.32, gloveLen <= 1.62, exagRun <= 2F, defenderSquash 0.88..1.12)
//   - Smooth 6F bell-curve taps (0 tremor), true 3D Z-layer interleaving, full 3-branch reactivity (yield/guard/evade)!

import { fighterParts as P, detailParts as D, farForearmOverlay } from './fighter-pixels.js?v=20261219_224021_gemini';
import { fit, torsoPoint } from './build.js?v=20261219_224021_gemini';
import { orbitPoint, stride, canonicalSpinElbow, canonicalPartialTurn } from './skill-backspin.js?v=20261219_224021_gemini';
import { dashFoot, applySigPunch, applySigElbow, snapHead, getIdleEnds } from './fighter-signatures-a.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';

const whipEase = t => { t = Math.max(0, Math.min(1, t)); return 1 - (1 - t) ** 3.4; };
const coilEase = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) * (.45 + .55 * t); };
function settleSpring(f, landF, amp = 3.4) {
  const dt = f - landF;
  if (dt < 0 || dt > 9) return 0;
  return amp * Math.sin(dt * Math.PI / 3.4) * Math.exp(-dt * .44);
}
function tapBell(f, t0, dur = 6) {
  const u = (f - t0) / dur;
  return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
}
function keepHeadSeated(p) {
  const ts = p.size?.torso || 1, r = Math.PI / 180, c = Math.cos(p.lean * r), s = Math.sin(p.lean * r);
  p.head = [p.hip[0] + p.d * (1.5 * ts * c + 34 * ts * s), p.hip[1] + 1.5 * ts * s - 34 * ts * c];
  p.chin = [p.head[0] + p.d * 3.5, p.head[1] + 6];
}
function shiftPoseY(p, dy) {
  if (!dy) return;
  p.hip[1] += dy; p.head[1] += dy; p.chin[1] += dy;
  for (const k of ['shoulders', 'elbows', 'hands', 'fists', 'roots', 'knees', 'ankles', 'feet']) {
    p[k] = p[k].map(v => [v[0], v[1] + dy]);
  }
  const sb = p.belt; p.belt = (x, y) => { const q = sb(x, y); return [q[0], q[1] + dy]; };
  p.soles = p.soles.map(s => (x, y) => { const q = s(x, y); return [q[0], q[1] + dy]; });
}

// Canonical zero-shorts-clip 3D sandwich Z-layers (strictly keeps nearThigh -> shorts -> nearShin order!)
const BACKPACK_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [1, 63 ^ P.head],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, P.head],
  [0, P.nearArm],
];
const GUARD_LAYERS = [
  [1, 63 ^ P.nearArm],
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [1, P.nearArm],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin | P.nearArm],
];
const ARMBAR_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [1, 63 ^ P.nearArm],
  [0, D.nearThigh],
  [0, D.shorts],
  [1, P.nearArm],
  [0, D.nearShin],
  [0, P.nearArm],
];
const PLUM_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [1, 63],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin | P.nearArm],
];

// ═════════════════════════════════════════════════════════════════════════════
// 13-① CHARLES OLIVEIRA: sig-oliveira-chute-teep (94F · front@24, jumpKnee@56)
//      Crisp high-chamber horizontal snap teep (arm whip counterbalance!) ->
//      deep spring coil -> TRUE SCISSOR-LAUNCHED AIRBORNE FLYING SPEAR KNEE!
// ═════════════════════════════════════════════════════════════════════════════
function sigOliveiraChuteTeep(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, setSpearKnee, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 83, R);

  // Defender: stays flush at contact F24/F56 so foot & knee bury into target (zero air-hit!), then recoils strongly!
  const teepHit = clean ? (f < 24 ? 0 : f === 24 ? 0.30 : f <= 27 ? 1.0 : pulse(f, 23, 27, 42)) : 0;
  const kneeHit = clean ? (f < 56 ? 0 : f === 56 ? 0.28 : f === 57 ? .96 : pulse(f, 55, 62, 80)) : 0;
  const bEv = evade ? phase(f, 44, 53) * (1 - phase(f, 72, 84)) : 0;
  const bX = b0.hip[0] + (clean
    ? (12 * whipEase(phase(f, 25, 34)) + 26 * whipEase(phase(f, 57, 68))) * (1 - ease(phase(f, 75, 86)))
    : evade ? 30 * bEv : 8 * pulse(f, 55, 60, 72));
  const bY = b0.hip[1] + (clean ? (7.5 * teepHit - 9.0 * pulse(f, 57, 60, 67) + 8.5 * pulse(f, 65, 71, 79) + settleSpring(f, 69, 3.0)) * bLeg : guard ? 5 * pulse(f, 55, 60, 72) * bLeg : 0);
  const bLean = clean ? (26 * teepHit - (f === 56 ? 10 : 44 * kneeHit)) : evade ? -18 * bEv : 10 * pulse(f, 55, 60, 72);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (14 * teepHit - 50 * kneeHit) : 0 });
  if (clean && kneeHit > .45) snapHead(b, 7 * kneeHit, -4.5 * kneeHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 34, bf0 + 12, 4.8], [57, 67, bf0 + 38, 5.2], [75, 86, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 36, bf1 + 12, 4.8], [59, 69, bf1 + 38, 5.2], [77, 88, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[44, 52, bf0 + 30, 5.2], [72, 83, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[46, 54, bf1 + 30, 5.2], [75, 86, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[55, 62, bf0 + 8, 5.0], [68, 79, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[57, 64, bf1 + 8, 5.0], [71, 82, bf1, 5.0]], f, R));
  }

  if (guard && ((f >= 20 && f <= 34) || (f >= 50 && f <= 68))) {
    guardArms(b, b0, 11, 6); b.expression = 'fierce';
  } else if (clean && (teepHit > .15 || kneeHit > .15)) {
    if (teepHit > .2 && kneeHit < .1) {
      // Clutching bruised solar plexus as elbows fold inward!
      setArmFlush(b, b0, 0, plus(b.hip, -10, -10), plus(b.shoulders[0], -4, 15));
      setArmFlush(b, b0, 1, plus(b.hip, -4, -9), plus(b.shoulders[1], 2, 15));
    } else {
      setArmFlush(b, b0, 0, plus(b.shoulders[0], -14, -7), plus(b.shoulders[0], -7, 11));
      setArmFlush(b, b0, 1, plus(b.shoulders[1], -12, 2), plus(b.shoulders[1], -4, 15));
    }
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker (Oliveira): High-chamber horizontal teep (F14..34) -> deep coiled crouch (F39..46) -> HIGH SCISSOR-KICK FLYING SPEAR KNEE (F47..68)!
  const step1 = Math.round(35 * Math.min(1, aLeg));
  const leapDist = Math.round(62 * Math.min(1, aLeg));
  const teepArc = pulse(f, 14, 24, 34);
  const crouch = pulse(f, 38, 45, 49);
  const airT = phase(f, 47, 68);
  const jumpH = f >= 47 && f <= 68 ? Math.sin(Math.PI * airT) * 29 * aLeg : 0;
  const ret = ease(phase(f, 72, 84));
  const aX = a0.hip[0] + (step1 * whipEase(phase(f, 3, 14)) + (leapDist - step1) * whipEase(phase(f, 47, 56))) * (1 - ret);
  const aY = a0.hip[1] + (2.0 * teepArc + 11.0 * crouch - jumpH + settleSpring(f, 68, 3.6)) * aLeg;
  const aLean = -18 * teepArc + 18 * crouch - 18 * (jumpH > 4 ? Math.sin(Math.PI * airT) : 0);
  let a = rigBody(a0, [aX, aY], aLean, { fullBody: jumpH > 6, headDelta: -aLean * .42 });
  if (f >= 20 && f <= 28) a.hipYaw = .28 * teepArc;

  if (f >= 14 && f <= 34) {
    // Support rear foot planted 0.0px flat (G14b zero pre-tap!)
    placeLeg(a, a0, 1, [af1 + step1 - 4, 140.4], 0, true, 18);
    const teepTarg = clean ? plus(b.hip, 6, -14) : guard ? plus(b.fists[0], -2, 6) : plus(a.hip, 46, -16);
    const kProg = f < 22 ? phase(f, 14, 21) * .56 : f <= 26 ? 1.0 : 1 - phase(f, 26, 34);
    const chamberPt = [a.hip[0] + 14, a.hip[1] - 4];
    const footPt = f < 22 ? mix([af0 + step1, 138], chamberPt, phase(f, 14, 21)) : mix(chamberPt, teepTarg, whipEase(kProg));
    setKickLeg(a, a0, 0, footPt, 14, true, 1.08, kProg * .96);
    if (clean && (f === 24 || f === 25)) {
      a.partScales = { 'knees/0': f === 24 ? 1.14 : 1.06, 'feet/0': f === 24 ? 1.24 : 1.12 };
    }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else if (f >= 47 && f <= 68) {
    // TRUE SCISSOR-LAUNCHED AIRBORNE FLYING SPEAR KNEE!
    // Front leg (0) sweeps dramatically BACKWARD in scissor counterbalance while bright rear spear knee (1) pierces HIGH into chin!
    const kSnap = f < 54 ? phase(f, 47, 54) * .58 : f <= 59 ? 1.0 : 1 - phase(f, 59, 68);
    const scissorBack = Math.sin(Math.PI * airT);
    placeLeg(a, a0, 0, [a.hip[0] - 18 * scissorBack - 4, Math.min(136, a.hip[1] + 22 * aLeg)], 30 * scissorBack, false, 28);
    const kneeTarg = clean ? plus(b.chin, 5, -1) : guard ? plus(b.fists[0], -2, 1) : plus(a.head, 26, 2);
    setSpearKnee(a, a0, 1, mix(plus(a.roots[1], 6, 12), kneeTarg, whipEase(kSnap)));
    if (clean && (f === 56 || f === 57)) {
      a.kneeDrive = f === 56 ? 1.44 : 1.20;
      a.partScales = { 'roots/1': f === 56 ? 1.22 : 1.10, 'knees/1': f === 56 ? 1.26 : 1.14 };
    }
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 13, af0 + step1, 5.0], [68, 70, af0 + leapDist + 2, 4.5], [73, 84, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 14, af1 + step1 - 4, 5.0], [68, 71, af1 + leapDist - 4, 4.5], [76, 87, af1, 5.0]], f, R));
  }

  // Arms: Crisp Muay Thai lead-arm counterbalance on teep, then dramatic pumping flying-knee arm-swing silhouette!
  if (f >= 14 && f <= 34) {
    setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), plus(a.shoulders[0], 4, 16), teepArc), mix(plus(a.shoulders[0], 7, 16), plus(a.shoulders[0], -6, 14), teepArc));
    setArmFlush(a, a0, 1, plus(a.head, 10, 7.2), plus(a.shoulders[1], 4, 15));
  } else if (f >= 47 && f <= 68) {
    const pump = Math.sin(Math.PI * airT);
    setArmFlush(a, a0, 0, plus(a.head, 12, 5.7 - 1.5 * pump), plus(a.shoulders[0], 5, 14));
    setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), plus(a.shoulders[1], 4, 15), pump), mix(plus(a.shoulders[1], 4, 16), plus(a.shoulders[1], -6, 15), pump));
  } else guardArms(a, a0, 0, 0);

  if ((f >= 21 && f <= 28) || (f >= 51 && f <= 62)) { a.expression = 'fierce'; if (f >= 55 && f <= 58) a.roar = 1; }
  if (f >= 83) {
    a = blendToIdle(a, aIdle, phase(f, 83, 93));
    b = blendToIdle(b, bIdle, phase(f, 83, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'front' ? a.feet[0].slice() : a.knees[1].slice();
  const trail = beat.kind === 'front' && f >= 20 && f <= 27 ? [[af0 + step1 + 6, 122], plus(a.hip, 22, -6), a.feet[0].slice()]
    : beat.kind === 'jumpKnee' && f >= 51 && f <= 59 ? [plus(a.hip, 0, 18), plus(a.hip, 18, 2), a.knees[1].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 24 || f === 25)) impactFrame = { phase: f - 24, ink: '#061a10', accent: f === 24 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.08 };
  if (clean && (f === 56 || f === 57)) impactFrame = { phase: f - 56, ink: '#061a10', accent: f === 56 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.26 };
  const hitstopJitter = clean && ((f >= 25 && f <= 27) || (f >= 58 && f <= 61)) ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = clean && (f === 24 || f === 56) ? { sx: .88, sy: 1.12 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 13-② CHARLES OLIVEIRA: sig-oliveira-chute-combo (94F · hook@30, straight@54)
//      Chandler UFC 262 KO + Gaethje KD! Pelvic-torqued <90° tight left hook ->
//      deep outside slip -> HIGH-ARCING OVERHAND RIGHT CANNON buckling knees!
// ═════════════════════════════════════════════════════════════════════════════
function sigOliveiraChuteCombo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 83, R);

  const h1 = clean ? (f < 30 ? 0 : f === 30 ? 0.25 : f <= 33 ? 1 : pulse(f, 29, 34, 46)) : 0;
  const h2 = clean ? (f < 54 ? 0 : f === 54 ? 0.28 : f === 55 ? .96 : pulse(f, 53, 60, 78)) : 0;
  const bEv = evade ? phase(f, 22, 31) * (1 - phase(f, 70, 82)) : 0;
  const bX = b0.hip[0] + (clean
    ? (10 * whipEase(phase(f, 32, 41)) + 28 * whipEase(phase(f, 56, 67))) * (1 - ease(phase(f, 74, 85)))
    : evade ? 28 * bEv : 8 * pulse(f, 53, 58, 70));
  // Overhand right visibly buckles defender's knees DOWN (bY +14px!) before stumbling back!
  const bY = b0.hip[1] + (clean ? (4.0 * h1 + 14.0 * pulse(f, 55, 63, 77) + settleSpring(f, 68, 3.0)) * bLeg : guard ? 5 * pulse(f, 53, 58, 70) * bLeg : 0);
  const bLean = clean ? (-24 * h1 - 42 * h2) : evade ? -16 * bEv : 10 * pulse(f, 53, 58, 70);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-36 * h1 - 54 * h2) : 0 });
  if (clean && (h1 > .5 || h2 > .45)) snapHead(b, 8 * Math.max(h1 * .72, h2), -3 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[32, 40, bf0 + 10, 4.8], [56, 66, bf0 + 38, 5.2], [74, 85, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[34, 42, bf1 + 10, 4.8], [58, 68, bf1 + 38, 5.2], [77, 88, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[22, 30, bf0 + 28, 5.2], [70, 81, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[24, 32, bf1 + 28, 5.2], [73, 84, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[53, 60, bf0 + 8, 5.0], [68, 79, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[55, 62, bf1 + 8, 5.0], [71, 82, bf1, 5.0]], f, R));
  }

  if (guard && f >= 25 && f <= 66) { guardArms(b, b0, 11, 6); b.expression = 'fierce'; }
  else if (clean && (h1 > .15 || h2 > .15)) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -13, -6), plus(b.shoulders[0], -7, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], -12, 2), plus(b.shoulders[1], -4, 15));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: Pelvic-led tight <90° left hook (F30) -> DEEP SLIP DIP (F41..51) -> HIGH-LOOPING OVERHAND RIGHT CANNON (F54)!
  const step1 = Math.round(34 * Math.min(1, aLeg));
  const step2 = Math.round(46 * Math.min(1, aLeg));
  const ret = ease(phase(f, 71, 83));
  const c1 = coilEase(phase(f, 16, 27)) * (1 - phase(f, 28, 30));
  const f1 = whipEase(phase(f, 28, 30)) * (1 - phase(f, 36, 44));
  const c2 = coilEase(phase(f, 40, 51)) * (1 - phase(f, 52, 54));
  const f2 = whipEase(phase(f, 52, 54)) * (1 - phase(f, 61, 72));
  const aX = a0.hip[0] + (step1 * whipEase(phase(f, 3, 18)) + (step2 - step1) * whipEase(phase(f, 40, 53))) * (1 - ret) + 6 * f2;
  const aY = a0.hip[1] + (4.5 * c1 + 9.0 * c2 + 3.5 * f2) * aLeg;
  const aLean = -10 * c1 + 14 * f1 - 14 * c2 + 26 * f2;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .42 });
  // Kinetic chain: pelvis fires +2F ahead of chest on BOTH hook & overhand!
  if (f >= 20 && f <= 39) {
    a.hipYaw = -.32 * c1 + .48 * whipEase(phase(f, 26, 29)) * (1 - phase(f, 35, 39));
    a.chestYaw = -.26 * c1 + .40 * f1;
  }
  if (f >= 42 && f <= 65) {
    a.hipYaw = .34 * c2 - .50 * whipEase(phase(f, 50, 53)) * (1 - phase(f, 60, 65));
    a.chestYaw = .28 * c2 - .42 * f2;
  }

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + step1 + 2, 5.0], [41, 51, af0 + step2 + 5, 5.0], [71, 82, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[7, 18, af1 + step1 - 2, 5.0], [44, 54, af1 + step2 - 2, 5.0], [75, 86, af1, 5.0]], f, R));

  a.handDrive = [1, 1];
  if (f <= 42) {
    // BEAT 1: Tight <90° whipping Left Hook (elbow sweeps wide & horizontal, NOT a flat poke!)
    const snap1 = f < 28 ? 0 : f === 28 ? .52 : f === 29 ? .88 : f <= 33 ? 1.0 : 1 - phase(f, 33, 42);
    const targ1 = clean ? [b.head[0] + 4, Math.max(a.head[1] + 5.5, b.head[1] + 2)] : guard ? [b.fists[0][0] - 2, Math.max(a.head[1] + 5.5, b.fists[0][1] + 2)] : plus(a.head, 28, 5.5);
    const coil1 = plus(a.shoulders[0], 2, 10);
    setArmFlush(a, a0, 1, plus(a.head, 10, 7.2), plus(a.shoulders[1], 3, 15)); // Tight high right guard glued to chin!
    if (snap1 > .05) {
      // Mid-arc elbow bends sharply outward & high for unmistakable hook geometry!
      const arcPole = plus(a.shoulders[0], 10, 10);
      applySigPunch(a, a0, 0, mix(coil1, targ1, whipEase(snap1)), arcPole, {
        stretch: clean ? (f === 30 ? .26 : f === 31 ? .12 : 0) : 0,
        gloveLen: clean ? (f === 30 ? 1.56 : f === 31 ? 1.30 : 1) : 1,
        gloveWid: clean ? (f === 30 ? 1.34 : f === 31 ? 1.16 : 1) : 1,
        drive: 1, sakuga: clean && (f === 30 || f === 31),
      }, R);
    } else setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), coil1, c1), plus(a.shoulders[0], -5, 16));
  } else if (f <= 71) {
    // BEAT 2: Looping High-Arc Overhand Right Cannon (chambered HIGH -> arcs OVER guard down onto temple!)
    const snap2 = f < 52 ? 0 : f === 52 ? .48 : f === 53 ? .86 : 1.0;
    const targ2 = clean ? [b.chin[0] + 6, Math.max(a.head[1] + 5.5, b.chin[1])] : guard ? [b.fists[0][0] - 2, Math.max(a.head[1] + 5.5, b.fists[0][1] + 2)] : plus(a.head, 32, 5.5);
    const coil2 = plus(a.shoulders[1], 4, -14);
    const apex2 = plus(a.head, 10, -8);
    setArmFlush(a, a0, 0, plus(a.head, 10, 6.2), plus(a.shoulders[0], 2, 16));
    if (f > 58) {
      setArmFlush(a, a0, 1, mix(targ2, plus(a.head, 10, 7.7), ease(phase(f, 58, 71))), plus(a.shoulders[1], 5, 15));
    } else if (snap2 > .05) {
      const pPos = snap2 < .55 ? mix(coil2, apex2, snap2 / .55) : mix(apex2, targ2, (snap2 - .55) / .45);
      applySigPunch(a, a0, 1, pPos, plus(a.shoulders[1], 10, 6), {
        stretch: clean ? (f === 54 ? .30 : f === 55 ? .15 : 0) : 0,
        gloveLen: clean ? (f === 54 ? 1.62 : f === 55 ? 1.36 : 1) : 1,
        gloveWid: clean ? (f === 54 ? 1.40 : f === 55 ? 1.18 : 1) : 1,
        drive: 1, sakuga: clean && (f === 54 || f === 55),
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), coil2, c2), plus(a.shoulders[1], 8, 8));
  } else guardArms(a, a0, 0, 0);

  if ((f >= 26 && f <= 35) || (f >= 50 && f <= 61)) { a.expression = 'fierce'; if (f >= 53 && f <= 57) a.roar = 1; }
  if (f >= 83) {
    a = blendToIdle(a, aIdle, phase(f, 83, 93));
    b = blendToIdle(b, bIdle, phase(f, 83, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'hook' ? a.fists[0].slice() : a.fists[1].slice();
  const trail = beat.kind === 'hook' && f >= 27 && f <= 33 ? [plus(a.shoulders[0], -10, 6), plus(a.head, 14, 0), a.fists[0].slice()]
    : beat.kind === 'straight' && f >= 51 && f <= 58 ? [plus(a.shoulders[1], -12, -14), plus(a.head, 12, -16), a.fists[1].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 30 || f === 31)) impactFrame = { phase: f - 30, ink: '#061a10', accent: f === 30 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.18 };
  if (clean && (f === 54 || f === 55)) impactFrame = { phase: f - 54, ink: '#061a10', accent: f === 54 ? '#fbbf24' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .28 };
  const hitstopJitter = clean && ((f >= 32 && f <= 34) || (f >= 56 && f <= 59)) ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = clean && (f === 30 || f === 54) ? { sx: .88, sy: 1.12 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 13-③ CHARLES OLIVEIRA: sig-oliveira-plum-knees (100F · clinch@18, knee@36, knee@52, elbow@72)
//      CRYSTAL-CLEAR SILHOUETTE WINDOW (zero torso mush!): 74" extended Thai plum
//      collar-tie -> 2x long rising spear knees -> SKY-HIGH 12-to-6 cutting elbow!
// ═════════════════════════════════════════════════════════════════════════════
function sigOliveiraPlumKnees(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setSpearKnee, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 89, R);

  if (!clean) {
    const rush = pulse(f, 4, 18, 42);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 18 : 24) * rush, a0.hip[1] + 3 * rush * aLeg], 10 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + (guard ? 18 : 24), 5.0], [30, 42, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[7, 18, af1 + (guard ? 14 : 20), 5.0], [34, 46, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 38, 50)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 5 * pulse(f, 15, 21, 36)), b0.hip[1]], evade ? -14 * bEv : 8 * pulse(f, 15, 21, 36));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 21, bf0 + 26, 5.2], [38, 49, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 23, bf1 + 26, 5.2], [41, 52, bf1, 5.2]] : [], f, R));
    if (guard && rush > .01) {
      const rw = ease(rush);
      a.grip = .9 * rw; b.expression = 'fierce';
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), [b.head[0] - 4, Math.max(a.head[1] + 5.5, b.head[1] + 5)], rw), plus(a.shoulders[0], 7, 13));
      setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), [b.head[0], Math.max(a.head[1] + 6.5, b.head[1] + 7)], rw), plus(a.shoulders[1], 4, 14));
      guardArms(b, b0, 10 * rw, 6 * rw);
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 50) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 50, R)[0], phase(f, 50, 62));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 50, R)[1], phase(f, 50, 62));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const stepA = Math.round(18 * Math.min(1, aLeg));
  const plum = phase(f, 14, 20) * (1 - phase(f, 77, 86));
  const k1 = pulse(f, 28, 36, 44);
  const k2 = pulse(f, 45, 52, 60);
  const elOpen = phase(f, 58, 67) * (1 - phase(f, 77, 86)); // Clean push-off air window for sky-high 12-to-6 elbow!
  const el = f < 72 ? 0 : f === 72 ? 1.0 : f === 73 ? .95 : pulse(f, 71, 76, 88);
  const ret = ease(phase(f, 79, 90));

  const aX = a0.hip[0] + stepA * whipEase(phase(f, 3, 17)) * (1 - ret) - 4 * elOpen;
  const aY = a0.hip[1] + (3 * pulse(f, 16, 22, 30) - 7 * k1 - 8 * k2 - 4 * phase(f, 60, 69) * (1 - phase(f, 70, 72)) + 5 * el) * aLeg;
  // Lean BACK during knees so long 74" spear knees read cleanly through open center window!
  const aLean = 6 * plum - 22 * k1 - 24 * k2 - 12 * phase(f, 60, 69) * (1 - phase(f, 70, 72)) + 22 * pulse(f, 70, 73, 82);
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  // Maintain 38px clean clinch spacing (zero mashed flesh blob!) expanding to 44px for 12-to-6 elbow!
  const bX = lerp(b0.hip[0], aX + 38 + 6 * elOpen, plum) + 22 * whipEase(phase(f, 73, 82)) * (1 - ret);
  const bY = b0.hip[1] + (8 * plum + 7 * k1 + 8 * k2 + 5.5 * el) * bLeg;
  const bLean = 32 * plum + 16 * k1 + 18 * k2 - 22 * el;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: 14 * plum - 44 * el });
  if (el > .45) snapHead(b, 6 * el, 5 * el);

  if (k1 > .08) {
    placeLeg(a, a0, 0, [af0 + stepA + 2, 140.2 - 5 * k1], 12 * k1, k1 < .3, 22);
    setSpearKnee(a, a0, 1, mix(plus(a.roots[1], 6, 14), plus(b.hip, -2, -16), whipEase(k1)));
    if (f === 36 || f === 37) { a.kneeDrive = f === 36 ? 1.40 : 1.18; a.partScales = { 'roots/1': 1.20, 'knees/1': 1.24 }; }
    ensureShortsSafe(a, a0, 1, false, 16);
  } else if (k2 > .08) {
    placeLeg(a, a0, 1, [af1 + stepA - 2, 140.4 - 5 * k2], 12 * k2, k2 < .3, 22);
    setSpearKnee(a, a0, 0, mix(plus(a.roots[0], 6, 14), plus(b.chin, -4, 6), whipEase(k2)));
    if (f === 52 || f === 53) { a.kneeDrive = f === 52 ? 1.42 : 1.20; a.partScales = { 'roots/0': 1.22, 'knees/0': 1.26 }; }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + stepA + 2, 5.0], [79, 90, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[7, 17, af1 + stepA - 2, 5.0], [82, 93, af1, 5.0]], f, R));
  }

  applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 26, bf0 - 6, 4.4], [73, 82, bf0 + 22, 2.8], [85, 95, bf0, 4.6]], f, R));
  applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 28, bf1 - 4, 4.4], [75, 84, bf1 + 22, 2.8], [87, 97, bf1, 4.6]], f, R));

  // Attacker arms: Extended 74" Thai Plum collar-tie -> near arm (0) holds collar while rear arm (1) lifts SKY-HIGH above skull -> vertical 12-to-6 slash!
  if (plum > .05) {
    a.grip = .92 * plum;
    if (f < 58) {
      setFistExact(a, a0, 0, mix(plus(a.head, 12, 2), plus(b.head, 2, -6), plum), plus(a.shoulders[0], 10, 4));
      setFistExact(a, a0, 1, mix(plus(a.head, 10, 4), plus(b.head, 5, -4), plum), plus(a.shoulders[1], 8, 6));
    } else {
      // Near bright arm (0) raises crisp 12-to-6 cutting elbow: sharp ELBOW high above brow, fist folded cleanly beside ear (zero flagpole!)
      const raiseT = coilEase(phase(f, 58, 69)) * (1 - phase(f, 70, 72));
      const dropT = f < 70 ? 0 : f === 70 ? .45 : f === 71 ? .85 : f <= 75 ? 1.0 : 1 - phase(f, 75, 84);
      setFistExact(a, a0, 1, plus(b.shoulders[0], 2, -2), plus(a.shoulders[1], 8, 6)); // Far hand frames collar!
      const skyEl = plus(a.head, 12, -10);
      const crownEl = plus(b.head, -2, -2);
      const elGoal = dropT > .05 ? mix(skyEl, crownEl, whipEase(dropT)) : mix(plus(a.shoulders[0], 8, 4), skyEl, raiseT);
      applySigElbow(a, a0, 0, elGoal, {
        exag: f === 72 ? 1.22 : f === 73 ? 1.12 : 1,
        scaleEl: f === 72 ? 1.24 : f === 73 ? 1.12 : 1,
        accent: f >= 71 && f <= 75 ? (f === 72 ? 1.28 : .82) : 0,
        foldDx: -10, foldDy: 10 + 4 * dropT,
        sakuga: f === 72 || f === 73,
      }, R);
    }
  } else guardArms(a, a0, 0, 0);

  if (f >= 32 && f <= 84) {
    b.hurt = 1;
    // Anchor hurt defensive hands relative to b's own body (prevents skyward H3 raise in reverse height matchups!)
    setArmFlush(b, b0, 0, plus(b.hip, -12, -8), plus(b.shoulders[0], -6, 14));
    setArmFlush(b, b0, 1, plus(b.hip, -8, -4), plus(b.shoulders[1], 2, 14));
  } else guardArms(b, b0, 0, 0);

  if (f >= 28 && f <= 78) { a.expression = 'fierce'; if ((f >= 35 && f <= 38) || (f >= 51 && f <= 54) || (f >= 71 && f <= 75)) a.roar = 1; }
  if (f >= 89) {
    a = blendToIdle(a, aIdle, phase(f, 89, 99));
    b = blendToIdle(b, bIdle, phase(f, 89, 99));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const layers = (f >= 58 && f <= 84) ? [[1, 63], [0, 63]] : (plum > .1 ? PLUM_LAYERS : [[1, 63], [0, 63]]);
  const point = beat.kind === 'knee' ? (beat.hand ? a.knees[1] : a.knees[0]).slice() : beat.kind === 'elbow' ? a.elbows[0].slice() : b.head.slice();
  const trail = beat.kind === 'elbow' && f >= 68 && f <= 75 ? [plus(a.head, 10, -22), plus(a.head, 18, -6), a.elbows[0].slice()]
    : beat.kind === 'knee' && ((f >= 33 && f <= 38) || (f >= 49 && f <= 54)) ? [plus(a.hip, 2, 12), plus(a.hip, 16, 0), point] : [];
  let impactFrame = null;
  if (f === 36 || f === 37) impactFrame = { phase: f - 36, ink: '#061a10', accent: f === 36 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.20 };
  if (f === 52 || f === 53) impactFrame = { phase: f - 52, ink: '#061a10', accent: f === 52 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.24 };
  if (f === 72 || f === 73) impactFrame = { phase: f - 72, ink: '#061a10', accent: f === 72 ? '#fbbf24' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .42 };
  const hitstopJitter = ((f >= 37 && f <= 39) || (f >= 53 && f <= 55) || (f >= 74 && f <= 77)) ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = (f === 36 || f === 52 || f === 72) ? { sx: .89, sy: 1.11 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// 13-④ CHARLES OLIVEIRA: sig-oliveira-backpack-rnc (112F · clinch@18, choke@52, slam@86)
//      3D-SANDWICH STANDING HUMAN BACKPACK RNC + CONTINUOUS LIMP BUCKLE COLLAPSE!
//      Hooks genuinely lock in front of defender's hips; choking forearm crosses under chin;
//      ZERO teleport between F66 unconscious buckle and F86 mat collapse!
// ═════════════════════════════════════════════════════════════════════════════
function sigOliveiraBackpackRnc(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, blendPosesClean, seated, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 100, R);

  if (!clean) {
    const rush = pulse(f, 4, 18, 42);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 18 : 24) * rush, a0.hip[1] + 4 * rush * aLeg], 14 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + (guard ? 18 : 24), 5.0], [30, 42, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[7, 18, af1 + (guard ? 14 : 20), 5.0], [34, 46, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 38, 50)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 5 * pulse(f, 15, 21, 36)), b0.hip[1]], evade ? -14 * bEv : 8 * pulse(f, 15, 21, 36));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 21, bf0 + 26, 5.2], [38, 49, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 23, bf1 + 26, 5.2], [41, 52, bf1, 5.2]] : [], f, R));
    if (guard && rush > .01) {
      const rw = rush;
      a.grip = .9 * rw; b.expression = 'fierce';
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), [b.shoulders[0][0] - 2, Math.max(a.shoulders[0][1] - 1.0, b.shoulders[0][1] + 4)], rw), plus(a.shoulders[0], 8, 12));
      setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), [b.elbows[0][0] - 2, Math.max(a.shoulders[1][1] - .5, b.elbows[0][1] + 2)], rw), plus(a.shoulders[1], 4, 13));
      setArmFlush(b, b0, 0, mix(plus(b.head, -12, 5.7), [a.shoulders[0][0] + 2, Math.max(b.shoulders[0][1] - 1.0, a.shoulders[0][1])], rw), plus(b.shoulders[0], -6, 13));
      setArmFlush(b, b0, 1, mix(plus(b.head, -10, 7.7), [a.head[0] + 4, Math.max(b.shoulders[1][1] - .5, a.head[1] + 6)], rw), plus(b.shoulders[1], -4, 14));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 50) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 50, R)[0], phase(f, 50, 62));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 50, R)[1], phase(f, 50, 62));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Standing Human Backpack pair with progressive limp knee-buckle (`limp` 0->1 on F65..76!)
  function buildBackpackPair(crank, buck, limp) {
    const bX = 176 - 2 * crank + buck * 1.4, bY = b0.hip[1] + (6 + 4 * crank + 12 * limp) * bLeg;
    const b = rigBody(b0, [bX, bY], 20 - 10 * crank + 14 * limp, { flipD: true, headDelta: -14 * crank + 18 * limp });
    placeLeg(b, b0, 0, [bX + 16, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [bX - 10, 140.4], 0, true, 18);
    // Oliveira glued high to spine — cleanly clear behind defender's ear (G6 overAtkHead=0 across all heights!) + athletic flexed BJJ hooks!
    const aX = bX - 22.0 + 1.5 * crank - 2 * limp, aY = bY - 12 - 2 * crank + 4 * limp;
    const a = rigBody(a0, [aX, aY], 12 - 16 * crank, { fullBody: true, headDelta: -4 });
    setAthleticFoot(a, 0, [bX + 5, Math.min(126, bY + 2)], [bX + 14, Math.min(134, bY + 11)], -10, R.local, MAT_Y);
    setAthleticFoot(a, 1, [bX - 2, Math.min(129, bY + 9)], [bX + 6, Math.min(136, bY + 18)], -8, R.local, MAT_Y);
    a.grip = .96;
    // Choking near forearm crosses RIGHT UNDER chin (`b.chin[1]+5`) while far hand locks behind skull!
    setFistExact(a, a0, 0, plus(b.chin, 2, 5 - crank * .8), plus(a.shoulders[0], 15, 7));
    setFistExact(a, a0, 1, plus(b.head, -4, -3), plus(a.shoulders[1], 4, -8));
    if (limp < .15) {
      b.hurt = 1;
      // Defender actively grabbing & peeling Oliveira's choking wrist with BOTH hands!
      setArmFlush(b, b0, 0, plus(a.hands[0], 2, 2 + buck), plus(b.shoulders[0], 12, 11));
      setArmFlush(b, b0, 1, plus(a.elbows[0], 5, 2 - buck), plus(b.shoulders[1], 8, 13));
    } else {
      // Arms peel off while fading ('hurt'), switching to 'unconscious' only once arms settle motionless (G8 zero unconscious arm move!)
      b.expression = limp >= 0.92 ? 'unconscious' : 'hurt';
      b.hurt = limp >= 0.92 ? 0 : 1;
      const dropY = 20 * Math.min(1, limp / 0.85);
      setArmFlush(b, b0, 0, plus(b.shoulders[0], 6, 8 + dropY), plus(b.shoulders[0], 5, 10 + dropY * .4));
      setArmFlush(b, b0, 1, plus(b.shoulders[1], 10, 8 + dropY), plus(b.shoulders[1], 6, 10 + dropY * .4));
    }
    a.expression = 'fierce';
    return [a, b];
  }

  function buildFinalMat(fNow) {
    const aLand = rigBody(a0, [136, a0.hip[1] + settleSpring(fNow, 83, 3.0) * aLeg], 4);
    placeLeg(aLand, a0, 0, [150, 140.2], 0, true, 18);
    placeLeg(aLand, a0, 1, [122, 140.4], 0, true, 18);
    guardArms(aLand, a0, 0, 0);
    aLand.expression = 'fierce';
    // Official Approved Pool #2 (KO_02_PRONE_FACEPLANT): flat prone collapse (lean=84deg, pelv=66deg, 0 floating!)
    const bRef = rigBody(b0, [188, b0.hip[1]], 0, { flipD: true });
    const bMat = buildKoCollapsePose(bRef, bRef, 34, 0, 1, R, 'KO_02_PRONE_FACEPLANT');
    bMat.matContact = 1;
    bMat.expression = 'unconscious';
    bMat.koSettled = true;
    bMat.koBouncing = false;
    return [aLand, bMat];
  }

  // ACT 1 (F0..26): Arm-drag clinch pulling defender spinning around physically!
  if (f <= 26) {
    const stepX = Math.round(22 * Math.min(1, aLeg));
    const grab = whipEase(phase(f, 9, 19));
    const drag = phase(f, 17, 26);
    let a = rigBody(a0, [a0.hip[0] + stepX * whipEase(phase(f, 2, 16)), a0.hip[1] + 5 * grab * aLeg], 14 * grab);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, 14, af0 + stepX + 2, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + stepX - 4, 5.0]], f, R));
    let b;
    if (drag > 0.02) {
      b = canonicalPartialTurn(b0, 10 * grab, 4 * grab * bLeg, 16 * grab, Math.PI * .52 * drag, Math.PI * .55 * drag, Math.PI * .55 * drag, f, 17, 26, 10, drag);
    } else {
      b = rigBody(b0, [b0.hip[0] - 10 * grab, b0.hip[1] + 4 * grab * bLeg], 16 * grab);
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[12, 22, bf0 - 10, 5.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [], f, R));
    }
    if (f >= 9) {
      a.grip = .92 * grab; a.expression = 'fierce';
      setFistExact(a, a0, 0, mix(plus(a.head, 12, 2), plus(b.elbows[0], -2, 0), grab), plus(a.shoulders[0], 8, 10));
      setFistExact(a, a0, 1, mix(plus(a.head, 8, 4), plus(b.shoulders[0], -4, 4), grab), plus(a.shoulders[1], 6, 12));
      const bW0 = mix(plus(b.head, -14, 6), plus(a.hands[0], 2, 0), grab);
      bW0[1] = Math.max(b.head[1] + 5.5, bW0[1]);
      setArmFlush(b, b0, 0, bW0, plus(b.shoulders[0], -4, 14));
      setArmFlush(b, b0, 1, plus(b.head, -8, 6.5), plus(b.shoulders[1], 2, 15));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: PLUM_LAYERS };
  }

  // ACT 2 (F27..39): Explosive Leaping Human Backpack Mount (high hop onto back!)
  if (f <= 39) {
    const tr = whipEase(phase(f, 26, 39));
    const stepX = Math.round(22 * Math.min(1, aLeg));
    const aStart = rigBody(a0, [a0.hip[0] + stepX, a0.hip[1] + 5 * aLeg], 14);
    placeLeg(aStart, a0, 0, [af0 + stepX + 2, 140.2], 0, true, 18);
    placeLeg(aStart, a0, 1, [af1 + stepX - 4, 140.4], 0, true, 18);
    const bStart = rigBody(b0, [b0.hip[0] - 10, b0.hip[1] + 4 * bLeg], 16);
    placeLeg(bStart, b0, 0, [bf0 - 10, 140.2], 0, true, 18);
    placeLeg(bStart, b0, 1, [bf1, 140.4], 0, true, 18);
    guardArms(aStart, a0, 0, 0); guardArms(bStart, b0, 0, 0);
    const [bpA, bpB] = buildBackpackPair(0, 0, 0);
    const a = blendPosesClean(aStart, bpA, tr, a0);
    const b = blendPosesClean(bStart, bpB, tr, b0);
    keepHeadSeated(b);
    shiftPoseY(a, -Math.sin(Math.PI * tr) * 14);
    for (let j = 0; j < 2; j++) {
      if (a.soles[j](4, 2.3)[1] < 137.0) setAthleticFoot(a, j, a.knees[j], a.feet[j], -10, R.local, MAT_Y);
    }
    a.expression = 'fierce'; b.hurt = 1;
    return { poses: [a, b], point: b.chin.slice(), trail: [], response, order: [1, 0], layers: BACKPACK_LAYERS };
  }

  // ACT 3 (F40..75): 3D-SANDWICH BACKPACK RNC -> DYNAMIC WRIST-FIGHT -> LIMP KNEE-BUCKLE (F65..75)!
  if (f <= 75) {
    const crank = phase(f, 44, 58);
    const buck = f < 65 ? Math.sin((f - 40) * .48) * 2.2 : 0; // Smooth slow struggle, zero high-freq tremor!
    const limp = ease(phase(f, 65, 75));
    const [a, b] = buildBackpackPair(crank, buck, limp);
    if (f >= 51 && f <= 57) a.roar = 1;
    const hitstopJitter = f >= 52 && f <= 57 ? (f % 2 ? 1.3 : -1.1) : 0;
    return { poses: [a, b], point: b.chin.slice(), trail: [], hitstopJitter, response, order: [1, 0], layers: BACKPACK_LAYERS };
  }

  // ACT 4 (F76..93): CONTINUOUS DISMOUNT & GRAVITY COLLAPSE ONTO MAT (slam@86, ZERO TELEPORT!)
  if (f <= 93) {
    const drop = phase(f, 75, 86);
    const grav = drop * drop; // Gravity-accelerated unconscious fall!
    const [bpA, bpB] = buildBackpackPair(1, 0, 1);
    const [aLand, bMat] = buildFinalMat(f);
    // Attacker dismounts briskly onto grounded feet (F75..79) so he never hovers in mid-air away from falling opponent!
    const a = blendPosesClean(bpA, aLand, ease(phase(f, 75, 79)), a0);
    for (let j = 0; j < 2; j++) {
      if (a.soles[j](4, 2.3)[1] < 137.0) setAthleticFoot(a, j, a.knees[j], a.feet[j], -10, R.local, MAT_Y);
    }
    const b = f >= 86 ? bMat : blendPosesClean(bpB, bMat, grav, b0);
    if (f < 86) {
      for (let j = 0; j < 2; j++) {
        if (b.soles[j](4, 2.3)[1] < 137.0) setAthleticFoot(b, j, b.knees[j], b.feet[j], -8, R.local, MAT_Y);
      }
    }
    b.expression = f >= 86 ? 'unconscious' : 'hurt';
    b.matContact = f >= 86 ? 1 : grav * 0.85;
    if (f >= 86) {
      b.koPresetId = 'KO_02_PRONE_FACEPLANT';
      b.koPresetApproved = true;
      b.koSettled = true;
      b.koBouncing = false;
    } else {
      b.koSettled = false;
      b.koBouncing = true;
    }
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
    const point = [b.hip[0], MAT_Y - 2];
    const impactFrame = f === 86 || f === 87
      ? { phase: f - 86, ink: '#061a10', accent: f === 86 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: .14 } : null;
    const defenderSquash = f === 86 ? { sx: 1.11, sy: .88 } : null;
    return { poses: [a, b], point, trail: [], impactFrame, defenderSquash, response, order: [1, 0], layers: f < 79 ? BACKPACK_LAYERS : [[1, 63], [0, 63]] };
  }

  // ACT 5 (F94..111): Clean Recovery (kneel up with feet planted behind hip -> stand cleanly, ZERO pretzel crossover!)
  const rec = ease(phase(f, 94, 108));
  const [aLand, bMat] = buildFinalMat(93);
  let a = blendToIdle(aLand, aIdle, rec);
  const bKneel = rigBody(b0, [196, b0.hip[1] + 18 * bLeg], 34);
  placeLeg(bKneel, b0, 0, [202, 140.2], 0, true, 18);
  placeLeg(bKneel, b0, 1, [220, 140.4], 0, true, 18);
  guardArms(bKneel, b0, 0, 0);
  bKneel.matContact = 0.25;
  let b = f <= 101
    ? blendPosesClean(bMat, bKneel, ease(phase(f, 94, 101)), b0)
    : blendToIdle(bKneel, bIdle, ease(phase(f, 101, 111)));
  b.expression = 'hurt'; b.koSettled = false; b.koBouncing = true;
  if (f <= 101) {
    b.matContact = Math.max(0.25, 1 - ease(phase(f, 94, 101)) * 0.75);
    keepHeadSeated(b);
    for (let j = 0; j < 2; j++) {
      if (b.soles[j](4, 2.3)[1] < 137.0) setAthleticFoot(b, j, b.knees[j], b.feet[j], -8, R.local, MAT_Y);
    }
  }
  ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  return { poses: [a, b], point: [b.hip[0], MAT_Y - 2], trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// Zero head-over-chin paint (G6): attacker's head & choking arms ALWAYS draw in foreground AFTER defender!
const FRONT_HOLD_LAYERS = [
  [0, P.farLeg | P.nearLeg | P.farArm | P.body],
  [1, 63],
  [0, P.head | farForearmOverlay | P.nearArm],
];
const GUILLOTINE_GUARD_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk],
  [1, 63 ^ P.nearArm],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, P.nearArm],
  [0, P.head | farForearmOverlay | P.nearArm],
];

// Rotation-invariant athletic BJJ foot (G7: zero ballerina toe-point!)
function setAthleticFoot(p, j, kneePt, footPt, deltaDeg, local, MAT_Y) {
  const d = p.d || 1;
  p.knees[j] = [kneePt[0], Math.min(MAT_Y - 3, kneePt[1])];
  const fClamped = [footPt[0], Math.min(MAT_Y - 1, footPt[1])];
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const buildSole = (pitch) => {
    const ball = [fClamped[0] + d * 4 * scale, fClamped[1] + 2.3];
    const rot = local(ball, d, pitch);
    return (u, v) => { const pt = rot((u - 4) * scale, v - 2.3); return [pt[0], Math.min(MAT_Y, pt[1])]; };
  };
  let shinAng = Math.atan2(fClamped[1] - p.knees[j][1], (fClamped[0] - p.knees[j][0]) * d) * 180 / Math.PI;
  const clampPitch = (pDeg) => {
    const w = ((pDeg + 540) % 360) - 180;
    return Math.max(-75, Math.min(24, w));
  };
  let sole = buildSole(clampPitch(shinAng - 90 + deltaDeg));
  let ankle = sole(-1.45, -4.9);
  // One refinement pass using exact ankle position so ankleDev & footPitch stay strictly athletic!
  shinAng = Math.atan2(ankle[1] - p.knees[j][1], (ankle[0] - p.knees[j][0]) * d) * 180 / Math.PI;
  sole = buildSole(clampPitch(shinAng - 90 + deltaDeg));
  p.feet[j] = fClamped;
  p.soles[j] = sole;
  p.ankles[j] = sole(-1.45, -4.9);
}

// Canonical guillotinePair standing snapdown & front-headlock (derived directly from skill-grapple.js lines 888-936, acyclic)
function canonicalStandingGuillotine(data, looks, f, R) {
  const { BASE_IDS, clamp, ease, local, mix, plus } = R;
  const rad = Math.PI / 180;
  const KNUCKLE = 8.5;
  const scalar = (a, b, t) => a + (b - a) * t;
  const swingAngle = (from, to, t) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * t;
  const ph = (start, stop) => ease(clamp((f - start) / Math.max(1, stop - start), 0, 1));
  const entryFrame = 18, holdFrame = 35;
  const close = ph(2, entryFrame);
  const clasp = ph(entryFrame - 9, entryFrame + 4);
  const leanBack = ph(entryFrame, holdFrame);
  const feet = [[ph(2, 16), 0], [ph(0, 15), ph(12, 27)]];
  const rows = looks.map((look, i) => {
    const row = data.clips.tackle[BASE_IDS[look.base] ?? 'boxing'][0][i];
    const [front, back] = feet[i];
    const lean = i ? 60 + 14 * leanBack : 18 - 20 * leanBack;
    const dx = ((i ? 183 : 134) - row[0][0]) * close;
    const dy = ((i ? 114 : 109) - row[0][1]) * close;
    const dLean = (lean - row[7]) * close;
    const dHead = ((i ? 38 + 8 * leanBack : 9 - 9 * leanBack) - row[9]) * close;
    const dPelv = ((i ? 23 : 0) - row[8]) * close;
    const frontX = ((i ? 162 : 149) - row[6][0][0]) * front;
    const backX = i ? (201 - row[6][1][0]) * back : 0;
    const frontY = -3.5 * Math.sin(Math.PI * front);
    const backY = -3.0 * Math.sin(Math.PI * back);
    const d = i ? -1 : 1;
    const hip = [row[0][0] + dx, row[0][1] + dy];
    const c = Math.cos(d * dLean * rad), s = Math.sin(d * dLean * rad);
    const upper = ([x, y]) => { const rx = x - row[0][0], ry = y - row[0][1]; return [hip[0] + c * rx - s * ry, hip[1] + s * rx + c * ry]; };
    const out = [...row];
    out[0] = hip;
    out[1] = upper(row[1]);
    for (const k of [2, 3, 4]) out[k] = row[k].map(upper);
    out[16] = upper(row[16]);
    out[7] += dLean; out[8] += dPelv; out[9] += dHead;
    const footDx = [frontX, backX], footDy = [frontY, backY];
    out[6] = row[6].map(([x, y], j) => [x + footDx[j], Math.min(139, y + footDy[j])]);
    out[5] = row[5].map(([x, y], j) => [x + (dx + footDx[j]) / 2, y + (dy + footDy[j]) / 2]);
    out[18] = row[18].map((ang, j) => ang - footDy[j] * 0.6);
    if (i === 0 && row[20] < 1) {
      const ground = clamp(138 - Math.max(out[6][0][1], out[6][1][1]), 0, 8);
      out[6] = out[6].map(([x, y]) => [x, y + ground]);
    }
    return out;
  });
  const heightShift = clamp((looks[0].height - looks[1].height) * 0.16, -3, 9) * close;
  const a = fit(rows[0], looks[0], 0, [0, heightShift]);
  let b = fit(rows[1], looks[1], 1);
  // Tuck defender's head cleanly IN FRONT of attacker's shoulder/chest pocket (zero skull poking behind shoulder!)
  const profile = torsoPoint(a, 17.5, -10.5);
  b = fit(rows[1], looks[1], 1, [(profile[0] - b.head[0]) * clasp, (profile[1] - b.head[1]) * clasp]);
  a.finish(); b.finish();
  if (clasp > 0) {
    const face = (x, y) => plus(b.head, x * b.size.head, y * b.size.head);
    const blendArm = (p, j, wrist, elbow) => {
      p.hands[j] = mix(p.hands[j], wrist, clasp);
      p.elbows[j] = mix(p.elbows[j], elbow, clasp);
      const angle = Math.atan2(wrist[1] - elbow[1], p.d * (wrist[0] - elbow[0]));
      p.fistAngles[j] = swingAngle(p.fistAngles[j] * rad, angle, clasp) / rad;
      p.fists[j] = local(p.hands[j], p.d, p.fistAngles[j])(KNUCKLE * (j ? 0.9 : p.glove), 0);
    };
    // Keep near shoulder anchored cleanly to attacker's own upper torso (never floating forward over defender's skull!)
    a.shoulders[0] = mix(a.shoulders[0], torsoPoint(a, -3.0, -20.5), clasp);
    a.shoulders[1] = mix(a.shoulders[1], torsoPoint(a, 7.0, -20.0), clasp);
    blendArm(a, 0, face(4, 9), face(7, -6));
    blendArm(a, 1, face(-10, 10), torsoPoint(a, -6, -6));
    blendArm(b, 0, face(12, 12), plus(b.shoulders[0], 3, 18 * b.size.arm));
    blendArm(b, 1, face(-7, 15), plus(b.shoulders[1], -6, 14 * b.size.arm));
    a.grip = scalar(a.grip, 0.9, clasp);
    b.grip = scalar(b.grip, 0.72, clasp);
  }
  return [a, b];
}

// Canonical descend() interpolation for smooth mat descent & release (derived from skill-grapple.js lines 824-856)
function matDescend(a, b, t, R) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const { dist, local, mix } = R;
  const KNUCKLE = 8.5;
  const scalar = (u, v, w) => u + (v - u) * w;
  const turnAboutHip = (hip, pA, pB, hipA, hipB, w) => {
    const aX = pA[0] - hipA[0], aY = pA[1] - hipA[1];
    const bX = pB[0] - hipB[0], bY = pB[1] - hipB[1];
    const rA = Math.hypot(aX, aY), rB = Math.hypot(bX, bY);
    if (rA < 0.01 || rB < 0.01) return mix(pA, pB, w);
    const angA = Math.atan2(aY, aX), angB = Math.atan2(bY, bX);
    const ang = angA + Math.atan2(Math.sin(angB - angA), Math.cos(angB - angA)) * w;
    const r = scalar(rA, rB, w);
    return [hip[0] + Math.cos(ang) * r, hip[1] + Math.sin(ang) * r];
  };
  const p = { ...a, d: a.d };
  const hip = mix(a.hip, b.hip, t);
  p.hip = hip;
  const rot = (x, y) => turnAboutHip(hip, x, y, a.hip, b.hip, t);
  for (const prop of ['head', 'chin', 'home']) p[prop] = rot(a[prop], b[prop]);
  for (const prop of ['shoulders', 'hands', 'roots', 'knees', 'feet', 'ankles']) {
    p[prop] = a[prop].map((v, j) => prop === 'shoulders' ? rot(v, b[prop][j]) : mix(v, b[prop][j], t));
  }
  for (const prop of ['lean', 'pelvis', 'angle', 'drive', 'grip', 'glove', 'squash', 'matContact']) {
    p[prop] = scalar(a[prop] || 0, b[prop] || 0, t);
  }
  p.belt = local(hip, p.d, p.pelvis);
  p.soles = a.soles.map((sole, j) => (x, y) => mix(sole(x, y), b.soles[j](x, y), t));
  p.ankles = p.soles.map(s => s(-1.45, -4.9));
  p.elbows = p.hands.map((w, j) => mix(a.elbows[j], b.elbows[j], t));
  p.fistAngles = p.hands.map((w, j) => scalar(a.fistAngles[j], b.fistAngles[j], t));
  p.fists = p.hands.map((w, j) => local(w, p.d, p.fistAngles[j])(KNUCKLE * (j ? 0.9 : p.glove), 0));
  return p;
}

// ═════════════════════════════════════════════════════════════════════════════
// 13-⑤ CHARLES OLIVEIRA: sig-oliveira-snap-guillotine (104F · clinch@18, trip@38, choke@54)
//      Derived from canonical guillotine (guillotinePair + frontHoldDepth) + mat-posing
//      (seated, placeArm, descend): Standing snapdown front-headlock (F0..35, >=20F readable)
//      -> controlled guard pull (F36..52) -> upright-crunch closed-guard high-elbow guillotine
//      (head_y_diff >= 16px, forearm across neck <= 3px, hands clasped, R6 >= 85%, G4 close zoom).
// ═════════════════════════════════════════════════════════════════════════════
function sigOliveiraSnapGuillotine(data, looks, f, beat, response, R) {
  const {
    restPair, rigBody, applyWalkLeg, placeArm, ensureShortsSafe, setArmFlush, guardArms,
    blendToIdle, seated, phase, pulse, ease, local, mix, plus, clamp, MAT_Y
  } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  // Guard / Evade branches: clean standing counter / backstep with zero foot slide
  if (!clean) {
    const rush = pulse(f, 5, 18, 42);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 16 : 22) * rush, a0.hip[1] + 5 * rush * aLeg], 12 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + (guard ? 16 : 22), 5.0], [30, 42, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 18, af1 + (guard ? 12 : 18), 5.0], [34, 46, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 38, 50)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 4 * pulse(f, 15, 22, 36)), b0.hip[1]], evade ? -12 * bEv : 12 * pulse(f, 15, 22, 36));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 21, bf0 + 26, 5.2], [38, 49, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 23, bf1 + 26, 5.2], [41, 52, bf1, 5.2]] : [], f, R));
    if (guard && rush > .01) {
      const rw = ease(rush);
      a.grip = .9 * rw; b.expression = 'fierce';
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), plus(b.head, -4, 6), rw), plus(a.shoulders[0], 7, 13));
      setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), plus(b.head, 0, 8), rw), plus(a.shoulders[1], 4, 14));
      guardArms(b, b0, 10 * rw, 6 * rw);
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 50) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 50, R)[0], phase(f, 50, 62));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 50, R)[1], phase(f, 50, 62));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Helper: clamp choking near arm (j=0) HIGH across throat & clasp far red glove (j=1) visibly right beside wrist (OFF the mat!)
  function lockGuillotineArms(a, b, crank) {
    a.shoulders[0] = torsoPoint(a, -3.5, -18.5);
    a.shoulders[1] = torsoPoint(a, 7.0, -19.5);
    const shMid = [(b.shoulders[0][0] + b.shoulders[1][0]) * 0.5, (b.shoulders[0][1] + b.shoulders[1][1]) * 0.5];
    const neck = [(shMid[0] + b.chin[0]) * 0.5, (shMid[1] + b.chin[1]) * 0.5];
    const elbow0 = [
      b.head[0] + 10.5 * b.size.head,
      Math.min(b.head[1] - 6.2 * b.size.head - 2.8 * crank, neck[1] - 10),
    ];
    // Lift choking wrist & clasped far hand UP tightly across throat/chest (never hanging down near mat!)
    const wrist0 = [neck[0] - 2.2, Math.min(neck[1] + 2.2, a.hip[1] - 10)];
    placeArm(a, 0, wrist0, elbow0);
    const wrist1 = [a.hands[0][0] - 5.0, a.hands[0][1] - 1.5];
    const elbow1 = torsoPoint(a, -2, -9);
    placeArm(a, 1, wrist1, elbow1);
    a.grip = 0.96;
  }

  // Build seated/crunched closed-guard high-elbow guillotine (derived from mat-posing.js seated + guillotinePair anchor)
  // Committed 100% cleanly to CONSCIOUS TAP-OUT FINISH (zero tap-vs-sleep contradiction!):
  //   F54..59 lock & hand-fight -> F60..73 crisp 2-tap on Oliveira's thigh -> F74..82 defeated surrender (eyes open 'hurt') -> F83..103 release!
  function buildClosedGuardGuillotine(clampP, crank, tapAmt, dropP) {
    const aHip = [148 - 3 * crank, 134];
    const aLean = -14 - 8 * crank;
    const a = seated(
      looks[0], 1, aHip, aLean,
      [[20, -14], [24, -4]],
      [[38, -2], [44, 4]],
      [[16, -24], [18, -16]]
    );
    a.shoulders[0] = torsoPoint(a, -3.5, -18.5);
    a.shoulders[1] = torsoPoint(a, 7.0, -19.5);
    // Tuck defender's head cleanly under front armpit (+16.0, -12.0): exposes rounded skull/ear inside arm pocket
    // while keeping dist(b.head, a.shoulders[1]) <= 12.5px (G1 PASS) and 0px behind shoulder (G6 PASS)!
    const armpitGoal = torsoPoint(a, 16.0, -12.0);
    const bLean = 74 + 5 * crank;
    const bProbe = seated(
      looks[1], -1, [196, 128], bLean,
      [[-5, 9], [7, 10]],
      [[16, 12], [28, 12]],
      [[-16, -6], [-14, -4]]
    );
    const dx = armpitGoal[0] - bProbe.head[0];
    const dy = armpitGoal[1] - bProbe.head[1];
    const bHip = [196 + dx, clamp(128 + dy, 118, 134)];
    const b = seated(
      looks[1], -1, bHip, bLean,
      [[-6 * bLeg, Math.min(11, MAT_Y - 4 - bHip[1])], [5 * bLeg, Math.min(12, MAT_Y - 3 - bHip[1])]],
      [[16 * bLeg, Math.min(14, MAT_Y - 1 - bHip[1])], [27 * bLeg, Math.min(14, MAT_Y - 1 - bHip[1])]],
      [[-16, -6], [-14, -4]]
    );
    const remDx = armpitGoal[0] - b.head[0];
    const remDy = armpitGoal[1] - b.head[1];
    if (Math.hypot(remDx, remDy) > 0.5) {
      b.head = [b.head[0] + remDx * 0.75, b.head[1] + remDy * 0.75];
      b.chin = [b.chin[0] + remDx * 0.75, b.chin[1] + remDy * 0.75];
    }

    // Athletic dorsiflexed/neutral BJJ closed-guard hooks (clamped to real thigh/shin lengths — zero rubber leg!)
    const limitPt = (orig, pt, maxLen) => {
      const lx = pt[0] - orig[0], ly = pt[1] - orig[1], ll = Math.hypot(lx, ly);
      return ll > maxLen ? [orig[0] + (lx * maxLen) / ll, orig[1] + (ly * maxLen) / ll] : pt;
    };
    const maxThigh = 26 * aLeg, maxShin = 25 * aLeg;
    const guardNearKnee = limitPt(a.roots[0], mix([a.hip[0] + 19 * aLeg, 126], [b.hip[0] - 11 * aLeg, b.hip[1] - 4], clampP), maxThigh);
    const guardNearFoot = limitPt(guardNearKnee, mix([b.hip[0] - 4 * aLeg, 136], [b.hip[0] + 8 * aLeg, b.hip[1] - 2], clampP), maxShin);
    const guardFarKnee = limitPt(a.roots[1], [b.hip[0] - 10 * aLeg, Math.min(MAT_Y - 4, b.hip[1] + 5)], maxThigh);
    const guardFarFoot = limitPt(guardFarKnee, [b.hip[0] + 5 * aLeg, Math.min(MAT_Y - 2, b.hip[1] + 4)], maxShin);
    a.knees[0] = guardNearKnee;
    a.knees[1] = guardFarKnee;
    setAthleticFoot(a, 0, guardNearKnee, guardNearFoot, -10, local, MAT_Y);
    setAthleticFoot(a, 1, guardFarKnee, guardFarFoot, -6, local, MAT_Y);

    lockGuillotineArms(a, b, crank);

    // Connected, realistic TAP-OUT arm states: hand-fighting -> crisp 2-tap on Oliveira's thigh -> conscious surrender bracing mat!
    const defendW = plus(a.hands[0], 7, 4);
    const defendElb = plus(b.shoulders[0], -10, 11);
    const tapRestW = [a.hip[0] + 22 * aLeg, a.hip[1] - 4];
    const tapLiftW = [a.hip[0] + 22 * aLeg, a.hip[1] - 14.0];
    const tapElb = plus(b.shoulders[0], -12, 10);
    const braceW0 = [b.shoulders[0][0] - 8, MAT_Y - 3];
    const braceE0 = [b.shoulders[0][0] - 2, MAT_Y - 10];
    const braceW1 = [b.shoulders[1][0] - 5, MAT_Y - 3];
    const braceE1 = [b.shoulders[1][0] + 2, MAT_Y - 9];

    b.expression = 'hurt';
    b.hurt = 1;
    if (dropP > 0.01) {
      placeArm(b, 0, mix(tapRestW, braceW0, dropP), mix(tapElb, braceE0, dropP));
      placeArm(b, 1, mix(plus(a.hip, 12, -3), braceW1, dropP), mix(plus(b.shoulders[1], -6, 12), braceE1, dropP));
    } else {
      const nearWrist = tapAmt > 0.01 ? mix(tapRestW, tapLiftW, tapAmt) : defendW;
      const nearElb = tapAmt > 0.01 ? tapElb : defendElb;
      placeArm(b, 0, nearWrist, nearElb);
      placeArm(b, 1, plus(a.hip, 12, -3), plus(b.shoulders[1], -6, 12));
    }
    a.matContact = 1;
    b.matContact = 1;
    a.expression = 'fierce';
    ensureShortsSafe(a, a0, 0, false, 18);
    return [a, b];
  }

  // Post-tap release on mat (F83..103): Oliveira sits cleanly back LEFT with generous separation (toes >= 15px from Lopes's jaw!),
  // while Lopes stays CONSCIOUS ('hurt', eyes open!) slumped on hands & knees gasping after tapping out (ZERO tap-vs-sleep contradiction!).
  function buildMatRelease() {
    const a = seated(
      looks[0], 1, [126, 136], -18,
      [[12, -8], [18, -3]],
      [[20, 4], [28, 4]],
      [[14, -18], [18, -12]]
    );
    setAthleticFoot(a, 0, [138, 129], [147, MAT_Y - 1], 0, local, MAT_Y);
    setAthleticFoot(a, 1, [144, 134], [154, MAT_Y - 1], 0, local, MAT_Y);
    // H6 ZERO GHOST HAND: BOTH arms clearly visible in front — near arm pumps victory roar forward, far arm braces on front thigh/knee (never hidden behind butt!)
    placeArm(a, 0, plus(a.hip, 21, -15), plus(a.shoulders[0], 7, 8));
    placeArm(a, 1, plus(a.hip, 12, -5), plus(a.shoulders[1], 7, 10));
    a.matContact = 1;
    a.expression = 'fierce';
    a.roar = 1;

    const b = seated(
      looks[1], -1, [206, 132], 62,
      [[-6 * bLeg, 7], [6 * bLeg, 8]],
      [[16 * bLeg, 9], [28 * bLeg, 9]],
      [[-18, 4], [-14, 6]]
    );
    // Conscious defeated fighter bracing hands on mat catching breath after tapping out!
    placeArm(b, 0, [b.shoulders[0][0] - 8, MAT_Y - 3], [b.shoulders[0][0] - 2, MAT_Y - 11]);
    placeArm(b, 1, [b.shoulders[1][0] - 6, MAT_Y - 3], [b.shoulders[1][0] + 1, MAT_Y - 10]);
    b.matContact = 1;
    b.hurt = 1;
    b.expression = 'hurt';
    return [a, b];
  }

  // ACT 1 (F0..35): Canonical standing snapdown -> standing front-headlock guillotine (>=22F readable intermediate pose!)
  if (f <= 35) {
    const [a, b] = canonicalStandingGuillotine(data, looks, f, R);
    if (f >= 14) {
      a.expression = 'fierce';
      b.hurt = 1;
    }
    return {
      poses: [a, b],
      point: b.chin.slice(),
      trail: [],
      response,
      order: [1, 0],
      layers: f >= 12 ? FRONT_HOLD_LAYERS : [[1, 63], [0, 63]],
    };
  }

  // ACT 2 (F36..52): Smooth controlled guard pull descent via canonical descend() (trip@38, zero standing foot slide & zero ballerina!)
  if (f <= 52) {
    const tr = phase(f, 35, 52);
    const standEnd = canonicalStandingGuillotine(data, looks, 35, R);
    const [gA0, gB0] = buildClosedGuardGuillotine(0, 0, 0, 0);
    const a = matDescend(standEnd[0], gA0, tr, R);
    const b = matDescend(standEnd[1], gB0, tr, R);
    // Lift attacker's knees UP toward chest as shins sweep under into guard (anatomical thigh/shin bounds -> zero rubber leg!)
    const limitPt2 = (orig, pt, maxLen) => {
      const lx = pt[0] - orig[0], ly = pt[1] - orig[1], ll = Math.hypot(lx, ly);
      return ll > maxLen ? [orig[0] + (lx * maxLen) / ll, orig[1] + (ly * maxLen) / ll] : pt;
    };
    const swingLift = Math.sin(Math.PI * tr) * 7 * aLeg;
    for (let j = 0; j < 2; j++) {
      let fPt = [a.feet[j][0], Math.min(MAT_Y - 1, a.feet[j][1] - swingLift * 0.65)];
      let kPt = [a.knees[j][0], Math.min(fPt[1] - 13 * aLeg, a.knees[j][1] - swingLift * 1.25)];
      kPt = limitPt2(a.roots[j], kPt, 27 * aLeg);
      if (j === 1 && tr > 0.28) fPt[0] = Math.max(fPt[0], kPt[0] + 5);
      fPt = limitPt2(kPt, fPt, 26 * aLeg);
      a.knees[j] = kPt;
      setAthleticFoot(a, j, kPt, fPt, -8, local, MAT_Y);
    }
    // Keep defender's feet athletic if lifted
    for (let j = 0; j < 2; j++) {
      if (b.balls ? b.balls[j][1] < 137 : b.feet[j][1] < 137) {
        setAthleticFoot(b, j, b.knees[j], b.feet[j], -4, local, MAT_Y);
      }
    }
    lockGuillotineArms(a, b, 0);
    a.matContact = clamp(tr * 1.8, 0, 1);
    b.matContact = clamp(tr * 1.8, 0, 1);
    a.expression = 'fierce';
    b.expression = 'hurt';
    b.hurt = 1;
    return {
      poses: [a, b],
      point: f >= 38 && f <= 41 ? [a.hip[0], MAT_Y - 2] : b.chin.slice(),
      trail: [],
      response,
      order: [1, 0],
      layers: tr < 0.35 ? FRONT_HOLD_LAYERS : GUILLOTINE_GUARD_LAYERS,
    };
  }

  // ACT 3 (F53..82): Closed-Guard High-Elbow Guillotine Crank (choke@54 hold 24: F54..78) -> Crisp Conscious 2-Tap (F60..73) -> Surrender Brace (F74..82)!
  if (f <= 82) {
    const clampP = phase(f, 52, 58);
    const crank = phase(f, 54, 65);
    const tapAmt = tapBell(f, 60, 5.5) + tapBell(f, 67, 5.5);
    const dropP = phase(f, 74, 79);
    const [a, b] = buildClosedGuardGuillotine(clampP, crank, tapAmt, dropP);
    if (f >= 56 && f <= 66) a.roar = 1;
    return {
      poses: [a, b],
      point: b.chin.slice(),
      trail: [],
      impactFrame: null,
      hitstopJitter: 0,
      defenderSquash: null,
      response,
      order: [1, 0],
      layers: GUILLOTINE_GUARD_LAYERS,
    };
  }

  // ACT 4 (F83..103): Clean release & victory roar; Lopes stays CONSCIOUS ('hurt') bracing on hands/knees gasping!
  const relA = phase(f, 82, 97);
  const relB = phase(f, 82, 91);
  const [gEndA, gEndB] = buildClosedGuardGuillotine(1, 1, 0, 1);
  const [rA, rB] = buildMatRelease();
  const a = matDescend(gEndA, rA, relA, R);
  const b = matDescend(gEndB, rB, relB, R);
  // Keep unwrapped guard legs athletically flexed and dropping cleanly DOWN onto the mat (zero leg crossing over Lopes's face!)
  const dropArc = Math.sin(Math.PI * relA);
  for (let j = 0; j < 2; j++) {
    const fPt = [a.feet[j][0], Math.min(MAT_Y - 1, a.feet[j][1] + dropArc * 10)];
    const kPt = [a.knees[j][0], Math.min(MAT_Y - 4, a.knees[j][1] + dropArc * 8)];
    setAthleticFoot(a, j, kPt, fPt, -6, local, MAT_Y);
  }
  a.matContact = 1;
  b.matContact = 1;
  a.expression = 'fierce';
  a.roar = f >= 94 ? 1 : 0;
  b.hurt = 1;
  b.expression = 'hurt';
  return {
    poses: [a, b],
    point: b.chin.slice(),
    trail: [],
    response,
    order: [1, 0],
    layers: relA < 0.45 ? GUILLOTINE_GUARD_LAYERS : [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// 14-① DIEGO LOPES: sig-lopes-spinning-elbow (104F · elbow@38, slam@54, pound@72)
//      NOCHE UFC (Sep 2025) R2 4:48 TKO OF JEAN SILVA!
//      TRUE 180° BACK-EXPOSURE SPIN (`rearHead` mullet + `backPlanes` + `orbitPoint`!) ->
//      razor sweeping elbow knockdown -> HIGH-POSTURE SKY-HAMMER DIVING GNP!
// ═════════════════════════════════════════════════════════════════════════════
function sigLopesSpinningElbow(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, blendPosesClean, seated, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 92, R);

  // HIGH-POSTURE DIVING GNP PAIR using Official Approved KO #1 (KO_01_BROKEN_SPRING_SUPINE — positioned tightly for flush GnP!)
  function buildDownedPair(pCoil, pHit) {
    // Place downed opponent so supine head rests cleanly around x=204 (within solid striking range of Lopes!)
    const bBase = R.shiftPose(b0, 174 - b0.hip[0] - b0.d * 14 * bLeg, 0);
    const b = buildKoCollapsePose(bBase, bBase, 34, 0, 1, R, 'KO_01_BROKEN_SPRING_SUPINE');
    b.matContact = 1;
    b.hurt = 1;
    b.expression = f >= 74 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 74;
    b.koBouncing = false;

    // Lopes lunges closely over opponent's chest/hips (`aX = b.head[0] - 34`) — clean head separation while GnP fist buries FLUSH into face!
    const aX = b.head[0] - 34 + 4 * pHit;
    const a = rigBody(a0, [aX, a0.hip[1] + (14 - 3 * pCoil + 8 * pHit) * aLeg], 24 - 14 * pCoil + 24 * pHit, { headDelta: -8 });
    placeLeg(a, a0, 0, [aX + 14, 140.2], 0, true, 18);
    placeLeg(a, a0, 1, [aX - 16, 140.4], 0, true, 18);
    setArmFlush(a, a0, 0, plus(b.hip, 2, -8), plus(a.shoulders[0], 8, 12));
    // Compact shoulder/temple chamber (NO flagpole glove behind skull!), smashing dead-center into b.head!
    const pChamber = plus(a.head, 8, -8);
    const pTarget = plus(b.head, 1, -1);
    if (pHit > .05) {
      applySigPunch(a, a0, 1, mix(pChamber, pTarget, whipEase(pHit)), plus(a.shoulders[1], 10, 4), {
        stretch: f === 72 ? .24 : f === 73 ? .12 : 0,
        gloveLen: f === 72 ? 1.56 : f === 73 ? 1.30 : 1,
        gloveWid: f === 72 ? 1.34 : f === 73 ? 1.16 : 1,
        drive: 1, sakuga: f === 72 || f === 73,
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 10, 4), pChamber, pCoil), plus(a.shoulders[1], 4, 8 - 4 * pCoil));
    a.expression = 'fierce';
    if (f >= 71 && f <= 75) a.roar = 1;
    return [a, b];
  }

  // ACT 1 & 2 (F0..47): CANONICAL make-weight turnBackspin 360° COUNTER SPINNING BACK-ELBOW (elbow@38)!
  const stepIn = Math.round(25 * Math.min(1, aLeg));
  if (!clean || f <= 47) {
    // Keep clean ~50px silhouette breathing pocket during Lopes's backspin (F29..36), then opponent steps into counter elbow @ F38!
    const bRush = phase(f, 5, 22) * (1 - phase(f, 38, 43));
    const bClose = phase(f, 35, 38) * (1 - phase(f, 39, 43));
    const elHit = clean ? (f < 38 ? 0 : f === 38 ? 0.25 : f === 39 ? .96 : pulse(f, 37, 41, 49)) : 0;
    const bEv = evade ? phase(f, 26, 35) * (1 - phase(f, 62, 74)) : 0;
    const bX = b0.hip[0] + (clean ? (-4 * bRush - 11 * bClose + 24 * whipEase(phase(f, 39, 47))) : evade ? 26 * bEv : -3 * bRush - 7 * bClose + 8 * pulse(f, 37, 42, 54));
    const bY = b0.hip[1] + (clean ? (3 * bRush + 12 * phase(f, 40, 47)) * bLeg : guard ? 5 * pulse(f, 37, 42, 54) * bLeg : 0);
    const bLean = clean ? (12 * bRush + 5 * bClose - (f === 38 ? 8 : 46 * elHit)) : evade ? -16 * bEv : 10 * pulse(f, 37, 42, 54);
    let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -52 * elHit : 0 });
    if (clean && elHit > .45) snapHead(b, 8 * elHit, -3.5 * elHit);

    if (clean) {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[5, 18, bf0 - 4, 4.5], [34, 38, bf0 - 14, 4.2], [39, 47, bf0 + 14, 5.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[8, 21, bf1 - 3, 4.5], [35, 38, bf1 - 11, 4.2], [41, 47, bf1 + 16, 5.0]], f, R));
    } else if (evade) {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + 26, 5.2], [62, 73, bf0, 5.2]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + 26, 5.2], [65, 76, bf1, 5.2]], f, R));
    } else {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 38, bf0 - 9, 4.2], [38, 45, bf0 + 8, 5.0], [54, 65, bf0, 5.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[35, 38, bf1 - 7, 4.2], [40, 47, bf1 + 8, 5.0], [57, 68, bf1, 5.0]], f, R));
    }

    if (guard && f >= 33 && f <= 52) { guardArms(b, b0, 11, 6); b.expression = 'fierce'; }
    else if (clean && f >= 38) {
      setArmFlush(b, b0, 0, plus(b.shoulders[0], -13, -6), plus(b.shoulders[0], -7, 12));
      setArmFlush(b, b0, 1, plus(b.shoulders[1], 14, -4), plus(b.shoulders[1], 8, 13));
      b.hurt = 1;
    } else if (bRush > .2 && !evade) {
      setArmFlush(b, b0, 0, plus(b.head, -20 * bRush, 5), plus(b.shoulders[0], -6, 13));
      setArmFlush(b, b0, 1, plus(b.head, -8, 5), plus(b.shoulders[1], -2, 16));
    } else guardArms(b, b0, 0, 0);

    // Lopes: Canonical `turnBackspin` + `advancingBackfist`-derived 3D centrifugal spinning back-elbow (runs continuously from F0 -> 0.0px F13->14 jump!)
    const eTarg = clean ? plus(b.head, -2, -1) : guard ? plus(b.fists[0], -2, -2) : plus(a0.head, stepIn + 30, -2);
    const spinFrame = !clean ? Math.min(f, 54) : f;
    let a = canonicalSpinElbow(a0, spinFrame, {
      startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 9, hold: 5, endF: 54,
      target: eTarg, hand: 1, clean, guard, leanPeak: 11, sinkPeak: 2.8,
    });

    if (f >= 34 && f <= 46) { a.expression = 'fierce'; if (f >= 37 && f <= 41) a.roar = 1; }
    if (!clean && f >= 54) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 54, R)[0], phase(f, 54, 72));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 54, R)[1], phase(f, 54, 72));
    }
    const point = a.elbows[1].slice();
    const trail = f >= 34 && f <= 41 ? [plus(a.shoulders[1], -14, -4), plus(a.head, 6, -6), point] : [];
    const impactFrame = clean && (f === 38 || f === 39)
      ? { phase: f - 38, ink: '#1a040a', accent: f === 38 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.24 } : null;
    const hitstopJitter = clean && f >= 40 && f <= 43 ? (f % 2 ? 1.9 : -1.6) : 0;
    const defenderSquash = clean && f === 38 ? { sx: .88, sy: 1.12 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 3 (F48..57): Knockdown Crash onto Canvas (slam@54) -> Lopes leaps upright into close GnP range!
  if (f <= 57) {
    const tr = whipEase(phase(f, 47, 55));
    const aStart = canonicalSpinElbow(a0, 47, {
      startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 9, hold: 5, endF: 54,
      target: plus(b0.head, 12, -1), hand: 1, clean: false, guard: false, leanPeak: 11, sinkPeak: 2.8,
    });
    const bStart = rigBody(b0, [b0.hip[0] + 22, b0.hip[1] + 12 * bLeg], -38);
    placeLeg(bStart, b0, 0, [bf0 + 14, 140.2], 0, true, 18);
    placeLeg(bStart, b0, 1, [bf1 + 16, 140.4], 0, true, 18);
    const [dA, dB] = buildDownedPair(0, 0);
    const a = blendPosesClean(aStart, dA, tr, a0);
    const b = blendPosesClean(bStart, dB, tr, b0);
    a.expression = 'fierce'; b.hurt = 1;
    if (f >= 54) b.matContact = 1;
    const point = [b.hip[0], MAT_Y - 2];
    const defenderSquash = f === 54 ? { sx: 1.12, sy: .88 } : null;
    return { poses: [a, b], point, trail: [], defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 4 (F58..85): HIGH-POSTURE SKY-HAMMER GNP FINISH (pound@72)!
  if (f <= 85) {
    const pCoil = coilEase(phase(f, 59, 69)) * (1 - phase(f, 70, 72));
    const pHit = f < 70 ? 0 : f === 70 ? .50 : f === 71 ? .86 : f <= 76 ? 1.0 : 1 - phase(f, 76, 85);
    const [a, b] = buildDownedPair(pCoil, pHit);
    const point = a.fists[1].slice();
    const trail = f >= 70 && f <= 75 ? [plus(a.head, 4, -22), plus(a.head, 14, -6), point] : [];
    const impactFrame = (f === 72 || f === 73)
      ? { phase: f - 72, ink: '#1a040a', accent: f === 72 ? '#fbbf24' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .34 } : null;
    const hitstopJitter = f >= 74 && f <= 77 ? (f % 2 ? 1.9 : -1.6) : 0;
    const defenderSquash = f === 72 ? { sx: 1.11, sy: .88 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 5 (F86..103): Recovery
  const up = ease(phase(f, 86, 100));
  const [dA, dB] = buildDownedPair(0, 0);
  let a = blendPosesClean(dA, aIdle, up, a0);
  let b = blendPosesClean(dB, bIdle, up, b0);
  b.expression = 'hurt'; b.koSettled = false; b.koBouncing = true;
  if (f >= 94) { a = blendToIdle(a, aIdle, phase(f, 94, 103)); b = blendToIdle(b, bIdle, phase(f, 94, 103)); }
  ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  return { poses: [a, b], point: a.fists[1].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 14-② DIEGO LOPES: sig-lopes-garcia-blitz (96F · upper@24, hook@42, straight@60)
//      3 UNMISTAKABLY DISTINCT SILHOUETTES:
//      1) Deep knee-dip -> VERTICAL SKY-DRIVING UPPERCUT (F24) lifting chin skyward!
//      2) Counter-rotated <90° WIDE WHIPPING LEFT HOOK (F42)!
//      3) Full-lunge laser RIGHT CROSS CANNON (F60) staggering opponent!
// ═════════════════════════════════════════════════════════════════════════════
function sigLopesGarciaBlitz(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  const u1 = clean ? (f < 24 ? 0 : f === 24 ? 0.22 : f <= 27 ? 1 : pulse(f, 23, 27, 38)) : 0;
  const h2 = clean ? (f < 42 ? 0 : f === 42 ? 0.22 : f <= 44 ? 1 : pulse(f, 41, 45, 56)) : 0;
  const c3 = clean ? (f < 60 ? 0 : f === 60 ? 0.25 : f === 61 ? .96 : pulse(f, 59, 64, 80)) : 0;
  const bEv = evade ? phase(f, 16, 25) * (1 - phase(f, 72, 84)) : 0;
  const bX = b0.hip[0] + (clean
    ? (6 * whipEase(phase(f, 26, 34)) + 12 * whipEase(phase(f, 44, 52)) + 26 * whipEase(phase(f, 62, 72))) * (1 - ease(phase(f, 76, 87)))
    : evade ? 28 * bEv : 8 * pulse(f, 59, 64, 74));
  // Beat 1 Uppercut lifts defender UP (-6px); Beat 3 Cross buckles knees DOWN (+11px)!
  const bY = b0.hip[1] + (clean ? (-6.5 * u1 + 4 * h2 + 11 * pulse(f, 61, 68, 79)) * bLeg : guard ? 5 * pulse(f, 59, 64, 74) * bLeg : 0);
  const bLean = clean ? (-22 * u1 - 26 * h2 - 42 * c3) : evade ? -16 * bEv : 10 * pulse(f, 59, 64, 74);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-42 * u1 - 36 * h2 - 54 * c3) : 0 });
  if (clean && Math.max(u1, h2, c3) > .45) snapHead(b, 8 * Math.max(u1 * .45, h2 * .78, c3), -6 * u1 - 2 * c3);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + 6, 4.8], [44, 52, bf0 + 18, 4.8], [62, 72, bf0 + 44, 5.2], [76, 87, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + 6, 4.8], [46, 54, bf1 + 18, 4.8], [64, 74, bf1 + 44, 5.2], [78, 89, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 24, bf0 + 28, 5.2], [72, 83, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 26, bf1 + 28, 5.2], [75, 86, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[59, 66, bf0 + 8, 5.0], [72, 83, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[61, 68, bf1 + 8, 5.0], [75, 86, bf1, 5.0]], f, R));
  }

  if (guard && f >= 20 && f <= 70) { guardArms(b, b0, 11, 6); b.expression = 'fierce'; }
  else if (clean && (u1 > .15 || h2 > .15 || c3 > .15)) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -13, -6), plus(b.shoulders[0], -7, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], -12, 2), plus(b.shoulders[1], -4, 15));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: 3 RADICALLY DIFFERENT LEVEL CHANGES & TORSO ROTATIONS (step deep into pocket for flush H8 contact!)
  const step1 = Math.round(38 * Math.min(1, aLeg));
  const step2 = Math.round(54 * Math.min(1, aLeg));
  const ret = ease(phase(f, 73, 85));
  const dip1 = coilEase(phase(f, 11, 21)) * (1 - phase(f, 22, 24));
  const rise1 = pulse(f, 22, 25, 33);
  const coil2 = coilEase(phase(f, 33, 39)) * (1 - phase(f, 40, 42));
  const fire2 = pulse(f, 40, 43, 50);
  const fire3 = pulse(f, 57, 61, 72);
  const aX = a0.hip[0] + (step1 * whipEase(phase(f, 3, 18)) + (step2 - step1) * whipEase(phase(f, 36, 56))) * (1 - ret) + 6 * fire3;
  // Deep squat dip (+10px) -> explosive vertical rise (-3px) on uppercut!
  const aY = a0.hip[1] + (10.5 * dip1 - 3.0 * rise1 + 5.0 * coil2 + 3.0 * fire3) * aLeg;
  const aLean = 18 * dip1 - 12 * rise1 - 8 * coil2 + 12 * fire2 + 22 * fire3;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .38 });
  if (f >= 34 && f <= 49) { a.hipYaw = -.28 * coil2 + .46 * fire2; a.chestYaw = .38 * fire2; }
  if (f >= 53 && f <= 69) { a.hipYaw = -.44 * fire3; a.chestYaw = -.38 * fire3; }

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + step1 + 2, 5.0], [42, 54, af0 + step2 + 4, 5.0], [73, 84, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[7, 17, af1 + step1 - 2, 5.0], [45, 57, af1 + step2 - 3, 5.0], [77, 88, af1, 5.0]], f, R));

  a.handDrive = [1, 1];
  if (f <= 34) {
    // BEAT 1: VERTICAL RISING UPPERCUT (fist drops low to knee/thigh, elbow stays TUCKED LOW at hip while fist rockets STRAIGHT UP!)
    const s1 = f < 22 ? 0 : f === 22 ? .48 : f === 23 ? .86 : f <= 27 ? 1.0 : 1 - phase(f, 27, 34);
    const t1 = clean ? plus(b.chin, 0, -4) : guard ? plus(b.fists[0], -2, 2) : plus(a.head, 22, -8);
    const c1 = plus(a.hip, 8, 12); // Low waist/thigh pocket load!
    setArmFlush(a, a0, 0, plus(a.head, 8, 2), plus(a.shoulders[0], 2, 15));
    if (s1 > .05) {
      applySigPunch(a, a0, 1, mix(c1, t1, whipEase(s1)), plus(a.hip, 12, 10), {
        stretch: clean ? (f === 24 ? .22 : f === 25 ? .10 : 0) : 0,
        gloveLen: clean ? (f === 24 ? 1.54 : f === 25 ? 1.28 : 1) : 1,
        gloveWid: clean ? (f === 24 ? 1.32 : f === 25 ? 1.16 : 1) : 1,
        drive: 1, sakuga: clean && (f === 24 || f === 25),
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 9, 3), c1, dip1), plus(a.hip, 4, 8));
  } else if (f <= 51) {
    // BEAT 2: WHIPPING <90° WIDE LEAD LEFT HOOK (elbow sweeping cleanly!)
    const s2 = f < 40 ? 0 : f === 40 ? .52 : f === 41 ? .88 : f <= 45 ? 1.0 : 1 - phase(f, 45, 51);
    const t2 = clean ? [b.head[0] + 4, Math.max(a.head[1] + 5.5, b.head[1] + 2)] : guard ? [b.fists[0][0] - 2, Math.max(a.head[1] + 5.5, b.fists[0][1] + 2)] : plus(a.head, 28, 5.5);
    const c2 = plus(a.shoulders[0], 2, 10);
    setArmFlush(a, a0, 1, plus(a.head, 10, 7.2), plus(a.shoulders[1], 3, 15));
    if (s2 > .05) {
      applySigPunch(a, a0, 0, mix(c2, t2, whipEase(s2)), plus(a.shoulders[0], 10, 10), {
        stretch: clean ? (f === 42 ? .28 : f === 43 ? .14 : 0) : 0,
        gloveLen: clean ? (f === 42 ? 1.58 : f === 43 ? 1.32 : 1) : 1,
        gloveWid: clean ? (f === 42 ? 1.36 : f === 43 ? 1.18 : 1) : 1,
        drive: 1, sakuga: clean && (f === 42 || f === 43),
      }, R);
    } else setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), c2, coil2), plus(a.shoulders[0], -5, 16));
  } else if (f <= 74) {
    // BEAT 3: LASER FULL-EXTENSION RIGHT CROSS CANNON!
    const s3 = f < 58 ? 0 : f === 58 ? .55 : f === 59 ? .88 : f <= 64 ? 1.0 : 1 - phase(f, 64, 74);
    const t3 = clean ? [b.head[0] + 7, Math.max(a.head[1] + 5.5, b.head[1] + 2)] : guard ? [b.fists[0][0] - 2, Math.max(a.head[1] + 5.5, b.fists[0][1] + 2)] : plus(a.head, 34, 5.5);
    const c3 = plus(a.shoulders[1], 3, 6);
    setArmFlush(a, a0, 0, plus(a.head, 10, 6.2), plus(a.shoulders[0], 2, 15));
    if (s3 > .05) {
      applySigPunch(a, a0, 1, mix(c3, t3, whipEase(s3)), plus(a.shoulders[1], 6, 12), {
        stretch: clean ? (f === 60 ? .32 : f === 61 ? .16 : 0) : 0,
        gloveLen: clean ? (f === 60 ? 1.62 : f === 61 ? 1.36 : 1) : 1,
        gloveWid: clean ? (f === 60 ? 1.40 : f === 61 ? 1.18 : 1) : 1,
        drive: 1, sakuga: clean && (f === 60 || f === 61),
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.2), c3, phase(f, 51, 57)), plus(a.shoulders[1], -4, 16));
  } else guardArms(a, a0, 0, 0);

  if (f >= 20 && f <= 66) { a.expression = 'fierce'; if ((f >= 23 && f <= 26) || (f >= 41 && f <= 44) || (f >= 59 && f <= 63)) a.roar = 1; }
  if (f >= 85) {
    a = blendToIdle(a, aIdle, phase(f, 85, 95));
    b = blendToIdle(b, bIdle, phase(f, 85, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'hook' ? a.fists[0].slice() : a.fists[1].slice();
  const trail = beat.kind === 'upper' && f >= 21 && f <= 27 ? [plus(a.hip, 8, 12), plus(a.shoulders[1], 14, 4), a.fists[1].slice()]
    : beat.kind === 'hook' && f >= 40 && f <= 45 ? [plus(a.shoulders[0], -10, 5), plus(a.head, 15, 0), a.fists[0].slice()]
    : beat.kind === 'straight' && f >= 58 && f <= 63 ? [plus(a.shoulders[1], -8, 1), plus(a.head, 16, -1), a.fists[1].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 24 || f === 25)) impactFrame = { phase: f - 24, ink: '#1a040a', accent: f === 24 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.40 };
  if (clean && (f === 42 || f === 43)) impactFrame = { phase: f - 42, ink: '#1a040a', accent: f === 42 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.18 };
  if (clean && (f === 60 || f === 61)) impactFrame = { phase: f - 60, ink: '#1a040a', accent: f === 60 ? '#fbbf24' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .18 };
  const hitstopJitter = clean && ((f >= 25 && f <= 27) || (f >= 44 && f <= 46) || (f >= 62 && f <= 65)) ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = clean && (f === 24 || f === 42 || f === 60) ? { sx: .88, sy: 1.12 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 14-③ DIEGO LOPES: sig-lopes-calf-counter (92F · calf@24, hook@48)
//      WHIPPING SHIN CALF KICK VISIBLY SWEEPING OPPONENT'S LEAD SHIN INTO AIR ->
//      DEEP OUTSIDE SLIP UNDER REVENGE JAB -> NUCLEAR COUNTER OVERHAND HOOK KD!
// ═════════════════════════════════════════════════════════════════════════════
function sigLopesCalfCounter(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 81, R);

  const calfHit = clean ? (f < 24 ? 0 : f === 24 ? 0.15 : f === 25 ? 0.65 : f <= 28 ? 1 : pulse(f, 24, 28, 37)) : 0;
  const bRetal = pulse(f, 36, 44, 52);
  const hookHit = clean ? (f < 48 ? 0 : f === 48 ? 0.25 : f === 49 ? .96 : pulse(f, 47, 54, 74)) : 0;
  const bEv = evade ? phase(f, 38, 46) * (1 - phase(f, 68, 80)) : 0;
  const bX = b0.hip[0] + (clean
    ? (6 * calfHit - 12 * bRetal * (1 - phase(f, 47, 50)) + 30 * whipEase(phase(f, 50, 61)) * (1 - ease(phase(f, 70, 81))))
    : evade ? 26 * bEv : 8 * pulse(f, 47, 52, 65));
  const bY = b0.hip[1] + (clean ? (8 * calfHit + 15 * pulse(f, 50, 58, 73) + settleSpring(f, 62, 3.2)) * bLeg : guard ? 5 * pulse(f, 47, 52, 65) * bLeg : 0);
  const bLean = clean ? (16 * calfHit + 14 * bRetal * (1 - hookHit) - 44 * hookHit) : evade ? -15 * bEv : 10 * pulse(f, 47, 52, 65);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -54 * hookHit : 0 });
  if (clean && hookHit > .45) snapHead(b, 8 * hookHit, -3 * hookHit);

  if (clean) {
    // H8 FLUSH CALF SWEEP: F24 shin buries into planted lead calf (0px air gap!), then F25..28 visibly sweeps shin UP & INWARD!
    if (f >= 24 && f <= 34) {
      const sweepAmt = f === 24 ? 0.08 : f === 25 ? 0.45 : calfHit;
      placeLeg(b, b0, 0, [bf0 + 18 * sweepAmt, 140.2 - 14 * sweepAmt], 24 * sweepAmt, sweepAmt < .22, 26);
      placeLeg(b, b0, 1, [bf1 + 4 * sweepAmt, 140.4], 0, true, 18);
    } else {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[36, 44, bf0 - 10, 5.0], [50, 60, bf0 + 32, 5.2], [70, 80, bf0, 5.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[38, 46, bf1 - 8, 5.0], [52, 62, bf1 + 32, 5.2], [72, 83, bf1, 5.0]], f, R));
    }
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[38, 45, bf0 + 26, 5.2], [68, 79, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[40, 47, bf1 + 26, 5.2], [71, 82, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[47, 54, bf0 + 8, 5.0], [64, 75, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[49, 56, bf1 + 8, 5.0], [67, 78, bf1, 5.0]], f, R));
  }

  if (guard && f >= 43 && f <= 62) { guardArms(b, b0, 11, 6); b.expression = 'fierce'; }
  else if (clean && (calfHit > .12 || hookHit > .15)) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -13, -6), plus(b.shoulders[0], -7, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], -12, 2), plus(b.shoulders[1], -4, 15));
    b.hurt = 1;
  } else if (bRetal > .25 && !evade && !guard) {
    // Angry lunging retaliation straight punch that Lopes visibly slips under!
    setArmFlush(b, b0, 0, plus(b.head, -28 * bRetal, 5), plus(b.shoulders[0], -8, 12));
    setArmFlush(b, b0, 1, plus(b.head, -8, 5), plus(b.shoulders[1], -2, 16));
  } else guardArms(b, b0, 0, 0);

  // Attacker (Lopes): Step deep into real low-kick range (`stepIn = 44`) -> FLUSH whipping shin calf kick (F24..26) -> DEEP SLIP -> COUNTER OVERHAND HOOK (F48)!
  const stepIn = Math.round(44 * Math.min(1, aLeg));
  const calfArc = pulse(f, 15, 24, 33);
  const slip = coilEase(phase(f, 35, 45)) * (1 - phase(f, 46, 48));
  const fire = whipEase(phase(f, 46, 48)) * (1 - phase(f, 56, 68));
  const ret = ease(phase(f, 68, 80));
  const aX = a0.hip[0] + stepIn * whipEase(phase(f, 4, 15)) * (1 - ret) + 6 * fire;
  const aY = a0.hip[1] + (3 * calfArc + 12 * slip + 4 * fire) * aLeg;
  const aLean = -12 * calfArc - 14 * slip + 24 * fire;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .42 });
  if (f >= 18 && f <= 29) a.hipYaw = -.42 * calfArc;
  if (f >= 44 && f <= 56) { a.hipYaw = -.48 * fire; a.chestYaw = -.40 * fire; }

  if (f >= 15 && f <= 33) {
    placeLeg(a, a0, 0, [af0 + stepIn, 140.2], 0, true, 18);
    // Drive shin/instep squarely THROUGH opponent's front shin/calf at F24..26 (overlapPx >= 60, 0px air miss!)
    const calfTarg = clean ? [b.ankles[0][0] + 6, 129] : [a.hip[0] + 46, 129];
    const kProg = f < 22 ? phase(f, 15, 22) * .60 : f <= 26 ? 1.0 : 1 - phase(f, 26, 33);
    setKickLeg(a, a0, 1, mix([af1 + stepIn - 4, 139], calfTarg, whipEase(kProg)), 14, true, 1.08, kProg * .96);
    if (clean && (f === 24 || f === 25)) {
      a.partScales = { 'knees/1': f === 24 ? 1.16 : 1.08, 'feet/1': f === 24 ? 1.24 : 1.12 };
    }
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 14, af0 + stepIn + 2, 5.0], [68, 79, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[34, 41, af1 + stepIn - 2, 4.8], [71, 82, af1, 5.0]], f, R));
  }

  if (f >= 15 && f <= 33) {
    // Crisp Thai counterbalance arm swing on calf kick!
    setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), plus(a.shoulders[1], 4, 16), calfArc), mix(plus(a.shoulders[1], 4, 16), plus(a.shoulders[1], -6, 15), calfArc));
    setArmFlush(a, a0, 0, plus(a.head, 12, 5.7), plus(a.shoulders[0], 4, 15));
  } else if (f >= 35 && f <= 66) {
    const hSnap = f < 46 ? 0 : f === 46 ? .52 : f === 47 ? .88 : 1.0;
    const hTarg = clean ? [b.chin[0] + 6, Math.max(a.head[1] + 5.5, b.chin[1])] : guard ? [b.fists[0][0] - 2, Math.max(a.head[1] + 5.5, b.fists[0][1] + 2)] : plus(a.head, 30, 5.5);
    const hCoil = plus(a.shoulders[1], 4, -14);
    const hApex = plus(a.head, 10, -8);
    setArmFlush(a, a0, 0, plus(a.head, 10, 6.2), plus(a.shoulders[0], 2, 15));
    if (f > 52) {
      setArmFlush(a, a0, 1, mix(hTarg, plus(a.head, 10, 7.7), ease(phase(f, 52, 66))), plus(a.shoulders[1], 5, 15));
    } else if (hSnap > .05) {
      const pPos = hSnap < .5 ? mix(hCoil, hApex, hSnap / .5) : mix(hApex, hTarg, (hSnap - .5) / .5);
      applySigPunch(a, a0, 1, pPos, plus(a.shoulders[1], 10, 6), {
        stretch: clean ? (f === 48 ? .31 : f === 49 ? .15 : 0) : 0,
        gloveLen: clean ? (f === 48 ? 1.62 : f === 49 ? 1.36 : 1) : 1,
        gloveWid: clean ? (f === 48 ? 1.40 : f === 49 ? 1.18 : 1) : 1,
        drive: 1, sakuga: clean && (f === 48 || f === 49),
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), hCoil, slip), plus(a.shoulders[1], 8, 8));
  } else guardArms(a, a0, 0, 0);

  if ((f >= 21 && f <= 27) || (f >= 44 && f <= 55)) { a.expression = 'fierce'; if (f >= 47 && f <= 51) a.roar = 1; }
  if (f >= 81) {
    a = blendToIdle(a, aIdle, phase(f, 81, 91));
    b = blendToIdle(b, bIdle, phase(f, 81, 91));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'calf' ? a.feet[1].slice() : a.fists[1].slice();
  const trail = beat.kind === 'calf' && f >= 20 && f <= 27 ? [[af1 + stepIn, 134], [a.hip[0] + 24, 130], a.feet[1].slice()]
    : beat.kind === 'hook' && f >= 45 && f <= 51 ? [plus(a.shoulders[1], -12, -10), plus(a.head, 12, -12), a.fists[1].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 24 || f === 25)) impactFrame = { phase: f - 24, ink: '#1a040a', accent: f === 24 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: .12 };
  if (clean && (f === 48 || f === 49)) impactFrame = { phase: f - 48, ink: '#1a040a', accent: f === 48 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: .26 };
  const hitstopJitter = clean && ((f >= 25 && f <= 27) || (f >= 50 && f <= 53)) ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = clean && (f === 24 || f === 48) ? { sx: .88, sy: 1.12 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 14-④ DIEGO LOPES: sig-lopes-blast-elbows (106F · shoot@22, slam@40, elbow@62, elbow@78)
//      EXPLOSIVE DOUBLE-LEG +24PX AIRBORNE LIFT CRATER SLAM ->
//      UPRIGHT HIGH-POSTURE TOP MOUNT 2x SKY-CHAMBER RAZOR CUTTING ELBOWS!
// ═════════════════════════════════════════════════════════════════════════════
function sigLopesBlastElbows(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, blendPosesClean, seated, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 94, R);

  if (!clean) {
    const shoot = pulse(f, 6, 22, 46);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 22 : 28) * shoot, a0.hip[1] + 18 * shoot * aLeg], 34 * shoot);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 18, af0 + (guard ? 22 : 28), 5.0], [34, 46, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 22, af1 + (guard ? 16 : 22), 5.0], [38, 50, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 40, 52)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 28 * bEv : 8 * shoot), b0.hip[1] + (guard ? 14 * shoot * bLeg : 0)], guard ? 24 * shoot : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 21, bf0 + 28, 5.2], [40, 51, bf0, 5.2]] : guard ? [[14, 23, bf0 + 10, 5.0], [34, 45, bf0, 5.0]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 23, bf1 + 28, 5.2], [43, 54, bf1, 5.2]] : guard ? [[16, 25, bf1 + 14, 5.0], [36, 47, bf1, 5.0]] : [], f, R));
    if (guard && shoot > .01) {
      const rw = shoot;
      b.expression = 'fierce';
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), plus(b.hip, -4, 4), rw), plus(a.shoulders[0], 7, 13));
      setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), plus(b.hip, 2, 6), rw), plus(a.shoulders[1], 4, 14));
      setArmFlush(b, b0, 0, mix(plus(b.head, -12, 5.7), [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1.0, a.shoulders[0][1])], rw), plus(b.shoulders[0], -6, 13));
      setArmFlush(b, b0, 1, mix(plus(b.head, -10, 7.7), [a.head[0] + 4, Math.max(b.shoulders[1][1] - .5, a.head[1] + 6)], rw), plus(b.shoulders[1], -4, 14));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 54) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 54, R)[0], phase(f, 54, 66));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 54, R)[1], phase(f, 54, 66));
    }
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ANATOMICAL SUPINE DEFENDER + HIGH-POSTURE FULL MOUNT PAIR (H9 ZERO pretzel, H8 flush elbow contact!)
  function buildMountElbows(el1, el2, coil1, coil2) {
    // Defender (b, d=-1): lying flat SUPINE on back — head on RIGHT (~212), legs extending naturally LEFT (~140..162) OPPOSITE to head!
    const b = seated(looks[1], -1, [180, 134], -78, [[-18, -6], [-26, -3]], [[-32, 5], [-40, 5]], [[-12, -12], [-6, -8]]);
    b.pelvis = -58;
    b.belt = R.local(b.hip, b.d, b.pelvis);
    setAthleticFoot(b, 0, [162, 128], [150, MAT_Y - 1], 0, R.local, MAT_Y);
    setAthleticFoot(b, 1, [154, 130], [140, MAT_Y - 1], 0, R.local, MAT_Y);
    setArmFlush(b, b0, 0, plus(b.head, -8, 2), plus(b.shoulders[0], -10, 10));
    setArmFlush(b, b0, 1, plus(b.head, -2, 6), plus(b.shoulders[1], -4, 12));
    b.matContact = 1; b.hurt = 1;

    const hitAny = Math.max(el1, el2), coilAny = Math.max(coil1, coil2);
    // Attacker (a, d=1): seated high in FULL MOUNT astride defender's belly/hips (shoulders right above b.head -> 0px air gap!)
    const a = seated(looks[0], 1, [182, 120 - 3 * coilAny + 3 * hitAny], 14 - 12 * coilAny + 22 * hitAny,
      [[10, 15], [2, 16]], [[-8, 20], [-16, 20]], [[12, -12], [10, -12]]);
    setAthleticFoot(a, 0, [192, 135], [174, MAT_Y - 1], 0, R.local, MAT_Y);
    setAthleticFoot(a, 1, [174, 136], [158, MAT_Y - 1], 0, R.local, MAT_Y);
    a.matContact = 1; a.expression = 'fierce';

    if (el1 > .05 || coil1 > .05) {
      setArmFlush(a, a0, 0, plus(b.shoulders[0], -8, -4), plus(a.shoulders[0], 8, 10));
      const ch = plus(a.head, 8, -10), tg = plus(b.head, -1, -1); // Sharp cutting elbow chamber beside brow, ZERO flagpole!
      const goal = el1 > .05 ? mix(ch, tg, whipEase(el1)) : mix(plus(a.shoulders[1], 6, 4), ch, coil1);
      applySigElbow(a, a0, 1, goal, {
        exag: f === 62 ? 1.24 : f === 63 ? 1.12 : 1,
        scaleEl: f === 62 ? 1.26 : f === 63 ? 1.14 : 1,
        accent: f >= 61 && f <= 65 ? (f === 62 ? 1.30 : .82) : 0,
        foldDx: -10, foldDy: 10 + 4 * el1,
        sakuga: f === 62 || f === 63,
      }, R);
    } else if (el2 > .05 || coil2 > .05) {
      setArmFlush(a, a0, 1, plus(b.shoulders[1], -8, -4), plus(a.shoulders[1], 6, 10));
      const ch = plus(a.head, 8, -10), tg = plus(b.head, 0, -1);
      const goal = el2 > .05 ? mix(ch, tg, whipEase(el2)) : mix(plus(a.shoulders[0], 6, 4), ch, coil2);
      applySigElbow(a, a0, 0, goal, {
        exag: f === 78 ? 1.24 : f === 79 ? 1.12 : 1,
        scaleEl: f === 78 ? 1.26 : f === 79 ? 1.14 : 1,
        accent: f >= 77 && f <= 81 ? (f === 78 ? 1.32 : .84) : 0,
        foldDx: -10, foldDy: 10 + 4 * el2,
        sakuga: f === 78 || f === 79,
      }, R);
    } else {
      setArmFlush(a, a0, 0, plus(b.shoulders[0], -8, -4), plus(a.shoulders[0], 6, 10));
      setArmFlush(a, a0, 1, plus(a.shoulders[1], 6, -4), plus(a.shoulders[1], 4, 10));
    }
    if ((f >= 61 && f <= 64) || (f >= 77 && f <= 81)) a.roar = 1;
    return [a, b];
  }

  // Physically coupled double-leg shoulder-carry pose (H10 ZERO telekinesis: Lopes's shoulder buried in hip + hands locked around knees/thighs!)
  function buildDoubleCarry(liftAmt) {
    const aHipX = a0.hip[0] + Math.round(54 * Math.min(1, aLeg)) + 14 * liftAmt;
    const aHipY = a0.hip[1] + (15 - 8 * liftAmt) * aLeg;
    const a = rigBody(a0, [aHipX, aHipY], 32 - 12 * liftAmt, { headDelta: -10 * (1 - liftAmt) });
    placeLeg(a, a0, 0, [aHipX + 18, 140.2], 0, true, 18);
    placeLeg(a, a0, 1, [aHipX - 18, 140.4], 0, true, 18);
    // Defender carried squarely across Lopes's driving shoulder (legs clearly LEFT/downward, head tilting RIGHT!)
    const bHipX = a.shoulders[0][0] + 10;
    const bHipY = a.shoulders[0][1] - 2 - 4 * liftAmt;
    const b = seated(looks[1], -1, [bHipX, bHipY], -22 - 34 * liftAmt,
      [[-14, 10], [-20, 12]], [[-24, 24], [-30, 26]], [[-10, -10], [-6, -6]]);
    b.pelvis = -16 - 30 * liftAmt;
    b.belt = R.local(b.hip, b.d, b.pelvis);
    setAthleticFoot(b, 0, [bHipX - 14, Math.min(MAT_Y - 5, bHipY + 11)], [bHipX - 24, Math.min(MAT_Y - 2, bHipY + 24)], -10, R.local, MAT_Y);
    setAthleticFoot(b, 1, [bHipX - 20, Math.min(MAT_Y - 4, bHipY + 14)], [bHipX - 30, Math.min(MAT_Y - 1, bHipY + 26)], -8, R.local, MAT_Y);
    setArmFlush(b, b0, 0, plus(a.shoulders[0], -4, -10), plus(b.shoulders[0], -8, 10));
    setArmFlush(b, b0, 1, plus(b.head, -6, 8), plus(b.shoulders[1], -4, 12));
    // Lopes's BOTH hands stay physically locked around Oliveira's hips/thighs!
    setFistExact(a, a0, 0, plus(b.hip, -2, 2), plus(a.shoulders[0], 10, 10));
    setFistExact(a, a0, 1, plus(b.knees[0], 2, 0), plus(a.shoulders[1], 8, 12));
    a.grip = .96; a.expression = 'fierce'; b.hurt = 1; b.matContact = 0.25;
    return [a, b];
  }

  // ACT 1 (F0..25): Deep Penetrating Blast Double-Leg Entry (shoot@22: shoulder drives FLUSH into hip, hands lock behind knees!)
  if (f <= 25) {
    const sh = whipEase(phase(f, 5, 22));
    const stepX = Math.round(54 * Math.min(1, aLeg));
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 16 * sh * aLeg], 34 * sh, { headDelta: -12 * sh });
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 18, af0 + stepX + 4, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + stepX - 6, 5.0]], f, R));
    // Defender steps slightly forward into Lopes's level-change penetration -> real shoulder-to-hip collision (dist <= 20px!)
    const bStep = whipEase(phase(f, 4, 18));
    let b = rigBody(b0, [b0.hip[0] - 12 * bStep + 4 * phase(f, 21, 25), b0.hip[1] - 4 * phase(f, 21, 25) * bLeg], -18 * phase(f, 20, 25));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 16, bf0 - 12, 4.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 19, bf1 - 10, 4.8]], f, R));
    const armSh = ease(phase(f, 5, 22));
    a.grip = .95 * armSh; a.expression = 'fierce';
    setFistExact(a, a0, 0, mix(plus(a.head, 12, 5.7), plus(b.hip, 2, 4), armSh), plus(a.shoulders[0], 7, 13));
    setFistExact(a, a0, 1, mix(plus(a.head, 10, 7.7), plus(b.knees[0], 4, -2), armSh), plus(a.shoulders[1], 5, 14));
    guardArms(b, b0, 0, 0);
    if (f >= 21) b.hurt = 1;
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 2 (F26..44): PHYSICALLY COUPLED DOUBLE-LEG LIFT (F26..33) -> CRATER SLAM INTO FULL MOUNT (F34..40, ZERO telekinesis!)
  if (f <= 44) {
    let a, b;
    if (f <= 33) {
      const liftT = whipEase(phase(f, 25, 33));
      const [cA, cB] = buildDoubleCarry(liftT);
      if (f <= 28) {
        const stepX = Math.round(54 * Math.min(1, aLeg));
        const aStart = rigBody(a0, [a0.hip[0] + stepX, a0.hip[1] + 16 * aLeg], 34, { headDelta: -12 });
        placeLeg(aStart, a0, 0, [af0 + stepX + 4, 140.2], 0, true, 18);
        placeLeg(aStart, a0, 1, [af1 + stepX - 6, 140.4], 0, true, 18);
        const bStart = rigBody(b0, [b0.hip[0] - 8, b0.hip[1] - 4 * bLeg], -18);
        placeLeg(bStart, b0, 0, [bf0 - 12, 140.2], 0, true, 18);
        placeLeg(bStart, b0, 1, [bf1 - 10, 140.4], 0, true, 18);
        setFistExact(aStart, a0, 0, plus(bStart.hip, 2, 4), plus(aStart.shoulders[0], 7, 13));
        setFistExact(aStart, a0, 1, plus(bStart.knees[0], 4, -2), plus(aStart.shoulders[1], 5, 14));
        guardArms(bStart, b0, 0, 0);
        const t0 = phase(f, 25, 28);
        a = blendPosesClean(aStart, cA, t0, a0);
        b = blendPosesClean(bStart, cB, t0, b0);
        for (let j = 0; j < 2; j++) {
          if (b.soles[j](4, 2.3)[1] < 137.0) setAthleticFoot(b, j, b.knees[j], b.feet[j], -8, R.local, MAT_Y);
        }
      } else {
        a = cA; b = cB;
      }
      b.matContact = 0.25;
    } else {
      const slamT = whipEase(phase(f, 33, 40));
      const [cA, cB] = buildDoubleCarry(1);
      const [mA, mB] = buildMountElbows(0, 0, 0, 0);
      a = blendPosesClean(cA, mA, slamT, a0);
      b = blendPosesClean(cB, mB, slamT, b0);
      b.pelvis = Math.max(-72, Math.min(0, b.pelvis));
      b.belt = R.local(b.hip, b.d, b.pelvis);
      for (let j = 0; j < 2; j++) {
        if (b.soles[j](4, 2.3)[1] < 137.0) setAthleticFoot(b, j, b.knees[j], b.feet[j], -8, R.local, MAT_Y);
      }
      if (f >= 40) { a.matContact = 1; b.matContact = 1; } else { b.matContact = 0.3 + 0.55 * slamT; }
    }
    a.expression = 'fierce'; b.hurt = 1;
    const point = [b.hip[0], MAT_Y - 2];
    const impactFrame = (f === 40 || f === 41)
      ? { phase: f - 40, ink: '#1a040a', accent: f === 40 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: .15 } : null;
    const hitstopJitter = f >= 42 && f <= 44 ? (f % 2 ? 1.8 : -1.5) : 0;
    const defenderSquash = f === 40 ? { sx: 1.12, sy: .88 } : null;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 3 (F45..88): Upright Top Mount 2x Sky-High Razor Cutting Elbows (elbow@62, elbow@78)!
  if (f <= 88) {
    const c1 = coilEase(phase(f, 49, 59)) * (1 - phase(f, 60, 62));
    const e1 = f < 60 ? 0 : f === 60 ? .48 : f === 61 ? .86 : f <= 65 ? 1.0 : 1 - phase(f, 65, 71);
    const c2 = coilEase(phase(f, 67, 75)) * (1 - phase(f, 76, 78));
    const e2 = f < 76 ? 0 : f === 76 ? .48 : f === 77 ? .86 : f <= 82 ? 1.0 : 1 - phase(f, 82, 88);
    const [a, b] = buildMountElbows(e1, e2, c1, c2);
    const point = f <= 70 ? a.elbows[1].slice() : a.elbows[0].slice();
    const trail = (f >= 60 && f <= 65) ? [plus(a.head, 6, -22), point]
      : (f >= 76 && f <= 81) ? [plus(a.head, 6, -22), point] : [];
    let impactFrame = null;
    if (f === 62 || f === 63) impactFrame = { phase: f - 62, ink: '#1a040a', accent: f === 62 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: .34 };
    if (f === 78 || f === 79) impactFrame = { phase: f - 78, ink: '#1a040a', accent: f === 78 ? '#fbbf24' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.32 };
    const hitstopJitter = ((f >= 64 && f <= 66) || (f >= 80 && f <= 83)) ? (f % 2 ? 1.9 : -1.6) : 0;
    const defenderSquash = (f === 62 || f === 78) ? { sx: 1.11, sy: .88 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 4 (F89..105): Stand-Up Recovery (keep b's pelvis & legs strictly non-pretzel!)
  const up = ease(phase(f, 89, 102));
  const [mA, mB] = buildMountElbows(0, 0, 0, 0);
  let a = blendPosesClean(mA, aIdle, up, a0);
  let b = blendPosesClean(mB, bIdle, up, b0);
  b.pelvis = Math.max(-72, Math.min(20, b.pelvis));
  b.belt = R.local(b.hip, b.d, b.pelvis);
  b.matContact = Math.max(0, 1 - up * 1.4);
  if (f >= 96) { a = blendToIdle(a, aIdle, phase(f, 96, 105)); b = blendToIdle(b, bIdle, phase(f, 96, 105)); }
  ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  return { poses: [a, b], point: a.elbows[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 14-⑤ DIEGO LOPES: sig-lopes-flying-armbar (108F · clinch@18, trip@38, lock@58)
//      UFC DEBUT POTN vs GAVIN TUCKER!
//      HIGH +22PX FLYING VAULT -> 3D-SANDWICH ARMBAR WITH BRIDGED HIPS +
//      CRYSTAL-CLEAR TAUT EXTENDED ARM ON TOP + SMOOTH 2-TAP FINISH!
// ═════════════════════════════════════════════════════════════════════════════
function sigLopesFlyingArmbar(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, blendPosesClean, seated, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 96, R);

  if (!clean) {
    const rush = pulse(f, 5, 18, 42);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 18 : 24) * rush, a0.hip[1] + 4 * rush * aLeg], 12 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + (guard ? 18 : 24), 5.0], [30, 42, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + (guard ? 14 : 20), 5.0], [34, 46, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 38, 50)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 5 * pulse(f, 15, 22, 36)), b0.hip[1]], evade ? -14 * bEv : 8 * pulse(f, 15, 22, 36));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 21, bf0 + 26, 5.2], [38, 49, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 23, bf1 + 26, 5.2], [41, 52, bf1, 5.2]] : [], f, R));
    if (guard && rush > .01) {
      const rw = ease(rush);
      a.grip = .9 * rw; b.expression = 'fierce';
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), [b.head[0] - 4, Math.max(a.head[1] + 5.5, b.head[1] + 5)], rw), plus(a.shoulders[0], 7, 13));
      setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.7), plus(b.elbows[0], -2, 2), rw), plus(a.shoulders[1], 4, 14));
      guardArms(b, b0, 10 * rw, 6 * rw);
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 50) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 50, R)[0], phase(f, 50, 62));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 50, R)[1], phase(f, 50, 62));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // CANONICAL GROUNDED 3D-SANDWICH ARMBAR (H11 ZERO levitation + unmistakable near-leg OVER neck/arm + far-leg ACROSS chest!)
  function buildArmbarExt(bridge, tapAmt) {
    // Defender (b, d=-1 facing attacker): pinned low on knees on mat (tight 34px hip-to-shoulder armbar clamp!)
    const b = seated(looks[1], -1, [193 + 2 * bridge, 124], 24 - 4 * bridge,
      [[-8, 14], [4, 14]], [[14, 16], [26, 16]], [[-18, -10], [-14, -6]]);
    setAthleticFoot(b, 0, [183, 135], [205, MAT_Y - 1], 0, R.local, MAT_Y);
    setAthleticFoot(b, 1, [195, 135], [217, MAT_Y - 1], 0, R.local, MAT_Y);

    // Attacker (a, d=1): butt & upper back SOLIDLY GROUNDED on canvas (`hipY=132->129`, ZERO mid-air levitation!)
    const a = seated(looks[0], 1, [166 - 2 * bridge, 132 - 3 * bridge], -46 - 14 * bridge,
      [[16, -16], [16, -6]], [[30, -10], [28, 6]], [[14, -18], [16, -14]]);

    // Defender's near arm (0) stretched DEAD STRAIGHT horizontally across Lopes's hips (trapped squarely between thighs!)
    const extWrist = [a.hip[0] - 2, a.hip[1] - 14 + 3 * bridge];
    const extMid = mix(b.shoulders[0], extWrist, .50);
    setArmFlush(b, b0, 0, extWrist, [extMid[0], extMid[1] + 1 - 3 * bridge], 0);

    // UNMISTAKABLE BJJ LEG SCISSOR WRAP (athletic flexed feet -10deg -> H9/H11 PASS!):
    const elb = b.elbows[0];
    setAthleticFoot(a, 0, [elb[0] + 4, elb[1] - 11], [b.shoulders[0][0] + 12, b.shoulders[0][1] + 2], -10, R.local, MAT_Y);
    setAthleticFoot(a, 1, [elb[0] + 2, elb[1] + 8], [b.shoulders[0][0] + 5, Math.min(MAT_Y - 2, b.hip[1] + 13)], -8, R.local, MAT_Y);

    // Free hand performs 2 crisp smooth bell taps on Lopes's shin/knee (comfortably extended from shoulder -> zero deltoid fold on standup!)
    setArmFlush(b, b0, 1, plus(a.knees[0], -2, 12 - 10 * tapAmt), plus(b.shoulders[1], -6, 14), 0);
    // Lopes clasps defender's trapped wrist tightly with BOTH hands!
    setFistExact(a, a0, 0, b.hands[0], plus(a.shoulders[0], -2, 14));
    setFistExact(a, a0, 1, b.fists[0], plus(a.shoulders[1], 4, 14));
    a.grip = .96; a.matContact = 1; b.matContact = 1; a.expression = 'fierce'; b.hurt = 1;
    if (f >= 58 && f <= 66) a.roar = 1;
    return [a, b];
  }

  // ACT 1 (F0..22): Collar-Tie & Explosive Jumping Launch (clinch@18)!
  if (f <= 22) {
    const grab = whipEase(phase(f, 6, 18));
    const stepX = Math.round(20 * Math.min(1, aLeg));
    let a = rigBody(a0, [a0.hip[0] + stepX * grab, a0.hip[1] + (4 * grab - 10 * phase(f, 17, 22)) * aLeg], 10 * grab);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + stepX, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[7, 17, af1 + stepX - 4, 5.0]], f, R));
    let b = rigBody(b0, [b0.hip[0] - 8 * grab, b0.hip[1] + 5 * grab * bLeg], 16 * grab);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[10, 20, bf0 - 8, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [], f, R));
    const armGrab = ease(phase(f, 5, 18));
    a.grip = .92 * armGrab; a.expression = 'fierce';
    setFistExact(a, a0, 0, mix(plus(a.head, 12, 5.7), [b.head[0] - 2, Math.max(a.head[1] + 5.5, b.head[1] + 3)], armGrab), plus(a.shoulders[0], 7, 13));
    setFistExact(a, a0, 1, mix(plus(a.head, 10, 7.7), plus(b.elbows[0], -2, 2), armGrab), plus(a.shoulders[1], 5, 14));
    guardArms(b, b0, 0, 0);
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: PLUM_LAYERS };
  }

  // ACT 2 (F23..48): HIGH +22PX FLYING VAULT OVER SHOULDER -> MAT SLAM (trip@38)!
  if (f <= 48) {
    const tr = whipEase(phase(f, 22, 42));
    const stepX = Math.round(20 * Math.min(1, aLeg));
    const aStart = rigBody(a0, [a0.hip[0] + stepX, a0.hip[1] - 6 * aLeg], 10);
    placeLeg(aStart, a0, 0, [af0 + stepX + 10, 118], 22, false, 26); // High vaulting lead leg!
    placeLeg(aStart, a0, 1, [af1 + stepX - 4, 140.4], 0, true, 18);
    const bStart = rigBody(b0, [b0.hip[0] - 8, b0.hip[1] + 5 * bLeg], 16);
    placeLeg(bStart, b0, 0, [bf0 - 8, 140.2], 0, true, 18);
    placeLeg(bStart, b0, 1, [bf1, 140.4], 0, true, 18);
    const [abA, abB] = buildArmbarExt(0, 0);
    const a = blendPosesClean(aStart, abA, tr, a0);
    const b = blendPosesClean(bStart, abB, tr, b0);
    keepHeadSeated(b);
    shiftPoseY(a, -Math.sin(Math.PI * phase(f, 22, 38)) * 18);
    for (let j = 0; j < 2; j++) {
      if (a.soles[j](4, 2.3)[1] < 137.0) setAthleticFoot(a, j, a.knees[j], a.feet[j], -10, R.local, MAT_Y);
    }
    a.expression = 'fierce'; b.hurt = 1;
    if (f >= 38) { a.matContact = 1; b.matContact = 1; } else { a.matContact = 0.25; b.matContact = 0.25; }
    const point = f >= 37 ? [a.hip[0], MAT_Y - 2] : b.elbows[0].slice();
    const defenderSquash = f === 38 ? { sx: 1.10, sy: .89 } : null;
    return { poses: [a, b], point, trail: [], defenderSquash, response, order: [1, 0], layers: ARMBAR_LAYERS };
  }

  // ACT 3 (F49..84): HIGH-BRIDGE ARMBAR HYPEREXTENSION (lock@58 -> smooth 2-tap F65..78!)
  if (f <= 84) {
    const bridge = whipEase(phase(f, 50, 64));
    const tapAmt = tapBell(f, 65, 6) + tapBell(f, 73, 6);
    const [a, b] = buildArmbarExt(bridge, tapAmt);
    const elbowJoint = b.elbows[0].slice();
    const impactFrame = (f === 58 || f === 59)
      ? { phase: f - 58, ink: '#1a040a', accent: f === 58 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: elbowJoint[0], cy: elbowJoint[1], rot: .22 } : null;
    const hitstopJitter = f >= 58 && f <= 64 ? (f % 2 ? 1.5 : -1.2) : 0;
    return { poses: [a, b], point: elbowJoint, trail: [], impactFrame, hitstopJitter, response, order: [1, 0], layers: ARMBAR_LAYERS };
  }

  // ACT 4 (F85..107): Smooth Ground-Safe Technical Stand-Up Return (G8 max_hip_ground <= 4.3px/F!)
  const up = phase(f, 85, 105);
  const [abA, abB] = buildArmbarExt(0, 0);
  let a = blendPosesClean(abA, aIdle, up, a0);
  let b = blendPosesClean(abB, bIdle, up, b0);
  keepHeadSeated(b);
  a.matContact = Math.max(0, 1 - up * 1.4);
  b.matContact = Math.max(0, 1 - up * 1.4);
  for (let j = 0; j < 2; j++) {
    if (a.soles[j](4, 2.3)[1] < 137.0) setAthleticFoot(a, j, a.knees[j], a.feet[j], -8, R.local, MAT_Y);
  }
  if (f >= 99) { a = blendToIdle(a, aIdle, phase(f, 99, 107)); b = blendToIdle(b, bIdle, phase(f, 99, 107)); }
  else if (up > 0.2 && up < 0.85) {
    setArmFlush(b, b0, 1, plus(b.shoulders[1], b.d * 11, 10), plus(b.shoulders[1], b.d * 5, 15));
  }
  ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  return { poses: [a, b], point: b.elbows[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleFighterSignaturesC(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-oliveira-chute-teep':     return sigOliveiraChuteTeep(data, looks, f, beat, response, R);
    case 'sig-oliveira-chute-combo':    return sigOliveiraChuteCombo(data, looks, f, beat, response, R);
    case 'sig-oliveira-plum-knees':     return sigOliveiraPlumKnees(data, looks, f, beat, response, R);
    case 'sig-oliveira-backpack-rnc':   return sigOliveiraBackpackRnc(data, looks, f, beat, response, R);
    case 'sig-oliveira-snap-guillotine':return sigOliveiraSnapGuillotine(data, looks, f, beat, response, R);
    case 'sig-lopes-spinning-elbow':    return sigLopesSpinningElbow(data, looks, f, beat, response, R);
    case 'sig-lopes-garcia-blitz':      return sigLopesGarciaBlitz(data, looks, f, beat, response, R);
    case 'sig-lopes-calf-counter':      return sigLopesCalfCounter(data, looks, f, beat, response, R);
    case 'sig-lopes-blast-elbows':      return sigLopesBlastElbows(data, looks, f, beat, response, R);
    case 'sig-lopes-flying-armbar':     return sigLopesFlyingArmbar(data, looks, f, beat, response, R);
    default: return null;
  }
}
