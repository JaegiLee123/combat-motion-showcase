// duel-topuria-makhachev-b.js — 5 Additional Evidence-Based Bidirectional Superfight Scenes (TM6 ~ TM10):
// Ilia "El Matador" Topuria (170cm · 70.3kg · 69" Reach · Boxing-Greco KO Artist)
//   vs
// Islam Makhachev (178cm · 84kg · 70.5" Reach · UFC P4P #1 · Dagestani Combat Sambo Master)
//
// Part B — Chain Wrestling, Trips, Suplexes, Scrambles, Chokes & Ground-and-Pound (TM6 ~ TM10):
//   TM6. duel-top-mak-kick-catch-trip-gnp          (146F) : Centered! Makhachev pressures -> Topuria Jab@18 + Body@32 -> Mirrored Inside Trip@60 + Side-Pass@80 + Landed Alternating GnP@98/@118/@136!
//   TM7. duel-top-mak-shot-guillotine-darce-trap   (138F) : Makhachev Jab@18 + Shot@36 -> Topuria Exposed-Face High-Elbow Guillotine Crank@78 + Visible Double-Tap@98 + Clean Custom Release!
//   TM8. duel-top-mak-sambo-suplex-armtri          (124F) : Topuria Uppercut@22 -> Makhachev Duck-Under + 180° Overhead Combat Sambo Suplex@81 + Weighted Ground Aftermath (0 instant standup)!
//   TM9. duel-top-mak-greco-bodylock-slam-gnp      (166F) : Makhachev Calf Kick@20 -> Centered Greco Double-Leg Hoist@66 + Slam@93 + Alternating Left@123 & Right@152 Full-Mount GnP KO!
//   TM10. duel-top-mak-scramble-arm-triangle-tap   (162F) : Topuria Counter Hook@18 -> Clean-Face Takedown@55 + Far-Side Pass@112 + UFC 280 Arm-Triangle Choke@136 + Visible 2-Tap!
//
// Zero Circular Imports: Uses `R.sampleGrapple` and `R.matEntryScene` exclusively via `R` (`MYTHIC_RIG`)!

import { mirrorRole, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { armTriangleTap } from './arm-triangle-motion.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch,
  whipEase, coilEase,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  addCleanStepLift,
  setArmAnatomical,
  enforceAnatomicalElbow,
  enforcePairElbows,
  applyFlatStepLeg,
  hitRecoil,
  strikeWrist,
  strikePole,
  guardArmsFor,
  applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4, actor = 0) => ({ kind, frame, power, hand, hold, actor });

const CANON_RIDE_POUND_TM = {
  id: 'ride-pound', base: 'wrestling', tier: 3, count: 120,
  beats: [b('trip', 34, 2), b('pass', 54, 2), b('pound', 72, 2, 1), b('pound', 92, 3, 0)],
};
const CANON_GUILLOTINE_TM = {
  id: 'guillotine', base: 'common', tier: 2, count: 106,
  beats: [b('clinch', 22, 1), b('choke', 48, 3, 0, 26)],
};
const CANON_SKY_BRIDGE_TM = {
  id: 'sky-bridge', base: 'wrestling', tier: 4, count: 138,
  beats: [b('clinch', 25, 2), b('lift', 47, 3), b('throw', 74, 3, 0, 7), b('slam', 94, 4, 0, 6)],
};
const CANON_FAULT_LINE_TM = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};
const CANON_ARM_TRIANGLE_TM = {
  id: 'arm-triangle', base: 'wrestling', tier: 2, count: 123, entryFrames: 60,
  beats: [b('control', 20, 1), b('pass', 42, 2), b('choke', 66, 3, 0, 26)],
};

function mirrorGrappleResult(g) {
  const bPose = mirrorRole(g.poses[0], 160);
  const aPose = mirrorRole(g.poses[1], 160);
  const swappedOrder = (g.order || [1, 0]).map(slot => 1 - slot);
  const swappedLayers = (g.layers || [[1, 63], [0, 63]]).map(([slot, mask]) => [1 - slot, mask]);
  const pt = g.point ? [320 - g.point[0], g.point[1]] : [160, 110];
  return { a: aPose, b: bPose, order: swappedOrder, layers: swappedLayers, point: pt };
}

