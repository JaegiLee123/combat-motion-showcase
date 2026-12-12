// fighter-signatures-b.js — Bespoke 0.01% Signature Animations for Fighters 7–12 (12 Moves)
//   7.  Shohei Ohtani      : sig-ohtani-barrel-swing (96F), sig-ohtani-102mph-drive (94F)
//   8.  Kang Ho-dong       : sig-kang-deulbaejigi (104F), sig-kang-japchigi (96F)
//   9.  Eddie Hall         : sig-eddie-500kg-slam (106F), sig-eddie-beast-overhand (94F)
//   10. Shaquille O'Neal   : sig-shaq-black-tornado (98F), sig-shaq-shatter-dunk (102F)
//   11. Choi Hong-man      : sig-choi-skyscraper-knee (98F), sig-choi-goliath-hammer (96F)
//   12. Silverback Gorilla : sig-silverback-chest-charge (102F), sig-silverback-cross-hammer (96F)
//
// Strictly follows MYTHIC_RIG invariants, Ohtani 6-layer twoHandBat depth, & Silverback G14a alternating hammer!

import { dashFoot, applySigPunch, applySigElbow, snapHead, getIdleEnds } from './fighter-signatures-a.js?v=20261212_181123_codex';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261212_181123_codex';

const whipEase = t => { t = Math.max(0, Math.min(1, t)); return 1 - (1 - t) ** 3.4; };
const coilEase = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) * (.45 + .55 * t); };
function settleSpring(f, landF, amp = 3.8) {
  const dt = f - landF;
  if (dt < 0 || dt > 9) return 0;
  return amp * Math.sin(dt * Math.PI / 3.4) * Math.exp(-dt * .44);
}

