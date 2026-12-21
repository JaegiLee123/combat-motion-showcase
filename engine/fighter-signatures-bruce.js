// fighter-signatures-bruce.js — Bruce Lee (이소룡 · 172cm · 64kg · Jeet Kune Do) Bespoke 7-Signature Suite
// Engineered strictly under AI_VS_ANIMATION_PASS_PROTOCOL (v2026.12.05) — DERIVE_DONT_INVENT:
//   B1. sig-bruce-one-inch-punch     (96F)  : Close-pocket 1-Inch Chest Anchor Hold -> Kinetic-Chain Explosive One-Inch Punch!
//   B2. sig-bruce-dragon-side-kick   (96F)  : JKD Oblique Stop-Kick (0px pivot lock) -> Pendulum High-Chamber Dragon Side Kick!
//   B3. sig-bruce-flying-dragon-kick (100F) : Lead Finger-Jab -> Deep Spring Launch -> Scissor-Tuck Airborne Flying Dragon Kick!
//   B4. sig-bruce-chain-fist-flurry  (102F) : Wing Chun Centerline Rapid 1-2-Body Chain Punches -> Roaring Dragon Finishing Hook!
//   B5. sig-bruce-nose-flick-counter (98F)  : Signature Thumb Nose-Flick Taunt -> Deep JKD Slip Under Jab -> Intercept Straight -> High Whip Kick!
//   B6. sig-bruce-dragon-whip-spin   (98F)  : Canonical 360° Sync Backspin (`canonicalSpinElbow`) -> Non-stop Dragon High Whip Kick!
//   B7. sig-bruce-enter-dragon-finish(108F) : Enter the Dragon Trapping Waistlock -> 3D-Interleaved Throw Slam -> Mount KO -> Zero-Moonwalk Standup!
//   Standards:
//     - Zero inverted/backward-bent elbows across all 7 skills (`enforcePairElbows` + anatomical posterior elbow poles)
//     - Zero moonwalk (`M1/M2 = 0` including B7 vertical standup + lifted alternating return steps)
//     - Restrained textbook Sakuga caps (stretch <= 0.16, gloveLen <= 1.44, 2F pure-white hit-flash, 0px air whiff across 172..218cm)

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261221_092647_codex';
import { fighterParts as P, detailParts as D } from './fighter-pixels.js?v=20261221_092647_codex';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261221_092647_codex';
import { ramp as leeRamp, win as leeWindow, drawing as leeKeys } from './kinetic/average-math.js?v=20261221_092647_codex';

// Rock back in two planted steps. Do not snap the front ankle through
// the rear one at the end of an advancing combination.
function leeStep(x0,x1,f,start,end,height=4.2){
  const t=leeRamp(f,start,end), lift=Math.sin(t*Math.PI);
  return {x:x0+(x1-x0)*t,y:140.4-height*lift,pitch:-4*lift,grounded:lift<.04}
}
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261221_092647_codex';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// 3D-Interleaved Trapping-Hoist Layers (Zero shorts-clip, 100% unobstructed Bruce head + nearArm wrapping OVER lifted opponent!)
const TRAP_HOIST_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, 63],
  [0, P.head | P.nearArm],
];

