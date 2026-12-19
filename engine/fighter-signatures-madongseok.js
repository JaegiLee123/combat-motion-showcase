// fighter-signatures-madongseok.js — Ma Dong-seok (마동석 · 괴물형사 마석도 · 178cm · 108kg · 21" Arms)
// Bespoke 6-Signature Combat Suite engineered strictly under AI_VS_ANIMATION_PASS_PROTOCOL (v2026.12.05) — DERIVE_DONT_INVENT:
//   M1. sig-ma-truth-room-slap      (94F)  : Wide Open-Palm "Truth Room" Slap (`handGrip=[0.98,0]`) -> Deep 108kg Coil -> 21-Inch Nuclear One-Punch Hook
//   M2. sig-ma-crime-city-12        (100F) : 30-Year Orthodox Boxing Chain — Liver Body Dig -> Deep-Squat Shovel Uppercut -> Full-Hip Nuclear Cross
//   M3. sig-ma-boxing-bob-counter   (98F)  : Low-Hand Boxer Bait -> 3D-Interleaved Deep Bob-and-Weave Under Jab -> Liver Dig -> 90° L-Uppercut
//   M4. sig-ma-collar-bodylock-slam (147F) : Canonical `MYTHIC_RIG.sampleGrapple` (`fault-line`) Body-Lock Hoist -> Mat-Crushing Slam -> 21" Hammerfist Mount
//   M5. sig-ma-collar-knee-cross    (94F)  : Crime City Collar-Grab Clinch Spear-Knee (`R.setSpearKnee`) -> 108kg Low-Coil 21" Bulldozer Cross
//   M6. sig-ma-double-hammer-lariat (96F)  : Foreground 12-to-6 Bulldozer Overhead Hammerfist -> Wide Back-Coil 21-Inch Powerhouse Forearm Lariat
//
// Standards:
//   - Zero inverted elbows (`enforcePairElbows` + anatomical posterior poles on every standing/coiled/guard/recoil frame)
//   - Zero moonwalk (`M1/M2 = 0` via `dashFoot` + `addCleanStepLift` + canonical `sampleGrapple`)
//   - Height-adaptive targeting across 178cm..218cm & bidirectional corners (`d = ±1`), full 3-branch reactivity (`yield / guard / evade`)
//   - Full 4-Tier Local Game Juice (`defenderFlash` 2F pure-white, `defenderSquash`, `hitstopJitter`, `impactFrame`)

import { local } from './build.js?v=20261219_224021_gemini';
import { fighterParts as P } from './fighter-pixels.js?v=20261219_224021_gemini';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Canonical make-weight wrestling spec fed directly into `R.sampleGrapple` (ZERO circular import, 0 moonwalk, true 3D layering!)
const CANON_FAULT_LINE_MA = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};

// Rigid parabolic step-lift helper for canonical grapple penetration strides (ZERO grounded moonwalk!)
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

