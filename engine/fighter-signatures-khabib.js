// fighter-signatures-khabib.js — Khabib "The Eagle" Nurmagomedov (하빕 누르마고메도프 · 178cm · 80kg · 70" Reach · 29-0 Undefeated UFC LW GOAT)
// 6 Iconic Evidence-Based UFC Signatures (0% overlap with Makhachev IM0..IM5 or Topuria IT0..IT5!):
//   KH0. sig-khabib-ufc229-overhand-drop  (144F) : UFC 229 R2 vs McGregor — Ultra-Low Takedown Feint -> Sky-High Rainbow Overhand Right KO (KO ⑥)!
//   KH1. sig-khabib-ufc254-triangle-sleep (148F) : UFC 254 R2 vs Gaethje — Standing Pressure Takedown -> Locked Figure-4 Triangle Choke Sleep!
//   KH2. sig-khabib-ufc229-neck-crank     (154F) : UFC 229 McGregor / UFC 242 Poirier — Back-Take -> Fulcrum Neck Crank / RNC Tapout!
//   KH3. sig-khabib-ufc160-trujillo-suplex(138F) : UFC 160 Record 21 Takedowns vs Trujillo — Combat Sambo Sky-Bridge Bodylock Hoist & Mat Slam!
//   KH4. sig-khabib-eagle-flying-knee     (114F) : "The Eagle" Pressure Jab -> Soaring Jumping Knee -> Landing Cushion Shovel Uppercut!
//   KH5. sig-khabib-smesh-handcuff-gnp    (132F) : "Let's Talk Now · SMESH" (UFC 219/229) — Dagestani Inside Trip -> Side-Pass -> 3-Beat Heavy GnP!
//
// Zero Circular Imports: Uses `R.sampleGrapple` and `R.matEntryScene` exclusively via `R` (`MYTHIC_RIG`)!

import { MAT_Y as BUILD_MAT_Y, mirrorRole } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  addCleanStepLift,
  setArmAnatomical,
  enforcePairElbows,
  applyFlatStepLeg,
  hitRecoil,
  strikeWrist,
  strikePole,
  guardArmsFor,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

const CANON_ARMBAR_KHABIB = {
  id: 'armbar', base: 'jiujitsu', tier: 3, count: 110, entryFrames: 60,
  beats: [b('control', 20, 1), b('lock', 50, 4, 0, 26)],
};

const CANON_RNC_KHABIB = {
  id: 'rear-naked-choke', base: 'jiujitsu', tier: 3, count: 112, entryFrames: 60,
  beats: [b('control', 20, 2), b('choke', 50, 4, 0, 30)],
};
const CANON_SKY_BRIDGE_KHABIB = {
  id: 'sky-bridge', base: 'wrestling', tier: 4, count: 138,
  beats: [b('clinch', 25, 2), b('lift', 47, 3), b('throw', 74, 3, 0, 7), b('slam', 94, 4, 0, 6)],
};
const CANON_RIDE_POUND_KHABIB = {
  id: 'ride-pound', base: 'wrestling', tier: 3, count: 120,
  beats: [b('trip', 34, 2), b('pass', 54, 2), b('pound', 72, 2, 1), b('pound', 92, 3, 0)],
};

function idleDefGuard(bPose, b0, R) {
  const bg = guardArmsFor(bPose, R.plus);
  setArmAnatomical(bPose, b0, 0, bg.g0W, bg.g0P, R);
  setArmAnatomical(bPose, b0, 1, bg.g1W, bg.g1P, R);
}

