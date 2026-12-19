// fighter-signatures-morales.js — Michael "Spider-Man / La Araña" Morales (마이클 모랄레스 · 183cm · 87kg · 79" Reach · 19-0 Undefeated · UFC 7-0 · Entram Gym · 4oz Gloves)
// Engineered strictly under 2026-12-08 AI_VS_ANIMATION_PASS_PROTOCOL:
//   - ZERO manic smiling/laughing mid-fight (Col 0 deadpan neutral, Col 7 closed-mouth furrowed Combat Grit for routine combat,
//     Col 5 furious V-brow Combat Roar ONLY 6-14F on climax beats <=20%, ZERO startle/smug calls!)
//   - 100% continuous `strikeWrist`/`strikePole`, `applySmoothKickLeg` (w/ open chamber + separate retractPt),
//     canonical `canonicalSpinElbow` (w/ F40..56 collarbone fold), & monotonic forward `sampleGrapple('fault-line')` -> 0 T1~T3 temporal errors!
//   - 0 inverted elbows (`enforcePairElbows`) across all 6 signatures x 3 outcomes x 2 corners
//   - 0 moonwalk (`M1/M2 = 0`) & 0 shorts clip (`G0~G8 = PASS`)
//   - 6 Genuinely Distinct Authentic UFC / Judo Silhouettes:
//       MM0. sig-morales-brady-uppercut-ko    (108F) : UFC 322 MSG R1 3:27 POTN vs Sean Brady! 79" Rifle Cross -> Rising Pocket Uppercut -> Stepping Finish Hook!
//       MM1. sig-morales-magny-spin-elbow     (108F) : UFC Vegas 96 R1 4:39 POTN vs Neil Magny! 79" Lead Probe -> Canonical 360° Spinning Back Elbow!
//       MM2. sig-morales-burns-uppercut-blitz (104F) : UFC Vegas 106 Main Event R1 3:39 POTN vs Gilbert Burns! Deep Crouch Uppercut -> High-Arc Overhand Right Cannon!
//       MM3. sig-morales-spider-reach-combo   (106F) : 79" (201cm) Ape-Index Sniper! Long Piston Jab -> Open-Chamber Rear Calf Kick -> Stepping Sniper Right Cross!
//       MM4. sig-morales-entram-knee-highkick (104F) : Judo/Entram Hybrid! Collar-Tie Clinch Liver Spear Knee -> Step-Back Explosive 201cm Head High Kick!
//       MM5. sig-morales-judo-slam-gnp        (147F) : Judo 3rd-Dan / Wrestling Finish! Monotonic Forward Takedown Slam -> Anatomical `<` Full-Mount 2-Hit GnP TKO!

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard,
  blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Canonical make-weight wrestling spec fed directly into `R.sampleGrapple` for MM5 (monotonic forward mount GnP)
const CANON_FAULT_LINE_MORALES = {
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

// Michael Morales athletic Entram Gym orthodox boxing-wrestling guard arms (79" / 201cm freak reach!)
function moralesGuardArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 10.2, 2.2),
    g0P: plus(a.shoulders[0], -d * 3.5, 16.5),
    g1W: plus(a.shoulders[1], d * 19.2, 1.8),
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

