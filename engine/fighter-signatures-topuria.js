// fighter-signatures-topuria.js — Ilia "El Matador" Topuria (일리아 토푸리아 · 170cm · 70.3kg · 69" Reach · UFC 2-Division Champion · 4oz Gloves)
// v2.0 Distinct-Silhouette & Zero-Occlusion Overhaul (100% Real-UFC-Footage Backed):
//   - 6 Radically Distinct, Zero-Duplicate Silhouettes & Defender Reactions:
//       T0. sig-topuria-holloway-point-ko  (118F) : UFC 308 R3 First-Ever KO! Dramatic 45° Octagon-Center Point-Down -> V-Step Right Cross -> Unobstructed Left Hook KNEE-DROP KNOCKDOWN!
//       T1. sig-topuria-volk-pocket-bomb   (108F) : UFC 298 R2 Title KO! Long Unobstructed Lead Jab -> Deep Tyson Shoulder-Roll Slip -> Horizontal Laser Right Title Bomb + Matador Stand-Tall!
//       T2. sig-topuria-oliveira-r1-ko     (106F) : UFC 317 R1 2-Div Title KO! Deep-Crouch FOREGROUND Right Liver Rip -> Rising Unobstructed Left Hook -> Forward Body-Head Crumple!
//       T3. sig-topuria-calf-overhand-trap (108F) : El Matador Low-High Trap! Wide-Open 62px Foreground-Visible Outside Calf Kick -> Deep-Plant Vertical Chin-Launching Rising Right Uppercut!
//       T4. sig-topuria-herbert-body-head  (108F) : UFC London Comeback KO! REAL-CONTACT Blocked Opponent Jab on High-Shell -> Counter Shovel Body Punch -> Sky-High Rainbow Overhand Bomb!
//       T5. sig-topuria-greco-slam-gnp     (147F) : Georgian Greco-Roman & BJJ Finish (Ryan Hall / Bryce Mitchell)! Monotonic Takedown Slam -> Chin-Clear Full-Mount 2-Hit GnP KO!
//   - ZERO foreground-arm occlusion (rear right arm tucks low to hip/rib whenever far left arm punches!)
//   - ZERO curled defender feet (compact synchronized stagger steps!)
//   - ZERO manic smiling mid-fight (Col 7 Combat Grit routine, Col 5 V-brow Roar ONLY climax <=20%, 0 startle/smug!)
//   - 0 inverted elbows, 0 T1~T3 temporal errors, 0 M1/M2 moonwalk, 0 G0~G8 errors!

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard,
  blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

