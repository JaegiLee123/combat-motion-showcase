// fighter-signatures-gane.js — Ciryl "Bon Gamin" Gane (시릴 간 · 193cm · 112kg · 81" Reach · UFC Interim HW Champ · 13-0 Muay Thai)
// 6 Iconic Evidence-Based UFC Signatures (100% Make-Weight Studio Parity, 0% overlap with Ngannou/Aspinall/Pereira/Jones/Adesanya!):
//   CG0. sig-gane-ufcparis-tuivasa-ko  (144F, Bespoke)         : UFC Paris vs Tai Tuivasa — Featherweight Feint -> Liver Body Roundhouse Kick -> Sniper Right Cross KO (KO ①)!
//   CG1. sig-gane-ufc256-jds-elbow     (78F,  Studio Delegate) : UFC 256 vs Junior dos Santos — Double Slicing Muay Thai Cross-Elbows (`cross-elbow`)!
//   CG2. sig-gane-ufc265-lewis-clinic  (134F, Bespoke)         : UFC 265 Interim Title vs Derrick Lewis — 81" Pistol Jab -> Inside Calf Chop -> Liver Body Hook -> Sniper Cross!
//   CG3. sig-gane-bon-gamin-redline    (134F, Studio Delegate) : "Heavyweight Moving Like a Featherweight" — Low -> Body -> High -> Flying Kickboxing Storm (`redline`)!
//   CG4. sig-gane-ufcparis-spivac-8limbs(132F,Studio Delegate) : UFC Paris vs Serghei Spivac — Undefeated 13-0 Muay Thai Art of 8 Limbs (`eight-limbs`)!
//   CG5. sig-gane-ufc-mayes-heelhook   (118F, Studio Delegate) : UFC Singapore vs Don'Tale Mayes — Rare Heavyweight Imanari Roll -> Ashi Garami Trip -> Inside Heel Hook (`abyss-heelhook`)!
//
// Zero Circular Imports: Uses shared helpers strictly from ko-poses.js, fighter-signatures-a.js, and duel-topuria-makhachev.js.

import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  setArmAnatomical,
  enforcePairElbows,
  applyFlatStepLeg,
  strikeWrist,
  strikePole,
  guardArmsFor,
  applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

function syncedStepX(homeX, steps, f, R) {
  const { clamp, lerp, ease } = R;
  let x = homeX;
  for (const [a, e, toX] of steps) {
    if (f < a) return x;
    if (f >= e) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, e - a), 0, 1);
    return lerp(x, toX, ease(t));
  }
  return x;
}

function smoothStepFoot(homeX, steps, f, R, baseY = 140.4) {
  const { clamp, lerp, ease } = R;
  let x = homeX;
  for (const [a, e, toX, lift = 2.9] of steps) {
    if (f < a) return { x, y: baseY, pitch: 0, grounded: true };
    if (f >= e) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, e - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const y = baseY - clamp(lift, 2.85, 3.05) * arc;
    return { x: lerp(x, toX, ease(t)), y, pitch: 0, grounded: y >= 138.0 };
  }
  return { x, y: baseY, pitch: 0, grounded: true };
}

function clearPunchFace(a, d, w, plus) {
  if (w <= 0.02) return;
  a.head = plus(a.head, -d * 2.0 * w, -3.2 * w);
  a.chin = plus(a.chin, -d * 2.0 * w, -3.2 * w);
  a.shoulders[0] = plus(a.shoulders[0], 0, 2.8 * w);
}

function idleDefGuard(bPose, b0, R) {
  const bg = guardArmsFor(bPose, R.plus);
  setArmAnatomical(bPose, b0, 0, bg.g0W, bg.g0P, R);
  setArmAnatomical(bPose, b0, 1, bg.g1W, bg.g1P, R);
}