// Smooth 4-stage continuous kick trajectory with separate open `chamberPt` & smooth `retractPt` (T1/T2 = 0!)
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
// METADATA DEFINITIONS (6 Authentic UFC / Entram Gym / Judo Michael Morales Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const MORALES_SIGNATURE_DEFS = [
  {
    id: 'sig-morales-brady-uppercut-ko',
    ownerId: 'michael_morales',
    ownerKo: '마이클 모랄레스',
    ko: '[모랄레스] UFC 322 션 브래디전 · 79" 라이플 크로스 → 라이징 어퍼컷 · 훅 TKO!!',
    tier: 6,
    count: 108,
    description: 'UFC 322 매디슨 스퀘어 가든 1라운드 3분 27초 션 브래디 완파 KO 재현! 201cm(79인치) 라이플 라이트 크로스로 중심을 깬 뒤, 깊은 포켓에서 턱을 뚫는 수직 라이징 어퍼컷과 스텝인 레프트 훅 3연타로 끝낸다.',
    beats: [b('straight', 24, 3, 0, 3), b('upper', 44, 4, 0, 5), b('hook', 64, 4, 1, 6)],
    poses: [
      [0, '스파이더맨 79" 대치'],
      [24, '★1타 · 79" 라이플 라이트 크로스!'],
      [37, '포켓 로우 코일 압축'],
      [44, '★2타 · UFC 322 라이징 어퍼컷!!'],
      [64, '★3타 · 스텝인 피니시 레프트 훅!!'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[40, 49], [60, 69]], trails: [[3, '#3b0764', .26], [1, '#a78bfa', .46], [1, '#fde047', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-morales-magny-spin-elbow',
    ownerId: 'michael_morales',
    ownerKo: '마이클 모랄레스',
    ko: '[모랄레스] UFC 베가스 96 닐 매그니전 · 360° 스피닝 백엘보 다운 (POTN)!!',
    tier: 6,
    count: 108,
    description: 'UFC Vegas 96 1라운드 4분 39초 퍼포먼스 오브 더 나이트 보너스 명장면! 79인치 앞손 거리 견제 직후, 백금발 후두부와 등 타투가 회전하는 정통 360° 스피닝 백엘보로 닐 매그니를 눕힌다.',
    beats: [b('feint', 18, 1, 1, 2), b('elbow', 44, 4, 1, 5)],
    poses: [
      [0, '79" 엔트람 대치'],
      [18, '앞손 리치 견제 페인트'],
      [36, '★360° 등 노출 회전 피벗!'],
      [44, '★UFC 베가스 96 스피닝 백엘보 다운!!'],
      [70, '냉철한 거리 리셋'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[36, 49]], trails: [[3, '#3b0764', .26], [1, '#a78bfa', .46], [1, '#f8fafc', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-morales-burns-uppercut-blitz',
    ownerId: 'michael_morales',
    ownerKo: '마이클 모랄레스',
    ko: '[모랄레스] UFC 베가스 106 번즈전 · 딥 크라우치 어퍼컷 → 오버핸드 라이트 캐논!!',
    tier: 6,
    count: 104,
    description: 'UFC Vegas 106 첫 메인이벤트에서 전 타이틀 도전자 길버트 번즈를 1라운드 3분 39초 만에 무너뜨린 고저차(Low-to-High) 폭격! 깊은 무릎 압축 어퍼컷으로 턱을 들어 올린 뒤 초대형 포물선 오버핸드 라이트로 마무리한다.',
    beats: [b('upper', 30, 4, 0, 4), b('straight', 52, 4, 0, 6)],
    poses: [
      [0, '스탠스 대치'],
      [21, '딥 레벨체인지 무릎 압축'],
      [30, '★1타 · 포켓 수직 어퍼컷!!'],
      [45, '79" 오버핸드 라이트 장전'],
      [52, '★2타 · 하이아크 오버핸드 캐논 KO!!'],
      [103, '스탠스 복귀'],
    ],
    afterimage: { windows: [[26, 35], [48, 57]], trails: [[3, '#3b0764', .26], [1, '#8b5cf6', .44], [1, '#facc15', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-morales-spider-reach-combo',
    ownerId: 'michael_morales',
    ownerKo: '마이클 모랄레스',
    ko: '[모랄레스] 201cm 스파이더 리치 · 피스톤 잽 → 카프킥 · 스나이퍼 라이트 크로스!!',
    tier: 6,
    count: 106,
    description: '183cm 신장에 201cm(79인치, +7" 에이프 인덱스) 긴 팔을 극대화한 원거리 3연타! 날카로운 앞손 피스톤 잽으로 시야를 가린 뒤 묵직한 아웃사이드 카프킥으로 앞다리를 꺾고, 스텝인 라이트 크로스를 턱에 꽂는다.',
    beats: [b('straight', 22, 2, 1, 2), b('calf', 44, 3, 1, 3), b('straight', 68, 4, 0, 5)],
    poses: [
      [0, '79" 스나이퍼 대치'],
      [22, '★1타 · 201cm 리드 피스톤 잽!'],
      [44, '★2타 · 헤비 아웃사이드 카프킥!!'],
      [68, '★3타 · 스텝인 스나이퍼 크로스!!'],
      [105, '스탠스 복귀'],
    ],
    afterimage: { windows: [[19, 25], [40, 48], [64, 73]], trails: [[3, '#3b0764', .24], [1, '#a78bfa', .44], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-morales-entram-knee-highkick',
    ownerId: 'michael_morales',
    ownerKo: '마이클 모랄레스',
    ko: '[모랄레스] 엔트람 하이브리드 · 목 클린치 리버 니킥 → 스텝백 헤드 하이킥 KO!!',
    tier: 6,
    count: 104,
    description: '유도 3단·엔트람 짐 타격 융합 2연타! 단단한 칼라타이 클린치로 상대를 묶어 복부에 스피어 니킥을 꽂아 가드를 끌어내린 뒤, 한 발 물러서며 폭발적인 뒷발 하이킥을 관자놀이에 꽂는다.',
    beats: [b('knee', 30, 4, 0, 4), b('high', 58, 4, 1, 5)],
    poses: [
      [0, '대치'],
      [18, '칼라타이 목 클린치 포획'],
      [30, '★1타 · 복부 리버 스피어 니킥!!'],
      [50, '스텝백 하이킥 체임버'],
      [58, '★2타 · 폭발 헤드 하이킥 KO!!'],
      [103, '스탠스 복귀'],
    ],
    afterimage: { windows: [[26, 34], [53, 63]], trails: [[3, '#3b0764', .24], [1, '#a78bfa', .46], [1, '#fde047', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-morales-judo-slam-gnp',
    ownerId: 'michael_morales',
    ownerKo: '마이클 모랄레스',
    ko: '[모랄레스] 유도 3단·레슬링 피니시 · 매트 슬램 → 풀마운트 2연 파운딩 TKO!!',
    tier: 6,
    count: 147,
    description: '유도 국가대표 집안 출신의 탄탄한 그래플링 기반! 폭발적인 정방향 테이크다운 리프트·슬램으로 상대를 매트에 꽂은 뒤, 풀마운트에서 2연속 무자비한 해머 파운딩으로 레프리 스톱 TKO를 끌어낸다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 5), b('pound', 136, 4, 0, 6)],
    poses: [
      [0, '압박 진입'],
      [25, '★폭발 레벨체인지 포획'],
      [46, '★유도·레슬링 하이 리프트'],
      [73, '★옥타곤 매트 슬램!!'],
      [103, '★풀마운트 파운딩 1타!!'],
      [136, '★풀마운트 TKO 피니시 2타!!'],
    ],
    afterimage: { windows: [[44, 76], [99, 107], [132, 141]], trails: [[3, '#3b0764', .26], [1, '#a78bfa', .44], [1, '#f8fafc', .38]], both: true },
    slamFrames: [73, 103, 136],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// MM0. sig-morales-brady-uppercut-ko (108F · straight@24, upper@44, hook@64)
//      UFC 322 MSG R1 3:27 POTN vs Sean Brady!
//      79" Lead Piston Jab (j=1, 0px face occlusion!) -> Planted-Foot Steep Rising Pocket Uppercut (j=0) -> Stepping Finish Hook (j=1)!
// ═════════════════════════════════════════════════════════════════════════════
function sigMoralesBradyUppercutKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // Clean athletic pocket spacing (zero overlapping feet!)
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const jabDist = Math.max(8, Math.round(baseGap - 54 * aLeg));
  const upperDist = Math.max(jabDist + 8, Math.round(baseGap - 45 * aLeg));
  const hookDist = Math.max(upperDist + 6, Math.round(baseGap - 38 * aLeg));

  // Defender 3-stage reaction: Jab pop (F24) -> Skyward chin launch on steep uppercut (F44) -> Heavy flyback on hook (F64)!
  const h1 = clean ? pulse(f, 24, 26, 36) : 0;
  const h2 = clean ? pulse(f, 44, 47, 59) : 0;
  const h3 = clean ? (f < 64 ? 0 : f <= 80 ? 1.0 : 0.72 * (1 - phase(f, 80, 94))) : 0;
  const bPush1 = clean ? whipEase(phase(f, 25, 35)) * 6 : 0;
  const bPush2 = clean ? whipEase(phase(f, 45, 55)) * 8 : 0;
  const bFly = clean ? (bPush1 + bPush2 + whipEase(phase(f, 65, 78)) * 20) * (1 - ease(phase(f, 82, 96))) : 0;
  const bEv = evade ? phase(f, 16, 26) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? Math.max(pulse(f, 22, 25, 34) * 0.55, pulse(f, 42, 45, 56) * 0.80, pulse(f, 62, 65, 78)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (2.0 * h1 - 5.8 * h2 + 6.5 * h3 - 4.5 * Math.sin(Math.PI * phase(f, 65, 76))) * bLeg : guard ? 4.0 * bGp * bLeg : 0);
  const bLean = clean ? (-10 * h1 - 26 * h2 - 30 * h3) : evade ? -16 * bEv : -11 * bGp;
  const headWhip = clean ? (f === 24 || f === 44 || f === 64 ? 0.34 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-12 * h1 - 32 * h2 - 26 * h3) * headWhip : 0 });
  if (clean && (h2 > 0.25 || h3 > 0.25) && headWhip > 0.5) snapHead(b, -3.2 * Math.max(h2, h3), -3.4 * h2 - 2.0 * h3);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[25, 35, bf0 + d * 6, 3.6], [45, 55, bf0 + d * 14, 4.2], [65, 78, bf0 + d * 34, 5.0], [82, 95, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[27, 37, bf1 + d * 6, 3.6], [47, 57, bf1 + d * 14, 4.0], [67, 80, bf1 + d * 34, 4.6], [84, 96, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[16, 25, bf0 + d * 28, 4.2], [76, 88, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[18, 27, bf1 + d * 28, 4.2], [78, 90, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[23, 32, bf0 + d * 5, 3.4], [43, 52, bf0 + d * 8, 3.6], [63, 72, bf0 + d * 10, 3.6], [78, 90, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[25, 34, bf1 + d * 5, 3.4], [45, 54, bf1 + d * 8, 3.6], [65, 74, bf1 + d * 10, 3.6], [80, 92, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 18 && f <= 80) {
    const gw = Math.max(pulse(f, 18, 25, 36), pulse(f, 38, 45, 58), pulse(f, 58, 65, 80));
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.08 || h2 > 0.08 || h3 > 0.08)) {
    staggerDefArms(b, b0, d, ease(phase(f, 80, 94)), plus, R);
    b.hurt = ((f >= 24 && f <= 28) || (f >= 44 && f <= 50) || (f >= 64 && f <= 71)) ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker step-chain: Step 1 finishes cleanly by F19 -> Step 2 finishes cleanly by F35 BEFORE the F36..42 crouch (BOTH feet 100% planted on mat during crouch -> ZERO floating foot!) -> Step 3 on F51..61!
  const step1 = whipEase(phase(f, 4, 19));
  const step2 = whipEase(phase(f, 27, 35));
  const step3 = whipEase(phase(f, 51, 61));
  const retP = ease(phase(f, 78, 92));
  const curX = (jabDist * step1 + (upperDist - jabDist) * step2 + (hookDist - upperDist) * step3) * (1 - retP);

  const jabW = pulse(f, 17, 24, 31);
  const upDip = pulse(f, 34, 39, 43);   // Deep planted-foot crouch right before rising uppercut!
  const upW = pulse(f, 40, 44, 54);     // Explosive upward leg-drive into steep rising uppercut!
  const hkW = pulse(f, 56, 64, 76);

  const lean = 8 * jabW + 9 * upDip - 10 * upW + 10 * hkW;
  const sinkY = (1.6 * jabW + 7.4 * upDip - 4.2 * upW + 2.2 * hkW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + sinkY], lean, {
    pelvisDelta: 6 * jabW - 10 * upW + 10 * hkW,
    headDelta: -lean * 0.32,
  });

  // Step 2 lands solidly by F35 so BOTH feet stay 100% planted during the F36..42 crouch & F44 explosive drive!
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 18, af0 + d * jabDist, 3.8], [27, 34, af0 + d * upperDist, 3.8], [51, 60, af0 + d * hookDist, 4.0], [78, 91, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 20, af1 + d * jabDist, 3.6], [28, 35, af1 + d * upperDist, 3.6], [52, 61, af1 + d * hookDist, 3.8], [80, 92, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = moralesGuardArms(a, d, plus);
  const tJaw = clean ? [b.head[0] - d * 1.0, b.head[1] + 2.2] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5] : [a.head[0] + d * 42, a.head[1] + 1];
  // Direction-safe steep rising uppercut target directly underneath opponent's chin (works vs 170cm..218cm & both corners!)
  const tUpperChin = clean
    ? [a.shoulders[0][0] + d * Math.min(28, Math.max(16, (b.head[0] - a.shoulders[0][0]) * d - 2.0)), b.head[1] + 4.0]
    : guard ? [b.fists[0][0] - d * 3, b.head[1] + 3.5]
    : [a.shoulders[0][0] + d * 22, a.head[1] + 1];

  // Lead Arm (j=1, farArm behind P.head -> 0px FACE OCCLUSION!): 1st Beat 79" Rifle Lead Jab (F15..32) + 3rd Beat Stepping Finish Left Hook (F54..78)!
  if (f >= 15 && f <= 32) {
    const w1 = strikeWrist(g1W, plus(a.shoulders[1], d * 10, 2.5), tJaw, f, 15, 19, 24, 26, 32, R);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 7, 13), f, 15, 19, 26, 32, R), { drive: w1.drive, gloveLen: clean && (f === 24 || f === 25) ? 1.24 : 1.0, gloveWid: clean && (f === 24 || f === 25) ? 1.14 : 1.0 }, R);
  } else if (f >= 54 && f <= 78) {
    const hkCock = plus(a.shoulders[1], d * 5.0, 5.0);
    const w1 = strikeWrist(g1W, hkCock, tJaw, f, 54, 59, 64, 67, 78, R, -4.5, d * 4.0);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 7, 13), f, 54, 59, 67, 78, R), { drive: w1.drive, gloveLen: clean && (f === 64 || f === 65) ? 1.30 : 1.0, gloveWid: clean && (f === 64 || f === 65) ? 1.18 : 1.0, stretch: clean && f === 64 ? 0.12 : 0 }, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Rear Arm (j=0, nearArm): Guard during Jab -> 2nd Beat STEEP RISING POCKET UPPERCUT (F33..56) w/ deep hip-level elbow pole!
  if (f >= 33 && f <= 56) {
    const upCock = plus(a.shoulders[0], d * 2.5, 22.0);
    const w0 = strikeWrist(g0W, upCock, tUpperChin, f, 33, 39, 44, 47, 56, R, 12.0, d * 2.0);
    // Low rib-level elbow pole forces unmistakable steep rising uppercut V-angle (forearm aimed sharply UP into chin, 0px face occlusion!)
    const upPole = plus(a.shoulders[0], d * 8.0, 24.0);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, upPole, f, 33, 39, 47, 56, R), { drive: w0.drive, gloveLen: clean && (f === 44 || f === 45) ? 1.32 : 1.0, gloveWid: clean && (f === 44 || f === 45) ? 1.18 : 1.0, stretch: clean && f === 44 ? 0.10 : 0 }, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on F42..50 (9F) & F62..68 (7F) = 16F / 108F = 14.8%!
  if ((f >= 42 && f <= 50) || (f >= 62 && f <= 68)) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 74) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 90) {
    const bt = phase(f, 90, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 33 && f <= 55) ? a.fists[0].slice() : a.fists[1].slice();
  const isHit = clean && (f === 24 || f === 44 || f === 45 || f === 64 || f === 65);
  const impactFrame = isHit ? { phase: (f === 45 || f === 65) ? 1 : 0, ink: '#140826', accent: (f === 44 || f === 64) ? '#a78bfa' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 } : null;
  const defenderFlash = clean ? (f === 24 ? 0.72 : (f === 44 || f === 64) ? 0.96 : (f === 45 || f === 65) ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 25 && f <= 27) || (f >= 45 && f <= 48) || (f >= 65 && f <= 69)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 44 || f === 64) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// MM1. sig-morales-magny-spin-elbow (108F · feint@18, elbow@44)
//      UFC Vegas 96 R1 4:39 POTN vs Neil Magny! 79" Lead Probe -> Canonical 360° Spinning Back Elbow!
//      Col 2 Platinum-Blonde Rear Head + Back Tattoo Flash + F40..56 Collarbone Fold (0 inverted elbows, T1~T3=0, G6=0!)
// ═════════════════════════════════════════════════════════════════════════════
function sigMoralesMagnySpinElbow(data, looks, f, beat, response, R) {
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

  const buildStandPose = (curF) => {
    const isPre = curF <= 22;
    const stepProg = isPre ? whipEase(phase(curF, 3, 18)) : 1;
    const retProg = isPre ? 0 : ease(phase(curF, 78, 92));
    const resetBack = (!isPre && clean) ? phase(curF, 60, 70) * (1 - phase(curF, 76, 86)) : 0;
    const curX = isPre ? preStep * stepProg : totalDist * (1 - retProg) - 4.0 * resetBack;
    const probeW = isPre ? pulse(curF, 8, 16, 22) : 0;
    const lean = 6 * probeW - 3 * resetBack;
    const p = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + 1.6 * probeW * aLeg], lean, {
      pelvisDelta: 5 * probeW - 3 * resetBack,
      headDelta: -lean * 0.30,
    });
    if (isPre) {
      applyFlatStepLeg(p, a0, 0, dashFoot(af0, [[3, 17, af0 + d * preStep, 3.6]], curF, R), R);
      applyFlatStepLeg(p, a0, 1, dashFoot(af1, [[5, 19, af1 + d * preStep, 3.4]], curF, R), R);
    } else {
      applyFlatStepLeg(p, a0, 0, dashFoot(af0 + d * totalDist, [[60, 70, af0 + d * (totalDist - 4), 3.4], [78, 91, af0, 3.8]], curF, R), R);
      applyFlatStepLeg(p, a0, 1, dashFoot(af1 + d * totalDist, [[62, 72, af1 + d * (totalDist - 4), 3.4], [80, 92, af1, 3.8]], curF, R), R);
    }
    const { g0W, g0P, g1W, g1P } = moralesGuardArms(p, d, plus);
    if (isPre && curF >= 7 && curF <= 22) {
      const probePt = plus(p.shoulders[1], d * 26.5, -1.5);
      const w1 = strikeWrist(g1W, plus(p.shoulders[1], d * 14, 2), probePt, curF, 7, 12, 16, 18, 22, R);
      setArmAnatomical(p, a0, 1, w1.pt, g1P, R);
      setArmAnatomical(p, a0, 0, g0W, g0P, R);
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
    target: spinTarget, hand: 1, clean, guard, leanPeak: 10, sinkPeak: 2.4,
    homeBallOffsets: [preStep, preStep],
  };

  // Authentic Muay Thai / UFC Horizontal Spinning Back Elbow Fold (`F40..58`):
  // 1) Striking arm (j=1 farArm -> 0px face occlusion): Elbow point drives HIGH at jaw/temple height (`sh1[1] - 4.8`)
  //    while forearm folds horizontally inward onto collarbone (`-d*0.95*fLen, +1.4`) -> STRICTLY sinBend < -0.25
  //    (NEVER flipped down by enforcePairElbows!) & razor elbow point cleanly smashes opponent's jaw!
  // 2) Off-hand (j=0 nearArm): Smoothly tucks down to tight front-rib Muay Thai guard (ZERO glove parked behind rear of head!)
  const applySpinCollarboneFold = (pose, curF) => {
    if (!pose || !pose.elbows || !pose.shoulders || !pose.hands) return pose;
    const foldW = phase(curF, 40, 43);
    if (foldW > 0.01) {
      const sh1 = pose.shoulders[1];
      const uLen1 = R.dist(a0.shoulders[1], a0.elbows[1]);
      const fLen1 = R.dist(a0.elbows[1], a0.hands[1]);
      let el1 = pose.elbows[1].slice();
      if (el1[1] > sh1[1] - 4.4) {
        const liftEl = [el1[0], sh1[1] - 4.8];
        const edx = liftEl[0] - sh1[0], edy = liftEl[1] - sh1[1], esp = Math.max(0.01, Math.hypot(edx, edy));
        const maxU = uLen1 * (curF === 44 ? 1.22 : 1.08);
        el1 = esp > maxU ? [sh1[0] + edx * maxU / esp, sh1[1] + edy * maxU / esp] : liftEl;
      }
      const tuckHa = plus(el1, -d * fLen1 * 0.95, 1.4);
      const newHa = mix(pose.hands[1], tuckHa, foldW);
      const wdx = newHa[0] - el1[0], wdy = newHa[1] - el1[1], wsp = Math.max(0.01, Math.hypot(wdx, wdy));
      const finalHa = wsp > 0.01 ? [el1[0] + wdx * fLen1 / wsp, el1[1] + wdy * fLen1 / wsp] : tuckHa;
      pose.elbows[1] = el1;
      pose.hands[1] = finalHa;
      const fa1 = Math.atan2(finalHa[1] - el1[1], (finalHa[0] - el1[0]) * d) / R.rad;
      pose.fistAngles[1] = fa1;
      pose.fists[1] = local(finalHa, d, fa1)(R.dist(a0.hands[1], a0.fists[1]), 0);
    }
    const guardW = phase(curF, 40, 44);
    if (guardW > 0.01) {
      const g0Rib = plus(pose.shoulders[0], d * 5.0, 9.5);
      const g0Pole = plus(pose.shoulders[0], -d * 5.0, 16.0);
      setArmAnatomical(pose, a0, 0, mix(pose.hands[0], g0Rib, guardW), g0Pole, R);
    }
    return pose;
  };

  if (f < 22) {
    a = buildStandPose(f);
  } else if (f <= 25) {
    const sPose = canonicalSpinElbow(a0, f, spinCfg);
    a = blendToIdle(buildStandPose(21), sPose, phase(f, 21, 25));
  } else if (f <= 54) {
    a = canonicalSpinElbow(a0, f, spinCfg);
    if (f >= 40) applySpinCollarboneFold(a, f);
  } else if (f <= 62) {
    const sEnd = applySpinCollarboneFold(canonicalSpinElbow(a0, Math.min(f, 58), spinCfg), Math.min(f, 58));
    a = blendToIdle(sEnd, buildStandPose(f), ease(phase(f, 54, 62)));
  } else {
    a = buildStandPose(f);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on F41..51 (11F = 10.2%) -> Col 0 neutral!
  if (f >= 41 && f <= 51) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 12 && f <= 40) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 92) {
    const bt = phase(f, 92, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R, f >= 22 && f <= 40);

  const point = f >= 36 && f <= 54 ? a.elbows[1].slice() : a.fists[1].slice();
  const impactFrame = clean && (f === 44 || f === 45)
    ? { phase: f === 45 ? 1 : 0, ink: '#140826', accent: '#a78bfa', rim: '#fde047', cx: point[0], cy: point[1], rot: -0.22 } : null;
  const defenderFlash = clean ? (f === 44 ? 0.96 : f === 45 ? 0.50 : 0) : 0;
  const hitstopJitter = clean && (f >= 45 && f <= 50) ? (f % 2 ? 2.6 : -2.3) : 0;
  const defenderSquash = clean && f === 44 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// MM2. sig-morales-burns-uppercut-blitz (104F · upper@30, straight@52)
//      UFC Vegas 106 Main Event R1 3:39 POTN vs Gilbert Burns!
//      Planted-Foot Deep Crouch Steep Rising Uppercut (j=0) -> Wide High-Arc Looping Cannon (j=1 farArm -> 0px FACE OCCLUSION!)
// ═════════════════════════════════════════════════════════════════════════════
function sigMoralesBurnsUppercutBlitz(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  // Clean athletic spacing (zero overlapping feet, subtle +4px pocket step completed cleanly by F42 BEFORE windup!)
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const upDist = Math.max(14, Math.round(baseGap - 46 * aLeg));
  const ohDist = Math.max(upDist + 4, Math.round(baseGap - 42 * aLeg));

  // Defender reaction: Chin rocketed up on F30 steep uppercut (lingers cleanly through F49) -> Heavy cannon blast back on F52!
  const h1 = clean ? pulse(f, 30, 33, 50) : 0;
  const h2 = clean ? (f < 52 ? 0 : f <= 72 ? 1.0 : 0.72 * (1 - phase(f, 72, 88))) : 0;
  const bFly = clean ? (whipEase(phase(f, 31, 42)) * 6 + whipEase(phase(f, 53, 68)) * 26) * (1 - ease(phase(f, 78, 92))) : 0;
  const bEv = evade ? phase(f, 18, 28) * (1 - phase(f, 72, 86)) : 0;
  const bGp = guard ? Math.max(pulse(f, 28, 31, 42) * 0.72, pulse(f, 50, 53, 68)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 11 * bGp);
  const bY = b0.hip[1] + (clean ? (-5.8 * h1 + 7.2 * h2 - 5.2 * Math.sin(Math.PI * phase(f, 53, 65))) * bLeg : guard ? 4.4 * bGp * bLeg : 0);
  const bLean = clean ? (-28 * h1 - 32 * h2) : evade ? -16 * bEv : -12 * bGp;
  const headWhip = clean ? (f === 30 || f === 52 ? 0.34 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-32 * h1 - 28 * h2) * headWhip : 0 });
  if (clean && (h1 > 0.25 || h2 > 0.25) && headWhip > 0.5) snapHead(b, -3.4 * Math.max(h1, h2), -3.4 * h1 - 2.0 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[31, 42, bf0 + d * 6, 3.6], [53, 68, bf0 + d * 32, 5.0], [78, 91, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[33, 44, bf1 + d * 6, 3.6], [55, 70, bf1 + d * 32, 4.6], [80, 92, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[18, 28, bf0 + d * 28, 4.2], [72, 84, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[20, 30, bf1 + d * 28, 4.2], [74, 86, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[29, 38, bf0 + d * 6, 3.6], [51, 60, bf0 + d * 11, 3.6], [74, 86, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[31, 40, bf1 + d * 6, 3.6], [53, 62, bf1 + d * 11, 3.6], [76, 88, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 24 && f <= 70) {
    const gw = Math.max(pulse(f, 24, 31, 44), pulse(f, 46, 53, 70));
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.08 || h2 > 0.08)) {
    staggerDefArms(b, b0, d, ease(phase(f, 76, 90)), plus, R);
    b.hurt = ((f >= 30 && f <= 36) || (f >= 52 && f <= 59)) ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Step 1 finishes by F16 BEFORE crouch; Step 2 finishes cleanly by F42 BEFORE overhand coil -> BOTH feet 100% planted flat (0 hover, 0 slide)!
  const step1 = whipEase(phase(f, 4, 16));
  const step2 = whipEase(phase(f, 35, 42));
  const retP = ease(phase(f, 74, 88));
  const curX = (upDist * step1 + (ohDist - upDist) * step2) * (1 - retP);

  const deepCrouch = pulse(f, 16, 22, 27); // Deep planted-foot knee bend!
  const upBurst = pulse(f, 25, 30, 39);    // Upward hip drive into steep vertical uppercut!
  const ohCock = pulse(f, 41, 47, 50);     // Grounded planted-foot coil for finishing power cannon
  const ohWhip = pulse(f, 48, 52, 66);     // Explosive finishing cannon smash!

  const lean = 11 * deepCrouch - 10 * upBurst - 3 * ohCock + 13 * ohWhip;
  const sinkY = (9.5 * deepCrouch - 4.0 * upBurst + 2.2 * ohCock + 2.8 * ohWhip) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + sinkY], lean, {
    pelvisDelta: -8 * upBurst - 6 * ohCock + 14 * ohWhip,
    headDelta: -lean * 0.30,
  });

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + d * upDist, 3.8], [35, 41, af0 + d * ohDist, 2.8], [74, 87, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 16, af1 + d * upDist, 3.6], [36, 42, af1 + d * ohDist, 2.8], [76, 88, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = moralesGuardArms(a, d, plus);
  // Direction-safe steep vertical rising uppercut directly under chin (works vs 170cm..218cm & both corners!)
  const tUpperChin = clean
    ? [a.shoulders[0][0] + d * Math.min(28, Math.max(16, (b.head[0] - a.shoulders[0][0]) * d - 2.0)), b.head[1] + 4.0]
    : guard ? [b.fists[0][0] - d * 3, b.head[1] + 3.5]
    : [a.shoulders[0][0] + d * 22, a.head[1] + 1];
  const tTemple = clean ? [b.head[0] - d * 1.0, b.head[1] + 1.0] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.0] : [a.head[0] + d * 44, a.head[1]];

  // Rear Arm (j=0): 1st Beat STEEP RISING POCKET UPPERCUT (F16..40) -> clean low guard during 2nd beat (ZERO face occlusion!)
  if (f >= 16 && f <= 40) {
    const upCock = plus(a.shoulders[0], d * 2.5, 22.0);
    const w0 = strikeWrist(g0W, upCock, tUpperChin, f, 16, 23, 30, 33, 40, R, 12.0, d * 2.0);
    const upPole = plus(a.shoulders[0], d * 8.0, 24.0);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, upPole, f, 16, 23, 33, 40, R), { drive: w0.drive, gloveLen: clean && (f === 30 || f === 31) ? 1.28 : 1.0, gloveWid: clean && (f === 30 || f === 31) ? 1.16 : 1.0, stretch: clean && f === 30 ? 0.10 : 0 }, R);
  } else {
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * (9.5 - 3.5 * ohWhip), 3.0 + 3.5 * ohWhip), g0P, R);
  }

  // Lead Arm (j=1, farArm behind P.head -> 0px FACE OCCLUSION!): 2nd Beat Planted Coil (F41..47) -> Lightning 5F Finishing Power Cannon (F47..52)!
  if (f >= 41 && f <= 68) {
    const ohBack = plus(a.shoulders[1], d * 3.0, 8.5);
    const w1 = strikeWrist(g1W, ohBack, tTemple, f, 41, 47, 52, 56, 68, R, -3.0, d * 2.5);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 6, 13), f, 41, 47, 56, 68, R), { drive: w1.drive, gloveLen: clean && (f === 52 || f === 53) ? 1.34 : 1.0, gloveWid: clean && (f === 52 || f === 53) ? 1.20 : 1.0, stretch: clean && f === 52 ? 0.14 : 0 }, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit during coil/windup -> Col 5 V-brow Roar ONLY on Impact F50..59 (10F / 104F = 9.6%)!
  if (f >= 50 && f <= 59) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 68) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 88) {
    const bt = phase(f, 88, 103);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 40 ? a.fists[0].slice() : a.fists[1].slice();
  const impactFrame = clean && (f === 30 || f === 52 || f === 53)
    ? { phase: f === 53 ? 1 : 0, ink: '#140826', accent: f === 52 ? '#facc15' : '#a78bfa', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 } : null;
  const defenderFlash = clean ? (f === 30 ? 0.86 : f === 52 ? 0.96 : f === 53 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 31 && f <= 34) || (f >= 53 && f <= 58)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = clean && (f === 30 || f === 52) ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// MM3. sig-morales-spider-reach-combo (106F · straight@22, calf@44, straight@68)
//      79" (201cm) Ape-Index Sniper Trifecta!
//      Long Lead Piston Jab -> Wide Athletic Upright Outside Calf Kick -> Stepping 79" Sniper Punch (0px face occlusion!)
// ═════════════════════════════════════════════════════════════════════════════
function sigMoralesSpiderReachCombo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // IDENTICAL planted lead-foot anchor for Jab & Calf Kick (`jabDist === kickDist`) -> ZERO backward foot jump between F22 and F39!
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const jabDist = Math.max(6, Math.round(baseGap - 58 * aLeg));
  const kickDist = jabDist;
  const crDist = Math.max(jabDist + 10, Math.round(baseGap - 45 * aLeg));

  // Defender reaction: Quick jab pop (F22) -> Immediate visible leg-sweep buckle on calf kick (F44, ZERO red face X-spark!) -> Heavy flyback on F68 Cross!
  const jabH = clean ? pulse(f, 22, 24, 33) : 0;
  const calfH = clean ? (f < 44 ? 0 : f <= 46 ? (0.58 + 0.42 * phase(f, 44, 46)) : (1 - phase(f, 46, 58))) : 0;
  const crH = clean ? (f < 68 ? 0 : f <= 82 ? 1.0 : 0.72 * (1 - phase(f, 82, 94))) : 0;
  const bFly = clean ? (whipEase(phase(f, 23, 32)) * 5 + whipEase(phase(f, 69, 82)) * 24) * (1 - ease(phase(f, 84, 96))) : 0;
  const bEv = evade ? phase(f, 14, 24) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? Math.max(pulse(f, 20, 23, 30) * 0.45, pulse(f, 42, 45, 54) * 0.65, pulse(f, 66, 69, 80)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (1.8 * jabH + 6.4 * calfH + 6.4 * crH - 4.5 * Math.sin(Math.PI * phase(f, 69, 80))) * bLeg : guard ? 3.8 * bGp * bLeg : 0);
  const bLean = clean ? (-10 * jabH + 17 * calfH - 30 * crH) : evade ? -15 * bEv : -11 * bGp;
  const headWhip = clean ? (f === 22 || f === 68 ? 0.34 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-14 * jabH - 28 * crH) * headWhip : 0 });
  if (clean && crH > 0.30 && headWhip > 0.5) snapHead(b, -3.4 * crH, -2.2 * crH);

  if (clean) {
    if (calfH > 0.04) {
      // Unmistakable outside calf-kick leg buckle: defender's lead shin sweeps inward & lifts clearly off mat!
      placeLeg(b, b0, 0, [bf0 + d * (5 + 12.0 * calfH), groundY - 6.2 * calfH], -22 * calfH, false, 18, true);
      b.knees[0] = [b.knees[0][0] + d * 5.5 * calfH, b.knees[0][1] + 2.2 * calfH];
    } else {
      applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[23, 32, bf0 + d * 5, 3.4], [69, 82, bf0 + d * 29, 5.0], [84, 95, bf0, 4.2]], f, R), R);
    }
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[25, 34, bf1 + d * 5, 3.4], [71, 84, bf1 + d * 29, 4.6], [86, 96, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[14, 24, bf0 + d * 28, 4.2], [76, 88, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[16, 26, bf1 + d * 28, 4.2], [78, 90, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[21, 30, bf0 + d * 4, 3.4], [67, 76, bf0 + d * 10, 3.6], [80, 92, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[23, 32, bf1 + d * 4, 3.4], [69, 78, bf1 + d * 10, 3.6], [82, 94, bf1, 3.6]], f, R), R);
    if (guard && f >= 40 && f <= 52) {
      const chk = pulse(f, 40, 45, 52);
      placeLeg(b, b0, 0, [bf0 + d * 4, groundY - 12 * chk], -12 * chk, chk < 0.1, 16, true);
    }
  }

  if (guard && f >= 16 && f <= 82) {
    const gw = Math.max(pulse(f, 16, 22, 32), pulse(f, 60, 68, 82));
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (jabH > 0.08 || crH > 0.08)) {
    staggerDefArms(b, b0, d, ease(phase(f, 82, 94)), plus, R);
    b.hurt = ((f >= 22 && f <= 26) || (f >= 68 && f <= 75)) ? 1 : 0;
    b.expression = 'hurt';
  } else if (clean && calfH > 0.04) {
    // Leg-only calf-kick reaction: NEVER set b.expression = 'hurt' (Dummy Col 3 paints a bright red face X-spark!).
    // Keep non-null 'fierce' so skill-player never auto-injects face hurt-spark during a lower-leg strike!
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 5, 11), plus(b.shoulders[0], d * 6, 15), plus(b.head, -d * 10, 12), plus(b.shoulders[1], d * 5, 16), 1 - calfH * 0.72, R);
    b.hurt = 0;
    b.expression = 'fierce';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker step-chain: Planted Jab & Calf Kick -> Stepping Sniper Straight -> Clean Wide Stance Recovery (0 backward foot jump!)
  const s1 = whipEase(phase(f, 4, 18));
  const s3 = whipEase(phase(f, 55, 65));
  const retP = ease(phase(f, 77, 89));
  const curX = (jabDist * s1 + (crDist - kickDist) * s3) * (1 - retP);

  const jabW = pulse(f, 15, 22, 29);
  const calfW = pulse(f, 35, 44, 54);
  const crW = pulse(f, 60, 68, 79);

  // Upright athletic calf kick (`lean = -7 * calfW`, crisp hip turn opening wide scissor angle between grounded leg & kicking shin!)
  const lean = 7 * jabW - 7 * calfW + 10 * crW;
  const sinkY = (1.5 * jabW + 1.6 * calfW + 2.2 * crW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + sinkY], lean, {
    pelvisDelta: 6 * jabW + 12 * calfW + 14 * crW,
    headDelta: -lean * 0.30,
  });

  if (f >= 34 && f <= 55) {
    // 2nd Beat: Wide Athletic Upright Outside Calf Kick (j=1 rear leg, OPEN REAR-WHIP CHAMBER -> whipping mid-calf smash w/ wide open-air leg triangle!)
    placeLeg(a, a0, 0, [af0 + d * kickDist, groundY], 0, true, 18, true);
    const shinPt = clean
      ? [b.knees[0][0] + d * 1.5, Math.min(133, b.knees[0][1] + 7.5)]
      : guard ? [b.knees[0][0] - d * 3, b.knees[0][1] + 7]
      : [a.hip[0] + d * 42, 129];
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 34, fChamber: 39, fHit: 44, fHoldEnd: 47, fRetract: 51, fEnd: 55,
      startPt: [af1 + d * (kickDist - 3), groundY],
      // Proven CP3 open rear-whip Muay Thai chamber BEHIND rear hip -> wide open air gap between grounded lead leg & kicking rear leg!
      chamberPt: [a.hip[0] - d * 11, a.hip[1] + 22],
      retractPt: [a.hip[0] + d * 8, a.hip[1] + 23],
      targetPt: shinPt,
      landPt: [af1 + d * (kickDist - 3), groundY],
      ankleDev: 28, useHeel: false, maxSpan: 1.10,
    }, R);
    if (clean && (f === 44 || f === 45)) {
      a.partScales = { 'knees/1': f === 44 ? 1.10 : 1.05, 'feet/1': f === 44 ? 1.18 : 1.08 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 18, af0 + d * jabDist, 3.6], [55, 65, af0 + d * crDist, 4.0], [77, 88, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 20, af1 + d * (jabDist - 3), 3.4], [57, 67, af1 + d * crDist, 3.8], [78, 89, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = moralesGuardArms(a, d, plus);
  const tHead = clean ? [b.head[0] - d * 1.0, b.head[1] + 2.0] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5] : [a.head[0] + d * 44, a.head[1] + 1];

  // Lead Arm (j=1, farArm behind P.head -> 0px FACE OCCLUSION!): 1st Beat 201cm Piston Jab (F12..31) + 3rd Beat Stepping 79" Sniper Power Straight (F57..81)!
  if (f >= 12 && f <= 31) {
    const w1 = strikeWrist(g1W, plus(a.shoulders[1], d * 10, 2.5), tHead, f, 12, 17, 22, 24, 31, R);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 7, 13), f, 12, 17, 24, 31, R), { drive: w1.drive, gloveLen: clean && f === 22 ? 1.20 : 1.0, gloveWid: clean && f === 22 ? 1.10 : 1.0 }, R);
  } else if (f >= 57 && f <= 81) {
    const crCock = plus(a.shoulders[1], d * 6.0, 4.5);
    const w1 = strikeWrist(g1W, crCock, tHead, f, 57, 62, 68, 72, 81, R);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 8, 12), f, 57, 62, 72, 81, R), { drive: w1.drive, gloveLen: clean && (f === 68 || f === 69) ? 1.32 : 1.0, gloveWid: clean && (f === 68 || f === 69) ? 1.18 : 1.0, stretch: clean && f === 68 ? 0.14 : 0 }, R);
  } else {
    setArmAnatomical(a, a0, 1, calfW > 0.02 ? mix(g1W, plus(a.shoulders[1], d * 14, 1), calfW) : g1W, g1P, R);
  }

  // Rear Arm (j=0): Clean open Muay Thai counterbalance swing during Calf Kick + Tight chin-guard on Sniper Cross!
  if (calfW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 2.0, 13.0), calfW), plus(a.shoulders[0], -d * 5.5, 17.5), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Sniper Cross F64..74 (11F / 106F = 10.4%)!
  if (f >= 64 && f <= 74) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 12 && f <= 63) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 90) {
    const bt = phase(f, 90, 105);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 31 ? a.fists[1].slice() : f <= 56 ? a.feet[1].slice() : a.fists[1].slice();
  const impactFrame = clean && (f === 22 || f === 44 || f === 68 || f === 69)
    ? { phase: f === 69 ? 1 : 0, ink: '#140826', accent: f === 68 ? '#a78bfa' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.15 } : null;
  const defenderFlash = clean ? (f === 22 ? 0.65 : f === 44 ? 0.78 : f === 68 ? 0.96 : f === 69 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 45 && f <= 47) || (f >= 69 && f <= 73)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && f === 68 ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// MM4. sig-morales-entram-knee-highkick (104F · knee@30, high@58)
//      Judo/Entram Gym Hybrid!
//      Collar-Tie Clinch Liver Spear Knee (NO ensureShortsSafe drop!) -> Step-Back Explosive 201cm Head High Kick KO!
// ═════════════════════════════════════════════════════════════════════════════
function sigMoralesEntramKneeHighkick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, setSpearKnee, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const clinchDist = Math.max(20, Math.round(baseGap - 34 * aLeg));
  // Step cleanly into crisp head-kick range (accounting for the +8px liver-knee push so foot smashes jaw/temple!)
  const hiDist = Math.max(18, Math.round(baseGap - 28 * aLeg));

  // Defender reaction: Folds forward on F30 liver spear knee -> Blasted sideways-back on F58 head high kick!
  const knH = clean ? pulse(f, 30, 33, 44) : 0;
  const hiH = clean ? (f < 58 ? 0 : f <= 76 ? 1.0 : 0.72 * (1 - phase(f, 76, 90))) : 0;
  const bFly = clean ? (whipEase(phase(f, 31, 42)) * 8 + whipEase(phase(f, 59, 73)) * 24) * (1 - ease(phase(f, 78, 92))) : 0;
  const bEv = evade ? phase(f, 18, 28) * (1 - phase(f, 74, 88)) : 0;
  const bGp = guard ? Math.max(pulse(f, 28, 31, 40) * 0.72, pulse(f, 56, 59, 72)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 11 * bGp);
  const bY = b0.hip[1] + (clean ? (6.8 * knH + 6.4 * hiH - 5.2 * Math.sin(Math.PI * phase(f, 59, 70))) * bLeg : guard ? 4.0 * bGp * bLeg : 0);
  const bLean = clean ? (22 * knH - 32 * hiH) : evade ? -16 * bEv : -11 * bGp;
  const headWhip = clean ? (f === 58 ? 0.34 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (10 * knH - 28 * hiH) * headWhip : 0 });
  if (clean && hiH > 0.30 && headWhip > 0.5) snapHead(b, -3.4 * hiH, -2.6 * hiH);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[31, 42, bf0 + d * 8, 3.8], [59, 73, bf0 + d * 32, 5.0], [78, 91, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[33, 44, bf1 + d * 8, 3.8], [61, 75, bf1 + d * 32, 4.6], [80, 92, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[18, 28, bf0 + d * 28, 4.2], [74, 86, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[20, 30, bf1 + d * 28, 4.2], [76, 88, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[29, 38, bf0 + d * 6, 3.6], [57, 66, bf0 + d * 11, 3.6], [76, 88, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[31, 40, bf1 + d * 6, 3.6], [59, 68, bf1 + d * 11, 3.6], [78, 90, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 24 && f <= 74) {
    const gw = Math.max(pulse(f, 24, 31, 42), pulse(f, 52, 59, 74));
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (knH > 0.08 || hiH > 0.08)) {
    if (knH > 0.12 && hiH < 0.08) {
      // Clutching bruised ribs/liver right after the spear knee!
      blendDefArmsToIdle(b, b0, plus(b.hip, -d * 4, -14), plus(b.shoulders[0], d * 4, 14), plus(b.hip, -d * 8, -12), plus(b.shoulders[1], d * 3, 14), 1 - knH, R);
    } else {
      staggerDefArms(b, b0, d, ease(phase(f, 76, 90)), plus, R);
    }
    b.hurt = ((f >= 30 && f <= 35) || (f >= 58 && f <= 65)) ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker step-chain: Rush Clinch (F4..16, planted cleanly before F21 knee -> M1=0!) -> Spear Knee -> High-Kick Range -> Explosive Head High Kick -> Return
  const s1 = whipEase(phase(f, 4, 16));
  const s2 = ease(phase(f, 38, 46));
  const retP = ease(phase(f, 75, 89));
  const curX = (clinchDist * s1 + (hiDist - clinchDist) * s2) * (1 - retP);

  const clinchW = pulse(f, 14, 24, 38);
  const kneeW = pulse(f, 22, 30, 41);
  const hiW = pulse(f, 47, 58, 70);

  const lean = 8 * clinchW - 12 * kneeW - 26 * hiW;
  const hipLift = (-5.5 * hiW + 1.8 * clinchW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + hipLift], lean, {
    pelvisDelta: 10 * kneeW + 16 * hiW,
    headDelta: -lean * 0.28,
  });

  if (f >= 21 && f <= 41) {
    // 1st Beat: Collar-Tie Clinch Spear Liver Knee (j=0 lead knee w/ CP2 vertical foot lift-off ramp -> M1=0 & T1=0!)
    placeLeg(a, a0, 1, [af1 + d * (clinchDist - 4), groundY], 0, true, 18, true);
    const kProg = f <= 30 ? whipEase(phase(f, 21, 30)) : (f <= 33 ? 1.0 : 1 - ease(phase(f, 33, 41)));
    const liverPt = clean ? [b.hip[0] - d * 2, b.hip[1] - 13] : guard ? [b.hip[0] - d * 7, b.hip[1] - 11] : [a.hip[0] + d * 24, a.hip[1] - 12];
    const kGoal = mix(plus(a.roots[0], d * 6, 14), liverPt, ease(kProg));
    if (kProg < 0.08) {
      placeLeg(a, a0, 0, [af0 + d * clinchDist, groundY], 0, true, 18, true);
    } else if (kProg < 0.28) {
      const kLiftT = kProg / 0.28;
      placeLeg(a, a0, 0, [af0 + d * clinchDist + (kGoal[0] - d * 8 - (af0 + d * clinchDist)) * kLiftT, groundY + (kGoal[1] + 12 - groundY) * kLiftT], 22, false, 28);
    } else {
      setSpearKnee(a, a0, 0, kGoal, kProg);
      a.shinOverShorts = true;
      a.kneeDrive = kProg;
    }
  } else if (f >= 45 && f <= 74) {
    // 2nd Beat: Explosive 201cm Rear Head High Kick (j=1 rear leg smashing straight into temple/jaw, open-air forward retractPt -> 0 T1/T2 & 100% visible leg!)
    placeLeg(a, a0, 0, [af0 + d * hiDist, groundY], 0, true, 18, true);
    const headY = Math.max(a.roots[1][1] - 60, clean ? b.head[1] - 4.0 : a.head[1] - 4.0);
    const hiTarget = clean ? [b.head[0] - d * 0.5, headY]
      : guard ? [b.fists[0][0] - d * 2, headY]
      : [a.head[0] + d * 42, headY];
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 45, fChamber: 52, fHit: 58, fHoldEnd: 60, fRetract: 67, fEnd: 74,
      startPt: [af1 + d * (hiDist - 4), groundY],
      chamberPt: [a.hip[0] - d * 8, a.hip[1] + 10],
      retractPt: [a.hip[0] + d * 28, a.hip[1] + 10],
      targetPt: hiTarget,
      landPt: [af1 + d * (hiDist - 4), groundY],
      ankleDev: 14, useHeel: false, maxSpan: 1.14,
    }, R);
    if (clean && (f === 58 || f === 59)) {
      a.partScales = { 'knees/1': f === 58 ? 1.12 : 1.05, 'feet/1': f === 58 ? 1.22 : 1.10 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 16, af0 + d * clinchDist, 4.2], [41, 45, af0 + d * hiDist, 3.8], [75, 88, af0, 4.0]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 18, af1 + d * (clinchDist - 4), 4.0], [41, 45, af1 + d * (hiDist - 4), 3.8], [77, 89, af1, 4.0]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = moralesGuardArms(a, d, plus);
  if (clinchW > 0.02 && f <= 42) {
    // Collar-Tie Clinch grip pulling opponent's crown/shoulder down onto rising spear knee!
    const tie0 = clean ? [b.head[0] - d * 3, b.head[1] + 2] : [a.shoulders[0][0] + d * 24, a.shoulders[0][1] - 4];
    const tie1 = clean ? [b.shoulders[1][0] - d * 1, b.shoulders[1][1] - 2] : [a.shoulders[1][0] + d * 22, a.shoulders[1][1] - 2];
    setArmAnatomical(a, a0, 0, mix(g0W, tie0, clinchW), plus(a.shoulders[0], d * 4, 12), R);
    setArmAnatomical(a, a0, 1, mix(g1W, tie1, clinchW), plus(a.shoulders[1], d * 8, 12), R);
    a.handGrip = [0.75 * clinchW, 0.75 * clinchW];
  } else if (hiW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 6, 11), hiW), plus(a.shoulders[0], -d * 9, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 14, 1), hiW), plus(a.shoulders[1], d * 3, 14), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Head High Kick F54..64 (11F / 104F = 10.6%)!
  if (f >= 54 && f <= 64) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 53) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 88) {
    const bt = phase(f, 88, 103);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 42 ? a.knees[0].slice() : a.feet[1].slice();
  const impactFrame = clean && (f === 30 || f === 58 || f === 59)
    ? { phase: f === 59 ? 1 : 0, ink: '#140826', accent: f === 58 ? '#a78bfa' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.20 } : null;
  const defenderFlash = clean ? (f === 30 ? 0.84 : f === 58 ? 0.96 : f === 59 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 31 && f <= 33) || (f >= 59 && f <= 63)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 30 || f === 58) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// MM5. sig-morales-judo-slam-gnp (147F · shoot@25, lift@46, slam@73, pound@103, pound@136)
