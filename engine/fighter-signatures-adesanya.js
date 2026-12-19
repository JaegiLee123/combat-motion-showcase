// fighter-signatures-adesanya.js — Israel "The Last Stylebender" Adesanya (193cm · 84kg · 80" Reach · 4oz UFC Gloves)
// Bespoke 7-Signature Combat & Viral Anime Suite engineered strictly under AI_VS_ANIMATION_PASS_PROTOCOL (DERIVE_DONT_INVENT):
//   A0. sig-adesanya-bow-arrow-ko     (124F) : UFC 287 Pereira Revenge! Cage-Trap Shell -> Double Right Counter KO -> 3-Shot Golden-Cyan Bow & Arrow!!
//   A1. sig-adesanya-question-mark    (81F)  : Signature Stylebender Question Mark Kick (derived directly from canonical `sampleStrike`)!
//   A2. sig-adesanya-matrix-pull      (100F) : UFC 243 Whittaker KO! Matrix Neo Lean-Back Evade -> Rear Pull-Counter -> Lead Check Hook!!
//   A3. sig-adesanya-rock-lee-combo   (106F) : UFC 234 Silva Viral Meme! Rock Lee Naruto Taijutsu Stance Taunt -> 2-Hit Sniper Flurry!!
//   A4. sig-adesanya-death-note       (108F) : UFC 243 Walkout Viral Meme! 16-Bit Death Note Name-Write -> 44.5" Rear Sniper Head Kick!!
//   A5. sig-adesanya-calf-check-tko   (102F) : UFC 253 Costa Destruction! Chop Calf Kick (`setKickLeg`) -> Pivoting Lead Check Hook!!
//   A6. sig-adesanya-flying-knee-whip (100F) : 193cm Switch Scissor Flying Spear Knee (`setSpearKnee`) -> 203cm Sniper Right Cross!!
//
// Standards:
//   - Zero inverted elbows (`enforcePairElbows`) across all 7 signatures x 3 outcomes x 2 corners
//   - Zero moonwalk (`M1/M2 = 0` via `dashFoot`, `applyFlatStepLeg`, `addCleanStepLift`, canonical `sampleStrike`)
//   - Full 4-Tier Local Game Juice (`defenderFlash`, `defenderSquash`, `hitstopJitter`, gold-cyan Stylebender impact frames)

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { sampleStrike } from './skill-strikes.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

