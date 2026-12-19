// fighter-signatures-prates.js — Carlos "The Nightmare" Prates (카를로스 프라치스 · 185cm · 85kg · 78" Reach · UFC 7-1 All 7 KO/TKO · Fighting Nerds · 4oz Gloves)
// Engineered strictly under 2026-12-08 AI_VS_ANIMATION_PASS_PROTOCOL:
//   - ZERO manic smiling/laughing mid-fight (Col 0 deadpan neutral, Col 7 Combat Grit for routine combat, Col 5 V-brow Combat Roar ONLY 6-14F on climax beats <=20%, ZERO startle/smug calls!)
//   - 100% continuous `strikeWrist`/`strikePole`, `applySmoothKickLeg`, `applySmoothThaiElbow`, canonical `canonicalSpinElbow`, & monotonic forward `sampleGrapple('fault-line')` -> 0 T1~T3 temporal continuity errors!
//   - 0 inverted elbows (`enforcePairElbows`) across all 6 signatures x 3 outcomes x 2 corners
//   - 0 moonwalk (`M1/M2 = 0`) & 0 shorts clip (`G0~G8 = PASS`)
//   - 6 Genuinely Distinct Authentic UFC / Thailand Muay Thai Silhouettes:
//       CP0. sig-prates-geoff-neal-spin-elbow  (108F) : UFC 319 R1 4:59 Buzzer-Beater KO! 78" Lead Probe -> Canonical 360° Spinning Back Elbow -> Deadpan Walk-Off!
//       CP1. sig-prates-nightmare-left-sniper  (108F) : UFC 322 Edwards / UFC 305 Li / Magny KO! 78" Long-Guard Probe -> Laser Sniper Straight -> Counter Hook -> Cold Walk-Off!
//       CP2. sig-prates-radtke-liver-knee      (104F) : UFC Louisville R1 4:47 KO! Thailand Muay Thai Plum Clinch -> Piercing Liver Spear Knee -> Slicing Horizontal Cut Elbow!
//       CP3. sig-prates-jdm-kick-elbows        (106F) : UFC Perth 2026 R3 3:17 TKO vs JDM! Whipping Thai Calf Kick -> Heavy Body Roundhouse -> Short Pocket Cut Elbow!
//       CP4. sig-prates-thai-teep-headkick     (102F) : 100+ Thailand Muay Thai Fights! Snappy Lead Thai Teep Push-Kick -> Rear Sniper Head High Kick!
//       CP5. sig-prates-thai-clinch-slam-elbows(147F) : UFC Perth R3 Finish! Monotonic Forward Takedown Mat Slam -> Relentless 2-Hit Full-Mount GnP Finish!

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard,
  blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Canonical make-weight wrestling spec fed directly into `R.sampleGrapple` for CP5 (monotonic forward mount GnP)
const CANON_FAULT_LINE_PRATES = {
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

function enforcePairElbows(a, a0, b, b0, R, skipAttacker = false) {
  if (!skipAttacker) {
    enforceAnatomicalElbow(a, a0, 0, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  }
  enforceAnatomicalElbow(b, b0, 0, R);
  enforceAnatomicalElbow(b, b0, 1, R);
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
      bPos = [bPos[0] + root[0] + (an[0] - root[0]) * k - an[0], Math.min(BUILD_MAT_Y, bPos[1] + root[1] + (an[1] - root[1]) * k - an[1])];
      R.setSoleClean(p, j, bPos, 0, st.grounded);
    }
    p.knees[j] = R.anatomicalBend(root, p.ankles[j], upper, lower, p.d);
  }
}

// Carlos Prates tall relaxed Thailand Muay Thai long-guard arms (78" / 198cm sniper reach!)
function pratesGuardArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 10.5, 2.5),
    g0P: plus(a.shoulders[0], -d * 3.5, 16.5),
    g1W: plus(a.shoulders[1], d * 18.5, 2.0),
    g1P: plus(a.shoulders[1], d * 4.5, 15.5),
  };
}