function footSegs(startX, targetX, f0, f1, lift = 3.8) {
  return Math.abs(targetX - startX) > 2.2 ? [[f0, f1, targetX, lift]] : [];
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — Part B (TM6 ~ TM10)
// ═════════════════════════════════════════════════════════════════════════════
export const DUEL_TOPURIA_MAKHACHEV_B_DEFS = [
  {
    id: 'duel-top-mak-kick-catch-trip-gnp',
    ownerId: 'islam_makhachev',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ⑥] 토푸리아 바디샷 ↔ 다게스탄 안다리 트립 · 탑 파운딩',
    tier: 6,
    count: 146,
    description: '전진 압박하는 마카체프를 토푸리아가 잽-바디샷으로 저지하려 하자, 마카체프가 옥타곤 중앙에서 다게스탄식 안다리 트립으로 바닥에 눕히고 사이드 패스 후 좌·우 교차 탑 파운딩을 내리꽂는다.',
    beats: [
      b('straight', 18, 2, 1, 2, 0),
      b('body', 32, 3, 0, 3, 0),
      b('slam', 60, 4, 0, 4, 1),
      b('pass', 80, 2, 0, 2, 1),
      b('pound', 98, 3, 1, 3, 1),
      b('pound', 118, 4, 0, 5, 1),
      b('pound', 136, 4, 0, 5, 1),
    ],
    poses: [
      [0, '대치'],
      [18, '토푸리아 앞손 체크 잽'],
      [32, '★토푸리아 바디샷 저항'],
      [60, '★★마카체프 다게스탄 안다리 트립!!'],
      [80, '사이드 패스 상위 압박'],
      [98, '★1타 · 마카체프 왼손 탑 파운딩'],
      [118, '★2타 · 마카체프 오른손 탑 파운딩'],
      [136, '★★피니시 · 헤비 파운딩 제압!!'],
    ],
    afterimage: { windows: [[57, 63], [115, 121], [133, 139]], trails: [[3, '#334155', .22], [1, '#eab308', .40], [1, '#f8fafc', .34]], both: true },
    slamFrames: [60],
  },
  {
    id: 'duel-top-mak-shot-guillotine-darce-trap',
    ownerId: 'ilia_topuria',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ⑦] 마카체프 태클 슈트 ↔ 토푸리아 하이엘보 길로틴·다스 초크 탭아웃',
    tier: 6,
    count: 138,
    description: '마카체프가 전진 잽에 이은 저각 레벨체인지 태클로 파고들자, BJJ 블랙벨트 토푸리아가 목을 감아 하이엘보 스탠딩 길로틴·다스 초크로 끌어올려 2연속 탭아웃을 받아낸다.',
    beats: [
      b('straight', 18, 2, 1, 2, 1),
      b('shoot', 36, 2, 0, 3, 1),
      b('clinch', 44, 2, 0, 2, 0),
      b('choke', 68, 4, 0, 28, 0),
    ],
    poses: [
      [0, '대치'],
      [18, '★마카체프 전진 잽 셋업'],
      [36, '★마카체프 저각 레벨체인지 태클!'],
      [44, '★토푸리아 연속 스냅다운 프론트 헤드락!'],
      [68, '★★토푸리아 하이엘보 길로틴 풀 크랭크!!'],
      [96, '마카체프 2연속 탭아웃'],
      [130, '초크 해제 · 무릎 꿇은 회복'],
    ],
    afterimage: { windows: [[74, 82]], trails: [[3, '#7f1d1d', .22], [1, '#ef4444', .36], [1, '#fbbf24', .30]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-top-mak-sambo-suplex-armtri',
    ownerId: 'islam_makhachev',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ⑧] 토푸리아 클린치 어퍼 ↔ 컴뱃 삼보 스카이브리지 아치 슬램 · 탑 핀',
    tier: 6,
    count: 150,
    description: '전진 클린치를 건 마카체프에게 토푸리아가 근접 어퍼컷으로 반격하자, 마카체프가 어퍼컷 아래로 덕언더 잠입해 허리를 포획한 뒤 하늘 높이 뽑아 올리는 컴뱃 삼보 스카이브리지 아치 슬램으로 매트에 꽂고 상위 탑 핀으로 완벽 제압한다.',
    beats: [
      b('upper', 20, 3, 0, 3, 0),
      b('clinch', 45, 2, 0, 2, 1),
      b('lift', 67, 3, 0, 2, 1),
      b('throw', 94, 3, 0, 7, 1),
      b('slam', 114, 4, 0, 6, 1),
    ],
    poses: [
      [0, '대치'],
      [20, '★토푸리아 근접 클린치 어퍼컷!'],
      [45, '마카체프 덕언더 바디록 허리 포획'],
      [67, '★컴뱃 삼보 하이 리프트 뽑아 올리기!'],
      [94, '★스카이브리지 공중 아치 정점!'],
      [114, '★★컴뱃 삼보 스카이브리지 매트 대충돌!!'],
      [140, '마카체프 상위 탑 핀 완전 제압'],
    ],
    afterimage: { windows: [[90, 102], [111, 118]], trails: [[3, '#334155', .22], [1, '#eab308', .42], [1, '#f8fafc', .36]], both: true },
    slamFrames: [114],
  },
  {
    id: 'duel-top-mak-greco-bodylock-slam-gnp',
    ownerId: 'ilia_topuria',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ⑨] 마카체프 카프킥 ↔ 조지아 그레코 역전 슬램 · 풀마운트 교차 파운딩',
    tier: 6,
    count: 166,
    description: '마카체프의 날카로운 카프킥 타이밍에 토푸리아가 역으로 파고들어 옥타곤 중앙에서 조지아 그레코로만 폭발력으로 들어 올려 메다꽂은 뒤 풀마운트 좌·우 교차 파운딩으로 제압한다.',
    beats: [
      b('calf', 20, 2, 1, 2, 1),
      b('shoot', 45, 2, 0, 3, 0),
      b('lift', 66, 3, 0, 3, 0),
      b('slam', 93, 4, 0, 7, 0),
      b('pound', 123, 4, 1, 6, 0),
      b('pound', 152, 4, 0, 6, 0),
    ],
    poses: [
      [0, '대치'],
      [20, '★마카체프 아웃사이드 카프킥'],
      [45, '★토푸리아 카운터 더블레그 역습!'],
      [66, '★조지아 그레코 폭발 리프트!'],
      [93, '★★역전 매트 슬램!!'],
      [123, '★1타 · 풀마운트 왼손 교차 파운딩'],
      [152, '★★2타 · 풀마운트 오른손 KO 피니시 파운딩!!'],
    ],
    afterimage: { windows: [[89, 96], [120, 126], [149, 156]], trails: [[2, '#7f1d1d', .14], [1, '#fbbf24', .26]], both: false },
    slamFrames: [93],
  },
  {
    id: 'duel-top-mak-scramble-arm-triangle-tap',
    ownerId: 'islam_makhachev',
    ownerKo: '토푸리아 vs 마카체프',
    isDuelScene: true,
    duelPair: ['ilia_topuria', 'islam_makhachev'],
    ko: '[토푸리아 vs 마카체프 ⑩] 포켓 훅 흡수 → 테이크다운 · UFC 280 암트라이앵글 탭아웃',
    tier: 6,
    count: 162,
    description: '전진 압박하는 마카체프에게 토푸리아가 포켓 레프트 훅을 꽂지만, 마카체프가 충격을 흡수하며 매트에 눕히고 반대편 사이드로 넘어간 뒤 UFC 280 암트라이앵글 초크로 2연속 탭을 받아낸다.',
    beats: [
      b('hook', 18, 3, 1, 3, 0),
      b('trip', 55, 3, 0, 3, 1),
      b('control', 90, 2, 0, 2, 1),
      b('pass', 112, 2, 0, 2, 1),
      b('choke', 136, 4, 0, 20, 1),
    ],
    poses: [
      [0, '대치'],
      [18, '★토푸리아 포켓 레프트 훅 적중!'],
      [55, '★마카체프 테이크다운 매트 착지!'],
      [90, '매트 사이드컨트롤 장악'],
      [112, '반대편 하프 패스 (뒷머리 턴)'],
      [136, '★★다게스탄 암트라이앵글 초크 완전 잠금!!'],
      [150, '토푸리아 2연속 탭아웃 피니시'],
    ],
    afterimage: { windows: [[108, 118], [133, 140]], trails: [[3, '#334155', .22], [1, '#eab308', .40], [1, '#f8fafc', .34]], both: true },
    slamFrames: [55],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// TM6. duel-top-mak-kick-catch-trip-gnp (146F)
//      100% CENTERED in Octagon (+48px ground camera shift -> ZERO left-edge cropping!),
//      ZERO spine-elbow spike on F70, AND landed heavy GnP strikes on F98, F118, F136!
// ═════════════════════════════════════════════════════════════════════════════
function duelTM6TripAndGnp(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const mirroredLooks = [looks[1], looks[0]];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

  // Shift entire Act 2 ground finish +46px RIGHT so Topuria's head sits DEAD CENTER (~x=118..132, ZERO left cropping!)
  const CENTER_SHIFT_X = 46;
  const ACT1_BASE_SHIFT = 16;

  const gRefRaw = mirrorGrappleResult(R.sampleGrapple(data, mirroredLooks, CANON_RIDE_POUND_TM, 14, beat, { response: 'yield' }));
  const gRefA = shiftPose(gRefRaw.a, ACT1_BASE_SHIFT, 0);
  const gRefB = shiftPose(gRefRaw.b, ACT1_BASE_SHIFT, 0);
  const targetAx = gRefA.hip[0], targetBx = gRefB.hip[0];
  const targetAF0 = gRefA.soles[0](4, 2.3)[0], targetAF1 = gRefA.soles[1](4, 2.3)[0];
  const targetBF0 = gRefB.soles[0](4, 2.3)[0], targetBF1 = gRefB.soles[1](4, 2.3)[0];

  function sampleAct1(fr) {
    const jW = pulse(fr, 8, 18, 26);
    const bdW = pulse(fr, 23, 32, 41);
    const stepT = whipEase(phase(fr, 4, 16));
    const ax = lerp(a0.hip[0], targetAx, stepT);
    const bx = lerp(b0.hip[0], targetBx, stepT);

    const a = rigBody(a0, [ax, a0.hip[1] + (8.5 * bdW) * aLeg], 8 * jW + 13 * bdW, {
      pelvisDelta: 8 * jW + 11 * bdW,
    });
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, footSegs(af0, targetAF0, 4, 15, 3.8), fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, footSegs(af1, targetAF1, 6, 17, 3.8), fr, R), R);

    const bH1 = hitRecoil(fr, 18, 21, 27, R, 0.78);
    const bH2 = hitRecoil(fr, 32, 35, 42, R, 0.84);
    const b = rigBody(b0, [bx, b0.hip[1] + (5.0 * bH2) * bLeg], -10 * bH1 + 14 * bH2, { headDelta: -14 * bH1 + 10 * bH2 });
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, footSegs(bf0, targetBF0, 4, 15, 3.8), fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, footSegs(bf1, targetBF1, 6, 17, 3.8), fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    if (fr >= 8 && fr <= 26) {
      const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], 4.5, 4.0), [b.head[0] - 0.8, b.head[1] + 2.0], fr, 8, 13, 18, 21, 26, R);
      applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], 6, 13), fr, 8, 13, 21, 26, R), { drive: w1.drive }, R);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, jW), mix(ag.g0P, ag.tuck0P, jW), R);
    } else if (fr >= 23 && fr <= 41) {
      const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -3.5, 15.5), [b.hip[0] - 2.0, b.hip[1] - 9.0], fr, 23, 27, 32, 35, 41, R, 2.5, 6.0);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 3, 21), fr, 23, 27, 35, 41, R), { drive: w0.drive }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }
    setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
    setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    a.expression = fr >= 8 ? 'fierce' : 0; a.roar = 0; a.hurt = 0;
    b.hurt = (fr >= 18 && fr <= 22) || (fr >= 32 && fr <= 38) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : 'fierce'; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  if (f <= 39) {
    const { a, b } = sampleAct1(f);
    const point = f <= 26 ? a.fists[1].slice() : a.fists[0].slice();
    const isHit = f === 18 || f === 32;
    const impactFrame = isHit ? { phase: 0, ink: '#14080a', accent: '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.14 } : null;
    const defenderFlash = isHit ? 0.42 : 0;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter: f >= 33 && f <= 35 ? (f % 2 ? 1.8 : -1.5) : 0, defenderSquash: f === 32 ? { sx: 1.10, sy: 0.90 } : null, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Act 2 (F40..145): Mirrored canonical `ride-pound` (`gf = f - 26`, 14..100 held on ground top control -> ZERO premature standup!)
  const gfRaw = f - 26;
  const gf = gfRaw <= 96 ? gfRaw : 96; // Lock clean grounded GnP base from F122..145 for final landed GnP smash@136!
  const gRaw = R.sampleGrapple(data, mirroredLooks, CANON_RIDE_POUND_TM, gf, beat, { response: 'yield' });
  let { a, b, order, layers, point } = mirrorGrappleResult(gRaw);

  // Smooth horizontal camera-centering shift (`+16` -> `+46`) across the trip & landing (F40..66) -> BOTH heads stay DEAD CENTER!
  const camX = lerp(ACT1_BASE_SHIFT, CENTER_SHIFT_X, ease(phase(f, 42, 64)));
  a = shiftPose(a, camX, 0);
  b = shiftPose(b, camX, 0);
  point = [point[0] + camX, point[1]];

  if (f <= 48) {
    const act1 = sampleAct1(f);
    const tb = ease(phase(f, 40, 48));
    a = R.blendPosesClean(act1.a, a, tb, a0);
    b = R.blendPosesClean(act1.b, b, tb, b0);
  }
  // Clean staggered lifts on clinch/trip steps (0% moonwalk!)
  if (f >= 40 && f <= 50) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(f, 40, 50)));
  if (f >= 49 && f <= 66) addCleanStepLift(b, 0, 3.8 * Math.sin(Math.PI * phase(f, 49, 66)));
  if (f >= 45 && f <= 57) addCleanStepLift(b, 1, 3.6 * Math.sin(Math.PI * phase(f, 45, 57)));
  if (f >= 42 && f <= 54) addCleanStepLift(a, 0, 3.4 * Math.sin(Math.PI * phase(f, 42, 54)));
  if (f >= 46 && f <= 58) addCleanStepLift(a, 1, 3.4 * Math.sin(Math.PI * phase(f, 46, 58)));

  // FIX F70 MYSTERY BACK SPIKE: keep Topuria's (a) legs resting low on the mat during Makhachev's side-pass (F60..80) so Topuria's foot never pokes up behind Makhachev's spine!
  if (f >= 60 && f <= 80) {
    const legT = pulse(f, 60, 70, 80);
    for (let j = 0; j < 2; j++) {
      if (a.feet[j][1] < BUILD_MAT_Y - 9.0) {
        const drop = (BUILD_MAT_Y - 5.5 - a.feet[j][1]) * legT;
        const origSole = a.soles[j];
        a.soles[j] = (u, v) => { const pt = origSole(u, v); return [pt[0], pt[1] + drop]; };
        a.feet[j] = [a.feet[j][0], a.feet[j][1] + drop];
        a.ankles[j] = [a.ankles[j][0], a.ankles[j][1] + drop];
        a.knees[j] = [a.knees[j][0], Math.min(BUILD_MAT_Y - 6.0, a.knees[j][1] + drop * 0.65)];
      }
    }
  }

  // FIX F118 & F136 UNLANDED GNP: drive Makhachev's foreground fist (j=0) CLEARLY DOWN onto Topuria's head at F118 and F136!
  if (f >= 112) {
    const sh0 = b.shoulders[0];
    const headTarg = [a.head[0] + 2.5, a.head[1] - 1.5];
    const windPt = [sh0[0] + 2.0, sh0[1] - 6.0];
    const windPole = [sh0[0] + 11.0, sh0[1] + 8.0];
    const smashPole = [sh0[0] - 2.0, sh0[1] + 13.0];

    let armPt, armPole, drive = 0;
    if (f <= 118) {
      const t = whipEase(phase(f, 112, 118));
      armPt = mix(b.hands[0], headTarg, t);
      armPole = mix(b.elbows[0], smashPole, t);
      drive = t;
    } else if (f <= 129) {
      const t = ease(phase(f, 118, 129));
      armPt = mix(headTarg, windPt, t);
      armPole = mix(smashPole, windPole, t);
    } else if (f <= 136) {
      const t = whipEase(phase(f, 129, 136));
      armPt = mix(windPt, headTarg, t);
      armPole = mix(windPole, smashPole, t);
      drive = t;
    } else {
      armPt = headTarg;
      armPole = smashPole;
      drive = 0.65;
    }
    setArmAnatomical(b, b0, 0, armPt, armPole, R);
    b.frontArm = 0;
    b.handDrive = [drive, 0];
    if (f === 118 || f === 119 || f === 136 || f === 137) {
      b.impactGlove = { hand: 0, length: (f === 118 || f === 136) ? 1.32 : 1.15, width: (f === 118 || f === 136) ? 1.20 : 1.08 };
    }
    // Topuria head recoil on F118 & F136 GnP smashes!
    const r1 = pulse(f, 118, 120, 125);
    const r2 = f >= 136 ? Math.min(1, phase(f, 135, 138)) : 0;
    if (r1 > 0.02 || r2 > 0.02) {
      const rr = Math.max(r1, r2);
      a.head = [a.head[0] - 2.4 * rr, a.head[1] + 2.0 * rr];
      a.chin = [a.chin[0] - 2.4 * rr, a.chin[1] + 2.0 * rr];
    }
  }

  b.expression = 'fierce';
  b.roar = ((f >= 58 && f <= 64) || (f >= 115 && f <= 120) || (f >= 133 && f <= 139)) ? 1 : 0; // 20F / 146F = 13.7%
  const inHit = (f >= 60 && f <= 68) || (f >= 98 && f <= 104) || (f >= 118 && f <= 125) || f >= 136;
  a.hurt = inHit ? 1 : 0;
  a.expression = f >= 138 ? 'unconscious' : (inHit ? 'hurt' : 'fierce');
  a.roar = 0;

  const impactPt = f >= 112 ? b.fists[0].slice() : (f === 60 || f === 61) ? [a.hip[0], BUILD_MAT_Y - 8] : point;
  const isImpact = f === 60 || f === 61 || f === 98 || f === 118 || f === 119 || f === 136 || f === 137;
  const impactFrame = isImpact ? { phase: (f === 61 || f === 119 || f === 137) ? 1 : 0, ink: '#0f172a', accent: '#eab308', rim: '#ffffff', cx: impactPt[0], cy: impactPt[1], rot: 0.14 } : null;
  const defenderFlash = (f === 60 || f === 118 || f === 136) ? 0.48 : f === 98 ? 0.42 : (f === 61 || f === 119 || f === 137) ? 0.22 : 0;
  const hitstopJitter = ((f >= 61 && f <= 64) || (f >= 99 && f <= 101) || (f >= 119 && f <= 122) || (f >= 137 && f <= 140)) ? (f % 2 ? 2.4 : -2.0) : 0;
  const defenderSquash = (f === 60 || f === 118 || f === 136) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point: impactPt, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// TM7. duel-top-mak-shot-guillotine-darce-trap (138F)