const CANON_QUESTION_KICK_ADESANYA = {
  id: 'question-kick', base: 'kickboxing', tier: 3, count: 81, hit: 47, hold: 3,
  beats: [
    { kind: 'feint', frame: 23, power: 1, hand: 0, hold: 3, start: 0,  end: 37 },
    { kind: 'high',  frame: 47, power: 4, hand: 0, hold: 4, start: 37, end: 80 },
  ],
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

function swingArc(p0, p1, t, dropY = 12) {
  const s = Math.max(0, Math.min(1, t));
  return [
    p0[0] + (p1[0] - p0[0]) * s,
    p0[1] + (p1[1] - p0[1]) * s + Math.sin(Math.PI * s) * dropY,
  ];
}

function izzyGuardArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 9.5, 4.5),
    g0P: plus(a.shoulders[0], -d * 4.5, 16.0),
    g1W: plus(a.shoulders[1], d * 19.5, 6.5),
    g1P: plus(a.shoulders[1], d * 5.0, 15.0),
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (7 Bespoke Israel Adesanya UFC & Anime Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const ADESANYA_SIGNATURE_DEFS = [
  {
    id: 'sig-adesanya-bow-arrow-ko',
    ownerId: 'adesanya',
    ownerKo: '이스라엘 아데산야',
    ko: '[아데산야] UFC 287 페레이라 복수전 · 오른손 2연타 KO → 3연발 활시위!!',
    tier: 6,
    count: 124,
    description: 'UFC 287 페레이라 2차전 전설의 복수 피니시! 케이지에 몰린 척 셸 가드로 상대를 끌어들인 뒤 번개 같은 오른손 카운터 2연타로 날려 버리고, 곧바로 3연발 황금-시안 활시위 세리머니를 쏘아 올린다.',
    beats: [b('straight', 34, 3, 0, 3), b('hook', 48, 4, 0, 6), b('feint', 88, 3, 1, 4)],
    poses: [
      [0, '스타일벤더 대치'],
      [16, '케이지 셸 가드 함정 ("Play Possum")'],
      [34, '★1타 · 번개 오른손 카운터!'],
      [48, '★2타 · UFC 287 오른손 피니시!!'],
      [66, '★활시위 1발 발사!'],
      [78, '★활시위 2발 발사!'],
      [90, '★활시위 3발 완결!!'],
      [123, '스탠스 복귀'],
    ],
    afterimage: { windows: [[30, 38], [44, 53]], trails: [[3, '#0e7490', .24], [1, '#eab308', .44], [1, '#38bdf8', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-adesanya-question-mark',
    ownerId: 'adesanya',
    ownerKo: '이스라엘 아데산야',
    ko: '[아데산야] 스타일벤더 시그니처 · 물음표 킥 (Question Mark Kick)!!',
    tier: 6,
    count: 81,
    description: '앞손·로우 팁 페이크로 상대의 가드를 아래로 끌어내린 직후, 44.5인치 장신 다리의 골반을 공중에서 꺾어 올려 안면을 채찍처럼 후려치는 아데산야 대표 물음표 킥.',
    beats: [b('feint', 23, 1, 0, 3), b('high', 47, 4, 0, 4)],
    poses: [
      [0, '스타일벤더 대치'],
      [23, '로우·앞손 페이크'],
      [39, '공중 골반 전환 체임버'],
      [47, '★필살 · 44.5" 물음표 하이킥!!'],
      [80, '스탠스 복귀'],
    ],
    afterimage: { windows: [[42, 52]], trails: [[3, '#0e7490', .24], [1, '#38bdf8', .44], [1, '#fef08a', .40]] },
    slamFrames: [],
  },
  {
    id: 'sig-adesanya-matrix-pull',
    ownerId: 'adesanya',
    ownerKo: '이스라엘 아데산야',
    ko: '[아데산야] UFC 243 휘태커 KO · 매트릭스 네오 회피 → 더블 체크 훅!!',
    tier: 6,
    count: 100,
    description: 'UFC 243 타이틀 획득 명장면! 상대의 러시 펀치를 상체 후방 매트릭스 회피로 아슬아슬하게 흘려낸 직후, 튕겨 나오는 오른손 풀카운터와 왼손 체크 훅 2연타로 턱을 꿰뚫는다.',
    beats: [b('feint', 18, 1, 1, 2), b('straight', 36, 3, 0, 3), b('hook', 52, 4, 1, 6)],
    poses: [
      [0, '대치'],
      [18, '★매트릭스 네오 후방 회피!'],
      [36, '★1타 · 오른손 풀카운터!'],
      [52, '★2타 · UFC 243 왼손 체크 훅 KO!!'],
      [99, '스탠스 복귀'],
    ],
    afterimage: { windows: [[32, 40], [48, 58]], trails: [[3, '#0e7490', .24], [1, '#eab308', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-adesanya-rock-lee-combo',
    ownerId: 'adesanya',
    ownerKo: '이스라엘 아데산야',
    ko: '[아데산야] UFC 234 앤더슨 실바전 · 록 리(Rock Lee) 체술 도발 → 2연타!!',
    tier: 6,
    count: 106,
    description: 'UFC 234에서 앤더슨 실바를 상대로 직접 선보인 나루토 록 리 체술 스탠스 도발! 한 손은 수평으로 펼쳐 손짓하고 뒷손은 옆구리에 수납한 자세에서 곧장 돌진해 바디-안면 2연속 체술 콤보를 꽂는다.',
    beats: [b('feint', 18, 1, 1, 2), b('straight', 42, 3, 1, 3), b('straight', 58, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [18, '★나루토 록 리 체술 도발! ("덤벼 봐")'],
      [42, '★1타 · 고속 리드 바디 찌르기!'],
      [58, '★2타 · 203cm 스나이퍼 크로스!!'],
      [105, '스탠스 복귀'],
    ],
    afterimage: { windows: [[38, 46], [54, 64]], trails: [[3, '#14532d', .24], [1, '#22c55e', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-adesanya-death-note',
    ownerId: 'adesanya',
    ownerKo: '이스라엘 아데산야',
    ko: '[아데산야] UFC 243 데스노트 이름 적기 도발 → 44.5" 스나이퍼 하이킥!!',
    tier: 6,
    count: 108,
    description: 'UFC 243 워크아웃 바이럴 밈! 16비트 검은 데스노트 수첩에 상대의 이름을 써넣고 여유롭게 미소 지은 직후, 44.5인치 뒷발 스나이퍼 하이킥으로 턱을 강타한다.',
    beats: [b('feint', 24, 1, 0, 2), b('high', 56, 4, 1, 6)],
    poses: [
      [0, '대치'],
      [16, '★데스노트 펼치기'],
      [26, '★상대 이름 기입 완료!'],
      [46, '스나이퍼 하이킥 체임버'],
      [56, '★필살 · 44.5" 스나이퍼 하이킥!!'],
      [107, '스탠스 복귀'],
    ],
    afterimage: { windows: [[51, 62]], trails: [[3, '#1e1b4b', .26], [1, '#dc2626', .46], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-adesanya-calf-check-tko',
    ownerId: 'adesanya',
    ownerKo: '이스라엘 아데산야',
    ko: '[아데산야] UFC 253 코스타전 · 카프킥 난타 → 체크 훅 TKO!!',
    tier: 6,
    count: 102,
    description: 'UFC 253 파울로 코스타를 무너뜨린 무예고 로우-카프킥 콤보! 날카로운 카프킥으로 상대 앞다리를 꺾어 자세를 무너뜨린 직후, 곧장 스텝인 체크 레프트 훅으로 턱을 베어 넘긴다.',
    beats: [b('calf', 28, 3, 1, 3), b('hook', 50, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [20, '카프킥 스위프 장전'],
      [28, '★1타 · 무예고 카프킥 촙!'],
      [42, '스텝인 체크 훅 장전'],
      [50, '★2타 · UFC 253 체크 훅 피니시!!'],
      [101, '스탠스 복귀'],
    ],
    afterimage: { windows: [[24, 32], [46, 56]], trails: [[3, '#0e7490', .24], [1, '#eab308', .44], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-adesanya-flying-knee-whip',
    ownerId: 'adesanya',
    ownerKo: '이스라엘 아데산야',
    ko: '[아데산야] 193cm 스위치 플라잉 스피어 니 → 203cm 카운터 크로스!!',
    tier: 6,
    count: 100,
    description: '193cm 탄력적인 스위치 도약으로 공중 시저 플라잉 스피어 니를 턱에 꽂아 넣은 뒤, 양발 평발 착지와 동시에 80인치 리치 오른손 스나이퍼 스트레이트로 마무리한다.',
    beats: [b('knee', 30, 4, 1, 4), b('straight', 58, 4, 0, 6)],
    poses: [
      [0, '대치'],
      [14, '저중심 스위치 압착'],
      [30, '★1타 · 193cm 플라잉 스피어 니!!'],
      [42, '평발 착지·장전'],
      [58, '★2타 · 203cm 스나이퍼 크로스!!'],
      [99, '스탠스 복귀'],
    ],
    afterimage: { windows: [[24, 34], [54, 63]], trails: [[3, '#0e7490', .24], [1, '#38bdf8', .44], [1, '#fef08a', .40]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// A0. sig-adesanya-bow-arrow-ko (124F · straight@34, hook@48, feint@88)
//     UFC 287 Pereira Revenge: Cage Shell Bait -> Double Right Counter -> 3-Shot Bow & Arrow!!
// ═════════════════════════════════════════════════════════════════════════════
function sigAdesanyaBowArrowKo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 110, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));

  // Defender: rocked at F34 (1st right), knocked back at F48 (2nd right), AND progressively jolted backward by EACH of the 3 arrows (F70, F82, F94)!
  const hit1 = clean ? (f < 34 ? 0 : f <= 46 ? (f <= 39 ? 1.0 : 0.72) : 0) : 0;
  const hit2 = clean ? (f < 48 ? 0 : f <= 66 ? 1.0 : 0.55 * (1 - phase(f, 96, 108))) : 0;
  const arrHit1 = clean ? pulse(f, 69, 71, 75) : 0;
  const arrHit2 = clean ? pulse(f, 81, 83, 87) : 0;
  const arrHit3 = clean ? pulse(f, 93, 95, 104) : 0;
  const arrJolt = Math.max(arrHit1, arrHit2, arrHit3);
  const bFly = clean
    ? (whipEase(phase(f, 35, 42)) * 8
       + whipEase(phase(f, 49, 60)) * 18
       + whipEase(phase(f, 70, 74)) * 5
       + whipEase(phase(f, 82, 86)) * 6
       + whipEase(phase(f, 94, 99)) * 7) * (1 - ease(phase(f, 104, 114)))
    : 0;
  const bEv = evade ? phase(f, 26, 34) * (1 - phase(f, 82, 96)) : 0;
  const bGp = guard ? (pulse(f, 31, 35, 44) * 0.8 + pulse(f, 45, 49, 64)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (5 * hit1 + 6 * hit2 + 5 * arrJolt - 5 * Math.sin(Math.PI * phase(f, 49, 60))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-18 * hit1 - 22 * hit2 - 18 * arrJolt) : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-16 * hit1 - 18 * hit2 - 18 * arrJolt) : 0 });
  if (clean && (hit1 > 0.35 || hit2 > 0.35 || arrJolt > 0.30)) snapHead(b, -2.8 * Math.max(hit1, hit2, arrJolt), -2.2 * Math.max(hit1, hit2, arrJolt));

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[35, 42, bf0 + d * 8, 3.4], [49, 60, bf0 + d * 26, 4.8], [70, 74, bf0 + d * 31, 3.4], [82, 86, bf0 + d * 37, 3.4], [94, 99, bf0 + d * 44, 4.0], [104, 113, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[37, 44, bf1 + d * 8, 3.4], [51, 62, bf1 + d * 26, 4.4], [72, 76, bf1 + d * 31, 3.4], [84, 88, bf1 + d * 37, 3.4], [96, 101, bf1 + d * 44, 3.8], [105, 114, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 28, 4.2], [82, 94, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 28, 4.2], [84, 96, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[32, 40, bf0 + d * 5, 3.4], [46, 54, bf0 + d * 10, 3.4], [76, 88, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[34, 42, bf1 + d * 5, 3.4], [48, 56, bf1 + d * 10, 3.4], [78, 90, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 28 && f <= 66) {
    const gw = pulse(f, 28, 36, 66);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08 || arrJolt > 0.15)) {
    const showSpark = (f >= 34 && f <= 41) || (f >= 48 && f <= 57) || arrJolt > 0.25;
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 98, 108)), R);
    b.hurt = showSpark ? 1 : 0;
    b.expression = showSpark ? 'hurt' : 'fierce';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker:
  //   F4..23  : "Play Possum" high shell bait leaning slightly back (-8 deg)
  //   F23..38 : 1st lightning rear right counter (j=0, straight@34)
  //   F38..55 : 2nd crushing rear right overhand (j=0, hook@48)
  //   F56..104: Dynamic 3-Shot UFC 287 BOW & ARROW! Full body coil on draw (-9deg, rear knee flex, drawing hand pulled back!)
  //             -> snappy release recoil (+6deg, drawing hand whips back-down!) across 3 progressive shots (high -> level -> down)!
  const shellW = phase(f, 4, 12) * (1 - phase(f, 22, 27));
  const coil1 = coilEase(phase(f, 22, 29)) * (1 - phase(f, 29, 34));
  const punch1 = f < 29 ? 0 : (f <= 38 ? whipEase(phase(f, 29, 34)) : 1 - ease(phase(f, 38, 42)));
  const coil2 = coilEase(phase(f, 38, 43)) * (1 - phase(f, 43, 48));
  const punch2 = f < 43 ? 0 : (f <= 54 ? whipEase(phase(f, 43, 48)) : 1 - ease(phase(f, 54, 60)));
  const bowW = phase(f, 57, 62) * (1 - phase(f, 100, 106));

  // Per-shot dynamic archery rhythm (ZERO 6-frame dead hold!)
  const shotIdx = f < 74 ? 0 : f < 86 ? 1 : 2;
  const localF = f - (62 + shotIdx * 12);
  const drawT = (f >= 60 && f <= 101 && localF >= 0 && localF < 6) ? ease(localF / 6) : 0;
  const released = (f >= 60 && f <= 101 && localF >= 6 && localF <= 12);
  const relT = released ? Math.min(1, (localF - 6) / 3) : 0;
  const flyT = released ? (localF - 6) / 4.2 : 0;

  const stepIn = whipEase(phase(f, 22, 33)) * (1 - ease(phase(f, 52, 61)));
  const bowShift = (-3.5 * drawT + 2.5 * relT) * bowW;
  const aX = a0.hip[0] + d * (-5 * shellW + strikeDist * stepIn + 3 * punch2 + bowShift);
  const aY = a0.hip[1] + (3.2 * shellW + 3.0 * coil1 + 3.8 * coil2 + 2.5 * punch2 + (3.4 * drawT - 1.2 * relT) * bowW) * aLeg;
  const aLean = -8 * shellW - 8 * coil1 + 13 * punch1 - 10 * coil2 + 16 * punch2 + (-9.5 * drawT + 5.5 * relT) * bowW;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * coil1 + 12 * punch1 - 12 * coil2 + 15 * punch2 + (-8 * drawT + 6 * relT) * bowW, headDelta: -aLean * 0.25 });
  a.hipYaw = -0.26 * coil1 + 0.34 * punch1 - 0.34 * coil2 + 0.42 * punch2 + (-0.28 * drawT + 0.16 * relT) * bowW;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[22, 33, af0 + d * strikeDist, 3.8], [52, 61, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[24, 35, af1 + d * (strikeDist - 4), 3.4], [54, 62, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = izzyGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 36, a.head[1] + 2];

  if (f >= 4 && f < 23) {
    // Tight UFC 287 cage shell guard bait (hands high near brow/temples inviting opponent forward!)
    const sh0 = plus(a.shoulders[0], d * 6.5, -5.0);
    const sh1 = plus(a.shoulders[1], d * 9.5, -5.5);
    setArmAnatomical(a, a0, 0, mix(g0W, sh0, shellW), plus(a.shoulders[0], -d * 3, 14), R);
    setArmAnatomical(a, a0, 1, mix(g1W, sh1, shellW), plus(a.shoulders[1], d * 4, 13), R);
  } else if (f >= 23 && f < 57) {
    // Double UFC 287 Right Counter (j=0 foreground arm!) -> crystal-clear same-arm 2-punch sequence!
    const cockPt = plus(a.shoulders[0], -d * 10.5, 9.5);
    const h0Pt = f < 29 ? mix(g0W, cockPt, coil1)
      : f < 38 ? mix(cockPt, jawT, punch1)
      : f < 43 ? mix(jawT, cockPt, coil2)
      : mix(cockPt, jawT, punch2);
    const isHit1 = clean && f === 34;
    const isHit2 = clean && (f === 48 || f === 49);
    applySigPunch(a, a0, 0, h0Pt, plus(a.shoulders[0], -d * 11, 13), {
      stretch: isHit2 ? 0.17 : isHit1 ? 0.12 : 0,
      gloveLen: isHit2 ? (f === 48 ? 1.48 : 1.22) : isHit1 ? 1.32 : 1,
      drive: Math.max(punch1, punch2), sakuga: isHit1 || isHit2,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 10, 4), Math.max(punch1, punch2)), g1P, R);
  } else if (f >= 57 && f <= 104) {
    // ICONIC UFC 287 3-SHOT BOW & ARROW CELEBRATION (Progressive aim high -> level -> down + full draw-to-release arm follow-through!)
    const aimDeg = shotIdx === 0 ? -4 : shotIdx === 1 ? 1 : 6;
    const bowYOff = shotIdx === 0 ? 4.5 : shotIdx === 1 ? 6.0 : 8.5;
    const bowHold = plus(a.shoulders[1], d * (24.0 + 1.5 * relT), bowYOff + 2.0 * relT);
    // Rear drawing glove stays level with bow handle BELOW CHIN (0px chin clip!), pulls back deep on draw & whips low-back on release!
    const drawRest = plus(a.shoulders[0], d * 12, bowYOff);
    const drawFull = plus(a.shoulders[0], -d * 5.0, bowYOff + 0.5);
    const releaseFollow = plus(a.shoulders[0], -d * 11.0, bowYOff + 7.0);
    const rHand = f < 62 ? mix(g0W, drawRest, phase(f, 57, 62))
      : released ? mix(drawFull, releaseFollow, relT)
      : mix(drawRest, drawFull, drawT);

    setArmAnatomical(a, a0, 1, mix(g1W, bowHold, bowW), plus(a.shoulders[1], d * 6, 14), R);
    setArmAnatomical(a, a0, 0, mix(g0W, rHand, bowW), plus(a.shoulders[0], -d * 10, 14), R);

    if (f >= 60 && f <= 101) {
      const drawPx = Math.max(0, Math.min(34, (a.hands[1][0] - a.hands[0][0]) * d - 2));
      a.adesanyaProp = {
        kind: 'bowArrow',
        x: a.hands[1][0],
        y: a.hands[1][1],
        drawPx: released ? 0 : Math.max(4, drawPx),
        released,
        flyT,
        angle: aimDeg,
      };
    }
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 28 && f <= 56) { a.expression = 'fierce'; a.roar = f >= 44 ? 1 : 0; }
  else if (f >= 60 && f <= 102) { a.expression = f >= 88 ? 'fierce' : 'startle'; a.roar = f >= 90 && f <= 98 ? 1 : 0; }
  else a.expression = 0;

  if (f >= 108) {
    const bt = phase(f, 108, 123);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f >= 60 ? a.fists[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 34 || f === 48 || f === 49)
    ? { phase: f === 49 ? 1 : 0, ink: '#0b1220', accent: f === 48 ? '#38bdf8' : '#eab308', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.06 } : null;
  const defenderFlash = clean ? (f === 34 ? 0.80 : f === 48 ? 0.96 : f === 49 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 35 && f <= 37) || (f >= 49 && f <= 54)) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && (f === 34 || f === 48) ? (f === 48 ? { sx: 0.84, sy: 1.16 } : { sx: 0.90, sy: 1.10 }) : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// A1. sig-adesanya-question-mark (81F · feint@23, high@47) — Canonical Question Mark Kick!
// ═════════════════════════════════════════════════════════════════════════════
function sigAdesanyaQuestionMark(data, looks, f, beat, response, R) {
  const { clonePose, restPair } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield';
  const cf = Math.min(f, CANON_QUESTION_KICK_ADESANYA.count - 1);
  const cBeat = CANON_QUESTION_KICK_ADESANYA.beats[cf < 37 ? 0 : 1];
  const raw = sampleStrike(data, looks, CANON_QUESTION_KICK_ADESANYA, cf, cBeat, { response });
  const a = clonePose(raw.poses[0]);
  const b = clonePose(raw.poses[1]);
  enforcePairElbows(a, a0, b, b0, R);

  if (f >= 20 && f <= 56) {
    a.expression = 'fierce';
    if (f >= 43 && f <= 53) a.roar = 1;
  } else {
    a.expression = 0;
  }
  if (clean && f >= 47 && f <= 62) {
    b.hurt = 1;
    b.expression = 'hurt';
  }

  const point = raw.point || a.feet[0].slice();
  const impactFrame = clean && (f === 47 || f === 48)
    ? { phase: f - 47, ink: '#0b1220', accent: f === 47 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 } : null;
  const defenderFlash = clean ? (f === 47 ? 0.95 : f === 48 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && f >= 48 && f <= 53 ? (f % 2 ? 2.2 : -1.9) : 0;
  const defenderSquash = clean && f === 47 ? { sx: 0.85, sy: 1.15 } : null;
  return { ...raw, poses: [a, b], point, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response };
}

// ═════════════════════════════════════════════════════════════════════════════
// A2. sig-adesanya-matrix-pull (100F · feint@18, straight@36, hook@52)
//     UFC 243 Whittaker KO: Matrix Neo Lean-Back Evade -> Rear Pull-Counter -> Lead Check Hook!!
// ═════════════════════════════════════════════════════════════════════════════
function sigAdesanyaMatrixPull(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));

  // Defender lunges forward with a jab at F10..24 (which Adesanya Neo-dodges!), then gets nailed by Pull-Counter F36 & Check Hook F52!
  const bLunge = pulse(f, 8, 18, 28);
  const hit1 = clean ? (f < 36 ? 0 : f <= 50 ? 0.92 : 0) : 0;
  const hit2 = clean ? (f < 52 ? 0 : f <= 66 ? 1.0 : pulse(f, 51, 66, 82)) : 0;
  const bFly = clean ? (whipEase(phase(f, 37, 45)) * 6 + whipEase(phase(f, 53, 68)) * 30) * (1 - ease(phase(f, 76, 88))) : 0;
  const bEv = evade ? phase(f, 28, 36) * (1 - phase(f, 70, 84)) : 0;
  const bGp = guard ? (pulse(f, 33, 37, 46) * 0.8 + pulse(f, 49, 53, 68)) : 0;

  const bX = b0.hip[0] + d * (-12 * bLunge + (clean ? bFly : evade ? 28 * bEv : 10 * bGp));
  const bY = b0.hip[1] + (2.5 * bLunge + (clean ? (5 * hit1 + 7 * hit2 - 6 * Math.sin(Math.PI * phase(f, 53, 66))) : guard ? 4 * bGp : 0)) * bLeg;
  const bLean = 12 * bLunge + (clean ? (-18 * hit1 - 30 * hit2) : evade ? -16 * bEv : -10 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-16 * hit1 - 24 * hit2) : 0 });
  if (clean && (hit1 > 0.35 || hit2 > 0.35)) snapHead(b, -3.0 * Math.max(hit1, hit2), -2.2 * Math.max(hit1, hit2));

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[8, 18, bf0 - d * 12, 3.4], [22, 30, bf0, 3.4], [37, 45, bf0 + d * 6, 3.4], [53, 67, bf0 + d * 36, 5.2], [76, 87, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[10, 20, bf1 - d * 10, 3.4], [24, 32, bf1, 3.4], [39, 47, bf1 + d * 6, 3.4], [55, 69, bf1 + d * 36, 4.8], [78, 88, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[8, 18, bf0 - d * 10, 3.4], [26, 36, bf0 + d * 28, 4.2], [70, 83, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[10, 20, bf1 - d * 8, 3.4], [28, 38, bf1 + d * 28, 4.2], [72, 85, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[8, 18, bf0 - d * 10, 3.4], [24, 32, bf0, 3.4], [49, 58, bf0 + d * 10, 3.6], [70, 82, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[10, 20, bf1 - d * 8, 3.4], [26, 34, bf1, 3.4], [51, 60, bf1 + d * 10, 3.6], [72, 84, bf1, 3.6]], f, R), R);
  }

  if (f >= 8 && f <= 26 && bLunge > 0.08) {
    // Defender throws committed lead jab straight over Adesanya's Neo-dodged chin!
    const whiffT = [a0.head[0] + d * 14, a0.head[1] + 2];
    setArmAnatomical(b, b0, 1, mix(plus(b.shoulders[1], -d * 14, 6), whiffT, bLunge), plus(b.shoulders[1], d * 5, 13), R);
    setArmAnatomical(b, b0, 0, plus(b.shoulders[0], -d * 8, 4), plus(b.shoulders[0], d * 6, 13), R);
    b.expression = 'fierce';
  } else if (guard && f >= 30 && f <= 70) {
    const gw = pulse(f, 30, 42, 70);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -1), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -1), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08)) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 70, 84)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker: Matrix Neo Lean-Back (F8..25) -> Rear Pull-Counter Right (j=0, F36) -> Lead Check Hook Left (j=1, F52)!
  const neoW = coilEase(phase(f, 8, 18)) * (1 - phase(f, 20, 27));
  const rhSnap = f < 27 ? 0 : (f <= 41 ? whipEase(phase(f, 27, 36)) : 1 - ease(phase(f, 41, 47)));
  const hkCoil = coilEase(phase(f, 41, 47)) * (1 - phase(f, 47, 52));
  const hkSnap = f < 47 ? 0 : (f <= 62 ? whipEase(phase(f, 47, 52)) : 1 - ease(phase(f, 62, 74)));
  const ret = ease(phase(f, 68, 84));

  const stepFwd = whipEase(phase(f, 25, 36)) * (1 - ret);
  const aX = a0.hip[0] + d * (-6.5 * neoW + strikeDist * stepFwd + 3 * hkSnap);
  const aY = a0.hip[1] + (5.0 * neoW + 2.5 * rhSnap + 3.2 * hkCoil + 2.2 * hkSnap) * aLeg;
  const aLean = -23.0 * neoW + 14.0 * rhSnap - 8.0 * hkCoil + 15.0 * hkSnap;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -12 * neoW + 14 * rhSnap - 10 * hkCoil + 16 * hkSnap, headDelta: -aLean * 0.30 });
  a.hipYaw = -0.30 * neoW + 0.36 * rhSnap - 0.30 * hkCoil + 0.40 * hkSnap;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[25, 36, af0 + d * strikeDist, 3.8], [68, 82, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[27, 38, af1 + d * (strikeDist - 4), 3.4], [70, 84, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = izzyGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 36, a.head[1] + 2];

  if (f >= 8 && f < 27) {
    // Classic Neo Matrix lean-back: hands relaxed low-out balancing the deep rear bend (0% face cover!)
    const n0 = plus(a.shoulders[0], -d * 9.5, 11.0); // Rear hand ALREADY loaded for Pull-Counter!
    const n1 = plus(a.shoulders[1], d * 15.0, 12.0);
    setArmAnatomical(a, a0, 0, mix(g0W, n0, neoW), plus(a.shoulders[0], -d * 10, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, n1, neoW), plus(a.shoulders[1], d * 4, 15), R);
  } else if (f >= 27 && f < 43) {
    // Explosive Rear Right Pull-Counter (j=0) flowing seamlessly straight out of Neo coil!
    const fromRear = plus(a.shoulders[0], -d * 9.5, 10.5);
    applySigPunch(a, a0, 0, mix(fromRear, jawT, rhSnap), plus(a.shoulders[0], -d * 10, 13), {
      stretch: clean && f === 36 ? 0.14 : 0, gloveLen: clean && f === 36 ? 1.38 : 1, drive: rhSnap, sakuga: clean && f === 36,
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 10, 5), rhSnap), g1P, R);
  } else if (f >= 43 && f <= 74) {
    // UFC 243 Finishing Lead Left Check Hook (j=1) — clearly visible mid-pocket coil before snapping across jaw!
    const hookCock = plus(a.shoulders[1], d * 9.5, 9.0);
    const h1Pt = f < 47 ? mix(plus(a.shoulders[1], d * 10, 5), hookCock, hkCoil) : mix(hookCock, jawT, hkSnap);
    applySigPunch(a, a0, 1, h1Pt, plus(a.shoulders[1], d * 2, 13), {
      stretch: clean && (f === 52 || f === 53) ? 0.17 : 0, gloveLen: clean && f === 52 ? 1.48 : clean && f === 53 ? 1.22 : 1,
      drive: hkSnap, sakuga: clean && (f === 52 || f === 53),
    }, R);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 4, 6), Math.max(hkCoil, hkSnap)), g0P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 10 && f <= 26) a.expression = 'startle';
  else if (f >= 30 && f <= 62) { a.expression = 'fierce'; a.roar = f >= 49 ? 1 : 0; }
  else a.expression = 0;

  if (f >= 84) {
    const bt = phase(f, 84, 99);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f >= 46 ? a.fists[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 36 || f === 52 || f === 53)
    ? { phase: f === 53 ? 1 : 0, ink: '#0b1220', accent: f === 52 ? '#eab308' : '#38bdf8', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.10 } : null;
  const defenderFlash = clean ? (f === 36 ? 0.80 : f === 52 ? 0.96 : f === 53 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 37 && f <= 39) || (f >= 53 && f <= 57)) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && (f === 36 || f === 52) ? (f === 52 ? { sx: 0.84, sy: 1.16 } : { sx: 0.90, sy: 1.10 }) : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// A3. sig-adesanya-rock-lee-combo (106F · feint@18, body@42, straight@58)
//     UFC 234 Anderson Silva Viral Meme: Rock Lee Naruto Taijutsu Stance -> 2-Hit Flurry!!
// ═════════════════════════════════════════════════════════════════════════════
function sigAdesanyaRockLeeCombo(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(15, baseGap - 48 * aLeg));

  const hit1 = clean ? (f < 42 ? 0 : f <= 56 ? 0.88 : 0) : 0;
  const hit2 = clean ? (f < 58 ? 0 : f <= 72 ? 1.0 : pulse(f, 57, 72, 88)) : 0;
  const bFly = clean ? (whipEase(phase(f, 43, 50)) * 7 + whipEase(phase(f, 59, 74)) * 28) * (1 - ease(phase(f, 80, 92))) : 0;
  const bEv = evade ? phase(f, 34, 42) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? (pulse(f, 39, 43, 52) * 0.8 + pulse(f, 55, 59, 72)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (4 * hit1 + 7 * hit2 - 6 * Math.sin(Math.PI * phase(f, 59, 72))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-14 * hit1 - 30 * hit2) : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-14 * hit1 - 24 * hit2) : 0 });
  if (clean && (hit1 > 0.35 || hit2 > 0.35)) snapHead(b, -2.8 * Math.max(hit1, hit2), -2.2 * Math.max(hit1, hit2));

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[43, 50, bf0 + d * 7, 3.4], [59, 73, bf0 + d * 35, 5.2], [80, 91, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[45, 52, bf1 + d * 7, 3.4], [61, 75, bf1 + d * 35, 4.8], [82, 92, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 28, 4.2], [76, 89, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 28, 4.2], [78, 91, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[40, 48, bf0 + d * 5, 3.4], [56, 64, bf0 + d * 10, 3.6], [76, 88, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[42, 50, bf1 + d * 5, 3.4], [58, 66, bf1 + d * 10, 3.6], [78, 90, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 36 && f <= 74) {
    const gw = pulse(f, 36, 46, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (hit1 > 0.08 || hit2 > 0.08)) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 76, 90)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker:
  //   F5..29 : ICONIC ROCK LEE NARUTO TAIJUTSU STANCE! Deep crouch forward reach (F12) -> lively rising "Come on!" wave (F20) -> blitz!
  //   F30..48: Lightning blitz step + crisp Lead Taijutsu Jab to JAW (j=1, straight@42 -> 100% matched face impact!)
  //   F48..70: Clear visible rear-shoulder coil (0% hidden behind hip!) -> explosive 203cm straight sniper cross (j=0, straight@58)!
  const leeW = phase(f, 5, 11) * (1 - phase(f, 26, 32));
  const waveBack = Math.max(0, -Math.cos(phase(f, 12, 26) * Math.PI * 2)) * leeW; // 0 @ F12 (deep low reach) -> 1 @ F19 (rising wave!)
  const bdSnap = f < 34 ? 0 : (f <= 46 ? whipEase(phase(f, 34, 42)) : 1 - ease(phase(f, 46, 51)));
  const crCoil = coilEase(phase(f, 46, 53)) * (1 - phase(f, 53, 58));
  const crSnap = f < 53 ? 0 : (f <= 68 ? whipEase(phase(f, 53, 58)) : 1 - ease(phase(f, 68, 80)));
  const ret = ease(phase(f, 74, 90));

  const stepFwd = whipEase(phase(f, 30, 41)) * (1 - ret);
  const aX = a0.hip[0] + d * (strikeDist * stepFwd + 3 * crSnap - 2.5 * waveBack);
  const aY = a0.hip[1] + ((7.2 - 4.8 * waveBack) * leeW + 3.0 * bdSnap + 3.5 * crCoil + 2.5 * crSnap) * aLeg;
  const aLean = (10.0 - 14.0 * waveBack) * leeW + 12.0 * bdSnap - 8.0 * crCoil + 16.0 * crSnap;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * crCoil + 14 * crSnap, headDelta: -aLean * 0.28 });
  a.hipYaw = -0.26 * leeW + 0.24 * bdSnap - 0.30 * crCoil + 0.42 * crSnap;

  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[30, 41, af0 + d * strikeDist, 3.8], [74, 88, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[32, 43, af1 + d * (strikeDist - 4), 3.4], [76, 90, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = izzyGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 36, a.head[1] + 2];

  if (f >= 5 && f < 32) {
    // Exact UFC 234 Rock Lee Naruto Taijutsu Pose: low extended forward reach (F12) -> lively rising beckon wave (F19)!
    const leeLead = mix(plus(a.shoulders[1], d * 27.0, 4.0), plus(a.shoulders[1], d * 14.5, -8.5), waveBack);
    const leeRear = plus(a.shoulders[0], -d * 6.0, 11.5);
    setArmAnatomical(a, a0, 1, mix(g1W, leeLead, leeW), plus(a.shoulders[1], d * 6, 13), R);
    setArmAnatomical(a, a0, 0, mix(g0W, leeRear, leeW), plus(a.shoulders[0], -d * 10, 13), R);
    a.handGrip = [0.0, 0.85 * leeW];
  } else if (f >= 32 && f < 49) {
    // Lightning Lead Taijutsu Jab straight to JAW (j=1 -> 100% matched face impact!) while rear glove stays clearly visible outside shoulder!
    const jabCock = plus(a.shoulders[1], d * 9, 4);
    const h1Pt = f < 36 ? mix(plus(a.shoulders[1], d * 20, 4), jabCock, phase(f, 32, 36)) : mix(jabCock, jawT, bdSnap);
    applySigPunch(a, a0, 1, h1Pt, plus(a.shoulders[1], d * 3, 14), {
      stretch: clean && f === 42 ? 0.14 : 0, gloveLen: clean && f === 42 ? 1.36 : 1, drive: bdSnap, sakuga: clean && f === 42,
    }, R);
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], -d * 8.0, 6.0), plus(a.shoulders[0], -d * 10, 14), R);
  } else if (f >= 49 && f <= 80) {
    // Clean textbook rear-shoulder windup (ZERO chicken-wing kink!) -> explosive 203cm Sniper Straight Cross (j=0)!
    const cockRear = plus(a.shoulders[0], -d * 8.0, 8.5);
    const h0Pt = f < 53 ? mix(plus(a.shoulders[0], -d * 8.0, 6.0), cockRear, crCoil) : mix(cockRear, jawT, crSnap);
    applySigPunch(a, a0, 0, h0Pt, plus(a.shoulders[0], -d * 10, 16), {
      stretch: clean && (f === 58 || f === 59) ? 0.18 : 0, gloveLen: clean && f === 58 ? 1.50 : clean && f === 59 ? 1.24 : 1,
      drive: crSnap, sakuga: clean && (f === 58 || f === 59),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 10, 4), Math.max(crCoil, crSnap)), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 8 && f <= 30) a.expression = 'startle';
  else if (f >= 36 && f <= 68) { a.expression = 'fierce'; a.roar = f >= 55 ? 1 : 0; }
  else a.expression = 0;

  if (f >= 90) {
    const bt = phase(f, 90, 105);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f >= 52 ? a.fists[0].slice() : a.fists[1].slice();
  const impactFrame = clean && (f === 42 || f === 58 || f === 59)
    ? { phase: f === 59 ? 1 : 0, ink: '#0a140d', accent: f === 58 ? '#22c55e' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.05 } : null;
  const defenderFlash = clean ? (f === 42 ? 0.78 : f === 58 ? 0.96 : f === 59 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 43 && f <= 45) || (f >= 59 && f <= 63)) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && (f === 42 || f === 58) ? (f === 58 ? { sx: 0.84, sy: 1.16 } : { sx: 0.90, sy: 1.10 }) : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// A4. sig-adesanya-death-note (108F · feint@24, high@56 h6)
//     UFC 243 Walkout Viral Meme: 16-Bit Death Note Name-Write -> 44.5" Rear Sniper Head Kick!!
// ═════════════════════════════════════════════════════════════════════════════
function sigAdesanyaDeathNote(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 92, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Clean sniper kick spacing: clean foot-to-foot clearance in F4/F5 + high open-air knee chamber + 100% FLUSH jaw contact at F56!
  const kickDist = Math.round(Math.max(16, baseGap - 45 * aLeg));

  // Immediate flush contact impact at F56 (moderate initial snap so foot stays buried in jaw!) -> deeper recoil whip F57..68 -> smooth +20px stagger!
  const hitW = clean ? (f < 56 ? 0 : f === 56 ? 0.56 : f <= 68 ? 1.0 : pulse(f, 55, 68, 86)) : 0;
  const bFly = clean ? (f === 56 ? 2 : whipEase(phase(f, 56, 70)) * 20) * (1 - ease(phase(f, 76, 92))) : 0;
  const bEv = evade ? phase(f, 46, 55) * (1 - phase(f, 76, 90)) : 0;
  const bGp = guard ? pulse(f, 53, 57, 72) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 12 * bGp);
  const bY = b0.hip[1] + (clean ? (5.5 * hitW - 7.0 * Math.sin(Math.PI * phase(f, 57, 70))) * bLeg : guard ? 5 * bGp * bLeg : 0);
  const bLean = clean ? -26 * hitW : evade ? -16 * bEv : -12 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -22 * hitW : 0 });
  if (clean && hitW > 0.35) snapHead(b, -2.6 * hitW, -2.0 * hitW);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[57, 69, bf0 + d * 20, 5.0], [76, 91, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[58, 70, bf1 + d * 20, 4.6], [78, 92, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[46, 55, bf0 + d * 28, 4.2], [76, 89, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[48, 57, bf1 + d * 28, 4.2], [78, 91, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[53, 61, bf0 + d * 12, 3.8], [74, 86, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[55, 63, bf1 + d * 12, 3.8], [76, 88, bf1, 3.8]], f, R), R);
  }

  if (guard && f >= 48 && f <= 74) {
    const gw = pulse(f, 48, 56, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, -2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, -2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && hitW > 0.08) {
    // Keep BOTH defender arms clearly visible in stagger (far hand flails out-forward so it NEVER vanishes behind torso!)
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 15, -1), plus(b.shoulders[1], -d * 4, 13), ease(phase(f, 76, 90)), R);
    // Crisp impact spark strictly on contact window (F56..60) so spark NEVER lingers after leg retracts!
    b.hurt = (f >= 56 && f <= 60) ? 1 : 0;
    b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker:
  //   F5..27 : Holds rock-steady open 2-page Death Note in lead hand & writes opponent's name top-to-bottom on right page with feather quill!
  //   F28..43: Smoothly stows notebook & takes a balanced upright kickboxing stride into kicking range (F38 = upright approach, ZERO awkward lunge!)
  //   F44..51: High Muay-Thai bent-knee chamber in OPEN AIR (F50, 25+px CLEAR of undisturbed defender!)
  //   F52..58: Blistering 44.5" rear head kick landing 100% FLUSH on defender's jaw at F56 (0px air gap!)
  //   F59..70: Full-length athletic leg retraction to mat (ZERO stubby shin!) -> smooth recovery!
  const noteW = phase(f, 5, 10) * (1 - phase(f, 27, 32));
  const noteLean = 3.0 * phase(f, 5, 12) * (1 - phase(f, 26, 32));
  const chamberW = phase(f, 44, 50) * (1 - phase(f, 50, 56));
  const kickArc = pulse(f, 44, 56, 70);
  const kickSnap = f < 51 ? 0 : (f <= 58 ? whipEase(phase(f, 51, 56)) : 1 - ease(phase(f, 58, 70)));
  const ret = ease(phase(f, 74, 91));

  const stepIn = whipEase(phase(f, 28, 43)) * (1 - ret);
  const aX = a0.hip[0] + d * (kickDist * stepIn + 4.5 * kickSnap);
  const aY = a0.hip[1] + (1.8 * noteW + 1.8 * kickArc) * aLeg;
  const aLean = noteLean + 2.0 * pulse(f, 32, 38, 44) - 5.0 * chamberW - 13.0 * kickSnap;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -4 * chamberW - 8 * kickSnap, headDelta: -aLean * 0.30 });
  if (f >= 44 && f <= 70) a.hipYaw = 0.14 * chamberW + 0.28 * kickSnap;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (f >= 44 && f <= 70) {
    // Front leg (j=0) plants solidly flat; rear 44.5" leg (j=1) chambers cleanly at F50 (25+px clear!) -> flushes jaw at F56 -> full-length retraction at F64!
    placeLeg(a, a0, 0, [af0 + d * kickDist, groundY], 0, true, 18, true);
    const headY = Math.max(a.roots[1][1] - 53, clean ? b.head[1] + 1 : a.head[1] - 1);
    const kTarg = clean ? [b.head[0] - d * 0.5, headY] : guard ? [b.fists[0][0] - d * 2, headY] : [a.head[0] + d * 42, headY];
    const chamberPt = [a.hip[0] + d * 11, a.hip[1] - 6];
    const retractPt = [a.hip[0] + d * 13, groundY - 9];
    let footPt, kickExt;
    if (f <= 51) {
      const ct = whipEase(phase(f, 44, 50));
      footPt = mix([af1 + d * (kickDist - 4), groundY - 5], chamberPt, ct);
      kickExt = 0.64;
    } else if (f <= 58) {
      footPt = mix(chamberPt, kTarg, whipEase(phase(f, 51, 56)));
      kickExt = 0.99;
    } else {
      const rt = ease(phase(f, 58, 70));
      footPt = mix(kTarg, retractPt, rt);
      kickExt = 0.99 - 0.13 * rt;
    }
    setKickLeg(a, a0, 1, footPt, 14, true, 1.08, kickExt);
    a.shinOverShorts = true;
    if (clean && (f === 56 || f === 57)) {
      a.partScales = { 'knees/1': f === 56 ? 1.12 : 1.05, 'feet/1': f === 56 ? 1.22 : 1.10 };
    }
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[28, 43, af0 + d * kickDist, 4.0], [74, 89, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[30, 42, af1 + d * (kickDist - 4), 3.6], [70, 74, af1 + d * (kickDist - 4), 3.4], [76, 91, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = izzyGuardArms(a, d, plus);
  if (f >= 5 && f <= 31) {
    // Rock-steady open 2-Page Death Note held by lead glove (j=1, ZERO drift!) + rear writing glove (j=0) at right edge sweeping quill pen top-to-bottom!
    const writeT = phase(f, 10, 26);
    const bookPt = plus(a.shoulders[1], d * 10.0, 11.5);
    const penGoal = [bookPt[0] + d * (11.5 + 1.5 * writeT), bookPt[1] - 7.0 + 5.5 * writeT];
    setArmAnatomical(a, a0, 1, mix(g1W, bookPt, noteW), plus(a.shoulders[1], d * 2, 16), R);
    setArmAnatomical(a, a0, 0, mix(g0W, penGoal, noteW), plus(a.shoulders[0], -d * 1, 16), R);
    if (f >= 7 && f <= 29) {
      const lines = f < 14 ? 1 : f < 21 ? 2 : 3;
      a.adesanyaProp = { kind: 'deathNote', x: a.hands[1][0], y: a.hands[1][1], lines, penX: a.hands[0][0], penY: a.hands[0][1] };
    }
  } else if (f >= 44 && f <= 70) {
    // Crisp Muay-Thai/kickboxing athletic bent counterbalance arms (ZERO stiff hanging back-paddle!)
    const bw = phase(f, 44, 52) * (1 - phase(f, 64, 70));
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 4, 10), bw), plus(a.shoulders[0], -d * 7, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 13, 3), bw), plus(a.shoulders[1], d * 2, 14), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 7 && f <= 29) a.expression = 'startle';
  else if (f >= 34 && f <= 66) { a.expression = 'fierce'; a.roar = f >= 46 ? 1 : 0; }
  else a.expression = 0;

  if (f >= 92) {
    const bt = phase(f, 92, 107);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f >= 44 ? a.feet[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 56 || f === 57)
    ? { phase: f - 56, ink: '#0b1220', accent: f === 56 ? '#dc2626' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 } : null;
  const defenderFlash = clean ? (f === 56 ? 0.96 : f === 57 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && f >= 57 && f <= 62 ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && f === 56 ? { sx: 0.84, sy: 1.16 } : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// A5. sig-adesanya-calf-check-tko (102F · calf@28, hook@50)
//     UFC 253 Costa Destruction: Chop Calf Kick -> Stepping Check Hook TKO!!
// ═════════════════════════════════════════════════════════════════════════════
function sigAdesanyaCalfCheckTko(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(10, baseGap - 52 * aLeg));
  const step2 = Math.round(Math.max(18, baseGap - 44 * aLeg));

  const cfHit = clean ? (f < 28 ? 0 : f <= 46 ? 0.90 : 0) : 0;
  const hkHit = clean ? (f < 50 ? 0 : f <= 66 ? 1.0 : pulse(f, 49, 66, 84)) : 0;
  const bFly = clean ? (whipEase(phase(f, 29, 36)) * 5 + whipEase(phase(f, 51, 66)) * 30) * (1 - ease(phase(f, 76, 88))) : 0;
  const bEv = evade ? phase(f, 20, 28) * (1 - phase(f, 72, 86)) : 0;
  const bGp = guard ? (pulse(f, 25, 29, 38) * 0.8 + pulse(f, 47, 51, 66)) : 0;

  const bX = b0.hip[0] + d * (clean ? bFly : evade ? 28 * bEv : 10 * bGp);
  const bY = b0.hip[1] + (clean ? (6.5 * cfHit + 6 * hkHit - 6 * Math.sin(Math.PI * phase(f, 51, 64))) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (12 * cfHit - 30 * hkHit) : evade ? -16 * bEv : -10 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * cfHit - 24 * hkHit) : 0 });
  if (clean && hkHit > 0.35) snapHead(b, -3.0 * hkHit, -2.2 * hkHit);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[29, 36, bf0 + d * 5, 3.8], [51, 66, bf0 + d * 35, 5.2], [76, 87, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[31, 38, bf1 + d * 5, 3.2], [53, 68, bf1 + d * 35, 4.8], [78, 88, bf1, 4.0]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[20, 28, bf0 + d * 28, 4.2], [72, 85, bf0, 4.0]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[22, 30, bf1 + d * 28, 4.2], [74, 87, bf1, 4.0]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 4, 3.4], [48, 56, bf0 + d * 10, 3.6], [72, 84, bf0, 3.6]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 4, 3.4], [50, 58, bf1 + d * 10, 3.6], [74, 86, bf1, 3.6]], f, R), R);
  }

  if (guard && f >= 22 && f <= 68) {
    const gw = pulse(f, 22, 32, 68);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (cfHit > 0.08 || hkHit > 0.08)) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 72, 85)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const cfArc = pulse(f, 16, 28, 36);
  const hkCoil = coilEase(phase(f, 38, 45)) * (1 - phase(f, 45, 50));
  const hkSnap = f < 45 ? 0 : (f <= 60 ? whipEase(phase(f, 45, 50)) : 1 - ease(phase(f, 60, 72)));
  const ret = ease(phase(f, 72, 86));

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 4, 15)) + (step2 - step1) * whipEase(phase(f, 36, 44)) + 3 * hkSnap) * (1 - ret);
  const aY = a0.hip[1] + (2.0 * cfArc + 3.8 * hkCoil + 2.4 * hkSnap) * aLeg;
  const aLean = -8 * cfArc - 9 * hkCoil + 16 * hkSnap;
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: -10 * hkCoil + 15 * hkSnap, headDelta: -aLean * 0.28 });
  if (f >= 38 && f <= 66) a.hipYaw = -0.34 * hkCoil + 0.42 * hkSnap;

  const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
  if (f >= 16 && f <= 36) {
    placeLeg(a, a0, 0, [af0 + d * step1, groundY], 0, true, 18, true);
    const cfTarget = clean ? [b.knees[0][0] + d * 4.0, Math.min(136, b.knees[0][1] + 10)]
      : guard ? [b.knees[0][0] - d * 3, Math.min(136, b.knees[0][1] + 8)]
      : [a.hip[0] + d * 42, 130];
    const kProg = f < 23 ? phase(f, 16, 23) * 0.55 : f <= 31 ? 1.0 : 1 - ease(phase(f, 31, 36));
    const chamberPt = [a.hip[0] + d * 14, a.hip[1] + 14];
    const footPt = f < 23 ? mix([af1 + d * (step1 - 4), groundY - 5], chamberPt, phase(f, 16, 23)) : mix(chamberPt, cfTarget, whipEase(kProg));
    setKickLeg(a, a0, 1, footPt, 36, false, 1.08, kProg * 0.94);
    a.shinOverShorts = true;
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[4, 15, af0 + d * step1, 3.8], [36, 44, af0 + d * step2, 3.8], [72, 85, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 15, af1 + d * (step1 - 4), 3.4], [37, 45, af1 + d * (step2 - 5), 3.4], [74, 86, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = izzyGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 36, a.head[1] + 2];

  if (f >= 16 && f <= 36) {
    const bw = phase(f, 16, 25) * (1 - phase(f, 32, 36));
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 8, 12), bw), plus(a.shoulders[0], -d * 9, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 12, 3), bw), plus(a.shoulders[1], d * 2, 14), R);
  } else if (f >= 38 && f <= 72) {
    // Heavy Stepping Counter Right Hook (j=0 foreground arm!)
    const cockRear = plus(a.shoulders[0], -d * 11, 10);
    const h0Pt = f < 45 ? swingArc(g0W, cockRear, hkCoil, 8) : mix(cockRear, jawT, hkSnap);
    applySigPunch(a, a0, 0, h0Pt, plus(a.shoulders[0], -d * 11, 13), {
      stretch: clean && (f === 50 || f === 51) ? 0.17 : 0, gloveLen: clean && f === 50 ? 1.48 : clean && f === 51 ? 1.22 : 1,
      drive: hkSnap, sakuga: clean && (f === 50 || f === 51),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 9, 5), Math.max(hkCoil, hkSnap)), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 20 && f <= 62) { a.expression = 'fierce'; a.roar = f >= 46 ? 1 : 0; }
  else a.expression = 0;

  if (f >= 86) {
    const bt = phase(f, 86, 101);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f < 40 ? a.feet[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 28 || f === 50 || f === 51)
    ? { phase: f === 51 ? 1 : 0, ink: '#0b1220', accent: f === 50 ? '#eab308' : '#38bdf8', rim: '#ffffff', cx: point[0], cy: point[1], rot: f === 28 ? 0.22 : -0.08 } : null;
  const defenderFlash = clean ? (f === 28 ? 0.80 : f === 50 ? 0.96 : f === 51 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 29 && f <= 31) || (f >= 51 && f <= 55)) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && (f === 28 || f === 50) ? (f === 50 ? { sx: 0.84, sy: 1.16 } : { sx: 0.90, sy: 1.10 }) : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// A6. sig-adesanya-flying-knee-whip (100F · knee@30, straight@58)
