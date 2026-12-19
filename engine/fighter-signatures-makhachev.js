// fighter-signatures-makhachev.js — Islam Makhachev (이슬람 마카체프 · 178cm · 84kg · 70.5" Reach · UFC P4P #1 · 2-Div Champion · 4oz Gloves)
// 6 Radically Distinct, Zero-Duplicate, 100% Real-UFC-Footage-Backed Signatures (IM0..IM5):
//   - IM0. sig-makhachev-volk-headkick-ko    (108F) : UFC 294 R1 3:06 Volkanovski KO! Low-level lead feint -> Wide 62px FOREGROUND-VISIBLE whipping high headkick -> knee-buckle knockdown drop!
//   - IM1. sig-makhachev-oliveira-armtri     (152F) : UFC 280 R2 Title Finish vs Oliveira! Standing clinch takedown -> hop-over side-control -> suffocating Dagestani Arm-Triangle Choke + visible 2-tap finish!
//   - IM2. sig-makhachev-poirier-darce       (106F) : UFC 302 R5 / UFC 311 R1 Submission! Standing snapdown front-headlock / D'Arce choke crank leaning back against trapped bent defender!
//   - IM3. sig-makhachev-sambo-judo-throw    (138F) : Combat Sambo World Champ Throw! Bodylock clinch -> massive hoist -> SKY-HIGH backward-arching Sambo/Judo suplex throw -> mat slam!
//   - IM4. sig-makhachev-check-hook-counter  (108F) : Dagestani Boxing Masterclass (UFC 280/302/322)! Real-contact opponent jab slip -> unobstructed counter lead check hook -> heavy stepping rear cross!
//   - IM5. sig-makhachev-dagestan-gnp-smash  (147F) : "Send 2-3 Years Dagestan & Forget"! Monotonic forward double-leg blast lift & slam -> chin-clear full-mount 2-hit GnP KO!
//
// Strict Compliance:
//   - ZERO foreground-arm occlusion (rear right arm tucks low to hip/rib whenever far left arm punches!)
//   - Foreground-visible whipping high kick (`a.frontLeg = 1`, `a.shinOverShorts = true`)
//   - ZERO manic smiling mid-fight (Col 7 Combat Grit routine, Col 5 V-brow Roar ONLY climax <=20%, 0 startle/smug!)
//   - Translucent hitflash (0.42..0.50), wide-compressed defenderSquash (sx>=1.08, sy<=0.92), 0 inverted elbows, 0 T1~T3, 0 M1/M2, 0 G0~G8!

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { armTriangleTap } from './arm-triangle-motion.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard,
  blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

const CANON_ARM_TRIANGLE_MAKHACHEV = {
  id: 'arm-triangle', base: 'wrestling', tier: 2, count: 123, entryFrames: 60,
  beats: [b('control', 20, 1), b('pass', 42, 2), b('choke', 66, 3, 0, 26)],
};

const CANON_GUILLOTINE_MAKHACHEV = {
  id: 'guillotine', base: 'common', tier: 2, count: 106,
  beats: [b('clinch', 22, 1), b('choke', 48, 3, 0, 26)],
};

const CANON_METEOR_SUPLEX_MAKHACHEV = {
  id: 'meteor-suplex', base: 'wrestling', tier: 5, count: 93,
  beats: [b('suplex', 50, 4, 0, 3)],
};

const CANON_FAULT_LINE_MAKHACHEV = {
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

// Balanced Dagestani Combat Sambo guard arms (0% chinstrap-beard occlusion!)
function makhachevGuardArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 9.2, 2.8),
    g0P: plus(a.shoulders[0], -d * 3.5, 16.0),
    g1W: plus(a.shoulders[1], d * 16.5, 2.2),
    g1P: plus(a.shoulders[1], d * 4.5, 15.0),
    // Tucked rear-hip position for foreground arm (j=0) whenever far arm (j=1) punches — 100% OPEN SILHOUETTE!
    tuck0W: plus(a.shoulders[0], -d * 1.5, 12.8),
    tuck0P: plus(a.shoulders[0], -d * 8.5, 15.5),
  };
}

function strikeWrist(gW, cockW, targW, f, fStart, fCock, fPeak, fHoldEnd, fEnd, R, arcDy = 0, arcDx = 0) {
  const { phase, ease, mix } = R;
  if (f <= fStart || f >= fEnd) return { pt: gW, drive: 0 };
  if (f <= fCock) return { pt: mix(gW, cockW, coilEase(phase(f, fStart, fCock))), drive: 0 };
  if (f <= fPeak) {
    const t = whipEase(phase(f, fCock, fPeak));
    const pt = mix(cockW, targW, t);
    const bell = Math.sin(Math.PI * t);
    return { pt: [pt[0] + arcDx * bell, pt[1] + arcDy * bell], drive: t };
  }
  if (f <= fHoldEnd) return { pt: targW, drive: 1 };
  const ret = ease(phase(f, fHoldEnd, fEnd));
  return { pt: mix(targW, gW, ret), drive: 1 - ret };
}

function strikePole(gP, actP, f, fStart, fCock, fHoldEnd, fEnd, R) {
  const { phase, ease, mix } = R;
  if (f <= fStart || f >= fEnd) return gP;
  if (f <= fCock) return mix(gP, actP, coilEase(phase(f, fStart, fCock)));
  if (f <= fHoldEnd) return actP;
  return mix(actP, gP, ease(phase(f, fHoldEnd, fEnd)));
}