// ═════════════════════════════════════════════════════════════════════════════
// 13. SHOHEI OHTANI ①: sig-ohtani-barrel-swing (96F · hook@38 [119mph Two-Hand Bat!])
//     Biomechanics: MLB high leg-kick load -> front foot plant brace -> +3F Hip-Shoulder
//     Separation -> authentic 6-layer twoHandBat barrel blast -> high follow-through!
// ═════════════════════════════════════════════════════════════════════════════
function sigOhtaniBarrelSwing(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, clamp, local } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  // Defender: blasted far backward by 119mph exit-velocity barrel swing at F38!
  const hitB = clean ? (f < 38 ? 0 : f === 38 ? 1.0 : f === 39 ? .95 : pulse(f, 37, 43, 74)) : 0;
  const bEv = evade ? phase(f, 26, 36) * (1 - phase(f, 68, 84)) : 0;
  const bX = b0.hip[0] + (clean ? (32 * whipEase(phase(f, 39, 56)) * (1 - ease(phase(f, 70, 84)))) : evade ? 30 * bEv : 12 * pulse(f, 37, 42, 62));
  const bY = b0.hip[1] + (clean ? (-10 * pulse(f, 38, 43, 52) + 6 * pulse(f, 52, 60, 72)) * bLeg : guard ? 6 * pulse(f, 37, 42, 62) * bLeg : 0);
  const bLean = clean ? -38 * hitB : evade ? -16 * bEv : 12 * pulse(f, 37, 42, 62);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -52 * hitB : 0 });
  if (clean && hitB > .45) snapHead(b, 8 * hitB, -4 * hitB);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[39, 50, bf0 + 32, 5.2], [70, 83, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[41, 52, bf1 + 32, 5.2], [73, 86, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 35, bf0 + 30, 5.2], [68, 81, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 37, bf1 + 30, 5.2], [71, 84, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[37, 45, bf0 + 12, 5.0], [60, 72, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[39, 47, bf1 + 12, 5.0], [63, 75, bf1, 5.0]], f, R));
  }

  if (guard && f >= 34 && f <= 62) { guardArms(b, b0, 11, 6); b.expression = 'fierce'; }
  else if (clean && f >= 38 && f <= 72) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -8), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 14, -6), plus(b.shoulders[1], 8, 12));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker (Ohtani): F6..22 MLB Leg Kick Load -> F26 Plant Brace -> F28..42 +3F Hip-Shoulder Separation Two-Handed Barrel Swing!
  const stepIn = Math.round(16 * Math.min(1, aLeg));
  const legKick = pulse(f, 6, 17, 26);
  const stride = whipEase(phase(f, 18, 28));
  const hipWhip = whipEase(phase(f, 29, 36)) * (1 - ease(phase(f, 56, 78)));
  const chestWhip = whipEase(phase(f, 32, 39)) * (1 - ease(phase(f, 56, 78))); // +3F lag = authentic Hip-Shoulder Separation!
  const ret = ease(phase(f, 68, 84));
  const aX = a0.hip[0] + (-5 * legKick + stepIn * stride) * (1 - ret);
  const aY = a0.hip[1] + (2 * legKick + 5.5 * stride * (1 - ret) + settleSpring(f, 27, 2.0)) * aLeg;
  const aLean = -12 * legKick + 14 * chestWhip;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .4 });
  if (hipWhip > .02) {
    a.hipYaw = -.58 * hipWhip;
    a.chestYaw = -.42 * chestWhip;
    a.supportYaw = .55 * hipWhip;
  }

  // Front leg (j=0) lifts cleanly in MLB leg kick load (F8..25) then plants rigidly at F26!
  if (f >= 7 && f <= 25) {
    placeLeg(a, a0, 1, [af1, 140.4], 0, true, 18);
    const liftH = 16 * legKick;
    placeLeg(a, a0, 0, [lerp(af0, af0 + stepIn + 3, phase(f, 16, 25)), 140.2 - liftH], 14 * legKick, false, 24);
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0 + (f > 25 ? stepIn + 3 : 0), [[68, 81, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[34, 43, af1 + Math.round(stepIn * .55), 5.0], [72, 85, af1, 5.0]], f, R));
  }

  // Authentic 6-layer MLB Two-Handed Bat Grip & Swing Arc (`fighter-pixels.js:530-550`)!
  const swingP = whipEase(phase(f, 33, 41));
  const followP = ease(phase(f, 41, 56));
  const recP = ease(phase(f, 62, 82));
  const gripCoil = plus(a.shoulders[0], -8, -8);
  const gripHit = clean ? plus(b.head, -14, 4) : plus(a.shoulders[0], 20, -2);
  const gripFollow = plus(a.shoulders[0], 6, -12);
  let gripPos;
  if (f <= 32) gripPos = mix(plus(a.shoulders[0], -4, -6), gripCoil, coilEase(phase(f, 4, 28)));
  else if (f <= 41) gripPos = mix(gripCoil, gripHit, swingP);
  else if (f <= 62) gripPos = mix(gripHit, gripFollow, followP);
  else gripPos = mix(gripFollow, plus(a.shoulders[0], 2, -5), recP);

  // Solve BOTH hands FIRST, then lock batOrigin directly onto solved hand[0] -> 0.00px bat detachment on EVERY frame!
  setFistExact(a, a0, 0, gripPos, plus(a.shoulders[0], 2, 12));
  const lockedGrip = local(a.hands[0], a.d, a.fistAngles[0])(2, 0);
  setFistExact(a, a0, 1, plus(a.hands[0], -2, 2), plus(a.shoulders[1], 4, 14));

  a.twoHandBat = true;
  a.battingStance = f <= 34;
  a.batSwingPhase = f <= 32 ? 0 : f <= 44 ? clamp((f - 32) / 10, 0, 1) : 1 - recP;
  a.batOrigin = lockedGrip.slice();
  if (f <= 32) a.batAngle = lerp(-128, -148, coilEase(phase(f, 4, 28)));
  else if (f <= 40) a.batAngle = lerp(-148, -12, whipEase(phase(f, 32, 39)));
  else if (f <= 62) a.batAngle = lerp(-12, -138, followP); // High MLB over-shoulder follow-through (never drops below waist!)
  else a.batAngle = lerp(-138, -124, recP);
  a.batScale = f === 38 ? [1.14, 1.18] : f === 39 ? [1.08, 1.10] : [1, 1];

  if (f >= 32 && f <= 48) { a.expression = 'fierce'; if (f >= 37 && f <= 41) a.roar = 1; }
  if (f >= 85) {
    a.twoHandBat = false;
    a = blendToIdle(a, aIdle, phase(f, 85, 95));
    b = blendToIdle(b, bIdle, phase(f, 85, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const radA = a.batAngle * Math.PI / 180;
  const barrelTip = [lockedGrip[0] + Math.cos(radA) * 36, lockedGrip[1] + Math.sin(radA) * 36];
  const point = f >= 35 && f <= 44 ? barrelTip : a.fists[0].slice();
  const trail = f >= 34 && f <= 42 ? [plus(a.head, -18, -22), plus(a.head, 12, -20), barrelTip] : [];
  const impactFrame = clean && (f === 38 || f === 39)
    ? { phase: f - 38, ink: '#081229', accent: f === 38 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.22 }
    : null;
  const hitstopJitter = clean && f >= 40 && f <= 43 ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && f === 38 ? { sx: .88, sy: 1.12 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 14. SHOHEI OHTANI ②: sig-ohtani-102mph-drive (94F · straight@38 [102mph Pitching Drive])
//     Biomechanics: Bat cleanly stowed (batHidden=true) -> Pitcher high-leg balance point ->
//     explosive forward stride & rigid front-leg block -> 102mph overhead whip linear drive!
// ═════════════════════════════════════════════════════════════════════════════
function sigOhtani102mphDrive(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 83, R);

  const hitP = clean ? (f < 38 ? 0 : f === 38 ? 1.0 : f === 39 ? .95 : pulse(f, 37, 43, 72)) : 0;
  const bEv = evade ? phase(f, 26, 36) * (1 - phase(f, 66, 82)) : 0;
  const bX = b0.hip[0] + (clean ? (28 * whipEase(phase(f, 39, 54)) * (1 - ease(phase(f, 68, 82)))) : evade ? 28 * bEv : 10 * pulse(f, 37, 42, 60));
  const bY = b0.hip[1] + (clean ? (6 * pulse(f, 40, 48, 66)) * bLeg : guard ? 5 * pulse(f, 37, 42, 60) * bLeg : 0);
  const bLean = clean ? -36 * hitP : evade ? -16 * bEv : 10 * pulse(f, 37, 42, 60);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -52 * hitP : 0 });
  if (clean && hitP > .45) snapHead(b, 8 * hitP, -2 * hitP);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[39, 49, bf0 + 28, 5.2], [68, 81, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[41, 51, bf1 + 28, 5.2], [71, 84, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 35, bf0 + 28, 5.2], [66, 79, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 37, bf1 + 28, 5.2], [69, 82, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[37, 44, bf0 + 10, 5.0], [58, 70, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[39, 46, bf1 + 10, 5.0], [61, 73, bf1, 5.0]], f, R));
  }

  if (guard && f >= 34 && f <= 60) { guardArms(b, b0, 10, 6); b.expression = 'fierce'; }
  else if (clean && f >= 38 && f <= 70) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -6), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 13, -4), plus(b.shoulders[1], 7, 13));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: High-leg pitcher windup (F6..22) -> explosive stride & rigid front-leg block (F23..33) -> 102mph whip drive (F38)!
  const strideDist = Math.round(24 * Math.min(1, aLeg));
  const liftLeg = pulse(f, 6, 16, 26);
  const stride = whipEase(phase(f, 20, 31));
  const drive = whipEase(phase(f, 35, 39)) * (1 - ease(phase(f, 52, 70)));
  const ret = ease(phase(f, 68, 82));
  const aX = a0.hip[0] + (-6 * liftLeg + strideDist * stride) * (1 - ret) + 4 * drive;
  const aY = a0.hip[1] + (7.5 * stride * (1 - ret) + 3 * drive + settleSpring(f, 31, 2.2)) * aLeg;
  const aLean = -14 * liftLeg + 24 * drive;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .4 });
  a.batHidden = true; // Clean pitcher delivery without bat glued to hand!

  if (f >= 6 && f <= 26) {
    placeLeg(a, a0, 1, [af1, 140.4], 0, true, 18);
    placeLeg(a, a0, 0, [lerp(af0, af0 + strideDist + 4, phase(f, 18, 26)), 140.2 - 20 * liftLeg], 18 * liftLeg, false, 26);
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0 + (f > 26 ? strideDist + 4 : 0), [[68, 80, af0, 5.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[34, 44, af1 + Math.round(strideDist * .45), 5.0], [72, 84, af1, 5.2]], f, R));
  }

  // Pitcher lead glove-arm pulls forcefully into chest while rear throwing arm whips from deep behind head at 102mph!
  const pullGlove = whipEase(phase(f, 30, 39)) * (1 - phase(f, 54, 72));
  setArmFlush(a, a0, 0, mix(plus(a.head, 16, -2), plus(a.hip, -2, -14), pullGlove), plus(a.shoulders[0], -2, 14));
  const windRear = plus(a.head, -16, -16);
  const pitchTarg = clean ? plus(b.head, 6, -2) : guard ? plus(b.fists[0], -2, -2) : plus(a.head, 32, -2);
  if (f <= 34) {
    setArmFlush(a, a0, 1, mix(plus(a.head, 8, 2), windRear, coilEase(phase(f, 8, 32))), plus(a.shoulders[1], -10, -4));
  } else if (f <= 64) {
    const pSnap = f === 35 ? .42 : f === 36 ? .74 : f === 37 ? .92 : f <= 43 ? 1.0 : 1 - phase(f, 43, 64);
    applySigPunch(a, a0, 1, mix(windRear, pitchTarg, whipEase(pSnap)), plus(a.shoulders[1], 8, -10), {
      stretch: clean ? (f === 38 ? .30 : f === 39 ? .15 : 0) : 0,
      gloveLen: clean ? (f === 38 ? 1.56 : f === 39 ? 1.32 : 1) : 1,
      gloveWid: clean ? (f === 38 ? 1.34 : f === 39 ? 1.18 : 1) : 1,
      drive: 1, sakuga: clean && (f === 38 || f === 39),
    }, R);
  } else guardArms(a, a0, 0, 0);

  if (f >= 30 && f <= 48) { a.expression = 'fierce'; if (f >= 37 && f <= 41) a.roar = 1; }
  if (f >= 83) {
    a = blendToIdle(a, aIdle, phase(f, 83, 93));
    b = blendToIdle(b, bIdle, phase(f, 83, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[1].slice();
  const trail = f >= 35 && f <= 42 ? [windRear, plus(a.head, 10, -14), a.fists[1].slice()] : [];
  const impactFrame = clean && (f === 38 || f === 39)
    ? { phase: f - 38, ink: '#081229', accent: f === 38 ? '#38bdf8' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .16 }
    : null;
  const hitstopJitter = clean && f >= 40 && f <= 43 ? (f % 2 ? 1.9 : -1.6) : 0;
  const defenderSquash = clean && f === 38 ? { sx: .89, sy: 1.10 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 15. KANG HO-DONG ①: sig-kang-deulbaejigi (104F · clinch@20, lift@44, slam@60)
//     Biomechanics: Classic Korean Ssireum Deulbaejigi! Low waist/satba lock ->
//     130kg explosive quad/hip vertical sky-hoist (zero floor friction!) -> rotational crash slam!
// ═════════════════════════════════════════════════════════════════════════════
function sigKangDeulbaejigi(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, beltDownAxis, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 93, R);

  if (!clean) {
    const rush = pulse(f, 4, 20, 44);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 18 : 25) * rush, a0.hip[1] + 7 * rush * aLeg], 18 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + (guard ? 18 : 25), 5.0], [32, 44, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + (guard ? 14 : 20), 5.0], [36, 48, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 38, 50)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 5 * pulse(f, 16, 22, 38)), b0.hip[1] + (guard ? 7 * pulse(f, 16, 22, 38) * bLeg : 0)], evade ? -12 * bEv : 12 * pulse(f, 16, 22, 38));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 21, bf0 + 26, 5.2], [38, 49, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 23, bf1 + 26, 5.2], [41, 52, bf1, 5.2]] : [], f, R));
    if (guard && rush > .1) {
      a.grip = .9 * rush; b.expression = 'fierce';
      setArmFlush(a, a0, 0, plus(b.hip, -4, 0), plus(a.shoulders[0], 6, 14));
      setArmFlush(a, a0, 1, plus(b.hip, 2, 2), plus(a.shoulders[1], 2, 14));
      setArmFlush(b, b0, 0, plus(a.shoulders[0], 2, -2), plus(b.shoulders[0], -5, 12));
      setArmFlush(b, b0, 1, plus(a.head, 4, 0), plus(b.shoulders[1], -3, 12));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 50) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 50, R)[0], phase(f, 50, 62));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 50, R)[1], phase(f, 50, 62));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Clean Deulbaejigi: F4..20 satba waist lock -> F20..30 deep squat -> F31..46 explosive vertical sky hoist -> F48..60 rotational mat slam!
  const stepA = Math.round(22 * Math.min(1, aLeg));
  const lockX = a0.hip[0] + stepA;
  const quiv = f >= 25 && f <= 30 ? (f % 2 ? .9 : -.9) : 0;
  let aX, aY, aLean, bX, bY, bLean, bFull = false;
  if (f <= 30) {
    const sq = coilEase(phase(f, 18, 30));
    aX = lerp(a0.hip[0], lockX, whipEase(phase(f, 3, 18))) + quiv * .35;
    aY = a0.hip[1] + 9.2 * sq * aLeg;
    aLean = 18 * sq;
    bX = b0.hip[0]; bY = b0.hip[1] + 4 * sq * bLeg; bLean = 10 * sq;
  } else if (f <= 48) {
    // Vertical sky-hoist lifting defender's CoG completely off the floor!
    const ht = whipEase(phase(f, 31, 44));
    aX = lockX + 2 * ht;
    aY = lerp(a0.hip[1] + 9.2 * aLeg, a0.hip[1] - 4 * aLeg, ht);
    aLean = lerp(18, -22, ht);
    bX = lerp(b0.hip[0], lockX + 20, ht);
    bY = lerp(b0.hip[1] + 4 * bLeg, 56, ht);
    bLean = lerp(10, -48, ht);
    bFull = f >= 34;
  } else if (f <= 68) {
    const sl = phase(f, 48, 60) ** 1.35;
    const bnc = pulse(f, 61, 63.5, 67) * 5.5;
    aX = lerp(lockX + 2, lockX + 10, sl);
    aY = lerp(a0.hip[1] - 4 * aLeg, a0.hip[1] + 9.5 * aLeg, sl) + settleSpring(f, 61, 3.0) * aLeg;
    aLean = lerp(-22, 26, sl);
    bX = lerp(lockX + 20, 194, sl);
    bY = f <= 60 ? lerp(56, 132, sl) : 132 - bnc;
    bLean = f <= 60 ? lerp(-48, -68, sl) : -68;
    bFull = true;
  } else {
    const rec = ease(phase(f, 74, 92));
    aX = lerp(lockX + 10, a0.hip[0], rec); aY = lerp(a0.hip[1] + 9.5 * aLeg, a0.hip[1], rec); aLean = lerp(26, 0, rec);
    bX = lerp(194, b0.hip[0], rec); bY = lerp(132, b0.hip[1], rec); bLean = lerp(-68, 0, rec);
    bFull = f <= 84;
  }
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: bFull, headDelta: f >= 60 && f <= 74 ? -12 : 0 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + stepA + 4, 5.0], [48, 58, af0 + stepA + 12, 5.0], [74, 88, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + stepA - 4, 5.0], [78, 92, af1, 5.0]], f, R));

  if (f <= 30) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [], f, R));
  } else if (f <= 59) {
    const { ux, uy } = beltDownAxis(b);
    placeLeg(b, b0, 0, [b.roots[0][0] + ux * 20, Math.min(136, b.roots[0][1] + uy * 20)], 22, false, 26);
    placeLeg(b, b0, 1, [b.roots[1][0] + ux * 22, Math.min(137, b.roots[1][1] + uy * 22)], 26, false, 28);
  } else if (f <= 74) {
    b.matContact = 1;
    placeLeg(b, b0, 0, [b.hip[0] - 20 * bLeg, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [b.hip[0] - 30 * bLeg, 140.4], 0, true, 18);
  } else {
    b.matContact = Math.max(0, 1 - phase(f, 74, 84));
    const u = ease(phase(f, 74, 90));
    placeLeg(b, b0, 0, [lerp(194 - 20 * bLeg, bf0, u), 140.2 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
    placeLeg(b, b0, 1, [lerp(194 - 30 * bLeg, bf1, u), 140.4 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
  }

  if (f >= 16 && f <= 66) {
    const lk = phase(f, 16, 22) * (1 - phase(f, 62, 66));
    a.grip = .96 * lk;
    setFistExact(a, a0, 0, mix(plus(a.head, 10, 4), plus(b.hip, -3, 1), lk), plus(a.shoulders[0], 6, 14));
    setFistExact(a, a0, 1, mix(plus(a.head, 8, 6), plus(b.hip, 4, 3), lk), plus(a.shoulders[1], 2, 14));
  } else guardArms(a, a0, 0, 0);

  if (f >= 32 && f <= 78) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -6), plus(b.shoulders[0], -5, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 12, -4), plus(b.shoulders[1], 6, 12));
    if (f >= 58) b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  if (f >= 28 && f <= 66) { a.expression = 'fierce'; if (f >= 38 && f <= 46) a.roar = 1; }
  if (f >= 93) {
    a = blendToIdle(a, aIdle, phase(f, 93, 103));
    b = blendToIdle(b, bIdle, phase(f, 93, 103));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const layers = f >= 18 && f <= 64 ? [[0, 1 | 2 | 4 | 8], [1, 63], [0, 16 | 32]] : [[1, 63], [0, 63]];
  const point = beat.kind === 'slam' ? [b.hip[0], MAT_Y - 2] : b.hip.slice();
  const trail = beat.kind === 'slam' && f >= 48 && f <= 62 ? [[lockX + 20, 56], [lerp(lockX + 20, 194, .45), 76], [lerp(lockX + 20, 194, .8), 108], b.hip.slice()] : [];
  const impactFrame = f === 60 || f === 61
    ? { phase: f - 60, ink: '#0c0814', accent: f === 60 ? '#2563eb' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: .22 }
    : null;
  const hitstopJitter = f >= 62 && f <= 65 ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = f === 60 ? { sx: 1.12, sy: .88 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// 16. KANG HO-DONG ②: sig-kang-japchigi (96F · clinch@18, slam@46 [Japchigi Fulcrum Whip])
//     Biomechanics: Ssireum Japchigi! Push-pull bait draws opponent's balance forward ->
//     180° rotational torso-fulcrum whip flinging opponent face-down into the mat!
// ═════════════════════════════════════════════════════════════════════════════
function sigKangJapchigi(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, beltDownAxis, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  if (!clean) {
    const rush = pulse(f, 4, 18, 42);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 16 : 24) * rush, a0.hip[1] + 5 * rush * aLeg], 14 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 13, af0 + (guard ? 16 : 24), 5.0], [30, 42, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[7, 17, af1 + (guard ? 12 : 18), 5.0], [34, 46, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 10, 20) * (1 - phase(f, 36, 48)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 5 * pulse(f, 15, 20, 36)), b0.hip[1]], evade ? -12 * bEv : 10 * pulse(f, 15, 20, 36));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[10, 19, bf0 + 26, 5.2], [36, 47, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[12, 21, bf1 + 26, 5.2], [39, 50, bf1, 5.2]] : [], f, R));
    if (guard && rush > .1) {
      a.grip = .9 * rush; b.expression = 'fierce';
      setArmFlush(a, a0, 0, plus(b.shoulders[0], -2, 4), plus(a.shoulders[0], 6, 12));
      setArmFlush(a, a0, 1, plus(b.hip, 2, -2), plus(a.shoulders[1], 2, 14));
      setArmFlush(b, b0, 0, plus(a.shoulders[0], 2, -2), plus(b.shoulders[0], -5, 12));
      setArmFlush(b, b0, 1, plus(a.head, 4, 0), plus(b.shoulders[1], -3, 12));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 48) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 48, R)[0], phase(f, 48, 60));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 48, R)[1], phase(f, 48, 60));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Clean Japchigi: F4..18 clinch -> F18..30 bait push -> F31..46 lightning rotational fulcrum whip slamming opponent face-down!
  const stepA = Math.round(20 * Math.min(1, aLeg));
  const lockX = a0.hip[0] + stepA;
  const whip = whipEase(phase(f, 30, 46));
  const rec = ease(phase(f, 66, 84));
  let aX, aY, aLean, bX, bY, bLean, bFull = false;
  if (f <= 30) {
    const tug = pulse(f, 18, 25, 30);
    aX = lerp(a0.hip[0], lockX, whipEase(phase(f, 3, 16))) - 4 * tug;
    aY = a0.hip[1] + 5 * tug * aLeg;
    aLean = 12 * phase(f, 3, 16) - 8 * tug;
    bX = b0.hip[0] - 8 * phase(f, 18, 30); // Drawn forward off-balance!
    bY = b0.hip[1] + 3 * tug * bLeg;
    bLean = 22 * phase(f, 18, 30);
  } else if (f <= 64) {
    const bnc = pulse(f, 47, 49.5, 53) * 5.0;
    const apex = Math.sin(Math.PI * phase(f, 30, 46));
    aX = lerp(lockX, lockX + 8, whip);
    aY = a0.hip[1] + (8.5 * whip + settleSpring(f, 47, 2.5)) * aLeg;
    aLean = lerp(-6, 32, whip);
    bX = f <= 46 ? lerp(b0.hip[0] - 8, 192, whip) : 192;
    bY = f <= 46 ? lerp(b0.hip[1], 132, phase(f, 35, 46)) - 26 * apex : 132 - bnc;
    bLean = f <= 46 ? lerp(22, 70, whip) : 70; // Whipped face-down onto mat!
    bFull = f >= 34;
  } else {
    aX = lerp(lockX + 8, a0.hip[0], rec); aY = lerp(a0.hip[1] + 8.5 * aLeg, a0.hip[1], rec); aLean = lerp(32, 0, rec);
    bX = lerp(192, b0.hip[0], rec); bY = lerp(132, b0.hip[1], rec); bLean = lerp(70, 0, rec);
    bFull = f <= 76;
  }
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: bFull, headDelta: f >= 46 && f <= 66 ? 14 : 0 });
  if (f >= 30 && f <= 56) {
    const twist = pulse(f, 30, 42, 56);
    a.chestYaw = -.82 * twist; a.hipYaw = -.65 * twist;
  }

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + stepA + 3, 5.0], [32, 43, af0 + stepA + 10, 5.0], [66, 80, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 18, af1 + stepA - 4, 5.0], [70, 84, af1, 5.0]], f, R));

  if (f <= 30) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 28, bf0 - 8, 4.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 30, bf1 - 6, 4.8]], f, R));
  } else if (f <= 45) {
    const { ux, uy } = beltDownAxis(b);
    placeLeg(b, b0, 0, [b.roots[0][0] + ux * 20, Math.min(136, b.roots[0][1] + uy * 20)], 20, false, 26);
    placeLeg(b, b0, 1, [b.roots[1][0] + ux * 22, Math.min(137, b.roots[1][1] + uy * 22)], 24, false, 28);
  } else if (f <= 66) {
    b.matContact = 1;
    placeLeg(b, b0, 0, [b.hip[0] + 20 * bLeg, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [b.hip[0] + 30 * bLeg, 140.4], 0, true, 18);
  } else {
    b.matContact = Math.max(0, 1 - phase(f, 66, 76));
    const u = ease(phase(f, 66, 82));
    placeLeg(b, b0, 0, [lerp(192 + 20 * bLeg, bf0, u), 140.2 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
    placeLeg(b, b0, 1, [lerp(192 + 30 * bLeg, bf1, u), 140.4 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
  }

  if (f >= 15 && f <= 54) {
    const lk = phase(f, 15, 20) * (1 - phase(f, 48, 54));
    a.grip = .95 * lk;
    setFistExact(a, a0, 0, mix(plus(a.head, 10, 4), plus(b.shoulders[0], -2, 2), lk), plus(a.shoulders[0], 6, 12));
    setFistExact(a, a0, 1, mix(plus(a.head, 8, 6), plus(b.hip, 2, -2), lk), plus(a.shoulders[1], 2, 14));
  } else guardArms(a, a0, 0, 0);

  if (f >= 32 && f <= 70) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -10, -4), plus(b.shoulders[0], -4, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 10, -2), plus(b.shoulders[1], 5, 12));
    if (f >= 46) b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  if (f >= 28 && f <= 54) { a.expression = 'fierce'; if (f >= 40 && f <= 47) a.roar = 1; }
  if (f >= 85) {
    a = blendToIdle(a, aIdle, phase(f, 85, 95));
    b = blendToIdle(b, bIdle, phase(f, 85, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const layers = f >= 16 && f <= 52 ? [[0, 1 | 2 | 4 | 8], [1, 63], [0, 16 | 32]] : [[1, 63], [0, 63]];
  const point = beat.kind === 'slam' ? [b.hip[0], MAT_Y - 2] : b.shoulders[0].slice();
  const trail = beat.kind === 'slam' && f >= 34 && f <= 48 ? [[b0.hip[0] - 8, 76], [lerp(b0.hip[0], 192, .5), 68], [lerp(b0.hip[0], 192, .85), 104], b.hip.slice()] : [];
  const impactFrame = f === 46 || f === 47
    ? { phase: f - 46, ink: '#0c0814', accent: f === 46 ? '#ef4444' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.20 }
    : null;
  const hitstopJitter = f >= 48 && f <= 51 ? (f % 2 ? 1.9 : -1.6) : 0;
  const defenderSquash = f === 46 ? { sx: 1.11, sy: .89 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// 17. EDDIE HALL ①: sig-eddie-500kg-slam (106F · clinch@20, lift@46, slam@62)
//     Biomechanics: 500kg World-Record Deadlift Deep Squat Lock (muscle tension quiver + roar) ->
//     vertical leg-drive overhead hoist -> dramatic 5F sky apex hold -> crater powerbomb slam!
// ═════════════════════════════════════════════════════════════════════════════
function sigEddie500kgSlam(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, beltDownAxis, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 95, R);

  if (!clean) {
    const rush = pulse(f, 4, 20, 44);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 18 : 24) * rush, a0.hip[1] + 8 * rush * aLeg], 18 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + (guard ? 18 : 24), 5.0], [32, 44, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + (guard ? 14 : 20), 5.0], [36, 48, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 38, 50)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 28 * bEv : 6 * pulse(f, 16, 22, 38)), b0.hip[1]], evade ? -12 * bEv : 12 * pulse(f, 16, 22, 38));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 21, bf0 + 28, 5.2], [38, 49, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 23, bf1 + 28, 5.2], [41, 52, bf1, 5.2]] : [], f, R));
    if (guard && rush > .1) {
      a.grip = .9 * rush; b.expression = 'fierce';
      setArmFlush(a, a0, 0, plus(b.hip, -4, 4), plus(a.shoulders[0], 6, 14));
      setArmFlush(a, a0, 1, plus(b.hip, 2, 6), plus(a.shoulders[1], 2, 14));
      setArmFlush(b, b0, 0, plus(a.shoulders[0], 2, -2), plus(b.shoulders[0], -5, 12));
      setArmFlush(b, b0, 1, plus(a.head, 4, 0), plus(b.shoulders[1], -3, 12));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 50) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 50, R)[0], phase(f, 50, 62));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 50, R)[1], phase(f, 50, 62));
    }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Clean 500kg Powerbomb: F4..20 lock -> F20..32 deep deadlift squat (quiver!) -> F33..46 overhead hoist -> F46..52 APEX HOLD -> F52..62 CRATER SLAM!
  const stepA = Math.round(22 * Math.min(1, aLeg));
  const lockX = a0.hip[0] + stepA;
  const quiv = (f >= 24 && f <= 33) || (f >= 46 && f <= 51) ? (f % 2 ? 1.1 : -1.1) : 0;
  let aX, aY, aLean, bX, bY, bLean, bFull = false;
  if (f <= 32) {
    const sq = coilEase(phase(f, 18, 32));
    aX = lerp(a0.hip[0], lockX, whipEase(phase(f, 3, 18))) + quiv * .4;
    aY = a0.hip[1] + 9.5 * sq * aLeg;
    aLean = 22 * sq;
    bX = b0.hip[0]; bY = b0.hip[1] + 4 * sq * bLeg; bLean = 14 * sq;
  } else if (f <= 52) {
    const ht = whipEase(phase(f, 33, 46));
    aX = lockX + quiv * .35;
    aY = lerp(a0.hip[1] + 9.5 * aLeg, a0.hip[1] - 5 * aLeg, ht);
    aLean = lerp(22, -24, ht);
    bX = lerp(b0.hip[0], lockX + 18, ht);
    bY = lerp(b0.hip[1] + 4 * bLeg, 46, ht) + quiv * .35;
    bLean = lerp(14, -56, ht);
    bFull = f >= 35;
  } else if (f <= 74) {
    const sl = phase(f, 52, 62) ** 1.45;
    const bnc = pulse(f, 63, 66, 71) * 6.0;
    aX = lerp(lockX, lockX + 10, sl);
    aY = lerp(a0.hip[1] - 5 * aLeg, a0.hip[1] + 9.8 * aLeg, sl) + settleSpring(f, 63, 3.2) * aLeg;
    aLean = lerp(-24, 30, sl);
    bX = lerp(lockX + 18, 194, sl);
    bY = f <= 62 ? lerp(46, 132, sl) : 132 - bnc;
    bLean = f <= 62 ? lerp(-56, -68, sl) : -68;
    bFull = true;
  } else {
    const rec = ease(phase(f, 76, 94));
    aX = lerp(lockX + 10, a0.hip[0], rec); aY = lerp(a0.hip[1] + 9.8 * aLeg, a0.hip[1], rec); aLean = lerp(30, 0, rec);
    bX = lerp(194, b0.hip[0], rec); bY = lerp(132, b0.hip[1], rec); bLean = lerp(-68, 0, rec);
    bFull = f <= 86;
  }
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: bFull, headDelta: f >= 62 && f <= 76 ? -12 : 0 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + stepA + 4, 5.0], [52, 60, af0 + stepA + 12, 5.0], [76, 90, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + stepA - 4, 5.0], [80, 94, af1, 5.0]], f, R));

  if (f <= 32) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [], f, R));
  } else if (f <= 61) {
    const { ux, uy } = beltDownAxis(b);
    placeLeg(b, b0, 0, [b.roots[0][0] + ux * 20, Math.min(136, b.roots[0][1] + uy * 20)], 22, false, 26);
    placeLeg(b, b0, 1, [b.roots[1][0] + ux * 22, Math.min(137, b.roots[1][1] + uy * 22)], 26, false, 28);
  } else if (f <= 76) {
    b.matContact = 1;
    placeLeg(b, b0, 0, [b.hip[0] - 20 * bLeg, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [b.hip[0] - 30 * bLeg, 140.4], 0, true, 18);
  } else {
    b.matContact = Math.max(0, 1 - phase(f, 76, 86));
    const u = ease(phase(f, 76, 92));
    placeLeg(b, b0, 0, [lerp(194 - 20 * bLeg, bf0, u), 140.2 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
    placeLeg(b, b0, 1, [lerp(194 - 30 * bLeg, bf1, u), 140.4 - 4.5 * Math.sin(Math.PI * u)], 4 * Math.sin(Math.PI * u), false, 20, true);
  }

  if (f >= 16 && f <= 66) {
    const lk = phase(f, 16, 22) * (1 - phase(f, 62, 66));
    a.grip = .96 * lk;
    setFistExact(a, a0, 0, mix(plus(a.head, 10, 4), plus(b.hip, -3, 2), lk), plus(a.shoulders[0], 6, 14));
    setFistExact(a, a0, 1, mix(plus(a.head, 8, 6), plus(b.hip, 4, 4), lk), plus(a.shoulders[1], 2, 14));
  } else guardArms(a, a0, 0, 0);

  if (f >= 34 && f <= 80) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -8), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 14, -6), plus(b.shoulders[1], 8, 12));
    if (f >= 60) b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  if (f >= 24 && f <= 68) { a.expression = 'fierce'; if (f >= 34 && f <= 54) a.roar = 1; }
  if (f >= 95) {
    a = blendToIdle(a, aIdle, phase(f, 95, 105));
    b = blendToIdle(b, bIdle, phase(f, 95, 105));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const layers = f >= 18 && f <= 64 ? [[0, 1 | 2 | 4 | 8], [1, 63], [0, 16 | 32]] : [[1, 63], [0, 63]];
  const point = beat.kind === 'slam' ? [b.hip[0], MAT_Y - 2] : b.hip.slice();
  const trail = beat.kind === 'slam' && f >= 52 && f <= 64 ? [[lockX + 18, 46], [lerp(lockX + 18, 194, .45), 70], [lerp(lockX + 18, 194, .82), 106], b.hip.slice()] : [];
  const impactFrame = f === 62 || f === 63
    ? { phase: f - 62, ink: '#140508', accent: f === 62 ? '#ef4444' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: .24 }
    : null;
  const hitstopJitter = f >= 64 && f <= 68 ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = f === 62 ? { sx: 1.12, sy: .88 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// 18. EDDIE HALL ②: sig-eddie-beast-overhand (94F · hook@38 [Overhand Right], hook@58 [Left Club])
//     Biomechanics: 165kg Bulldozer Forward Rush -> full-pronation wrecking-ball overhand right ->
//     heavy follow-up lead club hook!
// ═════════════════════════════════════════════════════════════════════════════
function sigEddieBeastOverhand(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 83, R);

  const h1 = clean ? (f < 38 ? 0 : f <= 42 ? 1.0 : pulse(f, 37, 42, 54)) : 0;
  const h2 = clean ? (f < 58 ? 0 : f === 58 ? 1.0 : f === 59 ? .95 : pulse(f, 57, 62, 78)) : 0;
  const bEv = evade ? phase(f, 26, 36) * (1 - phase(f, 70, 83)) : 0;
  const bX = b0.hip[0] + (clean ? (14 * whipEase(phase(f, 39, 48)) + 20 * whipEase(phase(f, 59, 68)) - 34 * ease(phase(f, 71, 83))) : evade ? 28 * bEv : 12 * pulse(f, 38, 56, 72));
  const bY = b0.hip[1] + (clean ? (6 * h1 + 7 * h2) * bLeg : guard ? 6 * pulse(f, 38, 56, 72) * bLeg : 0);
  const bLean = clean ? (-30 * h1 - 36 * h2) : evade ? -15 * bEv : 12 * pulse(f, 38, 56, 72);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-42 * h1 - 52 * h2) : 0 });
  if (clean && h1 > .5) snapHead(b, 7 * h1, 3 * h1);
  if (clean && h2 > .5) snapHead(b, 8 * h2, -2 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[39, 47, bf0 + 14, 5.0], [59, 68, bf0 + 34, 5.2], [71, 82, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[41, 49, bf1 + 14, 5.0], [61, 70, bf1 + 34, 5.2], [74, 85, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 35, bf0 + 28, 5.2], [70, 81, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 37, bf1 + 28, 5.2], [73, 84, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[38, 45, bf0 + 12, 5.0], [64, 76, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[40, 47, bf1 + 12, 5.0], [67, 79, bf1, 5.0]], f, R));
  }

  if (guard && f >= 34 && f <= 70) { guardArms(b, b0, 11, 6); b.expression = 'fierce'; }
  else if (clean && (h1 > .2 || h2 > .2)) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -5), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 13, -3), plus(b.shoulders[1], 7, 13));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker: 165kg Bulldozer 2-step heavy charge -> wrecking-ball overhand right (F38) -> follow-up left club (F58)!
  const rushDist = Math.round(28 * Math.min(1, aLeg));
  const ret = ease(phase(f, 70, 84));
  const ovCoil = coilEase(phase(f, 16, 33)) * (1 - phase(f, 34, 38));
  const ovFire = whipEase(phase(f, 35, 39)) * (1 - phase(f, 44, 54));
  const lFire = whipEase(phase(f, 55, 59)) * (1 - phase(f, 64, 74));
  const aX = a0.hip[0] + (rushDist * whipEase(phase(f, 4, 26)) + 8 * ovFire + 6 * lFire) * (1 - ret);
  const aY = a0.hip[1] + (5.0 * ovCoil + 5.2 * ovFire + 4.5 * lFire) * aLeg;
  const aLean = 10 * whipEase(phase(f, 4, 24)) * (1 - ret) - 8 * ovCoil + 18 * ovFire + 14 * lFire;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 14, af0 + Math.round(rushDist * .55), 5.0], [18, 28, af0 + rushDist + 4, 5.0], [70, 82, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[10, 20, af1 + Math.round(rushDist * .45), 5.0], [23, 33, af1 + rushDist - 2, 5.0], [74, 86, af1, 5.0]], f, R));

  if (f <= 48) {
    const oSnap = f < 36 ? 0 : f === 36 ? .52 : f === 37 ? .88 : f <= 42 ? 1.0 : 1 - phase(f, 42, 48);
    const coilR = plus(a.head, -10, -10), apexR = plus(a.head, 12, -20);
    const oTarg = clean ? plus(b.head, 6, 0) : guard ? plus(b.fists[0], -2, -2) : plus(a.head, 30, 0);
    setArmFlush(a, a0, 0, plus(a.head, 10, 4), plus(a.shoulders[0], 2, 16));
    if (oSnap > .05) {
      const path = f <= 37 ? mix(coilR, apexR, phase(f, 35, 37)) : mix(apexR, oTarg, whipEase(oSnap));
      applySigPunch(a, a0, 1, path, plus(a.shoulders[1], 8, -12), {
        stretch: clean ? (f === 38 ? .28 : f === 39 ? .14 : 0) : 0,
        gloveLen: clean ? (f === 38 ? 1.60 : f === 39 ? 1.34 : 1) : 1,
        gloveWid: clean ? (f === 38 ? 1.40 : f === 39 ? 1.20 : 1) : 1,
        drive: 1, sakuga: clean && (f === 38 || f === 39),
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 10, 3), coilR, ovCoil), plus(a.shoulders[1], -6, 2));
  } else if (f <= 74) {
    const lSnap = f < 56 ? 0 : f === 56 ? .52 : f === 57 ? .88 : f <= 62 ? 1.0 : 1 - phase(f, 62, 74);
    const lTarg = clean ? plus(b.head, 6, -1) : guard ? plus(b.fists[0], -2, -1) : plus(a.head, 28, -2);
    setArmFlush(a, a0, 1, plus(a.head, 10, 3), plus(a.shoulders[1], 2, 16));
    applySigPunch(a, a0, 0, mix(plus(a.shoulders[0], -6, -4), lTarg, whipEase(lSnap)), plus(a.shoulders[0], 10, -4), {
      stretch: clean ? (f === 58 ? .28 : f === 59 ? .14 : 0) : 0,
      gloveLen: clean ? (f === 58 ? 1.58 : f === 59 ? 1.34 : 1) : 1,
      gloveWid: clean ? (f === 58 ? 1.38 : f === 59 ? 1.20 : 1) : 1,
      drive: 1, sakuga: clean && (f === 58 || f === 59),
    }, R);
  } else guardArms(a, a0, 0, 0);

  if (f >= 18 && f <= 66) { a.expression = 'fierce'; if ((f >= 35 && f <= 41) || (f >= 56 && f <= 61)) a.roar = 1; }
  if (f >= 83) {
    a = blendToIdle(a, aIdle, phase(f, 83, 93));
    b = blendToIdle(b, bIdle, phase(f, 83, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.hand === 1 && f >= 35 && f <= 41 ? [plus(a.head, -6, -16), plus(a.head, 16, -14), a.fists[1].slice()]
    : beat.hand === 0 && f >= 55 && f <= 61 ? [plus(a.shoulders[0], -4, -4), plus(a.shoulders[0], 18, -4), a.fists[0].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 38 || f === 39)) impactFrame = { phase: f - 38, ink: '#140508', accent: f === 38 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: .28 };
  if (clean && (f === 58 || f === 59)) impactFrame = { phase: f - 58, ink: '#140508', accent: f === 58 ? '#f97316' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.20 };
  const hitstopJitter = clean && ((f >= 40 && f <= 42) || (f >= 60 && f <= 63)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 38 || f === 58) ? { sx: .88, sy: 1.11 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 19. SHAQUILLE O'NEAL ①: sig-shaq-black-tornado (98F · body@22 [Post Bump], elbow@50 [Black Tornado Spin])
//     Biomechanics: 150kg Post-Up Backdown Shoulder Bump jolting defender ->
//     explosive Drop-Step 180° Spin ("Black Tornado") -> giant spinning elbow smash!
// ═════════════════════════════════════════════════════════════════════════════
function sigShaqBlackTornado(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 87, R);

  const bumpH = clean ? pulse(f, 21, 24, 34) : 0;
  const elH = clean ? (f < 50 ? 0 : f === 50 ? 1.0 : f === 51 ? .95 : pulse(f, 49, 55, 76)) : 0;
  const bEv = evade ? phase(f, 16, 26) * (1 - phase(f, 70, 86)) : 0;
  const bX = b0.hip[0] + (clean ? (10 * whipEase(phase(f, 23, 32)) + 24 * whipEase(phase(f, 51, 62)) - 34 * ease(phase(f, 72, 86))) : evade ? 28 * bEv : 10 * pulse(f, 49, 55, 68));
  const bY = b0.hip[1] + (clean ? (4 * bumpH + 6 * pulse(f, 51, 58, 74)) * bLeg : guard ? 5 * pulse(f, 49, 55, 68) * bLeg : 0);
  const bLean = clean ? (-18 * bumpH - 36 * elH) : evade ? -14 * bEv : 10 * pulse(f, 49, 55, 68);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-22 * bumpH - 52 * elH) : 0 });
  if (clean && elH > .45) snapHead(b, 8 * elH, -3 * elH);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[23, 31, bf0 + 10, 5.0], [51, 61, bf0 + 34, 5.2], [72, 85, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[25, 33, bf1 + 10, 5.0], [53, 63, bf1 + 34, 5.2], [75, 88, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 25, bf0 + 28, 5.2], [70, 83, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 27, bf1 + 28, 5.2], [73, 86, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[49, 56, bf0 + 10, 5.0], [66, 78, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[51, 58, bf1 + 10, 5.0], [69, 81, bf1, 5.0]], f, R));
  }

  if (guard && f >= 44 && f <= 66) { guardArms(b, b0, 11, 6); b.expression = 'fierce'; }
  else if (clean && (bumpH > .2 || elH > .2)) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -5), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 13, -3), plus(b.shoulders[1], 7, 13));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker (Shaq): Heavy Post-Up Shoulder Bump (F22) -> CANONICAL make-weight turnBackspin 360° Black Tornado Spinning Back-Elbow (elbow@50)!
  const step1 = Math.round(Math.max(49, (b0.hip[0] - a0.hip[0]) - 32) * Math.min(1, aLeg));
  const stepSpin = 22;
  const bump = pulse(f, 14, 22, 30);
  let a;
  if (f <= 30) {
    const aX = a0.hip[0] + step1 * whipEase(phase(f, 4, 20)) + 6 * bump;
    const aY = a0.hip[1] + 5 * bump * aLeg;
    const aLean = 18 * bump;
    a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 16, af0 + step1 + 3, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 20, af1 + step1 - 2, 5.0]], f, R));
    setArmFlush(a, a0, 0, plus(a.shoulders[0], 14, 6), plus(a.shoulders[0], 8, 16));
    setArmFlush(a, a0, 1, plus(a.shoulders[1], 10, 8), plus(a.shoulders[1], 4, 16));
  } else {
    const spinStart = step1 - (guard ? 28 : 18);
    const eTarg = clean ? plus(b.head, 4, -2) : guard ? plus(b.fists[0], -2, -2) : plus(a0.head, spinStart + stepSpin + 26, -2);
    const spinPose = canonicalSpinElbow(a0, Math.min(f, 68), {
      startX: spinStart, travel: stepSpin + 5, startF: 31, hitF: 50, turnFrames: 9, hold: 5, endF: 68,
      target: eTarg, hand: 1, clean, guard, leanPeak: 12, sinkPeak: 2.8,
      homeBallOffsets: [step1 + 3, step1 - 2],
    });
    a = f <= 68 ? spinPose : blendToIdle(spinPose, aIdle, phase(f, 68, 88));
  }

  if ((f >= 18 && f <= 26) || (f >= 44 && f <= 58)) { a.expression = 'fierce'; if (f >= 49 && f <= 53) a.roar = 1; }
  if (f >= 87) {
    a = blendToIdle(a, aIdle, phase(f, 87, 97));
    b = blendToIdle(b, bIdle, phase(f, 87, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'body' ? a.shoulders[0].slice() : a.elbows[1].slice();
  const trail = beat.kind === 'elbow' && f >= 47 && f <= 53 ? [plus(a.shoulders[1], -10, -4), plus(a.head, 8, -4), a.elbows[1].slice()] : [];
  const impactFrame = clean && (f === 50 || f === 51)
    ? { phase: f - 50, ink: '#140826', accent: f === 50 ? '#a855f7' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.20 }
    : null;
  const hitstopJitter = clean && f >= 52 && f <= 55 ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && f === 50 ? { sx: .88, sy: 1.11 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 20. SHAQUILLE O'NEAL ②: sig-shaq-shatter-dunk (102F · slam@46 [Rim-Breaker Dunk Slam])
//     Biomechanics: 216cm towering vertical two-foot jump -> airborne backboard-shattering
//     two-hand downward dunk smash crushing opponent straight to the floor!
// ═════════════════════════════════════════════════════════════════════════════
function sigShaqShatterDunk(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, beltDownAxis, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 91, R);

  const crush = clean ? pulse(f, 45, 48, 74) : 0;
  const bEv = evade ? phase(f, 34, 43) * (1 - phase(f, 74, 88)) : 0;
  const bX = b0.hip[0] + (clean ? (16 * whipEase(phase(f, 47, 60)) * (1 - ease(phase(f, 74, 88)))) : evade ? 30 * bEv : 10 * pulse(f, 45, 50, 68));
  const bY = b0.hip[1] + (clean ? (14 * crush + settleSpring(f, 47, 3.0)) * bLeg : guard ? 8 * pulse(f, 45, 50, 68) * bLeg : 0);
  const bLean = clean ? 28 * crush : evade ? -16 * bEv : 14 * pulse(f, 45, 50, 68);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? 22 * crush : 0 });
  if (clean && crush > .5) snapHead(b, 4 * crush, 6 * crush);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[47, 58, bf0 + 16, 5.0], [74, 87, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[49, 60, bf1 + 16, 5.0], [77, 90, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + 30, 5.2], [74, 86, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + 30, 5.2], [77, 89, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[45, 52, bf0 + 10, 5.0], [66, 78, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[47, 54, bf1 + 10, 5.0], [69, 81, bf1, 5.0]], f, R));
  }

  if (guard && f >= 40 && f <= 66) { guardArms(b, b0, 12, 8); b.expression = 'fierce'; }
  else if (clean && f >= 46 && f <= 74) {
    setArmFlush(b, b0, 0, plus(b.head, -8, -6), plus(b.shoulders[0], -6, 10));
    setArmFlush(b, b0, 1, plus(b.head, 8, -4), plus(b.shoulders[1], 6, 10));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker (Shaq): Two-foot crouch load (F6..20) -> Sky vertical leap (-34px @ F34) -> Airborne downward slam (F46) -> Stomp landing (F54)!
  const leapDist = Math.round(24 * Math.min(1, aLeg));
  const crouch = coilEase(phase(f, 6, 20)) * (1 - phase(f, 21, 24));
  const air = pulse(f, 21, 35, 54);
  const slamDown = whipEase(phase(f, 40, 47)) * (1 - phase(f, 58, 72));
  const ret = ease(phase(f, 72, 88));
  let aX, aY, aLean;
  if (f <= 20) {
    aX = a0.hip[0] + 4 * crouch;
    aY = a0.hip[1] + 8.5 * crouch * aLeg;
    aLean = 16 * crouch;
  } else if (f <= 54) {
    const lt = ease(phase(f, 21, 52));
    aX = lerp(a0.hip[0] + 4, a0.hip[0] + leapDist, lt);
    aY = a0.hip[1] - 34 * air + settleSpring(f, 54, 4.0) * aLeg;
    aLean = -14 * pulse(f, 22, 34, 42) + 26 * slamDown;
  } else {
    aX = lerp(a0.hip[0] + leapDist, a0.hip[0], ret);
    aY = a0.hip[1] + settleSpring(f, 54, 3.8) * aLeg;
    aLean = lerp(22, 0, ease(phase(f, 54, 72)));
  }
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  if (f <= 20) {
    placeLeg(a, a0, 0, [af0 + 2, 140.2], 0, true, 18);
    placeLeg(a, a0, 1, [af1, 140.4], 0, true, 18);
  } else if (f <= 52) {
    const { ux, uy } = beltDownAxis(a);
    const airX = lerp(af0 + 2, af0 + leapDist + 2, phase(f, 21, 52));
    placeLeg(a, a0, 0, [airX + 4, Math.min(139.5, a.roots[0][1] + uy * 26)], 18 * air, false, 24);
    placeLeg(a, a0, 1, [airX - 10, Math.min(139.8, a.roots[1][1] + uy * 26)], 22 * air, false, 26);
    ensureShortsSafe(a, a0, 0, false, 16); ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0 + leapDist + 2, [[72, 85, af0, 5.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1 + leapDist - 2, [[76, 89, af1, 5.2]], f, R));
  }

  // Two-handed backboard-shattering dunk cock overhead (F24..42) -> thunderous downward dunk slam through defender's crown (F46)!
  const skyHands = plus(a.head, 4, -22);
  const dunkTarg = clean ? plus(b.head, 2, 0) : guard ? plus(b.fists[0], -2, -4) : plus(a.hip, 24, 4);
  if (f >= 20 && f <= 66) {
    const up = coilEase(phase(f, 20, 38));
    const dn = f < 43 ? 0 : f === 43 ? .42 : f === 44 ? .76 : f === 45 ? .94 : f <= 51 ? 1.0 : 1 - phase(f, 51, 66);
    if (dn > .05) {
      const g = mix(skyHands, dunkTarg, whipEase(dn));
      applySigPunch(a, a0, 0, g, plus(a.shoulders[0], 10, -10), {
        stretch: clean ? (f === 46 ? .24 : f === 47 ? .12 : 0) : 0,
        gloveLen: clean ? (f === 46 ? 1.54 : f === 47 ? 1.30 : 1) : 1,
        gloveWid: clean ? (f === 46 ? 1.36 : 1) : 1,
        drive: 1, sakuga: clean && (f === 46 || f === 47),
      }, R);
      setArmFlush(a, a0, 1, plus(g, -4, -3), plus(a.shoulders[1], 8, -10));
    } else {
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 2), skyHands, up), plus(a.shoulders[0], 2, -10));
      setArmFlush(a, a0, 1, mix(plus(a.head, 10, 4), plus(skyHands, -4, -2), up), plus(a.shoulders[1], -2, -10));
    }
  } else guardArms(a, a0, 0, 0);

  if (f >= 28 && f <= 56) { a.expression = 'fierce'; if (f >= 42 && f <= 50) a.roar = 1; }
  if (f >= 91) {
    a = blendToIdle(a, aIdle, phase(f, 91, 101));
    b = blendToIdle(b, bIdle, phase(f, 91, 101));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[0].slice();
  const trail = f >= 42 && f <= 50 ? [skyHands, plus(a.head, 16, -6), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 46 || f === 47)
    ? { phase: f - 46, ink: '#140826', accent: f === 46 ? '#f59e0b' : '#a855f7', rim: '#ffffff', cx: point[0], cy: point[1], rot: .28 }
    : null;
  const hitstopJitter = clean && f >= 48 && f <= 51 ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && f === 46 ? { sx: 1.12, sy: .88 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 21. CHOI HONG-MAN ①: sig-choi-skyscraper-knee (98F · clinch@18, knee@36, knee@56)
//     Biomechanics: 218cm Techno Goliath Thai Plum pulling defender's head down into
//     2 towering alternating skyscraper spear knees (setSpearKnee)!
// ═════════════════════════════════════════════════════════════════════════════
function sigChoiSkyscraperKnee(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setSpearKnee, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 87, R);

  if (!clean) {
    const reach = pulse(f, 4, 18, 42);
    let a = rigBody(a0, [a0.hip[0] + (guard ? 16 : 24) * reach, a0.hip[1] + 3 * reach * aLeg], 16 * reach);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + (guard ? 16 : 24), 5.0], [30, 42, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 18, af1 + (guard ? 12 : 18), 5.0], [34, 46, af1, 5.0]], f, R));
    const bEv = evade ? phase(f, 10, 20) * (1 - phase(f, 36, 48)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * bEv : 5 * pulse(f, 15, 20, 36)), b0.hip[1]], evade ? -12 * bEv : 10 * pulse(f, 15, 20, 36));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[10, 19, bf0 + 26, 5.2], [36, 47, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[12, 21, bf1 + 26, 5.2], [39, 50, bf1, 5.2]] : [], f, R));
    if (guard && reach > .1) {
      a.grip = .9 * reach; b.expression = 'fierce';
      setArmFlush(a, a0, 0, plus(b.head, -4, -4), plus(a.shoulders[0], 10, 0));
      setArmFlush(a, a0, 1, plus(b.head, 0, -2), plus(a.shoulders[1], 8, 2));
      setArmFlush(b, b0, 0, plus(a.shoulders[0], -2, 4), plus(b.shoulders[0], -6, 12));
      setArmFlush(b, b0, 1, plus(a.head, 4, 8), plus(b.shoulders[1], -4, 12));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 48) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 48, R)[0], phase(f, 48, 60));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 48, R)[1], phase(f, 48, 60));
    }
    return { poses: [a, b], point: a.fists[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Clean: Plum collar pull (F18) -> Skyscraper Spear Knee 1 (j=1 @ F36) -> Spear Knee 2 (j=0 @ F56)!
  const stepA = Math.round(20 * Math.min(1, aLeg));
  const k1 = pulse(f, 29, 36, 44), k2 = pulse(f, 49, 56, 65);
  const ret = ease(phase(f, 70, 86));
  const pull1 = pulse(f, 26, 36, 46), pull2 = pulse(f, 46, 56, 70);

  const bX = b0.hip[0] + 6 * pull1 + 18 * whipEase(phase(f, 57, 68)) * (1 - ease(phase(f, 72, 86)));
  const bY = b0.hip[1] + (-10 * pulse(f, 35, 37, 42) - 13 * pulse(f, 55, 57, 63) + 5 * phase(f, 16, 26) * (1 - phase(f, 64, 72))) * bLeg;
  const bLean = 38 * pull1 + 44 * pull2 + 12 * phase(f, 14, 24) * (1 - phase(f, 64, 72));
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: 14 * pull1 + 16 * pull2 });

  if (pulse(f, 35, 37, 42) > .25 || pulse(f, 55, 57, 63) > .25) {
    const lift = Math.max(pulse(f, 35, 37, 42), pulse(f, 55, 57, 63));
    placeLeg(b, b0, 0, [bf0 + 6 * lift, 138 - 9 * lift], 14 * lift, false, 24);
    placeLeg(b, b0, 1, [bf1 + 6 * lift, 138.4 - 7 * lift], 18 * lift, false, 26);
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[57, 67, bf0 + 18, 5.0], [72, 85, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[59, 69, bf1 + 18, 5.0], [75, 88, bf1, 5.0]], f, R));
  }
  if (f >= 28 && f <= 74) {
    setArmFlush(b, b0, 0, plus(b.hip, -8, -6), plus(b.shoulders[0], -10, 10));
    setArmFlush(b, b0, 1, plus(b.head, -6, 6), plus(b.shoulders[1], -8, 12));
    if (f >= 36) b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  const aX = a0.hip[0] + stepA * whipEase(phase(f, 3, 16)) * (1 - ret);
  const aY = a0.hip[1] - 6 * Math.max(k1, k2);
  const aLean = 8 * phase(f, 3, 18) * (1 - ret) - 24 * k1 - 26 * k2;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  if (k1 > .08) {
    placeLeg(a, a0, 0, [af0 + stepA + 2, 140.2], 0, true, 18);
    const kGoal = mix(plus(a.roots[1], 6, 14), plus(b.hip, -3, -10), ease(k1));
    if (k1 < .28) placeLeg(a, a0, 1, [lerp(af1 + stepA, kGoal[0] - 8, k1 / .28), lerp(136, kGoal[1] + 12, k1 / .28)], 22, false, 28);
    else setSpearKnee(a, a0, 1, kGoal);
    if (f === 36 || f === 37) { a.kneeDrive = f === 36 ? 1.32 : 1.16; a.partScales = { 'roots/1': f === 36 ? 1.18 : 1.10, 'knees/1': f === 36 ? 1.22 : 1.12 }; }
  } else if (k2 > .08) {
    placeLeg(a, a0, 1, [af1 + stepA - 2, 140.4], 0, true, 18);
    const kGoal = mix(plus(a.roots[0], 6, 14), plus(b.hip, -3, -12), ease(k2));
    if (k2 < .28) placeLeg(a, a0, 0, [lerp(af0 + stepA + 2, kGoal[0] - 8, k2 / .28), lerp(136, kGoal[1] + 12, k2 / .28)], 22, false, 28);
    else setSpearKnee(a, a0, 0, kGoal);
    if (f === 56 || f === 57) { a.kneeDrive = f === 56 ? 1.36 : 1.18; a.partScales = { 'roots/0': f === 56 ? 1.20 : 1.10, 'knees/0': f === 56 ? 1.24 : 1.12 }; }
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + stepA + 2, 5.0], [70, 84, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 18, af1 + stepA - 2, 5.0], [74, 88, af1, 5.0]], f, R));
  }

  const plum = phase(f, 12, 18) * (1 - phase(f, 64, 72));
  if (plum > .05) {
    a.grip = .95 * plum;
    setFistExact(a, a0, 0, mix(plus(a.head, 12, 4), plus(b.head, 3, -3), plum), plus(a.shoulders[0], 10, 6));
    setFistExact(a, a0, 1, mix(plus(a.head, 10, 6), plus(b.head, 5, -1), plum), plus(a.shoulders[1], 6, 8));
  } else guardArms(a, a0, 0, 0);

  if (f >= 28 && f <= 64) { a.expression = 'fierce'; if (f >= 54 && f <= 59) a.roar = 1; }
  if (f >= 87) {
    a = blendToIdle(a, aIdle, phase(f, 87, 97));
    b = blendToIdle(b, bIdle, phase(f, 87, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const layers = plum > .1 ? [[0, 1 | 2 | 4 | 8], [1, 63], [0, 16 | 32]] : [[1, 63], [0, 63]];
  const point = beat.kind === 'knee' ? (beat.hand ? a.knees[1] : a.knees[0]).slice() : b.head.slice();
  const impactFrame = (f === 36 || f === 37)
    ? { phase: f - 36, ink: '#0a1428', accent: f === 36 ? '#38bdf8' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.22 }
    : (f === 56 || f === 57)
      ? { phase: f - 56, ink: '#0a1428', accent: f === 56 ? '#2563eb' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.26 }
      : null;
  const hitstopJitter = ((f >= 38 && f <= 40) || (f >= 58 && f <= 61)) ? (f % 2 ? 1.9 : -1.6) : 0;
  const defenderSquash = (f === 36 || f === 56) ? { sx: .89, sy: 1.10 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// 22. CHOI HONG-MAN ②: sig-choi-goliath-hammer (96F · straight@22 [Giant Jab], hook@48 [Overhead Hammer])
//     Biomechanics: 235cm reach probing jab framing target -> towering overhead downward
//     Techno Goliath Hammer Hook crashing down onto opponent's crown!
// ═════════════════════════════════════════════════════════════════════════════
function sigChoiGoliathHammer(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  const jabH = clean ? pulse(f, 21, 23, 33) : 0;
  const hamH = clean ? (f < 48 ? 0 : f === 48 ? 1.0 : f === 49 ? .95 : pulse(f, 47, 53, 74)) : 0;
  const bEv = evade ? phase(f, 34, 44) * (1 - phase(f, 70, 84)) : 0;
  const bX = b0.hip[0] + (clean ? (8 * whipEase(phase(f, 23, 31)) + 20 * whipEase(phase(f, 49, 60)) - 28 * ease(phase(f, 70, 84))) : evade ? 28 * bEv : 10 * pulse(f, 47, 53, 68));
  const bY = b0.hip[1] + (clean ? (3 * jabH + 12 * hamH) * bLeg : guard ? 6 * pulse(f, 47, 53, 68) * bLeg : 0);
  const bLean = clean ? (-12 * jabH + 24 * hamH) : evade ? -15 * bEv : 12 * pulse(f, 47, 53, 68);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-16 * jabH + 20 * hamH) : 0 });
  if (clean && hamH > .5) snapHead(b, 5 * hamH, 6 * hamH);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[23, 30, bf0 + 8, 5.0], [49, 59, bf0 + 28, 5.2], [70, 83, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[25, 32, bf1 + 8, 5.0], [51, 61, bf1 + 28, 5.2], [73, 86, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 43, bf0 + 28, 5.2], [70, 82, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 45, bf1 + 28, 5.2], [73, 85, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[47, 54, bf0 + 10, 5.0], [66, 78, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[49, 56, bf1 + 10, 5.0], [69, 81, bf1, 5.0]], f, R));
  }

  if (guard && f >= 42 && f <= 66) { guardArms(b, b0, 11, 8); b.expression = 'fierce'; }
  else if (clean && (jabH > .2 || hamH > .2)) {
    setArmFlush(b, b0, 0, plus(b.head, -8, -4), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.head, 8, -2), plus(b.shoulders[1], 6, 12));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  const stepIn = Math.round(18 * Math.min(1, aLeg));
  const ret = ease(phase(f, 70, 84));
  const hCoil = coilEase(phase(f, 30, 44)) * (1 - phase(f, 45, 48));
  const hDrop = whipEase(phase(f, 45, 49)) * (1 - phase(f, 56, 70));
  const aX = a0.hip[0] + (stepIn * whipEase(phase(f, 4, 20)) + 6 * hDrop) * (1 - ret);
  const aY = a0.hip[1] + (-4 * hCoil + 8 * hDrop) * aLeg;
  const aLean = -12 * hCoil + 24 * hDrop;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + stepIn + 3, 5.0], [70, 83, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + stepIn - 2, 5.0], [74, 87, af1, 5.0]], f, R));

  if (f <= 32) {
    const jSnap = f < 20 ? 0 : f === 20 ? .58 : f <= 25 ? 1.0 : 1 - phase(f, 25, 32);
    const jTarg = clean ? plus(b.head, 4, -2) : guard ? plus(b.fists[0], -2, 0) : plus(a.head, 32, -2);
    applySigPunch(a, a0, 0, mix(plus(a.head, 12, 2), jTarg, whipEase(jSnap)), plus(a.shoulders[0], 5, 13), {
      stretch: clean && f === 22 ? .22 : 0, gloveLen: clean && f === 22 ? 1.38 : 1, drive: 1,
    }, R);
    setArmFlush(a, a0, 1, plus(a.head, 9, 3), plus(a.shoulders[1], 2, 16));
  } else if (f <= 70) {
    const hmSnap = f < 46 ? 0 : f === 46 ? .52 : f === 47 ? .88 : f <= 53 ? 1.0 : 1 - phase(f, 53, 70);
    const skyCock = plus(a.head, -6, -22);
    const crownTarg = clean ? plus(b.head, 4, -2) : guard ? plus(b.fists[0], -2, -4) : plus(a.hip, 28, -4);
    setArmFlush(a, a0, 0, plus(a.head, 10, 4), plus(a.shoulders[0], 2, 16));
    if (hmSnap > .05) {
      applySigPunch(a, a0, 1, mix(skyCock, crownTarg, whipEase(hmSnap)), plus(a.shoulders[1], 10, -12), {
        stretch: clean ? (f === 48 ? .28 : f === 49 ? .14 : 0) : 0,
        gloveLen: clean ? (f === 48 ? 1.60 : f === 49 ? 1.34 : 1) : 1,
        gloveWid: clean ? (f === 48 ? 1.40 : f === 49 ? 1.20 : 1) : 1,
        drive: 1, sakuga: clean && (f === 48 || f === 49),
      }, R);
    } else setArmFlush(a, a0, 1, mix(plus(a.head, 9, 3), skyCock, hCoil), plus(a.shoulders[1], -4, -10));
  } else guardArms(a, a0, 0, 0);

  if (f >= 40 && f <= 58) { a.expression = 'fierce'; if (f >= 46 && f <= 51) a.roar = 1; }
  if (f >= 85) {
    a = blendToIdle(a, aIdle, phase(f, 85, 95));
    b = blendToIdle(b, bIdle, phase(f, 85, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.hand === 1 && f >= 45 && f <= 51 ? [plus(a.head, -4, -22), plus(a.head, 16, -12), a.fists[1].slice()] : [];
  const impactFrame = clean && (f === 48 || f === 49)
    ? { phase: f - 48, ink: '#0a1428', accent: f === 48 ? '#38bdf8' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: .30 }
    : null;
  const hitstopJitter = clean && f >= 50 && f <= 53 ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && f === 48 ? { sx: 1.12, sy: .88 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 23. SILVERBACK GORILLA ①: sig-silverback-chest-charge (102F · feint@18 [Chest Beat Roar], slam@52 [Knuckle Charge])
//     Biomechanics (Primatology 0.01%): Bipedal rhythmic alternating cupped-hand chest beat
//     with fanged roar (view=5) -> drops low into quadrupedal knuckle-run burst -> collision slam!
// ═════════════════════════════════════════════════════════════════════════════
function sigSilverbackChestCharge(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, beltDownAxis, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 91, R);

  const ramH = clean ? (f < 52 ? 0 : f === 52 ? 1.0 : f === 53 ? .95 : pulse(f, 51, 58, 82)) : 0;
  const airLaunch = clean ? pulse(f, 52, 60, 72) : 0;
  const bEv = evade ? phase(f, 38, 48) * (1 - phase(f, 76, 90)) : 0;
  const bX = b0.hip[0] + (clean ? (34 * whipEase(phase(f, 53, 68)) * (1 - ease(phase(f, 76, 90)))) : evade ? 30 * bEv : 14 * pulse(f, 51, 57, 74));
  const bY = b0.hip[1] + (clean ? (-18 * airLaunch + settleSpring(f, 72, 3.8) * bLeg) : guard ? 6 * pulse(f, 51, 57, 74) * bLeg : 0);
  const bLean = clean ? -42 * ramH : evade ? -16 * bEv : 14 * pulse(f, 51, 57, 74);
  let b = rigBody(b0, [bX, bY], bLean, { fullBody: clean && airLaunch > .4, headDelta: clean ? -50 * ramH : 0 });
  if (clean && ramH > .5) snapHead(b, 8 * ramH, -5 * ramH);

  if (clean) {
    if (f >= 53 && f <= 70) {
      const { ux, uy } = beltDownAxis(b);
      placeLeg(b, b0, 0, [b.roots[0][0] + ux * 20, Math.min(138, b.roots[0][1] + uy * 20)], 18, false, 24);
      placeLeg(b, b0, 1, [b.roots[1][0] + ux * 22, Math.min(139, b.roots[1][1] + uy * 22)], 22, false, 26);
    } else {
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[70, 74, bf0 + 34, 5.0], [76, 89, bf0, 5.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[71, 75, bf1 + 34, 5.0], [79, 92, bf1, 5.0]], f, R));
    }
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[38, 47, bf0 + 30, 5.2], [76, 88, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[40, 49, bf1 + 30, 5.2], [79, 91, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[51, 58, bf0 + 14, 5.0], [72, 84, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[53, 60, bf1 + 14, 5.0], [75, 87, bf1, 5.0]], f, R));
  }

  if (guard && f >= 46 && f <= 72) { guardArms(b, b0, 12, 6); b.expression = 'fierce'; }
  else if (clean && f >= 52 && f <= 80) {
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -12, -8), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], 14, -6), plus(b.shoulders[1], 8, 12));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker (Silverback): F4..28 Bipedal upright chest beat (4 rapid alternating beats + fanged roar!) -> F30..52 Quadrupedal low knuckle charge!
  const chargeDist = Math.round(32 * Math.min(1, aLeg));
  const chestRise = pulse(f, 4, 16, 29);
  const chargeP = whipEase(phase(f, 32, 52));
  const ret = ease(phase(f, 72, 89));
  const lowCharge = phase(f, 30, 38) * (1 - phase(f, 56, 70));
  const aX = a0.hip[0] + (-4 * chestRise + chargeDist * chargeP) * (1 - ret);
  const aY = a0.hip[1] + (-5.5 * chestRise + 4.6 * lowCharge + settleSpring(f, 54, 1.8)) * aLeg;
  const aLean = -16 * chestRise + 24 * lowCharge;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .3 });

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[32, 41, af0 + Math.round(chargeDist * .55), 5.0], [43, 52, af0 + chargeDist + 4, 5.0], [72, 86, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[36, 45, af1 + Math.round(chargeDist * .45), 5.0], [47, 55, af1 + chargeDist - 2, 5.0], [76, 90, af1, 5.0]], f, R));

  if (f <= 29) {
    // 4 rapid alternating cupped-hand chest beats (never symmetrical Twinning!)
    const beat0 = Math.max(0, Math.sin((f - 4) * .82));
    const beat1 = Math.max(0, Math.sin((f - 8) * .82));
    a.grip = .75;
    a.ribExpansion = .45 * chestRise;
    setArmFlush(a, a0, 0, mix(plus(a.shoulders[0], 14, 10), plus(a.shoulders[0], 2, 12), beat0), plus(a.shoulders[0], 10, 18));
    setArmFlush(a, a0, 1, mix(plus(a.shoulders[1], 14, 10), plus(a.shoulders[1], 0, 12), beat1), plus(a.shoulders[1], 8, 18));
  } else if (f <= 64) {
    // Quadrupedal knuckle-run burst -> explosive wide two-arm freight-train shoulder/forearm collision!
    const ramSnap = f < 49 ? 0 : f === 49 ? .48 : f === 50 ? .82 : f <= 56 ? 1.0 : 1 - phase(f, 56, 64);
    const kn0 = plus(a.hip, 16, 12);
    const kn1 = plus(a.hip, 8, 14);
    const ramTarg = clean ? plus(b.shoulders[0], 2, 4) : guard ? plus(b.fists[0], -2, 4) : plus(a.shoulders[0], 26, 2);
    if (ramSnap > .05) {
      applySigPunch(a, a0, 0, mix(kn0, ramTarg, whipEase(ramSnap)), plus(a.shoulders[0], 10, 12), {
        stretch: clean ? (f === 52 ? .24 : f === 53 ? .12 : 0) : 0,
        gloveLen: clean ? (f === 52 ? 1.54 : f === 53 ? 1.30 : 1) : 1,
        gloveWid: clean ? (f === 52 ? 1.38 : 1) : 1,
        drive: 1, sakuga: clean && (f === 52 || f === 53),
      }, R);
      setArmFlush(a, a0, 1, mix(kn1, plus(ramTarg, -4, 6), whipEase(ramSnap)), plus(a.shoulders[1], 6, 14));
    } else {
      // Alternating knuckle-run galloping strides near ground!
      const gal = Math.sin((f - 30) * .55);
      setArmFlush(a, a0, 0, [kn0[0] + 5 * gal, Math.min(136, kn0[1])], plus(a.shoulders[0], 6, 14));
      setArmFlush(a, a0, 1, [kn1[0] - 5 * gal, Math.min(136, kn1[1])], plus(a.shoulders[1], 4, 14));
    }
  } else guardArms(a, a0, 0, 0);

  // Full Fanged Gorilla Roar (view=5) during BOTH chest-beat threat & charge collision!
  if ((f >= 6 && f <= 28) || (f >= 44 && f <= 60)) { a.expression = 'fierce'; a.roar = 1; }
  if (f >= 91) {
    a = blendToIdle(a, aIdle, phase(f, 91, 101));
    b = blendToIdle(b, bIdle, phase(f, 91, 101));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.kind === 'feint' ? a.shoulders[0].slice() : a.fists[0].slice();
  const trail = beat.kind === 'slam' && f >= 46 && f <= 55 ? [plus(a.hip, -6, 4), plus(a.shoulders[0], 10, 4), a.fists[0].slice()] : [];
  const impactFrame = clean && (f === 52 || f === 53)
    ? { phase: f - 52, ink: '#0a120a', accent: f === 52 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.18 }
    : null;
  const hitstopJitter = clean && f >= 54 && f <= 57 ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && f === 52 ? { sx: .88, sy: 1.12 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 24. SILVERBACK GORILLA ②: sig-silverback-cross-hammer (96F · hook@32 [Left Cross-Hammer], hook@58 [Right Cross-Hammer])
//     Biomechanics (STRICT G14a COMPLIANCE — ZERO dual-arm fork raise!):
//     Beat 1: Rear arm (j=1) braces LOW near ground while ONLY Lead arm (j=0) coils deep
//             behind ear & smashes downward past torso!
//     Beat 2: Lead arm (j=0) braces LOW near ground while ONLY Rear arm (j=1) coils high
//             behind ear & smashes downward for the 2nd bone-crushing blow!
// ═════════════════════════════════════════════════════════════════════════════
function sigSilverbackCrossHammer(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, setArmFlush, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  const h1 = clean ? (f < 32 ? 0 : f <= 36 ? 1.0 : pulse(f, 31, 36, 48)) : 0;
  const h2 = clean ? (f < 58 ? 0 : f === 58 ? 1.0 : f === 59 ? .95 : pulse(f, 57, 63, 78)) : 0;
  const bEv = evade ? phase(f, 22, 31) * (1 - phase(f, 70, 84)) : 0;
  const bX = b0.hip[0] + (clean ? (10 * whipEase(phase(f, 33, 42)) + 20 * whipEase(phase(f, 59, 69)) - 30 * ease(phase(f, 71, 84))) : evade ? 28 * bEv : 12 * pulse(f, 32, 58, 72));
  const bY = b0.hip[1] + (clean ? (9 * h1 + 12 * h2) * bLeg : guard ? 6 * pulse(f, 32, 58, 72) * bLeg : 0);
  const bLean = clean ? (22 * h1 + 28 * h2) : evade ? -15 * bEv : 12 * pulse(f, 32, 58, 72);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (18 * h1 + 22 * h2) : 0 });
  if (clean && h1 > .5) snapHead(b, 5 * h1, 6 * h1);
  if (clean && h2 > .5) snapHead(b, 6 * h2, 7 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[33, 41, bf0 + 10, 5.0], [59, 68, bf0 + 30, 5.2], [71, 83, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[35, 43, bf1 + 10, 5.0], [61, 70, bf1 + 30, 5.2], [74, 86, bf1, 5.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[22, 30, bf0 + 28, 5.2], [70, 82, bf0, 5.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[24, 32, bf1 + 28, 5.2], [73, 85, bf1, 5.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[32, 39, bf0 + 12, 5.0], [64, 76, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[34, 41, bf1 + 12, 5.0], [67, 79, bf1, 5.0]], f, R));
  }

  if (guard && f >= 28 && f <= 68) { guardArms(b, b0, 11, 8); b.expression = 'fierce'; }
  else if (clean && (h1 > .2 || h2 > .2)) {
    setArmFlush(b, b0, 0, plus(b.head, -8, -4), plus(b.shoulders[0], -6, 12));
    setArmFlush(b, b0, 1, plus(b.head, 8, -2), plus(b.shoulders[1], 6, 12));
    b.hurt = 1;
  } else guardArms(b, b0, 0, 0);

  // Attacker (Silverback): Alternating Cross-Hammer! One arm ALWAYS grounded/braced low while opposite arm coils behind ear & smashes down!
  const stepIn = Math.round(22 * Math.min(1, aLeg));
  const ret = ease(phase(f, 70, 85));
  const c1 = coilEase(phase(f, 10, 28)) * (1 - phase(f, 29, 32));
  const d1 = whipEase(phase(f, 29, 33)) * (1 - phase(f, 38, 46));
  const c2 = coilEase(phase(f, 40, 54)) * (1 - phase(f, 55, 58));
  const d2 = whipEase(phase(f, 55, 59)) * (1 - phase(f, 65, 76));
  const aX = a0.hip[0] + (stepIn * whipEase(phase(f, 4, 20)) + 6 * d2) * (1 - ret);
  const aY = a0.hip[1] + (3 * c1 + 8.5 * d1 + 3 * c2 + 9.0 * d2) * aLeg;
  const aLean = -12 * c1 + 26 * d1 - 12 * c2 + 28 * d2;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .3 });
  a.chestYaw = -.32 * c1 + .38 * d1 + .32 * c2 - .40 * d2; // Heavy lat rotation on alternating blows!

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + stepIn + 3, 5.0], [70, 83, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 19, af1 + stepIn - 2, 5.0], [74, 87, af1, 5.0]], f, R));

  const braceLow = (j) => [a.hip[0] + (j ? 8 : 14), Math.min(136, a.hip[1] + 18)];
  const earCoil = (j) => plus(a.head, j ? -10 : -12, -18);
  const smashTarg = clean ? plus(b.head, 4, 4) : guard ? plus(b.fists[0], -2, -2) : plus(a.hip, 26, 4);

  if (f <= 43) {
    // BEAT 1: Rear arm (j=1) BRACED LOW, Lead arm (j=0) coils high behind ear & hammers downward!
    setArmFlush(a, a0, 1, braceLow(1), plus(a.shoulders[1], 4, 16));
    const s1 = f < 30 ? 0 : f === 30 ? .52 : f === 31 ? .88 : f <= 36 ? 1.0 : 1 - phase(f, 36, 43);
    if (s1 > .05) {
      applySigPunch(a, a0, 0, mix(earCoil(0), smashTarg, whipEase(s1)), plus(a.shoulders[0], 10, -10), {
        stretch: clean ? (f === 32 ? .28 : f === 33 ? .14 : 0) : 0,
        gloveLen: clean ? (f === 32 ? 1.58 : f === 33 ? 1.32 : 1) : 1,
        gloveWid: clean ? (f === 32 ? 1.40 : f === 33 ? 1.20 : 1) : 1,
        drive: 1, sakuga: clean && (f === 32 || f === 33),
      }, R);
    } else setArmFlush(a, a0, 0, mix(braceLow(0), earCoil(0), c1), plus(a.shoulders[0], -6, -8));
  } else if (f <= 74) {
    // BEAT 2: Lead arm (j=0) BRACED LOW, Rear arm (j=1) coils high behind ear & hammers downward!
    setArmFlush(a, a0, 0, braceLow(0), plus(a.shoulders[0], 6, 16));
    const s2 = f < 56 ? 0 : f === 56 ? .52 : f === 57 ? .88 : f <= 62 ? 1.0 : 1 - phase(f, 62, 74);
    if (s2 > .05) {
      applySigPunch(a, a0, 1, mix(earCoil(1), smashTarg, whipEase(s2)), plus(a.shoulders[1], 10, -10), {
        stretch: clean ? (f === 58 ? .28 : f === 59 ? .14 : 0) : 0,
        gloveLen: clean ? (f === 58 ? 1.60 : f === 59 ? 1.34 : 1) : 1,
        gloveWid: clean ? (f === 58 ? 1.40 : f === 59 ? 1.20 : 1) : 1,
        drive: 1, sakuga: clean && (f === 58 || f === 59),
      }, R);
    } else setArmFlush(a, a0, 1, mix(braceLow(1), earCoil(1), c2), plus(a.shoulders[1], -6, -8));
  } else guardArms(a, a0, 0, 0);

  if (f >= 20 && f <= 66) { a.expression = 'fierce'; if ((f >= 30 && f <= 35) || (f >= 56 && f <= 62)) a.roar = 1; }
  if (f >= 85) {
    a = blendToIdle(a, aIdle, phase(f, 85, 95));
    b = blendToIdle(b, bIdle, phase(f, 85, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.hand === 0 && f >= 29 && f <= 35 ? [earCoil(0), plus(a.head, 16, -10), a.fists[0].slice()]
    : beat.hand === 1 && f >= 55 && f <= 61 ? [earCoil(1), plus(a.head, 16, -10), a.fists[1].slice()] : [];
  let impactFrame = null;
  if (clean && (f === 32 || f === 33)) impactFrame = { phase: f - 32, ink: '#0a120a', accent: f === 32 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .28 };
  if (clean && (f === 58 || f === 59)) impactFrame = { phase: f - 58, ink: '#0a120a', accent: f === 58 ? '#ef4444' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: .32 };
  const hitstopJitter = clean && ((f >= 34 && f <= 36) || (f >= 60 && f <= 63)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 32 || f === 58) ? { sx: 1.11, sy: .89 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleFighterSignaturesB(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-ohtani-barrel-swing': return sigOhtaniBarrelSwing(data, looks, f, beat, response, R);
    case 'sig-ohtani-102mph-drive': return sigOhtani102mphDrive(data, looks, f, beat, response, R);
    case 'sig-kang-deulbaejigi': return sigKangDeulbaejigi(data, looks, f, beat, response, R);
    case 'sig-kang-japchigi': return sigKangJapchigi(data, looks, f, beat, response, R);
    case 'sig-eddie-500kg-slam': return sigEddie500kgSlam(data, looks, f, beat, response, R);
    case 'sig-eddie-beast-overhand': return sigEddieBeastOverhand(data, looks, f, beat, response, R);
    case 'sig-shaq-black-tornado': return sigShaqBlackTornado(data, looks, f, beat, response, R);
    case 'sig-shaq-shatter-dunk': return sigShaqShatterDunk(data, looks, f, beat, response, R);
    case 'sig-choi-skyscraper-knee': return sigChoiSkyscraperKnee(data, looks, f, beat, response, R);
    case 'sig-choi-goliath-hammer': return sigChoiGoliathHammer(data, looks, f, beat, response, R);
    case 'sig-silverback-chest-charge': return sigSilverbackChestCharge(data, looks, f, beat, response, R);
    case 'sig-silverback-cross-hammer': return sigSilverbackCrossHammer(data, looks, f, beat, response, R);
    default: return null;
  }
}
