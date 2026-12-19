// duel-gane-aspinall-b.js — 5 Additional Evidence-Based Heavyweight Superfight Scenes (GA6 ~ GA10):
// Ciryl "Bon Gamin" Gane (193cm · 112kg · 81" Reach · Bordeaux/Gold Shorts · Muay Thai Clinch/Sweep & Front-Headlock Choke)
//   vs
// Tom Aspinall (196cm · 114.3kg · 78" Reach · UK Navy/Crimson Shorts · Explosive Blast Double-Leg, Kick-Catch Trip, Full-Mount GnP & BJJ Arm-Triangle)
//
// Part B — Blast Double-Leg, Kick-Catch Trip, Muay Thai Clinch Sweep, BJJ Arm-Triangle & Standing Guillotine (GA6 ~ GA10):
//   GA6.  duel-gane-asp-feint-blast-double-gnp   (166F) : Gane Calf Kick@20 -> Aspinall Mirrored Blast Double-Leg Hoist@66 + Crater Slam@93 + Alternating Full-Mount GnP@123/@152 KO!
//   GA7.  duel-gane-asp-kick-catch-trip-gnp      (146F) : Gane Jab@18 + Mid-Body Kick@31 -> Aspinall Kick-Catch + Centered Inside Trip@60 + Side-Pass@80 + 3-Hit GnP@98/@118/@136 KO!
//   GA8.  duel-gane-asp-clinch-trip-elbows-tko   (148F) : Aspinall Body Hook@18 -> Gane Thai Plum + Acute Folded Body Knee@34 + Muay Thai Sweep Trip@64 + 3-Hit Top GnP@102/@122/@138 TKO!
//   GA9.  duel-gane-asp-bjj-pass-arm-triangle    (162F) : Gane Counter Overhand@18 -> Aspinall Level-Change Takedown@55 + Far-Side Pass@112 + BJJ Arm-Triangle@136 + Double-Tap!
//   GA10. duel-gane-asp-scramble-guillotine-tap  (140F) : Aspinall Jab@18 + Low Shot@36 -> Gane Front-Headlock@44 + Exposed-Face High-Elbow Standing Guillotine@68 + Double-Tap + Clean Release!
//
// Zero Circular Imports: Uses `R.sampleGrapple` and `R.matEntryScene` exclusively via `R` (`MYTHIC_RIG`)!