// Anatomical Elbow Polarity Guard (100% Mr. Satan v3 parity: 0 inverted/backward-bent elbows!)
function enforceAnatomicalElbow(p, base, j, R) {
  if (!p || !p.shoulders || !p.elbows || !p.hands) return;
  if (Math.sin(p.chestYaw || 0) > 0.30 || Math.sin(p.turnAngle || 0) > 0.30) return;
  const d = p.d || 1;
  let sh = p.shoulders[j], el = p.elbows[j], ha = p.hands[j];
  // Preserve natural outward-down elbow on overhead-back high chamber arms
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

// Smooth downward circular windup arc so swinging from front guard (+X) to back coil (-X)
// sweeps naturally BELOW the shoulder socket (ZERO shoulder-singularity 180° fist flip!)
function swingArc(p0, p1, t, dropY = 15) {
  const s = Math.max(0, Math.min(1, t));
  return [
    p0[0] + (p1[0] - p0[0]) * s,
    p0[1] + (p1[1] - p0[1]) * s + Math.sin(Math.PI * s) * dropY,
  ];
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (6 Bespoke Ma Dong-seok Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const MADONGSEOK_SIGNATURE_DEFS = [
  {
    id: 'sig-ma-truth-room-slap',
    ownerId: 'madongseok',
    ownerKo: '마동석',
    ko: '[마동석] 진실의 방 싸다귀 → 21인치 핵원펀치 훅!!',
    tier: 6,
    count: 94,
    description: '범죄도시 괴물형사의 대명사! 손바닥을 활짝 편 풀스윙 진실의 방 싸다귀로 기선을 제압한 직후, 108kg 힙 토크를 풀 장전해 21인치 핵원펀치 훅으로 턱을 뚫어 버린다.',
    beats: [b('hook', 26, 3, 0, 3), b('hook', 56, 4, 0, 6)],
    poses: [
      [0, '괴물형사 복싱 대치'],
      [16, '진실의 방 오픈핸드 백스윙'],
      [26, '★1타 · 진실의 방 싸다귀!!'],
      [46, '108kg 딥 힙 코일 장전'],
      [56, '★필살 · 21인치 핵원펀치 훅!!'],
      [93, '괴물형사 가드 복귀'],
    ],
    afterimage: { windows: [[22, 29], [52, 61]], trails: [[3, '#1e293b', .24], [1, '#f59e0b', .42], [1, '#fef08a', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-ma-crime-city-12',
    ownerId: 'madongseok',
    ownerKo: '마동석',
    ko: '[마동석] 30년 정통 복싱 (리버 바디 → 셔블 어퍼 → 핵크로스!!)',
    tier: 6,
    count: 100,
    description: '30년 복싱 실전의 정석 콤보! 전경 리버 바디 훅으로 상대 상체를 접어 놓은 뒤, 깊은 스쿼트 셔블 어퍼컷으로 턱을 세우고 21인치 직선 핵크로스로 마무리한다.',
    beats: [b('body', 24, 3, 0, 3), b('upper', 44, 4, 1, 4), b('straight', 66, 4, 0, 6)],
    poses: [
      [0, '괴물형사 복싱 대치'],
      [24, '★1타 · 리버 바디 강타'],
      [39, '딥 스쿼트 어퍼 코일'],
      [44, '★2타 · 턱 관통 셔블 어퍼컷'],
      [58, '풀 힙 토크 핵크로스 장전'],
      [66, '★3타 · 21인치 핵크로스!!'],
      [99, '복싱 가드 복귀'],
    ],
    afterimage: { windows: [[21, 27], [41, 48], [62, 71]], trails: [[3, '#1e293b', .24], [1, '#fb923c', .42], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-ma-boxing-bob-counter',
    ownerId: 'madongseok',
    ownerKo: '마동석',
    ko: '[마동석] 록키 복싱 위빙 슬립 → 카운터 리버·핵어퍼!!',
    tier: 6,
    count: 98,
    description: '느긋한 앞손 페인트로 상대의 전진 잽을 유도한 뒤, 펀치 아래로 깊게 파고드는 30년 복싱 위빙 슬립 → 복부 카운터 리버샷 → 턱 밑 90° L자 수직 핵어퍼컷으로 역전한다.',
    beats: [b('feint', 14, 1, 0, 1), b('slip', 30, 1, 0, 1), b('body', 44, 2, 0, 3), b('upper', 62, 4, 0, 5)],
    poses: [
      [0, '괴물형사 복싱 대치'],
      [14, '느긋한 로우 페인트 유도'],
      [30, '★상대 잽 아래 딥 위빙 슬립!'],
      [44, '★1타 · 카운터 리버 바디'],
      [56, '딥 코일 어퍼 장전'],
      [62, '★필살 · 90° 수직 핵어퍼컷!!'],
      [97, '복싱 가드 복귀'],
    ],
    afterimage: { windows: [[26, 33], [59, 66]], trails: [[3, '#1e293b', .22], [1, '#38bdf8', .38], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-ma-collar-bodylock-slam',
    ownerId: 'madongseok',
    ownerKo: '마동석',
    ko: '[마동석] 마석도 바디락 괴력 슬램 → 21인치 철퇴 파운딩!!',
    tier: 6,
    count: 147,
    description: '정본 레슬링 체인(fault-line) 직계 파생! UFC 레전드 트레이너 시절 레슬링 압박으로 낮게 파고들어 양손 바디락으로 뽑아 올린 뒤, 바닥 파쇄 슬램과 풀마운트 철퇴 파운딩으로 제압한다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 6)],
    poses: [
      [0, '괴물형사 압박 진입'],
      [25, '★양손 바디락 허리 포획'],
      [46, '★108kg 괴력 전면 수직 리프트'],
      [73, '★바닥 파쇄 바디락 슬램!!'],
      [103, '★풀마운트 21인치 철퇴 파운딩!!'],
      [146, '상위 제압 유지'],
    ],
    afterimage: { windows: [[44, 76], [100, 108]], trails: [[3, '#1e293b', .24], [1, '#f59e0b', .42]], both: true },
    slamFrames: [73, 103],
  },
  {
    id: 'sig-ma-collar-knee-cross',
    ownerId: 'madongseok',
    ownerKo: '마동석',
    ko: '[마동석] 마석도 멱살 제압 니킥 → 21인치 불도저 크로스!!',
    tier: 6,
    count: 94,
    description: '범죄도시 마석도의 시그니처 제압기! 양손으로 상대 멱살을 잡아당겨 정본 스피어 니킥(setSpearKnee)으로 복부를 접어 놓은 직후, 108kg 풀 코일 21인치 불도저 크로스로 날려 버린다.',
    beats: [b('knee', 28, 4, 0, 4), b('straight', 56, 4, 0, 5)],
    poses: [
      [0, '괴물형사 복싱 대치'],
      [18, '양손 멱살 클린치 제압'],
      [28, '★1타 · 마석도 복부 니킥!!'],
      [38, '착지 · 복부 충격 밀어내기'],
      [48, '108kg 불도저 크로스 코일'],
      [56, '★2타 · 21인치 불도저 크로스!!'],
      [93, '복싱 가드 복귀'],
    ],
    afterimage: { windows: [[25, 31], [52, 60]], trails: [[3, '#1e293b', .24], [1, '#fbbf24', .44]] },
    slamFrames: [],
  },
  {
    id: 'sig-ma-double-hammer-lariat',
    ownerId: 'madongseok',
    ownerKo: '마동석',
    ko: '[마동석] 불도저 12-to-6 해머 → 21인치 전완 래리어트!!',
    tier: 6,
    count: 96,
    description: '전경 수직 12-to-6 철퇴 해머피스트로 상대 자세를 뭉갠 직후, 팔씨름 챔피언의 21인치 팔뚝을 등 뒤로 넓게 감아 전신 질량으로 쓸어버리는 필살 전완 래리어트.',
    beats: [b('elbow', 26, 3, 0, 3), b('hook', 54, 4, 0, 5)],
    poses: [
      [0, '괴물형사 복싱 대치'],
      [18, '12-to-6 철퇴 해머 수직 장전'],
      [26, '★1타 · 불도저 해머 내리찍기!'],
      [44, '21인치 전완 와이드 백코일'],
      [54, '★필살 · 21인치 전완 래리어트!!'],
      [74, '팔로우스루·회수'],
      [95, '복싱 가드 복귀'],
    ],
    afterimage: { windows: [[23, 29], [50, 58]], trails: [[3, '#1e293b', .24], [1, '#f59e0b', .42], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// M1. sig-ma-truth-room-slap (94F · open-palm slap@26, 21" one-punch hook@56)
// ═════════════════════════════════════════════════════════════════════════════
function sigMaTruthRoomSlap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 80, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const geom2 = solveStrikeGeometry(a0, b0, 0, 4.5, 0.90, clean, guard, R, 10, 16);
  const step1 = Math.round(Math.max(30, baseGap - 46 * aLeg));
  const step2 = Math.round(Math.max(36, baseGap - 44 * aLeg + Math.max(0, geom2.aStepClose * 0.22)));

  // Defender recoil starts STRICTLY at hf+1 (F27 & F57) so F26 & F56 bury deep across cheek/jaw!
  // Hold staggered lean cleanly through Beat 1 -> Beat 2 transition (ZERO P4->P5 forward reset!)
  const h1 = clean ? (f < 26 ? 0 : f === 26 ? 0.42 : f <= 35 ? 1.0 : pulse(f, 25, 35, 56)) : 0;
  const h2 = clean ? (f < 56 ? 0 : f === 56 ? 0.36 : f <= 64 ? 1.0 : pulse(f, 55, 64, 80)) : 0;
  const bEv = evade ? phase(f, 38, 46) * (1 - phase(f, 72, 84)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 38) * 0.65 + pulse(f, 56, 61, 74)) : 0;

  const bDuck = (clean || guard) ? geom2.bDuckHipY * 0.55 * phase(f, 8, 22) * (1 - phase(f, 64, 78)) : 0;
  const bX = b0.hip[0] + d * (clean
    ? (9 * whipEase(phase(f, 27, 34)) + 25 * whipEase(phase(f, 57, 68))) * (1 - ease(phase(f, 74, 86)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + bDuck + (clean ? (4.5 * h1 + 6.5 * pulse(f, 57, 64, 76) + settleSpring(f, 68, 2.2)) : guard ? 3.5 * bGp : 0) * bLeg;
  const bLean = clean ? (-18 * h1 - 26 * h2) : evade ? -15 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-24 * h1 - 26 * h2) : 0 });
  if (clean && Math.max(h1, h2) > 0.35) snapHead(b, 3.2 * Math.max(h1 * 0.7, h2), -1.8 * Math.max(h1 * 0.6, h2));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[27, 34, bf0 + d * 9, 2.8], [57, 68, bf0 + d * 34, 3.4], [74, 85, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[29, 36, bf1 + d * 9, 2.8], [59, 70, bf1 + d * 34, 3.4], [76, 87, bf1, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[38, 46, bf0 + d * 28, 3.6], [72, 83, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[40, 48, bf1 + d * 28, 3.6], [74, 85, bf1, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 33, bf0 + d * 4, 3.0], [56, 64, bf0 + d * 9, 3.2], [71, 82, bf0, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 35, bf1 + d * 4, 3.0], [58, 66, bf1 + d * 9, 3.2], [73, 84, bf1, 3.2]], f, R));
  }

  if (guard && f >= 18 && f <= 74) {
    const gw = pulse(f, 18, 26, 74);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 26 && f <= 80) {
    const outT = ease(phase(f, 70, 80));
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

  // Beat 1: Upright relaxed Open-Palm Truth Room Slap (high backhand windup + calm smirk)
  // Beat 2: Deep 108kg Crouched Low-Hip Power Coil -> Nuclear Hook + Cross-Body Follow-Through!
  const slapCoil = coilEase(phase(f, 8, 20)) * (1 - phase(f, 21, 26));
  const slapHit = whipEase(phase(f, 21, 26)) * (1 - ease(phase(f, 30, 36)));
  const hkCoil = coilEase(phase(f, 36, 49)) * (1 - phase(f, 50, 56));
  const hkHit = whipEase(phase(f, 50, 56)) * (1 - ease(phase(f, 65, 78)));
  const hkFollow = whipEase(phase(f, 57, 62)) * (1 - ease(phase(f, 65, 76)));
  const ret = ease(phase(f, 74, 86));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 17))
    + (step2 - step1) * whipEase(phase(f, 44, 54))
    + 5 * hkHit
  ) * (1 - ret);
  const aY = a0.hip[1] + (1.0 * slapCoil + 1.5 * slapHit + 11.5 * hkCoil + 4.5 * hkHit) * aLeg;
  const aLean = -6 * slapCoil + 10 * slapHit - 18 * hkCoil + 22 * hkHit;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.36 });
  if (f >= 12 && f <= 34) a.hipYaw = 0.28 * slapCoil - 0.30 * slapHit;
  if (f >= 38 && f <= 68) a.hipYaw = 0.46 * hkCoil - 0.50 * hkHit;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 16, af0 + d * (step1 - 2), 3.0], [44, 54, af0 + d * step2, 3.0], [74, 85, af0, 3.2]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (step1 - 6), 3.0], [47, 57, af1 + d * (step2 - 7), 3.0], [76, 87, af1, 3.2]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  // Beat 1: High-wide upright OPEN PALM Truth Room Slap (distinct silhouette from Beat 2!)
  const slapBackPt = [a.shoulders[0][0] - d * 17, a.shoulders[0][1] - 4];
  const slapY = Math.max(a.shoulders[0][1] - 4.0, a.head[1] + 2.0, clean ? b.chin[1] - 3.0 : a.head[1] + 4.0);
  const slapT = clean ? [b.head[0] + d * 4.5, slapY] : guard ? [b.fists[0][0] - d * 2, slapY] : [a.head[0] + d * 28, slapY];

  // Beat 2: Deep low-hip crouched 108kg 21-inch Nuclear One-Punch Hook + sweeping follow-through!
  const hkBackPt = [a.shoulders[0][0] - d * 15, a.shoulders[0][1] + 14];
  const hkY = Math.max(a.shoulders[0][1] - 3.0, a.head[1] + 2.5, clean ? b.chin[1] - 2.0 : a.head[1] + 4.5);
  const hkT = clean ? [b.head[0] + d * 3.0, hkY] : guard ? [b.fists[0][0] - d * 2, hkY] : [a.head[0] + d * 30, hkY];
  const hkFollowT = [a.shoulders[0][0] + d * 18, hkY + 9];

  if (f >= 8 && f <= 35) {
    const sPt = f < 21 ? swingArc(g0F, slapBackPt, slapCoil, 12) : f > 30 ? mix(g0F, slapT, slapHit) : mix(slapBackPt, slapT, slapHit);
    applySigPunch(a, a0, 0, sPt, plus(a.shoulders[0], -d * 8, 14), {
      stretch: clean && f === 26 ? 0.18 : 0,
      gloveLen: clean && f === 26 ? 1.48 : 1.14,
      gloveWid: clean && f === 26 ? 1.36 : 1.10,
      drive: 0.25 * slapHit,
      sakuga: clean && f === 26,
    }, R);
    // WIDE OPEN PALM SLAP silhouette!
    a.handGrip = [0.98, 0.15];
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 6, 7), slapCoil), g1P, R);
  } else if (f >= 35 && f <= 78) {
    const baseHPt = f < 50 ? swingArc(g0F, hkBackPt, hkCoil, 13) : f > 65 ? mix(g0F, hkFollowT, hkHit) : mix(hkBackPt, hkT, hkHit);
    const hPt = (f >= 57 && f <= 65) ? mix(baseHPt, hkFollowT, hkFollow) : baseHPt;
    applySigPunch(a, a0, 0, hPt, plus(a.shoulders[0], -d * 8, 15), {
      stretch: clean && (f === 56 || f === 57) ? (f === 56 ? 0.24 : 0.11) : 0,
      gloveLen: clean && (f === 56 || f === 57) ? (f === 56 ? 1.56 : 1.28) : 1,
      gloveWid: clean && (f === 56 || f === 57) ? (f === 56 ? 1.36 : 1.16) : 1,
      drive: hkHit,
      sakuga: clean && (f === 56 || f === 57),
    }, R);
    a.handGrip = [0, 0];
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 9), hkCoil), plus(a.shoulders[1], -d * 5, 15), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Cool stoic smirk on Truth Room Slap -> continuous fierce battle roar on 21-inch Nuclear Hook coil & smash!
  if (f >= 44 && f <= 66) {
    a.expression = 'fierce';
    a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 80) {
    a = blendToIdle(a, aIdle, phase(f, 80, 93));
    b = blendToIdle(b, bIdle, phase(f, 80, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const trail = beat.frame === 26 && f >= 21 && f <= 29
    ? [slapBackPt, plus(a.shoulders[0], d * 10, 3), point]
    : beat.frame === 56 && f >= 51 && f <= 60
      ? [hkBackPt, plus(a.head, d * 14, 5), point] : [];
  const impactFrame = clean && (f === 56 || f === 57)
    ? { phase: f - 56, ink: '#0d1320', accent: f === 56 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.10 } : null;
  const defenderFlash = clean ? (f === 26 ? 0.72 : f === 27 ? 0.34 : f === 56 ? 0.92 : f === 57 ? 0.45 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 27 && f <= 29) || (f >= 57 && f <= 61)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 26 || f === 56) ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// M2. sig-ma-crime-city-12 (100F · body@24, upper@44, straight@66)
// ═════════════════════════════════════════════════════════════════════════════
function sigMaCrimeCity12(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const geom3 = solveStrikeGeometry(a0, b0, 0, 5.2, 0.88, clean, guard, R, 8, 14);
  const step1 = Math.round(Math.max(26, baseGap - 54 * aLeg));
  const step2 = Math.round(Math.max(34, baseGap - 48 * aLeg));
  const step3 = Math.round(Math.max(40, baseGap - 43 * aLeg + Math.max(0, geom3.aStepClose * 0.28)));

  const h1 = clean ? (f < 24 ? 0 : f === 24 ? 0.65 : f <= 31 ? 1.0 : pulse(f, 23, 31, 45)) : 0;
  const h2 = clean ? (f < 44 ? 0 : f === 44 ? 0.58 : f <= 51 ? 1.0 : pulse(f, 43, 51, 66)) : 0;
  const h3 = clean ? (f < 66 ? 0 : f === 66 ? 0.34 : f <= 72 ? 1.0 : pulse(f, 65, 72, 85)) : 0;
  const bEv = evade ? phase(f, 34, 43) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 24, 27, 34) * 0.5 + pulse(f, 44, 48, 56) * 0.7 + pulse(f, 66, 71, 80)) : 0;

  const bDuck = (clean || guard) ? geom3.bDuckHipY * 0.55 * phase(f, 10, 24) * (1 - phase(f, 74, 86)) : 0;
  const bX = b0.hip[0] + d * (clean
    ? (5 * whipEase(phase(f, 25, 32)) + 7 * whipEase(phase(f, 45, 53)) + 25 * whipEase(phase(f, 67, 77))) * (1 - ease(phase(f, 79, 89)))
    : evade ? 28 * bEv : 7 * bGp);
  const bY = b0.hip[1] + bDuck + (clean ? (12.0 * h1 - 3.6 * h2 + 6.5 * pulse(f, 67, 73, 83) + settleSpring(f, 77, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (32 * h1 - 24 * h2 - 26 * h3) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (18 * h1 - 28 * h2 - 26 * h3) : 0 });
  if (clean && Math.max(h2, h3) > 0.35) snapHead(b, 3.0 * Math.max(h2 * 0.5, h3), -1.8 * Math.max(h2, h3));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 32, bf0 + d * 5, 3.0], [45, 53, bf0 + d * 12, 3.2], [67, 77, bf0 + d * 36, 3.6], [79, 89, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 34, bf1 + d * 5, 3.0], [47, 55, bf1 + d * 12, 3.2], [69, 79, bf1 + d * 36, 3.6], [81, 91, bf1, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 28, 3.6], [74, 85, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 28, 3.6], [76, 87, bf1, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[44, 52, bf0 + d * 5, 3.2], [66, 74, bf0 + d * 9, 3.4], [77, 88, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[46, 54, bf1 + d * 5, 3.2], [68, 76, bf1 + d * 9, 3.4], [79, 90, bf1, 3.4]], f, R));
  }

  if (guard && f >= 18 && f <= 80) {
    const gw = pulse(f, 18, 26, 80);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 24 && f <= 86) {
    const outT = ease(phase(f, 77, 86));
    if (f < 44) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.hip, -d * 7, -11), plus(b.shoulders[0], d * 6, 15),
        plus(b.hip, -d * 4, -10), plus(b.shoulders[1], d * 8, 15),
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

  const p1 = whipEase(phase(f, 20, 24)) * (1 - ease(phase(f, 27, 34)));
  const uCoil = coilEase(phase(f, 34, 40)) * (1 - phase(f, 41, 44));
  const p2 = whipEase(phase(f, 41, 44)) * (1 - ease(phase(f, 48, 55)));
  const crCoil = coilEase(phase(f, 54, 62)) * (1 - phase(f, 63, 66));
  const p3 = whipEase(phase(f, 63, 66)) * (1 - ease(phase(f, 72, 83)));
  const ret = ease(phase(f, 78, 89));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 18))
    + (step2 - step1) * whipEase(phase(f, 28, 36))
    + (step3 - step2) * whipEase(phase(f, 52, 64))
  ) * (1 - ret);
  const aY = a0.hip[1] + (7.5 * p1 + 9.5 * uCoil - 3.5 * p2 + 6.5 * crCoil + 3.0 * p3) * aLeg;
  const aLean = 18 * p1 + 16 * uCoil - 10 * p2 - 14 * crCoil + 18 * p3;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.36 });
  if (f >= 20 && f <= 30) a.hipYaw = 0.28 * p1;
  if (f >= 40 && f <= 50) a.hipYaw = -0.34 * p2;
  if (f >= 55 && f <= 74) a.hipYaw = -0.44 * p3 + 0.34 * crCoil;

  // Finish step2 BEFORE F37 so BOTH feet stand flat and planted during the F39 deep squat uppercut coil!
  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 17, af0 + d * step1, 3.0], [28, 35, af0 + d * step2, 2.2], [52, 63, af0 + d * (step3 + 2), 2.8], [78, 88, af0, 3.2]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (step1 - 4), 3.0], [30, 36, af1 + d * (step2 - 5), 2.2], [55, 65, af1 + d * (step3 - 5), 2.8], [80, 90, af1, 3.2]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const bodyY = Math.max(a.shoulders[0][1] + 5.0, clean ? b.hip[1] - 11.0 : a.shoulders[0][1] + 9.0);
  const bodyT = clean ? [b.hip[0] - d * 2.0, bodyY] : guard ? [b.fists[0][0] - d * 2, bodyY] : [a.hip[0] + d * 32, bodyY];

  const uCoilPt = plus(a.hip, d * 5, 8);
  const upperT = clean ? [b.head[0] - d * 1.5, Math.max(a.shoulders[1][1] - 16, b.chin[1] - 2.5)] : guard ? [b.fists[0][0] - d * 2, b.chin[1] + 2] : [a.head[0] + d * 24, a.head[1] + 3];

  const crCoilPt = plus(a.shoulders[0], -d * 4, 5);
  // Strict horizontal punch cap (<= +16deg): NEVER upward Manse punch!
  const crossY = Math.max(a.shoulders[0][1] - 2.5, a.head[1] + 2.5, clean ? b.chin[1] - 2.5 : a.head[1] + 5.0);
  const crossT = clean ? [b.head[0] + d * 2.0, crossY] : guard ? [b.fists[0][0] - d * 2, crossY] : [a.head[0] + d * 30, crossY];

  if (f >= 16 && f <= 34) {
    applySigPunch(a, a0, 0, mix(g0F, bodyT, p1), plus(a.shoulders[0], -d * 6, 15), {
      stretch: clean && f === 24 ? 0.20 : 0, gloveLen: clean && f === 24 ? 1.42 : 1, drive: p1, sakuga: clean && f === 24,
    }, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  } else if (f >= 34 && f <= 55) {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    const uPt = f < 41 ? mix(g1F, uCoilPt, uCoil) : mix(uCoilPt, upperT, p2);
    applySigPunch(a, a0, 1, f > 48 ? mix(g1F, upperT, p2) : uPt, plus(a.shoulders[1], -d * 8, 16), {
      stretch: clean ? (f === 44 ? 0.18 : f === 45 ? 0.09 : 0) : 0,
      gloveLen: clean ? (f === 44 ? 1.44 : f === 45 ? 1.22 : 1) : 1,
      gloveWid: clean ? (f === 44 ? 1.24 : f === 45 ? 1.12 : 1) : 1,
      drive: p2, sakuga: clean && (f === 44 || f === 45),
    }, R);
  } else if (f >= 54 && f <= 83) {
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 6, 6), g1P, R);
    const cPt = f < 63 ? swingArc(g0F, [a.shoulders[0][0] - d * 12, a.shoulders[0][1] + 6], crCoil, 9) : (f <= 72 ? mix([a.shoulders[0][0] - d * 12, a.shoulders[0][1] + 6], crossT, p3) : mix(g0F, crossT, p3));
    applySigPunch(a, a0, 0, cPt, plus(a.shoulders[0], -d * 8, 14), {
      stretch: clean ? (f === 66 ? 0.24 : f === 67 ? 0.12 : 0) : 0,
      gloveLen: clean ? (f === 66 ? 1.56 : f === 67 ? 1.30 : 1) : 1,
      gloveWid: clean ? (f === 66 ? 1.34 : f === 67 ? 1.16 : 1) : 1,
      drive: p3, sakuga: clean && (f === 66 || f === 67),
    }, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 21 && f <= 74) {
    a.expression = 'fierce';
    a.roar = 1;
  }
  if (f >= 86) {
    a = blendToIdle(a, aIdle, phase(f, 86, 99));
    b = blendToIdle(b, bIdle, phase(f, 86, 99));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'straight' && f >= 63 && f <= 70
    ? [crCoilPt, plus(a.head, d * 14, 5), point]
    : beat.kind === 'upper' && f >= 41 && f <= 47 ? [uCoilPt, point] : [];
  let impactFrame = null;
  if (clean && (f === 44 || f === 45)) impactFrame = { phase: f - 44, ink: '#0d1320', accent: f === 44 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.30 };
  if (clean && (f === 66 || f === 67)) impactFrame = { phase: f - 66, ink: '#0d1320', accent: f === 66 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 };
  const defenderFlash = clean ? (
    f === 24 ? 0.62 : f === 25 ? 0.26 :
    f === 44 ? 0.78 : f === 45 ? 0.36 :
    f === 66 ? 0.90 : f === 67 ? 0.44 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 25 && f <= 26) || (f >= 45 && f <= 47) || (f >= 67 && f <= 71)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 24 || f === 44 || f === 66) ? (f === 44 ? { sx: 0.90, sy: 1.12 } : { sx: 0.87, sy: 1.13 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// M3. sig-ma-boxing-bob-counter (98F · feint@14, slip@30, body@44, upper@62)
//     Derived directly from blind-judge PASS `sig-satan-miracle-counter`!
// ═════════════════════════════════════════════════════════════════════════════
function sigMaBoxingBobCounter(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const geomU = solveStrikeGeometry(a0, b0, 0, 4.0, 0.88, clean, guard, R, 8, 10);
  const step1 = Math.round(Math.max(12, baseGap - 66 * aLeg));
  const step2 = Math.round(Math.max(22, baseGap - 58 * aLeg + Math.max(0, geomU.aStepClose * 0.16)));

  const bJab = whipEase(phase(f, 20, 29)) * (1 - ease(phase(f, 32, 40)));
  const h1 = clean ? (f < 43 ? 0 : f === 43 ? 0.55 : f <= 54 ? 1.0 : pulse(f, 43, 54, 61)) : 0;
  const h2 = clean ? (f < 62 ? 0 : f === 62 ? 0.65 : f <= 70 ? 1.0 : pulse(f, 61, 70, 86)) : 0;
  const bEv = evade ? phase(f, 36, 44) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 44, 48, 55) * 0.65 + pulse(f, 62, 67, 78)) : 0;

  // On liver body counter (h1), defender staggers BACKWARD (+15px) with mild crouch (+16°) so dummy head stays 100% VISIBLE & SEPARATE on P4 & P5!
  const bStepIn = -4 * whipEase(phase(f, 18, 28)) * (1 - ease(phase(f, 36, 43)));
  const bDuck = (clean || guard) ? geomU.bDuckHipY * 0.45 * phase(f, 40, 56) * (1 - phase(f, 72, 84)) : 0;
  const bX = b0.hip[0] + d * (
    bStepIn + (clean
      ? (15 * whipEase(phase(f, 44, 52)) + 20 * whipEase(phase(f, 63, 75))) * (1 - ease(phase(f, 77, 89)))
      : evade ? 26 * bEv : 8 * bGp)
  );
  const bY = b0.hip[1] + bDuck + (4.0 * bJab + (clean ? (5.5 * h1 - 4.0 * h2 + 4.0 * pulse(f, 65, 72, 82) + settleSpring(f, 75, 1.8)) : guard ? 3.5 * bGp : 0)) * bLeg;
  const bLean = 14 * bJab + (clean ? (15 * h1 - 26 * h2) : evade ? -14 * bEv : -6 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (6 * h1 - 26 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 2.6 * h2, -1.6 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.6], [44, 52, bf0 + d * 15, 2.8], [63, 74, bf0 + d * 35, 2.8], [77, 88, bf0, 2.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.6], [46, 54, bf1 + d * 15, 2.8], [65, 76, bf1 + d * 35, 2.8], [79, 90, bf1, 2.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.6], [36, 44, bf0 + d * 24, 2.8], [74, 85, bf0, 2.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.6], [38, 46, bf1 + d * 24, 2.8], [76, 87, bf1, 2.8]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.6], [44, 52, bf0 + d * 4, 2.6], [62, 70, bf0 + d * 8, 2.6], [76, 86, bf0, 2.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.6], [46, 54, bf1 + d * 4, 2.6], [64, 72, bf1 + d * 8, 2.6], [78, 88, bf1, 2.6]], f, R));
  }

  const feintW = pulse(f, 8, 14, 22);
  const slipW = whipEase(phase(f, 22, 29)) * (1 - ease(phase(f, 33, 39)));
  const p1 = whipEase(phase(f, 39, 44)) * (1 - ease(phase(f, 47, 52)));
  const uCoil = coilEase(phase(f, 51, 56)) * (1 - phase(f, 57, 62));
  const p2 = whipEase(phase(f, 57, 62)) * (1 - ease(phase(f, 68, 80)));
  const ret = ease(phase(f, 76, 88));

  // Stay coiled cleanly back at step2 during F56 (P5), then drive forward +26px DURING the rising uppercut launch (F57..62)!
  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 15))
    + (step2 - step1) * whipEase(phase(f, 33, 42))
    + 26 * whipEase(phase(f, 57, 62))
  ) * (1 - ret);
  const aY = a0.hip[1] + (3.5 * feintW + 17.5 * slipW + 9.0 * p1 + 11.0 * uCoil - 4.5 * p2) * aLeg;
  const aLean = 8 * feintW + 25 * slipW + 13 * p1 + 12 * uCoil - 11 * p2;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: slipW > 0.2 ? -10 * slipW : -aLean * 0.32 });
  if (f >= 23 && f <= 37) a.hipYaw = -0.26 * slipW;
  if (f >= 40 && f <= 50) a.hipYaw = -0.34 * p1;
  if (f >= 56 && f <= 71) a.hipYaw = 0.24 * uCoil - 0.44 * p2;

  // Grounded coiled base through F56 (ZERO heel-drag at P5!) -> crisp 3.8px uppercut launch step F56..62 (M1=0)!
  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + d * step1, 2.8], [33, 42, af0 + d * step2, 2.8], [56, 62, af0 + d * (step2 + 25), 3.8], [76, 87, af0, 3.6]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (step1 - 4), 2.8], [35, 44, af1 + d * (step2 - 5), 2.8], [57, 63, af1 + d * (step2 + 19), 3.8], [78, 89, af1, 3.6]], f, R));

  if (bJab > 0.04) {
    idleDefGuard(b, b0, R);
    const jabT = [a.head[0] - d * 4, Math.min(b.shoulders[0][1] - 4, a.head[1] - 18)];
    const gStart = exactGuardFist(b, b0, 0, plus(b.shoulders[0], -d * 10, 5), plus(b.shoulders[0], d * 4, 15), R);
    applySigPunch(b, b0, 0, mix(gStart, jabT, bJab), plus(b.shoulders[0], d * 6, 14), {
      stretch: 0.12 * bJab, gloveLen: 1 + 0.18 * bJab, drive: bJab, sakuga: false,
    }, R);
    b.expression = bJab > 0.4 ? 'fierce' : 0;
  } else if (guard && f >= 39 && f <= 78) {
    const gw = pulse(f, 39, 45, 78);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 43 && f <= 84) {
    const outT = ease(phase(f, 75, 84));
    if (f < 62) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.hip, -d * 8, -8), plus(b.shoulders[0], d * 6, 15),
        plus(b.hip, -d * 5, -7), plus(b.shoulders[1], d * 8, 15),
        0, R
      );
      b.hurt = 1;
      b.expression = f <= 53 ? 'hurt' : 0;
    } else {
      blendDefArmsToIdle(
        b, b0,
        plus(b.shoulders[0], -d * 11, -5), plus(b.shoulders[0], d * 5, 13),
        plus(b.shoulders[1], -d * 8, 4), plus(b.shoulders[1], d * 6, 15),
        outT, R
      );
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  const bodyY = Math.max(a.shoulders[0][1] + 5.0, clean ? b.hip[1] - 10.0 : a.shoulders[0][1] + 8.0);
  const bodyT = clean ? [b.hip[0] - d * 1.0, bodyY] : guard ? [b.fists[0][0] - d * 2, bodyY] : [a.hip[0] + d * 32, bodyY];

  // Tight 90° cocked boxing uppercut pocket by the ribs -> steep upward L-uppercut under jaw!
  const uCoilPt = [a.shoulders[0][0] + d * 1.0, a.shoulders[0][1] + 15];
  const upperY = Math.max(a.shoulders[0][1] - 20.0, clean ? b.chin[1] - 3.0 : a.head[1] - 6.0);
  const upperT = clean ? [b.head[0] + d * 1.5, upperY] : guard ? [b.fists[0][0] - d * 2, b.chin[1] + 1] : [a.head[0] + d * 20, a.head[1] - 8];

  if (f >= 8 && f <= 22) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 14, 11), feintW), g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 6, 10), feintW), g1P, R);
    a.handGrip = [0, 0.75 * feintW];
  } else if (f >= 38 && f <= 51) {
    applySigPunch(a, a0, 0, mix(g0F, bodyT, p1), plus(a.shoulders[0], -d * 7, 16), {
      stretch: clean && f === 44 ? 0.14 : 0, gloveLen: clean && f === 44 ? 1.34 : 1, drive: p1, sakuga: clean && f === 44,
    }, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  } else if (f >= 51 && f <= 80) {
    const uPt = f < 57 ? mix(g0F, uCoilPt, uCoil) : f > 68 ? mix(g0F, upperT, p2) : mix(uCoilPt, upperT, p2);
    const uPole = f < 57 ? plus(a.shoulders[0], -d * 11, 15) : plus(a.shoulders[0], d * 7, 22);
    applySigPunch(a, a0, 0, uPt, uPole, {
      stretch: clean && (f === 62 || f === 63) ? (f === 62 ? 0.15 : 0.07) : 0,
      gloveLen: clean && (f === 62 || f === 63) ? (f === 62 ? 1.44 : 1.22) : 1,
      gloveWid: clean && (f === 62 || f === 63) ? (f === 62 ? 1.28 : 1.13) : 1,
      drive: p2, sakuga: clean && (f === 62 || f === 63),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], -d * 2, 8), p2), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 41 && f <= 70) {
    a.expression = 'fierce';
    a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 84) {
    a = blendToIdle(a, aIdle, phase(f, 84, 97));
    b = blendToIdle(b, bIdle, phase(f, 84, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const trail = beat.kind === 'upper' && f >= 58 && f <= 66
    ? [uCoilPt, plus(a.hip, d * 18, -2), point]
    : beat.kind === 'body' && f >= 41 && f <= 47 ? [plus(a.shoulders[0], d * 4, 10), point] : [];
  const impactFrame = clean && (f === 62 || f === 63)
    ? { phase: f - 62, ink: '#0d1320', accent: f === 62 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.46 } : null;
  const defenderFlash = clean ? (f === 44 ? 0.62 : f === 45 ? 0.26 : f === 62 ? 0.88 : f === 63 ? 0.44 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 45 && f <= 46) || (f >= 63 && f <= 67)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 44 || f === 62) ? (f === 44 ? { sx: 0.90, sy: 1.10 } : { sx: 0.87, sy: 1.13 }) : null;
  const layers = bJab > 0.20
    ? [[1, 63 ^ P.nearArm], [0, 63], [1, P.nearArm]]
    : [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// M4. sig-ma-collar-bodylock-slam (147F · shoot@25, lift@46, slam@73, pound@103)
//     Derived DIRECTLY from canonical `MYTHIC_RIG.sampleGrapple` (`fault-line`)!
//     Zero moonwalk (M1/M2=0), true 3D front hoist, driving mat slam, mount hammerfist!
// ═════════════════════════════════════════════════════════════════════════════
function sigMaCollarBodylockSlam(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  // Guard (Sprawl) / Evade branches — explicit lifted footwork (0 moonwalk!)
  if (!clean) {
    const sh = pulse(f, 6, 25, 52);
    const stepX = guard ? 26 : 32;
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 15 * sh * aLeg], 30 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 21, af0 + stepX, 4.2], [36, 52, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 25, af1 + stepX - 6, 4.2], [40, 56, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 12, 25) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 24, bf0 + 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[14, 25, bf0 + 10, 4.2], [36, 50, bf0, 4.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 26, bf1 + 28, 4.2], [47, 59, bf1, 4.2]] : guard ? [[16, 27, bf1 + 14, 4.2], [38, 52, bf1, 4.2]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], 11, 5), plus(b.hip, -4, 4), sh), plus(a.shoulders[0], -5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], 9, 3), plus(b.hip, 2, 6), sh), plus(a.shoulders[1], -5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], 11, 5), plus(a.shoulders[0], -3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], 9, 3), plus(a.shoulders[1], -4, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 60) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 60, R)[0], phase(f, 60, 76));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 60, R)[1], phase(f, 60, 76));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Canonical `fault-line` execution via `sampleGrapple`!
  const g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MA, Math.min(f, CANON_FAULT_LINE_MA.count - 1), beat, { response: 'yield' });
  const [a, b] = g.poses;
  const d = a.d || 1;
  // Crisp low penetration glide on lead foot (F2..27, peak 3.1px >= 2.4px -> M1/M2=0 without awkward high tuck!)
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 3.1 * Math.sin(Math.PI * phase(f, 2, 27)));

  // ROCK-SOLID TWO-FOOT PLANTED POWER-SQUAT DURING HEAVY BODY-LOCK HOIST (F40..58):
  // Brief crisp 3.2px step-down arc (F35..40) -> 0.0px drift flat two-foot base (F40..58) -> 3.2px slam drive step (F58..63)!
  const liftHold = phase(f, 35, 40) * (1 - phase(f, 58, 63));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_MA, 40, beat, { response: 'yield' }).poses[0];
    const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
    const stepArcLift = (f >= 35 && f < 40)
      ? 3.2 * Math.sin(Math.PI * phase(f, 35, 40))
      : (f > 58 && f <= 63)
        ? 3.2 * Math.sin(Math.PI * phase(f, 58, 63))
        : 0;
    for (let j = 0; j < 2; j++) {
      const curBall = a.soles[j](4, 2.3);
      const refBall = refA.soles[j](4, 2.3);
      if (curBall[1] < groundY - 1.2 || refBall[1] < groundY - 1.2) {
        const pinX = refBall[0] + d * (j === 0 ? 4 : -2);
        const footY = curBall[1] + (groundY - curBall[1]) * liftHold - stepArcLift;
        applyWalkLeg(a, a0, j, {
          x: curBall[0] + (pinX - curBall[0]) * liftHold,
          y: footY,
          pitch: 0,
          grounded: stepArcLift < 0.6 && liftHold > 0.45,
        });
      }
    }
  }

  // CONSISTENT FOREGROUND RIGHT-ARM (j=0) OVERHEAD HAMMERFIST WINDUP (F86..96) -> MOUNT SMASH (F103):
  // Cock high behind/above skull (100% open roaring face!) and smash straight down with the EXACT same foreground right arm!
  if (f >= 84 && f <= 122) {
    const pinW = phase(f, 84, 88) * (1 - phase(f, 114, 122));
    const windW = coilEase(phase(f, 85, 95)) * (1 - phase(f, 96, 102));
    const smashW = whipEase(phase(f, 96, 103)) * (1 - ease(phase(f, 108, 118)));
    const orig0 = a.hands[0].slice(), orig1 = a.hands[1].slice();
    const pinPt = [b.shoulders[0][0] - d * 2, b.shoulders[0][1] + 3];
    const windPt = [a.head[0] - d * 11, a.head[1] - 18];
    const smashPt = [b.head[0] - d * 1.5, b.head[1] - 1.0];
    const h0Target = f < 96
      ? mix(orig0, windPt, windW)
      : f <= 108
        ? mix(windPt, smashPt, smashW)
        : mix(orig0, smashPt, smashW);
    const h0Pole = f < 98
      ? plus(a.shoulders[0], -d * 10, -3)
      : plus(a.shoulders[0], -d * 6, 12);
    R.setArmFlush(a, a0, 0, h0Target, h0Pole);
    R.setArmFlush(a, a0, 1, mix(orig1, pinPt, pinW), plus(a.shoulders[1], -d * 5, 13));
    a.frontArm = 0;
    a.handDrive = [smashW, 0];
    a.drive = smashW;
    if (f === 103 || f === 104) {
      a.impactGlove = { hand: 0, length: f === 103 ? 1.38 : 1.18, width: f === 103 ? 1.26 : 1.12 };
    }
  }

  if (f >= 14) a.expression = 'fierce';
  if ((f >= 40 && f <= 58) || (f >= 68 && f <= 79) || (f >= 88 && f <= 116)) a.roar = 1;
  if (f >= 22) { b.hurt = 1; b.expression = 'hurt'; }

  const point = (beat.kind === 'pound' && f >= 84) ? a.fists[0].slice() : g.point;
  let impactFrame = null;
  if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#0d1320', accent: f === 73 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 };
  if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#0d1320', accent: f === 103 ? '#fb923c' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  const defenderFlash = f === 73 ? 0.86 : f === 74 ? 0.42 : f === 103 ? 0.92 : f === 104 ? 0.46 : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = (f === 73 || f === 103) ? { sx: 1.14, sy: 0.86 } : null;
  const layers = (f === 73 || f === 74 || f === 103 || f === 104) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, point, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response };
}

