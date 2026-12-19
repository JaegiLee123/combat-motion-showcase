// fighter-signatures-michelpereira.js — Michel Pereira ("Demolidor" · UFC 10W · ZFN 05 · 185cm · 93kg · 4oz MMA Gloves)
// Bespoke 6-Signature Acrobatic Showman Suite — v2.0 Full 60fps Seamless Overhaul (Mr. Satan+ Benchmark · T1~T3 0-Pop Certified):
//   MP1. sig-michel-flying-knee-right  (98F)  : Capoeira Crouch -> Continuous Takeoff Scissor Flying Spear Knee -> Cushioned Land -> Demolidor Right
//   MP2. sig-michel-liver-blitz-hook   (98F)  : UFC 299 61s Blitz — Zero-Pop Liver Front Teep -> Left Liver Hook -> Chin Overhand -> Showman Shimmy
//   MP3. sig-michel-superman-low-cross (98F)  : Showtime Knee-Fake -> Airborne Scorpion Superman Punch -> 360° Capoeira Backspin Elbow -> Cross!!
//   MP4. sig-michel-karate-question-kick(81F) : Karate Black Belt Signature — Canonical `sampleStrike` (`question-kick`) Lead Feint -> Head High Kick
//   MP5. sig-michel-potieria-guillotine(105F) : UFC 301 54s Finish — Canonical `R.sampleGrapple` (`guillotine`) Standing High-Elbow Guillotine Choke
//   MP6. sig-michel-demolidor-suplex   (147F) : Bespoke Bidirectional 3D-Interleaved High-Arch Bear-Hug Suplex -> 100% Forward-Only 2-Hit Mount GnP KO
//
// Standards:
//   - T1~T3 Temporal Continuity: 0 foot/arm teleports, 0 `ensureShortsSafe` leg drops, 0 early kick freezes, 0 mount rewind snaps!
//   - Zero copy-paste with Hwang In-su (`MP6` bespoke 3D-interleaved bear-hug suplex + `MP3` canonical 360° Capoeira backspin!)
//   - Zero inverted elbows (`enforcePairElbows`) · Zero moonwalk (`M1/M2 = 0`) · Full G0~G8 PASS across yield / guard / evade & d = ±1

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { fighterParts as P, detailParts as D } from './fighter-pixels.js?v=20261219_224021_gemini';
import { sampleStrike } from './skill-strikes.js?v=20261219_224021_gemini';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// 3D-Interleaved Bear-Hug & High-Arch Suplex Layers (Michel body behind lifted opponent, roaring HEAD + NEAR ARM cleanly in front!)
const BEARHUG_HOIST_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, 63],
  [0, P.head | P.nearArm],
];

