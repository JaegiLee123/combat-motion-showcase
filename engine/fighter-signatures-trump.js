// fighter-signatures-trump.js — Donald Trump (16-Bit Retro Arcade Satire Boss · 190cm · 108kg) Bespoke 7-Signature Suite
// Engineered strictly under AI_VS_ANIMATION_PASS_PROTOCOL (v2026.12.05) — DERIVE_DONT_INVENT:
//   T0. sig-trump-youre-fired       (104F) : Wide "Accordion Hands" ("It's HUGE!") -> Commanding "YOU'RE FIRED!!" Finger-Point Roar!
//   T1. sig-trump-ymca-dance-cross  (106F) : Iconic 4-Beat YMCA Double-Fist Air-Pump Dance Feint -> Explosive 108kg Heavyweight Cross!
//   T2. sig-trump-golden-golf       (108F) : 16-Bit Golden Golf Driver Tee-Off Backswing -> Full-Swing Hole-in-One Home-Run Smash!
//   T3. sig-trump-great-wall        (110F) : 16-Bit Red-Brick Arcade Wall Rise -> Two-Hand Palm Ram Sliding Wall Into Opponent!
//   T4. sig-trump-yuge-slap         (98F)  : "Nobody Has Bigger Hands!" YUGE 2-Hit Open-Palm Slap & Heavy Thrust Combo!
//   T5. sig-trump-wrestlemania-23   (147F) : Real WWE WrestleMania 23 (2007) Takedown Slam & Ground-and-Pound Flurry (`sampleGrapple`)!
//   T6. sig-trump-tariff-uppercut   (104F) : Dismissive "WRONG!" Point Feint -> Deep 108kg Coil -> Sky-Launching Boss Uppercut!
//   Standards:
//     - Zero inverted/backward-bent elbows (`enforcePairElbows`) across all 7 skills
//     - Zero moonwalk (M1/M2 = 0 via `dashFoot`, `applyFlatStepLeg`, `addCleanStepLift`, canonical `sampleGrapple`)
//     - Full 4-Tier Local Game Juice: 2F pure-white hit-flash, directional squash, hitstop micro-jitter, gold-crimson arcade impact frames

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard, blendDefArmsToIdle,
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