//     193cm Switch Scissor Flying Spear Knee -> 203cm Sniper Right Cross!!
// ═════════════════════════════════════════════════════════════════════════════
function sigAdesanyaFlyingKneeWhip(data, looks, f, beat, response, R) {
  const { restPair, rigBody, shiftPose, placeLeg, setSpearKnee, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const preStep = Math.round(Math.max(10, Math.min(20, baseGap - 66 * aLeg)));
  const landDist = Math.round(Math.max(24, baseGap - 46 * aLeg));
  const kneeApexX = Math.round(Math.max(landDist + 10, baseGap - 28 * aLeg));

  const knHit = clean ? (f < 30 ? 0 : f <= 50 ? (f <= 40 ? 1.0 : 0.72) : 0) : 0;
  const rhHit = clean ? (f < 58 ? 0 : f <= 68 ? 1.0 : pulse(f, 57, 68, 84)) : 0;
  const bEv = evade ? phase(f, 18, 28) * (1 - phase(f, 68, 82)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 42) * 0.8 + pulse(f, 55, 59, 72)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (8 * whipEase(phase(f, 31, 41)) + 26 * whipEase(phase(f, 59, 70))) * (1 - ease(phase(f, 76, 86)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (-4 * pulse(f, 30, 33, 39) + 5 * knHit + 6 * rhHit) * bLeg : guard ? 4 * bGp * bLeg : 0);
  const bLean = clean ? (-22 * knHit - 30 * rhHit) : evade ? -16 * bEv : -8 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-22 * knHit - 26 * rhHit) : 0 });
  if (clean && (knHit > 0.35 || rhHit > 0.35)) snapHead(b, -3.0 * Math.max(knHit, rhHit), -2.0 * Math.max(knHit, rhHit));

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[31, 41, bf0 + d * 8, 3.6], [59, 70, bf0 + d * 34, 4.8], [76, 85, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[33, 43, bf1 + d * 8, 3.6], [61, 72, bf1 + d * 34, 4.6], [77, 86, bf1, 3.8]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 + d * 28, 3.8], [68, 80, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 + d * 28, 3.8], [70, 82, bf1, 3.8]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[29, 37, bf0 + d * 4, 3.4], [57, 65, bf0 + d * 9, 3.4], [74, 84, bf0, 3.4]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[31, 39, bf1 + d * 4, 3.4], [59, 67, bf1 + d * 9, 3.4], [76, 86, bf1, 3.4]], f, R), R);
  }

  if (guard && f >= 20 && f <= 74) {
    const gw = pulse(f, 20, 30, 74);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 2), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 2), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 30 && f <= 82) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, 4), plus(b.shoulders[0], d * 6, 15), plus(b.shoulders[1], -d * 6, 7), plus(b.shoulders[1], d * 7, 15), ease(phase(f, 72, 82)), R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const crouch = pulse(f, 6, 14, 18);
  const airT = phase(f, 17, 40);
  const jumpArc = (f >= 17 && f <= 40) ? Math.pow(Math.max(0, Math.sin(Math.PI * airT)), 0.78) : 0;
  const jumpH = jumpArc * 20 * aLeg;
  const rhCoil = coilEase(phase(f, 42, 52)) * (1 - phase(f, 52, 58));
  const rhSnap = f < 52 ? 0 : (f <= 68 ? whipEase(phase(f, 52, 58)) : 1 - ease(phase(f, 68, 79)));
  const ret = ease(phase(f, 75, 86));

  const airTravel = f < 17 ? 0
    : f <= 30 ? (kneeApexX - preStep) * whipEase(phase(f, 17, 30))
    : f <= 40 ? (kneeApexX - preStep) + (landDist - kneeApexX) * ease(phase(f, 31, 40))
    : (landDist - preStep);
  const aX = a0.hip[0] + d * (preStep * whipEase(phase(f, 2, 14)) + airTravel + 4 * rhSnap) * (1 - ret);
  const aY = a0.hip[1] + (8.5 * crouch - jumpH + settleSpring(f, 41, 2.4) + 5.0 * rhCoil + 2.5 * rhSnap) * aLeg;
  const aLean = 14 * crouch - 14 * (jumpH > 3 ? Math.sin(Math.PI * airT) : 0) - 11 * rhCoil + 16 * rhSnap;
  let a = rigBody(a0, [aX, aY], aLean, { fullBody: jumpH > 5, headDelta: -aLean * 0.34 });
  if (f >= 41 && f <= 70) a.hipYaw = -0.34 * rhCoil + 0.42 * rhSnap;

  if (f >= 17 && f <= 40) {
    const kSnap = f < 28 ? phase(f, 17, 28) * 0.62 : f <= 33 ? 1.0 : 1 - ease(phase(f, 33, 40));
    const scBack = Math.sin(Math.PI * airT);
    placeLeg(a, a0, 0, [a.hip[0] - d * (16 * scBack + 3), Math.min(134.5, a.hip[1] + 22 * aLeg)], 26 * scBack, false, 24);
    const kneeTarg = clean ? [b.chin[0] + d * 4.0, b.chin[1] + 3.0] : guard ? [b.fists[0][0] - d * 2, b.fists[0][1] + 2] : [a.head[0] + d * 25, a.head[1] + 3];
    setSpearKnee(a, a0, 1, mix(plus(a.roots[1], d * 6, 4), kneeTarg, whipEase(kSnap)));
    const b1y = a.soles[1](4, 2.3)[1];
    if (b1y > 136.8) addCleanStepLift(a, 1, b1y - 136.2);
    ensureShortsSafe(a, a0, 0, false, 16);
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[2, 14, af0 + d * preStep, 3.8], [40, 44, af0 + d * landDist, 3.8], [75, 85, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[4, 15, af1 + d * (preStep - 4), 3.4], [40, 44, af1 + d * (landDist - 5), 3.4], [76, 86, af1, 3.8]], f, R), R);
  }

  const { g0W, g0P, g1W, g1P } = izzyGuardArms(a, d, plus);
  const jawT = clean ? [b.head[0] - d * 1, b.head[1] + 4] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 36, a.head[1] + 2];

  if (f >= 17 && f <= 40) {
    const bw = Math.sin(Math.PI * airT);
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 8, 12), bw), plus(a.shoulders[0], -d * 9, 15), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 14, 0), bw), plus(a.shoulders[1], d * 3, 13), R);
  } else if (f >= 42 && f <= 79) {
    const cockRear = plus(a.shoulders[0], -d * 11, 10);
    const h0Pt = f < 52 ? mix(g0W, cockRear, rhCoil) : mix(cockRear, jawT, rhSnap);
    applySigPunch(a, a0, 0, h0Pt, plus(a.shoulders[0], -d * 11, 13), {
      stretch: clean && (f === 58 || f === 59) ? 0.17 : 0, gloveLen: clean && f === 58 ? 1.48 : clean && f === 59 ? 1.22 : 1,
      drive: rhSnap, sakuga: clean && (f === 58 || f === 59),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 9, 5), Math.max(rhCoil, rhSnap)), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 18 && f <= 66) { a.expression = 'fierce'; a.roar = f >= 26 ? 1 : 0; }
  else a.expression = 0;

  if (f >= 84) {
    const bt = phase(f, 84, 99);
    a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
    b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = f < 42 ? a.knees[1].slice() : a.fists[0].slice();
  const impactFrame = clean && (f === 30 || f === 58 || f === 59)
    ? { phase: f === 59 ? 1 : 0, ink: '#0b1220', accent: f === 30 ? '#38bdf8' : '#eab308', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.10 } : null;
  const defenderFlash = clean ? (f === 30 ? 0.88 : f === 58 ? 0.96 : f === 59 ? 0.48 : 0) : 0;
  const hitstopJitter = clean && ((f >= 31 && f <= 33) || (f >= 59 && f <= 63)) ? (f % 2 ? 2.3 : -2.0) : 0;
  const defenderSquash = clean && (f === 30 || f === 58) ? (f === 58 ? { sx: 0.84, sy: 1.16 } : { sx: 0.88, sy: 1.12 }) : null;
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// DISPATCHER
// ═════════════════════════════════════════════════════════════════════════════
export function sampleAdesanyaSignatures(data, looks, skill, f, beat, response, R) {
  const skillId = typeof skill === 'string' ? skill : skill?.id;
  switch (skillId) {
    case 'sig-adesanya-bow-arrow-ko':     return sigAdesanyaBowArrowKo(data, looks, f, beat, response, R);
    case 'sig-adesanya-question-mark':    return sigAdesanyaQuestionMark(data, looks, f, beat, response, R);
    case 'sig-adesanya-matrix-pull':      return sigAdesanyaMatrixPull(data, looks, f, beat, response, R);
    case 'sig-adesanya-rock-lee-combo':   return sigAdesanyaRockLeeCombo(data, looks, f, beat, response, R);
    case 'sig-adesanya-death-note':       return sigAdesanyaDeathNote(data, looks, f, beat, response, R);
    case 'sig-adesanya-calf-check-tko':   return sigAdesanyaCalfCheckTko(data, looks, f, beat, response, R);
    case 'sig-adesanya-flying-knee-whip': return sigAdesanyaFlyingKneeWhip(data, looks, f, beat, response, R);
    default: return null;
  }
}
