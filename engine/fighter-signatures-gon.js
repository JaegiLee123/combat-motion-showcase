// fighter-signatures-gon.js — Adult Gon Freecss ("곤육맨" · HxH Ep. 131 · 192cm · 98kg) Bespoke 7-Signature Suite
// Engineered strictly under AI_VS_ANIMATION_PASS_PROTOCOL (v2026.12.05) — DERIVE_DONT_INVENT:
//   G0. sig-gon-vow-awakening      (112F) : "제약과 서약" Awakening — Grief Crouch -> Explosive Sky-Piercing Wavy Hair Surge -> Bandai/Ichiban Kuji Dead-Eye Stance!
//   G1. sig-gon-pitou-blitz-kick   (96F)  : Ep. 131 Opening Instant Blitz Gut Kick — Zero-Telegraph Dash -> Ko-Charged Front Kick Sending Opponent Flying!
//   G2. sig-gon-jajanken-rock      (108F) : "처음은 주먹! 가위 바위 묵!!" — Iconic Waist-Coil Jajanken Rock Stance (Left Palm Guide + Right Fist Charge) -> Cataclysmic Straight!
//   G3. sig-gon-jajanken-scissors  (98F)  : Jajanken: Scissors (치) — Compact Chamber -> 2-Hit Rising & Cleaving Open-Blade Nen Slashes!
//   G4. sig-gon-jajanken-paper     (100F) : Jajanken: Paper (빠) — Point-Blank Open-Palm Nen Shockwave Blast -> Blitz Dash -> Follow-Up Jajanken Uppercut!
//   G5. sig-gon-pitou-ground-pound (147F) : Ep. 131 Relentless Face-Crush Ground Pound — Canonical `sampleGrapple` (`fault-line`) Slam -> Overhead Nen Finisher!
//   G6. sig-gon-final-jajanken     (110F) : "이걸로 끝이다" — Tear-Streaked Climax Gut Check -> Full-Body Coil -> Final Obliterating Jajanken Rock!
//   Standards:
//     - Continuous living sky-piercing undulating hair physics (`hairWavePhase`, `hairWhip`, `gonHairLen`, `gonNenSurge`) on EVERY frame!
//     - Zero inverted/backward-bent elbows (`enforcePairElbows`) across all 7 skills
//     - Zero moonwalk (M1/M2 = 0 via `dashFoot`, `applyFlatStepLeg`, `addCleanStepLift`, canonical `sampleGrapple`)
//     - Full 4-Tier Local Game Juice: 2F pure-white hit-flash, directional squash, hitstop micro-jitter, gold-emerald-obsidian Nen impact frames

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, settleSpring, idleDefGuard,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Canonical make-weight wrestling spec fed directly into `sampleGrapple` (ZERO moonwalk, ZERO mat float bugs!)
const CANON_FAULT_LINE = {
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

// Anatomical Elbow Polarity Guard (Zero backward-bent/inverted elbows across all poses!)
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

function setAthleticFootG(p, j, knee, foot, deltaDeg = -8) {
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

// Adult Gon's eerie lowered clenched-fist predator guard (Bandai/Ichiban Kuji Ep. 131 canon!)
function gonPredatorArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 1.6, 25.5),
    g0P: plus(a.shoulders[0], -d * 5.2, 14.5),
    g1W: plus(a.shoulders[1], d * 9.5, 25.0),
    g1P: plus(a.shoulders[1], d * 2.5, 14.2),
  };
}