function setAthleticFootT(p, j, knee, foot, deltaDeg = -6) {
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

function trumpRallyArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 7.5, 13.5),
    g0P: plus(a.shoulders[0], -d * 3.5, 15.0),
    g1W: plus(a.shoulders[1], d * 14.5, 11.5),
    g1P: plus(a.shoulders[1], d * 4.5, 14.5),
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (7 Bespoke Donald Trump Arcade Parody Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const TRUMP_SIGNATURE_DEFS = [
  {
    id: 'sig-trump-youre-fired',
    ownerId: 'trump',
    ownerKo: '도널드 트럼프',
    ko: '[트럼프] 어코드언 손짓("It\'s HUGE!") → "YOU\'RE FIRED!!" 해고 선고!!',
    tier: 6,
    count: 104,
    description: '전매특허 밈 1순위! 양손을 좌우로 넓게 벌렸다 오므리는 특유의 아코디언 제스처("It\'s gonna be HUGE!")를 2회 시전한 뒤, 한 걸음 내딛으며 어프렌티스 전설의 "YOU\'RE FIRED!!" 검지 삿대질로 상대를 움찔 후퇴시킨다.',
    beats: [b('feint', 58, 4, 1, 6)],
    poses: [
      [0, '어코드언 스탠스 대치'],
      [14, '아코디언 손짓 1회 ("HUGE!")'],
      [28, '아코디언 손짓 2회 ("BELIEVE ME!")'],
      [50, '해고 선고 장전'],
      [58, '★"YOU\'RE FIRED!!" 검지 삿대질!!'],
      [82, '상대 위축·회복'],
      [103, '스탠스 복귀'],
    ],
    afterimage: { windows: [[53, 64]], trails: [[3, '#1e3a8a', .24], [1, '#ef4444', .42], [1, '#fbbf24', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-trump-ymca-dance-cross',
    ownerId: 'trump',
    ownerKo: '도널드 트럼프',
    ko: '[트럼프] YMCA 더블 펌프 댄스 페이크 → 기습 108kg 헤비 크로스!!',
    tier: 6,
    count: 106,
    description: '글로벌 1억 뷰 바이럴 밈! 양 주먹을 뻣뻣하게 교대로 앞뒤로 흔드는 특유의 YMCA 댄스 4박자로 상대의 방심을 유도한 뒤, 4박자째에서 곧바로 전진하며 108kg 장신 헤비웨이트 직선 크로스를 턱에 꽂는다.',
    beats: [b('feint', 20, 1, 0, 1), b('straight', 54, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [12, '★YMCA 더블 펌프 1·2박!'],
      [26, '★YMCA 더블 펌프 3·4박!'],
      [44, '기습 스텝인 장전'],
      [54, '★필살 · 108kg 기습 헤비 크로스!!'],
      [105, '스탠스 복귀'],
    ],
    afterimage: { windows: [[49, 60]], trails: [[3, '#1e3a8a', .24], [1, '#ef4444', .44], [1, '#fef08a', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-trump-golden-golf',
    ownerId: 'trump',
    ownerKo: '도널드 트럼프',
    ko: '[트럼프] 황금 골프 드라이버 풀스윙 (홀인원 홈런 스매시)!!',
    tier: 6,
    count: 108,
    description: '16비트 황금 골프 드라이버 소품 출격! 여유로운 티샷 어드레스 왜글 후 금발 머리 뒤까지 거대한 PGA 백스윙을 감아 올려, 풀스윙 황금 드라이버 홈런 스매시로 상대를 날려 버린다.',
    beats: [b('feint', 46, 4, 1, 7)],
    poses: [
      [0, '대치'],
      [16, '황금 드라이버 어드레스·왜글'],
      [34, '★PGA 하이 백스윙 장전!'],
      [46, '★필살 · 황금 드라이버 홈런 스매시!!'],
      [60, '명품 PGA 피니시 홀드'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[40, 52]], trails: [[3, '#78350f', .26], [1, '#f59e0b', .46], [1, '#fef08a', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-trump-great-wall',
    ownerId: 'trump',
    ownerKo: '도널드 트럼프',
    ko: '[트럼프] 거대 빨간 벽돌 장벽 소환 → 양손 장벽 돌진!!',
    tier: 6,
    count: 110,
    description: '메탈슬러그급 16비트 아케이드 소품 개그! 바닥에서 붉은 벽돌과 황금 장식이 얹힌 거대한 벽돌 장벽을 소환한 뒤, 호통치며 양손으로 장벽을 쾅 밀쳐 상대를 통째로 들이받아 날려 버린다.',
    beats: [b('feint', 42, 4, 1, 8)],
    poses: [
      [0, '대치'],
      [18, '16비트 빨간 벽돌 장벽 솟아오름!'],
      [32, '양손 장벽 밀치기 장전'],
      [42, '★필살 · 벽돌 장벽 강타 돌진!!'],
      [54, '장벽 직격 · 상대 공중 날아감!'],
      [109, '스탠스 복귀'],
    ],
    afterimage: { windows: [[38, 50]], trails: [[3, '#7f1d1d', .28], [1, '#ef4444', .48], [1, '#fef08a', .38]] },
    slamFrames: [42],
  },
  {
    id: 'sig-trump-yuge-slap',
    ownerId: 'trump',
    ownerKo: '도널드 트럼프',
    ko: '[트럼프] "세상에서 제일 큰 손!" YUGE 왕손 따귀 2연타!!',
    tier: 6,
    count: 98,
    description: '"내 손보다 큰 손은 없다!" 밈에서 착안한 190cm 리치 활용 2연타 — 초고속 앞손 왕손바닥 뺨따귀로 시선을 흔든 뒤, 108kg 전 체중을 실은 뒷손 YUGE 복부 장타로 상대를 튕겨 날린다.',
    beats: [b('hook', 28, 3, 1, 3), b('body', 48, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [18, '190cm 전진 스텝'],
      [28, '★1타 · 앞손 YUGE 왕손 따귀!'],
      [39, '108kg 뒷손 코일 장전'],
      [48, '★필살 · 108kg YUGE 복부 장타!!'],
      [97, '스탠스 복귀'],
    ],
    afterimage: { windows: [[24, 32], [44, 54]], trails: [[3, '#1e3a8a', .24], [1, '#ef4444', .44], [1, '#fef08a', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-trump-wrestlemania-23',
    ownerId: 'trump',
    ownerKo: '도널드 트럼프',
    ko: '[트럼프] WWE 레슬매니아 23 · 빈스 맥마흔 태클 & 마운트 난타!!',
    tier: 6,
    count: 147,
    description: '2007년 WWE 레슬매니아 23 "억만장자의 대결" 실존 명장면! 네이비 수트와 빨간 넥타이 차림 그대로 상대에게 육탄 태클을 꽂아 매트에 내리꽂은 뒤, 마운트 위에서 호통치며 철퇴 파운딩을 퍼붓는다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 6)],
    poses: [
      [0, '어코드언 대치'],
      [25, '레슬매니아 23 기습 태클!'],
      [46, '190cm 헤비급 번쩍 들기'],
      [73, '★링사이드 매트 슬램!!'],
      [96, '마운트 철퇴 장전'],
      [103, '★필살 · 레슬매니아 23 마운트 파운딩!!'],
      [146, '거만한 승리 마운트 홀드'],
    ],
    afterimage: { windows: [[68, 78], [98, 108]], trails: [[3, '#1e3a8a', .26], [1, '#ef4444', .44], [1, '#fbbf24', .36]], both: true },
    slamFrames: [73, 103],
  },
  {
    id: 'sig-trump-tariff-uppercut',
    ownerId: 'trump',
    ownerKo: '도널드 트럼프',
    ko: '[트럼프] "WRONG!" 삿대질 페이크 → 108kg 관세 폭탄 승천 어퍼컷!!',
    tier: 6,
    count: 104,
    description: '토론장 명대사 "WRONG!" 검지 삿대질 페이크로 상대의 시선을 위로 끌어올린 직후, 190cm 108kg 거구를 바닥까지 낮춰 턱 밑에서 쏘아 올리는 관세 폭탄 승천 어퍼컷 피니시.',
    beats: [b('feint', 20, 1, 1, 1), b('upper', 48, 4, 0, 7)],
    poses: [
      [0, '대치'],
      [20, '★"WRONG!" 삿대질 페이크'],
      [36, '108kg 딥 코일 장전'],
      [48, '★필살 · 108kg 승천 어퍼컷!!'],
      [78, '여유로운 회수'],
      [103, '스탠스 복귀'],
    ],
    afterimage: { windows: [[43, 56]], trails: [[3, '#1e3a8a', .26], [1, '#ef4444', .46], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// T0. sig-trump-youre-fired (104F) — Wide Accordion Hands x2 -> "YOU'RE FIRED!!"
// ═════════════════════════════════════════════════════════════════════════════
function sigTrumpYoureFired(data, looks, f, beat, response, R) {
  const { restPair, rigBody, mix, phase, ease, plus, ensureShortsSafe, blendToIdle } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  // 2 wide unmistakable horizontal Accordion expansions (wide peaks at F14 & F28, closed at F21 & F36!)
  const accOpen = (f >= 6 && f <= 42)
    ? Math.max(
        Math.sin(Math.PI * phase(f, 8, 20)),
        Math.sin(Math.PI * phase(f, 22, 34))
      )
    : 0;
  const accIn = phase(f, 4, 9) * (1 - phase(f, 38, 44));
  const windUp = coilEase(phase(f, 41, 51)) * (1 - phase(f, 52, 57));
  const pointSurge = whipEase(phase(f, 52, 58)) * (1 - ease(phase(f, 76, 88)));

  const lean = 2.0 * accIn - 5.0 * windUp + 10.5 * pointSurge;
  const hipDy = 1.0 * accOpen + 2.2 * windUp + 1.8 * pointSurge;
  const stepX = 11.0 * whipEase(phase(f, 51, 58)) * (1 - ease(phase(f, 78, 92)));
  let a = rigBody(a0, [a0.hip[0] + d * stepX, a0.hip[1] + hipDy], lean, {
    headDelta: -2 * accOpen - 3 * windUp + 4 * pointSurge,
  });
  a.ribExpansion = 0.55 + 0.55 * accOpen + 1.0 * windUp + 1.1 * pointSurge;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[51, 58, af0 + d * 11, 3.6], [78, 90, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[52, 59, af1 + d * 8, 3.2], [80, 92, af1, 3.6]], f, R), R);

  const { g0W, g0P, g1W, g1P } = trumpRallyArms(a, d, plus);
  if (f >= 4 && f <= 44) {
    // DRAMATIC "IT'S THIS BIG!!" Accordion Hands: both forearms horizontal & wide apart on open peaks (F14/F28)
    // and squeezing neatly together over his red tie on F21/F35 -> 100% readable silhouette with ZERO chicken-wing!
    const cCenter = [a.shoulders[1][0] + d * 1.5, a.shoulders[1][1] + 10.5];
    const open0 = plus(a.shoulders[0], -d * 9.5, 11.5);
    const open1 = plus(a.shoulders[1], d * 20.5, 7.5);
    const close0 = [cCenter[0] - d * 3.5, cCenter[1] + 1.0];
    const close1 = [cCenter[0] + d * 4.5, cCenter[1] - 1.0];
    setArmAnatomical(a, a0, 0, mix(g0W, mix(close0, open0, accOpen), accIn), plus(a.shoulders[0], -d * 8, 19), R);
    setArmAnatomical(a, a0, 1, mix(g1W, mix(close1, open1, accOpen), accIn), plus(a.shoulders[1], d * 5, 17), R);
    a.handGrip = [0.22, 0.22];
  } else if (f > 44 && f <= 88) {
    // High-visibility windup cock (BOTH arms clearly visible!) -> commanding "YOU'RE FIRED!!" extended index finger thrust!
    const cockPt = plus(a.shoulders[1], d * 8.0, -10.0);
    const ptTarget = plus(a.shoulders[1], d * 26.0, -5.5);
    const leadGoal = f < 52 ? mix(plus(a.shoulders[1], d * 12, 6), cockPt, windUp) : mix(cockPt, ptTarget, pointSurge);
    setArmAnatomical(a, a0, 1, leadGoal, plus(a.shoulders[1], d * 4, 12), R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.hip, -d * 5.5, -2.5), Math.max(windUp, pointSurge)), plus(a.shoulders[0], -d * 6, 13), R);
    a.handGrip = [0.05, 0.14];
    if (f >= 56 && f <= 76) a.trumpProp = { kind: 'firedPoint', x: a.hands[1][0], y: a.hands[1][1] };
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.18, 0.20];
  }

  if (f >= 48 && f <= 78) { a.expression = 'fierce'; a.roar = f >= 52 ? 1 : 0; }
  else a.expression = 0;

  const recoil = response === 'evade' ? 15 : response === 'guard' ? 9 : 13;
  // Immediate initial startle right at F57..58 so impact frame F58 already shows opponent flinching!
  const shock = phase(f, 55, 65) * (1 - phase(f, 82, 96));
  let b = rigBody(b0, [b0.hip[0] + d * recoil * shock, b0.hip[1] + 2.2 * shock], -8.0 * shock);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[56, 65, bf1 + d * recoil, 3.6], [88, 96, bf1, 3.8]], f, R), R);
  applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[60, 69, bf0 + d * recoil, 3.8], [82, 91, bf0, 4.0]], f, R), R);
  if (f < 56) { b = bIdle; b.expression = 0; }
  else if (shock > 0.04) {
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 10, -2), plus(b.shoulders[0], d * 6, 13), plus(b.head, -d * 13, -2), plus(b.shoulders[1], d * 5, 14), 1 - shock, R);
    b.expression = shock > 0.25 ? 'fierce' : 0;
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
    ? { phase: f - 58, ink: '#0d1526', accent: f === 58 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
  const hitstopJitter = (f >= 58 && f <= 62) ? (f % 2 ? 1.5 : -1.3) : 0;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash: null, defenderFlash: 0, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T1. sig-trump-ymca-dance-cross (106F · feint@20, straight@54 h6) — Viral YMCA Dance -> Heavy Cross!!
// ═════════════════════════════════════════════════════════════════════════════
function sigTrumpYmcaDanceCross(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));

  const hitW = clean ? (f < 54 ? 0 : f <= 63 ? 1.0 : pulse(f, 53, 63, 82)) : 0;
  const bounce = clean ? whipEase(phase(f, 55, 68)) * (1 - ease(phase(f, 76, 90))) : 0;
  const bEv = evade ? phase(f, 46, 54) * (1 - phase(f, 74, 88)) : 0;
  const bGp = guard ? pulse(f, 52, 56, 72) : 0;

  const bX = b0.hip[0] + d * (clean ? 28 * bounce : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (8 * hitW - 5 * Math.sin(Math.PI * phase(f, 55, 68))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? -28 * hitW : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -22 * hitW : 0 });
  if (clean && hitW > 0.35) snapHead(b, -3.0 * hitW, -2.4 * hitW);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[55, 68, bf0 + d * 28, 5.2], [76, 89, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[57, 70, bf1 + d * 28, 4.8], [78, 91, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[46, 54, bf0 + d * 28, 4.2], [74, 87, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[48, 56, bf1 + d * 28, 4.2], [76, 89, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[52, 60, bf0 + d * 10, 3.8], [72, 84, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[54, 62, bf1 + d * 10, 3.8], [74, 86, bf1, 3.8]], f, R), R);
  }

  if (guard && f >= 46 && f <= 74) {
    const gw = pulse(f, 46, 54, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && hitW > 0.08) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 9, 5), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 74, 88)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Act 1 (F4..38): UNMISTAKABLE ALTERNATING YMCA DOUBLE-FIST AIR-PUMP DANCE!
  //   - BOTH arms stay 100% VISIBLE OUTSIDE THE TORSO on every single beat (ZERO vanishing far arm, ZERO fist over mouth!)
  //   - Beat A (sway = +1, F10/F26): Near fist (j=0) pumps UP-IN at upper chest (well below chin!) + Far fist (j=1) pumps LOW-OUT in bright open dojo air!
  //   - Beat B (sway = -1, F18/F34): Near fist (j=0) pumps BACK-LOW outside hip + Far fist (j=1) pumps HIGH-OUT in bright open dojo air!
  //   - Smooth upright groovy sway (+-5 deg, ZERO limbo backbend!)
  // Act 2 (F40..66): Textbook REAR-HAND (j=0 foreground arm!) Heavyweight Cross — visibly cocked back at F46 while lead arm (j=1) frames forward,
  //   then explodes straight across into the dummy's jaw at F54 (100% same-arm continuity)!
  const danceW = phase(f, 3, 7) * (1 - phase(f, 36, 41));
  const sway = Math.sin(((f - 6) / 8) * Math.PI); // +1 @ F10, -1 @ F18, +1 @ F26, -1 @ F34!
  const coil = coilEase(phase(f, 39, 47)) * (1 - phase(f, 48, 54));
  const hit = f < 48 ? 0 : (f <= 64 ? whipEase(phase(f, 48, 54)) : 1 - ease(phase(f, 64, 76)));
  const ret = ease(phase(f, 70, 88));

  const aX = a0.hip[0] + d * (strikeDist * whipEase(phase(f, 40, 53)) + 2 * hit) * (1 - ret) + d * 3.0 * sway * danceW;
  const aY = a0.hip[1] + (2.8 * Math.abs(sway) * danceW + 3.5 * coil + 2.5 * hit) * aLeg;
  const aLean = 5.0 * sway * danceW - 8.0 * coil + 15.0 * hit;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * sway * danceW - 10 * coil + 14 * hit, headDelta: -2.5 * sway * danceW - aLean * 0.22 });
  a.hipYaw = 0.22 * sway * danceW - 0.30 * coil + 0.38 * hit;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[40, 52, af0 + d * strikeDist, 3.8], [70, 86, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[42, 54, af1 + d * (strikeDist - 4), 3.4], [72, 88, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = trumpRallyArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 36, a.head[1] + 2];

  if (f >= 4 && f <= 40) {
    // Alternating YMCA piston pumps: BOTH arms stay 100% visible outside torso & clear of chin/mouth!
    // Beat A (F10/F26): Near fist (j=0) pumped HIGH beside left lapel + Far fist (j=1) dropped LOW-OUT!
    // Beat B (F18/F34): Near fist (j=0) pulled LOW-BACK outside left hip + Far fist (j=1) pumped HIGH-OUT in open air!
    const beatT = 0.5 + 0.5 * sway;
    const y0 = mix(plus(a.shoulders[0], -d * 6.0, 16.5), plus(a.shoulders[0], d * 5.0, 2.5), beatT);
    const y1 = mix(plus(a.shoulders[1], d * 20.5, -5.0), plus(a.shoulders[1], d * 13.5, 15.0), beatT);
    setArmAnatomical(a, a0, 0, mix(g0W, y0, danceW), plus(a.shoulders[0], -d * 10, 13), R);
    setArmAnatomical(a, a0, 1, mix(g1W, y1, danceW), plus(a.shoulders[1], d * 2, 13), R);
    a.handGrip = [0.0, 0.0];
  } else if (f > 40 && f <= 76) {
    // Textbook foreground REAR-HAND (j=0) Heavy Cross: F46 coils rear fist clearly back behind ribs while lead arm (j=1) frames forward,
    // then F54 fires rear fist straight across into opponent's jaw (100% continuous same-arm telegraph -> strike)!
    const cockRear = plus(a.shoulders[0], -d * 9.5, 11.0);
    const goal = f < 48 ? mix(g0W, cockRear, coil) : mix(cockRear, jawT, hit);
    applySigPunch(a, a0, 0, goal, plus(a.shoulders[0], -d * 11, 13), {
      stretch: clean && f === 54 ? 0.18 : 0, gloveLen: clean && f === 54 ? 1.50 : 1, drive: hit, sakuga: clean && f === 54,
    }, R);
    const leadGuard = f < 48 ? mix(g1W, plus(a.shoulders[1], d * 16, 2), coil) : mix(plus(a.shoulders[1], d * 16, 2), plus(a.shoulders[1], d * 8, 5), hit);
    setArmAnatomical(a, a0, 1, leadGuard, plus(a.shoulders[1], d * 3, 14), R);
    a.handGrip = [0.0, 0.05];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.18, 0.20];
  }

  if (f >= 45 && f <= 66) { a.expression = 'fierce'; if (f >= 51 && f <= 62) a.roar = 1; }
  else a.expression = 0;

  if (f >= 90) {
    const bt = phase(f, 90, 105);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const impactFrame = clean && (f === 54 || f === 55)
    ? { phase: f - 54, ink: '#0d1526', accent: f === 54 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.08 } : null;
  const defenderFlash = clean ? (f === 54 ? 0.94 : f === 55 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && (f >= 55 && f <= 61) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && f === 54 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T2. sig-trump-golden-golf (108F · hook@46 h7) — 16-Bit Golden Golf Driver Full Swing!!
// ═════════════════════════════════════════════════════════════════════════════
function sigTrumpGoldenGolf(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 92, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Clean golf-driver spacing: leaves clear air gap between shoes AND lets the 45px golden driver head land FLUSH on opponent's chest/jaw (never stabbing out his back!)
  const swingDist = Math.round(Math.max(4, baseGap - 60 * aLeg));

  const hitW = clean ? (f < 46 ? 0 : f <= 58 ? 1.0 : pulse(f, 45, 58, 82)) : 0;
  const fly = clean ? whipEase(phase(f, 47, 64)) * (1 - ease(phase(f, 78, 92))) : 0;
  const bEv = evade ? phase(f, 38, 46) * (1 - phase(f, 74, 88)) : 0;
  const bGp = guard ? pulse(f, 44, 48, 68) : 0;

  const bX = b0.hip[0] + d * (clean ? 34 * fly : evade ? 28 * bEv : 12 * bGp);
  const bY = b0.hip[1] + (clean ? (6 * hitW - 12 * Math.sin(Math.PI * phase(f, 47, 62))) * bLeg : guard ? 5 * bGp * bLeg : 0);
  const bLean = clean ? -34 * hitW : evade ? -16 * bEv : -12 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -22 * hitW : 0 });
  if (clean && hitW > 0.35) snapHead(b, -3.2 * hitW, -2.8 * hitW);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[47, 63, bf0 + d * 34, 7.2], [78, 91, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[49, 65, bf1 + d * 34, 6.2], [80, 93, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[38, 46, bf0 + d * 28, 4.2], [74, 87, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[40, 48, bf1 + d * 28, 4.2], [76, 89, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[44, 52, bf0 + d * 12, 3.8], [72, 84, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[46, 54, bf1 + d * 12, 3.8], [74, 86, bf1, 3.8]], f, R), R);
  }

  if (guard && f >= 38 && f <= 70) {
    const gw = pulse(f, 38, 46, 70);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && hitW > 0.08) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 74, 88)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // AUTHENTIC COUNTER-CLOCKWISE 2-HANDED GOLF SWING ARC (ZERO through-body horizontal poke, TRUE forward-high PGA follow-through!):
  //   F6..22 : Golf tee-off address & low waggle (club down at +74deg pointing to floor cleanly in front of Trump's feet!)
  //   F22..35: Backswing sweeps DOWN-UNDER-BACK clockwise (+74deg -> +224deg = -136deg up-left behind shoulder!)
  //   F35..41: TRUE LOW DOWNSWING sweeps COUNTER-CLOCKWISE DOWN behind back & along the mat (+224deg -> +86deg straight DOWN at floor -> ZERO body clip!)
  //   F41..46: Explosive ascending golden driver smash sweeps UP from floor (+86deg -> +36deg @ F43 -> -14deg @ F46 flush on opponent's jaw/chest!)
  //   F46..68: TRUE FORWARD-HIGH PGA FOLLOW-THROUGH (-14deg -> -66deg high forward-right toward upper sky! Completely distinct from F3 backswing & 0% face cover!)
  const addr = phase(f, 6, 14) * (1 - phase(f, 74, 82));
  const waggle = Math.sin(phase(f, 12, 22) * Math.PI * 2) * (1 - phase(f, 20, 24));
  const backW = coilEase(phase(f, 22, 35)) * (1 - phase(f, 35, 41));
  // Keep athletic knee drive & forward weight shift continuously through downswing (F35..46) -> ZERO stiff upright reset on F4/F5!
  const swingDrive = ease(phase(f, 22, 32)) * (1 - ease(phase(f, 48, 60)));
  const downT = phase(f, 35, 41);
  // Real PGA lag-to-snap acceleration (power 1.45): keeps F43 sweeping cleanly LOW-FORWARD at +52deg in open air (0px early contact!)
  // then whips explosively upward onto the opponent's jaw at F46 (-14deg)!
  const hitT = Math.pow(phase(f, 41, 46), 1.45);
  const followW = ease(phase(f, 46, 58)) * (1 - ease(phase(f, 68, 80)));
  const ret = ease(phase(f, 74, 90));

  const aX = a0.hip[0] + d * (swingDist * whipEase(phase(f, 8, 22)) + 3 * downT * (1 - ret) + 2 * hitT) * (1 - ret);
  const aY = a0.hip[1] + (2.4 * addr + 4.8 * swingDrive - 1.5 * followW) * aLeg;
  const aLean = 5 * addr - 10 * backW + 9 * downT * (1 - hitT) + 12 * hitT * (1 - followW) + 5 * followW;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -12 * backW + 10 * downT + 14 * hitT, headDelta: -aLean * 0.28 });
  a.hipYaw = -0.32 * backW + 0.14 * downT + 0.36 * hitT + 0.16 * followW;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[8, 21, af0 + d * swingDist, 3.8], [74, 88, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[10, 23, af1 + d * (swingDist - 4), 3.4], [76, 90, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = trumpRallyArms(a, d, plus);
  // Keep EVERY grip coordinate inside BOTH shoulders' shared reachable zone AND high enough that 44px clubhead NEVER dips below shoe-sole mat line (y<=141)!
  const addrGrip = plus(a.hip, d * 6, -11);
  const backGrip = plus(a.shoulders[0], -d * 5, -9);
  const lowArcGrip = plus(a.hip, d * 6, -10);
  const hitGrip = plus(a.shoulders[1], d * 4, 4);
  const followGrip = plus(a.shoulders[1], d * 9, -6); // HIGH FORWARD-RIGHT PGA finish -> 0% face cover, 0% ceiling jump, completely distinct from F3!

  if (f >= 6 && f <= 82) {
    let gripPt, clubAngle;
    if (f < 22) {
      gripPt = mix(g0W, addrGrip, phase(f, 6, 14));
      clubAngle = 74 + 6 * waggle;
    } else if (f < 35) {
      const bt = coilEase(phase(f, 22, 35));
      gripPt = mix(addrGrip, backGrip, bt);
      clubAngle = 74 + 150 * bt; // sweeps CLOCKWISE down-under-back to +224 deg (= -136 deg up-left behind shoulder!)
    } else if (f < 41) {
      // TRUE COUNTER-CLOCKWISE LOW GOLF DOWNSWING sweeping behind knees to straight DOWN (+86 deg) at floor!
      gripPt = mix(backGrip, lowArcGrip, downT);
      clubAngle = 224 - 138 * downT; // +224 -> +126 @ F39 -> +86 @ F41 (ZERO horizontal poke through opponent!)
    } else if (f <= 46) {
      // EXPLOSIVE ASCENDING SWING whipping UP from floor (+86 -> +36 @ F43 -> -14 @ F46 flush on opponent's jaw/chest!)
      gripPt = mix(lowArcGrip, hitGrip, hitT);
      clubAngle = 86 - 100 * hitT;
    } else if (f <= 68) {
      // TRUE FORWARD-HIGH PGA FOLLOW-THROUGH (-14 -> -66 deg angled high forward-right toward the sky!)
      const ft = ease(phase(f, 46, 58));
      gripPt = mix(hitGrip, followGrip, ft);
      clubAngle = -14 - 52 * ft;
    } else {
      const dt = ease(phase(f, 68, 82));
      gripPt = mix(followGrip, g0W, dt);
      clubAngle = -66 + 116 * dt;
    }
    setArmAnatomical(a, a0, 0, gripPt, plus(a.shoulders[0], -d * 6, 15), R);
    setArmAnatomical(a, a0, 1, [a.hands[0][0] + d * 1.5, a.hands[0][1] - 0.5], plus(a.shoulders[1], d * 3, 15), R);
    a.handGrip = [0.0, 0.0];
    if (f >= 8 && f <= 78) {
      a.trumpProp = { kind: 'golfDriver', x: a.hands[0][0], y: a.hands[0][1], angle: clubAngle };
    }
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.18, 0.20];
  }

  if (f >= 32 && f <= 62) { a.expression = 'fierce'; if (f >= 38 && f <= 52) a.roar = 1; }
  else a.expression = 0;

  if (f >= 92) {
    const bt = phase(f, 92, 107);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f >= 44 && f <= 50 ? [b.head[0] - d * 2, b.head[1] + 4] : a.fists[1].slice();
  const impactFrame = clean && (f === 46 || f === 47)
    ? { phase: f - 46, ink: '#0d1526', accent: f === 46 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.25 } : null;
  const defenderFlash = clean ? (f === 46 ? 0.96 : f === 47 ? 0.50 : 0) : 0;
  const hitstopJitter = clean && (f >= 47 && f <= 53) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && f === 46 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T3. sig-trump-great-wall (110F · feint@42 h8) — 16-Bit Red-Brick Arcade Wall Ram!!
// ═════════════════════════════════════════════════════════════════════════════
function sigTrumpGreatWall(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 96, R);

  // Act 1 (F6..26): Confident chest-level "BUILD IT UP!" two-hand palms-up heave (0px face/ear cover!) while red-brick wall
  //   rises cleanly in bright open air CLEAR of Trump's front foot (wallStartX = hip + 29, wall width +-10 -> 0px leg clipping!)
  // Act 2 (F26..35): Symmetrical TWO-HAND CHEST-SHOVE CHAMBER (BOTH hands visible beside chest!)
  // Act 3 (F35..54): EXPLOSIVE TWO-HAND SHOVE! Both palms stay 100% welded to the left wall face across BOTH F42 AND F52
  //   (0px floating detached hand, 0px arm swap!), driving the wall cleanly flush against the recoiling opponent (0px leg clipping!)
  // Act 4 (F54..66): Trump retracts BOTH arms back to guard IN SYNC with the wall descending cleanly into the floor (0px hovering arms!)
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const wallIn = ease(phase(f, 8, 24)) * (1 - ease(phase(f, 54, 67)));
  const summonDip = phase(f, 4, 12) * (1 - phase(f, 12, 24));
  const summonLift = ease(phase(f, 12, 24)) * (1 - phase(f, 24, 30));
  const windUp = coilEase(phase(f, 25, 34)) * (1 - phase(f, 35, 42));
  const ramPush = whipEase(phase(f, 35, 42));
  const ramHold = f < 35 ? 0 : (f <= 54 ? ramPush : 1 - ease(phase(f, 54, 64)));
  const armRet = ease(phase(f, 54, 62));
  // Step +10px forward right into the wall shove -> BOTH arms stay firmly anchored on the left brick face across F42..F54!
  const stepFwd = 10.0 * ramHold;

  const aLean = 4 * summonDip - 5 * summonLift - 7 * windUp + 14 * ramHold;
  let a = rigBody(a0, [a0.hip[0] + d * stepFwd, a0.hip[1] + (2.8 * summonDip + 2.5 * ramHold)], aLean, { headDelta: -3 * summonLift - 3 * windUp + 3 * ramHold });
  a.ribExpansion = 0.65 + 0.8 * summonLift + 0.9 * windUp + 1.2 * ramHold;
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[34, 42, af0 + d * 10, 3.4], [55, 66, af0, 3.4]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[36, 44, af1 + d * 8, 3.2], [57, 68, af1, 3.4]], f, R), R);

  // 20px-wide brick wall (wx+-10): starts at hip + 29 (left=hip+19, 3+px clear of Trump's front shoe!) -> slides to b0.hip - 25 (right=b0.hip-15)
  // AND stays anchored after impact (0px extra drift that could detach near hand!) while opponent rockets +38px backward!
  const wallStartX = a0.hip[0] + d * 29.0;
  const wallHitX = b0.hip[0] - d * 25.0;
  const wallSlideT = whipEase(phase(f, 35, 42));
  const wallX = f < 35
    ? wallStartX
    : f <= 42
    ? wallStartX + (wallHitX - wallStartX) * wallSlideT
    : wallHitX;
  const wallY = 82.0 + (1 - wallIn) * 60.0;
  if (wallIn > 0.04) {
    a.trumpProp = { kind: 'brickWall', x: wallX, y: wallY };
  }

  const { g0W, g0P, g1W, g1P } = trumpRallyArms(a, d, plus);
  // Act 1 Summon hands: low-to-chest upward "RISE!" heave — STRICTLY BELOW CHIN/CHEEK (0px face overlap, 0px ear-clutch!)
  const sumLow0 = plus(a.shoulders[0], d * 2.0, 21.0);
  const sumLow1 = plus(a.shoulders[1], d * 9.0, 19.0);
  const sumHigh0 = plus(a.shoulders[0], d * 1.0, 7.0);
  const sumHigh1 = plus(a.shoulders[1], d * 11.0, 3.5);
  // Act 2 Symmetrical two-hand chest-shove chamber (BOTH hands clearly visible beside chest!)
  const cock0 = plus(a.shoulders[0], -d * 5.0, 9.0);
  const cock1 = plus(a.shoulders[1], d * 4.0, 6.0);
  // Act 3 BOTH palms welded directly onto the wall's left brick face (wallX - d*10) across BOTH F42 & F52 (ZERO floating hand, ZERO arm swap!)
  const wallLeft = wallX - d * 10.0;
  const shove0 = [wallLeft, 98.0];
  const shove1 = [wallLeft, 91.0];

  if (f >= 4 && f < 25) {
    const lt = ease(phase(f, 11, 24));
    const goal0 = f < 11 ? mix(g0W, sumLow0, phase(f, 4, 11)) : mix(sumLow0, sumHigh0, lt);
    const goal1 = f < 11 ? mix(g1W, sumLow1, phase(f, 4, 11)) : mix(sumLow1, sumHigh1, lt);
    setArmAnatomical(a, a0, 0, goal0, plus(a.shoulders[0], -d * 7, 16), R);
    setArmAnatomical(a, a0, 1, goal1, plus(a.shoulders[1], d * 2, 15), R);
    a.handGrip = [0.24, 0.24];
  } else if (f >= 25 && f <= 66) {
    const goal0 = f < 35 ? mix(sumHigh0, cock0, windUp) : f <= 54 ? mix(cock0, shove0, ramPush) : mix(shove0, g0W, armRet);
    const goal1 = f < 35 ? mix(sumHigh1, cock1, windUp) : f <= 54 ? mix(cock1, shove1, ramPush) : mix(shove1, g1W, armRet);
    setArmAnatomical(a, a0, 0, goal0, plus(a.shoulders[0], -d * 6, 15), R);
    setArmAnatomical(a, a0, 1, goal1, plus(a.shoulders[1], d * 2, 14), R);
    a.handGrip = [0.22, 0.22];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.18, 0.20];
  }

  if (f >= 18 && f <= 55) { a.expression = 'fierce'; a.roar = f >= 24 ? 1 : 0; }
  else a.expression = 0;

  // Opponent (`b`): launches cleanly backward right as wall hits at F40..42 -> ZERO wall-over-shin/torso Z-clipping!
  const blast = clean ? (f < 41 ? 0 : f <= 54 ? phase(f, 40, 42) : pulse(f, 40, 54, 82)) : 0;
  const fly = clean ? whipEase(phase(f, 39, 57)) * (1 - ease(phase(f, 78, 94))) : 0;
  const bEv = evade ? phase(f, 36, 44) * (1 - phase(f, 74, 88)) : 0;
  const bGp = guard ? pulse(f, 40, 45, 68) : 0;

  const bX = b0.hip[0] + d * (clean ? 38 * fly : evade ? 28 * bEv : 12 * bGp);
  const bY = b0.hip[1] + (clean ? (6 * blast - 11 * Math.sin(Math.PI * phase(f, 42, 58))) * bLeg : guard ? 5 * bGp * bLeg : 0);
  const bLean = clean ? -34 * blast : evade ? -16 * bEv : -12 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -22 * blast : 0 });
  if (clean && blast > 0.35) snapHead(b, -3.0 * blast, -2.5 * blast);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[39, 57, bf0 + d * 38, 7.2], [78, 92, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[40, 59, bf1 + d * 38, 6.2], [80, 94, bf1, 4.0]], f, R), R);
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

  const point = f >= 42 && f <= 56 ? [b.hip[0], b.hip[1] - 14] : [wallX, wallY + 12];
  const impactFrame = clean && (f === 42 || f === 43)
    ? { phase: f - 42, ink: '#0d1526', accent: f === 42 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
  const defenderFlash = clean ? (f === 42 ? 0.96 : f === 43 ? 0.50 : 0) : 0;
  const hitstopJitter = clean && (f >= 43 && f <= 49) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && f === 42 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T4. sig-trump-yuge-slap (98F · hook@28, body@48 h6) — "YUGE" Giant Palm 2-Hit Combo!!
// ═════════════════════════════════════════════════════════════════════════════
function sigTrumpYugeSlap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepDist = Math.round(Math.max(18, baseGap - 45 * aLeg));

  const h1 = clean ? (f < 28 ? 0 : f <= 44 ? 0.85 : pulse(f, 27, 44, 52)) : 0;
  const h2 = clean ? (f < 48 ? 0 : f <= 58 ? 1.0 : pulse(f, 47, 58, 78)) : 0;
  const bEv = evade ? phase(f, 22, 30) * (1 - phase(f, 66, 80)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 42) * 0.6 + pulse(f, 46, 50, 64)) : 0;

  const bX = b0.hip[0] + d * (clean ? (6 * whipEase(phase(f, 28, 36)) + 24 * whipEase(phase(f, 49, 62))) * (1 - ease(phase(f, 68, 82))) : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (4 * h1 + 8 * h2) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-16 * h1 - 26 * h2) : evade ? -16 * bEv : -8 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-12 * h1 - 20 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, -3.0 * h2, -2.4 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[28, 36, bf0 + d * 6, 3.6], [49, 62, bf0 + d * 30, 5.2], [68, 81, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[30, 38, bf1 + d * 6, 3.6], [51, 64, bf1 + d * 30, 4.8], [70, 83, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[22, 30, bf0 + d * 28, 4.2], [66, 79, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[24, 32, bf1 + d * 28, 4.2], [68, 81, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 4, 3.8], [46, 54, bf0 + d * 8, 3.8], [66, 78, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 4, 3.8], [48, 56, bf1 + d * 8, 3.8], [68, 80, bf1, 3.8]], f, R), R);
  }

  if (guard && ((f >= 22 && f <= 40) || (f >= 42 && f <= 64))) {
    const gw = f <= 40 ? pulse(f, 22, 28, 40) : pulse(f, 42, 48, 64);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 12, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (h1 > 0.1 || h2 > 0.1)) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 9, 5), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 66, 80)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const p1 = whipEase(phase(f, 21, 28)) * (1 - ease(phase(f, 32, 40)));
  const p2 = f < 40 ? 0 : (f <= 56 ? whipEase(phase(f, 40, 48)) : 1 - ease(phase(f, 56, 70)));
  const ret = ease(phase(f, 68, 84));

  const followStep = 8 * whipEase(phase(f, 39, 48)) * (1 - ret);
  const aX = a0.hip[0] + d * (stepDist * whipEase(phase(f, 4, 18)) * (1 - ret) + followStep);
  const aY = a0.hip[1] + (3.5 * p1 + 5.0 * p2) * aLeg;
  const aLean = 12 * p1 + 18 * p2;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 8 * p1 + 12 * p2, headDelta: -aLean * 0.35 });
  a.hipYaw = -0.24 * p1 + 0.34 * p2;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 17, af0 + d * stepDist, 4.0], [39, 48, af0 + d * (stepDist + 8), 3.8], [68, 82, af0, 4.0]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (stepDist - 4), 3.6], [40, 49, af1 + d * (stepDist + 4), 3.6], [70, 84, af1, 4.0]], f, R), R);

  const { g0W, g0P, g1W, g1P } = trumpRallyArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 34, a.head[1] + 2];
  const bodyT = clean ? [b.hip[0] - d * 2, Math.max(a.chin[1] + 10, b.hip[1] - 11)] : guard ? [b.fists[0][0] - d * 2, b.hip[1] - 11] : [a.hip[0] + d * 34, a.chin[1] + 11];

  if (f >= 16 && f <= 39) {
    applySigPunch(a, a0, 1, mix(g1W, jawT, p1), plus(a.shoulders[1], d * 2, 13), {
      stretch: clean && f === 28 ? 0.16 : 0, gloveLen: clean && f === 28 ? 1.56 : 1, gloveWid: clean && f === 28 ? 1.32 : 1, drive: p1, sakuga: clean && f === 28,
    }, R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.hip, -d * 5, -3), p1), g0P, R);
    a.handGrip = [0.08, 0.22];
  } else if (f > 39 && f <= 70) {
    applySigPunch(a, a0, 0, mix(g0W, bodyT, p2), plus(a.shoulders[0], -d * 6, 15), {
      stretch: clean && f === 48 ? 0.18 : 0, gloveLen: clean && f === 48 ? 1.62 : 1, gloveWid: clean && f === 48 ? 1.38 : 1, drive: p2, sakuga: clean && f === 48,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.hip, -d * 5, -4), p2), g1P, R);
    a.handGrip = [0.22, 0.08];
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.18, 0.20];
  }

  if (f >= 24 && f <= 56) { a.expression = 'fierce'; if (f >= 45 && f <= 52) a.roar = 1; }
  else a.expression = 0;

  if (f >= 84) {
    const bt = phase(f, 84, 97);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f <= 39 ? a.fists[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 48 || f === 49)
    ? { phase: f - 48, ink: '#0d1526', accent: f === 48 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
  const defenderFlash = clean ? (f === 28 ? 0.72 : f === 29 ? 0.32 : f === 48 ? 0.94 : f === 49 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 49 && f <= 54)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 28 || f === 48) ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// T5. sig-trump-wrestlemania-23 (147F) — Real WWE WrestleMania 23 Takedown & Pound!!
// ═════════════════════════════════════════════════════════════════════════════
function sigTrumpWrestlemania23(data, looks, f, beat, response, R) {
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
    const { g0W, g0P, g1W, g1P } = trumpRallyArms(a, d, plus);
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
  // Keep Trump's face 100% UNOBSTRUCTED across shoot & hoist (route near arm strictly below chin around opponent's thighs/hips!)
  if (f <= 24) {
    const { g0W } = trumpRallyArms(a, d, plus);
    const shootT = phase(f, 10, 24);
    const lowHug = [b.hip[0] - d * 5, Math.max(a.chin[1] + 12, b.hip[1] + 8)];
    setArmAnatomical(a, a0, 0, mix(g0W, lowHug, shootT), plus(a.shoulders[0], -d * 5, 16), R);
    a.handGrip = [0.10, 0.15];
  } else if (f >= 25 && f <= 68) {
    const thighY = b.knees?.[0]?.[1] ?? (b.hip[1] + 10);
    const hugPt = [b.hip[0] - d * 2, Math.max(a.chin[1] + 16, Math.min(134, (b.hip[1] + thighY) * 0.5 + 3))];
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
    const [bUp, bLo] = R.legLens(b0);
    for (let j = 0; j < 2; j++) {
      if (b.knees[j][1] < 131 || b.feet[j][1] < 135) {
        let kx = b.knees[j][0], ky = Math.max(b.knees[j][1], 131.5);
        const r = b.roots[j], dx = kx - r[0], dy = ky - r[1], dK = Math.hypot(dx, dy);
        if (dK > bUp * 1.15 && dK > 0.1) { kx = r[0] + dx * (bUp * 1.15 / dK); ky = r[1] + dy * (bUp * 1.15 / dK); }
        let fx = b.feet[j][0], fy = Math.max(b.feet[j][1], 136.0);
        const sdx = fx - kx, sdy = fy - ky, dS = Math.hypot(sdx, sdy);
        if (dS > bLo * 1.18 && dS > 0.1) { fx = kx + sdx * (bLo * 1.18 / dS); fy = Math.min(BUILD_MAT_Y - 1, ky + sdy * (bLo * 1.18 / dS)); }
        setAthleticFootT(b, j, [kx, ky], [fx, fy], -4);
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
      const poundSky = [a.head[0] - d * 18, Math.max(28, a.head[1] - 18)];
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
      // Clean smug WWE WrestleMania victory mount hold (F123..146: rear hand on hip, lead hand pinning chest!)
      setArmAnatomical(a, a0, 0, hipVictory, plus(a.shoulders[0], -d * 6, 13), R);
      setArmAnatomical(a, a0, 1, postPt, plus(a.shoulders[1], -d * 4, 14), R);
    }
    a.handGrip = [0.05, 0.15];
  }
  if (f >= 64 && f <= 114) {
    a.expression = 'fierce';
    a.roar = (f <= 78 || f >= 92) ? 1 : 0;
  } else {
    a.expression = 0;
  }
  // Active impact hurt window (F22..116) -> passive dazed reset (b.hurt=0, zero stuck red hit-star on calm victory mount!)
  if (f >= 22 && f <= 116) { b.hurt = 1; b.expression = 'hurt'; }
  else if (f > 116) { b.hurt = 0; b.expression = 0; }
  if (f <= 20 || f >= 84) enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 96 && f <= 112) ? a.fists[0].slice() : g.point;
  let impactFrame = null;
  if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#0d1526', accent: f === 73 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 };
  if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#0d1526', accent: f === 103 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  const defenderFlash = f === 73 ? 0.88 : f === 74 ? 0.42 : f === 103 ? 0.94 : f === 104 ? 0.46 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108)) ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = (f === 73 || f === 103) ? { sx: 1.15, sy: 0.85 } : null;
  const layers = (f === 73 || f === 74 || (f >= 84 && f <= 122)) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, point, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// T6. sig-trump-tariff-uppercut (104F · feint@20, upper@48 h7) — "WRONG!" -> 108kg Uppercut!!
// ═════════════════════════════════════════════════════════════════════════════
function sigTrumpTariffUppercut(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepDist = Math.round(Math.max(18, baseGap - 40 * aLeg));

  const hitW = clean ? (f < 48 ? 0 : f <= 60 ? 1.0 : pulse(f, 47, 60, 82)) : 0;
  const popUp = clean ? Math.sin(Math.PI * phase(f, 48, 64)) : 0;
  const bEv = evade ? phase(f, 42, 50) * (1 - phase(f, 72, 86)) : 0;
  const bGp = guard ? pulse(f, 46, 50, 66) : 0;

  const bX = b0.hip[0] + d * (clean ? 26 * whipEase(phase(f, 49, 64)) * (1 - ease(phase(f, 76, 90))) : evade ? 28 * bEv : 9 * bGp);
  const bY = b0.hip[1] + (clean ? (-12 * popUp + 6 * hitW) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? -30 * hitW : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -24 * hitW : 0 });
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

  const wrong = phase(f, 10, 18) * (1 - phase(f, 26, 33));
  const upCoil = coilEase(phase(f, 28, 42)) * (1 - phase(f, 42, 48));
  const upHit = f < 42 ? 0 : (f <= 58 ? whipEase(phase(f, 42, 48)) : 1 - ease(phase(f, 58, 74)));
  const ret = ease(phase(f, 74, 88));

  const aX = a0.hip[0] + d * (stepDist * whipEase(phase(f, 6, 36)) + 4 * upHit) * (1 - ret);
  const aY = a0.hip[1] + (10.5 * upCoil - 5.5 * upHit) * aLeg;
  const aLean = -3 * wrong + 15 * upCoil - 14 * upHit;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * upCoil + 14 * upHit, headDelta: -aLean * 0.35 });
  a.hipYaw = -0.32 * upCoil + 0.36 * upHit;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[6, 20, af0 + d * Math.round(stepDist * 0.45), 4.0], [28, 40, af0 + d * stepDist, 4.4], [74, 86, af0, 4.2]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + d * Math.round(stepDist * 0.40), 3.6], [30, 42, af1 + d * (stepDist - 5), 4.0], [76, 88, af1, 4.2]], f, R), R);

  const { g0W, g0P, g1W, g1P } = trumpRallyArms(a, d, plus);
  const wrongPt = plus(a.shoulders[1], d * 26, -5);
  const lowCoil = plus(a.hip, d * 2, 4);
  const chinT = clean ? [b.chin[0] - d * 1, b.chin[1] - 4] : guard ? [b.fists[0][0] - d * 2, b.chin[1] - 2] : [a.head[0] + d * 28, a.head[1] - 12];

  if (wrong > 0.1) {
    setArmAnatomical(a, a0, 1, mix(g1W, wrongPt, wrong), plus(a.shoulders[1], d * 3, 13), R);
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    a.handGrip = [0.05, 0.14];
    if (f >= 17 && f <= 25) a.trumpProp = { kind: 'firedPoint', x: a.hands[1][0], y: a.hands[1][1] };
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
    a.handGrip = [0.18, 0.20];
  }

  if (f >= 16 && f <= 58) { a.expression = 'fierce'; if (f >= 44 && f <= 54) a.roar = 1; }
  else a.expression = 0;

  if (f >= 90) {
    const bt = phase(f, 90, 103);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[0].slice();
  const trail = f >= 43 && f <= 54 ? [lowCoil, mix(lowCoil, point, 0.55), point] : [];
  const impactFrame = clean && (f === 48 || f === 49)
    ? { phase: f - 48, ink: '#0d1526', accent: f === 48 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.45 } : null;
  const defenderFlash = clean ? (f === 48 ? 0.94 : f === 49 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && (f >= 49 && f <= 55) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && f === 48 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// DISPATCHER
// ═════════════════════════════════════════════════════════════════════════════
export function sampleTrumpSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-trump-youre-fired':      return sigTrumpYoureFired(data, looks, f, beat, response, R);
    case 'sig-trump-ymca-dance-cross': return sigTrumpYmcaDanceCross(data, looks, f, beat, response, R);
    case 'sig-trump-golden-golf':      return sigTrumpGoldenGolf(data, looks, f, beat, response, R);
    case 'sig-trump-great-wall':       return sigTrumpGreatWall(data, looks, f, beat, response, R);
    case 'sig-trump-yuge-slap':        return sigTrumpYugeSlap(data, looks, f, beat, response, R);
    case 'sig-trump-wrestlemania-23':  return sigTrumpWrestlemania23(data, looks, f, beat, response, R);
    case 'sig-trump-tariff-uppercut':  return sigTrumpTariffUppercut(data, looks, f, beat, response, R);
    default: return null;
  }
}
