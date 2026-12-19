// duel-topuria-makhachev.js — 5 Evidence-Based Bidirectional Superfight Scenes (TM1 ~ TM5):
// Ilia "El Matador" Topuria (170cm · 70.3kg · 69" Reach · Undefeated 2-Div UFC Champ · Boxing-Greco KO Artist)
//   vs
// Islam Makhachev (178cm · 84kg · 70.5" Reach · UFC P4P #1 · 2-Div Champ · Dagestani Combat Sambo Master)
//
// Part A — Standing Chess, Kickboxing vs Boxing Pocket, Sprawls & Counter KO (TM1 ~ TM5):
//   TM1. duel-top-mak-range-pocket-blitz       (152F) : Makhachev Teep@22 + Long Jab@46 -> Topuria Deep Slip -> Foreground Liver Rip@70 + Unobstructed Left Hook@94 + Right Cross@118!
//   TM2. duel-top-mak-pocket-check-headkick    (152F) : Topuria V-Step Jab@20 + Right Hook@40 -> Makhachev Check Hook@60 -> Feint + UFC 294 Foreground Temple Headkick KO@94 (KO_04 Side Crumple)!
//   TM3. duel-top-mak-sprawl-uppercut-ko       (156F) : Makhachev Low Single-Leg Dive@28 -> Topuria Heavy Georgian Greco Sprawl@38 -> Rising Chin Uppercut@74 + Rainbow Overhand KO@98 (KO_01 Supine)!
//   TM4. duel-top-mak-calf-kick-catch-counter  (154F) : Topuria Calf Kick@22 + Body Hook@44 + Round Kick@68 -> Makhachev Clean Leg Catch -> Counter Cross@88 + Stepping Clinch Spear Knee@114!
//   TM5. duel-top-mak-pocket-shootout-matador-ko(156F): Topuria UFC 308 45° Center Point-Down -> Right Cross@44 <-> Check Hook@62 -> SIMULTANEOUS CROSS-COUNTER@82 -> Left Hook KO@108 (KO_09 Stiff Plank)!
//
// Strict Compliance:
//   - G0~G8 = 0 · T1~T3 = 0 · M1/M2 = 0 · 0 inverted elbows
//   - Foreground-arm tuck whenever far arm punches, foreground-visible kicks (`frontLeg=1`, `shinOverShorts=true`)
//   - Translucent impact flash (`0.42..0.50`), wide-compressed squash, anti-manic expressions (roar <= 20%, 0 mid-fight smiles)

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4, actor = 0) => ({ kind, frame, power, hand, hold, actor });