import { mirrorRole, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { armTriangleTap } from './arm-triangle-motion.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch,
  whipEase, coilEase,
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
  applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';
import { applyFoldedSpearKnee } from './duel-gane-aspinall.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4, actor = 0) => ({ kind, frame, power, hand, hold, actor });

const CANON_FAULT_LINE_GA = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};
const CANON_RIDE_POUND_GA = {
  id: 'ride-pound', base: 'wrestling', tier: 3, count: 120,
  beats: [b('trip', 34, 2), b('pass', 54, 2), b('pound', 72, 2, 1), b('pound', 92, 3, 0)],
};
const CANON_ARM_TRIANGLE_GA = {
  id: 'arm-triangle', base: 'wrestling', tier: 2, count: 123, entryFrames: 60,
  beats: [b('control', 20, 1), b('pass', 42, 2), b('choke', 66, 3, 0, 26)],
};
const CANON_GUILLOTINE_GA = {
  id: 'guillotine', base: 'common', tier: 2, count: 106,
  beats: [b('clinch', 22, 1), b('choke', 48, 3, 0, 26)],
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
// METADATA DEFINITIONS — Part B (GA6 ~ GA10)
// ═════════════════════════════════════════════════════════════════════════════
export const DUEL_GANE_ASPINALL_B_DEFS = [
  {
    id: 'duel-gane-asp-feint-blast-double-gnp',
    ownerId: 'aspinall',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[시릴 간 vs 아스피날 ⑥] 시릴 간 카프킥 ↔ 아스피날 블래스트 더블레그 슬램 · 풀마운트 파운딩',
    tier: 6,
    count: 166,
    description: '시릴 간이 인사이드 카프킥으로 거리를 깎으려는 순간, 아스피날이 폭발적인 블래스트 더블레그로 112kg 거구를 통째로 뽑아 올려 매트에 꽂은 뒤 풀마운트 좌·우 교차 파운딩으로 제압한다.',
    beats: [
      b('calf', 20, 2, 1, 2, 0),
      b('shoot', 45, 2, 0, 3, 1),
      b('lift', 66, 3, 0, 3, 1),
      b('slam', 93, 4, 0, 7, 1),
      b('pound', 123, 4, 1, 6, 1),
      b('pound', 152, 4, 0, 6, 1),
    ],
    poses: [
      [0, '대치'],
      [20, '★시릴 간 인사이드 카프킥'],
      [45, '★아스피날 블래스트 더블레그 폭발 돌진!'],
      [66, '★112kg 거구 공중 하이 리프트!!'],
      [93, '★★옥타곤 중앙 크레이터 슬램!!'],
      [123, '★1타 · 풀마운트 왼손 교차 파운딩'],
      [152, '★★2타 · 풀마운트 오른손 KO 피니시 파운딩!!'],
    ],
    afterimage: { windows: [[89, 96], [120, 126], [149, 156]], trails: [[2, '#1e293b', .16], [1, '#ef4444', .28]], both: false },
    slamFrames: [93],
  },
  {
    id: 'duel-gane-asp-kick-catch-trip-gnp',
    ownerId: 'aspinall',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[시릴 간 vs 아스피날 ⑦] 시릴 간 미들킥 캐치 ↔ 아스피날 인사이드 트립 · 탑 파운딩',
    tier: 6,
    count: 146,
    description: '시릴 간이 잽에 이은 바디 미들킥을 차올리자, 아스피날이 다리를 포획한 채 옥타곤 중앙에서 인사이드 트립으로 넘어뜨리고 사이드 패스 후 3연속 헤비 파운딩을 내리꽂는다.',
    beats: [
      b('straight', 18, 2, 1, 2, 0),
      b('round', 31, 3, 0, 3, 0),
      b('slam', 60, 4, 0, 4, 1),
      b('pass', 80, 2, 0, 2, 1),
      b('pound', 98, 3, 1, 3, 1),
      b('pound', 118, 4, 0, 5, 1),
      b('pound', 136, 4, 0, 5, 1),
    ],
    poses: [
      [0, '대치'],
      [18, '시릴 간 81인치 앞손 체크 잽'],
      [31, '★시릴 간 미들 바디킥 → 아스피날 킥 캐치!'],
      [60, '★★아스피날 인사이드 트립 테이크다운!!'],
      [80, '사이드 패스 상위 제압'],
      [98, '★1타 · 아스피날 왼손 탑 파운딩'],
      [118, '★2타 · 아스피날 오른손 탑 파운딩'],
      [136, '★★3타 · 헤비 파운딩 피니시!!'],
    ],
    afterimage: { windows: [[57, 63], [115, 121], [133, 139]], trails: [[3, '#1e293b', .22], [1, '#ef4444', .38], [1, '#f8fafc', .34]], both: true },
    slamFrames: [60],
  },
  {
    id: 'duel-gane-asp-clinch-trip-elbows-tko',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[시릴 간 vs 아스피날 ⑧] 무에타이 플럼 니킥 → 클린치 안다리 스윕 · 탑 엘보 TKO',
    tier: 6,
    count: 148,
    description: '아스피날이 근접 바디훅으로 파고들자, 13전 전승 무에타이 챔피언 시릴 간이 넥클린치 플럼에서 예리한 바디 니킥을 꽂은 뒤 인사이드 스윕으로 넘어뜨리고 상위 파운딩 TKO를 완성한다.',
    beats: [
      b('body', 18, 2, 1, 2, 1),
      b('knee', 34, 3, 0, 3, 0),
      b('slam', 64, 4, 0, 4, 0),
      b('pass', 84, 2, 0, 2, 0),
      b('pound', 102, 3, 1, 3, 0),
      b('pound', 122, 4, 0, 5, 0),
      b('pound', 138, 4, 0, 5, 0),
    ],
    poses: [
      [0, '대치'],
      [18, '★아스피날 근접 바디훅 압박'],
      [34, '★시릴 간 무에타이 플럼 급소 니킥!!'],
      [64, '★★시릴 간 무에타이 클린치 스윕 슬램!!'],
      [84, '탑 포지션 패스 장악'],
      [102, '★1타 · 시릴 간 왼손 탑 파운딩'],
      [122, '★2타 · 시릴 간 오른손 탑 파운딩'],
      [138, '★★피니시 · 무에타이 탑 TKO!!'],
    ],
    afterimage: { windows: [[31, 37], [61, 67], [119, 125], [135, 141]], trails: [[3, '#450a0a', .22], [1, '#f5c23b', .40], [1, '#f8fafc', .34]], both: true },
    slamFrames: [64],
  },
  {
    id: 'duel-gane-asp-bjj-pass-arm-triangle',
    ownerId: 'aspinall',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[시릴 간 vs 아스피날 ⑨] 카운터 오버핸드 잠입 → BJJ 블랙벨트 패스 · 암트라이앵글 탭아웃',
    tier: 6,
    count: 178,
    description: '시릴 간의 카운터 오버핸드 라이트 아래로 덕언더 잠입한 아스피날이 매트에 눕힌 뒤, BJJ 블랙벨트 특유의 빠른 반대편 사이드 패스 후 암트라이앵글 초크로 2연속 탭을 받아내고 깔끔히 해제한다.',
    beats: [
      b('hook', 18, 3, 0, 3, 0),
      b('trip', 55, 3, 0, 3, 1),
      b('control', 90, 2, 0, 2, 1),
      b('pass', 112, 2, 0, 2, 1),
      b('choke', 136, 4, 0, 20, 1),
    ],
    poses: [
      [0, '대치'],
      [18, '★시릴 간 카운터 오버핸드 라이트!'],
      [55, '★아스피날 레벨체인지 테이크다운 착지!'],
      [90, '매트 사이드컨트롤 장악'],
      [112, 'BJJ 블랙벨트 반대편 하프 패스'],
      [136, '★★아스피날 암트라이앵글 초크 완전 잠금!!'],
      [144, '시릴 간 2연속 탭아웃 피니시'],
      [168, '초크 해제 · 깔끔한 분리'],
    ],
    afterimage: { windows: [[108, 118], [133, 140]], trails: [[3, '#1e293b', .22], [1, '#ef4444', .36], [1, '#f8fafc', .30]], both: true },
    slamFrames: [55],
  },
  {
    id: 'duel-gane-asp-scramble-guillotine-tap',
    ownerId: 'ciryl_gane',
    ownerKo: '시릴 간 vs 아스피날',
    isDuelScene: true,
    duelPair: ['ciryl_gane', 'aspinall'],
    ko: '[시릴 간 vs 아스피날 ⑩] 아스피날 더블레그 진입 ↔ 시릴 간 하이엘보 스탠딩 길로틴 탭아웃',
    tier: 6,
    count: 140,
    description: '아스피날이 전진 잽에 이은 저각 더블레그 슈트로 파고들자, 시릴 간이 긴 81인치 리치로 목을 깊게 감아 올리는 하이엘보 스탠딩 길로틴 크랭크로 탭아웃을 받아내고 깔끔히 해제한다.',
    beats: [
      b('straight', 18, 2, 1, 2, 1),
      b('shoot', 36, 2, 0, 3, 1),
      b('clinch', 44, 2, 0, 2, 0),
      b('choke', 68, 4, 0, 28, 0),
    ],
    poses: [
      [0, '대치'],
      [18, '★아스피날 전진 잽 셋업'],
      [36, '★아스피날 저각 더블레그 슈트!'],
      [44, '★시릴 간 81인치 프론트 헤드락 포획!'],
      [68, '★★시릴 간 하이엘보 스탠딩 길로틴 풀 크랭크!!'],
      [96, '아스피날 2연속 탭아웃'],
      [130, '초크 해제 · 회복'],
    ],
    afterimage: { windows: [[74, 82]], trails: [[3, '#450a0a', .22], [1, '#f5c23b', .36], [1, '#fbbf24', .28]], both: true },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// GA6. duel-gane-asp-feint-blast-double-gnp (166F) — Aspinall Wins
//      Gane Calf Kick@20 -> Aspinall Mirrored `fault-line` Blast Double Hoist@66 + Crater Slam@93
//      + Smooth +76px RIGHT Centering Shift during airborne dive (`gf 65..84`) -> BOTH heavyweights DEAD-CENTER!
//      + Alternating LEFT@123 & Postured-Up RIGHT@152 Full-Mount Heavyweight GnP KO!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA6BlastDoubleGnp(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, shiftPose, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const mirroredLooks = [looks[1], looks[0]];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], 140.4);
  const baseGap = b0.hip[0] - a0.hip[0];
  const kickStepA = Math.max(6, Math.round(baseGap - 52 * aLeg));

  // Baseline +44px RIGHT shift keeps F66/F82 dead-center (cx=163), ramping +44 -> +68 during slam dive keeps F93/F112..152 & F93 FX-ON in exact 1:1 symmetry (L≈68px, R≈68px)!
  const BASE_SHIFT_X = 44;
  const FINAL_SHIFT_X = 68;
  const gRefRaw = mirrorGrappleResult(R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_GA, 16, beat, { response: 'yield' }));
  const gRefA = shiftPose(gRefRaw.a, BASE_SHIFT_X, 0);
  const gRefB = shiftPose(gRefRaw.b, BASE_SHIFT_X, 0);
  const targetAx = gRefA.hip[0], targetBx = gRefB.hip[0];
  const targetAF0 = gRefA.soles[0](4, 2.3)[0], targetAF1 = gRefA.soles[1](4, 2.3)[0];
  const targetBF0 = gRefB.soles[0](4, 2.3)[0], targetBF1 = gRefB.soles[1](4, 2.3)[0];

  function sampleAct1(fr) {
    // Gane (a, slot 0) steps in and snaps a crisp inside calf kick (`j=1`) at F20!
    const kW = pulse(fr, 8, 20, 30);
    const ax = fr <= 26
      ? a0.hip[0] + kickStepA * whipEase(phase(fr, 3, 12))
      : lerp(a0.hip[0] + kickStepA, targetAx, ease(phase(fr, 26, 36)));
    const a = rigBody(a0, [ax, a0.hip[1] + (1.4 * kW) * aLeg], -10 * kW);
    if (fr >= 8 && fr <= 30) {
      placeLeg(a, a0, 0, [af0 + kickStepA, groundY], 0, true, 18, true);
      applySmoothKickLeg(a, a0, 1, fr, {
        fStart: 8, fChamber: 14, fHit: 20, fHoldEnd: 22, fRetract: 26, fEnd: 30,
        startPt: [af1 + kickStepA - 4, groundY],
        chamberPt: [a.hip[0] + 12, a.hip[1] + 20],
        targetPt: [b0.knees[0][0] - 2.0, b0.knees[0][1] + 8.0],
        landPt: [targetAF1, groundY],
        ankleDev: 18, useHeel: false, maxSpan: 1.10,
      }, R);
    } else {
      const aSeg0 = [...footSegs(af0, af0 + kickStepA, 3, 12, 3.8), ...footSegs(af0 + kickStepA, targetAF0, 29, 36, 3.8)];
      const aSeg1 = [...footSegs(af1, af1 + kickStepA - 4, 5, 14, 3.8), ...footSegs(af1 + kickStepA - 4, targetAF1, 29, 36, 3.8)];
      applyFlatStepLeg(a, a0, 0, dashFoot(af0, aSeg0, fr, R), R);
      applyFlatStepLeg(a, a0, 1, dashFoot(af1, aSeg1, fr, R), R);
    }

    // Aspinall (b, slot 1) absorbs calf kick and drops hips cleanly into his blast double-leg entry!
    const bH = hitRecoil(fr, 20, 23, 29, R, 0.78);
    const bDrop = phase(fr, 27, 36);
    const bx = lerp(b0.hip[0], targetBx, ease(bDrop));
    const b = rigBody(b0, [bx, b0.hip[1] + (2.0 * bH + 8.0 * bDrop) * bLeg], 6 * bH + 16 * bDrop);
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, footSegs(bf0, targetBF0, 26, 36, 3.8), fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, footSegs(bf1, targetBF1, 27, 36, 3.8), fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
    setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    setArmAnatomical(b, b0, 0, mix(bg.g0W, plus(b.shoulders[0], -11, 12), bDrop), mix(bg.g0P, plus(b.shoulders[0], -1, 16), bDrop), R);
    setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(b.shoulders[1], -14, 11), bDrop), mix(bg.g1P, plus(b.shoulders[1], -3, 15), bDrop), R);
    a.hurt = 0; a.expression = fr >= 8 ? 'fierce' : 0; a.roar = 0;
    b.hurt = 0; b.expression = fr >= 16 ? 'fierce' : 0; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  if (f <= 35) {
    const { a, b } = sampleAct1(f);
    const point = a.feet[1].slice();
    const isHit = f === 20;
    const impactFrame = isHit ? { phase: 0, ink: '#14080a', accent: '#f5c23b', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 } : null;
    return { poses: [a, b], point, contactMark: isHit ? point : null, trail: [], impactFrame, hitstopJitter: 0, defenderSquash: null, defenderFlash: isHit ? 0.36 : 0, defenderFlashColor: '#ffffff', hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Act 2 (F36..165): Aspinall (slot 1) shoots mirrored canonical `fault-line` (`gf = f - 20`, 16..145)
  const gf = f - 20;
  let gRaw;
  if (gf <= 80) {
    gRaw = R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_GA, gf, beat, { response: 'yield' });
  } else if (gf < 93) {
    const g80 = R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_GA, 80, beat, { response: 'yield' });
    const g104 = R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_GA, 104, beat, { response: 'yield' });
    const tSettle = phase(gf, 80, 93);
    gRaw = { ...g104, trail: [], poses: [blendToIdle(g80.poses[0], g104.poses[0], ease(tSettle)), blendToIdle(g80.poses[1], g104.poses[1], tSettle)] };
  } else {
    gRaw = R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_GA, 104, beat, { response: 'yield' });
  }
  let { a, b, order, layers } = mirrorGrappleResult(gRaw);

  if (f <= 44) {
    const act1 = sampleAct1(f);
    const tb = ease(phase(f, 36, 44));
    // Blend Act 1 cleanly into BASE_SHIFT_X-aligned Act 2 (0px seam snap!)
    a = R.blendPosesClean(act1.a, shiftPose(a, BASE_SHIFT_X, 0), tb, a0);
    b = R.blendPosesClean(act1.b, shiftPose(b, BASE_SHIFT_X, 0), tb, b0);
  }

  // SMOOTH CAMERA-CENTERING SHIFT: constant `+44px` during blast-double carry (`gf < 65` -> F82 head >= 44px clear, 0px moonwalk!),
  // then ramps `+44px -> +112px` strictly during airborne slam dive (`gf = 65..75` -> F93 & F93 FX-ON DEAD CENTER with >= 55px left margin!)
  const camShiftX = f <= 44 ? 0 : lerp(BASE_SHIFT_X, FINAL_SHIFT_X, ease(phase(gf, 65, 75)));

  // PROGRESSIVE MID-AIR LIFT -> HORIZONTAL TIPPING ARC (`gf = 46..68`, F66..88 -> ZERO static mid-air hang, ZERO leftward drift!)
  const tipArc = pulse(gf, 46, 62, 70);
  if (tipArc > 0.02) {
    a = shiftPose(a, 3.0 * tipArc, -8.5 * tipArc);
    a.lean = (a.lean || 0) - 20.0 * tipArc;
    a.head = [a.head[0] + 1.5 * tipArc, a.head[1] + 5.5 * tipArc];
    a.chin = [a.chin[0] + 1.5 * tipArc, a.chin[1] + 5.5 * tipArc];
  }

  const bd = b.d || -1; // Aspinall facing left (-1)
  const ad = a.d || 1;  // Gane facing right (+1)
  if (gf >= 16 && gf <= 30) addCleanStepLift(b, 0, 3.4 * Math.sin(Math.PI * phase(gf, 16, 30)));
  if (gf >= 18 && gf <= 32) addCleanStepLift(b, 1, 3.4 * Math.sin(Math.PI * phase(gf, 18, 32)));
  if (gf >= 16 && gf <= 28) addCleanStepLift(a, 0, 3.6 * Math.sin(Math.PI * phase(gf, 16, 28)));
  if (gf >= 18 && gf <= 30) addCleanStepLift(a, 1, 3.6 * Math.sin(Math.PI * phase(gf, 18, 30)));

  const liftHold = phase(gf, 35, 40) * (1 - phase(gf, 65, 69));
  if (liftHold > 0.02) {
    const refB = mirrorGrappleResult(R.sampleGrapple(data, mirroredLooks, CANON_FAULT_LINE_GA, 40, beat, { response: 'yield' })).b;
    const stepArcLift = (gf >= 35 && gf < 40) ? 3.4 * Math.sin(Math.PI * phase(gf, 35, 40))
      : (gf > 65 && gf <= 69) ? 3.4 * Math.sin(Math.PI * phase(gf, 65, 69)) : 0;
    for (let j = 0; j < 2; j++) {
      const curBall = b.soles[j](4, 2.3), refBall = refB.soles[j](4, 2.3);
      if (curBall[1] < groundY - 0.8 || refBall[1] < groundY - 0.8) {
        const pinX = refBall[0] + bd * (j === 0 ? 4 : -4);
        const footY = curBall[1] + (groundY - curBall[1]) * liftHold - stepArcLift;
        applyWalkLeg(b, b0, j, { x: curBall[0] + (pinX - curBall[0]) * liftHold, y: footY, pitch: 0, grounded: stepArcLift < 0.6 && liftHold > 0.45 });
      }
    }
  }
  if (gf >= 65 && gf <= 75) addCleanStepLift(b, 0, 3.8 * Math.sin(Math.PI * phase(gf, 65, 75)));
  if (gf >= 67 && gf <= 77) addCleanStepLift(b, 1, 3.8 * Math.sin(Math.PI * phase(gf, 67, 77)));

  if (Math.abs(camShiftX) > 0.05) {
    a = shiftPose(a, camShiftX, 0);
    b = shiftPose(b, camShiftX, 0);
  }

  // CHIN-CLEAR FULL-MOUNT ALTERNATING 2-HIT HEAVYWEIGHT GNP (`F123` LEFT SMASH -> `F138` HIGH POSTURE-UP -> `F152` RIGHT KO!)
  if (gf >= 84) {
    b.headTurn = null; b.chestYaw = null; b.turnAngle = 0;
    // Untangle 4-leg pile: lift Aspinall's near mount knee cleanly astride & flex Gane's far knee!
    b.knees[0] = [b.knees[0][0] + bd * 3.0, Math.min(b.knees[0][1] - 4.5, BUILD_MAT_Y - 12.0)];
    a.knees[1] = [a.knees[1][0], Math.min(a.knees[1][1] - 5.0, BUILD_MAT_Y - 13.0)];

    const rise1 = gf <= 104 ? coilEase(phase(gf, 84, 95)) * (1 - whipEase(phase(gf, 96, 103))) : 0;
    const rise2 = gf > 104 ? coilEase(phase(gf, 106, 121)) * (1 - whipEase(phase(gf, 123, 132))) : 0;
    // HIGH-POSTURE TOWERING FULL-MOUNT SILHOUETTE (100% distinct from GA7's low crouched side-control ground elbows, G2 neck gap <= 20px!)
    const mountRise = 0.42 + rise1 * 0.65 + rise2 * 0.85;
    if (mountRise > 0.01) {
      const dUp = 9.0 * mountRise, dBack = -bd * 5.2 * mountRise;
      b.lean = (b.lean || 0) - 21.0 * mountRise;
      b.head = [b.head[0] + dBack, b.head[1] - dUp];
      b.chin = [b.chin[0] + dBack, b.chin[1] - dUp];
      b.shoulders = b.shoulders.map(pt => [pt[0] + dBack * 0.82, pt[1] - dUp * 0.82]);
    }
    if (gf >= 102 && gf <= 108) {
      const r1 = pulse(gf, 102, 104, 108);
      if (r1 > 0.02) { a.head = [a.head[0] + bd * 3.0 * r1, a.head[1] + 2.2 * r1]; a.chin = [a.chin[0] + bd * 3.0 * r1, a.chin[1] + 2.2 * r1]; }
    }
    if (gf >= 131) {
      const r2 = Math.min(1, phase(gf, 131, 135));
      a.head = [a.head[0] + bd * 4.2 * r2, a.head[1] + 3.0 * r2];
      a.chin = [a.chin[0] + bd * 4.2 * r2, a.chin[1] + 3.0 * r2];
      const koArmT = ease(phase(gf, 131, 144));
      // Smoothly drop supine victim's (`a`) arms to the mat keeping BOTH elbows on their natural side (0° IK pole flip!)
      const h0Start = a.hands[0].slice(), e0Start = a.elbows[0].slice();
      const h1Start = a.hands[1].slice(), e1Start = a.elbows[1].slice();
      R.setArmFlush(a, a0, 0, mix(h0Start, [a.shoulders[0][0] + ad * 14, Math.min(138.5, a.shoulders[0][1] + 6)], koArmT), mix(e0Start, plus(a.shoulders[0], ad * 6, 10), koArmT));
      R.setArmFlush(a, a0, 1, mix(h1Start, [a.shoulders[1][0] - ad * 8, Math.min(138.5, a.shoulders[1][1] + 4)], koArmT), e1Start);
    }

    const orig0 = b.hands[0].slice(), orig1 = b.hands[1].slice();
    const sh0 = b.shoulders[0], sh1 = b.shoulders[1];
    const smashPt = [a.head[0] - bd * 1.5, a.head[1] - 1.5];
    const chestPost = [a.shoulders[0][0] - bd * 2.0, Math.min(132, a.shoulders[0][1] - 2.0)];

    if (gf <= 107) {
      const windL = [sh1[0] + bd * 2.5, sh1[1] - 4.0];
      const windLP = [sh1[0] - bd * 10.0, sh1[1] + 10.0];
      const smashLP = [sh1[0] + bd * 2.0, sh1[1] + 15.0];
      let lPt, lPole, lDrive = 0;
      if (gf <= 96) { const t = ease(phase(gf, 84, 96)); lPt = mix(orig1, windL, t); lPole = mix(plus(sh1, 3, 14), windLP, t); }
      else { const s1 = whipEase(phase(gf, 96, 103)); lPt = mix(windL, smashPt, s1); lPole = mix(windLP, smashLP, s1); lDrive = s1; }
      setArmAnatomical(b, b0, 1, lPt, lPole, R);
      setArmAnatomical(b, b0, 0, mix(orig0, chestPost, phase(gf, 84, 92)), plus(sh0, -bd * 3, 14), R);
      b.frontArm = 1; b.handDrive = [0, lDrive]; b.drive = lDrive;
      if (gf === 103 || gf === 104) b.impactGlove = { hand: 1, length: gf === 103 ? 1.32 : 1.16, width: gf === 103 ? 1.20 : 1.08 };
    } else {
      const windR = [sh0[0] - bd * 4.0, sh0[1] - 8.0];
      const windRP = [sh0[0] - bd * 14.0, sh0[1] + 8.0];
      const smashRP = [sh0[0] + bd * 2.0, sh0[1] + 16.0];
      let rPt, rPole, rDrive = 0;
      if (gf <= 122) { const t = ease(phase(gf, 107, 121)); rPt = mix(chestPost, windR, t); rPole = mix(plus(sh0, -bd * 3, 14), windRP, t); }
      else if (gf <= 136) { const s2 = whipEase(phase(gf, 122, 132)); rPt = mix(windR, smashPt, s2); rPole = mix(windRP, smashRP, s2); rDrive = s2; }
      else { const settleT = ease(phase(gf, 136, 145)); rPt = mix(smashPt, [sh0[0] + bd * 8, sh0[1] + 10], settleT); rPole = mix(smashRP, plus(sh0, -bd * 3, 15), settleT); }
      setArmAnatomical(b, b0, 0, rPt, rPole, R);
      setArmAnatomical(b, b0, 1, mix(smashPt, chestPost, ease(phase(gf, 107, 118))), plus(sh1, bd * 2, 12), R);
      b.frontArm = 0; b.handDrive = [rDrive, 0]; b.drive = rDrive;
      if (gf === 132 || gf === 133) b.impactGlove = { hand: 0, length: gf === 132 ? 1.38 : 1.18, width: gf === 132 ? 1.24 : 1.10 };
    }

    const inImpact = (gf >= 103 && gf <= 108) || gf >= 132;
    a.hurt = inImpact ? 1 : 0;
    a.expression = gf >= 134 ? 'unconscious' : (inImpact ? 'hurt' : 'fierce');
  } else {
    const inSlam = gf >= 73 && gf <= 80;
    a.hurt = inSlam ? 1 : 0;
    a.expression = inSlam ? 'hurt' : 'fierce';
  }

  b.expression = 'fierce';
  b.roar = ((gf >= 71 && gf <= 78) || (gf >= 129 && gf <= 138)) ? 1 : 0; // 18F / 166F = 10.8%
  a.roar = 0;
  // Skip supine victim (`a`, `gf >= 80`) from upright elbow flip so Gane's mat-pinned arms never snap 180°!
  enforcePairElbows(a, a0, b, b0, R, gf >= 80, false);

  const isSlam = f === 93 || f === 94, isP1 = f === 123 || f === 124, isP2 = f === 152 || f === 153;
  // Center F93 mat-slam impact burst directly under Gane's slammed upper torso/back (ZERO bottom-floor-edge starburst!)
  const point = gf >= 84 ? (gf <= 107 ? b.fists[1].slice() : b.fists[0].slice()) : [a.shoulders[0][0] + 6, Math.min(BUILD_MAT_Y - 12, a.shoulders[0][1] + 5)];
  const impactFrame = (isSlam || isP1 || isP2) ? { phase: (f === 94 || f === 124 || f === 153) ? 1 : 0, ink: '#0b1020', accent: '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 } : null;
  const defenderFlash = (f === 93 || f === 123 || f === 152) ? 0.50 : (f === 94 || f === 124 || f === 153) ? 0.24 : 0;
  const hitstopJitter = ((f >= 94 && f <= 98) || (f >= 124 && f <= 127) || (f >= 153 && f <= 157)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = f === 93 ? { sx: 1.14, sy: 0.86 } : (f === 123 || f === 152) ? { sx: 1.10, sy: 0.90 } : null;
  return { poses: [a, b], point, contactMark: (isSlam || isP1 || isP2) ? point : null, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// GA7. duel-gane-asp-kick-catch-trip-gnp (146F) — Aspinall Wins
//      Gane Jab@18 + Horizontal Mid-Body Roundhouse Kick@31 -> Aspinall scoops kicking leg!
//      -> Mirrored Canonical `ride-pound` Centered Inside Trip@60 + Side-Pass@80 + 3 Landed GnP Strikes (`F98 / F118 / F136`)!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA7KickCatchTripGnp(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, shiftPose, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const mirroredLooks = [looks[1], looks[0]];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], 140.4);

  // Heavyweight +52px RIGHT centering shift keeps 193cm Gane's head DEAD CENTER (~x=115..135, 0px left clip!)
  const CENTER_SHIFT_X = 52;
  const ACT1_BASE_SHIFT = 16;

  const gRefRaw = mirrorGrappleResult(R.sampleGrapple(data, mirroredLooks, CANON_RIDE_POUND_GA, 14, beat, { response: 'yield' }));
  const gRefA = shiftPose(gRefRaw.a, ACT1_BASE_SHIFT, 0);
  const gRefB = shiftPose(gRefRaw.b, ACT1_BASE_SHIFT, 0);
  const targetAx = gRefA.hip[0], targetBx = gRefB.hip[0];
  const targetAF0 = gRefA.soles[0](4, 2.3)[0], targetAF1 = gRefA.soles[1](4, 2.3)[0];
  const targetBF0 = gRefB.soles[0](4, 2.3)[0], targetBF1 = gRefB.soles[1](4, 2.3)[0];

  function sampleAct1(fr) {
    const jW = pulse(fr, 8, 18, 24);
    const kW = pulse(fr, 22, 31, 40);
    const stepT = whipEase(phase(fr, 4, 15));
    const ax = lerp(a0.hip[0], targetAx, stepT);
    const bx = lerp(b0.hip[0], targetBx, stepT);

    const a = rigBody(a0, [ax, a0.hip[1] + (1.2 * kW) * aLeg], 8 * jW - 14 * kW, { pelvisDelta: 8 * jW - 12 * kW });
    if (fr >= 20 && fr <= 41) {
      placeLeg(a, a0, 1, [targetAF1, groundY], 0, true, 16, true);
      applySmoothKickLeg(a, a0, 0, fr, {
        fStart: 20, fChamber: 26, fHit: 31, fHoldEnd: 33, fRetract: 37, fEnd: 41,
        startPt: [targetAF0, groundY],
        chamberPt: [a.hip[0] + 12, a.hip[1] + 8],
        retractPt: [a.hip[0] + 12, a.hip[1] + 10],
        targetPt: [b0.hip[0] - 8.0, b0.hip[1] - 8.0],
        landPt: [targetAF0, groundY],
        ankleDev: 18, useHeel: false, maxSpan: 1.24, forceFront: true,
      }, R);
    } else {
      applyFlatStepLeg(a, a0, 0, dashFoot(af0, footSegs(af0, targetAF0, 4, 15, 3.8), fr, R), R);
      applyFlatStepLeg(a, a0, 1, dashFoot(af1, footSegs(af1, targetAF1, 6, 17, 3.8), fr, R), R);
    }

    const bH1 = hitRecoil(fr, 18, 21, 26, R, 0.78);
    const catchW = pulse(fr, 28, 33, 41);
    const b = rigBody(b0, [bx, b0.hip[1] + (4.5 * catchW) * bLeg], -10 * bH1 + 10 * catchW, { headDelta: -14 * bH1 });
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, footSegs(bf0, targetBF0, 4, 15, 3.8), fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, footSegs(bf1, targetBF1, 6, 17, 3.8), fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    if (fr >= 8 && fr <= 24) {
      const w1 = strikeWrist(ag.g1W, plus(a.shoulders[1], 4.5, 4.0), [b.head[0] - 0.8, b.head[1] + 2.0], fr, 8, 13, 18, 20, 24, R);
      applySigPunch(a, a0, 1, w1.pt, strikePole(ag.g1P, plus(a.shoulders[1], 6, 13), fr, 8, 13, 20, 24, R), { drive: w1.drive }, R);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, ag.tuck0W, jW), mix(ag.g0P, ag.tuck0P, jW), R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }
    // Aspinall visibly scoops/catches Gane's kicking leg at F28..40!
    if (catchW > 0.04) {
      const scoopPt = [a.feet[0][0] + 2.0, Math.min(b.hip[1] + 2, a.feet[0][1] + 2.0)];
      setArmAnatomical(b, b0, 0, mix(bg.g0W, scoopPt, catchW), mix(bg.g0P, plus(b.shoulders[0], -2, 16), catchW), R);
      setArmAnatomical(b, b0, 1, mix(bg.g1W, plus(scoopPt, 4, -4), catchW), mix(bg.g1P, plus(b.shoulders[1], -4, 15), catchW), R);
    } else {
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    }
    a.expression = fr >= 8 ? 'fierce' : 0; a.roar = 0; a.hurt = 0;
    b.hurt = (fr >= 18 && fr <= 22) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : 'fierce'; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  if (f <= 39) {
    const { a, b } = sampleAct1(f);
    const point = f <= 24 ? a.fists[1].slice() : a.feet[0].slice();
    const isHit = f === 18 || f === 31;
    const impactFrame = isHit ? { phase: 0, ink: '#14080a', accent: f === 18 ? '#f5c23b' : '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.14 } : null;
    const defenderFlash = isHit ? 0.38 : 0;
    return { poses: [a, b], point, contactMark: isHit ? point : null, trail: [], impactFrame, hitstopJitter: f >= 32 && f <= 34 ? (f % 2 ? 1.8 : -1.5) : 0, defenderSquash: f === 31 ? { sx: 1.08, sy: 0.92 } : null, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Act 2 (F40..145): Mirrored canonical `ride-pound` (`gf = f - 26`, locked cleanly at `gf=96` for F122..145)
  const gfRaw = f - 26;
  const gf = gfRaw <= 96 ? gfRaw : 96;
  const gRaw = R.sampleGrapple(data, mirroredLooks, CANON_RIDE_POUND_GA, gf, beat, { response: 'yield' });
  let { a, b, order, layers, point } = mirrorGrappleResult(gRaw);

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
  // KEEP CAUGHT KICK CLEARLY VISIBLE AT F42..52: Gane's kicked shin stays visibly tucked under Aspinall's arm during the inside-trip drive!
  if (f >= 41 && f <= 52) {
    const catchVis = pulse(f, 41, 46, 52);
    const caughtFoot = [b.hip[0] - 10, b.hip[1] - 4];
    const caughtKnee = [a.hip[0] + 12, a.hip[1] + 2];
    a.knees[0] = mix(a.knees[0], caughtKnee, catchVis);
    a.ankles[0] = mix(a.ankles[0], [caughtFoot[0] - 3, caughtFoot[1] - 1], catchVis);
    const origS0 = a.soles[0];
    const dxS = (caughtFoot[0] - origS0(0, 0)[0]) * catchVis;
    const dyS = (caughtFoot[1] - origS0(0, 0)[1]) * catchVis;
    a.soles[0] = (u, v) => { const pt = origS0(u, v); return [pt[0] + dxS, pt[1] + dyS]; };
    a.feet[0] = a.soles[0](0, 0);
  }
  if (f >= 40 && f <= 50) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(f, 40, 50)));
  if (f >= 49 && f <= 66) addCleanStepLift(b, 0, 3.8 * Math.sin(Math.PI * phase(f, 49, 66)));
  if (f >= 45 && f <= 57) addCleanStepLift(b, 1, 3.6 * Math.sin(Math.PI * phase(f, 45, 57)));
  if (f >= 42 && f <= 54) addCleanStepLift(a, 0, 3.4 * Math.sin(Math.PI * phase(f, 42, 54)));
  if (f >= 46 && f <= 58) addCleanStepLift(a, 1, 3.4 * Math.sin(Math.PI * phase(f, 46, 58)));

  // ZERO MYSTERY SPINE-FOOT (ramp legT = 1.0 BEFORE F60 slam -> held flat across F58..82!):
  if (f >= 52 && f <= 86) {
    const legT = ease(phase(f, 52, 58)) * (1 - ease(phase(f, 80, 86)));
    for (let j = 0; j < 2; j++) {
      if (a.feet[j][1] < BUILD_MAT_Y - 5.5) {
        const drop = (BUILD_MAT_Y - 3.5 - a.feet[j][1]) * legT;
        const origSole = a.soles[j];
        a.soles[j] = (u, v) => { const pt = origSole(u, v); return [pt[0], pt[1] + drop]; };
        a.feet[j] = [a.feet[j][0], a.feet[j][1] + drop];
        a.ankles[j] = [a.ankles[j][0], a.ankles[j][1] + drop];
        a.knees[j] = [a.knees[j][0], Math.min(BUILD_MAT_Y - 5.0, a.knees[j][1] + drop * 0.72)];
      }
    }
  }

  // DISTINCT LOW HORIZONTAL SIDE-CONTROL V-BENT GROUND ELBOWS (`F94..145`, 0% clone of GA6's towering full-mount punches!)
  if (f >= 92) {
    const lowT = ease(phase(f, 92, 102));
    b.lean = (b.lean || 0) + 14.0 * lowT;
    b.head = [b.head[0] - 4.0 * lowT, b.head[1] + 5.5 * lowT];
    b.chin = [b.chin[0] - 4.0 * lowT, b.chin[1] + 5.5 * lowT];
    b.shoulders = b.shoulders.map(pt => [pt[0] - 3.0 * lowT, pt[1] + 4.5 * lowT]);
  }
  if (f >= 112) {
    const sh0 = b.shoulders[0];
    // Razor-sharp V-bent downward Muay Thai / MMA ground elbow: elbow tip drives down onto Gane's head while glove tucks tightly up toward Aspinall's chin/collarbone!
    const smashHand = [a.head[0] + 14.0, a.head[1] - 11.0];
    const smashElbPole = [a.head[0] + 2.0, a.head[1] + 4.0];
    const windHand = [sh0[0] + 5.0, sh0[1] - 11.0];
    const windPole = [sh0[0] + 13.0, sh0[1] - 3.0];

    let armPt, armPole, drive = 0;
    if (f <= 118) { const t = whipEase(phase(f, 112, 118)); armPt = mix(b.hands[0], smashHand, t); armPole = mix(b.elbows[0], smashElbPole, t); drive = t; }
    else if (f <= 129) { const t = ease(phase(f, 118, 129)); armPt = mix(smashHand, windHand, t); armPole = mix(smashElbPole, windPole, t); }
    else if (f <= 136) { const t = whipEase(phase(f, 129, 136)); armPt = mix(windHand, smashHand, t); armPole = mix(windPole, smashElbPole, t); drive = t; }
    else { armPt = smashHand; armPole = smashElbPole; drive = 0.65; }
    setArmAnatomical(b, b0, 0, armPt, armPole, R);
    b.frontArm = 0; b.handDrive = [drive, 0];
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

  const impactPt = f >= 112 ? b.elbows[0].slice() : (f === 60 || f === 61) ? [a.hip[0], BUILD_MAT_Y - 8] : point;
  const isImpact = f === 60 || f === 61 || f === 98 || f === 118 || f === 119 || f === 136 || f === 137;
  const impactFrame = isImpact ? { phase: (f === 61 || f === 119 || f === 137) ? 1 : 0, ink: '#0b1020', accent: '#ef4444', rim: '#ffffff', cx: impactPt[0], cy: impactPt[1], rot: -0.14 } : null;
  const defenderFlash = (f === 60 || f === 118 || f === 136) ? 0.48 : f === 98 ? 0.42 : (f === 61 || f === 119 || f === 137) ? 0.22 : 0;
  const hitstopJitter = ((f >= 61 && f <= 64) || (f >= 99 && f <= 101) || (f >= 119 && f <= 122) || (f >= 137 && f <= 140)) ? (f % 2 ? 2.4 : -2.0) : 0;
  const defenderSquash = (f === 60 || f === 118 || f === 136) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point: impactPt, contactMark: isImpact ? impactPt : null, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// GA8. duel-gane-asp-clinch-trip-elbows-tko (148F) — Gane Wins
//      Aspinall Pocket Body Hook@18 -> Gane Muay Thai Collar-Tie Plum + Acute Folded Body Knee@34
//      -> Right-Facing Canonical `ride-pound` Muay Thai Inside Sweep Slam@64 + Top Pass@84 + 3 Landed GnP/Elbows@102/@122/@138!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA8MuayThaiClinchSweepTko(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, shiftPose, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], 140.4);

  // Non-mirrored (Gane slot 0 sweeps Aspinall slot 1 RIGHTWARD) -> smooth -54px LEFT centering shift keeps 196cm Aspinall's head DEAD CENTER!
  const CENTER_SHIFT_X = -54;
  const ACT1_BASE_SHIFT = -16;

  const gRefRaw = R.sampleGrapple(data, looks, CANON_RIDE_POUND_GA, 14, beat, { response: 'yield' });
  const gRefA = shiftPose(gRefRaw.poses[0], ACT1_BASE_SHIFT, 0);
  const gRefB = shiftPose(gRefRaw.poses[1], ACT1_BASE_SHIFT, 0);
  const targetAx = gRefA.hip[0], targetBx = gRefB.hip[0];
  const targetAF0 = gRefA.soles[0](4, 2.3)[0], targetAF1 = gRefA.soles[1](4, 2.3)[0];
  const targetBF0 = gRefB.soles[0](4, 2.3)[0], targetBF1 = gRefB.soles[1](4, 2.3)[0];

  function sampleAct1(fr) {
    const bBodyW = pulse(fr, 8, 18, 26);
    const aKneeW = pulse(fr, 25, 34, 43);
    const plumW = ease(phase(fr, 23, 30)) * (1 - ease(phase(fr, 39, 44)));
    const stepT = whipEase(phase(fr, 4, 15));
    const ax = lerp(a0.hip[0], targetAx, stepT);
    const bx = lerp(b0.hip[0], targetBx, stepT);

    const aH1 = hitRecoil(fr, 18, 21, 26, R, 0.72);
    const a = rigBody(a0, [ax, a0.hip[1] + (3.2 * aH1) * aLeg], 10 * aH1 - 8 * aKneeW, { pelvisDelta: 8 * aKneeW });
    if (fr >= 25 && fr <= 43) {
      placeLeg(a, a0, 1, [targetAF1, groundY], 0, true, 16, true);
      applyFoldedSpearKnee(a, a0, 0, fr, {
        fStart: 25, fChamber: 29, fHit: 34, fHoldEnd: 37, fRetract: 40, fEnd: 43,
        goalKnee: [bx - 4.0, b0.hip[1] - 10.0],
        startX: targetAF0, landX: targetAF0,
      }, R);
    } else {
      applyFlatStepLeg(a, a0, 0, dashFoot(af0, footSegs(af0, targetAF0, 4, 15, 3.8), fr, R), R);
      applyFlatStepLeg(a, a0, 1, dashFoot(af1, footSegs(af1, targetAF1, 6, 17, 3.8), fr, R), R);
    }

    const bH2 = hitRecoil(fr, 34, 37, 44, R, 0.88);
    const b = rigBody(b0, [bx, b0.hip[1] + (5.5 * bBodyW + 6.0 * bH2) * bLeg], 14 * bBodyW + 18 * bH2, { headDelta: 12 * bH2 });
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, footSegs(bf0, targetBF0, 4, 15, 3.8), fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, footSegs(bf1, targetBF1, 6, 17, 3.8), fr, R), R);

    const ag = guardArmsFor(a, plus);
    const bg = guardArmsFor(b, plus);
    // Gane locks Thai collar-tie plum behind Aspinall's neck while driving the acute body knee!
    if (plumW > 0.04) {
      const plumPt = [b.head[0] - 4.0, b.head[1] + 2.0];
      setArmAnatomical(a, a0, 0, mix(ag.g0W, plumPt, plumW), mix(ag.g0P, plus(a.shoulders[0], 2, 13), plumW), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, plus(plumPt, -2, 3), plumW), mix(ag.g1P, plus(a.shoulders[1], 4, 14), plumW), R);
    } else {
      setArmAnatomical(a, a0, 0, ag.g0W, ag.g0P, R);
      setArmAnatomical(a, a0, 1, ag.g1W, ag.g1P, R);
    }
    // Aspinall throws close pocket body hook at F18!
    if (fr >= 8 && fr <= 26) {
      const w0 = strikeWrist(bg.g0W, plus(b.shoulders[0], 3.5, 14.5), [a.hip[0] + 2.0, a.hip[1] - 9.0], fr, 8, 13, 18, 21, 26, R, -2.5, 6.0);
      applySigPunch(b, b0, 0, w0.pt, strikePole(bg.g0P, plus(b.shoulders[0], -3, 21), fr, 8, 13, 21, 26, R), { drive: w0.drive }, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    } else {
      setArmAnatomical(b, b0, 0, bg.g0W, bg.g0P, R);
      setArmAnatomical(b, b0, 1, bg.g1W, bg.g1P, R);
    }
    a.hurt = (fr >= 18 && fr <= 22) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : 'fierce'; a.roar = (fr >= 32 && fr <= 37) ? 1 : 0;
    b.hurt = (fr >= 34 && fr <= 42) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : 'fierce'; b.roar = 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  if (f <= 43) {
    const { a, b } = sampleAct1(f);
    const point = f <= 26 ? b.fists[0].slice() : a.knees[0].slice();
    const isHit = f === 18 || f === 34 || f === 35;
    const impactFrame = isHit ? { phase: f === 35 ? 1 : 0, ink: '#14080a', accent: f === 18 ? '#ef4444' : '#f5c23b', rim: '#ffffff', cx: point[0], cy: point[1], rot: f === 18 ? 0.14 : -0.18 } : null;
    const defenderFlash = f === 18 ? 0.36 : f === 34 ? 0.46 : f === 35 ? 0.22 : 0;
    const hitVictim = f <= 26 ? 0 : 1;
    return { poses: [a, b], point, contactMark: isHit ? point : null, trail: [], impactFrame, hitstopJitter: f >= 35 && f <= 37 ? (f % 2 ? 2.0 : -1.7) : 0, defenderSquash: f === 34 ? { sx: 1.12, sy: 0.88 } : null, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Act 2 (F44..147): Right-facing canonical `ride-pound` (`gf = f - 30`, locked cleanly at `gf=96` for F126..147)
  const gfRaw = f - 30;
  const gf = gfRaw <= 96 ? gfRaw : 96;
  const gRaw = R.sampleGrapple(data, looks, CANON_RIDE_POUND_GA, gf, beat, { response: 'yield' });
  let a = gRaw.poses[0], b = gRaw.poses[1];
  let order = gRaw.order || [1, 0], layers = gRaw.layers || [[1, 63], [0, 63]];
  let point = gRaw.point ? gRaw.point.slice() : [160, 110];

  const camX = lerp(ACT1_BASE_SHIFT, CENTER_SHIFT_X, ease(phase(f, 46, 68)));
  a = shiftPose(a, camX, 0);
  b = shiftPose(b, camX, 0);
  point = [point[0] + camX, point[1]];

  if (f <= 52) {
    const act1 = sampleAct1(f);
    const tb = ease(phase(f, 44, 52));
    a = R.blendPosesClean(act1.a, a, tb, a0);
    b = R.blendPosesClean(act1.b, b, tb, b0);
  }
  if (f >= 44 && f <= 54) addCleanStepLift(a, 0, 3.6 * Math.sin(Math.PI * phase(f, 44, 54)));
  if (f >= 53 && f <= 70) addCleanStepLift(a, 0, 3.8 * Math.sin(Math.PI * phase(f, 53, 70)));
  if (f >= 49 && f <= 61) addCleanStepLift(a, 1, 3.6 * Math.sin(Math.PI * phase(f, 49, 61)));
  if (f >= 46 && f <= 58) addCleanStepLift(b, 0, 3.4 * Math.sin(Math.PI * phase(f, 46, 58)));
  if (f >= 50 && f <= 62) addCleanStepLift(b, 1, 3.4 * Math.sin(Math.PI * phase(f, 50, 62)));

  // CLEAR OFF-BALANCE MID-SWEEP FALLING ARC (`F46..58` -> Aspinall visibly tips backward off his feet at F50, ZERO abrupt upright->flat mat jump!)
  if (f >= 46 && f <= 58) {
    const tipT = pulse(f, 46, 52, 58);
    b.lean = (b.lean || 0) - 24.0 * tipT;
    b.head = [b.head[0] + 6.5 * tipT, b.head[1] + 4.0 * tipT];
    b.chin = [b.chin[0] + 6.5 * tipT, b.chin[1] + 4.0 * tipT];
    b.shoulders = b.shoulders.map(pt => [pt[0] + 4.5 * tipT, pt[1] + 3.0 * tipT]);
    // Swept front foot lifts visibly off the mat as Gane reaps!
    addCleanStepLift(b, 0, 9.5 * tipT);
  }

  // ZERO MYSTERY SPINE-FOOT (ramp legT = 1.0 BEFORE F64 slam -> held flat across F62..86!):
  if (f >= 56 && f <= 90) {
    const legT = ease(phase(f, 56, 62)) * (1 - ease(phase(f, 84, 90)));
    for (let j = 0; j < 2; j++) {
      if (b.feet[j][1] < BUILD_MAT_Y - 5.5) {
        const drop = (BUILD_MAT_Y - 3.5 - b.feet[j][1]) * legT;
        const origSole = b.soles[j];
        b.soles[j] = (u, v) => { const pt = origSole(u, v); return [pt[0], pt[1] + drop]; };
        b.feet[j] = [b.feet[j][0], b.feet[j][1] + drop];
        b.ankles[j] = [b.ankles[j][0], b.ankles[j][1] + drop];
        b.knees[j] = [b.knees[j][0], Math.min(BUILD_MAT_Y - 5.0, b.knees[j][1] + drop * 0.72)];
      }
    }
  }

  // Smooth `ride-pound` far-arm transition (`f 84..98`, 14F) so Gane's top pass -> GnP windup never snaps!
  if (f >= 84 && f <= 98) {
    const gStart = shiftPose(R.sampleGrapple(data, looks, CANON_RIDE_POUND_GA, 54, beat, { response: 'yield' }).poses[0], camX, 0);
    const gEnd = shiftPose(R.sampleGrapple(data, looks, CANON_RIDE_POUND_GA, 68, beat, { response: 'yield' }).poses[0], camX, 0);
    const tSm = phase(f, 84, 98);
    R.setArmFlush(a, a0, 1, mix(gStart.hands[1], gEnd.hands[1], tSm), mix(gStart.elbows[1], gEnd.elbows[1], tSm));
  }

  // Landed heavy foreground Muay Thai GnP strikes (`j=0`) by Gane (`a`) at F122 & F138!
  if (f >= 116) {
    const sh0 = a.shoulders[0];
    const headTarg = [b.head[0] - 2.5, b.head[1] - 1.5];
    const windPt = [sh0[0] + 4.0, sh0[1] - 5.0];
    const windPole = [sh0[0] - 6.0, sh0[1] + 11.0];
    const smashPole = [sh0[0] + 0.0, sh0[1] + 13.0];

    let armPt, armPole, drive = 0;
    if (f <= 122) { const t = whipEase(phase(f, 116, 122)); armPt = mix(a.hands[0], headTarg, t); armPole = mix(a.elbows[0], smashPole, t); drive = t; }
    else if (f <= 131) { const t = ease(phase(f, 122, 131)); armPt = mix(headTarg, windPt, t); armPole = mix(smashPole, windPole, t); }
    else if (f <= 138) { const t = whipEase(phase(f, 131, 138)); armPt = mix(windPt, headTarg, t); armPole = mix(windPole, smashPole, t); drive = t; }
    else { armPt = headTarg; armPole = smashPole; drive = 0.65; }
    setArmAnatomical(a, a0, 0, armPt, armPole, R);
    a.frontArm = 0; a.handDrive = [drive, 0];
    if (f === 122 || f === 123 || f === 138 || f === 139) {
      a.impactGlove = { hand: 0, length: (f === 122 || f === 138) ? 1.32 : 1.15, width: (f === 122 || f === 138) ? 1.20 : 1.08 };
    }
    const r1 = pulse(f, 122, 124, 129);
    const r2 = f >= 138 ? Math.min(1, phase(f, 137, 140)) : 0;
    if (r1 > 0.02 || r2 > 0.02) {
      const rr = Math.max(r1, r2);
      b.head = [b.head[0] + 2.4 * rr, b.head[1] + 2.0 * rr];
      b.chin = [b.chin[0] + 2.4 * rr, b.chin[1] + 2.0 * rr];
    }
  }

  a.expression = 'fierce';
  a.roar = ((f >= 62 && f <= 68) || (f >= 119 && f <= 124) || (f >= 135 && f <= 141)) ? 1 : 0; // 20F (+ Act1 6F = 26F / 148F = 17.6% <= 20%!)
  const inHit = (f >= 64 && f <= 72) || (f >= 102 && f <= 108) || (f >= 122 && f <= 129) || f >= 138;
  b.hurt = inHit ? 1 : 0;
  b.expression = f >= 140 ? 'unconscious' : (inHit ? 'hurt' : 'fierce');
  b.roar = 0;

  const impactPt = f >= 116 ? a.fists[0].slice() : (f === 64 || f === 65) ? [b.hip[0], BUILD_MAT_Y - 8] : point;
  const isImpact = f === 64 || f === 65 || f === 102 || f === 122 || f === 123 || f === 138 || f === 139;
  const impactFrame = isImpact ? { phase: (f === 65 || f === 123 || f === 139) ? 1 : 0, ink: '#14080a', accent: '#f5c23b', rim: '#ffffff', cx: impactPt[0], cy: impactPt[1], rot: 0.14 } : null;
  const defenderFlash = (f === 64 || f === 122 || f === 138) ? 0.48 : f === 102 ? 0.42 : (f === 65 || f === 123 || f === 139) ? 0.22 : 0;
  const hitstopJitter = ((f >= 65 && f <= 68) || (f >= 103 && f <= 105) || (f >= 123 && f <= 126) || (f >= 139 && f <= 142)) ? (f % 2 ? 2.4 : -2.0) : 0;
  const defenderSquash = (f === 64 || f === 122 || f === 138) ? { sx: 1.12, sy: 0.88 } : null;
  return { poses: [a, b], point: impactPt, contactMark: isImpact ? impactPt : null, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 1, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// GA9. duel-gane-asp-bjj-pass-arm-triangle (162F) — Aspinall Wins
//      Gane Counter Overhand Right@18 -> Aspinall Duck-Under Level-Change Takedown@55
//      -> Side Control@90 -> BJJ Black-Belt Far-Side Pass@112 -> Arm-Triangle Choke@136 + Visible Double-Tap!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA9ArmTriangleTap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const mirroredLooks = [looks[1], looks[0]];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

  const g0Ref = R.sampleGrapple(data, mirroredLooks, CANON_ARM_TRIANGLE_GA, 0, beat, { response: 'yield' });
  const gRef = mirrorGrappleResult(R.matEntryScene(data, mirroredLooks, CANON_ARM_TRIANGLE_GA, -40, g0Ref, { response: 'yield' }));
  const targetAx = gRef.a.hip[0], targetBx = gRef.b.hip[0];
  const targetAF0 = gRef.a.soles[0](4, 2.3)[0], targetAF1 = gRef.a.soles[1](4, 2.3)[0];
  const targetBF0 = gRef.b.soles[0](4, 2.3)[0];
  const gRefBF1 = gRef.b.soles[1](4, 2.3)[0];
  const targetBF1 = Math.min(gRefBF1, targetBx + 15.5 * bLeg);

  function sampleAct1(fr) {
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
    const impactFrame = isHit ? { phase: f - 18, ink: '#14080a', accent: '#f5c23b', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 } : null;
    return { poses: [a, b], point, contactMark: isHit ? point : null, trail: [], impactFrame, hitstopJitter: f >= 19 && f <= 21 ? (f % 2 ? 2.0 : -1.7) : 0, defenderSquash: f === 18 ? { sx: 1.10, sy: 0.90 } : null, defenderFlash: f === 18 ? 0.44 : f === 19 ? 0.22 : 0, defenderFlashColor: '#ffffff', hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const gf = Math.min(151, f - 10);
  let gRaw;
  if (gf < 60) {
    gRaw = R.matEntryScene(data, mirroredLooks, CANON_ARM_TRIANGLE_GA, gf - 60, g0Ref, { response: 'yield' });
  } else if (gf <= 126) {
    gRaw = R.sampleGrapple(data, mirroredLooks, CANON_ARM_TRIANGLE_GA, gf - 60, beat, { response: 'yield' });
  } else {
    const gLock = R.sampleGrapple(data, mirroredLooks, CANON_ARM_TRIANGLE_GA, 66, beat, { response: 'yield' });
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

  // Clean upright torso length & face-clear hands during level-change takedown (`F39..53`)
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

  // EXPOSE GANE'S FACE ON F55 TAKEDOWN LANDING (`F48..66`) + F96 SIDE CONTROL (`F78..106`) -> ZERO buried head!
  if (f >= 48 && f <= 66) {
    const tdPeek = pulse(f, 48, 55, 66);
    a.head = [a.head[0] - 12.0 * tdPeek, a.head[1] - 6.5 * tdPeek];
    a.chin = [a.chin[0] - 12.0 * tdPeek, a.chin[1] - 6.5 * tdPeek];
  }
  if (f >= 78 && f <= 106) {
    const peekW = pulse(f, 78, 95, 106);
    a.head = [a.head[0] - 12.5 * peekW, a.head[1] - 6.5 * peekW];
    a.chin = [a.chin[0] - 12.5 * peekW, a.chin[1] - 6.5 * peekW];
  }
  // Clean lower-leg separation on F104 back-turn step-over pass!
  if (f >= 98 && f <= 110) {
    const sepW = pulse(f, 98, 104, 110);
    b.knees[0] = [b.knees[0][0], b.knees[0][1] - 5.5 * sepW];
    a.knees[0] = [a.knees[0][0] - 3.5 * sepW, Math.min(BUILD_MAT_Y - 5.0, a.knees[0][1] + 2.5 * sepW)];
  }
  // Keep Aspinall's profile readable during far-side step-over pass (`F104..122`)
  if (f >= 104 && f <= 122) {
    const passW = pulse(f, 104, 112, 122);
    b.head = [b.head[0], b.head[1] - 3.0 * passW];
    b.chin = [b.chin[0], b.chin[1] - 3.0 * passW];
    if (b.turnAngle != null) b.turnAngle *= (1 - 0.55 * passW);
    if (b.chestYaw != null) b.chestYaw *= (1 - 0.45 * passW);
    b.angle = lerp(b.angle || 0, (b.angle || 0) * 0.45, passW);
  }

  // BOLD UNMISTAKABLE RAISED-HAND DOUBLE-TAP (`F138..154`, dark glove lifts HIGH into open black octagon air above Aspinall's back at F143 & F151!)
  function applyTapArm(poseA, poseB, fr) {
    const dropT = ease(phase(fr, 112, 124));
    const tap1 = pulse(fr, 138, 143, 147);
    const tap2 = pulse(fr, 147, 151, 155);
    const tapLift = Math.max(tap1, tap2);
    const restTap = [poseB.shoulders[0][0] + 6.0, poseB.shoulders[0][1] - 1.5];
    const highTap = [poseB.shoulders[0][0] + 6.0, poseB.head[1] - 25.0];
    const targetTap = mix(restTap, highTap, tapLift);
    const targetPole = [poseA.shoulders[0][0] + 6.0, poseA.shoulders[0][1] - 10.0 - 9.0 * tapLift];
    R.setArmFlush(poseA, a0, 0, mix(poseA.hands[0], targetTap, dropT), mix(poseA.elbows[0], targetPole, dropT));
  }
  if (f >= 112 && f <= 155) {
    applyTapArm(a, b, f);
    // Keep F136 hero unobstructed; bring Gane's tapping nearArm (32) cleanly ON TOP during F138..155 double-tap!
    if (f >= 138) {
      layers = [[0, 31], [1, 63], [0, 32]];
    }
  }

  // CLEAN POST-TAP RELEASE & SEPARATION (`F156..177`, 0px seam snap, 0px moonwalk, G2 neck gap <= 20px!)
  if (f > 155) {
    const gPeak = mirrorGrappleResult(armTriangleTap(R.sampleGrapple(data, mirroredLooks, CANON_ARM_TRIANGLE_GA, 66, beat, { response: 'yield' }), 145, 18));
    applyTapArm(gPeak.a, gPeak.b, 155); // Exact F155 arm pose -> 0px T1 snap at F156!
    const relT = ease(phase(f, 155, 174));
    const ax = lerp(gPeak.a.hip[0], a0.hip[0] - 10, relT);
    const bx = lerp(gPeak.b.hip[0], b0.hip[0] + 12, relT);
    const pAF0 = gPeak.a.soles[0](4, 2.3)[0], pAF1 = gPeak.a.soles[1](4, 2.3)[0];
    const pBF0 = gPeak.b.soles[0](4, 2.3)[0], pBF1 = gPeak.b.soles[1](4, 2.3)[0];
    const gAF0 = a0.hip[0] - 10 + 10 * aLeg, gAF1 = a0.hip[0] - 10 - 11 * aLeg;
    const gBF0 = b0.hip[0] + 12 - 10 * bLeg, gBF1 = b0.hip[0] + 12 + 12 * bLeg;

    const aClean = rigBody(a0, [ax, a0.hip[1] + 10.5 * aLeg], 20);
    applyFlatStepLeg(aClean, a0, 0, dashFoot(pAF0, footSegs(pAF0, gAF0, 157, 173, 3.6), f, R), R);
    applyFlatStepLeg(aClean, a0, 1, dashFoot(pAF1, footSegs(pAF1, gAF1, 159, 175, 3.6), f, R), R);
    const ag = guardArmsFor(aClean, plus);
    setArmAnatomical(aClean, a0, 0, plus(aClean.shoulders[0], 6, 12), ag.g0P, R);
    setArmAnatomical(aClean, a0, 1, plus(aClean.shoulders[1], 10, 11), ag.g1P, R);

    const bClean = rigBody(b0, [bx, b0.hip[1]], -4 * relT);
    applyFlatStepLeg(bClean, b0, 0, dashFoot(pBF0, footSegs(pBF0, gBF0, 157, 173, 3.8), f, R), R);
    applyFlatStepLeg(bClean, b0, 1, dashFoot(pBF1, footSegs(pBF1, gBF1, 159, 175, 3.8), f, R), R);
    const bg = guardArmsFor(bClean, plus);
    setArmAnatomical(bClean, b0, 0, mix(bg.g0W, plus(bClean.shoulders[0], -2, 12), relT), bg.g0P, R);
    setArmAnatomical(bClean, b0, 1, mix(bg.g1W, plus(bClean.shoulders[1], -10, 9), relT), bg.g1P, R);

    if (f <= 169) {
      const tb = ease(phase(f, 155, 169));
      a = R.blendPosesClean(gPeak.a, aClean, tb, a0);
      b = R.blendPosesClean(gPeak.b, bClean, tb, b0);
      // Keep BOTH fighters' heads solidly attached to spine top during release rise blend (G2 gap <= 16px on P0 & P1!)
      for (const p of [a, b]) {
        const sT = p.size?.torso || 1.0, pd = p.d || 1, lRad = (p.lean || 0) * Math.PI / 180;
        const spineTop = [p.hip[0] + pd * 21.0 * sT * Math.sin(lRad), p.hip[1] - 21.0 * sT * Math.cos(lRad)];
        const hx = p.head[0] - spineTop[0], hy = p.head[1] - spineTop[1], hd = Math.hypot(hx, hy) || 1;
        if (hd > 16.0 * sT) {
          const s = (16.0 * sT) / hd;
          const nh = [spineTop[0] + hx * s, spineTop[1] + hy * s];
          p.chin = [p.chin[0] + (nh[0] - p.head[0]), p.chin[1] + (nh[1] - p.head[1])];
          p.head = nh;
        }
      }
      // Keep releasing feet stepping with clean lift (0px M1/M2 moonwalk!)
      const liftArc = 3.4 * Math.sin(Math.PI * phase(f, 156, 170));
      addCleanStepLift(a, 0, liftArc); addCleanStepLift(a, 1, liftArc);
      addCleanStepLift(b, 0, liftArc); addCleanStepLift(b, 1, liftArc);
    } else {
      a = aClean; b = bClean;
    }
    enforcePairElbows(a, a0, b, b0, R, f <= 167, false);
    order = [1, 0];
    layers = [[1, 63], [0, 63]];
  }

  b.expression = f <= 164 ? 'fierce' : 0;
  b.roar = (f >= 130 && f <= 146) ? 1 : 0; // 17F / 178F = 9.6%
  const inSqueeze = f >= 125 && f <= 164;
  a.hurt = (f >= 54 && f <= 66) || inSqueeze ? 1 : 0;
  a.expression = (f >= 148 && f <= 156) ? 'unconscious' : (a.hurt ? 'hurt' : (f <= 160 ? 'fierce' : 0));
  a.roar = 0;

  // Clean crimson choke compression aura at F136..137 (NO harsh punch-starburst clash on a submission!)
  const chokePt = f >= 125 ? a.head.slice() : point;
  const isChokeFlash = f === 136 || f === 137;
  const impactFrame = isChokeFlash ? { phase: f - 136, ink: '#0b1020', accent: '#f87171', rim: '#cbd5e1', glow: 'rgba(239,68,68,0.22)', glow2: 'rgba(252,165,165,0.08)', cx: chokePt[0], cy: chokePt[1], rot: 0.12 } : null;
  const defenderFlash = f === 136 ? 0.20 : f === 137 ? 0.10 : 0;
  const hitstopJitter = f >= 135 && f <= 142 ? (f % 2 ? 1.7 : -1.4) : 0;
  return { poses: [a, b], point: chokePt, contactMark: null, trail: [], impactFrame, hitstopJitter, defenderSquash: null, defenderFlash, defenderFlashColor: '#fca5a5', hitVictim: 0, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// GA10. duel-gane-asp-scramble-guillotine-tap (140F) — Gane Wins
//       Aspinall Jab@18 + Low Double-Leg Shot@36 -> Gane wraps 81" Front Headlock@44
//       -> 3-Stage High-Elbow Standing Guillotine Crank (`F46..108`) with EXPOSED Aspinall Face
//       + Visible Double-Tap on Gane's Bordeaux Shorts (`F86..108`) + Clean Custom Release (`F109..139`)!
// ═════════════════════════════════════════════════════════════════════════════
function duelGA10StandingGuillotineTap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];

  const gRef = R.sampleGrapple(data, looks, CANON_GUILLOTINE_GA, 22, beat, { response: 'yield' });
  const targetAx = gRef.poses[0].hip[0], targetBx = gRef.poses[1].hip[0];
  const targetAF0 = gRef.poses[0].soles[0](4, 2.3)[0], targetAF1 = gRef.poses[0].soles[1](4, 2.3)[0];
  const targetBF0 = gRef.poses[1].soles[0](4, 2.3)[0], targetBF1 = gRef.poses[1].soles[1](4, 2.3)[0];
  const jabBx = Math.min(targetBx + 10, a0.hip[0] + 50 * bLeg);
  const jabBF0 = bf0 + (jabBx - b0.hip[0]), jabBF1 = bf1 + (jabBx - b0.hip[0]);

  function sampleAct1(fr) {
    const bJW = pulse(fr, 8, 18, 26);
    const bSh = ease(phase(fr, 24, 38));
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
    const gf = Math.min(74, fr - 20);
    const g = R.sampleGrapple(data, looks, CANON_GUILLOTINE_GA, gf, beat, { response: 'yield' });
    let [a, b] = g.poses;
    if (fr <= 50) {
      const act1 = sampleAct1(fr);
      const tb = ease(phase(fr, 42, 50));
      a = R.blendPosesClean(act1.a, a, tb, a0);
      b = R.blendPosesClean(act1.b, b, tb, b0);
    }
    if (fr >= 42 && fr <= 52) addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(fr, 42, 52)));
    if (fr >= 45 && fr <= 55) addCleanStepLift(b, 1, 3.6 * Math.sin(Math.PI * phase(fr, 45, 55)));

    if (fr >= 46) {
      const lockIn = ease(phase(fr, 46, 62));
      const crankUp = ease(phase(fr, 58, 84));
      const sinkDeep = ease(phase(fr, 78, 104));
      const tapPhase = phase(fr, 86, 108);

      const pullBackX = -5.5 * crankUp - 2.5 * sinkDeep;
      const pullUpY = -3.0 * crankUp + 2.0 * sinkDeep;
      a.lean = (a.lean || 0) - 11.0 * crankUp - 4.0 * sinkDeep;
      a.hip = [a.hip[0] + 2.5 * crankUp - 2.0 * sinkDeep, a.hip[1] + 3.0 * sinkDeep];
      a.head = [a.head[0] + pullBackX, a.head[1] + pullUpY];
      a.chin = [a.chin[0] + pullBackX, a.chin[1] + pullUpY];
      a.shoulders = a.shoulders.map(pt => [pt[0] + pullBackX * 0.65, pt[1] + pullUpY * 0.5]);
      a.knees[0] = [a.knees[0][0] + 2.5 * crankUp, Math.min(BUILD_MAT_Y - 8, a.knees[0][1] + 2.5 * sinkDeep)];

      const expX = 12.5 * lockIn;
      const expY = -4.5 * lockIn + 2.5 * crankUp + 1.5 * sinkDeep;
      b.head = [b.head[0] + expX, b.head[1] + expY];
      b.chin = [b.chin[0] + expX, b.chin[1] + expY];
      b.hip = [b.hip[0] + 4.0 * lockIn + 3.0 * sinkDeep, b.hip[1] + 6.0 * crankUp + 6.0 * sinkDeep];
      b.knees = b.knees.map((k, idx) => [k[0] + 3.5 * lockIn, Math.min(BUILD_MAT_Y - 4.0, k[1] + (idx === 0 ? 8.0 : 5.5) * crankUp + 5.0 * sinkDeep)]);
      b.shoulders = b.shoulders.map(pt => [pt[0] + 7.5 * lockIn + 1.5 * sinkDeep, pt[1] + 2.0 * crankUp + 2.5 * sinkDeep]);

      // HIGH-ELBOW GUILLOTINE FOREGROUND WRAP: anchor Gane's near shoulder (`0`) solidly on the outer-left side of his torso so the arm visibly bridges across his chest & wraps OVER Aspinall's neck (ZERO stump look!)
      const outerShX = Math.min(a.shoulders[0][0], a.hip[0] - 5.5);
      a.shoulders[0] = [lerp(a.shoulders[0][0], outerShX, lockIn), a.shoulders[0][1]];
      const neckAnchor = [b.chin[0] - 4.0, b.chin[1] + 4.0];
      const highElb = [a.shoulders[0][0] + 13.5, a.shoulders[0][1] + 7.5 - 4.0 * crankUp];
      R.setArmFlush(a, a0, 0, mix(a.hands[0], neckAnchor, lockIn), mix(a.elbows[0], highElb, lockIn));
      R.setArmFlush(a, a0, 1, mix(a.hands[1], [neckAnchor[0] - 3.0, neckAnchor[1] + 2.0], lockIn), mix(a.elbows[1], [a.shoulders[1][0] + 5.0, a.shoulders[1][1] + 12.0], lockIn));

      // BOLD UNMISTAKABLE LIFTED-HAND DOUBLE-TAP (`F84..108`, blue glove swings +14px UP & +8px BACK into clear open space!)
      const tap1 = pulse(fr, 84, 90, 95);
      const tap2 = pulse(fr, 95, 100, 106);
      const tapLift = Math.max(tap1, tap2);
      const tapRest = [a.hip[0] + 5.0, a.hip[1] - 1.0];
      const tapHigh = [a.hip[0] + 14.0, a.hip[1] - 16.0];
      const tapHand = fr >= 84
        ? mix(tapRest, tapHigh, tapLift)
        : [neckAnchor[0] + 2.0, neckAnchor[1] + 6.0];
      R.setArmFlush(b, b0, 0, tapHand, [b.shoulders[0][0] + 6.0, b.shoulders[0][1] + 13.0 - 4.0 * tapLift]);
      R.setArmFlush(b, b0, 1, [a.hip[0] + 8.0, a.hip[1] + 6.0], [b.shoulders[1][0] + 4.0, b.shoulders[1][1] + 15.0]);
    }
    return { g, a, b };
  }

  if (f <= 41) {
    const { a, b } = sampleAct1(f);
    const point = f <= 26 ? b.fists[1].slice() : b.shoulders[0].slice();
    const isHit = f === 18;
    const impactFrame = isHit ? { phase: 0, ink: '#0b1020', accent: '#ef4444', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 } : null;
    return { poses: [a, b], point, contactMark: isHit ? point : null, trail: [], impactFrame, hitstopJitter: 0, defenderSquash: null, defenderFlash: isHit ? 0.42 : 0, defenderFlashColor: '#ffffff', hitVictim: 0, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  let a, b, gLayers, gOrder;
  if (f <= 108) {
    const res = sampleChokePose(f);
    a = res.a; b = res.b;
    // INTERLEAVED CANONICAL LAYERS: [Gane body+head+legs+farArm(31)] -> [Aspinall full(63)] -> [Gane foreground choking nearArm(32)]!
    gOrder = [0, 1];
    gLayers = [[0, 31], [1, 63], [0, 32]];
  } else {
    const peak = sampleChokePose(108);
    const relT = ease(phase(f, 108, 128));
    const ax = lerp(peak.a.hip[0], a0.hip[0] - 8, relT);
    const bx = lerp(peak.b.hip[0], b0.hip[0] + 4, relT);

    const aClean = rigBody(a0, [ax, a0.hip[1]], -4 * relT);
    applyFlatStepLeg(aClean, a0, 0, dashFoot(peak.a.soles[0](4, 2.3)[0], footSegs(peak.a.soles[0](4, 2.3)[0], af0 - 8, 110, 125, 3.0), f, R), R);
    applyFlatStepLeg(aClean, a0, 1, dashFoot(peak.a.soles[1](4, 2.3)[0], footSegs(peak.a.soles[1](4, 2.3)[0], af1 - 8, 113, 128, 3.0), f, R), R);
    const ag = guardArmsFor(aClean, plus);
    setArmAnatomical(aClean, a0, 0, mix(ag.g0W, plus(aClean.shoulders[0], 2, 13), relT), ag.g0P, R);
    setArmAnatomical(aClean, a0, 1, mix(ag.g1W, plus(aClean.shoulders[1], 10, 11), relT), ag.g1P, R);

    const bClean = rigBody(b0, [bx, b0.hip[1] + 10.5 * bLeg], 22);
    applyFlatStepLeg(bClean, b0, 0, dashFoot(peak.b.soles[0](4, 2.3)[0], footSegs(peak.b.soles[0](4, 2.3)[0], bf0 + 4, 111, 126, 3.0), f, R), R);
    applyFlatStepLeg(bClean, b0, 1, dashFoot(peak.b.soles[1](4, 2.3)[0], footSegs(peak.b.soles[1](4, 2.3)[0], bf1 + 4, 114, 129, 3.0), f, R), R);
    const bg = guardArmsFor(bClean, plus);
    setArmAnatomical(bClean, b0, 0, plus(bClean.shoulders[0], -6, 12), bg.g0P, R);
    setArmAnatomical(bClean, b0, 1, plus(bClean.shoulders[1], -10, 11), bg.g1P, R);

    if (f <= 120) {
      const tb = ease(phase(f, 108, 120));
      a = R.blendPosesClean(peak.a, aClean, tb, a0);
      b = R.blendPosesClean(peak.b, bClean, tb, b0);
      // Keep Gane's front foot 100% FLAT (`pitch: 0`, zero clawed tiptoe at F114!) WITH a clean 3.2px step-lift arc (0px M1 moonwalk!)
      const relLift = 3.2 * Math.sin(Math.PI * phase(f, 109, 120));
      applyFlatStepLeg(a, a0, 0, { x: a.soles[0](4, 2.3)[0], y: BUILD_MAT_Y - 0.6 - relLift, pitch: 0, grounded: relLift < 0.8 }, R);
    } else {
      a = aClean; b = bClean;
    }
    enforcePairElbows(a, a0, b, b0, R);
    gOrder = [1, 0];
    gLayers = [[1, 63], [0, 63]];
  }

  a.expression = f <= 124 ? 'fierce' : 0;
  a.roar = (f >= 64 && f <= 80) ? 1 : 0; // 17F / 140F = 12.1%
  const inChoke = f >= 44 && f <= 130;
  b.hurt = inChoke ? 1 : 0;
  b.expression = (f >= 88 && f <= 108) ? 'unconscious' : (inChoke ? 'hurt' : 0);
  b.roar = 0;

  const point = [b.chin[0] - 3, b.chin[1] + 2];
  const isChokePeak = f === 68 || f === 69;
  const impactFrame = isChokePeak ? { phase: f - 68, ink: '#14080a', accent: '#f87171', rim: '#cbd5e1', glow: 'rgba(239,68,68,0.22)', glow2: 'rgba(252,165,165,0.08)', cx: point[0], cy: point[1], rot: -0.14 } : null;
  const defenderFlash = f === 68 ? 0.20 : f === 69 ? 0.10 : 0;
  const hitstopJitter = f >= 68 && f <= 76 ? (f % 2 ? 1.6 : -1.4) : 0;
  return { poses: [a, b], point, contactMark: null, trail: [], impactFrame, hitstopJitter, defenderSquash: null, defenderFlash, defenderFlashColor: '#fca5a5', hitVictim: 1, response, order: gOrder, layers: gLayers };
}

export function sampleDuelGaneAspinallB(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  if (skillId === 'duel-gane-asp-feint-blast-double-gnp')   return duelGA6BlastDoubleGnp(data, looks, f, beat, response, R);
  if (skillId === 'duel-gane-asp-kick-catch-trip-gnp')      return duelGA7KickCatchTripGnp(data, looks, f, beat, response, R);
  if (skillId === 'duel-gane-asp-clinch-trip-elbows-tko')   return duelGA8MuayThaiClinchSweepTko(data, looks, f, beat, response, R);
  if (skillId === 'duel-gane-asp-bjj-pass-arm-triangle')    return duelGA9ArmTriangleTap(data, looks, f, beat, response, R);
  if (skillId === 'duel-gane-asp-scramble-guillotine-tap')  return duelGA10StandingGuillotineTap(data, looks, f, beat, response, R);
  return null;
}
