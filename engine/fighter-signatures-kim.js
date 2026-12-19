// fighter-signatures-kim.js — Kim Jong-un (16-Bit Retro Arcade Satire Boss · 170cm · 135kg) Bespoke 7-Signature Suite
// Engineered strictly under AI_VS_ANIMATION_PASS_PROTOCOL (v2026.12.05) — DERIVE_DONT_INVENT:
//   K0. sig-kim-inspection-clap  (104F) : Deadpan "Soul-less Clap (K-박수)" x3 -> Commanding Inspection Finger-Point Shout!
//   K1. sig-kim-belly-bump       (94F)  : 135kg Heavyweight Belly-Puff Charge -> Launching Sumo Belly-Bump Impact!
//   K2. sig-kim-red-button       (110F) : Iconic 16-Bit Pixel Red Button Pedestal ("Launch? I said Lunch!") -> Palm Slam -> Arcade Shockwave!
//   K3. sig-kim-binocular-bait   (96F)  : Point-Blank Military Binoculars Inspection Feint -> Surprise Open-Palm Slap -> Heavy Cross!
//   K4. sig-kim-dictator-palm    (98F)  : 135kg Mao-Suit Sumo Tsuppari Double Palm Thrusts!
//   K5. sig-kim-sumo-body-slam   (147F) : 135kg Canonical `sampleGrapple` (`fault-line`) Body-Press Slam -> Overhead Heavy Mount Pound!
//   K6. sig-kim-aoji-uppercut    (104F) : Commanding Finger-Point Scold Feint -> Deep 135kg Coil -> Sky-Launching Boss Uppercut!
//   Standards:
//     - Zero inverted/backward-bent elbows (`enforcePairElbows`) across all 7 skills
//     - Zero moonwalk (M1/M2 = 0 via `dashFoot`, `applyFlatStepLeg`, `addCleanStepLift`, canonical `sampleGrapple`)
//     - Full 4-Tier Local Game Juice: 2F pure-white hit-flash, directional squash, hitstop micro-jitter, crimson-gold arcade impact frames

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, settleSpring, idleDefGuard,
  blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

const CANON_FAULT_LINE = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 6)],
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