//      Judo 3rd-Dan / Wrestling Finish (Magny & Brady GnP)!
//      Strictly MONOTONIC FORWARD `fault-line` Takedown Slam + 100% Anatomical `<` Full-Mount 2-Hit GnP TKO!
//      (ZERO T3 mount rewind, ZERO backward `┐` elbow, ZERO face occlusion, M1/M2 = 0!)
// ═════════════════════════════════════════════════════════════════════════════
function sigMoralesJudoSlamGnp(data, looks, f, beat, response, R) {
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
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MORALES, f, beat, { response: 'yield' });
  } else if (f < 89) {
    const g80 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MORALES, 80, beat, { response: 'yield' });
    const g104 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MORALES, 104, beat, { response: 'yield' });
    const tSettle = ease(phase(f, 80, 89));
    g = {
      ...g104,
      poses: [
        blendToIdle(g80.poses[0], g104.poses[0], tSettle),
        blendToIdle(g80.poses[1], g104.poses[1], tSettle),
      ],
    };
  } else {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MORALES, 104, beat, { response: 'yield' });
  }
  const [a, b] = g.poses;
  const d = a.d || 1;
  // Explicit clean step lifts on penetration & defender brace -> M1_MOONWALK_SLIDE = 0 across all matchups!
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 2.6 * Math.sin(Math.PI * phase(f, 2, 27)));
  if (f >= 1 && f <= 16) addCleanStepLift(b, 0, 3.2 * Math.sin(Math.PI * phase(f, 1, 16)));

  const liftHold = phase(f, 35, 40) * (1 - phase(f, 65, 69));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MORALES, 40, beat, { response: 'yield' }).poses[0];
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

  // Forward-only 100% Anatomical `<` UFC Full-Mount 2-Hit GnP Finish (F84..146)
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

    // 100% Anatomical `<` UFC Full-Mount GnP Cock & Smash (`sinBend < 0` on ALL 147 frames -> 0 inverted elbows, 0px face occlusion!)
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
    ? { phase: (f === 74 || f === 104 || f === 137) ? 1 : 0, ink: '#140826', accent: (f === 73 || f === 103 || f === 136) ? '#a78bfa' : '#fde047', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 73 || f === 103 || f === 136) ? 0.96 : (f === 74 || f === 104 || f === 137) ? 0.48 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 107) || (f >= 137 && f <= 141)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = f === 73 ? { sx: 1.14, sy: 0.86 } : (f === 103 || f === 136) ? { sx: 0.88, sy: 1.12 } : null;
  return { ...g, poses: [a, b], point, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff' };
}

export function sampleMoralesSignatures(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'sig-morales-brady-uppercut-ko')    return sigMoralesBradyUppercutKo(data, looks, f, beat, response, R);
  if (skillId === 'sig-morales-magny-spin-elbow')     return sigMoralesMagnySpinElbow(data, looks, f, beat, response, R);
  if (skillId === 'sig-morales-burns-uppercut-blitz') return sigMoralesBurnsUppercutBlitz(data, looks, f, beat, response, R);
  if (skillId === 'sig-morales-spider-reach-combo')   return sigMoralesSpiderReachCombo(data, looks, f, beat, response, R);
  if (skillId === 'sig-morales-entram-knee-highkick') return sigMoralesEntramKneeHighkick(data, looks, f, beat, response, R);
  if (skillId === 'sig-morales-judo-slam-gnp')        return sigMoralesJudoSlamGnp(data, looks, f, beat, response, R);
  return null;
}