// Anatomical leg-length guard for canonical mat submissions (keeps thigh/shin cleanly under G3 2.35x across ALL height tiers 170~193cm!)
function clampMatLeg(p, base, j, maxRatio, R) {
  const [upper, lower] = R.legLens(base);
  const maxThigh = upper * maxRatio;
  const maxShin = lower * maxRatio;
  const root = p.roots[j];
  let knee = p.knees[j];
  let ankle = p.ankles[j];
  const tLen = R.dist(root, knee);
  if (tLen > maxThigh && tLen > 0.01) {
    const k = maxThigh / tLen;
    const nk = [root[0] + (knee[0] - root[0]) * k, root[1] + (knee[1] - root[1]) * k];
    const dx = nk[0] - knee[0], dy = nk[1] - knee[1];
    p.knees[j] = nk;
    knee = nk;
    p.ankles[j] = [ankle[0] + dx, ankle[1] + dy];
    ankle = p.ankles[j];
    p.feet[j] = [p.feet[j][0] + dx, p.feet[j][1] + dy];
    const origSole = p.soles[j];
    p.soles[j] = (u, v) => { const pt = origSole(u, v); return [pt[0] + dx, pt[1] + dy]; };
  }
  const sLen = R.dist(knee, ankle);
  if (sLen > maxShin && sLen > 0.01) {
    const k = maxShin / sLen;
    const na = [knee[0] + (ankle[0] - knee[0]) * k, knee[1] + (ankle[1] - knee[1]) * k];
    const dx = na[0] - ankle[0], dy = na[1] - ankle[1];
    p.ankles[j] = na;
    p.feet[j] = [p.feet[j][0] + dx, p.feet[j][1] + dy];
    const origSole = p.soles[j];
    p.soles[j] = (u, v) => { const pt = origSole(u, v); return [pt[0] + dx, pt[1] + dy]; };
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — KHABIB NURMAGOMEDOV (KH0 ~ KH5)
// ═════════════════════════════════════════════════════════════════════════════
export const KHABIB_SIGNATURE_DEFS = [
  {
    id: 'sig-khabib-ufc229-overhand-drop',
    ownerId: 'khabib_nurmagomedov',
    ownerKo: '하빕 누르마고메도프',
    ko: '[하빕] UFC 229 맥그리거전 · 태클 페인트 → 스카이 오버핸드 KO',
    tier: 6,
    count: 144,
    description: 'UFC 229 2라운드의 전설적인 장면. 초저각 싱글레그 태클 페인트로 상대의 가드를 끌어내린 순간, 폭발적으로 솟아오르며 스카이 오버핸드 라이트를 관자놀이에 꽂아 무릎 붕괴 실신 KO(KO ⑥)로 눕힌다.',
    beats: [
      b('feint', 20, 1, 0, 2),
      b('hook', 48, 4, 0, 6),
    ],
    poses: [
      [0, '독수리 압박 대치'],
      [20, '★초저각 싱글레그 태클 페인트 (상대 가드 하강!)'],
      [38, '지면 폭발 스카이 오버핸드 장전'],
      [48, '★★UFC 229 스카이 오버핸드 라이트 직격 KO!!'],
      [88, '상대 스탱키 레그 실신 착지(KO ⑥)'],
      [143, '무패 챔피언 냉철한 스텝백'],
    ],
    afterimage: { windows: [[44, 53]], trails: [[3, '#1e293b', .24], [1, '#f5c23b', .44], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-khabib-ufc205-armbar-lock',
    ownerId: 'khabib_nurmagomedov',
    ownerKo: '하빕 누르마고메도프',
    ko: '[하빕] UFC 205/254 · 암캐치 플라잉 암바 완전 신전 (29승 무패)',
    tier: 6,
    count: 148,
    description: 'UFC 205 마이클 존슨전 암록과 UFC 254 게이치전 서브미션 체인의 정점. 상대의 주먹을 공중에서 잡아채며 플라잉 암바로 매트에 끌어내린 뒤, 두 맨다리로 가슴과 목을 잠그고 팔꿈치를 완전 신전시킨다.',
    beats: [
      b('clinch', 16, 1, 0, 2),
      b('slam', 42, 3, 0, 3),
      b('lock', 110, 4, 0, 26),
    ],
    poses: [
      [0, '독수리 압박 대치'],
      [16, '★상대 펀치 공중 암캐치!'],
      [30, '★컴뱃 삼보 플라잉 암바 도약!'],
      [42, '매트 추락 · 팔 포획 안착'],
      [80, '두 맨다리 가슴·목 크로스 잠금'],
      [110, '★★UFC 205/254 스트레이트 암바 완전 신전!!'],
      [147, '29승 무패 관절기 항복 확정'],
    ],
    afterimage: { windows: [[26, 38], [107, 114]], trails: [[3, '#1e293b', .22], [1, '#f5c23b', .42], [1, '#f8fafc', .36]], both: true },
    slamFrames: [42],
  },
  {
    id: 'sig-khabib-ufc229-neck-crank',
    ownerId: 'khabib_nurmagomedov',
    ownerKo: '하빕 누르마고메도프',
    ko: '[하빕] UFC 229/242 · 백테이크 넥크랭크 · 리어네이키드 초크',
    tier: 6,
    count: 154,
    description: 'UFC 229 맥그리거와 UFC 242 포이리에를 끝낸 시그니처 피니시. 기습 진입으로 등 뒤에 올라타 매트에 눕힌 뒤, 전완으로 턱과 목을 짓누르는 넥크랭크·리어네이키드 초크로 탭을 받아낸다.',
    beats: [
      b('clinch', 20, 1, 0, 2),
      b('control', 80, 2, 0, 2),
      b('choke', 110, 4, 0, 30),
    ],
    poses: [
      [0, '대치'],
      [20, '★기습 등 뒤 회전 침투'],
      [60, '매트 백마운트 착지'],
      [80, '백 컨트롤 훅 장악'],
      [110, '★★UFC 229/242 넥크랭크 · RNC 풀 스퀴즈!!'],
      [153, '서브미션 완전 제압'],
    ],
    afterimage: { windows: [[107, 114]], trails: [[3, '#1e293b', .22], [1, '#f5c23b', .40], [1, '#f8fafc', .34]], both: true },
    slamFrames: [],
  },
  {
    id: 'sig-khabib-ufc160-trujillo-suplex',
    ownerId: 'khabib_nurmagomedov',
    ownerKo: '하빕 누르마고메도프',
    ko: '[하빕] UFC 160 아벨 트루히요 21테이크다운 · 180° 백브리지 저먼 수플렉스',
    tier: 6,
    count: 96,
    description: 'UFC 단일 경기 역대 최다 21회 테이크다운 신기록(UFC 160 아벨 트루히요전). 등 뒤 허리 바디록으로 파고든 뒤 깊은 힙드롭에서 180도 백브리지 아치를 그리며 상대를 머리 위로 넘겨 매트에 꽂는 정통 컴뱃 삼보 저먼 수플렉스.',
    beats: [
      b('suplex', 50, 4, 0, 3),
    ],
    poses: [
      [0, '대치'],
      [24, '★다게스탄 등 뒤 허리 바디록'],
      [34, '깊은 힙드롭 장전'],
      [41, '★수직 공중 리프트!'],
      [46, '★180° 스카이브리지 백아치 정점!'],
      [50, '★★UFC 160 저먼 수플렉스 매트 스파이크!!'],
      [95, '클린 리셋 대치'],
    ],
    afterimage: { windows: [[40, 52]], trails: [[3, '#1e293b', .22], [1, '#f5c23b', .42], [1, '#f8fafc', .36]], both: true },
    slamFrames: [50],
  },
  {
    id: 'sig-khabib-eagle-flying-knee',
    ownerId: 'khabib_nurmagomedov',
    ownerKo: '하빕 누르마고메도프',
    ko: '[하빕] "THE EAGLE" 독수리 점핑 니킥 → 라이징 셔블 어퍼컷',
    tier: 6,
    count: 114,
    description: '앞손 압박 잽으로 케이지 쪽으로 몰아붙인 직후, 독수리처럼 지면을 박차고 솟아올라 공중 점핑 니킥을 꽂고 착지 쿠션과 동시에 라이징 셔블 어퍼컷으로 턱을 들어 올린다.',
    beats: [
      b('straight', 16, 2, 1, 2),
      b('jumpKnee', 42, 4, 0, 5),
      b('upper', 72, 4, 0, 5),
    ],
    poses: [
      [0, '독수리 압박 대치'],
      [16, '★압박 리드 잽 셋업'],
      [32, '지면 폭발 도약'],
      [42, '★★"THE EAGLE" 공중 점핑 니킥!!'],
      [54, '전진 착지 쿠션'],
      [72, '★★라이징 다게스탄 셔블 어퍼컷!!'],
      [113, '압박 가드 복귀'],
    ],
    afterimage: { windows: [[38, 46], [69, 76]], trails: [[3, '#1e293b', .22], [1, '#f5c23b', .44], [1, '#f8fafc', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-khabib-smesh-handcuff-gnp',
    ownerId: 'khabib_nurmagomedov',
    ownerKo: '하빕 누르마고메도프',
    ko: '[하빕] "Let\'s Talk Now · SMESH" 하이리프트 슬램 → 하이포스처 3연 오버헤드 파운딩',
    tier: 6,
    count: 186,
    description: 'UFC 219 바르보자·UFC 229 맥그리거전의 공포 "스매시(SMESH)". 다게스탄 더블레그로 상대를 공중으로 높이 뽑아 올려 매트에 내리꽂은 뒤, 높은 마운트 포스처에서 머리 위로 주먹을 치켜들어 3연 오버헤드 파운딩을 퍼붓는다.',
    beats: [
      b('shoot', 35, 2, 0, 2),
      b('slam', 74, 4, 0, 5),
      b('pound', 100, 3, 0, 3),
      b('pound', 123, 3, 1, 3),
      b('pound', 149, 4, 0, 6),
    ],
    poses: [
      [0, '독수리 압박 대치'],
      [35, '★초저각 더블레그 슛 진입'],
      [60, '★다게스탄 공중 하이리프트!'],
      [74, '★★매트 대충돌 슬램!!'],
      [98, '하이포스처 오버헤드 장전'],
      [100, '★1타 · 오른손 스매시 파운딩'],
      [123, '★2타 · 왼손 스매시 파운딩'],
      [149, '★★"Let\'s Talk Now!" 피니시 오버헤드 스매시!!'],
      [185, '상위 완벽 제압'],
    ],
    afterimage: { windows: [[71, 77], [98, 103], [146, 153]], trails: [[3, '#1e293b', .22], [1, '#f5c23b', .44], [1, '#f8fafc', .36]], both: true },
    slamFrames: [74],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// KH0. sig-khabib-ufc229-overhand-drop (144F)
//      Ultra-Low Single-Leg Feint@20 (opponent drops guard!) ->
//      Explosive Sky-High Rainbow Overhand Right@48 -> Official KO #6 (KO_06_STANKY_FOLD_LEG)!
// ═════════════════════════════════════════════════════════════════════════════
function sigKhabibUfc229OverhandDrop(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, shiftPose, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Open Make-Weight boxing range (~58px hip gap) so the soaring rainbow overhand cuts cleanly across open space!
  const pocketStep = Math.max(4, Math.round(baseGap - 58 * aLeg));

  function buildPreKo(fr) {
    // Beat 1 (F6..30): Ultra-low single-leg takedown level-change feint!
    // Beat 2 (F31..64): Explode upward-forward unleashing UFC 229 Sky-High Rainbow Overhand Right@48 (3F crisp whip + unobstructed face!)
    const feintW = pulse(fr, 6, 20, 32);
    const ovW = pulse(fr, 34, 48, 66);
    const aRet = !clean ? ease(phase(fr, 68, 86)) : 0;

    const aMove = (pocketStep * 0.50 * whipEase(phase(fr, 5, 18)) + pocketStep * 0.50 * whipEase(phase(fr, 36, 47)) + 4 * ovW) * (1 - aRet);
    const aSink = (17.5 * feintW + 2.2 * ovW) * aLeg;
    const aLean = 32 * feintW + 8 * ovW;
    const a = rigBody(a0, [a0.hip[0] + d * aMove, a0.hip[1] + aSink], aLean, {
      pelvisDelta: 18 * feintW + 12 * ovW,
      headDelta: -aLean * 0.30 - 4 * ovW,
    });
    if (ovW > 0.05) {
      a.head = plus(a.head, -d * 2.2 * ovW, -3.2 * ovW);
      a.chin = plus(a.chin, -d * 2.2 * ovW, -3.2 * ovW);
      a.shoulders[0] = plus(a.shoulders[0], 0, 2.8 * ovW);
    }

    const aSegs0 = [
      [5, 17, af0 + d * pocketStep * 0.55, 3.8],
      [34, 45, af0 + d * pocketStep, 3.8],
      ...(!clean ? [[68, 84, af0, 3.8]] : []),
    ];
    const aSegs1 = [
      [7, 19, af1 + d * pocketStep * 0.55, 3.6],
      [36, 47, af1 + d * (pocketStep - 2), 3.6],
      ...(!clean ? [[70, 86, af1, 3.8]] : []),
    ];
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, aSegs0, fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, aSegs1, fr, R), R);

    // Opponent reacts to the low shot feint (dropping hands & knees slightly at F16..34!), then gets blasted by Overhand@48!
    const bSprawlBait = pulse(fr, 14, 24, 38);
    const bKoH = clean ? (fr < 48 ? 0 : 1.0) : 0;
    const bGp = guard ? pulse(fr, 47, 51, 66) : 0;
    const bEv = evade ? phase(fr, 36, 46) * (1 - ease(phase(fr, 70, 86))) : 0;

    const bMove = (clean ? 12 * whipEase(phase(fr, 49, 58)) : guard ? 6 * bGp : 24 * bEv);
    const bSink = (9.5 * bSprawlBait + 2.5 * bGp) * bLeg;
    const bLean = 14 * bSprawlBait - 30 * bKoH - 12 * bGp - 14 * bEv;
    const b = rigBody(b0, [b0.hip[0] + d * bMove, b0.hip[1] + bSink], bLean, {
      pelvisDelta: 8 * bSprawlBait - 14 * bKoH,
      headDelta: 8 * bSprawlBait - 36 * bKoH,
    });
    if (bKoH > 0.35) snapHead(b, d * 5.2 * bKoH, -3.8 * bKoH);

    const bSegs0 = clean
      ? [[49, 58, bf0 + d * 12, 3.4]]
      : evade
        ? [[36, 45, bf0 + d * 24, 3.8], [70, 84, bf0, 3.8]]
        : guard
          ? [[47, 54, bf0 + d * 6, 3.4], [58, 68, bf0, 3.4]]
          : [];
    const bSegs1 = clean
      ? [[50, 58, bf1 + d * 12, 3.4]]
      : evade
        ? [[38, 47, bf1 + d * 24, 3.8], [72, 86, bf1, 3.8]]
        : guard
          ? [[48, 55, bf1 + d * 6, 3.4], [60, 70, bf1, 3.4]]
          : [];
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, bSegs0, fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, bSegs1, fr, R), R);

    // Khabib arms: Low single-leg feint reach (F6..32) -> Sky-High UFC 229 Rainbow Overhand Right (j=0, F34..66)!
    const ag = guardArmsFor(a, plus);
    if (feintW > 0.04) {
      setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.hip, d * 14, 7), feintW), plus(a.shoulders[0], -d * 3, 14), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.hip, d * 22, 5), feintW), plus(a.shoulders[1], d * 4, 14), R);
    } else if (fr >= 34 && fr <= 66) {
      const ovCock = plus(a.shoulders[0], -d * 9.5, 4.0);
      const ovTarg = clean
        ? [b.head[0] - d * 1.2, b.head[1] + 4.0]
        : guard
          ? [b.head[0] - d * 9.0, b.head[1] + 4.0]
          : [a.head[0] + d * 34.0, a.head[1] + 3.5];
      // Hold wide rainbow coil until F45 -> explosive 3F whip snap (F45..48) across open air!
      const w0 = strikeWrist(ag.g0W, ovCock, ovTarg, fr, 34, 45, 48, 53, 66, R, d * 3.0, -18.5);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], -d * 2.5, 13.5), fr, 34, 45, 53, 66, R), {
        drive: w0.drive,
        gloveLen: clean && (fr === 48 || fr === 49) ? 1.44 : 1.0,
        gloveWid: clean && (fr === 48 || fr === 49) ? 1.24 : 1.0,
        stretch: clean && fr === 48 ? 0.16 : 0,
      }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }

    // Opponent arms: drops hands slightly on feint bait (F14..38!) -> stunned recoil on KO, high tight guard on block!
    const bg = guardArmsFor(b, plus);
    if (clean && fr >= 48) {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], d * 4, -4), plus(b.shoulders[0], d * 6, 12), plus(b.shoulders[1], d * 10, -2), plus(b.shoulders[1], d * 5, 13), 1 - bKoH, R);
    } else if (guard && bGp > 0.02) {
      blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 1), plus(b.shoulders[0], d * 5, 11), plus(b.head, -d * 12, 2), plus(b.shoulders[1], d * 4, 12), 1 - bGp, R);
    } else if (bSprawlBait > 0.04) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.hip, -d * 6, -4), bSprawlBait), plus(b.shoulders[0], d * 3, 14), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.hip, -d * 13, -3), bSprawlBait), plus(b.shoulders[1], d * 2, 14), R);
    } else {
      idleDefGuard(b, b0, R);
    }

    a.hurt = 0;
    a.expression = fr >= 6 && fr <= 74 ? 'fierce' : 0;
    a.roar = (fr >= 44 && fr <= 57) ? 1 : 0; // 14F / 144F = 9.7%
    b.hurt = clean && fr >= 48 ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (guard && bGp > 0.2 ? 'fierce' : 0);
    b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  if (!clean || f <= 58) {
    ({ a, b } = buildPreKo(f));
    if (!clean && f >= 88) {
      const bt = phase(f, 88, 108);
      a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
      b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
      ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
    }
  } else {
    // ACT 3 (F59..143): Opponent collapses BACKWARD into Official KO #6 (KO_06_STANKY_FOLD_LEG — UFC 229 R2 buckle drop!)
    const preEnd = buildPreKo(58);
    b = buildKoCollapsePose(b0, preEnd.b, f, 58, 88, R, 'KO_06_STANKY_FOLD_LEG');
    b.hurt = 1;
    b.expression = f >= 66 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 88;
    b.koBouncing = f >= 60 && f < 88;

    // Khabib steps back stern & composed ("The Eagle" calm post-knockdown stalk)
    const walkT = ease(phase(f, 68, 92));
    const ax = a0.hip[0] + d * (pocketStep - (pocketStep - 6) * walkT);
    a = rigBody(a0, [ax, a0.hip[1]], 8 * (1 - walkT) - 3 * walkT);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0 + d * pocketStep, [[68, 86, af0 + d * 6, 3.6]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1 + d * (pocketStep - 2), [[72, 90, af1 + d * 4, 3.6]], f, R), R);
    const ag = guardArmsFor(a, plus);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], d * 2, 14), walkT), mix(ag.g0P, plus(a.shoulders[0], -d * 5, 16), walkT), R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], d * 10, 12), walkT), mix(ag.g1P, plus(a.shoulders[1], -d * 3, 15), walkT), R);
    if (f <= 68) {
      a = R.blendPosesClean(preEnd.a, a, ease(phase(f, 58, 68)), a0);
    }
    a.expression = f >= 92 ? 0 : 'fierce';
    a.roar = 0;
    enforcePairElbows(a, a0, b, b0, R, false, true);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = f <= 66 ? a.fists[0].slice() : [b.hip[0], BUILD_MAT_Y - 2];
  const trail = (f >= 45 && f <= 50)
    ? [f - 3, f - 2, f - 1, f].map((tf) => buildPreKo(Math.max(34, tf)).a.fists[0].slice())
    : [];
  const isHit = clean && (f === 48 || f === 49);
  const impactFrame = isHit ? { phase: f - 48, ink: '#0f172a', accent: f === 48 ? '#f5c23b' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.24 } : null;
  const defenderFlash = clean ? (f === 48 ? 0.46 : f === 49 ? 0.22 : 0) : 0;
  const hitstopJitter = clean && f >= 49 && f <= 53 ? (f % 2 ? 2.6 : -2.2) : 0;
  const defenderSquash = clean && f === 48 ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// Helper for clean non-yield grapple rejections (guard / evade) across KH1, KH2, KH3, KH5!