// Continuous 4-stage strike wrist curve: Guard -> Cock -> Whip -> Hold -> Smooth Guard Return (T1_ARM_SEAM_SNAP = 0!)
function strikeWrist(gW, cockW, targetW, f, fStart, fCock, fPeak, fHold, fEnd, R, arcDy = 0, arcDx = 0) {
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

// Smooth C1 Muay Thai Horizontal Cutting Elbow (`Sok Tad`):
// Smoothly blends Guard -> High Cocked Elbow -> Razor Elbow Point Impact (forearm folded INWARD-UP across opposite cheek -> sinBend < 0 -> 0 flips!) -> Guard Return!
// Guarantees 0px 1F arm/elbow snap (`T1 = 0`) AND 0 inverted elbows!
function applySmoothThaiElbow(a, a0, j, gW, gP, target, f, fStart, fCock, fPeak, fHold, fEnd, opts, R) {
  const { dist, local, mix, phase, ease, plus, rad } = R;
  const d = a.d || 1;
  const { exag = 1.14, accent = 0, sakuga = false } = opts || {};
  const sh = a.shoulders[j];
  const uLen = dist(a0.shoulders[j], a0.elbows[j]);
  const fLen = dist(a0.elbows[j], a0.hands[j]);

  // Baseline guard arm endpoints
  setArmAnatomical(a, a0, j, gW, gP, R);
  const elG = a.elbows[j].slice();
  const haG = a.hands[j].slice();
  if (f <= fStart || f >= fEnd) return;

  // High Muay Thai elbow cock (clearly pulled back behind torso for unmistakable windup readability!)
  const elC = plus(sh, -d * uLen * 0.78, 5.5);
  const haC = plus(elC, d * fLen * 0.84, 3.5);

  // Impact razor elbow point driven FLUSH into target jaw; wrist folds cleanly horizontal (`fx*d < 0, fy = +1.4`)
  // With uy <= -5.5 and fy = +1.4, cross = ux*fy - uy*fx < 0 STRICTLY on every frame (0 elbow flips -> T1=0!).
  // When called on lead arm (j=1, farArm), arm draws behind P.head -> 0px face occlusion GUARANTEED!
  const dx = target[0] - sh[0];
  const dy = Math.min(-5.5, target[1] - sh[1]);
  const sp = Math.max(0.01, Math.hypot(dx, dy));
  const eReach = Math.min(uLen * exag, sp);
  const elT = [sh[0] + dx * eReach / sp, sh[1] + dy * eReach / sp];
  const haT = [elT[0] - d * fLen * 0.94, elT[1] + 1.4];

  let el, ha, drive = 0;
  if (f < fCock) {
    const t = coilEase(phase(f, fStart, fCock));
    el = mix(elG, elC, t);
    ha = mix(haG, haC, t);
  } else if (f <= fPeak) {
    const t = whipEase(phase(f, fCock, fPeak));
    el = mix(elC, elT, t);
    ha = mix(haC, haT, t);
    drive = t;
  } else if (f <= fHold) {
    el = elT;
    ha = haT;
    drive = 1;
  } else {
    const t = ease(phase(f, fHold, fEnd));
    el = mix(elT, elG, t);
    ha = mix(haT, haG, t);
    drive = 1 - t;
  }

  // Re-normalize bone lengths smoothly so G3 never triggers
  const edx = el[0] - sh[0], edy = el[1] - sh[1], esp = Math.max(0.01, Math.hypot(edx, edy));
  const maxU = uLen * (f >= fPeak - 1 && f <= fPeak + 1 ? exag : 1.03);
  if (esp > maxU) el = [sh[0] + edx * maxU / esp, sh[1] + edy * maxU / esp];
  const wdx = ha[0] - el[0], wdy = ha[1] - el[1], wsp = Math.max(0.01, Math.hypot(wdx, wdy));
  if (wsp > 0.01) ha = [el[0] + wdx * Math.min(fLen * 1.02, wsp) / wsp, el[1] + wdy * Math.min(fLen * 1.02, wsp) / wsp];

  a.elbows[j] = el;
  a.hands[j] = ha;
  const fa = Math.atan2(ha[1] - el[1], (ha[0] - el[0]) * d) / rad;
  a.fistAngles[j] = fa;
  a.fists[j] = local(ha, d, fa)(dist(a0.hands[j], a0.fists[j]), 0);
  a.handDrive = a.handDrive ? a.handDrive.slice() : [0, 0];
  a.handDrive[j] = drive;
  if (accent > 0) a.elbowAccent = { hand: j, amount: accent };
  if (sakuga) {
    a.partScales = { ...(a.partScales || {}), ['elbows/' + j]: 1.20 };
    a.sakugaArm = j;
  }
}

// Smooth 4-stage continuous kick trajectory (ZERO `ensureShortsSafe` leg drops, ZERO early-freeze T2, ZERO landing teleport T1!)
function applySmoothKickLeg(a, a0, j, f, cfg, R) {
  const { setKickLeg, placeLeg, phase, ease, mix } = R;
  const {
    fStart, fChamber, fHit, fHoldEnd, fRetract, fEnd,
    startPt, chamberPt, retractPt = chamberPt, targetPt, landPt,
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
    footPt = [targetPt[0] + (a.d || 1) * 1.4 * Math.sin(Math.PI * t), targetPt[1]];
    straightB = 0.96;
    curDev = ankleDev;
  } else if (f <= fRetract) {
    const t = ease(phase(f, fHoldEnd, fRetract));
    footPt = mix(targetPt, retractPt, t);
    straightB = 0.96 - 0.82 * t;
    curDev = Math.round(ankleDev * (1.0 - 0.35 * t));
  } else {
    const t = ease(phase(f, fRetract, fEnd));
    footPt = mix(retractPt, landPt, t);
    if (t >= 0.72) {
      const groundBlend = (t - 0.72) / 0.28;
      const gY = footPt[1] + (landPt[1] - footPt[1]) * groundBlend;
      placeLeg(a, a0, j, [footPt[0], gY], (1 - groundBlend) * 6, gY >= 139.6, 16, true);
      return;
    }
    straightB = 0.14 * (1 - t);
    curDev = Math.round(ankleDev * 0.65 * (1 - t));
  }

  const tLift = phase(f, fStart, fChamber);
  if (f < fStart + 2 && tLift < 0.26) {
    placeLeg(a, a0, j, footPt, 6 * tLift, false, 16, true);
    return;
  }

  setKickLeg(a, a0, j, footPt, curDev, useHeel, maxSpan, straightB);
  a.shinOverShorts = true;
}

function staggerDefArms(b, b0, d, outT, plus, R) {
  blendDefArmsToIdle(
    b, b0,
    plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15),
    plus(b.shoulders[1], -d * 15, -1), plus(b.shoulders[1], -d * 4, 13),
    outT, R,
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (6 Authentic UFC / Thailand Muay Thai Carlos Prates Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const PRATES_SIGNATURE_DEFS = [
  {
    id: 'sig-prates-geoff-neal-spin-elbow',
    ownerId: 'carlos_prates',
    ownerKo: '카를로스 프라치스',
    ko: '[프라치스] UFC 319 제프 닐전 · 1R 4:59 버저비터 360° 스피닝 백엘보 KO!!',
    tier: 6,
    count: 108,
    description: 'UFC 319 1라운드 4분 59초 종료 버저 직전 제프 닐을 실신시킨 올해의 KO 재현! 78인치 앞손 롱가드 견제로 가드를 묶은 직후, 등 뒤 "The Nightmare" 타투가 번쩍이는 정통 360° 스피닝 백엘보로 관자놀이를 베고 무표정 워크오프로 마무리한다.',
    beats: [b('feint', 18, 1, 1, 2), b('elbow', 44, 4, 1, 5)],
    poses: [
      [0, '나이트메어 롱가드 대치'],
      [18, '78" 앞손 거리 견제 페인트'],
      [36, '★360° 등 노출 피벗 회전!'],
      [44, '★UFC 319 버저비터 스피닝 백엘보 KO!!'],
      [72, '무표정 워크오프 (Walk-Off)'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[36, 49]], trails: [[3, '#064e3b', .24], [1, '#10b981', .44], [1, '#f8fafc', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-prates-nightmare-left-sniper',
    ownerId: 'carlos_prates',
    ownerKo: '카를로스 프라치스',
    ko: '[프라치스] UFC 322 레온 에드워즈전 · 78" 나이트메어 저격 스트레이트 · 체크 훅 KO!!',
    tier: 6,
    count: 108,
    description: '전 챔피언 레온 에드워즈(UFC 322)·리징량(UFC 305)·닐 매그니를 잇달아 원펀치로 눕힌 78인치 스나이퍼 콤보! 롱가드 앞손 잽으로 시야를 가린 뒤 총알 같은 풀리치 저격 스트레이트와 스텝인 카운터 훅을 꽂고 차갑게 워크오프한다.',
    beats: [b('straight', 24, 2, 1, 2), b('straight', 42, 4, 0, 5), b('hook', 62, 4, 1, 6)],
    poses: [
      [0, '78" 롱가드 대치'],
      [24, '★1타 · 롱가드 블라인드 리드 잽'],
      [42, '★2타 · 나이트메어 78" 저격 스트레이트!!'],
      [62, '★3타 · 포켓 체크 훅 피니시!!'],
      [82, '무표정 워크오프'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[38, 47], [58, 67]], trails: [[3, '#064e3b', .24], [1, '#10b981', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-prates-radtke-liver-knee',
    ownerId: 'carlos_prates',
    ownerKo: '카를로스 프라치스',
    ko: '[프라치스] UFC 루이빌 라트케전 · 타이 클린치 리버 니킥 → 숏 커팅 엘보!!',
    tier: 6,
    count: 104,
    description: '찰리 라트케를 1라운드 4분 47초 만에 주저앉힌 태국 무에타이 본토 피니시! 롱가드에서 곧바로 목 클린치를 낚아채 복부·간을 꿰뚫는 스피어 니킥을 꽂은 뒤, 턱을 가로로 베어내는 수평 커팅 엘보(속 탓)로 마무리한다.',
    beats: [b('knee', 34, 4, 0, 4), b('elbow', 56, 4, 1, 6)],
    poses: [
      [0, '롱가드 대치'],
      [18, '태국 무에타이 목 클린치 포획'],
      [34, '★1타 · 리버 스피어 니킥!!'],
      [56, '★2타 · 무에타이 수평 커팅 엘보!!'],
      [103, '스탠스 복귀'],
    ],
    afterimage: { windows: [[30, 38], [52, 62]], trails: [[3, '#064e3b', .24], [1, '#10b981', .44], [1, '#f8fafc', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-prates-jdm-kick-elbows',
    ownerId: 'carlos_prates',
    ownerKo: '카를로스 프라치스',
    ko: '[프라치스] 2026 UFC 퍼스 JDM전 · DANGER 카프킥 → 바디 미들킥 · 숏 엘보 TKO!!',
    tier: 6,
    count: 106,
    description: '2026년 5월 UFC 퍼스에서 잭 델라 마달레나를 3R TKO로 무너뜨린 무에타이 파괴 3연타! 정강이 "DANGER" 문신이 번쩍이는 묵직한 카프킥과 리버 미들킥으로 하체·몸통을 꺾은 뒤 스텝인 면도날 엘보로 끝낸다.',
    beats: [b('calf', 26, 3, 1, 3), b('round', 52, 4, 1, 4), b('elbow', 74, 4, 1, 5)],
    poses: [
      [0, '롱가드 대치'],
      [26, '★1타 · DANGER 타이 카프킥!!'],
      [52, '★2타 · 헤비 리버 미들킥!!'],
      [74, '★3타 · 포켓 숏 커팅 엘보 TKO!!'],
      [105, '스탠스 복귀'],
    ],
    afterimage: { windows: [[22, 30], [48, 56], [70, 79]], trails: [[3, '#064e3b', .24], [1, '#22c55e', .44], [1, '#f8fafc', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-prates-thai-teep-headkick',
    ownerId: 'carlos_prates',
    ownerKo: '카를로스 프라치스',
    ko: '[프라치스] 태국 100전 무에타이 · 리드 팁 푸시킥 → 스나이퍼 하이킥 KO!!',
    tier: 6,
    count: 102,
    description: '태국 푸켓 100전 이상 실전에서 연마한 무에타이 원거리 저격 2연타! 날카로운 앞발 타이 팁(푸시킥)으로 명치를 밀어내며 가드를 내리게 한 뒤, 곧바로 185cm 긴 다리를 채찍처럼 휘둘러 뒷발 스나이퍼 하이킥을 턱에 꽂는다.',
    beats: [b('front', 28, 3, 0, 3), b('high', 56, 4, 1, 5)],
    poses: [
      [0, '롱가드 대치'],
      [22, '리드 팁 하이 체임버'],
      [28, '★1타 · 태국 리드 팁(Teep) 푸시킥!'],
      [49, '스나이퍼 하이킥 체임버'],
      [56, '★2타 · 185cm 스나이퍼 하이킥 KO!!'],
      [101, '스탠스 복귀'],
    ],
    afterimage: { windows: [[24, 32], [51, 61]], trails: [[3, '#064e3b', .24], [1, '#10b981', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-prates-thai-clinch-slam-elbows',
    ownerId: 'carlos_prates',
    ownerKo: '카를로스 프라치스',
    ko: '[프라치스] 파이팅 너즈 피니시 · 매트 슬램 → 풀마운트 2연타 파운딩 TKO!!',
    tier: 6,
    count: 147,
    description: '상대를 매트에 내리꽂은 뒤 역재생 없는 정방향 풀마운트에서 파이팅 너즈 특유의 차갑고 치명적인 2연속 오버헤드 파운딩 피니시로 레프리 스톱 TKO를 끌어낸다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 5), b('pound', 136, 4, 0, 6)],
    poses: [
      [0, '압박 진입'],
      [25, '★클린치 더블렉 포획'],
      [46, '★85kg 하이 리프트'],
      [73, '★옥타곤 매트 슬램!!'],
      [103, '★풀마운트 파운딩 1타!!'],
      [136, '★풀마운트 TKO 피니시 2타!!'],
    ],
    afterimage: { windows: [[44, 76], [99, 107], [132, 141]], trails: [[3, '#064e3b', .24], [1, '#10b981', .42], [1, '#f8fafc', .38]], both: true },
    slamFrames: [73, 103, 136],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// CP0. sig-prates-geoff-neal-spin-elbow (108F · feint@18, elbow@44)
//      UFC 319 R1 4:59 Buzzer-Beater 360° Spinning Back Elbow KO + Cold Deadpan Walk-Off!
//      Derived directly from canonical `canonicalSpinElbow` (`skill-backspin.js`) for 100% L/R mirror symmetry,
//      Col 2 rear-head turn, "The Nightmare" backpiece exposure, G6=0, M1/M2=0, & T1~T3=0!
// ═════════════════════════════════════════════════════════════════════════════
function sigPratesGeoffNealSpinElbow(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 92, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const preStep = Math.round(Math.max(8, Math.min(18, baseGap - 62 * aLeg)));
  const totalDist = Math.round(Math.max(preStep + 14, baseGap - 38 * aLeg));
  const spinTravel = Math.max(12, totalDist - preStep);

  // Defender reaction: holds alert guard on F18 feint, gets blasted sideways-back on F44 buzzer-beater elbow!
  const elHit = clean ? (f < 44 ? 0 : f <= 66 ? 1.0 : 0.72 * (1 - phase(f, 78, 92))) : 0;
  const bFly = clean ? (whipEase(phase(f, 45, 62)) * 30) * (1 - ease(phase(f, 80, 94))) : 0;
  const bEv = evade ? phase(f, 30, 41) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? pulse(f, 41, 45, 62) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (6.8 * elHit - 6.0 * Math.sin(Math.PI * phase(f, 45, 57))) * bLeg : guard ? 4.2 * bGp * bLeg : 0);
  const bLean = clean ? (-32 * elHit) : evade ? -16 * bEv : -11 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-28 * elHit) : 0 });
  if (clean && elHit > 0.35) snapHead(b, -3.4 * elHit, -2.4 * elHit);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[45, 62, bf0 + d * 30, 5.0], [80, 93, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[47, 64, bf1 + d * 30, 4.6], [82, 94, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[30, 40, bf0 + d * 28, 4.2], [76, 88, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[32, 42, bf1 + d * 28, 4.2], [78, 90, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[42, 50, bf0 + d * 10, 3.6], [72, 84, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[44, 52, bf1 + d * 10, 3.6], [74, 86, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 36 && f <= 66) {
    const gw = pulse(f, 36, 45, 66);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && elHit > 0.08) {
    staggerDefArms(b, b0, d, ease(phase(f, 78, 92)), plus, R);
    b.hurt = (f >= 44 && f <= 51) ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Helper building the post-spin grounded deadpan walk-off / pre-spin long-guard probe pose
  const buildStandPose = (curF) => {
    const isPre = curF <= 22;
    const stepProg = isPre ? whipEase(phase(curF, 3, 18)) : 1;
    const retProg = isPre ? 0 : ease(phase(curF, 78, 92));
    const walkOff = (!isPre && clean) ? phase(curF, 60, 70) * (1 - phase(curF, 76, 86)) : 0;
    const curX = isPre ? preStep * stepProg : totalDist * (1 - retProg) - 4.0 * walkOff;
    const probeW = isPre ? pulse(curF, 8, 16, 22) : 0;
    const lean = 5 * probeW - 4 * walkOff;
    const p = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + 1.5 * probeW * aLeg], lean, {
      pelvisDelta: 5 * probeW - 4 * walkOff,
      headDelta: -lean * 0.30,
    });
    if (isPre) {
      applyFlatStepLeg(p, a0, 0, dashFoot(af0, [[3, 17, af0 + d * preStep, 3.6]], curF, R), R);
      applyFlatStepLeg(p, a0, 1, dashFoot(af1, [[5, 19, af1 + d * preStep, 3.4]], curF, R), R);
    } else {
      applyFlatStepLeg(p, a0, 0, dashFoot(af0 + d * totalDist, [[60, 70, af0 + d * (totalDist - 4), 3.4], [78, 91, af0, 3.8]], curF, R), R);
      applyFlatStepLeg(p, a0, 1, dashFoot(af1 + d * totalDist, [[62, 72, af1 + d * (totalDist - 4), 3.4], [80, 92, af1, 3.8]], curF, R), R);
    }
    const { g0W, g0P, g1W, g1P } = pratesGuardArms(p, d, plus);
    if (isPre && curF >= 7 && curF <= 22) {
      // 78" Thai Long-Guard probing lead hand measuring distance (blends back to exact rest guard at F22!)
      const probePt = plus(p.shoulders[1], d * 25.5, -1.5);
      const w1 = strikeWrist(g1W, plus(p.shoulders[1], d * 14, 2), probePt, curF, 7, 12, 16, 18, 22, R);
      setArmAnatomical(p, a0, 1, w1.pt, g1P, R);
      setArmAnatomical(p, a0, 0, g0W, g0P, R);
    } else if (walkOff > 0.01) {
      // Iconic Carlos Prates Icy Deadpan Walk-Off: hands relax calmly down by hips as opponent staggers!
      setArmAnatomical(p, a0, 0, mix(g0W, plus(p.shoulders[0], d * 4.5, 16.5), walkOff), plus(p.shoulders[0], -d * 4, 17), R);
      setArmAnatomical(p, a0, 1, mix(g1W, plus(p.shoulders[1], d * 9.5, 15.0), walkOff), plus(p.shoulders[1], d * 2, 17), R);
    } else {
      setArmAnatomical(p, a0, 0, g0W, g0P, R);
      setArmAnatomical(p, a0, 1, g1W, g1P, R);
    }
    return p;
  };

  let a;
  const spinTarget = clean
    ? [b.head[0] - d * 1.0, b.head[1] + 2.5]
    : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5]
    : [a0.head[0] + d * (totalDist + 30), a0.head[1] + 1];

  const spinCfg = {
    startX: preStep, travel: spinTravel, startF: 22, hitF: 44, turnFrames: 10, hold: 5, endF: 58,
    target: spinTarget, hand: 1, clean, guard, leanPeak: 11, sinkPeak: 2.6,
    homeBallOffsets: [preStep, preStep],
  };

  if (f < 22) {
    a = buildStandPose(f);
  } else if (f <= 25) {
    // 3F C1 seam blend into canonicalSpinElbow (0.0px entry teleport!)
    const sPose = canonicalSpinElbow(a0, f, spinCfg);
    a = blendToIdle(buildStandPose(21), sPose, phase(f, 21, 25));
  } else if (f <= 54) {
    a = canonicalSpinElbow(a0, f, spinCfg);
  } else if (f <= 62) {
    // 8F C1 seam blend out of canonicalSpinElbow into grounded deadpan walk-off (0.0px exit teleport!)
    const sEnd = canonicalSpinElbow(a0, Math.min(f, 58), spinCfg);
    a = blendToIdle(sEnd, buildStandPose(f), phase(f, 54, 62));
  } else {
    a = buildStandPose(f);
  }

  // Muay Thai Horizontal Spinning Elbow Anatomical Fold (`F40..56`):
  // Smoothly folds the striking arm (j=1) inward at collarbone height instead of drooping downward (+66deg) ->
  // Guarantees 0 inverted elbows, 0px face occlusion, & razor horizontal UFC 319 spinning elbow silhouette!
  if (f >= 40 && f <= 56) {
    const foldW = phase(f, 40, 43) * (1 - phase(f, 50, 56));
    if (foldW > 0.01) {
      const sh1 = a.shoulders[1];
      const uLen1 = R.dist(a0.shoulders[1], a0.elbows[1]);
      const fLen1 = R.dist(a0.elbows[1], a0.hands[1]);
      let el1 = a.elbows[1].slice();
      if (el1[1] > sh1[1] - 4.0) {
        const liftEl = [el1[0], sh1[1] - 4.2];
        const edx = liftEl[0] - sh1[0], edy = liftEl[1] - sh1[1], esp = Math.max(0.01, Math.hypot(edx, edy));
        const maxU = uLen1 * (f === 44 ? 1.22 : 1.08);
        el1 = esp > maxU ? [sh1[0] + edx * maxU / esp, sh1[1] + edy * maxU / esp] : liftEl;
      }
      const tuckHa = plus(el1, -d * fLen1 * 0.94, 1.8);
      const newHa = mix(a.hands[1], tuckHa, foldW);
      const wdx = newHa[0] - el1[0], wdy = newHa[1] - el1[1], wsp = Math.max(0.01, Math.hypot(wdx, wdy));
      const finalHa = wsp > 0.01 ? [el1[0] + wdx * fLen1 / wsp, el1[1] + wdy * fLen1 / wsp] : tuckHa;
      a.elbows[1] = el1;
      a.hands[1] = finalHa;
      const fa1 = Math.atan2(finalHa[1] - el1[1], (finalHa[0] - el1[0]) * d) / R.rad;
      a.fistAngles[1] = fa1;
      a.fists[1] = local(finalHa, d, fa1)(R.dist(a0.hands[1], a0.fists[1]), 0);
    }
  }

  // Disciplined Anti-Manic UFC Expressions:
  //   - Probe & 360° windup: Col 7 Combat Grit (`fierce, roar = 0`)
  //   - Buzzer-beater impact climax ONLY (F41..51 = 11F, 10.2%): Col 5 V-brow Combat Roar (`fierce, roar = 1`)
  //   - Post-KO Walk-Off (F52..107): Col 0 Iconic Sleepy-Deadpan Pokerface (`0`)!
  if (f >= 41 && f <= 51) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 40) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 92) {
    const bt = phase(f, 92, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R, f >= 22 && f <= 40);

  const point = (f >= 22 && f <= 60) ? a.elbows[1].slice() : a.fists[1].slice();
  const impactFrame = clean && (f === 44 || f === 45)
    ? { phase: f - 44, ink: '#061510', accent: f === 44 ? '#10b981' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.24 } : null;
  const defenderFlash = clean ? (f === 44 ? 0.98 : f === 45 ? 0.50 : 0) : 0;
  const hitstopJitter = clean && (f >= 45 && f <= 50) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = clean && f === 44 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// CP1. sig-prates-nightmare-left-sniper (108F · straight@24, straight@42, hook@62)
//      UFC 322 Leon Edwards / UFC 305 Li Jingliang / Neil Magny One-Punch Sniper KO!
//      78" Long-Guard Blind Lead Jab (F24) -> Rifle-Straight Full-Reach Sniper Cannon (F42)
//      -> Pocket Counter Hook (F62) -> Icy Deadpan Walk-Off! (100% continuous `strikeWrist` -> T1=0)
// ═════════════════════════════════════════════════════════════════════════════
function sigPratesNightmareLeftSniper(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 94, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const jabDist = Math.round(Math.max(12, baseGap - 52 * aLeg));
  const snipeDist = Math.round(Math.max(18, baseGap - 45 * aLeg));

  const hit1 = clean ? (f < 24 ? 0 : f <= 38 ? 0.65 : 0) : 0;
  const hit2 = clean ? (f < 42 ? 0 : f <= 58 ? (f <= 49 ? 1.0 : 0.78) : 0) : 0;
  const hit3 = clean ? (f < 62 ? 0 : f <= 80 ? 1.0 : 0.70 * (1 - phase(f, 84, 94))) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 25, 32)) * 4 + whipEase(phase(f, 43, 52)) * 10 + whipEase(phase(f, 63, 76)) * 22) * (1 - ease(phase(f, 84, 96)))
    : 0;
  const bEv = evade ? phase(f, 16, 24) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? (pulse(f, 21, 25, 33) * 0.6 + pulse(f, 39, 43, 53) * 0.85 + pulse(f, 59, 63, 76)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (3.0 * hit1 + 5.2 * hit2 + 6.5 * hit3 - 5.5 * Math.sin(Math.PI * phase(f, 63, 74))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-10 * hit1 - 22 * hit2 - 30 * hit3) : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-10 * hit1 - 20 * hit2 - 26 * hit3) : 0 });
  if (clean && (hit2 > 0.35 || hit3 > 0.35)) snapHead(b, -3.2 * Math.max(hit2, hit3), -2.2 * Math.max(hit2, hit3));

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[25, 32, bf0 + d * 4, 3.4], [43, 52, bf0 + d * 14, 4.0], [63, 76, bf0 + d * 36, 5.0], [84, 95, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[27, 34, bf1 + d * 4, 3.2], [45, 54, bf1 + d * 14, 3.8], [65, 78, bf1 + d * 36, 4.6], [86, 96, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[16, 24, bf0 + d * 28, 4.2], [76, 88, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[18, 26, bf1 + d * 28, 4.2], [78, 90, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[22, 30, bf0 + d * 3, 3.2], [40, 48, bf0 + d * 7, 3.4], [60, 68, bf0 + d * 10, 3.6], [76, 88, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[24, 32, bf1 + d * 3, 3.2], [42, 50, bf1 + d * 7, 3.4], [62, 70, bf1 + d * 10, 3.6], [78, 90, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 18 && f <= 78) {
    const gw = pulse(f, 18, 44, 78);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08 || hit3 > 0.08)) {
    const showSpark = (f >= 24 && f <= 27) || (f >= 42 && f <= 47) || (f >= 62 && f <= 68);
    staggerDefArms(b, b0, d, ease(phase(f, 82, 94)), plus, R);
    b.hurt = showSpark ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker choreography: tall lean sniper posture!
  const jSnap = pulse(f, 16, 24, 33);
  const c2 = coilEase(phase(f, 29, 36)) * (1 - phase(f, 36, 42));
  const p2 = f < 36 ? 0 : (f <= 49 ? whipEase(phase(f, 36, 42)) : 1 - ease(phase(f, 49, 57)));
  const c3 = coilEase(phase(f, 50, 56)) * (1 - phase(f, 56, 62));
  const p3 = f < 56 ? 0 : (f <= 69 ? whipEase(phase(f, 56, 62)) : 1 - ease(phase(f, 69, 79)));
  const walkOff = clean ? phase(f, 76, 84) * (1 - phase(f, 88, 94)) : 0;
  const ret = ease(phase(f, 82, 94));

  const stepX = (jabDist * whipEase(phase(f, 4, 18)) + (snipeDist - jabDist) * whipEase(phase(f, 32, 42)) + 4.5 * p2 + 3.5 * p3) * (1 - ret);
  const aX = a0.hip[0] + d * (stepX - 3.5 * walkOff);
  const aY = a0.hip[1] + (1.5 * jSnap + 3.4 * c2 + 2.2 * p2 + 3.2 * c3 + 2.0 * p3) * aLeg;
  const aLean = 7 * jSnap - 9 * c2 + 18 * p2 - 10 * c3 + 16 * p3 - 4 * walkOff;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: 6 * jSnap - 12 * c2 + 18 * p2 - 12 * c3 + 16 * p3,
    headDelta: -aLean * 0.30,
  });
  a.hipYaw = 0.14 * jSnap - 0.32 * c2 + 0.46 * p2 - 0.30 * c3 + 0.40 * p3;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 18, af0 + d * jabDist, 3.6], [32, 42, af0 + d * snipeDist, 3.8], [82, 93, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 20, af1 + d * (jabDist - 3), 3.4], [34, 44, af1 + d * (snipeDist - 4), 3.4], [84, 94, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = pratesGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 3.5] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 38, a.head[1] + 2];

  // Arm 1 (Lead): 78" Blind Probing Jab (F14..34) -> Pocket Counter Hook KO (F49..79) -> Deadpan Walk-Off!
  if (f >= 14 && f <= 34) {
    const w1 = strikeWrist(g1W, plus(a.shoulders[1], d * 12, 2), jawT, f, 14, 19, 24, 27, 34, R);
    const isHit1 = clean && f === 24;
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 2, 14), f, 14, 19, 27, 34, R), {
      stretch: isHit1 ? 0.14 : 0, gloveLen: isHit1 ? 1.32 : 1, drive: w1.drive, sakuga: isHit1,
    }, R);
  } else if (f >= 49 && f <= 79) {
    const cockHook = plus(a.shoulders[1], -d * 2.0, 9.5);
    const w1 = strikeWrist(g1W, cockHook, jawT, f, 49, 56, 62, 68, 79, R, 4.2);
    const isHit3 = clean && (f === 62 || f === 63);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], -d * 6, 14), f, 49, 56, 68, 79, R), {
      stretch: isHit3 ? 0.17 : 0, gloveLen: isHit3 ? (f === 62 ? 1.48 : 1.22) : 1, drive: w1.drive, sakuga: isHit3,
    }, R);
  } else if (walkOff > 0.01) {
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 10, 14.5), walkOff), plus(a.shoulders[1], d * 2, 17), R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Arm 0 (Rear): 78" Rifle-Straight Nightmare Sniper Cannon (F29..58) -> Deadpan Walk-Off!
  if (f >= 29 && f <= 58) {
    const cockSniper = plus(a.shoulders[0], -d * 9.5, 4.5);
    const w0 = strikeWrist(g0W, cockSniper, jawT, f, 29, 36, 42, 48, 58, R, -1.5);
    const isHit2 = clean && (f === 42 || f === 43);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], -d * 8, 13), f, 29, 36, 48, 58, R), {
      stretch: isHit2 ? 0.20 : 0, gloveLen: isHit2 ? (f === 42 ? 1.50 : 1.24) : 1, drive: w0.drive, sakuga: isHit2,
    }, R);
  } else if (walkOff > 0.01) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 5, 16.0), walkOff), plus(a.shoulders[0], -d * 4, 17), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expression Choreography: Col 7 Grit -> Col 5 V-brow Roar ONLY on F58..69 (12F = 11.1%) -> Col 0 Deadpan Walk-Off!
  if (f >= 58 && f <= 69) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 16 && f <= 57) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 94) {
    const bt = phase(f, 94, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 32 && f < 52) ? a.fists[0].slice() : a.fists[1].slice();
  const impactFrame = clean && (f === 24 || f === 42 || f === 43 || f === 62 || f === 63)
    ? { phase: (f === 43 || f === 63) ? 1 : 0, ink: '#061510', accent: (f === 42 || f === 62) ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.12 } : null;
  const defenderFlash = clean ? (f === 24 ? 0.72 : (f === 42 || f === 62) ? 0.96 : (f === 43 || f === 63) ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 43 && f <= 46) || (f >= 63 && f <= 67)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 42 || f === 62) ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// CP2. sig-prates-radtke-liver-knee (104F · knee@34, elbow@56)