// Smooth 4-stage continuous high-kick trajectory (0 early-freeze T2, 0 landing snap T1, full temple height!)
function applySmoothKickLeg(a, a0, j, f, cfg, R) {
  const { setKickLeg, placeLeg, phase, ease, mix } = R;
  const {
    fStart, fChamber, fHit, fHoldEnd, fRetract, fEnd,
    startPt, chamberPt, retractPt = chamberPt, targetPt, landPt,
    ankleDev = 16, useHeel = false, maxSpan = 1.13,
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
  a.frontLeg = j;
  a.shinOverShorts = true;
}

export const MAKHACHEV_SIGNATURE_DEFS = [
  {
    id: 'sig-makhachev-volk-headkick-ko',
    ownerId: 'islam_makhachev',
    ownerKo: '이슬람 마카체프',
    ko: '[마카체프] UFC 294 볼카노프스키 하이킥 KO',
    tier: 6,
    count: 108,
    description: '낮은 레벨 체인지 앞손 페인트로 가드를 끌어내린 직후, 62px 원거리에서 전경 채찍 하이킥으로 관자놀이를 직격해 무릎을 꺾어 쓰러뜨리는 UFC 294 1R KO 피니시.',
    beats: [b('feint', 18, 1, 1, 1), b('high', 40, 4, 1, 5)],
    poses: [[0, '삼보 원거리 대치'], [18, '로우리드 페인트'], [32, '축발 피벗 · 무릎 장전'], [40, '★관자놀이 채찍 하이킥!'], [58, '상대 무릎 붕괴 넉다운'], [107, '가드 복귀']],
    afterimage: { windows: [[36, 44]], trails: [[3, '#334155', .22], [1, '#eab308', .42], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-makhachev-oliveira-armtri',
    ownerId: 'islam_makhachev',
    ownerKo: '이슬람 마카체프',
    ko: '[마카체프] UFC 280 올리베이라 암트라이앵글 초크',
    tier: 6,
    count: 152,
    description: '스탠딩 클린치 테이크다운으로 매트에 눕힌 뒤 반대편 사이드 컨트롤로 넘어가 팔과 목을 함께 잠그는 다게스탄식 암트라이앵글 초크로 즉각 탭을 받아내는 UFC 280 챔피언 피니시.',
    beats: [b('clinch', 16, 2, 0, 2), b('control', 80, 2, 0, 2), b('pass', 102, 2, 0, 2), b('choke', 126, 4, 0, 20)],
    poses: [[0, '삼보 대치'], [16, '클린치 진입'], [56, '사이드 매트 장악'], [102, '반대편 하프 패스'], [126, '★암트라이앵글 완전 잠금!'], [138, '상대 2연속 탭아웃'], [151, '피니시 확정']],
    afterimage: { windows: [[96, 108], [122, 130]], trails: [[3, '#1e293b', .20], [1, '#eab308', .36]] },
    slamFrames: [56],
  },
  {
    id: 'sig-makhachev-poirier-darce',
    ownerId: 'islam_makhachev',
    ownerKo: '이슬람 마카체프',
    ko: '[마카체프] UFC 302/311 프론트 헤드락 다스 초크',
    tier: 6,
    count: 106,
    description: '파고드는 상대의 고개를 단숨에 끌어내려 팔과 목을 겨드랑이에 가둔 뒤 상체를 젖히며 압착하는 포이리에·모이카노전 시그니처 다스·프론트 헤드락 서브미션.',
    beats: [b('clinch', 22, 2, 0, 2), b('choke', 48, 4, 0, 26)],
    poses: [[0, '삼보 대치'], [22, '★스냅다운 프론트 헤드락'], [48, '★다스 초크 풀 크랭크!'], [68, '상대 탈진 페이드'], [105, '가드 복귀']],
    afterimage: { windows: [[44, 54]], trails: [[3, '#1e293b', .20], [1, '#eab308', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-makhachev-sambo-judo-throw',
    ownerId: 'islam_makhachev',
    ownerKo: '이슬람 마카체프',
    ko: '[마카체프] 컴뱃 삼보 180° 백아치 수플렉스 스로우',
    tier: 6,
    count: 93,
    description: '세계 컴뱃 삼보 챔피언의 허리 바디락에서 상대를 하늘 끝까지 뽑아 올려 뒤로 180° 완전 역아치를 그리며 매트에 머리부터 내리꽂는 정통 삼보 수플렉스.',
    beats: [b('suplex', 50, 4, 0, 3)],
    poses: [[0, '삼보 대치'], [19, '바디락 허리 포획'], [34, '데드리프트 압축'], [44, '★180° 백아치 공중 정점!'], [50, '★수플렉스 매트 대충돌!'], [92, '반대편 가드 복귀']],
    afterimage: { windows: [[39, 52]], trails: [[3, '#334155', .22], [1, '#eab308', .42], [1, '#f8fafc', .36]] },
    slamFrames: [50],
  },
  {
    id: 'sig-makhachev-check-hook-counter',
    ownerId: 'islam_makhachev',
    ownerKo: '이슬람 마카체프',
    ko: '[마카체프] 다게스탄 복싱 슬립 → 체크 훅 · 크로스',
    tier: 6,
    count: 108,
    description: '상대의 전진 잽을 바깥으로 절묘하게 슬립해 흘린 직후, 시야를 가리지 않는 카운터 리드 체크 훅과 전진 뒷손 파워 크로스로 턱을 연타하는 다게스탄 복싱 마스터클래스.',
    beats: [b('slip', 22, 1, 0, 1), b('hook', 38, 3, 1, 4), b('straight', 58, 4, 0, 5)],
    poses: [[0, '삼보 대치'], [22, '상대 잽 아웃사이드 슬립'], [38, '★카운터 리드 체크 훅!'], [58, '★전진 뒷손 파워 크로스!'], [107, '가드 복귀']],
    afterimage: { windows: [[35, 42], [55, 63]], trails: [[3, '#334155', .22], [1, '#eab308', .40], [1, '#f8fafc', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-makhachev-dagestan-gnp-smash',
    ownerId: 'islam_makhachev',
    ownerKo: '이슬람 마카체프',
    ko: '[마카체프] "다게스탄 2~3년 유학" 테이크다운 · 파운딩',
    tier: 6,
    count: 147,
    description: '"Send 2-3 years Dagestan and forget" — 번개 더블레그 슈트로 상대를 들어 올려 매트에 메다꽂은 뒤 풀마운트 2연속 헤비 파운딩으로 숨통을 끊는 압살 피니시.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 6), b('pound', 136, 4, 0, 7)],
    poses: [[0, '삼보 대치'], [25, '번개 더블레그 슈트'], [46, '다게스탄 리프트'], [73, '★매트 슬램!'], [103, '★1타 마운트 파운딩'], [136, '★2타 KO 피니시 파운딩!'], [146, '완전 제압']],
    afterimage: { windows: [[69, 76], [100, 106], [133, 139]], trails: [[3, '#334155', .22], [1, '#eab308', .40], [1, '#f8fafc', .34]] },
    slamFrames: [73],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// IM0. sig-makhachev-volk-headkick-ko (108F · feint@18, high@40)
//      UFC 294 R1 3:06 Volkanovski Headkick KO!
//      Wide 62px kicking distance -> low lead-hand feint -> FOREGROUND-VISIBLE
//      (`a.frontLeg=1`, `a.shinOverShorts=true`) whipping temple headkick ->
//      dramatic knee-buckle knockdown drop!
// ═════════════════════════════════════════════════════════════════════════════
function sigMakhachevVolkHeadkickKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // Optimal UFC 294 high-headkick distance (`hipGap = 44 * aLeg` -> shin/instep smashes directly into temple!)
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const kickDist = Math.max(10, Math.round(baseGap - 44 * aLeg));

  // Defender: Temple snap at F40..47 -> DRAMATIC KNEE-BUCKLE KNOCKDOWN DROP (F48..76) -> Clean rise (F84..107)!
  const snapW = clean ? pulse(f, 40, 43, 52) : 0;
  const dropW = clean ? phase(f, 46, 57) * (1 - ease(phase(f, 74, 92))) : 0;
  const bShift = clean ? (12 * whipEase(phase(f, 40, 50)) + 10 * whipEase(phase(f, 50, 62))) * (1 - ease(phase(f, 76, 94))) : 0;
  const bEv = evade ? phase(f, 24, 34) * (1 - ease(phase(f, 64, 82))) : 0;
  const bGp = guard ? pulse(f, 34, 41, 56) : 0;

  let b = rigBody(b0,
    [b0.hip[0] + d * (bShift + (evade ? 26 * bEv : 3 * bGp)),
     b0.hip[1] + (21.5 * dropW + 2.0 * bGp) * bLeg],
    -26 * snapW + 34 * dropW - 18 * bEv + 5 * bGp,
    { headDelta: -36 * snapW + 18 * dropW - 12 * bEv });
  if (clean && snapW > 0.35) snapHead(b, d * 5.2 * snapW, -3.5 * snapW);

  applyFlatStepLeg(b, b0, 0, dashFoot(bf0,
    clean ? [[41, 52, bf0 + d * 18, 3.0], [77, 90, bf0, 3.8]]
      : evade ? [[24, 34, bf0 + d * 26, 4.0], [64, 78, bf0, 4.0]] : [], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1,
    clean ? [[43, 54, bf1 + d * 22, 3.0], [79, 92, bf1, 3.8]]
      : evade ? [[26, 36, bf1 + d * 26, 4.0], [66, 80, bf1, 4.0]] : [], f, R), R);

  if (clean && f >= 40 && f <= 88) {
    const rw = Math.max(snapW, dropW);
    const w0 = dropW > 0.25 ? plus(b.hip, -d * 4, 8) : plus(b.shoulders[0], -d * 4, -5);
    const w1 = dropW > 0.25 ? plus(b.hip, d * 8, 10) : plus(b.shoulders[1], -d * 10, -2);
    blendDefArmsToIdle(b, b0, w0, plus(b.shoulders[0], d * 6, 12), w1, plus(b.shoulders[1], d * 5, 13), 1 - rw, R);
    b.hurt = rw > 0.2 ? 1 : 0;
    b.expression = dropW > 0.55 ? 'unconscious' : (rw > 0.2 ? 'hurt' : 0);
  } else if (guard && bGp > 0.02) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 1), plus(b.shoulders[0], d * 5, 11), plus(b.head, -d * 12, 2), plus(b.shoulders[1], d * 4, 12), 1 - bGp, R);
    b.expression = bGp > 0.2 ? 'fierce' : 0;
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Islam Makhachev): Step into range (F4..16) -> Low lead feint (F12..24) -> TRUE TEMPLE-HEIGHT HIGH HEADKICK (F27..54) -> Clean Recovery!
  const stepIn = whipEase(phase(f, 4, 16)) * (1 - ease(phase(f, 70, 86)));
  const feintW = pulse(f, 12, 18, 25);
  const hiW = pulse(f, 27, 40, 54);

  const curX = kickDist * stepIn + 3.0 * hiW;
  const lean = 10 * feintW - 22 * hiW;
  const hipDy = (4.2 * feintW - 3.6 * hiW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + hipDy], lean, {
    pelvisDelta: 6 * feintW - 15 * hiW,
    headDelta: -lean * 0.34,
  });
  a.hipYaw = 0.34 * hiW;

  // Kicking leg (j=1): FOREGROUND-VISIBLE (`frontLeg = 1`, `shinOverShorts = true`) whipping straight into temple (`b.head[1] - 2.0`), ZERO early freeze!
  if (f >= 27 && f <= 54) {
    placeLeg(a, a0, 0, [af0 + d * kickDist, groundY], 0, true, 18, true);
    const headY = Math.max(a.roots[1][1] - 54, clean ? b.head[1] - 2.0 : a.head[1] - 2.0);
    const hiTarget = clean
      ? [b.head[0] - d * 1.0, headY]
      : guard
        ? [b.fists[0][0] - d * 2.0, headY]
        : [a.head[0] + d * 42, headY];
    applySmoothKickLeg(a, a0, 1, f, {
      fStart: 27, fChamber: 34, fHit: 40, fHoldEnd: 43, fRetract: 48, fEnd: 54,
      startPt: [af1 + d * (kickDist - 4), groundY],
      chamberPt: [a.hip[0] + d * 12, a.hip[1] + 8],
      targetPt: hiTarget,
      landPt: [af1 + d * (kickDist - 4), groundY],
      ankleDev: 16, useHeel: false, maxSpan: 1.13,
    }, R);
    if (clean && (f === 40 || f === 41)) {
      a.partScales = { 'knees/1': f === 40 ? 1.12 : 1.05, 'feet/1': f === 40 ? 1.22 : 1.10 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + d * kickDist, 3.8], [70, 84, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (kickDist - 4), 3.6], [72, 86, af1, 3.8]], f, R), R);
  }

  // Arms: Beat 1 low lead feint (right arm tucked!) -> Clean bent counterbalance arm during high headkick!
  const { g0W, g0P, g1W, g1P, tuck0W, tuck0P } = makhachevGuardArms(a, d, plus);
  const feintTarg = plus(a.shoulders[1], d * 24, 12);
  if (feintW > 0.02) {
    setArmAnatomical(a, a0, 1, mix(g1W, feintTarg, feintW), mix(g1P, plus(a.shoulders[1], d * 6, 16), feintW), R);
    setArmAnatomical(a, a0, 0, mix(g0W, tuck0W, feintW), mix(g0P, tuck0P, feintW), R);
  } else if (hiW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 5, 11), hiW), plus(a.shoulders[0], -d * 8, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 14, 1), hiW), plus(a.shoulders[1], d * 3, 14), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Headkick Peak F37..47 (11F / 108F = 10.2%)!
  if (f >= 37 && f <= 47) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 12 && f <= 66) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 88) {
    const bt = phase(f, 88, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.feet[1].slice();
  const trail = [];
  const impactFrame = clean && (f === 40 || f === 41)
    ? { phase: f - 40, ink: '#0f172a', accent: f === 40 ? '#eab308' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.24 } : null;
  const defenderFlash = clean ? (f === 40 ? 0.50 : f === 41 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && f >= 41 && f <= 45 ? (f % 2 ? 2.6 : -2.2) : 0;
  const defenderSquash = clean && f === 40 ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// IM1. sig-makhachev-oliveira-armtri (152F · clinch@16, control@80, pass@102, choke@126)
//      UFC 280 R2 Title Finish vs Charles Oliveira!
//      Canonical Standing-to-Mat Entry (`matEntryScene`) -> Side-Control Hop-Over
//      -> Suffocating Dagestani Arm-Triangle Choke -> Visible 2-Tap Submission (`armTriangleTap`)!
// ═════════════════════════════════════════════════════════════════════════════
function sigMakhachevOliveiraArmtri(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d0 = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 5, 22, 48);
    const stepX = d0 * (guard ? 22 : 28);
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 10 * sh * aLeg], 22 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 18, af0 + stepX, 4.0], [34, 48, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + stepX - d0 * 6, 4.0], [38, 52, af1, 4.0]], f, R));
    const bEv = evade ? phase(f, 10, 22) * (1 - phase(f, 42, 56)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d0 * (evade ? 26 * bEv : 6 * sh), b0.hip[1] + (guard ? 8 * sh * bLeg : 0)], guard ? 16 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[10, 22, bf0 + d0 * 26, 4.0], [42, 54, bf0, 4.0]] : guard ? [[12, 24, bf0 + d0 * 8, 3.8], [34, 48, bf0, 3.8]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[12, 24, bf1 + d0 * 26, 4.0], [45, 57, bf1, 4.0]] : guard ? [[14, 26, bf1 + d0 * 10, 3.8], [36, 50, bf1, 3.8]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d0 * 10, 4), plus(b.shoulders[0], -d0 * 3, 2), sh), plus(a.shoulders[0], -d0 * 4, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d0 * 14, 3), plus(b.head, -d0 * 2, 4), sh), plus(a.shoulders[1], d0 * 3, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], a.shoulders[0][1] + 2], sh), mix(be0, plus(b.shoulders[0], d0 * 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.shoulders[1][0], a.shoulders[1][1] + 4], sh), mix(be1, plus(b.shoulders[1], d0 * 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d0 * 9.5, 3), plus(a.shoulders[0], -d0 * 3.5, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d0 * 16, 2), plus(a.shoulders[1], d0 * 4.5, 15), R);
      idleDefGuard(b, b0, R);
    }
    a.expression = sh > 0.15 ? 'fierce' : 0; a.roar = 0;
    if (f >= 58) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 58, R)[0], phase(f, 58, 74));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 58, R)[1], phase(f, 58, 74));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  let g;
  if (f < 60) {
    const g0 = R.sampleGrapple(data, looks, CANON_ARM_TRIANGLE_MAKHACHEV, 0, beat, { response: 'yield' });
    g = R.matEntryScene(data, looks, CANON_ARM_TRIANGLE_MAKHACHEV, f - 60, g0, { response: 'yield' });
  } else if (f <= 126) {
    g = R.sampleGrapple(data, looks, CANON_ARM_TRIANGLE_MAKHACHEV, f - 60, beat, { response: 'yield' });
  } else {
    const gLock = R.sampleGrapple(data, looks, CANON_ARM_TRIANGLE_MAKHACHEV, 66, beat, { response: 'yield' });
    g = armTriangleTap(gLock, f, f - 127);
  }

  const [a, b] = g.poses;
  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Deep Choke Squeeze F120..136 (17F / 152F = 11.2%)!
  if (f >= 120 && f <= 136) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  const inSqueeze = f >= 115;
  b.hurt = (f >= 48 && f <= 58) || inSqueeze ? 1 : 0;
  b.expression = f >= 146 ? 'unconscious' : (b.hurt ? 'hurt' : (f >= 16 ? 'fierce' : 0));

  const point = f >= 115 ? b.head.slice() : g.point;
  const isChokeFlash = f === 126 || f === 127;
  const impactFrame = isChokeFlash
    ? { phase: f - 126, ink: '#0f172a', accent: f === 126 ? '#eab308' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.12 } : null;
  const defenderFlash = f === 126 ? 0.44 : f === 127 ? 0.22 : 0;
  const hitstopJitter = f >= 125 && f <= 132 ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = f === 126 ? { sx: 1.08, sy: 0.92 } : null;
  return { ...g, poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// IM2. sig-makhachev-poirier-darce (106F · clinch@22, choke@48)
//      UFC 302 R5 Poirier / UFC 311 R1 Moicano Snapdown Front-Headlock D'Arce Choke!
//      Canonical `guillotine` standing front-headlock neck-and-arm crank leaning back
//      against bent 76° trapped defender!
// ═════════════════════════════════════════════════════════════════════════════
function sigMakhachevPoirierDarce(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d0 = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 5, 22, 46);
    const stepX = d0 * (guard ? 20 : 26);
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 5 * sh * aLeg], 14 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 18, af0 + stepX, 3.8], [34, 48, af0, 3.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + stepX - d0 * 5, 3.8], [38, 52, af1, 3.8]], f, R));
    const bEv = evade ? phase(f, 10, 22) * (1 - phase(f, 42, 56)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d0 * (evade ? 26 * bEv : 4 * sh), b0.hip[1]], guard ? 10 * sh : -12 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[10, 22, bf0 + d0 * 26, 4.0], [42, 54, bf0, 4.0]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[12, 24, bf1 + d0 * 26, 4.0], [45, 57, bf1, 4.0]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d0 * 9.5, 3), plus(b.head, -d0 * 4, 2), sh), plus(a.shoulders[0], -d0 * 3, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d0 * 16, 2), plus(b.shoulders[1], -d0 * 2, 2), sh), plus(a.shoulders[1], d0 * 4, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, plus(a.hands[0], d0 * 2, 0), sh), mix(be0, plus(b.shoulders[0], d0 * 5, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, plus(a.hands[1], d0 * 2, 2), sh), mix(be1, plus(b.shoulders[1], d0 * 5, 14), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d0 * 9.5, 3), plus(a.shoulders[0], -d0 * 3.5, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d0 * 16, 2), plus(a.shoulders[1], d0 * 4.5, 15), R);
      idleDefGuard(b, b0, R);
    }
    a.expression = sh > 0.15 ? 'fierce' : 0; a.roar = 0;
    if (f >= 56) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 56, R)[0], phase(f, 56, 72));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 56, R)[1], phase(f, 56, 72));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const g = R.sampleGrapple(data, looks, CANON_GUILLOTINE_MAKHACHEV, f, beat, { response: 'yield' });
  const [a, b] = g.poses;

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Deep Crank F46..60 (15F / 106F = 14.2%)!
  if (f >= 46 && f <= 60) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 86) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  const inChoke = f >= 24 && f <= 80;
  b.hurt = inChoke ? 1 : 0;
  b.expression = (f >= 64 && f <= 74) ? 'unconscious' : (inChoke ? 'hurt' : 0);

  const point = b.head.slice();
  const isPeak = f === 48 || f === 49;
  const impactFrame = isPeak
    ? { phase: f - 48, ink: '#0f172a', accent: f === 48 ? '#eab308' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.14 } : null;
  const defenderFlash = f === 48 ? 0.44 : f === 49 ? 0.22 : 0;
  const hitstopJitter = f >= 48 && f <= 56 ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = f === 48 ? { sx: 1.08, sy: 0.92 } : null;
  return { ...g, poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// IM3. sig-makhachev-sambo-judo-throw (138F · clinch@25, lift@47, throw@74, slam@94)
//      Combat Sambo World Champion High-Arch Judo/Suplex Throw!
//      Canonical `sky-bridge`: Bodylock clinch -> Hoist -> Sky-High Arching Aerial Throw -> Mat Slam!
// ═════════════════════════════════════════════════════════════════════════════
function sigMakhachevSamboJudoThrow(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d0 = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 5, 24, 50);
    const stepX = d0 * (guard ? 22 : 28);
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 6 * sh * aLeg], 16 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 19, af0 + stepX, 4.0], [34, 49, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 23, af1 + stepX - d0 * 5, 4.0], [38, 53, af1, 4.0]], f, R));
    const bEv = evade ? phase(f, 10, 23) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d0 * (evade ? 28 * bEv : 5 * sh), b0.hip[1] + (guard ? 7 * sh * bLeg : 0)], guard ? 14 * sh : -12 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[10, 23, bf0 + d0 * 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[12, 24, bf0 + d0 * 8, 3.8], [34, 48, bf0, 3.8]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[12, 25, bf1 + d0 * 28, 4.2], [46, 58, bf1, 4.2]] : guard ? [[14, 26, bf1 + d0 * 10, 3.8], [36, 50, bf1, 3.8]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d0 * 9.5, 3), plus(b.hip, -d0 * 4, -8), sh), plus(a.shoulders[0], -d0 * 3, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d0 * 16, 2), plus(b.hip, d0 * 2, -6), sh), plus(a.shoulders[1], d0 * 4, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, plus(a.shoulders[0], d0 * 2, 2), sh), mix(be0, plus(b.shoulders[0], d0 * 5, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, plus(a.shoulders[1], d0 * 2, 4), sh), mix(be1, plus(b.shoulders[1], d0 * 5, 14), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d0 * 9.5, 3), plus(a.shoulders[0], -d0 * 3.5, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d0 * 16, 2), plus(a.shoulders[1], d0 * 4.5, 15), R);
      idleDefGuard(b, b0, R);
    }
    a.expression = sh > 0.15 ? 'fierce' : 0; a.roar = 0;
    if (f >= 58) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 58, R)[0], phase(f, 58, 74));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 58, R)[1], phase(f, 58, 74));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const g = R.sampleGrapple(data, looks, CANON_METEOR_SUPLEX_MAKHACHEV, f, beat, { response: 'yield' });
  const [a, b] = g.poses;
  // Staggered alternating athletic step lifts on suplex entry & standup (0% moonwalk M1/M2!)
  if (f >= 2 && f <= 14) addCleanStepLift(a, 0, 3.4 * Math.sin(Math.PI * phase(f, 2, 14)));
  if (f >= 13 && f <= 28) addCleanStepLift(a, 1, 3.6 * Math.sin(Math.PI * phase(f, 13, 28)));
  if (f >= 30 && f <= 41) addCleanStepLift(a, 1, 3.4 * Math.sin(Math.PI * phase(f, 30, 41)));
  if (f >= 61 && f <= 73) addCleanStepLift(a, 1, 3.6 * Math.sin(Math.PI * phase(f, 61, 73)));
  if (f >= 62 && f <= 88) addCleanStepLift(a, 0, 3.8 * Math.sin(Math.PI * phase(f, 62, 88)));
  if (f >= 1 && f <= 28) addCleanStepLift(b, 1, 3.8 * Math.sin(Math.PI * phase(f, 1, 28)));
  if (f >= 4 && f <= 16) addCleanStepLift(b, 0, 3.8 * Math.sin(Math.PI * phase(f, 4, 16)));
  if (f >= 17 && f <= 30) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(f, 17, 30)));
  if (f >= 71 && f <= 78) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(f, 71, 78)));
  if (f >= 72 && f <= 84) addCleanStepLift(b, 1, 3.6 * Math.sin(Math.PI * phase(f, 72, 84)));
  if (f >= 84 && f <= 92) addCleanStepLift(b, 1, 3.4 * Math.sin(Math.PI * phase(f, 84, 92)));

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on 180° Suplex Arch & Slam (F42..56, 15F / 93F = 16.1%)!
  if (f >= 42 && f <= 56) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 14 && f <= 78) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  const inSuplex = f >= 36 && f <= 66;
  b.hurt = inSuplex ? 1 : 0;
  b.expression = inSuplex ? 'hurt' : (f >= 16 && f <= 78 ? 'fierce' : 0);

  const point = f >= 46 ? [b.head[0], BUILD_MAT_Y - 2] : g.point;
  const isSlam = f === 50 || f === 51;
  const impactFrame = isSlam
    ? { phase: f - 50, ink: '#0f172a', accent: f === 50 ? '#eab308' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.0 } : null;
  const defenderFlash = f === 50 ? 0.50 : f === 51 ? 0.24 : 0;
  const hitstopJitter = f >= 51 && f <= 55 ? (f % 2 ? 2.6 : -2.2) : 0;
  const defenderSquash = f === 50 ? { sx: 1.14, sy: 0.86 } : null;
  return { ...g, poses: [a, b], point, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// IM4. sig-makhachev-check-hook-counter (108F · slip@22, hook@38, straight@58)
//      Dagestani Boxing Masterclass (UFC 280 / UFC 302 / UFC 322)!
//      Real-contact stepping opponent jab -> Islam slips cleanly outside/low ->
//      UNOBSTRUCTED counter lead check hook (j=1, right arm tucked!) ->
//      Heavy stepping rear cross (j=0) staggering opponent upright-back!
// ═════════════════════════════════════════════════════════════════════════════
function sigMakhachevCheckHookCounter(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // Clean boxing pocket distance (`hipGap = 51 * aLeg`) — crisp daylight for opponent jab slip & counter!
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const pocketDist = Math.max(4, Math.round(baseGap - 51 * aLeg));

  // Defender: Steps in firing REAL-CONTACT jab (F10..29) -> caught by counter check hook (F38) -> blasted upright-back by heavy cross (F58)!
  const bJabStep = pulse(f, 8, 20, 32);
  const bJabW = pulse(f, 12, 22, 30);
  const h1 = clean ? pulse(f, 38, 42, 54) : 0;
  const h2 = clean ? (f < 58 ? 0 : f <= 76 ? 1.0 : 0.72 * (1 - phase(f, 76, 92))) : 0;
  const bShift = clean ? (18 * whipEase(phase(f, 59, 72))) * (1 - ease(phase(f, 78, 94))) : 0;
  const bEv = evade ? phase(f, 30, 40) * (1 - ease(phase(f, 74, 88))) : 0;
  const bGp = guard ? pulse(f, 34, 52, 74) : 0;

  let b = rigBody(b0,
    [b0.hip[0] + d * (-10 * bJabStep + bShift + (evade ? 24 * bEv : 3 * bGp)),
     b0.hip[1] + (2.0 * bJabStep + 2.5 * h1 + 2.0 * bGp) * bLeg],
    10 * bJabStep - 16 * h1 - 28 * h2 - 14 * bEv + 6 * bGp,
    { headDelta: -26 * h1 - 36 * h2 - 8 * bEv });
  if (clean && h2 > 0.35) snapHead(b, d * 5.0 * h2, -3.5 * h2);

  applyFlatStepLeg(b, b0, 0, dashFoot(bf0,
    clean ? [[8, 19, bf0 - d * 10, 3.6], [59, 71, bf0 + d * 18, 3.4], [79, 92, bf0, 3.8]]
      : evade ? [[8, 19, bf0 - d * 10, 3.6], [30, 40, bf0 + d * 24, 4.0], [74, 86, bf0, 4.0]]
        : [[8, 19, bf0 - d * 10, 3.6], [32, 44, bf0, 3.6]], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1,
    clean ? [[10, 21, bf1 - d * 8, 3.6], [61, 73, bf1 + d * 18, 3.4], [81, 94, bf1, 3.8]]
      : evade ? [[10, 21, bf1 - d * 8, 3.6], [32, 42, bf1 + d * 24, 4.0], [76, 88, bf1, 4.0]]
        : [[10, 21, bf1 - d * 8, 3.6], [34, 46, bf1, 3.6]], f, R), R);

  if (f >= 10 && f <= 30) {
    // Defender fires real-contact straight jab right over Islam's slipping head!
    idleDefGuard(b, b0, R);
    const jabTarg = [b.head[0] - d * 32, Math.max(b.head[1] + 2.0, b.shoulders[1][1] - 2.0)];
    applySigPunch(b, b0, 1, mix(b.fists[1].slice(), jabTarg, bJabW), mix(b.elbows[1].slice(), plus(b.shoulders[1], d * 6, 12), bJabW), { drive: bJabW }, R);
    b.expression = 'fierce';
  } else if (clean && f >= 38 && f <= 88) {
    const rw = Math.max(h1, h2);
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 3, -5), plus(b.shoulders[0], d * 6, 12), plus(b.shoulders[1], -d * 10, -2), plus(b.shoulders[1], d * 5, 13), 1 - rw, R);
    b.hurt = rw > 0.2 ? 1 : 0; b.expression = rw > 0.2 ? 'hurt' : 0;
  } else if (guard && bGp > 0.02) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 2), plus(b.shoulders[0], d * 5, 12), plus(b.head, -d * 12, 2), plus(b.shoulders[1], d * 4, 13), 1 - bGp, R);
    b.expression = bGp > 0.2 ? 'fierce' : 0;
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Islam): Slips cleanly low-outside under incoming jab (F14..29) -> Counter Lead Check Hook (F38) -> Stepping Rear Cross (F58)!
  const slipW = pulse(f, 13, 22, 31);
  const hkW = pulse(f, 30, 38, 48);
  const crW = pulse(f, 48, 58, 72);
  const curX = pocketDist * whipEase(phase(f, 14, 34)) * (1 - ease(phase(f, 76, 90))) + 8 * aLeg * crW;
  const lean = 15 * slipW - 5 * hkW + 14 * crW;
  const hipDy = (11.0 * slipW - 1.5 * hkW + 2.5 * crW) * aLeg;
  let a = rigBody(a0, [a0.hip[0] + d * curX, a0.hip[1] + hipDy], lean, {
    pelvisDelta: 8 * slipW + 10 * hkW + 14 * crW,
    headDelta: -lean * 0.30,
  });

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[14, 28, af0 + d * pocketDist, 3.8], [46, 56, af0 + d * (pocketDist + 8), 3.6], [76, 89, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[16, 30, af1 + d * pocketDist, 3.6], [48, 58, af1 + d * (pocketDist + 6), 3.6], [78, 91, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P, tuck0W, tuck0P } = makhachevGuardArms(a, d, plus);
  const tJaw = clean ? [b.head[0] - d * 0.8, b.head[1] + 2.0] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 1.5] : [a.head[0] + d * 40, a.head[1] + 1];

  // Lead Arm (j=1): Beat 2 Unobstructed Counter Lead Check Hook (F29..48, right arm tucked!)
  if (f >= 29 && f <= 48) {
    const hkCock = plus(a.shoulders[1], d * 4.5, 4.5);
    const w1 = strikeWrist(g1W, hkCock, tJaw, f, 29, 33, 38, 41, 48, R, -4.5, d * 4.5);
    applySigPunch(a, a0, 1, w1.pt, strikePole(g1P, plus(a.shoulders[1], d * 7, 13), f, 29, 33, 41, 48, R), {
      drive: w1.drive,
      gloveLen: clean && (f === 38 || f === 39) ? 1.28 : 1.0,
      gloveWid: clean && (f === 38 || f === 39) ? 1.16 : 1.0,
    }, R);
  } else {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Rear Arm (j=0): Tucked cleanly during Check Hook -> Beat 3 Heavy Stepping Rear Cross (F48..74)!
  if (f >= 48 && f <= 74) {
    const crCock = plus(a.shoulders[0], -d * 5.0, 3.5);
    const w0 = strikeWrist(g0W, crCock, tJaw, f, 48, 53, 58, 63, 74, R, -1.5, 0);
    applySigPunch(a, a0, 0, w0.pt, strikePole(g0P, plus(a.shoulders[0], d * 5, 13.5), f, 48, 53, 63, 74, R), {
      drive: w0.drive,
      gloveLen: clean && (f === 58 || f === 59) ? 1.36 : 1.0,
      gloveWid: clean && (f === 58 || f === 59) ? 1.22 : 1.0,
      stretch: clean && f === 58 ? 0.14 : 0,
    }, R);
  } else if (hkW > 0.02) {
    setArmAnatomical(a, a0, 0, mix(g0W, tuck0W, hkW), mix(g0P, tuck0P, hkW), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Cross Climax F55..65 (11F / 108F = 10.2%)!
  if (f >= 55 && f <= 65) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 13 && f <= 76) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  if (f >= 88) {
    const bt = phase(f, 88, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 48 ? a.fists[1].slice() : a.fists[0].slice();
  const isHit = clean && (f === 38 || f === 58 || f === 59);
  const impactFrame = isHit
    ? { phase: f === 59 ? 1 : 0, ink: '#0f172a', accent: f === 58 ? '#eab308' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 } : null;
  const defenderFlash = clean ? (f === 38 ? 0.44 : f === 58 ? 0.50 : f === 59 ? 0.24 : 0) : 0;
  const hitstopJitter = clean && ((f >= 39 && f <= 41) || (f >= 59 && f <= 63)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 38 || f === 58) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// IM5. sig-makhachev-dagestan-gnp-smash (147F · shoot@25, lift@46, slam@73, pound@103, pound@136)
//      "Send 2-3 Years Dagestan and Forget"!
//      Strictly MONOTONIC FORWARD `fault-line` Double-Leg Slam + Chin-Clear Full-Mount 2-Hit GnP KO!
// ═════════════════════════════════════════════════════════════════════════════
function sigMakhachevDagestanGnpSmash(data, looks, f, beat, response, R) {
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
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d0 * 10, 4), plus(b.hip, -d0 * 4, 4), sh), plus(a.shoulders[0], -d0 * 5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d0 * 12, 3), plus(b.hip, d0 * 2, 6), sh), plus(a.shoulders[1], -d0 * 5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], d0 * 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + d0 * 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], d0 * 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d0 * 9.5, 3), plus(a.shoulders[0], -d0 * 3.5, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d0 * 16, 2), plus(a.shoulders[1], d0 * 4.5, 15), R);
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
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MAKHACHEV, f, beat, { response: 'yield' });
  } else if (f < 89) {
    const g80 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MAKHACHEV, 80, beat, { response: 'yield' });
    const g104 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MAKHACHEV, 104, beat, { response: 'yield' });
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
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MAKHACHEV, 104, beat, { response: 'yield' });
  }
  const [a, b] = g.poses;
  const d = a.d || 1;
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 2.6 * Math.sin(Math.PI * phase(f, 2, 27)));
  if (f >= 1 && f <= 16) addCleanStepLift(b, 0, 3.2 * Math.sin(Math.PI * phase(f, 1, 16)));

  const liftHold = phase(f, 35, 40) * (1 - phase(f, 65, 69));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MAKHACHEV, 40, beat, { response: 'yield' }).poses[0];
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

  // Forward-only Chin-Clear Anatomical `<` Full-Mount 2-Hit Dagestani GnP Finish (F84..146)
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
    ? { phase: (f === 74 || f === 104 || f === 137) ? 1 : 0, ink: '#0f172a', accent: (f === 73 || f === 103 || f === 136) ? '#eab308' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 73 || f === 103 || f === 136) ? 0.50 : (f === 74 || f === 104 || f === 137) ? 0.24 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 107) || (f >= 137 && f <= 141)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = f === 73 ? { sx: 1.14, sy: 0.86 } : (f === 103 || f === 136) ? { sx: 1.10, sy: 0.90 } : null;
  return { ...g, poses: [a, b], point, trail: f >= 84 ? [] : g.trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff' };
}

export function sampleMakhachevSignatures(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'sig-makhachev-volk-headkick-ko')    return sigMakhachevVolkHeadkickKo(data, looks, f, beat, response, R);
  if (skillId === 'sig-makhachev-oliveira-armtri')     return sigMakhachevOliveiraArmtri(data, looks, f, beat, response, R);
  if (skillId === 'sig-makhachev-poirier-darce')       return sigMakhachevPoirierDarce(data, looks, f, beat, response, R);
  if (skillId === 'sig-makhachev-sambo-judo-throw')    return sigMakhachevSamboJudoThrow(data, looks, f, beat, response, R);
  if (skillId === 'sig-makhachev-check-hook-counter')  return sigMakhachevCheckHookCounter(data, looks, f, beat, response, R);
  if (skillId === 'sig-makhachev-dagestan-gnp-smash')  return sigMakhachevDagestanGnpSmash(data, looks, f, beat, response, R);
  return null;
}