function flailDefArms(bPose, b0, flailW, R) {
  const d = bPose.d || -1;
  const plus = R.plus;
  blendDefArmsToIdle(
    bPose, b0,
    plus(bPose.shoulders[0], -d * 5.0, -3.5), plus(bPose.shoulders[0], -d * 6.0, 13.0),
    plus(bPose.shoulders[1], -d * 10.0, -2.0), plus(bPose.shoulders[1], -d * 5.0, 14.0),
    1 - Math.max(0, Math.min(1, flailW)), R,
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — CIRYL "BON GAMIN" GANE (CG0 ~ CG5)
// ═════════════════════════════════════════════════════════════════════════════
export const GANE_SIGNATURE_DEFS = [
  {
    id: 'sig-gane-ufcparis-tuivasa-ko',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간',
    ko: '[시릴 간] UFC 파리 투이바사전 · 리버 바디킥 → 스나이퍼 크로스 KO (KO ①)',
    tier: 6,
    count: 144,
    description: 'UFC 파리 메인이벤트 타이 투이바사전 3라운드 피니시. 112kg 거구로 페더급처럼 가볍게 스텝 페인트를 넣은 뒤 묵직한 리버 바디 라운드하우스 킥으로 가드를 무너뜨리고, 스텝 인 스나이퍼 라이트 크로스 직격으로 대자 실신 KO(KO ①)를 완성한다.',
    beats: [
      b('feint', 14, 1, 0, 1),
      b('round', 36, 3, 1, 3),
      b('straight', 58, 4, 0, 5),
    ],
    poses: [
      [0, '본 가맹 탄성 스탠스'],
      [14, '★페더급 스텝·앞손 페인트'],
      [33, '뒷발 리버 바디킥 챔버'],
      [36, '★UFC 파리 리버 바디 라운드하우스 킥!'],
      [55, '스텝 인 스나이퍼 크로스 장전'],
      [58, '★★스나이퍼 라이트 크로스 턱 직격 KO!!'],
      [100, '상대 대자 실신 착지(KO ①)'],
      [143, '냉철한 본 가맹 스텝백 마무리'],
    ],
    afterimage: { windows: [[33, 39], [55, 62]], trails: [[3, '#3d0713', .24], [1, '#b91c3b', .44], [1, '#f5c23b', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-gane-ufc256-jds-elbow',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간',
    ko: '[시릴 간] UFC 256 JDS전 · 무에타이 더블 크로스 엘보 컷',
    tier: 6,
    count: 78,
    description: 'UFC 256 주니어 도스 산토스전 KO의 상징. 무에타이 무패 챔피언다운 정교한 거리 장악에서 양쪽 팔꿈치가 교차하며 관자놀이와 턱을 두 획으로 베어내는 고속 더블 크로스 엘보.',
    beats: [
      b('elbow', 23, 2, 0, 3),
      b('elbow', 44, 4, 1, 3),
    ],
    poses: [
      [0, '무에타이 대치'],
      [19, '크로스 엘보 축 회전'],
      [23, '★1타 · 수평 크로스 엘보!'],
      [38, '반대팔 상향 엘보 연결'],
      [44, '★★2타 · UFC 256 라이징 엘보 피니시!!'],
      [77, '가드 복귀'],
    ],
    afterimage: { windows: [[20, 26], [41, 48]], trails: [[3, '#3d0713', .24], [1, '#b91c3b', .44], [1, '#f5c23b', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-gane-ufc265-lewis-clinic',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간',
    ko: '[시릴 간] UFC 265 잠정 타이틀 · 81" 잽 → 카프킥 → 리버훅 · 크로스 클리닉',
    tier: 6,
    count: 134,
    description: 'UFC 265 데릭 루이스전 무결점 잠정 챔피언 아웃파이팅 클리닉. 206cm 피스톤 잽으로 시야를 묶고 인사이드 카프킥으로 하체를 잘라낸 뒤, 리버 바디훅과 스나이퍼 라이트 크로스로 4연타 완봉 타격을 완성한다.',
    beats: [
      b('straight', 20, 2, 1, 2),
      b('calf', 42, 3, 0, 3),
      b('body', 64, 3, 1, 3),
      b('straight', 86, 4, 0, 5),
    ],
    poses: [
      [0, '81" 아웃파이팅 대치'],
      [20, '★1타 · 81" 피스톤 리드 잽'],
      [42, '★2타 · 인사이드 카프 찹!'],
      [64, '★3타 · 리드 리버 바디훅!'],
      [86, '★★4타 · UFC 265 스나이퍼 크로스 피니시!!'],
      [133, '탄성 아웃스텝 복귀'],
    ],
    afterimage: { windows: [[18, 23], [39, 45], [61, 67], [83, 90]], trails: [[3, '#3d0713', .22], [1, '#b91c3b', .42], [1, '#f5c23b', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-gane-bon-gamin-redline',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간',
    ko: '[시릴 간] "페더급처럼 움직이는 헤비급" · 레드라인 4단 킥 스톰',
    tier: 6,
    count: 134,
    description: '112kg 헤비급에서 유례없는 페더급 풋워크와 탄성으로 로우킥 → 바디 라운드킥 → 하이킥 → 공중 플라잉 킥까지 4개 높이를 쉬지 않고 몰아치는 본 가맹 레드라인 킥복싱 폭풍.',
    beats: [
      b('low', 21, 2, 0, 3),
      b('round', 39, 3, 1, 3),
      b('high', 61, 3, 0, 3),
      b('leapKick', 89, 4, 1, 7),
    ],
    poses: [
      [0, '탄성 대치'],
      [21, '★1타 · 하단 로우킥'],
      [39, '★2타 · 미들 바디 라운드킥'],
      [61, '★3타 · 상단 스나이퍼 하이킥'],
      [84, '페더급 공중 도약 정점!'],
      [89, '★★4타 · 본 가맹 레드라인 플라잉 킥!!'],
      [133, '착지·가드 복귀'],
    ],
    afterimage: { windows: [[36, 42], [58, 65], [84, 94]], trails: [[3, '#3d0713', .24], [1, '#b91c3b', .44], [1, '#f5c23b', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-gane-ufcparis-spivac-8limbs',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간',
    ko: '[시릴 간] UFC 파리 스피박전 · 13전 무패 무에타이 8지 연무',
    tier: 6,
    count: 132,
    description: '13전 전승 무에타이 챔피언의 정수를 그대로 꺼낸 UFC 파리 세르게이 스피박전 압살 콤보. 프런트 티프로 거리를 꿰뚫고 라이징 엘보 → 복부 니킥 → 공중 플라잉 니킥으로 8지의 예술을 완성한다.',
    beats: [
      b('front', 20, 2, 0, 3),
      b('elbow', 38, 3, 1, 3),
      b('knee', 57, 3, 0, 3),
      b('jumpKnee', 86, 4, 1, 8),
    ],
    poses: [
      [0, '무에타이 대치'],
      [20, '★1타 · 스나이퍼 프런트 티프'],
      [38, '★2타 · 상향 라이징 엘보'],
      [57, '★3타 · 복부 니킥'],
      [81, '천공 플라잉 니 도약!'],
      [86, '★★4타 · 무패 무에타이 플라잉 니 피니시!!'],
      [131, '착지·가드 복귀'],
    ],
    afterimage: { windows: [[35, 41], [54, 60], [81, 91]], trails: [[3, '#3d0713', .24], [1, '#b91c3b', .44], [1, '#f5c23b', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-gane-ufc-mayes-heelhook',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간',
    ko: '[시릴 간] UFC 싱가포르 메이스전 · 헤비급 희귀 이마나리 힐 훅',
    tier: 6,
    count: 118,
    description: 'UFC 헤비급 역사상 극히 드문 하체 관절기 피니시(UFC 싱가포르 돈테일 메이스전 3R 힐 훅 승). 상대 펀치 1px 아래로 360도 이마나리 롤로 잠입해 아시 가라미로 넘어뜨린 뒤 인사이드 힐 훅으로 무릎 관절을 완전히 잠근다.',
    beats: [
      b('dash', 20, 1, 0, 1),
      b('trip', 44, 3, 0, 4),
      b('lock', 74, 4, 0, 16),
    ],
    poses: [
      [0, '대치'],
      [20, '★1px 이마나리 롤 잠입!'],
      [34, '아시 가라미 하체 얽기'],
      [44, '★강제 전도 매트 추락!'],
      [74, '★★UFC 헤비급 인사이드 힐 훅 완전 잠금!!'],
      [96, '테크니컬 스탠드업'],
      [117, '가드 복귀'],
    ],
    afterimage: { windows: [[16, 25], [70, 79]], trails: [[3, '#3d0713', .22], [1, '#b91c3b', .42], [1, '#f5c23b', .36]], both: true },
    slamFrames: [44],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// CG0. sig-gane-ufcparis-tuivasa-ko (144F · feint@14, round@36, straight@58 -> KO ①)
//      UFC Paris vs Tai Tuivasa:
//      Elastic Featherweight Feint (F14) -> Wide Open-Range Liver Body Roundhouse Kick (j=1, F36)
//      -> Explosive Step-In Sniper Right Cross (j=0, F58) -> Official KO ① (KO_01_BROKEN_SPRING_SUPINE)!
// ═════════════════════════════════════════════════════════════════════════════
function sigGaneUfcParisTuivasaKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 108, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Open Make-Weight Muay Thai kicking distance (~62px) -> clean full-arc liver roundhouse kick!
  const kickX = Math.max(0, Math.round(baseGap - 62 * aLeg));
  // Step forward cleanly after kick recoil (+4px) to crisp 55px sniper right-cross pocket (keeps KO'd opponent 100% inside right frame border!)
  const crossX = Math.max(4, Math.round(baseGap + (clean ? 4 : 2) - 55 * aLeg));

  function buildPreKo(fr) {
    const kHit = clean ? pulse(fr, 36, 39, 53) : 0;
    const cHit = clean ? pulse(fr, 58, 61, 74) : 0;
    const bRecoil = clean
      ? (whipEase(phase(fr, 37, 48)) * 4 + whipEase(phase(fr, 58, 66)) * 2)
      : 0;
    const bEv = evade ? phase(fr, 24, 34) * (1 - phase(fr, 78, 96)) : 0;
    const bGp = guard ? Math.max(pulse(fr, 34, 37, 48) * 0.85, pulse(fr, 56, 59, 72)) : 0;

    const bX = b0.hip[0] + d * (clean ? bRecoil : evade ? 26 * bEv : 8 * bGp);
    const bY = b0.hip[1] + (clean ? (5.2 * kHit + 4.0 * cHit) * bLeg : 3.8 * bGp * bLeg);
    // Body kick folds defender FORWARD (+17° liver crunch); finishing cross snaps chin BACK (-28°)!
    const bLean = clean ? (17 * kHit * (1 - cHit) - 28 * cHit) : evade ? -16 * bEv : -11 * bGp;
    const b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (10 * kHit * (1 - cHit) - 24 * cHit) : 0 });
    if (clean && cHit > 0.25) snapHead(b, d * 3.8 * cHit, -2.6 * cHit);

    if (clean) {
      applyFlatStepLeg(b, b0, 0, smoothStepFoot(bf0, [[37, 48, bf0 + d * 4, 2.9], [58, 66, bf0 + d * 6, 2.9]], fr, R), R);
      applyFlatStepLeg(b, b0, 1, smoothStepFoot(bf1, [[39, 50, bf1 + d * 4, 2.9], [60, 68, bf1 + d * 6, 2.9]], fr, R), R);
    } else if (evade) {
      applyFlatStepLeg(b, b0, 0, smoothStepFoot(bf0, [[24, 34, bf0 + d * 26, 2.9], [78, 96, bf0, 2.9]], fr, R), R);
      applyFlatStepLeg(b, b0, 1, smoothStepFoot(bf1, [[26, 36, bf1 + d * 26, 2.9], [80, 98, bf1, 2.9]], fr, R), R);
    } else {
      applyFlatStepLeg(b, b0, 0, smoothStepFoot(bf0, [[35, 45, bf0 + d * 4, 2.9], [57, 68, bf0 + d * 8, 2.9], [82, 98, bf0, 2.9]], fr, R), R);
      applyFlatStepLeg(b, b0, 1, smoothStepFoot(bf1, [[37, 47, bf1 + d * 4, 2.9], [59, 70, bf1 + d * 8, 2.9], [84, 100, bf1, 2.9]], fr, R), R);
    }

    if (clean && cHit > 0.14) {
      flailDefArms(b, b0, cHit, R);
    } else if (clean && kHit > 0.14) {
      // Defender clutches ribs/liver after body roundhouse kick -> opens chin wide for the finishing cross!
      const bg = guardArmsFor(b, plus);
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.hip, -d * 3.0, -14.0 * bLeg), kHit), plus(b.shoulders[0], d * 5.0, 14.0), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.hip, -d * 5.0, -15.0 * bLeg), kHit), plus(b.shoulders[1], -d * 3.0, 14.0), R);
    } else if (guard && bGp > 0.04) {
      const guardLow = fr < 49;
      blendDefArmsToIdle(
        b, b0,
        guardLow ? plus(b.hip, -d * 6.0, -16.0) : plus(b.head, -d * 8.0, 2.0),
        plus(b.shoulders[0], d * 5.0, 13.0),
        guardLow ? plus(b.hip, -d * 9.0, -15.0) : plus(b.head, -d * 11.0, 2.5),
        plus(b.shoulders[1], d * 4.0, 13.0),
        1 - bGp, R,
      );
    } else {
      idleDefGuard(b, b0, R);
    }

    // Attacker (Ciryl Gane): Featherweight bounce feint -> Plant & lean back (-15°) for rear liver roundhouse kick -> Step in (+13°) Sniper Right Cross!
    const feintW = pulse(fr, 6, 14, 22);
    const kickLean = pulse(fr, 25, 36, 46);
    const crossLean = pulse(fr, 51, 58, 70);
    const aPosX = syncedStepX(a0.hip[0], [
      [4, 14, a0.hip[0] + d * kickX],
      [46, 54, a0.hip[0] + d * crossX],
      ...(!clean ? [[74, 92, a0.hip[0]]] : []),
    ], fr, R);
    const aLean = 5 * feintW - 15 * kickLean + 14 * crossLean;
    const aSink = (2.4 * feintW - 1.8 * kickLean + 2.8 * crossLean) * aLeg;
    const a = rigBody(a0, [aPosX, a0.hip[1] + aSink], aLean, { headDelta: 3 * feintW - 8 * kickLean - 3 * crossLean });
    clearPunchFace(a, d, crossLean, plus);

    // Planted lead leg (j=0) smoothly steps into kicking pivot & finishing cross base
    applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, [
      [4, 14, af0 + d * kickX, 2.9],
      [46, 54, af0 + d * crossX, 2.9],
      ...(!clean ? [[74, 92, af0, 2.9]] : []),
    ], fr, R), R);

    // Rear leg (j=1): executes explosive 3F whip UFC Paris Liver Body Roundhouse Kick (F24..46, fChamber=33 -> fHit=36)!
    const isKicking = fr >= 24 && fr <= 46;
    if (!isKicking) {
      applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, [
        [6, 16, af1 + d * kickX, 2.9],
        [46, 54, af1 + d * crossX, 2.9],
        ...(!clean ? [[74, 92, af1, 2.9]] : []),
      ], fr, R), R);
    } else {
      const startPt = [af1 + d * kickX, 140.4];
      const landPt = [af1 + d * kickX, 140.4];
      const chamberPt = plus(a.hip, d * 18, 6);
      const retractPt = plus(a.hip, d * 8, 13);
      const targetPt = clean
        ? [b.hip[0] - d * 2.5, b.hip[1] - 18.0 * bLeg]
        : evade
          ? plus(a.hip, d * 36, -18)
          : [b.hip[0] - d * 8.5, b.hip[1] - 18.0 * bLeg];
      applySmoothKickLeg(a, a0, 1, fr, {
        fStart: 24, fChamber: 33, fHit: 36, fHoldEnd: 38, fRetract: 42, fEnd: 46,
        startPt, chamberPt, retractPt, targetPt, landPt,
        ankleDev: 16, useHeel: false, maxSpan: 1.24, forceFront: true,
      }, R);
    }

    const ag = guardArmsFor(a, plus);
    if (fr >= 24 && fr <= 46) {
      // Classic Muay Thai kick counter-balance: rear arm whips cleanly down-back, lead hand stays up protecting jaw!
      const kw = pulse(fr, 26, 36, 45);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 5.0, 15.0), kw), mix(ag.g0P, plus(a.shoulders[0], -d * 9.0, 14.0), kw), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 6.0, 5.5), kw), ag.g1P, R);
    } else if (fr >= 47 && fr <= 74) {
      // Crisp 3F Make-Weight explosive Sniper Right Cross (F55..58) straight onto recoiled chin!
      const crossTarget = clean
        ? [b.head[0] - d * 1.5, b.head[1] + 2.5]
        : guard
          ? [b.head[0] - d * 9.0, b.head[1] + 2.5]
          : [a.head[0] + d * 32.0, a.head[1] + 2.5];
      const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 10.5, 4.5), crossTarget, fr, 47, 55, 58, 63, 74, R);
      const p0 = strikePole(ag.g0P, plus(a.shoulders[0], -d * 3.5, 14.0), fr, 47, 55, 63, 74, R);
      applySigPunch(a, a0, 0, w0.pt, p0, {
        drive: w0.drive,
        gloveLen: clean && (fr === 58 || fr === 59) ? 1.44 : 1.0,
        gloveWid: clean && (fr === 58 || fr === 59) ? 1.24 : 1.0,
        stretch: clean && fr === 58 ? 0.16 : 0,
      }, R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 5.0, 6.5), pulse(fr, 50, 58, 70)), ag.g1P, R);
    } else {
      // Featherweight bounce lead jab feint F6..22 -> calm guard
      const feintHand = mix(ag.g1W, plus(a.shoulders[1], d * 22.0, -1.5), feintW);
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, feintHand, ag.g1P, R);
    }

    // Anti-Manic Expressions: Col 7 Combat Grit -> Col 5 V-brow Roar ONLY on F33..39 & F55..63 (16F / 144F = 11.1%)!
    a.hurt = 0;
    if ((fr >= 33 && fr <= 39) || (fr >= 55 && fr <= 63)) { a.expression = 'fierce'; a.roar = 1; }
    else if (fr >= 10 && fr <= 70) { a.expression = 'fierce'; a.roar = 0; }
    else { a.expression = 0; a.roar = 0; }

    b.hurt = clean && ((fr >= 36 && fr <= 51) || fr >= 58) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : 0;
    b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (!clean || f <= 66) {
    ({ a, b } = buildPreKo(f));
    if (!clean && f >= 94) {
      const bt = ease(phase(f, 94, 114));
      a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
      b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
      ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
    }
  } else {
    // Official KO ① (KO_01_BROKEN_SPRING_SUPINE): Continuous collapse F66..100 -> Settled motionless F100..143!
    const preEnd = buildPreKo(66);
    b = buildKoCollapsePose(b0, preEnd.b, f, 66, 100, R, 'KO_01_BROKEN_SPRING_SUPINE');
    b.hurt = 1;
    b.expression = f >= 74 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 100;
    b.koBouncing = f >= 68 && f < 100;

    // Ciryl Gane smoothly steps back into calm composed Bon Gamin victory poise
    const walkT = ease(phase(f, 70, 94));
    const ax = syncedStepX(a0.hip[0] + d * crossX, [[70, 94, a0.hip[0] - d * 4]], f, R);
    a = rigBody(a0, [ax, a0.hip[1]], 6 * (1 - walkT) - 2 * walkT);
    applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0 + d * crossX, [[70, 94, af0 - d * 4, 2.9]], f, R), R);
    applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1 + d * crossX, [[70, 94, af1 - d * 4, 2.9]], f, R), R);
    const ag = guardArmsFor(a, plus);
    const vic0 = plus(a.shoulders[0], -d * 5.0, 13.0);
    const vic1 = plus(a.shoulders[1], d * 19.0, 8.0);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, vic0, walkT), ag.g0P, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, vic1, walkT), ag.g1P, R);
    if (f < 72) {
      a = blendToIdle(preEnd.a, a, phase(f, 66, 72));
    }
    a.hurt = 0;
    a.expression = 0;
    a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
  }

  const point = (f >= 24 && f <= 46) ? a.feet[1].slice() : a.fists[0].slice();
  let trail = [];
  if (f >= 33 && f <= 38) {
    trail = [f - 3, f - 2, f - 1, f].map((tf) => buildPreKo(Math.max(24, tf)).a.feet[1].slice());
  } else if (f >= 55 && f <= 60) {
    trail = [f - 3, f - 2, f - 1, f].map((tf) => buildPreKo(Math.max(47, tf)).a.fists[0].slice());
  }
  const isClimax = f === 58 || f === 59;
  const impactFrame = clean && isClimax
    ? { phase: f === 59 ? 1 : 0, ink: '#26060d', accent: '#b91c3b', rim: '#f5c23b', cx: point[0], cy: point[1], rot: -0.09 } : null;
  const defenderFlash = clean ? (f === 58 ? 0.48 : f === 59 ? 0.24 : f === 36 ? 0.36 : 0) : 0;
  const hitstopJitter = clean && ((f >= 58 && f <= 63) || (f >= 36 && f <= 38)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 58 || f === 36) ? { sx: 0.86, sy: 1.14 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#fffbeb', response,
    order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// CG2. sig-gane-ufc265-lewis-clinic (134F · straight@20, calf@42, body@64, straight@86)
//      UFC 265 Interim HW Title vs Derrick Lewis:
//      81" Pistol Jab (j=1, F20) -> Lead Inside Calf Chop (j=0, F42)
//      -> Lead Liver Body Hook (j=1, F64) -> Stepping Finishing Sniper Cross (j=0, F86)!
// ═════════════════════════════════════════════════════════════════════════════
function sigGaneUfc265LewisClinic(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 114, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Crisp open 81" out-fighting range (~60px) tracking opponent recoil cleanly so ZERO air whiff!
  const step1X = Math.max(2, Math.round(baseGap - 60 * aLeg));
  const step2X = step1X + (clean ? 6 : 2);
  const step3X = step1X + (clean ? 11 : 3);
  const retMidX = Math.round(step3X * 0.5);

  const h1 = clean ? pulse(f, 20, 22, 34) : 0;
  const h2 = clean ? pulse(f, 42, 45, 58) : 0;
  const h3 = clean ? pulse(f, 64, 67, 80) : 0;
  // Ramp h4 smoothly from F86..89 so at impact F86 Ciryl's fist lands DEAD-CENTER FLUSH on chin (0px air gap!), then whips head back -28°!
  const h4 = clean ? (f < 86 ? 0 : f < 89 ? whipEase(phase(f, 86, 89)) : f <= 104 ? 1.0 : 0.72 * (1 - phase(f, 104, 118))) : 0;
  const bFly = clean
    ? (whipEase(phase(f, 21, 30)) * 3 + whipEase(phase(f, 43, 52)) * 4 + whipEase(phase(f, 65, 74)) * 4 + whipEase(phase(f, 87, 102)) * 20) * (1 - ease(phase(f, 108, 124)))
    : 0;
  const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 98, 114)) : 0;
  const bGp = guard ? Math.max(pulse(f, 18, 21, 30), pulse(f, 40, 43, 52), pulse(f, 62, 65, 74), pulse(f, 84, 87, 98)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 26 * bEv : 9 * bGp);
  const bY = b0.hip[1] + (clean ? (2.2 * h1 + 3.2 * h2 + 5.2 * h3 + 5.8 * h4) * bLeg : 3.8 * bGp * bLeg);
  const bLean = clean ? (-12 * h1 - 10 * h2 + 16 * h3 * (1 - h4) - 28 * h4) : evade ? -16 * bEv : -11 * bGp;
  const b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-14 * h1 + 8 * h3 * (1 - h4) - 24 * h4) : 0 });
  if (clean && Math.max(h1, h4) > 0.25) snapHead(b, d * 3.4 * Math.max(h1 * 0.65, h4), -2.2 * h4);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, smoothStepFoot(bf0, [[21, 30, bf0 + d * 3, 2.9], [43, 52, bf0 + d * 7, 3.0], [65, 74, bf0 + d * 11, 2.9], [87, 102, bf0 + d * 31, 3.0], [108, 124, bf0, 2.9]], f, R), R);
    applyFlatStepLeg(b, b0, 1, smoothStepFoot(bf1, [[23, 32, bf1 + d * 3, 2.9], [45, 54, bf1 + d * 7, 2.9], [67, 76, bf1 + d * 11, 2.9], [89, 104, bf1 + d * 31, 3.0], [110, 126, bf1, 2.9]], f, R), R);
    // Subtle authentic calf-kick shin whip recoil on F42..50!
    if (h2 > 0.15) {
      b.knees[0] = plus(b.knees[0], d * 4.2 * h2, -1.6 * h2);
    }
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, smoothStepFoot(bf0, [[12, 22, bf0 + d * 26, 2.9], [98, 114, bf0, 2.9]], f, R), R);
    applyFlatStepLeg(b, b0, 1, smoothStepFoot(bf1, [[14, 24, bf1 + d * 26, 2.9], [100, 116, bf1, 2.9]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, smoothStepFoot(bf0, [[19, 28, bf0 + d * 3, 2.9], [85, 95, bf0 + d * 9, 2.9], [100, 116, bf0, 2.9]], f, R), R);
    applyFlatStepLeg(b, b0, 1, smoothStepFoot(bf1, [[21, 30, bf1 + d * 3, 2.9], [87, 97, bf1 + d * 9, 2.9], [102, 118, bf1, 2.9]], f, R), R);
  }

  if (clean && h4 > 0.14) flailDefArms(b, b0, h4, R);
  else if (clean && h3 > 0.14) {
    const bg = guardArmsFor(b, plus);
    setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.hip, -d * 3.0, -14.0 * bLeg), h3), plus(b.shoulders[0], d * 5.0, 14.0), R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.hip, -d * 5.0, -15.0 * bLeg), h3), plus(b.shoulders[1], -d * 3.0, 14.0), R);
  } else if (clean && h1 > 0.14) {
    flailDefArms(b, b0, h1 * 0.55, R);
  } else if (guard && bGp > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 8.0, 2.0), plus(b.shoulders[0], d * 5.0, 13.0), plus(b.head, -d * 11.0, 2.5), plus(b.shoulders[1], d * 4.0, 13.0), 1 - bGp, R);
  } else {
    idleDefGuard(b, b0, R);
  }
  b.hurt = clean && ((f >= 20 && f <= 31) || (f >= 42 && f <= 54) || (f >= 64 && f <= 77) || (f >= 86 && f <= 110)) ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : 0;

  // Attacker (Ciryl Gane): Smooth 2-step advance & 2-step retreat (0% moonwalk M1/M2!)
  const aPosX = syncedStepX(a0.hip[0], [
    [3, 12, a0.hip[0] + d * step1X],
    [52, 60, a0.hip[0] + d * step2X],
    [74, 82, a0.hip[0] + d * step3X],
    [102, 110, a0.hip[0] + d * retMidX],
    [112, 120, a0.hip[0]],
  ], f, R);
  const wJab = pulse(f, 14, 20, 28);
  const wCalf = pulse(f, 34, 42, 51);
  const wBody = pulse(f, 56, 64, 73);
  const wCross = pulse(f, 78, 86, 98);

  const aLean = 7 * wJab - 10 * wCalf + 12 * wBody + 14 * wCross;
  const aSink = (1.6 * wJab - 1.2 * wCalf + 3.4 * wBody + 2.4 * wCross) * aLeg;
  const a = rigBody(a0, [aPosX, a0.hip[1] + aSink], aLean, { headDelta: -2 * wJab - 5 * wCalf + 3 * wBody - 3 * wCross });
  clearPunchFace(a, d, wCross, plus);

  // Rear supporting foot (j=1) stays firmly anchored flat across the lead inside calf chop!
  applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, [
    [5, 14, af1 + d * step1X, 2.9],
    [52, 60, af1 + d * step2X, 2.9],
    [74, 82, af1 + d * step3X, 2.9],
    [100, 108, af1 + d * retMidX, 2.9],
    [110, 118, af1, 2.9],
  ], f, R), R);

  // Lead leg (j=0) executes UFC 265 Inside Calf Chop (F32..52, fChamber=39 -> fHit=42)!
  const isCalfKicking = f >= 32 && f <= 52;
  if (!isCalfKicking) {
    applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, [
      [3, 12, af0 + d * step1X, 2.9],
      [52, 60, af0 + d * step2X, 2.9],
      [74, 82, af0 + d * step3X, 2.9],
      [104, 112, af0 + d * retMidX, 2.9],
      [113, 121, af0, 2.9],
    ], f, R), R);
  } else {
    const startPt = [af0 + d * step1X, 140.4];
    const landPt = [af0 + d * step1X, 140.4];
    const chamberPt = plus(a.hip, d * 16, 16);
    const retractPt = plus(a.hip, d * 11, 22);
    const calfSpot = mix(b.knees[0], b.ankles[0], 0.52);
    const targetPt = clean
      ? [calfSpot[0] - d * 2.5, Math.min(134, calfSpot[1])]
      : evade
        ? plus(a.hip, d * 34, 16)
        : [calfSpot[0] - d * 7.5, Math.min(134, calfSpot[1])];
    applySmoothKickLeg(a, a0, 0, f, {
      fStart: 32, fChamber: 39, fHit: 42, fHoldEnd: 44, fRetract: 48, fEnd: 52,
      startPt, chamberPt, retractPt, targetPt, landPt,
      ankleDev: 14, useHeel: false, maxSpan: 1.24, forceFront: true,
    }, R);
  }

  const ag = guardArmsFor(a, plus);
  if (f >= 11 && f <= 31) {
    // 1. 81" Pistol Lead Jab (j=1, F17..20 3F whip!) while near rear guard tucks cleanly
    const jabGoal = clean ? [b.head[0] - d * 2.0, b.head[1] + 2.5] : guard ? [b.head[0] - d * 9.0, b.head[1] + 2.5] : [a.head[0] + d * 32.0, a.head[1] + 2.0];
    const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 6.0, 2.5), jabGoal, f, 11, 17, 20, 24, 31, R);
    const p1 = strikePole(ag.g1P, plus(a.shoulders[1], d * 2.0, 13.0), f, 11, 17, 24, 31, R);
    applySigPunch(a, a0, 1, w1.pt, p1, { drive: w1.drive, gloveLen: clean && f === 20 ? 1.32 : 1.0, gloveWid: clean && f === 20 ? 1.15 : 1.0 }, R);
    setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
  } else if (f >= 32 && f <= 52) {
    // High Muay Thai guard balance during inside calf chop
    const kw = pulse(f, 34, 42, 51);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.head, -d * 3.0, 6.0), kw), ag.g0P, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], d * 18.0, 2.0), kw), ag.g1P, R);
  } else if (f >= 54 && f <= 76) {
    // 3. Lead Liver Body Hook (j=1, F61..64 3F whip!) digging cleanly into opponent's floating ribs
    const bodyGoal = clean ? [b.hip[0] - d * 2.5, b.hip[1] - 17.5 * bLeg] : guard ? [b.hip[0] - d * 8.5, b.hip[1] - 17.5 * bLeg] : [a.hip[0] + d * 30.0, a.hip[1] - 16.0];
    const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 3.0, 9.5), bodyGoal, f, 54, 61, 64, 68, 76, R);
    const p1 = strikePole(ag.g1P, plus(a.shoulders[1], -d * 2.0, 14.5), f, 54, 61, 68, 76, R);
    applySigPunch(a, a0, 1, w1.pt, p1, { drive: w1.drive, gloveLen: clean && (f === 64 || f === 65) ? 1.36 : 1.0, gloveWid: clean && (f === 64 || f === 65) ? 1.18 : 1.0 }, R);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.head, -d * 4.0, 6.5), pulse(f, 56, 64, 74)), ag.g0P, R);
  } else if (f >= 77 && f <= 104) {
    // 4. Finishing Sniper Right Cross (j=0, F83..86 explosive 3F whip straight to recoiled head!)
    const crossGoal = clean ? [b.head[0] - d * 1.5, b.head[1] + 2.5] : guard ? [b.head[0] - d * 9.0, b.head[1] + 2.5] : [a.head[0] + d * 32.0, a.head[1] + 2.5];
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 10.5, 4.5), crossGoal, f, 77, 83, 86, 91, 104, R);
    const p0 = strikePole(ag.g0P, plus(a.shoulders[0], -d * 3.5, 14.0), f, 77, 83, 91, 104, R);
    applySigPunch(a, a0, 0, w0.pt, p0, {
      drive: w0.drive,
      gloveLen: clean && (f === 86 || f === 87) ? 1.44 : 1.0,
      gloveWid: clean && (f === 86 || f === 87) ? 1.24 : 1.0,
      stretch: clean && f === 86 ? 0.16 : 0,
    }, R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.head, d * 5.0, 6.5), pulse(f, 79, 86, 98)), ag.g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Finishing Cross F81..93 (13F / 134F = 9.7%)!
  if (f >= 81 && f <= 93) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 12 && f <= 104) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  let aOut = a, bOut = b;
  if (f >= 114) {
    const bt = ease(phase(f, 114, 133));
    aOut = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    bOut = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(aOut, a0, 0, true, 18); ensureShortsSafe(aOut, a0, 1, true, 18);
  }
  enforcePairElbows(aOut, a0, bOut, b0, R, false);

  const point = f <= 31 ? aOut.fists[1].slice()
    : f <= 52 ? aOut.feet[0].slice()
    : f <= 76 ? aOut.fists[1].slice()
    : aOut.fists[0].slice();
  let trail = [];
  if (f >= 17 && f <= 22) {
    trail = [[point[0] - d * 20, point[1] + 1], [point[0] - d * 12, point[1]], [point[0] - d * 5, point[1]], point.slice()];
  } else if (f >= 39 && f <= 44) {
    trail = [[point[0] - d * 18, point[1] + 10], [point[0] - d * 10, point[1] + 5], [point[0] - d * 4, point[1] + 2], point.slice()];
  } else if (f >= 61 && f <= 66) {
    trail = [[point[0] - d * 18, point[1] + 6], [point[0] - d * 11, point[1] + 3], [point[0] - d * 5, point[1] + 1], point.slice()];
  } else if (f >= 83 && f <= 88) {
    trail = [[point[0] - d * 24, point[1] + 2], [point[0] - d * 15, point[1] + 1], [point[0] - d * 6, point[1]], point.slice()];
  }
  const isClimax = f === 86 || f === 87;
  const impactFrame = clean && isClimax
    ? { phase: f === 87 ? 1 : 0, ink: '#26060d', accent: '#b91c3b', rim: '#f5c23b', cx: point[0], cy: point[1], rot: -0.07 } : null;
  const defenderFlash = clean ? (f === 86 ? 0.48 : f === 87 ? 0.24 : (f === 20 || f === 42 || f === 64) ? 0.34 : 0) : 0;
  const hitstopJitter = clean && ((f >= 86 && f <= 91) || f === 20 || f === 42 || f === 64) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && (f === 86 || f === 64) ? { sx: 0.86, sy: 1.14 } : null;
  return {
    poses: [aOut, bOut], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#fffbeb', response,
    order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// Clean fallback non-yield strike/grapple rejection for STUDIO_DELEGATES if ever routed outside yield
function buildDelegatedFallback(data, looks, f, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, plus, mix } = R;
  const [a0, b0] = restPair(data, looks);
  const guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const w = pulse(f, 6, 22, 46);
  const step = d * (guard ? 16 : 22);
  let a = rigBody(a0, [a0.hip[0] + step * w, a0.hip[1] + 3.0 * w * aLeg], 10 * w);
  applyFlatStepLeg(a, a0, 0, smoothStepFoot(af0, [[5, 18, af0 + step, 2.9], [34, 48, af0, 2.9]], f, R), R);
  applyFlatStepLeg(a, a0, 1, smoothStepFoot(af1, [[8, 22, af1 + step, 2.9], [37, 51, af1, 2.9]], f, R), R);
  const bEv = evade ? phase(f, 10, 22) * (1 - phase(f, 40, 54)) : 0;
  let b = rigBody(b0, [b0.hip[0] + d * (evade ? 24 * bEv : 6 * w), b0.hip[1] + (guard ? 3.5 * w * bLeg : 0)], guard ? -10 * w : -14 * bEv);
  applyFlatStepLeg(b, b0, 0, smoothStepFoot(bf0, evade ? [[10, 22, bf0 + d * 24, 2.9], [40, 54, bf0, 2.9]] : guard ? [[14, 26, bf0 + d * 6, 2.9], [34, 48, bf0, 2.9]] : [], f, R), R);
  applyFlatStepLeg(b, b0, 1, smoothStepFoot(bf1, evade ? [[12, 24, bf1 + d * 24, 2.9], [42, 56, bf1, 2.9]] : guard ? [[16, 28, bf1 + d * 6, 2.9], [36, 50, bf1, 2.9]] : [], f, R), R);
  const ag = guardArmsFor(a, plus);
  setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], d * 22.0, -1.0), w), ag.g0P, R);
  setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  if (guard && w > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 8.0, 2.0), plus(b.shoulders[0], d * 5.0, 13.0), plus(b.head, -d * 11.0, 2.5), plus(b.shoulders[1], d * 4.0, 13.0), 1 - w, R);
  } else {
    idleDefGuard(b, b0, R);
  }
  a.expression = w > 0.15 ? 'fierce' : 0; a.roar = 0;
  if (f >= 56) {
    const [aIdle, bIdle] = getIdleEnds(data, looks, f, 56, R);
    a = blendToIdle(a, aIdle, ease(phase(f, 56, 72)));
    b = blendToIdle(b, bIdle, ease(phase(f, 56, 72)));
  }
  enforcePairElbows(a, a0, b, b0, R);
  return { poses: [a, b], point: a.fists[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleGaneSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-gane-ufcparis-tuivasa-ko':    return sigGaneUfcParisTuivasaKo(data, looks, f, beat, response, R);
    case 'sig-gane-ufc265-lewis-clinic':    return sigGaneUfc265LewisClinic(data, looks, f, beat, response, R);
    case 'sig-gane-ufc256-jds-elbow':
    case 'sig-gane-bon-gamin-redline':
    case 'sig-gane-ufcparis-spivac-8limbs':
    case 'sig-gane-ufc-mayes-heelhook':      return buildDelegatedFallback(data, looks, f, response, R);
    default: return null;
  }
}
