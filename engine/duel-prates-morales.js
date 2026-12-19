// duel-prates-morales.js — 5 Evidence-Based Bidirectional UFC 336 Interim Title Clash Scenes:
// Carlos "The Nightmare" Prates (185cm · 85kg · 78" Reach · Southpaw Muay Thai Sniper · UFC 7-1 All KO/TKO)
//   vs
// Michael "Spider-Man / La Araña" Morales (183cm · 87kg · 79" Reach · Orthodox Boxing-Judo Powerhouse · 19-0 Undefeated)
//
// Grounded in UFC 336 Matchup Tape & Domain Mastery Bibles ("Hydrogen Bomb vs Atom Bomb"):
//   PM1. duel-pra-mor-range-chess        (152F) : Prates 78" Thai Teep@22 + DANGER Calf Kick@44 -> Morales 79" Rifle Jab@74 + Rising Uppercut@94 + Power Cross@116 Blitz!
//   PM2. duel-pra-mor-blitz-sniper-ko    (154F) : Morales R1 Jab@20 + Overcommitted Hook@38 -> Prates Lean-Back Pull-Slip@38 + Check Hook@54 -> Edwards Laser Left Sniper KO@80 (Official KO #1 + Walk-Off)!
//   PM3. duel-pra-mor-pocket-crosscounter(152F) : Prates Short Thai Elbow@22 + Morales Body Hook@40 -> SIMULTANEOUS ANIME CROSS-COUNTER@64 (`actor:'both'`) -> Prates Cross@90 -> Morales Deep Slip + Brady Rising Uppercut@116!
//   PM4. duel-pra-mor-knee-vs-judo-slam  (158F) : Morales Level-Change Shot -> Prates Radtke Intercepting Body Knee@28 -> Morales Eats Knee -> Mirrored Canonical Double-Leg Slam@98 + 2-Hit Full-Mount GnP@124/@146!
//   PM5. duel-pra-mor-double-spin-war    (156F) : Prates Thai Body Kick@22 -> Morales UFC Vegas 96 360° Spinning Back Elbow@54 -> Prates UFC 319 Counter 360° Spinning Back Elbow KO@94 (Official KO #4 + Walk-Off)!
//
// Strict Compliance:
//   - G0~G8 = 0 (Official KO #1 & #4 `buildKoCollapsePose`, mirrored canonical `sampleGrapple('fault-line')`, canonical `canonicalSpinElbow` on BOTH slots, `actor: 0 | 1 | 'both'`)
//   - T1~T3 = 0 (continuous `strikeWrist`, smooth pelvis-synced `applySmoothKickLeg`, 7F/8F C1 seam blends, monotonic mount GnP)
//   - M1/M2 = 0 (grounded `dashFoot` + `applyFlatStepLeg` + `addCleanStepLift`)
//   - Anti-manic UFC expression discipline (0 mid-fight smiles, roar <= 20%, ZERO fake hurt-face X-spark on leg/body impacts)
//   - Zero inverted elbows (`enforcePairElbows`) & unobstructed faces (`j=1` farArm straights/hooks/elbows + low-rib L-bend uppercuts)

import { local, mirrorRole, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4, actor = 0) => ({ kind, frame, power, hand, hold, actor });

// Canonical make-weight wrestling spec for Scene ④ (Morales Judo Double-Leg Slam -> 2-Hit Mount GnP)
const CANON_FAULT_LINE_PM = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};

// ═════════════════════════════════════════════════════════════════════════════
// SHARED BIOMECHANICS HELPERS (Zero Moonwalk · Zero Inverted Elbows · T1~T3=0)
// ═════════════════════════════════════════════════════════════════════════════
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