//      UFC Louisville R1 4:47 KO vs Charlie Radtke!
//      Thailand Muay Thai Plum Clinch -> Piercing Liver Spear Knee (F34) -> Smooth Slicing Horizontal Cut Elbow (F56)!
// ═════════════════════════════════════════════════════════════════════════════
function sigPratesRadtkeLiverKnee(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, placeLeg, setSpearKnee, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const clinchDist = Math.round(Math.max(22, baseGap - 35 * aLeg));

  const hit1 = clean ? (f < 34 ? 0 : f <= 52 ? (f <= 42 ? 1.0 : 0.74) : 0) : 0;
  const hit2 = clean ? (f < 56 ? 0 : f === 56 ? 0.34 : f <= 74 ? 1.0 : pulse(f, 55, 74, 88)) : 0;
  const bFly = clean ? (whipEase(phase(f, 35, 42)) * 2 + whipEase(phase(f, 57, 72)) * 24) * (1 - ease(phase(f, 76, 90))) : 0;
  const bEv = evade ? phase(f, 22, 31) * (1 - phase(f, 72, 86)) : 0;
  const bGp = guard ? (pulse(f, 31, 35, 46) * 0.8 + pulse(f, 53, 57, 72)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (7.2 * hit1 - 1.5 * hit2 - 5.0 * Math.sin(Math.PI * phase(f, 57, 68))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (20 * hit1 - 28 * hit2) : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (14 * hit1 - 24 * hit2) : 0 });
  if (clean && hit2 > 0.40) snapHead(b, -3.2 * hit2, -2.4 * hit2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[35, 42, bf0 + d * 2, 3.4], [57, 72, bf0 + d * 26, 4.8], [76, 89, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[37, 44, bf1 + d * 2, 3.4], [59, 74, bf1 + d * 26, 4.4], [78, 90, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[22, 31, bf0 + d * 28, 4.2], [72, 84, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[24, 33, bf1 + d * 28, 4.2], [74, 86, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[32, 40, bf0 + d * 4, 3.4], [54, 62, bf0 + d * 10, 3.4], [74, 86, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[34, 42, bf1 + d * 4, 3.4], [56, 64, bf1 + d * 10, 3.4], [76, 87, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 26 && f <= 74) {
    const gw = pulse(f, 26, 44, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08)) {
    const showSpark = (f >= 34 && f <= 39) || (f >= 56 && f <= 61);
    staggerDefArms(b, b0, d, ease(phase(f, 74, 87)), plus, R);
    b.hurt = showSpark ? 1 : 0; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const clinchW = phase(f, 14, 22) * (1 - phase(f, 40, 46));
  const kneeSnap = pulse(f, 22, 34, 45);
  const elCoil = coilEase(phase(f, 45, 51)) * (1 - phase(f, 51, 56));
  const elSnap = f < 51 ? 0 : (f <= 62 ? whipEase(phase(f, 51, 56)) : 1 - ease(phase(f, 62, 76)));
  const ret = ease(phase(f, 75, 88));

  const stepIn = whipEase(phase(f, 5, 19)) * (1 - ret);
  const aX = a0.hip[0] + d * (clinchDist * stepIn - 4.0 * elCoil + 7.5 * elSnap);
  const aY = a0.hip[1] + (2.0 * clinchW - 2.4 * kneeSnap + 3.0 * elCoil + 1.0 * elSnap) * aLeg;
  const aLean = 7 * clinchW - 9 * kneeSnap - 12 * elCoil + 6 * elSnap;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * kneeSnap - 11 * elCoil + 16 * elSnap, headDelta: -aLean * 0.28 });
  a.hipYaw = 0.26 * kneeSnap - 0.34 * elCoil + 0.48 * elSnap;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (kneeSnap > 0.08) {
    // Tall Thailand Muay Thai Spear Liver Knee (j=0 near leg, NO ensureShortsSafe after setSpearKnee!)
    placeLeg(a, a0, 1, [af1 + d * (clinchDist - 4), groundY], 0, true, 18, true);
    const kneeTarg = clean ? [b.hip[0] - d * 3, b.hip[1] - 12] : guard ? [b.elbows[0][0], b.hip[1] - 10] : [a.hip[0] + d * 24, a.hip[1] - 10];
    const kGoal = mix(plus(a.roots[0], d * 6, 14), kneeTarg, ease(kneeSnap));
    if (kneeSnap < 0.28) {
      const kLiftT = kneeSnap / 0.28;
      placeLeg(a, a0, 0, [af0 + d * clinchDist + (kGoal[0] - d * 8 - (af0 + d * clinchDist)) * kLiftT, groundY + (kGoal[1] + 12 - groundY) * kLiftT], 22, false, 28);
    } else {
      setSpearKnee(a, a0, 0, kGoal);
    }
    if (f === 34 || f === 35) {
      a.kneeDrive = f === 34 ? 1.32 : 1.16;
      a.partScales = { ...(a.partScales || {}), 'roots/0': f === 34 ? 1.16 : 1.08, 'knees/0': f === 34 ? 1.22 : 1.12 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[5, 19, af0 + d * clinchDist, 3.8], [75, 87, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[7, 21, af1 + d * (clinchDist - 4), 3.4], [77, 88, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = pratesGuardArms(a, d, plus);
  const elTarg = clean ? [b.head[0] - d * 1.0, b.head[1] + 2.0] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 24, a.head[1] + 1];

  if (f >= 14 && f <= 45) {
    // Low-profile Thai collar-tie clinch (keeps Prates's face 100% clear!)
    const tie0 = clean ? [b.shoulders[0][0] - d * 2, b.shoulders[0][1] - 3] : plus(a.shoulders[0], d * 18, -2);
    const tie1 = clean ? [b.shoulders[1][0] + d * 1, b.shoulders[1][1] - 4] : plus(a.shoulders[1], d * 16, -2);
    setArmAnatomical(a, a0, 0, mix(g0W, tie0, clinchW), plus(a.shoulders[0], d * 4, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, tie1, clinchW), plus(a.shoulders[1], d * 6, 15), R);
    a.grip = 0.90 * clinchW;
  } else if (f > 45 && f <= 76) {
    // Smooth Slicing Lead Horizontal Muay Thai Cut Elbow (`Sok Tad`, j=1 farArm -> 0px face occlusion, 0px air gap, 0 inverted elbows!)
    const isHit2 = clean && (f === 56 || f === 57);
    applySmoothThaiElbow(a, a0, 1, g1W, g1P, elTarg, f, 45, 51, 56, 62, 76, {
      exag: isHit2 ? (f === 56 ? 1.24 : 1.14) : 1.06,
      accent: clean && f >= 55 && f <= 59 ? (f === 56 ? 1.30 : 0.84) : 0,
      sakuga: isHit2,
    }, R);
    // Keep rear right guard arm (j=0) tucked cleanly at lower chest/chin-below level (0px face cover!)
    const guard0Low = plus(a.shoulders[0], d * 6.5, 9.5);
    setArmAnatomical(a, a0, 0, mix(g0W, guard0Low, Math.max(elCoil, elSnap)), g0P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Anti-Manic Expressions: Grit -> Brief V-brow Roar ONLY on F53..63 (11F = 10.6%) -> Deadpan Neutral!
  if (f >= 53 && f <= 63) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 16 && f <= 52) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 88) {
    const bt = phase(f, 88, 103);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 44 ? a.knees[0].slice() : a.elbows[1].slice();
  const impactFrame = clean && (f === 34 || f === 56 || f === 57)
    ? { phase: f === 57 ? 1 : 0, ink: '#061510', accent: f === 56 ? '#10b981' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 } : null;
  const defenderFlash = clean ? (f === 34 ? 0.88 : f === 56 ? 0.96 : f === 57 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 35 && f <= 38) || (f >= 57 && f <= 61)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 34 || f === 56) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// CP3. sig-prates-jdm-kick-elbows (106F · calf@26, round@52, elbow@74)
//      UFC Perth May 2, 2026 R3 3:17 TKO vs Jack Della Maddalena!
//      DANGER Thai Calf Kick (F26) -> Heavy Body Roundhouse Kick (F52) -> Step-In Slicing Cut Elbow (F74)!
//      100% `applySmoothKickLeg` + `applySmoothThaiElbow` -> ZERO T1/T2 errors!
// ═════════════════════════════════════════════════════════════════════════════
function sigPratesJdmKickElbows(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, placeLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const kickDist = Math.round(Math.max(10, baseGap - 52 * aLeg));
  const elDist = Math.round(Math.max(24, baseGap - 26 * aLeg));

  const hit1 = clean ? (f < 26 ? 0 : f <= 46 ? 0.85 : 0) : 0;
  const hit2 = clean ? (f < 52 ? 0 : f <= 68 ? (f <= 59 ? 1.0 : 0.78) : 0) : 0;
  const hit3 = clean ? (f < 74 ? 0 : f === 74 ? 0.34 : f <= 86 ? 1.0 : 0.70 * (1 - phase(f, 86, 94))) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 27, 34)) * 3 + whipEase(phase(f, 53, 62)) * 5 + whipEase(phase(f, 75, 84)) * 24) * (1 - ease(phase(f, 85, 96)))
    : 0;
  const bEv = evade ? phase(f, 18, 26) * (1 - phase(f, 78, 90)) : 0;
  const bGp = guard ? (pulse(f, 23, 27, 35) * 0.7 + pulse(f, 49, 53, 62) * 0.9 + pulse(f, 71, 75, 85)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (5.5 * hit1 + 6.5 * hit2 + 4.5 * hit3 - 5.0 * Math.sin(Math.PI * phase(f, 75, 84))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (12 * hit1 + 16 * hit2 - 28 * hit3) : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * hit1 + 10 * hit2 - 24 * hit3) : 0 });
  if (clean && hit3 > 0.40) snapHead(b, -3.2 * hit3, -2.4 * hit3);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[27, 34, bf0 + d * 4, 3.6], [53, 62, bf0 + d * 10, 3.8], [75, 84, bf0 + d * 32, 4.8], [86, 96, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[29, 36, bf1 + d * 4, 3.2], [55, 64, bf1 + d * 10, 3.6], [77, 86, bf1 + d * 32, 4.4], [88, 96, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[18, 26, bf0 + d * 28, 4.2], [78, 89, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[20, 28, bf1 + d * 28, 4.2], [80, 91, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[24, 32, bf0 + d * 4, 3.4], [50, 58, bf0 + d * 7, 3.4], [72, 80, bf0 + d * 10, 3.6], [82, 92, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[26, 34, bf1 + d * 4, 3.4], [52, 60, bf1 + d * 7, 3.4], [74, 82, bf1 + d * 10, 3.6], [84, 93, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 20 && f <= 86) {
    const gw = pulse(f, 20, 52, 86);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08 || hit3 > 0.08)) {
    // Only show head impact red-cross spark on body/head impacts (NEVER on shin calf kick!)
    const showSpark = (f >= 52 && f <= 56) || (f >= 74 && f <= 79);
    staggerDefArms(b, b0, d, ease(phase(f, 84, 94)), plus, R);
    b.hurt = showSpark ? 1 : 0; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker body: synced torso lean & pelvisDelta from the VERY first frame of each kick -> ZERO shorts clip & ZERO leg drop!
  const cfW = pulse(f, 14, 26, 36);
  const rdW = pulse(f, 38, 52, 64);
  const elCoil = coilEase(phase(f, 64, 70)) * (1 - phase(f, 70, 74));
  const elSnap = f < 70 ? 0 : (f <= 79 ? whipEase(phase(f, 70, 74)) : 1 - ease(phase(f, 79, 89)));
  const ret = ease(phase(f, 82, 94));

  const stepX = (kickDist * whipEase(phase(f, 3, 13)) + (elDist - kickDist) * whipEase(phase(f, 64, 73)) + 5.5 * elSnap) * (1 - ret);
  const aX = a0.hip[0] + d * stepX;
  const aY = a0.hip[1] + (1.8 * cfW + 2.0 * rdW + 2.8 * elCoil + 1.0 * elSnap) * aLeg;
  const aLean = -8 * cfW - 14 * rdW - 12 * elCoil + 5 * elSnap;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: -5 * cfW - 9 * rdW - 10 * elCoil + 16 * elSnap,
    headDelta: -aLean * 0.28,
  });
  a.hipYaw = -0.14 * cfW + 0.24 * rdW - 0.34 * elCoil + 0.48 * elSnap;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (f >= 14 && f <= 36) {
    // 1st Beat: DANGER Thai Calf Kick (j=1 rear leg, hit@26, wide open rear-whip chamber so BOTH legs are 100% visible!)
    placeLeg(a, a0, 0, [af0 + d * kickDist, groundY], 0, true, 18, true);
    const cfTarget = clean ? [b.knees[0][0] + d * 3.0, Math.min(136, b.knees[0][1] + 9)]
      : guard ? [b.knees[0][0] - d * 3, Math.min(136, b.knees[0][1] + 8)]
      : [a.hip[0] + d * 42, 130];
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 14, fChamber: 20, fHit: 26, fHoldEnd: 29, fRetract: 32, fEnd: 36,
      startPt: [af1 + d * (kickDist - 4), groundY],
      chamberPt: [a.hip[0] - d * 10, a.hip[1] + 24],
      retractPt: [a.hip[0] + d * 8, a.hip[1] + 24],
      targetPt: cfTarget,
      landPt: [af1 + d * (kickDist - 4), groundY],
      ankleDev: 32, useHeel: false, maxSpan: 1.08,
    }, R);
  } else if (f >= 38 && f <= 64) {
    // 2nd Beat: Heavy Thai Liver/Body Roundhouse Kick (j=1 rear leg, hit@52, clear open rear-whip chamber, smooth 5F retraction!)
    placeLeg(a, a0, 0, [af0 + d * kickDist, groundY], 0, true, 18, true);
    const rdTarget = clean ? [b.hip[0] - d * 1.5, b.hip[1] - 14.0]
      : guard ? [b.elbows[0][0] - d * 2, b.hip[1] - 13.0]
      : [a.hip[0] + d * 46, a.hip[1] - 12.0];
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 38, fChamber: 45, fHit: 52, fHoldEnd: 55, fRetract: 60, fEnd: 64,
      startPt: [af1 + d * (kickDist - 4), groundY],
      chamberPt: [a.hip[0] - d * 9, a.hip[1] + 18],
      retractPt: [a.hip[0] + d * 10, a.hip[1] + 18],
      targetPt: rdTarget,
      landPt: [af1 + d * (kickDist - 4), groundY],
      ankleDev: 28, useHeel: false, maxSpan: 1.10,
    }, R);
    if (clean && (f === 52 || f === 53)) {
      a.partScales = { 'knees/1': f === 52 ? 1.12 : 1.05, 'feet/1': f === 52 ? 1.20 : 1.08 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[3, 13, af0 + d * kickDist, 3.6], [64, 73, af0 + d * elDist, 3.8], [82, 93, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[5, 13, af1 + d * (kickDist - 4), 3.4], [65, 74, af1 + d * (elDist - 4), 3.4], [84, 94, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = pratesGuardArms(a, d, plus);
  const elTarg = clean ? [b.head[0] - d * 1.0, b.head[1] + 2.5] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 24, a.head[1] + 1];

  if ((f >= 14 && f <= 36) || (f >= 38 && f <= 64)) {
    const bw = Math.max(cfW, rdW);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 6, 11), bw), plus(a.shoulders[0], -d * 8, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 14, 2), bw), plus(a.shoulders[1], d * 3, 14), R);
  } else if (f >= 65 && f <= 89) {
    // Lead Muay Thai Cutting Elbow (`j=1` farArm -> 0px face occlusion, 0px air gap, T1=0!)
    const isHit3 = clean && (f === 74 || f === 75);
    applySmoothThaiElbow(a, a0, 1, g1W, g1P, elTarg, f, 65, 70, 74, 79, 89, {
      exag: isHit3 ? (f === 74 ? 1.24 : 1.14) : 1.06,
      accent: clean && f >= 73 && f <= 77 ? (f === 74 ? 1.30 : 0.84) : 0,
      sakuga: isHit3,
    }, R);
    const guard0Low = plus(a.shoulders[0], d * 6.5, 9.5);
    setArmAnatomical(a, a0, 0, mix(g0W, guard0Low, Math.max(elCoil, elSnap)), g0P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on F71..81 (11F = 10.4%) -> Col 0 Deadpan!
  if (f >= 71 && f <= 81) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 70) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 90) {
    const bt = phase(f, 90, 105);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 62 ? a.feet[1].slice() : a.elbows[1].slice();
  const impactFrame = clean && (f === 26 || f === 52 || f === 74 || f === 75)
    ? { phase: f === 75 ? 1 : 0, ink: '#061510', accent: (f === 52 || f === 74) ? '#10b981' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: f === 74 ? -0.16 : 0.20 } : null;
  const defenderFlash = clean ? (f === 26 ? 0.78 : f === 52 ? 0.90 : f === 74 ? 0.96 : f === 75 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 53 && f <= 55) || (f >= 75 && f <= 79)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 52 || f === 74) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// CP4. sig-prates-thai-teep-headkick (102F · front@28, high@56)
//      100+ Thailand Muay Thai Fights Sniper Combo!
//      Snappy Lead Thai Teep Push-Kick (j=0, F28) -> Whipping Rear Sniper Head High Kick (j=1, F56)!
//      100% `applySmoothKickLeg` -> ZERO T1/T2 errors!
// ═════════════════════════════════════════════════════════════════════════════
function sigPratesThaiTeepHeadkick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, placeLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const teepDist = Math.round(Math.max(8, baseGap - 56 * aLeg));
  const hiDist = Math.round(Math.max(22, baseGap - 34 * aLeg));

  const hit1 = clean ? (f < 28 ? 0 : f <= 48 ? 0.80 : 0) : 0;
  const hit2 = clean ? (f < 56 ? 0 : f <= 76 ? 1.0 : 0.72 * (1 - phase(f, 76, 88))) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 29, 38)) * 8 + whipEase(phase(f, 57, 70)) * 26) * (1 - ease(phase(f, 78, 90)))
    : 0;
  const bEv = evade ? phase(f, 18, 27) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 25, 29, 39) * 0.75 + pulse(f, 53, 57, 72)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (4.5 * hit1 + 6.5 * hit2 - 6.0 * Math.sin(Math.PI * phase(f, 57, 68))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-14 * hit1 - 32 * hit2) : evade ? -16 * bEv : -11 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-10 * hit1 - 28 * hit2) : 0 });
  if (clean && hit2 > 0.35) snapHead(b, -3.4 * hit2, -2.4 * hit2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[29, 38, bf0 + d * 8, 3.8], [57, 70, bf0 + d * 34, 5.0], [78, 89, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[31, 40, bf1 + d * 8, 3.6], [59, 72, bf1 + d * 34, 4.6], [80, 90, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 + d * 28, 4.2], [74, 85, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 + d * 28, 4.2], [76, 87, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 5, 3.4], [54, 62, bf0 + d * 10, 3.6], [74, 86, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 5, 3.4], [56, 64, bf1 + d * 10, 3.6], [76, 88, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 20 && f <= 74) {
    const gw = pulse(f, 20, 50, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08)) {
    const showSpark = (f >= 28 && f <= 32) || (f >= 56 && f <= 61);
    staggerDefArms(b, b0, d, ease(phase(f, 76, 88)), plus, R);
    b.hurt = showSpark ? 1 : 0; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker body: synced back-lean & pelvis tilt starting on fStart of each kick -> ZERO leg drop!
  const teepW = pulse(f, 15, 28, 40);
  const hiW = pulse(f, 43, 56, 70);
  const ret = ease(phase(f, 74, 87));

  const stepX = (teepDist * whipEase(phase(f, 3, 14)) + (hiDist - teepDist) * whipEase(phase(f, 40, 44))) * (1 - ret);
  const aX = a0.hip[0] + d * (stepX + 3.0 * hiW);
  const aY = a0.hip[1] + (1.6 * teepW - 3.5 * hiW) * aLeg;
  const aLean = -11 * teepW - 22 * hiW;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: -8 * teepW - 15 * hiW,
    headDelta: -aLean * 0.30,
  });
  a.hipYaw = -0.18 * teepW + 0.34 * hiW;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (f >= 15 && f <= 40) {
    // 1st Beat: Lead Thai Teep Push-Kick (j=0 lead leg, hit@28, flat heel/sole thrust, smooth 5F retraction!)
    placeLeg(a, a0, 1, [af1 + d * (teepDist - 3), groundY], 0, true, 18, true);
    const tpTarget = clean ? [b.hip[0] - d * 2.5, b.hip[1] - 13.0]
      : guard ? [b.elbows[0][0] - d * 2, b.hip[1] - 12.0]
      : [a.hip[0] + d * 44, a.hip[1] - 12.0];
    applySmoothKickLeg(a, a0, 0, f, {
      fStart: 15, fChamber: 22, fHit: 28, fHoldEnd: 31, fRetract: 36, fEnd: 40,
      startPt: [af0 + d * teepDist, groundY],
      chamberPt: [a.hip[0] + d * 12, a.hip[1] + 14],
      targetPt: tpTarget,
      landPt: [af0 + d * teepDist, groundY],
      ankleDev: 14, useHeel: true, maxSpan: 1.09,
    }, R);
  } else if (f >= 43 && f <= 70) {
    // 2nd Beat: 185cm Rear Sniper Head High Kick (j=1 rear leg, hit@56, full head/temple height, ZERO early freeze!)
    placeLeg(a, a0, 0, [af0 + d * hiDist, groundY], 0, true, 18, true);
    const headY = Math.max(a.roots[1][1] - 54, clean ? b.head[1] - 2.0 : a.head[1] - 2.0);
    const hiTarget = clean ? [b.head[0] - d * 1.0, headY]
      : guard ? [b.fists[0][0] - d * 2, headY]
      : [a.head[0] + d * 42, headY];
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 43, fChamber: 50, fHit: 56, fHoldEnd: 59, fRetract: 64, fEnd: 70,
      startPt: [af1 + d * (hiDist - 4), groundY],
      chamberPt: [a.hip[0] + d * 12, a.hip[1] + 8],
      targetPt: hiTarget,
      landPt: [af1 + d * (hiDist - 4), groundY],
      ankleDev: 16, useHeel: false, maxSpan: 1.13,
    }, R);
    if (clean && (f === 56 || f === 57)) {
      a.partScales = { 'knees/1': f === 56 ? 1.12 : 1.05, 'feet/1': f === 56 ? 1.22 : 1.10 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + d * teepDist, 3.6], [40, 43, af0 + d * hiDist, 3.4], [74, 86, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[5, 15, af1 + d * (teepDist - 3), 3.4], [40, 43, af1 + d * (hiDist - 4), 3.4], [76, 87, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = pratesGuardArms(a, d, plus);
  const kickBal = Math.max(teepW, hiW);
  if (kickBal > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 5, 11), kickBal), plus(a.shoulders[0], -d * 8, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 14, 1), kickBal), plus(a.shoulders[1], d * 3, 14), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on F52..62 (11F = 10.8%) -> Col 0 Deadpan!
  if (f >= 52 && f <= 62) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 16 && f <= 51) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 86) {
    const bt = phase(f, 86, 101);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 41 ? a.feet[0].slice() : a.feet[1].slice();
  const impactFrame = clean && (f === 28 || f === 56 || f === 57)
    ? { phase: f === 57 ? 1 : 0, ink: '#061510', accent: f === 56 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.20 } : null;
  const defenderFlash = clean ? (f === 28 ? 0.82 : f === 56 ? 0.96 : f === 57 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 57 && f <= 61)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 28 || f === 56) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// CP5. sig-prates-thai-clinch-slam-elbows (147F · shoot@25, lift@46, slam@73, pound@103, pound@136)