const CANON_QUESTION_KICK_MICHEL = {
  id: 'question-kick', base: 'kickboxing', tier: 3, count: 81, hit: 47, hold: 3,
  beats: [
    { kind: 'feint', frame: 23, power: 1, hand: 0, hold: 3, start: 0,  end: 37 },
    { kind: 'high',  frame: 47, power: 3, hand: 0, hold: 3, start: 37, end: 80 },
  ],
};
const CANON_GUILLOTINE_MICHEL = {
  id: 'guillotine', base: 'common', tier: 2, count: 105,
  beats: [b('clinch', 22, 1, 0, 3), b('choke', 48, 3, 0, 26)],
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

function enforcePairElbows(a, a0, b, b0, R, skipAttackerSpin = false) {
  if (!skipAttackerSpin) {
    enforceAnatomicalElbow(a, a0, 0, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  }
  enforceAnatomicalElbow(b, b0, 0, R);
  enforceAnatomicalElbow(b, b0, 1, R);
}

function swingArc(p0, p1, t, dropY = 14) {
  const s = Math.max(0, Math.min(1, t));
  return [
    p0[0] + (p1[0] - p0[0]) * s,
    p0[1] + (p1[1] - p0[1]) * s + Math.sin(Math.PI * s) * dropY,
  ];
}

// Rotation-invariant athletic foot helper (bidirectional d = ±1, zero ballerina toe-point!)
function setAthleticFootMP(p, j, knee, foot, deltaDeg = -8) {
  const d = p.d || 1;
  const kPt = [knee[0], Math.min(BUILD_MAT_Y - 3, knee[1])];
  let fPt = [foot[0], Math.min(BUILD_MAT_Y - 1, foot[1])];
  const sdx = fPt[0] - kPt[0], sdy = fPt[1] - kPt[1], slen = Math.hypot(sdx, sdy);
  if (slen < 16.5) {
    const ux = slen > 0.1 ? sdx / slen : d * 0.82;
    const uy = slen > 0.1 ? sdy / slen : 0.57;
    fPt = [kPt[0] + ux * 17.0, Math.min(BUILD_MAT_Y - 1, kPt[1] + uy * 17.0)];
  }
  p.knees[j] = kPt;
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const grounded = fPt[1] >= 137.5;
  const buildSole = (pitch) => {
    const ball = [fPt[0] + d * 4 * scale, fPt[1] + 2.3];
    const rot = local(ball, d, pitch);
    return (u, v) => {
      const pt = rot((u - 4) * scale, v - 2.3);
      return grounded ? [pt[0], Math.min(BUILD_MAT_Y, pt[1])] : pt;
    };
  };
  let shinAng = Math.atan2(fPt[1] - kPt[1], (fPt[0] - kPt[0]) * d) * 180 / Math.PI;
  let sole = buildSole(shinAng - 90 + deltaDeg);
  for (let it = 0; it < 3; it++) {
    const an = sole(-1.45, -4.9);
    shinAng = Math.atan2(an[1] - kPt[1], (an[0] - kPt[0]) * d) * 180 / Math.PI;
    sole = buildSole(shinAng - 90 + deltaDeg);
  }
  p.feet[j] = fPt;
  p.soles[j] = sole;
  p.ankles[j] = sole(-1.45, -4.9);
}

function fixBlendAirFeetMP(p) {
  for (let j = 0; j < 2; j++) {
    if (p.soles[j](4, 2.3)[1] < 137.5) {
      setAthleticFootMP(p, j, p.knees[j], p.feet[j], -8);
    }
  }
}

// Smooth 4-stage continuous kick trajectory (ZERO `ensureShortsSafe` leg drops, ZERO early-freeze, ZERO landing pop!)
function applySmoothKickLeg(a, a0, j, f, cfg, R) {
  const { setKickLeg, placeLeg, phase, ease, mix } = R;
  const {
    fStart, fChamber, fHit, fHoldEnd, fRetract, fEnd,
    startPt, chamberPt, targetPt, landPt,
    ankleDev = 20, useHeel = false, maxSpan = 1.09,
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
    footPt = [targetPt[0] + (a.d || 1) * 1.5 * Math.sin(Math.PI * t), targetPt[1]];
    straightB = 0.96;
    curDev = ankleDev;
  } else if (f <= fRetract) {
    const t = ease(phase(f, fHoldEnd, fRetract));
    footPt = mix(targetPt, chamberPt, t);
    straightB = 0.96 - 0.82 * t;
    curDev = Math.round(ankleDev * (1.0 - 0.35 * t));
  } else {
    const t = ease(phase(f, fRetract, fEnd));
    footPt = mix(chamberPt, landPt, t);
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

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (6 Bespoke Michel Pereira Acrobatic Showman Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const MICHEL_PEREIRA_SIGNATURE_DEFS = [
  {
    id: 'sig-michel-flying-knee-right',
    ownerId: 'michel_pereira',
    ownerKo: '미첼 페레이라',
    ko: '[미첼 페레이라] 데몰리도르 플라잉 니 → 오른손 원펀치!!',
    tier: 6,
    count: 98,
    description: 'UFC 로체스터 대니 로버츠 R1 1:47 KO의 상징. 카포에라 저중심 압착에서 무끊김 도약으로 공중 시저 플라잉 스피어 니를 턱에 꽂고, 탄력 있게 쿠션 착지한 직후 데몰리도르 오른손 스트레이트로 끝낸다.',
    beats: [b('knee', 30, 4, 1, 4), b('straight', 60, 4, 0, 6)],
    poses: [
      [0, '카포에라 징가 대치'],
      [14, '저중심 도약 압착'],
      [30, '★1타 · 공중 시저 플라잉 니!!'],
      [41, '탄력 쿠션 양발 착지'],
      [52, '오른손 힙 토크 장전'],
      [60, '★2타 · 데몰리도르 오른손 원펀치!!'],
      [74, '팔로우스루 넉백'],
      [97, '징가 가드 복귀'],
    ],
    afterimage: { windows: [[24, 34], [56, 65]], trails: [[3, '#14532d', 0.22], [2, '#ca8a04', 0.34], [1, '#facc15', 0.48]] },
    slamFrames: [],
  },
  {
    id: 'sig-michel-liver-blitz-hook',
    ownerId: 'michel_pereira',
    ownerKo: '미첼 페레이라',
    ko: '[미첼 페레이라] UFC 299 61초 폭격 (리버 팁킥 → 바디 훅 → 턱 강타!!)',
    tier: 6,
    count: 98,
    description: 'UFC 299 올렉시에이추크 R1 1:01 퍼포먼스 보너스의 폭격 시퀀스. 무끊김 명치·간장 프론트 팁킥으로 상체를 접은 뒤, 전진 리버 바디 훅과 턱 강타 오른손 오버핸드 훅, 브라질 쇼맨 징가 리듬으로 마무리한다.',
    beats: [b('front', 26, 3, 0, 3), b('body', 46, 3, 1, 3), b('hook', 68, 4, 0, 6)],
    poses: [
      [0, '카포에라 징가 대치'],
      [20, '앞발 하이 체임버'],
      [26, '★1타 · 명치/리버 프론트 팁킥!'],
      [38, '전진 돌파 착지'],
      [46, '★2타 · 왼손 리버 바디 훅!'],
      [59, '오른손 딥 코일'],
      [68, '★3타 · 턱 강타 오버핸드 훅!!'],
      [97, '징가 쇼맨 가드 복귀'],
    ],
    afterimage: { windows: [[22, 30], [43, 50], [64, 73]], trails: [[3, '#14532d', 0.22], [2, '#ca8a04', 0.34], [1, '#facc15', 0.48]] },
    slamFrames: [],
  },
  {
    id: 'sig-michel-superman-low-cross',
    ownerId: 'michel_pereira',
    ownerKo: '미첼 페레이라',
    ko: '[미첼 페레이라] 슈퍼맨 펀치 → 360° 카포에라 백스핀 백피스트!!',
    tier: 6,
    count: 98,
    description: 'ROAD FC 한국 3연승 & UFC 쇼타임 하이라이트! 앞무릎 킥 페이크 직후 스콜피온 테일 공중 슈퍼맨 펀치를 턱에 꽂고, 착지 관성 그대로 360° 전신 회전 카포에라 백스핀 백피스트로 상대를 날려버린다.',
    beats: [b('straight', 28, 4, 0, 4), b('backfist', 60, 4, 1, 6)],
    poses: [
      [0, '카포에라 징가 대치'],
      [13, '앞무릎 킥 페이크'],
      [28, '★1타 · 공중 슈퍼맨 펀치!!'],
      [39, '양발 쿠션 착지'],
      [53, '360° 카포에라 전신 백스핀'],
      [60, '★필살 · 360° 회전 백피스트!!'],
      [72, '대형 넉백 팔로우스루'],
      [97, '징가 가드 복귀'],
    ],
    afterimage: { windows: [[22, 33], [51, 66]], trails: [[3, '#14532d', 0.22], [2, '#ca8a04', 0.34], [1, '#facc15', 0.48]] },
    slamFrames: [],
  },
  {
    id: 'sig-michel-karate-question-kick',
    ownerId: 'michel_pereira',
    ownerKo: '미첼 페레이라',
    ko: '[미첼 페레이라] 가라테 로우킥 페이크 → 퀘스천 마크 하이킥!!',
    tier: 6,
    count: 81,
    description: '가라테 블랙벨트 미첼 페레이라의 정통 퀘스천 마크 킥! 앞발 로우킥 체임버 페이크로 상대 가드를 하단으로 끌어내린 직후, 공중 골반 반전("?") 궤적으로 가드 위 관자놀이를 채찍처럼 강타해 크게 날려버린다.',
    beats: [b('feint', 23, 1, 0, 3), b('high', 47, 4, 0, 4)],
    poses: [
      [0, '카포에라 징가 대치'],
      [14, '스텝인 로우 체임버 개시'],
      [23, '★로우킥 페이크 · 상대 하단 가드 유도!'],
      [36, '공중 골반 반전("?") 하이 체임버'],
      [47, '★퀘스천 마크 헤드 하이킥 직격!!'],
      [56, '대형 헤드스냅 넉백'],
      [64, '착지·회수'],
      [80, '징가 가드 복귀'],
    ],
    afterimage: { windows: [[41, 53]], trails: [[3, '#14532d', 0.24], [2, '#ca8a04', 0.36], [1, '#facc15', 0.50]] },
    slamFrames: [],
  },
  {
    id: 'sig-michel-potieria-guillotine',
    ownerId: 'michel_pereira',
    ownerKo: '미첼 페레이라',
    ko: '[미첼 페레이라] UFC 301 54초 스탠딩 하이엘보 길로틴 초크!!',
    tier: 6,
    count: 105,
    description: 'UFC 301 리우데자네이루 이호르 포티에리아 R1 0:54 POTN 피니시(정본 guillotine 파생). 숙여 파고드는 상대의 목을 겨드랑이 깊숙이 포획해 상체를 젖히는 하이엘보 스탠딩 길로틴으로 탭아웃을 받아낸다.',
    beats: [b('clinch', 22, 2, 0, 3), b('choke', 48, 4, 0, 26)],
    poses: [
      [0, '카포에라 징가 대치'],
      [15, '상대 숙임 진입 · 목 포획'],
      [22, '★하이엘보 길로틴 목 잠금'],
      [36, '양손 그립 클라스프'],
      [48, '★깊은 힙 아치 초크 크랭크!!'],
      [64, '상대 다급한 손목 방어'],
      [89, '초크 해제 · 분리'],
      [104, '징가 가드 복귀'],
    ],
    afterimage: { windows: [[18, 28]], trails: [[3, '#14532d', 0.22], [1, '#facc15', 0.44]] },
    slamFrames: [],
  },
  {
    id: 'sig-michel-demolidor-suplex',
    ownerId: 'michel_pereira',
    ownerKo: '미첼 페레이라',
    ko: '[미첼 페레이라] 데몰리도르 하이아치 베어허그 슬램 → 2연 해머피스트 KO!!',
    tier: 6,
    count: 147,
    description: '황인수의 더블레그와 완전히 차별화된 미첼 전용 괴력 3D 교차 베어허그! 상대를 가슴 위로 수직 끌어올리는 고각 하이아치 리프트 후 매트에 내리꽂고, 전경 오른팔 2연속 마운트 해머피스트 KO로 경기를 끝낸다.',
    beats: [b('shoot', 22, 2, 0, 3), b('lift', 42, 3, 0, 3), b('slam', 58, 4, 0, 6), b('pound', 84, 4, 0, 5), b('pound', 116, 4, 0, 6)],
    poses: [
      [0, '카포에라 징가 대치'],
      [22, '★양손 3D 베어허그 포획'],
      [42, '★고각 하이아치 파워 리프트!!'],
      [58, '★데몰리도르 매트 파쇄 슬램!!'],
      [76, '전경 오른팔 하이 해머 와인드업'],
      [84, '★1차 마운트 해머피스트!!'],
      [108, '2차 하이 레인지 코일'],
      [116, '★2차 피니시 해머피스트 KO!!'],
    ],
    afterimage: { windows: [[40, 61], [80, 88], [112, 121]], trails: [[3, '#14532d', 0.22], [1, '#facc15', 0.46]], both: true },
    slamFrames: [58, 84, 116],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SHARED BIDIRECTIONAL (d = ±1) 3D-INTERLEAVED DEMOLIDOR BEAR-HUG & MOUNT BUILDERS
// ═════════════════════════════════════════════════════════════════════════════
function buildDemolidorCarryPair(a0, b0, looks, liftAmt, R) {
  const { rigBody, placeLeg, seated, setFistExact, plus, MAT_Y } = R;
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const aLeg = a0.size?.leg || 1;
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepX = Math.max(44, Math.round(baseGap - 28));
  const aHipX = a0.hip[0] + d * (stepX + 10 * liftAmt);
  const aHipY = a0.hip[1] + (13 - 13 * liftAmt) * aLeg;
  const a = rigBody(a0, [aHipX, aHipY], 24 - 26 * liftAmt, { headDelta: -6 * (1 - liftAmt) });
  placeLeg(a, a0, 0, [aHipX + d * 18, 140.2], 0, true, 18);
  placeLeg(a, a0, 1, [aHipX - d * 18, 140.4], 0, true, 18);

  const bHipX = a.shoulders[0][0] + d * (20 + 4 * liftAmt);
  const bHipY = a.shoulders[0][1] + 5 - 18 * liftAmt;
  const b = seated(
    looks[1], bd, [bHipX, bHipY], -18 - 46 * liftAmt,
    [[-10 * d, 12], [-16 * d, 14]],
    [[-18 * d, 25], [-24 * d, 27]],
    [[-10 * d, -8], [-6 * d, -4]]
  );
  b.pelvis = -14 - 38 * liftAmt;
  b.belt = local(b.hip, b.d, b.pelvis);
  setAthleticFootMP(b, 0, [bHipX - d * 10, Math.min(MAT_Y - 5, bHipY + 12)], [bHipX - d * 18, Math.min(MAT_Y - 2, bHipY + 25)], -10);
  setAthleticFootMP(b, 1, [bHipX - d * 16, Math.min(MAT_Y - 4, bHipY + 14)], [bHipX - d * 24, Math.min(MAT_Y - 1, bHipY + 27)], -8);

  // Victim arms defensively braced forward-down with anatomical posterior elbow poles (posterior for bd is -bd = +d!)
  setArmAnatomical(b, b0, 0, plus(b.head, -d * 10, 8), plus(b.shoulders[0], d * 6, 14), R);
  setArmAnatomical(b, b0, 1, plus(b.head, -d * 5, 11), plus(b.shoulders[1], d * 8, 14), R);

  // Michel's near arm (j=0) wraps physically OVER victim's waist; far arm (j=1) locks chest
  setFistExact(a, a0, 0, plus(b.hip, d * 4, 2), plus(a.shoulders[0], -d * 4, 15));
  setFistExact(a, a0, 1, plus(b.shoulders[0], -d * 2, 6), plus(a.shoulders[1], -d * 2, 14));
  enforcePairElbows(a, a0, b, b0, R);

  a.grip = 0.96;
  a.expression = liftAmt > 0.35 ? 'fierce' : 0;
  b.hurt = 1;
  b.expression = 'hurt';
  b.matContact = 0.25;
  return [a, b];
}

function buildDemolidorMountGnP(a0, b0, looks, pCoil, pHit, f, hit1F, hit2F, R, armTargetOverride = null, useSmashPunch = false) {
  const { seated, plus, mix, ease, phase, pulse, MAT_Y } = R;
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const midX = (a0.hip[0] + b0.hip[0]) * 0.5;
  const bHipX = midX + d * 20;
  const b = seated(
    looks[1], bd, [bHipX, 134], -78,
    [[-18 * d, -6], [-26 * d, -3]],
    [[-32 * d, 5], [-40 * d, 5]],
    [[-12 * d, -12], [-6 * d, -8]]
  );
  b.pelvis = -58;
  b.belt = local(b.hip, b.d, b.pelvis);
  setAthleticFootMP(b, 0, [bHipX - d * 18, 128], [bHipX - d * 30, MAT_Y - 1], 0);
  setAthleticFootMP(b, 1, [bHipX - d * 26, 130], [bHipX - d * 40, MAT_Y - 1], 0);

  // Defender head bounce on both smashes + arms collapse cleanly forward beside torso on 2nd KO smash (ZERO G8 ponytail glove!)
  const bounce = Math.max(pulse(f, hit1F - 1, hit1F + 1, hit1F + 7), pulse(f, hit2F - 1, hit2F + 1, hit2F + 8));
  if (bounce > 0.02) {
    b.head = [b.head[0] + d * 2.0 * bounce, b.head[1] + 1.6 * bounce];
    b.chin = [b.chin[0] + d * 2.0 * bounce, b.chin[1] + 1.6 * bounce];
  }
  const koLimpT = f >= hit2F - 1 ? ease(phase(f, hit2F - 1, hit2F + 6)) : 0;
  const defBr0 = plus(b.head, -d * 8, 2);
  const defBr1 = plus(b.head, -d * 2, 6);
  const defKo0 = [b.shoulders[0][0] + bd * 14, Math.min(138.0, b.shoulders[0][1] + 5)];
  const defKo1 = [b.shoulders[1][0] + bd * 10, Math.min(138.0, b.shoulders[1][1] + 6)];
  setArmAnatomical(b, b0, 0, mix(defBr0, defKo0, koLimpT), plus(b.shoulders[0], d * 6, 12), R);
  setArmAnatomical(b, b0, 1, mix(defBr1, defKo1, koLimpT), plus(b.shoulders[1], d * 8, 12), R);

  b.matContact = 1;
  b.hurt = 1;
  b.expression = f >= hit2F + 1 ? 'unconscious' : 'hurt';

  const aX = b.head[0] - d * (32 - 3 * pHit);
  const a = seated(
    looks[0], d, [aX, 120 - 3.5 * pCoil + 4 * pHit], 16 - 12 * pCoil + 22 * pHit,
    [[10 * d, 15], [2 * d, 16]],
    [[-8 * d, 20], [-16 * d, 20]],
    [[12 * d, -12], [10 * d, -12]]
  );
  setAthleticFootMP(a, 0, [aX + d * 10, 135], [aX - d * 6, MAT_Y - 1], 0);
  setAthleticFootMP(a, 1, [aX - d * 8, 136], [aX - d * 22, MAT_Y - 1], 0);
  a.matContact = 1;
  a.expression = 'fierce';
  if ((f >= hit1F - 3 && f <= hit1F + 6) || (f >= hit2F - 3 && f <= hit2F + 8)) a.roar = 1;

  // FAR support arm (j=1) extends visibly forward onto victim's upper chest/collarbone (clear posting hand during upright windups!)
  setArmAnatomical(a, a0, 1, [b.shoulders[0][0] + d * 2, Math.min(130, b.shoulders[0][1] - 5)], plus(a.shoulders[1], d * 2, 10), R);

  // FOREGROUND striking near arm (j=0, frontArm=0): unmistakable high-behind-head chamber -> heavy downward smash IN FRONT of dummy's face!
  const pRest = plus(a.shoulders[0], d * 6, 4);
  const pChamber = plus(a.head, -d * 14, -13);
  const pTarget = plus(b.head, -d * 2, 1);
  const pVictory = plus(a.head, -d * 8, -14);
  const handPt = armTargetOverride ? armTargetOverride(pRest, pChamber, pTarget, pVictory) : pRest;
  const isPeak = (f === hit1F || f === hit2F);
  const isAfter = (f === hit1F + 1 || f === hit2F + 1);
  a.frontArm = 0;
  if (useSmashPunch) {
    applySigPunch(a, a0, 0, handPt, plus(a.shoulders[0], -d * 10, 11), {
      stretch: isPeak ? 0.14 : isAfter ? 0.07 : 0,
      gloveLen: isPeak ? 1.48 : isAfter ? 1.24 : 1,
      gloveWid: isPeak ? 1.32 : isAfter ? 1.15 : 1,
      drive: Math.max(0.2, pHit),
      sakuga: isPeak || isAfter,
    }, R);
    enforceAnatomicalElbow(a, a0, 0, R);
  } else {
    setArmAnatomical(a, a0, 0, handPt, plus(a.shoulders[0], -d * 11, 10 - 3 * pCoil), R);
  }
  return [a, b];
}

// ═════════════════════════════════════════════════════════════════════════════
// MP1. sig-michel-flying-knee-right (98F · knee@30, straight@60)
//      Continuous 3F Takeoff Push-Off -> Scissor Airborne Flying Spear Knee ->
//      Cushioned 4F Landing (ZERO 28px takeoff/landing foot snaps!) -> Demolidor Right!
// ═════════════════════════════════════════════════════════════════════════════
function sigMichelFlyingKneeRight(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, placeLeg, setSpearKnee, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geom2 = solveStrikeGeometry(a0, b0, 0, 4.4, 0.90, clean, guard, R, 10, 14);
  const preStep = Math.round(Math.max(12, Math.min(22, baseGap - 66 * aLeg)));
  const landDist = Math.round(Math.max(34, baseGap - 46 * aLeg + Math.max(0, geom2.aStepClose * 0.16)));
  const kneeApexX = Math.round(Math.max(landDist + 14, baseGap - 27 * aLeg));

  const knHit = clean ? (f < 30 ? 0 : f === 30 ? 0.65 : f <= 52 ? (f <= 40 ? 1.0 : 1.0 - 0.34 * phase(f, 40, 52)) : 0.66 * (1 - phase(f, 52, 58))) : 0;
  const rhHit = clean ? (f < 60 ? 0 : f === 60 ? 0.68 : f <= 67 ? 1.0 : pulse(f, 59, 67, 83)) : 0;
  const bEv = evade ? phase(f, 18, 28) * (1 - phase(f, 68, 82)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 42) * 0.8 + pulse(f, 57, 61, 74)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (8 * whipEase(phase(f, 31, 41)) + 26 * whipEase(phase(f, 61, 72))) * (1 - ease(phase(f, 76, 86)))
    : evade ? 29 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (-4.5 * pulse(f, 30, 33, 39) + 5.0 * knHit + 6.0 * rhHit + settleSpring(f, 72, 2.2)) * bLeg : guard ? 4.0 * bGp * bLeg : 0);
  const bLean = clean ? (-24 * knHit - 30 * rhHit) : evade ? -16 * bEv : -8 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-24 * knHit - 28 * rhHit) : 0 });
  if (clean && (knHit > 0.35 || rhHit > 0.35)) {
    const sn = Math.max(knHit * 0.65, rhHit);
    snapHead(b, 3.2 * sn, -1.8 * sn);
  }

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[31, 41, bf0 + d * 8, 3.6], [61, 72, bf0 + d * 34, 3.8], [76, 85, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[33, 43, bf1 + d * 8, 3.6], [63, 74, bf1 + d * 34, 3.8], [77, 86, bf1, 3.6]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 + d * 29, 3.8], [68, 80, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 + d * 29, 3.8], [70, 82, bf1, 3.8]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[29, 37, bf0 + d * 4, 3.4], [59, 67, bf0 + d * 9, 3.4], [74, 84, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[31, 39, bf1 + d * 4, 3.4], [61, 69, bf1 + d * 9, 3.4], [76, 86, bf1, 3.4]], f, R));
  }

  if (guard && f >= 20 && f <= 76) {
    const gw = pulse(f, 20, 30, 76);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 4), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 30 && f <= 83) {
    const outT = ease(phase(f, 73, 83));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Deep Capoeira crouch -> smooth continuous jump arc -> cushioned landing -> Demolidor straight right
  const crouch = pulse(f, 5, 14, 19);
  const airT = phase(f, 16, 41);
  const jumpArc = (f >= 16 && f <= 41) ? Math.pow(Math.max(0, Math.sin(Math.PI * airT)), 0.85) : 0;
  const jumpH = jumpArc * 21 * aLeg;
  const rhCoil = coilEase(phase(f, 41, 53)) * (1 - phase(f, 54, 60));
  const rhSnap = whipEase(phase(f, 54, 60)) * (1 - ease(phase(f, 69, 80)));
  const rhFollow = whipEase(phase(f, 61, 66)) * (1 - ease(phase(f, 69, 79)));
  const ret = ease(phase(f, 76, 86));

  const airTravel = f < 16 ? 0
    : f <= 30 ? (kneeApexX - preStep) * whipEase(phase(f, 16, 30))
    : f <= 41 ? (kneeApexX - preStep) + (landDist - kneeApexX) * ease(phase(f, 30, 41))
    : (landDist - preStep);
  const aX = a0.hip[0] + d * (
    preStep * whipEase(phase(f, 2, 14))
    + airTravel
    + 6 * rhSnap
  ) * (1 - ret);
  const aY = a0.hip[1] + (10.5 * crouch - jumpH + settleSpring(f, 41, 3.0) + 6.5 * rhCoil + 2.5 * rhSnap) * aLeg;
  const aLean = 16 * crouch - 15 * jumpArc - 14 * rhCoil + 17 * rhSnap;
  let a = rigBody(a0, [aX, aY], aLean, { fullBody: jumpH > 5, pelvisDelta: -18 * jumpArc, headDelta: -aLean * 0.36 });
  if (f >= 41 && f <= 72) a.hipYaw = 0.42 * rhCoil - 0.46 * rhSnap;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  const take0 = [af0 + d * preStep, groundY];
  const take1 = [af1 + d * (preStep - 4), groundY];
  const land0 = [af0 + d * (landDist + 2), groundY];
  const land1 = [af1 + d * (landDist - 5), groundY];

  if (f >= 16 && f <= 41) {
    const takeBlend = ease(phase(f, 16, 21));
    const landBlend = ease(phase(f, 35, 41));
    const scBack = Math.sin(Math.PI * airT);

    // Lead leg (j=0): seamlessly lifts off exact `take0` -> whips back in scissor -> smoothly touches down on exact `land0`!
    const air0 = [a.hip[0] - d * (18 * scBack + 3), Math.min(134.5, a.hip[1] + 22 * aLeg)];
    const foot0 = f < 21 ? mix(take0, air0, takeBlend) : f > 35 ? mix(air0, land0, landBlend) : air0;
    const grounded0 = (f === 16 || f === 41) || foot0[1] >= 139.6;
    placeLeg(a, a0, 0, foot0, grounded0 ? 0 : 26 * scBack * (1 - landBlend), grounded0, 24, grounded0);

    // Rear spear knee (j=1): smoothly lifts off exact `take1` -> rockets spear knee into chin@30 -> descends smoothly onto exact `land1`!
    if (f < 20) {
      const lift1 = ease(phase(f, 16, 20));
      const tuck1 = [a.hip[0] - d * 2, Math.min(134.0, a.hip[1] + 22 * aLeg)];
      const pt1 = mix(take1, tuck1, lift1);
      placeLeg(a, a0, 1, pt1, 14 * lift1, f === 16, 20, f === 16);
    } else if (f <= 36) {
      const kSnap = f < 30 ? whipEase(phase(f, 20, 30)) : f <= 32 ? 1.0 : 1 - ease(phase(f, 32, 36));
      const kneeTarg = clean ? [b.chin[0] + d * 4.5, b.chin[1] + 2.5] : guard ? [b.fists[0][0] - d * 2, b.fists[0][1] + 2] : [a.head[0] + d * 25, a.head[1] + 3];
      setSpearKnee(a, a0, 1, mix(plus(a.roots[1], d * 6, 8), kneeTarg, kSnap));
      const b1y = a.soles[1](4, 2.3)[1];
      if (b1y > 136.5) addCleanStepLift(a, 1, b1y - 135.8);
      if (clean && (f === 30 || f === 31)) {
        a.kneeDrive = f === 30 ? 1.40 : 1.18;
        a.partScales = { 'roots/1': f === 30 ? 1.18 : 1.08, 'knees/1': f === 30 ? 1.24 : 1.12 };
      }
      ensureShortsSafe(a, a0, 1, false, 16);
    } else {
      // Smooth 5-frame descent (F36..41) from folded knee tuck straight down onto `land1` (ZERO 28px landing snap!)
      const desc1 = ease(phase(f, 36, 41));
      const tuckOut1 = [a.hip[0] - d * 5, Math.min(134.0, a.hip[1] + 23 * aLeg)];
      const pt1 = mix(tuckOut1, land1, desc1);
      const gr1 = f === 41 || pt1[1] >= 139.6;
      placeLeg(a, a0, 1, pt1, gr1 ? 0 : 10 * (1 - desc1), gr1, 18, gr1);
    }
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, 13, land0[0] - d * (landDist + 2 - preStep), 4.2], [41, 42, land0[0], 4.0], [76, 85, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[4, 15, take1[0], 4.2], [41, 42, land1[0], 4.0], [77, 86, af1, 4.2]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  const coilPt = [a.shoulders[0][0] - d * 15, a.shoulders[0][1] + 11];
  const punchY = Math.max(a.shoulders[0][1] + 0.5, a.head[1] + 4.5, clean ? b.chin[1] - 0.5 : a.head[1] + 5.0);
  const punchT = clean ? [b.chin[0] + d * 2.5, punchY] : guard ? [b.fists[0][0] - d * 2, punchY] : [a.head[0] + d * 30, punchY];
  const punchFollowT = [a.shoulders[0][0] + d * 18, punchY + 7];

  if (f >= 16 && f <= 41) {
    const pump = Math.sin(Math.PI * airT);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 6, 13), pump), plus(a.shoulders[0], -d * 7, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 11, 1), pump), plus(a.shoulders[1], -d * 3, 14), R);
  } else if (f > 41 && f <= 80) {
    const basePt = f < 54 ? swingArc(g0F, coilPt, rhCoil, 10) : f > 69 ? mix(g0F, punchFollowT, rhSnap) : mix(coilPt, punchT, rhSnap);
    const hPt = (f >= 61 && f <= 69) ? mix(basePt, punchFollowT, rhFollow) : basePt;
    applySigPunch(a, a0, 0, hPt, plus(a.shoulders[0], -d * 8, 15), {
      stretch: clean ? (f === 60 ? 0.16 : f === 61 ? 0.08 : 0) : 0,
      gloveLen: clean ? (f === 60 ? 1.44 : f === 61 ? 1.22 : 1) : 1,
      gloveWid: clean ? (f === 60 ? 1.28 : f === 61 ? 1.13 : 1) : 1,
      drive: rhSnap, sakuga: clean && (f === 60 || f === 61),
    }, R);
    a.handGrip = [0, 0];
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 8), Math.max(rhCoil, rhSnap)), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 20 && f <= 72) { a.expression = 'fierce'; a.roar = 1; } else { a.expression = 0; }
  if (f >= 84) {
    const aIdleShift = shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0);
    const bIdleShift = shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0);
    a = blendToIdle(a, aIdleShift, phase(f, 84, 97));
    b = blendToIdle(b, bIdleShift, phase(f, 84, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const isKn = beat.kind === 'knee';
  const point = isKn ? a.knees[1].slice() : a.fists[0].slice();
  const trail = isKn && f >= 24 && f <= 34
    ? [plus(a.hip, -d * 2, 16), plus(a.hip, d * 16, 2), point]
    : !isKn && f >= 56 && f <= 64 ? [coilPt, plus(a.head, d * 14, 5), point] : [];
  let impactFrame = null;
  if (clean && (f === 30 || f === 31)) impactFrame = { phase: f - 30, ink: '#0a140d', accent: f === 30 ? '#16a34a' : '#facc15', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.26 };
  if (clean && (f === 60 || f === 61)) impactFrame = { phase: f - 60, ink: '#0a140d', accent: f === 60 ? '#facc15' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 };
  const defenderFlash = clean ? (f === 30 ? 0.88 : f === 31 ? 0.42 : f === 60 ? 0.92 : f === 61 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && ((f >= 31 && f <= 34) || (f >= 61 && f <= 65)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 30 || f === 60) ? { sx: 0.86, sy: 1.14 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// MP2. sig-michel-liver-blitz-hook (98F · front@26, body@46, hook@68)
//      UFC 299 61s Blitz! Synchronized-Pelvis Zero-Pop Front Teep (`applySmoothKickLeg`)
//      -> Left Liver Body Hook -> Chin Overhand Hook -> Brazilian Showman Ginga Shimmy!
// ═════════════════════════════════════════════════════════════════════════════
function sigMichelLiverBlitzHook(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, placeLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geom3 = solveStrikeGeometry(a0, b0, 0, 4.6, 0.90, clean, guard, R, 10, 14);
  const step1 = Math.round(Math.max(20, baseGap - 54 * aLeg));
  const step2 = Math.round(Math.max(30, baseGap - 49 * aLeg + Math.max(0, geom3.aStepClose * 0.16)));

  const tpHit = clean ? (f < 26 ? 0 : f === 26 ? 0.72 : f <= 45 ? 0.95 : 0.95 * (1 - phase(f, 45, 52))) : 0;
  const bdHit = clean ? (f < 46 ? 0 : f === 46 ? 0.78 : f <= 66 ? (f <= 56 ? 1.0 : 1.0 - 0.28 * phase(f, 56, 66)) : 0.72 * (1 - phase(f, 66, 70))) : 0;
  const hkHit = clean ? (f < 68 ? 0 : f === 68 ? 0.68 : f <= 74 ? 1.0 : pulse(f, 67, 74, 86)) : 0;
  const bEv = evade ? phase(f, 16, 26) * (1 - phase(f, 72, 84)) : 0;
  const bGp = guard ? (pulse(f, 22, 26, 35) * 0.6 + pulse(f, 43, 47, 56) * 0.7 + pulse(f, 65, 69, 78)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 27, 35)) + 4 * whipEase(phase(f, 47, 54)) + 26 * whipEase(phase(f, 69, 78))) * (1 - ease(phase(f, 79, 88)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (6.5 * Math.max(tpHit, bdHit) + 5.5 * hkHit + settleSpring(f, 78, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (20 * Math.max(tpHit, bdHit) - 30 * hkHit) : evade ? -15 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (9 * Math.max(tpHit, bdHit) - 28 * hkHit) : 0 });
  if (clean && hkHit > 0.35) snapHead(b, 3.2 * hkHit, -1.8 * hkHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[27, 35, bf0 + d * 6, 3.4], [47, 54, bf0 + d * 10, 3.4], [69, 78, bf0 + d * 36, 3.6], [79, 87, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[29, 37, bf1 + d * 6, 3.4], [49, 56, bf1 + d * 10, 3.4], [71, 80, bf1 + d * 36, 3.6], [80, 88, bf1, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 25, bf0 + d * 28, 3.6], [72, 83, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 27, bf1 + d * 28, 3.6], [74, 85, bf1, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 33, bf0 + d * 4, 3.2], [67, 75, bf0 + d * 9, 3.2], [78, 86, bf0, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 35, bf1 + d * 4, 3.2], [69, 77, bf1 + d * 9, 3.2], [79, 87, bf1, 3.2]], f, R));
  }

  if (guard && f >= 18 && f <= 78) {
    const gw = pulse(f, 18, 26, 78);
    const lowBlk = f < 56 ? 9 : 4;
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, lowBlk), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, lowBlk), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 26 && f <= 85) {
    const outT = ease(phase(f, 76, 85));
    if (f < 67) {
      blendDefArmsToIdle(b, b0, plus(b.hip, -d * 7, -10), plus(b.shoulders[0], d * 6, 15), plus(b.hip, -d * 4, -9), plus(b.shoulders[1], d * 8, 15), 0, R);
      b.hurt = 1; b.expression = 'hurt';
    } else {
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  // Synchronized pelvis tilt + smooth kick curve + Brazilian Showman shoulder-shimmy bounce (F76..85)!
  const teepEnv = ease(phase(f, 12, 19)) * (1 - ease(phase(f, 32, 38)));
  const teepThrust = whipEase(phase(f, 20, 26)) * (1 - ease(phase(f, 29, 34)));
  const bdSnap = whipEase(phase(f, 41, 46)) * (1 - ease(phase(f, 50, 56)));
  const hkCoil = coilEase(phase(f, 52, 61)) * (1 - phase(f, 62, 68));
  const hkSnap = whipEase(phase(f, 62, 68)) * (1 - ease(phase(f, 75, 84)));
  const hkFollow = whipEase(phase(f, 69, 73)) * (1 - ease(phase(f, 75, 83)));
  const shimmy = (f >= 75 && f <= 85) ? Math.sin((f - 75) * 1.15) * (1 - phase(f, 81, 85)) : 0;
  const ret = ease(phase(f, 79, 88));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 2, 12))
    + 3 * teepThrust
    + (step2 - step1) * ease(phase(f, 34, 42))
    + 4 * bdSnap
    + 3 * hkSnap
  ) * (1 - ret);
  const aY = a0.hip[1] + (1.5 * teepEnv + 8.5 * bdSnap + 7.5 * hkCoil + 2.5 * hkSnap + Math.abs(shimmy) * 1.8) * aLeg;
  const aLean = -10 * teepEnv - 10 * teepThrust + 16 * bdSnap - 14 * hkCoil + 17 * hkSnap + 3.5 * shimmy;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -20 * teepEnv - 16 * teepThrust, headDelta: -aLean * 0.36 });
  if (f >= 13 && f <= 37) a.hipYaw = 0.24 * teepThrust;
  if (f >= 40 && f <= 85) a.hipYaw = -0.34 * bdSnap + 0.44 * hkCoil - 0.48 * hkSnap + 0.14 * shimmy;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (f >= 12 && f <= 38) {
    placeLeg(a, a0, 1, [af1 + d * (step1 - 3), groundY], 0, true, 18, true);
    const teepY = Math.max(a.roots[0][1] - 24, clean ? b.hip[1] - 12.0 : a.hip[1] - 12.0);
    const tTarg = clean ? [b.hip[0] - d * 1.0, teepY] : guard ? [b.fists[0][0] - d * 2, teepY] : [a.hip[0] + d * 42, teepY];
    const startPt = [af0 + d * step1, groundY];
    const landPt = [af0 + d * step2, groundY];
    const chamberPt = [a.hip[0] + d * 12, a.hip[1] + 21];
    applySmoothKickLeg(a, a0, 0, f, {
      fStart: 12, fChamber: 20, fHit: 26, fHoldEnd: 28, fRetract: 33, fEnd: 38,
      startPt, chamberPt, targetPt: tTarg, landPt,
      ankleDev: 14, useHeel: true, maxSpan: 1.09,
    }, R);
    if (clean && (f === 26 || f === 27)) {
      a.partScales = { 'knees/0': f === 26 ? 1.14 : 1.06, 'feet/0': f === 26 ? 1.24 : 1.12 };
    }
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, 12, af0 + d * step1, 4.0], [38, 39, af0 + d * step2, 4.0], [79, 87, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[4, 12, af1 + d * (step1 - 3), 4.0], [38, 44, af1 + d * (step2 - 5), 4.0], [80, 88, af1, 4.0]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const bdT = clean ? [b.hip[0] - d * 2.5, b.hip[1] - 12.5] : guard ? [b.fists[1][0] - d * 2, b.hip[1] - 10] : [a.hip[0] + d * 28, a.hip[1] - 12];
  const coilPt = [a.shoulders[0][0] - d * 16, a.shoulders[0][1] + 12];
  const hookY = Math.max(a.shoulders[0][1] + 0.5, a.head[1] + 4.5, clean ? b.chin[1] - 0.5 : a.head[1] + 5.0);
  const hookT = clean ? [b.chin[0] + d * 2.5, hookY] : guard ? [b.fists[0][0] - d * 2, hookY] : [a.head[0] + d * 30, hookY];
  const hookFollowT = [a.shoulders[0][0] + d * 17, hookY + 8];

  // Independent continuous L/R arms (ZERO branch-switch seam snaps!)
  // Left Arm (j=1): Teep high check (F12..34) -> Liver Body Hook (F36..55) -> Guard check
  if (f >= 35 && f <= 56) {
    const bdCoil = [a.shoulders[1][0] - d * 4, a.shoulders[1][1] + 15];
    const h1Pt = f < 41 ? mix(g1F, bdCoil, ease(phase(f, 35, 41))) : f > 50 ? mix(g1F, bdT, bdSnap) : mix(bdCoil, bdT, bdSnap);
    applySigPunch(a, a0, 1, h1Pt, plus(a.shoulders[1], -d * 6, 16), {
      stretch: clean ? (f === 46 ? 0.14 : f === 47 ? 0.06 : 0) : 0,
      gloveLen: clean ? (f === 46 ? 1.38 : f === 47 ? 1.18 : 1) : 1,
      gloveWid: clean ? (f === 46 ? 1.24 : f === 47 ? 1.12 : 1) : 1,
      drive: bdSnap, sakuga: clean && (f === 46 || f === 47),
    }, R);
  } else if (f >= 12 && f < 35) {
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 12, 2), teepEnv), plus(a.shoulders[1], -d * 3, 14), R);
  } else {
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 8), Math.max(hkCoil, hkSnap)), g1P, R);
  }

  // Right Arm (j=0): Teep counterbalance (F12..38) -> Smooth guard -> Deep Coil & Overhand Hook (F52..84)
  if (f >= 52 && f <= 84) {
    const baseHPt = f < 62 ? swingArc(g0F, coilPt, hkCoil, 8) : f > 75 ? mix(g0F, hookFollowT, hkSnap) : mix(coilPt, hookT, hkSnap);
    const hPt = (f >= 69 && f <= 75) ? mix(baseHPt, hookFollowT, hkFollow) : baseHPt;
    applySigPunch(a, a0, 0, hPt, plus(a.shoulders[0], -d * 8, 15), {
      stretch: clean ? (f === 68 ? 0.16 : f === 69 ? 0.08 : 0) : 0,
      gloveLen: clean ? (f === 68 ? 1.44 : f === 69 ? 1.22 : 1) : 1,
      gloveWid: clean ? (f === 68 ? 1.28 : f === 69 ? 1.13 : 1) : 1,
      drive: hkSnap, sakuga: clean && (f === 68 || f === 69),
    }, R);
    a.handGrip = [0, 0];
  } else if (f >= 12 && f < 38) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 6, 12), teepEnv), plus(a.shoulders[0], -d * 7, 15), R);
  } else {
    setArmAnatomical(a, a0, 0, plus(g0W, 0, shimmy * 2.5), g0P, R);
  }

  if (f >= 18 && f <= 76) { a.expression = 'fierce'; a.roar = 1; } else { a.expression = 0; }
  if (f >= 85) {
    const aIdleShift = shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0);
    const bIdleShift = shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0);
    a = blendToIdle(a, aIdleShift, phase(f, 85, 97));
    b = blendToIdle(b, bIdleShift, phase(f, 85, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'front' ? a.feet[0].slice() : beat.kind === 'body' ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'front' && f >= 21 && f <= 29 ? [plus(a.hip, d * 12, -8), point]
    : beat.kind === 'body' && f >= 43 && f <= 49 ? [plus(a.shoulders[1], -d * 4, 15), point]
    : beat.kind === 'hook' && f >= 64 && f <= 72 ? [coilPt, plus(a.head, d * 14, 5), point] : [];
  let impactFrame = null;
  if (clean && (f === 26 || f === 27)) impactFrame = { phase: f - 26, ink: '#0a140d', accent: f === 26 ? '#16a34a' : '#facc15', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.08 };
  if (clean && (f === 46 || f === 47)) impactFrame = { phase: f - 46, ink: '#0a140d', accent: f === 46 ? '#ca8a04' : '#facc15', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 };
  if (clean && (f === 68 || f === 69)) impactFrame = { phase: f - 68, ink: '#0a140d', accent: f === 68 ? '#facc15' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.10 };
  const defenderFlash = clean ? (f === 26 ? 0.76 : f === 27 ? 0.34 : f === 46 ? 0.80 : f === 47 ? 0.36 : f === 68 ? 0.92 : f === 69 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && ((f >= 27 && f <= 29) || (f >= 47 && f <= 49) || (f >= 69 && f <= 73)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 26 || f === 46 || f === 68) ? (f === 68 ? { sx: 0.86, sy: 1.14 } : { sx: 0.89, sy: 1.11 }) : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// MP3. sig-michel-superman-low-cross (98F · straight@28, backfist@60)
//      SHOWSTOPPER 2-ACT MASTERPIECE: Thigh-Safe Knee Fake (F5..15) -> Continuous
//      Airborne Scorpion Superman Punch (F16..39, straight@28) -> 360° CAPOEIRA
//      BACKSPIN -> CRYSTAL-CLEAR GLOVED SPINNING BACKFIST (backfist@60, full visible
//      4oz black glove on jaw, ZERO missing-glove bar!) -> HUGE KNOCKBACK (F61..82)!
// ═════════════════════════════════════════════════════════════════════════════
function sigMichelSupermanLowCross(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, placeLeg, ensureShortsSafe, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geom = solveStrikeGeometry(a0, b0, 0, 4.4, 0.90, clean, guard, R, 10, 14);
  const preStep = Math.round(Math.max(6, Math.min(14, baseGap - 72 * aLeg)));
  const supApexX = Math.round(Math.max(36, baseGap - 44 * aLeg + Math.max(0, geom.aStepClose * 0.14)));
  const landDist = Math.round(Math.max(28, baseGap - 54 * aLeg));
  const spinTravel = Math.round(Math.max(10, Math.min(18, baseGap - 44 * aLeg - landDist + 8)));
  const postSpinX = landDist + spinTravel;

  const supHit = clean ? (f < 28 ? 0 : f === 28 ? 0.68 : f <= 48 ? (f <= 37 ? 1.0 : 1.0 - 0.35 * phase(f, 37, 48)) : 0.65 * (1 - phase(f, 48, 56))) : 0;
  const bfHit = clean ? (f < 60 ? 0 : f === 60 ? 0.55 : f <= 70 ? 1.0 : pulse(f, 59, 70, 86)) : 0;
  const bEv = evade ? phase(f, 16, 26) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 24, 28, 38) * 0.7 + pulse(f, 57, 61, 74)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 29, 37)) + 30 * whipEase(phase(f, 61, 73))) * (1 - ease(phase(f, 79, 90)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (3.5 * supHit + 6.5 * bfHit + settleSpring(f, 74, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (-22 * supHit - 34 * bfHit) : evade ? -15 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-24 * supHit - 32 * bfHit) : 0 });
  if (clean && Math.max(supHit, bfHit) > 0.35) {
    const sn = Math.max(supHit * 0.65, bfHit);
    snapHead(b, 4.0 * sn, -2.1 * sn);
  }

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[29, 37, bf0 + d * 6, 3.4], [61, 73, bf0 + d * 36, 3.8], [79, 89, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[31, 39, bf1 + d * 6, 3.4], [63, 75, bf1 + d * 36, 3.8], [80, 90, bf1, 3.6]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 25, bf0 + d * 28, 3.6], [74, 85, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 27, bf1 + d * 28, 3.6], [76, 87, bf1, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[27, 35, bf0 + d * 4, 3.2], [59, 68, bf0 + d * 9, 3.2], [78, 88, bf0, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[29, 37, bf1 + d * 4, 3.2], [61, 70, bf1 + d * 9, 3.2], [79, 89, bf1, 3.2]], f, R));
  }

  if (guard && f >= 18 && f <= 78) {
    const gw = pulse(f, 18, 28, 78);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 4), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 28 && f <= 86) {
    const outT = ease(phase(f, 77, 86));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  const bfY = Math.max(a0.shoulders[1][1] - 2.0, clean ? b.chin[1] - 1.5 : a0.head[1] + 4.0);
  const bfTarg = clean ? [b.chin[0] + d * 2.0, bfY] : guard ? [b.fists[0][0] - d * 2, bfY] : [a0.head[0] + d * (postSpinX + 30), bfY];

  // Canonical 360° Full-Body Capoeira Backspin (F39..74) with FULL VISIBLE GLOVED SPINNING BACKFIST extending across jaw on F56..68!
  const buildSpinBackfist = (sf) => {
    const sp = canonicalSpinElbow(a0, sf, {
      startX: landDist, travel: spinTravel, startF: 39, hitF: 60, turnFrames: 11, hold: 5, endF: 76,
      target: bfTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
      homeBallOffsets: [landDist, landDist],
    });
    // Smoothly unfold spinning arm (j=1) from centrifugal orbit into an unmistakable GLOVED SPINNING BACKFIST on F56..72!
    if (sf >= 55 && sf <= 73) {
      const bfW = whipEase(phase(sf, 55, 60)) * (1 - ease(phase(sf, 66, 73)));
      const followW = ease(phase(sf, 61, 67)) * (1 - ease(phase(sf, 67, 73)));
      const origHand = sp.hands[1].slice();
      const followPt = [sp.shoulders[1][0] + d * 18, bfY + 9];
      const goalPt = mix(origHand, mix(bfTarg, followPt, followW), bfW);
      applySigPunch(sp, a0, 1, goalPt, plus(sp.shoulders[1], -d * 6, 13), {
        stretch: clean ? (sf === 60 ? 0.16 : sf === 61 ? 0.08 : 0) : 0,
        gloveLen: clean ? (sf === 60 ? 1.48 : sf === 61 ? 1.26 : 1.08) : 1.04,
        gloveWid: clean ? (sf === 60 ? 1.32 : sf === 61 ? 1.16 : 1.06) : 1.04,
        drive: bfW, sakuga: clean && (sf === 60 || sf === 61),
      }, R);
      sp.elbowAccent = null;
      if (sf >= 58 && sf <= 69) sp.frontArm = 1;
    }
    return sp;
  };

  const buildAct1Pose = (sf) => {
    const fakeLift = pulse(sf, 5, 13, 18);
    const airT = phase(sf, 16, 39);
    const jumpArc = (sf >= 16 && sf <= 39) ? Math.pow(Math.max(0, Math.sin(Math.PI * airT)), 0.85) : 0;
    const jumpH = jumpArc * 18 * aLeg;
    const supSnap = whipEase(phase(sf, 21, 28)) * (1 - ease(phase(sf, 33, 39)));
    const supTravel = sf < 16 ? 0
      : sf <= 28 ? (supApexX - preStep) * whipEase(phase(sf, 16, 28))
      : (supApexX - preStep) + (landDist - supApexX) * ease(phase(sf, 29, 39));
    const ax = a0.hip[0] + d * (preStep * whipEase(phase(sf, 1, 9)) + supTravel);
    const ay = a0.hip[1] + (1.5 * fakeLift - jumpH + settleSpring(sf, 39, 2.4)) * aLeg;
    const aLn = -10 * fakeLift + 16 * jumpArc;
    const p = rigBody(a0, [ax, ay], aLn, { fullBody: jumpH > 4, pelvisDelta: -16 * fakeLift - 12 * jumpArc, headDelta: -aLn * 0.35 });

    const take0 = [af0 + d * preStep, groundY];
    const take1 = [af1 + d * (preStep - 2), groundY];
    const land0 = [af0 + d * landDist, groundY];
    const land1 = [af1 + d * landDist, groundY];
    const fakeChamber0 = [p.hip[0] + d * 12, p.hip[1] + 22];

    if (sf >= 6 && sf < 16) {
      placeLeg(p, a0, 1, take1, 0, true, 18, true);
      const fkT = ease(phase(sf, 6, 14));
      placeLeg(p, a0, 0, mix(take0, fakeChamber0, fkT), 12 * fkT, sf === 6, 18, sf === 6);
    } else if (sf >= 16 && sf <= 39) {
      const tIn = ease(phase(sf, 16, 20));
      const tOut = ease(phase(sf, 34, 39));
      const kickBack = Math.sin(Math.PI * airT);

      const airLead0 = [p.hip[0] + d * (9 - 5 * kickBack), Math.min(134.5, p.hip[1] + 22 * aLeg)];
      const foot0 = sf < 20 ? mix(fakeChamber0, airLead0, tIn) : sf > 34 ? mix(airLead0, land0, tOut) : airLead0;
      const gr0 = sf === 39 || foot0[1] >= 139.6;
      placeLeg(p, a0, 0, foot0, gr0 ? 0 : 12 * kickBack * (1 - tOut), gr0, 20, gr0);

      const airRear1 = [p.hip[0] - d * (24 * kickBack + 4), Math.min(133.5, p.hip[1] + (16 - 5 * kickBack) * aLeg)];
      const foot1 = sf < 20 ? mix(take1, airRear1, tIn) : sf > 34 ? mix(airRear1, land1, tOut) : airRear1;
      const gr1 = sf === 16 || sf === 39 || foot1[1] >= 139.6;
      placeLeg(p, a0, 1, foot1, gr1 ? 0 : 34 * kickBack * (1 - tOut), gr1, 28, gr1);
      if (!gr1) ensureShortsSafe(p, a0, 1, false, 24);
    } else {
      applyWalkLeg(p, a0, 0, dashFoot(af0, [[1, 9, take0[0], 3.8], [39, 40, land0[0], 3.8]], sf, R));
      applyWalkLeg(p, a0, 1, dashFoot(af1, [[2, 10, take1[0], 3.8], [39, 40, land1[0], 3.8]], sf, R));
    }

    const g0W = plus(p.shoulders[0], d * 11, 5), g0P = plus(p.shoulders[0], -d * 3, 16);
    const g1W = plus(p.shoulders[1], d * 9, 4), g1P = plus(p.shoulders[1], -d * 4, 15);
    const g0F = exactGuardFist(p, a0, 0, g0W, g0P, R);
    const supCoil = [p.shoulders[0][0] - d * 12, p.shoulders[0][1] + 9];
    const supY = Math.max(p.shoulders[0][1] + 0.5, p.head[1] + 4.5, clean ? b.chin[1] - 0.5 : p.head[1] + 5.0);
    const supT = clean ? [b.chin[0] + d * 2.5, supY] : guard ? [b.fists[0][0] - d * 2, supY] : [p.head[0] + d * 32, supY];
    if (sf >= 12 && sf <= 39) {
      const sPt = sf <= 21 ? mix(g0F, supCoil, ease(phase(sf, 12, 21))) : sf > 33 ? mix(g0F, supT, supSnap) : mix(supCoil, supT, supSnap);
      applySigPunch(p, a0, 0, sPt, plus(p.shoulders[0], -d * 8, 14), {
        stretch: clean ? (sf === 28 ? 0.16 : sf === 29 ? 0.08 : 0) : 0,
        gloveLen: clean ? (sf === 28 ? 1.44 : sf === 29 ? 1.22 : 1) : 1,
        gloveWid: clean ? (sf === 28 ? 1.28 : sf === 29 ? 1.13 : 1) : 1,
        drive: supSnap, sakuga: clean && (sf === 28 || sf === 29),
      }, R);
      setArmAnatomical(p, a0, 1, mix(g1W, plus(p.shoulders[1], -d * 13, 9), Math.sin(Math.PI * airT)), plus(p.shoulders[1], -d * 10, 15), R);
    } else {
      setArmAnatomical(p, a0, 0, g0W, g0P, R);
      setArmAnatomical(p, a0, 1, g1W, g1P, R);
    }
    return { p, supCoil };
  };

  let a;
  let supCoilRef = plus(a0.shoulders[0], -d * 12, 9);
  if (f <= 39) {
    const r1 = buildAct1Pose(f);
    a = r1.p;
    supCoilRef = r1.supCoil;
  } else if (f <= 74) {
    const aSpin = buildSpinBackfist(f);
    if (f <= 43) {
      const aPre = buildAct1Pose(39).p;
      a = blendPosesClean(aPre, aSpin, ease(phase(f, 39, 43)), a0);
    } else {
      a = aSpin;
    }
  } else {
    // Smooth Capoeira step-back & guard recovery (F75..97, ZERO abrupt snap!)
    const ret = ease(phase(f, 76, 89));
    const aX = a0.hip[0] + d * postSpinX * (1 - ret);
    a = rigBody(a0, [aX, a0.hip[1]], 0);
    applyWalkLeg(a, a0, 0, dashFoot(af0 + d * postSpinX, [[76, 87, af0, 3.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1 + d * postSpinX, [[78, 89, af1, 3.8]], f, R));
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 11, 5), plus(a.shoulders[0], -d * 3, 16), R);
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 4), plus(a.shoulders[1], -d * 4, 15), R);
    if (f <= 78) {
      a = blendPosesClean(buildSpinBackfist(Math.min(f, 76)), a, ease(phase(f, 74, 78)), a0);
    }
  }

  if (f >= 18 && f <= 74) { a.expression = 'fierce'; a.roar = 1; } else { a.expression = 0; }
  if (f >= 84) {
    const aIdleShift = shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0);
    const bIdleShift = shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0);
    a = blendToIdle(a, aIdleShift, phase(f, 84, 97));
    b = blendToIdle(b, bIdleShift, phase(f, 84, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R, f >= 46 && f <= 66);

  const isBf = beat.kind === 'backfist';
  const point = isBf ? a.fists[1].slice() : a.fists[0].slice();
  const trail = !isBf && f >= 22 && f <= 32 ? [supCoilRef, plus(a.head, d * 12, 4), point]
    : isBf && f >= 54 && f <= 65 ? [plus(a.shoulders[1], -d * 14, -2), plus(a.head, d * 10, -2), point] : [];
  let impactFrame = null;
  if (clean && (f === 28 || f === 29)) impactFrame = { phase: f - 28, ink: '#0a140d', accent: f === 28 ? '#facc15' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.04 };
  if (clean && (f === 60 || f === 61)) impactFrame = { phase: f - 60, ink: '#0a140d', accent: f === 60 ? '#16a34a' : '#facc15', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 };
  const defenderFlash = clean ? (f === 28 ? 0.86 : f === 29 ? 0.40 : f === 60 ? 0.94 : f === 61 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 61 && f <= 65)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 28 || f === 60) ? (f === 60 ? { sx: 0.85, sy: 1.15 } : { sx: 0.88, sy: 1.12 }) : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// MP4. sig-michel-karate-question-kick (81F · feint@23, high@47)