// ═════════════════════════════════════════════════════════════════════════════
// SHARED BIOMECHANICS HELPERS (Exported for duel-topuria-makhachev-b.js!)
// ═════════════════════════════════════════════════════════════════════════════
export function addCleanStepLift(p, j, liftPx) {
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

export function enforceAnatomicalElbow(p, base, j, R) {
  if (!p || !p.shoulders || !p.elbows || !p.hands) return;
  const yawC = p.chestYaw || 0, yawT = p.turnAngle || 0;
  if (Math.cos(yawC) < 0.60 || Math.abs(Math.sin(yawC)) > 0.72 || Math.cos(yawT) < 0.60 || Math.abs(Math.sin(yawT)) > 0.72) return;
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

export function setArmAnatomical(p, base, j, wrist, pole, R) {
  R.setArmFlush(p, base, j, wrist, pole);
  enforceAnatomicalElbow(p, base, j, R);
}

export function enforcePairElbows(a, a0, b, b0, R, skipA = false, skipB = false) {
  if (!skipA) {
    enforceAnatomicalElbow(a, a0, 0, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  }
  if (!skipB) {
    enforceAnatomicalElbow(b, b0, 0, R);
    enforceAnatomicalElbow(b, b0, 1, R);
  }
}

export function applyFlatStepLeg(p, base, j, st, R) {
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

export function hitRecoil(f, fHit, fPeak, fEnd, R, onHit = 0.84) {
  if (f < fHit || f >= fEnd) return 0;
  if (f <= fPeak) return onHit + (1 - onHit) * R.phase(f, fHit, fPeak);
  return 1 - R.ease(R.phase(f, fPeak, fEnd));
}

export function strikeWrist(gW, cockW, targetW, f, fStart, fCock, fPeak, fHold, fEnd, R, arcDx = 0, arcDy = 0) {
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

export function strikePole(gP, strikeP, f, fStart, fCock, fHold, fEnd, R) {
  if (f <= fStart || f >= fEnd) return gP;
  if (f < fCock) return R.mix(gP, strikeP, R.ease(R.phase(f, fStart, fCock)));
  if (f <= fHold) return strikeP;
  return R.mix(strikeP, gP, R.ease(R.phase(f, fHold, fEnd)));
}

export function guardArmsFor(p, plus) {
  const d = p.d || 1;
  return {
    g0W: plus(p.shoulders[0], d * 9.0, 2.8),
    g0P: plus(p.shoulders[0], -d * 3.5, 16.0),
    g1W: plus(p.shoulders[1], d * 15.8, 2.0),
    g1P: plus(p.shoulders[1], d * 4.2, 15.0),
    tuck0W: plus(p.shoulders[0], -d * 1.5, 12.6),
    tuck0P: plus(p.shoulders[0], -d * 8.5, 15.5),
  };
}

// Smooth 4-stage continuous kick trajectory (0 early-freeze T2, 0 landing snap T1, 0 flamingo G4!)
export function applySmoothKickLeg(p, base, j, f, cfg, R) {
  const { setKickLeg, placeLeg, phase, ease, mix } = R;
  const {
    fStart, fChamber, fHit, fHoldEnd, fRetract, fEnd,
    startPt, chamberPt, retractPt = chamberPt, targetPt, landPt,
    ankleDev = 16, useHeel = false, maxSpan = 1.13, forceFront = true,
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
    footPt = [targetPt[0] + (p.d || 1) * 1.4 * Math.sin(Math.PI * t), targetPt[1]];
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
      placeLeg(p, base, j, [footPt[0], gY], (1 - groundBlend) * 6, gY >= 139.6, 16, true);
      return;
    }
    straightB = 0.14 * (1 - t);
    curDev = Math.round(ankleDev * 0.65 * (1 - t));
  }

  const tLift = phase(f, fStart, fChamber);
  if (f < fStart + 2 && tLift < 0.26) {
    placeLeg(p, base, j, footPt, 6 * tLift, false, 16, true);
    return;
  }

  setKickLeg(p, base, j, footPt, curDev, useHeel, maxSpan, straightB);
  if (forceFront) p.frontLeg = j;
  p.shinOverShorts = true;
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — Part A (TM1 ~ TM5)
// ═════════════════════════════════════════════════════════════════════════════
export const DUEL_TOPURIA_MAKHACHEV_DEFS = [
  {
    id: 'duel-top-mak-range-pocket-blitz',
    ownerId: 'ilia_topuria',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ①] 원거리 팁·잽 견제 ↔ 딥 슬립 포켓 3연 폭격',
    tier: 6,
    count: 152,
    description: '마카체프가 AKA 팁킥과 긴 앞손 잽으로 거리를 묶자, 토푸리아가 잽을 극저각 아웃사이드 슬립으로 빠져나가며 딥 크라우치 리버 훅 → 비가림 레프트 훅 → 파워 라이트 크로스 3연타로 포켓을 접수한다.',
    beats: [
      b('front', 22, 2, 0, 3, 1),
      b('straight', 46, 2, 1, 2, 1),
      b('body', 70, 3, 0, 3, 0),
      b('hook', 94, 4, 1, 4, 0),
      b('straight', 118, 4, 0, 5, 0),
    ],
    poses: [
      [0, '원거리 대치'],
      [22, '★마카체프 프론트 팁킥 거리 견제'],
      [46, '마카체프 잽 ↔ 토푸리아 극저각 슬립!'],
      [70, '★토푸리아 딥 크라우치 리버 바디 립!'],
      [94, '★토푸리아 상승 카운터 레프트 훅!'],
      [118, '★★엘 마타도르 풀익스텐션 라이트 크로스!!'],
      [151, '가드 복귀'],
    ],
    afterimage: { windows: [[68, 73], [91, 98], [115, 123]], trails: [[3, '#7f1d1d', .22], [1, '#ef4444', .40], [1, '#eab308', .36]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-top-mak-pocket-check-headkick',
    ownerId: 'islam_makhachev',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ②] V스텝 포켓 훅 ↔ 다게스탄 체크훅 · UFC 294 하이킥 KO',
    tier: 6,
    count: 152,
    description: '토푸리아가 V스텝 잽-훅으로 전진 압박하자, 마카체프가 날카로운 카운터 체크 훅으로 거리를 되찾은 뒤 로우 페인트에 이은 UFC 294 전경 채찍 하이킥으로 관자놀이를 직격해 KO시킨다.',
    beats: [
      b('straight', 20, 2, 1, 2, 0),
      b('hook', 40, 3, 0, 3, 0),
      b('hook', 60, 3, 1, 3, 1),
      b('high', 94, 4, 1, 5, 1),
    ],
    poses: [
      [0, '대치'],
      [20, '토푸리아 전진 V스텝 잽'],
      [40, '★토푸리아 포켓 라이트 훅!'],
      [60, '★마카체프 스텝백 카운터 체크 훅!'],
      [78, '마카체프 로우리드 페인트'],
      [94, '★★UFC 294 관자놀이 채찍 하이킥 KO!!'],
      [130, '토푸리아 매트 실신 착지(KO ④)'],
    ],
    afterimage: { windows: [[57, 63], [90, 98]], trails: [[3, '#334155', .22], [1, '#eab308', .42], [1, '#f8fafc', .36]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-top-mak-sprawl-uppercut-ko',
    ownerId: 'ilia_topuria',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ③] 다게스탄 싱글레그 ↔ 그레코 스프롤 · 어퍼컷 · 오버핸드 KO',
    tier: 6,
    count: 156,
    description: '마카체프가 번개 저각 싱글레그로 파고들자, 조지아 그레코로만 기반의 토푸리아가 헤비 스프롤로 태클을 완전 봉쇄한 뒤 일어나는 턱을 수직 어퍼컷과 레인보우 오버핸드로 내리꽂아 측면 팔베개 꿀잠 실신 KO(KO ④)로 잠재운다.',
    beats: [
      b('shoot', 28, 2, 0, 3, 1),
      b('sprawl', 38, 3, 0, 5, 0),
      b('upper', 74, 4, 0, 4, 0),
      b('hook', 98, 4, 0, 5, 0),
    ],
    poses: [
      [0, '대치'],
      [28, '★마카체프 저각 싱글레그 슈트 진입!'],
      [38, '★토푸리아 조지아 그레코 헤비 스프롤 봉쇄!'],
      [62, '클린치 이탈 · 일어서는 순간 포착'],
      [74, '★토푸리아 수직 턱 상승 어퍼컷!'],
      [98, '★★레인보우 오버핸드 라이트 실신 KO!!'],
      [134, '마카체프 팔베개 꿀잠 실신(KO ④)'],
    ],
    afterimage: { windows: [[71, 78], [95, 103]], trails: [[3, '#7f1d1d', .22], [1, '#ef4444', .42], [1, '#fbbf24', .38]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-top-mak-calf-kick-catch-counter',
    ownerId: 'islam_makhachev',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ④] 카프킥 · 바디훅 ↔ 다게스탄 킥캐치 · 카운터 크로스 · 니킥',
    tier: 6,
    count: 154,
    description: '토푸리아의 아웃사이드 카프킥과 바디훅 압박 뒤 날아온 미들킥을 마카체프가 옆구리로 완벽히 캐치한다. 다리를 당겨 중심을 무너뜨린 직후 카운터 크로스와 명치 스피어 니킥으로 복부를 접어버린다.',
    beats: [
      b('calf', 22, 3, 1, 3, 0),
      b('body', 44, 3, 0, 3, 0),
      b('round', 68, 2, 1, 4, 0),
      b('straight', 88, 4, 0, 4, 1),
      b('knee', 114, 4, 1, 5, 1),
    ],
    poses: [
      [0, '킥 레인지 대치'],
      [22, '★토푸리아 아웃사이드 카프킥!'],
      [44, '★토푸리아 딥 바디 훅!'],
      [68, '★토푸리아 미들킥 → 마카체프 옆구리 킥캐치!'],
      [88, '★마카체프 당기기 카운터 파워 크로스!'],
      [114, '★★마카체프 클린치 명치 스피어 니킥!!'],
      [153, '가드 복귀'],
    ],
    afterimage: { windows: [[85, 92], [110, 118]], trails: [[3, '#334155', .22], [1, '#eab308', .40], [1, '#f8fafc', .34]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-top-mak-pocket-shootout-matador-ko',
    ownerId: 'ilia_topuria',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ⑤] 마카체프 선제 크로스 ↔ 포켓 난타전 · 엘 마타도르 레프트 훅 KO',
    tier: 6,
    count: 156,
    description: '마카체프가 전진 파워 크로스와 하이 스트레이트로 선제 압박을 걸자, 토푸리아가 딥 슬립으로 피해 리버 셔블훅을 꽂고 마카체프의 카운터 어퍼컷까지 버텨낸 뒤 UFC 308 레프트 훅으로 턱을 젖혀 경직 대자 실신 KO(KO ⑨)로 끝낸다.',
    beats: [
      b('straight', 22, 3, 0, 3, 1),
      b('straight', 44, 2, 0, 3, 1),
      b('body', 62, 3, 0, 3, 0),
      b('upper', 82, 3, 0, 3, 1),
      b('hook', 104, 4, 1, 5, 0),
    ],
    poses: [
      [0, '대치'],
      [22, '★마카체프 전진 파워 크로스 선제 강타!'],
      [44, '마카체프 추격 스트레이트 ↔ 토푸리아 딥 슬립!'],
      [62, '★토푸리아 크라우칭 리버 셔블훅!'],
      [82, '★마카체프 전경 카운터 어퍼컷 반격!'],
      [104, '★★엘 마타도르 UFC 308 레프트 훅 실신 KO!!'],
      [142, '마카체프 후방 경직 대자 실신 착지(KO ⑨)'],
    ],
    afterimage: { windows: [[59, 65], [101, 109]], trails: [[3, '#7f1d1d', .22], [1, '#ef4444', .42], [1, '#eab308', .38]], both: true },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// TM1. duel-top-mak-range-pocket-blitz (152F)
//      Makhachev (b) Teep@22 + Long Jab@46 -> Topuria (a) Deep Slip@46 ->
//      Deep-Crouch Liver Rip@70 + Unobstructed Rising Left Hook@94 + Right Cross@118!
// ═════════════════════════════════════════════════════════════════════════════
function duelTM1RangePocketBlitz(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 134, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const teepStepB = Math.max(6, Math.round(baseGap - 54 * bLeg));
  const pocketStepA = Math.max(8, Math.round(baseGap - 50 * aLeg));

  // Act 1 (F0..56): Makhachev steps in firing front teep@22 + probing long jab@46; Topuria absorbs teep, slips jab deep!
  // Act 2 (F56..134): Topuria explodes in pocket: Deep-Crouch Liver Rip@70 (clear 44px separation!) -> Rising Left Hook@94 -> Right Cross@118!
  const teepH = hitRecoil(f, 22, 25, 34, R, 0.84);
  const slipA = pulse(f, 39, 46, 55);
  const lvW = pulse(f, 58, 70, 82);
  const hkW = pulse(f, 82, 94, 106);
  const crW = pulse(f, 106, 118, 132);
  const aRet = ease(phase(f, 130, 146));

  const slipStepA = Math.max(4, Math.round((baseGap - teepStepB) - 46 * aLeg));
  const aMove = (
    -5 * teepH
    + slipStepA * whipEase(phase(f, 44, 56))
    + (pocketStepA - slipStepA) * whipEase(phase(f, 64, 80))
    + 6 * crW
  ) * (1 - aRet);
  const aSink = (1.8 * teepH + 9.5 * slipA + 6.5 * lvW - 1.5 * hkW + 2.2 * crW) * aLeg;
  const aLean = -12 * teepH + 14 * slipA + 10 * lvW - 4 * hkW + 13 * crW;
  let a = rigBody(a0, [a0.hip[0] + aMove, a0.hip[1] + aSink], aLean, {
    pelvisDelta: 10 * lvW + 10 * hkW + 14 * crW,
    headDelta: -aLean * 0.30,
  });

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
    [22, 29, af0 - 5, 3.2], [44, 55, af0 + slipStepA, 3.8], [64, 78, af0 + pocketStepA, 3.8], [104, 115, af0 + pocketStepA + 6, 3.6], [130, 144, af0, 3.8],
  ], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
    [24, 31, af1 - 5, 3.2], [46, 57, af1 + slipStepA, 3.6], [66, 80, af1 + pocketStepA, 3.6], [106, 117, af1 + pocketStepA + 5, 3.6], [132, 146, af1, 3.8],
  ], f, R), R);

  // Makhachev (b): Teep@22 -> Extended FOREGROUND Jab@46 (clearly over Topuria's slip!) -> Lingering Rib-Crumple on Liver@70..92 -> Natural Stagger on Hook@94 & Cross@118!
  const teepW = pulse(f, 10, 22, 34);
  const bJabW = pulse(f, 36, 46, 56);
  const bLvH = hitRecoil(f, 70, 74, 94, R, 0.86);
  const bHkH = hitRecoil(f, 94, 98, 117, R, 0.86);
  const bCrH = f < 118 ? 0 : f <= 130 ? 1.0 : 1 - ease(phase(f, 130, 146));
  const bRet = ease(phase(f, 132, 148));

  const bStep = (-teepStepB * whipEase(phase(f, 3, 14)) * (1 - ease(phase(f, 58, 72))) + 4 * bLvH + 18 * whipEase(phase(f, 119, 130))) * (1 - bRet);
  const bSink = (1.5 * teepW + 6.5 * bLvH + 2.5 * bHkH) * bLeg;
  const bLean = -10 * teepW + 10 * bJabW + 11 * bLvH - 19 * bHkH - 27 * bCrH;
  let b = rigBody(b0, [b0.hip[0] + bStep, b0.hip[1] + bSink], bLean, {
    pelvisDelta: -8 * teepW + 8 * bLvH - 12 * bCrH,
    headDelta: 7 * bLvH - 24 * bHkH - 32 * bCrH,
  });
  if (bCrH > 0.35) snapHead(b, 4.8 * bCrH, -3.2 * bCrH);

  // Makhachev legs: Lead front teep (j=0) at F10..34, grounded steps otherwise!
  if (f >= 10 && f <= 34) {
    placeLeg(b, b0, 1, [bf1 - teepStepB + 3, groundY], 0, true, 18, true);
    const tpTarg = [a.hip[0] + 3.0, a.hip[1] - 11.0];
    applySmoothKickLeg(b, b0, 0, f, {
      fStart: 10, fChamber: 16, fHit: 22, fHoldEnd: 25, fRetract: 29, fEnd: 34,
      startPt: [bf0 - teepStepB, groundY],
      chamberPt: [b.hip[0] - 12, b.hip[1] + 13],
      targetPt: tpTarg,
      landPt: [bf0 - teepStepB, groundY],
      ankleDev: 14, useHeel: true, maxSpan: 1.08,
    }, R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [
      [3, 13, bf0 - teepStepB, 3.6], [60, 74, bf0, 3.6], [119, 130, bf0 + 18, 3.4], [133, 146, bf0, 3.8],
    ], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [
      [5, 15, bf1 - teepStepB + 3, 3.6], [62, 76, bf1, 3.6], [121, 132, bf1 + 18, 3.4], [135, 148, bf1, 3.8],
    ], f, R), R);
  }

  // Makhachev arms: Extended FOREGROUND Straight/Jab (j=0) right over Topuria's slip@46 -> Natural bent-arm stunned recoil (ZERO stiff horizontal rear rod!)
  const bg = guardArmsFor(b, plus);
  if (f >= 36 && f <= 56) {
    const jTarg = [a.head[0] - 6.0, Math.min(b.head[1] + 2.0, a.head[1] - 6.5)];
    const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], 5.0, 3.5), jTarg, f, 36, 41, 46, 49, 56, R);
    applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], -5.0, 13.5), f, 36, 41, 49, 56, R), { drive: w0.drive }, R);
    setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
  } else if (f >= 70 && f <= 140) {
    const rw = Math.max(bLvH, bHkH, bCrH);
    const isBodyStagger = bLvH > 0.25 && f < 94;
    const isCrossHit = bCrH > 0.35;
    // Natural bent staggered arms (distinct for body vs hook vs cross — ZERO stiff straight-back rod!)
    const w0 = isBodyStagger ? plus(b.hip, -5, -4) : isCrossHit ? plus(b.shoulders[0], -6, 13) : plus(b.shoulders[0], -10, 6);
    const p0 = isBodyStagger ? plus(b.shoulders[0], 2, 13) : plus(b.shoulders[0], 2, 14);
    const w1 = isBodyStagger ? plus(b.hip, -9, -2) : isCrossHit ? plus(b.shoulders[1], -12, 8) : plus(b.shoulders[1], -6, -3);
    const p1 = plus(b.shoulders[1], 1, 13);
    blendDefArmsToIdle(b, b0, w0, p0, w1, p1, 1 - rw, R);
  } else {
    setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
    setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
  }

  // Topuria arms: Guard -> Deep-Crouch Liver Rip (j=0, F58..82) -> Unobstructed Rising Left Hook (j=1, right tucked!, F82..106) -> Heavy Cross (j=0, F106..132)!
  const ag = guardArmsFor(a, plus);
  const tLiver = [b.hip[0] - 2.0, b.hip[1] - 9.0];
  const tJaw = [b.head[0] - 0.8, b.head[1] + 2.0];

  if (f >= 82 && f <= 106) {
    const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], 4.5, 4.5), tJaw, f, 82, 88, 94, 98, 106, R, 4.5, -4.5);
    applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], 7, 13), f, 82, 88, 98, 106, R), {
      drive: w1.drive, gloveLen: (f === 94 || f === 95) ? 1.30 : 1.0, gloveWid: (f === 94 || f === 95) ? 1.18 : 1.0,
    }, R);
  } else {
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  }

  if (f >= 58 && f <= 82) {
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -3.5, 16.0), tLiver, f, 58, 64, 70, 74, 82, R, 2.5, 6.5);
    applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 3, 21), f, 58, 64, 74, 82, R), {
      drive: w0.drive, gloveLen: (f === 70 || f === 71) ? 1.28 : 1.0, gloveWid: (f === 70 || f === 71) ? 1.16 : 1.0,
    }, R);
  } else if (f >= 106 && f <= 132) {
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -5.0, 3.5), tJaw, f, 106, 112, 118, 123, 132, R, 0, -1.5);
    applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 5, 13.5), f, 106, 112, 123, 132, R), {
      drive: w0.drive, gloveLen: (f === 118 || f === 119) ? 1.38 : 1.0, gloveWid: (f === 118 || f === 119) ? 1.22 : 1.0, stretch: f === 118 ? 0.14 : 0,
    }, R);
  } else if (hkW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, hkW), mix(ag.g0P, ag.tuck0P, hkW), R);
  } else {
    setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
  }

  // Expressions (roar <= 15%, 0 mid-fight smiles!)
  a.hurt = (f >= 22 && f <= 27) ? 1 : 0;
  a.expression = a.hurt ? 'hurt' : (f >= 38 && f <= 132 ? 'fierce' : 0);
  a.roar = (f >= 114 && f <= 125) ? 1 : 0; // 12F / 152F = 7.9%
  b.hurt = (f >= 70 && f <= 76) || (f >= 94 && f <= 101) || (f >= 118 && f <= 134) ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : (f >= 12 && f <= 66 ? 'fierce' : 0);
  b.roar = (f >= 20 && f <= 26) ? 1 : 0;

  if (f >= 136) {
    const bt = phase(f, 136, 151);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 34 ? b.feet[0].slice() : f <= 56 ? b.fists[1].slice() : f <= 82 ? a.fists[0].slice() : f <= 106 ? a.fists[1].slice() : a.fists[0].slice();
  const hitVictim = f <= 56 ? 0 : 1;
  const isHit = f === 22 || f === 70 || f === 94 || f === 95 || f === 118 || f === 119;
  const impactFrame = isHit ? { phase: (f === 95 || f === 119) ? 1 : 0, ink: '#14080a', accent: f >= 118 ? '#ef4444' : '#eab308', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 } : null;
  const defenderFlash = (f === 22 || f === 70) ? 0.42 : f === 94 ? 0.46 : f === 118 ? 0.50 : (f === 95 || f === 119) ? 0.24 : 0;
  const hitstopJitter = ((f >= 71 && f <= 73) || (f >= 95 && f <= 98) || (f >= 119 && f <= 123)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = (f === 70 || f === 94 || f === 118) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// TM2. duel-top-mak-pocket-check-headkick (152F)
//      Topuria (a) V-Step Jab@20 + Right Hook@40 -> Makhachev (b) Counter Check Hook@60 ->
//      Low Feint@78 + UFC 294 Foreground Temple Headkick KO@94 -> Official KO #4 Side Crumple!
// ═════════════════════════════════════════════════════════════════════════════
function duelTM2PocketCheckHeadkick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, ensureShortsSafe, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], 140.4);

  const baseGap = b0.hip[0] - a0.hip[0];
  const blitzDist = Math.max(10, Math.round(baseGap - 46 * aLeg));

  function buildPreKo(fr) {
    // Topuria blitzes in (F4..52): Jab@20 (j=1) + Right Hook@40 (j=0) -> caught by Check Hook@60 -> blasted by Headkick@94!
    const aStep = blitzDist * whipEase(phase(fr, 4, 18)) - 8 * whipEase(phase(fr, 61, 74)) - 12 * whipEase(phase(fr, 95, 105));
    const jabW = pulse(fr, 10, 20, 30);
    const rhW = pulse(fr, 29, 40, 52);
    const aCkH = hitRecoil(fr, 60, 64, 78, R, 0.86);
    const aHkH = fr < 94 ? 0 : Math.min(1.0, 0.24 + 0.76 * phase(fr, 94, 98));

    const aLean = 8 * jabW + 12 * rhW - 22 * aCkH - 34 * aHkH;
    const a = rigBody(a0, [a0.hip[0] + aStep, a0.hip[1] + (2.0 * rhW + 2.5 * aCkH) * aLeg], aLean, {
      pelvisDelta: 8 * jabW + 12 * rhW - 14 * aHkH,
      headDelta: -26 * aCkH - 38 * aHkH,
    });
    if (aHkH > 0.35) snapHead(a, -5.2 * aHkH, -3.5 * aHkH);

    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
      [4, 16, af0 + blitzDist, 3.8], [61, 73, af0 + blitzDist - 8, 3.4], [95, 104, af0 + blitzDist - 20, 3.4],
    ], fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
      [6, 18, af1 + blitzDist, 3.6], [63, 75, af1 + blitzDist - 8, 3.4], [96, 105, af1 + blitzDist - 20, 3.4],
    ], fr, R), R);

    // Makhachev absorbs/rolls Topuria's blitz, lands Counter Check Hook@60 (j=1), steps to 44px kicking range, Feints@78, Whips Temple Headkick@94 (j=1)!
    const bH1 = hitRecoil(fr, 20, 23, 31, R, 0.78);
    const bH2 = hitRecoil(fr, 40, 44, 54, R, 0.84);
    const bCkW = pulse(fr, 50, 60, 72);
    const bFeintW = pulse(fr, 71, 78, 84);
    const bHiW = pulse(fr, 81, 94, 110);
    const bBackX = 6 * whipEase(phase(fr, 41, 52)) - 7 * whipEase(phase(fr, 76, 86)) + 1.5 * bHiW;

    const bLean = -10 * bH1 - 16 * bH2 + 6 * bCkW + 9 * bFeintW - 24 * bHiW;
    const b = rigBody(b0, [b0.hip[0] + bBackX, b0.hip[1] + (3.6 * bFeintW - 4.2 * bHiW) * bLeg], bLean, {
      pelvisDelta: -8 * bCkW - 16 * bHiW,
      headDelta: -18 * bH2 - bLean * 0.32,
    });
    b.hipYaw = -0.34 * bHiW;

    if (fr >= 81 && fr <= 110) {
      placeLeg(b, b0, 0, [bf0 - 1, groundY], 0, true, 18, true);
      const headY = Math.max(b.roots[1][1] - 58, a.head[1] - 4.5);
      const hiTarget = [a.head[0] + 2.0, headY];
      applySmoothKickLeg(b, b0, 1, fr, {
        fStart: 81, fChamber: 88, fHit: 94, fHoldEnd: 98, fRetract: 104, fEnd: 110,
        startPt: [bf1 + 6, groundY],
        chamberPt: [b.hip[0] - 12, b.hip[1] + 5],
        targetPt: hiTarget,
        landPt: [bf1 + 6, groundY],
        ankleDev: 16, useHeel: false, maxSpan: 1.15,
      }, R);
      if (fr === 94 || fr === 95) {
        b.partScales = { 'knees/1': fr === 94 ? 1.12 : 1.05, 'feet/1': fr === 94 ? 1.22 : 1.10 };
      }
    } else {
      applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[41, 52, bf0 + 6, 3.6], [76, 84, bf0 - 1, 3.4]], fr, R), R);
      applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[43, 54, bf1 + 6, 3.6]], fr, R), R);
    }

    // Topuria arms
    const ag = guardArmsFor(a, plus);
    const bJaw = [b.head[0] + 1.0, b.head[1] + 2.0];
    if (fr >= 10 && fr <= 30) {
      const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], 4.5, 4.0), bJaw, fr, 10, 15, 20, 23, 30, R);
      applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], 6, 13), fr, 10, 15, 23, 30, R), { drive: w1.drive }, R);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, jabW), mix(ag.g0P, ag.tuck0P, jabW), R);
    } else if (fr >= 29 && fr <= 52) {
      const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -5.0, 3.5), bJaw, fr, 29, 34, 40, 44, 52, R, 4.5, -3.5);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 5, 13.5), fr, 29, 34, 44, 52, R), {
        drive: w0.drive, gloveLen: (fr === 40 || fr === 41) ? 1.28 : 1.0, gloveWid: (fr === 40 || fr === 41) ? 1.16 : 1.0,
      }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else if (fr >= 60) {
      const rw = Math.max(aCkH, aHkH);
      blendDefArmsToIdle(a, a0, plus(a.shoulders[0], -4, -5), plus(a.shoulders[0], -6, 12), plus(a.shoulders[1], -10, -2), plus(a.shoulders[1], -5, 13), 1 - rw, R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }

    // Makhachev arms
    const bg = guardArmsFor(b, plus);
    const aJaw = [a.head[0] - 0.8, a.head[1] + 2.0];
    if (fr >= 50 && fr <= 72) {
      const w1 = strikeWrist(bg.g1W, plus(b.shoulders[1], -4.5, 4.5), aJaw, fr, 50, 55, 60, 64, 72, R, -4.5, -4.5);
      applySigPunch(b, b0, 1, w1.pt, strikePole(bg.g1P, plus(b.shoulders[1], -7, 13), fr, 50, 55, 64, 72, R), {
        drive: w1.drive, gloveLen: (fr === 60 || fr === 61) ? 1.28 : 1.0, gloveWid: (fr === 60 || fr === 61) ? 1.16 : 1.0,
      }, R);
      setArmAnatomical(b, b0, 0, mix(bg.g0W, bg.tuck0W, bCkW), mix(bg.g0P, bg.tuck0P, bCkW), R);
    } else if (bFeintW > 0.02) {
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -22, 11), bFeintW), bg.g1P, R);
      setArmAnatomical(b, b0, 0, mix(bg.g0W, bg.tuck0W, bFeintW), mix(bg.g0P, bg.tuck0P, bFeintW), R);
    } else if (bHiW > 0.02) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], 5, 11), bHiW), plus(b.shoulders[0], 8, 15), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -14, 1), bHiW), plus(b.shoulders[1], -3, 14), R);
    } else {
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    }

    a.hurt = (fr >= 60 && fr <= 68) || fr >= 94 ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 10 && fr <= 54 ? 'fierce' : 0);
    a.roar = (fr >= 38 && fr <= 44) ? 1 : 0;
    b.hurt = (fr >= 20 && fr <= 25) || (fr >= 40 && fr <= 47) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 50 ? 'fierce' : 0);
    b.roar = (fr >= 90 && fr <= 102) ? 1 : 0; // 13F / 152F = 8.6%
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (f <= 104) {
    ({ a, b } = buildPreKo(f));
  } else {
    // ACT 3 (F105..151): Topuria collapses BACKWARD cleanly (0 momentum reversal!) into Official KO #6 (KO_06_STANKY_FOLD_LEG — UFC 294 knee-buckle drop!)
    const preEnd = buildPreKo(104);
    a = buildKoCollapsePose(a0, preEnd.a, f, 104, 134, R, 'KO_06_STANKY_FOLD_LEG');
    if (f >= 104 && f <= 112) addCleanStepLift(a, 0, 3.0 * Math.sin(Math.PI * phase(f, 104, 112)));
    a.hurt = 1;
    a.expression = f >= 112 ? 'unconscious' : 'hurt';
    a.koSettled = f >= 134;
    a.koBouncing = f >= 106 && f < 134;

    // Makhachev lands cleanly from headkick (F105..112) -> calm Dagestani step-back walk-off!
    const walkT = ease(phase(f, 112, 134));
    const bx = b0.hip[0] - 1 + 19 * walkT;
    b = rigBody(b0, [bx, b0.hip[1]], -5 * (1 - phase(f, 104, 112)));
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0 - 1, [[112, 124, bf0 + 18, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1 + 6, [[116, 128, bf1 + 20, 3.6]], f, R), R);
    const bg = guardArmsFor(b, plus);
    const relax0 = plus(b.shoulders[0], -2, 14);
    const relax1 = plus(b.shoulders[1], -10, 12);
    setArmAnatomical(b, b0, 0, mix(bg.g0W, relax0, walkT), mix(bg.g0P, plus(b.shoulders[0], 5, 16), walkT), R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, relax1, walkT), mix(bg.g1P, plus(b.shoulders[1], 3, 15), walkT), R);
    if (f <= 112) {
      b = R.blendPosesClean(preEnd.b, b, ease(phase(f, 104, 112)), b0);
    }
    b.expression = f >= 126 ? 0 : 'fierce';
    b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, true, false);
    ensureShortsSafe(b, b0, 0, true, 18); ensureShortsSafe(b, b0, 1, true, 18);
  }

  const point = f <= 30 ? a.fists[1].slice() : f <= 52 ? a.fists[0].slice() : f <= 74 ? b.fists[1].slice() : f <= 110 ? b.feet[1].slice() : [a.hip[0], BUILD_MAT_Y - 2];
  const hitVictim = f <= 52 ? 1 : 0;
  const isHit = f === 20 || f === 40 || f === 60 || f === 94 || f === 95;
  const impactFrame = isHit ? { phase: f === 95 ? 1 : 0, ink: '#0f172a', accent: f >= 94 ? '#eab308' : '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.22 } : null;
  const defenderFlash = (f === 20 || f === 40) ? 0.42 : f === 60 ? 0.46 : f === 94 ? 0.50 : f === 95 ? 0.24 : 0;
  const hitstopJitter = ((f >= 41 && f <= 43) || (f >= 61 && f <= 64) || (f >= 95 && f <= 99)) ? (f % 2 ? 2.6 : -2.2) : 0;
  const defenderSquash = (f === 40 || f === 60 || f === 94) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// TM3. duel-top-mak-sprawl-uppercut-ko (156F)
//      Makhachev (b) Low Single-Leg Dive@28 -> Topuria (a) Heavy Georgian Greco Sprawl@38 ->
//      Rising Chin Uppercut@74 + Sky-High Rainbow Overhand KO@98 -> Official KO #1 Supine!
// ═════════════════════════════════════════════════════════════════════════════
function duelTM3SprawlUppercutKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

  const baseGap = b0.hip[0] - a0.hip[0];
  const shootDistB = Math.max(12, Math.round(baseGap - 46 * bLeg));

  function buildPreKo(fr) {
    // Act 1 (F0..58): Makhachev dives low single-leg@28; Topuria drops heavy Greco sprawl@38, stuffing & popping back up!
    // Act 2 (F58..108): Topuria rips vertical rising uppercut@74 (j=0) + rainbow overhand right@98 (j=0)!
    const sprawlA = pulse(fr, 20, 38, 56);
    const upW = pulse(fr, 62, 74, 86);
    const ovW = pulse(fr, 85, 98, 118);

    const aBack = -14 * sprawlA + 18 * whipEase(phase(fr, 52, 68)) + 10 * whipEase(phase(fr, 86, 98));
    const aSink = (15.5 * sprawlA + 6.5 * pulse(fr, 60, 68, 74) - 4.0 * upW + 3.0 * ovW) * aLeg;
    const aLean = 30 * sprawlA + 6 * pulse(fr, 60, 68, 74) - 10 * upW + 18 * ovW;
    const a = rigBody(a0, [a0.hip[0] + aBack, a0.hip[1] + aSink], aLean, {
      pelvisDelta: 18 * sprawlA + 12 * upW + 16 * ovW,
      headDelta: -aLean * 0.34,
    });

    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
      [20, 36, af0 - 14, 3.8], [52, 68, af0 + 18, 3.8], [86, 97, af0 + 28, 3.6],
    ], fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
      [22, 38, af1 - 16, 3.8], [54, 70, af1 + 16, 3.8], [88, 99, af1 + 25, 3.6],
    ], fr, R), R);

    // Makhachev shoots low (F10..48), gets stuffed into pocket (F48..66), chin launched by Uppercut@74 -> crushed DOWNWARD-FORWARD by Rainbow Overhand@98 straight into curled side-sleep KO ④!
    const bShoot = pulse(fr, 10, 28, 54);
    const bUpH = hitRecoil(fr, 74, 78, 92, R, 0.88);
    const bOvFold = ease(phase(fr, 98, 108));
    const bOvH = fr < 98 ? 0 : 1.0;

    const bRecoverX = -shootDistB + (shootDistB - 26) * ease(phase(fr, 48, 66));
    const bBaseX = fr <= 48 ? -shootDistB * whipEase(phase(fr, 10, 28)) : bRecoverX;
    const bMove = bBaseX + 10 * whipEase(phase(fr, 75, 86)) + 20 * whipEase(phase(fr, 99, 108));
    const bSink = (17.0 * bShoot - 3.0 * bUpH + 12.0 * bOvFold) * bLeg;
    const bLean = 36 * bShoot - 24 * bUpH + 26 * bOvFold;
    const b = rigBody(b0, [b0.hip[0] + bMove, b0.hip[1] + bSink], bLean, {
      pelvisDelta: 16 * bShoot + 14 * bOvFold,
      headDelta: 14 * bShoot - 38 * bUpH + 22 * bOvFold,
    });
    if (bUpH > 0.35) snapHead(b, 3.8 * bUpH, -4.5 * bUpH);
    if (bOvH > 0.35) snapHead(b, 2.2 * bOvH, 3.8 * bOvH);

    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [
      [10, 26, bf0 - shootDistB, 4.0], [48, 64, bf0 - 26, 3.8], [75, 86, bf0 - 16, 3.4], [99, 108, bf0 + 4, 3.6],
    ], fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [
      [13, 29, bf1 - shootDistB + 4, 4.0], [50, 66, bf1 - 24, 3.8], [77, 88, bf1 - 14, 3.4], [100, 108, bf1 + 6, 3.6],
    ], fr, R), R);

    // Topuria arms: Sprawl crossface/underhook stuff (F26..54) -> Vertical Rising Uppercut (j=0, F62..85) -> Sky-High Rainbow Overhand (j=0, F85..118)!
    const ag = guardArmsFor(a, plus);
    const tChin = [b.head[0] - 0.8, b.head[1] + 4.5];
    const tJaw = [b.head[0] - 0.5, b.head[1] + 1.5];

    if (sprawlA > 0.04) {
      // Heavy Greco sprawl hands pressing down onto Makhachev's shoulders/back of head!
      setArmAnatomical(a, a0, 0, mix(ag.g0W, [b.shoulders[0][0] - 2, Math.max(a.shoulders[0][1] + 4, b.shoulders[0][1] - 2)], sprawlA), plus(a.shoulders[0], -2, 14), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, [b.head[0] - 3, Math.max(a.shoulders[1][1] + 4, b.head[1] - 2)], sprawlA), plus(a.shoulders[1], 4, 14), R);
    } else if (fr >= 62 && fr <= 85) {
      const upCock = plus(a.shoulders[0], -2.0, 16.5);
      const w0 = strikeWrist(ag.g0W, upCock, tChin, fr, 62, 68, 74, 78, 85, R, 3.0, 7.5);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 3, 21.5), fr, 62, 68, 78, 85, R), {
        drive: w0.drive, gloveLen: (fr === 74 || fr === 75) ? 1.32 : 1.0, gloveWid: (fr === 74 || fr === 75) ? 1.18 : 1.0,
      }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else if (fr >= 85 && fr <= 118) {
      // Chamber strictly at y=+3.5 (ZERO T1 elbow flip!), sky-high rainbow arc via arcDy = -16.0 inside whip, slow follow-through!
      const ovCock = plus(a.shoulders[0], -6.5, 3.5);
      const w0 = strikeWrist(ag.g0W, ovCock, tJaw, fr, 85, 91, 98, 105, 118, R, 2.0, -16.0);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 2, 11.0), fr, 85, 91, 105, 118, R), {
        drive: w0.drive, gloveLen: (fr === 98 || fr === 99) ? 1.40 : 1.0, gloveWid: (fr === 98 || fr === 99) ? 1.24 : 1.0, stretch: fr === 98 ? 0.16 : 0,
      }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }

    // Makhachev arms: Low single-leg reach (F12..50) -> Uppercut recoil (F74..97) -> Forward-downward crumple (F98..108) into KO ④ pillow tuck!
    const bg = guardArmsFor(b, plus);
    if (bShoot > 0.04) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(a.hip, 6, 8), bShoot), plus(b.shoulders[0], 5, 14), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(a.hip, 2, 10), bShoot), plus(b.shoulders[1], 4, 14), R);
    } else if (fr >= 98) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], -5, 14), bOvFold), plus(b.shoulders[0], 5, 14), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -11, 10), bOvFold), plus(b.shoulders[1], 2, 13), R);
    } else if (fr >= 74) {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], 4, -5), plus(b.shoulders[0], 6, 12), plus(b.shoulders[1], 10, -2), plus(b.shoulders[1], 5, 13), 1 - bUpH, R);
    } else {
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    }

    a.hurt = 0;
    a.expression = (fr >= 24) ? 'fierce' : 0;
    a.roar = (fr >= 94 && fr <= 107) ? 1 : 0; // 14F / 156F = 9.0%
    b.hurt = (fr >= 36 && fr <= 44) || fr >= 74 ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 10 && fr <= 66 ? 'fierce' : 0);
    b.roar = (fr >= 24 && fr <= 30) ? 1 : 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (f <= 108) {
    ({ a, b } = buildPreKo(f));
  } else {
    // ACT 3 (F109..155): Makhachev folds cleanly downward over 28F into Official KO #4 (KO_04_SIDE_CRUMPLE_SLEEP — 100% distinct curled pillow-sleep KO!) while Topuria steps back composed!
    const preEnd = buildPreKo(108);
    b = buildKoCollapsePose(b0, preEnd.b, f, 108, 136, R, 'KO_04_SIDE_CRUMPLE_SLEEP');
    b.hurt = 1;
    b.expression = f >= 116 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 136;
    b.koBouncing = f >= 110 && f < 136;

    const standT = ease(phase(f, 114, 138));
    const ax = a0.hip[0] + 28 - 26 * standT;
    a = rigBody(a0, [ax, a0.hip[1]], 10 * (1 - standT) - 4 * standT);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0 + 28, [[114, 128, af0 + 2, 3.6]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1 + 25, [[118, 132, af1 - 1, 3.6]], f, R), R);
    const ag = guardArmsFor(a, plus);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], 2, 14), standT), mix(ag.g0P, plus(a.shoulders[0], -5, 16), standT), R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], 10, 12), standT), mix(ag.g1P, plus(a.shoulders[1], -3, 15), standT), R);
    if (f <= 118) {
      a = R.blendPosesClean(preEnd.a, a, ease(phase(f, 108, 118)), a0);
    }
    a.expression = f >= 134 ? 0 : 'fierce';
    a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = f <= 56 ? b.shoulders[0].slice() : f <= 108 ? a.fists[0].slice() : [b.hip[0], BUILD_MAT_Y - 2];
  const hitVictim = f <= 34 ? 0 : 1;
  const isHit = f === 38 || f === 74 || f === 75 || f === 98 || f === 99;
  const impactFrame = isHit ? { phase: (f === 75 || f === 99) ? 1 : 0, ink: '#14080a', accent: f >= 98 ? '#ef4444' : '#eab308', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.24 } : null;
  const defenderFlash = f === 38 ? 0.36 : f === 74 ? 0.46 : f === 98 ? 0.50 : (f === 75 || f === 99) ? 0.24 : 0;
  const hitstopJitter = ((f >= 75 && f <= 78) || (f >= 99 && f <= 103)) ? (f % 2 ? 2.6 : -2.2) : 0;
  const defenderSquash = (f === 74 || f === 98) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// TM4. duel-top-mak-calf-kick-catch-counter (154F)