// Anatomical Elbow Polarity Guard (Zero inverted elbows across all 7 signatures!)
function enforceAnatomicalElbow(p, base, j, R) {
  if (!p || !p.shoulders || !p.elbows || !p.hands) return;
  if (Math.sin(p.chestYaw || 0) > 0.30 || Math.sin(p.turnAngle || 0) > 0.30) return;
  const d = p.d || 1;
  let sh = p.shoulders[j], el = p.elbows[j], ha = p.hands[j];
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

// Rotation-invariant athletic foot helper (zero ballerina toe-point!)
function setAthleticFootBL(p, j, knee, foot, deltaDeg = -8) {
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

// Exact ankle-pinned airborne foot helper (zero shin collapse, zero downward dangling foot!)
// Guarantees `p.ankles[j] === ankle` to 0.00px so horizontal tucked shins (7 / ㄷ flying side kick) hold exact bone length!
function setAnkleFootBL(p, j, knee, ankle, deltaDeg = 28) {
  const d = p.d || 1;
  const kPt = [knee[0], Math.min(BUILD_MAT_Y - 3, knee[1])];
  const aPt = [ankle[0], Math.min(BUILD_MAT_Y - 3, ankle[1])];
  p.knees[j] = kPt;
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const shinAng = Math.atan2(aPt[1] - kPt[1], (aPt[0] - kPt[0]) * d) * 180 / Math.PI;
  const pitch = shinAng - 90 + deltaDeg;
  const rad = Math.PI / 180;
  const c = Math.cos(pitch * rad), s = Math.sin(pitch * rad);
  const axL = -5.45 * scale, ayL = -7.2;
  const ball = [
    aPt[0] - d * (axL * c - ayL * s),
    aPt[1] - (axL * s + ayL * c),
  ];
  const rot = local(ball, d, pitch);
  const sole = (u, v) => rot((u - 4) * scale, v - 2.3);
  p.soles[j] = sole;
  p.feet[j] = sole(0, 0);
  p.ankles[j] = sole(-1.45, -4.9);
}

function fixBlendAirFeetBL(p) {
  for (let j = 0; j < 2; j++) {
    if (p.soles[j](4, 2.3)[1] < 137.5) {
      setAthleticFootBL(p, j, p.knees[j], p.feet[j], -8);
    }
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (7 Bespoke Bruce Lee Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const BRUCE_SIGNATURE_DEFS = [
  {
    id: 'sig-bruce-one-inch-punch',
    ownerId: 'bruce_lee',
    ownerKo: '이소룡',
    ko: '[이소룡] 촌경 · 원 인치 펀치 (One-Inch Punch)',
    tier: 6,
    count: 96,
    description: '1964년 롱비치 전설의 시연 재현! 초근접 1인치 거리에서 상대 명치 앞에 주먹을 댄 채 발목·무릎·골반을 극한으로 압축했다가, 2프레임 폭발 충격파로 상대를 도장 끝까지 날려버린다.',
    beats: [b('feint', 24, 1, 0, 1), b('straight', 52, 4, 0, 6)],
    poses: [
      [0, '절권도 배종 대치'],
      [24, '1인치 명치 거리 측정'],
      [44, '발목→골반 촌경 압축 코일'],
      [52, '★필살 · 촌경 원 인치 펀치!!'],
      [64, '상대 충격파 후방 비행'],
      [95, '절권도 가드 복귀'],
    ],
    afterimage: { windows: [[49, 58]], trails: [[3, '#713f12', .22], [1, '#f5c518', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-bruce-dragon-side-kick',
    ownerId: 'bruce_lee',
    ownerKo: '이소룡',
    ko: '[이소룡] 절권도 스톱 킥 → 드래곤 사이드 킥!!',
    tier: 6,
    count: 96,
    description: '절권도 최강 실전 콤보! 무예고 앞발 오블리크 스톱 킥으로 상대 전진을 묶은 직후, 빠른 합보와 가슴 밀착 하이 챔버에서 레이저 직선 드래곤 사이드 킥으로 명치를 뚫는다.',
    beats: [b('oblique', 24, 2, 0, 3), b('side', 54, 4, 0, 6)],
    poses: [
      [0, '절권도 배종 대치'],
      [24, '★1타 · 앞발 오블리크 스톱 킥'],
      [47, '합보 · 사이드 하이 챔버'],
      [54, '★필살 · 드래곤 사이드 킥!!'],
      [74, '안정 착지·회수'],
      [95, '절권도 가드 복귀'],
    ],
    afterimage: { windows: [[21, 27], [50, 60]], trails: [[3, '#713f12', .22], [1, '#f5c518', .44], [1, '#fef08a', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-bruce-flying-dragon-kick',
    ownerId: 'bruce_lee',
    ownerKo: '이소룡',
    ko: '[이소룡] 핑거 잽 → 이단옆차기 공중 드래곤 킥!!',
    tier: 6,
    count: 100,
    description: '정무문·용쟁호투의 아이콘! 번개 핑거 잽으로 활주로를 연 뒤, 고고도 1단 도약 → 2단 선명한 7/ㄷ자 접기(수평 직선 발날 창 + 아래로 뚜렷이 분리된 90° 접힘 뒷다리)로 꽂아 넣는 정통 이단옆차기.',
    beats: [b('straight', 22, 2, 1, 2), b('leapKick', 56, 4, 0, 6)],
    poses: [
      [0, '절권도 배종 대치'],
      [22, '★1타 · 번개 핑거 잽'],
      [38, '활주로 백코일 도약 준비'],
      [46, '1단 도약 · 고고도 무릎 상승'],
      [56, '★필살 · 7/ㄷ자 이단옆차기!!'],
      [73, '두 발 쿠션 착지'],
      [99, '절권도 가드 복귀'],
    ],
    afterimage: { windows: [[19, 25], [44, 62]], trails: [[3, '#713f12', .22], [1, '#f5c518', .48], [1, '#fef08a', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-bruce-chain-fist-flurry',
    ownerId: 'bruce_lee',
    ownerKo: '이소룡',
    ko: '[이소룡] 영춘권 연환권 · 드래곤 4연타!!',
    tier: 6,
    count: 102,
    description: '영춘권 정중선 고속 1-2 직선 연환권으로 가드를 뚫은 뒤, 복부 급소 장타로 상체를 접고 풀 힙 토크 "아뵤!" 드래곤 훅으로 턱을 날리는 4연속 폭격.',
    beats: [b('straight', 22, 2, 1, 2), b('straight', 33, 2, 0, 2), b('body', 45, 3, 1, 3), b('hook', 64, 4, 0, 6)],
    poses: [
      [0, '절권도 배종 대치'],
      [22, '★1타 · 영춘권 리드 연환권'],
      [33, '★2타 · 초고속 교대 정중선 펀치'],
      [45, '★3타 · 복부 급소 찌르기'],
      [64, '★필살 · 아뵤! 드래곤 훅!!'],
      [101, '절권도 가드 복귀'],
    ],
    afterimage: { windows: [[20, 36], [42, 48], [60, 70]], trails: [[3, '#7f1d1d', .20], [1, '#f5c518', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-bruce-nose-flick-counter',
    ownerId: 'bruce_lee',
    ownerKo: '이소룡',
    ko: '[이소룡] 코 쓸기 도발 → 절권도 요격 카운터!!',
    tier: 6,
    count: 98,
    description: '시그니처 엄지 코 쓸기 도발로 상대의 전진 잽을 유도한 뒤, 펀치 아래로 날카롭게 딥 슬립 → 요격 카운터 스트레이트 → 고속 드래곤 하이 휩 킥으로 반격한다.',
    beats: [b('feint', 14, 1, 0, 1), b('slip', 30, 1, 0, 1), b('straight', 44, 3, 0, 3), b('high', 66, 4, 0, 6)],
    poses: [
      [0, '절권도 배종 대치'],
      [14, '시그니처 엄지 코 쓸기 도발'],
      [30, '★상대 잽 아래 절권도 딥 슬립'],
      [44, '★1타 · 절권도 요격 스트레이트'],
      [66, '★필살 · 드래곤 하이 휩 킥!!'],
      [97, '절권도 가드 복귀'],
    ],
    afterimage: { windows: [[26, 33], [41, 47], [62, 71]], trails: [[3, '#713f12', .20], [1, '#f5c518', .42], [1, '#fef08a', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-bruce-dragon-whip-spin',
    ownerId: 'bruce_lee',
    ownerKo: '이소룡',
    ko: '[이소룡] 360° 드래곤 백스핀 → 하이 휩 킥!!',
    tier: 6,
    count: 98,
    description: '정본 360° 전신 동기 백스핀(검은 쿵푸 바지·발·후면 검은 단발 완전 동기화)으로 백엘보를 꽂고, 회전 관성을 그대로 이어 번개 같은 하이 휩 킥으로 마무리한다.',
    beats: [b('elbow', 38, 3, 1, 4), b('high', 62, 4, 0, 6)],
    poses: [
      [0, '절권도 배종 대치'],
      [31, '360° 전신 동기 백스핀'],
      [38, '★1타 · 360° 드래곤 백엘보'],
      [55, '회전 관성 하이 챔버'],
      [62, '★필살 · 논스톱 하이 휩 킥!!'],
      [97, '절권도 가드 복귀'],
    ],
    afterimage: { windows: [[29, 41], [58, 67]], trails: [[3, '#713f12', .22], [1, '#f5c518', .44], [1, '#fef08a', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-bruce-enter-dragon-finish',
    ownerId: 'bruce_lee',
    ownerKo: '이소룡',
    ko: '[이소룡] 용쟁호투 트래핑 슬램 → 피니시 파운딩',
    tier: 6,
    count: 108,
    description: '용쟁호투 오프닝 매치(MMA의 원형) 오마주! 트래핑 진입으로 허리를 감아 3D 레이어 교차 힙 스로우로 매트에 꽂은 뒤, 번개 같은 정권 마운트 파운딩으로 제압하고 깔끔히 기립한다.',
    beats: [b('shoot', 20, 2, 0, 2), b('lift', 38, 3, 0, 3), b('slam', 52, 4, 0, 5), b('pound', 72, 4, 1, 5)],
    poses: [
      [0, '절권도 배종 대치'],
      [20, '★트래핑 양손 허리 포획'],
      [38, '★3D 교차 힙 스로우 리프트'],
      [46, '고속 하강 매트 투척'],
      [52, '★용쟁호투 매트 슬램!!'],
      [72, '★마운트 드래곤 피니시 파운딩'],
      [107, '수직 기립·절권도 가드 복귀'],
    ],
    afterimage: { windows: [[36, 54], [69, 76]], trails: [[3, '#713f12', .22], [1, '#f5c518', .42]], both: true },
    slamFrames: [52, 72],
  },
  {
    id: 'sig-bruce-stop-kick-intercept',
    ownerId: 'bruce_lee',
    ownerKo: '이소룡',
    ko: '[이소룡] 무릎 스톱 체크 → 고스트 스텝 백피스트!!',
    tier: 6,
    count: 104,
    description: '절권도 실전 요격의 극치! 상대가 킥을 차려고 무릎을 올리는 순간 발을 얹어 턱- 막아 킥을 봉쇄한 뒤, 즉시 발을 내리고 고스트 스텝으로 슈슉 파고들어 이소룡 특유의 포효 표정과 함께 손등(백피스트)으로 안면을 빵!!!! 가격한다.',
    beats: [b('feint', 28, 1, 0, 1), b('hook', 56, 4, 1, 6)],
    poses: [
      [0, '절권도 배종 대치'],
      [28, '무릎 턱- 스톱 체크 (킥 봉쇄)'],
      [39, '양발 즉각 착지 리셋'],
      [48, '고스트 스텝 고속 침투·손등 장전'],
      [56, '★필살 · 아뵤! 손등 안면 강타!!'],
      [103, '절권도 가드 복귀'],
    ],
    afterimage: { windows: [[42, 62]], trails: [[4, '#713f12', .22], [2, '#f5c518', .44], [1, '#fef08a', .52]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SHARED ZERO-MOONWALK 3D-INTERLEAVED HOIST & MOUNT BUILDERS (B7)
// ═════════════════════════════════════════════════════════════════════════════
function buildTrapCarryPairBL(a0, b0, looks, liftAmt, stepX, R) {
  const { rigBody, placeLeg, seated, setFistExact, plus, MAT_Y } = R;
  const d = a0.d || 1;
  const aLeg = a0.size?.leg || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  // Lock attacker feet to exact static planted coordinates (0.0px slide during lift!)
  const plantF0 = af0 + d * (stepX + 4);
  const plantF1 = af1 + d * (stepX - 6);
  const aHipX = a0.hip[0] + d * (stepX + 4 * liftAmt);
  const aHipY = a0.hip[1] + (12 - 12 * liftAmt) * aLeg;
  const a = rigBody(a0, [aHipX, aHipY], 24 - 24 * liftAmt, { headDelta: -6 * (1 - liftAmt) });
  placeLeg(a, a0, 0, [plantF0, 140.2], 0, true, 18);
  placeLeg(a, a0, 1, [plantF1, 140.4], 0, true, 18);

  const bHipX = a.shoulders[0][0] + d * (22 + 5 * liftAmt);
  const bHipY = a.shoulders[0][1] + 5 - 14 * liftAmt;
  const b = seated(looks[1], -d, [bHipX, bHipY], -14 - 44 * liftAmt,
    [[-6, 12], [-12, 14]], [[-12, 24], [-18, 26]], [[-10, -8], [-6, -4]]);
  b.pelvis = -10 - 38 * liftAmt;
  b.belt = local(b.hip, b.d, b.pelvis);
  setAthleticFootBL(b, 0, [bHipX - d * 6, Math.min(MAT_Y - 5, bHipY + 12)], [bHipX - d * 12, Math.min(MAT_Y - 2, bHipY + 24)], -8);
  setAthleticFootBL(b, 1, [bHipX - d * 12, Math.min(MAT_Y - 4, bHipY + 14)], [bHipX - d * 18, Math.min(MAT_Y - 1, bHipY + 26)], -6);

  setArmAnatomical(b, b0, 0, plus(b.head, -d * 10, 8), plus(b.shoulders[0], d * 6, 14), R);
  setArmAnatomical(b, b0, 1, plus(b.head, -d * 5, 11), plus(b.shoulders[1], d * 8, 14), R);

  setFistExact(a, a0, 0, plus(b.hip, d * 2, 2), plus(a.shoulders[0], -d * 4, 15));
  setFistExact(a, a0, 1, plus(b.shoulders[0], -d * 4, 6), plus(a.shoulders[1], -d * 2, 14));
  enforcePairElbows(a, a0, b, b0, R);

  a.grip = 0.96;
  a.expression = liftAmt > 0.20 ? 'fierce' : 0;
  b.hurt = 1;
  b.expression = 'hurt';
  b.matContact = 0.25;
  return [a, b];
}

function buildSupineMountBL(a0, b0, looks, pCoil, pHit, f, hitF, R) {
  const { seated, plus, mix, MAT_Y } = R;
  const d = a0.d || 1;
  const bHipX = 160 + d * 24;
  const b = seated(looks[1], -d, [bHipX, 134], -78, [[-18, -6], [-26, -3]], [[-32, 5], [-40, 5]], [[-12, -12], [-6, -8]]);
  b.pelvis = -58;
  b.belt = local(b.hip, b.d, b.pelvis);
  setAthleticFootBL(b, 0, [bHipX - d * 18, 128], [bHipX - d * 30, MAT_Y - 1], 0);
  setAthleticFootBL(b, 1, [bHipX - d * 26, 130], [bHipX - d * 40, MAT_Y - 1], 0);
  setArmAnatomical(b, b0, 0, plus(b.head, -d * 8, 2), plus(b.shoulders[0], d * 6, 12), R);
  setArmAnatomical(b, b0, 1, plus(b.head, -d * 2, 6), plus(b.shoulders[1], d * 8, 12), R);
  b.matContact = 1;
  b.hurt = 1;
  b.expression = f >= hitF + 1 ? 'unconscious' : 'hurt';

  const aX = b.head[0] - d * (31 - 3 * pHit);
  const a = seated(looks[0], d, [aX, 121 - 4 * pCoil + 4 * pHit], 16 - 14 * pCoil + 22 * pHit,
    [[10, 15], [2, 16]], [[-8, 20], [-16, 20]], [[12, -12], [10, -12]]);
  setAthleticFootBL(a, 0, [aX + d * 10, 135], [aX - d * 6, MAT_Y - 1], 0);
  setAthleticFootBL(a, 1, [aX - d * 8, 136], [aX - d * 22, MAT_Y - 1], 0);
  a.matContact = 1;
  // Continuous fierce focus from slam through mount windup & finish (no sudden blank calm drop!)
  a.expression = f <= hitF + 6 ? 'fierce' : 0;

  setArmAnatomical(a, a0, 0, plus(b.hip, d * 6, -10), plus(a.shoulders[0], -d * 11, 12), R);

  // High dramatic overhead cock-back chamber (`pCoil`) cleanly in front-above brow so F60..68 telegraphs mount pound!
  const pChamber = plus(a.head, d * 10, -10);
  const pTarget = plus(b.head, -d * 4, 1);
  if (pHit > 0.05) {
    applySigPunch(a, a0, 1, mix(pChamber, pTarget, pHit), plus(a.shoulders[1], -d * 8, 11), {
      stretch: f === hitF ? 0.14 : f === hitF + 1 ? 0.07 : 0,
      gloveLen: f === hitF ? 1.44 : f === hitF + 1 ? 1.22 : 1,
      gloveWid: f === hitF ? 1.28 : f === hitF + 1 ? 1.13 : 1,
      drive: 1,
      sakuga: f === hitF || f === hitF + 1,
    }, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  } else {
    setArmAnatomical(a, a0, 1, mix(plus(a.head, d * 8, 2), pChamber, pCoil), plus(a.shoulders[1], -d * 8, 11 - 5 * pCoil), R);
  }
  if (f >= hitF - 4 && f <= hitF + 4) a.roar = 1;
  return [a, b];
}

// ═════════════════════════════════════════════════════════════════════════════
// B1. BRUCE LEE ①: sig-bruce-one-inch-punch (96F · feint@24, straight@52)
//     Ultra-close 1-Inch Chest Anchor Hold -> Kinetic-Chain Explosive Blast!
// ═════════════════════════════════════════════════════════════════════════════
function sigBruceOneInchPunch(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  // Height-adaptive pocket spacing: brings Bruce Lee (172cm) right up to ANY opponent's sternum with clean 1-inch silhouette gap!
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepIn = Math.round(Math.max(26, baseGap - 45 * aLeg));

  // Defender: holds tense guard during 1-inch chest measure (F20..51) -> violently launched back starting F53 (hf+1)!
  const hBlast = clean ? (f < 52 ? 0 : f === 52 ? 0.35 : f <= 59 ? 1.0 : pulse(f, 51, 59, 79)) : 0;
  const bEv = evade ? phase(f, 40, 49) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? pulse(f, 52, 57, 70) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (32 * whipEase(phase(f, 53, 66))) * (1 - ease(phase(f, 73, 86)))
    : evade ? 28 * bEv : 11 * bGp);
  const bY = b0.hip[1] + (clean ? (6.5 * pulse(f, 53, 60, 74) + settleSpring(f, 66, 2.2)) * bLeg : guard ? 4.0 * bGp * bLeg : 0);
  const bLean = clean ? (-24 * hBlast) : evade ? -16 * bEv : -8 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-24 * hBlast) : 0 });
  if (clean && hBlast > 0.35) snapHead(b, 2.4 * hBlast, -1.2 * hBlast);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[53, 65, bf0 + d * 32, 3.8], [73, 85, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[55, 67, bf1 + d * 32, 3.8], [75, 87, bf1, 3.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[40, 48, bf0 + d * 28, 4.0], [70, 81, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[42, 50, bf1 + d * 28, 4.0], [72, 83, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[52, 60, bf0 + d * 11, 3.6], [70, 81, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[54, 62, bf1 + d * 11, 3.6], [72, 83, bf1, 3.6]], f, R));
  }

  if (guard && f >= 44 && f <= 72) {
    const gw = pulse(f, 44, 53, 72);
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 13),
      plus(b.shoulders[1], -d * 12, 3), plus(b.shoulders[1], d * 5, 14),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 52 && f <= 80) {
    const outT = ease(phase(f, 70, 80));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 12, -4), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 9, 4), plus(b.shoulders[1], d * 6, 15),
      outT, R
    );
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Bruce Lee): Fast step-in (F3..18) -> 1-Inch Chest Anchor (F18..48) with visible hip/knee coil -> 2F Explosive Blast (F52)!
  const measureW = phase(f, 16, 24) * (1 - ease(phase(f, 64, 75)));
  const coilW = coilEase(phase(f, 28, 47)) * (1 - phase(f, 49, 52));
  const blastW = f < 49 ? 0 : f <= 60 ? whipEase(phase(f, 49, 52)) : 1 - ease(phase(f, 60, 74));
  const ret = ease(phase(f, 71, 84));

  const aX = a0.hip[0] + d * (stepIn * whipEase(phase(f, 3, 17)) + 4.5 * blastW) * (1 - ret);
  const aY = a0.hip[1] + (2.0 * measureW + 8.5 * coilW - 2.0 * blastW) * aLeg;
  const aLean = 4 * measureW - 8 * coilW + 20 * blastW;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.34 });
  if (f >= 24 && f <= 66) a.hipYaw = 0.36 * coilW - 0.50 * blastW;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 16, af0 + d * (stepIn + 2), 3.6], [71, 82, af0, 3.8]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (stepIn - 4), 3.6], [74, 85, af1, 3.8]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 15, 2), g1P = plus(a.shoulders[1], -d * 3, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  // Chest-level One-Inch Punch target (strictly horizontal/slightly downward <= +14° -> ZERO Manse punch!)
  const chestY = Math.max(a.shoulders[0][1] - 2.5, Math.min(a.hip[1] - 6, clean ? (b.shoulders[0][1] + b.hip[1]) * 0.50 : a.shoulders[0][1] + 5));
  const anchorPt = [b.hip[0] - d * 18.0, chestY + 2 * coilW];
  const blastTarg = clean
    ? [b.hip[0] + d * 4.0, chestY - 1.5]
    : guard ? [b.fists[0][0] - d * 1.5, chestY]
    : [a.hip[0] + d * 36, chestY];

  if (f >= 16 && f <= 74) {
    const fPt = f < 49
      ? mix(g0F, anchorPt, phase(f, 16, 24))
      : f <= 60
        ? mix(anchorPt, blastTarg, blastW)
        : mix(g0F, blastTarg, blastW);
    applySigPunch(a, a0, 0, fPt, plus(a.shoulders[0], -d * 7, 15), {
      stretch: clean ? (f === 52 ? 0.16 : f === 53 ? 0.08 : 0) : 0,
      gloveLen: clean ? (f === 52 ? 1.44 : f === 53 ? 1.22 : 1) : 1,
      gloveWid: clean ? (f === 52 ? 1.28 : f === 53 ? 1.14 : 1) : 1,
      drive: Math.max(0.45 * measureW, blastW),
      sakuga: clean && (f === 52 || f === 53),
    }, R);
    // Rear hand pulls taut beside solar plexus during coil & explosion!
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 11), Math.max(coilW, blastW)), plus(a.shoulders[1], -d * 5, 15), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 36 && f <= 64) {
    a.expression = 'fierce';
    if (f >= 50 && f <= 58) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 82) {
    a = blendToIdle(a, aIdle, phase(f, 82, 95));
    b = blendToIdle(b, bIdle, phase(f, 82, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const trail = f >= 49 && f <= 58 ? [anchorPt, mix(anchorPt, point, 0.55), point] : [];
  const impactFrame = clean && (f === 52 || f === 53)
    ? { phase: f - 52, ink: '#141008', accent: f === 52 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.04 } : null;
  const defenderFlash = clean ? (f === 52 ? 0.92 : f === 53 ? 0.45 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && (f >= 53 && f <= 57) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && f === 52 ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// B2. BRUCE LEE ②: sig-bruce-dragon-side-kick (96F · oblique@24, side@54)
//     JKD Oblique Stop-Kick -> Pendulum High-Chamber Dragon Side Kick!
// ═════════════════════════════════════════════════════════════════════════════
function sigBruceDragonSideKick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(18, baseGap - 56 * aLeg));
  const step2 = Math.round(Math.max(34, baseGap - 46 * aLeg));

  const t1 = clean ? (f < 24 ? 0 : f === 24 ? 0.45 : f <= 29 ? 1.0 : pulse(f, 23, 29, 44)) : 0;
  const k2 = clean ? (f < 54 ? 0 : f === 54 ? 0.34 : f <= 60 ? 1.0 : pulse(f, 53, 60, 77)) : 0;
  const bEv = evade ? phase(f, 40, 49) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? (pulse(f, 24, 27, 35) * 0.55 + pulse(f, 54, 59, 71)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 25, 33)) + 30 * whipEase(phase(f, 55, 67))) * (1 - ease(phase(f, 73, 85)))
    : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (4.5 * t1 + 6.8 * pulse(f, 55, 62, 74) + settleSpring(f, 67, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (12 * t1 - 24 * k2) : evade ? -15 * bEv : -7 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * t1 - 24 * k2) : 0 });
  if (clean && k2 > 0.35) snapHead(b, 2.4 * k2, -1.2 * k2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 33, bf0 + d * 6, 3.4], [55, 67, bf0 + d * 36, 3.8], [73, 85, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 35, bf1 + d * 6, 3.4], [57, 69, bf1 + d * 36, 3.8], [75, 87, bf1, 3.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[40, 48, bf0 + d * 28, 4.0], [70, 81, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[42, 50, bf1 + d * 28, 4.0], [72, 83, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[24, 31, bf0 + d * 4, 3.4], [54, 62, bf0 + d * 10, 3.6], [70, 81, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[26, 33, bf1 + d * 4, 3.4], [56, 64, bf1 + d * 10, 3.6], [72, 83, bf1, 3.6]], f, R));
  }

  if (guard && ((f >= 18 && f <= 34) || (f >= 48 && f <= 70))) {
    const gw = f <= 34 ? pulse(f, 18, 24, 34) : pulse(f, 48, 54, 70);
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 13),
      plus(b.shoulders[1], -d * 12, 3), plus(b.shoulders[1], d * 5, 14),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (t1 > 0.15 || k2 > 0.15)) {
    const outT = ease(phase(f, 68, 80));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15),
      t1 > 0.15 && k2 < 0.1 ? ease(phase(f, 36, 44)) : outT, R
    );
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const obArc = pulse(f, 14, 24, 32);
  const sideCoil = coilEase(phase(f, 34, 43)) * (1 - phase(f, 44, 49));
  const sideSnap = f < 51 ? 0 : (f <= 60 ? whipEase(phase(f, 51, 54)) : 1 - ease(phase(f, 60, 69)));
  const sideArc = pulse(f, 42, 54, 69);
  const ret = ease(phase(f, 72, 84));

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 3, 13)) + (step2 - step1) * whipEase(phase(f, 33, 41)) + 3.5 * sideSnap) * (1 - ret);
  const aY = a0.hip[1] + (1.8 * obArc + 4.5 * sideCoil + 2.5 * sideArc) * aLeg;
  // Iconic Bruce Lee horizontal counterbalance lean (-28° back on side kick!)
  const aLean = -12 * obArc + 8 * sideCoil - 8 * sideArc - 20 * sideSnap;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.48 });
  if (f >= 16 && f <= 30) a.hipYaw = 0.24 * obArc;
  if (f >= 44 && f <= 66) a.hipYaw = 0.42 * sideSnap;

  if (f >= 14 && f <= 31) {
    // Beat 1: Rear leg (j=1) 0.0px locked; Foreground Lead leg (j=0) fires low JKD Oblique Stop-Kick to knee/shin!
    placeLeg(a, a0, 1, [af1 + d * (step1 - 4), 140.4], 0, true, 18);
    const obTarg = clean ? mix(b.roots[0], b.knees[0], 0.72) : guard ? mix(b.roots[0], b.knees[0], 0.65) : plus(a.hip, d * 38, 16);
    const kProg = f < 21 ? phase(f, 14, 21) * 0.56 : f <= 26 ? phase(f, 21, 24) : 1 - ease(phase(f, 26, 31));
    const chamberPt = [a.hip[0] + d * 12, a.hip[1] + 6];
    const landPt = [af0 + d * step1, 134];
    const footPt = f < 21
      ? mix([af0 + d * step1, 136], chamberPt, phase(f, 14, 21))
      : f <= 26
        ? mix(chamberPt, obTarg, whipEase(kProg))
        : mix(obTarg, landPt, ease(phase(f, 26, 31)));
    setKickLeg(a, a0, 0, footPt, -4, true, 1.06, Math.max(0.45, kProg * 0.94));
    if (clean && (f === 24 || f === 25)) {
      a.partScales = { 'feet/0': f === 24 ? 1.22 : 1.10 };
    }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else if (f >= 42 && f <= 69) {
    // Beat 2: Rear support leg (j=1) 0.0px locked at pendulum landing; FOREGROUND Lead leg (j=0) explodes into Laser Horizontal Dragon Side Kick!
    placeLeg(a, a0, 1, [af1 + d * (step2 - 2), 140.4], 0, true, 18);
    const sideY = Math.max(a.roots[0][1] - 5, clean ? b.hip[1] - 3 : a.roots[0][1] - 4);
    const kTarg = clean ? [b.hip[0] + d * 4.5, sideY] : guard ? [b.fists[0][0] - d * 2, sideY] : [a.hip[0] + d * 44, sideY];
    const kProg = f < 51 ? phase(f, 42, 51) * 0.56 : f <= 60 ? phase(f, 51, 54) : 1 - ease(phase(f, 60, 69));
    // Crisp high knee-to-chest side-kick chamber!
    const chamberPt = [a.hip[0] + d * 13, a.hip[1] - 13];
    const footPt = f < 51 ? mix([af0 + d * step2, 137], chamberPt, whipEase(phase(f, 42, 51))) : mix(chamberPt, kTarg, whipEase(kProg));
    setKickLeg(a, a0, 0, footPt, -6, true, 1.08, kProg * 0.98);
    if (clean && (f === 54 || f === 55)) {
      a.partScales = { 'knees/0': f === 54 ? 1.16 : 1.07, 'feet/0': f === 54 ? 1.28 : 1.13 };
    }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 13, af0 + d * step1, 5.4], [33, 41, af0 + d * step2, 7.6], [72, 83, af0, 5.4]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 13, af1 + d * (step1 - 4), 5.4], [33, 41, af1 + d * (step2 - 2), 7.6], [74, 85, af1, 5.4]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 14, 3), g1P = plus(a.shoulders[1], -d * 3, 15);
  if (f >= 42 && f <= 69) {
    // Classic Bruce Lee side-kick arm balance: near guard tucked at chest, far arm counterbalanced cleanly!
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 9, 8), sideSnap), g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 3, 12), sideSnap), plus(a.shoulders[1], -d * 6, 14), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 21 && f <= 63) {
    a.expression = 'fierce';
    if (f >= 51 && f <= 59) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 84) {
    a = blendToIdle(a, aIdle, phase(f, 84, 95));
    b = blendToIdle(b, bIdle, phase(f, 84, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.feet[0].slice();
  const trail = beat.kind === 'side' && f >= 50 && f <= 60
    ? [plus(a.hip, d * 10, -10), mix(a.hip, point, 0.55), point]
    : beat.kind === 'oblique' && f >= 20 && f <= 27 ? [plus(a.hip, d * 10, 8), point] : [];
  const impactFrame = clean && (f === 54 || f === 55)
    ? { phase: f - 54, ink: '#141008', accent: f === 54 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.06 } : null;
  const defenderFlash = clean ? (f === 24 ? 0.58 : f === 25 ? 0.24 : f === 54 ? 0.90 : f === 55 ? 0.44 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 25 && f <= 26) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 24 || f === 54) ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// B3. BRUCE LEE ③: sig-bruce-flying-dragon-kick (100F · straight@22, leapKick@56)
//     Lightning Lead Finger-Jab -> Back-Coil Runway -> 2-Stage Horizontal Flying Side Kick (이단옆차기)!
// ═════════════════════════════════════════════════════════════════════════════
function sigBruceFlyingDragonKick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  // Open runway geometry: finger-jab pushes defender back +10px while Bruce gathers back -> wide ~66px runway ->
  // full-length 180° horizontal flying side kick landing at EXACT full-extension spear distance (`~41 * aLeg` px)!
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(22, baseGap - 52 * aLeg));
  const launchX = Math.max(4, step1 - 10);
  const landOffset = Math.round(Math.max(launchX + 18, baseGap + 10 - 41 * aLeg));

  const h1 = clean ? (f < 22 ? 0 : f === 22 ? 0.45 : f <= 26 ? 1.0 : pulse(f, 21, 26, 36)) : 0;
  const k2 = clean ? (f < 56 ? 0 : f === 56 ? 0.36 : f <= 63 ? 1.0 : pulse(f, 55, 63, 81)) : 0;
  const bEv = evade ? phase(f, 40, 51) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 22, 25, 32) * 0.5 + pulse(f, 56, 61, 74)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (10 * whipEase(phase(f, 23, 31)) + 30 * whipEase(phase(f, 57, 69))) * (1 - ease(phase(f, 76, 88)))
    : evade ? 39 * bEv : 10*bGp+23*leeWindow(f,36,52,75,87));
  const bY = b0.hip[1] + (clean ? (2.5 * h1 + 6.8 * pulse(f, 57, 64, 76) + settleSpring(f, 69, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (-10 * h1 - 26 * k2) : evade ? -15 * bEv : -7 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-14 * h1 - 26 * k2) : 0 });
  if (clean && k2 > 0.35) snapHead(b, 2.5 * k2, -1.2 * k2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[23, 31, bf0 + d * 10, 4.4], [57, 69, bf0 + d * 40, 4.6], [76, 88, bf0, 4.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[25, 33, bf1 + d * 10, 4.4], [59, 71, bf1 + d * 40, 4.6], [78, 90, bf1, 4.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[40, 51, bf0 + d * 39, 4.6], [74, 85, bf0, 4.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[42, 53, bf1 + d * 39, 4.6], [76, 87, bf1, 4.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[22, 29, bf0 + d * 4, 4.2], [36, 50, bf0 + d * 23, 4.1], [56, 64, bf0 + d * 33, 4.4], [74, 85, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[24, 31, bf1 + d * 4, 4.2], [38, 52, bf1 + d * 23, 4.1], [58, 66, bf1 + d * 33, 4.4], [76, 87, bf1, 4.2]], f, R));
  }

  if (guard && ((f >= 16 && f <= 32) || (f >= 48 && f <= 74))) {
    const gw = f <= 32 ? pulse(f, 16, 22, 32) : pulse(f, 48, 56, 74);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.15 || k2 > 0.15)) {
    const outT = ease(phase(f, 70, 82));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15),
      h1 > 0.15 && k2 < 0.1 ? ease(phase(f, 30, 36)) : outT, R
    );
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Finger-Jab (F16..28) -> Runway Back-Coil Gather (F30..40) ->
  //   Stage 1 Double-Jump Knee-Lift (F41..48) ->
  //   Stage 2 Iconic HORIZONTAL Flying Side Kick Spear (`-58°` torso, horizontal tucked lower leg, 180° blade heel, F49..63) ->
  //   Two-Foot Cushion Landing (F64..73) -> Lifted Ground Backsteps (F74..88)!
  const jabW = whipEase(phase(f, 17, 22)) * (1 - ease(phase(f, 25, 30)));
  const gatherW = pulse(f, 30, 38, 42);
  const airT = phase(f, 41, 70);
  // High altitude arc (`38 * aLeg`) giving generous dark air space for a razor-sharp 7 / ㄷ tucked-leg silhouette!
  const jumpH = f >= 41 && f <= 70 ? Math.pow(Math.sin(Math.PI * airT), 0.74) * 38 * aLeg : 0;
  // Stage 1 double-jump knee-drive (`F41..48`) snaps crisply into Stage 2 horizontal `7`/`ㄷ` Flying Side Kick (`F49..62`)!
  const flyHoriz = f < 47 ? 0 : f <= 61 ? whipEase(phase(f, 47, 53)) : 1 - ease(phase(f, 61, 69));
  const stage1Lift = f >= 41 && f <= 50 ? pulse(f, 41, 46, 50) : 0;
  const landCushion = pulse(f, 69, 73, 79) + .31*pulse(f,80,85,91);
  const ret = .5*leeRamp(f,74,86)+.5*leeRamp(f,84,96);

  const groundX = step1 * whipEase(phase(f, 3, 14)) + (launchX - step1) * ease(phase(f, 30, 38));
  const airSurge = (landOffset - launchX) * ease(phase(f, 41, 58));
  const aX = a0.hip[0] + d * (groundX + airSurge) * (1 - ret);
  const aY = a0.hip[1] + (2.0 * jabW + 10.5 * gatherW - jumpH + 9.5 * landCushion) * aLeg;

  // ICONIC HORIZONTAL BRUCE LEE / TKD 이단옆차기 ANGLE (`-52°` sleek horizontal flight + upright roaring head!)
  // Pelvis `-54°` aligns beltDownAxis (`+36°`) squarely between kicking thigh (`-8°`) and tucked thigh (`+52°`) -> ZERO shorts clipping, ZERO ensureShortsSafe override!
  const aLean = 10 * jabW + 14 * gatherW - 12 * stage1Lift - 52 * flyHoriz + 12 * landCushion;
  const headCounter = flyHoriz > 0.05
    ? (-aLean * 0.88)
    : (-aLean * 0.42);
  let a = rigBody(a0, [aX, aY], aLean, {
    fullBody: f >= 43 && f <= 69,
    pelvisDelta: f >= 43 && f <= 69 ? -54 * flyHoriz - 8 * stage1Lift : null,
    headDelta: headCounter,
  });
  if (f >= 46 && f <= 66) a.hipYaw = 0.24 * flyHoriz;

  if (f >= 41 && f <= 70) {
    // TOP BAR OF `7`/`ㄷ`: Razor-straight horizontal side-kick spear (`j=0`) at high chest/chin line (`roots[0][1] - 5`)!
    const kickY = Math.max(a.roots[0][1] - 10, Math.min(a.roots[0][1] - 1, clean ? (b.shoulders[0][1] + b.chin[1]) * 0.56 : a.roots[0][1] - 5));
    const kTarg = clean ? [b.hip[0] + d * 4.5, kickY] : guard ? [a.hip[0]+d*40, kickY+1.6] : [a.hip[0] + d * 44, kickY];
    const chPt = [a.hip[0] + d * 14, a.hip[1] - 4];
    const kProg = f < 50 ? phase(f, 41, 50) * 0.48 : f <= 62 ? phase(f, 50, 56) : 1 - ease(phase(f, 62, 70));
    const footPt = f < 50
      ? mix([a.hip[0] + d * 12, a.hip[1] + 22], chPt, phase(f, 41, 50))
      : f <= 62
        ? mix(chPt, kTarg, whipEase(phase(f, 50, 56)))
        : mix(kTarg, [a.hip[0] + d * 10, Math.min(138, a.hip[1] + 26)], ease(phase(f, 62, 70)));
    setKickLeg(a, a0, 0, footPt, -8, true, 1.09, Math.min(0.99, kProg * 0.99));

    // ICONIC `7` / `ㄷ` LOWER TUCKED LEG (`j=1`) — ANKLE-PINNED HORIZONTAL SHIN FOLD WITH WIDE 15px DARK GAP:
    //   - Thigh drops clearly FORWARD-DOWN (`+11.5, +14.5`, exact length 18.5*aLeg) well BELOW the horizontal kicking thigh (`15px+` clear dark gap!),
    //   - Shin folds SHARPLY 90°+ HORIZONTALLY BACKWARD (`tuckKnee + [-16.5, +1.5]`, exact length 16.6*aLeg) via `setAnkleFootBL`,
    //   - Foot sweeps sleekly HORIZONTAL-BACK (`deltaDeg = +28°`) inline with the folded shin (ZERO downward dangling foot, ZERO shin shrinkage)!
    const landPrep = ease(phase(f, 62, 70));
    const stage1Knee = plus(a.roots[1], d * 14.5 * aLeg, 3 * aLeg);
    const stage1Ankle = plus(stage1Knee, -d * 5.0 * aLeg, 15.5 * aLeg);
    const tuckKnee = plus(a.roots[1], d * 11.5 * aLeg, 14.5 * aLeg);
    const tuckAnkle = plus(tuckKnee, -d * 16.5 * aLeg, 1.5 * aLeg);
    const landKnee = plus(a.roots[1], d * 2.5 * aLeg, 16.5 * aLeg);
    const landAnkle = [a.roots[1][0] - d * 5.5 * aLeg, Math.min(129, a.roots[1][1] + 28 * aLeg)];

    const liftStart = 0.25 + 0.75 * phase(f, 41, 46);
    const k1 = f < 49
      ? mix(landKnee, stage1Knee, liftStart)
      : f <= 62
        ? mix(stage1Knee, tuckKnee, flyHoriz)
        : mix(tuckKnee, landKnee, landPrep);
    const an1 = f < 49
      ? mix(landAnkle, stage1Ankle, liftStart)
      : f <= 62
        ? mix(stage1Ankle, tuckAnkle, flyHoriz)
        : mix(tuckAnkle, landAnkle, landPrep);
    if (f <= 64) {
      setAnkleFootBL(a, 1, k1, an1, f >= 49 && f <= 62 ? 28 * flyHoriz : 6);
    } else {
      setAthleticFootBL(a, 1, k1, [an1[0] + d * 2, Math.min(134, an1[1] + 5)], 2);
    }

    if (clean && (f === 56 || f === 57)) {
      a.partScales = { 'knees/0': f === 56 ? 1.15 : 1.07, 'feet/0': f === 56 ? 1.30 : 1.14 };
    }
    ensureShortsSafe(a, a0, 0, false, 16);
    ensureShortsSafe(a, a0, 1, false, 16);
  } else if (f > 70) {
    // Grounded two-foot crouch cushion landing (F71..76 flat planted!) -> crisp lifted backsteps to home (F77..89)!
    const landX = a0.hip[0] + d * landOffset;
    const f0Land = landX + d * 10, f1Land = landX - d * 10;
    const mid0=af0+d*landOffset*.46,mid1=af1+d*landOffset*.48;
    applyWalkLeg(a, a0, 1, f<84?leeStep(f1Land,mid1,f,73,82):leeStep(mid1,af1,f,84,93));
    applyWalkLeg(a, a0, 0, f<87?leeStep(f0Land,mid0,f,77,86):leeStep(mid0,af0,f,87,96));
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + d * (step1 + 2), 4.6], [30, 38, af0 + d * (launchX + 4), 5.4]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (step1 - 4), 4.6], [31, 39, af1 + d * (launchX - 6), 5.4]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 15, 2), g1P = plus(a.shoulders[1], -d * 3, 15);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  if (f >= 16 && f <= 30) {
    const jabY = Math.max(a.shoulders[1][1] - 3.0, a.head[1] + 2.0, clean ? b.chin[1] - 2.0 : a.head[1] + 4.0);
    const jabT = clean ? [b.head[0] - d * 2.0, jabY] : guard ? [b.fists[0][0] - d * 2, jabY] : [a.head[0] + d * 30, jabY];
    applySigPunch(a, a0, 1, mix(g1F, jabT, jabW), plus(a.shoulders[1], -d * 6, 15), {
      stretch: clean && f === 22 ? 0.14 : 0, gloveLen: clean && f === 22 ? 1.32 : 1, drive: jabW, sakuga: clean && f === 22,
    }, R);
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  } else if (f >= 41 && f <= 70) {
    // ICONIC BRUCE LEE FLYING SIDE KICK BALANCE ARMS:
    //   - Near arm (`j=0`): coiled guard tight across chest/ribs (clean horizontal spear silhouette!)
    //   - Far arm (`j=1`): swept cleanly BACK behind trailing shoulder like a flying dragon wing!
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 10, 6), flyHoriz), plus(a.shoulders[0], -d * 4, 14), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], -d * 15, -2), flyHoriz), plus(a.shoulders[1], -d * 7, 10), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if ((f >= 19 && f <= 26) || (f >= 46 && f <= 65)) {
    a.expression = 'fierce';
    if (f >= 51 && f <= 61) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 88) {
    if(f>=96)a = blendToIdle(a, aIdle, phase(f, 96, 99));
    b = blendToIdle(b, bIdle, phase(f, 88, 99));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'leapKick' ? a.feet[0].slice() : a.fists[1].slice();
  const trail = beat.kind === 'leapKick' && f >= 47 && f <= 62
    ? [plus(a.hip, -d * 18, -2), plus(a.hip, d * 12, -2), point]
    : beat.kind === 'straight' && f >= 19 && f <= 25 ? [plus(a.shoulders[1], d * 8, 2), point] : [];
  const impactFrame = clean && (f === 56 || f === 57)
    ? { phase: f - 56, ink: '#141008', accent: f === 56 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.04 } : null;
  const defenderFlash = clean ? (f === 22 ? 0.56 : f === 23 ? 0.22 : f === 56 ? 0.92 : f === 57 ? 0.46 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 23 && f <= 24) || (f >= 57 && f <= 61)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 22 || f === 56) ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// B4. BRUCE LEE ④: sig-bruce-chain-fist-flurry (102F · straight@22, straight@33, body@45, hook@64)