//      TRUE UFC KARATE QUESTION-MARK KICK (ZERO face-covering arm shrug, ZERO frozen dummy!):
//      F8..26: Low-Kick Chamber Feint -> Dummy visibly DROPS guard LOW & leans forward!
//      F27..59: Mid-Air Hip-Turnover "?" Arc -> WHIP HEAD HIGH KICK over lowered guard (F47)
//               -> MASSIVE Dummy Head-Snap & +28px Stagger Knockback!
// ═════════════════════════════════════════════════════════════════════════════
function sigMichelKarateQuestionKick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 67, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepKick = Math.round(Math.max(18, baseGap - 50 * aLeg));

  // Defender bites on low-kick feint (F16..38: leans forward + drops gloves LOW to check!), then violently snapped back on high kick F47!
  const bBait = clean ? phase(f, 15, 24) * (1 - phase(f, 44, 47)) : 0;
  const hHit = clean ? (f < 47 ? 0 : f === 47 ? 0.42 : f <= 54 ? 1.0 : pulse(f, 46, 54, 68)) : 0;
  const bEv = evade ? phase(f, 34, 43) * (1 - phase(f, 60, 72)) : 0;
  const bGp = guard ? pulse(f, 45, 50, 62) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (28 * whipEase(phase(f, 48, 59))) * (1 - ease(phase(f, 62, 74)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (5.0 * bBait + 6.5 * hHit + settleSpring(f, 59, 2.2)) : guard ? 3.5 * bGp : 0) * bLeg;
  const bLean = clean ? (13 * bBait - 32 * hHit) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * bBait - 32 * hHit) : 0 });
  if (clean && hHit > 0.35) snapHead(b, 4.2 * hHit, -2.2 * hHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[48, 59, bf0 + d * 28, 3.6], [62, 73, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[50, 61, bf1 + d * 28, 3.6], [63, 74, bf1, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 28, 3.6], [60, 71, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 28, 3.6], [62, 73, bf1, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[46, 54, bf0 + d * 9, 3.2], [60, 71, bf0, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[48, 56, bf1 + d * 9, 3.2], [62, 73, bf1, 3.2]], f, R));
  }

  if (guard && f >= 34 && f <= 64) {
    const gw = pulse(f, 34, 47, 64);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 15 && f <= 68) {
    if (f < 47) {
      // Dummy bites on low-kick feint: drops BOTH gloves DOWN toward belly/thigh leaving temple WIDE OPEN!
      blendDefArmsToIdle(b, b0, plus(b.hip, -d * 8, -4), plus(b.shoulders[0], d * 5, 16), plus(b.hip, -d * 11, -3), plus(b.shoulders[1], d * 4, 16), 1 - bBait, R);
      if (f >= 20 && f <= 36) b.expression = 'startle';
    } else {
      const outT = ease(phase(f, 59, 68));
      blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -4), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 4), plus(b.shoulders[1], d * 6, 15), outT, R);
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Step-in (F2..11) -> Low-Kick Feint Chamber (F12..28, feint@23) -> Mid-Air Hip Turnover "?" Chamber (F29..41) -> WHIP HEAD HIGH KICK (F47) -> Retract & Land (F50..62)!
  const feintEnv = ease(phase(f, 12, 19)) * (1 - ease(phase(f, 28, 35)));
  const kickEnv = ease(phase(f, 12, 20)) * (1 - ease(phase(f, 55, 62)));
  const kickWhip = whipEase(phase(f, 41, 47)) * (1 - ease(phase(f, 53, 60)));
  const ret = ease(phase(f, 63, 73));

  const aX = a0.hip[0] + d * (stepKick * whipEase(phase(f, 2, 11)) + 4 * kickWhip) * (1 - ret);
  const aY = a0.hip[1] + (2.5 * kickEnv) * aLeg;
  const aLean = -6 * feintEnv - 14 * kickEnv - 16 * kickWhip;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -24 * kickEnv - 28 * kickWhip, headDelta: -aLean * 0.40 });
  if (f >= 12 && f <= 62) a.hipYaw = -0.14 * feintEnv + 0.24 * kickEnv + 0.34 * kickWhip;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (f >= 12 && f <= 62) {
    placeLeg(a, a0, 1, [af1 + d * (stepKick - 3), groundY], 0, true, 18, true);
    const floorPt = [af0 + d * stepKick, groundY];
    const feintPt = [a.hip[0] + d * 32, a.hip[1] + 25];
    const qChamberPt = [a.hip[0] + d * 11, a.hip[1] + 21];
    const kickY = Math.max(a.roots[0][1] - 43, clean ? b.head[1] + 2.5 : guard ? b.head[1] + 4.5 : a.head[1] + 5.0);
    const guardDx = Math.max(36, (b.fists[0][0] - a.roots[0][0]) * d - 1);
    const kTarg = clean ? [b.head[0] + d * 2.5, kickY] : guard ? [a.roots[0][0] + d * guardDx, kickY] : [a.roots[0][0] + d * 42, kickY];

    if (f <= 26) {
      // Crisp extended low front-snap feint reaching toward dummy's thigh/knee so dummy's low-guard drop is 100% readable!
      const t = ease(phase(f, 12, 23));
      const pt = mix(floorPt, feintPt, t);
      if (f < 14) {
        placeLeg(a, a0, 0, pt, 6 * t, false, 16, true);
      } else {
        setKickLeg(a, a0, 0, pt, 20, false, 1.08, 0.16 + 0.52 * t);
        a.shinOverShorts = true;
      }
    } else if (f <= 41) {
      // Mid-air "?" hip-turnover tuck from extended low feint -> tight high question-mark chamber (foot NEVER touches mat!)
      const t = ease(phase(f, 26, 41));
      const pt = mix(feintPt, qChamberPt, t);
      setKickLeg(a, a0, 0, pt, Math.round(20 + 20 * t), false, 1.08, 0.68 - 0.54 * t);
      a.shinOverShorts = true;
    } else {
      // Whip high kick (F41..47) -> crisp hold (F48..49) -> smooth retract (F50..56) -> floor touch-down (F57..62)!
      applySmoothKickLeg(a, a0, 0, f, {
        fStart: 35, fChamber: 41, fHit: 47, fHoldEnd: 49, fRetract: 56, fEnd: 62,
        startPt: floorPt, chamberPt: qChamberPt, targetPt: kTarg, landPt: floorPt,
        ankleDev: 44, useHeel: false, maxSpan: 1.14,
      }, R);
      if (clean && (f === 47 || f === 48)) {
        a.partScales = { 'knees/0': f === 47 ? 1.18 : 1.08, 'feet/0': f === 47 ? 1.30 : 1.14 };
      }
    }
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, 11, af0 + d * stepKick, 3.8], [63, 72, af0, 3.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[4, 11, af1 + d * (stepKick - 3), 3.8], [64, 73, af1, 3.8]], f, R));
  }

  // Open athletic Karate balance guard — face 100% UNOBSTRUCTED (ZERO arm across beard/mouth!)
  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const whipArmW = Math.max(kickEnv * 0.75, kickWhip);
  setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 8, 13), whipArmW), plus(a.shoulders[0], -d * 8, 15), R);
  setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 12, 2), whipArmW), plus(a.shoulders[1], -d * 4, 14), R);

  if (f >= 18 && f <= 62) { a.expression = 'fierce'; if (f >= 39 && f <= 60) a.roar = 1; } else { a.expression = 0; }
  if (f >= 67) {
    const aIdleShift = shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0);
    const bIdleShift = shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0);
    a = blendToIdle(a, aIdleShift, phase(f, 67, 80));
    b = blendToIdle(b, bIdleShift, phase(f, 67, 80));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.feet[0].slice();
  const trail = f >= 42 && f <= 51 ? [plus(a.hip, d * 18, -2), plus(a.hip, d * 26, -20), point] : [];
  let impactFrame = null;
  if (clean && (f === 47 || f === 48)) {
    impactFrame = { phase: f - 47, ink: '#0a140d', accent: f === 47 ? '#16a34a' : '#facc15', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  }
  const defenderFlash = clean ? (f === 47 ? 0.94 : f === 48 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && f >= 48 && f <= 52 ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && f === 47 ? { sx: 0.86, sy: 1.14 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// MP5. sig-michel-potieria-guillotine (105F · clinch@22, choke@48)
//      Canonical `R.sampleGrapple` (`guillotine`) with clean step lifts (M1/M2=0)
// ═════════════════════════════════════════════════════════════════════════════
function sigMichelPotieriaGuillotine(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, blendToIdle, phase, pulse, mix, plus } = R;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  if (!clean) {
    const [a0, b0] = restPair(data, looks);
    const d = a0.d || 1;
    const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
    const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
    const aLeg = a0.size?.leg || 1;
    const [aIdle, bIdle] = getIdleEnds(data, looks, f, 58, R);
    const reach = pulse(f, 8, 22, 50);
    let a = rigBody(a0, [a0.hip[0] + d * (guard ? 22 : 26) * reach, a0.hip[1] + 4 * reach * aLeg], 14 * reach);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[6, 18, af0 + d * (guard ? 22 : 26), 4.2], [38, 52, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 20, af1 + d * (guard ? 18 : 22), 4.2], [40, 54, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 14, 24) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (evade ? 28 * bEv : 6 * reach), b0.hip[1]], evade ? -14 * bEv : 8 * reach);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[14, 23, bf0 + d * 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[18, 26, bf0 + d * 6, 3.6], [38, 50, bf0, 3.6]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[16, 25, bf1 + d * 28, 4.2], [46, 58, bf1, 4.2]] : guard ? [[20, 28, bf1 + d * 6, 3.6], [40, 52, bf1, 3.6]] : [], f, R));

    const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
    const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
    if (guard && reach > 0.12) {
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(g0W, [b.head[0] - d * 2, b.head[1] + 5], reach), plus(a.shoulders[0], -d * 6, 14), R);
      setArmAnatomical(a, a0, 1, g1W, g1P, R);
      blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 4), plus(b.shoulders[1], d * 5, 13), 1 - reach, R);
    } else {
      const reachT = [a.head[0] + d * 26, a.head[1] + 5];
      setArmAnatomical(a, a0, 0, mix(g0W, reachT, pulse(f, 14, 22, 32)), g0P, R);
      setArmAnatomical(a, a0, 1, g1W, g1P, R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 58) {
      const aIdleShift = shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0);
      const bIdleShift = shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0);
      a = blendToIdle(a, aIdleShift, phase(f, 58, 74));
      b = blendToIdle(b, bIdleShift, phase(f, 58, 74));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const g = R.sampleGrapple(data, looks, CANON_GUILLOTINE_MICHEL, Math.min(f, CANON_GUILLOTINE_MICHEL.count - 1), beat, { response: 'yield' });
  const [a, b] = g.poses;
  if (f >= 2 && f <= 16) addCleanStepLift(a, 0, 2.8 * Math.sin(Math.PI * phase(f, 2, 16)));
  if (f >= 82 && f <= 104) addCleanStepLift(a, 0, 2.8 * Math.sin(Math.PI * phase(f, 82, 104)));
  if (f >= 0 && f <= 15) addCleanStepLift(b, 0, 2.6 * Math.sin(Math.PI * phase(f, 0, 15)));
  if (f >= 12 && f <= 27) addCleanStepLift(b, 1, 2.6 * Math.sin(Math.PI * phase(f, 12, 27)));
  if (f >= 86 && f <= 104) addCleanStepLift(b, 0, 2.6 * Math.sin(Math.PI * phase(f, 86, 104)));
  if (f >= 74 && f <= 89) addCleanStepLift(b, 1, 2.6 * Math.sin(Math.PI * phase(f, 74, 89)));

  if (f >= 20 && f <= 78) { a.expression = 'fierce'; if (f >= 36 && f <= 75) a.roar = 1; }
  if (f >= 28 && f <= 92) { b.hurt = 1; b.expression = 'hurt'; }
  const hitstopJitter = (f >= 48 && f <= 66) ? (f % 2 ? 1.1 : -1.0) : 0;
  return { ...g, hitstopJitter, response };
}