function buildGrappleRejection(data, looks, f, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const guard = response === 'guard', evade = response === 'evade';
  const d0 = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  const sh = pulse(f, 5, 22, 48);
  const stepX = d0 * (guard ? 22 : 28);
  let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 9 * sh * aLeg], 20 * sh);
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

// ═════════════════════════════════════════════════════════════════════════════
// KH1. sig-khabib-ufc205-armbar-lock (148F)
//      UFC 205 / UFC 254 Dagestani Arm-Catch Flying Armbar -> Hyperextended Straight Armbar Lock!
//      Uses canonical master-crafted `armbar` + `armbarApproach` mirrored via `mirrorRole(p, 160)`
//      so Khabib starts & finishes cleanly on the LEFT with BOTH bare legs unmistakably straddling
//      opponent's chest & neck, extended arm locked straight between thighs, and BOTH faces 100% unoccluded!
// ═════════════════════════════════════════════════════════════════════════════
function sigKhabibUfc205ArmbarLock(data, looks, f, beat, response, R) {
  if (response !== 'yield') return buildGrappleRejection(data, looks, f, response, R);
  const { restPair, phase } = R;
  const [a0, b0] = restPair(data, looks);
  let g;
  if (f < 60) {
    const g0 = R.sampleGrapple(data, looks, CANON_ARMBAR_KHABIB, 0, beat, { response: 'yield' });
    g = R.matEntryScene(data, looks, CANON_ARMBAR_KHABIB, f - 60, g0, { response: 'yield' });
  } else {
    // Lock peak UFC 205/254 full armbar hyperextension past F132 (never releases early!)
    const gf = Math.min(72, f - 60);
    g = R.sampleGrapple(data, looks, CANON_ARMBAR_KHABIB, gf, beat, { response: 'yield' });
  }
  // Mirror across stage center x=160 so Khabib (slot 0) begins on LEFT (consistent with KH0/KH2..KH5!)
  const a = mirrorRole(g.poses[0], 160);
  const b = mirrorRole(g.poses[1], 160);

  // Clean staggered entry step lifts during F4..22 so M1/M2 moonwalk = 0!
  if (f >= 4 && f <= 20) addCleanStepLift(a, 0, 4.0 * Math.sin(Math.PI * phase(f, 4, 20)));
  if (f >= 6 && f <= 22) addCleanStepLift(b, 0, 4.0 * Math.sin(Math.PI * phase(f, 6, 22)));
  if (f >= 44) {
    clampMatLeg(a, a0, 0, 1.85, R);
    clampMatLeg(a, a0, 1, 1.85, R);
    clampMatLeg(b, b0, 0, 1.85, R);
    clampMatLeg(b, b0, 1, 1.85, R);
  }
  // Keep supine defender's free far hand (j=1) actively defending near hip/chest (authentic BJJ grip, 0% G7 ghost-hand behind hip!)
  if (f >= 46) {
    const defW = R.ease(phase(f, 46, 58));
    const bd = b.d || -1;
    const defHand = [b.hip[0] + bd * 2.0, b.hip[1] - 4.0];
    const defPole = [b.shoulders[1][0] - bd * 4.0, b.shoulders[1][1] + 13.0];
    R.setArmFlush(b, b0, 1, R.mix(b.hands[1], defHand, defW), R.mix(b.elbows[1], defPole, defW));
  }

  // Anti-Manic Expressions: Col 7 Combat Grit -> Col 5 V-brow Roar ONLY on Armbar Extension Peak F106..123 (18F / 148F = 12.2%)!
  if (f >= 106 && f <= 123) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 10) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  // Opponent face: 100% UNOCCLUDED! Surprised/hurt on mat impact & hyperextension -> agony tapout!
  const inLock = f >= 94;
  b.hurt = (f >= 40 && f <= 52) || inLock ? 1 : 0;
  b.expression = f >= 134 ? 'unconscious' : (b.hurt ? 'hurt' : (f >= 10 ? 'fierce' : 0));
  b.roar = 0;

  // Focal impact point right on the HYPEREXTENDED ELBOW JOINT (b.elbows[0]) for crisp Eagle-Gold joint-snap VFX!
  const rawPt = g.point ? [320 - g.point[0], g.point[1]] : b.elbows[0].slice();
  const point = f >= 80 ? [b.elbows[0][0], b.elbows[0][1]] : rawPt;
  const isPeak = f === 110 || f === 111;
  const impactFrame = isPeak
    ? { phase: f - 110, ink: '#0f172a', accent: f === 110 ? '#f5c23b' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 }
    : (f === 42 || f === 43)
      ? { phase: f - 42, ink: '#0f172a', accent: '#f5c23b', rim: '#ffffff', cx: b.hip[0], cy: BUILD_MAT_Y - 6, rot: 0.0 }
      : null;
  const defenderFlash = (f === 110 || f === 42) ? 0.44 : (f === 111 || f === 43) ? 0.20 : 0;
  const hitstopJitter = ((f >= 110 && f <= 116) || (f >= 42 && f <= 45)) ? (f % 2 ? 2.2 : -1.8) : 0;
  const defenderSquash = f === 42 ? { sx: 1.12, sy: 0.88 } : null;
  return { ...g, poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// KH2. sig-khabib-ufc229-neck-crank (154F)
//      UFC 229 McGregor / UFC 242 Poirier — Canonical `rear-naked-choke` + `matEntryScene`!
// ═════════════════════════════════════════════════════════════════════════════
function sigKhabibUfc229NeckCrank(data, looks, f, beat, response, R) {
  if (response !== 'yield') return buildGrappleRejection(data, looks, f, response, R);
  const { restPair, phase, ease, mix } = R;
  const [a0, b0] = restPair(data, looks);
  let g;
  if (f < 60) {
    const g0 = R.sampleGrapple(data, looks, CANON_RNC_KHABIB, 0, beat, { response: 'yield' });
    g = R.matEntryScene(data, looks, CANON_RNC_KHABIB, f - 60, g0, { response: 'yield' });
  } else {
    // Lock peak UFC 229 crushing neck crank squeeze past F138 (never releases before tap!)
    const gf = Math.min(78, f - 60);
    g = R.sampleGrapple(data, looks, CANON_RNC_KHABIB, gf, beat, { response: 'yield' });
  }
  const [a, b] = g.poses;
  // Clean staggered entry footwork lifts (0% M1/M2 moonwalk!)
  if (f >= 2 && f <= 26) addCleanStepLift(a, 0, 4.2 * Math.sin(Math.PI * phase(f, 2, 26)));
  if (f >= 1 && f <= 20) addCleanStepLift(b, 1, 4.6 * Math.sin(Math.PI * phase(f, 1, 20)));
  if (f >= 14 && f <= 42) addCleanStepLift(b, 0, 4.2 * Math.sin(Math.PI * phase(f, 14, 42)));

  if (f >= 60) {
    // Keep seated defender's legs anatomically tight across ALL 3 height tiers (0% G3 rubber leg!)
    clampMatLeg(b, b0, 0, 1.85, R);
    clampMatLeg(b, b0, 1, 1.85, R);
    clampMatLeg(a, a0, 0, 1.85, R);
    clampMatLeg(a, a0, 1, 1.85, R);
    // Keep Khabib's choking forearm elbow consistently on the forward choke side (0% T1 elbow flip at F102!)
    const d = a.d || 1;
    const poleW = ease(phase(f, 60, 74));
    const fixedPole = [b.head[0] + d * 12.0, b.head[1] + 13.0];
    const smoothPole = mix(a.elbows[0], fixedPole, poleW);
    R.setArmFlush(a, a0, 0, a.hands[0], smoothPole);
    // Tuck far supporting shoulder/elbow cleanly inside Khabib's back silhouette (zero boxy corner behind ear!)
    const tuckW = ease(phase(f, 66, 92));
    if (tuckW > 0.01) {
      a.shoulders[1] = [a.shoulders[1][0] + d * 4.0 * tuckW, a.shoulders[1][1] + 1.5 * tuckW];
      a.elbows[1] = [a.elbows[1][0] + d * 6.5 * tuckW, a.elbows[1][1] + 2.5 * tuckW];
    }
  }
  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Deep Neck Crank Squeeze F106..124 (19F / 154F = 12.3%)!
  if (f >= 106 && f <= 124) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 12) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  const inCrank = f >= 96;
  b.hurt = (f >= 46 && f <= 58) || inCrank ? 1 : 0;
  b.expression = f >= 138 ? 'unconscious' : (b.hurt ? 'hurt' : (f >= 14 ? 'fierce' : 0));

  const point = f >= 96 ? b.head.slice() : g.point;
  const isPeak = f === 110 || f === 111;
  const impactFrame = isPeak ? { phase: f - 110, ink: '#0f172a', accent: '#f5c23b', rim: '#f8fafc', glow: 'rgba(245,194,59,0.22)', glow2: 'rgba(255,255,255,0.08)', cx: point[0], cy: point[1], rot: -0.14 } : null;
  const defenderFlash = f === 110 ? 0.26 : f === 111 ? 0.12 : 0;
  const hitstopJitter = f >= 109 && f <= 116 ? (f % 2 ? 1.8 : -1.5) : 0;
  return { ...g, poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash: null, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// KH3. sig-khabib-ufc160-trujillo-suplex (138F)
//      UFC 160 Record 21 Takedowns vs Abel Trujillo — Canonical `sky-bridge` High-Arch Bodylock Slam!
// ═════════════════════════════════════════════════════════════════════════════
function sigKhabibUfc160TrujilloSuplex(data, looks, f, beat, response, R) {
  if (response !== 'yield') return buildGrappleRejection(data, looks, f, response, R);
  const { phase, pulse, shiftPose } = R;
  const g = R.sampleGrapple(data, looks, CANON_SKY_BRIDGE_KHABIB, Math.min(f, CANON_SKY_BRIDGE_KHABIB.count - 1), beat, { response: 'yield' });
  let [a, b] = g.poses;

  // Clean lifted clinch entry step (F2..24 -> 0% moonwalk!) + slight apex headroom drop!
  if (f >= 2 && f <= 24) addCleanStepLift(a, 0, 4.2 * Math.sin(Math.PI * phase(f, 2, 24)));
  const peakDrop = 4.0 * pulse(f, 66, 76, 86);
  if (peakDrop > 0.05) b = shiftPose(b, 0, peakDrop);

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar on Throw Apex & Mat Slam (19F / 138F = 13.8%)!
  if ((f >= 71 && f <= 81) || (f >= 92 && f <= 99)) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 10 && f <= 126) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  const inThrow = f >= 46;
  b.hurt = inThrow ? 1 : 0;
  b.expression = inThrow ? 'hurt' : (f >= 16 ? 'fierce' : 0);

  const point = f >= 90 ? [b.hip[0], Math.min(BUILD_MAT_Y - 6, b.hip[1] + 2)] : g.point;
  const isSlam = f === 94 || f === 95;
  const impactFrame = isSlam ? { phase: f - 94, ink: '#0f172a', accent: f === 94 ? '#f5c23b' : '#f8fafc', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.0 } : null;
  const defenderFlash = f === 94 ? 0.44 : f === 95 ? 0.20 : 0;
  const hitstopJitter = f >= 95 && f <= 99 ? (f % 2 ? 2.5 : -2.1) : 0;
  const defenderSquash = f === 94 ? { sx: 1.14, sy: 0.86 } : null;
  const layers = isSlam ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, poses: [a, b], point, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// KH4. sig-khabib-eagle-flying-knee (114F)
//      "THE EAGLE" Pressure Jab@16 -> Soaring Jumping Knee@42 (forward landing, ZERO air rewind!)
//      -> Landing Cushion Rising Dagestani Shovel Uppercut@72!
// ═════════════════════════════════════════════════════════════════════════════
function sigKhabibEagleFlyingKnee(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, setSpearKnee, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], 140.4);
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 94, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Open jab spacing (~58px), surging forward into clean Make-Weight thunder-knee silhouette (~45px hip gap at F42 so knee pops cleanly into upright chin!),
  // then landing cleanly forward into wide boxing range as opponent snaps back on knee recoil!
  const jabStep = Math.max(4, Math.round(baseGap - 58 * aLeg));
  const kneeApexStep = Math.max(jabStep + 8, Math.round(baseGap - 45 * aLeg));
  const landStep = kneeApexStep + 4;

  // Defender (b): Absorbs Jab@16 -> UPRIGHT violent head-snap backlash right on F42 Flying Knee impact (folding gently AFTER F45!) -> chin snapped UP-BACK on Rising Uppercut@72!
  const bH1 = clean ? hitRecoil(f, 16, 19, 25, R, 0.78) : 0;
  const bKneeSnap = clean ? (f < 42 ? 0 : f <= 45 ? 1.0 : 1 - ease(phase(f, 45, 52))) : 0;
  const bH2 = clean ? hitRecoil(f, 45, 49, 63, R, 0.72) : 0;
  const bH3 = clean ? (f < 72 ? 0 : f <= 84 ? 1.0 : 1 - ease(phase(f, 84, 100))) : 0;
  const bGp = guard ? Math.max(pulse(f, 15, 18, 25), pulse(f, 40, 44, 56), pulse(f, 70, 74, 84)) : 0;
  const bEv = evade ? phase(f, 32, 42) * (1 - ease(phase(f, 84, 100))) : 0;
  const bRet = ease(phase(f, 86, 102));

  const bMove = (clean ? (12 * whipEase(phase(f, 43, 52)) + 14 * whipEase(phase(f, 73, 84))) * (1 - bRet) : evade ? 24 * bEv : guard ? 6 * bGp : 0);
  const bSink = (4.5 * bH2 + 2.5 * bGp) * bLeg;
  const bLean = -10 * bH1 - 20 * bKneeSnap + 8 * bH2 - 26 * bH3 - 10 * bGp - 14 * bEv;
  let b = rigBody(b0, [b0.hip[0] + d * bMove, b0.hip[1] + bSink], bLean, {
    pelvisDelta: 6 * bH2 - 12 * bH3,
    headDelta: -14 * bH1 - 28 * bKneeSnap + 4 * bH2 - 34 * bH3,
  });
  if (bKneeSnap > 0.35) snapHead(b, d * 4.4 * bKneeSnap, -3.4 * bKneeSnap);
  if (bH3 > 0.35) snapHead(b, d * 4.5 * bH3, -4.0 * bH3);

  const bSegs0 = clean
    ? [[43, 52, bf0 + d * 12, 3.6], [73, 84, bf0 + d * 26, 3.6], [86, 100, bf0, 3.8]]
    : evade
      ? [[32, 41, bf0 + d * 24, 3.8], [84, 98, bf0, 3.8]]
      : [];
  const bSegs1 = clean
    ? [[45, 54, bf1 + d * 12, 3.6], [75, 86, bf1 + d * 26, 3.6], [88, 102, bf1, 3.8]]
    : evade
      ? [[34, 43, bf1 + d * 24, 3.8], [86, 100, bf1, 3.8]]
      : [];
  applyFlatStepLeg(b, b0, 0, dashFoot(bf0, bSegs0, f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, bSegs1, f, R), R);

  // Attacker (Khabib): Step Jab@16 -> Grounded crouch coil (F24..31) -> Soaring Eagle Jumping Knee@42 (dynamic early knee chamber on F36, clean open spear-knee silhouette on F42!) -> Rising Shovel Uppercut@72!
  const jW = pulse(f, 8, 16, 24);
  const crouchT = pulse(f, 23, 30, 35);
  const airT = f >= 31 && f <= 53 ? Math.sin(Math.PI * phase(f, 31, 53)) : 0;
  const landCush = pulse(f, 52, 57, 64);
  const upW = pulse(f, 61, 72, 84);
  const aRet = ease(phase(f, 84, 102));

  const aBaseX = f <= 31
    ? jabStep * whipEase(phase(f, 4, 15))
    : f <= 42
      ? lerp(jabStep, kneeApexStep, whipEase(phase(f, 31, 42)))
      : f <= 53
        ? lerp(kneeApexStep, landStep, ease(phase(f, 42, 53)))
        : landStep * (1 - aRet);
  const aMove = aBaseX + 4 * upW * (1 - aRet);
  // True Make-Weight thunder-knee apex lift (-18.5px) + aggressive FORWARD spear lean (+10deg, NEVER leaning away from target!)
  const aAirLift = -18.5 * Math.pow(Math.max(0, airT), 0.78);
  const aSink = (7.5 * crouchT + aAirLift + 8.5 * landCush - 3.5 * upW) * aLeg;
  const aLean = 6 * jW + 12 * crouchT + 10 * airT + 10 * landCush - 9 * upW;
  let a = rigBody(a0, [a0.hip[0] + d * aMove, a0.hip[1] + aSink], aLean, {
    pelvisDelta: 8 * jW + 18 * airT + 14 * upW,
    headDelta: -aLean * 0.25,
  });

  // Legs: Airborne Eagle Jumping Knee (F31..53 — fast knee chamber on takeoff F33..38 -> clean open spear-knee apex F42 -> forward landing!)
  if (f >= 31 && f <= 53) {
    const tFly = f <= 42 ? Math.pow(phase(f, 31, 42), 0.60) : (f <= 44 ? 1.0 : 1 - ease(phase(f, 44, 53)));
    const kneeTarg = clean
      ? [b.head[0] - d * 2.5, b.head[1] + 5.0]
      : guard
        ? [b.shoulders[0][0] - d * 3.0, b.head[1] + 5.0]
        : [a.hip[0] + d * 24.0, a.hip[1] - 18.0];
    const apexLeg = {
      ...a,
      roots: a.roots.map(v => v.slice()),
      knees: a.knees.map(v => v.slice()),
      ankles: a.ankles.map(v => v.slice()),
      feet: a.feet.map(v => v.slice()),
      soles: a.soles.slice(),
    };
    setSpearKnee(apexLeg, a0, 0, kneeTarg, 1.0, 1.0, false);
    const lx = f <= 42
      ? lerp(af0 + d * jabStep, af0 + d * kneeApexStep, whipEase(phase(f, 31, 42)))
      : lerp(af0 + d * kneeApexStep, af0 + d * landStep, ease(phase(f, 42, 53)));
    // Lift takeoff foot dynamically with hip (groundY - 14*airT) so F36 NEVER stretches stiffly vertical to the floor!
    const groundFoot = [lx, groundY - 14.0 * airT];
    const footBlend = mix(groundFoot, apexLeg.feet[0], tFly);
    placeLeg(a, a0, 0, footBlend, lerp(8 * airT, 34, tFly), false, 18, false);
    const apexW = ease(phase(tFly, 0.35, 1.0));
    if (apexW > 0.01) {
      a.knees[0] = mix(a.knees[0], apexLeg.knees[0], apexW);
      a.ankles[0] = mix(a.ankles[0], apexLeg.ankles[0], apexW);
      a.feet[0] = mix(a.feet[0], apexLeg.feet[0], apexW);
      const baseSole = a.soles[0], peakSole = apexLeg.soles[0];
      a.soles[0] = (u, v) => mix(baseSole(u, v), peakSole(u, v), apexW);
    }
    // Trail leg (j=1) tucked crisply up-back in airborne scissor silhouette (matching Make-Weight thunder-knee F53!)
    const trailBaseX = f <= 42
      ? lerp(af1 + d * jabStep, af1 + d * kneeApexStep, whipEase(phase(f, 31, 42)))
      : lerp(af1 + d * kneeApexStep, af1 + d * landStep, ease(phase(f, 42, 53)));
    const trailFootX = trailBaseX - d * 11 * airT;
    const trailFootY = Math.min(groundY, groundY - 20.0 * airT);
    placeLeg(a, a0, 1, [trailFootX, trailFootY], 26 * airT, false, 18, false);
    if (clean && (f === 42 || f === 43)) {
      a.partScales = { 'knees/0': f === 42 ? 1.18 : 1.08 };
    }
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
      [4, 15, af0 + d * jabStep, 3.8],
      [53, 53, af0 + d * landStep, 0],
      [84, 100, af0, 3.8],
    ], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
      [6, 17, af1 + d * jabStep, 3.6],
      [53, 53, af1 + d * landStep, 0],
      [86, 102, af1, 3.8],
    ], f, R), R);
  }

  // Arms: Lead Jab (j=1, F8..24) -> Eagle Flying-Knee driving pull-down guard (F31..53) -> Rising Shovel Uppercut (j=0, F61..84)!
  const ag = guardArmsFor(a, plus);
  if (f >= 8 && f <= 24) {
    const jTarg = clean ? [b.head[0] - d * 1.0, b.head[1] + 2.0] : [b.head[0] - d * 9.0, b.head[1] + 2.0];
    const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], d * 4.5, 4.0), jTarg, f, 8, 12, 16, 19, 24, R);
    applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], d * 6, 13), f, 8, 12, 19, 24, R), { drive: w1.drive }, R);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, jW), mix(ag.g0P, ag.tuck0P, jW), R);
  } else if (airT > 0.05) {
    // Athletic flying-knee pump arms: lead arm reaching forward-high, rear arm tight at rib/jaw (0% inverted elbow!)
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], -d * 3, 12), airT), plus(a.shoulders[0], -d * 6, 16), R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], d * 15, 2), airT), plus(a.shoulders[1], d * 5, 14), R);
  } else if (f >= 61 && f <= 84) {
    const uTarg = clean ? [b.head[0] - d * 1.2, b.head[1] + 5.0] : guard ? [b.head[0] - d * 9.0, b.head[1] + 4.0] : [a.head[0] + d * 32.0, a.head[1] + 3.0];
    // Hold deep shovel uppercut coil until F69 -> explosive 3F whip snap (F69..72)!
    const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -d * 3.0, 17.5), uTarg, f, 61, 69, 72, 76, 84, R, d * 3.5, 8.5);
    applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], d * 3, 21), f, 61, 69, 76, 84, R), {
      drive: w0.drive,
      gloveLen: clean && (f === 72 || f === 73) ? 1.40 : 1.0,
      gloveWid: clean && (f === 72 || f === 73) ? 1.22 : 1.0,
      stretch: clean && f === 72 ? 0.14 : 0,
    }, R);
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
  }

  // Opponent arms
  if (clean && (bH2 > 0.20 || bH3 > 0.20)) {
    const rw = Math.max(bH2, bH3);
    const isBody = bH2 > 0.25 && f < 72;
    const w0 = isBody ? plus(b.hip, -d * 5, -3) : plus(b.shoulders[0], d * 5, 10);
    const w1 = isBody ? plus(b.hip, -d * 9, -2) : plus(b.shoulders[1], d * 9, 8);
    blendDefArmsToIdle(b, b0, w0, plus(b.shoulders[0], d * 3, 14), w1, plus(b.shoulders[1], d * 2, 13), 1 - rw, R);
  } else if (guard && bGp > 0.02) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 1), plus(b.shoulders[0], d * 5, 11), plus(b.head, -d * 12, 2), plus(b.shoulders[1], d * 4, 12), 1 - bGp, R);
  } else {
    idleDefGuard(b, b0, R);
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar ONLY on Jumping Knee@42 & Uppercut@72 (16F / 114F = 14.0%)!
  if ((f >= 39 && f <= 46) || (f >= 69 && f <= 76)) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 8 && f <= 86) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }

  const bHurt = clean && ((f >= 16 && f <= 21) || (f >= 42 && f <= 52) || (f >= 72 && f <= 86));
  b.hurt = bHurt ? 1 : 0;
  b.expression = bHurt ? 'hurt' : (guard && bGp > 0.2 ? 'fierce' : 0);
  b.roar = 0;

  if (f >= 96) {
    const bt = phase(f, 96, 113);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 26 ? a.fists[1].slice() : f <= 56 ? a.knees[0].slice() : a.fists[0].slice();
  // Real Make-Weight motion ribbon trail on soaring flying knee (F39..44) & explosive shovel uppercut (F69..74)!
  let trail = [];
  if (f >= 39 && f <= 44) {
    trail = [
      [point[0] - d * 18, point[1] + 15],
      [point[0] - d * 11, point[1] + 9],
      [point[0] - d * 5, point[1] + 4],
      point.slice(),
    ];
  } else if (f >= 69 && f <= 74) {
    trail = [
      [point[0] - d * 12, point[1] + 19],
      [point[0] - d * 7, point[1] + 12],
      [point[0] - d * 3, point[1] + 5],
      point.slice(),
    ];
  }
  const isHit = clean && (f === 16 || f === 42 || f === 43 || f === 72 || f === 73);
  const impactFrame = isHit ? { phase: (f === 43 || f === 73) ? 1 : 0, ink: '#0f172a', accent: '#f5c23b', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.20 } : null;
  const defenderFlash = clean ? (f === 16 ? 0.36 : (f === 42 || f === 72) ? 0.46 : (f === 43 || f === 73) ? 0.22 : 0) : 0;
  const hitstopJitter = clean && ((f >= 43 && f <= 46) || (f >= 73 && f <= 76)) ? (f % 2 ? 2.5 : -2.1) : 0;
  const defenderSquash = clean && (f === 42 || f === 72) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// KH5. sig-khabib-smesh-handcuff-gnp (132F)
//      "Let's Talk Now · SMESH" — Canonical `ride-pound` Inside Trip@34 -> Side-Pass@54 ->
//      Landed 3-Beat Alternating Ground-and-Pound@72/@92/@112 (ZERO premature standup!)
// ═════════════════════════════════════════════════════════════════════════════
function sigKhabibSmeshHandcuffGnp(data, looks, f, beat, response, R) {
  if (response !== 'yield') return buildGrappleRejection(data, looks, f, response, R);
  const { restPair, phase, pulse, ease, mix } = R;
  const [a0] = restPair(data, looks);

  const gf = Math.min(96, f); // Lock grounded top control after F96 for crushing 3rd finisher Smesh@112!
  const g = R.sampleGrapple(data, looks, CANON_RIDE_POUND_KHABIB, gf, beat, { response: 'yield' });
  const [a, b] = g.poses;
  const d = a.d || 1;

  // Clean staggered step lifts during clinch/trip (0% M1 moonwalk on both fighters!)
  if (f >= 1 && f <= 12) addCleanStepLift(a, 0, 4.2 * Math.sin(Math.PI * phase(f, 1, 12)));
  if (f >= 16 && f <= 34) addCleanStepLift(a, 0, 4.0 * Math.sin(Math.PI * phase(f, 16, 34)));
  if (f >= 0 && f <= 12) addCleanStepLift(a, 1, 4.4 * Math.sin(Math.PI * phase(f, 0, 12)));
  if (f >= 12 && f <= 22) addCleanStepLift(a, 1, 4.0 * Math.sin(Math.PI * phase(f, 12, 22)));
  if (f >= 3 && f <= 26) addCleanStepLift(b, 1, 4.0 * Math.sin(Math.PI * phase(f, 3, 26)));

  // Keep downed opponent's legs cleanly low on mat during side-pass (F34..54) so no foot pokes behind Khabib's back!
  if (f >= 34 && f <= 54) {
    const legT = pulse(f, 34, 44, 54);
    for (let j = 0; j < 2; j++) {
      if (b.feet[j][1] < BUILD_MAT_Y - 9.0) {
        const drop = (BUILD_MAT_Y - 5.5 - b.feet[j][1]) * legT;
        const origSole = b.soles[j];
        b.soles[j] = (u, v) => { const pt = origSole(u, v); return [pt[0], pt[1] + drop]; };
        b.feet[j] = [b.feet[j][0], b.feet[j][1] + drop];
        b.ankles[j] = [b.ankles[j][0], b.ankles[j][1] + drop];
        b.knees[j] = [b.knees[j][0], Math.min(BUILD_MAT_Y - 6.0, b.knees[j][1] + drop * 0.65)];
      }
    }
  }

  // Landed heavy foreground GnP smashes on F92 & F112 (right fist drives squarely onto opponent's head!)
  if (f >= 86) {
    const sh0 = a.shoulders[0];
    const headTarg = [b.head[0] - d * 2.5, b.head[1] - 1.5];
    const windPt = [sh0[0] - d * 2.0, sh0[1] - 6.0];
    const windPole = [sh0[0] - d * 11.0, sh0[1] + 8.0];
    const smashPole = [sh0[0] + d * 2.0, sh0[1] + 13.0];

    let armPt, armPole, drive = 0;
    if (f <= 92) {
      const t = whipEase(phase(f, 86, 92));
      armPt = mix(a.hands[0], headTarg, t);
      armPole = mix(a.elbows[0], smashPole, t);
      drive = t;
    } else if (f <= 105) {
      const t = ease(phase(f, 92, 105));
      armPt = mix(headTarg, windPt, t);
      armPole = mix(smashPole, windPole, t);
    } else if (f <= 112) {
      const t = whipEase(phase(f, 105, 112));
      armPt = mix(windPt, headTarg, t);
      armPole = mix(windPole, smashPole, t);
      drive = t;
    } else {
      armPt = headTarg;
      armPole = smashPole;
      drive = 0.65;
    }
    setArmAnatomical(a, a0, 0, armPt, armPole, R);
    a.frontArm = 0;
    a.handDrive = [drive, 0];
    if (f === 92 || f === 93 || f === 112 || f === 113) {
      a.impactGlove = { hand: 0, length: (f === 92 || f === 112) ? 1.32 : 1.15, width: (f === 92 || f === 112) ? 1.20 : 1.08 };
    }
    const r1 = pulse(f, 92, 94, 99);
    const r2 = f >= 112 ? Math.min(1, phase(f, 111, 114)) : 0;
    if (r1 > 0.02 || r2 > 0.02) {
      const rr = Math.max(r1, r2);
      b.head = [b.head[0] + d * 2.4 * rr, b.head[1] + 2.0 * rr];
      b.chin = [b.chin[0] + d * 2.4 * rr, b.chin[1] + 2.0 * rr];
    }
  }

  // Anti-Manic Expressions: Col 7 Grit -> Col 5 V-brow Roar on Trip@34, Smesh@92, Finisher@112 (18F / 132F = 13.6%)!
  a.expression = 'fierce';
  a.roar = ((f >= 32 && f <= 37) || (f >= 90 && f <= 95) || (f >= 110 && f <= 115)) ? 1 : 0;
  const inHit = (f >= 34 && f <= 42) || (f >= 72 && f <= 78) || (f >= 92 && f <= 99) || f >= 112;
  b.hurt = inHit ? 1 : 0;
  b.expression = f >= 115 ? 'unconscious' : (inHit ? 'hurt' : 'fierce');
  b.roar = 0;

  const impactPt = f >= 86 ? a.fists[0].slice() : (f === 34 || f === 35) ? [b.hip[0], BUILD_MAT_Y - 8] : g.point;
  const isImpact = f === 34 || f === 35 || f === 72 || f === 92 || f === 93 || f === 112 || f === 113;
  const impactFrame = isImpact ? { phase: (f === 35 || f === 93 || f === 113) ? 1 : 0, ink: '#0f172a', accent: '#f5c23b', rim: '#ffffff', cx: impactPt[0], cy: impactPt[1], rot: 0.14 } : null;
  const defenderFlash = (f === 34 || f === 92 || f === 112) ? 0.44 : f === 72 ? 0.38 : (f === 35 || f === 93 || f === 113) ? 0.20 : 0;
  const hitstopJitter = ((f >= 35 && f <= 38) || (f >= 73 && f <= 75) || (f >= 93 && f <= 96) || (f >= 113 && f <= 116)) ? (f % 2 ? 2.4 : -2.0) : 0;
  const defenderSquash = (f === 34 || f === 92 || f === 112) ? { sx: 1.12, sy: 0.88 } : null;
  return { ...g, poses: [a, b], point: impactPt, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

export function sampleKhabibSignatures(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'sig-khabib-ufc229-overhand-drop')   return sigKhabibUfc229OverhandDrop(data, looks, f, beat, response, R);
  if (skillId === 'sig-khabib-ufc205-armbar-lock')     return sigKhabibUfc205ArmbarLock(data, looks, f, beat, response, R);
  if (skillId === 'sig-khabib-ufc229-neck-crank')      return sigKhabibUfc229NeckCrank(data, looks, f, beat, response, R);
  if (skillId === 'sig-khabib-ufc160-trujillo-suplex') return sigKhabibUfc160TrujilloSuplex(data, looks, f, beat, response, R);
  if (skillId === 'sig-khabib-eagle-flying-knee')      return sigKhabibEagleFlyingKnee(data, looks, f, beat, response, R);
  if (skillId === 'sig-khabib-smesh-handcuff-gnp')     return sigKhabibSmeshHandcuffGnp(data, looks, f, beat, response, R);
  return null;
}