// Helper to drive continuous living wavy hair physics on every frame of Adult Gon's moves
function setGonHair(a, f, { len = 1.12, surge = 0.36, whip = 0, speed = 0.24 } = {}) {
  a.gonHairLen = len;
  a.gonNenSurge = surge;
  a.hairWhip = whip;
  a.hairWavePhase = f * speed;
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (7 Bespoke Adult Gon Freecss Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const GON_SIGNATURE_DEFS = [
  {
    id: 'sig-gon-vow-awakening',
    ownerId: 'gon',
    ownerKo: '곤육맨',
    ko: '[곤육맨] 제약과 서약 · 천장 돌파 웨이브 초장발 각성!!',
    tier: 6,
    count: 112,
    description: '헌터×헌터 131화 명장면 & 반다이 43cm/이치방쿠지 1m 피규어 완전 재현! 절망 속에 고개를 숙였다가 "더는 상관없어... 전부를" 제약과 서약을 발동해 화면 천장을 뚫는 웨이브 초장발을 폭발 신장시키고, 텅 빈 죽은 흑안의 직립 위압 포즈로 상대를 압도한다.',
    beats: [b('feint', 38, 4, 0, 6)],
    poses: [
      [0, '절망 압축 · 고개 숙임'],
      [20, '제약과 서약 발동!'],
      [38, '★천장 돌파 초장발 폭발 신장!!'],
      [54, '★반다이 1m 피규어 직립 위압 (정면 죽은 흑안)'],
      [78, '웨이브 머릿결 일렁임'],
      [95, '상대 회복·대치'],
      [111, '곤육맨 스탠스 복귀'],
    ],
    afterimage: { windows: [[32, 44]], trails: [[3, '#052e16', .26], [1, '#10b981', .42], [1, '#fef08a', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-gon-pitou-blitz-kick',
    ownerId: 'gon',
    ownerKo: '곤육맨',
    ko: '[곤육맨] 131화 개막 초고속 명치 킥!!',
    tier: 6,
    count: 96,
    description: '네페르피트가 눈치채기도 전에 시야 앞에서 사라졌다 나타나 명치를 꿰뚫어 하늘로 날려버린 131화 개막 초고속 Ko(硬) 직선 킥. 폭발적 전진과 급제동에 맞춰 화면 밖 초장발이 채찍처럼 뒤로 휘어졌다 앞쪽으로 휩쓸린다.',
    beats: [b('front', 26, 4, 0, 6)],
    poses: [
      [0, '무표정 대치'],
      [14, '★순간 가속 블리츠 스텝!'],
      [26, '★필살 · 131화 개막 명치 킥!!'],
      [42, '상대 공중 격추·추락'],
      [72, '착지·회수'],
      [95, '곤육맨 스탠스 복귀'],
    ],
    afterimage: { windows: [[15, 31]], trails: [[3, '#052e16', .26], [1, '#34d399', .44], [1, '#fef08a', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-gon-jajanken-rock',
    ownerId: 'gon',
    ownerKo: '곤육맨',
    ko: '[곤육맨] 자쟌켄: 묵 ("처음은 주먹! 가위 바위 묵!!")',
    tier: 6,
    count: 108,
    description: '낮은 기마자세로 오른주먹을 허리 뒤로 쫙 당기고 왼손 손바닥으로 받쳐 황금·흑염 오라구를 극한 압축한 뒤("처음은 주먹! 가위 바위..."), 대지를 가르는 131화 최강 일격 "묵!!"을 꽂아 넣는다.',
    beats: [b('feint', 24, 2, 0, 2), b('straight', 50, 4, 0, 8)],
    poses: [
      [0, '곤육맨 대치'],
      [16, '기마자세 · 허리 장전'],
      [28, '★"처음은 주먹! 가위... 바위..." 넨 풀차지!'],
      [50, '★필살 · 자쟌켄: 묵!!'],
      [74, '초장발 잔진동·회수'],
      [107, '곤육맨 스탠스 복귀'],
    ],
    afterimage: { windows: [[44, 58]], trails: [[3, '#451a03', .28], [1, '#f59e0b', .46], [1, '#fef08a', .40]] },
    slamFrames: [50],
  },
  {
    id: 'sig-gon-jajanken-scissors',
    ownerId: 'gon',
    ownerKo: '곤육맨',
    ko: '[곤육맨] 자쟌켄: 가위(치) — 넨 블레이드 2연 참격!!',
    tier: 6,
    count: 98,
    description: '변화계 자쟌켄: 가위(치)! 오른손 검지·중지에 예리한 황금·녹염 넨 칼날을 펼쳐 아래에서 위로 올려 벤 뒤, 반대 궤적으로 머리 위에서 수직 대각선 2연 참격을 꽂는다.',
    beats: [b('hook', 28, 3, 0, 3), b('hook', 48, 4, 0, 6)],
    poses: [
      [0, '곤육맨 대치'],
      [18, '자쟌켄 가위 장전'],
      [28, '★1타 · 넨 블레이드 상향 참격!'],
      [40, '역회전 상단 장전'],
      [48, '★필살 · 2타 수직 절단 참격!!'],
      [97, '곤육맨 스탠스 복귀'],
    ],
    afterimage: { windows: [[24, 32], [44, 54]], trails: [[3, '#064e3b', .24], [1, '#34d399', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-gon-jajanken-paper',
    ownerId: 'gon',
    ownerKo: '곤육맨',
    ko: '[곤육맨] 자쟌켄: 보(빠) — 영거리 넨 충격파 → 추격 묵!!',
    tier: 6,
    count: 100,
    description: '방출계 자쟌켄: 보(빠)! 양손을 연 채 왼손바닥 영거리 넨 충격파로 상대 중심을 무너뜨린 직후, 충격파 연막을 뚫고 초고속 전진해 턱 밑으로 자쟌켄 묵 어퍼컷을 꽂아 넣는다.',
    beats: [b('body', 28, 3, 1, 3), b('upper', 52, 4, 0, 6)],
    poses: [
      [0, '곤육맨 대치'],
      [20, '장저 넨 응축'],
      [28, '★1타 · 자쟌켄 보(빠) 영거리 충격파!'],
      [42, '충격파 돌파 블리츠'],
      [52, '★필살 · 추격 자쟌켄 어퍼컷!!'],
      [99, '곤육맨 스탠스 복귀'],
    ],
    afterimage: { windows: [[24, 32], [48, 58]], trails: [[3, '#451a03', .26], [1, '#f59e0b', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-gon-pitou-ground-pound',
    ownerId: 'gon',
    ownerKo: '곤육맨',
    ko: '[곤육맨] 피트 안면 쇄파 — 131화 연속 지면 파운딩!!',
    tier: 6,
    count: 147,
    description: '정본 레슬링 슬램 물리(`sampleGrapple`) 파생! 상대를 지면에 내리꽂은 뒤 위에서 텅 빈 분노와 눈물로 넨을 실은 오른주먹을 수직으로 내려찍어 대지를 으깨는 131화 클라이맥스 파운딩.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 6)],
    poses: [
      [0, '곤육맨 대치'],
      [25, '초고속 레벨 진입'],
      [46, '괴력 리프트 제압'],
      [73, '★대지 붕괴 매트 슬램!!'],
      [95, '머리 위 넨 풀차지!'],
      [103, '★필살 · 131화 안면 쇄파 파운딩!!'],
      [146, '곤육맨 스탠스 복귀'],
    ],
    afterimage: { windows: [[68, 78], [98, 108]], trails: [[3, '#052e16', .26], [1, '#f59e0b', .44], [1, '#fef08a', .36]], both: true },
    slamFrames: [73, 103],
  },
  {
    id: 'sig-gon-final-jajanken',
    ownerId: 'gon',
    ownerKo: '곤육맨',
    ko: '[곤육맨] "이걸로 끝이다" — 최후의 각성 자쟌켄 피니시!!',
    tier: 6,
    count: 110,
    description: '눈물을 흘리며 모든 생명을 불태우는 131화 최후의 일격! 왼손 복부 체크로 상대의 숨통을 접은 뒤, 천장을 뚫는 초장발이 폭풍처럼 휘날리는 가운데 전신의 모든 넨을 담은 최후의 자쟌켄 묵으로 끝을 낸다.',
    beats: [b('body', 34, 3, 1, 3), b('straight', 62, 4, 0, 9)],
    poses: [
      [0, '눈물의 각성 대치'],
      [24, '흑염·황금 넨 폭주'],
      [34, '★1타 · 왼손 복부 쇄파 체크!'],
      [50, '★"이걸로 끝이다..." 최후의 풀코일!'],
      [62, '★필살 · 최후의 각성 자쟌켄 묵!!'],
      [88, '정적 · 초장발 잔파'],
      [109, '곤육맨 스탠스 복귀'],
    ],
    afterimage: { windows: [[30, 38], [56, 70]], trails: [[3, '#052e16', .28], [1, '#f59e0b', .48], [1, '#ffffff', .40]] },
    slamFrames: [62],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// G0. sig-gon-vow-awakening (112F) — #1 Viral Hook: Sky-Piercing Wavy Hair Surge!
// ═════════════════════════════════════════════════════════════════════════════
function sigGonVowAwakening(data, looks, f, beat, response, R) {
  const { restPair, rigBody, mix, phase, ease, plus, ensureShortsSafe, blendToIdle } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 98, R);

  // 1. Grief crouch compression (F0..24) -> Explosive upward Vow Awakening (F24..42) -> Bandai 1m Figure Hold (F42..86) -> Idle Settle
  const crouch = phase(f, 2, 16) * (1 - whipEase(phase(f, 24, 35)));
  const surgeIn = whipEase(phase(f, 26, 38));
  const surgePeak = surgeIn * (1 - ease(phase(f, 44, 56)));
  const figureHold = phase(f, 38, 48) * (1 - phase(f, 88, 102));

  const hipDy = (9.5 * crouch - 2.2 * surgePeak) * aLeg;
  const lean = 16.0 * crouch - 8.5 * surgePeak + 2.5 * figureHold;
  let a = rigBody(a0, [a0.hip[0] - d * 2.5 * crouch, a0.hip[1] + hipDy], lean, {
    headDelta: 14 * crouch - 12 * surgePeak + 5.5 * figureHold,
  });

  // Grounded wide vow plant (zero foot slide!)
  applyFlatStepLeg(a, a0, 0, dashFoot(a0.soles[0](4, 2.3)[0], [], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(a0.soles[1](4, 2.3)[0], [], f, R), R);

  // Brief front-turn eerie stare during Bandai figure hold (F56..72)!
  const frontGlance = phase(f, 52, 58) * (1 - phase(f, 70, 78));
  if (frontGlance > 0.05) {
    a.headTurn = -Math.PI * 0.45 * frontGlance;
  }

  // Arms: hunched tight fists in grief crouch -> clenched outward-down burst during roar -> iconic lowered Bandai figure fists!
  const { g0W, g0P, g1W, g1P } = gonPredatorArms(a, d, plus);
  const crouch0 = plus(a.shoulders[0], d * 5.0, 21.5);
  const crouch1 = plus(a.shoulders[1], d * 7.5, 21.0);
  const burst0 = plus(a.shoulders[0], -d * 9.5, 20.5);
  const burst1 = plus(a.shoulders[1], d * 15.5, 20.0);
  const w0 = f < 26 ? mix(g0W, crouch0, crouch) : f < 54 ? mix(g0W, burst0, surgePeak) : g0W;
  const w1 = f < 26 ? mix(g1W, crouch1, crouch) : f < 54 ? mix(g1W, burst1, surgePeak) : g1W;
  setArmAnatomical(a, a0, 0, w0, mix(g0P, plus(a.shoulders[0], -d * 9, 12), surgePeak), R);
  setArmAnatomical(a, a0, 1, w1, mix(g1P, plus(a.shoulders[1], d * 7, 13), surgePeak), R);
  a.handGrip = [0.0, 0.0];
  a.ribExpansion = 0.45 + 1.85 * surgePeak + 0.55 * figureHold;

  // Expression: shadowed dead eyes -> tear-streaked awakening roar (F31..46) -> eerie hollow stare!
  if (f >= 31 && f <= 46) {
    a.expression = 'fierce';
    a.roar = 1;
  } else {
    a.expression = 0;
  }

  // SKY-PIERCING WAVY HAIR EXPLOSION: starts crisp spiky Gon (0.0) in grief crouch -> rockets 0.0 -> 1.44 STRAIGHT OUT THE TOP OF THE SCREEN!!
  const hairGrowth = f < 21 ? 0.0 : 1.44 * whipEase(phase(f, 21, 38)) - 0.30 * ease(phase(f, 44, 62));
  const hairSurge = f < 21 ? 0.10 : 0.38 + 0.62 * surgePeak + 0.25 * figureHold;
  const hairSpd = f >= 23 && f <= 48 ? 0.44 : 0.26;
  setGonHair(a, f, {
    len: Math.max(0.0, hairGrowth),
    surge: hairSurge,
    whip: -0.28 * surgePeak + 0.12 * Math.sin(f * 0.18),
    speed: hairSpd,
  });

  // Opponent (`b`): reacts to colossal Nen pressure shockwave at F38, recoils cleanly, then recovers halfway at F92..106!
  const recoilDist = response === 'evade' ? 16 : response === 'guard' ? 10 : 13;
  const shock = phase(f, 38, 49) * (1 - phase(f, 88, 104));
  const bX = b0.hip[0] + d * recoilDist * shock;
  const bY = b0.hip[1] + 2.5 * shock;
  const bLean = -8.5 * shock;
  let b = rigBody(b0, [bX, bY], bLean);
  const bStep1 = dashFoot(bf1, [[38, 47, bf1 + d * recoilDist, 3.6], [96, 105, bf1, 3.8]], f, R);
  const bStep0 = dashFoot(bf0, [[43, 52, bf0 + d * recoilDist, 3.8], [90, 99, bf0, 4.0]], f, R);
  applyFlatStepLeg(b, b0, 1, bStep1, R);
  applyFlatStepLeg(b, b0, 0, bStep0, R);

  if (f < 38) {
    b = bIdle;
    b.expression = 0;
  } else if (shock > 0.04) {
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 10, -2), plus(b.shoulders[0], d * 6, 13),
      plus(b.head, -d * 13, -3), plus(b.shoulders[1], d * 5, 14),
      1 - shock, R
    );
    b.expression = shock > 0.35 ? 'fierce' : 0;
  } else {
    idleDefGuard(b, b0, R);
  }

  if (f >= 103) {
    const bt = phase(f, 103, 111);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    const endLen = aIdle.gonHairLen ?? 1.10;
    setGonHair(a, f, { len: 1.14 + (endLen - 1.14) * bt, surge: 0.36, speed: 0.25 });
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = [a.head[0], a.head[1] - 18];
  const impactFrame = (f === 38 || f === 39)
    ? { phase: f - 38, ink: '#04120a', accent: f === 38 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
  const hitstopJitter = (f >= 38 && f <= 42) ? (f % 2 ? 1.5 : -1.3) : 0;
  return {
    poses: [a, b], point, trail: [], impactFrame, hitstopJitter,
    defenderSquash: null, defenderFlash: 0, defenderFlashColor: '#ffffff',
    response, order: [1, 0], layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// G1. sig-gon-pitou-blitz-kick (96F · front@26 h6) — Ep. 131 Opening Gut Kick!
// ═════════════════════════════════════════════════════════════════════════════
function sigGonPitouBlitzKick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const blitzDist = Math.round(Math.max(24, baseGap - 52 * aLeg));

  // Defender: folded violently by Ko-charged gut kick and blasted backward!
  const hitW = clean ? (f < 26 ? 0 : f <= 34 ? 1.0 : pulse(f, 25, 34, 64)) : 0;
  const flyBack = clean ? whipEase(phase(f, 27, 45)) * (1 - ease(phase(f, 66, 82))) : 0;
  const bEv = evade ? phase(f, 18, 26) * (1 - phase(f, 58, 74)) : 0;
  const bGp = guard ? pulse(f, 24, 28, 42) : 0;

  const bX = b0.hip[0] + d * (clean ? 32 * flyBack : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (12.5 * hitW - 7.5 * Math.sin(Math.PI * phase(f, 27, 44))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? 34 * hitW : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? 18 * hitW : 0 });
  if (clean && hitW > 0.4) snapHead(b, 2.2 * hitW, 3.2 * hitW);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[27, 44, bf0 + d * 32, 6.5], [66, 81, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[29, 46, bf1 + d * 32, 5.5], [68, 83, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[18, 26, bf0 + d * 28, 4.2], [58, 72, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[20, 28, bf1 + d * 28, 4.2], [60, 74, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[24, 33, bf0 + d * 8, 3.8], [52, 66, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[26, 35, bf1 + d * 8, 3.8], [54, 68, bf1, 3.8]], f, R), R);
  }

  if (guard && f >= 18 && f <= 44) {
    const gw = pulse(f, 18, 26, 44);
    blendDefArmsToIdle(b, b0, plus(b.hip, -d * 8, -10), plus(b.shoulders[0], d * 6, 13), plus(b.hip, -d * 5, -10), plus(b.shoulders[1], d * 6, 14), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && hitW > 0.08) {
    blendDefArmsToIdle(b, b0, plus(b.hip, -d * 7, -8), plus(b.shoulders[0], d * 6, 15), plus(b.hip, -d * 4, -7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 56, 72)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Adult Gon): Lightning blitz step (F4..18) -> Chamber (F16..22) -> Devastating Ko Front Kick (F26..34) -> Cold Hold -> Return!
  const dashIn = whipEase(phase(f, 4, 18));
  const kickCh = coilEase(phase(f, 15, 22)) * (1 - phase(f, 22, 26));
  const kickExt = f < 22 ? 0 : (f <= 33 ? whipEase(phase(f, 22, 26)) : 1 - ease(phase(f, 33, 46)));
  const ret = ease(phase(f, 60, 78));

  const aX = a0.hip[0] + d * (blitzDist * dashIn + 5 * kickExt) * (1 - ret);
  const aY = a0.hip[1] + (3.5 * kickCh - 2.0 * kickExt) * aLeg;
  const aLean = 8 * dashIn * (1 - kickExt) - 16 * kickExt;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -14 * kickExt, headDelta: -aLean * 0.38 });

  const pivotX = a0.hip[0] + d * (blitzDist - 4);
  if (f >= 16 && f <= 48) {
    placeLeg(a, a0, 1, [pivotX, 140.4], 0, true, 16);
    const homeF = [af0 + d * blitzDist, 140.0];
    const chPt = [a.hip[0] + d * 14, a.hip[1] - 4];
    const hitPt = clean
      ? [b.hip[0] - d * 3, b.hip[1] - 11]
      : guard ? [b.fists[0][0] - d * 2, b.hip[1] - 10] : [a.hip[0] + d * 42, a.hip[1] - 11];
    let fPt;
    if (f < 22) fPt = mix(homeF, chPt, coilEase(phase(f, 16, 22)));
    else if (f <= 33) fPt = mix(chPt, hitPt, whipEase(phase(f, 22, 26)));
    else {
      const rt = ease(phase(f, 33, 48));
      const base = mix(hitPt, homeF, rt);
      fPt = [base[0], base[1] - 6.5 * Math.sin(Math.PI * rt)];
    }
    setKickLeg(a, a0, 0, fPt, 14, true, 1.10, Math.max(kickCh * 0.5, kickExt * 0.96));
    setAthleticFootG(a, 0, a.knees[0], a.feet[0], -10);
    if (clean && (f === 26 || f === 27)) {
      a.partScales = { 'knees/0': f === 26 ? 1.18 : 1.08, 'feet/0': f === 26 ? 1.28 : 1.12 };
    }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + d * blitzDist, 4.8], [60, 75, af0, 4.2]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 17, pivotX, 4.4], [62, 77, af1, 4.2]], f, R), R);
  }

  // Arms: low predator balance fists sweeping dynamically behind/beside during kick
  const { g0W, g0P, g1W, g1P } = gonPredatorArms(a, d, plus);
  const kBal = Math.max(kickCh, kickExt);
  setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 14, 16), kBal), plus(a.shoulders[0], -d * 10, 12), R);
  setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 12, 12), kBal), g1P, R);
  a.handGrip = [0.0, 0.0];

  // Hair whips VIOLENTLY backward during opening blitz dash, then snaps forward across crown at impact!
  const dashWhip = -0.92 * Math.sin(Math.PI * phase(f, 4, 22)) + 0.58 * pulse(f, 25, 30, 44);
  setGonHair(a, f, { len: 1.18, surge: 0.38 + 0.55 * kickExt, whip: dashWhip, speed: 0.28 });
  a.expression = (f >= 23 && f <= 34) ? 'fierce' : 0;
  if (f >= 25 && f <= 29) a.roar = 1;

  if (f >= 82) {
    const bt = phase(f, 82, 95);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    setGonHair(a, f, { len: 1.12, surge: 0.36, whip: 0, speed: 0.25 });
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.feet[0].slice();
  const trail = f >= 21 && f <= 31 ? [plus(a.roots[0], d * 6, 8), plus(a.hip, d * 24, -6), point] : [];
  const impactFrame = clean && (f === 26 || f === 27)
    ? { phase: f - 26, ink: '#04120a', accent: f === 26 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.14 } : null;
  const defenderFlash = clean ? (f === 26 ? 0.90 : f === 27 ? 0.44 : 0) : 0;
  const hitstopJitter = clean && (f >= 27 && f <= 31) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = clean && f === 26 ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// G2. sig-gon-jajanken-rock (108F · feint@24, straight@50 h8)
//     "처음은 주먹! 가위 바위 묵!!" — Iconic Waist-Coil Jajanken Rock Finisher!
// ═════════════════════════════════════════════════════════════════════════════
function sigGonJajankenRock(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 94, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepDist = Math.round(Math.max(26, baseGap - 45 * aLeg));

  // Defender: braces anxiously during terrifying Jajanken charge -> obliterated by F50 Rock impact!
  const hitW = clean ? (f < 50 ? 0 : f <= 60 ? 1.0 : pulse(f, 49, 60, 84)) : 0;
  const blowBack = clean ? whipEase(phase(f, 51, 68)) * (1 - ease(phase(f, 80, 94))) : 0;
  const bEv = evade ? phase(f, 44, 52) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? pulse(f, 48, 52, 68) : 0;

  const bX = b0.hip[0] + d * (clean ? 34 * blowBack : evade ? 30 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (8.5 * hitW + settleSpring(f, 66, 2.2)) * bLeg : guard ? 5 * bGp * bLeg : 0);
  const bLean = clean ? -36 * hitW : evade ? -18 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -22 * hitW : 0 });
  if (clean && hitW > 0.35) snapHead(b, -3.2 * hitW, -2.5 * hitW);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[51, 67, bf0 + d * 34, 5.5], [80, 93, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[53, 69, bf1 + d * 34, 5.0], [82, 95, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[44, 52, bf0 + d * 30, 4.2], [76, 89, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[46, 54, bf1 + d * 30, 4.2], [78, 91, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[48, 56, bf0 + d * 10, 3.8], [72, 84, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[50, 58, bf1 + d * 10, 3.8], [74, 86, bf1, 3.8]], f, R), R);
  }

  if (guard && f >= 42 && f <= 70) {
    const gw = pulse(f, 42, 50, 70);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && hitW > 0.08) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 74, 88)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Adult Gon):
  //   F4..18  : Drop into wide horse-stance Jajanken crouch
  //   F16..44 : ICONIC JAJANKEN CHARGE ("처음은 주먹! 가위 바위...") — right fist coiled deep at rear waist, left open hand framing/guiding right wrist, roaring Nen tremor!
  //   F45..58 : "묵!!" CATACLYSMIC STRAIGHT PUNCH (Step lunge + full hip torque + blazing straight impact at F50!)
  //   F59..93 : Dramatic lingering follow-through -> smooth return!
  const charge = coilEase(phase(f, 6, 18)) * (1 - whipEase(phase(f, 44, 50)));
  const launch = f < 44 ? 0 : (f <= 59 ? whipEase(phase(f, 44, 50)) : 1 - ease(phase(f, 59, 76)));
  const stepIn = whipEase(phase(f, 4, 17)) * 0.45 + whipEase(phase(f, 43, 50)) * 0.55;
  const ret = ease(phase(f, 76, 92));
  const tremor = charge > 0.5 ? Math.sin(f * 1.45) * 0.75 * charge : 0;

  const aX = a0.hip[0] + d * (stepDist * stepIn + 6 * launch) * (1 - ret) + tremor;
  const aY = a0.hip[1] + (8.5 * charge + 3.5 * launch) * aLeg;
  const aLean = -6 * charge + 22 * launch;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * charge + 12 * launch, headDelta: 6 * charge - 10 * launch });
  a.hipYaw = -0.34 * charge + 0.36 * launch;
  a.ribExpansion = 0.45 + 1.35 * charge + 1.15 * launch;

  const midStep = Math.round(stepDist * 0.45);
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 16, af0 + d * midStep, 4.0], [43, 50, af0 + d * stepDist, 4.6], [76, 90, af0, 4.2]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 18, af1 + d * (midStep - 6), 3.6], [44, 51, af1 + d * (stepDist - 6), 4.0], [78, 92, af1, 4.2]], f, R), R);

  // Arms: iconic Jajanken Rock stance (j=0 right fist deep behind rear waist, j=1 left open palm cupping/guiding wrist!)
  const { g0W, g0P, g1W, g1P } = gonPredatorArms(a, d, plus);
  const rockCoil0 = plus(a.hip, -d * 10.5, -5.0);
  const rockGuide1 = plus(a.hip, -d * 2.0, -5.5);
  const hitTarget = clean
    ? [b.head[0] - d * 2.0, b.head[1] + 4.0]
    : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.shoulders[0][0] + d * 42, a.shoulders[0][1] - 2];

  if (f < 44) {
    setArmAnatomical(a, a0, 0, mix(g0W, rockCoil0, charge), mix(g0P, plus(a.shoulders[0], -d * 14, 10), charge), R);
    setArmAnatomical(a, a0, 1, mix(g1W, rockGuide1, charge), mix(g1P, plus(a.shoulders[1], -d * 4, 13), charge), R);
    a.handGrip = [0.0, 0.92 * charge]; // Right fist rock-tight, left palm open guiding Nen!
  } else if (f <= 78) {
    const pGoal = mix(rockCoil0, hitTarget, launch);
    applySigPunch(a, a0, 0, pGoal, plus(a.shoulders[0], -d * 8, 13), {
      stretch: clean && f === 50 ? 0.16 : clean && f === 51 ? 0.08 : 0,
      gloveLen: clean && f === 50 ? 1.50 : clean && f === 51 ? 1.24 : 1.0,
      gloveWid: clean && f === 50 ? 1.32 : clean && f === 51 ? 1.15 : 1.0,
      drive: launch, sakuga: clean && (f === 50 || f === 51),
    }, R);
    // Left arm snaps sharply back into counterbalance hip chamber as right fist detonates!
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.hip, -d * 7, -4), launch), plus(a.shoulders[1], -d * 10, 12), R);
    a.handGrip = [0.0, 0.25];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.0, 0.0];
  }

  // Colossal Hair Physics: roars wildly upward during charge, whips way back during F44..50 lunge, snaps forward on follow-through!
  const nenCharge = Math.max(charge, launch);
  const hairWhip = -0.95 * pulse(f, 43, 49, 55) + 0.62 * pulse(f, 52, 57, 72);
  setGonHair(a, f, { len: 1.15 + 0.28 * nenCharge, surge: 0.35 + 0.65 * nenCharge, whip: hairWhip, speed: charge > 0.4 ? 0.38 : 0.26 });

  if (f >= 32 && f <= 62) {
    a.expression = 'fierce';
    if (f >= 44 && f <= 57) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 94) {
    const bt = phase(f, 94, 107);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    setGonHair(a, f, { len: 1.12, surge: 0.36, whip: 0, speed: 0.25 });
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const trail = f >= 45 && f <= 56 ? [rockCoil0, mix(rockCoil0, point, 0.55), point] : [];
  const impactFrame = clean && (f === 50 || f === 51)
    ? { phase: f - 50, ink: '#140c02', accent: f === 50 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.08 } : null;
  const defenderFlash = clean ? (f === 50 ? 0.96 : f === 51 ? 0.50 : 0) : 0;
  const hitstopJitter = clean && (f >= 51 && f <= 57) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && f === 50 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// G3. sig-gon-jajanken-scissors (98F · hook@28, hook@48 h6) — 2-Hit Nen Blade!
// ═════════════════════════════════════════════════════════════════════════════
function sigGonJajankenScissors(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepDist = Math.round(Math.max(28, baseGap - 44 * aLeg));

  const h1 = clean ? (f < 28 ? 0 : f <= 45 ? 0.85 : pulse(f, 27, 45, 52)) : 0;
  const h2 = clean ? (f < 48 ? 0 : f <= 56 ? 1.0 : pulse(f, 47, 56, 76)) : 0;
  const bEv = evade ? phase(f, 22, 30) * (1 - phase(f, 68, 82)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 40) * 0.65 + pulse(f, 46, 51, 64)) : 0;

  const bX = b0.hip[0] + d * (clean ? (8 * whipEase(phase(f, 28, 36)) + 16 * whipEase(phase(f, 49, 62))) * (1 - ease(phase(f, 70, 84))) : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (5 * h1 + 11 * h2) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-16 * h1 + 24 * h2) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-10 * h1 + 16 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 2.4 * h2, 2.6 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[28, 36, bf0 + d * 8, 3.8], [49, 62, bf0 + d * 24, 4.2], [70, 83, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[30, 38, bf1 + d * 8, 3.8], [51, 64, bf1 + d * 24, 4.2], [72, 85, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[22, 30, bf0 + d * 28, 4.2], [68, 81, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[24, 32, bf1 + d * 28, 4.2], [70, 83, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 35, bf0 + d * 4, 3.8], [46, 56, bf0 + d * 8, 3.8], [68, 80, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 37, bf1 + d * 4, 3.8], [48, 58, bf1 + d * 8, 3.8], [70, 82, bf1, 3.8]], f, R), R);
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

  // Attacker (Adult Gon): 1st rising slash (F28) -> high chamber (F38..43) -> 2nd cleaving diagonal slash (F48)!
  const s1 = whipEase(phase(f, 22, 28)) * (1 - ease(phase(f, 32, 40)));
  const hiCh = coilEase(phase(f, 34, 43)) * (1 - phase(f, 43, 48));
  const s2 = f < 43 ? 0 : (f <= 56 ? whipEase(phase(f, 43, 48)) : 1 - ease(phase(f, 56, 70)));
  const ret = ease(phase(f, 68, 84));

  const aX = a0.hip[0] + d * (stepDist * whipEase(phase(f, 4, 18)) + 4 * s2) * (1 - ret);
  const aY = a0.hip[1] + (4.5 * s1 - 2.5 * hiCh + 6.0 * s2) * aLeg;
  const aLean = 12 * s1 - 10 * hiCh + 19 * s2;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * s1 + 12 * s2, headDelta: -aLean * 0.35 });
  a.hipYaw = 0.25 * s1 - 0.22 * hiCh + 0.34 * s2;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 17, af0 + d * stepDist, 4.4], [68, 82, af0, 4.2]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (stepDist - 5), 4.0], [70, 84, af1, 4.2]], f, R), R);

  const { g0W, g0P, g1W, g1P } = gonPredatorArms(a, d, plus);
  const lowCoil = plus(a.hip, -d * 6, 2);
  const t1 = clean ? [b.head[0] - d * 1, b.head[1] + 5] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 4] : [a.shoulders[0][0] + d * 38, a.shoulders[0][1] - 6];
  const hiSky = plus(a.head, -d * 8, -22);
  const t2 = clean ? [b.hip[0] + d * 2, b.hip[1] - 14] : guard ? [b.fists[0][0] - d * 2, b.hip[1] - 14] : [a.hip[0] + d * 38, a.hip[1] - 10];

  if (f >= 12 && f <= 35) {
    const ch1 = coilEase(phase(f, 12, 22));
    const goal = f < 22 ? mix(g0W, lowCoil, ch1) : mix(lowCoil, t1, s1);
    applySigPunch(a, a0, 0, goal, plus(a.shoulders[0], -d * 7, 14), {
      stretch: clean && f === 28 ? 0.14 : 0, gloveLen: clean && f === 28 ? 1.42 : 1, drive: s1, sakuga: clean && f === 28,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.hip, -d * 4, -4), Math.max(ch1, s1)), g1P, R);
    a.handGrip = [0.88, 0.25]; // Open blade-fingers for Scissors!
  } else if (f > 35 && f <= 70) {
    const goal = f < 43 ? mix(t1, hiSky, hiCh) : mix(hiSky, t2, s2);
    const pole = f < 43 ? plus(a.shoulders[0], -d * 10, -2) : plus(a.shoulders[0], -d * 8, 12);
    applySigPunch(a, a0, 0, goal, pole, {
      stretch: clean && f === 48 ? 0.16 : 0, gloveLen: clean && f === 48 ? 1.48 : 1, drive: s2, sakuga: clean && f === 48,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.hip, -d * 6, -4), Math.max(hiCh, s2)), plus(a.shoulders[1], -d * 8, 12), R);
    a.handGrip = [0.92, 0.20];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.0, 0.0];
  }

  const hairWhip = -0.68 * pulse(f, 10, 26, 33) + 0.55 * pulse(f, 34, 42, 47) - 0.85 * pulse(f, 45, 51, 64);
  setGonHair(a, f, { len: 1.18, surge: 0.42 + 0.52 * Math.max(s1, s2), whip: hairWhip, speed: 0.28 });
  a.expression = (f >= 24 && f <= 56) ? 'fierce' : 0;
  if (f >= 46 && f <= 52) a.roar = 1;

  if (f >= 84) {
    const bt = phase(f, 84, 97);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    setGonHair(a, f, { len: 1.12, surge: 0.36, whip: 0, speed: 0.25 });
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const trail = (f >= 24 && f <= 31) ? [lowCoil, point] : (f >= 44 && f <= 53) ? [hiSky, mix(hiSky, point, 0.5), point] : [];
  const impactFrame = clean && (f === 48 || f === 49)
    ? { phase: f - 48, ink: '#04120a', accent: f === 48 ? '#34d399' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.48 } : null;
  const defenderFlash = clean ? (f === 28 ? 0.72 : f === 29 ? 0.32 : f === 48 ? 0.92 : f === 49 ? 0.44 : 0) : 0;
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 49 && f <= 54)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 28 || f === 48) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// G4. sig-gon-jajanken-paper (100F · body@28, upper@52 h6) — Palm Blast -> Upper!
// ═════════════════════════════════════════════════════════════════════════════
function sigGonJajankenPaper(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(24, baseGap - 50 * aLeg));
  const step2 = Math.round(Math.max(36, baseGap - 38 * aLeg));

  const h1 = clean ? (f < 28 ? 0 : f <= 48 ? 0.90 : pulse(f, 27, 48, 54)) : 0;
  const h2 = clean ? (f < 52 ? 0 : f <= 60 ? 1.0 : pulse(f, 51, 60, 78)) : 0;
  const bEv = evade ? phase(f, 44, 52) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 40) * 0.6 + pulse(f, 50, 54, 66)) : 0;

  const bX = b0.hip[0] + d * (clean ? (12 * whipEase(phase(f, 28, 38)) + 16 * whipEase(phase(f, 53, 66))) * (1 - ease(phase(f, 72, 86))) : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (9 * h1 - 5.5 * pulse(f, 52, 56, 65) + 4 * h2) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (22 * h1 - 34 * h2) : evade ? -16 * bEv : -8 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (12 * h1 - 24 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, -2.8 * h2, -3.5 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[28, 38, bf0 + d * 12, 4.2], [53, 66, bf0 + d * 28, 4.8], [72, 85, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[30, 40, bf1 + d * 12, 4.2], [55, 68, bf1 + d * 28, 4.8], [74, 87, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[44, 52, bf0 + d * 28, 4.2], [74, 85, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[46, 54, bf1 + d * 28, 4.2], [76, 87, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 35, bf0 + d * 5, 3.8], [50, 58, bf0 + d * 9, 3.8], [70, 82, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 37, bf1 + d * 5, 3.8], [52, 60, bf1 + d * 9, 3.8], [72, 84, bf1, 3.8]], f, R), R);
  }

  if (guard && ((f >= 22 && f <= 38) || (f >= 46 && f <= 66))) {
    const gw = f <= 38 ? pulse(f, 22, 28, 38) : pulse(f, 46, 52, 66);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.1 || h2 > 0.1)) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 8, 6), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 5, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 68, 82)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: F28 Open-Palm Paper Blast (j=1) -> F36..46 Blitz Dash + Deep Uppercut Coil -> F52 Sky-Launching Jajanken Rock Uppercut (j=0)!
  const palm = whipEase(phase(f, 21, 28)) * (1 - ease(phase(f, 32, 41)));
  const upCoil = coilEase(phase(f, 36, 47)) * (1 - phase(f, 47, 52));
  const upHit = f < 47 ? 0 : (f <= 60 ? whipEase(phase(f, 47, 52)) : 1 - ease(phase(f, 60, 74)));
  const ret = ease(phase(f, 70, 86));

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 4, 18)) + (step2 - step1) * whipEase(phase(f, 34, 46)) + 3 * upHit) * (1 - ret);
  const aY = a0.hip[1] + (4.0 * palm + 9.0 * upCoil - 4.5 * upHit) * aLeg;
  const aLean = 12 * palm + 14 * upCoil - 12 * upHit;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * palm - 10 * upCoil + 12 * upHit, headDelta: -aLean * 0.35 });
  a.hipYaw = -0.26 * palm - 0.28 * upCoil + 0.34 * upHit;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 17, af0 + d * step1, 4.2], [34, 46, af0 + d * step2, 4.6], [70, 84, af0, 4.2]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (step1 - 5), 4.0], [36, 48, af1 + d * (step2 - 5), 4.2], [72, 86, af1, 4.2]], f, R), R);

  const { g0W, g0P, g1W, g1P } = gonPredatorArms(a, d, plus);
  const palmTarget = clean ? [b.hip[0] - d * 2, b.hip[1] - 12] : guard ? [b.fists[0][0] - d * 2, b.hip[1] - 12] : [a.hip[0] + d * 36, a.hip[1] - 12];
  const lowUp = plus(a.hip, d * 2, 4);
  const chinT = clean ? [b.chin[0] - d * 1, b.chin[1] - 3] : guard ? [b.fists[0][0] - d * 2, b.chin[1] - 2] : [a.head[0] + d * 30, a.head[1] - 10];

  if (f >= 16 && f <= 38) {
    applySigPunch(a, a0, 1, mix(g1W, palmTarget, palm), plus(a.shoulders[1], -d * 4, 14), {
      stretch: clean && f === 28 ? 0.14 : 0, gloveLen: clean && f === 28 ? 1.38 : 1, drive: palm, sakuga: clean && f === 28,
    }, R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.hip, -d * 9, -5), palm), plus(a.shoulders[0], -d * 10, 12), R);
    a.handGrip = [0.0, 0.96]; // Wide open palm Paper blast!
  } else if (f > 38 && f <= 74) {
    const goal = f < 47 ? mix(g0W, lowUp, upCoil) : mix(lowUp, chinT, upHit);
    applySigPunch(a, a0, 0, goal, plus(a.shoulders[0], -d * 6, 16), {
      stretch: clean && f === 52 ? 0.16 : 0, gloveLen: clean && f === 52 ? 1.48 : 1, drive: upHit, sakuga: clean && f === 52,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.hip, -d * 6, -4), Math.max(upCoil, upHit)), plus(a.shoulders[1], -d * 8, 13), R);
    a.handGrip = [0.0, 0.20];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.0, 0.0];
  }

  const hairWhip = -0.78 * pulse(f, 34, 46, 52) + 0.68 * pulse(f, 52, 58, 72);
  setGonHair(a, f, { len: 1.20, surge: 0.40 + 0.58 * Math.max(palm, upHit), whip: hairWhip, speed: 0.30 });
  a.expression = (f >= 24 && f <= 60) ? 'fierce' : 0;
  if (f >= 50 && f <= 57) a.roar = 1;

  if (f >= 86) {
    const bt = phase(f, 86, 99);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    setGonHair(a, f, { len: 1.12, surge: 0.36, whip: 0, speed: 0.25 });
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 38 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = f >= 47 && f <= 57 ? [lowUp, mix(lowUp, point, 0.55), point] : [];
  const impactFrame = clean && (f === 52 || f === 53)
    ? { phase: f - 52, ink: '#140c02', accent: f === 52 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.42 } : null;
  const defenderFlash = clean ? (f === 28 ? 0.72 : f === 29 ? 0.32 : f === 52 ? 0.92 : f === 53 ? 0.45 : 0) : 0;
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 53 && f <= 58)) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = clean && (f === 28 || f === 52) ? { sx: 0.85, sy: 1.15 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// G5. sig-gon-pitou-ground-pound (147F) — Canonical `sampleGrapple` Face-Crush!
// ═════════════════════════════════════════════════════════════════════════════
function sigGonPitouGroundPound(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 6, 25, 52);
    const stepX = guard ? 26 : 32;
    let a = rigBody(a0, [a0.hip[0] + d * stepX * sh, a0.hip[1] + 14 * sh * aLeg], 28 * sh);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[5, 21, af0 + d * stepX, 4.2], [36, 52, af0, 4.2]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[9, 25, af1 + d * (stepX - 6), 4.2], [40, 56, af1, 4.2]], f, R), R);
    const bEv = evade ? phase(f, 12, 25) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 24, bf0 + d * 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[14, 25, bf0 + d * 10, 4.2], [36, 50, bf0, 4.2]] : [], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 26, bf1 + d * 28, 4.2], [47, 59, bf1, 4.2]] : guard ? [[16, 27, bf1 + d * 14, 4.2], [38, 52, bf1, 4.2]] : [], f, R), R);
    const { g0W, g0P, g1W, g1P } = gonPredatorArms(a, d, plus);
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
    setGonHair(a, f, { len: 1.15, surge: 0.42, whip: -0.5 * sh, speed: 0.26 });
    if (f >= 60) {
      const [ai, bi] = getIdleEnds(data, looks, f, 60, R);
      a = blendToIdle(a, ai, phase(f, 60, 76));
      b = blendToIdle(b, bi, phase(f, 60, 76));
      setGonHair(a, f, { len: 1.12, surge: 0.36, whip: 0, speed: 0.25 });
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Canonical `fault-line` execution via `sampleGrapple`!
  const g = R.sampleGrapple(data, looks, CANON_FAULT_LINE, Math.min(f, CANON_FAULT_LINE.count - 1), beat, { response: 'yield' });
  const [a, b] = g.poses;
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 4.6 * Math.sin(Math.PI * phase(f, 2, 27)));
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
        setAthleticFootG(b, j, [kx, ky], [b.feet[j][0], Math.max(b.feet[j][1], 136.0)], -4);
      }
    }
  }
  if (f >= 84 && f <= 122) {
    const mountW = Math.min(1, phase(f, 84, 90)) * (1 - ease(phase(f, 116, 122)));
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
    const pUp = coilEase(phase(f, 84, 96)) * (1 - phase(f, 97, 103));
    const pHit = whipEase(phase(f, 97, 103)) * (1 - ease(phase(f, 110, 122)));
    const postPt = [b.hip[0] + d * 18, Math.min(126, b.hip[1] - 12)];
    const poundSky = [a.head[0] - d * 12, Math.max(28, a.head[1] - 20)];
    const poundFace = [b.head[0] - d * 2, Math.min(134, b.head[1] - 2)];
    const restNear = plus(a.shoulders[0], d * 10, 14);
    const armPt = f < 97 ? mix(restNear, poundSky, pUp) : f > 110 ? mix(restNear, poundFace, pHit) : mix(poundSky, poundFace, pHit);
    const poundPole = f < 97 ? mix(plus(a.shoulders[0], -d * 6, 12), plus(a.shoulders[0], -d * 10, -2), pUp) : plus(a.shoulders[0], -d * 8, 12);
    setArmAnatomical(a, a0, 1, mix(a.hands[1], postPt, Math.max(pUp, pHit)), plus(a.shoulders[1], -d * 4, 14), R);
    applySigPunch(a, a0, 0, armPt, poundPole, {
      stretch: f === 103 ? 0.16 : f === 104 ? 0.08 : 0,
      gloveLen: f === 103 ? 1.46 : f === 104 ? 1.24 : 1,
      gloveWid: f === 103 ? 1.28 : f === 104 ? 1.14 : 1,
      drive: pHit, sakuga: f === 103 || f === 104,
    }, R);
    if (f >= 103 && f <= 109) {
      const bounce = 3.2 * pulse(f, 102, 104, 109);
      b.head = [b.head[0] + d * 1.5 * bounce, Math.min(135, b.head[1] + bounce)];
      b.chin = [b.chin[0] + d * 1.5 * bounce, Math.min(137, b.chin[1] + bounce)];
    }
  }

  // Continuous living wavy sky-piercing hair whipping with lift, slam, and ground-pound!
  const hairWhip = -0.60 * pulse(f, 12, 25, 36) + 0.55 * pulse(f, 66, 74, 84) - 0.65 * pulse(f, 97, 104, 114);
  setGonHair(a, f, { len: 1.22, surge: (f >= 68 && f <= 112) ? 0.90 : 0.45, whip: hairWhip, speed: 0.30 });
  if (f >= 88 && f <= 112) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 68 && f <= 78) { a.expression = 'fierce'; a.roar = 1; }
  else a.expression = 0;
  if (f >= 22) { b.hurt = 1; b.expression = 'hurt'; }
  if (f <= 20 || f >= 84) enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 96 && f <= 112) ? a.fists[0].slice() : g.point;
  let impactFrame = null;
  if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#04120a', accent: f === 73 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 };
  if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#140c02', accent: f === 103 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  const defenderFlash = f === 73 ? 0.88 : f === 74 ? 0.42 : f === 103 ? 0.94 : f === 104 ? 0.46 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108)) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = (f === 73 || f === 103) ? { sx: 1.15, sy: 0.85 } : null;
  const layers = (f === 73 || f === 74 || (f >= 84 && f <= 122)) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, point, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// G6. sig-gon-final-jajanken (110F · body@34, straight@62 h9) — "이걸로 끝이다"!!