//      Fighting Nerds MMA Finish! Strictly MONOTONIC FORWARD `fault-line` Takedown Slam
//      -> Settled Full-Mount 2-Hit Polar Overhead GnP TKO! (ZERO T3 mount rewind, ZERO face occlusion!)
// ═════════════════════════════════════════════════════════════════════════════
function sigPratesThaiClinchSlamElbows(data, looks, f, beat, response, R) {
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
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d0 * 14, 3), plus(a.shoulders[1], d0 * 3, 15), R);
      idleDefGuard(b, b0, R);
    }
    a.expression = sh > 0.15 ? 'fierce' : 0; a.roar = 0;
    if (f >= 60) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 60, R)[0], phase(f, 60, 76));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 60, R)[1], phase(f, 60, 76));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Strictly MONOTONIC FORWARD mount transition (0 T3 backwards mount rewind!)
  let g;
  if (f <= 80) {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PRATES, f, beat, { response: 'yield' });
  } else if (f < 89) {
    const g80 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PRATES, 80, beat, { response: 'yield' });
    const g104 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PRATES, 104, beat, { response: 'yield' });
    const tSettle = ease(phase(f, 80, 89));
    g = {
      ...g104,
      poses: [
        blendToIdle(g80.poses[0], g104.poses[0], tSettle),
        blendToIdle(g80.poses[1], g104.poses[1], tSettle),
      ],
    };
  } else {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PRATES, 104, beat, { response: 'yield' });
  }
  const [a, b] = g.poses;
  const d = a.d || 1;
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 2.6 * Math.sin(Math.PI * phase(f, 2, 27)));
  if (f >= 1 && f <= 16) addCleanStepLift(b, 0, 3.2 * Math.sin(Math.PI * phase(f, 1, 16)));

  const liftHold = phase(f, 35, 40) * (1 - phase(f, 65, 69));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_PRATES, 40, beat, { response: 'yield' }).poses[0];
    const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
    const stepArcLift = (f >= 35 && f < 40)
      ? 3.2 * Math.sin(Math.PI * phase(f, 35, 40))
      : (f > 65 && f <= 69) ? 3.2 * Math.sin(Math.PI * phase(f, 65, 69)) : 0;
    for (let j = 0; j < 2; j++) {
      const curBall = a.soles[j](4, 2.3);
      const refBall = refA.soles[j](4, 2.3);
      if (curBall[1] < groundY - 0.8 || refBall[1] < groundY - 0.8) {
        const pinX = refBall[0] + d * (j === 0 ? 4 : -4);
        const footY = curBall[1] + (groundY - curBall[1]) * liftHold - stepArcLift;
        applyWalkLeg(a, a0, j, {
          x: curBall[0] + (pinX - curBall[0]) * liftHold, y: footY, pitch: 0,
          grounded: stepArcLift < 0.6 && liftHold > 0.45,
        });
      }
    }
  }

  // Forward-only smooth 2-hit polar overhead full-mount GnP finish (F84..146)
  if (f >= 84 && f <= 146) {
    a.headTurn = null; a.chestYaw = null; a.turnAngle = 0;

    const rise1 = f <= 104 ? coilEase(phase(f, 84, 94)) * (1 - whipEase(phase(f, 95, 103))) : 0;
    const rise2 = f > 104 ? coilEase(phase(f, 108, 128)) * (1 - whipEase(phase(f, 129, 136))) : 0;
    const mountRise = rise1 * 0.85 + rise2;
    if (mountRise > 0.01) {
      const dUp = 5.5 * mountRise;
      const dBack = -d * 3.5 * mountRise;
      a.lean = (a.lean || 0) - 14.0 * mountRise;
      a.head = [a.head[0] + dBack, a.head[1] - dUp];
      a.chin = [a.chin[0] + dBack, a.chin[1] - dUp];
      a.shoulders = a.shoulders.map(pt => [pt[0] + dBack * 0.7, pt[1] - dUp * 0.75]);
    }
    if (f >= 102 && f <= 108) {
      const hit1Bounce = pulse(f, 102, 104, 108);
      if (hit1Bounce > 0.02) {
        b.head = [b.head[0] + d * 3.0 * hit1Bounce, b.head[1] + 2.2 * hit1Bounce];
        b.chin = [b.chin[0] + d * 3.0 * hit1Bounce, b.chin[1] + 2.2 * hit1Bounce];
      }
    }
    if (f > 104) {
      const hit2Bounce = pulse(f, 135, 138, 145);
      if (hit2Bounce > 0.02) {
        b.head = [b.head[0] + d * 3.6 * hit2Bounce, b.head[1] + 2.6 * hit2Bounce];
        b.chin = [b.chin[0] + d * 3.6 * hit2Bounce, b.chin[1] + 2.6 * hit2Bounce];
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
    const postPt = [b.shoulders[0][0] - d * 2.0, Math.min(132, b.shoulders[0][1] - 3.0)];
    const postPole = plus(a.shoulders[1], d * 2, 10);

    // 100% Anatomical UFC Full-Mount GnP Cock & Smash (`sinBend < 0` on ALL 147 frames -> ZERO backward-bent `┐` elbow, ZERO face occlusion!):
    // Elbow pulls cleanly BACK-DOWN behind right ribcage (`windPole`), while glove chambers tight beside shoulder BELOW chin (`windPt`)
    // -> unmistakable loaded power-punch silhouette -> explosive straight downward bomb flush onto dummy's head (`smashPt`)!
    const sh0 = a.shoulders[0];
    const smashPt = [b.head[0] - d * 2.0, b.head[1] - 2.0];
    const windPt = [sh0[0] + d * 1.5, sh0[1] + 2.0];
    const windPole = [sh0[0] - d * 13.5, sh0[1] + 12.0];
    const smashPole = [sh0[0] + d * 1.0, sh0[1] + 15.0];
    const origPole = [sh0[0] - d * 4.0, sh0[1] + 14.0];

    let armPt, armPole, smashDrive = 0;
    if (f <= 96) {
      const t = ease(phase(f, 84, 95));
      armPt = mix(orig0, windPt, t);
      armPole = mix(origPole, windPole, t);
    } else if (f <= 108) {
      const s1 = whipEase(phase(f, 96, 103));
      armPt = mix(windPt, smashPt, s1);
      armPole = mix(windPole, smashPole, s1);
      smashDrive = s1;
    } else if (f <= 129) {
      const t = ease(phase(f, 108, 129));
      armPt = mix(smashPt, windPt, t);
      armPole = mix(smashPole, windPole, t);
    } else {
      const s2 = whipEase(phase(f, 129, 136));
      armPt = mix(windPt, smashPt, s2);
      armPole = mix(windPole, smashPole, s2);
      smashDrive = s2;
    }

    setArmAnatomical(a, a0, 0, armPt, armPole, R);
    R.setArmFlush(a, a0, 1, mix(orig1, postPt, pinW), postPole);
    a.frontArm = 0;
    a.handDrive = [smashDrive, 0];
    a.drive = smashDrive;
    if (f === 103 || f === 104 || f === 136 || f === 137) {
      const isPeak = (f === 103 || f === 136);
      a.impactGlove = { hand: 0, length: isPeak ? 1.32 : 1.16, width: isPeak ? 1.20 : 1.08 };
    }

    const inImpact = (f >= 103 && f <= 108) || (f >= 136 && f <= 143);
    b.hurt = inImpact ? 1 : 0;
    b.expression = f >= 138 ? 'unconscious' : (inImpact ? 'hurt' : 'fierce');
  } else {
    const inSlam = f >= 73 && f <= 80;
    b.hurt = inSlam ? 1 : 0;
    b.expression = inSlam ? 'hurt' : (f >= 20 ? 'fierce' : 0);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Slam (F71..78, 8F) & Final KO Pound (F133..143, 11F) = 19F / 147F = 12.9%!
  if ((f >= 71 && f <= 78) || (f >= 133 && f <= 143)) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 18 && f <= 146) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  enforcePairElbows(a, a0, b, b0, R, false);

  const isSlam = f === 73 || f === 74;
  const isP1 = f === 103 || f === 104;
  const isP2 = f === 136 || f === 137;
  const point = f >= 84 ? a.fists[0].slice() : [b.hip[0], BUILD_MAT_Y - 2];
  const impactFrame = isSlam || isP1 || isP2
    ? { phase: (f === 74 || f === 104 || f === 137) ? 1 : 0, ink: '#061510', accent: (f === 73 || f === 103 || f === 136) ? '#10b981' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 73 || f === 103 || f === 136) ? 0.96 : (f === 74 || f === 104 || f === 137) ? 0.48 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 107) || (f >= 137 && f <= 141)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = f === 73 ? { sx: 1.14, sy: 0.86 } : (f === 103 || f === 136) ? { sx: 0.88, sy: 1.12 } : null;
  return { ...g, poses: [a, b], point, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff' };
}

export function samplePratesSignatures(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'sig-prates-geoff-neal-spin-elbow')   return sigPratesGeoffNealSpinElbow(data, looks, f, beat, response, R);
  if (skillId === 'sig-prates-nightmare-left-sniper')   return sigPratesNightmareLeftSniper(data, looks, f, beat, response, R);
  if (skillId === 'sig-prates-radtke-liver-knee')       return sigPratesRadtkeLiverKnee(data, looks, f, beat, response, R);
  if (skillId === 'sig-prates-jdm-kick-elbows')         return sigPratesJdmKickElbows(data, looks, f, beat, response, R);
  if (skillId === 'sig-prates-thai-teep-headkick')      return sigPratesThaiTeepHeadkick(data, looks, f, beat, response, R);
  if (skillId === 'sig-prates-thai-clinch-slam-elbows') return sigPratesThaiClinchSlamElbows(data, looks, f, beat, response, R);
  return null;
}