//      EXPOSED-FACE High-Elbow Guillotine/D'Arce Crank (`F52..108`) with genuine 3-stage progression
//      + Visible Makhachev Double-Tap (`F92..106`) + CLEAN Custom Release (`F112..137`, ZERO deformed F130!)
//      + ZERO white strike-flash on choke hero!
// ═════════════════════════════════════════════════════════════════════════════
function duelTM7ShotGuillotineTrap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

  // Start canonical `guillotine` directly at `gf = 22` (`clinch`, ALREADY bent low!) at `f = 42` -> ZERO upright pop-up ping-pong at F46!
  const gRef = R.sampleGrapple(data, looks, CANON_GUILLOTINE_TM, 22, beat, { response: 'yield' });
  const targetAx = gRef.poses[0].hip[0], targetBx = gRef.poses[1].hip[0];
  const targetAF0 = gRef.poses[0].soles[0](4, 2.3)[0], targetAF1 = gRef.poses[0].soles[1](4, 2.3)[0];
  const targetBF0 = gRef.poses[1].soles[0](4, 2.3)[0], targetBF1 = gRef.poses[1].soles[1](4, 2.3)[0];
  const jabBx = Math.min(targetBx + 10, a0.hip[0] + 50 * bLeg);
  const jabBF0 = bf0 + (jabBx - b0.hip[0]), jabBF1 = bf1 + (jabBx - b0.hip[0]);

  function sampleAct1(fr) {
    const bJW = pulse(fr, 8, 18, 26);
    const bSh = ease(phase(fr, 24, 38)); // Monotonic low dive STRAIGHT into front-headlock (NEVER stands back up!)
    const aH1 = hitRecoil(fr, 18, 21, 27, R, 0.78);
    const aSp = ease(phase(fr, 29, 41));

    const aStepT = whipEase(phase(fr, 24, 38));
    const ax = lerp(a0.hip[0], targetAx, aStepT);
    const bx = fr <= 24
      ? lerp(b0.hip[0], jabBx, whipEase(phase(fr, 4, 15)))
      : lerp(jabBx, targetBx, whipEase(phase(fr, 24, 38)));

    const a = rigBody(a0, [ax, a0.hip[1] + (5.5 * aSp) * aLeg], -10 * aH1 + 16 * aSp, { headDelta: -12 * aH1 });
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, footSegs(af0, targetAF0, 24, 37, 3.8), fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, footSegs(af1, targetAF1, 26, 39, 3.8), fr, R), R);

    const b = rigBody(b0, [bx, b0.hip[1] + (14.5 * bSh) * bLeg], 8 * bJW + 40 * bSh);
    const bSegs0 = [...footSegs(bf0, jabBF0, 4, 15, 3.8), ...footSegs(jabBF0, targetBF0, 24, 37, 3.8)];
    const bSegs1 = [...footSegs(bf1, jabBF1, 6, 17, 3.8), ...footSegs(jabBF1, targetBF1, 26, 39, 3.8)];
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, bSegs0, fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, bSegs1, fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    if (aSp > 0.04) {
      setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(b.head, -4, 4), aSp), plus(a.shoulders[0], -2, 14), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(b.shoulders[0], -4, 4), aSp), plus(a.shoulders[1], 4, 14), R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }
    if (fr >= 8 && fr <= 26) {
      const w1 = strikeWrist(bg.g1W, plus(b.shoulders[1], -4.5, 4.0), [a.head[0] + 0.8, a.head[1] + 2.0], fr, 8, 13, 18, 21, 26, R);
      applySigPunch(b, b0, 1, w1.pt, strikePole(bg.g1P, plus(b.shoulders[1], -6, 13), fr, 8, 13, 21, 26, R), { drive: w1.drive }, R);
      setArmAnatomical(b, b0, 0, mix(bg.g0W, bg.tuck0W, bJW), mix(bg.g0P, bg.tuck0P, bJW), R);
    } else if (bSh > 0.04) {
      setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(a.hip, 6, 8), bSh), plus(b.shoulders[0], 4, 14), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(a.hip, 2, 10), bSh), plus(b.shoulders[1], 4, 14), R);
    } else {
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    }
    a.hurt = (fr >= 18 && fr <= 22) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 26 ? 'fierce' : 0); a.roar = 0;
    b.hurt = 0; b.expression = fr >= 8 ? 'fierce' : 0; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  function sampleChokePose(fr) {
    // Seamless entry directly into `gf = 22..74` (ALREADY clinched low -> 0 upright pop-up!)
    const gf = Math.min(74, fr - 20);
    const g = R.sampleGrapple(data, looks, CANON_GUILLOTINE_TM, gf, beat, { response: 'yield' });
    let [a, b] = g.poses;
    if (fr <= 50) {
      const act1 = sampleAct1(fr);
      const tb = ease(phase(fr, 42, 50));
      a = R.blendPosesClean(act1.a, a, tb, a0);
      b = R.blendPosesClean(act1.b, b, tb, b0);
    }
    if (fr >= 42 && fr <= 52) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(fr, 42, 52)));
    if (fr >= 45 && fr <= 55) addCleanStepLift(b, 1, 3.6 * Math.sin(Math.PI * phase(fr, 45, 55)));

    // DYNAMIC 3-STAGE HIGH-ELBOW GUILLOTINE + LIVE LOWER-BODY STRUGGLE + EXPOSED FACE (`F46..108`)!
    if (fr >= 46) {
      const lockIn = ease(phase(fr, 46, 62));
      const crankUp = ease(phase(fr, 58, 84));
      const sinkDeep = ease(phase(fr, 78, 104));
      const tapPhase = phase(fr, 86, 108);

      // 1) Topuria drives hips forward & leans back progressively (`F58..104`) with live hip/knee micro-drive!
      const pullBackX = -5.5 * crankUp - 2.5 * sinkDeep;
      const pullUpY = -3.0 * crankUp + 2.0 * sinkDeep;
      a.lean = (a.lean || 0) - 11.0 * crankUp - 4.0 * sinkDeep;
      a.hip = [a.hip[0] + 2.5 * crankUp - 2.0 * sinkDeep, a.hip[1] + 3.0 * sinkDeep];
      a.head = [a.head[0] + pullBackX, a.head[1] + pullUpY];
      a.chin = [a.chin[0] + pullBackX, a.chin[1] + pullUpY];
      a.shoulders = a.shoulders.map(pt => [pt[0] + pullBackX * 0.65, pt[1] + pullUpY * 0.5]);
      a.knees[0] = [a.knees[0][0] + 2.5 * crankUp, Math.min(BUILD_MAT_Y - 8, a.knees[0][1] + 2.5 * sinkDeep)];

      // 2) EXPOSE MAKHACHEV'S TRAPPED FACE CLEANLY + PROGRESSIVE KNEE BUCKLE (`F58..104`)!
      const expX = 9.5 * lockIn;
      const expY = -2.5 * lockIn + 4.5 * crankUp + 4.0 * sinkDeep;
      b.head = [b.head[0] + expX, b.head[1] + expY];
      b.chin = [b.chin[0] + expX, b.chin[1] + expY];
      b.hip = [b.hip[0] + 4.0 * lockIn + 3.0 * sinkDeep, b.hip[1] + 6.0 * crankUp + 6.0 * sinkDeep];
      b.knees = b.knees.map((k, idx) => [k[0] + 3.5 * lockIn, Math.min(BUILD_MAT_Y - 4.0, k[1] + (idx === 0 ? 8.0 : 5.5) * crankUp + 5.0 * sinkDeep)]);
      b.shoulders = b.shoulders.map(pt => [pt[0] + 6.5 * lockIn + 1.5 * sinkDeep, pt[1] + 3.5 * crankUp + 3.5 * sinkDeep]);

      // 3) Topuria's choking forearm smoothly wraps UNDER Makhachev's chin/neck via `lockIn` (`F46..62`) -> 0px T1 arm snap at F46!
      const neckAnchor = [b.chin[0] - 4.5, b.chin[1] + 4.5];
      R.setArmFlush(a, a0, 0, mix(a.hands[0], neckAnchor, lockIn), mix(a.elbows[0], [a.shoulders[0][0] + 8.0, a.shoulders[0][1] + 9.0 - 4.5 * crankUp], lockIn));
      R.setArmFlush(a, a0, 1, mix(a.hands[1], [neckAnchor[0] - 3.0, neckAnchor[1] + 2.0], lockIn), mix(a.elbows[1], [a.shoulders[1][0] + 4.0, a.shoulders[1][1] + 13.0], lockIn));

      // 4) Makhachev fights Topuria's wrist (`F46..85`), then VISIBLY TAPS Topuria's red shorts TWICE (`F86..108`)!
      const tapOsc = fr >= 86 && fr <= 108 ? Math.sin(tapPhase * Math.PI * 4) : 0;
      const tapHand = fr >= 86
        ? [a.hip[0] + 5.0 + 4.5 * Math.max(0, tapOsc), a.hip[1] - 1.0 - 5.5 * Math.max(0, tapOsc)]
        : [neckAnchor[0] + 2.0, neckAnchor[1] + 6.0];
      R.setArmFlush(b, b0, 0, tapHand, [b.shoulders[0][0] + 5.0, b.shoulders[0][1] + 14.0]);
      R.setArmFlush(b, b0, 1, [a.hip[0] + 8.0, a.hip[1] + 6.0], [b.shoulders[1][0] + 4.0, b.shoulders[1][1] + 15.0]);
    }
    return { g, a, b };
  }

  if (f <= 41) {
    const { a, b } = sampleAct1(f);
    const point = f <= 26 ? b.fists[1].slice() : b.shoulders[0].slice();
    const isHit = f === 18;
    const impactFrame = isHit ? { phase: 0, ink: '#0f172a', accent: '#eab308', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 } : null;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter: 0, defenderSquash: null, defenderFlash: isHit ? 0.42 : 0, defenderFlashColor: '#ffffff', hitVictim: 0, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  let a, b, gLayers, gOrder;
  if (f <= 108) {
    const res = sampleChokePose(f);
    a = res.a; b = res.b;
    gOrder = [0, 1];
    gLayers = [[0, 63], [1, 63]];
  } else {
    // CLEAN POST-TAP RELEASE (`F109..137`): Topuria releases & steps back victorious while Makhachev stays crouched/shaken catching his breath (NO magic neutral teleport!)
    const peak = sampleChokePose(108);
    const relT = ease(phase(f, 108, 128));
    const ax = lerp(peak.a.hip[0], a0.hip[0] - 8, relT);
    const bx = lerp(peak.b.hip[0], b0.hip[0] + 2, relT);

    const aClean = rigBody(a0, [ax, a0.hip[1]], -4 * relT);
    applyFlatStepLeg(aClean, a0, 0, dashFoot(peak.a.soles[0](4, 2.3)[0], footSegs(peak.a.soles[0](4, 2.3)[0], af0 - 8, 110, 125, 3.8), f, R), R);
    applyFlatStepLeg(aClean, a0, 1, dashFoot(peak.a.soles[1](4, 2.3)[0], footSegs(peak.a.soles[1](4, 2.3)[0], af1 - 8, 113, 128, 3.8), f, R), R);
    const ag = guardArmsFor(aClean, plus);
    setArmAnatomical(aClean, a0, 0, mix(ag.g0W, plus(aClean.shoulders[0], 2, 13), relT), ag.g0P, R);
    setArmAnatomical(aClean, a0, 1, mix(ag.g1W, plus(aClean.shoulders[1], 10, 11), relT), ag.g1P, R);

    // Makhachev stays deeply hunched & clutching his neck/ribs recovering from the tapout!
    const bClean = rigBody(b0, [bx, b0.hip[1] + 10.5 * bLeg], 22);
    applyFlatStepLeg(bClean, b0, 0, dashFoot(peak.b.soles[0](4, 2.3)[0], footSegs(peak.b.soles[0](4, 2.3)[0], bf0 + 2, 111, 126, 3.8), f, R), R);
    applyFlatStepLeg(bClean, b0, 1, dashFoot(peak.b.soles[1](4, 2.3)[0], footSegs(peak.b.soles[1](4, 2.3)[0], bf1 + 2, 114, 129, 3.8), f, R), R);
    const bg = guardArmsFor(bClean, plus);
    setArmAnatomical(bClean, b0, 0, plus(bClean.shoulders[0], -6, 12), bg.g0P, R);
    setArmAnatomical(bClean, b0, 1, plus(bClean.shoulders[1], -10, 11), bg.g1P, R);

    if (f <= 120) {
      const tb = ease(phase(f, 108, 120));
      a = R.blendPosesClean(peak.a, aClean, tb, a0);
      b = R.blendPosesClean(peak.b, bClean, tb, b0);
    } else {
      a = aClean; b = bClean;
    }
    enforcePairElbows(a, a0, b, b0, R);
    gOrder = [1, 0];
    gLayers = [[1, 63], [0, 63]];
  }

  a.expression = f <= 124 ? 'fierce' : 0;
  a.roar = (f >= 64 && f <= 80) ? 1 : 0; // 17F / 138F = 12.3%
  const inChoke = f >= 44 && f <= 130;
  b.hurt = inChoke ? 1 : 0;
  b.expression = (f >= 88 && f <= 108) ? 'unconscious' : (inChoke ? 'hurt' : 0);
  b.roar = 0;

  // Submission tension vignette at choke peak (`F68` — moody crimson compression glow without harsh punch-starburst clash!)
  const point = [b.chin[0] - 3, b.chin[1] + 2];
  const isChokePeak = f === 68 || f === 69;
  const impactFrame = isChokePeak ? { phase: f - 68, ink: '#14080a', accent: '#f87171', rim: '#cbd5e1', glow: 'rgba(239,68,68,0.22)', glow2: 'rgba(252,165,165,0.08)', cx: point[0], cy: point[1], rot: -0.14 } : null;
  const defenderFlash = f === 68 ? 0.20 : f === 69 ? 0.10 : 0;
  const hitstopJitter = f >= 68 && f <= 76 ? (f % 2 ? 1.6 : -1.4) : 0;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash: null, defenderFlash, defenderFlashColor: '#fca5a5', hitVictim: 1, response, order: gOrder, layers: gLayers };
}