// ═════════════════════════════════════════════════════════════════════════════
function sigGonFinalJajanken(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 96, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepDist = Math.round(Math.max(28, baseGap - 43 * aLeg));

  const h1 = clean ? (f < 34 ? 0 : f <= 57 ? 0.90 : pulse(f, 33, 57, 63)) : 0;
  const h2 = clean ? (f < 62 ? 0 : f <= 72 ? 1.0 : pulse(f, 61, 72, 90)) : 0;
  const blow = clean ? whipEase(phase(f, 63, 78)) * (1 - ease(phase(f, 84, 96))) : 0;
  const bEv = evade ? phase(f, 54, 62) * (1 - phase(f, 82, 94)) : 0;
  const bGp = guard ? (pulse(f, 32, 36, 46) * 0.6 + pulse(f, 60, 64, 78)) : 0;

  const bX = b0.hip[0] + d * (clean ? (6 * whipEase(phase(f, 34, 42)) + 30 * blow) * (1 - ease(phase(f, 84, 96))) : evade ? 30 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (11 * h1 + 9 * h2) * bLeg : guard ? 5 * bGp * bLeg : 0);
  const bLean = clean ? (26 * h1 - 36 * h2) : evade ? -18 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (14 * h1 - 24 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, -3.4 * h2, -2.6 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 6, 3.8], [63, 77, bf0 + d * 36, 5.8], [84, 96, bf0, 4.2]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 6, 3.8], [65, 79, bf1 + d * 36, 5.4], [86, 98, bf1, 4.2]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[54, 62, bf0 + d * 30, 4.2], [82, 94, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[56, 64, bf1 + d * 30, 4.2], [84, 96, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[32, 41, bf0 + d * 5, 3.8], [60, 68, bf0 + d * 10, 3.8], [80, 92, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[34, 43, bf1 + d * 5, 3.8], [62, 70, bf1 + d * 10, 3.8], [82, 94, bf1, 3.8]], f, R), R);
  }

  if (guard && ((f >= 28 && f <= 44) || (f >= 56 && f <= 76))) {
    const gw = f <= 44 ? pulse(f, 28, 34, 44) : pulse(f, 56, 62, 76);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.1 || h2 > 0.1)) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 9, 5), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 80, 92)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Step-in Left Gut Check (F34) -> Deep Full-Body Final Jajanken Coil (F42..56) -> Obliterating Right Straight (F62..72)!
  const p1 = whipEase(phase(f, 28, 34)) * (1 - ease(phase(f, 38, 46)));
  const finalCoil = coilEase(phase(f, 40, 56)) * (1 - whipEase(phase(f, 56, 62)));
  const finalHit = f < 56 ? 0 : (f <= 72 ? whipEase(phase(f, 56, 62)) : 1 - ease(phase(f, 72, 86)));
  const ret = ease(phase(f, 82, 96));

  const aX = a0.hip[0] + d * (stepDist * whipEase(phase(f, 6, 24)) + 7 * finalHit) * (1 - ret);
  const aY = a0.hip[1] + (5.5 * p1 + 9.5 * finalCoil + 3.0 * finalHit) * aLeg;
  const aLean = 14 * p1 - 10 * finalCoil + 25 * finalHit;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * p1 - 12 * finalCoil + 16 * finalHit, headDelta: -aLean * 0.35 });
  a.hipYaw = -0.22 * p1 - 0.40 * finalCoil + 0.42 * finalHit;
  a.ribExpansion = 0.55 + 1.50 * finalCoil + 1.45 * finalHit;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[6, 22, af0 + d * stepDist, 4.4], [82, 94, af0, 4.2]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[8, 24, af1 + d * (stepDist - 6), 4.0], [84, 96, af1, 4.2]], f, R), R);

  const { g0W, g0P, g1W, g1P } = gonPredatorArms(a, d, plus);
  const gutPt = clean ? [b.hip[0] - d * 2, b.hip[1] - 11] : guard ? [b.fists[0][0] - d * 2, b.hip[1] - 11] : [a.hip[0] + d * 34, a.hip[1] - 11];
  const deepCoil0 = plus(a.hip, -d * 13.5, -5.5);
  const endTarget = clean ? [b.head[0] - d * 2, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.shoulders[0][0] + d * 44, a.shoulders[0][1] - 2];

  if (f >= 24 && f <= 43) {
    applySigPunch(a, a0, 1, mix(g1W, gutPt, p1), plus(a.shoulders[1], -d * 5, 14), {
      stretch: clean && f === 34 ? 0.14 : 0, gloveLen: clean && f === 34 ? 1.38 : 1, drive: p1, sakuga: clean && f === 34,
    }, R);
    setArmAnatomical(a, a0, 0, mix(g0W, deepCoil0, phase(f, 34, 43)), plus(a.shoulders[0], -d * 12, 12), R);
    a.handGrip = [0.0, 0.0];
  } else if (f > 43 && f <= 86) {
    const goal = f < 56 ? mix(g0W, deepCoil0, finalCoil) : mix(deepCoil0, endTarget, finalHit);
    applySigPunch(a, a0, 0, goal, plus(a.shoulders[0], -d * 9, 13), {
      stretch: clean && f === 62 ? 0.16 : clean && f === 63 ? 0.09 : 0,
      gloveLen: clean && f === 62 ? 1.54 : clean && f === 63 ? 1.28 : 1,
      gloveWid: clean && f === 62 ? 1.34 : clean && f === 63 ? 1.18 : 1,
      drive: finalHit, sakuga: clean && (f === 62 || f === 63),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.hip, -d * 8, -4), Math.max(finalCoil, finalHit)), plus(a.shoulders[1], -d * 10, 12), R);
    a.handGrip = [0.0, 0.85 * finalCoil];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.0, 0.0];
  }

  // Maximum climax hair storm ("이걸로 끝이다" — tears streaming + ceiling-piercing hair roaring!)
  const storm = Math.max(finalCoil, finalHit);
  const hairWhip = -1.0 * pulse(f, 55, 61, 67) + 0.72 * pulse(f, 64, 70, 84);
  setGonHair(a, f, { len: 1.24 + 0.24 * storm, surge: 0.45 + 0.55 * storm, whip: hairWhip, speed: storm > 0.3 ? 0.42 : 0.28 });
  if (f >= 20 && f <= 78) {
    a.expression = 'fierce';
    a.roar = 1; // Iconic tear-streaked Ep. 131 roaring face!
  } else {
    a.expression = 0;
  }

  if (f >= 96) {
    const bt = phase(f, 96, 109);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    setGonHair(a, f, { len: 1.12, surge: 0.36, whip: 0, speed: 0.25 });
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 43 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = f >= 57 && f <= 69 ? [deepCoil0, mix(deepCoil0, point, 0.55), point] : [];
  const impactFrame = clean && (f === 62 || f === 63)
    ? { phase: f - 62, ink: '#04120a', accent: f === 62 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.06 } : null;
  const defenderFlash = clean ? (f === 34 ? 0.72 : f === 35 ? 0.32 : f === 62 ? 0.98 : f === 63 ? 0.52 : 0) : 0;
  const hitstopJitter = clean && ((f >= 35 && f <= 37) || (f >= 63 && f <= 70)) ? (f % 2 ? 2.5 : -2.2) : 0;
  const defenderSquash = clean && (f === 34 || f === 62) ? { sx: 0.83, sy: 1.17 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// DISPATCHER
// ═════════════════════════════════════════════════════════════════════════════
export function sampleGonSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-gon-vow-awakening':      return sigGonVowAwakening(data, looks, f, beat, response, R);
    case 'sig-gon-pitou-blitz-kick':   return sigGonPitouBlitzKick(data, looks, f, beat, response, R);
    case 'sig-gon-jajanken-rock':      return sigGonJajankenRock(data, looks, f, beat, response, R);
    case 'sig-gon-jajanken-scissors':  return sigGonJajankenScissors(data, looks, f, beat, response, R);
    case 'sig-gon-jajanken-paper':     return sigGonJajankenPaper(data, looks, f, beat, response, R);
    case 'sig-gon-pitou-ground-pound': return sigGonPitouGroundPound(data, looks, f, beat, response, R);
    case 'sig-gon-final-jajanken':     return sigGonFinalJajanken(data, looks, f, beat, response, R);
    default: return null;
  }
}