//      Topuria (a) Calf Kick@22 + Body Hook@44 + Round Body Kick@68 ->
//      Makhachev (b) Clean Rib Leg Catch (F68..78) -> Counter Cross@88 + Stepping Spear Knee@114!
// ═════════════════════════════════════════════════════════════════════════════
function duelTM4CalfKickCatchCounter(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, setSpearKnee, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 136, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const kickDistA = Math.max(6, Math.round(baseGap - 54 * aLeg));
  const bodyDistA = kickDistA - 4;

  // Topuria (a): Calf@22 -> Crisp-Pocket Body Hook@44 -> Mid Round Kick@68 (caught!) -> Hit by Cross@88 & FOREGROUND Spear Knee@114 (visibly staggered through F150!)
  const calfW = pulse(f, 10, 22, 34);
  const bodyW = pulse(f, 34, 44, 54);
  const roundW = pulse(f, 55, 68, 82);
  const aCrH = hitRecoil(f, 88, 92, 106, R, 0.86);
  const aKnH = f < 114 ? 0 : f <= 138 ? 1.0 : Math.max(0.42, 1 - 0.58 * ease(phase(f, 138, 153)));
  const aRet = 0;

  const aMove = (
    kickDistA * whipEase(phase(f, 3, 12))
    + (bodyDistA - kickDistA) * pulse(f, 32, 44, 56)
    - 16 * whipEase(phase(f, 89, 98))
    + 2 * whipEase(phase(f, 102, 112))
    - 14 * whipEase(phase(f, 115, 132))
  );
  const aSink = (1.5 * calfW + 8.5 * bodyW - 2.0 * roundW + 10.5 * aKnH) * aLeg;
  const aLean = -10 * calfW + 10 * bodyW - 14 * roundW - 22 * aCrH + 17 * aKnH;
  let a = rigBody(a0, [a0.hip[0] + aMove, a0.hip[1] + aSink], aLean, {
    pelvisDelta: -8 * calfW + 10 * bodyW - 10 * roundW + 12 * aKnH,
    headDelta: -26 * aCrH + 12 * aKnH,
  });
  if (aCrH > 0.35) snapHead(a, -4.5 * aCrH, -2.5 * aCrH);

  // Makhachev (b): Absorbs Calf@22 & Body@44 -> Catches Topuria's Round Kick@68..78 -> Fires Counter Cross@88 -> FOREGROUND-VISIBLE Spear Knee@114!
  const bCalfH = hitRecoil(f, 22, 25, 34, R, 0.78);
  const bBodyH = hitRecoil(f, 44, 48, 58, R, 0.84);
  const catchW = pulse(f, 65, 72, 82);
  const bCrW = pulse(f, 77, 88, 100);
  const bKnW = pulse(f, 101, 114, 130);
  const bRet = ease(phase(f, 136, 152));

  const bStepIn = (-12 * whipEase(phase(f, 76, 90)) - 3 * whipEase(phase(f, 100, 112))) * (1 - 0.45 * bRet);
  const bSink = (2.0 * bCalfH + 6.5 * bBodyH + 2.0 * catchW - 3.5 * bKnW) * bLeg;
  const bLean = 6 * bCalfH + 12 * bBodyH - 4 * catchW + 13 * bCrW - 16 * bKnW;
  let b = rigBody(b0, [b0.hip[0] + bStepIn, b0.hip[1] + bSink], bLean, {
    pelvisDelta: 10 * bBodyH + 14 * bCrW - 12 * bKnW,
    headDelta: 8 * bBodyH - bLean * 0.30,
  });

  // Topuria legs: Foreground-visible Calf Kick@22 (j=1) + Mid Round Kick@68 (j=1, caught at Makhachev's ribs!)
  if (f >= 10 && f <= 34) {
    placeLeg(a, a0, 0, [af0 + kickDistA, groundY], 0, true, 18, true);
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 10, fChamber: 16, fHit: 22, fHoldEnd: 25, fRetract: 29, fEnd: 34,
      startPt: [af1 + kickDistA - 4, groundY],
      chamberPt: [a.hip[0] + 12, a.hip[1] + 20],
      targetPt: [b.knees[0][0] - 2.0, b.knees[0][1] + 8.0],
      landPt: [af1 + kickDistA - 4, groundY],
      ankleDev: 18, useHeel: false, maxSpan: 1.10,
    }, R);
  } else if (f >= 55 && f <= 82) {
    placeLeg(a, a0, 0, [af0 + kickDistA, groundY], 0, true, 18, true);
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 55, fChamber: 62, fHit: 68, fHoldEnd: 75, fRetract: 78, fEnd: 82,
      startPt: [af1 + kickDistA - 4, groundY],
      chamberPt: [a.hip[0] + 12, a.hip[1] + 10],
      targetPt: [b.hip[0] + 2.0, b.hip[1] - 11.0],
      landPt: [af1 + kickDistA - 4, groundY],
      ankleDev: 16, useHeel: false, maxSpan: 1.12,
    }, R);
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
      [3, 12, af0 + kickDistA, 3.6], [33, 42, af0 + bodyDistA, 3.6], [50, 56, af0 + kickDistA, 3.6],
      [89, 98, af0 + kickDistA - 16, 3.4], [115, 130, af0 + kickDistA - 28, 3.4],
    ], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
      [5, 14, af1 + kickDistA - 4, 3.6], [35, 44, af1 + bodyDistA - 4, 3.6], [51, 57, af1 + kickDistA - 4, 3.6],
      [91, 100, af1 + kickDistA - 18, 3.4], [117, 132, af1 + kickDistA - 30, 3.4],
    ], f, R), R);
  }

  // Makhachev legs: Grounded until FOREGROUND Spear Body Knee@114 (j=1)!
  if (bKnW > 0.08) {
    placeLeg(b, b0, 0, [bf0 - 15, groundY], 0, true, 18, true);
    const kneeTarg = [a.hip[0] + 5.0, a.hip[1] - 9.0];
    const kGoal = mix(plus(b.roots[1], -6, 14), kneeTarg, ease(bKnW));
    if (bKnW < 0.28) {
      const kT = bKnW / 0.28;
      placeLeg(b, b0, 1, [bf1 - 13 + (kGoal[0] + 8 - (bf1 - 13)) * kT, groundY + (kGoal[1] + 12 - groundY) * kT], 20, false, 26);
    } else {
      setSpearKnee(b, b0, 1, kGoal);
      b.frontLeg = 1;
      b.shinOverShorts = true;
    }
    if (f === 114 || f === 115) {
      b.kneeDrive = f === 114 ? 1.36 : 1.18;
      b.partScales = { 'roots/1': 1.18, 'knees/1': 1.26 };
    }
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [
      [76, 88, bf0 - 12, 3.6], [100, 108, bf0 - 15, 3.6], [136, 150, bf0 - 8, 3.8],
    ], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [
      [78, 90, bf1 - 12, 3.6], [138, 152, bf1 - 8, 3.8],
    ], f, R), R);
  }

  // Topuria arms
  const ag = guardArmsFor(a, plus);
  if (f >= 34 && f <= 54) {
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -3.5, 15.5), [b.hip[0] - 2.0, b.hip[1] - 9.0], f, 34, 39, 44, 48, 54, R, 2.5, 6.0);
    applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 3, 21), f, 34, 39, 48, 54, R), { drive: w0.drive }, R);
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  } else if (f >= 88) {
    const rw = Math.max(aCrH, aKnH);
    const w0 = aKnH > 0.35 ? plus(a.hip, 6, -3) : plus(a.shoulders[0], -4, -5);
    const w1 = aKnH > 0.35 ? plus(a.hip, 9, -1) : plus(a.shoulders[1], -10, -2);
    blendDefArmsToIdle(a, a0, w0, plus(a.shoulders[0], -6, 12), w1, plus(a.shoulders[1], -5, 13), 1 - rw, R);
  } else {
    setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  }

  // Makhachev arms: Rib Kick Catch (F65..80) -> Counter Rear Cross (j=0, F77..100) -> Collar-Tie Clinch for Spear Knee (F100..130)!
  const bg = guardArmsFor(b, plus);
  if (f >= 65 && f <= 79) {
    const catchPt = [a.ankles[1][0] + 2, a.ankles[1][1] + 2];
    setArmAnatomical(b, b0, 0, mix(bg.g0W, catchPt, catchW), plus(b.shoulders[0], 3, 15), R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -12, 3), catchW), bg.g1P, R);
    b.grip = 0.90 * catchW;
  } else if (f >= 77 && f <= 100) {
    const aJaw = [a.head[0] - 0.8, a.head[1] + 2.0];
    const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], 5.0, 3.5), aJaw, f, 77, 83, 88, 93, 100, R, 0, -1.5);
    applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], -5, 13.5), f, 77, 83, 93, 100, R), {
      drive: w0.drive, gloveLen: (f === 88 || f === 89) ? 1.34 : 1.0, gloveWid: (f === 88 || f === 89) ? 1.20 : 1.0,
    }, R);
    setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
  } else if (bKnW > 0.04) {
    const tieW = ease(bKnW);
    setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(a.shoulders[0], 4, -4), tieW), plus(b.shoulders[0], -2, 13), R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(a.head, 5, -3), tieW), plus(b.shoulders[1], -5, 12), R);
    b.grip = 0.88 * tieW;
  } else {
    setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
    setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
  }

  a.hurt = (f >= 88 && f <= 96) || f >= 114 ? 1 : 0;
  a.expression = a.hurt ? 'hurt' : (f >= 12 && f <= 76 ? 'fierce' : 0);
  a.roar = (f >= 42 && f <= 47) ? 1 : 0;
  b.hurt = (f >= 44 && f <= 50) ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : (f >= 64 ? 'fierce' : 0);
  b.roar = (f >= 110 && f <= 122) ? 1 : 0; // 13F / 154F = 8.4%
  enforcePairElbows(a, a0, b, b0, R);

  // Draw Makhachev (slot 1) IN FRONT OF Topuria (slot 0) from F98 onward -> 100% UNOBSTRUCTED FOREGROUND SPEAR KNEE!
  const kneeContact = [b.knees[1][0] - 2.0, b.knees[1][1] - 1.0];
  const point = f <= 34 ? a.feet[1].slice() : f <= 54 ? a.fists[0].slice() : f <= 78 ? a.feet[1].slice() : f <= 100 ? b.fists[0].slice() : kneeContact;
  const hitVictim = f <= 54 ? 1 : 0;
  const isHit = f === 22 || f === 44 || f === 68 || f === 88 || f === 89 || f === 114 || f === 115;
  const impactFrame = isHit ? { phase: (f === 89 || f === 115) ? 1 : 0, ink: '#0f172a', accent: f >= 88 ? '#eab308' : '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 22 || f === 44 || f === 68) ? 0.38 : f === 88 ? 0.46 : f === 114 ? 0.50 : (f === 89 || f === 115) ? 0.24 : 0;
  const hitstopJitter = ((f >= 89 && f <= 92) || (f >= 115 && f <= 119)) ? (f % 2 ? 2.5 : -2.1) : 0;
  const defenderSquash = (f === 88 || f === 114) ? { sx: 1.12, sy: 0.88 } : null;
  const order = f >= 98 ? [0, 1] : [1, 0];
  const layers = f >= 98 ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// TM5. duel-top-mak-pocket-shootout-matador-ko (156F) — TRUE TWO-WAY POCKET FIREFIGHT!
//      Act 1: Makhachev FOREGROUND Power Cross@22 (order=[0,1]!) -> Follow-up Foreground Straight@44 (Topuria Deep Slip!)
//      Act 2: Topuria Liver Shovel Hook@62 -> Makhachev FOREGROUND Counter Rising Uppercut@82 (order=[0,1]!) ->
//      Act 3: Topuria Planted UFC 308 Lead Left Hook@104 (snaps taller Makhachev's chin UP-BACK, ZERO height inversion!) ->
//             Official KO #9 (`KO_09_OVEREEM_STIFF_PLANK` supine stiff board — 100% opposite orientation from TM3's curled prone KO ④!)
// ═════════════════════════════════════════════════════════════════════════════
function duelTM5PocketShootoutMatadorKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

  const baseGap = b0.hip[0] - a0.hip[0];
  const clashDistA = Math.max(8, Math.round((baseGap - 46 * aLeg) * 0.45));
  const clashDistB = Math.max(10, Math.round((baseGap - 46 * bLeg) * 0.55));

  function buildPreKo(fr) {
    const aCrH = hitRecoil(fr, 22, 25, 32, R, 0.80);
    const aSlip = pulse(fr, 37, 44, 53);
    const aBodyW = pulse(fr, 52, 62, 72);
    const aUpH = hitRecoil(fr, 82, 85, 93, R, 0.86);
    const aFinW = pulse(fr, 92, 104, 118);

    // Topuria plants athletically LOW (aSink >= +2.2 on F104 so shorter Topuria NEVER looms taller than Makhachev!)
    const aStep = clashDistA * whipEase(phase(fr, 8, 22)) - 4 * aCrH + 5 * whipEase(phase(fr, 52, 62)) - 4 * aUpH + 6 * whipEase(phase(fr, 92, 104));
    const aSink = (1.5 * aCrH + 11.0 * aSlip + 7.5 * aBodyW + 2.5 * aFinW) * aLeg;
    const aLean = -14 * aCrH + 16 * aSlip + 11 * aBodyW - 18 * aUpH + 5 * aFinW;
    const a = rigBody(a0, [a0.hip[0] + aStep, a0.hip[1] + aSink], aLean, {
      pelvisDelta: 12 * aBodyW + 16 * aFinW,
      headDelta: -18 * aCrH - 24 * aUpH - aLean * 0.22,
    });
    if (aUpH > 0.35) snapHead(a, -4.0 * aUpH, -3.5 * aUpH);

    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
      [8, 20, af0 + clashDistA, 3.8], [52, 62, af0 + clashDistA + 5, 3.6], [92, 103, af0 + clashDistA + 9, 3.6],
    ], fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
      [10, 22, af1 + clashDistA, 3.6], [54, 64, af1 + clashDistA + 5, 3.6], [94, 105, af1 + clashDistA + 8, 3.6],
    ], fr, R), R);

    // Makhachev (Right) ATTACKS FIRST with Foreground Cross@22 + Foreground Straight@44 + Foreground Uppercut@82,
    // then gets chin LAUNCHED UP-BACK by Topuria's Lead Left Hook@104 -> straight back into Official KO #9 Supine Plank!
    const bCrW = pulse(fr, 10, 22, 32);
    const bStrW = pulse(fr, 34, 44, 54);
    const bBodyH = hitRecoil(fr, 62, 66, 75, R, 0.84);
    const bUpW = pulse(fr, 72, 82, 92);
    const bKoH = fr < 104 ? 0 : Math.min(1.0, 0.45 + 0.55 * phase(fr, 104, 114));

    const bStep = -clashDistB * whipEase(phase(fr, 4, 18)) + 5 * bBodyH + 14 * whipEase(phase(fr, 105, 114));
    const bSink = (2.0 * bCrW + 1.5 * bStrW + 7.5 * bBodyH + 4.5 * pulse(fr, 71, 77, 82) - 1.5 * bKoH) * bLeg;
    const bLean = 12 * bCrW + 10 * bStrW + 14 * bBodyH - 6 * bUpW - 28 * bKoH; // Snaps UP-BACK clearly on F104 -> smooth into KO_09 Supine!
    const b = rigBody(b0, [b0.hip[0] + bStep, b0.hip[1] + bSink], bLean, {
      pelvisDelta: 12 * bCrW + 10 * bStrW + 12 * bBodyH - 14 * bKoH,
      headDelta: 10 * bBodyH - 36 * bKoH,
    });
    if (bKoH > 0.35) snapHead(b, 5.5 * bKoH, -4.5 * bKoH);

    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [
      [4, 17, bf0 - clashDistB, 3.8], [105, 114, bf0 - clashDistB + 14, 3.6],
    ], fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [
      [6, 19, bf1 - clashDistB, 3.6], [106, 114, bf1 - clashDistB + 14, 3.6],
    ], fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    const bLiver = [b.hip[0] - 2.0, b.hip[1] - 9.0];
    const bChin = [b.head[0] - 1.2, b.head[1] + 2.5];
    const aHead = [a.head[0] + 1.2, a.head[1] + 2.0];
    const aChin = [a.head[0] + 1.0, a.head[1] + 4.5];

    // Topuria arms: Tight Guard/Slip -> Liver Shovel Hook (j=0, F62) -> UFC 308 Lead Left Hook KO (j=1, right tucked!, F104)!
    if (fr >= 52 && fr <= 72) {
      const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -3.5, 16.0), bLiver, fr, 52, 57, 62, 66, 72, R, 2.5, 6.5);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 3, 21), fr, 52, 57, 66, 72, R), {
        drive: w0.drive, gloveLen: (fr === 62 || fr === 63) ? 1.30 : 1.0, gloveWid: (fr === 62 || fr === 63) ? 1.18 : 1.0,
      }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else if (fr >= 92 && fr <= 118) {
      const hkCock = plus(a.shoulders[1], 3.5, 5.0);
      const w1 = strikeWrist(ag.g1W, hkCock, bChin, fr, 92, 98, 104, 110, 118, R, 5.5, -3.5);
      applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], 7, 13), fr, 92, 98, 110, 118, R), {
        drive: w1.drive, gloveLen: (fr === 104 || fr === 105) ? 1.38 : 1.0, gloveWid: (fr === 104 || fr === 105) ? 1.22 : 1.0, stretch: fr === 104 ? 0.14 : 0,
      }, R);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, aFinW), mix(ag.g0P, ag.tuck0P, aFinW), R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }

    // Makhachev arms: FOREGROUND Power Cross@22 (`j=0`) -> FOREGROUND High Straight@44 (`j=0` cleanly above Topuria's slip!) ->
    //                 FOREGROUND Counter Rising Uppercut@82 (`j=0`) -> Backward stunned flail on F104 KO!
    if (fr >= 10 && fr <= 32) {
      const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], 5.5, 4.0), aHead, fr, 10, 16, 22, 26, 32, R);
      applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], -5.0, 13.5), fr, 10, 16, 26, 32, R), {
        drive: w0.drive, gloveLen: (fr === 22 || fr === 23) ? 1.28 : 1.0, gloveWid: (fr === 22 || fr === 23) ? 1.16 : 1.0,
      }, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    } else if (fr >= 34 && fr <= 54) {
      // High foreground straight sailing unmistakably OVER Topuria's deep slip!
      const overTarget = [a.head[0] - 8.0, Math.min(b.head[1] + 1.0, a.head[1] - 8.0)];
      const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], 4.5, 3.0), overTarget, fr, 34, 39, 44, 48, 54, R);
      applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], -5.0, 13.0), fr, 34, 39, 48, 54, R), { drive: w0.drive }, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    } else if (fr >= 72 && fr <= 92) {
      const upCock = plus(b.shoulders[0], 2.0, 16.5);
      const w0 = strikeWrist(bg.g0W, upCock, aChin, fr, 72, 77, 82, 86, 92, R, -3.5, 7.5);
      applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], -3, 21), fr, 72, 77, 86, 92, R), {
        drive: w0.drive, gloveLen: (fr === 82 || fr === 83) ? 1.32 : 1.0, gloveWid: (fr === 82 || fr === 83) ? 1.18 : 1.0,
      }, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    } else if (fr >= 104) {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], 2, 11), plus(b.shoulders[0], 6, 15), plus(b.shoulders[1], 8, 9), plus(b.shoulders[1], 5, 14), 1 - bKoH, R);
    } else {
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    }

    a.hurt = (fr >= 22 && fr <= 27) || (fr >= 82 && fr <= 88) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 12 ? 'fierce' : 0);
    a.roar = (fr >= 101 && fr <= 113) ? 1 : 0; // 13F / 156F = 8.3%
    b.hurt = (fr >= 62 && fr <= 69) || fr >= 104 ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 10 ? 'fierce' : 0);
    b.roar = (fr >= 79 && fr <= 85) ? 1 : 0; // 7F / 156F = 4.5%
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (f <= 114) {
    ({ a, b } = buildPreKo(f));
  } else {
    // ACT 3 (F115..155): Makhachev collapses BACKWARD into Official KO #9 (`KO_09_OVEREEM_STIFF_PLANK` — stiff-legged supine board,
    // 100% opposite orientation from TM3's curled face-down KO ④ AND opposite side/legs from TM2's left bent-leg KO ⑥!)
    const preEnd = buildPreKo(114);
    b = buildKoCollapsePose(b0, preEnd.b, f, 114, 142, R, 'KO_09_OVEREEM_STIFF_PLANK');
    b.hurt = 1;
    b.expression = f >= 122 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 142;
    b.koBouncing = f >= 116 && f < 142;

    const standT = ease(phase(f, 115, 138));
    const ax = a0.hip[0] + clashDistA + 9 - 26 * standT;
    a = rigBody(a0, [ax, a0.hip[1]], -5 * standT);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0 + clashDistA + 9, [[115, 131, af0 + clashDistA - 17, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1 + clashDistA + 8, [[119, 135, af1 + clashDistA - 18, 3.8]], f, R), R);
    const ag = guardArmsFor(a, plus);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], 2, 14), standT), mix(ag.g0P, plus(a.shoulders[0], -5, 16), standT), R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], 10, 12), standT), mix(ag.g1P, plus(a.shoulders[1], -3, 15), standT), R);
    if (f <= 122) {
      a = R.blendPosesClean(preEnd.a, a, ease(phase(f, 114, 122)), a0);
    }
    a.expression = f >= 138 ? 0 : 'fierce';
    a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  // Dynamic Z-order: draw Makhachev (slot 1) IN FRONT during his foreground Cross@22, Straight@44, and Counter Uppercut@82 so his attacks are 100% UNOBSTRUCTED!
  const bInFront = (f >= 10 && f <= 52) || (f >= 72 && f <= 91);
  const order = bInFront ? [0, 1] : [1, 0];
  const layers = bInFront ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];

  const point = f <= 54 ? b.fists[0].slice() : f <= 72 ? a.fists[0].slice() : f <= 92 ? b.fists[0].slice() : f <= 114 ? a.fists[1].slice() : [b.hip[0], BUILD_MAT_Y - 2];
  const hitVictim = (f >= 10 && f <= 54) || (f >= 72 && f <= 92) ? 0 : 1;
  const isHit = f === 22 || f === 62 || f === 82 || f === 104 || f === 105;
  const impactFrame = isHit ? { phase: f === 105 ? 1 : 0, ink: '#14080a', accent: f >= 104 ? '#ef4444' : '#eab308', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 } : null;
  const defenderFlash = (f === 22 || f === 62 || f === 82) ? 0.44 : f === 104 ? 0.50 : f === 105 ? 0.24 : 0;
  const hitstopJitter = ((f >= 23 && f <= 25) || (f >= 63 && f <= 65) || (f >= 83 && f <= 85) || (f >= 105 && f <= 110)) ? (f % 2 ? 2.6 : -2.2) : 0;
  const defenderSquash = (f === 22 || f === 62 || f === 82 || f === 104) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
}

export function sampleDuelTopuriaMakhachev(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'duel-top-mak-range-pocket-blitz')        return duelTM1RangePocketBlitz(data, looks, f, beat, response, R);
  if (skillId === 'duel-top-mak-pocket-check-headkick')     return duelTM2PocketCheckHeadkick(data, looks, f, beat, response, R);
  if (skillId === 'duel-top-mak-sprawl-uppercut-ko')        return duelTM3SprawlUppercutKo(data, looks, f, beat, response, R);
  if (skillId === 'duel-top-mak-calf-kick-catch-counter')   return duelTM4CalfKickCatchCounter(data, looks, f, beat, response, R);
  if (skillId === 'duel-top-mak-pocket-shootout-matador-ko')return duelTM5PocketShootoutMatadorKo(data, looks, f, beat, response, R);
  return null;
}