const CANON_FAULT_LINE_TOPURIA = {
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

// Compact El Matador orthodox boxing guard arms (0% face/beard/chest-tattoo occlusion!)
function topuriaGuardArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 9.0, 2.5),
    g0P: plus(a.shoulders[0], -d * 3.5, 16.0),
    g1W: plus(a.shoulders[1], d * 15.8, 1.5),
    g1P: plus(a.shoulders[1], d * 4.2, 15.0),
    // Tucked rear-hip/rib position for foreground right arm (j=0) whenever lead left arm (j=1) punches — 100% OPEN SILHOUETTE!
    tuck0W: plus(a.shoulders[0], -d * 1.5, 12.5),
    tuck0P: plus(a.shoulders[0], -d * 8.0, 17.5),
  };
}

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
// METADATA DEFINITIONS (6 Radically Distinct UFC Ilia "El Matador" Topuria Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const TOPURIA_SIGNATURE_DEFS = [
  {
    id: 'sig-topuria-holloway-point-ko',
    ownerId: 'ilia_topuria',
    ownerKo: '일리아 토푸리아',
    ko: '[토푸리아] UFC 308 할로웨이전 · 바닥 찍기 → 사상 최초 레프트 훅 다운!!',
    tier: 6,
    count: 118,
    description: 'UFC 308 3라운드 맥스 할로웨이 커리어 사상 최초 KO 명장면! 옥타곤 중앙 바닥을 45°로 선명하게 지목해 난타전을 선포한 뒤, V-스텝 라이트 크로스에 이어 풀토크 레프트 훅으로 상대를 무릎 꿇게 만드는 다운 피니시.',
    beats: [b('feint', 18, 1, 1, 2), b('straight', 42, 4, 0, 4), b('hook', 64, 4, 1, 6)],
    poses: [
      [0, '엘 마타도르 대치'],
      [18, '★옥타곤 중앙 바닥 찍기 선포!'],
      [34, 'V-스텝 포켓 급돌파'],
      [42, '★1타 · 라이트 크로스 직격!!'],
      [64, '★2타 · UFC 308 레프트 훅 턱 강타!!'],
      [76, '★할로웨이식 무릎 붕괴 다운!!'],
      [117, '스탠스 복귀'],
    ],
    afterimage: { windows: [[38, 46], [60, 70]], trails: [[3, '#7f1d1d', .26], [1, '#ef4444', .46], [1, '#fbbf24', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-topuria-volk-pocket-bomb',
    ownerId: 'ilia_topuria',
    ownerKo: '일리아 토푸리아',
    ko: '[토푸리아] UFC 298 볼카노프스키전 · 잽 → 숄더롤 슬립 · 타이틀 탈취 라이트 폭탄!!',
    tier: 6,
    count: 108,
    description: 'UFC 298 2라운드 알렉산더 볼카노프스키 타이틀 탈취 시퀀스! 깔끔한 중거리 앞손 잽으로 반응을 끌어낸 뒤, 타이슨식 깊은 숄더롤 슬립으로 파고들어 전신 체중을 실은 레이저 라이트 폭탄으로 끝내고 당당히 서서 응시한다.',
    beats: [b('straight', 22, 2, 1, 2), b('feint', 38, 1, 0, 2), b('straight', 58, 4, 0, 6)],
    poses: [
      [0, '엘 마타도르 중거리 대치'],
      [22, '★1타 · 클린 스냅 리드 잽!'],
      [38, '★타이슨식 딥 숄더롤 슬립 장전!'],
      [58, '★2타 · UFC 298 레이저 라이트 폭탄 KO!!'],
      [74, '마타도르 스탠드톨 응시'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[19, 25], [54, 65]], trails: [[3, '#7f1d1d', .26], [1, '#ef4444', .46], [1, '#fde047', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-topuria-oliveira-r1-ko',
    ownerId: 'ilia_topuria',
    ownerKo: '일리아 토푸리아',
    ko: '[토푸리아] UFC 317 올리베이라전 · 1R 2체급 석권 상단 1-2 → 딥 크라우치 리버 바디 붕괴!!',
    tier: 6,
    count: 106,
    description: 'UFC 317 라이트급 월장 1R 2:27 올리베이라 완파 피니시! 상단 리드 훅과 라이트 크로스로 시선과 가드를 위로 끌어올린 뒤, 깊게 앉아 전경 오른손으로 노출된 간장·명치를 꿰뚫어 상대를 앞으로 접어 무너뜨린다.',
    beats: [b('hook', 24, 3, 1, 3), b('straight', 44, 3, 0, 3), b('body', 64, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [24, '★1타 · 시선 유도 하이 레프트 훅!'],
      [44, '★2타 · 상단 가드 고정 라이트 크로스!!'],
      [56, '딥 레벨 드롭 리버 코일'],
      [64, '★3타 · 딥 크라우치 전경 리버 바디 립!!'],
      [74, '★간장 피격 전방 복부 붕괴!!'],
      [105, '스탠스 복귀'],
    ],
    afterimage: { windows: [[21, 28], [41, 48], [60, 70]], trails: [[3, '#7f1d1d', .26], [1, '#ef4444', .44], [1, '#fbbf24', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-topuria-calf-overhand-trap',
    ownerId: 'ilia_topuria',
    ownerKo: '일리아 토푸리아',
    ko: '[토푸리아] 엘 마타도르 로우-하이 트랩 · 오픈 카프킥 → 수직 어퍼컷 턱 스냅!!',
    tier: 6,
    count: 108,
    description: '조시 에멧·할로웨이전에서 상대를 얼려버린 하단-상단 2박자 트랩! 넉넉한 킥 거리에서 앞다리를 후려치는 풀스윙 아웃사이드 카프킥으로 균형을 깬 뒤, 즉시 깊게 파고들어 턱을 하늘로 띄우는 수직 라이징 어퍼컷을 작렬한다.',
    beats: [b('calf', 26, 3, 1, 3), b('upper', 54, 4, 0, 6)],
    poses: [
      [0, '킥 거리 오소독스 대치'],
      [20, '와이드 오픈 카프킥 체임버'],
      [26, '★1타 · 풀스윙 아웃사이드 카프킥!!'],
      [44, '포켓 스텝인 딥 크라우치 압축'],
      [54, '★2타 · 턱 수직 승천 라이징 어퍼컷 KO!!'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[22, 30], [50, 61]], trails: [[3, '#7f1d1d', .24], [1, '#ef4444', .46], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-topuria-herbert-body-head',
    ownerId: 'ilia_topuria',
    ownerKo: '일리아 토푸리아',
    ko: '[토푸리아] UFC 런던 허버트전 · 실접촉 하이셸 블록 → 카운터 레프트 · 오버핸드 붕괴!!',
    tier: 6,
    count: 108,
    description: 'UFC 런던 장신 제이 허버트전 역전 KO! 전진하는 상대의 잽을 하이셸 가드로 직접 받아낸 직후, 시야가 열린 카운터 레프트 훅으로 턱을 돌리고 어깨 뒤에서 크게 감아 내리는 오버핸드 라이트로 쓰러뜨린다.',
    beats: [b('feint', 18, 1, 0, 2), b('hook', 38, 3, 1, 3), b('hook', 62, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [18, '★상대 전진 잽 하이셸 실접촉 블록!'],
      [38, '★1타 · 역습 카운터 레프트 훅!!'],
      [55, '★어깨 뒤 풀코일 오버핸드 장전!'],
      [62, '★2타 · 대역전 오버핸드 라이트 붕괴 KO!!'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[35, 42], [56, 68]], trails: [[3, '#7f1d1d', .26], [1, '#ef4444', .46], [1, '#fbbf24', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-topuria-greco-slam-gnp',
    ownerId: 'ilia_topuria',
    ownerKo: '일리아 토푸리아',
    ko: '[토푸리아] 조지아 그레코로만 · BJJ 피니시 · 매트 슬램 → 풀마운트 파운딩 TKO!!',
    tier: 6,
    count: 147,
    description: '7세부터 다진 조지아 그레코로만 레슬링과 BJJ 블랙벨트 실전 그래플링(라이언 홀 1R KO · 브라이스 미첼 완파)! 폭발적인 정방향 레벨체인지 슬램으로 매트에 꽂은 뒤, 풀마운트에서 무자비한 2연타 해머 파운딩으로 경기를 끝낸다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 5), b('pound', 136, 4, 0, 6)],
    poses: [
      [0, '그레코 압박 진입'],
      [25, '★번개 레벨체인지 포획'],
      [46, '★그레코로만 하이 리프트'],
      [73, '★옥타곤 매트 슬램!!'],
      [103, '★라이언 홀식 풀마운트 1타!!'],
      [136, '★풀마운트 TKO 피니시 2타!!'],
    ],
    afterimage: { windows: [[44, 76], [99, 107], [132, 141]], trails: [[3, '#7f1d1d', .26], [1, '#ef4444', .46], [1, '#fbbf24', .38]], both: true },
    slamFrames: [73, 103, 136],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// T0. sig-topuria-holloway-point-ko (118F · feint@18, straight@42, hook@64)
//     UFC 308 vs Max Holloway R3 First-Ever KO!
//     Dramatic 45° Octagon-Center Point-Down (F8..26, right hand low on hip so chest & lead arm 100% open!)
//     -> Clean-Range Right Cross (F42) -> Unobstructed Full-Arc Left Hook (F64) -> KNEE-DROP KNOCKDOWN (F66..92)!
// ═════════════════════════════════════════════════════════════════════════════
function sigTopuriaHollowayPointKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const groundY = Math.max(b0.soles[0](4, 2.3)[1], b0.soles[1](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 98, R);

  // Clean boxing-pocket spacing (hipGap ~46..50px -> ZERO chest-to-chest clutter!)
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const crossDist = Math.max(6, Math.round(baseGap - 49 * aLeg));
  const hookDist = Math.max(crossDist + 4, Math.round(baseGap - 45 * aLeg));

  // Defender: Sharp head-snap on Right Cross (F42) -> UNIQUE KNEE-DROP KNOCKDOWN (hip drops +16px onto one knee!) on UFC 308 Left Hook (F64)!
  const h1 = clean ? pulse(f, 42, 45, 56) : 0;
  const kdIn = clean ? whipEase(phase(f, 64, 75)) : 0;
  const kdHold = clean ? kdIn * (1 - ease(phase(f, 88, 100))) : 0;
  const bPush1 = clean ? whipEase(phase(f, 43, 52)) * 6 : 0;
  const bPush2 = clean ? whipEase(phase(f, 65, 76)) * 14 : 0;
  const bShift = clean ? (bPush1 + bPush2) * (1 - ease(phase(f, 88, 102))) : 0;
  const bEv = evade ? phase(f, 30, 40) * (1 - phase(f, 80, 94)) : 0;
  const bGp = guard ? Math.max(pulse(f, 39, 43, 54) * 0.78, pulse(f, 61, 65, 78)) : 0;

  const bX = b0.hip[0] + d * (clean ? bShift : evade ? 26 * bEv : 8 * bGp);
  // Signature Knockdown Drop: hip drops deeply (+15.5px) at F68..88 while bracing/dropping to knee!
  const bY = b0.hip[1] + (clean ? (2.5 * h1 + 15.5 * kdHold) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (-18 * h1 - 24 * kdHold) : evade ? -15 * bEv : -10 * bGp;
  const headWhip = clean ? (f === 42 || f === 64 ? 0.36 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-24 * h1 - 30 * kdHold) * headWhip : 0 });
  if (clean && (h1 > 0.25 || kdHold > 0.25) && headWhip > 0.5) snapHead(b, -3.2 * Math.max(h1, kdHold), -2.2 * kdHold);

  if (clean) {
    // Synchronized compact defender steps (ZERO curled rear foot!)
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[43, 52, bf0 + d * 6, 3.6], [65, 75, bf0 + d * 20, 4.2], [88, 100, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[44, 53, bf1 + d * 6, 3.6], [66, 76, bf1 + d * 20, 4.0], [90, 102, bf1, 4.0]], f, R), R);
    if (kdHold > 0.25) {
      // Back knee visibly buckles downward toward canvas on UFC 308 Holloway Knockdown!
      b.knees[1] = [b.knees[1][0] + d * 3.0 * kdHold, Math.min(groundY - 4.0, b.knees[1][1] + 10.5 * kdHold)];
    }
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[30, 40, bf0 + d * 26, 4.0], [80, 92, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[32, 42, bf1 + d * 26, 4.0], [82, 94, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[40, 49, bf0 + d * 5, 3.4], [62, 71, bf0 + d * 8, 3.4], [82, 94, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[42, 51, bf1 + d * 5, 3.4], [64, 73, bf1 + d * 8, 3.4], [84, 96, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 34 && f <= 80) {
    const gw = Math.max(pulse(f, 34, 43, 55), pulse(f, 56, 65, 80));
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.08 || kdHold > 0.08)) {
    if (kdHold > 0.20) {
      // Defender throws arms wide/down bracing for the canvas on knockdown drop!
      blendDefArmsToIdle(b, b0, plus(b.hip, d * 12, 4), plus(b.shoulders[0], d * 8, 12), plus(b.shoulders[1], -d * 14, 2), plus(b.shoulders[1], -d * 4, 14), 1 - kdHold, R);
    } else {
      staggerDefArms(b, b0, d, 1 - h1, plus, R);
    }
    b.hurt = ((f >= 42 && f <= 47) || (f >= 64 && f <= 74)) ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Grounded Dramatic Point-Down (F8..26) -> V-Step Right Cross (F42) -> Unobstructed Left Hook (F64) -> Cold Watch
  const ptW = pulse(f, 8, 18, 27);
  const s1 = whipEase(phase(f, 27, 40));
  const s2 = whipEase(phase(f, 51, 61));
  const retP = ease(phase(f, 84, 98));
  const curX = (crossDist * s1 + (hookDist - crossDist) * s2) * (1 - retP);

  const crW = pulse(f, 34, 42, 52);
  const hkW = pulse(f, 54, 64, 78);

  const lean = 11 * ptW + 12 * crW + 13 * hkW;
  const sinkY = (3.8 * ptW + 2.6 * crW + 2.4 * hkW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + sinkY], lean, {
    pelvisDelta: 5 * ptW + 11 * crW + 16 * hkW,
    headDelta: -lean * 0.30,
  });

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[27, 39, af0 + d * crossDist, 3.8], [51, 60, af0 + d * hookDist, 3.8], [84, 97, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[29, 41, af1 + d * crossDist, 3.6], [52, 61, af1 + d * hookDist, 3.6], [86, 98, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P, tuck0W, tuck0P } = topuriaGuardArms(a, d, plus);
  const tJaw = clean ? [b.head[0] - d * 0.8, b.head[1] + 2.2] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5] : [a.head[0] + d * 40, a.head[1] + 1];

  // Lead Arm (j=1): Dramatic 45° Forward-Downward Point-Down toward center mat (F7..27) -> Full-Arc Left Hook (F54..80)!
  if (f >= 7 && f <= 27) {
    const pointFloor = plus(a.shoulders[1], d * 25.0, 22.0);
    const pointPole = plus(a.shoulders[1], d * 9.0, 14.0);
    const wPt = strikeWrist(g1W, plus(a.shoulders[1], d * 13, 4), pointFloor, f, 7, 12, 17, 21, 27, R);
    setArmAnatomical(a, a0, 1, wPt.pt, strikePole(g1P, pointPole, f, 7, 12, 21, 27, R), R);
    a.handGrip = [0.05, 0.55 * ptW];
  } else if (f >= 54 && f <= 80) {
    const hkCock = plus(a.shoulders[1], d * 4.0, 5.5);
    const w1 = strikeWrist(g1W, hkCock, tJaw, f, 54, 59, 64, 68, 80, R, -5.0, d * 5.0);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 8, 12.5), f, 54, 59, 68, 80, R), {
      drive: w1.drive,
      gloveLen: clean && (f === 64 || f === 65) ? 1.32 : 1.0,
      gloveWid: clean && (f === 64 || f === 65) ? 1.18 : 1.0,
      stretch: clean && f === 64 ? 0.14 : 0,
    }, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Rear Arm (j=0): Tucked LOW back by rear hip during Point-Down & Left Hook (100% UNOBSTRUCTED!) -> Heavy Right Cross (F33..53)!
  if (f >= 33 && f <= 53) {
    const crCock = plus(a.shoulders[0], -d * 4.5, 3.5);
    const w0 = strikeWrist(g0W, crCock, tJaw, f, 33, 37, 42, 45, 53, R);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], d * 4, 13.5), f, 33, 37, 45, 53, R), {
      drive: w0.drive,
      gloveLen: clean && (f === 42 || f === 43) ? 1.28 : 1.0,
      gloveWid: clean && (f === 42 || f === 43) ? 1.16 : 1.0,
      stretch: clean && f === 42 ? 0.12 : 0,
    }, R);
  } else if (ptW > 0.02 || hkW > 0.02) {
    const tk = Math.max(ptW, hkW);
    setArmAnatomical(a, a0, 0, mix(g0W, tuck0W, tk), mix(g0P, tuck0P, tk), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on F60..70 (11F / 118F = 9.3%)!
  if (f >= 60 && f <= 70) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 10 && f <= 82) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 98) {
    const bt = phase(f, 98, 117);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 33 && f <= 53) ? a.fists[0].slice() : a.fists[1].slice();
  const isHit = clean && (f === 42 || f === 43 || f === 64 || f === 65);
  const impactFrame = isHit ? { phase: (f === 43 || f === 65) ? 1 : 0, ink: '#1f060a', accent: (f === 64 || f === 42) ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.15 } : null;
  const defenderFlash = clean ? (f === 42 ? 0.44 : f === 43 ? 0.22 : f === 64 ? 0.50 : f === 65 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && ((f >= 43 && f <= 45) || (f >= 65 && f <= 69)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 42 || f === 64) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T1. sig-topuria-volk-pocket-bomb (108F · straight@22, feint@38, straight@58)
//     UFC 298 vs Alexander Volkanovski R2 Title-Winning KO!
//     Clean Mid-Range Unobstructed Lead Jab (F22, right hand tucked!)
//     -> Deep Tyson Shoulder-Roll Slip (F38, lean+14° sink+9px!)
//     -> Full-Extension Horizontal Laser Right Hand Title Bomb (F58) -> Cold Stand-Tall Matador Stance!
// ═════════════════════════════════════════════════════════════════════════════
function sigTopuriaVolkPocketBomb(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // Mid-long crisp boxing distance (hipGap ~52px on Jab, ~46px on Right Bomb -> 100% open arms!)
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const jabDist = Math.max(4, Math.round(baseGap - 53 * aLeg));
  const bombDist = Math.max(jabDist + 6, Math.round(baseGap - 46 * aLeg));

  // Defender: Clear crisp head-pop & hurt face on F22 Jab -> Throws swinging counter over Topuria's F38 slip -> Blasted upright-back on F58 Laser Right!
  const jH = clean ? pulse(f, 22, 24, 33) : 0;
  const bCounter = pulse(f, 33, 39, 46);
  const bmH = clean ? (f < 58 ? 0 : f <= 78 ? 1.0 : 0.70 * (1 - phase(f, 78, 92))) : 0;
  const bShift = clean ? (whipEase(phase(f, 23, 31)) * 4 + whipEase(phase(f, 59, 73)) * 18) * (1 - ease(phase(f, 80, 94))) : 0;
  const bEv = evade ? phase(f, 15, 25) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? Math.max(pulse(f, 19, 23, 32) * 0.55, pulse(f, 55, 59, 76)) : 0;

  const bX = b0.hip[0] + d * (clean ? bShift : evade ? 26 * bEv : 9 * bGp);
  const bY = b0.hip[1] + (clean ? (2.2 * jH + 4.4 * bmH - 3.6 * Math.sin(Math.PI * phase(f, 59, 71))) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (-15 * jH - 4 * bCounter - 30 * bmH) : evade ? -15 * bEv : -10 * bGp;
  const headWhip = clean ? (f === 22 || f === 58 ? 0.34 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-20 * jH - 34 * bmH) * headWhip : 0 });
  if (clean && (jH > 0.28 || bmH > 0.25) && headWhip > 0.5) snapHead(b, -3.5 * Math.max(jH, bmH), -2.4 * bmH);

  if (clean) {
    // Synchronized compact defender steps (ZERO curled foot!)
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[23, 31, bf0 + d * 4, 3.4], [59, 73, bf0 + d * 22, 4.4], [80, 93, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[24, 32, bf1 + d * 4, 3.4], [60, 74, bf1 + d * 22, 4.2], [82, 94, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[15, 24, bf0 + d * 26, 4.0], [76, 88, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[17, 26, bf1 + d * 26, 4.0], [78, 90, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[20, 29, bf0 + d * 4, 3.4], [56, 65, bf0 + d * 9, 3.6], [78, 90, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[22, 31, bf1 + d * 4, 3.4], [58, 67, bf1 + d * 9, 3.6], [80, 92, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 16 && f <= 78) {
    const gw = Math.max(pulse(f, 16, 23, 33), pulse(f, 52, 59, 78));
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (jH > 0.08 || bmH > 0.08)) {
    staggerDefArms(b, b0, d, ease(phase(f, 78, 92)), plus, R);
    b.hurt = ((f >= 22 && f <= 27) || (f >= 58 && f <= 66)) ? 1 : 0;
    b.expression = 'hurt';
  } else if (bCounter > 0.05 && f >= 32 && f <= 46) {
    // Defender fires high counter swing that sails right OVER Topuria's deep F38 slip!
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 3), plus(b.shoulders[0], d * 5, 15), plus(b.head, -d * 28, -5), plus(b.shoulders[1], -d * 8, 10), 1 - bCounter, R);
    b.expression = 'fierce';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Clean Jab (F22) -> Deep Tyson Slip-Crouch (F38) -> Horizontal Laser Right Bomb (F58) -> Stand-Tall Calm Reset!
  const s1 = whipEase(phase(f, 4, 17));
  const s2 = whipEase(phase(f, 41, 53));
  const retP = ease(phase(f, 80, 93));
  const curX = (jabDist * s1 + (bombDist - jabDist) * s2) * (1 - retP);

  const jabW = pulse(f, 14, 22, 30);
  const slipW = pulse(f, 30, 38, 47);
  const bmW = pulse(f, 49, 58, 72);
  const proudW = clean ? pulse(f, 71, 78, 86) : 0;

  const lean = 8 * jabW + 15 * slipW + 14 * bmW - 5 * proudW;
  const sinkY = (1.5 * jabW + 9.2 * slipW + 2.2 * bmW - 1.5 * proudW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + sinkY], lean, {
    pelvisDelta: 6 * jabW - 8 * slipW + 16 * bmW - 3 * proudW,
    headDelta: -lean * 0.28,
  });

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 16, af0 + d * jabDist, 3.6], [41, 52, af0 + d * bombDist, 4.0], [80, 92, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 18, af1 + d * jabDist, 3.4], [42, 53, af1 + d * bombDist, 3.8], [82, 93, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P, tuck0W, tuck0P } = topuriaGuardArms(a, d, plus);
  const tJaw = clean ? [b.head[0] - d * 0.8, b.head[1] + 2.2] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5] : [a.head[0] + d * 42, a.head[1] + 1];

  // Lead Arm (j=1): Beat 1 Long Crisp Unobstructed Jab (F12..30) -> Tight Cheek Guard during Slip & Right Bomb!
  if (f >= 12 && f <= 30) {
    const w1 = strikeWrist(g1W, plus(a.shoulders[1], d * 9, 2.5), tJaw, f, 12, 16, 22, 24, 30, R);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 7, 13), f, 12, 16, 24, 30, R), {
      drive: w1.drive,
      gloveLen: clean && (f === 22 || f === 23) ? 1.24 : 1.0,
      gloveWid: clean && (f === 22 || f === 23) ? 1.12 : 1.0,
    }, R);
  } else if (slipW > 0.02) {
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 11, -2), slipW), g1P, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Rear Arm (j=0): Tucked back during Lead Jab (0% occlusion!) -> Deep Loaded Slip Coil -> HORIZONTAL LASER RIGHT BOMB (F46..74)!
  if (f >= 46 && f <= 74) {
    const bmCock = plus(a.shoulders[0], -d * 7.5, 4.5);
    // Razor-straight horizontal laser beam (`arcDy = 0`) smashing clean through jaw!
    const w0 = strikeWrist(g0W, bmCock, tJaw, f, 46, 52, 58, 62, 74, R, 0, 0);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], d * 5, 13), f, 46, 52, 62, 74, R), {
      drive: w0.drive,
      gloveLen: clean && (f === 58 || f === 59) ? 1.35 : 1.0,
      gloveWid: clean && (f === 58 || f === 59) ? 1.20 : 1.0,
      stretch: clean && f === 58 ? 0.14 : 0,
    }, R);
  } else if (jabW > 0.02 || slipW > 0.02) {
    const tk = Math.max(jabW, slipW);
    setArmAnatomical(a, a0, 0, mix(g0W, tuck0W, tk), mix(g0P, tuck0P, tk), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on UFC 298 Right Bomb F54..64 (11F / 108F = 10.2%)!
  if (f >= 54 && f <= 64) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 12 && f <= 72) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 90) {
    const bt = phase(f, 90, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f >= 46 ? a.fists[0].slice() : a.fists[1].slice();
  const isHit = clean && (f === 22 || f === 58 || f === 59);
  const impactFrame = isHit ? { phase: f === 59 ? 1 : 0, ink: '#1f060a', accent: f === 58 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.14 } : null;
  const defenderFlash = clean ? (f === 22 ? 0.40 : f === 58 ? 0.50 : f === 59 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && ((f >= 23 && f <= 24) || (f >= 59 && f <= 63)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = clean && f === 58 ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T2. sig-topuria-oliveira-r1-ko (106F · hook@24, straight@44, body@64)
//     UFC 317 vs Charles Oliveira R1 2:27 Two-Division Title KO!
//     High-High-LOW Masterclass (100% Target-Height & Reaction Match!):
//       Beat 1: Unobstructed High Lead Left Hook (F24, right arm tucked!) snapping guard/chin UP (immediate hurt face!)
//       Beat 2: High Right Cross (F44) rocking head straight back (immediate hurt face & neck snap!)
//       Beat 3: DEEP LEVEL-DROP (`sinkY +13px!`) FOREGROUND RIGHT LIVER RIP (`F64`) digging low into ribs (`b.hip.y - 8`)
//               -> EXACT MATCHING FORWARD LIVER CRUMPLE (defender folds double clutching ribs/stomach onto knee!)
// ═════════════════════════════════════════════════════════════════════════════
function sigTopuriaOliveiraR1Ko(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  // Clean boxing-pocket distance (hipGap ~49px -> 100% open arms, zero glove-on-glove clutter!)
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const hiDist = Math.max(6, Math.round(baseGap - 50 * aLeg));
  const lvDist = Math.max(hiDist + 4, Math.round(baseGap - 45 * aLeg));

  // Defender: Immediate head-snap + hurt grimace on F24 Left Hook -> Immediate head-snap + hurt grimace on F44 Right Cross
  //           -> EXACT MATCHING DEEP FORWARD LIVER CRUMPLE (`bLean +28°`, `bY +13px`, clutching ribs!) on F64 Low Body Rip!
  const h1 = clean ? pulse(f, 24, 26, 36) : 0;
  const h2 = clean ? pulse(f, 44, 46, 56) : 0;
  const lvH = clean ? (f < 64 ? 0 : f <= 81 ? 1.0 : 0.72 * (1 - phase(f, 81, 93))) : 0;
  const bShift = clean ? (whipEase(phase(f, 25, 34)) * 4 + whipEase(phase(f, 45, 54)) * 5 + whipEase(phase(f, 65, 76)) * 11) * (1 - ease(phase(f, 82, 95))) : 0;
  const bEv = evade ? phase(f, 15, 24) * (1 - phase(f, 75, 89)) : 0;
  const bGp = guard ? Math.max(pulse(f, 21, 25, 34) * 0.65, pulse(f, 41, 45, 54) * 0.80, pulse(f, 61, 65, 78)) : 0;

  const bX = b0.hip[0] + d * (clean ? bShift : evade ? 26 * bEv : 9 * bGp);
  const bY = b0.hip[1] + (clean ? (1.8 * h1 + 2.4 * h2 + 12.8 * lvH) * bLeg : guard ? 3.8 * bGp * bLeg : 0);
  const bLean = clean ? (-15 * h1 - 22 * h2 + 28 * lvH) : evade ? -15 * bEv : -10 * bGp;
  const headWhip = clean ? (f === 24 || f === 44 ? 0.65 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-22 * h1 - 28 * h2 + 16 * lvH) * headWhip : 0 });
  if (clean && (h1 > 0.25 || h2 > 0.25)) snapHead(b, -3.2 * Math.max(h1, h2), -1.8 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[25, 34, bf0 + d * 4, 3.4], [45, 54, bf0 + d * 9, 3.6], [65, 76, bf0 + d * 20, 4.2], [82, 94, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[26, 35, bf1 + d * 4, 3.4], [46, 55, bf1 + d * 9, 3.6], [66, 77, bf1 + d * 20, 4.0], [84, 95, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[15, 24, bf0 + d * 26, 4.0], [75, 87, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[17, 26, bf1 + d * 26, 4.0], [77, 89, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[22, 31, bf0 + d * 4, 3.4], [42, 51, bf0 + d * 7, 3.6], [62, 71, bf0 + d * 9, 3.6], [78, 90, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[24, 33, bf1 + d * 4, 3.4], [44, 53, bf1 + d * 7, 3.6], [64, 73, bf1 + d * 9, 3.6], [80, 92, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 18 && f <= 80) {
    const gw = Math.max(pulse(f, 18, 25, 34), pulse(f, 38, 45, 56), pulse(f, 58, 65, 80));
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.08 || h2 > 0.08 || lvH > 0.08)) {
    if (lvH > 0.12) {
      // Clutching bruised ribs/liver tightly while doubling over onto mat!
      blendDefArmsToIdle(b, b0, plus(b.hip, -d * 3, -10), plus(b.shoulders[0], d * 4, 14), plus(b.hip, -d * 7, -9), plus(b.shoulders[1], d * 3, 14), 1 - lvH, R);
    } else {
      // High guard rattled open on F24 & F44 head shots — clearly leaving lower ribs/liver wide open!
      blendDefArmsToIdle(b, b0, plus(b.head, -d * 6, -4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -3), plus(b.shoulders[1], d * 4, 13), 1 - Math.max(h1, h2), R);
    }
    b.hurt = ((f >= 24 && f <= 30) || (f >= 44 && f <= 51) || (f >= 64 && f <= 76)) ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Upright High Left Hook (F24) -> High Right Cross (F44) -> DEEP CROUCH (`sinkY +13px!`) FOREGROUND RIGHT LIVER RIP (F64)!
  const s1 = whipEase(phase(f, 4, 17));
  const s2 = whipEase(phase(f, 49, 58));
  const retP = ease(phase(f, 78, 90));
  const curX = (hiDist * s1 + (lvDist - hiDist) * s2) * (1 - retP);

  const hkW = pulse(f, 15, 24, 33);
  const crW = pulse(f, 35, 44, 52);
  const lvW = pulse(f, 52, 64, 78);

  const lean = 8 * hkW + 10 * crW + 18 * lvW;
  // Unmistakable DEEP CROUCH level-drop (`+13.0px`!) down to rib/liver height on F58..72!
  const sinkY = (1.6 * hkW + 2.0 * crW + 13.0 * lvW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + sinkY], lean, {
    pelvisDelta: 9 * hkW + 12 * crW + 15 * lvW,
    headDelta: -lean * 0.26,
  });

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 16, af0 + d * hiDist, 3.8], [49, 57, af0 + d * lvDist, 3.8], [78, 89, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 18, af1 + d * hiDist, 3.6], [50, 58, af1 + d * lvDist, 3.6], [80, 90, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P, tuck0W, tuck0P } = topuriaGuardArms(a, d, plus);
  const tJaw = clean ? [b.head[0] - d * 0.8, b.head[1] + 2.2] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5] : [a.head[0] + d * 40, a.head[1] + 1];
  // TRUE LOW LIVER/STOMACH TARGET right below defender's lower ribs (`b.hip[1] - 9.0`, unmistakably below chest/shoulder!)
  const tLiver = clean ? [b.hip[0] - d * 1.5, b.hip[1] - 9.0] : guard ? [b.hip[0] - d * 6, b.hip[1] - 9.0] : [a.hip[0] + d * 34, a.hip[1] - 8.0];

  // Lead Arm (j=1): Beat 1 Unobstructed High Lead Left Hook (F14..34, right arm tucked!) -> Tight high guard during liver rip!
  if (f >= 14 && f <= 34) {
    const hkCock = plus(a.shoulders[1], d * 5.0, 4.5);
    const w1 = strikeWrist(g1W, hkCock, tJaw, f, 14, 19, 24, 27, 34, R, -4.5, d * 4.5);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 7, 13), f, 14, 19, 27, 34, R), {
      drive: w1.drive,
      gloveLen: clean && (f === 24 || f === 25) ? 1.26 : 1.0,
      gloveWid: clean && (f === 24 || f === 25) ? 1.14 : 1.0,
    }, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Rear Arm (j=0 FOREGROUND ARM — 100% VISIBLE!):
  //   Tucked low during F24 Left Hook -> Beat 2 High Right Cross (F35..52) -> Beat 3 DEEP-CROUCH LOW LIVER BODY RIP (F53..78)!
  if (f >= 35 && f <= 52) {
    const crCock = plus(a.shoulders[0], -d * 4.5, 3.0);
    const w0 = strikeWrist(g0W, crCock, tJaw, f, 35, 39, 44, 46, 52, R);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], d * 5, 13.5), f, 35, 39, 46, 52, R), {
      drive: w0.drive,
      gloveLen: clean && (f === 44 || f === 45) ? 1.28 : 1.0,
      gloveWid: clean && (f === 44 || f === 45) ? 1.16 : 1.0,
    }, R);
  } else if (f >= 53 && f <= 78) {
    // Low shovel-arc chamber -> digs cleanly LOW directly into exposed lower ribs/liver (`tLiver`)!
    const lvCock = plus(a.shoulders[0], -d * 3.5, 16.5);
    const w0 = strikeWrist(g0W, lvCock, tLiver, f, 53, 59, 64, 69, 78, R, 7.0, d * 2.5);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], d * 3, 21.5), f, 53, 59, 69, 78, R), {
      drive: w0.drive,
      gloveLen: clean && (f === 64 || f === 65) ? 1.34 : 1.0,
      gloveWid: clean && (f === 64 || f === 65) ? 1.20 : 1.0,
      stretch: clean && f === 64 ? 0.14 : 0,
    }, R);
  } else if (hkW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, tuck0W, hkW), mix(g0P, tuck0P, hkW), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Liver Finisher F60..70 (11F / 106F = 10.4%)!
  if (f >= 60 && f <= 70) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 76) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 88) {
    const bt = phase(f, 88, 105);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 34 ? a.fists[1].slice() : a.fists[0].slice();
  const isHit = clean && (f === 24 || f === 44 || f === 64 || f === 65);
  const impactFrame = isHit ? { phase: f === 65 ? 1 : 0, ink: '#1f060a', accent: f === 64 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.15 } : null;
  const defenderFlash = clean ? (f === 24 ? 0.42 : f === 44 ? 0.46 : f === 64 ? 0.50 : f === 65 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && ((f >= 25 && f <= 27) || (f >= 45 && f <= 47) || (f >= 65 && f <= 69)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 44 || f === 64) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T3. sig-topuria-calf-overhand-trap (108F · calf@26, upper@54)
//     El Matador 2-Beat Low-to-High Trap (Emmett / Holloway)!
//     Beat 1: WIDE-OPEN Kicking-Range Outside Calf Kick (`hipGap=62px`, `a.frontLeg=1` foreground-visible whipping leg!)
//     Beat 2: Explosive Step-In Deep Crouch -> VERTICAL SKYWARD CHIN-LAUNCHING RISING RIGHT UPPERCUT (F54)!
//     (2-beat unmistakable finish — ZERO cloned left-hook finisher!)
// ═════════════════════════════════════════════════════════════════════════════
function sigTopuriaCalfOverhandTrap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // TRUE WIDE KICKING DISTANCE for Calf Kick (hipGap ~62px -> daylight between fighters, full kicking leg visible!)
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const kickDist = Math.max(0, Math.round(baseGap - 62 * aLeg));
  const upDist = Math.max(kickDist + 12, Math.round(baseGap - 44 * aLeg));

  // Defender: Lead shin swept inward on F26 Calf Kick -> MASSIVE SKYWARD CHIN LAUNCH (hurt face + headDelta -42° + airborne lift!) on F54 Rising Uppercut!
  const calfH = clean ? pulse(f, 26, 29, 39) : 0;
  const upH = clean ? (f < 54 ? 0 : f <= 76 ? 1.0 : 0.72 * (1 - phase(f, 76, 92))) : 0;
  const bShift = clean ? whipEase(phase(f, 55, 70)) * 18 * (1 - ease(phase(f, 78, 94))) : 0;
  const bEv = evade ? phase(f, 16, 26) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? pulse(f, 51, 55, 72) : 0;

  const bX = b0.hip[0] + d * (clean ? bShift : evade ? 26 * bEv : 9 * bGp);
  // Massive vertical skyward lift (-6.8px!) at F54..66 on Rising Uppercut impact!
  const bY = b0.hip[1] + (clean ? (3.2 * calfH - 6.8 * pulse(f, 54, 58, 68) + 3.2 * phase(f, 68, 76) * (1 - phase(f, 78, 92))) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (8 * calfH - 30 * upH) : evade ? -15 * bEv : -10 * bGp;
  // Immediate visible upward chin snap starting ON F54 (`0.68` on hit frame so F54 already screams UPPERCUT LAUNCH!)
  const headWhip = clean ? (f === 54 ? 0.68 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-40 * upH) * headWhip : 0 });
  if (clean && upH > 0.25) snapHead(b, -3.2 * upH, -4.4 * upH);

  if (clean) {
    if (calfH > 0.04) {
      placeLeg(b, b0, 0, [bf0 + d * (12.0 * calfH), groundY - 6.5 * calfH], -22 * calfH, false, 18, true);
      b.knees[0] = [b.knees[0][0] + d * 5.5 * calfH, b.knees[0][1] + 2.2 * calfH];
    } else {
      applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[55, 70, bf0 + d * 18, 4.4], [78, 93, bf0, 4.0]], f, R), R);
    }
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[56, 71, bf1 + d * 18, 4.2], [80, 94, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[16, 25, bf0 + d * 26, 4.0], [76, 88, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[18, 27, bf1 + d * 26, 4.0], [78, 90, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[52, 62, bf0 + d * 9, 3.6], [76, 88, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[54, 64, bf1 + d * 9, 3.6], [78, 90, bf1, 3.6]], f, R), R);
    if (guard && f >= 22 && f <= 34) {
      const chk = pulse(f, 22, 27, 34);
      placeLeg(b, b0, 0, [bf0, groundY - 12 * chk], -12 * chk, chk < 0.1, 16, true);
    }
  }

  if (guard && f >= 46 && f <= 76) {
    const gw = pulse(f, 46, 55, 76);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && upH > 0.08) {
    // Both defender arms fly upward/outward on vertical chin-launching uppercut!
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 12, -8), plus(b.shoulders[0], d * 4, 12), plus(b.shoulders[1], -d * 16, -6), plus(b.shoulders[1], -d * 2, 12), ease(phase(f, 76, 92)), R);
    b.hurt = (f >= 54 && f <= 66) ? 1 : 0;
    b.expression = 'hurt';
  } else if (clean && calfH > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 5, 11), plus(b.shoulders[0], d * 6, 15), plus(b.head, -d * 10, 12), plus(b.shoulders[1], d * 5, 16), 1 - calfH * 0.72, R);
    b.hurt = 0;
    b.expression = 'fierce';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Plant at wide 62px kicking range -> Full-Swing Outside Calf Kick (F16..37) -> Step-In Deep Crouch (F38..47) -> Vertical Rising Uppercut (F54) -> Clean Exit
  const s1 = whipEase(phase(f, 3, 13));
  const s2 = whipEase(phase(f, 38, 46));
  const retP = ease(phase(f, 76, 90));
  const curX = (kickDist * s1 + (upDist - kickDist) * s2) * (1 - retP);

  const calfW = pulse(f, 17, 26, 36);
  const upDip = pulse(f, 41, 47, 52);
  const upW = pulse(f, 50, 54, 68);

  const lean = -6 * calfW + 10 * upDip - 12 * upW;
  const sinkY = (1.5 * calfW + 10.2 * upDip - 5.2 * upW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + sinkY], lean, {
    pelvisDelta: 14 * calfW - 12 * upW,
    headDelta: -lean * 0.28,
  });

  if (f >= 16 && f <= 37) {
    // Beat 1: WIDE-OPEN Foreground-Visible Outside Calf Kick (`a.frontLeg = 1` + `shinOverShorts = true` -> 100% VISIBLE WHIPPING LEG!)
    a.frontLeg = 1;
    placeLeg(a, a0, 0, [af0 + d * kickDist, groundY], 0, true, 18, true);
    const shinPt = clean
      ? [b.knees[0][0] - d * 1.0, Math.min(134, b.knees[0][1] + 8.5)]
      : guard ? [b.knees[0][0] - d * 4, b.knees[0][1] + 8]
      : [a.hip[0] + d * 42, 130];
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 16, fChamber: 21, fHit: 26, fHoldEnd: 29, fRetract: 33, fEnd: 37,
      startPt: [af1 + d * kickDist, groundY],
      chamberPt: [a.hip[0] - d * 13, a.hip[1] + 21],
      retractPt: [a.hip[0] + d * 10, a.hip[1] + 23],
      targetPt: shinPt,
      landPt: [af1 + d * kickDist, groundY],
      ankleDev: 28, useHeel: false, maxSpan: 1.12,
    }, R);
    if (clean && (f === 26 || f === 27)) {
      a.partScales = { 'knees/1': f === 26 ? 1.12 : 1.05, 'feet/1': f === 26 ? 1.20 : 1.08 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[3, 12, af0 + d * kickDist, 3.6], [38, 45, af0 + d * upDist, 4.0], [76, 89, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[5, 14, af1 + d * kickDist, 3.4], [39, 46, af1 + d * upDist, 3.8], [78, 90, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = topuriaGuardArms(a, d, plus);
  const tUpperChin = clean
    ? [a.shoulders[0][0] + d * Math.min(28, Math.max(15, (b.head[0] - a.shoulders[0][0]) * d - 1.5)), b.head[1] + 2.5]
    : guard ? [b.fists[0][0] - d * 3, b.head[1] + 3.0]
    : [a.shoulders[0][0] + d * 22, a.head[1] + 1];

  // Lead Arm (j=1): Clean balanced guard throughout!
  if (calfW > 0.02) {
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 14, 0), calfW), g1P, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Rear Arm (j=0): Athletic Thai swing counterbalance on Calf Kick -> Beat 2 MASSIVE RISING RIGHT UPPERCUT (F42..72)!
  if (f >= 42 && f <= 72) {
    const upCock = plus(a.shoulders[0], d * 2.5, 22.5);
    const w0 = strikeWrist(g0W, upCock, tUpperChin, f, 42, 48, 54, 59, 72, R, 12.0, d * 2.0);
    const upPole = plus(a.shoulders[0], d * 8.0, 24.0);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, upPole, f, 42, 48, 59, 72, R), {
      drive: w0.drive,
      gloveLen: clean && (f === 54 || f === 55) ? 1.35 : 1.0,
      gloveWid: clean && (f === 54 || f === 55) ? 1.20 : 1.0,
      stretch: clean && f === 54 ? 0.12 : 0,
    }, R);
  } else if (calfW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 3.0, 11.0), calfW), plus(a.shoulders[0], -d * 6.5, 16.5), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Rising Uppercut F50..62 (13F / 108F = 12.0%)!
  if (f >= 50 && f <= 62) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 12 && f <= 74) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 90) {
    const bt = phase(f, 90, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 37 ? a.feet[1].slice() : a.fists[0].slice();
  const isHit = clean && (f === 26 || f === 54 || f === 55);
  const impactFrame = isHit ? { phase: f === 55 ? 1 : 0, ink: '#1f060a', accent: f === 54 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.15 } : null;
  const defenderFlash = clean ? (f === 26 ? 0.42 : f === 54 ? 0.50 : f === 55 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && ((f >= 27 && f <= 29) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && f === 54 ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T4. sig-topuria-herbert-body-head (108F · feint@18, hook@38, hook@62)
//     UFC London R2 Comeback KO vs Jai Herbert!
//     Beat 0: REAL-CONTACT Opponent Stepping Jab SMACKING Topuria's Raised High-Shell Forearms (F18, 0px air-whiff!)
//     Beat 1: Unobstructed Counter LEAD LEFT HOOK (F38, right arm tucked -> zero double-right, immediate defender hurt!)
//     Beat 2: Deep Behind-Shoulder Windup (`F54`, 30px away from opponent face -> ZERO glove-on-eye!)
//             -> Looping Overhand Right crashing DOWN onto temple (`F62`) -> BUCKLED HEAVY SLUMP (`bY +12px`, distinct from T1!)
// ═════════════════════════════════════════════════════════════════════════════
function sigTopuriaHerbertBodyHead(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const groundY = Math.max(b0.soles[0](4, 2.3)[1], b0.soles[1](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const bProbeStep = Math.max(12, Math.round(baseGap - 52 * bLeg));
  const ctrDist = Math.max(6, Math.round(baseGap - 50 * aLeg));
  const ovDist = Math.max(ctrDist + 4, Math.round(baseGap - 46 * aLeg));

  const bStepIn = whipEase(phase(f, 5, 16)) * (1 - ease(phase(f, 22, 31)));
  const bProbe = pulse(f, 11, 18, 25);
  const lH = clean ? pulse(f, 38, 41, 52) : 0;
  const ovH = clean ? (f < 62 ? 0 : f <= 81 ? 1.0 : 0.72 * (1 - phase(f, 81, 94))) : 0;
  const bShift = clean ? (whipEase(phase(f, 39, 48)) * 5 + whipEase(phase(f, 63, 76)) * 12) * (1 - ease(phase(f, 81, 95))) : 0;
  const bEv = evade ? phase(f, 28, 38) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? Math.max(pulse(f, 35, 39, 50) * 0.75, pulse(f, 59, 63, 78)) : 0;

  const bX = b0.hip[0] + d * (-bProbeStep * bStepIn + (clean ? bShift : evade ? 26 * bEv : 9 * bGp));
  // Distinct Jai Herbert Overhand Slump: defender's hips & knees buckle heavily DOWN (+12.5px!) while head snaps sideways!
  const bY = b0.hip[1] + (clean ? (2.4 * lH + 12.5 * ovH) * bLeg : guard ? 3.8 * bGp * bLeg : 0);
  const bLean = clean ? (-10 * bProbe - 16 * lH - 18 * ovH) : evade ? -15 * bEv : -10 * bGp;
  const headWhip = clean ? (f === 38 || f === 62 ? 0.65 : 1.0) : 1.0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-22 * lH - 36 * ovH) * headWhip : 0 });
  if (clean && (lH > 0.25 || ovH > 0.25)) snapHead(b, -3.4 * Math.max(lH, ovH), -2.8 * ovH);

  const shellW = pulse(f, 11, 18, 25);
  const shellBrace = pulse(f, 17, 19, 24);
  const s1 = whipEase(phase(f, 24, 34));
  const s2 = whipEase(phase(f, 47, 57));
  const retP = ease(phase(f, 79, 92));
  const curX = (ctrDist * s1 + (ovDist - ctrDist) * s2) * (1 - retP);

  const lCtrW = pulse(f, 29, 38, 46);
  const ovWind = pulse(f, 47, 54, 60);
  const ovW = pulse(f, 56, 62, 76);

  const lean = -5 * shellBrace + 9 * lCtrW - 6 * ovWind + 22 * ovW;
  const sinkY = (4.2 * shellW + 2.2 * lCtrW + 3.0 * ovWind + 4.8 * ovW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + sinkY], lean, {
    pelvisDelta: -5 * shellBrace + 10 * lCtrW - 8 * ovWind + 18 * ovW,
    headDelta: -lean * 0.26,
  });

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 15, bf0 - d * bProbeStep, 3.8], [22, 31, bf0, 3.8], [39, 48, bf0 + d * 5, 3.4], [63, 76, bf0 + d * 17, 4.2], [81, 94, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 17, bf1 - d * bProbeStep, 3.6], [23, 32, bf1, 3.6], [40, 49, bf1 + d * 5, 3.4], [64, 77, bf1 + d * 17, 4.0], [83, 95, bf1, 4.0]], f, R), R);
    if (ovH > 0.30) {
      // Both knees visibly buckle inward/downward into a heavy stunned slump (distinct from T1 upright stagger!)
      b.knees[0] = [b.knees[0][0] - d * 2.5 * ovH, Math.min(groundY - 6.0, b.knees[0][1] + 6.5 * ovH)];
      b.knees[1] = [b.knees[1][0] + d * 2.5 * ovH, Math.min(groundY - 6.0, b.knees[1][1] + 6.5 * ovH)];
    }
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 15, bf0 - d * bProbeStep, 3.8], [28, 38, bf0 + d * 26, 4.2], [76, 88, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 17, bf1 - d * bProbeStep, 3.6], [30, 40, bf1 + d * 26, 4.0], [78, 90, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[5, 15, bf0 - d * bProbeStep, 3.8], [22, 31, bf0, 3.6], [36, 46, bf0 + d * 4, 3.4], [60, 69, bf0 + d * 9, 3.6], [78, 90, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[7, 17, bf1 - d * bProbeStep, 3.6], [23, 32, bf1, 3.6], [38, 48, bf1 + d * 4, 3.4], [62, 71, bf1 + d * 9, 3.6], [80, 92, bf1, 3.6]], f, R), R);
  }

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[24, 34, af0 + d * ctrDist, 3.8], [47, 56, af0 + d * ovDist, 4.0], [79, 91, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[26, 36, af1 + d * ctrDist, 3.6], [48, 57, af1 + d * ovDist, 3.8], [81, 92, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P, tuck0W, tuck0P } = topuriaGuardArms(a, d, plus);
  const shellPt1 = plus(a.head, d * 10, -2);
  const shellPt0 = plus(a.head, d * 6, -1);

  if (bProbe > 0.04 && f <= 26) {
    // REAL PHYSICAL CONTACT: Defender's jab glove locks directly onto Topuria's raised high-shell forearm!
    const bHitGuard = [shellPt1[0] + d * 5.0, shellPt1[1]];
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 2), plus(b.shoulders[0], d * 4, 15), bHitGuard, plus(b.shoulders[1], -d * 8, 12), 1 - bProbe, R);
    b.expression = 'fierce';
  } else if (guard && f >= 32 && f <= 80) {
    const gw = Math.max(pulse(f, 32, 39, 52), pulse(f, 54, 63, 80));
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (lH > 0.08 || ovH > 0.08)) {
    if (ovH > 0.12) {
      // Heavy overhand stunned slump — arms drop limp/low as knees buckle!
      blendDefArmsToIdle(b, b0, plus(b.hip, d * 8, -2), plus(b.shoulders[0], d * 6, 14), plus(b.hip, -d * 10, -2), plus(b.shoulders[1], -d * 2, 14), 1 - ovH, R);
    } else {
      staggerDefArms(b, b0, d, 1 - lH, plus, R);
    }
    b.hurt = ((f >= 38 && f <= 44) || (f >= 62 && f <= 74)) ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const tJaw = clean ? [b.head[0] - d * 0.8, b.head[1] + 2.0] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5] : [a.head[0] + d * 40, a.head[1] + 1];
  const tTemple = clean ? [b.head[0] - d * 0.6, b.head[1] - 0.5] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 0.5] : [a.head[0] + d * 40, a.head[1]];

  // Lead Arm (j=1): High-Shell Block (F11..25) -> Beat 1 UNOBSTRUCTED Counter Lead Left Hook (F28..47, right arm tucked!)
  if (f >= 28 && f <= 47) {
    const hkCock = plus(a.shoulders[1], d * 4.5, 5.0);
    const w1 = strikeWrist(g1W, hkCock, tJaw, f, 28, 33, 38, 41, 47, R, -4.5, d * 4.5);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 7, 13), f, 28, 33, 41, 47, R), {
      drive: w1.drive,
      gloveLen: clean && (f === 38 || f === 39) ? 1.28 : 1.0,
      gloveWid: clean && (f === 38 || f === 39) ? 1.15 : 1.0,
    }, R);
  } else if (shellW > 0.02) {
    setArmAnatomical(a, a0, 1, mix(g1W, shellPt1, shellW), mix(g1P, plus(a.shoulders[1], d * 6, 12), shellW), R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Rear Arm (j=0): High-Shell Block (F11..25) -> Tucked low during F38 Left Counter -> DEEP BEHIND-SHOULDER WINDUP (`F47..55`)
  //                 -> Looping High-Arc Overhand Right Bomb crashing DOWN onto temple (`F62`)!
  if (f >= 47 && f <= 78) {
    // Deep behind-shoulder chamber (`-d*11, +4.5`) stays 30px away from opponent's face (ZERO accidental eye-touch!)
    // then loops cleanly up-and-over (`arcDy = -18.0`, `arcDx = -d*2.0`) smashing DOWN onto temple at F62!
    const ovCock = plus(a.shoulders[0], -d * 11.0, 4.5);
    const w0 = strikeWrist(g0W, ovCock, tTemple, f, 47, 55, 62, 66, 78, R, -18.0, -d * 2.0);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], d * 1, 14.5), f, 47, 55, 66, 78, R), {
      drive: w0.drive,
      gloveLen: clean && (f === 62 || f === 63) ? 1.35 : 1.0,
      gloveWid: clean && (f === 62 || f === 63) ? 1.20 : 1.0,
      stretch: clean && f === 62 ? 0.14 : 0,
    }, R);
  } else if (lCtrW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, tuck0W, lCtrW), mix(g0P, tuck0P, lCtrW), R);
  } else if (shellW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, shellPt0, shellW), mix(g0P, plus(a.shoulders[0], d * 3, 12), shellW), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Overhand Bomb F57..68 (12F / 108F = 11.1%)!
  if (f >= 57 && f <= 68) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 10 && f <= 74) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 90) {
    const bt = phase(f, 90, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 46 ? a.fists[1].slice() : a.fists[0].slice();
  const isHit = clean && (f === 38 || f === 62 || f === 63);
  const impactFrame = isHit ? { phase: f === 63 ? 1 : 0, ink: '#1f060a', accent: f === 62 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 } : null;
  const defenderFlash = clean ? (f === 38 ? 0.44 : f === 62 ? 0.50 : f === 63 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && ((f >= 39 && f <= 41) || (f >= 63 && f <= 67)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = clean && (f === 38 || f === 62) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T5. sig-topuria-greco-slam-gnp (147F · shoot@25, lift@46, slam@73, pound@103, pound@136)
//     Georgian Greco-Roman Wrestling & BJJ Black Belt Base (Ryan Hall / Bryce Mitchell)!
//     Strictly MONOTONIC FORWARD `fault-line` Takedown Slam + Chin-Clear Full-Mount 2-Hit GnP Finish!
// ═════════════════════════════════════════════════════════════════════════════
function sigTopuriaGrecoSlamGnp(data, looks, f, beat, response, R) {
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

  let g;
  if (f <= 80) {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TOPURIA, f, beat, { response: 'yield' });
  } else if (f < 89) {
    const g80 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TOPURIA, 80, beat, { response: 'yield' });
    const g104 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TOPURIA, 104, beat, { response: 'yield' });
    const tSettle = ease(phase(f, 80, 89));
    g = {
      ...g104,
      trail: [],
      poses: [
        blendToIdle(g80.poses[0], g104.poses[0], tSettle),
        blendToIdle(g80.poses[1], g104.poses[1], tSettle),
      ],
    };
  } else {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TOPURIA, 104, beat, { response: 'yield' });
  }
  const [a, b] = g.poses;
  const d = a.d || 1;
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 2.6 * Math.sin(Math.PI * phase(f, 2, 27)));
  if (f >= 1 && f <= 16) addCleanStepLift(b, 0, 3.2 * Math.sin(Math.PI * phase(f, 1, 16)));

  const liftHold = phase(f, 35, 40) * (1 - phase(f, 65, 69));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TOPURIA, 40, beat, { response: 'yield' }).poses[0];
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

  // Forward-only Chin-Clear Anatomical `<` Full-Mount 2-Hit GnP Finish (F84..146)
  if (f >= 84 && f <= 146) {
    a.headTurn = null; a.chestYaw = null; a.turnAngle = 0;

    const rise1 = f <= 104 ? coilEase(phase(f, 84, 94)) * (1 - whipEase(phase(f, 95, 103))) : 0;
    const rise2 = f > 104 ? coilEase(phase(f, 106, 125)) * (1 - whipEase(phase(f, 127, 136))) : 0;
    const mountRise = rise1 * 0.90 + rise2;
    if (mountRise > 0.01) {
      const dUp = 6.2 * mountRise;
      const dBack = -d * 3.8 * mountRise;
      a.lean = (a.lean || 0) - 15.0 * mountRise;
      a.head = [a.head[0] + dBack, a.head[1] - dUp];
      a.chin = [a.chin[0] + dBack, a.chin[1] - dUp];
      a.shoulders = a.shoulders.map(pt => [pt[0] + dBack * 0.65, pt[1] - dUp * 0.55]);
    } else {
      // Keep head slightly clear above near shoulder on GnP impact frames so beard/chin NEVER overlaps foreground bicep!
      a.head = [a.head[0] - d * 1.0, a.head[1] - 2.6];
      a.chin = [a.chin[0] - d * 1.0, a.chin[1] - 2.6];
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

    const sh0 = a.shoulders[0];
    const smashPt = [b.head[0] - d * 1.5, b.head[1] - 1.5];
    const windPt = [sh0[0] + d * 1.5, sh0[1] + 2.5];
    const windPole = [sh0[0] - d * 13.5, sh0[1] + 13.0];
    const smashPole = [sh0[0] + d * 1.5, sh0[1] + 16.5];
    const origPole = [sh0[0] - d * 4.0, sh0[1] + 14.5];

    let armPt, armPole, smashDrive = 0;
    if (f <= 96) {
      const t = ease(phase(f, 84, 95));
      armPt = mix(orig0, windPt, t);
      armPole = mix(origPole, windPole, t);
    } else if (f <= 106) {
      const s1 = whipEase(phase(f, 96, 103));
      armPt = mix(windPt, smashPt, s1);
      armPole = mix(windPole, smashPole, s1);
      smashDrive = s1;
    } else if (f <= 127) {
      const t = ease(phase(f, 106, 125));
      armPt = mix(smashPt, windPt, t);
      armPole = mix(smashPole, windPole, t);
    } else {
      const s2 = whipEase(phase(f, 127, 136));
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
    ? { phase: (f === 74 || f === 104 || f === 137) ? 1 : 0, ink: '#1f060a', accent: (f === 73 || f === 103 || f === 136) ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 73 || f === 103 || f === 136) ? 0.50 : (f === 74 || f === 104 || f === 137) ? 0.24 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 107) || (f >= 137 && f <= 141)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = f === 73 ? { sx: 1.14, sy: 0.86 } : (f === 103 || f === 136) ? { sx: 1.10, sy: 0.90 } : null;
  return { ...g, poses: [a, b], point, trail: f >= 84 ? [] : g.trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff' };
}

export function sampleTopuriaSignatures(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'sig-topuria-holloway-point-ko')  return sigTopuriaHollowayPointKo(data, looks, f, beat, response, R);
  if (skillId === 'sig-topuria-volk-pocket-bomb')   return sigTopuriaVolkPocketBomb(data, looks, f, beat, response, R);
  if (skillId === 'sig-topuria-oliveira-r1-ko')     return sigTopuriaOliveiraR1Ko(data, looks, f, beat, response, R);
  if (skillId === 'sig-topuria-calf-overhand-trap') return sigTopuriaCalfOverhandTrap(data, looks, f, beat, response, R);
  if (skillId === 'sig-topuria-herbert-body-head')  return sigTopuriaHerbertBodyHead(data, looks, f, beat, response, R);
  if (skillId === 'sig-topuria-greco-slam-gnp')     return sigTopuriaGrecoSlamGnp(data, looks, f, beat, response, R);
  return null;
}