//     Wing Chun Centerline Rapid 1-2-Body Chain Punches -> Roaring Dragon Hook!
// ═════════════════════════════════════════════════════════════════════════════
function sigBruceChainFistFlurry(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geom4 = solveStrikeGeometry(a0, b0, 0, 5.2, 0.88, clean, guard, R, 8, 14);
  const step1 = Math.round(Math.max(28, baseGap - 48 * aLeg));
  const step2 = Math.round(Math.max(36, baseGap - 42 * aLeg + Math.max(0, geom4.aStepClose * 0.20)));

  const h1 = clean ? pulse(f, 21, 23, 33) : 0;
  const h2 = clean ? pulse(f, 32, 34, 44) : 0;
  const h3 = clean ? (f < 45 ? 0 : f === 45 ? 0.50 : f <= 52 ? 1.0 : pulse(f, 44, 52, 62)) : 0;
  const h4 = clean ? (f < 64 ? 0 : f === 64 ? 0.36 : f <= 70 ? 1.0 : pulse(f, 63, 70, 86)) : 0;
  const bEv = evade ? phase(f, 30, 39) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 22, 26, 48) * 0.65 + pulse(f, 64, 69, 80)) : 0;

  const fold=clean?leeWindow(f,51,59,64,69):0;
  const bX = b0.hip[0] + d * (clean
    ? (3 * whipEase(phase(f, 23, 29)) + 4 * whipEase(phase(f, 34, 40)) + 5 * whipEase(phase(f, 46, 53)) + 22 * whipEase(phase(f, 65, 76))) * (1 - ease(phase(f, 79, 91)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (2.0 * h1 + 2.5 * h2 + 10.0 * h3 + 7.5*fold + 5.0 * pulse(f, 65, 72, 83) + settleSpring(f, 76, 2.0)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (-8 * h1 - 10 * h2 + 24 * h3 + 12.5*fold - 24 * h4) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-10 * h1 - 12 * h2 + 14 * h3 - 24 * h4) : 0 });
  if (clean && h4 > 0.35) snapHead(b, 2.4 * h4, -1.2 * h4);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[23, 30, bf0 + d * 3, 3.4], [34, 41, bf0 + d * 7, 3.4], [46, 53, bf0 + d * 12, 3.4], [65, 76, bf0 + d * 34, 3.8], [79, 90, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[25, 32, bf1 + d * 3, 3.4], [36, 43, bf1 + d * 7, 3.4], [48, 55, bf1 + d * 12, 3.4], [67, 78, bf1 + d * 34, 3.8], [81, 92, bf1, 3.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[30, 38, bf0 + d * 28, 4.0], [74, 85, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[32, 40, bf1 + d * 28, 4.0], [76, 87, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[33, 41, bf0 + d * 4, 3.4], [64, 72, bf0 + d * 8, 3.6], [78, 89, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[35, 43, bf1 + d * 4, 3.4], [66, 74, bf1 + d * 8, 3.6], [80, 91, bf1, 3.6]], f, R));
  }

  if (guard && f >= 16 && f <= 80) {
    const gw = pulse(f, 16, 24, 80);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 22 && f <= 86) {
    const outT = ease(phase(f, 77, 86));
    if (f >= 45 && f <= 65) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.hip, -d * 7, -10), plus(b.shoulders[0], d * 6, 15),
        plus(b.hip, -d * 4, -9), plus(b.shoulders[1], d * 8, 15),
        0, R
      );
      b.hurt = 1; b.expression = 'hurt';
    } else {
      blendDefArmsToIdle(
        b, b0,
        plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13),
        plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15),
        outT, R
      );
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  const p1 = whipEase(phase(f, 18, 22)) * (1 - ease(phase(f, 24, 30)));
  const p2 = whipEase(phase(f, 29, 33)) * (1 - ease(phase(f, 35, 41)));
  const p3 = whipEase(phase(f, 41, 45)) * (1 - ease(phase(f, 48, 55)));
  const hCoil = coilEase(phase(f, 52, 60)) * (1 - phase(f, 61, 64));
  const p4 = whipEase(phase(f, 61, 64)) * (1 - ease(phase(f, 70, 82)));
  const ret = leeRamp(f, 74, 94);

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 3, 17)) + (step2 - step1) * whipEase(phase(f, 44, 59))) * (1 - ret) + d*3.2*p4;
  const aY = a0.hip[1] + (2.5 * p1 + 3.0 * p2 + 7.0 * p3 + 4.5 * hCoil - .4 * p4) * aLeg;
  const aLean = 8 * p1 + 12 * p2 + 18 * p3 - 12 * hCoil + 19 * p4;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.34 });
  if (f >= 18 && f <= 48) a.hipYaw = -0.22 * p1 + 0.26 * p2 - 0.28 * p3;
  if (f >= 54 && f <= 72) a.hipYaw = 0.24 * hCoil - 0.46 * p4;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 16, af0 + d * step1, 3.6], [44, 58, af0 + d * (step2 + 2), 3.6], [78, 89, af0, 3.8]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (step1 - 4), 3.6], [47, 61, af1 + d * (step2 - 4), 3.6], [80, 91, af1, 3.8]], f, R));

  if(f>=72){
    const x0=af0+d*(step2+2),x1=af1+d*(step2-4)
    applyWalkLeg(a,a0,1,f<84?leeStep(x1,af1+d*step2*.49,f,73,82):leeStep(af1+d*step2*.49,af1,f,84,92))
    applyWalkLeg(a,a0,0,f<87?leeStep(x0,af0+d*step2*.49,f,77,86):leeStep(af0+d*step2*.49,af0,f,87,95))
  }
  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 14, 3), g1P = plus(a.shoulders[1], -d * 3, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const headY = Math.max(a.shoulders[0][1] - 2.5, a.head[1] + 2.5, clean ? b.chin[1] - 2.5 : a.head[1] + 4.5);
  const headT = clean ? [b.head[0] - d * 1.8, headY] : guard ? [b.fists[0][0] - d * 2, headY] : [a.head[0] + d * 28, headY];
  const bodyY = Math.max(a.shoulders[1][1] + 5.0, clean ? b.hip[1] - 11.0 : a.shoulders[1][1] + 9.0);
  const bodyT = clean ? [b.hip[0] - d * 1.5, bodyY] : guard ? [b.fists[0][0] - d * 2, bodyY] : [a.hip[0] + d * 30, bodyY];
  const hookCoilPt = plus(a.shoulders[0], -d * 4, 7);

  if (f >= 17 && f <= 29) {
    applySigPunch(a, a0, 1, mix(g1F, headT, p1), plus(a.shoulders[1], -d * 6, 15), {
      stretch: clean && f === 22 ? 0.14 : 0, gloveLen: clean && f === 22 ? 1.32 : 1, drive: p1, sakuga: clean && f === 22,
    }, R);
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
  } else if (f >= 29 && f <= 40) {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    applySigPunch(a, a0, 0, mix(g0F, headT, p2), plus(a.shoulders[0], -d * 6, 15), {
      stretch: clean && f === 33 ? 0.14 : 0, gloveLen: clean && f === 33 ? 1.34 : 1, drive: p2, sakuga: clean && f === 33,
    }, R);
  } else if (f >= 40 && f <= 54) {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    applySigPunch(a, a0, 1, mix(g1F, bodyT, p3), plus(a.shoulders[1], -d * 6, 15), {
      stretch: clean && f === 45 ? 0.14 : 0, gloveLen: clean && f === 45 ? 1.36 : 1, drive: p3, sakuga: clean && f === 45,
    }, R);
  } else if (f >= 52 && f <= 82) {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    const hPt = f < 61 ? mix(g0F, hookCoilPt, hCoil) : (f <= 70 ? mix(hookCoilPt, headT, p4) : mix(g0F, headT, p4));
    applySigPunch(a, a0, 0, hPt, plus(a.shoulders[0], -d * 7, 14), {
      stretch: clean ? (f === 64 ? 0.16 : f === 65 ? 0.08 : 0) : 0,
      gloveLen: clean ? (f === 64 ? 1.44 : f === 65 ? 1.22 : 1) : 1,
      gloveWid: clean ? (f === 64 ? 1.28 : f === 65 ? 1.14 : 1) : 1,
      drive: p4, sakuga: clean && (f === 64 || f === 65),
    }, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 20 && f <= 72) {
    a.expression = 'fierce';
    if (f >= 61 && f <= 69) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 88) {
    a = blendToIdle(a, aIdle, phase(f, 88, 101));
    b = blendToIdle(b, bIdle, phase(f, 88, 101));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'hook' && f >= 60 && f <= 69
    ? [hookCoilPt, plus(a.head, d * 14, 5), point]
    : beat.kind === 'straight' && ((f >= 19 && f <= 25) || (f >= 30 && f <= 36)) ? [plus(a.shoulders[beat.hand], d * 6, 4), point] : [];
  const impactFrame = clean && (f === 64 || f === 65)
    ? { phase: f - 64, ink: '#141008', accent: f === 64 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 } : null;
  const defenderFlash = clean ? (
    f === 22 ? 0.56 : f === 23 ? 0.22 :
    f === 33 ? 0.62 : f === 34 ? 0.25 :
    f === 45 ? 0.72 : f === 46 ? 0.30 :
    f === 64 ? 0.92 : f === 65 ? 0.46 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 46 && f <= 47) || (f >= 65 && f <= 69)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 22 || f === 33 || f === 45 || f === 64) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// B5. BRUCE LEE ⑤: sig-bruce-nose-flick-counter (98F · feint@14, slip@30, straight@44, high@66)
//     Signature Thumb Nose-Flick -> Deep Slip Under Jab -> Intercept Straight -> High Whip Kick!
// ═════════════════════════════════════════════════════════════════════════════
function sigBruceNoseFlickCounter(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(14, baseGap - 62 * aLeg));
  const step2 = Math.round(Math.max(36, baseGap - 38 * aLeg));

  // Opponent bites on Bruce Lee's iconic nose-flick taunt and fires an active lunging overhead jab (F20..36)!
  const bJab = whipEase(phase(f, 20, 29)) * (1 - ease(phase(f, 32, 39)));
  const h1 = clean ? (f < 44 ? 0 : f === 44 ? 0.50 : f <= 50 ? 1.0 : pulse(f, 43, 50, 60)) : 0;
  const k2 = clean ? (f < 66 ? 0 : f === 66 ? 0.36 : f <= 72 ? 1.0 : pulse(f, 65, 72, 85)) : 0;
  const bEv = evade ? phase(f, 38, 46) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 44, 48, 56) * 0.65 + pulse(f, 66, 71, 80)) : 0;

  const bStepIn = -4 * whipEase(phase(f, 18, 28)) * (1 - ease(phase(f, 36, 43)));
  const bX = b0.hip[0] + d * (
    bStepIn + (clean
      ? (6 * whipEase(phase(f, 45, 52)) + 24 * whipEase(phase(f, 67, 77))) * (1 - ease(phase(f, 79, 89)))
      : evade ? 26 * bEv : 8 * bGp)
  );
  const bY = b0.hip[1] + (3.5 * bJab + (clean ? (3.5 * h1 + 5.5 * pulse(f, 67, 74, 84) + settleSpring(f, 77, 1.8)) : guard ? 3.5 * bGp : 0)) * bLeg;
  const bLean = 12 * bJab + (clean ? (-16 * h1 - 24 * k2) : evade ? -14 * bEv : -6 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-18 * h1 - 24 * k2) : 0 });
  if (clean && k2 > 0.35) snapHead(b, 2.4 * k2, -1.2 * k2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 3.4], [45, 52, bf0 + d * 6, 3.4], [67, 77, bf0 + d * 30, 3.8], [79, 89, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 3.4], [47, 54, bf1 + d * 6, 3.4], [69, 79, bf1 + d * 30, 3.8], [81, 91, bf1, 3.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 3.4], [38, 46, bf0 + d * 26, 4.0], [74, 85, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 3.4], [40, 48, bf1 + d * 26, 4.0], [76, 87, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 3.4], [44, 52, bf0 + d * 4, 3.4], [66, 74, bf0 + d * 8, 3.6], [78, 88, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 3.4], [46, 54, bf1 + d * 4, 3.4], [68, 76, bf1 + d * 8, 3.6], [80, 90, bf1, 3.6]], f, R));
  }

  // Attacker: Nose-Flick (F7..20) -> Deep Slip (F22..36) -> Intercepting Counter Straight (F44) -> High Dragon Whip Kick (F66)!
  const flickW = pulse(f, 7, 14, 21);
  const slipW = whipEase(phase(f, 22, 29)) * (1 - ease(phase(f, 33, 39)));
  const p1 = whipEase(phase(f, 40, 44)) * (1 - ease(phase(f, 47, 53)));
  const kickSnap = f < 63 ? 0 : (f <= 71 ? whipEase(phase(f, 63, 66)) : 1 - ease(phase(f, 71, 78)));
  const kickArc = pulse(f, 55, 66, 78);
  const ret = leeRamp(f,76,95);

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 15))
    + (step2 - step1) * whipEase(phase(f, 35, 43))
    + 7.8 * leeWindow(f,52,65,69,78)
  ) * (1 - ret);
  const aY = a0.hip[1] + (17.5 * slipW + 3.5 * p1 - 6.1 * kickArc) * aLeg;
  const aLean = -4 * flickW + 25 * slipW + 14 * p1 - 27 * kickSnap - 7*kickArc;
  let a = rigBody(a0, [aX, aY], aLean, {pelvisDelta:-56*kickArc, headDelta: slipW > 0.2 ? -10 * slipW : -aLean * 0.36 });
  if (f >= 23 && f <= 37) a.hipYaw = -0.26 * slipW;
  if (f >= 40 && f <= 50) a.hipYaw = -0.34 * p1;
  if (f >= 58 && f <= 74) a.hipYaw = 0.40 * kickSnap;

  if (f >= 55 && f <= 78) {
    // Rear support leg (j=1) 0.0px locked; Foreground Lead leg (j=0) whips high to jaw/neck!
    // Clamp kickY relative to roots[0][1] - 25 (matching B2/B6 verified envelope) so ensureShortsSafe NEVER forces leg down!
    placeLeg(a, a0, 1, [af1 + d * (step2 - 3), 140.4], 0, true, 18);
    const kickY = clean ? b.head[1]+3.5 : a.hip[1]-27;
    const kTarg = clean ? [b.head[0] - d * 5.0, kickY] : guard ? [b.fists[0][0] - d * 2, kickY] : [a.head[0] + d * 42, kickY];
    const kProg = f < 63 ? phase(f, 55, 63) * 0.60 : f <= 71 ? phase(f, 63, 66) : 1 - ease(phase(f, 71, 78));
    const chamberPt = [a.hip[0] + d * 18, a.hip[1] - 13];
    const footPt = f < 63 ? mix([af0 + d * step2, 137], chamberPt, whipEase(phase(f, 55, 63))) : mix(chamberPt, kTarg, whipEase(kProg));
    setKickLeg(a, a0, 0, footPt, 20, false, 1.08, kProg * 0.96);
    if (clean && (f === 66 || f === 67)) {
      a.partScales = { 'knees/0': f === 66 ? 1.16 : 1.07, 'feet/0': f === 66 ? 1.28 : 1.13 };
    }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + d * step1, 4.8], [35, 43, af0 + d * step2, 5.2], [79, 88, af0, 5.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (step1 - 4), 4.8], [37, 45, af1 + d * (step2 - 3), 5.2], [81, 90, af1, 5.2]], f, R));
  }

  // Defender Arms: Active foreground overhead jab at F20..38 passing cleanly over Bruce Lee's ducked head!
  if(f>=46){
    const plant=af1+d*(step2+10),half=af1+d*step2*.47
    const rear=f<74?leeStep(af1+d*(step2-3),plant,f,46,55):f<84?leeStep(plant,half,f,74,83):leeStep(half,af1,f,84,92)
    applyWalkLeg(a,a0,1,rear)
    if(f>=79)applyWalkLeg(a,a0,0,f<87?leeStep(af0+d*step2,af0+d*step2*.48,f,79,87):leeStep(af0+d*step2*.48,af0,f,87,95))
  }
  if (bJab > 0.04) {
    idleDefGuard(b, b0, R);
    const jabT = [a.head[0] - d * 3, Math.min(b.shoulders[0][1] - 4, a.head[1] - 16)];
    const gStart = exactGuardFist(b, b0, 0, plus(b.shoulders[0], -d * 10, 5), plus(b.shoulders[0], d * 4, 15), R);
    applySigPunch(b, b0, 0, mix(gStart, jabT, bJab), plus(b.shoulders[0], d * 6, 14), {
      stretch: 0.10 * bJab, gloveLen: 1 + 0.16 * bJab, drive: bJab, sakuga: false,
    }, R);
    b.expression = bJab > 0.4 ? 'fierce' : 0;
  } else if (guard && f >= 39 && f <= 80) {
    const gw = Math.max(pulse(f,39,46,55),leeWindow(f,55,63,69,80));
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 44 && f <= 85) {
    const outT = ease(phase(f, 76, 85));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15),
      outT, R
    );
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker Arms: Iconic Thumb Nose-Flick (F7..21) -> Intercepting Straight (F40..53) -> High Kick Balance!
  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 15, 2), g1P = plus(a.shoulders[1], -d * 3, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  if (f >= 7 && f <= 21) {
    // Classic Bruce Lee thumb flick across nose/chin while far lead hand baits forward!
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.chin, -d * 1, 2), flickW), plus(a.shoulders[0], -d * 2, 14), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 18, 4), flickW), g1P, R);
  } else if (f >= 39 && f <= 53) {
    // Strictly horizontal counter straight (<= +12° elevation -> zero Manse punch even rising out of deep slip!)
    const stY = Math.max(a.shoulders[0][1] + 1.5, clean ? (b.chin[1] + b.shoulders[0][1]) * 0.50 : a.shoulders[0][1] + 3.5);
    const stT = clean ? [b.head[0] - d * 1.0, stY] : guard ? [b.fists[0][0] - d * 2, stY] : [a.head[0] + d * 28, stY];
    applySigPunch(a, a0, 0, mix(g0F, stT, p1), plus(a.shoulders[0], -d * 6, 15), {
      stretch: clean && f === 44 ? 0.14 : 0, gloveLen: clean && f === 44 ? 1.36 : 1, drive: p1, sakuga: clean && f === 44,
    }, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  } else if (f >= 55 && f <= 78) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 9, 8), kickSnap), g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 3, 12), kickSnap), plus(a.shoulders[1], -d * 6, 14), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 41 && f <= 72) {
    a.expression = 'fierce';
    if (f >= 63 && f <= 70) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 85) {
    if(f>=95)a = blendToIdle(a, aIdle, phase(f, 95, 97));
    b = blendToIdle(b, bIdle, phase(f, 85, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'high' ? a.feet[0].slice() : a.fists[0].slice();
  const trail = beat.kind === 'high' && f >= 61 && f <= 71
    ? [plus(a.hip, d * 16, -2), plus(a.hip, d * 24, -16), point]
    : beat.kind === 'straight' && f >= 41 && f <= 47 ? [plus(a.shoulders[0], d * 6, 4), point] : [];
  const impactFrame = clean && (f === 66 || f === 67)
    ? { phase: f - 66, ink: '#141008', accent: f === 66 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.24 } : null;
  const defenderFlash = clean ? (f === 44 ? 0.72 : f === 45 ? 0.32 : f === 66 ? 0.90 : f === 67 ? 0.44 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 45 && f <= 46) || (f >= 67 && f <= 71)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 44 || f === 66) ? { sx: 0.87, sy: 1.13 } : null;
  const layers = bJab > 0.20 ? [[1, 63 ^ P.nearArm], [0, 63], [1, P.nearArm]] : [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// B6. BRUCE LEE ⑥: sig-bruce-dragon-whip-spin (98F · elbow@38, high@62)
//     Canonical 360° Backspin (`canonicalSpinElbow`) -> Non-stop Dragon High Whip Kick!
// ═════════════════════════════════════════════════════════════════════════════
function sigBruceDragonWhipSpin(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 85, R);

  const stepIn = Math.round(Math.max(36, ((b0.hip[0] - a0.hip[0]) * d) - 41) * Math.min(1.06, aLeg));

  const bRush = phase(f, 5, 22) * (1 - phase(f, 38, 43));
  const bClose = phase(f, 35, 38) * (1 - phase(f, 39, 44));
  const elHit = clean ? (f < 38 ? 0 : f === 38 ? 0.36 : f <= 44 ? 1.0 : pulse(f, 37, 44, 56)) : 0;
  const k2 = clean ? (f < 62 ? 0 : f === 62 ? 0.36 : f <= 68 ? 1.0 : pulse(f, 61, 68, 82)) : 0;
  const bEv = evade ? phase(f, 26, 35) * (1 - phase(f, 68, 82)) : 0;
  const bGp = guard ? (pulse(f, 37, 42, 48) + pulse(f, 61, 66, 76)) : 0;

  // Tight pocket stagger (+2px) after F38 spinning elbow keeps defender in solid contact range for F62 Dragon High Whip Kick,
  // THEN launches defender back +32px on kick impact!
  const bX = b0.hip[0] + d * (clean
    ? (-4 * bRush - 8 * bClose + 2 * whipEase(phase(f, 39, 47)) + 30 * whipEase(phase(f, 63, 74))) * (1 - ease(phase(f, 77, 88)))
    : evade ? 28 * bEv : -3 * bRush - 6 * bClose + 8 * bGp);
  const bY = b0.hip[1] + (clean ? (3 * bRush + 3.5 * elHit + 5.5 * k2 + settleSpring(f, 74, 2.0)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (8 * bRush - 20 * elHit - 24 * k2) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-22 * elHit - 24 * k2) : 0 });
  if (clean && Math.max(elHit, k2) > 0.35) snapHead(b, 2.4 * Math.max(elHit, k2), -1.2 * Math.max(elHit, k2));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[5, 18, bf0 - d * 4, 3.6], [34, 38, bf0 - d * 11, 3.6], [40, 47, bf0 + d * 2, 3.8], [63, 74, bf0 + d * 32, 3.8], [77, 88, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[8, 21, bf1 - d * 3, 3.6], [35, 38, bf1 - d * 9, 3.6], [42, 49, bf1 + d * 2, 3.8], [65, 76, bf1 + d * 32, 3.8], [79, 90, bf1, 3.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 28, 4.0], [68, 80, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 28, 4.0], [70, 82, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 38, bf0 - d * 8, 3.6], [39, 46, bf0 + d * 6, 3.8], [62, 70, bf0 + d * 10, 3.8], [74, 85, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[35, 38, bf1 - d * 6, 3.6], [41, 48, bf1 + d * 6, 3.8], [64, 72, bf1 + d * 10, 3.8], [76, 87, bf1, 3.8]], f, R));
  }

  if (guard && f >= 33 && f <= 76) {
    const gw = Math.max(pulse(f,33,40,50),leeWindow(f,50,60,66,76));
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 38 && f <= 82) {
    const outT = ease(phase(f, 74, 82));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15),
      outT, R
    );
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  let a;
  const eTarg = clean ? [b.head[0] + d * 2, b.head[1] - 2] : guard ? plus(b.fists[0], -d * 2, -1) : plus(a0.head, d * (stepIn + 30), 2);
  if (f <= 45) {
    // Canonical 360° sync backspin (`turnBackspin` + `canonicalSpinElbow` — finishes FLAT by F45, zero ballerina tiptoes!)
    a = canonicalSpinElbow(a0, f, {
      startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 10, hold: 3, endF: 45,
      target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
    });
    // Eliminate vertical `en pointe` ballerina foreshortening during mid-spin (`F24..45`) while preserving G6b backward-facing sign!
    if (f >= 24 && f <= 45) {
      const hy = a.hipYaw || 0;
      const rawCs = Math.cos(hy);
      const flatCs = rawCs >= 0 ? Math.max(0.62, rawCs) : Math.min(-0.62, rawCs);
      const fScale0 = (a.size?.foot || 1);
      const ball0 = [a.soles[0](4, 2.3)[0], 140.4];
      const flatSole0 = (x, y) => {
        const u = (x - 4) * fScale0, v = y - 2.3;
        return [ball0[0] + u * flatCs * d, Math.min(141, ball0[1] + v)];
      };
      a.soles[0] = flatSole0;
      a.feet[0] = flatSole0(0, 0);
      a.ankles[0] = flatSole0(-1.45, -4.9);

      const fScale1 = (a.size?.foot || 1) * 0.93;
      const ball1 = a.soles[1](4, 2.3);
      const flatSole1 = (x, y) => {
        const u = (x - 4) * fScale1, v = y - 2.3;
        return [ball1[0] + u * flatCs * d, Math.min(141, ball1[1] + v)];
      };
      a.soles[1] = flatSole1;
      a.feet[1] = flatSole1(0, 0);
      a.ankles[1] = flatSole1(-1.45, -4.9);
      a.supportYaw = Math.abs(Math.sin(hy)) * 0.45;
    }
  } else {
    // Flat-footed athletic pivot base at exact spin landing (`step2 = stepIn` -> 0 ballerina toes at F46..51, 0 moonwalk!)
    const step2 = stepIn;
    const kickSnap = f < 59 ? 0 : (f <= 68 ? whipEase(phase(f, 59, 62)) : 1 - ease(phase(f, 68, 76)));
    const kickArc = pulse(f, 52, 62, 76);
    const aX = a0.hip[0]+d*(step2+16.5*leeRamp(f,46,60)+3*kickSnap)*(1-leeRamp(f,74,93));
    const aY = a0.hip[1] - 6.1*kickArc*aLeg;
    a = rigBody(a0, [aX, aY], -27*kickSnap-9*kickArc, {pelvisDelta:-56*kickArc,headDelta:16*kickSnap});
    if (f >= 54 && f <= 72) a.hipYaw = 0.40 * kickSnap;

    if (f >= 52 && f <= 76) {
      placeLeg(a, a0, 1, [af1 + d * step2, 140.4], 0, true, 18);
      const kickY = clean ? b.head[1]+2.8 : a.hip[1]-27;
      const kTarg = clean ? [b.head[0] - d * 5.0, kickY] : guard ? [b.fists[0][0] - d * 2, kickY] : [a.head[0] + d * 42, kickY];
      const kProg = f < 59 ? phase(f, 52, 59) * 0.60 : f <= 68 ? phase(f, 59, 62) : 1 - ease(phase(f, 68, 76));
      const chamberPt = [a.hip[0] + d * 18, a.hip[1] - 13];
      const footPt = f < 59 ? mix([af0 + d * step2, 137], chamberPt, whipEase(phase(f, 52, 59))) : mix(chamberPt, kTarg, whipEase(kProg));
      setKickLeg(a, a0, 0, footPt, 20, false, 1.08, kProg * 0.96);
      if (clean && (f === 62 || f === 63)) {
        a.partScales = { 'knees/0': f === 62 ? 1.16 : 1.07, 'feet/0': f === 62 ? 1.28 : 1.13 };
      }
      ensureShortsSafe(a, a0, 0, false, 16);
    } else if (f < 52) {
      // Plant BOTH feet 100% FLAT on mat between spin settle (F45) and high whip chamber (F52) — ZERO en-pointe ballerina toes!
      placeLeg(a, a0, 0, [af0 + d * step2, 140.2], 0, true, 18);
      placeLeg(a, a0, 1, [af1 + d * step2, 140.4], 0, true, 18);
    } else {
      applyWalkLeg(a, a0, 0, dashFoot(af0 + d * step2, [[76, 85, af0, 5.2]], f, R));
      applyWalkLeg(a, a0, 1, dashFoot(af1 + d * step2, [[78, 87, af1, 5.2]], f, R));
    }

    const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
    const g1W = plus(a.shoulders[1], d * 14, 3), g1P = plus(a.shoulders[1], -d * 3, 15);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 9, 8), kickSnap), g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 3, 12), kickSnap), plus(a.shoulders[1], -d * 6, 14), R);

    if (f <= 48) {
      const aSpinEnd = canonicalSpinElbow(a0, 45, {
        startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 10, hold: 3, endF: 45,
        target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
      });
      a = R.blendPosesClean(aSpinEnd, a, ease(phase(f, 45, 48)), a0);
      // Lock flat feet through transition blend
      placeLeg(a, a0, 0, [af0 + d * step2, 140.2], 0, true, 18);
      placeLeg(a, a0, 1, [af1 + d * step2, 140.4], 0, true, 18);
    }
  }

  if(f>=46){
    const plant=af1+d*(stepIn+24),half=af1+d*(stepIn+16.5)*.49
    applyWalkLeg(a,a0,1,f<72?leeStep(af1+d*stepIn,plant,f,46,55):f<82?leeStep(plant,half,f,72,81):leeStep(half,af1,f,82,90))
    if(f>=77){
     const start=af0+d*(stepIn+16.5),mid=af0+d*(stepIn+16.5)*.48
     applyWalkLeg(a,a0,0,f<85?leeStep(start,mid,f,77,85):leeStep(mid,af0,f,85,93))
    }
  }
  if(f>=31&&f<=42){
    a.headTurn=leeKeys([[31,.82],[33,1.95],[34,2.53],[35,3.37],[36,4.28],[37,4.94],[38,5.82],[40,6.24],[42,Math.PI*2]],f)[0]
    if(f===35||f===38)a.leeFace='lee/profile'
  }
  if (f >= 36 && f <= 68) {
    a.expression = 'fierce';
    // Keep F38 elbow face clean fierce scowl (no jaw-sleeve bunching), unleash full battle roar on F62 High Whip Kick!
    if (f >= 60 && f <= 66) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 85) {
    if(f>=93)a = blendToIdle(a, aIdle, phase(f, 93, 97));
    b = blendToIdle(b, bIdle, phase(f, 85, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R, f >= 28 && f <= 46);

  const isEl = beat.kind === 'elbow';
  const point = isEl ? a.elbows[1].slice() : a.feet[0].slice();
  const trail = isEl && f >= 34 && f <= 41 ? [plus(a.shoulders[1], -d * 14, -3), plus(a.head, d * 6, -4), point]
    : !isEl && f >= 58 && f <= 67 ? [plus(a.hip, d * 16, -2), plus(a.hip, d * 24, -16), point] : [];
  const impactFrame = clean && (f === 62 || f === 63)
    ? { phase: f - 62, ink: '#141008', accent: f === 62 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 } : null;
  const defenderFlash = clean ? (
    f === 38 ? 0.78 : f === 39 ? 0.34 :
    f === 62 ? 0.90 : f === 63 ? 0.44 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 39 && f <= 42) || (f >= 63 && f <= 67)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 38 || f === 62) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// B7. BRUCE LEE ⑦: sig-bruce-enter-dragon-finish (108F · shoot@20, lift@38, slam@52, pound@72)
//     Enter the Dragon Trapping Throw -> 3D Interleaved Slam -> Mount KO -> Zero-Moonwalk Standup!
// ═════════════════════════════════════════════════════════════════════════════
function sigBruceEnterDragonFinish(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setFistExact, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 102, R);

  if (!clean) {
    const sh = pulse(f, 6, 20, 46);
    const stepX = guard ? 24 : 30;
    let a = rigBody(a0, [a0.hip[0] + d * stepX * sh, a0.hip[1] + 14 * sh * aLeg], 28 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 18, af0 + d * stepX, 3.8], [32, 46, af0, 3.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 22, af1 + d * (stepX - 6), 3.8], [36, 50, af1, 3.8]], f, R));
    const bEv = evade ? phase(f, 12, 20) * (1 - phase(f, 38, 52)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 11 * sh * bLeg : 0)], guard ? 20 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 20, bf0 + d * 28, 4.0], [38, 50, bf0, 4.0]] : guard ? [[14, 22, bf0 + d * 10, 3.8], [32, 44, bf0, 3.8]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 22, bf1 + d * 28, 4.0], [41, 53, bf1, 4.0]] : guard ? [[16, 24, bf1 + d * 12, 3.8], [34, 46, bf1, 3.8]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d * 11, 5), plus(b.hip, -d * 4, 4), sh), plus(a.shoulders[0], -d * 5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d * 14, 3), plus(b.hip, d * 2, 6), sh), plus(a.shoulders[1], -d * 5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], d * 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + d * 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], d * 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 11, 5), plus(a.shoulders[0], -d * 3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 14, 3), plus(a.shoulders[1], -d * 3, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 54) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 54, R)[0], phase(f, 54, 68));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 54, R)[1], phase(f, 54, 68));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const stepX = Math.max(42, Math.round(((b0.hip[0] - a0.hip[0]) * d) - 28));

  if (f <= 23) {
    const sh = whipEase(phase(f, 4, 20));
    let a = rigBody(a0, [a0.hip[0] + d * stepX * sh, a0.hip[1] + 12 * sh * aLeg], 24 * sh, { headDelta: -7 * sh });
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 17, af0 + d * (stepX + 4), 3.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 20, af1 + d * (stepX - 6), 3.8]], f, R));
    const bStep = whipEase(phase(f, 4, 16));
    let b = rigBody(b0, [b0.hip[0] - d * 10 * bStep + d * 3 * phase(f, 19, 23), b0.hip[1] - 3 * phase(f, 19, 23) * bLeg], -14 * phase(f, 18, 23));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 15, bf0 - d * 10, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - d * 8, 3.8]], f, R));
    const armSh = phase(f, 6, 20);
    a.grip = 0.96 * armSh;
    a.expression = f >= 16 ? 'fierce' : 0;
    const g0 = exactGuardFist(a, a0, 0, plus(a.shoulders[0], d * 11, 5), plus(a.shoulders[0], -d * 3, 16), R);
    const g1 = exactGuardFist(a, a0, 1, plus(a.shoulders[1], d * 14, 3), plus(a.shoulders[1], -d * 3, 15), R);
    setFistExact(a, a0, 0, mix(g0, plus(b.hip, d * 6, 3), armSh), plus(a.shoulders[0], -d * 4, 14));
    setFistExact(a, a0, 1, mix(g1, plus(b.hip, d * 2, -6), armSh), plus(a.shoulders[1], -d * 4, 14));
    idleDefGuard(b, b0, R);
    if (f >= 19) { b.hurt = 1; b.expression = 'hurt'; }
    enforcePairElbows(a, a0, b, b0, R);
    return {
      poses: [a, b], point: a.shoulders[0].slice(), trail: [], response,
      order: [1, 0],
      layers: f >= 14 ? TRAP_HOIST_LAYERS : [[1, 63], [0, 63]],
    };
  }

  if (f <= 56) {
    const aStart = rigBody(a0, [a0.hip[0] + d * stepX, a0.hip[1] + 12 * aLeg], 24, { headDelta: -7 });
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
    if (f <= 40) {
      // Heavy-mass smooth S-curve hoist (NO front-loaded whipEase teleport! F20 waistlock -> F27 knee-lift -> F33 3/4 hoist -> F38 peak!)
      const liftT = ease(phase(f, 22, 38));
      const [cA, cB] = buildTrapCarryPairBL(a0, b0, looks, liftT, stepX, R);
      if (f <= 31) {
        const t0 = ease(phase(f, 22, 31));
        a = blendPosesClean(aStart, cA, t0, a0);
        b = blendPosesClean(bStart, cB, t0, b0);
        b.hurt = 1;
        b.expression = 'hurt';
        fixBlendAirFeetBL(b);
      } else {
        a = cA; b = cB;
      }
      if (f >= 33 && f <= 40) { a.expression = 'fierce'; a.roar = 1; }
    } else {
      // Accelerating gravity throw-down (t^1.85 -> F44 pitching over -> F48/49 mid-air plummet -> F52 true mat slam impact!)
      const [cA, cB] = buildTrapCarryPairBL(a0, b0, looks, 1, stepX, R);
      const [mA, mB] = buildSupineMountBL(a0, b0, looks, 0, 0, f, 72, R);
      const slT = Math.pow(phase(f, 40, 52), 1.85);
      a = blendPosesClean(cA, mA, slT, a0);
      b = blendPosesClean(cB, mB, slT, b0);
      fixBlendAirFeetBL(b);
      if (f >= 44) a.matContact = Math.max(a.matContact || 0, 0.45);
      if (f >= 49) useInterleave = false;
      if (f >= 48 && f <= 55) { a.expression = 'fierce'; a.roar = f >= 51 && f <= 54 ? 1 : 0; }
      if (f >= 52) { b.matContact = 1; b.hurt = 1; b.expression = 'hurt'; }
    }
    enforcePairElbows(a, a0, b, b0, R);
    const point = [b.hip[0], f >= 51 ? MAT_Y - 2 : b.hip[1]];
    const impactFrame = (f === 52 || f === 53)
      ? { phase: f - 52, ink: '#141008', accent: f === 52 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
    const defenderFlash = f === 52 ? 0.84 : f === 53 ? 0.40 : 0;
    const defenderFlashColor = '#ffffff';
    const hitstopJitter = f >= 53 && f <= 56 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 52 ? { sx: 1.14, sy: 0.86 } : null;
    return {
      poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response,
      order: [1, 0],
      layers: useInterleave ? TRAP_HOIST_LAYERS : [[1, 63], [0, 63]],
    };
  }

  if (f <= 78) {
    // Immediate continuous windup F56..68 -> explosive mount finish pound F72 -> hold F73..77!
    const pCoil = coilEase(phase(f, 56, 68)) * (1 - phase(f, 69, 72));
    const pHit = leeKeys([[56,0],[68,0],[69,.11],[70,.36],[71,.76],[72,1],[74,1],[76,.68],[78,0]],f)[0];
    const [a, b] = buildSupineMountBL(a0, b0, looks, pCoil, pHit, f, 72, R);
    enforcePairElbows(a, a0, b, b0, R);
    const point = a.fists[1].slice();
    const trail = f >= 69 && f <= 75 ? [plus(a.head, d * 8, -14), plus(a.head, d * 16, -2), point] : [];
    const impactFrame = (f === 72 || f === 73)
      ? { phase: f - 72, ink: '#141008', accent: f === 72 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 } : null;
    const defenderFlash = f === 72 ? 0.92 : f === 73 ? 0.46 : 0;
    const defenderFlashColor = '#ffffff';
    const hitstopJitter = f >= 73 && f <= 77 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 72 ? { sx: 1.13, sy: 0.87 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ZERO-OVERLAP · ZERO-MOONWALK · ZERO-BALLERINA TECHNICAL STAND-UP (F79..107):
  //   1) F79..90: Clean SEPARATED push-off & rise — Bruce pushes back left (`aStandX = a0.hip[0] + d*16`),
  //               Dummy rises separately right (`bStandX = b0.hip[0] + d*6`) with >= 60px separation (0% torso/head overlap!)
  //   2) F91..101: Short crisp flat-landing step back to home X (`lift = 4.6px`, 0 ballerina toes, M1=0, M2=0!)
  //   3) F101..107: Smooth `blendToIdle` at exact home X!
  const [mA, mB] = buildSupineMountBL(a0, b0, looks, 0, 0, 78, 72, R);
  const aStandX = a0.hip[0] + d * 16;
  const bStandX = b0.hip[0] + d * 6;
  const aStandF0 = af0 + d * 16, aStandF1 = af1 + d * 16;
  const bStandF0 = bf0 + d * 6, bStandF1 = bf1 + d * 6;

  // Mid-rise crouch pose (F84): makes D14 (F82) an unmistakable athletic technical stand-up mid-frame!
  const aCrouchPose = rigBody(a0, [aStandX + d * 10, a0.hip[1] + 15 * aLeg], 18);
  placeLeg(aCrouchPose, a0, 0, [aStandF0 + d * 10, 140.2], 0, true, 18);
  placeLeg(aCrouchPose, a0, 1, [aStandF1 + d * 10, 140.4], 0, true, 18);
  setArmAnatomical(aCrouchPose, a0, 0, plus(aCrouchPose.shoulders[0], d * 11, 6), plus(aCrouchPose.shoulders[0], -d * 3, 15), R);
  setArmAnatomical(aCrouchPose, a0, 1, plus(aCrouchPose.shoulders[1], d * 14, 4), plus(aCrouchPose.shoulders[1], -d * 3, 14), R);

  const bCrouchPose = rigBody(b0, [bStandX, b0.hip[1] + 16 * bLeg], -12);
  placeLeg(bCrouchPose, b0, 0, [bStandF0, 140.2], 0, true, 18);
  placeLeg(bCrouchPose, b0, 1, [bStandF1, 140.4], 0, true, 18);
  idleDefGuard(bCrouchPose, b0, R);

  const aStandPose = rigBody(a0, [aStandX, a0.hip[1]], 0);
  placeLeg(aStandPose, a0, 0, [aStandF0, 140.2], 0, true, 18);
  placeLeg(aStandPose, a0, 1, [aStandF1, 140.4], 0, true, 18);
  setArmAnatomical(aStandPose, a0, 0, plus(aStandPose.shoulders[0], d * 11, 5), plus(aStandPose.shoulders[0], -d * 3, 16), R);
  setArmAnatomical(aStandPose, a0, 1, plus(aStandPose.shoulders[1], d * 14, 3), plus(aStandPose.shoulders[1], -d * 3, 15), R);

  const bStandPose = rigBody(b0, [bStandX, b0.hip[1]], 0);
  placeLeg(bStandPose, b0, 0, [bStandF0, 140.2], 0, true, 18);
  placeLeg(bStandPose, b0, 1, [bStandF1, 140.4], 0, true, 18);
  idleDefGuard(bStandPose, b0, R);

  let a, b;
  if (f <= 85) {
    const t1 = leeRamp(f,78,85);
    a = blendPosesClean(mA, aCrouchPose, t1, a0);
    b = blendPosesClean(mB, bCrouchPose, t1, b0);
    a.matContact = 1.0 - 0.35 * t1;
    b.matContact = 1.0 - 0.30 * t1;
    a.expression = 0;
    b.expression = 'hurt';
  } else if (f <= 91) {
    const t2 = ease(phase(f, 85, 91));
    a = blendPosesClean(aCrouchPose, aStandPose, t2, a0);
    b = blendPosesClean(bCrouchPose, bStandPose, t2, b0);
    // Lock flat feet during vertical rise from crouch -> standing (ZERO ballerina toes!)
    placeLeg(a, a0, 0, [aStandF0 + d * 10 * (1 - t2), 140.2], 0, true, 18);
    placeLeg(a, a0, 1, [aStandF1 + d * 10 * (1 - t2), 140.4], 0, true, 18);
    placeLeg(b, b0, 0, [bStandF0, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [bStandF1, 140.4], 0, true, 18);
    a.matContact = 0.65 - 0.27 * t2;
    b.matContact = 0.70 - 0.32 * t2;
    a.expression = 0;
    b.expression = f < 89 ? 'hurt' : 0;
  } else {
    const walkT = ease(phase(f, 92, 100));
    a = rigBody(a0, [aStandX + (a0.hip[0] - aStandX) * walkT, a0.hip[1]], 0);
    b = rigBody(b0, [bStandX + (b0.hip[0] - bStandX) * walkT, b0.hip[1]], 0);
    applyWalkLeg(a, a0, 0, dashFoot(aStandF0, [[92, 97, af0, 4.6]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(aStandF1, [[95, 100, af1, 4.6]], f, R));
    applyWalkLeg(b, b0, 0, dashFoot(bStandF0, [[92, 97, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bStandF1, [[95, 100, bf1, 4.2]], f, R));
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 11, 5), plus(a.shoulders[0], -d * 3, 16), R);
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 14, 3), plus(a.shoulders[1], -d * 3, 15), R);
    idleDefGuard(b, b0, R);
    a.expression = 0;
    b.expression = 0;
    if (f >= 101) {
      a = blendToIdle(a, aIdle, phase(f, 101, 107));
      b = blendToIdle(b, bIdle, phase(f, 101, 107));
    }
  }
  enforcePairElbows(a, a0, b, b0, R);
  ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  return { poses: [a, b], point: a.fists[1].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// B8. BRUCE LEE ⑧: sig-bruce-stop-kick-intercept (104F · feint@28, hook@56)
//     Jeet Kune Do Signature Knee-Check -> Foot-Down -> Ghost-Step Dash ->
//     Explosive Backfist (손등 안면 강타 "빵!!!!") with Iconic Bruce Lee Roar!
// ═════════════════════════════════════════════════════════════════════════════
function sigBruceStopKickIntercept(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // Three-stage Jeet Kune Do spacing (ZERO body stacking, ZERO fist overshoot, wide open dark silhouette!):
  //   1) `stepCheck` (F0..34): Crisp kicking range where Bruce calmly places sole on Opponent's rising knee ("턱- 막기", 0 knockback!).
  //   2) `stepCoil` + `bAbortBack` (F34..39): Both feet drop 100% flat onto mat as Bruce coils back (-5px) & aborted Opponent settles back (+10px) -> crisp open duel gap!
  //   3) `stepGhost` (F41..51): Blazing +19px Ghost-Step pendulum surge forward with golden afterimages, landing at EXACT full-extension face-contact range (~53*aLeg hip-to-hip)!
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepCheck = Math.round(Math.max(4, baseGap - 65 * aLeg));
  const stepCoil = Math.max(0, stepCheck - 5);
  const bStep0 = 3;
  const bAbortBack = Math.round(10 * bLeg);
  // Crisp open-floor separation (~17px between lead toes at P5 & P6, zero foot overlap, flush front-of-jaw backfist!)
  const stepGhost = Math.round(Math.max(stepCoil + 12, baseGap + bAbortBack - 64 * aLeg));

  // Defender (`b`):
  //   - F14..33: Begins lifting front knee to kick -> PINNED/STALLED in place by Bruce's clinical knee-check (F26..33, ZERO knockback!)
  //   - F34..38: Drops aborted kicking foot flat back down & settles back +10px (100% flat planted at F39..40!)
  //   - F56 PEAK: Exact flush jaw/chin contact (`bHit = 0.22` initial jolt -> `1.0` full snap on F57..64!) -> +30px knockback!
  const bLiftW = whipEase(phase(f, 14, 24)) * (1 - ease(phase(f, 33, 38)));
  const bPinJolt = pulse(f, 27, 29, 33); // subtle 1.5px stall jolt when knee hits Bruce's checking foot (NOT a hit knockback!)
  const bHit = clean ? (f < 56 ? 0 : f === 56 ? 0.22 : f <= 64 ? 1.0 : pulse(f, 55, 64, 82)) : 0;
  const bEv = evade ? phase(f, 45, 53) * (1 - phase(f, 76, 88)) : 0;
  const bGp = guard ? pulse(f, 50, 56, 72) : 0;

  const bInProg = whipEase(phase(f, 4, 14)) * (1 - ease(phase(f, 33, 39)));
  const bResetProg = ease(phase(f, 33, 39)) * (1 - ease(phase(f, 76, 88)));
  const bX = b0.hip[0] + d * (
    -bStep0 * bInProg
    + bAbortBack * bResetProg
    + (clean ? 30 * whipEase(phase(f, 57, 70)) * (1 - ease(phase(f, 76, 88))) : evade ? 24 * bEv : 10 * bGp)
  );
  const bY = b0.hip[1] + (
    3.0 * bLiftW
    + (clean ? (6.8 * pulse(f, 57, 64, 76) + settleSpring(f, 70, 2.2)) : guard ? 3.5 * bGp : 0)
  ) * bLeg;
  const bLean = -7 * bLiftW + 4 * bPinJolt + (clean ? -26 * bHit : evade ? -15 * bEv : -7 * bGp);
  const bHeadD = clean ? (-28 * bHit) : 0;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: bHeadD });
  if (clean && bHit > 0.35) snapHead(b, 2.6 * bHit, -1.2 * bHit);

  // Defender Legs:
  //   - F14..38: Rear support foot (j=1) 100% flat through F34 then crisp lifted balance step [35..38] to bAbortBack; lead knee lifts (F14..26), stalls pinned (F27..33), drops flat to bAbortBack by F38!
  //   - F39..44: 100% flat planted on BOTH feet (wide open after aborted kick!)
  //   - F57..88: Knockback steps back (+30px) and clean return (lifted `dashFoot` -> M1/M2 = 0)!
  const bSetF0 = bf0 + d * bAbortBack;
  const bSetF1 = bf1 + d * bAbortBack;
  if (f >= 14 && f <= 38) {
    if (f <= 34) {
      placeLeg(b, b0, 1, [bf1 - d * bStep0, 140.4], 0, true, 18);
    } else {
      applyWalkLeg(b, b0, 1, dashFoot(bf1 - d * bStep0, [[34, 38, bSetF1, 4.4]], f, R));
    }
    const riseFoot = [b.hip[0] - d * 10 * bLeg, b.hip[1] + 18 * bLeg];
    const landFoot = [bSetF0, 138];
    const bFootPt = f < 25
      ? mix([bf0 - d * bStep0, 138], riseFoot, whipEase(phase(f, 14, 25)))
      : f <= 33
        ? [riseFoot[0] + d * 1.5 * bPinJolt, riseFoot[1] + 1.0 * bPinJolt]
        : mix(riseFoot, landFoot, ease(phase(f, 33, 38)));
    setKickLeg(b, b0, 0, bFootPt, 6, false, 1.00, 0.20 * bLiftW);
    ensureShortsSafe(b, b0, 0, false, 16);
  } else if (f >= 39 && f <= 44) {
    placeLeg(b, b0, 0, [bSetF0, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [bSetF1, 140.4], 0, true, 18);
  } else if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 14, bf0 - d * bStep0, 4.6], [38, 39, bSetF0, 0], [57, 69, bSetF0 + d * 30, 4.8], [76, 87, bf0, 4.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[6, 14, bf1 - d * bStep0, 4.6], [38, 39, bSetF1, 0], [59, 71, bSetF1 + d * 30, 4.8], [78, 89, bf1, 4.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 14, bf0 - d * bStep0, 4.6], [38, 39, bSetF0, 0], [45, 53, bSetF0 + d * 24, 4.8], [76, 87, bf0, 4.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[6, 14, bf1 - d * bStep0, 4.6], [38, 39, bSetF1, 0], [47, 55, bSetF1 + d * 24, 4.8], [78, 89, bf1, 4.8]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 14, bf0 - d * bStep0, 4.6], [38, 39, bSetF0, 0], [55, 63, bSetF0 + d * 10, 4.6], [74, 85, bf0, 4.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[6, 14, bf1 - d * bStep0, 4.6], [38, 39, bSetF1, 0], [57, 65, bSetF1 + d * 10, 4.6], [76, 87, bf1, 4.6]], f, R));
  }

  // Defender Arms: Normal guard/kick-balance -> high tight block (`guard`) OR violently blown open on backfist hit (`yield`)!
  if (guard && f >= 48 && f <= 74) {
    const gw = pulse(f, 48, 56, 74);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 56 && f <= 84) {
    const outT = ease(phase(f, 74, 84));
    blendDefArmsToIdle(
      b, b0,
      plus(b.shoulders[0], -d * 12, -4), plus(b.shoulders[0], d * 5, 13),
      plus(b.shoulders[1], -d * 9, 4), plus(b.shoulders[1], d * 6, 15),
      outT, R
    );
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
    if (f >= 18 && f <= 34) b.expression = 'fierce';
  }

  // Attacker (Bruce Lee):
  //   1) F20..38: Clinical Knee Stop-Check ("턱- 막고" — calm expression, light sole placed cleanly on Opponent's rising knee F26..33, then foot snaps flat down by F38!)
  //   2) F39..40: Crisp 2-frame BOTH-FEET-FLAT coiled reset right before blast-off!
  //   3) F41..51: BLAZING JKD PENDULUM GHOST-STEP ("고스트 스텝처럼 슈슉!" — rear foot plants FIRST by F46 so at F48 rear foot is 100% grounded pushing off while lead foot darts forward with golden afterimages!)
  //   4) F53..66: EXPLOSIVE LEAD COBRA BACKFIST ("손등으로 안면을 빵!!!!" — j=1 lead arm whips squarely across FRONT of Opponent's face, near arm j=0 stays LOW so Bruce's WIDE-OPEN ROARING MOUTH is 100% UNOBSTRUCTED at BOTH F56 & F65!)
  //   5) F74..88: Clean lifted backstep return!
  const checkHold = f < 20 ? 0 : f < 26 ? whipEase(phase(f, 20, 26)) : f <= 33 ? 1.0 : 1 - ease(phase(f, 33, 38));
  const coilShift = ease(phase(f, 33, 38)) * (1 - phase(f, 41, 44));
  // Ghost-Step finishes landing cleanly by F48 so BOTH feet are 100% hard-locked across P5 (F48) -> P6 (F56) -> P7 (F65) with ZERO slide!
  const ghostDash = whipEase(phase(f, 41, 48));
  const ghostCrouch = pulse(f, 40, 47, 53);
  const bfChamber = coilEase(phase(f, 44, 52)) * (1 - phase(f, 53, 55));
  // Hold full bfWhip cleanly across F56..66 so P6 (F56) -> P7 (F65) has ZERO foot/body drift!
  const bfWhip = f < 53 ? 0 : f <= 66 ? whipEase(phase(f, 53, 56)) : 1 - ease(phase(f, 66, 75));
  const ret = ease(phase(f, 74, 88));

  const aX = a0.hip[0] + d * (
    stepCheck * whipEase(phase(f, 3, 14))
    + (stepCoil - stepCheck) * coilShift
    + (stepGhost - stepCheck) * ghostDash
    + 2.0 * bfWhip
  ) * (1 - ret);
  const aY = a0.hip[1] + (1.5 * checkHold + 5.8 * ghostCrouch + 1.2 * bfWhip) * aLeg;
  // Proud upright-driving backfist posture (+10° lean) -> roaring head stays tall & 100% unobstructed in open dark space!
  const aLean = -12 * checkHold + 14 * ghostCrouch - 5 * bfChamber + 10 * bfWhip;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.55 });
  if (f >= 22 && f <= 37) a.hipYaw = 0.24 * checkHold;
  if (f >= 45 && f <= 68) a.hipYaw = -0.30 * bfChamber + 0.36 * bfWhip;

  // Hard-locked grounded foot coordinates for P5 (F48) -> P6 (F56) -> P7 (F65):
  //   - Lead foot stays cleanly ~17px LEFT of Dummy's front toes (ZERO foot-on-foot clipping!)
  //   - Rear foot stays at IDENTICAL pixel world-X across F48..73 (0.00px slide across P5 -> P6 -> P7!)
  const ghostLeadFootX = af0 + d * (stepGhost - 7);
  const ghostRearFootX = af1 + d * (stepGhost - 4);

  if (f >= 20 && f <= 38) {
    // Stage 1: Clinical Knee Stop-Check — rear foot flat through F34 then crisp coil step [34..38]; lead sole gently stops Opponent's rising knee ("턱-") then drops flat by F38!
    if (f <= 34) {
      placeLeg(a, a0, 1, [af1 + d * (stepCheck - 4), 140.4], 0, true, 18);
    } else {
      applyWalkLeg(a, a0, 1, dashFoot(af1 + d * (stepCheck - 4), [[34, 38, af1 + d * (stepCoil - 4), 4.0]], f, R));
    }
    const pinPt = [b.knees[0][0] - d * 1.5, Math.max(a.roots[0][1] + 2, Math.min(126, b.knees[0][1] + 1.0))];
    const setDownPt = [af0 + d * stepCoil, 138];
    let footPt;
    if (f < 26) {
      footPt = mix([af0 + d * stepCheck, 138], pinPt, whipEase(phase(f, 20, 26)));
    } else if (f <= 33) {
      // Clinical static pin directly on Opponent's rising knee ("턱- 막기", NO violent kick-through!)
      footPt = pinPt;
    } else {
      footPt = mix(pinPt, setDownPt, ease(phase(f, 33, 38)));
    }
    setKickLeg(a, a0, 0, footPt, -4, true, 1.04, Math.max(0.32, checkHold * 0.88));
    ensureShortsSafe(a, a0, 0, false, 16);
  } else if (f >= 48 && f <= 73) {
    // HARD GROUND LOCK ACROSS GHOST-STEP LANDING (P5=F48), BACKFIST IMPACT (P6=F56) & FOLLOW-THROUGH (P7=F65):
    //   0.00px rear-foot or front-foot slide across P5 -> P6 -> P7, and wide open floor left of Opponent's lead foot!
    placeLeg(a, a0, 0, [ghostLeadFootX, 140.2], 0, true, 18);
    placeLeg(a, a0, 1, [ghostRearFootX, 140.4], 0, true, 18);
  } else {
    // Stage 2 & 3: 100% Flat Planted (F39..40) -> Lightning JKD Pendulum Ghost-Step (rear [41..45], lead [42..47] cleanly lifted -> M1/M2=0!) -> Return ([74..86])!
    applyWalkLeg(a, a0, 0, dashFoot(af0, [
      [3, 14, af0 + d * stepCheck, 4.6],
      [37, 38, af0 + d * stepCoil, 0],
      [42, 47, ghostLeadFootX, 4.4],
      [74, 85, af0, 5.0],
    ], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [
      [6, 16, af1 + d * (stepCheck - 4), 4.6],
      [37, 38, af1 + d * (stepCoil - 4), 0],
      [41, 45, ghostRearFootX, 4.2],
      [76, 87, af1, 5.0],
    ], f, R));
  }

  // Attacker Arms:
  //   - F0..42: Crisp JKD Bai Jong guard during calm knee-check ("턱-").
  //   - F43..74: LEAD ARM (`j=1`) coils tightly across chest (F44..52) -> EXPLODES OUTWARD in a lightning COBRA BACKFIST (`a.backhand = bfWhip`)
  //              striking SQUARELY ON THE FRONT OF OPPONENT'S FACE/CHIN at F56 (ZERO overshoot out Opponent's back!)
  //              while NEAR ARM (`j=0`) snaps tightly LOW to solar plexus so Bruce Lee's WIDE-OPEN SCREAMING MOUTH is 100% UNOBSTRUCTED!!
  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 15, 2), g1P = plus(a.shoulders[1], -d * 3, 15);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  if (f >= 43 && f <= 75) {
    const chamberFist = plus(a.shoulders[1], d * 2.0, 2.0);
    // Horizontal Cobra Backfist targeting FRONT of Opponent's face/chin (`<= +16°` elevation -> zero Manse angle, zero punch-through!)
    const bfY = Math.max(a.shoulders[1][1] - 9.0, clean ? (b.head[1] * 0.44 + b.chin[1] * 0.56) : a.shoulders[1][1] - 4.0);
    const bfTarg = clean
      ? [b.chin[0] + d * 2.5, bfY]
      : guard ? [b.fists[0][0] - d * 2.0, bfY]
      : [a.head[0] + d * 36, bfY];
    const fPt = f < 53
      ? mix(g1F, chamberFist, bfChamber)
      : f <= 66
        ? mix(chamberFist, bfTarg, bfWhip)
        : mix(g1F, bfTarg, bfWhip);
    applySigPunch(a, a0, 1, fPt, plus(a.shoulders[1], -d * 6, 14), {
      stretch: clean ? (f === 56 ? 0.14 : f === 57 ? 0.07 : 0) : 0,
      gloveLen: clean ? (f === 56 ? 1.42 : f === 57 ? 1.20 : 1) : 1,
      gloveWid: clean ? (f === 56 ? 1.24 : f === 57 ? 1.12 : 1) : 1,
      drive: Math.max(0.35 * bfChamber, bfWhip),
      sakuga: clean && (f === 56 || f === 57),
    }, R);
    // Render crisp BACKHAND / 손등 orientation during whip!
    a.backhand = bfWhip;
    // Near arm (`j=0`) snaps LOW to solar-plexus guard -> NEVER obscures Bruce Lee's roaring mouth!
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 4, 12), Math.max(bfChamber, bfWhip)), plus(a.shoulders[0], -d * 5, 16), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // EXPRESSION STORYTELLING:
  //   - F20..41 (Knee Check): Ice-cool calm focus (`expression = 0` — effortless "턱-" block!)
  //   - F53..67 (Backfist Peak & Follow-Through — BOTH P6=F56 AND P7=F65!): UNMISTAKABLE WIDE-OPEN BRUCE LEE ROAR ("아뵤!! 빵!!!!" `view=5`)!
  if (f >= 51 && f <= 69) {
    a.expression = 'fierce';
    if (f >= 54 && f <= 66) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 90) {
    a = blendToIdle(a, aIdle, phase(f, 90, 103));
    b = blendToIdle(b, bIdle, phase(f, 90, 103));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 40 ? a.feet[0].slice() : a.fists[1].slice();
  // Crisp backfist whip arc trail ONLY on the explosive ghost-step backfist (ZERO strike trail on calm knee-check!)
  const trail = f >= 53 && f <= 63
    ? [plus(a.shoulders[1], d * 3, 1), plus(a.head, d * 14, 1), point]
    : [];
  // ZERO impactFrame / ZERO white flash on knee-check (F28)! FULL Dragon Gold T3 climax flash on Backfist (F56)!
  const impactFrame = clean && (f === 56 || f === 57)
    ? { phase: f - 56, ink: '#141008', accent: f === 56 ? '#f5c518' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.08 } : null;
  const defenderFlash = clean ? (f === 56 ? 0.94 : f === 57 ? 0.48 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && (f >= 57 && f <= 61) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = clean && f === 56 ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

import {refinePath} from './lee-recovery.js?v=20261221_092647_codex';
import {refineBruce} from './lee-light.js?v=20261221_092647_codex';
export function sampleBruceSignatures(data, looks, skill, f, beat, response, R) {
  const original=leePose(data,looks,skill,f,beat,response,R);
  if(original)refinePath(data,looks,skill,f,response,original.poses[0],R,(i,e)=>leePose(data,looks,skill,i,e,response,R));
  if(!original)return null;
  const out=refineBruce(original,skill,f)
  if(skill.id.endsWith('whip-spin')&&f===38)out.poses[0].leeFace='lee/profile'
  const high=skill.beats.find(e=>e.kind==='high'&&f>=e.frame-7&&f<=e.frame+6)
  if(high){
    out.point=out.poses[0].soles[0](7.9,1)
    if(out.trail?.length)out.trail[out.trail.length-1]=out.point
  }
  if(out.impactFrame&&out.point){
    out.impactFrame.cx=out.point[0];out.impactFrame.cy=out.point[1]
  }
  return out;
}
function leePose(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-bruce-one-inch-punch': return sigBruceOneInchPunch(data, looks, f, beat, response, R);
    case 'sig-bruce-dragon-side-kick': return sigBruceDragonSideKick(data, looks, f, beat, response, R);
    case 'sig-bruce-flying-dragon-kick': return sigBruceFlyingDragonKick(data, looks, f, beat, response, R);
    case 'sig-bruce-chain-fist-flurry': return sigBruceChainFistFlurry(data, looks, f, beat, response, R);
    case 'sig-bruce-nose-flick-counter': return sigBruceNoseFlickCounter(data, looks, f, beat, response, R);
    case 'sig-bruce-dragon-whip-spin': return sigBruceDragonWhipSpin(data, looks, f, beat, response, R);
    case 'sig-bruce-enter-dragon-finish': return sigBruceEnterDragonFinish(data, looks, f, beat, response, R);
    case 'sig-bruce-stop-kick-intercept': return sigBruceStopKickIntercept(data, looks, f, beat, response, R);
    default: return null;
  }
}