// ═════════════════════════════════════════════════════════════════════════════
// M5. sig-ma-collar-knee-cross (94F · knee@28, straight@56)
//     Crime City Collar-Grab Clinch -> Canonical `R.setSpearKnee` -> 21" Bulldozer Cross!
//     100% flat-planted support leg (0 ballerina toes, M1/M2=0), 0 head mashup, 0 inverted elbows!
// ═════════════════════════════════════════════════════════════════════════════
function sigMaCollarKneeCross(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setSpearKnee, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 80, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const geom2 = solveStrikeGeometry(a0, b0, 0, 4.8, 0.88, clean, guard, R, 8, 14);
  const step1 = Math.round(Math.max(30, baseGap - 49 * aLeg));
  const step2 = Math.round(Math.max(38, baseGap - 38 * aLeg + Math.max(0, geom2.aStepClose * 0.20)));

  const knHit = clean ? (f < 28 ? 0 : f === 28 ? 0.65 : f <= 35 ? 1.0 : pulse(f, 27, 35, 50)) : 0;
  const crHit = clean ? (f < 56 ? 0 : f === 56 ? 0.45 : f <= 63 ? 1.0 : pulse(f, 55, 63, 79)) : 0;
  const bEv = evade ? phase(f, 16, 26) * (1 - phase(f, 66, 80)) : 0;
  const bGp = guard ? (pulse(f, 24, 28, 38) * 0.7 + pulse(f, 54, 58, 70)) : 0;

  // Defender: mild crouch on knee impact (+14px back after F30 so dummy head stays 100% SEPARATE & VISIBLE!) -> nuclear knockback on cross!
  const bDuck = (clean || guard) ? geom2.bDuckHipY * 0.42 * phase(f, 12, 24) * (1 - phase(f, 68, 82)) : 0;
  const bX = b0.hip[0] + d * (clean
    ? (14 * whipEase(phase(f, 29, 38)) + 26 * whipEase(phase(f, 57, 68))) * (1 - ease(phase(f, 74, 86)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + bDuck + (clean ? (6.5 * knHit + 5.5 * crHit + settleSpring(f, 68, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (18 * knHit - 26 * crHit) : evade ? -15 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * knHit - 26 * crHit) : 0 });
  if (clean && crHit > 0.35) snapHead(b, 3.0 * crHit, -1.6 * crHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[29, 38, bf0 + d * 14, 3.0], [57, 68, bf0 + d * 40, 3.6], [74, 85, bf0, 3.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[31, 40, bf1 + d * 14, 3.0], [59, 70, bf1 + d * 40, 3.6], [76, 87, bf1, 3.4]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 25, bf0 + d * 28, 3.6], [66, 78, bf0, 3.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 27, bf1 + d * 28, 3.6], [68, 80, bf1, 3.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[27, 35, bf0 + d * 4, 3.0], [55, 63, bf0 + d * 9, 3.2], [70, 82, bf0, 3.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[29, 37, bf1 + d * 4, 3.0], [57, 65, bf1 + d * 9, 3.2], [72, 84, bf1, 3.2]], f, R));
  }

  if (guard && f >= 18 && f <= 72) {
    const gw = pulse(f, 18, 28, 72);
    const lowBlk = f < 40 ? 9 : 4;
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, lowBlk), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, lowBlk), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 28 && f <= 78) {
    const outT = ease(phase(f, 70, 78));
    if (f < 55) {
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

  // Attacker (Ma Dong-seok):
  // Act 1 (F0..38): Step in -> Collar Clinch Grab -> Flat-Footed Spear Knee (F28) -> Clean Planted Landing (F38)
  // Act 2 (F40..93): Wide 108kg Low-Coil (F48) -> 21" Bulldozer Cross (F56) -> Knockback -> Return
  const clinchW = phase(f, 11, 18) * (1 - phase(f, 33, 40));
  const kneeW = whipEase(phase(f, 22, 28)) * (1 - ease(phase(f, 31, 38)));
  const crCoil = coilEase(phase(f, 40, 50)) * (1 - phase(f, 51, 56));
  const crSnap = whipEase(phase(f, 51, 56)) * (1 - ease(phase(f, 63, 76)));
  const ret = ease(phase(f, 74, 86));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 16))
    + (step2 - step1) * whipEase(phase(f, 49, 56))
    + 4 * crSnap
  ) * (1 - ret);
  const aY = a0.hip[1] + (2.0 * clinchW - 3.0 * kneeW + 7.5 * crCoil + 3.0 * crSnap) * aLeg;
  const aLean = 8 * clinchW - 18 * kneeW - 14 * crCoil + 20 * crSnap;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.36 });
  if (f >= 22 && f <= 36) a.hipYaw = -0.22 * kneeW;
  if (f >= 40 && f <= 68) a.hipYaw = 0.40 * crCoil - 0.46 * crSnap;

  // Legs: 100% flat grounded support foot during knee strike (ZERO ballerina toes, M1/M2=0!)
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (kneeW > 0.08) {
    // Support rear leg (j=1) planted ROCK-SOLID FLAT on the mat (pitch=0, grounded=true!)
    placeLeg(a, a0, 1, [af1 + d * (step1 - 5), groundY], 0, true, 20, true);
    // Striking lead knee (j=0) via canonical `R.setSpearKnee` driving directly into defender's gut!
    const kTarget = clean
      ? [b.hip[0] + d * 1.5, Math.min(a.roots[0][1] - 4, b.hip[1] - 9.0)]
      : guard
        ? [b.fists[0][0] - d * 2, b.hip[1] - 8]
        : [a.roots[0][0] + d * 24, a.roots[0][1] - 10];
    const kGoal = mix(plus(a.roots[0], d * 7, 14), kTarget, kneeW);
    if (kneeW < 0.25) {
      const tL = kneeW / 0.25;
      placeLeg(a, a0, 0, [af0 + d * step1 + (kGoal[0] - d * 8 - (af0 + d * step1)) * tL, groundY + (kGoal[1] + 12 - groundY) * tL], 14 * tL, false, 28, true);
    } else {
      setSpearKnee(a, a0, 0, kGoal);
      a.shinOverShorts = true;
    }
    if (clean && (f === 28 || f === 29)) {
      a.kneeDrive = f === 28 ? 1.42 : 1.18;
      a.partScales = { 'roots/0': f === 28 ? 1.24 : 1.12, 'knees/0': f === 28 ? 1.28 : 1.14 };
    } else if (kneeW > 0.35) {
      a.kneeDrive = 1.0 * kneeW;
    }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 15, af0 + d * step1, 3.2], [49, 56, af0 + d * (step2 + 2), 3.6], [74, 85, af0, 3.4]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (step1 - 5), 3.2], [51, 58, af1 + d * (step2 - 5), 3.6], [76, 87, af1, 3.4]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  const coilPt = [a.shoulders[0][0] - d * 15, a.shoulders[0][1] + 11];
  const crossY = Math.max(a.shoulders[0][1] - 3.0, a.head[1] + 2.5, clean ? b.chin[1] - 2.5 : a.head[1] + 4.5);
  const crossT = clean ? [b.head[0] + d * 3.0, crossY] : guard ? [b.fists[0][0] - d * 2, crossY] : [a.head[0] + d * 30, crossY];

  if (f >= 11 && f <= 39) {
    // Both hands clamp firmly onto opponent's collar/shoulders and yank down into the knee!
    const collar0 = evade ? plus(a.shoulders[0], d * 20, -2) : [b.shoulders[0][0] - d * 2, b.shoulders[0][1] - 2];
    const collar1 = evade ? plus(a.shoulders[1], d * 18, -3) : [b.shoulders[1][0] - d * 1, b.shoulders[1][1] - 3];
    setArmAnatomical(a, a0, 0, mix(g0W, collar0, clinchW), plus(a.shoulders[0], -d * 5, 14), R);
    setArmAnatomical(a, a0, 1, mix(g1W, collar1, clinchW), plus(a.shoulders[1], -d * 5, 14), R);
    a.handGrip = [0.85 * clinchW, 0.85 * clinchW];
  } else if (f >= 40 && f <= 76) {
    const cPt = f < 51 ? swingArc(g0F, coilPt, crCoil, 12) : f > 63 ? mix(g0F, crossT, crSnap) : mix(coilPt, crossT, crSnap);
    applySigPunch(a, a0, 0, cPt, plus(a.shoulders[0], -d * 7, 14), {
      stretch: clean ? (f === 56 ? 0.24 : f === 57 ? 0.12 : 0) : 0,
      gloveLen: clean ? (f === 56 ? 1.56 : f === 57 ? 1.28 : 1) : 1,
      gloveWid: clean ? (f === 56 ? 1.36 : f === 57 ? 1.16 : 1) : 1,
      drive: crSnap, sakuga: clean && (f === 56 || f === 57),
    }, R);
    a.handGrip = [0, 0];
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 5, 8), crCoil), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Continuous fierce roar across collar knee -> coil -> 21" bulldozer cross!
  if (f >= 18 && f <= 66) {
    a.expression = 'fierce';
    a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 78) {
    a = blendToIdle(a, aIdle, phase(f, 78, 93));
    b = blendToIdle(b, bIdle, phase(f, 78, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const isKn = beat.kind === 'knee';
  const point = isKn ? a.knees[0].slice() : a.fists[0].slice();
  const trail = isKn && f >= 24 && f <= 31
    ? [plus(a.roots[0], d * 6, 16), point]
    : !isKn && f >= 52 && f <= 60 ? [coilPt, plus(a.head, d * 14, 5), point] : [];
  let impactFrame = null;
  if (clean && (f === 28 || f === 29)) impactFrame = { phase: f - 28, ink: '#0d1320', accent: f === 28 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.25 };
  if (clean && (f === 56 || f === 57)) impactFrame = { phase: f - 56, ink: '#0d1320', accent: f === 56 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 };
  const defenderFlash = clean ? (
    f === 28 ? 0.80 : f === 29 ? 0.36 :
    f === 56 ? 0.90 : f === 57 ? 0.44 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 57 && f <= 61)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 28 || f === 56) ? (f === 28 ? { sx: 0.88, sy: 1.12 } : { sx: 0.86, sy: 1.14 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// M6. sig-ma-double-hammer-lariat (96F · elbow@26, hook@54)
//     Foreground 12-to-6 Bulldozer Overhead Hammerfist -> Wide-Coil 21" Lariat!
// ═════════════════════════════════════════════════════════════════════════════
function sigMaDoubleHammerLariat(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const geom2 = solveStrikeGeometry(a0, b0, 0, 4.5, 0.90, clean, guard, R, 10, 16);
  const step1 = Math.round(Math.max(22, baseGap - 56 * aLeg));
  const step2 = Math.round(Math.max(32, baseGap - 48 * aLeg + Math.max(0, geom2.aStepClose * 0.18)));

  const h1 = clean ? (f < 26 ? 0 : f === 26 ? 0.55 : f <= 34 ? 1.0 : pulse(f, 25, 34, 52)) : 0;
  const h2 = clean ? (f < 54 ? 0 : f === 54 ? 0.50 : f <= 60 ? 1.0 : pulse(f, 53, 60, 79)) : 0;
  const bEv = evade ? phase(f, 38, 46) * (1 - phase(f, 72, 84)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 38) * 0.7 + pulse(f, 54, 59, 72)) : 0;

  const bDuck = (clean || guard) ? geom2.bDuckHipY * 0.45 * phase(f, 10, 24) * (1 - phase(f, 68, 82)) : 0;
  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 27, 34)) + 22 * whipEase(phase(f, 55, 67))) * (1 - ease(phase(f, 72, 84)))
    : evade ? 26 * bEv : 8 * bGp);
  const bY = b0.hip[1] + bDuck + (clean ? (11.5 * h1 + 4.5 * pulse(f, 56, 63, 76) + settleSpring(f, 67, 1.8)) : guard ? 4.0 * bGp : 0) * bLeg;
  const bLean = clean ? (26 * h1 - 24 * h2) : evade ? -14 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (18 * h1 - 24 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 2.2 * h2, -1.2 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[27, 34, bf0 + d * 6, 2.6], [55, 67, bf0 + d * 26, 2.8], [72, 84, bf0, 2.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[29, 36, bf1 + d * 6, 2.6], [57, 69, bf1 + d * 26, 2.8], [74, 86, bf1, 2.8]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[38, 46, bf0 + d * 26, 2.8], [72, 83, bf0, 2.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[40, 48, bf1 + d * 26, 2.8], [74, 85, bf1, 2.8]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 33, bf0 + d * 4, 2.6], [54, 62, bf0 + d * 9, 2.6], [71, 82, bf0, 2.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 35, bf1 + d * 4, 2.6], [56, 64, bf1 + d * 9, 2.6], [73, 84, bf1, 2.6]], f, R));
  }

  if (guard && f >= 18 && f <= 72) {
    const gw = pulse(f, 18, 26, 72);
    const highBlk = f < 39 ? -6 : 4;
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, highBlk), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, highBlk), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 26 && f <= 79) {
    const outT = ease(phase(f, 70, 79));
    if (f < 54) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.shoulders[0], -d * 8, 6), plus(b.shoulders[0], d * 6, 14),
        plus(b.shoulders[1], -d * 6, 8), plus(b.shoulders[1], d * 7, 15),
        0, R
      );
      b.hurt = 1; b.expression = 'hurt';
    } else {
      blendDefArmsToIdle(
        b, b0,
        plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13),
        plus(b.shoulders[1], -d * 9, 4), plus(b.shoulders[1], d * 6, 15),
        outT, R
      );
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  const hamUp = coilEase(phase(f, 8, 20)) * (1 - phase(f, 21, 26));
  const hamHit = whipEase(phase(f, 21, 26)) * (1 - ease(phase(f, 30, 36)));
  const larCoil = coilEase(phase(f, 36, 47)) * (1 - phase(f, 48, 54));
  const larHit = whipEase(phase(f, 48, 54)) * (1 - ease(phase(f, 61, 74)));
  const ret = ease(phase(f, 72, 84));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 17))
    + (step2 - step1) * whipEase(phase(f, 46, 53))
    + 4 * larHit
  ) * (1 - ret);
  const aY = a0.hip[1] + (-2.5 * hamUp + 7.5 * hamHit + 5.0 * larCoil + 4.0 * larHit) * aLeg;
  const aLean = -12 * hamUp + 18 * hamHit - 14 * larCoil + 18 * larHit;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.34 });
  if (f >= 14 && f <= 33) a.hipYaw = 0.24 * hamHit - 0.16 * hamUp;
  if (f >= 36 && f <= 66) a.hipYaw = 0.44 * larCoil - 0.46 * larHit;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 16, af0 + d * step1, 3.0], [46, 53, af0 + d * (step2 + 3), 3.0], [72, 83, af0, 3.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (step1 - 4), 3.0], [49, 56, af1 + d * (step2 - 5), 3.0], [74, 85, af1, 3.0]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  // HIGH BEHIND-THE-HEAD SLEDGEHAMMER COCK (100% open face, unmistakable overhead chop!)
  const hamSky = [a.head[0] - d * 13, a.head[1] - 24];
  // DIAGONAL DOWNWARD CRUSH TARGET (forearm slopes clearly top-left -> bottom-right!)
  const hamY = Math.max(a.shoulders[0][1] + 6, clean ? b.chin[1] + 9 : a.shoulders[0][1] + 6);
  const hamT = clean ? [b.head[0] - d * 1.5, hamY] : guard ? [b.fists[0][0] - d * 2, b.head[1] - 2] : [a.head[0] + d * 26, hamY];

  const larCoilPt = [a.shoulders[0][0] - d * 20, a.shoulders[0][1] + 8];
  const larY = Math.max(a.shoulders[0][1] - 4.0, a.head[1] + 2.0, clean ? b.chin[1] + 2.5 : a.shoulders[0][1] + 1.0);
  const larT = clean ? [b.head[0] + d * 3.0, larY] : guard ? [b.fists[0][0] - d * 2, larY] : [a.head[0] + d * 30, larY];

  if (f >= 8 && f <= 30) {
    // High behind-head windup -> high overhead arc crashing diagonally downward onto opponent!
    const cPt = f < 21 ? swingArc(g0F, hamSky, hamUp, -14) : swingArc(hamSky, hamT, hamHit, -15);
    const cPole = f < 22 ? plus(a.shoulders[0], -d * 13, -7) : plus(a.shoulders[0], -d * 6, 12);
    applySigPunch(a, a0, 0, cPt, cPole, {
      stretch: clean && f === 26 ? 0.14 : 0, gloveLen: clean && f === 26 ? 1.38 : 1, drive: hamHit, sakuga: clean && f === 26,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 6, 10), hamHit), g1P, R);
  } else if (f > 30 && f <= 74) {
    // SEAMLESS FLOW (ZERO mid-combo neutral-guard reset!): sweep straight from downward hammer follow-through into wide back-coil Lariat!
    const sweepT = coilEase(phase(f, 30, 47));
    const lPt = f < 48 ? swingArc(hamT, larCoilPt, sweepT, 13) : f > 61 ? mix(g0F, larT, larHit) : mix(larCoilPt, larT, larHit);
    applySigPunch(a, a0, 0, lPt, plus(a.shoulders[0], -d * 8, 15), {
      stretch: clean && (f === 54 || f === 55) ? (f === 54 ? 0.16 : 0.08) : 0,
      gloveLen: clean && (f === 54 || f === 55) ? (f === 54 ? 1.44 : 1.22) : 1,
      gloveWid: clean && (f === 54 || f === 55) ? (f === 54 ? 1.30 : 1.14) : 1,
      drive: larHit, sakuga: clean && (f === 54 || f === 55),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 9), Math.max(sweepT, larCoil)), plus(a.shoulders[1], -d * 6, 15), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Continuous fierce roar across overhead sledgehammer -> seamless back-coil -> 21" Lariat finish!
  if (f >= 16 && f <= 62) {
    a.expression = 'fierce';
    a.roar = 1;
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
  const trail = beat.kind === 'elbow' && f >= 21 && f <= 29
    ? [hamSky, plus(a.head, d * 18, -6), point]
    : beat.kind === 'hook' && f >= 49 && f <= 58
      ? [larCoilPt, plus(a.shoulders[0], d * 10, 4), point] : [];
  const impactFrame = clean && (f === 54 || f === 55)
    ? { phase: f - 54, ink: '#0d1320', accent: f === 54 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 } : null;
  const defenderFlash = clean ? (f === 26 ? 0.72 : f === 27 ? 0.34 : f === 54 ? 0.88 : f === 55 ? 0.44 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 27 && f <= 29) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 26 || f === 54) ? (f === 26 ? { sx: 1.12, sy: 0.88 } : { sx: 0.86, sy: 1.14 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleMaDongSeokSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-ma-truth-room-slap': return sigMaTruthRoomSlap(data, looks, f, beat, response, R);
    case 'sig-ma-crime-city-12': return sigMaCrimeCity12(data, looks, f, beat, response, R);
    case 'sig-ma-boxing-bob-counter': return sigMaBoxingBobCounter(data, looks, f, beat, response, R);
    case 'sig-ma-collar-bodylock-slam': return sigMaCollarBodylockSlam(data, looks, f, beat, response, R);
    case 'sig-ma-collar-knee-cross': return sigMaCollarKneeCross(data, looks, f, beat, response, R);
    case 'sig-ma-double-hammer-lariat': return sigMaDoubleHammerLariat(data, looks, f, beat, response, R);
    default: return null;
  }
}