function setAthleticFootK(p, j, knee, foot, deltaDeg = -6) {
  const d = p.d || 1;
  const kPt = [knee[0], Math.min(BUILD_MAT_Y - 3, knee[1])];
  let fPt = [foot[0], Math.min(BUILD_MAT_Y - 1, foot[1])];
  const sdx = fPt[0] - kPt[0], sdy = fPt[1] - kPt[1], slen = Math.hypot(sdx, sdy);
  if (slen < 15.5) {
    const ux = slen > 0.1 ? sdx / slen : d * 0.82;
    const uy = slen > 0.1 ? sdy / slen : 0.57;
    fPt = [kPt[0] + ux * 16.0, Math.min(BUILD_MAT_Y - 1, kPt[1] + uy * 16.0)];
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

// Kim's proud "현장지도 뒷짐" inspection rest arm anchors
function kimInspectionArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], -d * 3.0, 20.5),
    g0P: plus(a.shoulders[0], -d * 7.5, 13.0),
    g1W: plus(a.shoulders[1], d * 13.0, 13.5),
    g1P: plus(a.shoulders[1], d * 3.0, 14.5),
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (7 Bespoke Kim Jong-un Parody Arcade Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const KIM_SIGNATURE_DEFS = [
  {
    id: 'sig-kim-inspection-clap',
    ownerId: 'kim_jong_un',
    ownerKo: '김정은',
    ko: '[김정은] 영혼 없는 박수(K-박수) & 현장지도 삿대질!!',
    tier: 6,
    count: 104,
    description: '전매특허 밈 1순위! 135kg 배를 내민 채 뚱한 무표정으로 가슴 앞에서 짝·짝·짝 영혼 없는 박수를 3번 친 뒤, 갑자기 턱을 치켜들고 호통치며 정면 삿대질로 상대를 움찔 물러나게 만든다.',
    beats: [b('feint', 58, 4, 0, 6)],
    poses: [
      [0, '현장지도 뒷짐 대치'],
      [14, '영혼 없는 박수 1타 (짝)'],
      [26, '영혼 없는 박수 2타 (짝)'],
      [38, '영혼 없는 박수 3타 (짝)'],
      [58, '★"똑바로 안 합네까!" 현장지도 삿대질!!'],
      [82, '상대 위축·회복'],
      [103, '뒷짐 스탠스 복귀'],
    ],
    afterimage: { windows: [[53, 64]], trails: [[3, '#450a0a', .24], [1, '#ef4444', .42], [1, '#fbbf24', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-kim-belly-bump',
    ownerId: 'kim_jong_un',
    ownerKo: '김정은',
    ko: '[김정은] 135kg 초중량 배치기 들이받기!!',
    tier: 6,
    count: 94,
    description: '양팔을 뒤로 젖히며 숨을 크게 들이마셔 135kg 배를 극한 팽창시킨 뒤, 거대한 체중을 통째로 싣고 돌진해 복부 배치기로 상대를 공중으로 튕겨 날려 버리는 초중량 아케이드 필살기.',
    beats: [b('body', 34, 4, 0, 6)],
    poses: [
      [0, '현장지도 대치'],
      [14, '135kg 배 팽창 장전!'],
      [26, '육탄 돌진!'],
      [34, '★필살 · 135kg 초중량 배치기!!'],
      [56, '거만한 배 내밀기 회수'],
      [93, '뒷짐 스탠스 복귀'],
    ],
    afterimage: { windows: [[24, 40]], trails: [[3, '#450a0a', .24], [1, '#f97316', .42], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-kim-red-button',
    ownerId: 'kim_jong_un',
    ownerKo: '김정은',
    ko: '[김정은] 빨간 버튼 ("발사? 아니 점심(Lunch)이라 했다우!!")',
    tier: 6,
    count: 110,
    description: '글로벌 1위 코믹 밈! 16비트 픽셀 책상 위 거대한 빨간 버튼 소품을 꺼내놓고 호탕하게 웃으며 손바닥으로 쾅!! 내려누르자, 코믹 아케이드 충격파가 폭발해 상대를 날려 버린다.',
    beats: [b('feint', 42, 4, 0, 8)],
    poses: [
      [0, '현장지도 대치'],
      [14, '16비트 빨간 버튼 책상 등장!'],
      [30, '★손바닥 높이 들기 ("런치~!")'],
      [42, '★필살 · 빨간 버튼 쾅!! 충격파 폭발!!'],
      [68, '상대 코믹 경악 후퇴'],
      [109, '뒷짐 스탠스 복귀'],
    ],
    afterimage: { windows: [[36, 48]], trails: [[3, '#450a0a', .28], [1, '#ef4444', .48], [1, '#fef08a', .40]] },
    slamFrames: [42],
  },
  {
    id: 'sig-kim-binocular-bait',
    ownerId: 'kim_jong_un',
    ownerKo: '김정은',
    ko: '[김정은] 초근접 쌍안경 정찰 페이크 → 기습 왕손바닥 뺨따귀!!',
    tier: 6,
    count: 96,
    description: '코앞에 상대가 서 있는데도 16비트 쌍안경을 눈 앞에 갖다 대고 진지하게 먼 곳을 정찰하는 시늉을 하다가, 어이없어 방심한 상대 턱에 기습 왕손바닥 뺨따귀와 135kg 크로스를 꽂는다.',
    beats: [b('feint', 18, 1, 0, 1), b('hook', 40, 3, 1, 3), b('straight', 56, 4, 1, 6)],
    poses: [
      [0, '대치'],
      [18, '★초근접 쌍안경 정찰 밈!'],
      [32, '쌍안경 회수·기습 스윙'],
      [40, '★1타 · 기습 왕손바닥 뺨따귀!!'],
      [56, '★필살 · 135kg 뒷손 강타!!'],
      [95, '뒷짐 스탠스 복귀'],
    ],
    afterimage: { windows: [[36, 44], [52, 62]], trails: [[3, '#450a0a', .22], [1, '#ef4444', .42], [1, '#fbbf24', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-kim-dictator-palm',
    ownerId: 'kim_jong_un',
    ownerKo: '김정은',
    ko: '[김정은] 135kg 인민복 스모 양손 장타 (츠파리 2연타)!!',
    tier: 6,
    count: 98,
    description: '검은 인민복 소매를 휘날리며 135kg 체중을 앞발에 실어 스모식 오른손 명치 장타 → 전신 회전 왼손 초대형 장타 2연타로 상대를 밀어 날려 버린다.',
    beats: [b('body', 28, 3, 0, 3), b('straight', 48, 4, 1, 6)],
    poses: [
      [0, '대치'],
      [18, '135kg 스모 전진 스텝'],
      [28, '★1타 · 오른손 스모 복부 장타!'],
      [48, '★필살 · 135kg 전신 장풍 밀치기!!'],
      [97, '뒷짐 스탠스 복귀'],
    ],
    afterimage: { windows: [[24, 32], [44, 54]], trails: [[3, '#450a0a', .24], [1, '#ef4444', .44], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-kim-sumo-body-slam',
    ownerId: 'kim_jong_un',
    ownerKo: '김정은',
    ko: '[김정은] 135kg 육탄 바디프레스 · 지면 압살!!',
    tier: 6,
    count: 147,
    description: '정본 레슬링 슬램 물리(`sampleGrapple`) 파생! 135kg 육탄 돌진으로 상대를 번쩍 들어 매트에 꽂은 뒤, 위에서 호통치며 중량급 철퇴 파운딩으로 짓누르는 아케이드 보스 피니시.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 6)],
    poses: [
      [0, '현장지도 대치'],
      [25, '135kg 육탄 태클'],
      [46, '중량급 번쩍 들어올리기'],
      [73, '★135kg 대지 진동 슬램!!'],
      [96, '호통 철퇴 장전'],
      [103, '★필살 · 보스 철퇴 파운딩!!'],
      [146, '뒷짐 스탠스 복귀'],
    ],
    afterimage: { windows: [[68, 78], [98, 108]], trails: [[3, '#450a0a', .26], [1, '#ef4444', .44], [1, '#fbbf24', .36]], both: true },
    slamFrames: [73, 103],
  },
  {
    id: 'sig-kim-aoji-uppercut',
    ownerId: 'kim_jong_un',
    ownerKo: '김정은',
    ko: '[김정은] "현장지도 끝!" 삿대질 페이크 → 135kg 승천 어퍼컷!!',
    tier: 6,
    count: 104,
    description: '손가락으로 상대를 가리키며 엄숙히 훈계하는 척 시선을 끌어올린 뒤, 135kg 체중을 바닥까지 낮춰 턱 밑에서 퍼 올리는 초중량 보스 승천 어퍼컷으로 마무리한다.',
    beats: [b('feint', 20, 1, 1, 1), b('upper', 48, 4, 0, 7)],
    poses: [
      [0, '대치'],
      [20, '★"거기 똑바로 서라우!" 삿대질 페이크'],
      [36, '135kg 딥 코일 장전'],
      [48, '★필살 · 135kg 보스 승천 어퍼컷!!'],
      [78, '거만한 뒷짐 복귀'],
      [103, '스탠스 복귀'],
    ],
    afterimage: { windows: [[43, 56]], trails: [[3, '#450a0a', .26], [1, '#ef4444', .46], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// K0. sig-kim-inspection-clap (104F) — Deadpan K-Clap x3 + Commanding Point!!
// ═════════════════════════════════════════════════════════════════════════════
function sigKimInspectionClap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, mix, phase, ease, plus, ensureShortsSafe, blendToIdle } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // 3 unmistakable open-air vertical claps right in front of torso (against bright background -> 0 dark-on-dark mud,
  // consistent deadpan 3/4 face -> 0 head-snap, elbows strictly low -> 0 jaw crowding!)
  // followed seamlessly by planted windup -> commanding extended-index-finger point & roar!
  const clapPhase = (f >= 6 && f <= 43)
    ? Math.max(
        Math.sin(Math.PI * phase(f, 10, 18)),
        Math.sin(Math.PI * phase(f, 22, 30)),
        Math.sin(Math.PI * phase(f, 34, 42))
      )
    : 0;
  const clapIn = phase(f, 4, 9) * (1 - phase(f, 41, 46));
  const windUp = coilEase(phase(f, 43, 51)) * (1 - phase(f, 52, 57));
  const pointSurge = whipEase(phase(f, 52, 58)) * (1 - ease(phase(f, 76, 88)));

  const lean = -2.5 * clapIn - 5.5 * windUp + 11.0 * pointSurge;
  const hipDy = 0.8 * clapPhase + 2.2 * windUp + 2.0 * pointSurge;
  const stepX = 11.0 * whipEase(phase(f, 51, 58)) * (1 - ease(phase(f, 78, 92)));
  let a = rigBody(a0, [a0.hip[0] + d * stepX, a0.hip[1] + hipDy], lean, {
    headDelta: -2 * clapIn - 3 * windUp + 4 * pointSurge,
  });
  a.ribExpansion = 0.70 + 0.40 * clapIn + 1.15 * windUp + 1.15 * pointSurge;

  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  // Both feet stay planted flat during F50 windup, then crisp step right into F58 commanding point!
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[51, 58, af0 + d * 11, 3.6], [78, 90, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[52, 59, af1 + d * 8, 3.2], [80, 92, af1, 3.6]], f, R), R);

  const { g0W, g0P, g1W, g1P } = kimInspectionArms(a, d, plus);
  if (f >= 4 && f <= 45) {
    // Open-air vertical palm clap right out in front of chest silhouette (against bright background!):
    // Hands separate cleanly vertically (upper palm UP, lower palm DOWN) with BOTH elbows anchored strictly low!
    const sep = 1 - clapPhase;
    const cCenter = [a.shoulders[1][0] + d * 4.5, a.shoulders[1][1] + 6.5];
    const c0 = [cCenter[0] - d * (0.4 + sep * 4.5), cCenter[1] + sep * 6.5];
    const c1 = [cCenter[0] + d * (0.4 + sep * 3.5), cCenter[1] - sep * 6.5];
    setArmAnatomical(a, a0, 0, mix(g0W, c0, clapIn), plus(a.shoulders[0], -d * 3, 18), R);
    setArmAnatomical(a, a0, 1, mix(g1W, c1, clapIn), plus(a.shoulders[1], d * 2, 16), R);
    a.handGrip = [0.22, 0.22];
    if (clapPhase > 0.80) a.kimProp = { kind: 'clapSpark', x: cCenter[0], y: cCenter[1] };
  } else if (f > 45 && f <= 88) {
    // Seamless cocked pullback (F46..52) -> unmistakable elevated commanding finger-point straight at opponent's eyes!
    const cockPt = plus(a.shoulders[1], -d * 3, 5);
    const ptTarget = plus(a.shoulders[1], d * 24.0, -6.5);
    const leadGoal = f < 52 ? mix(plus(a.shoulders[1], d * 6, 6), cockPt, windUp) : mix(cockPt, ptTarget, pointSurge);
    setArmAnatomical(a, a0, 1, leadGoal, plus(a.shoulders[1], d * 4, 13), R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.hip, -d * 5.5, -2.5), Math.max(windUp, pointSurge)), plus(a.shoulders[0], -d * 6, 13), R);
    a.handGrip = [0.05, 0.14];
    if (f >= 56 && f <= 74) a.kimProp = { kind: 'pointLines', x: a.hands[1][0], y: a.hands[1][1] };
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.18];
  }

  // Expression: consistent deadpan squint during K-clap -> continuous commanding roar across ENTIRE point & opponent flinch (F52..78)!
  if (f >= 52 && f <= 78) { a.expression = 'fierce'; a.roar = 1; }
  else a.expression = 0;

  // Opponent (`b`): startled recoil when pointed at (F58..82), then steps cleanly back!
  const recoil = response === 'evade' ? 15 : response === 'guard' ? 9 : 12;
  const shock = phase(f, 58, 66) * (1 - phase(f, 82, 96));
  let b = rigBody(b0, [b0.hip[0] + d * recoil * shock, b0.hip[1] + 2.2 * shock], -7.5 * shock);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[58, 66, bf1 + d * recoil, 3.6], [88, 96, bf1, 3.8]], f, R), R);
  applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[62, 70, bf0 + d * recoil, 3.8], [82, 91, bf0, 4.0]], f, R), R);
  if (f < 58) { b = bIdle; b.expression = 0; }
  else if (shock > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 10, -2), plus(b.shoulders[0], d * 6, 13), plus(b.head, -d * 13, -2), plus(b.shoulders[1], d * 5, 14), 1 - shock, R);
    b.expression = shock > 0.35 ? 'fierce' : 0;
  } else {
    idleDefGuard(b, b0, R);
  }

  if (f >= 92) {
    const bt = phase(f, 92, 103);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[1].slice();
  const impactFrame = (f === 58 || f === 59)
    ? { phase: f - 58, ink: '#180408', accent: f === 58 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
  const hitstopJitter = (f >= 58 && f <= 62) ? (f % 2 ? 1.5 : -1.3) : 0;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash: null, defenderFlash: 0, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// K1. sig-kim-belly-bump (94F · body@34 h6) — 135kg Heavyweight Belly-Bump!!
// ═════════════════════════════════════════════════════════════════════════════
function sigKimBellyBump(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 80, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const ramDist = Math.round(Math.max(30, baseGap - 30 * aLeg));

  const hitW = clean ? (f < 34 ? 0 : f <= 44 ? 1.0 : pulse(f, 33, 44, 68)) : 0;
  const bounce = clean ? whipEase(phase(f, 35, 52)) * (1 - ease(phase(f, 66, 80))) : 0;
  const bEv = evade ? phase(f, 26, 34) * (1 - phase(f, 60, 74)) : 0;
  const bGp = guard ? pulse(f, 32, 36, 52) : 0;

  const bX = b0.hip[0] + d * (clean ? 34 * bounce : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (10 * hitW - 9 * Math.sin(Math.PI * phase(f, 35, 50))) * bLeg : guard ? 5 * bGp * bLeg : 0);
  const bLean = clean ? -30 * hitW : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -16 * hitW : 0 });
  if (clean && hitW > 0.35) snapHead(b, -2.5 * hitW, -2.0 * hitW);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[35, 51, bf0 + d * 34, 6.2], [66, 79, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[37, 53, bf1 + d * 34, 5.4], [68, 81, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 28, 4.2], [60, 73, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 28, 4.2], [62, 75, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[32, 41, bf0 + d * 10, 3.8], [58, 70, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[34, 43, bf1 + d * 10, 3.8], [60, 72, bf1, 3.8]], f, R), R);
  }

  if (guard && f >= 26 && f <= 54) {
    const gw = pulse(f, 26, 34, 54);
    blendDefArmsToIdle(b, b0, plus(b.hip, -d * 8, -10), plus(b.shoulders[0], d * 6, 13), plus(b.hip, -d * 5, -10), plus(b.shoulders[1], d * 6, 14), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && hitW > 0.08) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 9, 5), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 60, 74)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Kim 135kg): Big theatrical inhale & belly puff (F6..20) -> Heavy charging stomp -> Belly-first ram (F34)!
  const puff = coilEase(phase(f, 4, 18)) * (1 - phase(f, 20, 28));
  const ram = f < 22 ? 0 : (f <= 42 ? whipEase(phase(f, 22, 34)) : 1 - ease(phase(f, 42, 60)));
  const ret = ease(phase(f, 60, 78));
  const aX = a0.hip[0] + d * (ramDist * whipEase(phase(f, 14, 34)) + 4 * ram) * (1 - ret);
  const aY = a0.hip[1] + (5.0 * puff + 3.0 * ram) * aLeg;
  const aLean = 8 * puff - 18 * ram; // Lean BACK so huge round Mao-suit belly leads the collision!
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -14 * ram, headDelta: -6 * puff + 8 * ram });
  a.ribExpansion = 0.8 + 1.85 * puff + 2.45 * ram;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[14, 24, af0 + d * Math.round(ramDist * 0.55), 4.4], [24, 34, af0 + d * ramDist, 4.6], [60, 75, af0, 4.2]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[16, 26, af1 + d * Math.round(ramDist * 0.45), 4.0], [26, 36, af1 + d * (ramDist - 6), 4.2], [62, 77, af1, 4.2]], f, R), R);

  // Arms flung proudly outward-back during belly ram, PLUS near fist grazes flush on opponent's torso at F34 (G5 safe!)
  const { g0W, g0P, g1W, g1P } = kimInspectionArms(a, d, plus);
  const bodyHitPt = clean ? [b.hip[0] - d * 2, b.hip[1] - 10] : plus(a.hip, d * 18, -10);
  if (f >= 28 && f <= 46) {
    // Subtle front-hand belly-shove escort while huge belly leads impact -> clean visual + G5 contact lock!
    applySigPunch(a, a0, 0, mix(g0W, bodyHitPt, ram), plus(a.shoulders[0], -d * 8, 13), { stretch: 0, gloveLen: 1.0, drive: ram, sakuga: false }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], -d * 6, 16), ram), plus(a.shoulders[1], -d * 8, 12), R);
    a.handGrip = [0.10, 0.15];
  } else {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 10, 16), puff), plus(a.shoulders[0], -d * 10, 12), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 6, 15), puff), g1P, R);
    a.handGrip = [0.05, 0.18];
  }

  if (f >= 24 && f <= 44) { a.expression = 'fierce'; a.roar = 1; } else a.expression = 0;

  if (f >= 80) {
    const bt = phase(f, 80, 93);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = [a.hip[0] + d * 12, a.hip[1] - 10];
  const impactFrame = clean && (f === 34 || f === 35)
    ? { phase: f - 34, ink: '#180408', accent: f === 34 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
  const defenderFlash = clean ? (f === 34 ? 0.90 : f === 35 ? 0.44 : 0) : 0;
  const hitstopJitter = clean && (f >= 35 && f <= 40) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = clean && f === 34 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// K2. sig-kim-red-button (110F · feint@42 h8) — Iconic 16-Bit Red Button!!
// ═════════════════════════════════════════════════════════════════════════════
function sigKimRedButton(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 96, R);

  // Podium smoothly rises from floor (F8..18) and smoothly sinks back down (F70..84) with ZERO shoe clipping!
  const podIn = ease(phase(f, 8, 18)) * (1 - ease(phase(f, 70, 84)));
  const palmUp = coilEase(phase(f, 14, 30)) * (1 - phase(f, 34, 42));
  const slamHit = whipEase(phase(f, 34, 42));
  const slamHold = f < 34 ? 0 : (f <= 56 ? slamHit : 1 - ease(phase(f, 56, 72)));
  const armRet = ease(phase(f, 56, 72));

  const aLean = -6 * palmUp + 14 * slamHold;
  let a = rigBody(a0, [a0.hip[0], a0.hip[1] + 2.5 * slamHold], aLean, { headDelta: -5 * palmUp + 4 * slamHold });
  a.ribExpansion = 0.8 + 0.9 * palmUp + 1.2 * slamHold;
  applyFlatStepLeg(a, a0, 0, dashFoot(a0.soles[0](4, 2.3)[0], [], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(a0.soles[1](4, 2.3)[0], [], f, R), R);

  const btnX = a.hip[0] + d * 24.5;
  const btnY = 104.0 + (1 - podIn) * 44.0;
  if (podIn > 0.04) {
    a.kimProp = { kind: 'redButton', x: btnX, y: btnY, pressed: f >= 41 && f <= 58, handOver: f >= 34 && f <= 66 };
  }

  const { g0W, g0P, g1W, g1P } = kimInspectionArms(a, d, plus);
  // Lead arm (j=1) rises HIGH above button (F14..33) -> SMASHES dead-center onto red dome (F34..56)
  // -> retracts DIRECTLY back to g1W rest (F56..72, ZERO reverse upward bounce!).
  const skyHand = [btnX - d * 3.0, 74.0];
  const btnTop = [btnX - d * 2.0, btnY - 3.5];
  if (f >= 12 && f <= 74) {
    const goal = f < 34 ? mix(g1W, skyHand, palmUp) : f <= 56 ? mix(skyHand, btnTop, slamHit) : mix(btnTop, g1W, armRet);
    const pole = f < 34 ? mix(g1P, plus(a.shoulders[1], d * 4, -4), palmUp) : f <= 56 ? plus(a.shoulders[1], d * 2, -2) : mix(plus(a.shoulders[1], d * 2, -2), g1P, armRet);
    setArmAnatomical(a, a0, 1, goal, pole, R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.hip, -d * 5.5, -2.5), Math.max(palmUp, slamHold)), plus(a.shoulders[0], -d * 6, 13), R);
    a.handGrip = [0.05, 0.22];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.18];
  }

  if (f >= 24 && f <= 58) { a.expression = 'fierce'; a.roar = 1; } else a.expression = 0;

  // Opponent (`b`): comical shockwave blast knockback right as Kim slams the red button at F42!
  const blast = clean ? (f < 42 ? 0 : f <= 54 ? 1.0 : pulse(f, 41, 54, 82)) : 0;
  const fly = clean ? whipEase(phase(f, 43, 60)) * (1 - ease(phase(f, 78, 94))) : 0;
  const bEv = evade ? phase(f, 36, 44) * (1 - phase(f, 74, 88)) : 0;
  const bGp = guard ? pulse(f, 40, 45, 68) : 0;

  const bX = b0.hip[0] + d * (clean ? 34 * fly : evade ? 28 * bEv : 12 * bGp);
  const bY = b0.hip[1] + (clean ? (6 * blast - 11 * Math.sin(Math.PI * phase(f, 43, 58))) * bLeg : guard ? 5 * bGp * bLeg : 0);
  const bLean = clean ? -34 * blast : evade ? -16 * bEv : -12 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -22 * blast : 0 });
  if (clean && blast > 0.35) snapHead(b, -3.0 * blast, -2.5 * blast);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[43, 59, bf0 + d * 34, 7.2], [78, 92, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[45, 61, bf1 + d * 34, 6.2], [80, 94, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[36, 44, bf0 + d * 28, 4.2], [74, 87, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[38, 46, bf1 + d * 28, 4.2], [76, 89, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[40, 50, bf0 + d * 12, 3.8], [72, 84, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[42, 52, bf1 + d * 12, 3.8], [74, 86, bf1, 3.8]], f, R), R);
  }

  if (guard && f >= 36 && f <= 70) {
    const gw = pulse(f, 36, 44, 70);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && blast > 0.08) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 74, 88)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  if (f >= 96) {
    const bt = phase(f, 96, 109);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f >= 42 && f <= 56 ? [b.hip[0], b.hip[1] - 14] : [btnX, btnY - 6];
  const impactFrame = clean && (f === 42 || f === 43)
    ? { phase: f - 42, ink: '#180408', accent: f === 42 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
  const defenderFlash = clean ? (f === 42 ? 0.96 : f === 43 ? 0.50 : 0) : 0;
  const hitstopJitter = clean && (f >= 43 && f <= 49) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && f === 42 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// K3. sig-kim-binocular-bait (96F · feint@18, hook@40, straight@56 h6)
// ═════════════════════════════════════════════════════════════════════════════
function sigKimBinocularBait(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  // Clean non-overlapping 2-Act staging:
  //   Act 1 (F4..28): Planted cleanly at normal spacing (0px leg overlap!) peering absurdly through binoculars across short gap!
  //   Act 2 (F30..64): Crisp forward dash into clean punching range -> LEAD slap (F40) -> clear cocked windup (F48)
  //                    -> full-extension LEAD heavy haymaker/cross (F56, 0px cramped chin, 0px leg overlap!) -> grounded recovery!
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 52 * aLeg));

  const h1 = clean ? (f < 40 ? 0 : f <= 53 ? 0.88 : pulse(f, 39, 53, 60)) : 0;
  const h2 = clean ? (f < 56 ? 0 : f <= 64 ? 1.0 : pulse(f, 55, 64, 80)) : 0;
  const bEv = evade ? phase(f, 34, 42) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? (pulse(f, 38, 42, 52) * 0.6 + pulse(f, 54, 58, 70)) : 0;

  const bX = b0.hip[0] + d * (clean ? (8 * whipEase(phase(f, 40, 48)) + 20 * whipEase(phase(f, 57, 68))) * (1 - ease(phase(f, 70, 84))) : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (5 * h1 + 8 * h2) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-18 * h1 - 24 * h2) : evade ? -16 * bEv : -8 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-14 * h1 - 20 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, -2.8 * h2, -2.4 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[40, 48, bf0 + d * 8, 3.8], [57, 68, bf0 + d * 28, 4.6], [70, 83, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[42, 50, bf1 + d * 8, 3.8], [59, 70, bf1 + d * 28, 4.4], [72, 85, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 28, 4.2], [70, 81, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 28, 4.2], [72, 83, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[38, 46, bf0 + d * 4, 3.8], [54, 62, bf0 + d * 8, 3.8], [68, 80, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[40, 48, bf1 + d * 4, 3.8], [56, 64, bf1 + d * 8, 3.8], [70, 82, bf1, 3.8]], f, R), R);
  }

  if (guard && ((f >= 34 && f <= 50) || (f >= 50 && f <= 70))) {
    const gw = f <= 50 ? pulse(f, 34, 40, 50) : pulse(f, 50, 56, 70);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.1 || h2 > 0.1)) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 9, 5), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 68, 82)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const binoc = phase(f, 5, 12) * (1 - phase(f, 25, 31));
  const slap = whipEase(phase(f, 33, 40)) * (1 - ease(phase(f, 43, 49)));
  const wind2 = coilEase(phase(f, 44, 50)) * (1 - phase(f, 50, 56));
  const cross = f < 50 ? 0 : (f <= 64 ? whipEase(phase(f, 50, 56)) : 1 - ease(phase(f, 64, 75)));
  const ret = ease(phase(f, 68, 82));

  const dash1 = strikeDist * whipEase(phase(f, 30, 39));
  const dash2 = 6 * whipEase(phase(f, 48, 56));
  const aX = a0.hip[0] + d * (dash1 + dash2) * (1 - ret);
  const aY = a0.hip[1] + (2.5 * slap + 3.5 * wind2 + 3.5 * cross) * aLeg;
  const aLean = -2.5 * binoc + 11 * slap - 8 * wind2 + 16 * cross;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 6 * slap - 8 * wind2 + 12 * cross, headDelta: -aLean * 0.35 });
  a.hipYaw = -0.20 * slap + 0.28 * wind2 - 0.32 * cross;

  // Feet stay 100% planted at normal spacing during Act 1 binoculars -> crisp lunge for Act 2 -> grounded step-back!
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[30, 39, af0 + d * strikeDist, 4.0], [48, 56, af0 + d * (strikeDist + 6), 3.6], [68, 81, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[31, 40, af1 + d * (strikeDist - 3), 3.6], [49, 57, af1 + d * (strikeDist + 3), 3.4], [70, 83, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = kimInspectionArms(a, d, plus);
  const eyePt = plus(a.head, d * 9.0, -2.5);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 34, a.head[1] + 2];

  if (binoc > 0.08) {
    // BOTH hands raised crisply to hold binoculars at eye level (0px overlap with opponent!)
    setArmAnatomical(a, a0, 1, mix(g1W, plus(eyePt, d * 3.5, 1.5), binoc), plus(a.shoulders[1], d * 4, 13), R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(eyePt, -d * 2.0, 2.5), binoc), plus(a.shoulders[0], -d * 3, 13), R);
    a.handGrip = [0.12, 0.12];
    if (binoc > 0.45) a.kimProp = { kind: 'binoculars', x: eyePt[0] - d * 2, y: eyePt[1] };
  } else if (f >= 31 && f <= 45) {
    // 1st hit: LEAD ARM (j=1) fast surprise slap cleanly in open air -> 100% UNOBSTRUCTED ROARING FACE!
    applySigPunch(a, a0, 1, mix(g1W, jawT, slap), plus(a.shoulders[1], d * 2, 13), {
      stretch: clean && f === 40 ? 0.16 : 0, gloveLen: clean && f === 40 ? 1.44 : 1, drive: slap, sakuga: clean && f === 40,
    }, R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.hip, -d * 6, -3), slap), g0P, R);
    a.handGrip = [0.08, 0.22];
  } else if (f > 45 && f <= 75) {
    // Clear high-visibility cocked windup (F46..50, ZERO dead dropped arms!) -> full-extension LEAD heavy follow-through haymaker (F56)!
    const cockHigh = plus(a.shoulders[1], -d * 3, -9);
    const leadGoal = f < 50 ? mix(jawT, cockHigh, wind2) : mix(cockHigh, jawT, cross);
    applySigPunch(a, a0, 1, leadGoal, plus(a.shoulders[1], d * 2, 12), {
      stretch: clean && f === 56 ? 0.18 : 0, gloveLen: clean && f === 56 ? 1.50 : 1, drive: cross, sakuga: clean && f === 56,
    }, R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.hip, -d * 6, -3), Math.max(wind2, cross)), g0P, R);
    a.handGrip = [0.05, 0.0];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.18];
  }

  if (f >= 35 && f <= 66) { a.expression = 'fierce'; if (f >= 39 && f <= 62) a.roar = 1; } else a.expression = 0;

  if (f >= 82) {
    const bt = phase(f, 82, 95);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[1].slice();
  const impactFrame = clean && (f === 56 || f === 57)
    ? { phase: f - 56, ink: '#180408', accent: f === 56 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.1 } : null;
  const defenderFlash = clean ? (f === 40 ? 0.75 : f === 41 ? 0.34 : f === 56 ? 0.92 : f === 57 ? 0.44 : 0) : 0;
  const hitstopJitter = clean && ((f >= 41 && f <= 43) || (f >= 57 && f <= 62)) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = clean && (f === 40 || f === 56) ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// K4. sig-kim-dictator-palm (98F · body@28, straight@48 h6) — Sumo Double Palm
// ═════════════════════════════════════════════════════════════════════════════
function sigKimDictatorPalm(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepDist = Math.round(Math.max(24, baseGap - 43 * aLeg));

  const h1 = clean ? (f < 28 ? 0 : f <= 45 ? 0.88 : pulse(f, 27, 45, 52)) : 0;
  const h2 = clean ? (f < 48 ? 0 : f <= 56 ? 1.0 : pulse(f, 47, 56, 76)) : 0;
  const bEv = evade ? phase(f, 42, 50) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 40) * 0.6 + pulse(f, 46, 51, 64)) : 0;

  const bX = b0.hip[0] + d * (clean ? (8 * whipEase(phase(f, 28, 36)) + 22 * whipEase(phase(f, 49, 62))) * (1 - ease(phase(f, 70, 84))) : evade ? 28 * bEv : 9 * bGp);
  const bY = b0.hip[1] + (clean ? (7 * h1 + 8 * h2) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (18 * h1 - 30 * h2) : evade ? -16 * bEv : -8 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (10 * h1 - 20 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, -2.8 * h2, -2.2 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[28, 36, bf0 + d * 8, 3.8], [49, 62, bf0 + d * 30, 5.0], [70, 83, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[30, 38, bf1 + d * 8, 3.8], [51, 64, bf1 + d * 30, 4.6], [72, 85, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[42, 50, bf0 + d * 28, 4.2], [70, 81, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[44, 52, bf1 + d * 28, 4.2], [72, 83, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 35, bf0 + d * 4, 3.8], [46, 56, bf0 + d * 9, 3.8], [68, 80, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 37, bf1 + d * 4, 3.8], [48, 58, bf1 + d * 9, 3.8], [70, 82, bf1, 3.8]], f, R), R);
  }

  if (guard && ((f >= 22 && f <= 38) || (f >= 42 && f <= 62))) {
    const gw = f <= 38 ? pulse(f, 22, 28, 38) : pulse(f, 42, 48, 62);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.1 || h2 > 0.1)) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 9, 5), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 66, 80)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const p1 = whipEase(phase(f, 21, 28)) * (1 - ease(phase(f, 32, 40)));
  const p2 = f < 41 ? 0 : (f <= 56 ? whipEase(phase(f, 41, 48)) : 1 - ease(phase(f, 56, 70)));
  const ret = ease(phase(f, 68, 84));

  const aX = a0.hip[0] + d * (stepDist * whipEase(phase(f, 4, 18)) + 4 * p2) * (1 - ret);
  const aY = a0.hip[1] + (4.5 * p1 + 5.5 * p2) * aLeg;
  const aLean = 14 * p1 + 20 * p2;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * p1 + 12 * p2, headDelta: -aLean * 0.35 });
  a.hipYaw = 0.24 * p1 - 0.34 * p2;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 17, af0 + d * stepDist, 4.4], [68, 82, af0, 4.2]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (stepDist - 5), 4.0], [70, 84, af1, 4.2]], f, R), R);

  const { g0W, g0P, g1W, g1P } = kimInspectionArms(a, d, plus);
  const bodyT = clean ? [b.hip[0] - d * 2, b.hip[1] - 11] : guard ? [b.fists[0][0] - d * 2, b.hip[1] - 11] : [a.hip[0] + d * 34, a.hip[1] - 11];
  const chestT = clean ? [b.head[0] - d * 1, b.head[1] + 6] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 4] : [a.shoulders[1][0] + d * 36, a.shoulders[1][1] - 2];

  if (f >= 16 && f <= 39) {
    applySigPunch(a, a0, 0, mix(g0W, bodyT, p1), plus(a.shoulders[0], -d * 7, 14), {
      stretch: clean && f === 28 ? 0.14 : 0, gloveLen: clean && f === 28 ? 1.40 : 1, drive: p1, sakuga: clean && f === 28,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.hip, -d * 5, -4), p1), g1P, R);
    a.handGrip = [0.22, 0.15];
  } else if (f > 39 && f <= 70) {
    applySigPunch(a, a0, 1, mix(g1W, chestT, p2), plus(a.shoulders[1], -d * 6, 14), {
      stretch: clean && f === 48 ? 0.16 : 0, gloveLen: clean && f === 48 ? 1.48 : 1, drive: p2, sakuga: clean && f === 48,
    }, R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.hip, -d * 6, -4), p2), g0P, R);
    a.handGrip = [0.15, 0.22];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.18];
  }

  if (f >= 24 && f <= 56) { a.expression = 'fierce'; if (f >= 45 && f <= 52) a.roar = 1; } else a.expression = 0;

  if (f >= 84) {
    const bt = phase(f, 84, 97);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 39 ? a.fists[0].slice() : a.fists[1].slice();
  const impactFrame = clean && (f === 48 || f === 49)
    ? { phase: f - 48, ink: '#180408', accent: f === 48 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
  const defenderFlash = clean ? (f === 28 ? 0.72 : f === 29 ? 0.32 : f === 48 ? 0.92 : f === 49 ? 0.44 : 0) : 0;
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 49 && f <= 54)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 28 || f === 48) ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// K5. sig-kim-sumo-body-slam (147F) — Canonical `sampleGrapple` Body-Press!!
// ═════════════════════════════════════════════════════════════════════════════
function sigKimSumoBodySlam(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 6, 25, 52);
    const stepX = guard ? 24 : 30;
    let a = rigBody(a0, [a0.hip[0] + d * stepX * sh, a0.hip[1] + 13 * sh * aLeg], 26 * sh);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[5, 21, af0 + d * stepX, 4.2], [36, 52, af0, 4.2]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[9, 25, af1 + d * (stepX - 6), 4.2], [40, 56, af1, 4.2]], f, R), R);
    const bEv = evade ? phase(f, 12, 25) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 24, bf0 + d * 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[14, 25, bf0 + d * 10, 4.2], [36, 50, bf0, 4.2]] : [], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 26, bf1 + d * 28, 4.2], [47, 59, bf1, 4.2]] : guard ? [[16, 27, bf1 + d * 14, 4.2], [38, 52, bf1, 4.2]] : [], f, R), R);
    const { g0W, g0P, g1W, g1P } = kimInspectionArms(a, d, plus);
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(g0W, plus(b.hip, -d * 4, 4), sh), plus(a.shoulders[0], -d * 5, 14), R);
      setArmAnatomical(a, a0, 1, mix(g1W, plus(b.hip, d * 2, 6), sh), plus(a.shoulders[1], -d * 5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], d * 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + d * 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], d * 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, g0W, g0P, R);
      setArmAnatomical(a, a0, 1, g1W, g1P, R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 60) {
      const [ai, bi] = getIdleEnds(data, looks, f, 60, R);
      a = blendToIdle(a, ai, phase(f, 60, 76));
      b = blendToIdle(b, bi, phase(f, 60, 76));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const g = R.sampleGrapple(data, looks, CANON_FAULT_LINE, Math.min(f, CANON_FAULT_LINE.count - 1), beat, { response: 'yield' });
  const [a, b] = g.poses;
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 4.6 * Math.sin(Math.PI * phase(f, 2, 27)));
  // Keep Kim's fierce face 100% UNOBSTRUCTED during shoot entry (F0..24) and lock near arm visibly around hoisted thighs/hips (F25..68)!
  if (f <= 24) {
    const { g0W } = kimInspectionArms(a, d, plus);
    const shootT = phase(f, 10, 24);
    const lowHug = [b.hip[0] - d * 5, Math.max(a.chin[1] + 11, b.hip[1] + 8)];
    setArmAnatomical(a, a0, 0, mix(g0W, lowHug, shootT), plus(a.shoulders[0], -d * 5, 16), R);
    a.handGrip = [0.10, 0.15];
  } else if (f >= 25 && f <= 68) {
    // Route near hand strictly BELOW double chin around hoisted dummy's thighs/hips -> 0% face occlusion + solid 2-hand lift!
    const thighY = b.knees?.[0]?.[1] ?? (b.hip[1] + 10);
    const hugPt = [b.hip[0] - d * 2, Math.max(a.chin[1] + 17, Math.min(134, (b.hip[1] + thighY) * 0.5 + 3))];
    R.setArmFlush(a, a0, 0, hugPt, plus(a.shoulders[0], -d * 2, 19));
    a.handGrip = [0.15, 0.15];
  }
  if (f >= 38 && f <= 62) {
    for (let j = 0; j < 2; j++) {
      const ball = a.soles[j](4, 2.3);
      if (ball[1] >= 136.5) R.setSoleClean(a, j, [ball[0], Math.min(BUILD_MAT_Y, ball[1])], 0, ball[1] >= 138.2);
    }
  }
  if (f >= 72 && f <= 84) {
    const [bUp] = R.legLens(b0);
    for (let j = 0; j < 2; j++) {
      if (b.knees[j][1] < 131 || b.feet[j][1] < 135) {
        let kx = b.knees[j][0], ky = Math.max(b.knees[j][1], 131.5);
        const r = b.roots[j], dx = kx - r[0], dy = ky - r[1], dK = Math.hypot(dx, dy);
        if (dK > bUp * 1.18 && dK > 0.1) { kx = r[0] + dx * (bUp * 1.18 / dK); ky = r[1] + dy * (bUp * 1.18 / dK); }
        setAthleticFootK(b, j, [kx, ky], [b.feet[j][0], Math.max(b.feet[j][1], 136.0)], -4);
      }
    }
  }
  if (f >= 84 && f <= 146) {
    const mountW = Math.min(1, phase(f, 84, 90));
    const clampedLean = Math.max(-3, Math.min(18, a.lean));
    const leanDiff = (clampedLean - a.lean) * mountW;
    if (Math.abs(leanDiff) > 0.2) {
      const rot = local([0, 0], 1, leanDiff * d);
      const spinPt = (pt) => {
        const [rx, ry] = rot(pt[0] - a.hip[0], pt[1] - a.hip[1]);
        return [a.hip[0] + rx, a.hip[1] + ry];
      };
      a.lean += leanDiff;
      a.angle += leanDiff * 0.65;
      a.pelvis = a.pelvis + (a.lean - a.pelvis) * 0.35 * mountW;
      a.belt = local(a.hip, a.d, a.pelvis);
      a.head = spinPt(a.head);
      a.chin = spinPt(a.chin);
      a.shoulders = a.shoulders.map(spinPt);
    }
    const postPt = [b.hip[0] + d * 18, Math.min(126, b.hip[1] - 12)];
    const hipVictory = plus(a.hip, -d * 5.0, -3.5);
    if (f <= 122) {
      const pUp = coilEase(phase(f, 84, 96)) * (1 - phase(f, 97, 103));
      const pHit = whipEase(phase(f, 97, 103)) * (1 - ease(phase(f, 110, 122)));
      const poundSky = [a.head[0] - d * 12, Math.max(28, a.head[1] - 18)];
      const poundFace = [b.head[0] - d * 2, Math.min(134, b.head[1] - 2)];
      const armPt = f < 97 ? mix(hipVictory, poundSky, pUp) : f > 110 ? mix(hipVictory, poundFace, pHit) : mix(poundSky, poundFace, pHit);
      const poundPole = f < 97 ? mix(plus(a.shoulders[0], -d * 6, 12), plus(a.shoulders[0], -d * 10, -2), pUp) : plus(a.shoulders[0], -d * 8, 12);
      setArmAnatomical(a, a0, 1, mix(a.hands[1], postPt, Math.max(pUp, pHit)), plus(a.shoulders[1], -d * 4, 14), R);
      applySigPunch(a, a0, 0, armPt, poundPole, {
        stretch: f === 103 ? 0.16 : f === 104 ? 0.08 : 0,
        gloveLen: f === 103 ? 1.44 : f === 104 ? 1.22 : 1,
        gloveWid: f === 103 ? 1.26 : f === 104 ? 1.12 : 1,
        drive: pHit, sakuga: f === 103 || f === 104,
      }, R);
      if (f >= 103 && f <= 109) {
        const bounce = 3.2 * pulse(f, 102, 104, 109);
        b.head = [b.head[0] + d * 1.5 * bounce, Math.min(135, b.head[1] + bounce)];
        b.chin = [b.chin[0] + d * 1.5 * bounce, Math.min(137, b.chin[1] + bounce)];
      }
    } else {
      // Clean authoritative mounted victory pin (F123..146: rear hand rests on hip, lead hand pins chest -> ZERO floating fist under chin!)
      setArmAnatomical(a, a0, 0, hipVictory, plus(a.shoulders[0], -d * 6, 13), R);
      setArmAnatomical(a, a0, 1, postPt, plus(a.shoulders[1], -d * 4, 14), R);
    }
    a.handGrip = [0.05, 0.15];
  }
  // Continuous fierce intensity across slam -> mount -> ground-and-pound (ZERO expression whiplash!)
  if (f >= 64 && f <= 114) {
    a.expression = 'fierce';
    a.roar = (f <= 78 || f >= 92) ? 1 : 0;
  } else {
    a.expression = 0;
  }
  if (f >= 22) { b.hurt = 1; b.expression = 'hurt'; }
  if (f <= 20 || f >= 84) enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 96 && f <= 112) ? a.fists[0].slice() : g.point;
  let impactFrame = null;
  if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#180408', accent: f === 73 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 };
  if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#180408', accent: f === 103 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  const defenderFlash = f === 73 ? 0.88 : f === 74 ? 0.42 : f === 103 ? 0.94 : f === 104 ? 0.46 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108)) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = (f === 73 || f === 103) ? { sx: 1.15, sy: 0.85 } : null;
  const layers = (f === 73 || f === 74 || (f >= 84 && f <= 122)) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, point, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// K6. sig-kim-aoji-uppercut (104F · feint@20, upper@48 h7) — Point -> Uppercut!