// ═════════════════════════════════════════════════════════════════════════════
// TM8. duel-top-mak-sambo-suplex-armtri (150F)
//      100% CENTERED (+52px Act 2 framing -> ZERO left-edge head clip on F114 slam AND 0% moonwalk!)
//      100% DISTINCT FROM TM6 ON EVERY SINGLE FRAME:
//        Act 1 (F0..39): Deep crouching Shovel Uppercut@20 -> Makhachev ducks under into waist bodylock!
//        Act 2 (F40..106): Sky-Bridge High-Altitude Overhead Lift & Rotational Throw (Hero F94 aerial apex!)
//        Act 3 (F107..149): Slam-Release Mat Crash@114 (Topuria bounces & stays stunned supine clutching ribs)
//                           WHILE Makhachev stays TOWERING & UPRIGHT standing over downed Topuria (0% clone of TM6 F60/F98!)
// ═════════════════════════════════════════════════════════════════════════════
function duelTM8SamboSuplex(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const mirroredLooks = [looks[1], looks[0]];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

  // Constant +52px horizontal centering shift for Act 2 -> Topuria's head stays 16px+ inside left edge on F114 slam with 0px planted foot slide!
  const CENTER_SHIFT_X = 52;
  const gRefRaw = mirrorGrappleResult(R.sampleGrapple(data, mirroredLooks, CANON_SKY_BRIDGE_TM, 20, beat, { response: 'yield' }));
  const gRefA = shiftPose(gRefRaw.a, CENTER_SHIFT_X, 0);
  const gRefB = shiftPose(gRefRaw.b, CENTER_SHIFT_X, 0);
  const targetAx = gRefA.hip[0], targetBx = gRefB.hip[0];
  const targetAF0 = gRefA.soles[0](4, 2.3)[0], targetAF1 = gRefA.soles[1](4, 2.3)[0];
  const targetBF0 = gRefB.soles[0](4, 2.3)[0], targetBF1 = gRefB.soles[1](4, 2.3)[0];

  const pocketAx = Math.max(targetAx, targetBx - 44 * aLeg);
  const pocketShift = pocketAx - targetAx;

  function sampleAct1(fr) {
    const crouchCoil = pulse(fr, 6, 13, 20);
    const upW = pulse(fr, 9, 20, 31);
    const stepT = ease(phase(fr, 1, 17));
    const backToRef = ease(phase(fr, 26, 39));
    const ax = lerp(a0.hip[0], pocketAx, stepT) - pocketShift * backToRef;
    const bx = lerp(b0.hip[0], targetBx, stepT);

    const aSegs0 = [...footSegs(af0, targetAF0 + pocketShift, 1, 16, 4.0), ...footSegs(targetAF0 + pocketShift, targetAF0, 26, 38, 3.6)];
    const aSegs1 = [...footSegs(af1, targetAF1 + pocketShift, 3, 18, 4.0), ...footSegs(targetAF1 + pocketShift, targetAF1, 28, 39, 3.6)];

    // Deep crouching shovel-uppercut coil (`aSink = +10.5` at F13 rising sharply at F20 -> 100% distinct from TM6's upright jab!)
    const a = rigBody(a0, [ax, a0.hip[1] + (10.5 * crouchCoil - 2.0 * upW) * aLeg], 14 * crouchCoil - 6 * upW);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, aSegs0, fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, aSegs1, fr, R), R);

    const bH = hitRecoil(fr, 20, 24, 32, R, 0.84);
    const bDuck = phase(fr, 30, 40);
    const b = rigBody(b0, [bx, b0.hip[1] + (6.5 * bDuck) * bLeg], -18 * bH + 14 * bDuck, { headDelta: -26 * bH });
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, footSegs(bf0, targetBF0, 1, 16, 3.8), fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, footSegs(bf1, targetBF1, 3, 18, 3.8), fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    if (fr >= 9 && fr <= 31) {
      const w0 = strikeWrist(ag.g0W, plus(a.shoulders[0], -2.0, 17.5), [b.head[0] - 0.5, b.head[1] + 4.5], fr, 9, 14, 20, 24, 31, R, 3.0, 8.0);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 3, 21.5), fr, 9, 14, 24, 31, R), { drive: w0.drive, gloveLen: (fr === 20 || fr === 21) ? 1.28 : 1.0 }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }
    setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
    setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    a.expression = fr >= 9 ? 'fierce' : 0; a.roar = (fr >= 18 && fr <= 23) ? 1 : 0; a.hurt = 0;
    b.hurt = (fr >= 20 && fr <= 26) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : 'fierce'; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  function sampleBridgeFrame(fr) {
    const gf = Math.min(94, fr - 20);
    const gRaw = R.sampleGrapple(data, mirroredLooks, CANON_SKY_BRIDGE_TM, gf, beat, { response: 'yield' });
    let { a, b, order, layers, point } = mirrorGrappleResult(gRaw);
    a = shiftPose(a, CENTER_SHIFT_X, 0);
    b = shiftPose(b, CENTER_SHIFT_X, 0);
    point = [point[0] + CENTER_SHIFT_X, point[1]];
    if (fr <= 48) {
      const act1 = sampleAct1(fr);
      const tb = ease(phase(fr, 40, 48));
      a = R.blendPosesClean(act1.a, a, tb, a0);
      b = R.blendPosesClean(act1.b, b, tb, b0);
    }
    const peakDrop = 4.5 * pulse(gf, 66, 76, 86);
    if (peakDrop > 0.05) a = shiftPose(a, 0, peakDrop);
    if (gf >= 20 && gf <= 28) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(gf, 20, 28)));
    if (gf >= 22 && gf <= 30) addCleanStepLift(b, 1, 3.4 * Math.sin(Math.PI * phase(gf, 22, 30)));
    if (gf >= 20 && gf <= 28) addCleanStepLift(a, 0, 3.4 * Math.sin(Math.PI * phase(gf, 20, 28)));
    return { a, b, order, layers, point, gf };
  }

  if (f <= 39) {
    const { a, b } = sampleAct1(f);
    const point = a.fists[0].slice();
    const isHit = f === 20 || f === 21;
    const impactFrame = isHit ? { phase: f - 20, ink: '#14080a', accent: '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 } : null;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter: f >= 21 && f <= 24 ? (f % 2 ? 2.0 : -1.7) : 0, defenderSquash: f === 20 ? { sx: 1.10, sy: 0.90 } : null, defenderFlash: f === 20 ? 0.44 : f === 21 ? 0.22 : 0, defenderFlashColor: '#ffffff', hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  let a, b, order, layers, point;
  const gf = f - 20;
  if (f <= 106) {
    // Act 2 (F40..106): High-Altitude Combat Sambo Sky-Bridge Lift & Rotational Throw (0 flips, clean drop shadows!)
    ({ a, b, order, layers, point } = sampleBridgeFrame(f));
  } else {
    // Act 3 (F107..149): UNIQUE SLAM-RELEASE & TOWERING UPRIGHT COMBAT SAMBO DOMINANCE (ZERO clone of TM6 F60/F98!)
    // Topuria (a) crashes to the mat at F114, bounces gently, and stays supine hurt gripping ribs (head 16px+ inside left edge!).
    // Makhachev (b) branches smoothly from upright F106 throw drive into a TALL, TOWERING UPRIGHT throw-release & stand-over posture!
    const f106 = sampleBridgeFrame(106);
    const aLand = sampleBridgeFrame(Math.min(114, f));
    a = aLand.a;
    // Small elastic rebound bounce on F115..121 + stunned defensive guard on mat (F121..149)
    const bounce = f >= 115 && f <= 122 ? -3.0 * Math.sin(Math.PI * phase(f, 115, 122)) : 0;
    if (Math.abs(bounce) > 0.05) a = shiftPose(a, 0, bounce);
    if (f >= 114) {
      const restT = ease(phase(f, 114, 132));
      // Drop BOTH of Topuria's slammed legs cleanly onto the mat under gravity (ZERO anti-gravity floating leg at F140!)
      const targetFeetX = [a.hip[0] + 22 * aLeg, a.hip[0] + 35 * aLeg];
      const targetKnees = [
        [a.hip[0] + 12 * aLeg, BUILD_MAT_Y - 10.5],
        [a.hip[0] + 21 * aLeg, BUILD_MAT_Y - 6.5],
      ];
      for (let j = 0; j < 2; j++) {
        const curBall = a.soles[j](4, 2.3);
        const dx = (targetFeetX[j] - curBall[0]) * restT;
        const dy = (BUILD_MAT_Y - 1.4 - curBall[1]) * restT;
        const origSole = a.soles[j];
        a.soles[j] = (u, v) => { const pt = origSole(u, v); return [pt[0] + dx, Math.min(BUILD_MAT_Y - 0.3, pt[1] + dy)]; };
        a.feet[j] = a.soles[j](0, 0);
        a.ankles[j] = a.soles[j](-1.45, -4.9);
        a.knees[j] = mix(a.knees[j], targetKnees[j], restT);
      }
      // Bring Topuria's stunned arms across his torso/ribs while grounded supine — conscious dazed mat defense!
      R.setArmFlush(a, a0, 0, mix(a.hands[0], [a.hip[0] - 8, BUILD_MAT_Y - 11], restT), mix(a.elbows[0], [a.shoulders[0][0] + 2, BUILD_MAT_Y - 6], restT));
      R.setArmFlush(a, a0, 1, mix(a.hands[1], [a.head[0] + 10, BUILD_MAT_Y - 12], restT), mix(a.elbows[1], [a.shoulders[1][0] - 4, BUILD_MAT_Y - 8], restT));
    }

    // Makhachev stays HIGH & TOWERING (standing/stalking upright over slammed Topuria, NEVER lying flat horizontal like TM6!)
    const relT = ease(phase(f, 106, 116));
    const standT = ease(phase(f, 116, 138));
    const bStartX = f106.b.hip[0];
    const bMidX = Math.min(242, bStartX + 12);
    const bEndX = Math.min(248, bStartX + 18);
    const bx = f <= 116 ? lerp(bStartX, bMidX, relT) : lerp(bMidX, bEndX, standT);
    const bSink = (7.5 * (1 - standT) + 1.0 * standT) * bLeg;
    const bLean = lerp(22, 6, standT);
    const bStartF0 = f106.b.soles[0](4, 2.3)[0], bStartF1 = f106.b.soles[1](4, 2.3)[0];
    const bGoalF0 = bx - 11 * bLeg, bGoalF1 = bx + 13 * bLeg;

    const bTall = rigBody(b0, [bx, b0.hip[1] + bSink], bLean, { headDelta: 12 * (1 - standT) + 8 * standT });
    applyFlatStepLeg(bTall, b0, 0, dashFoot(bStartF0, footSegs(bStartF0, bGoalF0, 108, 122, 3.6), f, R), R);
    applyFlatStepLeg(bTall, b0, 1, dashFoot(bStartF1, footSegs(bStartF1, bGoalF1, 112, 126, 3.6), f, R), R);
    const bg = guardArmsFor(bTall, plus);
    // Throw-release follow-through hands driving downward at F114, then poised towering Sambo guard over downed opponent!
    const releaseDown0 = plus(bTall.shoulders[0], -16, 14);
    const releaseDown1 = plus(bTall.shoulders[1], -20, 12);
    const poised0 = plus(bTall.shoulders[0], -8, 9);
    const poised1 = plus(bTall.shoulders[1], -15, 7);
    setArmAnatomical(bTall, b0, 0, mix(releaseDown0, poised0, standT), plus(bTall.shoulders[0], 3, 15), R);
    setArmAnatomical(bTall, b0, 1, mix(releaseDown1, poised1, standT), plus(bTall.shoulders[1], 1, 14), R);

    if (f <= 114) {
      b = R.blendPosesClean(f106.b, bTall, ease(phase(f, 106, 114)), b0);
    } else {
      b = bTall;
    }
    enforcePairElbows(a, a0, b, b0, R, true, false);
    order = [0, 1];
    layers = [[0, 63], [1, 63]];
    point = [a.hip[0], BUILD_MAT_Y - 10];
  }

  // Expressions (Anti-Manic: roar strictly on Sky-Bridge Lift Apex & Slam, 19F / 150F = 12.7%)
  b.expression = 'fierce';
  b.roar = ((gf >= 71 && gf <= 81) || (gf >= 92 && gf <= 99)) ? 1 : 0;
  const inThrow = gf >= 46;
  a.hurt = inThrow ? 1 : 0;
  a.expression = inThrow ? 'hurt' : 'fierce';
  a.roar = 0;

  // Crisp golden kinetic apex frame at F94 (ZERO white strike hit-flash on non-impact aerial lift!) + mat slam impact at F114!
  const isApex = f === 94 || f === 95;
  const isSlam = f === 114 || f === 115;
  const slamPt = isApex ? [a.hip[0] + 6, a.hip[1] + 4] : f >= 110 ? [a.hip[0] + 6, Math.min(BUILD_MAT_Y - 12, a.hip[1] + 2)] : point;
  const impactFrame = isApex
    ? { phase: f - 94, ink: '#0b1220', accent: '#eab308', rim: '#ffffff', glow: 'rgba(234,179,8,0.18)', glow2: 'rgba(255,255,255,0.06)', cx: slamPt[0], cy: slamPt[1], rot: -0.18 }
    : isSlam
      ? { phase: f - 114, ink: '#0f172a', accent: f === 114 ? '#eab308' : '#f8fafc', rim: '#ffffff', cx: slamPt[0], cy: slamPt[1], rot: 0.0 }
      : null;
  const defenderFlash = f === 114 ? 0.42 : f === 115 ? 0.20 : 0;
  const hitstopJitter = f >= 115 && f <= 119 ? (f % 2 ? 2.6 : -2.2) : 0;
  const defenderSquash = f === 114 ? { sx: 1.14, sy: 0.86 } : null;
  const finalLayers = (isSlam || isApex) ? [[0, 63], [1, 63]] : layers;
  return { poses: [a, b], point: slamPt, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0, response, order, layers: finalLayers };
}

// ═════════════════════════════════════════════════════════════════════════════
// TM9. duel-top-mak-greco-bodylock-slam-gnp (166F)
//      100% CENTERED Carry & Slam (-46px smooth camera tracking -> BOTH heads dead center, ZERO right-edge cropping!)
//      + Alternating LEFT GnP@123 & Postured-Up RIGHT Finishing GnP KO@152 + Clean Separated Mount Legs!
// ═════════════════════════════════════════════════════════════════════════════
function duelTM9GrecoSlamGnp(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, shiftPose, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], 140.4);
  const baseGap = b0.hip[0] - a0.hip[0];
  const kickStepB = Math.max(6, Math.round(baseGap - 52 * bLeg));

  const gRef = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TM, 16, beat, { response: 'yield' });
  const targetAx = gRef.poses[0].hip[0], targetBx = gRef.poses[1].hip[0];
  const targetAF0 = gRef.poses[0].soles[0](4, 2.3)[0], targetAF1 = gRef.poses[0].soles[1](4, 2.3)[0];
  const targetBF0 = gRef.poses[1].soles[0](4, 2.3)[0], targetBF1 = gRef.poses[1].soles[1](4, 2.3)[0];

  function sampleAct1(fr) {
    const aH = hitRecoil(fr, 20, 23, 29, R, 0.78);
    const aDrop = phase(fr, 27, 36);
    const ax = lerp(a0.hip[0], targetAx, ease(aDrop));
    const a = rigBody(a0, [ax, a0.hip[1] + (2.0 * aH + 8.0 * aDrop) * aLeg], 6 * aH + 16 * aDrop);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, footSegs(af0, targetAF0, 26, 36, 3.8), fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, footSegs(af1, targetAF1, 27, 36, 3.8), fr, R), R);

    const kW = pulse(fr, 8, 20, 30);
    const bx = fr <= 26
      ? b0.hip[0] - kickStepB * whipEase(phase(fr, 3, 12))
      : lerp(b0.hip[0] - kickStepB, targetBx, ease(phase(fr, 26, 36)));
    const b = rigBody(b0, [bx, b0.hip[1] + (1.4 * kW) * bLeg], -10 * kW);
    if (fr >= 8 && fr <= 30) {
      placeLeg(b, b0, 0, [bf0 - kickStepB, groundY], 0, true, 18, true);
      applySmoothKickLeg(b, b0, 1, fr, {
        fStart: 8, fChamber: 14, fHit: 20, fHoldEnd: 22, fRetract: 26, fEnd: 30,
        startPt: [bf1 - kickStepB + 4, groundY],
        chamberPt: [b.hip[0] - 12, b.hip[1] + 20],
        targetPt: [a.knees[0][0] + 2.0, a.knees[0][1] + 8.0],
        landPt: [targetBF1, groundY],
        ankleDev: 18, useHeel: false, maxSpan: 1.10,
      }, R);
    } else {
      const bSeg0 = [...footSegs(bf0, bf0 - kickStepB, 3, 12, 3.8), ...footSegs(bf0 - kickStepB, targetBF0, 29, 36, 3.8)];
      const bSeg1 = [...footSegs(bf1, bf1 - kickStepB + 4, 5, 14, 3.8), ...footSegs(bf1 - kickStepB + 4, targetBF1, 29, 36, 3.8)];
      applyFlatStepLeg(b, b0, 0, dashFoot(bf0, bSeg0, fr, R), R);
      applyFlatStepLeg(b, b0, 1, dashFoot(bf1, bSeg1, fr, R), R);
    }

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    setArmAnatomical(a, a0, 0, mix(ag.g0W, plus(a.shoulders[0], 11, 12), aDrop), mix(ag.g0P, plus(a.shoulders[0], 1, 16), aDrop), R);
    setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(a.shoulders[1], 14, 11), aDrop), mix(ag.g1P, plus(a.shoulders[1], 3, 15), aDrop), R);
    setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
    setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    a.hurt = 0; a.expression = fr >= 16 ? 'fierce' : 0; a.roar = 0;
    b.hurt = 0; b.expression = fr >= 8 ? 'fierce' : 0; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  if (f <= 35) {
    const { a, b } = sampleAct1(f);
    const point = b.feet[1].slice();
    const isHit = f === 20;
    const impactFrame = isHit ? { phase: 0, ink: '#0f172a', accent: '#eab308', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter: 0, defenderSquash: null, defenderFlash: isHit ? 0.36 : 0, defenderFlashColor: '#ffffff', hitVictim: 0, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Act 2 (F36..165): Topuria (slot 0) counter-shoots canonical `fault-line` (`gf = f - 20`, 16..145 -> shoot@45, lift@66, slam@93, left-pound@123, right-KO-pound@152)!
  const gf = f - 20;
  let g;
  if (gf <= 80) {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TM, gf, beat, { response: 'yield' });
  } else if (gf < 89) {
    const g80 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TM, 80, beat, { response: 'yield' });
    const g104 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TM, 104, beat, { response: 'yield' });
    const tSettle = ease(phase(gf, 80, 89));
    g = { ...g104, trail: [], poses: [blendToIdle(g80.poses[0], g104.poses[0], tSettle), blendToIdle(g80.poses[1], g104.poses[1], tSettle)] };
  } else {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TM, 104, beat, { response: 'yield' });
  }
  let [a, b] = g.poses;
  if (f <= 44) {
    const act1 = sampleAct1(f);
    const tb = ease(phase(f, 36, 44));
    a = R.blendPosesClean(act1.a, a, tb, a0);
    b = R.blendPosesClean(act1.b, b, tb, b0);
  }

  // SMOOTH CAMERA-CENTERING SHIFT (`-76px` strictly during the airborne slam dive `gf = 65..84` -> 0px moonwalk + 16px+ generous right margin on F93 FX-ON!)
  const camShiftX = -76 * ease(phase(gf, 65, 84));

  const d = a.d || 1;
  if (gf >= 16 && gf <= 30) addCleanStepLift(a, 0, 3.4 * Math.sin(Math.PI * phase(gf, 16, 30)));
  if (gf >= 18 && gf <= 32) addCleanStepLift(a, 1, 3.4 * Math.sin(Math.PI * phase(gf, 18, 32)));
  if (gf >= 16 && gf <= 28) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(gf, 16, 28)));
  if (gf >= 18 && gf <= 30) addCleanStepLift(b, 1, 3.6 * Math.sin(Math.PI * phase(gf, 18, 30)));

  const liftHold = phase(gf, 35, 40) * (1 - phase(gf, 65, 69));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_TM, 40, beat, { response: 'yield' }).poses[0];
    const stepArcLift = (gf >= 35 && gf < 40) ? 3.4 * Math.sin(Math.PI * phase(gf, 35, 40))
      : (gf > 65 && gf <= 69) ? 3.4 * Math.sin(Math.PI * phase(gf, 65, 69)) : 0;
    for (let j = 0; j < 2; j++) {
      const curBall = a.soles[j](4, 2.3), refBall = refA.soles[j](4, 2.3);
      if (curBall[1] < groundY - 0.8 || refBall[1] < groundY - 0.8) {
        const pinX = refBall[0] + d * (j === 0 ? 4 : -4);
        const footY = curBall[1] + (groundY - curBall[1]) * liftHold - stepArcLift;
        applyWalkLeg(a, a0, j, { x: curBall[0] + (pinX - curBall[0]) * liftHold, y: footY, pitch: 0, grounded: stepArcLift < 0.6 && liftHold > 0.45 });
      }
    }
  }
  if (gf >= 65 && gf <= 75) addCleanStepLift(a, 0, 3.8 * Math.sin(Math.PI * phase(gf, 65, 75)));
  if (gf >= 67 && gf <= 77) addCleanStepLift(a, 1, 3.8 * Math.sin(Math.PI * phase(gf, 67, 77)));

  // Apply horizontal centering shift to BOTH fighters!
  if (Math.abs(camShiftX) > 0.05) {
    a = shiftPose(a, camShiftX, 0);
    b = shiftPose(b, camShiftX, 0);
  }

  // CHIN-CLEAR FULL-MOUNT ALTERNATING 2-HIT GNP (`F123` LEFT SMASH -> `F138` HIGH POSTURE-UP -> `F152` RIGHT FINISHING KO!)
  if (gf >= 84) {
    a.headTurn = null; a.chestYaw = null; a.turnAngle = 0;
    // Untangle 4-leg pile: lift Topuria's near mount knee cleanly astride & flex Makhachev's far knee!
    a.knees[0] = [a.knees[0][0] + d * 3.0, Math.min(a.knees[0][1] - 4.5, BUILD_MAT_Y - 12.0)];
    b.knees[1] = [b.knees[1][0], Math.min(b.knees[1][1] - 5.0, BUILD_MAT_Y - 13.0)];

    const rise1 = gf <= 104 ? coilEase(phase(gf, 84, 95)) * (1 - whipEase(phase(gf, 96, 103))) : 0;
    const rise2 = gf > 104 ? coilEase(phase(gf, 106, 121)) * (1 - whipEase(phase(gf, 123, 132))) : 0;
    const mountRise = rise1 * 0.85 + rise2 * 1.15;
    if (mountRise > 0.01) {
      const dUp = 7.2 * mountRise, dBack = -d * 4.5 * mountRise;
      a.lean = (a.lean || 0) - 18.0 * mountRise;
      a.head = [a.head[0] + dBack, a.head[1] - dUp];
      a.chin = [a.chin[0] + dBack, a.chin[1] - dUp];
      a.shoulders = a.shoulders.map(pt => [pt[0] + dBack * 0.65, pt[1] - dUp * 0.55]);
    } else {
      a.head = [a.head[0] - d * 1.0, a.head[1] - 2.6];
      a.chin = [a.chin[0] - d * 1.0, a.chin[1] - 2.6];
    }
    if (gf >= 102 && gf <= 108) {
      const b1 = pulse(gf, 102, 104, 108);
      if (b1 > 0.02) { b.head = [b.head[0] + d * 3.0 * b1, b.head[1] + 2.2 * b1]; b.chin = [b.chin[0] + d * 3.0 * b1, b.chin[1] + 2.2 * b1]; }
    }
    if (gf >= 131) {
      const b2 = Math.min(1, phase(gf, 131, 135));
      b.head = [b.head[0] + d * 4.2 * b2, b.head[1] + 3.0 * b2];
      b.chin = [b.chin[0] + d * 4.2 * b2, b.chin[1] + 3.0 * b2];
      const koArmT = ease(phase(gf, 131, 140));
      const bd = b.d || -d;
      R.setArmFlush(b, b0, 0, mix(b.hands[0].slice(), [b.shoulders[0][0] + bd * 14, Math.min(138.5, b.shoulders[0][1] + 6)], koArmT), plus(b.shoulders[0], bd * 6, 10));
      R.setArmFlush(b, b0, 1, mix(b.hands[1].slice(), [b.shoulders[1][0] + bd * 10, Math.min(138.5, b.shoulders[1][1] + 7)], koArmT), plus(b.shoulders[1], bd * 4, 11));
    }

    const orig0 = a.hands[0].slice(), orig1 = a.hands[1].slice();
    const sh0 = a.shoulders[0], sh1 = a.shoulders[1];
    const smashPt = [b.head[0] - d * 1.5, b.head[1] - 1.5];
    const chestPost = [b.shoulders[0][0] - d * 2.0, Math.min(132, b.shoulders[0][1] - 2.0)];

    // Strike 1 (`gf 84..107`, F123): LEFT HAND (j=1) smashes down while RIGHT HAND (j=0) posts on chest!
    // Strike 2 (`gf 108..145`, F152): RIGHT HAND (j=0) cocks HIGH overhead (F138) and smashes down for KO while LEFT HAND (j=1) posts!
    if (gf <= 107) {
      const windL = [sh1[0] + d * 2.5, sh1[1] - 4.0];
      const windLP = [sh1[0] - d * 10.0, sh1[1] + 10.0];
      const smashLP = [sh1[0] + d * 2.0, sh1[1] + 15.0];
      let lPt, lPole, lDrive = 0;
      if (gf <= 96) { const t = ease(phase(gf, 84, 96)); lPt = mix(orig1, windL, t); lPole = mix(plus(sh1, -3, 14), windLP, t); }
      else { const s1 = whipEase(phase(gf, 96, 103)); lPt = mix(windL, smashPt, s1); lPole = mix(windLP, smashLP, s1); lDrive = s1; }
      setArmAnatomical(a, a0, 1, lPt, lPole, R);
      setArmAnatomical(a, a0, 0, mix(orig0, chestPost, phase(gf, 84, 92)), plus(sh0, -d * 3, 14), R);
      a.frontArm = 1; a.handDrive = [0, lDrive]; a.drive = lDrive;
      if (gf === 103 || gf === 104) a.impactGlove = { hand: 1, length: gf === 103 ? 1.32 : 1.16, width: gf === 103 ? 1.20 : 1.08 };
    } else {
      const windR = [sh0[0] - d * 4.0, sh0[1] - 8.0];
      const windRP = [sh0[0] - d * 14.0, sh0[1] + 8.0];
      const smashRP = [sh0[0] + d * 2.0, sh0[1] + 16.0];
      let rPt, rPole, rDrive = 0;
      if (gf <= 122) { const t = ease(phase(gf, 107, 121)); rPt = mix(chestPost, windR, t); rPole = mix(plus(sh0, -d * 3, 14), windRP, t); }
      else if (gf <= 136) { const s2 = whipEase(phase(gf, 122, 132)); rPt = mix(windR, smashPt, s2); rPole = mix(windRP, smashRP, s2); rDrive = s2; }
      else { const settleT = ease(phase(gf, 136, 145)); rPt = mix(smashPt, [sh0[0] + d * 8, sh0[1] + 10], settleT); rPole = mix(smashRP, plus(sh0, -d * 3, 15), settleT); }
      setArmAnatomical(a, a0, 0, rPt, rPole, R);
      setArmAnatomical(a, a0, 1, mix(smashPt, chestPost, ease(phase(gf, 107, 118))), plus(sh1, d * 2, 12), R);
      a.frontArm = 0; a.handDrive = [rDrive, 0]; a.drive = rDrive;
      if (gf === 132 || gf === 133) a.impactGlove = { hand: 0, length: gf === 132 ? 1.38 : 1.18, width: gf === 132 ? 1.24 : 1.10 };
    }

    const inImpact = (gf >= 103 && gf <= 108) || gf >= 132;
    b.hurt = inImpact ? 1 : 0;
    b.expression = gf >= 134 ? 'unconscious' : (inImpact ? 'hurt' : 'fierce');
  } else {
    const inSlam = gf >= 73 && gf <= 80;
    b.hurt = inSlam ? 1 : 0;
    b.expression = inSlam ? 'hurt' : 'fierce';
  }

  a.expression = 'fierce';
  a.roar = ((gf >= 71 && gf <= 78) || (gf >= 129 && gf <= 138)) ? 1 : 0; // 18F / 166F = 10.8%
  b.roar = 0;
  enforcePairElbows(a, a0, b, b0, R, false, false);

  const isSlam = f === 93 || f === 94, isP1 = f === 123 || f === 124, isP2 = f === 152 || f === 153;
  const point = gf >= 84 ? (gf <= 107 ? a.fists[1].slice() : a.fists[0].slice()) : [b.hip[0], BUILD_MAT_Y - 2];
  const impactFrame = (isSlam || isP1 || isP2) ? { phase: (f === 94 || f === 124 || f === 153) ? 1 : 0, ink: '#14080a', accent: '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 93 || f === 123 || f === 152) ? 0.50 : (f === 94 || f === 124 || f === 153) ? 0.24 : 0;
  const hitstopJitter = ((f >= 94 && f <= 98) || (f >= 124 && f <= 127) || (f >= 153 && f <= 157)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = f === 93 ? { sx: 1.14, sy: 0.86 } : (f === 123 || f === 152) ? { sx: 1.10, sy: 0.90 } : null;
  return { ...g, poses: [a, b], point, trail: gf >= 84 ? [] : g.trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 1, response };
}

// ═════════════════════════════════════════════════════════════════════════════
// TM10. duel-top-mak-scramble-arm-triangle-tap (162F) — Already 86/100 PASS + F46 Face-Clear Polish!
// ═════════════════════════════════════════════════════════════════════════════
function duelTM10ArmTriangleTap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const mirroredLooks = [looks[1], looks[0]];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

  const g0Ref = R.sampleGrapple(data, mirroredLooks, CANON_ARM_TRIANGLE_TM, 0, beat, { response: 'yield' });
  const gRef = mirrorGrappleResult(R.matEntryScene(data, mirroredLooks, CANON_ARM_TRIANGLE_TM, -40, g0Ref, { response: 'yield' }));
  const targetAx = gRef.a.hip[0], targetBx = gRef.b.hip[0];
  const targetAF0 = gRef.a.soles[0](4, 2.3)[0], targetAF1 = gRef.a.soles[1](4, 2.3)[0];
  const targetBF0 = gRef.b.soles[0](4, 2.3)[0];
  const gRefBF1 = gRef.b.soles[1](4, 2.3)[0];
  // Keep Makhachev's rear foot (`j=1`) strictly grounded during F13/F18 (`targetBx + 15.5`), then take a clean 3.4px wrestling base step to `gRefBF1` during F23..31 so F34 is 100% planted with 0px moonwalk!
  const targetBF1 = Math.min(gRefBF1, targetBx + 15.5 * bLeg);

  function sampleAct1(fr) {
    // 100% DISTINCT OPENING (ZERO clone of TM6's standing jab!):
    // Topuria lunges with a heavy FOREGROUND OVERHAND RIGHT (`j=0`) at F18 while Makhachev DUCKS LOW underneath it into his level-change takedown!
    const ovW = pulse(fr, 7, 18, 28);
    const stepT = whipEase(phase(fr, 3, 14));
    const ax = lerp(a0.hip[0], targetAx, stepT);
    const bx = lerp(b0.hip[0], targetBx, stepT);

    const a = rigBody(a0, [ax, a0.hip[1] + (3.5 * ovW) * aLeg], 18 * ovW, { pelvisDelta: 14 * ovW });
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, footSegs(af0, targetAF0, 3, 13, 3.8), fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, footSegs(af1, targetAF1, 5, 15, 3.8), fr, R), R);

    const bDuck = pulse(fr, 14, 21, 30);
    const b = rigBody(b0, [bx, b0.hip[1] + (11.5 * bDuck) * bLeg], 20 * bDuck, { headDelta: 8 * bDuck });
    const bSegs1 = [...footSegs(bf1, targetBF1, 3, 11, 3.4), ...footSegs(targetBF1, gRefBF1, 23, 31, 3.4)];
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, footSegs(bf0, targetBF0, 3, 11, 3.4), fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, bSegs1, fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    if (fr >= 7 && fr <= 28) {
      // Heavy foreground overhand right (`j=0`) whipping high across Makhachev's brow/shoulder!
      const ovCock = plus(a.shoulders[0], -5.5, 3.5);
      const ovTarget = [b.head[0] - 0.5, b.head[1] + 1.5];
      const w0 = strikeWrist(ag.g0W, ovCock, ovTarget, fr, 7, 13, 18, 21, 28, R, 2.5, -13.0);
      applySigPunch(a, a0, 0, w0.pt, strikePole(ag.g0P, plus(a.shoulders[0], 2, 11.5), fr, 7, 13, 21, 28, R), {
        drive: w0.drive, gloveLen: (fr === 18 || fr === 19) ? 1.32 : 1.0, gloveWid: (fr === 18 || fr === 19) ? 1.18 : 1.0,
      }, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }
    setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], -10, 10), bDuck), bg.g0P, R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -14, 9), bDuck), bg.g1P, R);
    a.expression = fr >= 7 ? 'fierce' : 0; a.roar = (fr >= 16 && fr <= 21) ? 1 : 0; a.hurt = 0;
    b.hurt = (fr >= 18 && fr <= 22) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : 'fierce'; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  if (f <= 29) {
    const { a, b } = sampleAct1(f);
    const point = a.fists[0].slice();
    const isHit = f === 18 || f === 19;
    const impactFrame = isHit ? { phase: f - 18, ink: '#14080a', accent: '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 } : null;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter: f >= 19 && f <= 21 ? (f % 2 ? 2.0 : -1.7) : 0, defenderSquash: f === 18 ? { sx: 1.10, sy: 0.90 } : null, defenderFlash: f === 18 ? 0.44 : f === 19 ? 0.22 : 0, defenderFlashColor: '#ffffff', hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const gf = Math.min(151, f - 10);
  let gRaw;
  if (gf < 60) {
    gRaw = R.matEntryScene(data, mirroredLooks, CANON_ARM_TRIANGLE_TM, gf - 60, g0Ref, { response: 'yield' });
  } else if (gf <= 126) {
    gRaw = R.sampleGrapple(data, mirroredLooks, CANON_ARM_TRIANGLE_TM, gf - 60, beat, { response: 'yield' });
  } else {
    const gLock = R.sampleGrapple(data, mirroredLooks, CANON_ARM_TRIANGLE_TM, 66, beat, { response: 'yield' });
    gRaw = armTriangleTap(gLock, gf, gf - 127);
  }
  let { a, b, order, layers, point } = mirrorGrappleResult(gRaw);

  if (f <= 38) {
    const act1 = sampleAct1(f);
    const tb = ease(phase(f, 30, 38));
    a = R.blendPosesClean(act1.a, a, tb, a0);
    b = R.blendPosesClean(act1.b, b, tb, b0);
    enforcePairElbows(a, a0, b, b0, R);
  }
  // FIX F34 FLOATING REAR FOOT: keep Makhachev's rear foot (`j=1`) planted close to mat during F30..40 instead of hovering 10px high!
  if (f >= 30 && f <= 41) {
    const gndW = pulse(f, 30, 34, 41);
    const soleY1 = b.soles[1](4, 2.3)[1];
    if (soleY1 < BUILD_MAT_Y - 3.5) {
      const drop1 = (BUILD_MAT_Y - 1.5 - soleY1) * gndW;
      const origS1 = b.soles[1];
      b.soles[1] = (u, v) => { const pt = origS1(u, v); return [pt[0], pt[1] + drop1]; };
      b.feet[1] = [b.feet[1][0], b.feet[1][1] + drop1];
      b.ankles[1] = [b.ankles[1][0], b.ankles[1][1] + drop1];
      b.knees[1] = [b.knees[1][0], Math.min(BUILD_MAT_Y - 6, b.knees[1][1] + drop1 * 0.55)];
    }
  }
  if (f >= 30 && f <= 42) addCleanStepLift(b, 0, 3.4 * Math.sin(Math.PI * phase(f, 30, 42)));
  if (f >= 31 && f <= 43) addCleanStepLift(a, 0, 3.4 * Math.sin(Math.PI * phase(f, 31, 43)));
  if (f >= 35 && f <= 47) addCleanStepLift(a, 1, 3.4 * Math.sin(Math.PI * phase(f, 35, 47)));

  // FIX F46 PINCHED/COMPRESSED TORSO + FACE-CLEAR HANDS (`F39..53`): restore full upright torso length during level-change takedown!
  if (f >= 39 && f <= 53) {
    const torsoW = pulse(f, 39, 46, 53);
    b.head = [b.head[0] - 2.0 * torsoW, b.head[1] - 7.5 * torsoW];
    b.chin = [b.chin[0] - 2.0 * torsoW, b.chin[1] - 7.5 * torsoW];
    b.shoulders = b.shoulders.map(pt => [pt[0] - 1.0 * torsoW, pt[1] - 6.0 * torsoW]);
    b.hip = [b.hip[0], b.hip[1] + 2.2 * torsoW];
    for (let j = 0; j < 2; j++) {
      const h = b.hands[j];
      if (h[1] < b.head[1] + 9) {
        setArmAnatomical(b, b0, j, [h[0], lerp(h[1], b.head[1] + 13, torsoW)], [b.elbows[j][0], b.elbows[j][1] + 4 * torsoW], R);
      }
    }
  }

  // FIX F96 BURIED HEAD (`F82..105`): keep Topuria's (`a`) grimacing face clearly exposed beside Makhachev's shoulder during side-control entry!
  if (f >= 82 && f <= 105) {
    const peekW = pulse(f, 82, 95, 105);
    a.head = [a.head[0] - 8.5 * peekW, a.head[1] - 4.5 * peekW];
    a.chin = [a.chin[0] - 8.5 * peekW, a.chin[1] - 4.5 * peekW];
  }
  // FIX F112 NOSE-DOWN SKULL DOME (`F104..122`): keep Makhachev's face & profile readable during the far-side step-over pass!
  if (f >= 104 && f <= 122) {
    const passW = pulse(f, 104, 112, 122);
    b.head = [b.head[0], b.head[1] - 3.0 * passW];
    b.chin = [b.chin[0], b.chin[1] - 3.0 * passW];
    if (b.turnAngle != null) b.turnAngle *= (1 - 0.55 * passW);
    if (b.chestYaw != null) b.chestYaw *= (1 - 0.45 * passW);
    b.angle = lerp(b.angle || 0, (b.angle || 0) * 0.45, passW);
  }

  // FIX F126 STRAY GLOVE BEHIND EAR: smoothly drop Topuria's free tapping arm (`a`, `j=0`) early (`F112..124`) onto Makhachev's shoulder so ZERO stray glove peeks out at F126!
  if (f >= 112) {
    const dropT = ease(phase(f, 112, 124));
    const tapWave = f >= 137 && f <= 156 ? Math.max(0, Math.sin(phase(f, 137, 156) * Math.PI * 2)) : 0;
    const targetTap = [b.shoulders[0][0] + 6.0, b.shoulders[0][1] - 2.5 - 7.5 * tapWave];
    const targetPole = [a.shoulders[0][0] + 5.0, a.shoulders[0][1] - 9.0 - 2.0 * tapWave];
    R.setArmFlush(a, a0, 0, mix(a.hands[0], targetTap, dropT), mix(a.elbows[0], targetPole, dropT));
  }

  b.expression = 'fierce';
  b.roar = (f >= 130 && f <= 146) ? 1 : 0; // 17F / 162F = 10.5%
  const inSqueeze = f >= 125;
  a.hurt = (f >= 54 && f <= 66) || inSqueeze ? 1 : 0;
  a.expression = f >= 156 ? 'unconscious' : (a.hurt ? 'hurt' : 'fierce');
  a.roar = 0;

  const chokePt = f >= 125 ? a.head.slice() : point;
  const isChokeFlash = f === 136 || f === 137;
  const impactFrame = isChokeFlash ? { phase: f - 136, ink: '#0f172a', accent: f === 136 ? '#eab308' : '#f8fafc', rim: '#ffffff', cx: chokePt[0], cy: chokePt[1], rot: 0.12 } : null;
  const defenderFlash = f === 136 ? 0.44 : f === 137 ? 0.22 : 0;
  const hitstopJitter = f >= 135 && f <= 142 ? (f % 2 ? 1.8 : -1.5) : 0;
  const defenderSquash = f === 136 ? { sx: 1.08, sy: 0.92 } : null;
  return { poses: [a, b], point: chokePt, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0, response, order, layers };
}

export function sampleDuelTopuriaMakhachevB(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'duel-top-mak-kick-catch-trip-gnp')          return duelTM6TripAndGnp(data, looks, f, beat, response, R);
  if (skillId === 'duel-top-mak-shot-guillotine-darce-trap')   return duelTM7ShotGuillotineTrap(data, looks, f, beat, response, R);
  if (skillId === 'duel-top-mak-sambo-suplex-armtri')          return duelTM8SamboSuplex(data, looks, f, beat, response, R);
  if (skillId === 'duel-top-mak-greco-bodylock-slam-gnp')      return duelTM9GrecoSlamGnp(data, looks, f, beat, response, R);
  if (skillId === 'duel-top-mak-scramble-arm-triangle-tap')    return duelTM10ArmTriangleTap(data, looks, f, beat, response, R);
  return null;
}