function enforcePairElbows(a, a0, b, b0, R, skipA = false, skipB = false) {
  if (!skipA) {
    enforceAnatomicalElbow(a, a0, 0, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  }
  if (!skipB) {
    enforceAnatomicalElbow(b, b0, 0, R);
    enforceAnatomicalElbow(b, b0, 1, R);
  }
}

function applyFlatStepLeg(p, base, j, st, R) {
  R.applyWalkLeg(p, base, j, st);
  if (st && st.y >= 134.5 && Math.abs(p.lean || 0) < 55) {
    const [upper, lower] = R.legLens(base);
    const maxSp = upper + lower - 0.6;
    const root = p.roots[j];
    const ball = p.soles[j](4, 2.3);
    let bPos = [ball[0], st.y];
    R.setSoleClean(p, j, bPos, 0, st.grounded);
    const an = p.ankles[j], sp = R.dist(root, an);
    if (sp > maxSp && sp > 0.01) {
      const k = maxSp / sp;
      bPos = [
        bPos[0] + root[0] + (an[0] - root[0]) * k - an[0],
        Math.min(BUILD_MAT_Y, bPos[1] + root[1] + (an[1] - root[1]) * k - an[1]),
      ];
      R.setSoleClean(p, j, bPos, 0, st.grounded);
    }
    p.knees[j] = R.anatomicalBend(root, p.ankles[j], upper, lower, p.d);
  }
}

// Instant impact-frame recoil curve: 0 before fHit, snaps immediately to `onHit` (0.82~0.90) at fHit,
// peaks 1.0 at fPeak, then eases smoothly back to 0 at fEnd (unmistakable FX-OFF hit impact + T1=0!)
function hitRecoil(f, fHit, fPeak, fEnd, R, onHit = 0.84) {
  if (f < fHit || f >= fEnd) return 0;
  if (f <= fPeak) return onHit + (1 - onHit) * R.phase(f, fHit, fPeak);
  return 1 - R.ease(R.phase(f, fPeak, fEnd));
}

// Continuous 4-stage strike wrist curve (Guard -> Cock -> Whip Arc Peak -> Hold -> Guard; T1=0)
function strikeWrist(gW, cockW, targetW, f, fStart, fCock, fPeak, fHold, fEnd, R, arcDx = 0, arcDy = 0) {
  if (f <= fStart || f >= fEnd) return { pt: gW, drive: 0, active: false };
  if (f < fCock) {
    const t = coilEase(R.phase(f, fStart, fCock));
    return { pt: R.mix(gW, cockW, t), drive: 0, active: true };
  }
  if (f <= fPeak) {
    const t = whipEase(R.phase(f, fCock, fPeak));
    const base = R.mix(cockW, targetW, t);
    const bulge = 4 * t * (1 - t);
    return { pt: [base[0] + arcDx * bulge, base[1] + arcDy * bulge], drive: t, active: true };
  }
  if (f <= fHold) return { pt: targetW, drive: 1, active: true };
  const t = R.ease(R.phase(f, fHold, fEnd));
  return { pt: R.mix(targetW, gW, t), drive: 1 - t, active: true };
}

function strikePole(gP, strikeP, f, fStart, fCock, fHold, fEnd, R) {
  if (f <= fStart || f >= fEnd) return gP;
  if (f < fCock) return R.mix(gP, strikeP, R.ease(R.phase(f, fStart, fCock)));
  if (f <= fHold) return strikeP;
  return R.mix(strikeP, gP, R.ease(R.phase(f, fHold, fEnd)));
}

// Smooth anatomical kick leg with open-air chamber & open-air retractPt (T1=0 · T2=0 · G4=0)
function applySmoothKickLeg(p, base, j, targetPt, f, fStart, fChamb, fHit, fHold, fEnd, R, opts = {}) {
  if (f <= fStart || f >= fEnd) return false;
  const d = p.d || 1;
  const root = p.roots[j];
  const [upper, lower] = R.legLens(base);
  const maxReach = (upper + lower) * (opts.stretch && f >= fHit && f <= fHit + 1 ? opts.stretch : 0.985);
  const restAnkle = p.ankles[j].slice();
  const chambAnkle = opts.chambPt || [
    root[0] + d * (opts.chambDx ?? -10.5),
    Math.min(BUILD_MAT_Y - 12, root[1] + (opts.chambDy ?? 18.0)),
  ];
  const retAnkle = opts.retractPt || [
    root[0] + d * (opts.retDx ?? 8.0),
    Math.min(BUILD_MAT_Y - 12, root[1] + (opts.retDy ?? 19.0)),
  ];

  let dx = targetPt[0] - root[0], dy = targetPt[1] - root[1];
  const dist = Math.hypot(dx, dy);
  let aim = targetPt.slice();
  if (dist > maxReach && dist > 0.01) {
    aim = [root[0] + (dx * maxReach) / dist, root[1] + (dy * maxReach) / dist];
  }

  let an;
  let pitch = 0;
  if (f < fChamb) {
    const t = coilEase(R.phase(f, fStart, fChamb));
    an = R.mix(restAnkle, chambAnkle, t);
    pitch = 16 * t;
  } else if (f <= fHit) {
    const t = whipEase(R.phase(f, fChamb, fHit));
    an = R.mix(chambAnkle, aim, t);
    pitch = 16 + ((opts.hitPitch ?? 26) - 16) * t;
  } else if (f <= fHold) {
    an = aim;
    pitch = opts.hitPitch ?? 26;
  } else {
    const t = R.ease(R.phase(f, fHold, fEnd));
    const midRet = R.mix(aim, retAnkle, Math.min(1, t * 1.60));
    an = R.mix(midRet, restAnkle, Math.max(0, (t - 0.35) / 0.65));
    pitch = (opts.hitPitch ?? 26) * (1 - t);
  }

  const knee = R.anatomicalBend(root, an, upper, lower, d);
  p.knees[j] = knee;
  p.ankles[j] = an;
  const shinAng = Math.atan2(an[1] - knee[1], (an[0] - knee[0]) * d) * 180 / Math.PI;
  const footPitch = Math.max(-34, Math.min(54, shinAng - 90 + pitch));
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const rad = Math.PI / 180;
  const ballX = an[0] + (5.45 * scale * Math.cos(footPitch * rad) - 7.2 * Math.sin(footPitch * rad)) * d;
  const ballY = Math.min(BUILD_MAT_Y, an[1] + 5.45 * scale * Math.sin(footPitch * rad) + 7.2 * Math.cos(footPitch * rad));
  R.setSoleClean(p, j, [ballX, ballY], footPitch, false);
  p.ankles[j] = an;
  p.knees[j] = knee;
  if (opts.scaleFoot && f >= fHit && f <= fHit + 1) {
    const fSc = f === fHit ? opts.scaleFoot : 1 + (opts.scaleFoot - 1) * 0.45;
    const origSole = p.soles[j];
    p.soles[j] = (u, v) => {
      const q = origSole(u, v);
      return [an[0] + (q[0] - an[0]) * fSc, an[1] + (q[1] - an[1]) * fSc];
    };
    p.feet[j] = [an[0] + (p.feet[j][0] - an[0]) * fSc, an[1] + (p.feet[j][1] - an[1]) * fSc];
  }
  return true;
}

// Smooth anatomical rising intercepting knee (Radtke/Muay Thai style; T1=0 · G4=0)
function applyInterceptingKnee(p, base, j, kneeGoal, f, fStart, fPeak, fHold, fEnd, R) {
  if (f <= fStart || f >= fEnd) return false;
  const d = p.d || 1;
  const root = p.roots[j];
  const [upper, lower] = R.legLens(base);
  const restKnee = p.knees[j].slice();
  const restAnk = p.ankles[j].slice();

  let w = 0;
  if (f <= fPeak) w = whipEase(R.phase(f, fStart, fPeak));
  else if (f <= fHold) w = 1;
  else w = 1 - R.ease(R.phase(f, fHold, fEnd));

  let vx = kneeGoal[0] - root[0], vy = kneeGoal[1] - root[1];
  const vl = Math.max(0.01, Math.hypot(vx, vy));
  const peakKnee = [root[0] + (vx * upper * 0.96) / vl, root[1] + (vy * upper * 0.96) / vl];
  const knee = R.mix(restKnee, peakKnee, w);
  const peakAnk = [knee[0] - d * lower * 0.62, Math.min(BUILD_MAT_Y - 6, knee[1] + lower * 0.76)];
  const an = R.mix(restAnk, peakAnk, w);
  p.knees[j] = knee;
  p.ankles[j] = an;
  const rad = Math.PI / 180;
  const footPitch = 36 * w;
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const ballX = an[0] + (5.45 * scale * Math.cos(footPitch * rad) - 7.2 * Math.sin(footPitch * rad)) * d;
  const ballY = Math.min(BUILD_MAT_Y, an[1] + 5.45 * scale * Math.sin(footPitch * rad) + 7.2 * Math.cos(footPitch * rad));
  R.setSoleClean(p, j, [ballX, ballY], footPitch, false);
  p.ankles[j] = an;
  p.knees[j] = knee;
  return true;
}

// Smooth Muay Thai Short Cutting Horizontal Elbow (`j=1` farArm -> 0px face occlusion, sinBend < -0.25, T1=0!)
function applySmoothThaiElbow(p, base, j, gW, gP, targetPt, f, fStart, fCock, fPeak, fHold, fEnd, R, opts = {}) {
  if (f <= fStart || f >= fEnd) return false;
  const d = p.d || 1;
  const sh = p.shoulders[j];
  const uLen = R.dist(base.shoulders[j], base.elbows[j]);
  const fLen = R.dist(base.elbows[j], base.hands[j]);
  const wCock = R.plus(sh, -d * 3.0, 2.5);

  // Peak elbow position at jaw height pointing straight into target
  let dx = targetPt[0] - sh[0], dy = targetPt[1] - sh[1];
  const sp = Math.max(0.01, Math.hypot(dx, dy));
  const maxU = uLen * (opts.sakuga ? 1.18 : 1.06);
  const elPeak = sp > maxU ? [sh[0] + dx * maxU / sp, sh[1] + dy * maxU / sp] : targetPt.slice();
  if (elPeak[1] > sh[1] - 4.0) elPeak[1] = sh[1] - 4.4;
  // Hand tucked cleanly horizontally at collarbone -> STRICTLY sinBend < -0.25!
  const haPeak = [elPeak[0] - d * fLen * 0.94, elPeak[1] + 1.4];

  if (f < fCock) {
    const t = coilEase(R.phase(f, fStart, fCock));
    setArmAnatomical(p, base, j, R.mix(gW, wCock, t), gP, R);
    return true;
  }
  if (f <= fPeak) {
    const t = whipEase(R.phase(f, fCock, fPeak));
    setArmAnatomical(p, base, j, wCock, gP, R);
    const elCur = R.mix(p.elbows[j], elPeak, t);
    const haCur = R.mix(p.hands[j], haPeak, t);
    const wdx = haCur[0] - elCur[0], wdy = haCur[1] - elCur[1], wsp = Math.max(0.01, Math.hypot(wdx, wdy));
    const haFix = wsp > 0.01 ? [elCur[0] + wdx * fLen / wsp, elCur[1] + wdy * fLen / wsp] : haPeak;
    p.elbows[j] = elCur;
    p.hands[j] = haFix;
    const fa = Math.atan2(haFix[1] - elCur[1], (haFix[0] - elCur[0]) * d) / R.rad;
    p.fistAngles[j] = fa;
    p.fists[j] = local(haFix, d, fa)(R.dist(base.hands[j], base.fists[j]), 0);
    if (opts.accent) p.elbowAccent = { hand: j, amount: opts.accent };
    return true;
  }
  if (f <= fHold) {
    p.elbows[j] = elPeak;
    p.hands[j] = haPeak;
    const fa = Math.atan2(haPeak[1] - elPeak[1], (haPeak[0] - elPeak[0]) * d) / R.rad;
    p.fistAngles[j] = fa;
    p.fists[j] = local(haPeak, d, fa)(R.dist(base.hands[j], base.fists[j]), 0);
    if (opts.accent) p.elbowAccent = { hand: j, amount: opts.accent };
    return true;
  }
  const t = R.ease(R.phase(f, fHold, fEnd));
  setArmAnatomical(p, base, j, gW, gP, R);
  const elCur = R.mix(elPeak, p.elbows[j], t);
  const haCur = R.mix(haPeak, p.hands[j], t);
  const wdx = haCur[0] - elCur[0], wdy = haCur[1] - elCur[1], wsp = Math.max(0.01, Math.hypot(wdx, wdy));
  const haFix = wsp > 0.01 ? [elCur[0] + wdx * fLen / wsp, elCur[1] + wdy * fLen / wsp] : p.hands[j];
  p.elbows[j] = elCur;
  p.hands[j] = haFix;
  const fa = Math.atan2(haFix[1] - elCur[1], (haFix[0] - elCur[0]) * d) / R.rad;
  p.fistAngles[j] = fa;
  p.fists[j] = local(haFix, d, fa)(R.dist(base.hands[j], base.fists[j]), 0);
  return true;
}

// Proven Jaw-Height Horizontal Spinning Back Elbow Collarbone Fold + Off-Hand Rib Guard (works for BOTH d=+1 & d=-1!)
function applySpinCollarboneFoldBidirectional(pose, base0, curF, foldStartF, hitF, R) {
  if (!pose || !pose.elbows || !pose.shoulders || !pose.hands) return pose;
  const d = pose.d || 1;
  const foldW = R.phase(curF, foldStartF, foldStartF + 3);
  if (foldW > 0.01) {
    const sh1 = pose.shoulders[1];
    const uLen1 = R.dist(base0.shoulders[1], base0.elbows[1]);
    const fLen1 = R.dist(base0.elbows[1], base0.hands[1]);
    let el1 = pose.elbows[1].slice();
    if (el1[1] > sh1[1] - 4.4) {
      const liftEl = [el1[0], sh1[1] - 4.8];
      const edx = liftEl[0] - sh1[0], edy = liftEl[1] - sh1[1], esp = Math.max(0.01, Math.hypot(edx, edy));
      const maxU = uLen1 * (curF === hitF ? 1.22 : 1.08);
      el1 = esp > maxU ? [sh1[0] + edx * maxU / esp, sh1[1] + edy * maxU / esp] : liftEl;
    }
    const tuckHa = R.plus(el1, -d * fLen1 * 0.95, 1.4);
    const newHa = R.mix(pose.hands[1], tuckHa, foldW);
    const wdx = newHa[0] - el1[0], wdy = newHa[1] - el1[1], wsp = Math.max(0.01, Math.hypot(wdx, wdy));
    const finalHa = wsp > 0.01 ? [el1[0] + wdx * fLen1 / wsp, el1[1] + wdy * fLen1 / wsp] : tuckHa;
    pose.elbows[1] = el1;
    pose.hands[1] = finalHa;
    const fa1 = Math.atan2(finalHa[1] - el1[1], (finalHa[0] - el1[0]) * d) / R.rad;
    pose.fistAngles[1] = fa1;
    pose.fists[1] = local(finalHa, d, fa1)(R.dist(base0.hands[1], base0.fists[1]), 0);
  }
  const guardW = R.phase(curF, foldStartF, foldStartF + 4);
  if (guardW > 0.01) {
    const g0Rib = R.plus(pose.shoulders[0], d * 5.0, 9.5);
    const g0Pole = R.plus(pose.shoulders[0], -d * 5.0, 16.0);
    setArmAnatomical(pose, base0, 0, R.mix(pose.hands[0], g0Rib, guardW), g0Pole, R);
  }
  return pose;
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — 5 Predicted UFC 336 Prates vs Morales Battle Scenes
// ═════════════════════════════════════════════════════════════════════════════
export const DUEL_PRATES_MORALES_DEFS = [
  {
    id: 'duel-pra-mor-range-chess',
    ownerId: 'carlos_prates',
    ownerKo: '프라치스 vs 모랄레스',
    isDuelScene: true,
    duelPair: ['carlos_prates', 'michael_morales'],
    ko: '[프라치스 vs 모랄레스 ①] 78" vs 79" 장거리 수싸움 — 타이 팁·카프킥 ↔ 스파이더 201cm 어퍼컷·크로스 돌파',
    tier: 6,
    count: 152,
    description: '1라운드 옥타곤 중앙 쟁탈전! 프라치스가 78인치 정통 타이 팁 킥으로 모랄레스의 전진 리듬을 끊고 DANGER 정강이 카프킥으로 앞다리를 꺾지만, 201cm 리치의 모랄레스가 이를 견뎌내며 라이플 잽 → 딥 라이징 어퍼컷 → 폭발적인 오른손 크로스로 거리를 뚫어낸다.',
    beats: [
      b('teep', 22, 3, 0, 3, 0),
      b('calf', 44, 3, 1, 3, 0),
      b('straight', 74, 3, 1, 3, 1),
      b('slip', 88, 1, 0, 2, 1),
      b('upper', 94, 4, 0, 4, 1),
      b('straight', 116, 4, 1, 6, 1),
    ],
    poses: [
      [0, 'UFC 336 78" vs 79" 장거리 대치'],
      [22, '★프라치스 정통 타이 팁 킥 명중!'],
      [44, '★프라치스 DANGER 아웃사이드 카프킥!'],
      [74, '★모랄레스 201cm 라이플 잽 돌파!'],
      [94, '★모랄레스 딥 포켓 라이징 어퍼컷!'],
      [116, '★필살 · 79" 스파이더 파워 크로스!!'],
      [151, '스탠스 대치 복귀'],
    ],
    afterimage: { windows: [[41, 47], [90, 98], [112, 121]], trails: [[3, '#065f46', .22], [1, '#10b981', .40], [1, '#a855f7', .42]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-pra-mor-blitz-sniper-ko',
    ownerId: 'carlos_prates',
    ownerKo: '프라치스 vs 모랄레스',
    isDuelScene: true,
    duelPair: ['carlos_prates', 'michael_morales'],
    ko: '[프라치스 vs 모랄레스 ②] 모랄레스 1R 폭격 돌파 ↔ 프라치스 냉혈 풀카운터 · 에드워즈식 왼손 워크오프 KO!!',
    tier: 6,
    count: 154,
    description: '모랄레스가 번즈·브래디전처럼 초반 폭발적인 잽과 큰 오른손 훅으로 돌진하지만, 프라치스가 냉혈한 타이 풀슬립으로 강타를 흘려낸 직후 체크 훅으로 중심을 깨고 UFC 322 리온 에드워즈전 그대로 레이저 왼손 스나이퍼 KO(승인 KO #1) + 무표정 워크오프를 꽂는다.',
    beats: [
      b('straight', 20, 2, 1, 2, 1),
      b('slip', 38, 1, 0, 2, 0),
      b('hook', 54, 4, 1, 4, 0),
      b('straight', 80, 4, 1, 6, 0),
    ],
    poses: [
      [0, '옥타곤 대치'],
      [20, '★모랄레스 1R 블리츠 피스톤 잽!'],
      [38, '모랄레스 강타 ↔ 프라치스 냉혈 풀슬립!'],
      [54, '★프라치스 카운터 체크 훅 적중!'],
      [80, '★필살 · 에드워즈식 레이저 왼손 KO!!'],
      [124, '공식 승인 KO #1 매트 붕괴 · 워크오프'],
    ],
    afterimage: { windows: [[51, 58], [76, 86]], trails: [[3, '#065f46', .24], [1, '#10b981', .44], [1, '#fef08a', .40]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-pra-mor-pocket-crosscounter',
    ownerId: 'michael_morales',
    ownerKo: '프라치스 vs 모랄레스',
    isDuelScene: true,
    duelPair: ['carlos_prates', 'michael_morales'],
    ko: '[프라치스 vs 모랄레스 ③] 수소폭탄 vs 원자폭탄 포켓 난타전 — 동시 크로스카운터 정면 충돌 · 슬립 어퍼컷!!',
    tier: 6,
    count: 152,
    description: '두 KO 괴물이 초근접 포켓에서 정면 격돌! 프라치스의 날카로운 리드 체크 훅과 모랄레스의 리버 바디훅이 교차한 직후, 두 파이터의 강타가 동일 프레임에 정면 충돌(동시 크로스카운터)! 이어 프라치스의 추격 2연타를 모랄레스가 깊게 슬립해 션 브래디전 라이징 어퍼컷으로 반격한다.',
    beats: [
      b('hook', 22, 3, 1, 3, 0),
      b('body', 40, 3, 1, 3, 1),
      b('straight', 64, 4, 1, 6, 'both'),
      b('straight', 90, 3, 1, 3, 0),
      b('slip', 105, 1, 0, 2, 1),
      b('upper', 116, 4, 1, 6, 1),
    ],
    poses: [
      [0, '초근접 포켓 대치'],
      [22, '★프라치스 리드 체크 훅 적중!'],
      [40, '★모랄레스 포켓 리버 바디훅!'],
      [64, '★★수소폭탄 vs 원자폭탄 동시 크로스카운터!!'],
      [90, '★프라치스 추격 스트레이트!'],
      [105, '모랄레스 2타 초저각 딥 슬립!'],
      [116, '★모랄레스 UFC 322 라이징 어퍼컷 반격!!'],
    ],
    afterimage: { windows: [[60, 69], [87, 94], [112, 121]], trails: [[3, '#3b0764', .24], [1, '#fef08a', .46], [1, '#10b981', .40]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-pra-mor-knee-vs-judo-slam',
    ownerId: 'michael_morales',
    ownerKo: '프라치스 vs 모랄레스',
    isDuelScene: true,
    duelPair: ['carlos_prates', 'michael_morales'],
    ko: '[프라치스 vs 모랄레스 ④] 래드키식 복부 요격 니킥 ↔ 모랄레스 유도 3단 더블렉 슬램 · 풀마운트 파운딩!!',
    tier: 6,
    count: 158,
    description: '프라치스의 그래플링 약점을 노려 모랄레스가 레벨체인지 태클을 찌르자, 프라치스가 UFC 루이빌 래드키전 그대로 날카로운 상향 요격 니킥을 꽂아 넣는다! 그러나 87kg 유도 3단 베이스의 모랄레스가 충격을 버티고 185cm 프라치스를 공중으로 들어 매트에 내리꽂은 뒤 풀마운트 2연타 파운딩으로 제압한다.',
    beats: [
      b('knee', 28, 4, 0, 4, 0),
      b('shoot', 54, 2, 0, 3, 1),
      b('lift', 74, 3, 0, 3, 1),
      b('slam', 98, 4, 0, 7, 1),
      b('pound', 124, 4, 0, 5, 1),
      b('pound', 146, 4, 0, 6, 1),
    ],
    poses: [
      [0, '레벨체인지 압박 대치'],
      [28, '★프라치스 래드키식 상향 요격 니킥!'],
      [54, '모랄레스 유도 베이스 돌파 · 더블렉 포획!'],
      [74, '★185cm 하이-크로치 공중 리프트!'],
      [98, '★옥타곤 매트 슬램 폭발!!'],
      [124, '★풀마운트 해머 파운딩 1타!!'],
      [146, '★풀마운트 피니시 파운딩 2타!!'],
    ],
    afterimage: { windows: [[25, 32], [72, 101], [120, 128], [142, 150]], trails: [[3, '#3b0764', .24], [1, '#a855f7', .44], [1, '#10b981', .38]], both: true },
    slamFrames: [98, 124, 146],
  },
  {
    id: 'duel-pra-mor-double-spin-war',
    ownerId: 'carlos_prates',
    ownerKo: '프라치스 vs 모랄레스',
    isDuelScene: true,
    duelPair: ['carlos_prates', 'michael_morales'],
    ko: '[프라치스 vs 모랄레스 ⑤] 360° 스피닝 백엘보 맞대결 — 매그니전 스핀 ↔ UFC 319 제프 닐식 역스핀 KO!!',
    tier: 6,
    count: 156,
    description: 'UFC 웰터급 양대 스피닝 백엘보 KO 아티스트의 꿈의 대결! 프라치스의 묵직한 타이 바디킥에 맞서 모랄레스가 UFC 베가스 96 매그니전 360° 백금발 스피닝 백엘보를 터뜨리지만, 이를 버텨낸 프라치스가 회수 빈틈을 파고들어 UFC 319 제프 닐전 360° 역스피닝 백엘보 카운터 KO(승인 KO #6)로 경기를 끝낸다.',
    beats: [
      b('round', 22, 3, 1, 3, 0),
      b('elbow', 54, 4, 1, 4, 1),
      b('elbow', 94, 4, 1, 6, 0),
    ],
    poses: [
      [0, '옥타곤 메인 이벤트 대치'],
      [22, '★프라치스 묵직한 타이 바디킥!'],
      [46, '모랄레스 360° 백금발 턴 장전'],
      [54, '★모랄레스 매그니전 360° 스피닝 백엘보!!'],
      [86, '프라치스 360° 역회전 카운터 피벗'],
      [94, '★★프라치스 UFC 319 역스피닝 백엘보 KO!!'],
      [136, '공식 승인 KO #6 스탠키 폴드 레그 · 워크오프'],
    ],
    afterimage: { windows: [[19, 25], [46, 58], [86, 99]], trails: [[3, '#065f46', .24], [1, '#fef08a', .44], [1, '#a855f7', .40]], both: true },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ①: duel-pra-mor-range-chess (152F)
//   F0..52  : Prates (A) 78" Thai Lead Teep@22 -> DANGER Shin Outside Calf Kick@44 (ZERO fake face-X on Morales!)
//   F53..151: Morales (B) explodes across range -> 79" Rifle Jab@74 -> Deep Pocket Uppercut@94 -> Power Cross@116!
// ═════════════════════════════════════════════════════════════════════════════
function duelRangeChess(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 134, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const kickDist = Math.round(Math.max(8, baseGap - 57 * aLeg));
  // 5px wider boxing daylight than 45*bLeg so Morales's jab & rising uppercut never muddle into Prates's guard!
  const blitzDist = Math.round(Math.max(14, baseGap - 51 * bLeg));

  // Prates (A) motion states: Teep@22 + Calf@44 -> Absorbs Jab@74 -> Fires Counter Jab@88 (ducked under by Morales!) -> Absorbs Uppercut@94 + Power Cross@116!
  const aTeepW = pulse(f, 12, 22, 31);
  const aCalfW = pulse(f, 34, 44, 54);
  const aJabHit = clean ? hitRecoil(f, 74, 76, 84, R, 0.86) : 0;
  const aRetJabW = pulse(f, 82, 88, 93);
  const aUpHit = clean ? hitRecoil(f, 94, 97, 108, R, 0.86) : 0;
  const aCrHit = clean ? (f < 116 ? 0 : f <= 130 ? 1.0 : 0.72 * (1 - phase(f, 130, 142))) : 0;
  const aPush = clean
    ? (whipEase(phase(f, 74, 83)) * 5 + whipEase(phase(f, 94, 104)) * 7 + whipEase(phase(f, 116, 130)) * 22) * (1 - ease(phase(f, 134, 146)))
    : evade ? phase(f, 66, 76) * (1 - phase(f, 126, 138)) * 22 : 0;
  const aGp = guard ? Math.max(pulse(f, 71, 74, 83), pulse(f, 91, 94, 104), pulse(f, 113, 116, 128)) : 0;
  const aAdv = whipEase(phase(f, 4, 12)) * kickDist * (1 - ease(phase(f, 59, 69)));

  // Morales (B) motion states: Unmistakable Teep pushback@22 + Calf leg-buckle@44 -> Explosive 79" Blitz (Jab@74 -> Deep Duck under Prates counter@88 -> Upper@94 -> Cross@116)!
  const bTeepHit = clean ? hitRecoil(f, 22, 25, 34, R, 0.88) : 0;
  const bCalfH = clean ? hitRecoil(f, 44, 46, 56, R, 0.90) : 0;
  const bStepBack = clean ? (hitRecoil(f, 22, 26, 56, R, 0.45) * 4 + whipEase(phase(f, 22, 31)) * 6) * (1 - ease(phase(f, 56, 66))) : 0;
  const bAdv = whipEase(phase(f, 56, 68)) * blitzDist * (1 - ease(phase(f, 132, 146)));
  const bJabW = pulse(f, 66, 74, 82);
  const bDip = coilEase(phase(f, 81, 88)) * (1 - whipEase(phase(f, 89, 94)));
  const bUpW = pulse(f, 88, 94, 103);
  const bCrCoil = coilEase(phase(f, 103, 110)) * (1 - phase(f, 110, 116));
  const bCrW = pulse(f, 110, 116, 128);

  const aX = a0.hip[0] + d * (aAdv - aPush);
  // Grounded impact weight (NEVER lift hip upward -4.5px on uppercut -> ZERO bobblehead vertical pop-up!)
  const aY = a0.hip[1] + (1.6 * aTeepW + 1.6 * aCalfW + 2.8 * aJabHit + 3.2 * aUpHit + 5.2 * aCrHit + (guard ? 4 * aGp : 0)) * aLeg;
  const aLean = -10 * aTeepW - 7 * aCalfW + 8 * aRetJabW + (clean ? (-16 * aJabHit - 25 * aUpHit - 30 * aCrHit) : evade ? -14 : -10 * aGp);
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: -8 * aTeepW + 10 * aCalfW + 6 * aRetJabW - 10 * aCrHit,
    headDelta: clean ? (-18 * aJabHit - 26 * aUpHit - 28 * aCrHit) : 0,
  });
  if (clean && (aJabHit > 0.30 || aUpHit > 0.30 || aCrHit > 0.30)) {
    const hMax = Math.max(aJabHit * 0.72, aUpHit, aCrHit);
    snapHead(a, -3.4 * hMax, -2.6 * aUpHit - 2.0 * aCrHit - 1.0 * aJabHit);
  }

  const bX = b0.hip[0] + bd * (bAdv - bStepBack);
  // Deep athletic slip/duck at F88 (+16.5px hip crouch, +24deg lean -> wide sky gap beneath Prates's counter jab!)
  const bY = b0.hip[1] + (5.2 * bTeepHit + 7.5 * bCalfH + 16.5 * bDip - 1.5 * bUpW + 2.2 * bCrCoil + 2.6 * bCrW) * bLeg;
  const bLean = -19 * bTeepHit + 21 * bCalfH + 8 * bJabW + 24 * bDip - 7 * bUpW - 5 * bCrCoil + 12 * bCrW;
  let b = rigBody(b0, [bX, bY], bLean, {
    pelvisDelta: -10 * bTeepHit + 12 * bCalfH + 8 * bJabW - 8 * bUpW - 6 * bCrCoil + 14 * bCrW,
    headDelta: -12 * bTeepHit + 10 * bCalfH - bLean * 0.22,
  });

  // Grounded footwork for A (Teep@22 & Calf@44 from SAME planted foot; return starts at F59 AFTER F58 calf landing -> M1=0!)
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, clean ? [
    [4, 12, af0 + d * kickDist, 3.6],
    [59, 69, af0, 3.6],
    [75, 83, af0 - d * 5, 3.4],
    [95, 104, af0 - d * 12, 3.8],
    [117, 130, af0 - d * 34, 4.8],
    [134, 145, af0, 4.2],
  ] : [
    [4, 12, af0 + d * kickDist, 3.6],
    [59, 69, af0, 3.6],
  ], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, clean ? [
    [5, 13, af1 + d * (kickDist - 3), 3.4],
    [60, 70, af1, 3.6],
    [77, 85, af1 - d * 5, 3.4],
    [97, 106, af1 - d * 12, 3.6],
    [119, 132, af1 - d * 34, 4.4],
    [136, 147, af1, 4.2],
  ] : [
    [5, 13, af1 + d * (kickDist - 3), 3.4],
    [60, 70, af1, 3.6],
  ], f, R), R);

  // Beat 1: Prates Thai Lead Teep (j=0 lead leg -> solar plexus, smooth 9F return -> T1=0!)
  const teepTarg = clean ? [b.hip[0] - d * 2.0, b.hip[1] - 13.0] : [a.hip[0] + d * 42, a.hip[1] - 12];
  const teepOn = applySmoothKickLeg(a, a0, 0, teepTarg, f, 12, 17, 22, 25, 34, R, {
    chambDx: 10, chambDy: 8, retDx: 10, retDy: 14, hitPitch: -18, stretch: 1.06, scaleFoot: 1.24,
  });

  // Beat 2: Prates DANGER Shin Outside Calf Kick (j=1 rear leg, open rear-whip chamber -> mid-calf, smooth 11F return -> T1=0!)
  const calfTarg = clean
    ? [b.knees[0][0] + d * 1.5, Math.min(133, b.knees[0][1] + 7.5)]
    : [a.hip[0] + d * 42, 129];
  const calfOn = applySmoothKickLeg(a, a0, 1, calfTarg, f, 34, 39, 44, 47, 58, R, {
    chambDx: -11, chambDy: 20, retDx: 8, retDy: 21, hitPitch: 28, stretch: 1.06, scaleFoot: 1.18,
  });

  // Grounded footwork for B (Morales: Teep push -> dramatic Calf leg-buckle -> Explosive forward Blitz planted BEFORE F74..116!)
  if (clean && bCalfH > 0.04) {
    placeLeg(b, b0, 0, [bf0 - bd * (8 + 15.0 * bCalfH), groundY - 8.5 * bCalfH], -28 * bCalfH, false, 18, true);
    b.knees[0] = [b.knees[0][0] - bd * 6.5 * bCalfH, b.knees[0][1] + 2.8 * bCalfH];
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, clean ? [
      [22, 31, bf0 - bd * 8, 3.6],
      [56, 67, bf0 + bd * blitzDist, 4.2],
      [132, 144, bf0, 4.0],
    ] : [
      [56, 67, bf0 + bd * blitzDist, 4.2],
      [132, 144, bf0, 4.0],
    ], f, R), R);
  }
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, clean ? [
    [24, 33, bf1 - bd * 8, 3.4],
    [58, 69, bf1 + bd * blitzDist, 4.0],
    [134, 146, bf1, 4.0],
  ] : [
    [58, 69, bf1 + bd * blitzDist, 4.0],
    [134, 146, bf1, 4.0],
  ], f, R), R);

  // Prates (A) Arms: Muay Thai balance during kicks -> Counter Jab@88 over Morales's duck! -> Clean open stagger on impacts!
  const ag0W = plus(a.shoulders[0], d * 10, 2.5), ag0P = plus(a.shoulders[0], -d * 4, 15);
  const ag1W = plus(a.shoulders[1], d * 12, 1.5), ag1P = plus(a.shoulders[1], -d * 2, 15);
  // Counter jab sailing CLEARLY ABOVE Morales's deep crouch at F88 (high arc + reach-clamped + farForearmOverlay -> 100% visible glove!)
  const aRetJabCock = plus(a.shoulders[1], d * 9, 1.5);
  const aRetJabTargetX = a.shoulders[1][0] + d * Math.min(35, Math.max(22, (b.head[0] - a.shoulders[1][0]) * d + 12.0));
  const aRetJabAim = [aRetJabTargetX, Math.min(a.head[1] - 6.5, b.head[1] - 19.5)];
  let aRetJab1 = { pt: ag1W, drive: 0, active: false };
  if (f > 80 && f < 95) {
    aRetJab1.active = true;
    if (f < 83) { aRetJab1.pt = mix(ag1W, aRetJabCock, ease(phase(f, 80, 83))); }
    else if (f <= 88) { const t = ease(phase(f, 83, 88)); aRetJab1.pt = mix(aRetJabCock, aRetJabAim, t); aRetJab1.drive = t; }
    else if (f <= 90) { aRetJab1.pt = aRetJabAim; aRetJab1.drive = 1; }
    else { const t = ease(phase(f, 90, 95)); aRetJab1.pt = mix(aRetJabAim, ag1W, t); aRetJab1.drive = 1 - t; }
  }
  if (teepOn || calfOn) {
    const bw = Math.max(aTeepW, aCalfW);
    setArmAnatomical(a, a0, 0, mix(ag0W, plus(a.shoulders[0], -d * 3.0, 12.5), bw), plus(a.shoulders[0], -d * 6, 17), R);
    setArmAnatomical(a, a0, 1, mix(ag1W, plus(a.shoulders[1], d * 14, 1.0), bw), ag1P, R);
  } else if (guard && aGp > 0.15) {
    blendDefArmsToIdle(a, a0, plus(a.head, d * 9, 0), plus(a.shoulders[0], -d * 5, 13), plus(a.head, d * 12, 1), plus(a.shoulders[1], -d * 4, 14), 1 - Math.min(1, aGp), R);
  } else if (clean && (aJabHit > 0.12 || aUpHit > 0.12 || aCrHit > 0.12)) {
    // Open guard cleanly downward on face impact so Morales's jab/uppercut/cross glove reads in 100% crisp daylight!
    const sW = Math.max(aJabHit, aUpHit, aCrHit);
    setArmAnatomical(a, a0, 0, mix(ag0W, plus(a.shoulders[0], -d * 4, 13), sW), plus(a.shoulders[0], -d * 6, 18), R);
    setArmAnatomical(a, a0, 1, mix(ag1W, plus(a.shoulders[1], d * 12, 11), sW), plus(a.shoulders[1], -d * 2, 17), R);
  } else if (aRetJab1.active) {
    applySigPunch(a, a0, 1, aRetJab1.pt, ag1P, { drive: aRetJab1.drive, sakuga: false }, R);
    setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
  } else {
    setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
    setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
  }

  // Morales (B) Arms: Brace on Teep/Calf -> 79" Rifle Jab@74 (j=1 farArm) -> Steep Rising Uppercut@94 (j=0 L-bend) -> Power Cross@116 (j=1 farArm)!
  const bg0W = plus(b.shoulders[0], bd * 10, 2.5), bg0P = plus(b.shoulders[0], -bd * 4, 15);
  const bg1W = plus(b.shoulders[1], bd * 12, 1.5), bg1P = plus(b.shoulders[1], -bd * 2, 15);
  const tJawA = clean ? [a.head[0] - bd * 1.0, a.head[1] + 0.5] : guard ? [a.fists[0][0] - bd * 2, a.head[1] + 1.5] : [b.head[0] + bd * 44, b.head[1] + 1];
  const tUpChinA = clean
    ? [a.head[0] - bd * 2.5, a.head[1] + 4.5]
    : [b.shoulders[0][0] + bd * 22, b.head[1] + 1];

  const bJab1 = strikeWrist(bg1W, plus(b.shoulders[1], bd * 6, 2.5), tJawA, f, 65, 70, 74, 76, 84, R);
  const bUp0 = strikeWrist(bg0W, plus(b.shoulders[0], bd * 2.5, 22.0), tUpChinA, f, 81, 88, 94, 97, 105, R, bd * 2.0, 12.0);
  const bCr1 = strikeWrist(bg1W, plus(b.shoulders[1], bd * 4.0, 6.5), tJawA, f, 104, 110, 116, 120, 132, R, bd * 3.0, -3.0);

  if (bUp0.active) {
    // Crisp 90° L-bend steep rising pocket uppercut (0px face occlusion!)
    setArmAnatomical(b, b0, 0, bUp0.pt, strikePole(bg0P, plus(b.shoulders[0], bd * 8.0, 24.5), f, 81, 88, 97, 105, R), R);
    b.handDrive = [bUp0.drive, 0];
    b.drive = bUp0.drive;
    if (clean && (f === 94 || f === 95)) b.impactGlove = { hand: 0, length: f === 94 ? 1.34 : 1.16, width: f === 94 ? 1.20 : 1.08 };
    setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
  } else if (bCr1.active) {
    applySigPunch(b, b0, 1, bCr1.pt, strikePole(bg1P, plus(b.shoulders[1], bd * 6, 13), f, 104, 110, 120, 132, R), {
      drive: bCr1.drive, sakuga: clean && (f === 116 || f === 117),
      scale: f === 116 ? 1.36 : f === 117 ? 1.14 : 1,
      gloveScale: f === 116 ? 1.48 : f === 117 ? 1.22 : 1,
    }, R);
    setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd * 7.5, 5.5), bg0P, R);
  } else if (bJab1.active) {
    applySigPunch(b, b0, 1, bJab1.pt, bg1P, {
      drive: bJab1.drive, sakuga: clean && f === 74,
      scale: f === 74 ? 1.24 : 1, gloveScale: f === 74 ? 1.34 : 1,
    }, R);
    setArmAnatomical(b, b0, 0, bg0W, bg0P, R);
  } else if (clean && (bTeepHit > 0.10 || bCalfH > 0.04)) {
    const rw = Math.max(bTeepHit, bCalfH);
    blendDefArmsToIdle(b, b0, plus(b.head, bd * 5, 11), plus(b.shoulders[0], -bd * 5, 15), plus(b.head, bd * 10, 12), plus(b.shoulders[1], -bd * 4, 16), 1 - rw * 0.72, R);
  } else {
    setArmAnatomical(b, b0, 0, bg0W, bg0P, R);
    setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
  }

  // Disciplined Anti-Manic Expressions (ZERO fake hurt-face on Teep/Calf Kick! Prates stays fierce on counter jab@88, NEVER passive pokerface!)
  if (clean && (aJabHit > 0.10 || aUpHit > 0.10 || aCrHit > 0.10)) {
    a.hurt = ((f >= 74 && f <= 78) || (f >= 94 && f <= 99) || (f >= 116 && f <= 123)) ? 1 : 0;
    a.expression = 'hurt'; a.roar = 0;
  } else if (f >= 14 && f <= 93) {
    a.hurt = 0; a.expression = 'fierce'; a.roar = 0; // Icy Prates sniper grit (Col 7)
  } else {
    a.hurt = 0; a.expression = 0; a.roar = 0;
  }

  if ((f >= 92 && f <= 97) || (f >= 113 && f <= 121)) {
    b.hurt = 0; b.expression = 'fierce'; b.roar = 1; // Morales V-brow roar ONLY on uppercut & power cross peaks (15F = 9.9%)!
  } else if (f >= 20 && f <= 128) {
    // Non-null 'fierce' during Teep/Calf ensures skill-player NEVER injects hurt-face on leg/midsection strikes!
    b.hurt = 0; b.expression = 'fierce'; b.roar = 0;
  } else {
    b.hurt = 0; b.expression = 0; b.roar = 0;
  }

  if (f >= 134) {
    const bt = ease(phase(f, 134, 151));
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const aAttacking = f <= 55;
  const hitVictim = aAttacking ? 1 : 0;
  const point = f <= 31 ? a.feet[0].slice()
    : f <= 55 ? a.feet[1].slice()
    : f <= 84 ? b.fists[1].slice()
    : f <= 105 ? b.fists[0].slice()
    : b.fists[1].slice();

  let impactFrame = null;
  if (clean && (f === 22 || f === 44)) {
    impactFrame = { phase: 0, ink: '#061510', accent: f === 44 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 };
  } else if (clean && (f === 74 || f === 94 || f === 95 || f === 116 || f === 117)) {
    impactFrame = { phase: (f === 95 || f === 117) ? 1 : 0, ink: '#140826', accent: (f === 94 || f === 116) ? '#a78bfa' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.18 };
  }
  const defenderFlash = clean ? (
    f === 22 ? 0.68 : f === 44 ? 0.78 :
    f === 74 ? 0.68 : f === 94 ? 0.90 : f === 95 ? 0.44 :
    f === 116 ? 0.96 : f === 117 ? 0.48 : 0
  ) : 0;
  const hitstopJitter = clean && ((f >= 45 && f <= 47) || (f >= 95 && f <= 98) || (f >= 117 && f <= 121)) ? (f % 2 ? 2.3 : -2.0) : 0;
  // NEVER apply sy>1.0 vertical stretch (prevents FX-OFF bobblehead pop-up above octagon fence rail!)
  const defenderSquash = null;
  const isRetJab = f >= 84 && f <= 91;
  const order = (aAttacking || isRetJab) ? [1, 0] : [0, 1];
  // During F84..91 counter-jab over Morales's duck, draw Prates's far forearm+glove (`[0, 64]`) cleanly ON TOP -> 100% visible whiff glove!
  const layers = isRetJab
    ? [[1, 63], [0, 63], [0, 64]]
    : aAttacking ? [[1, 63], [0, 63]] : [[0, 63], [1, 63]];
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ②: duel-pra-mor-blitz-sniper-ko (154F)
//   F0..44  : Morales (B) R1 Jab@20 + Overcommitted Wide Hook@38 -> Prates (A) Icy Lean-Back Muay Thai Pull-Slip!
//   F45..95 : Prates (A) Check Hook@54 -> UFC 322 Leon Edwards Laser Straight Left Sniper KO@80!
//   F96..153: Morales (B) collapses into Official KO #1 (`KO_01_BROKEN_SPRING_SUPINE`, G8=0) + Prates Icy Deadpan Walk-Off!
// ═════════════════════════════════════════════════════════════════════════════
function duelBlitzSniperKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 134, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Crisp ~56px boxing daylight (ZERO overlapping feet, ZERO chest collision, ZERO hidden striking glove!)
  const closeDist = Math.round(Math.max(10, baseGap - 56 * bLeg));

  // ACT 1 & 2 (F0..95) OR non-clean full clip
  if (!clean || f <= 95) {
    const bAdv = whipEase(phase(f, 5, 17)) * closeDist * (1 - ease(phase(f, 112, 132)));
    const bPushBack = clean
      ? (whipEase(phase(f, 54, 65)) * 12 + whipEase(phase(f, 80, 94)) * 18)
      : evade ? phase(f, 46, 54) * (1 - phase(f, 106, 122)) * 22 : 0;

    const bJabW = pulse(f, 12, 20, 27);
    const bHkCoil = coilEase(phase(f, 25, 31)) * (1 - phase(f, 31, 38));
    const bHkW = pulse(f, 31, 38, 46);
    // Instant check-hook recoil@54 + lingering stunned stagger through F76 (NEVER snaps back to calm pokerface at F72!)
    const bHit1 = clean ? hitRecoil(f, 54, 57, 79, R, 0.88) : 0;
    const bStunHold = clean && f >= 60 && f < 80 ? 0.52 * (1 - 0.15 * phase(f, 60, 79)) : 0;
    const bStagger = Math.max(bHit1, bStunHold);
    const bHit2 = clean ? (f < 80 ? 0 : f === 80 ? 0.90 : 1.0) : 0;
    const bGp = guard ? Math.max(pulse(f, 51, 54, 65), pulse(f, 77, 80, 92)) : 0;

    const aJabHit = clean ? hitRecoil(f, 20, 22, 29, R, 0.86) : 0;
    const aPullSlip = coilEase(phase(f, 30, 38)) * (1 - whipEase(phase(f, 44, 50)));
    const aCheckW = pulse(f, 48, 54, 64);
    const aSnipCoil = coilEase(phase(f, 64, 72)) * (1 - phase(f, 72, 80));
    const aSnipW = pulse(f, 73, 80, 94);
    const aStepIn = (whipEase(phase(f, 46, 54)) * 2 + whipEase(phase(f, 67, 76)) * 8) * (1 - ease(phase(f, 114, 132)));

    const aX = a0.hip[0] + d * (aStepIn - 7.0 * aPullSlip);
    const aY = a0.hip[1] + (2.5 * aJabHit + 5.0 * aPullSlip + 3.2 * aSnipCoil + 1.8 * aSnipW) * aLeg;
    const aLean = -15 * aJabHit - 32 * aPullSlip + 14 * aCheckW - 12 * aSnipCoil + 14 * aSnipW;
    let a = rigBody(a0, [aX, aY], aLean, {
      pelvisDelta: -14 * aPullSlip + 14 * aCheckW - 10 * aSnipCoil + 16 * aSnipW,
      headDelta: -16 * aJabHit - 14 * aPullSlip,
    });
    if (clean && aJabHit > 0.30) snapHead(a, -2.5 * aJabHit, -1.2 * aJabHit);

    const bX = b0.hip[0] + bd * (bAdv - bPushBack);
    const bY = b0.hip[1] + (2.5 * bHkCoil + 4.8 * bStagger + 8.5 * bHit2 + (guard ? 4 * bGp : 0)) * bLeg;
    const bLean = 9 * bJabW - 8 * bHkCoil + 16 * bHkW + (clean ? (-24 * bStagger - 30 * bHit2) : evade ? -12 : -9 * bGp);
    let b = rigBody(b0, [bX, bY], bLean, {
      pelvisDelta: 10 * bHkW - 10 * bHit2,
      headDelta: clean ? (-22 * bStagger - 28 * bHit2) : 0,
    });
    if (clean && (bStagger > 0.35 || bHit2 > 0.35)) {
      snapHead(b, -3.4 * Math.max(bStagger, bHit2), -2.4 * Math.max(bStagger, bHit2));
    }

    // Grounded footwork for BOTH fighters
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
      [46, 54, af0 + d * 2, 3.6],
      [67, 76, af0 + d * 10, 4.0],
      [114, 130, af0, 4.0],
    ], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
      [48, 56, af1 + d * 2, 3.6],
      [69, 78, af1 + d * 10, 3.8],
      [116, 132, af1, 4.0],
    ], f, R), R);

    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, clean ? [
      [5, 16, bf0 + bd * closeDist, 4.4],
      [54, 64, bf0 + bd * (closeDist - 12), 4.0],
      [80, 93, bf0 + bd * (closeDist - 30), 4.4],
    ] : [
      [5, 16, bf0 + bd * closeDist, 4.4],
      [112, 130, bf0, 4.2],
    ], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, clean ? [
      [7, 18, bf1 + bd * closeDist, 4.2],
      [56, 66, bf1 + bd * (closeDist - 12), 3.8],
      [82, 95, bf1 + bd * (closeDist - 30), 4.2],
    ] : [
      [7, 18, bf1 + bd * closeDist, 4.2],
      [114, 132, bf1, 4.2],
    ], f, R), R);

    // Morales (B) Arms: Fast Lead Jab@20 (j=1 farArm) -> Wide Overcommitted Hook@38 whistling CLEARLY HIGH over Prates's pull-slipped head!
    const bg0W = plus(b.shoulders[0], bd * 10, 3), bg0P = plus(b.shoulders[0], -bd * 4, 15);
    const bg1W = plus(b.shoulders[1], bd * 12, 2), bg1P = plus(b.shoulders[1], -bd * 2, 15);
    const bJab1 = strikeWrist(bg1W, plus(b.shoulders[1], bd * 6, 3), [a.head[0] - bd * 1.5, a.head[1] + 1.0], f, 10, 15, 20, 22, 29, R);
    const bWild0 = strikeWrist(bg0W, plus(b.shoulders[0], -bd * 7, 3), [a.head[0] + bd * 13.0, a.head[1] - 11.5], f, 26, 32, 38, 40, 48, R, bd * 3, -6);

    if (guard && bGp > 0.15) {
      blendDefArmsToIdle(b, b0, plus(b.head, bd * 8, 1), plus(b.shoulders[0], -bd * 5, 13), plus(b.head, bd * 11, 2), plus(b.shoulders[1], -bd * 4, 14), 1 - Math.min(1, bGp), R);
    } else if (clean && bHit2 > 0.10) {
      // Shocked KO arms splaying cleanly wide-down as Morales's head rockets back at F80..95!
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -bd * 5, 12), plus(b.shoulders[0], -bd * 7, 18), R);
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 14, 11), plus(b.shoulders[1], -bd * 2, 18), R);
    } else if (clean && bStagger > 0.15) {
      // Broken staggered guard hanging low so BOTH Check Hook@54 AND Sniper Coil@72 read with 100% open daylight!
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd * 4, 13), plus(b.shoulders[0], -bd * 5, 18), R);
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 10, 11), plus(b.shoulders[1], -bd * 3, 17), R);
    } else {
      if (bWild0.active) {
        setArmAnatomical(b, b0, 0, bWild0.pt, bg0P, R);
        b.handDrive = [bWild0.drive, bJab1.active ? bJab1.drive : 0];
      } else {
        setArmAnatomical(b, b0, 0, bg0W, bg0P, R);
      }
      if (bJab1.active) {
        applySigPunch(b, b0, 1, bJab1.pt, bg1P, { drive: bJab1.drive, sakuga: f === 20, scale: f === 20 ? 1.24 : 1, gloveScale: f === 20 ? 1.34 : 1 }, R);
      } else {
        setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
      }
    }

    // Prates (A) Arms: Pull-Slip -> Sharp Check Hook@54 (j=1 farArm) -> Dramatic Sniper Coil@72 -> Leon Edwards Laser Left Sniper KO@80 (j=1 farArm right on JAW!)
    const ag0W = plus(a.shoulders[0], d * 10, 3), ag0P = plus(a.shoulders[0], -d * 4, 15);
    const ag1W = plus(a.shoulders[1], d * 12, 2), ag1P = plus(a.shoulders[1], -d * 2, 15);
    const tJawB = clean ? [b.head[0] - d * 1.5, b.head[1] + 0.5] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5] : [a.head[0] + d * 44, a.head[1] + 1];
    const aCheck1 = strikeWrist(ag1W, plus(a.shoulders[1], d * 2, 6), tJawB, f, 45, 50, 54, 57, 64, R, d * 4, -4);
    // Deep visible rear-hand sniper chamber at F72 (`-d*4, +7`) before launching laser straight at F80!
    const aSniper1 = strikeWrist(ag1W, plus(a.shoulders[1], -d * 4.5, 7.5), tJawB, f, 65, 72, 80, 84, 95, R);

    if (aSniper1.active) {
      applySigPunch(a, a0, 1, aSniper1.pt, strikePole(ag1P, plus(a.shoulders[1], d * 6, 13), f, 65, 72, 84, 95, R), {
        drive: aSniper1.drive, sakuga: clean && (f === 80 || f === 81),
        scale: f === 80 ? 1.44 : f === 81 ? 1.18 : 1,
        gloveScale: f === 80 ? 1.60 : f === 81 ? 1.24 : 1,
      }, R);
      // Tuck Prates's non-punching near arm down-back by ribs -> ZERO chest X-arm clutter!
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], -d * 1.5, 11.5), plus(a.shoulders[0], -d * 5, 17), R);
    } else if (aCheck1.active) {
      applySigPunch(a, a0, 1, aCheck1.pt, strikePole(ag1P, plus(a.shoulders[1], d * 5, 13), f, 45, 50, 57, 64, R), {
        drive: aCheck1.drive, sakuga: clean && (f === 54 || f === 55),
        scale: f === 54 ? 1.36 : f === 55 ? 1.14 : 1,
        gloveScale: f === 54 ? 1.48 : f === 55 ? 1.20 : 1,
      }, R);
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], -d * 1.0, 11.0), plus(a.shoulders[0], -d * 5, 17), R);
    } else if (aPullSlip > 0.10) {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 6, 10), plus(a.shoulders[0], -d * 5, 17), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 12, 4), ag1P, R);
    } else if (clean && aJabHit > 0.15) {
      setArmAnatomical(a, a0, 0, mix(ag0W, plus(a.shoulders[0], -d * 3, 12), aJabHit), plus(a.shoulders[0], -d * 5, 17), R);
      setArmAnatomical(a, a0, 1, mix(ag1W, plus(a.shoulders[1], d * 11, 10), aJabHit), ag1P, R);
    } else {
      setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
      setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
    }

    // Expressions: Prates icy deadpan sniper (Col 7 grit on pull-slip & coil -> Col 5 roar ONLY on F77..85 = 9F / 154F = 5.8%!)
    if (clean && f >= 20 && f <= 26) { a.hurt = 1; a.expression = 'hurt'; a.roar = 0; }
    else if (f >= 77 && f <= 85) { a.hurt = 0; a.expression = 'fierce'; a.roar = 1; }
    else if (f >= 30 && f <= 95) { a.hurt = 0; a.expression = 'fierce'; a.roar = 0; }
    else { a.hurt = 0; a.expression = 0; a.roar = 0; }

    // Morales stays visibly HURT/STUNNED from F54 all the way through F95 (NEVER reverts to blank pokerface at F72!)
    if (clean && f >= 54) { b.hurt = 1; b.expression = 'hurt'; b.roar = 0; }
    else if (f >= 34 && f <= 39) { b.hurt = 0; b.expression = 'fierce'; b.roar = 1; }
    else if (f >= 10 && f <= 48) { b.hurt = 0; b.expression = 'fierce'; b.roar = 0; }
    else { b.hurt = 0; b.expression = 0; b.roar = 0; }

    if (!clean && f >= 134) {
      const bt = ease(phase(f, 134, 153));
      a = blendToIdle(a, aIdle, bt);
      b = blendToIdle(b, bIdle, bt);
    }
    enforcePairElbows(a, a0, b, b0, R);

    const bAttacking = f <= 42;
    const hitVictim = bAttacking ? 0 : 1;
    const point = f <= 28 ? b.fists[1].slice()
      : f <= 42 ? b.fists[0].slice()
      : a.fists[1].slice();

    let impactFrame = null;
    if (clean && (f === 54 || f === 55)) {
      impactFrame = { phase: f - 54, ink: '#061510', accent: f === 54 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 };
    } else if (clean && (f === 80 || f === 81)) {
      impactFrame = { phase: f - 80, ink: '#061510', accent: f === 80 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.24 };
    }
    const defenderFlash = clean ? (
      f === 20 ? 0.56 : f === 54 ? 0.86 : f === 55 ? 0.42 :
      f === 80 ? 0.96 : f === 81 ? 0.48 : 0
    ) : 0;
    const hitstopJitter = clean && ((f >= 55 && f <= 58) || (f >= 81 && f <= 86)) ? (f % 2 ? 2.3 : -2.0) : 0;
    const defenderSquash = null;
    const order = bAttacking ? [0, 1] : [1, 0];
    const layers = bAttacking ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
  }

  // ACT 3 (F96..153): Morales (B) collapses smoothly into Official KO #1 (`KO_01_BROKEN_SPRING_SUPINE`, G8=0 & T1=0!)
  // while Prates (A) drops his hands into his Iconic Sleepy-Deadpan Walk-Off (`Col 0` neutral pokerface)!
  const bFallStart = rigBody(b0, [b0.hip[0] + bd * (closeDist - 30), b0.hip[1] + 8.5 * bLeg], -30, { headDelta: -28 });
  applyFlatStepLeg(bFallStart, b0, 0, { x: bf0 + bd * (closeDist - 30), y: 140.4, pitch: 0, grounded: true }, R);
  applyFlatStepLeg(bFallStart, b0, 1, { x: bf1 + bd * (closeDist - 30), y: 140.4, pitch: 0, grounded: true }, R);
  setArmAnatomical(bFallStart, b0, 0, plus(bFallStart.shoulders[0], -bd * 5, 12), plus(bFallStart.shoulders[0], -bd * 7, 18), R);
  setArmAnatomical(bFallStart, b0, 1, plus(bFallStart.shoulders[1], bd * 14, 11), plus(bFallStart.shoulders[1], -bd * 2, 18), R);

  const fallDt = f - 96;
  const koT = ease(phase(f, 96, 120));
  let b = buildKoCollapsePose(bFallStart, b0, fallDt, 0, koT, R, 'KO_01_BROKEN_SPRING_SUPINE');
  if (f <= 106) {
    // 10F progressive fall ease -> zero T1_TORSO_SNAP & clear mid-fall silhouette at F102!
    b = R.blendPosesClean(bFallStart, b, phase(f, 96, 106), b0);
  }
  b.hurt = 1;
  b.expression = (Math.abs(b.lean || 0) >= 62 || f >= 104) ? 'unconscious' : 'hurt';
  b.koSettled = f >= 122;
  b.koBouncing = f >= 119 && f < 122;

  // Prates (A) Icy Sleepy-Deadpan Walk-Off: steps calmly back, hands relax down by hips, Col 0 pokerface!
  const walkT = ease(phase(f, 96, 124));
  const aX = a0.hip[0] + d * (10 * (1 - walkT) - 6 * walkT);
  const a = rigBody(a0, [aX, a0.hip[1]], -3 * walkT, { headDelta: 0 });
  applyFlatStepLeg(a, a0, 0, dashFoot(af0 + d * 10, [[98, 122, af0 - d * 6, 4.0]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1 + d * 10, [[100, 124, af1 - d * 6, 4.0]], f, R), R);
  const ag0 = plus(a.shoulders[0], d * 10, 3), ag1 = plus(a.shoulders[1], d * 12, 2);
  const av0 = plus(a.shoulders[0], d * 4.5, 16.5), av1 = plus(a.shoulders[1], d * 9.5, 15.0);
  setArmAnatomical(a, a0, 0, mix(ag0, av0, walkT), plus(a.shoulders[0], -d * 4, 17), R);
  setArmAnatomical(a, a0, 1, mix(ag1, av1, walkT), plus(a.shoulders[1], d * 2, 17), R);
  a.expression = 0;
  a.roar = 0;
  enforcePairElbows(a, a0, b, b0, R, false, false);

  return { poses: [a, b], point: [b.hip[0], MAT_Y - 2], trail: [], impactFrame: null, hitstopJitter: 0, defenderSquash: null, defenderFlash: 0, hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ③: duel-pra-mor-pocket-crosscounter (152F)
//   F0..28  : Prates (A) JDM Short Cutting Thai Elbow@22 (`hitVictim: 1`)!
//   F29..47 : Morales (B) Heavy Pocket Liver Body Hook@40 (`hitVictim: 0`, ZERO fake head-snap!)
//   F48..78 : SIMULTANEOUS ANIME CROSS-COUNTER@64 (`hitVictim: 'both'` — BOTH `j=1` farArms smash jaw simultaneously, 0px face occlusion!)
//   F79..108: Prates (A) Counter Straight@90 (`hitVictim: 1`) -> Follow-up Straight@104 -> Morales Deep Slip!
//   F109..151: Morales (B) explodes from deep slip into UFC 322 Sean Brady 90° Steep Rising Uppercut@116 (`hitVictim: 0`)!
// ═════════════════════════════════════════════════════════════════════════════
function duelPocketCrosscounter(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 134, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Crisp full-extension boxing daylight (~64px) for clean F40 liver body hook, F64 cross-counter, and flush F116 rising uppercut!
  const halfClose = Math.round(Math.max(4, (baseGap - 64 * aLeg) * 0.42));

  // Prates holds ground through F116 contact before stepping back at F117 -> ZERO air-gap whiff on Morales's rising uppercut!
  const aStep = (whipEase(phase(f, 4, 15)) * halfClose + pulse(f, 15, 22, 29) * 4 - whipEase(phase(f, 66, 75)) * 6 + whipEase(phase(f, 79, 87)) * 5 - (clean ? whipEase(phase(f, 117, 128)) * 18 : 0)) * (1 - ease(phase(f, 130, 140)));
  // Morales steps slightly deeper (+19px) during his deep kneeling slip -> flush chin contact on F116 uppercut!
  const bStep = (whipEase(phase(f, 4, 15)) * halfClose + pulse(f, 30, 40, 47) * 3 - whipEase(phase(f, 66, 75)) * 6 + whipEase(phase(f, 96, 112)) * 19) * (1 - ease(phase(f, 130, 140)));

  // Prates (A) states
  const aElbW = pulse(f, 14, 22, 30);
  const aBodyHit = clean ? hitRecoil(f, 40, 43, 50, R, 0.90) : 0;
  const aClashCoil = coilEase(phase(f, 49, 56)) * (1 - phase(f, 56, 64));
  const aClashFire = pulse(f, 58, 64, 71);
  const aClashRecoil = clean ? hitRecoil(f, 65, 69, 78, R, 0.84) : 0;
  const aStr1W = pulse(f, 82, 90, 97);
  const aStr2W = pulse(f, 97, 105, 114);
  const aFinHit = clean ? hitRecoil(f, 116, 120, 138, R, 0.88) : 0;

  // Morales (B) states
  const bElbHit = clean ? hitRecoil(f, 22, 24, 31, R, 0.88) : 0;
  const bBodyCoil = coilEase(phase(f, 30, 36)) * (1 - phase(f, 36, 40));
  const bBodyFire = pulse(f, 36, 40, 48);
  const bClashCoil = coilEase(phase(f, 49, 56)) * (1 - phase(f, 56, 64));
  const bClashFire = pulse(f, 58, 64, 71);
  const bClashRecoil = clean ? hitRecoil(f, 65, 69, 78, R, 0.84) : 0;
  const bStr1Hit = clean ? hitRecoil(f, 90, 92, 99, R, 0.88) : 0;
  const bDeepSlip = coilEase(phase(f, 97, 105)) * (1 - whipEase(phase(f, 110, 116)));
  const bUpRise = f < 110 ? 0 : (f <= 124 ? whipEase(phase(f, 110, 116)) : 1 - ease(phase(f, 124, 136)));

  const aX = a0.hip[0] + d * aStep;
  // Subtle organic asymmetry on F56 coil & F64 cross-counter + head impact shock on F64 (never mirrored statues!)
  const aY = a0.hip[1] + (2.5 * aBodyHit + 4.0 * aClashCoil + 4.5 * aClashFire + 4.0 * aClashRecoil + 3.2 * aFinHit) * aLeg;
  const aLean = 11 * aElbW + 8 * aBodyHit - 8 * aClashCoil + 18 * aClashFire - 18 * aClashRecoil + 12 * aStr1W + 13 * aStr2W - 22 * aFinHit;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: 12 * aElbW - 8 * aBodyHit - 8 * aClashCoil + 18 * aClashFire + 12 * aStr1W,
    headDelta: -6 * aBodyHit - 10 * aClashFire - 16 * aClashRecoil - 24 * aFinHit,
  });
  if (clean && (aClashRecoil > 0.30 || aFinHit > 0.30)) {
    snapHead(a, -3.0 * Math.max(aClashRecoil, aFinHit), -2.4 * aFinHit - 1.8 * aClashRecoil);
  }

  const bX = b0.hip[0] + bd * bStep;
  const bY = b0.hip[1] + (3.6 * bElbHit + 10.0 * bBodyCoil + 12.0 * bBodyFire + 5.5 * bClashCoil + 6.5 * bClashFire + 4.0 * bClashRecoil + 4.0 * bStr1Hit + 15.0 * bDeepSlip + 4.5 * bUpRise) * bLeg;
  const bLean = -18 * bElbHit + 14 * bBodyCoil + 18 * bBodyFire - 6 * bClashCoil + 15 * bClashFire - 18 * bClashRecoil - 18 * bStr1Hit + 26 * bDeepSlip + 14 * bUpRise;
  let b = rigBody(b0, [bX, bY], bLean, {
    pelvisDelta: 16 * bBodyFire - 6 * bClashCoil + 15 * bClashFire + 14 * bDeepSlip + 16 * bUpRise,
    headDelta: -20 * bElbHit - 10 * bClashFire - 16 * bClashRecoil - 20 * bStr1Hit + 8 * bDeepSlip - 8 * bUpRise,
  });
  if (clean && (bElbHit > 0.30 || bClashRecoil > 0.30 || bStr1Hit > 0.30)) {
    snapHead(b, -3.0 * Math.max(bElbHit, bClashRecoil, bStr1Hit), -2.2 * Math.max(bElbHit, bClashRecoil, bStr1Hit));
  }

  // Grounded footwork for BOTH fighters
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, clean ? [
    [4, 14, af0 + d * halfClose, 4.2],
    [15, 22, af0 + d * (halfClose + 4), 3.4],
    [24, 30, af0 + d * halfClose, 3.2],
    [66, 74, af0 + d * (halfClose - 6), 4.0],
    [79, 87, af0 + d * (halfClose - 1), 3.6],
    [117, 127, af0 + d * (halfClose - 19), 4.6],
    [130, 140, af0, 4.2],
  ] : [
    [4, 14, af0 + d * halfClose, 4.2],
    [130, 140, af0, 4.2],
  ], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, clean ? [
    [6, 16, af1 + d * halfClose, 4.0],
    [16, 23, af1 + d * (halfClose + 4), 3.2],
    [25, 31, af1 + d * halfClose, 3.2],
    [68, 76, af1 + d * (halfClose - 6), 3.8],
    [81, 89, af1 + d * (halfClose - 1), 3.4],
    [119, 129, af1 + d * (halfClose - 19), 4.4],
    [132, 142, af1, 4.2],
  ] : [
    [6, 16, af1 + d * halfClose, 4.0],
    [132, 142, af1, 4.2],
  ], f, R), R);

  applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [
    [4, 14, bf0 + bd * halfClose, 4.2],
    [30, 39, bf0 + bd * (halfClose + 3), 3.4],
    [41, 48, bf0 + bd * halfClose, 3.2],
    [66, 74, bf0 + bd * (halfClose - 6), 4.0],
    [96, 111, bf0 + bd * (halfClose + 13), 4.0],
    [130, 140, bf0, 4.0],
  ], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [
    [6, 16, bf1 + bd * halfClose, 4.0],
    [32, 40, bf1 + bd * (halfClose + 3), 3.2],
    [42, 49, bf1 + bd * halfClose, 3.2],
    [68, 76, bf1 + bd * (halfClose - 6), 3.8],
    [98, 113, bf1 + bd * (halfClose + 13), 3.8],
    [132, 142, bf1, 4.0],
  ], f, R), R);

  // Prates (A) Arms: Check Hook@22 -> Deep Dual Coil@56 -> Simultaneous Cross-Counter@64 -> Straight@90 -> High Overhead Whiff@105!
  const ag0W = plus(a.shoulders[0], d * 10, 3), ag0P = plus(a.shoulders[0], -d * 4, 15);
  const ag1W = plus(a.shoulders[1], d * 12, 2), ag1P = plus(a.shoulders[1], -d * 2, 15);
  const aHook1 = strikeWrist(ag1W, plus(a.shoulders[1], d * 3, 5), [b.head[0] - d * 2.0, b.head[1] + 1.0], f, 12, 17, 22, 24, 31, R, d * 3, -4);
  // Visible high boxing chamber at F56 (`+d*13, +1.0` -> BOTH far gloves 100% protruding in front of chest, NEVER hidden armless silhouette!)
  const aClash1 = strikeWrist(ag1W, plus(a.shoulders[1], d * 13.5, 1.0), [b.head[0] - d * 2.0, b.head[1] - 1.5], f, 49, 56, 64, 66, 75, R, d * 2, -1);
  const aStr1 = strikeWrist(ag1W, plus(a.shoulders[1], d * 3, 5), [b.head[0] - d * 2.0, b.head[1] + 1.0], f, 80, 86, 90, 92, 97, R);
  // High overhead whiff sailing CLEANLY 14px ABOVE Morales's crouched blonde crown!
  const aStr2Cock = plus(a.shoulders[1], d * 4, 3);
  const aStr2Aim = [b.head[0] + d * 14.0, Math.min(a.head[1] - 6.0, b.head[1] - 19.0)];
  let aStr2 = { pt: ag1W, drive: 0, active: false };
  if (f > 96 && f < 115) {
    aStr2.active = true;
    if (f < 100) { aStr2.pt = mix(ag1W, aStr2Cock, ease(phase(f, 96, 100))); }
    else if (f <= 106) { const t = ease(phase(f, 100, 106)); aStr2.pt = mix(aStr2Cock, aStr2Aim, t); aStr2.drive = t; }
    else if (f <= 108) { aStr2.pt = aStr2Aim; aStr2.drive = 1; }
    else { const t = ease(phase(f, 108, 115)); aStr2.pt = mix(aStr2Aim, ag1W, t); aStr2.drive = 1 - t; }
  }

  if (aHook1.active) {
    applySigPunch(a, a0, 1, aHook1.pt, strikePole(ag1P, plus(a.shoulders[1], d * 6, 13), f, 12, 17, 24, 31, R), {
      drive: aHook1.drive, sakuga: clean && (f === 22 || f === 23),
      scale: f === 22 ? 1.32 : 1, gloveScale: f === 22 ? 1.44 : 1,
    }, R);
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 4, 10), ag0P, R);
  } else if (aStr2.active) {
    applySigPunch(a, a0, 1, aStr2.pt, ag1P, { drive: aStr2.drive, sakuga: f === 105, scale: f === 105 ? 1.30 : 1, gloveScale: f === 105 ? 1.40 : 1 }, R);
    setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
  } else if (aStr1.active) {
    applySigPunch(a, a0, 1, aStr1.pt, ag1P, { drive: aStr1.drive, sakuga: clean && f === 90, scale: f === 90 ? 1.32 : 1, gloveScale: f === 90 ? 1.44 : 1 }, R);
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 4, 10), ag0P, R);
  } else if (aClash1.active) {
    applySigPunch(a, a0, 1, aClash1.pt, plus(a.shoulders[1], d * 6, 14), {
      drive: aClash1.drive, sakuga: clean && (f === 64 || f === 65),
      scale: f === 64 ? 1.38 : f === 65 ? 1.18 : 1,
      gloveScale: f === 64 ? 1.50 : f === 65 ? 1.24 : 1,
    }, R);
    // Keep near guard UP during F56 coil (`drive=0`) & only tuck down as punch launches (`drive->1`) -> ALL 4 gloves 100% visible in P4!
    setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d * 9.5, 4.0), plus(a.shoulders[0], -d * 1.5, 11.5), aClash1.drive), plus(a.shoulders[0], -d * 5, 17), R);
  } else if (clean && aBodyHit > 0.15) {
    // Open upper guard slightly & pull elbows inward clutching hurt stomach (so Morales's extended low body-hook arm reads 100% cleanly on Prates's ribs!)
    setArmAnatomical(a, a0, 0, mix(ag0W, plus(a.shoulders[0], -d * 3.5, 12.0), aBodyHit), plus(a.shoulders[0], -d * 6, 18), R);
    setArmAnatomical(a, a0, 1, mix(ag1W, plus(a.shoulders[1], d * 8.0, 13.0), aBodyHit), plus(a.shoulders[1], -d * 2, 18), R);
  } else if (clean && aFinHit > 0.04) {
    setArmAnatomical(a, a0, 0, mix(ag0W, plus(a.shoulders[0], -d * 4, 13), aFinHit), plus(a.shoulders[0], -d * 6, 18), R);
    setArmAnatomical(a, a0, 1, mix(ag1W, plus(a.shoulders[1], d * 12, 11), aFinHit), plus(a.shoulders[1], -d * 2, 17), R);
  } else {
    setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
    setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
  }

  // Morales (B) Arms:
  //   - Low Extended Liver Body Shot@40 (`j=1` farArm straight into Prates's lower ribs `a.hip[1]-4`, 22px below Prates's chin -> 0% ambiguity, 0% face occlusion!)
  //   - Deep Dual Coil@56 -> Simultaneous Cross-Counter@64 (`j=1` farArm LOW jaw track + farForearmOverlay!)
  //   - UFC 322 Sean Brady Rising Uppercut@116 (`j=1` farArm rising steeply UP FLUSH onto Prates's chin -> 0px air gap & 0px face occlusion on Morales!!)
  const bg0W = plus(b.shoulders[0], bd * 10, 3), bg0P = plus(b.shoulders[0], -bd * 4, 15);
  const bg1W = plus(b.shoulders[1], bd * 12, 2), bg1P = plus(b.shoulders[1], -bd * 2, 15);
  const bBody1 = strikeWrist(bg1W, plus(b.shoulders[1], -bd * 4, 15), [a.hip[0] - bd * 1.5, a.hip[1] - 4.0], f, 30, 36, 40, 43, 49, R, bd * 4, 7);
  const bClash1 = strikeWrist(bg1W, plus(b.shoulders[1], bd * 13.5, 1.5), [a.head[0] - bd * 2.0, a.head[1] + 5.0], f, 49, 56, 64, 66, 75, R, bd * 2, 2);
  const bUpTarg = clean
    ? [a.head[0] - bd * 1.0, a.head[1] + 3.0]
    : [b.shoulders[1][0] + bd * 26, b.head[1] + 1];
  const bUp1 = strikeWrist(bg1W, plus(b.shoulders[1], bd * 2.0, 22.0), bUpTarg, f, 102, 110, 116, 119, 132, R, bd * 4.0, 13.0);

  if (bUp1.active) {
    // Rising FAR-ARM (`j=1`) uppercut driving FLUSH into Prates's jaw while near arm (`j=0`) tucks down-back -> 100% unobstructed roaring face & 0px air gap!
    applySigPunch(b, b0, 1, bUp1.pt, strikePole(bg1P, plus(b.shoulders[1], bd * 10.0, 24.0), f, 102, 110, 119, 132, R), {
      drive: bUp1.drive, sakuga: clean && (f === 116 || f === 117),
      scale: f === 116 ? 1.38 : f === 117 ? 1.18 : 1,
      gloveScale: f === 116 ? 1.48 : f === 117 ? 1.22 : 1,
    }, R);
    setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -bd * 2.5, 12.5), plus(b.shoulders[0], -bd * 6, 18), R);
  } else if (bClash1.active) {
    applySigPunch(b, b0, 1, bClash1.pt, plus(b.shoulders[1], bd * 6, 14), {
      drive: bClash1.drive, sakuga: clean && (f === 64 || f === 65),
      scale: f === 64 ? 1.38 : f === 65 ? 1.18 : 1,
      gloveScale: f === 64 ? 1.50 : f === 65 ? 1.24 : 1,
    }, R);
    setArmAnatomical(b, b0, 0, mix(plus(b.shoulders[0], bd * 9.5, 4.0), plus(b.shoulders[0], -bd * 1.5, 11.5), bClash1.drive), plus(b.shoulders[0], -bd * 5, 17), R);
  } else if (bBody1.active) {
    // Extended low liver body shot (`j=1`) straight into Prates's lower ribs while near arm tucks back by Morales's waist -> crystal-clear silhouette!
    applySigPunch(b, b0, 1, bBody1.pt, strikePole(bg1P, plus(b.shoulders[1], bd * 4, 21), f, 30, 36, 43, 49, R), {
      drive: bBody1.drive, sakuga: clean && (f === 40 || f === 41),
      scale: f === 40 ? 1.34 : 1, gloveScale: f === 40 ? 1.44 : 1,
    }, R);
    setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -bd * 3.0, 11.5), plus(b.shoulders[0], -bd * 6, 17), R);
  } else if (clean && (bElbHit > 0.15 || bStr1Hit > 0.15)) {
    const bw = Math.max(bElbHit, bStr1Hit);
    setArmAnatomical(b, b0, 0, mix(bg0W, plus(b.shoulders[0], -bd * 3, 12), bw), plus(b.shoulders[0], -bd * 5, 17), R);
    setArmAnatomical(b, b0, 1, mix(bg1W, plus(b.shoulders[1], bd * 11, 10), bw), bg1P, R);
  } else {
    setArmAnatomical(b, b0, 0, bg0W, bg0P, R);
    setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
  }

  // Anti-Manic Expressions: BOTH roar at F62..64 collision peak, Prates grimaces on F40 liver shot!
  if (clean && ((f >= 40 && f <= 45) || (f >= 65 && f <= 72) || (f >= 116 && f <= 130))) { a.hurt = 1; a.expression = 'hurt'; a.roar = 0; }
  else if (f >= 62 && f <= 64) { a.hurt = 0; a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 112) { a.hurt = 0; a.expression = 'fierce'; a.roar = 0; }
  else { a.hurt = 0; a.expression = 0; a.roar = 0; }

  if (clean && ((f >= 22 && f <= 28) || (f >= 65 && f <= 72) || (f >= 90 && f <= 96))) { b.hurt = 1; b.expression = 'hurt'; b.roar = 0; }
  else if ((f >= 62 && f <= 64) || (f >= 114 && f <= 122)) { b.hurt = 0; b.expression = 'fierce'; b.roar = 1; }
  else if (f >= 29 && f <= 130) { b.hurt = 0; b.expression = 'fierce'; b.roar = 0; }
  else { b.hurt = 0; b.expression = 0; b.roar = 0; }

  if (f >= 134) {
    const bt = ease(phase(f, 134, 151));
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const isClash = f >= 61 && f <= 68;
  const hitVictim = isClash ? 'both' : (f <= 30 || (f >= 82 && f <= 107)) ? 1 : 0;
  const point = f <= 30 ? a.fists[1].slice()
    : f <= 48 ? b.fists[1].slice()
    : isClash ? [(a.fists[1][0] + b.fists[1][0]) * 0.5, (a.fists[1][1] + b.fists[1][1]) * 0.5]
    : f <= 107 ? a.fists[1].slice()
    : b.fists[1].slice();

  let impactFrame = null;
  if (clean && (f === 22 || f === 90)) {
    impactFrame = { phase: 0, ink: '#061510', accent: '#10b981', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 };
  } else if (clean && f === 40) {
    impactFrame = { phase: 0, ink: '#140826', accent: '#a78bfa', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 };
  } else if (clean && (f === 64 || f === 65)) {
    impactFrame = { phase: f - 64, ink: '#0e0a1a', accent: f === 64 ? '#fde047' : '#a78bfa', rim: '#10b981', cx: point[0], cy: point[1], rot: 0.0 };
  } else if (clean && (f === 116 || f === 117)) {
    impactFrame = { phase: f - 116, ink: '#140826', accent: f === 116 ? '#a78bfa' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.22 };
  }

  const defenderFlash = clean ? (
    f === 22 ? 0.80 : f === 40 ? 0.76 :
    f === 64 ? 0.96 : f === 65 ? 0.48 :
    f === 90 ? 0.74 : f === 116 ? 0.96 : f === 117 ? 0.48 : 0
  ) : 0;
  const hitstopJitter = clean && ((f >= 65 && f <= 69) || (f >= 117 && f <= 121)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = null;
  const order = (f <= 30 || (f >= 82 && f <= 107)) ? [1, 0] : [0, 1];
  // During Simultaneous Cross-Counter (`isClash`), paint BOTH `farForearmOverlay` (64) on top so BOTH gloves read 100% unobstructed!
  const layers = isClash
    ? [[0, 63], [1, 63], [0, 64], [1, 64]]
    : (f <= 30 || (f >= 82 && f <= 107)) ? [[1, 63], [0, 63]] : [[0, 63], [1, 63]];
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ④: duel-pra-mor-knee-vs-judo-slam (158F)
//   F0..39  : Morales (B, Right) shoots level-change takedown -> Prates (A, Left) UFC Louisville Radtke Intercepting Body Knee@28 (`hitVictim: 1`)!
//   F40..46 : Seamless 7F transition (`blendPosesClean`) into MIRRORED canonical `fault-line` (`mirrorRole(..., 160)`)!
//   F47..157: Morales (B) absorbs knee -> Judo Double-Leg Shoot@54 -> Lift@74 -> Slam@98 -> Monotonic Full-Mount 2-Hit GnP@124/@146 (`hitVictim: 0`)!
// ═════════════════════════════════════════════════════════════════════════════
function duelKneeVsJudoSlam(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d0 = a0.d || 1;
  const bd0 = b0.d || -d0;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const mirroredLooks = [looks[1], looks[0]];

  // Non-clean branches (guard / evade)
  if (!clean) {
    const sh = pulse(f, 8, 28, 56);
    const stepX = bd0 * (guard ? 24 : 30);
    let b = rigBody(b0, [b0.hip[0] + stepX * sh, b0.hip[1] + 14 * sh * bLeg], 28 * sh);
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[6, 22, bf0 + stepX, 4.2], [38, 54, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[10, 26, bf1 + stepX - bd0 * 6, 4.2], [42, 58, bf1, 4.2]], f, R), R);
    const aEv = evade ? phase(f, 14, 28) * (1 - phase(f, 48, 62)) : 0;
    let a = rigBody(a0, [a0.hip[0] + bd0 * (evade ? 26 * aEv : 8 * sh), a0.hip[1] + (guard ? 10 * sh * aLeg : 0)], guard ? 18 * sh : -10 * aEv);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, evade ? [[14, 26, af0 + bd0 * 26, 4.2], [48, 60, af0, 4.2]] : guard ? [[14, 26, af0 + bd0 * 8, 3.8], [38, 52, af0, 3.8]] : [], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, evade ? [[16, 28, af1 + bd0 * 26, 4.2], [50, 62, af1, 4.2]] : guard ? [[16, 28, af1 + bd0 * 10, 3.8], [40, 54, af1, 3.8]] : [], f, R), R);
    setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd0 * 11, 5), plus(b.shoulders[0], -bd0 * 3, 16), R);
    setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd0 * 9, 3), plus(b.shoulders[1], -bd0 * 4, 15), R);
    idleDefGuard(a, a0, R);
    if (f >= 64) {
      const [ai, bi] = getIdleEnds(data, looks, f, 64, R);
      a = blendToIdle(a, ai, phase(f, 64, 82));
      b = blendToIdle(b, bi, phase(f, 64, 82));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: b.shoulders[0].slice(), trail: [], response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // Helper: sample Act 1 (F0..46) — Monotonic level-change shoot (NO P2->P3 vertical yoyo!) intercepted by Prates Radtke Knee@28!
  const sampleAct1 = (fr) => {
    const baseGap = (b0.hip[0] - a0.hip[0]) * d0;
    const shootStep = Math.round(Math.max(18, baseGap - 44 * bLeg));
    // Smooth monotonic descent: athletic crouch at F16 (0.48), deeper penetration into knee at F28 (0.85), full double-leg drive at F40 (1.0)!
    const bDip = ease(phase(fr, 8, 36));
    const bRecoil = hitRecoil(fr, 28, 30, 39, R, 0.85);
    const bX = b0.hip[0] + bd0 * (shootStep * ease(phase(fr, 8, 28)) - 3.0 * bRecoil);
    const bY = b0.hip[1] + (13.0 * bDip) * bLeg;
    const bLean = 24 * bDip - 8 * bRecoil;
    const b = rigBody(b0, [bX, bY], bLean, { pelvisDelta: 12 * bDip, headDelta: -10 * bRecoil });

    const aKneeW = pulse(fr, 19, 28, 39);
    const aX = a0.hip[0] + d0 * (6 * whipEase(phase(fr, 14, 26)) * (1 - ease(phase(fr, 34, 44))));
    const aY = a0.hip[1] + (2.0 * aKneeW) * aLeg;
    const aLean = -12 * aKneeW;
    const a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -16 * aKneeW });

    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[8, 26, bf0 + bd0 * shootStep, 4.4]], fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[12, 28, bf1 + bd0 * (shootStep - 5), 4.2]], fr, R), R);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[14, 24, af0 + d0 * 6, 3.6], [34, 44, af0, 3.6]], fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[16, 26, af1 + d0 * 6, 3.6], [36, 45, af1, 3.6]], fr, R), R);

    // Prates (A) rising upward intercepting Radtke spear knee (j=0) right into Morales's sternum/ribs at F28!
    const kneeGoal = [b.head[0] - d0 * 3.0, Math.min(BUILD_MAT_Y - 22, b.chin[1] + 5.0)];
    applyInterceptingKnee(a, a0, 0, kneeGoal, fr, 19, 28, 31, 40, R);

    const reachT = phase(fr, 12, 26);
    setArmAnatomical(b, b0, 0, mix(plus(b.shoulders[0], bd0 * 10, 5), plus(a.hip, -bd0 * 4, 6), reachT), plus(b.shoulders[0], -bd0 * 5, 15), R);
    setArmAnatomical(b, b0, 1, mix(plus(b.shoulders[1], bd0 * 9, 4), plus(a.hip, bd0 * 2, 7), reachT), plus(b.shoulders[1], -bd0 * 5, 15), R);

    const tieT = pulse(fr, 17, 28, 41);
    const ag0 = plus(a.shoulders[0], d0 * 11, 4), ag1 = plus(a.shoulders[1], d0 * 12, 3);
    setArmAnatomical(a, a0, 0, mix(ag0, [b.shoulders[0][0] + bd0 * 1, b.shoulders[0][1] - 3], tieT), plus(a.shoulders[0], -d0 * 3, 14), R);
    setArmAnatomical(a, a0, 1, mix(ag1, [b.head[0] + bd0 * 2, b.head[1] + 2], tieT), plus(a.shoulders[1], -d0 * 3, 14), R);

    b.hurt = (fr >= 28 && fr <= 34) ? 1 : 0;
    b.expression = (fr >= 28 && fr <= 34) ? 'hurt' : 'fierce';
    b.roar = 0;
    a.hurt = 0;
    a.expression = (fr >= 24 && fr <= 34) ? 'fierce' : 0;
    a.roar = (fr >= 27 && fr <= 31) ? 1 : 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  };

  if (f <= 39) {
    const { a, b } = sampleAct1(f);
    const point = a.knees[0].slice();
    const impactFrame = (f === 28 || f === 29)
      ? { phase: f - 28, ink: '#061510', accent: f === 28 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.20 } : null;
    const defenderFlash = f === 28 ? 0.90 : f === 29 ? 0.44 : 0;
    const hitstopJitter = f >= 29 && f <= 33 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 28 ? { sx: 0.88, sy: 1.12 } : null;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 2 & 3 (F40..157): Mirrored canonical `fault-line` anchored cleanly at the EXACT slam landing spot!
  // Map duel frame f (40..157) -> grapple frame gf = f - 25 (slam lands flat at f=98 [gf=73]!).
  // CRITICAL: Transition DIRECTLY from grounded slam `g73` into X-aligned grounded mount `g104` (NEVER sample mid-air bounce gf=76 -> 0 floating bodies, 0 horizontal teleport!)
  const gf = f - 25;
  let g;
  const g73Ref = R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_PM, 73, beat, { response: 'yield' });
  const g104Raw = R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_PM, 104, beat, { response: 'yield' });
  const alignDx = g73Ref.poses[1].hip[0] - g104Raw.poses[1].hip[0];
  const g104Aligned = {
    ...g104Raw,
    poses: [
      R.shiftPose(g104Raw.poses[0], alignDx, 0),
      R.shiftPose(g104Raw.poses[1], alignDx, 0),
    ],
  };

  if (gf <= 73) {
    g = R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_PM, Math.max(0, gf), beat, { response: 'yield' });
  } else if (gf < 89) {
    const tSettle = ease(phase(gf, 73, 89));
    g = {
      ...g104Aligned,
      poses: [
        blendToIdle(g73Ref.poses[0], g104Aligned.poses[0], tSettle),
        blendToIdle(g73Ref.poses[1], g104Aligned.poses[1], tSettle),
      ],
    };
  } else {
    g = g104Aligned;
  }

  // Mirror canonical grapple around x=160 so Morales stays on the RIGHT (Slot B, d=-1) & Prates on the LEFT (Slot A, d=+1)!
  let b = mirrorRole(g.poses[0], 160);
  let a = mirrorRole(g.poses[1], 160);
  const swappedOrder = (g.order || [1, 0]).map(slot => 1 - slot);
  const swappedLayers = (g.layers || [[1, 63], [0, 63]]).map(([slot, mask]) => [1 - slot, mask]);

  // Seamless 7F blend at F40..46 from Act 1 end -> mirrored canonical fault-line shoot!
  if (f <= 46) {
    const act1 = sampleAct1(f);
    const tBlend = ease(phase(f, 40, 46));
    a = R.blendPosesClean(act1.a, a, tBlend, a0);
    b = R.blendPosesClean(act1.b, b, tBlend, b0);
  }
  // Clean stepping arc lifts during Act 1->2 double-leg drive (eliminates M1/M2 moonwalk on BOTH A & B!)
  if (f >= 38 && f <= 54) {
    addCleanStepLift(b, 1, 3.6 * Math.sin(Math.PI * phase(f, 38, 54)));
    if (f >= 40 && f <= 52) addCleanStepLift(b, 0, 3.2 * Math.sin(Math.PI * phase(f, 40, 52)));
  }
  if (f >= 42 && f <= 60) {
    addCleanStepLift(a, 0, 3.4 * Math.sin(Math.PI * phase(f, 42, 60)));
  }

  const bd = b.d || -1;
  // 1) LIFT HEIGHT RAIL CLAMP (gf 34..73 -> f 59..98): Keep lifted Prates's crown cleanly BELOW the top octagon fence rail
  //    through peak lift AND monotonically dropping downward through mid-slam (NEVER pops higher at gf=68..71!!)!
  const liftCeilingW = ease(phase(gf, 34, 46)) * (1 - ease(phase(gf, 70, 73)));
  if (liftCeilingW > 0.01) {
    const dropDy = 14.5 * liftCeilingW;
    a = R.shiftPose(a, 0, dropDy);
    setArmAnatomical(b, b0, 0, [b.hands[0][0], b.hands[0][1] + dropDy * 0.72], [b.elbows[0][0], b.elbows[0][1] + dropDy * 0.65], R);
    setArmAnatomical(b, b0, 1, [b.hands[1][0], b.hands[1][1] + dropDy * 0.72], [b.elbows[1][0], b.elbows[1][1] + dropDy * 0.65], R);
  }

  // 2) SLAM TRAILING-LEG FIX (gf 68..82 -> f 93..107): Keep BOTH Morales's far foot AND Prates's supine feet flat on the canvas
  //    so ZERO disembodied foot/toe pokes upward behind Morales's purple shorts on F98 slam!
  const sprawlW = ease(phase(gf, 68, 72)) * (1 - ease(phase(gf, 76, 82)));
  if (sprawlW > 0.02) {
    const [bUp, bLo] = R.legLens(b0);
    const root1 = b.roots[1];
    const flatBall = [root1[0] - bd * (bUp + bLo - 3.0), BUILD_MAT_Y];
    const curBall1 = b.soles[1](4, 2.3);
    const goalBall1 = mix(curBall1, flatBall, sprawlW);
    R.setSoleClean(b, 1, goalBall1, 0, true);
    b.knees[1] = R.anatomicalBend(root1, b.ankles[1], bUp, bLo, bd);
    if (b.knees[1][1] > BUILD_MAT_Y - 4.0) b.knees[1] = [b.knees[1][0], BUILD_MAT_Y - 4.0];

    const [aUp, aLo] = R.legLens(a0);
    for (let j = 0; j < 2; j++) {
      const rootA = a.roots[j];
      const curBallA = a.soles[j](4, 2.3);
      const flatBallA = [rootA[0] - bd * (aUp + aLo - (j === 0 ? 1.0 : 5.0)), BUILD_MAT_Y];
      R.setSoleClean(a, j, mix(curBallA, flatBallA, sprawlW), -8 * sprawlW, true);
      const kA = R.anatomicalBend(rootA, a.ankles[j], aUp, aLo, a.d || 1);
      a.knees[j] = [kA[0], Math.min(BUILD_MAT_Y - 4.0, Math.max(BUILD_MAT_Y - 9.0, kA[1]))];
    }
  }

  // 3) CLEAN MOUNT LEG SEPARATION (f >= 99):
  //    - Tuck Morales's mount shins compactly right beneath his purple shorts (`rootB + 9..13px`) with a clean 3.8px mount-step lift (`M1/M2=0`!)
  //    - Extend Prates's supine legs cleanly PAST Morales's tucked feet (`rootA + full reach`, feet clearly visible to the right on the mat -> ZERO disappearing lower body & ZERO 4-leg crab tangle!)
  if (f >= 99) {
    const sepW = ease(phase(f, 99, 113));
    const tuckLift = 3.8 * Math.sin(Math.PI * phase(f, 99, 113));
    const [aUp, aLo] = R.legLens(a0);
    const legTwitch = (hitRecoil(f, 124, 125, 130, R, 0.90) + hitRecoil(f, 146, 147, 154, R, 0.95)) * 3.5;
    for (let j = 0; j < 2; j++) {
      const rootA = a.roots[j];
      const extX = rootA[0] - bd * (aUp + aLo - (j === 0 ? 0.5 : 5.5));
      const extY = BUILD_MAT_Y - (j === 0 ? 1.5 + legTwitch : 0.2 + legTwitch * 0.5);
      const curBallA = a.soles[j](4, 2.3);
      const goalBallA = mix(curBallA, [extX, extY], sepW);
      R.setSoleClean(a, j, goalBallA, j === 0 ? -14 * sepW : -8 * sepW, true);
      const kA = R.anatomicalBend(rootA, a.ankles[j], aUp, aLo, a.d || 1);
      a.knees[j] = [kA[0], Math.min(BUILD_MAT_Y - 4.5, kA[1] - (j === 0 ? 3.5 * sepW + legTwitch * 0.6 : 0))];
    }
    const [bUp, bLo] = R.legLens(b0);
    for (let j = 0; j < 2; j++) {
      const rootB = b.roots[j];
      const tuckX = rootB[0] - bd * (j === 0 ? 8.5 : 13.5);
      const curBallB = b.soles[j](4, 2.3);
      const goalBallB = mix(curBallB, [tuckX, BUILD_MAT_Y - (j === 0 ? 0.5 : 0.0)], sepW);
      const liftedY = Math.min(BUILD_MAT_Y, goalBallB[1] - tuckLift);
      R.setSoleClean(b, j, [goalBallB[0], liftedY], 16 * sepW, tuckLift < 0.8);
      const kB = R.anatomicalBend(rootB, b.ankles[j], bUp, bLo, bd);
      b.knees[j] = [kB[0], Math.min(BUILD_MAT_Y - 4.0, kB[1])];
    }
  }

  // Grounded anchor stabilization for Morales (B) during high-crotch lift (gf 35..69 -> f 60..94)
  const liftHold = phase(gf, 35, 40) * (1 - phase(gf, 65, 69));
  if (liftHold > 0.02) {
    const refB = mirrorRole(R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_PM, 40, beat, { response: 'yield' }).poses[0], 160);
    const groundY = Math.max(b0.soles[0](4, 2.3)[1], b0.soles[1](4, 2.3)[1], 140.4);
    const stepArcLift = (gf >= 35 && gf < 40)
      ? 3.2 * Math.sin(Math.PI * phase(gf, 35, 40))
      : (gf > 65 && gf <= 69) ? 3.2 * Math.sin(Math.PI * phase(gf, 65, 69)) : 0;
    for (let j = 0; j < 2; j++) {
      const curBall = b.soles[j](4, 2.3);
      const refBall = refB.soles[j](4, 2.3);
      if (curBall[1] < groundY - 0.8 || refBall[1] < groundY - 0.8) {
        const pinX = refBall[0] + bd * (j === 0 ? 4 : -4);
        const footY = curBall[1] + (groundY - curBall[1]) * liftHold - stepArcLift;
        applyWalkLeg(b, b0, j, {
          x: curBall[0] + (pinX - curBall[0]) * liftHold, y: footY, pitch: 0,
          grounded: stepArcLift < 0.6 && liftHold > 0.45,
        });
      }
    }
  }

  // Monotonic Alternating Full-Mount 2-Hit GnP by Morales (B) on Prates (A) (starts cleanly at f=114 -> T1=0!):
  //   - GnP #1 (F119 windup -> F124 smash): FAR arm (`j=1`) swings behind back & smashes Prates's jaw while NEAR arm (`j=0`) posts low on ribs!
  //   - GnP #2 (F139 windup -> F146 smash): NEAR arm (`j=0`) swings BEHIND Morales's back (NEVER across his face!) & smashes straight down in foreground while FAR arm (`j=1`) posts on lower chest!
  if (f >= 114) {
    b.headTurn = null; b.chestYaw = null; b.turnAngle = 0;
    const rise1 = f <= 126 ? coilEase(phase(f, 114, 119)) * (1 - whipEase(phase(f, 119, 124))) : 0;
    const rise2 = f > 126 ? coilEase(phase(f, 128, 139)) * (1 - whipEase(phase(f, 139, 146))) : 0;
    const mountRise = rise1 * 0.90 + rise2;
    if (mountRise > 0.01) {
      const dUp = 5.8 * mountRise, dBack = -bd * 3.6 * mountRise;
      b.lean = (b.lean || 0) - 14.0 * mountRise;
      b.head = [b.head[0] + dBack, b.head[1] - dUp];
      b.chin = [b.chin[0] + dBack, b.chin[1] - dUp];
      b.shoulders = b.shoulders.map(pt => [pt[0] + dBack * 0.7, pt[1] - dUp * 0.75]);
    }
    // Unmistakable 8px bottom-defender head snap & defense-break recoil on BOTH GnP #1 (F124) & GnP #2 (F146)!
    const hb1 = hitRecoil(f, 124, 125, 132, R, 0.95);
    const hb2 = hitRecoil(f, 146, 147, 156, R, 0.95);
    const hb = Math.max(hb1, hb2);
    // Between punches, Prates lifts his head slightly off the mat trying to defend -> on impact, head SLAMS 8px back into canvas!
    const defendLift = (1 - hb) * (f >= 150 ? 0 : ease(phase(f, 112, 118)));
    const headDy = -4.2 * defendLift + 3.8 * hb;
    const headDx = -bd * 1.6 * defendLift + bd * 3.0 * hb;
    a.head = [a.head[0] + headDx, Math.min(BUILD_MAT_Y - 8.5, a.head[1] + headDy)];
    a.chin = [a.chin[0] + headDx, Math.min(BUILD_MAT_Y - 3.5, a.chin[1] + headDy)];
    a.angle = (a.angle || 0) + 10.0 * defendLift - 15.0 * hb;

    const orig0 = b.hands[0].slice(), orig1 = b.hands[1].slice();
    const sh0 = b.shoulders[0], sh1 = b.shoulders[1];
    // Post hands low on Prates's stomach/hip (to the RIGHT of Prates's head -> 100% open daylight for both striking arms!)
    const postPt0 = [a.hip[0] - bd * 2.0, Math.min(132, a.hip[1] - 5.0)];
    const postPt1 = [a.hip[0] - bd * 1.0, Math.min(132, a.hip[1] - 4.5)];
    const postPole0 = plus(sh0, -bd * 3, 12);
    const postPole1 = plus(sh1, -bd * 2, 11);
    const smashPt0 = [a.head[0] - bd * 2.0, a.head[1] - 1.0];
    const smashPt1 = [a.head[0] - bd * 1.5, a.head[1] - 1.5];
    const liftRec0 = [a.head[0] - bd * 7.0, a.head[1] - 11.0];

    const polarFrom = (sh, aFrom, rFrom, aTo, rTo, t) => {
      const ang = aFrom + (aTo - aFrom) * t;
      const rad = rFrom + (rTo - rFrom) * t;
      const pAng = ang + 1.15;
      return {
        pt: [sh[0] + bd * Math.cos(ang) * rad, sh[1] + Math.sin(ang) * rad],
        pole: [sh[0] + bd * Math.cos(pAng) * 16, sh[1] + Math.sin(pAng) * 16],
      };
    };
    const angR = (sh, pt) => [
      Math.atan2(pt[1] - sh[1], (pt[0] - sh[0]) * bd),
      Math.min(26.5, Math.max(14, Math.hypot(pt[0] - sh[0], pt[1] - sh[1]))),
    ];

    const [o0A, o0R] = angR(sh0, orig0);
    const [p0A, p0R] = angR(sh0, postPt0);
    const [s0A, s0R] = angR(sh0, smashPt0);
    const [r0A, r0R] = angR(sh0, liftRec0);
    const [o1A, o1R] = angR(sh1, orig1);
    const [s1A, s1R] = angR(sh1, smashPt1);
    // CRITICAL: Wind up via CLOCKWISE REAR ARC (`+3.62..3.80 rad`) so BOTH windups protrude wide & clear behind Morales's shoulder!
    const windAng0Back = 3.80, windR0 = 26.2;
    const windAng0Smash = -2.48;
    const windAng1Back = 3.65, windR1 = 26.8;
    const windAng1Smash = -2.63;

    let arm0, arm1, drive0 = 0, drive1 = 0;
    if (f <= 119) {
      // Windup GnP #1 (FAR ARM j=1 swings BACK behind shoulder -> high overhead!) while NEAR ARM j=0 posts low on ribs!
      const t = coilEase(phase(f, 114, 119));
      arm1 = polarFrom(sh1, o1A > 0 ? o1A : o1A + Math.PI * 2, o1R, windAng1Back, windR1, t);
      arm0 = { pt: mix(orig0, postPt0, ease(phase(f, 114, 119))), pole: postPole0 };
    } else if (f <= 126) {
      // Smash GnP #1 (FAR ARM j=1 drives down onto jaw at F124!) while NEAR ARM j=0 posts cleanly on ribs!
      const s1 = whipEase(phase(f, 119, 124));
      arm1 = polarFrom(sh1, windAng1Smash, windR1, s1A, s1R, s1);
      arm0 = { pt: postPt0, pole: postPole0 };
      drive1 = s1;
    } else if (f <= 139) {
      // FAR ARM j=1 moves to low chest post while NEAR ARM j=0 swings BEHIND Morales's shoulder (ZERO face blocking at F132!) up to high overhead F139!
      const tPost = ease(phase(f, 126, 133));
      arm1 = { pt: mix(smashPt1, postPt1, tPost), pole: postPole1 };
      const tWind = coilEase(phase(f, 126, 139));
      arm0 = polarFrom(sh0, p0A > 0 ? p0A : p0A + Math.PI * 2, p0R, windAng0Back, windR0, tWind);
    } else if (f <= 148) {
      // Smash GnP #2 (NEAR ARM j=0 explodes down in FOREGROUND onto jaw at F146 -> 100% visible continuous arm!) while FAR ARM j=1 posts low!
      const s2 = whipEase(phase(f, 139, 146));
      arm0 = polarFrom(sh0, windAng0Smash, windR0, s0A, s0R, s2);
      arm1 = { pt: postPt1, pole: postPole1 };
      drive0 = s2;
    } else {
      // Clean post-smash recovery lift!
      const tRec = ease(phase(f, 148, 157));
      arm0 = polarFrom(sh0, s0A, s0R, r0A, r0R, tRec);
      arm1 = { pt: postPt1, pole: postPole1 };
    }

    R.setArmFlush(b, b0, 0, arm0.pt, arm0.pole);
    R.setArmFlush(b, b0, 1, arm1.pt, arm1.pole);
    b.frontArm = 0;
    b.handDrive = [drive0, drive1];
    b.drive = Math.max(drive0, drive1);
    if (f === 124 || f === 125) {
      const isPeak = f === 124;
      b.impactGlove = { hand: 1, length: isPeak ? 1.36 : 1.16, width: isPeak ? 1.22 : 1.08 };
    } else if (f === 146 || f === 147) {
      const isPeak = f === 146;
      b.impactGlove = { hand: 0, length: isPeak ? 1.38 : 1.18, width: isPeak ? 1.24 : 1.10 };
    }

    const inImpact = (f >= 124 && f <= 128) || (f >= 146 && f <= 157);
    a.hurt = inImpact ? 1 : 0;
    a.expression = f >= 150 ? 'unconscious' : 'hurt';
  } else {
    const inPain = f >= 48;
    a.hurt = (f >= 98 && f <= 106) ? 1 : 0;
    a.expression = inPain ? 'hurt' : 'fierce';
  }

  // Visible, Reactive Supine Bottom-Defender Arms for Prates (A) from F99..157:
  //   - Near arm (`j=0`) visibly frames UP near his chin/chest during mount, then gets blasted open/downward on GnP impacts (`F124`, `F146`)!
  //   - Elbows stay strictly ON/ABOVE mat shadow (`<= 137.5`, ZERO floor clipping, `G8=0`)!
  if (f >= 99) {
    const ad = a.d || -bd;
    const frameW = ease(phase(f, 99, 112));
    const shockW = Math.max(hitRecoil(f, 124, 125, 132, R, 0.95), hitRecoil(f, 146, 147, 157, R, 1.0));
    const koArmT = f >= 146 ? ease(phase(f, 146, 157)) : 0;
    const defHa0 = [a.shoulders[0][0] + ad * 4.0, a.shoulders[0][1] - 13.5];
    const defHa1 = [a.shoulders[1][0] + ad * 9.0, a.shoulders[1][1] - 10.0];
    const openHa0 = [a.shoulders[0][0] + ad * 15.0, 134.0];
    const openHa1 = [a.shoulders[1][0] + ad * 16.0, 134.5];
    const target0 = mix(defHa0, openHa0, Math.max(shockW, koArmT));
    const target1 = mix(defHa1, openHa1, Math.max(shockW, koArmT));
    const curHa0 = mix(a.hands[0], target0, frameW);
    const curHa1 = mix(a.hands[1], target1, frameW);
    setArmAnatomical(a, a0, 0, curHa0, [a.shoulders[0][0] + ad * 5, Math.min(BUILD_MAT_Y - 2.5, a.shoulders[0][1] + 8)], R);
    setArmAnatomical(a, a0, 1, curHa1, [a.shoulders[1][0] + ad * 5, Math.min(BUILD_MAT_Y - 2.5, a.shoulders[1][1] + 8)], R);
    if (a.elbows[0][1] > BUILD_MAT_Y - 2.5) a.elbows[0] = [a.elbows[0][0], BUILD_MAT_Y - 2.5];
    if (a.elbows[1][1] > BUILD_MAT_Y - 2.5) a.elbows[1] = [a.elbows[1][0], BUILD_MAT_Y - 2.5];
  }

  // Morales (B) roar on slam (F96..102), GnP #1 impact (F123..125), & finish GnP #2 (F144..152) -> 19F / 158F = 12.0% <= 20%!
  if ((f >= 96 && f <= 102) || (f >= 123 && f <= 125) || (f >= 144 && f <= 152)) { b.expression = 'fierce'; b.roar = 1; }
  else { b.expression = 'fierce'; b.roar = 0; }
  enforcePairElbows(a, a0, b, b0, R, false, false);

  const isSlam = f === 98 || f === 99;
  const isP1 = f === 124 || f === 125;
  const isP2 = f === 146 || f === 147;
  const point = f >= 134 ? b.fists[0].slice() : f >= 114 ? b.fists[1].slice() : [a.hip[0], BUILD_MAT_Y - 2];
  const impactFrame = isSlam || isP1 || isP2
    ? { phase: (f === 99 || f === 125 || f === 147) ? 1 : 0, ink: '#140826', accent: (f === 98 || f === 124 || f === 146) ? '#a78bfa' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 98 || f === 124 || f === 146) ? 0.96 : (f === 99 || f === 125 || f === 147) ? 0.48 : 0;
  const hitstopJitter = ((f >= 99 && f <= 103) || (f >= 125 && f <= 128) || (f >= 147 && f <= 151)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = null;
  // During Full Mount (f >= 114): render Prates's defensive nearArm cleanly over his own torso, and Morales's active striking arm (`farForearmOverlay` on GnP #1, `nearArm` on GnP #2) 100% ON TOP!
  const finalLayers = f >= 114
    ? [[0, 31], [1, 31], [0, 32], ...(f <= 127 ? [[1, 64]] : []), [1, 32]]
    : swappedLayers;
  return { ...g, poses: [a, b], point, order: swappedOrder, layers: finalLayers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0 };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ⑤: duel-pra-mor-double-spin-war (156F)
//   F0..31  : Prates (A) Heavy Thai Body Roundhouse Kick@22 (`hitVictim: 1`, ZERO fake head-hurt X!)
//   F32..70 : Morales (B) UFC Vegas 96 Neil Magny 360° Spinning Back Elbow@54 (`canonicalSpinElbow` on `b0`, Col 2 blonde rear head + jaw fold!)
//   F71..107: Prates (A) eats spin blow & immediately fires UFC 319 Geoff Neal Counter 360° Spinning Back Elbow KO@94 (`canonicalSpinElbow` on `a0`, Col 2 rear head + jaw fold!)
//   F108..155: Morales (B) crumples into Official KO #4 (`KO_04_SIDE_CRUMPLE_SLEEP`, G8=0) + Prates Icy Walk-Off!
// ═════════════════════════════════════════════════════════════════════════════
function duelDoubleSpinWar(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 136, R);

  // Wide-open zero-overlap double-spin spacing (~40px crisp elbow-impact daylight on BOTH 360° spins!)
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const kickDist = Math.round(Math.max(10, baseGap - 54 * aLeg));
  const bSpinPre = 6;
  const bSpinTotal = Math.round(Math.max(22, baseGap - 48 * bLeg));
  const bSpinTravel = Math.max(14, bSpinTotal - bSpinPre);
  const bPostSpinX = Math.max(8, bSpinTotal - 20);
  const aSpinPre = 0;
  const aSpinTotal = Math.round(Math.max(18, baseGap - bPostSpinX - 48 * aLeg));
  const aSpinTravel = Math.max(14, aSpinTotal - aSpinPre);

  // ACT 1 & 2 (F0..107) OR non-clean full clip
  if (!clean || f <= 107) {
    // ── MORALES (B) POSE: Instant Body-Kick crunch@22 (F0..32) -> Canonical 360° Magny Spin@54 (F33..70) -> Step back to bPostSpinX -> Counter Spin KO Hit@94! ──
    const buildBStand = (curF) => {
      const isPre = curF <= 33;
      const postStep = !isPre ? ease(phase(curF, 68, 78)) : 0;
      const curX = isPre
        ? bSpinPre * whipEase(phase(curF, 26, 33)) - 6 * (clean ? hitRecoil(curF, 22, 25, 33, R, 0.72) : 0)
        : ((bSpinTotal + (bPostSpinX - bSpinTotal) * postStep) * (1 - ease(phase(curF, 120, 136))) - (clean ? whipEase(phase(curF, 94, 107)) * 22 : 0));
      const bh = clean && curF <= 33 ? hitRecoil(curF, 22, 25, 33, R, 0.88) : 0;
      const kh = clean && !isPre ? (curF < 94 ? 0 : curF === 94 ? 0.88 : 1.0) : 0;
      const p = rigBody(b0, [b0.hip[0] + bd * curX, b0.hip[1] + (6.8 * bh + 8.5 * kh) * bLeg], 19 * bh - 30 * kh, {
        headDelta: clean ? (8 * bh - 28 * kh) : 0,
      });
      if (clean && kh > 0.35) snapHead(p, -3.4 * kh, -2.4 * kh);
      if (isPre) {
        applyFlatStepLeg(p, b0, 0, dashFoot(bf0, [[23, 32, bf0 + bd * bSpinPre, 3.6]], curF, R), R);
        applyFlatStepLeg(p, b0, 1, dashFoot(bf1, [[25, 33, bf1 + bd * bSpinPre, 3.4]], curF, R), R);
      } else {
        applyFlatStepLeg(p, b0, 0, dashFoot(bf0 + bd * bSpinTotal, clean
          ? [[68, 78, bf0 + bd * bPostSpinX, 3.6], [95, 106, bf0 + bd * (bPostSpinX - 22), 4.6]]
          : [[68, 78, bf0 + bd * bPostSpinX, 3.6], [120, 134, bf0, 4.0]], curF, R), R);
        applyFlatStepLeg(p, b0, 1, dashFoot(bf1 + bd * bSpinTotal, clean
          ? [[70, 80, bf1 + bd * bPostSpinX, 3.6], [97, 107, bf1 + bd * (bPostSpinX - 22), 4.4]]
          : [[70, 80, bf1 + bd * bPostSpinX, 3.6], [122, 136, bf1, 4.0]], curF, R), R);
      }
      const bg0W = plus(p.shoulders[0], bd * 10, 3), bg0P = plus(p.shoulders[0], -bd * 4, 15);
      const bg1W = plus(p.shoulders[1], bd * 12, 2), bg1P = plus(p.shoulders[1], -bd * 2, 15);
      if (clean && bh > 0.15) {
        blendDefArmsToIdle(p, b0, plus(p.hip, bd * 5, -10), plus(p.shoulders[0], -bd * 4, 16), plus(p.hip, bd * 9, -9), plus(p.shoulders[1], -bd * 3, 16), 1 - bh * 0.90, R);
      } else if (clean && kh > 0.10) {
        setArmAnatomical(p, b0, 0, plus(p.shoulders[0], -bd * 5, 12), plus(p.shoulders[0], -bd * 7, 18), R);
        setArmAnatomical(p, b0, 1, plus(p.shoulders[1], bd * 14, 11), plus(p.shoulders[1], -bd * 2, 18), R);
      } else {
        setArmAnatomical(p, b0, 0, bg0W, bg0P, R);
        setArmAnatomical(p, b0, 1, bg1W, bg1P, R);
      }
      return p;
    };

    // ── PRATES (A) POSE: Balanced Muay Thai Body Kick@22 (F0..35) -> Instant Spin-Hit Recoil@54 -> Canonical 360° Counter Spin@94 (F72..107)! ──
    const buildAStand = (curF) => {
      const isEarly = curF <= 72;
      const sh = clean && isEarly ? hitRecoil(curF, 54, 58, 71, R, 0.86) : 0;
      const curX = isEarly
        ? (kickDist * whipEase(phase(curF, 4, 12)) * (1 - ease(phase(curF, 35, 44))) - 7 * sh)
        : aSpinTotal * (1 - ease(phase(curF, 120, 136)));
      const rdW = curF <= 36 ? pulse(curF, 12, 22, 35) : 0;
      const p = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + (1.6 * rdW + 5.2 * sh) * aLeg], -6 * rdW - 24 * sh, {
        pelvisDelta: -6 * rdW - 10 * sh,
        headDelta: clean ? (-24 * sh) : 0,
      });
      if (clean && sh > 0.30) snapHead(p, -3.4 * sh, -2.2 * sh);
      if (isEarly) {
        // Keep planted lead supporting foot directly beneath Prates's hip on F22 (strong balanced Muay Thai post!)
        applyFlatStepLeg(p, a0, 0, dashFoot(af0, [
          [4, 12, af0 + d * (kickDist - 6), 3.6],
          [35, 44, af0, 3.6],
          [54, 62, af0 - d * 7, 3.6],
          [63, 71, af0, 3.6],
        ], curF, R), R);
        applyFlatStepLeg(p, a0, 1, dashFoot(af1, [
          [5, 13, af1 + d * (kickDist - 4), 3.4],
          [36, 45, af1, 3.6],
          [56, 64, af1 - d * 7, 3.6],
          [64, 72, af1, 3.6],
        ], curF, R), R);
      } else {
        applyFlatStepLeg(p, a0, 0, dashFoot(af0 + d * aSpinTotal, [[120, 134, af0, 4.0]], curF, R), R);
        applyFlatStepLeg(p, a0, 1, dashFoot(af1 + d * aSpinTotal, [[122, 136, af1, 4.0]], curF, R), R);
      }
      const ag0W = plus(p.shoulders[0], d * 10, 3), ag0P = plus(p.shoulders[0], -d * 4, 15);
      const ag1W = plus(p.shoulders[1], d * 12, 2), ag1P = plus(p.shoulders[1], -d * 2, 15);
      if (clean && sh > 0.15) {
        setArmAnatomical(p, a0, 0, plus(p.shoulders[0], d * 3, 12), plus(p.shoulders[0], -d * 5, 18), R);
        setArmAnatomical(p, a0, 1, plus(p.shoulders[1], d * 10, 10), plus(p.shoulders[1], -d * 4, 17), R);
      } else {
        setArmAnatomical(p, a0, 0, ag0W, ag0P, R);
        setArmAnatomical(p, a0, 1, ag1W, ag1P, R);
      }
      return p;
    };

    // Build A first so B's spin knows A's jaw position, and B first when A spins!
    let a = buildAStand(f);
    let b;

    // ── ACT 2A (F33..70): MORALES (B) 360° MAGNY SPINNING BACK ELBOW@54! ──
    const bSpinTarget = clean
      ? [a.head[0] - bd * 1.0, a.head[1] + 2.5]
      : guard ? [a.fists[0][0] - bd * 2, a.head[1] + 1.5]
      : [b0.head[0] + bd * (bSpinTotal + 30), b0.head[1] + 1];
    const bSpinCfg = {
      startX: bSpinPre, travel: bSpinTravel, startF: 33, hitF: 54, turnFrames: 10, hold: 5, endF: 68,
      target: bSpinTarget, hand: 1, clean, guard, leanPeak: 10, sinkPeak: 2.2,
      homeBallOffsets: [bSpinPre, bSpinPre],
    };

    if (f < 33) {
      b = buildBStand(f);
    } else if (f <= 36) {
      const sPose = canonicalSpinElbow(b0, f, bSpinCfg);
      b = blendToIdle(buildBStand(32), sPose, phase(f, 32, 36));
    } else if (f <= 64) {
      b = canonicalSpinElbow(b0, f, bSpinCfg);
      if (f >= 50) applySpinCollarboneFoldBidirectional(b, b0, f, 50, 54, R);
    } else if (f <= 71) {
      const sEnd = applySpinCollarboneFoldBidirectional(canonicalSpinElbow(b0, Math.min(f, 68), bSpinCfg), b0, Math.min(f, 68), 50, 54, R);
      b = blendToIdle(sEnd, buildBStand(f), ease(phase(f, 64, 71)));
    } else {
      b = buildBStand(f);
    }

    // ── ACT 1 (F12..35): PRATES (A) THAI BODY ROUNDHOUSE KICK@22 (smooth 11F return -> T1=0!) ──
    if (f >= 12 && f <= 35) {
      const bodyTarg = clean ? [b.hip[0] - d * 1.5, b.hip[1] - 14.0] : [a.hip[0] + d * 44, a.hip[1] - 12];
      applySmoothKickLeg(a, a0, 1, bodyTarg, f, 12, 17, 22, 24, 35, R, {
        chambDx: -10, chambDy: 17, retDx: 14, retDy: 14, hitPitch: 28, stretch: 1.08, scaleFoot: 1.22,
      });
      const bw = pulse(f, 12, 22, 35);
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d * 10, 3), plus(a.shoulders[0], -d * 3, 12.5), bw), plus(a.shoulders[0], -d * 6, 17), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d * 12, 2), plus(a.shoulders[1], d * 14, 1.0), bw), plus(a.shoulders[1], -d * 2, 15), R);
    }

    // ── ACT 2B (F72..107): PRATES (A) UFC 319 GEOFF NEAL COUNTER 360° SPINNING BACK ELBOW KO@94! ──
    const aSpinTarget = clean
      ? [b.head[0] - d * 1.0, b.head[1] + 2.5]
      : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5]
      : [a0.head[0] + d * (aSpinTotal + 30), a0.head[1] + 1];
    const aSpinCfg = {
      startX: aSpinPre, travel: aSpinTravel, startF: 72, hitF: 94, turnFrames: 10, hold: 5, endF: 108,
      target: aSpinTarget, hand: 1, clean, guard, leanPeak: 10, sinkPeak: 2.4,
      homeBallOffsets: [aSpinPre, aSpinPre],
    };

    if (f >= 72 && f <= 75) {
      const sPose = canonicalSpinElbow(a0, f, aSpinCfg);
      a = blendToIdle(buildAStand(71), sPose, phase(f, 71, 75));
    } else if (f >= 76 && f <= 104) {
      a = canonicalSpinElbow(a0, f, aSpinCfg);
      if (f >= 90) applySpinCollarboneFoldBidirectional(a, a0, f, 90, 94, R);
    } else if (f >= 105 && f <= 112) {
      const sEnd = applySpinCollarboneFoldBidirectional(canonicalSpinElbow(a0, Math.min(f, 108), aSpinCfg), a0, Math.min(f, 108), 90, 94, R);
      a = blendToIdle(sEnd, buildAStand(f), ease(phase(f, 104, 112)));
    }

    // Expressions: Body kick = fierce (0 fake head-X!); brief roar ONLY on each 360° spinning elbow impact!
    if (clean && f >= 54 && f <= 66) { a.hurt = 1; a.expression = 'hurt'; a.roar = 0; }
    else if (f >= 91 && f <= 100) { a.hurt = 0; a.expression = 'fierce'; a.roar = 1; }
    else if (f >= 12 && f <= 104) { a.hurt = 0; a.expression = 'fierce'; a.roar = 0; }
    else { a.hurt = 0; a.expression = 0; a.roar = 0; }

    if (clean && f >= 94) { b.hurt = 1; b.expression = 'hurt'; b.roar = 0; }
    else if (f >= 51 && f <= 60) { b.hurt = 0; b.expression = 'fierce'; b.roar = 1; }
    else if (f >= 20 && f <= 93) { b.hurt = 0; b.expression = 'fierce'; b.roar = 0; }
    else { b.hurt = 0; b.expression = 0; b.roar = 0; }

    if (!clean && f >= 136) {
      const bt = ease(phase(f, 136, 155));
      a = blendToIdle(a, aIdle, bt);
      b = blendToIdle(b, bIdle, bt);
    }
    enforcePairElbows(a, a0, b, b0, R, f >= 72 && f <= 90, f >= 33 && f <= 50);

    const bAttacking = f >= 33 && f <= 69;
    const hitVictim = bAttacking ? 0 : 1;
    const point = f <= 35 ? a.feet[1].slice()
      : bAttacking ? b.elbows[1].slice()
      : a.elbows[1].slice();

    let impactFrame = null;
    if (clean && f === 22) {
      impactFrame = { phase: 0, ink: '#061510', accent: '#10b981', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 };
    } else if (clean && (f === 54 || f === 55)) {
      impactFrame = { phase: f - 54, ink: '#140826', accent: f === 54 ? '#a78bfa' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.22 };
    } else if (clean && (f === 94 || f === 95)) {
      impactFrame = { phase: f - 94, ink: '#061510', accent: f === 94 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.26 };
    }

    const defenderFlash = clean ? (
      f === 22 ? 0.78 :
      f === 54 ? 0.90 : f === 55 ? 0.44 :
      f === 94 ? 0.96 : f === 95 ? 0.50 : 0
    ) : 0;
    const hitstopJitter = clean && ((f >= 55 && f <= 59) || (f >= 95 && f <= 100)) ? (f % 2 ? 2.5 : -2.2) : 0;
    const defenderSquash = null;
    const order = bAttacking ? [0, 1] : [1, 0];
    const layers = bAttacking ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
  }

  // ACT 3 (F108..155): Morales (B) collapses cleanly into Official Approved KO #2 (`KO_02_PRONE_FACEPLANT` — exact UFC 319 Geoff Neal KO! 0 inverted elbows, G8=0!)
  // while Prates (A) steps cleanly away to the left in his Iconic Sleepy-Deadpan Walk-Off (`Col 0`)!
  const bFallStart = rigBody(b0, [b0.hip[0] + bd * (bPostSpinX - 22), b0.hip[1] + 8.5 * bLeg], -30, { headDelta: -28 });
  applyFlatStepLeg(bFallStart, b0, 0, { x: bf0 + bd * (bPostSpinX - 22), y: 140.4, pitch: 0, grounded: true }, R);
  applyFlatStepLeg(bFallStart, b0, 1, { x: bf1 + bd * (bPostSpinX - 22), y: 140.4, pitch: 0, grounded: true }, R);
  setArmAnatomical(bFallStart, b0, 0, plus(bFallStart.shoulders[0], -bd * 5, 11), plus(bFallStart.shoulders[0], -bd * 7, 17), R);
  setArmAnatomical(bFallStart, b0, 1, plus(bFallStart.shoulders[1], bd * 14, 9), plus(bFallStart.shoulders[1], -bd * 2, 17), R);

  const fallDt = f - 108;
  const koT = ease(phase(f, 108, 132));
  let b = buildKoCollapsePose(bFallStart, b0, fallDt, 0, koT, R, 'KO_06_STANKY_FOLD_LEG');
  if (f <= 118) {
    b = R.blendPosesClean(bFallStart, b, phase(f, 108, 118), b0);
  }
  b.hurt = 1;
  b.expression = (Math.abs(b.lean || 0) >= 62 || f >= 116) ? 'unconscious' : 'hurt';
  b.koSettled = f >= 134;
  b.koBouncing = f >= 131 && f < 134;

  // Prates (A) smooth spin exit (F108..112) -> Icy Deadpan Walk-Off stepping clearly away left!
  const walkT = ease(phase(f, 112, 138));
  const aWalkX = a0.hip[0] + d * (aSpinTotal * (1 - walkT) - 6 * walkT);
  let a = rigBody(a0, [aWalkX, a0.hip[1]], -3 * walkT, { headDelta: 0 });
  applyFlatStepLeg(a, a0, 0, dashFoot(af0 + d * aSpinTotal, [[112, 136, af0 - d * 6, 4.0]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1 + d * aSpinTotal, [[114, 138, af1 - d * 6, 4.0]], f, R), R);
  const ag0 = plus(a.shoulders[0], d * 10, 3), ag1 = plus(a.shoulders[1], d * 12, 2);
  const av0 = plus(a.shoulders[0], d * 4.5, 16.5), av1 = plus(a.shoulders[1], d * 9.5, 15.0);
  setArmAnatomical(a, a0, 0, mix(ag0, av0, walkT), plus(a.shoulders[0], -d * 4, 17), R);
  setArmAnatomical(a, a0, 1, mix(ag1, av1, walkT), plus(a.shoulders[1], d * 2, 17), R);

  if (f <= 112) {
    const aSpinCfgEnd = {
      startX: aSpinPre, travel: aSpinTravel, startF: 72, hitF: 94, turnFrames: 10, hold: 5, endF: 108,
      target: [bFallStart.head[0] - d * 1.0, bFallStart.head[1] + 2.5], hand: 1, clean: true, guard: false, leanPeak: 10, sinkPeak: 2.4,
      homeBallOffsets: [aSpinPre, aSpinPre],
    };
    const sEnd = applySpinCollarboneFoldBidirectional(canonicalSpinElbow(a0, 108, aSpinCfgEnd), a0, 108, 90, 94, R);
    a = blendToIdle(sEnd, a, ease(phase(f, 104, 112)));
  }
  a.expression = 0;
  a.roar = 0;
  enforcePairElbows(a, a0, b, b0, R, false, false);

  return { poses: [a, b], point: [b.hip[0], MAT_Y - 2], trail: [], impactFrame: null, hitstopJitter: 0, defenderSquash: null, defenderFlash: 0, hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleDuelPratesMorales(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'duel-pra-mor-range-chess':         return duelRangeChess(data, looks, f, beat, response, R);
    case 'duel-pra-mor-blitz-sniper-ko':     return duelBlitzSniperKo(data, looks, f, beat, response, R);
    case 'duel-pra-mor-pocket-crosscounter': return duelPocketCrosscounter(data, looks, f, beat, response, R);
    case 'duel-pra-mor-knee-vs-judo-slam':   return duelKneeVsJudoSlam(data, looks, f, beat, response, R);
    case 'duel-pra-mor-double-spin-war':     return duelDoubleSpinWar(data, looks, f, beat, response, R);
    default: return null;
  }
}