// ═════════════════════════════════════════════════════════════════════════════
function sigKimAojiUppercut(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepDist = Math.round(Math.max(24, baseGap - 43 * aLeg));

  const hitW = clean ? (f < 48 ? 0 : f <= 58 ? 1.0 : pulse(f, 47, 58, 80)) : 0;
  const launch = clean ? whipEase(phase(f, 49, 64)) * (1 - ease(phase(f, 76, 90))) : 0;
  const bEv = evade ? phase(f, 42, 50) * (1 - phase(f, 72, 86)) : 0;
  const bGp = guard ? pulse(f, 46, 51, 66) : 0;

  const bX = b0.hip[0] + d * (clean ? 26 * launch : evade ? 28 * bEv : 9 * bGp);
  const bY = b0.hip[1] + (clean ? (-8 * Math.sin(Math.PI * phase(f, 48, 60)) + 5 * hitW) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? -36 * hitW : evade ? -16 * bEv : -8 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -26 * hitW : 0 });
  if (clean && hitW > 0.35) snapHead(b, -3.2 * hitW, -3.8 * hitW);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[49, 63, bf0 + d * 26, 5.8], [76, 89, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[51, 65, bf1 + d * 26, 5.2], [78, 91, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[42, 50, bf0 + d * 28, 4.2], [72, 85, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[44, 52, bf1 + d * 28, 4.2], [74, 87, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[46, 55, bf0 + d * 9, 3.8], [70, 82, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[48, 57, bf1 + d * 9, 3.8], [72, 84, bf1, 3.8]], f, R), R);
  }

  if (guard && f >= 40 && f <= 66) {
    const gw = pulse(f, 40, 48, 66);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && hitW > 0.08) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 9, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 6), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 70, 84)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const scold = phase(f, 10, 18) * (1 - phase(f, 26, 33));
  const upCoil = coilEase(phase(f, 28, 42)) * (1 - phase(f, 42, 48));
  const upHit = f < 42 ? 0 : (f <= 58 ? whipEase(phase(f, 42, 48)) : 1 - ease(phase(f, 58, 74)));
  const ret = ease(phase(f, 74, 88));

  const aX = a0.hip[0] + d * (stepDist * whipEase(phase(f, 6, 36)) + 4 * upHit) * (1 - ret);
  const aY = a0.hip[1] + (10.5 * upCoil - 5.5 * upHit) * aLeg;
  const aLean = -3 * scold + 16 * upCoil - 14 * upHit;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * upCoil + 14 * upHit, headDelta: -aLean * 0.35 });
  a.hipYaw = -0.32 * upCoil + 0.36 * upHit;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[6, 20, af0 + d * Math.round(stepDist * 0.45), 4.0], [28, 40, af0 + d * stepDist, 4.4], [74, 86, af0, 4.2]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + d * Math.round(stepDist * 0.40), 3.6], [30, 42, af1 + d * (stepDist - 5), 4.0], [76, 88, af1, 4.2]], f, R), R);

  const { g0W, g0P, g1W, g1P } = kimInspectionArms(a, d, plus);
  const scoldPt = plus(a.shoulders[1], d * 28, -5);
  const lowCoil = plus(a.hip, d * 2, 4);
  const chinT = clean ? [b.chin[0] - d * 1, b.chin[1] - 4] : guard ? [b.fists[0][0] - d * 2, b.chin[1] - 2] : [a.head[0] + d * 28, a.head[1] - 12];

  if (scold > 0.1) {
    setArmAnatomical(a, a0, 1, mix(g1W, scoldPt, scold), plus(a.shoulders[1], d * 3, 13), R);
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    a.handGrip = [0.05, 0.18];
  } else if (f >= 28 && f <= 74) {
    const goal = f < 42 ? mix(g0W, lowCoil, upCoil) : mix(lowCoil, chinT, upHit);
    applySigPunch(a, a0, 0, goal, plus(a.shoulders[0], -d * 6, 16), {
      stretch: clean && f === 48 ? 0.16 : 0, gloveLen: clean && f === 48 ? 1.50 : 1, drive: upHit, sakuga: clean && f === 48,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.hip, -d * 6, -4), Math.max(upCoil, upHit)), plus(a.shoulders[1], -d * 8, 13), R);
    a.handGrip = [0.0, 0.12];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.18];
  }

  if (f >= 16 && f <= 58) { a.expression = 'fierce'; if (f >= 44 && f <= 54) a.roar = 1; } else a.expression = 0;

  if (f >= 90) {
    const bt = phase(f, 90, 103);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[1].slice();
  const trail = f >= 43 && f <= 54 ? [lowCoil, mix(lowCoil, point, 0.55), point] : [];
  const impactFrame = clean && (f === 48 || f === 49)
    ? { phase: f - 48, ink: '#180408', accent: f === 48 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.45 } : null;
  const defenderFlash = clean ? (f === 48 ? 0.94 : f === 49 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && (f >= 49 && f <= 55) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && f === 48 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// DISPATCHER
// ═════════════════════════════════════════════════════════════════════════════
export function sampleKimSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-kim-inspection-clap': return sigKimInspectionClap(data, looks, f, beat, response, R);
    case 'sig-kim-belly-bump':      return sigKimBellyBump(data, looks, f, beat, response, R);
    case 'sig-kim-red-button':      return sigKimRedButton(data, looks, f, beat, response, R);
    case 'sig-kim-binocular-bait':  return sigKimBinocularBait(data, looks, f, beat, response, R);
    case 'sig-kim-dictator-palm':   return sigKimDictatorPalm(data, looks, f, beat, response, R);
    case 'sig-kim-sumo-body-slam':  return sigKimSumoBodySlam(data, looks, f, beat, response, R);
    case 'sig-kim-aoji-uppercut':   return sigKimAojiUppercut(data, looks, f, beat, response, R);
    default: return null;
  }
}