// ═════════════════════════════════════════════════════════════════════════════
// MP6. sig-michel-demolidor-suplex (147F · shoot@22, lift@42, slam@58, pound@84, pound@116)
//      100% BESPOKE BIDIRECTIONAL (d = ±1) 3D-INTERLEAVED HIGH-ARCH BEAR-HUG SUPLEX SLAM
//      -> 100% FORWARD-ONLY 2-HIT MOUNT HAMMERFIST KO -> STANDING GUARD RETURN!
//      (ZERO copy-paste with Hwang H5, ZERO backwards time-rewind, ZERO inverted elbows!)
// ═════════════════════════════════════════════════════════════════════════════
function sigMichelDemolidorSuplex(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, applyWalkLeg, placeLeg, ensureShortsSafe, setFistExact, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 128, R);

  if (!clean) {
    const sh = pulse(f, 6, 22, 48);
    const stepX = d * (guard ? 26 : 32);
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 15 * sh * aLeg], 30 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 19, af0 + stepX, 4.2], [34, 48, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 23, af1 + stepX - d * 6, 4.2], [38, 52, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 12, 22) * (1 - phase(f, 40, 54)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 22, bf0 + d * 28, 4.2], [40, 52, bf0, 4.2]] : guard ? [[14, 23, bf0 + d * 10, 4.0], [34, 46, bf0, 4.0]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 24, bf1 + d * 28, 4.2], [43, 55, bf1, 4.2]] : guard ? [[16, 25, bf1 + d * 14, 4.0], [36, 48, bf1, 4.0]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d * 11, 5), plus(b.hip, -d * 4, 4), sh), plus(a.shoulders[0], -d * 5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d * 9, 3), plus(b.hip, d * 2, 6), sh), plus(a.shoulders[1], -d * 5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], d * 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + d * 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], d * 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 11, 5), plus(a.shoulders[0], -d * 3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 3), plus(a.shoulders[1], -d * 4, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 56) {
      const [ai, bi] = getIdleEnds(data, looks, f, 56, R);
      a = blendToIdle(a, shiftPose(ai, a0.hip[0] - ai.hip[0], 0), phase(f, 56, 72));
      b = blendToIdle(b, shiftPose(bi, b0.hip[0] - bi.hip[0], 0), phase(f, 56, 72));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepX = Math.max(44, Math.round(baseGap - 28));

  // Phase 1 (F0..25): Explosive Bear-Hug Shoot & Waist Lock (`shoot@22`)
  if (f <= 25) {
    const sh = whipEase(phase(f, 4, 22));
    let a = rigBody(a0, [a0.hip[0] + d * stepX * sh, a0.hip[1] + 13 * sh * aLeg], 26 * sh, { headDelta: -8 * sh });
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 19, af0 + d * (stepX + 4), 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + d * (stepX - 6), 4.0]], f, R));
    const bStep = whipEase(phase(f, 4, 18));
    let b = rigBody(b0, [b0.hip[0] - d * (10 * bStep - 3 * phase(f, 20, 25)), b0.hip[1] - 3 * phase(f, 20, 25) * bLeg], -14 * phase(f, 19, 25));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 17, bf0 - d * 10, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 20, bf1 - d * 8, 4.0]], f, R));
    const armSh = phase(f, 6, 22);
    a.grip = 0.96 * armSh;
    a.expression = f >= 16 ? 'fierce' : 0;
    const g0 = exactGuardFist(a, a0, 0, plus(a.shoulders[0], d * 11, 5), plus(a.shoulders[0], -d * 3, 16), R);
    const g1 = exactGuardFist(a, a0, 1, plus(a.shoulders[1], d * 9, 3), plus(a.shoulders[1], -d * 4, 15), R);
    setFistExact(a, a0, 0, mix(g0, plus(b.hip, d * 6, 3), armSh), plus(a.shoulders[0], -d * 4, 14));
    setFistExact(a, a0, 1, mix(g1, plus(b.hip, d * 2, -6), armSh), plus(a.shoulders[1], -d * 4, 14));
    idleDefGuard(b, b0, R);
    if (f >= 20) { b.hurt = 1; b.expression = 'hurt'; }
    enforcePairElbows(a, a0, b, b0, R);
    return {
      poses: [a, b], point: a.shoulders[0].slice(), trail: [], response,
      order: [1, 0],
      layers: f >= 15 ? BEARHUG_HOIST_LAYERS : [[1, 63], [0, 63]],
    };
  }

  // Phase 2 (F26..63): High-Arch 3D Bear-Hug Vertical Hoist (`lift@42`) -> Descending Mat Slam (`slam@58`)
  if (f <= 63) {
    const aStart = rigBody(a0, [a0.hip[0] + d * stepX, a0.hip[1] + 13 * aLeg], 26, { headDelta: -8 });
    placeLeg(aStart, a0, 0, [af0 + d * (stepX + 4), 140.2], 0, true, 18);
    placeLeg(aStart, a0, 1, [af1 + d * (stepX - 6), 140.4], 0, true, 18);
    const bStart = rigBody(b0, [b0.hip[0] - d * 7, b0.hip[1] - 3 * bLeg], -14);
    placeLeg(bStart, b0, 0, [bf0 - d * 10, 140.2], 0, true, 18);
    placeLeg(bStart, b0, 1, [bf1 - d * 8, 140.4], 0, true, 18);
    setFistExact(aStart, a0, 0, plus(bStart.hip, d * 6, 3), plus(aStart.shoulders[0], -d * 4, 14));
    setFistExact(aStart, a0, 1, plus(bStart.hip, d * 2, -6), plus(aStart.shoulders[1], -d * 4, 14));
    idleDefGuard(bStart, b0, R);
    enforcePairElbows(aStart, a0, bStart, b0, R);

    let a, b;
    let useInterleave = true;
    if (f <= 45) {
      const liftT = whipEase(phase(f, 25, 42));
      const [cA, cB] = buildDemolidorCarryPair(a0, b0, looks, liftT, R);
      if (f <= 30) {
        const t0 = ease(phase(f, 25, 30));
        a = blendPosesClean(aStart, cA, t0, a0);
        b = blendPosesClean(bStart, cB, t0, b0);
        fixBlendAirFeetMP(b);
      } else {
        a = cA; b = cB;
      }
      if (f >= 38 && f <= 45) { a.expression = 'fierce'; a.roar = 1; }
    } else {
      const [cA, cB] = buildDemolidorCarryPair(a0, b0, looks, 1, R);
      const [mA, mB] = buildDemolidorMountGnP(a0, b0, looks, 0, 0, f, 84, 116, R);
      const slT = whipEase(phase(f, 45, 58));
      a = blendPosesClean(cA, mA, slT, a0);
      b = blendPosesClean(cB, mB, slT, b0);
      fixBlendAirFeetMP(b);
      if (f >= 53) useInterleave = false;
      if (f >= 56 && f <= 62) { a.expression = 'fierce'; a.roar = 1; }
      if (f >= 58) { b.matContact = 1; b.hurt = 1; b.expression = 'hurt'; }
    }
    enforcePairElbows(a, a0, b, b0, R);
    const point = [b.hip[0], f >= 57 ? MAT_Y - 2 : b.hip[1]];
    const impactFrame = (f === 58 || f === 59)
      ? { phase: f - 58, ink: '#0a140d', accent: f === 58 ? '#16a34a' : '#facc15', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
    const defenderFlash = f === 58 ? 0.86 : f === 59 ? 0.42 : 0;
    const hitstopJitter = f >= 59 && f <= 62 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 58 ? { sx: 1.14, sy: 0.86 } : null;
    return {
      poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash,
      defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0],
      layers: useInterleave ? BEARHUG_HOIST_LAYERS : [[1, 63], [0, 63]],
    };
  }

  // Phase 3 (F64..146): 100% FORWARD-ONLY FOREGROUND-ARM (j=0) 2-Hit Mount Hammerfist KO -> Dominant Mount Victory Hold (ZERO stand-up teleport!)
  let pCoil = 0, pHit = 0, useSmash = false, armFn;
  if (f <= 77) {
    // Coil 1: foreground near arm winds HIGH behind head (F64..77)
    const t = ease(phase(f, 64, 77));
    pCoil = t;
    armFn = (pRest, pChamber) => mix(pRest, pChamber, t);
  } else if (f <= 88) {
    // Smash 1: explosive 7F downward hammerfist IN FRONT of dummy's face (F77..84, hold F85..88)
    const t = whipEase(phase(f, 77, 84));
    pCoil = 1 - t; pHit = t; useSmash = true;
    armFn = (_r, pChamber, pTarget) => mix(pChamber, pTarget, t);
  } else if (f <= 109) {
    // Continuous Re-Cock 2: smooth high lift pTarget -> pChamber (21 frames! ZERO snap!)
    const t = ease(phase(f, 88, 109));
    pCoil = t; pHit = 1 - t;
    armFn = (_r, pChamber, pTarget) => mix(pTarget, pChamber, t);
  } else {
    // Smash 2 & Dominant KO Mount Finish Hold (F109..146): heavy 2nd KO smash -> steady dominant mount press (ZERO arm crossing face, ZERO stand-up teleport!)
    const t = whipEase(phase(f, 109, 116));
    const settle = ease(phase(f, 122, 138));
    pCoil = 1 - t; pHit = t * (1 - 0.15 * settle); useSmash = f <= 122;
    armFn = (_r, pChamber, pTarget) => mix(mix(pChamber, pTarget, t), [pTarget[0] - d * 3, pTarget[1] - 3], settle);
  }
  const [a, b] = buildDemolidorMountGnP(a0, b0, looks, pCoil, pHit, f, 84, 116, R, armFn, useSmash);
  if (f >= 114) { a.expression = 'fierce'; a.roar = 1; }
  enforcePairElbows(a, a0, b, b0, R);
  const point = a.fists[0].slice();
  const trail = ((f >= 79 && f <= 87) || (f >= 111 && f <= 119)) ? [plus(a.head, -d * 10, -14), plus(a.head, d * 8, -2), point] : [];
  let impactFrame = null;
  if (f === 84 || f === 85) impactFrame = { phase: f - 84, ink: '#0a140d', accent: f === 84 ? '#facc15' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  if (f === 116 || f === 117) impactFrame = { phase: f - 116, ink: '#0a140d', accent: f === 116 ? '#16a34a' : '#facc15', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  const defenderFlash = (f === 84 || f === 116) ? 0.92 : (f === 85 || f === 117) ? 0.46 : 0;
  const hitstopJitter = ((f >= 85 && f <= 88) || (f >= 117 && f <= 121)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = (f === 84 || f === 116) ? { sx: 1.13, sy: 0.87 } : null;
  return {
    poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash,
    defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

export function sampleMichelPereiraSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-michel-flying-knee-right': return sigMichelFlyingKneeRight(data, looks, f, beat, response, R);
    case 'sig-michel-liver-blitz-hook': return sigMichelLiverBlitzHook(data, looks, f, beat, response, R);
    case 'sig-michel-superman-low-cross': return sigMichelSupermanLowCross(data, looks, f, beat, response, R);
    case 'sig-michel-karate-question-kick': return sigMichelKarateQuestionKick(data, looks, f, beat, response, R);
    case 'sig-michel-potieria-guillotine': return sigMichelPotieriaGuillotine(data, looks, f, beat, response, R);
    case 'sig-michel-demolidor-suplex': return sigMichelDemolidorSuplex(data, looks, f, beat, response, R);
    default: return null;
  }
}
