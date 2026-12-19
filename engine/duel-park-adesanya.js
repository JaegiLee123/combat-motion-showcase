// duel-park-adesanya.js — 5 Evidence-Based Bidirectional Anime Clash Scenes:
// Jun Yong Park ("The Iron Turtle" · 183cm · 73" Reach · KTT Boxing + Chain Wrestling · UFC 10W)
//   vs
// Israel Adesanya ("The Last Stylebender" · 193cm · 80" Reach · CKB Feint Kickboxing · 2x UFC MW Champ)
//
// Grounded in 0.01% Domain Mastery UFCStats + Fight-Tape Analysis (2018–2026):
//   D1. duel-park-ade-shell-vs-sniper  (152F) : Adesanya 80" jab + outside calf kick -> Park Iron Turtle high-shell march -> Imavov/Strickland jab-feint liver hook + looping overhand right!
//   D2. duel-park-ade-matrix-trap      (154F) : Park orthodox 1-2 pursuit (Rodrigues R2 tape) -> Adesanya Neo Matrix lean-back pull-counter cross & check hook -> 44.5" Question Mark Head Kick KO (Official KO #1)!
//   D3. duel-park-ade-knee-vs-takedown (158F) : Park level-change shot -> Adesanya Brunson-style upward intercepting knee -> Iron Turtle chin eats it -> Canonical Double-Leg Slam + 258-Record 2-Hit Mount GnP!
//   D4. duel-park-ade-pocket-shootout  (152F) : Pocket left hook vs counter uppercut -> SIMULTANEOUS ANIME CROSS-COUNTER (`hitVictim:'both'`) -> UFC 287 sneaky counter right -> Park deep slip + rising pocket uppercut!
//   D5. duel-park-ade-kick-catch-rnc   (158F) : Adesanya switch body kick -> Park iron kick-catch + right cross stun -> duck-under behind wild counter-hook -> Duraev/Du Plessis Standing Back-Take RNC Tap-Out!
//
// Strict Compliance:
//   - G0~G8 = 0 (Official KO #1 `buildKoCollapsePose`, zero rubber limbs, zero air whiffs in BOTH directions via `actor: 0 | 1 | 'both'`)
//   - T1~T3 = 0 (continuous `strikeWrist`, smooth pelvis-synced `applySmoothKickLeg`, monotonic forward `sampleGrapple` mount, 6F transition blends)
//   - M1/M2 = 0 (zero moonwalk via `dashFoot` + `applyFlatStepLeg` + `addCleanStepLift`)
//   - Anti-manic UFC expression discipline (no grinning, peak roar <= 15% of frames)
//   - Zero inverted elbows (`enforcePairElbows`) & 3D sandwich layers (`RNC_SANDWICH_LAYERS`, zero shorts clipping)

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { fighterParts as P, detailParts as D } from './fighter-pixels.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, idleDefGuard, exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4, actor = 0) => ({ kind, frame, power, hand, hold, actor });

// Canonical make-weight wrestling spec for Scene ③ (Intercepting Knee -> Double-Leg Slam -> 258-Record Mount GnP)
const CANON_FAULT_LINE_DUEL = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};

// Safe zero-shorts-clip 3D sandwich layers for Standing Rear-Naked Choke (RNC) back control (Scene ⑤)
// Final layer `[1, P.nearArm]` puts Adesanya's front tapping arm & bright teal glove IN FRONT of Park's choking forearm!
const RNC_SANDWICH_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [1, 63 ^ (P.head | P.nearArm)],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, P.head],
  [0, P.nearArm],
  [1, P.nearArm],
];

// ═════════════════════════════════════════════════════════════════════════════
// SHARED BIOMECHANICS HELPERS (Zero Moonwalk · Zero Inverted Elbows · T1~T3=0)
// ═════════════════════════════════════════════════════════════════════════════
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

function enforcePairElbows(a, a0, b, b0, R, skipA = false, skipB = false) {
  if (!skipA) {
    enforceAnatomicalElbow(a, a0, 0, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  }
  if (!skipB) {
    enforceAnatomicalElbow(b, b0, 0, R);
    enforceAnatomicalElbow(b, b0, 1, R);
  }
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

// Continuous 4-stage strike wrist curve (Guard -> Cock -> Whip Arc Peak -> Hold -> Guard; T1=0)
function strikeWrist(gW, cockW, targetW, f, fStart, fCock, fPeak, fHold, fEnd, R, arcDx = 0, arcDy = 0) {
  if (f <= fStart || f >= fEnd) return { pt: gW, drive: 0, active: false };
  if (f < fCock) {
    const t = coilEase(R.phase(f, fStart, fCock));
    return { pt: R.mix(gW, cockW, t), drive: 0, active: true };
  }
  if (f <= fPeak) {
    const t = whipEase(R.phase(f, fCock, fPeak));
    const base = R.mix(cockW, targetW, t);
    const bulge = 4 * t * (1 - t);
    return { pt: [base[0] + arcDx * bulge, base[1] + arcDy * bulge], drive: t, active: true };
  }
  if (f <= fHold) return { pt: targetW, drive: 1, active: true };
  const t = R.ease(R.phase(f, fHold, fEnd));
  return { pt: R.mix(targetW, gW, t), drive: 1 - t, active: true };
}

function strikePole(gP, strikeP, f, fStart, fCock, fHold, fEnd, R) {
  if (f <= fStart || f >= fEnd) return gP;
  if (f < fCock) return R.mix(gP, strikeP, R.ease(R.phase(f, fStart, fCock)));
  if (f <= fHold) return strikeP;
  return R.mix(strikeP, gP, R.ease(R.phase(f, fHold, fEnd)));
}

// Smooth anatomical kick leg (T1=0 · T2=0 · G4=0):
// Chamber pulls knee cleanly forward with shin tucked underneath, then whips straight onto target AT fHit, then retracts smoothly!
function applySmoothKickLeg(p, base, j, targetPt, f, fStart, fChamb, fHit, fHold, fEnd, R, opts = {}) {
  if (f <= fStart || f >= fEnd) return false;
  const d = p.d || 1;
  const root = p.roots[j];
  const [upper, lower] = R.legLens(base);
  const maxReach = (upper + lower) * (opts.stretch && f >= fHit && f <= fHit + 1 ? opts.stretch : 0.985);
  const restAnkle = p.ankles[j].slice();
  const chambAnkle = [
    root[0] + d * (opts.chambDx ?? 11.5),
    Math.min(BUILD_MAT_Y - 12, root[1] + (opts.chambDy ?? 14.0)),
  ];

  // Clamp target within anatomical reach (with brief 2F sakuga stretch if requested)
  let dx = targetPt[0] - root[0], dy = targetPt[1] - root[1];
  const dist = Math.hypot(dx, dy);
  let aim = targetPt.slice();
  if (dist > maxReach && dist > 0.01) {
    aim = [root[0] + (dx * maxReach) / dist, root[1] + (dy * maxReach) / dist];
  }

  let an;
  let pitch = 0;
  if (f < fChamb) {
    const t = coilEase(R.phase(f, fStart, fChamb));
    an = R.mix(restAnkle, chambAnkle, t);
    pitch = 16 * t;
  } else if (f <= fHit) {
    const t = whipEase(R.phase(f, fChamb, fHit));
    an = R.mix(chambAnkle, aim, t);
    pitch = 16 + ((opts.hitPitch ?? 28) - 16) * t;
  } else if (f <= fHold) {
    an = aim;
    pitch = opts.hitPitch ?? 28;
  } else {
    const t = R.ease(R.phase(f, fHold, fEnd));
    const midRet = R.mix(aim, chambAnkle, Math.min(1, t * 1.55));
    an = R.mix(midRet, restAnkle, Math.max(0, (t - 0.35) / 0.65));
    pitch = (opts.hitPitch ?? 28) * (1 - t);
  }

  const knee = R.anatomicalBend(root, an, upper, lower, d);
  p.knees[j] = knee;
  p.ankles[j] = an;
  const shinAng = Math.atan2(an[1] - knee[1], (an[0] - knee[0]) * d) * 180 / Math.PI;
  const footPitch = Math.max(-34, Math.min(54, shinAng - 90 + pitch));
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const rad = Math.PI / 180;
  const ballX = an[0] + (5.45 * scale * Math.cos(footPitch * rad) - 7.2 * Math.sin(footPitch * rad)) * d;
  const ballY = Math.min(BUILD_MAT_Y, an[1] + 5.45 * scale * Math.sin(footPitch * rad) + 7.2 * Math.cos(footPitch * rad));
  R.setSoleClean(p, j, [ballX, ballY], footPitch, false);
  p.ankles[j] = an;
  p.knees[j] = knee;
  if (opts.scaleFoot && f >= fHit && f <= fHit + 1) {
    const fSc = f === fHit ? opts.scaleFoot : 1 + (opts.scaleFoot - 1) * 0.45;
    const origSole = p.soles[j];
    p.soles[j] = (u, v) => {
      const q = origSole(u, v);
      return [an[0] + (q[0] - an[0]) * fSc, an[1] + (q[1] - an[1]) * fSc];
    };
    p.feet[j] = [an[0] + (p.feet[j][0] - an[0]) * fSc, an[1] + (p.feet[j][1] - an[1]) * fSc];
  }
  return true;
}

// Smooth anatomical rising knee (Brunson-style upward intercepting knee; T1=0 · G4=0)
function applyInterceptingKnee(p, base, j, kneeGoal, f, fStart, fPeak, fHold, fEnd, R) {
  if (f <= fStart || f >= fEnd) return false;
  const d = p.d || 1;
  const root = p.roots[j];
  const [upper, lower] = R.legLens(base);
  const restKnee = p.knees[j].slice();
  const restAnk = p.ankles[j].slice();

  let w = 0;
  if (f <= fPeak) w = whipEase(R.phase(f, fStart, fPeak));
  else if (f <= fHold) w = 1;
  else w = 1 - R.ease(R.phase(f, fHold, fEnd));

  // Clamp knee distance to exact thigh length
  let vx = kneeGoal[0] - root[0], vy = kneeGoal[1] - root[1];
  const vl = Math.max(0.01, Math.hypot(vx, vy));
  const peakKnee = [root[0] + (vx * upper * 0.96) / vl, root[1] + (vy * upper * 0.96) / vl];
  const knee = R.mix(restKnee, peakKnee, w);
  // Tuck shin cleanly behind & below the spear knee
  const peakAnk = [knee[0] - d * lower * 0.62, Math.min(BUILD_MAT_Y - 6, knee[1] + lower * 0.76)];
  const an = R.mix(restAnk, peakAnk, w);
  p.knees[j] = knee;
  p.ankles[j] = an;
  const rad = Math.PI / 180;
  const footPitch = 36 * w;
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const ballX = an[0] + (5.45 * scale * Math.cos(footPitch * rad) - 7.2 * Math.sin(footPitch * rad)) * d;
  const ballY = Math.min(BUILD_MAT_Y, an[1] + 5.45 * scale * Math.sin(footPitch * rad) + 7.2 * Math.cos(footPitch * rad));
  R.setSoleClean(p, j, [ballX, ballY], footPitch, false);
  p.ankles[j] = an;
  p.knees[j] = knee;
  return true;
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS — 5 Evidence-Based Bidirectional Park vs Adesanya Duels
// ═════════════════════════════════════════════════════════════════════════════
export const DUEL_PARK_ADESANYA_DEFS = [
  {
    id: 'duel-park-ade-shell-vs-sniper',
    ownerId: 'park_junyong',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ①] 80" 카프킥 스나이핑 ↔ 철거북 하이셸 돌파 · 오버핸드 역습',
    tier: 6,
    count: 152,
    description: '아데산야가 80인치 프로빙 잽과 아웃사이드 카프킥(코스타·휘태커전 정석)으로 7인치 리치 우위를 찌르지만, 박준용이 철거북 하이셸 가드로 페인트를 무시하고 전진(스트릭랜드·타바레스전 해법)해 딥 리버 바디훅 → 이마보프식 오버핸드 라이트로 역습한다.',
    beats: [
      b('straight', 18, 2, 1, 2, 1),
      b('calf', 36, 3, 1, 3, 1),
      b('body', 72, 3, 1, 3, 0),
      b('hook', 96, 4, 0, 6, 0),
    ],
    poses: [
      [0, '183cm vs 193cm 7" 리치 대치'],
      [18, '★아데산야 80" 잽 ↔ 철거북 하이셸'],
      [36, '★아데산야 아웃사이드 카프킥!'],
      [60, '박준용 페인트 무시 · 하이셸 전진'],
      [72, '★박준용 딥 리버 바디훅!'],
      [96, '★필살 · 이마보프식 오버핸드 역습!!'],
      [151, '긴장 대치 복귀'],
    ],
    afterimage: { windows: [[33, 39], [69, 76], [92, 102]], trails: [[3, '#065f46', .22], [1, '#10b981', .42], [1, '#38bdf8', .36]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-park-ade-matrix-trap',
    ownerId: 'adesanya',
    ownerKo: '아데산야 vs 박준용',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ②] 박준용 원투 맹추격 ↔ 매트릭스 풀카운터 · 물음표 킥 KO',
    tier: 6,
    count: 154,
    description: '박준용이 정통 원투 압박으로 거리를 좁히며 맹추격(로드리게스전 2R 양상)하자, 아데산야가 UFC 243 휘태커전 매트릭스 네오 후방 회피 → 풀카운터 크로스·체크 훅으로 흔든 뒤 44.5인치 물음표 헤드킥으로 공식 승인 KO(#1)를 꽂는다.',
    beats: [
      b('straight', 18, 2, 1, 2, 0),
      b('slip', 34, 1, 0, 2, 0),
      b('straight', 48, 3, 0, 3, 1),
      b('hook', 66, 4, 1, 4, 1),
      b('high', 94, 4, 0, 6, 1),
    ],
    poses: [
      [0, '옥타곤 대치'],
      [18, '★박준용 압박 리드 잽 적중!'],
      [34, '박준용 크로스 ↔ 아데산야 매트릭스 슬립!'],
      [48, '★아데산야 풀카운터 라이트 크로스!'],
      [66, '★UFC 243 스타일 체크 레프트 훅!'],
      [94, '★필살 · 44.5" 물음표 헤드킥 KO!!'],
      [126, '공식 승인 KO #1 매트 안착'],
    ],
    afterimage: { windows: [[45, 52], [63, 70], [90, 99]], trails: [[3, '#0e7490', .24], [1, '#38bdf8', .44], [1, '#fef08a', .38]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-park-ade-knee-vs-takedown',
    ownerId: 'park_junyong',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ③] 브런슨식 요격 니킥 ↔ 철거북 맷집 돌파 · 더블렉·258타 파운딩',
    tier: 6,
    count: 158,
    description: '박준용의 레벨체인지 태클을 아데산야가 UFC 230 브런슨전처럼 날카로운 상향 요격 니킥으로 정면 요격하지만, 길바닥 잡초 철턱으로 버텨낸 박준용이 그대로 193cm 아데산야를 들어 올려 슬램한 뒤 UFC 신기록(258타) 스타일 마운트 2연타 파운딩을 쏟아붓는다.',
    beats: [
      b('knee', 28, 4, 0, 4, 1),
      b('shoot', 52, 2, 0, 3, 0),
      b('lift', 72, 3, 0, 3, 0),
      b('slam', 96, 4, 0, 7, 0),
      b('pound', 124, 4, 0, 5, 0),
      b('pound', 146, 4, 0, 6, 0),
    ],
    poses: [
      [0, '레슬링 압박 대치'],
      [28, '★아데산야 브런슨식 상향 요격 니킥!'],
      [52, '철거북 맷집 돌파 · 더블렉 포획!'],
      [72, '★193cm 하이-크로치 리프트!'],
      [96, '★옥타곤 매트 슬램 폭발!!'],
      [124, '★258타 마운트 파운딩 1타!!'],
      [146, '★마운트 피니시 파운딩 2타!!'],
    ],
    afterimage: { windows: [[25, 32], [70, 99], [120, 128], [142, 150]], trails: [[3, '#065f46', .24], [1, '#10b981', .42], [1, '#38bdf8', .36]], both: true },
    slamFrames: [96, 124, 146],
  },
  {
    id: 'duel-park-ade-pocket-shootout',
    ownerId: 'park_junyong',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ④] 진흙탕 포켓 난타전 — 동시 크로스카운터 충돌 · 슬립 어퍼컷 반격',
    tier: 6,
    count: 152,
    description: '근거리 포켓에서 박준용의 숏 훅과 아데산야의 카운터 어퍼컷이 교차한 직후, 두 파이터의 오른손 강타가 동일 프레임에 정면 충돌(동시 크로스카운터)! 아데산야가 UFC 287 페레이라전 2연타 오른손으로 몰아붙이자 박준용이 2타를 깊게 슬립해 라이징 어퍼컷으로 반격한다.',
    beats: [
      b('hook', 20, 3, 1, 3, 0),
      b('upper', 36, 3, 0, 3, 1),
      b('straight', 62, 4, 0, 6, 'both'),
      b('straight', 88, 3, 0, 3, 1),
      b('upper', 114, 4, 0, 6, 0),
    ],
    poses: [
      [0, '초근접 포켓 대치'],
      [20, '★박준용 포켓 레프트 훅!'],
      [36, '★아데산야 카운터 어퍼컷!'],
      [62, '★★동시 크로스카운터 정면 충돌!!'],
      [88, '★아데산야 UFC 287 기습 오른손!'],
      [104, '박준용 2타 딥 슬립!'],
      [114, '★박준용 라이징 포켓 어퍼컷 반격!!'],
    ],
    afterimage: { windows: [[58, 67], [85, 92], [110, 119]], trails: [[3, '#065f46', .24], [1, '#fef08a', .44], [1, '#38bdf8', .40]], both: true },
    slamFrames: [],
  },
  {
    id: 'duel-park-ade-kick-catch-rnc',
    ownerId: 'park_junyong',
    ownerKo: '박준용 vs 아데산야',
    isDuelScene: true,
    duelPair: ['park_junyong', 'adesanya'],
    ko: '[박준용 vs 아데산야 ⑤] 바디킥 캐치 → 덕언더 백테이크 · 두라예프/뒤플레시식 RNC 탭아웃',
    tier: 6,
    count: 158,
    description: '아데산야의 날카로운 스위치 바디킥을 박준용이 옆구리에서 그대로 팔로 캐치한 뒤 오른손 크로스로 균형을 깨고, 아데산야의 반격 훅 아래로 덕언더 파고들어 등 뒤를 장악 — 뒤플레시(UFC 305)·두라예프전 정석 리어네이키드 초크(RNC) 탭아웃을 받아낸다.',
    beats: [
      b('round', 28, 3, 1, 3, 1),
      b('straight', 54, 4, 0, 4, 0),
      b('feint', 98, 3, 0, 4, 0),
      b('feint', 114, 4, 0, 5, 0),
    ],
    poses: [
      [0, '킥 레인지 대치'],
      [28, '★아데산야 스위치 바디킥 → 박준용 캐치!'],
      [54, '★캐치 카운터 오른손 크로스!'],
      [74, '아데산야 반격 훅 아래 덕언더 통과!'],
      [98, '★등 뒤 RNC 백초크 풀 락!'],
      [114, '★★아데산야 팔뚝 2연 탭아웃!!'],
      [157, '철거북 차분한 승리 포즈'],
    ],
    afterimage: { windows: [[25, 31], [50, 58], [94, 102]], trails: [[3, '#065f46', .24], [1, '#10b981', .44], [1, '#38bdf8', .38]], both: true },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ①: duel-park-ade-shell-vs-sniper (152F)
//   F0..24  : Adesanya (B) 80" probing jab@18 into Park (A) tight Iron Turtle high-shell!
//   F25..48 : Adesanya whips outside calf@36 onto Park's lead shin -> Park buckles cleanly!
//   F49..80 : Park ignores feint, marches in behind shell -> jab-feint@60 -> deep liver body@72!
//   F81..151: Park coils & explodes into Imavov-style looping overhand right hook@96 -> Adesanya staggers!
// ═════════════════════════════════════════════════════════════════════════════
function duelShellVsSniper(data, looks, f, beat, response, R) {
  const { restPair, rigBody, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 134, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const closeDist = Math.round(Math.max(18, baseGap - 45 * aLeg));

  // Position timelines (strictly synced with dashFoot -> M1/M2 = 0!)
  const aAdvance = whipEase(phase(f, 44, 65)) * closeDist * (1 - ease(phase(f, 122, 136)));
  const bApproach = whipEase(phase(f, 4, 15)) * 28 * (1 - phase(f, 40, 52));
  const bStagger = clean
    ? (whipEase(phase(f, 73, 81)) * 7 + whipEase(phase(f, 97, 110)) * 22) * (1 - ease(phase(f, 124, 138)))
    : evade ? phase(f, 64, 72) * (1 - phase(f, 114, 128)) * 26
    : guard ? (pulse(f, 71, 74, 84) * 5 + pulse(f, 95, 98, 112) * 10) : 0;

  // Act 1 reactions on Park (A)
  const aJabShell = pulse(f, 13, 18, 25);
  const aCalfBuck = clean ? pulse(f, 35, 39, 49) : 0;
  // Act 2 & 3 motion on Park (A)
  const aFeint = pulse(f, 55, 60, 65);
  const aBodyCoil = coilEase(phase(f, 63, 68)) * (1 - phase(f, 68, 72));
  const aBodyHit = pulse(f, 68, 72, 80);
  const aOverCoil = coilEase(phase(f, 82, 91)) * (1 - phase(f, 91, 96));
  const aOverHit = f < 91 ? 0 : (f <= 104 ? whipEase(phase(f, 91, 96)) : 1 - ease(phase(f, 104, 118)));

  // Adesanya (B) calf kick & reactions
  const bJabW = pulse(f, 12, 18, 24);
  const bCalfTilt = phase(f, 26, 33) * (1 - ease(phase(f, 39, 46)));
  const bFeintW = pulse(f, 48, 52, 57);
  const bLiverFold = clean ? pulse(f, 71, 76, 90) : 0;
  const bOverRock = clean ? (f < 96 ? 0 : f <= 116 ? (f <= 103 ? 1.0 : 0.72) : 1 - ease(phase(f, 116, 132))) : 0;
  const bGp = guard ? (pulse(f, 69, 73, 83) + pulse(f, 93, 97, 112)) : 0;

  // Rig Park (A)
  const aX = a0.hip[0] + d * (aAdvance - 2.0 * aJabShell - 1.5 * aCalfBuck);
  const aY = a0.hip[1] + (2.0 * aJabShell + 5.0 * aCalfBuck + 9.5 * aBodyCoil + 8.0 * aBodyHit + 4.5 * aOverCoil - 1.5 * aOverHit) * aLeg;
  const aLean = 5 * aJabShell + 9 * aCalfBuck + 10 * aFeint + 14 * aBodyCoil + 18 * aBodyHit - 10 * aOverCoil + 20 * aOverHit;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: -10 * aBodyCoil + 14 * aBodyHit - 12 * aOverCoil + 16 * aOverHit,
    headDelta: -aLean * 0.25 + 6 * aCalfBuck,
  });

  // Rig Adesanya (B)
  const bX = b0.hip[0] + bd * bApproach + d * bStagger;
  const bY = b0.hip[1] + (2.5 * bCalfTilt + 13.0 * bLiverFold + 5.5 * bOverRock + (guard ? 4 * bGp : 0)) * bLeg;
  const bLean = 9 * bJabW - 14 * bCalfTilt + 6 * bFeintW + (clean ? (28 * bLiverFold - 24 * bOverRock) : evade ? -14 * (bStagger / 26) : -8 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, {
    pelvisDelta: -18 * bCalfTilt + 10 * bJabW + 10 * bLiverFold,
    headDelta: clean ? (14 * bLiverFold - 20 * bOverRock) : 0,
  });
  if (clean && bOverRock > 0.35) snapHead(b, -3.0 * bOverRock, -2.2 * bOverRock);

  // Grounded footwork for BOTH fighters (zero moonwalk!)
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
    [44, 62, af0 + d * (closeDist + 2), 4.8],
    [122, 134, af0, 4.2],
  ], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
    [48, 65, af1 + d * (closeDist - 3), 4.6],
    [124, 136, af1, 4.2],
  ], f, R), R);

  applyFlatStepLeg(b, b0, 0, dashFoot(bf0, clean
    ? [[4, 14, bf0 + bd * 28, 4.4], [40, 50, bf0, 4.4], [73, 81, bf0 + d * 7, 3.8], [97, 108, bf0 + d * 29, 4.8], [124, 136, bf0, 4.2]]
    : evade ? [[4, 14, bf0 + bd * 28, 4.4], [40, 50, bf0, 4.4], [64, 72, bf0 + d * 26, 4.4], [114, 126, bf0, 4.0]]
    : [[4, 14, bf0 + bd * 28, 4.4], [40, 50, bf0, 4.4], [95, 104, bf0 + d * 10, 3.6], [118, 130, bf0, 3.8]], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, clean
    ? [[6, 15, bf1 + bd * 28, 4.4], [42, 52, bf1, 4.4], [75, 83, bf1 + d * 7, 3.8], [99, 110, bf1 + d * 29, 4.4], [126, 138, bf1, 4.2]]
    : evade ? [[6, 15, bf1 + bd * 28, 4.4], [42, 52, bf1, 4.4], [66, 74, bf1 + d * 26, 4.4], [116, 128, bf1, 4.0]]
    : [[6, 15, bf1 + bd * 28, 4.4], [42, 52, bf1, 4.4], [97, 106, bf1 + d * 10, 3.6], [120, 132, bf1, 3.8]], f, R), R);

  // Act 1b: Adesanya outside calf kick (F26..45 -> peaks F36 onto Park's lead shin!)
  const calfTarg = [a.knees[0][0] + d * 2.5, Math.min(BUILD_MAT_Y - 11, (a.knees[0][1] + a.ankles[0][1]) * 0.56)];
  const calfActive = applySmoothKickLeg(b, b0, 1, calfTarg, f, 26, 32, 36, 39, 45, R, {
    chambDx: 10, chambDy: 17, hitPitch: 26, stretch: 1.08, scaleFoot: 1.38,
  });

  // Park (A) Arms: Iron Turtle tight high-shell (F6..54) -> jab feint (F60) -> liver body hook (j=1, F72) -> looping overhand right (j=0, F96)
  const ag0W = plus(a.shoulders[0], d * 10, 3), ag0P = plus(a.shoulders[0], -d * 3, 16);
  const ag1W = plus(a.shoulders[1], d * 11, 2), ag1P = plus(a.shoulders[1], -d * 3, 15);
  const aShell0 = plus(a.head, d * 5, 1), aShell1 = plus(a.head, d * 9, 2);
  const aShellW = phase(f, 8, 14) * (1 - phase(f, 52, 58));

  const jabFeint1 = strikeWrist(ag1W, plus(a.shoulders[1], d * 8, 2), plus(a.head, d * 24, -1), f, 55, 57, 60, 62, 65, R);
  const liverTarg = [b.hip[0] - d * 3.0, (b.shoulders[1][1] + b.hip[1]) * 0.54];
  const liverCock = plus(a.shoulders[1], -d * 7, 9);
  const liver1 = strikeWrist(ag1W, liverCock, liverTarg, f, 64, 68, 72, 75, 83, R, d * 4, 5);

  const overTarg = [b.head[0] - d * 1.5, b.chin[1] - 4.5];
  // Compact ear-height boxing overhand load (NEVER flung behind shoulder -> zero chicken-wing, zero F87 elbow snap!)
  const overCock = plus(a.shoulders[0], -d * 8.5, 3.5);
  const over0 = strikeWrist(ag0W, overCock, overTarg, f, 82, 91, 96, 100, 116, R, d * 5, -13);

  // Near right arm (j=0) on Park
  if (over0.active) {
    const pole0 = strikePole(ag0P, plus(a.shoulders[0], -d * 5, 13), f, 82, 91, 100, 116, R);
    applySigPunch(a, a0, 0, over0.pt, pole0, {
      drive: over0.drive,
      sakuga: f === 96 || f === 97,
      scale: f === 96 ? 1.54 : f === 97 ? 1.24 : 1,
      gloveScale: f === 96 ? 2.12 : f === 97 ? 1.48 : 1,
    }, R);
  } else {
    setArmAnatomical(a, a0, 0, mix(ag0W, aShell0, aShellW), mix(ag0P, plus(a.shoulders[0], d * 4, 15), aShellW), R);
  }
  // Lead left arm (j=1) on Park
  if (liver1.active) {
    const pole1 = strikePole(ag1P, plus(a.shoulders[1], -d * 5, 16), f, 64, 68, 75, 83, R);
    applySigPunch(a, a0, 1, liver1.pt, pole1, {
      drive: liver1.drive,
      sakuga: f === 72 || f === 73,
      scale: f === 72 ? 1.38 : f === 73 ? 1.18 : 1,
      gloveScale: f === 72 ? 1.78 : f === 73 ? 1.32 : 1,
    }, R);
  } else if (jabFeint1.active) {
    setArmAnatomical(a, a0, 1, jabFeint1.pt, ag1P, R);
  } else {
    setArmAnatomical(a, a0, 1, mix(ag1W, aShell1, aShellW), mix(ag1P, plus(a.shoulders[1], d * 5, 14), aShellW), R);
  }

  // Adesanya (B) Arms: 80" probing jab (j=1, F18) -> calf balance arms -> liver fold / stagger
  const bg0W = plus(b.shoulders[0], bd * 11, 4), bg0P = plus(b.shoulders[0], -bd * 4, 15);
  const bg1W = plus(b.shoulders[1], bd * 12, 3), bg1P = plus(b.shoulders[1], -bd * 3, 15);
  const bJabTarg = [a.head[0] - bd * 5.0, a.head[1] + 2.0];
  const bJab1 = strikeWrist(bg1W, plus(b.shoulders[1], bd * 7, 3), bJabTarg, f, 10, 14, 18, 20, 26, R);

  if (bJab1.active) {
    applySigPunch(b, b0, 1, bJab1.pt, bg1P, {
      drive: bJab1.drive,
      sakuga: f === 18 || f === 19,
      scale: f === 18 ? 1.34 : 1.12,
      gloveScale: f === 18 ? 1.56 : 1.22,
    }, R);
    setArmAnatomical(b, b0, 0, bg0W, bg0P, R);
  } else if (calfActive) {
    setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd * 8, 8), plus(b.shoulders[0], -bd * 6, 15), R);
    setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 13, 1), bg1P, R);
  } else if (guard && bGp > 0.15) {
    blendDefArmsToIdle(b, b0, plus(b.head, bd * 9, 0), plus(b.shoulders[0], -bd * 5, 13), plus(b.head, bd * 12, 1), plus(b.shoulders[1], -bd * 4, 14), 1 - Math.min(1, bGp), R);
  } else if (clean && bLiverFold > 0.12 && f < 95) {
    // Elbows drop sharply to protect ribs after liver shot (opens the head for the overhand!)
    const f0 = plus(b.hip, bd * 9, -8), f1 = plus(b.hip, bd * 11, -6);
    setArmAnatomical(b, b0, 0, mix(bg0W, f0, bLiverFold), plus(b.shoulders[0], bd * 4, 16), R);
    setArmAnatomical(b, b0, 1, mix(bg1W, f1, bLiverFold), plus(b.shoulders[1], bd * 5, 15), R);
  } else if (clean && bOverRock > 0.12) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], bd * 10, 5), plus(b.shoulders[0], -bd * 6, 15), plus(b.shoulders[1], bd * 14, 0), plus(b.shoulders[1], -bd * 4, 14), ease(phase(f, 114, 128)), R);
  } else {
    idleDefGuard(b, b0, R);
  }

  // Disciplined UFC Expressions (Adesanya calm sniper stare `0`, fierce ONLY on brief attack bursts!)
  if (f >= 94 && f <= 104) { a.expression = 'fierce'; a.roar = 1; }
  else if (f >= 12 && f <= 122) { a.expression = 'fierce'; a.roar = 0; }
  else { a.expression = 0; a.roar = 0; }
  if (clean && ((f >= 72 && f <= 83) || (f >= 96 && f <= 114))) { b.hurt = 1; b.expression = 'hurt'; b.roar = 0; }
  else if ((f >= 16 && f <= 20) || (f >= 34 && f <= 39)) { b.hurt = 0; b.expression = 'fierce'; b.roar = 1; }
  else { b.hurt = 0; b.expression = 0; b.roar = 0; }
  if (clean && f >= 36 && f <= 41) { a.hurt = 1; }

  if (f >= 134) {
    const bt = ease(phase(f, 134, 151));
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const bStriking = f <= 44;
  const hitVictim = bStriking ? 0 : 1;
  const point = f <= 24 ? b.fists[1].slice()
    : f <= 44 ? b.feet[1].slice()
    : f <= 82 ? a.fists[1].slice()
    : a.fists[0].slice();

  let impactFrame = null;
  if (clean && (f === 36 || f === 37)) {
    impactFrame = { phase: f - 36, ink: '#061524', accent: f === 36 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 };
  } else if (clean && (f === 72 || f === 73)) {
    impactFrame = { phase: f - 72, ink: '#061510', accent: f === 72 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 };
  } else if (clean && (f === 96 || f === 97)) {
    impactFrame = { phase: f - 96, ink: '#061510', accent: f === 96 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.24 };
  }

  const defenderFlash = clean ? (
    f === 18 ? 0.34 :
    f === 36 ? 0.78 : f === 37 ? 0.36 :
    f === 72 ? 0.84 : f === 73 ? 0.40 :
    f === 96 ? 0.94 : f === 97 ? 0.46 : 0
  ) : 0;
  const hitstopJitter = clean && ((f >= 37 && f <= 40) || (f >= 73 && f <= 76) || (f >= 97 && f <= 102)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 72 || f === 96) ? { sx: 0.86, sy: 1.14 } : null;
  const trail = f >= 92 && f <= 99 ? [overCock, plus(a.shoulders[0], d * 12, -10), point]
    : f >= 69 && f <= 75 ? [liverCock, plus(a.shoulders[1], d * 11, 7), point] : [];

  const order = bStriking ? [0, 1] : [1, 0];
  const layers = bStriking ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ②: duel-park-ade-matrix-trap (154F)
//   F0..40  : Park (A) orthodox jab@18 (lands!) -> heavy stepping right cross@34 -> Adesanya (B) Neo Matrix lean-back slip!
//   F41..76 : Adesanya explodes forward with Pull-Counter Right Cross@48 -> UFC 243 Lead Check Left Hook@66!
//   F77..104: Adesanya low chamber feint -> 44.5" Question Mark Head Kick@94!
//   F105..153: Park collapses cleanly into Official KO #1 (`KO_01_BROKEN_SPRING_SUPINE`, G8=0) + Stylebender Sniper Finish!
// ═════════════════════════════════════════════════════════════════════════════
function duelMatrixTrap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 134, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const closeDist = Math.round(Math.max(14, baseGap - 49 * aLeg));

  // ACT 1 & 2 (F0..104) OR non-clean full clip
  if (!clean || f <= 104) {
    const aAdv = whipEase(phase(f, 5, 17)) * closeDist * (1 - ease(phase(f, 114, 132)));
    const aPushBack = clean
      ? (whipEase(phase(f, 49, 57)) * 6 + whipEase(phase(f, 67, 76)) * 9 + whipEase(phase(f, 95, 104)) * 11)
      : evade ? phase(f, 42, 50) * (1 - phase(f, 106, 122)) * 22 : 0;

    const aJabW = pulse(f, 12, 18, 25);
    const aCrossCoil = coilEase(phase(f, 22, 28)) * (1 - phase(f, 28, 34));
    const aCrossW = pulse(f, 28, 34, 43);
    const aHit1 = clean ? pulse(f, 47, 51, 61) : 0;
    const aHit2 = clean ? (f < 66 ? 0 : f <= 74 ? 1.0 : 1 - ease(phase(f, 74, 86))) : 0;
    // Instant violent head-kick whiplash ON F94 itself (zero bolt-upright statue!)
    const aHit3 = clean ? (f < 94 ? 0 : f === 94 ? 0.84 : 1.0) : 0;
    const aGp = guard ? (pulse(f, 46, 49, 60) + pulse(f, 64, 67, 78) + pulse(f, 92, 95, 106)) : 0;

    // Adesanya (B) motion: crisp 80" kickboxing spacing
    const bJabHit = clean ? pulse(f, 17, 20, 27) : 0;
    const bMatrix = coilEase(phase(f, 27, 35)) * (1 - whipEase(phase(f, 42, 47)));
    const bPullW = pulse(f, 43, 48, 57);
    const bHookCoil = coilEase(phase(f, 55, 61)) * (1 - phase(f, 61, 66));
    const bHookW = pulse(f, 61, 66, 76);
    const bQKickLean = phase(f, 79, 89) * (1 - ease(phase(f, 98, 106)));
    const bStepIn = (whipEase(phase(f, 44, 52)) * 8 + whipEase(phase(f, 76, 87)) * 21) * (1 - ease(phase(f, 118, 134)));

    const aX = a0.hip[0] + d * (aAdv - aPushBack);
    // Keep 183cm Park grounded/crunched on impact (NEVER vertically taller than 193cm Adesanya!)
    const aY = a0.hip[1] + (2.5 * aCrossCoil + 4.5 * aHit1 + 6.5 * aHit2 + 8.5 * aHit3 + (guard ? 4 * aGp : 0)) * aLeg;
    const aLean = 9 * aJabW - 8 * aCrossCoil + 16 * aCrossW + (clean ? (-16 * aHit1 - 24 * aHit2 - 30 * aHit3) : evade ? -12 : -8 * aGp);
    let a = rigBody(a0, [aX, aY], aLean, {
      pelvisDelta: 10 * aCrossW - 8 * aCrossCoil - 12 * aHit3,
      headDelta: clean ? (-15 * aHit1 - 22 * aHit2 - 28 * aHit3) : 0,
    });
    if (clean && (aHit1 > 0.35 || aHit2 > 0.35 || aHit3 > 0.35)) {
      snapHead(a, -3.4 * Math.max(aHit1, aHit2, aHit3), -2.6 * Math.max(aHit1, aHit2, aHit3));
    }

    const bX = b0.hip[0] + bd * (bStepIn - 5 * bMatrix);
    const bY = b0.hip[1] + (4.5 * bMatrix + 2.5 * bHookCoil + 2.5 * bQKickLean) * bLeg;
    const bLean = -10 * bJabHit - 30 * bMatrix + 16 * bPullW - 9 * bHookCoil + 15 * bHookW - 22 * bQKickLean;
    let b = rigBody(b0, [bX, bY], bLean, {
      pelvisDelta: -14 * bMatrix + 14 * bPullW + 14 * bHookW - 24 * bQKickLean,
      headDelta: -10 * bJabHit - 12 * bMatrix + 8 * bQKickLean,
    });

    // Grounded footwork for BOTH fighters
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, clean
      ? [[5, 16, af0 + d * closeDist, 4.6], [49, 56, af0 + d * (closeDist - 6), 3.8], [67, 75, af0 + d * (closeDist - 15), 4.2], [95, 103, af0 + d * (closeDist - 26), 4.4]]
      : [[5, 16, af0 + d * closeDist, 4.6], [114, 130, af0, 4.2]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, clean
      ? [[8, 18, af1 + d * closeDist, 4.4], [51, 58, af1 + d * (closeDist - 6), 3.8], [69, 77, af1 + d * (closeDist - 15), 4.2], [97, 104, af1 + d * (closeDist - 26), 4.4]]
      : [[8, 18, af1 + d * closeDist, 4.4], [116, 132, af1, 4.2]], f, R), R);

    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [
      [44, 52, bf0 + bd * 8, 3.8],
      [76, 86, bf0 + bd * 29, 4.4],
      [118, 132, bf0, 4.2],
    ], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [
      [46, 54, bf1 + bd * 8, 3.8],
      [78, 87, bf1 + bd * 29, 4.2],
      [120, 134, bf1, 4.2],
    ], f, R), R);

    // Act 3: Adesanya 44.5" Question Mark Head Kick (lands FLUSH on Park's snapped-back temple/jaw at F94 without overshooting!)
    const qkTarg = [a.head[0] + d * 2.5, a.head[1] + 2.0];
    const qkActive = applySmoothKickLeg(b, b0, 0, qkTarg, f, 79, 88, 94, 97, 104, R, {
      chambDx: 13, chambDy: 9, hitPitch: 28, stretch: 1.06, scaleFoot: 1.38,
    });

    // Park (A) Arms: Jab@18 (j=1) & Stepping Right Cross@34 (j=0) driven INDEPENDENTLY -> ZERO F23/F29 seam snap!
    const ag0W = plus(a.shoulders[0], d * 10, 4), ag0P = plus(a.shoulders[0], -d * 3, 16);
    const ag1W = plus(a.shoulders[1], d * 11, 2), ag1P = plus(a.shoulders[1], -d * 3, 15);
    const aJab = strikeWrist(ag1W, plus(a.shoulders[1], d * 6, 3), [b.head[0] - d * 2.5, b.head[1] + 2.0], f, 10, 14, 18, 20, 27, R);
    const aCrossAim = [b.head[0] + d * 1.0, b.head[1] - 3.0];
    const aCrossCock = plus(a.shoulders[0], -d * 5, 4);
    let aCrossPt = ag0W, aCrossDrive = 0, aCrossActive = false;
    if (f > 22 && f < 44) {
      aCrossActive = true;
      if (f < 27) { aCrossPt = mix(ag0W, aCrossCock, ease(phase(f, 22, 27))); }
      else if (f <= 34) { const t = ease(phase(f, 27, 34)); aCrossPt = mix(aCrossCock, aCrossAim, t); aCrossDrive = t; }
      else if (f <= 36) { aCrossPt = aCrossAim; aCrossDrive = 1; }
      else { const t = ease(phase(f, 36, 44)); aCrossPt = mix(aCrossAim, ag0W, t); aCrossDrive = 1 - t; }
    }

    if (guard && aGp > 0.15) {
      blendDefArmsToIdle(a, a0, plus(a.head, d * 8, 1), plus(a.shoulders[0], -d * 5, 13), plus(a.head, d * 11, 2), plus(a.shoulders[1], -d * 4, 14), 1 - Math.min(1, aGp), R);
    } else if (clean && aHit3 > 0.10) {
      // Shocked KO arms flailing outward/down as Park's head whips violently back at F94..104!
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], -d * 5, 11), plus(a.shoulders[0], -d * 7, 17), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 14, 9), plus(a.shoulders[1], -d * 2, 17), R);
    } else if (clean && (aHit1 > 0.15 || aHit2 > 0.15)) {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 7, 8), plus(a.shoulders[0], -d * 5, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 12, 5), plus(a.shoulders[1], -d * 4, 15), R);
    } else {
      if (aCrossActive) {
        setArmAnatomical(a, a0, 0, aCrossPt, ag0P, R);
        a.handDrive = [aCrossDrive, aJab.active ? aJab.drive : 0];
      } else {
        setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
      }
      if (aJab.active) {
        applySigPunch(a, a0, 1, aJab.pt, ag1P, {
          drive: aJab.drive, sakuga: f === 18, scale: f === 18 ? 1.32 : 1, gloveScale: f === 18 ? 1.54 : 1,
        }, R);
      } else {
        setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
      }
    }

    // Adesanya (B) Arms: Matrix low trap -> Pull-Counter Cross@48 (j=0) -> Check Left Hook@66 (j=1) -> Q-Kick balance
    const bg0W = plus(b.shoulders[0], bd * 11, 4), bg0P = plus(b.shoulders[0], -bd * 4, 15);
    const bg1W = plus(b.shoulders[1], bd * 12, 3), bg1P = plus(b.shoulders[1], -bd * 3, 15);
    const bPull0 = strikeWrist(bg0W, plus(b.shoulders[0], -bd * 11, 5), [a.head[0] - bd * 1.5, a.chin[1] - 2.0], f, 38, 43, 48, 51, 60, R);
    const bHook1 = strikeWrist(bg1W, plus(b.shoulders[1], -bd * 8, 4), [a.head[0] - bd * 2.0, a.chin[1] - 3.0], f, 55, 61, 66, 69, 79, R, bd * 4, -5);

    if (bPull0.active) {
      applySigPunch(b, b0, 0, bPull0.pt, bg0P, {
        drive: bPull0.drive, sakuga: f === 48 || f === 49,
        scale: f === 48 ? 1.50 : f === 49 ? 1.22 : 1,
        gloveScale: f === 48 ? 1.92 : f === 49 ? 1.38 : 1,
      }, R);
      setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
    } else if (bHook1.active) {
      applySigPunch(b, b0, 1, bHook1.pt, strikePole(bg1P, plus(b.shoulders[1], -bd * 6, 13), f, 55, 61, 69, 79, R), {
        drive: bHook1.drive, sakuga: f === 66 || f === 67,
        scale: f === 66 ? 1.52 : f === 67 ? 1.24 : 1,
        gloveScale: f === 66 ? 2.04 : f === 67 ? 1.44 : 1,
      }, R);
      setArmAnatomical(b, b0, 0, bg0W, bg0P, R);
    } else if (qkActive) {
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd * 6, 10), plus(b.shoulders[0], -bd * 7, 15), R);
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 12, 2), bg1P, R);
    } else if (bMatrix > 0.1) {
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd * 6, 9), plus(b.shoulders[0], -bd * 6, 16), R);
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 14, 2), bg1P, R);
    } else {
      idleDefGuard(b, b0, R);
    }

    // Expressions (Adesanya calm sniper stare `0`, fierce roar ONLY on brief F47..50, F65..68, F93..98 strike peaks!)
    if (clean && ((f >= 48 && f <= 57) || (f >= 66 && f <= 77) || f >= 94)) { a.hurt = 1; a.expression = 'hurt'; a.roar = 0; }
    else { a.hurt = 0; a.expression = f >= 10 ? 'fierce' : 0; a.roar = 0; }
    if (clean && f >= 18 && f <= 24) { b.hurt = 1; b.expression = 'hurt'; b.roar = 0; }
    else if ((f >= 47 && f <= 50) || (f >= 65 && f <= 68) || (f >= 93 && f <= 98)) { b.hurt = 0; b.expression = 'fierce'; b.roar = 1; }
    else { b.hurt = 0; b.expression = 0; b.roar = 0; }

    if (!clean && f >= 134) {
      const bt = ease(phase(f, 134, 153));
      a = blendToIdle(a, aIdle, bt);
      b = blendToIdle(b, bIdle, bt);
    }
    enforcePairElbows(a, a0, b, b0, R);

    const aAttacking = f <= 40;
    const hitVictim = aAttacking ? 1 : 0;
    const point = f <= 25 ? a.fists[1].slice()
      : f <= 40 ? a.fists[0].slice()
      : f <= 58 ? b.fists[0].slice()
      : f <= 78 ? b.fists[1].slice()
      : b.feet[0].slice();

    let impactFrame = null;
    if (clean && (f === 48 || f === 49)) {
      impactFrame = { phase: f - 48, ink: '#061524', accent: f === 48 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.16 };
    } else if (clean && (f === 66 || f === 67)) {
      impactFrame = { phase: f - 66, ink: '#061524', accent: f === 66 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
    } else if (clean && (f === 94 || f === 95)) {
      impactFrame = { phase: f - 94, ink: '#061524', accent: f === 94 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.28 };
    }

    const defenderFlash = clean ? (
      f === 18 ? 0.56 :
      f === 48 ? 0.80 : f === 49 ? 0.38 :
      f === 66 ? 0.88 : f === 67 ? 0.42 :
      f === 94 ? 0.96 : f === 95 ? 0.48 : 0
    ) : 0;
    const hitstopJitter = clean && ((f >= 49 && f <= 52) || (f >= 67 && f <= 71) || (f >= 95 && f <= 100)) ? (f % 2 ? 2.2 : -1.9) : 0;
    // Compact horizontal impact squash (sy <= 0.94 -> 183cm Park NEVER stretches taller than 193cm Adesanya!)
    const defenderSquash = clean && (f === 66 || f === 94) ? { sx: 1.07, sy: 0.93 } : null;
    const order = aAttacking ? [1, 0] : [0, 1];
    const layers = aAttacking ? [[1, 63], [0, 63]] : [[0, 63], [1, 63]];
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
  }

  // ACT 3 (F105..153): Park collapses smoothly from F104 shocked lean (-30deg) into Official KO #1 (G8=0 & T1=0!)
  const aFallStart = rigBody(a0, [a0.hip[0] + d * (closeDist - 26), a0.hip[1] + 8.5 * aLeg], -30, { headDelta: -28 });
  applyFlatStepLeg(aFallStart, a0, 0, { x: af0 + d * (closeDist - 26), y: 140.4, pitch: 0, grounded: true }, R);
  applyFlatStepLeg(aFallStart, a0, 1, { x: af1 + d * (closeDist - 26), y: 140.4, pitch: 0, grounded: true }, R);
  setArmAnatomical(aFallStart, a0, 0, plus(aFallStart.shoulders[0], -d * 5, 11), plus(aFallStart.shoulders[0], -d * 7, 17), R);
  setArmAnatomical(aFallStart, a0, 1, plus(aFallStart.shoulders[1], d * 14, 9), plus(aFallStart.shoulders[1], -d * 2, 17), R);

  const fallDt = f - 105;
  const koT = ease(phase(f, 105, 128));
  let a = buildKoCollapsePose(aFallStart, a0, fallDt, 0, koT, R, 'KO_01_BROKEN_SPRING_SUPINE');
  if (f <= 115) {
    // Smooth 10F progressive fall ease (dLean <= 12 deg/F -> zero T1_TORSO_SNAP!)
    a = R.blendPosesClean(aFallStart, a, phase(f, 105, 115), a0);
  }
  a.hurt = 1;
  a.expression = (Math.abs(a.lean || 0) >= 62 || f >= 113) ? 'unconscious' : 'hurt';
  a.koSettled = f >= 130;
  a.koBouncing = f >= 127 && f < 130;

  // Adesanya lands smoothly and steps back into ice-cold composed Stylebender sniper stance (expression: 0!)
  const backT = ease(phase(f, 105, 128));
  const bX = b0.hip[0] + bd * (29 * (1 - 0.72 * backT));
  const b = rigBody(b0, [bX, b0.hip[1]], -4 * (1 - backT), { headDelta: 0 });
  applyFlatStepLeg(b, b0, 0, dashFoot(bf0 + bd * 29, [[106, 126, bf0 + bd * 8, 4.2]], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1 + bd * 29, [[108, 128, bf1 + bd * 8, 4.2]], f, R), R);
  const vicT = ease(phase(f, 122, 140));
  const bg0 = plus(b.shoulders[0], bd * 11, 5), bg1 = plus(b.shoulders[1], bd * 11, 4);
  const bv0 = plus(b.shoulders[0], bd * 8, 11), bv1 = plus(b.shoulders[1], bd * 16, -2);
  setArmAnatomical(b, b0, 0, mix(bg0, bv0, vicT), plus(b.shoulders[0], -bd * 4, 16), R);
  setArmAnatomical(b, b0, 1, mix(bg1, bv1, vicT), plus(b.shoulders[1], -bd * 3, 14), R);
  b.expression = 0;
  b.roar = 0;
  enforcePairElbows(a, a0, b, b0, R, true, false);

  // Passive KO mat landing: 0 ghost flash, 0 hitstop, 0 white corpse flash!
  return { poses: [a, b], point: [a.hip[0], MAT_Y - 2], trail: [], impactFrame: null, hitstopJitter: 0, defenderSquash: null, defenderFlash: 0, hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ③: duel-park-ade-knee-vs-takedown (158F)
//   F0..40  : Park (A) level-change shot -> Adesanya (B) Brunson-style upward intercepting knee@28 (`hitVictim: 0`)!
//   F41..47 : Smooth 6F transition (`blendPosesClean`) into canonical `R.sampleGrapple` (`CANON_FAULT_LINE_DUEL`)!
//   F47..157: Park eats knee -> Double-Leg Shoot@52 -> Lift@72 -> Slam@96 -> Monotonic 258-Record 2-Hit Mount GnP@124 & @146!
// ═════════════════════════════════════════════════════════════════════════════
function duelKneeVsTakedown(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d0 = a0.d || 1;
  const bd0 = b0.d || -d0;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  // Non-clean branches (guard / evade)
  if (!clean) {
    const sh = pulse(f, 8, 28, 56);
    const stepX = d0 * (guard ? 24 : 30);
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 14 * sh * aLeg], 28 * sh);
    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[6, 22, af0 + stepX, 4.2], [38, 54, af0, 4.2]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[10, 26, af1 + stepX - d0 * 6, 4.2], [42, 58, af1, 4.2]], f, R), R);
    const bEv = evade ? phase(f, 14, 28) * (1 - phase(f, 48, 62)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d0 * (evade ? 26 * bEv : 8 * sh), b0.hip[1] + (guard ? 10 * sh * bLeg : 0)], guard ? 18 * sh : -10 * bEv);
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, evade ? [[14, 26, bf0 + d0 * 26, 4.2], [48, 60, bf0, 4.2]] : guard ? [[14, 26, bf0 + d0 * 8, 3.8], [38, 52, bf0, 3.8]] : [], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, evade ? [[16, 28, bf1 + d0 * 26, 4.2], [50, 62, bf1, 4.2]] : guard ? [[16, 28, bf1 + d0 * 10, 3.8], [40, 54, bf1, 3.8]] : [], f, R), R);
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d0 * 11, 5), plus(a.shoulders[0], -d0 * 3, 16), R);
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d0 * 9, 3), plus(a.shoulders[1], -d0 * 4, 15), R);
    idleDefGuard(b, b0, R);
    if (f >= 64) {
      const [ai, bi] = getIdleEnds(data, looks, f, 64, R);
      a = blendToIdle(a, ai, phase(f, 64, 82));
      b = blendToIdle(b, bi, phase(f, 64, 82));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Helper: sample Act 1 (F0..46) — Park level-change shot intercepted by Adesanya Brunson knee@28!
  const sampleAct1 = (fr) => {
    const baseGap = (b0.hip[0] - a0.hip[0]) * d0;
    const shootStep = Math.round(Math.max(18, baseGap - 44 * aLeg));
    const aDip = whipEase(phase(fr, 6, 23)) * (1 - 0.15 * phase(fr, 28, 36));
    const aRecoil = pulse(fr, 27, 30, 39);
    const aX = a0.hip[0] + d0 * (shootStep * whipEase(phase(fr, 6, 24)) - 3.5 * aRecoil);
    const aY = a0.hip[1] + (14.0 * aDip - 2.5 * aRecoil) * aLeg;
    const aLean = 26 * aDip - 12 * aRecoil;
    const a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: 12 * aDip, headDelta: -10 * aRecoil });

    const bKneeW = pulse(fr, 19, 28, 39);
    const bX = b0.hip[0] + bd0 * (6 * whipEase(phase(fr, 14, 26)) * (1 - ease(phase(fr, 34, 44))));
    const bY = b0.hip[1] + (2.0 * bKneeW) * bLeg;
    const bLean = -12 * bKneeW;
    const b = rigBody(b0, [bX, bY], bLean, { pelvisDelta: -16 * bKneeW });

    applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[6, 22, af0 + d0 * shootStep, 4.4]], fr, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[10, 24, af1 + d0 * (shootStep - 5), 4.2]], fr, R), R);
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[14, 24, bf0 + bd0 * 6, 3.6], [34, 44, bf0, 3.6]], fr, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[16, 26, bf1 + bd0 * 6, 3.6], [36, 45, bf1, 3.6]], fr, R), R);

    // Adesanya rising upward intercepting knee (j=0) aimed right into Park's chin/chest at F28!
    const kneeGoal = [a.head[0] - bd0 * 3.0, Math.min(BUILD_MAT_Y - 22, a.chin[1] + 5.0)];
    applyInterceptingKnee(b, b0, 0, kneeGoal, fr, 19, 28, 31, 40, R);

    // Park reaches for Adesanya's hips/legs; Adesanya grabs collar-tie on Park's shoulders/neck!
    const reachT = phase(fr, 12, 24);
    setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d0 * 10, 5), plus(b.hip, -d0 * 4, 6), reachT), plus(a.shoulders[0], -d0 * 5, 15), R);
    setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d0 * 9, 4), plus(b.hip, d0 * 2, 7), reachT), plus(a.shoulders[1], -d0 * 5, 15), R);

    const tieT = pulse(fr, 17, 28, 41);
    const bg0 = plus(b.shoulders[0], bd0 * 11, 4), bg1 = plus(b.shoulders[1], bd0 * 12, 3);
    setArmAnatomical(b, b0, 0, mix(bg0, [a.shoulders[0][0] + d0 * 1, a.shoulders[0][1] - 3], tieT), plus(b.shoulders[0], -bd0 * 3, 14), R);
    setArmAnatomical(b, b0, 1, mix(bg1, [a.head[0] + d0 * 2, a.head[1] + 2], tieT), plus(b.shoulders[1], -bd0 * 3, 14), R);

    a.hurt = (fr >= 28 && fr <= 34) ? 1 : 0;
    a.expression = (fr >= 28 && fr <= 33) ? 'hurt' : 'fierce';
    a.roar = 0;
    b.hurt = 0;
    b.expression = (fr >= 26 && fr <= 32) ? 'fierce' : 0;
    b.roar = (fr >= 27 && fr <= 31) ? 1 : 0;
    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  };

  if (f <= 39) {
    const { a, b } = sampleAct1(f);
    const point = b.knees[0].slice();
    const impactFrame = (f === 28 || f === 29)
      ? { phase: f - 28, ink: '#061524', accent: f === 28 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.20 } : null;
    const defenderFlash = f === 28 ? 0.90 : f === 29 ? 0.44 : 0;
    const hitstopJitter = f >= 29 && f <= 33 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 28 ? { sx: 0.88, sy: 1.12 } : null;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // ACT 2 & 3 (F40..157): Smooth 7F blend (F40..46) into canonical `fault-line` Double-Leg Slam + Monotonic Mount GnP!
  // Map duel frame f (40..157) -> grapple frame gf = f - 23 (17..134, slam at f=96 [gf=73], pound1 at f=124, pound2 at f=146!)
  const gf = f - 23;
  let g;
  if (gf <= 80) {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_DUEL, Math.max(0, gf), beat, { response: 'yield' });
  } else if (gf < 89) {
    const g80 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_DUEL, 80, beat, { response: 'yield' });
    const g104 = R.sampleGrapple(data, looks, CANON_FAULT_LINE_DUEL, 104, beat, { response: 'yield' });
    const tSettle = ease(phase(gf, 80, 89));
    g = {
      ...g104,
      poses: [
        blendToIdle(g80.poses[0], g104.poses[0], tSettle),
        blendToIdle(g80.poses[1], g104.poses[1], tSettle),
      ],
    };
  } else {
    g = R.sampleGrapple(data, looks, CANON_FAULT_LINE_DUEL, 104, beat, { response: 'yield' });
  }
  let [a, b] = g.poses;

  // Seamless 7F transition blend at F40..46 from Act 1 end -> canonical fault-line shoot!
  if (f <= 46) {
    const act1 = sampleAct1(f);
    const tBlend = ease(phase(f, 40, 46));
    a = R.blendPosesClean(act1.a, a, tBlend, a0);
    b = R.blendPosesClean(act1.b, b, tBlend, b0);
  }
  // Clean stepping arc lifts during Act 1->2 double-leg drive (eliminates M1/M2 moonwalk on A & B!)
  if (f >= 38 && f <= 52) {
    addCleanStepLift(a, 1, 3.6 * Math.sin(Math.PI * phase(f, 38, 52)));
    if (f >= 40 && f <= 50) addCleanStepLift(a, 0, 3.2 * Math.sin(Math.PI * phase(f, 40, 50)));
  }
  if (f >= 42 && f <= 58) {
    addCleanStepLift(b, 0, 3.4 * Math.sin(Math.PI * phase(f, 42, 58)));
  }

  const d = a.d || 1;
  // Grounded anchor stabilization during high-crotch lift (gf 35..69 -> f 58..92)
  const liftHold = phase(gf, 35, 40) * (1 - phase(gf, 65, 69));
  if (liftHold > 0.02) {
    const refA = R.sampleGrapple(data, looks, CANON_FAULT_LINE_DUEL, 40, beat, { response: 'yield' }).poses[0];
    const groundY = Math.max(a0.soles[0](4, 2.3)[1], a0.soles[1](4, 2.3)[1], 140.4);
    const stepArcLift = (gf >= 35 && gf < 40)
      ? 3.2 * Math.sin(Math.PI * phase(gf, 35, 40))
      : (gf > 65 && gf <= 69) ? 3.2 * Math.sin(Math.PI * phase(gf, 65, 69)) : 0;
    for (let j = 0; j < 2; j++) {
      const curBall = a.soles[j](4, 2.3);
      const refBall = refA.soles[j](4, 2.3);
      if (curBall[1] < groundY - 0.8 || refBall[1] < groundY - 0.8) {
        const pinX = refBall[0] + d * (j === 0 ? 4 : -4);
        const footY = curBall[1] + (groundY - curBall[1]) * liftHold - stepArcLift;
        applyWalkLeg(a, a0, j, {
          x: curBall[0] + (pinX - curBall[0]) * liftHold, y: footY, pitch: 0,
          grounded: stepArcLift < 0.6 && liftHold > 0.45,
        });
      }
    }
  }

  // Monotonic Forward 258-Record 2-Hit Mount GnP (f 107..157 -> Pound #1 @ F124, Pound #2 @ F146)
  if (f >= 107) {
    a.headTurn = null; a.chestYaw = null; a.turnAngle = 0;
    const rise1 = f <= 125 ? coilEase(phase(f, 107, 117)) * (1 - whipEase(phase(f, 118, 124))) : 0;
    const rise2 = f > 125 ? coilEase(phase(f, 129, 139)) * (1 - whipEase(phase(f, 140, 146))) : 0;
    const mountRise = rise1 * 0.85 + rise2;
    if (mountRise > 0.01) {
      const dUp = 5.4 * mountRise, dBack = -d * 3.4 * mountRise;
      a.lean = (a.lean || 0) - 13.5 * mountRise;
      a.head = [a.head[0] + dBack, a.head[1] - dUp];
      a.chin = [a.chin[0] + dBack, a.chin[1] - dUp];
      a.shoulders = a.shoulders.map(pt => [pt[0] + dBack * 0.7, pt[1] - dUp * 0.75]);
    }
    if (f > 125) {
      const hit2Bounce = pulse(f, 145, 148, 156);
      if (hit2Bounce > 0.02) {
        b.head = [b.head[0] + d * 2.2 * hit2Bounce, b.head[1] + 1.8 * hit2Bounce];
        b.chin = [b.chin[0] + d * 2.2 * hit2Bounce, b.chin[1] + 1.8 * hit2Bounce];
      }
    }

    const orig0 = a.hands[0].slice(), orig1 = a.hands[1].slice();
    const pinW = phase(f, 107, 113);
    const postPt = [b.shoulders[0][0] - d * 2.0, Math.min(132, b.shoulders[0][1] - 3.0)];
    const postPole = plus(a.shoulders[1], d * 2, 10);
    const sh0 = a.shoulders[0];
    const smashPt = [b.head[0] - d * 2.0, b.head[1] - 2.0];
    const smashAng = Math.atan2(smashPt[1] - sh0[1], (smashPt[0] - sh0[0]) * d);
    const smashR = Math.min(26.5, Math.max(16, Math.hypot(smashPt[0] - sh0[0], smashPt[1] - sh0[1])));
    const origAng = Math.atan2(orig0[1] - sh0[1], (orig0[0] - sh0[0]) * d);
    const origR = Math.min(26.5, Math.max(14, Math.hypot(orig0[0] - sh0[0], orig0[1] - sh0[1])));
    const windAng = -2.52, windR = 26.2;

    const polarArm = (aFrom, rFrom, aTo, rTo, t) => {
      const ang = aFrom + (aTo - aFrom) * t;
      const rad = rFrom + (rTo - rFrom) * t;
      const pAng = ang + 1.15;
      return {
        pt: [sh0[0] + d * Math.cos(ang) * rad, sh0[1] + Math.sin(ang) * rad],
        pole: [sh0[0] + d * Math.cos(pAng) * 16, sh0[1] + Math.sin(pAng) * 16],
      };
    };

    let resArm, smashDrive = 0;
    if (f <= 118) {
      resArm = polarArm(origAng, origR, windAng, windR, coilEase(phase(f, 107, 117)));
    } else if (f <= 128) {
      const s1 = whipEase(phase(f, 118, 124));
      resArm = polarArm(windAng, windR, smashAng, smashR, s1);
      smashDrive = s1;
    } else if (f <= 140) {
      resArm = polarArm(smashAng, smashR, windAng, windR, ease(phase(f, 128, 140)));
    } else {
      const s2 = whipEase(phase(f, 140, 146));
      resArm = polarArm(windAng, windR, smashAng, smashR, s2);
      smashDrive = s2;
    }

    R.setArmFlush(a, a0, 0, resArm.pt, resArm.pole);
    R.setArmFlush(a, a0, 1, mix(orig1, postPt, pinW), postPole);
    a.frontArm = 0;
    a.handDrive = [smashDrive, 0];
    a.drive = smashDrive;
    if (f === 124 || f === 125 || f === 146 || f === 147) {
      const isPeak = (f === 124 || f === 146);
      a.impactGlove = { hand: 0, length: isPeak ? 1.34 : 1.16, width: isPeak ? 1.22 : 1.08 };
    }

    // Bottom Adesanya desperately frames his forearms up between punches!
    const bd = b.d || -d;
    const inImpact = (f >= 124 && f <= 128) || (f >= 146 && f <= 153);
    if (f >= 146) {
      const koArmT = ease(phase(f, 146, 154));
      const bOrig0 = b.hands[0].slice(), bOrig1 = b.hands[1].slice();
      R.setArmFlush(b, b0, 0, mix(bOrig0, [b.shoulders[0][0] + bd * 14, Math.min(138.5, b.shoulders[0][1] + 6)], koArmT), plus(b.shoulders[0], bd * 6, 10));
      R.setArmFlush(b, b0, 1, mix(bOrig1, [b.shoulders[1][0] + bd * 10, Math.min(138.5, b.shoulders[1][1] + 7)], koArmT), plus(b.shoulders[1], bd * 4, 11));
    }
    b.hurt = inImpact ? 1 : 0;
    b.expression = f >= 148 ? 'unconscious' : (inImpact ? 'hurt' : 0);
  } else {
    const inSlam = f >= 96 && f <= 103;
    b.hurt = inSlam ? 1 : 0;
    b.expression = inSlam ? 'hurt' : 0;
  }

  if ((f >= 94 && f <= 101) || (f >= 144 && f <= 152)) { a.expression = 'fierce'; a.roar = 1; }
  else { a.expression = 'fierce'; a.roar = 0; }
  enforcePairElbows(a, a0, b, b0, R, f >= 107, false);

  const isSlam = f === 96 || f === 97;
  const isP1 = f === 124 || f === 125;
  const isP2 = f === 146 || f === 147;
  const point = f >= 107 ? a.fists[0].slice() : [b.hip[0], BUILD_MAT_Y - 2];
  const impactFrame = isSlam || isP1 || isP2
    ? { phase: (f === 97 || f === 125 || f === 147) ? 1 : 0, ink: '#061510', accent: (f === 96 || f === 124 || f === 146) ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.16 } : null;
  const defenderFlash = (f === 96 || f === 124 || f === 146) ? 0.96 : (f === 97 || f === 125 || f === 147) ? 0.48 : 0;
  const hitstopJitter = ((f >= 97 && f <= 101) || (f >= 125 && f <= 128) || (f >= 147 && f <= 151)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = f === 96 ? { sx: 1.14, sy: 0.86 } : (f === 124 || f === 146) ? { sx: 0.88, sy: 1.12 } : null;
  return { ...g, poses: [a, b], point, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim: 1 };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ④: duel-park-ade-pocket-shootout (152F)
//   F0..26  : Park (A) pocket left hook@20 (`hitVictim: 1`)!
//   F27..44 : Adesanya (B) pocket counter uppercut@36 (`hitVictim: 0`)!
//   F45..76 : SIMULTANEOUS ANIME CROSS-COUNTER@62 (`hitVictim: 'both'` — BOTH right hands land simultaneously!)
//   F77..106: Adesanya UFC 287 sneaky counter right #1@88 (`hitVictim: 0`) -> follow-up right #2@104 -> Park deep slip!
//   F107..151: Park explodes from slip into rising KTT pocket uppercut@114 (`hitVictim: 1`) -> scarred glares!
// ═════════════════════════════════════════════════════════════════════════════
function duelPocketShootout(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 134, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Crisp ~44px boxing pocket distance so simultaneous F62 cross-counter shows TWO cleanly separated full-extension horizontal arms!
  const halfClose = Math.round(Math.max(7, (baseGap - 56 * aLeg) * 0.42));

  // Mutual step into clean boxing pocket -> F62 CROSS-COUNTER -> mutual recoil -> deep slip & true 90° rising uppercut!
  const aStep = (whipEase(phase(f, 4, 15)) * halfClose - whipEase(phase(f, 63, 72)) * 8 + whipEase(phase(f, 94, 108)) * 13) * (1 - ease(phase(f, 128, 138)));
  const bStep = (whipEase(phase(f, 4, 15)) * halfClose + pulse(f, 26, 36, 44) * 5 - whipEase(phase(f, 63, 72)) * 8 + whipEase(phase(f, 77, 86)) * 6 - (clean ? whipEase(phase(f, 115, 125)) * 18 : 0)) * (1 - ease(phase(f, 128, 138)));

  // Park (A) motion states
  const aHk1 = pulse(f, 12, 20, 28);
  const aUppHit = clean ? pulse(f, 35, 39, 46) : 0;
  const aClashCoil = coilEase(phase(f, 47, 57)) * (1 - phase(f, 57, 62));
  const aClashFire = pulse(f, 57, 62, 70);
  const aClashRecoil = clean ? pulse(f, 62, 66, 76) : 0;
  const aRightHit = clean ? pulse(f, 87, 90, 97) : 0;
  const aDeepSlip = coilEase(phase(f, 97, 105)) * (1 - whipEase(phase(f, 108, 114)));
  const aUppRise = f < 109 ? 0 : (f <= 122 ? whipEase(phase(f, 109, 114)) : 1 - ease(phase(f, 122, 134)));

  // Adesanya (B) motion states
  const bHkHit = clean ? pulse(f, 19, 22, 28) : 0;
  const bUppCoil = coilEase(phase(f, 26, 32)) * (1 - phase(f, 32, 36));
  const bUppFire = pulse(f, 32, 36, 44);
  const bClashCoil = coilEase(phase(f, 47, 57)) * (1 - phase(f, 57, 62));
  const bClashFire = pulse(f, 57, 62, 70);
  const bClashRecoil = clean ? pulse(f, 62, 66, 76) : 0;
  const bRight1 = pulse(f, 80, 88, 95);
  const bRight2 = pulse(f, 96, 104, 112);
  const bFinHit = clean ? (f < 114 ? 0 : f <= 127 ? (f <= 120 ? 1.0 : 0.72) : 1 - ease(phase(f, 127, 136))) : 0;

  const aX = a0.hip[0] + d * aStep;
  // On F114 rising uppercut: Park rises into pocket with tight shoulder-to-chin spacing -> crisp 90° L-bend & 0px eye occlusion!
  const aY = a0.hip[1] + (3.5 * aUppHit + 5.5 * aClashCoil + 4.5 * aClashRecoil + 4.0 * aRightHit + 14.5 * aDeepSlip - 2.0 * aUppRise) * aLeg;
  const aLean = 12 * aHk1 - 15 * aUppHit - 12 * aClashCoil + 14 * aClashFire - 18 * aClashRecoil - 14 * aRightHit + 24 * aDeepSlip + 7 * aUppRise;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: -10 * aClashCoil + 14 * aClashFire + 12 * aDeepSlip + 14 * aUppRise,
    headDelta: -16 * aUppHit - 16 * aClashRecoil - 14 * aRightHit + 6 * aDeepSlip - 6 * aUppRise,
  });
  if (clean && (aUppHit > 0.35 || aClashRecoil > 0.35 || aRightHit > 0.35)) {
    snapHead(a, -2.6 * Math.max(aUppHit, aClashRecoil, aRightHit), -2.0 * Math.max(aUppHit, aClashRecoil, aRightHit));
  }

  const bX = b0.hip[0] + bd * bStep;
  // On F36 rising counter uppercut: Adesanya dips low at F32 (+9px) then drives chest forward-up (+7deg) for true 90° L-bend!
  const bY = b0.hip[1] + (3.5 * bHkHit + 9.0 * bUppCoil - 1.5 * bUppFire + 5.5 * bClashCoil + 4.5 * bClashRecoil + 6.5 * bFinHit) * bLeg;
  const bLean = -12 * bHkHit + 14 * bUppCoil + 7 * bUppFire - 12 * bClashCoil + 14 * bClashFire - 18 * bClashRecoil + 14 * bRight1 + 16 * bRight2 - 26 * bFinHit;
  let b = rigBody(b0, [bX, bY], bLean, {
    pelvisDelta: -10 * bClashCoil + 14 * bClashFire + 12 * bRight1 + 12 * bUppFire,
    headDelta: -12 * bHkHit - 16 * bClashRecoil - 24 * bFinHit,
  });
  if (clean && (bHkHit > 0.35 || bClashRecoil > 0.35 || bFinHit > 0.35)) {
    snapHead(b, -2.8 * Math.max(bHkHit, bClashRecoil, bFinHit), -2.2 * Math.max(bHkHit, bClashRecoil, bFinHit));
  }

  // Grounded footwork for BOTH fighters
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [
    [4, 14, af0 + d * halfClose, 4.4],
    [63, 71, af0 + d * (halfClose - 8), 4.0],
    [94, 106, af0 + d * (halfClose + 5), 4.2],
    [128, 138, af0, 4.0],
  ], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [
    [6, 16, af1 + d * halfClose, 4.2],
    [65, 73, af1 + d * (halfClose - 8), 3.8],
    [96, 108, af1 + d * (halfClose + 5), 4.0],
    [130, 140, af1, 4.0],
  ], f, R), R);

  applyFlatStepLeg(b, b0, 0, dashFoot(bf0, clean ? [
    [4, 14, bf0 + bd * halfClose, 4.4],
    [26, 35, bf0 + bd * (halfClose + 5), 3.6],
    [38, 45, bf0 + bd * halfClose, 3.4],
    [63, 71, bf0 + bd * (halfClose - 8), 4.0],
    [77, 85, bf0 + bd * (halfClose - 2), 3.8],
    [115, 124, bf0 + bd * (halfClose - 20), 4.6],
    [128, 138, bf0, 4.2],
  ] : [
    [4, 14, bf0 + bd * halfClose, 4.4],
    [26, 35, bf0 + bd * (halfClose + 5), 3.6],
    [38, 45, bf0 + bd * halfClose, 3.4],
    [128, 138, bf0, 4.2],
  ], f, R), R);
  applyFlatStepLeg(b, b0, 1, dashFoot(bf1, clean ? [
    [6, 16, bf1 + bd * halfClose, 4.2],
    [28, 36, bf1 + bd * (halfClose + 5), 3.4],
    [39, 46, bf1 + bd * halfClose, 3.4],
    [65, 73, bf1 + bd * (halfClose - 8), 3.8],
    [79, 87, bf1 + bd * (halfClose - 2), 3.8],
    [117, 126, bf1 + bd * (halfClose - 20), 4.4],
    [130, 140, bf1, 4.2],
  ] : [
    [6, 16, bf1 + bd * halfClose, 4.2],
    [28, 36, bf1 + bd * (halfClose + 5), 3.4],
    [39, 46, bf1 + bd * halfClose, 3.4],
    [130, 140, bf1, 4.2],
  ], f, R), R);

  // Park (A) Arms: TRUE 90° L-SHAPED RISING UPPERCUT AT F114 (elbow tucked low at ribs -> vertical upward punch under Adesanya's chin, 0px eye occlusion!)
  const ag0W = plus(a.shoulders[0], d * 10, 4), ag0P = plus(a.shoulders[0], -d * 3, 16);
  const ag1W = plus(a.shoulders[1], d * 11, 2), ag1P = plus(a.shoulders[1], -d * 3, 15);
  const aLeftHk = strikeWrist(ag1W, plus(a.shoulders[1], -d * 7, 3), [b.head[0] - d * 2.0, b.chin[1] - 2.0], f, 10, 15, 20, 22, 29, R, d * 4, -5);
  const aClash0 = strikeWrist(ag0W, plus(a.shoulders[0], -d * 10, 5), [b.head[0] - d * 3.0, b.chin[1] + 2.0], f, 47, 57, 62, 64, 74, R, d * 3, 2);
  const aUpperCock = [a.hip[0] + d * 3, a.hip[1] - 4];
  const aUpperTarg = [b.chin[0] - d * 3.5, b.chin[1] + 5.0];
  const aUpper0 = strikeWrist(ag0W, aUpperCock, aUpperTarg, f, 100, 108, 114, 117, 130, R, d * 4, 15);

  if (aUpper0.active) {
    // Use setArmAnatomical (NOT applySigPunch sakuga which flattens elbow!) -> crisp 90° rising uppercut L-shape!
    const lowRibPoleA = strikePole(ag0P, plus(a.shoulders[0], d * 12, 26), f, 100, 108, 117, 130, R);
    setArmAnatomical(a, a0, 0, aUpper0.pt, lowRibPoleA, R);
    a.handDrive = [aUpper0.drive, 0];
    a.drive = aUpper0.drive;
    if (f === 114 || f === 115) {
      a.impactGlove = { hand: 0, length: f === 114 ? 1.62 : 1.28, width: f === 114 ? 1.42 : 1.16 };
    }
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 8, 5), ag1P, R);
  } else if (aClash0.active) {
    applySigPunch(a, a0, 0, aClash0.pt, plus(a.shoulders[0], -d * 4, 18), {
      drive: aClash0.drive, sakuga: f === 62 || f === 63,
      scale: f === 62 ? 1.46 : f === 63 ? 1.20 : 1,
      gloveScale: f === 62 ? 1.96 : f === 63 ? 1.40 : 1,
    }, R);
    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 4), ag1P, R);
  } else if (aLeftHk.active) {
    applySigPunch(a, a0, 1, aLeftHk.pt, strikePole(ag1P, plus(a.shoulders[1], -d * 5, 13), f, 10, 15, 22, 29, R), {
      drive: aLeftHk.drive, sakuga: f === 20, scale: f === 20 ? 1.42 : 1, gloveScale: f === 20 ? 1.80 : 1,
    }, R);
    setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
  } else {
    setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
    setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
  }

  // Adesanya (B) Arms: TRUE 90° L-SHAPED COUNTER UPPERCUT AT F36 + HUGE OVERHEAD WHIFF RIGHT #2 AT F104!
  const bg0W = plus(b.shoulders[0], bd * 11, 4), bg0P = plus(b.shoulders[0], -bd * 4, 15);
  const bg1W = plus(b.shoulders[1], bd * 12, 3), bg1P = plus(b.shoulders[1], -bd * 3, 15);
  const bUppCock = [b.hip[0] + bd * 3, b.hip[1] - 5];
  const bUppTarg = [a.chin[0] - bd * 3.5, a.chin[1] + 5.0];
  const bUpp0 = strikeWrist(bg0W, bUppCock, bUppTarg, f, 26, 32, 36, 38, 45, R, bd * 4, 15);
  const bClash0 = strikeWrist(bg0W, plus(b.shoulders[0], -bd * 10, 5), [a.head[0] - bd * 3.0, a.chin[1] + 2.0], f, 47, 57, 62, 64, 74, R, bd * 3, 2);
  const bStr1 = strikeWrist(bg0W, plus(b.shoulders[0], -bd * 10, 3), [a.head[0] - bd * 2.0, a.chin[1] - 2.0], f, 78, 84, 88, 90, 96, R);
  // Follow-up right #2 whips FULL-LENGTH clearly OVER Park's deeply crouched head crown at F104 (100% visible slip!)
  const bStr2 = strikeWrist(bg0W, plus(b.shoulders[0], -bd * 9, 2), [a.head[0] + bd * 14.0, b.shoulders[0][1] - 6.0], f, 96, 100, 104, 106, 113, R);

  if (bStr2.active) {
    applySigPunch(b, b0, 0, bStr2.pt, bg0P, { drive: bStr2.drive, sakuga: f === 104, scale: f === 104 ? 1.42 : 1, gloveScale: f === 104 ? 1.66 : 1 }, R);
    setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
  } else if (bStr1.active) {
    applySigPunch(b, b0, 0, bStr1.pt, bg0P, { drive: bStr1.drive, sakuga: f === 88 || f === 89, scale: f === 88 ? 1.46 : 1.18, gloveScale: f === 88 ? 1.86 : 1.32 }, R);
    setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
  } else if (bClash0.active) {
    applySigPunch(b, b0, 0, bClash0.pt, plus(b.shoulders[0], -bd * 4, 18), {
      drive: bClash0.drive, sakuga: f === 62 || f === 63,
      scale: f === 62 ? 1.46 : f === 63 ? 1.20 : 1,
      gloveScale: f === 62 ? 1.96 : f === 63 ? 1.40 : 1,
    }, R);
    setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 9, 4), bg1P, R);
  } else if (bUpp0.active) {
    // True 90° L-shaped rising uppercut (elbow low at ribs, fist shooting straight UP under Park's chin!)
    const lowRibPoleB = strikePole(bg0P, plus(b.shoulders[0], bd * 12, 26), f, 26, 32, 38, 45, R);
    setArmAnatomical(b, b0, 0, bUpp0.pt, lowRibPoleB, R);
    b.handDrive = [bUpp0.drive, 0];
    b.drive = bUpp0.drive;
    if (f === 36 || f === 37) {
      b.impactGlove = { hand: 0, length: f === 36 ? 1.56 : 1.24, width: f === 36 ? 1.36 : 1.14 };
    }
    setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
  } else if (clean && bFinHit > 0.15) {
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], bd * 10, 6), plus(b.shoulders[0], -bd * 6, 15), plus(b.shoulders[1], bd * 14, 1), plus(b.shoulders[1], -bd * 4, 14), ease(phase(f, 124, 136)), R);
  } else {
    idleDefGuard(b, b0, R);
  }

  // Expressions (disciplined fierce vs calm sniper stare — zero stuck screaming!)
  a.hurt = clean && ((f >= 36 && f <= 41) || (f >= 62 && f <= 67) || (f >= 88 && f <= 93)) ? 1 : 0;
  a.expression = a.hurt ? 'hurt' : 'fierce';
  a.roar = (!a.hurt && ((f >= 60 && f <= 62) || (f >= 112 && f <= 120))) ? 1 : 0;
  b.hurt = clean && ((f >= 20 && f <= 25) || (f >= 62 && f <= 67) || (f >= 114 && f <= 126)) ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : ((f >= 34 && f <= 38) || (f >= 59 && f <= 62) || (f >= 86 && f <= 90)) ? 'fierce' : 0;
  b.roar = (!b.hurt && (f >= 59 && f <= 62)) ? 1 : 0;

  if (f >= 134) {
    const bt = ease(phase(f, 134, 151));
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const isClash = f >= 58 && f <= 72;
  const hitVictim = isClash ? 'both' : ((f >= 30 && f <= 44) || (f >= 82 && f <= 96)) ? 0 : 1;
  const point = isClash
    ? [(a.fists[0][0] + b.fists[0][0]) * 0.5, (a.fists[0][1] + b.fists[0][1]) * 0.5]
    : hitVictim === 0 ? b.fists[0].slice() : (f <= 28 ? a.fists[1].slice() : a.fists[0].slice());

  let impactFrame = null;
  if (clean && (f === 62 || f === 63)) {
    impactFrame = { phase: f - 62, ink: '#0a0a16', accent: f === 62 ? '#fef08a' : '#38bdf8', rim: '#f5b82e', cx: point[0], cy: point[1], rot: 0.0 };
  } else if (clean && (f === 114 || f === 115)) {
    impactFrame = { phase: f - 114, ink: '#061510', accent: f === 114 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.24 };
  }
  // Low flash on F62 simultaneous clash (0.12 -> keeps 88% of BOTH fighters' dark ink, faces & red/teal gloves razor-sharp!)
  const defenderFlash = clean ? (
    f === 20 ? 0.68 :
    f === 36 ? 0.72 :
    f === 62 ? 0.12 : f === 63 ? 0.06 :
    f === 88 ? 0.76 :
    f === 114 ? 0.90 : f === 115 ? 0.44 : 0
  ) : 0;
  const hitstopJitter = clean && ((f >= 63 && f <= 68) || (f >= 115 && f <= 120)) ? (f % 2 ? 2.4 : -2.1) : 0;
  const defenderSquash = clean && f === 114 ? { sx: 1.06, sy: 0.94 } : null;
  const order = (hitVictim === 0 || (f >= 96 && f <= 106)) ? [0, 1] : [1, 0];
  const layers = (hitVictim === 0 || (f >= 96 && f <= 106)) ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ⑤: duel-park-ade-kick-catch-rnc (158F)
//   F0..44  : Adesanya (B) switch roundhouse body kick@28 (`hitVictim: 0`) -> Park (A) iron kick-catch!
//   F45..64 : Park fires stepping counter right cross@54 (`hitVictim: 1`)!
//   F65..84 : Adesanya swings wild desperate counter hook@72 -> Park physically DUCKS UNDER right behind Adesanya's back!
//   F85..157: Park sinks Duraev/Du Plessis Standing RNC (`RNC_SANDWICH_LAYERS`)@98 -> 2 clean 6F bell taps (F114, F126) -> Composed Victory!
// ═════════════════════════════════════════════════════════════════════════════
function duelKickCatchRnc(data, looks, f, beat, response, R) {
  const { restPair, rigBody, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const [bSwapA, bSwapB] = restPair(data, [looks[1], looks[0]]);
  const bBack0 = (bSwapA.d === a0.d) ? bSwapA : bSwapB;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const bd = b0.d || -d;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 142, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const strikeDist = Math.round(Math.max(16, baseGap - 45 * aLeg));
  const chokeDist = Math.round(Math.max(30, baseGap - 18 * aLeg));

  const kickImpact = pulse(f, 27, 29, 36);
  const catchHold = phase(f, 29, 32) * (1 - phase(f, 41, 46));
  const crossHit = clean ? (f < 54 ? 0 : f <= 66 ? (f <= 59 ? 1.0 : 0.72) : 0) : 0;
  const duckW = clean ? pulse(f, 64, 72, 81) : 0;
  // Stay backExposed cleanly through F157 on yield (post-tap exhausted surrender + Park victory — ZERO 180° teleport reset!)
  const backExposed = clean && f >= 80;
  const seatbeltW = clean ? phase(f, 80, 88) * (1 - phase(f, 89, 96)) : 0;
  const rncW = clean ? phase(f, 90, 97) * (1 - phase(f, 129, 136)) : 0;
  const tapSink = clean ? phase(f, 108, 122) * (1 - phase(f, 129, 136)) : 0;
  const slumpW = clean ? ease(phase(f, 130, 140)) : 0;
  const vicW = clean ? ease(phase(f, 136, 148)) : 0;

  // Positions
  let curADist;
  if (f <= 42) curADist = strikeDist * 0.55 * whipEase(phase(f, 14, 34));
  else if (f <= 64) curADist = strikeDist * (0.55 + 0.45 * whipEase(phase(f, 43, 53)));
  else if (!clean) curADist = strikeDist * (1 - ease(phase(f, 84, 104)));
  else if (f <= 129) curADist = strikeDist + (chokeDist - strikeDist) * whipEase(phase(f, 65, 80));
  else curADist = chokeDist - 14 * ease(phase(f, 130, 142));

  const bKickLean = phase(f, 16, 25) * (1 - ease(phase(f, 40, 48)));
  // Keep b's base hip anchored after F64 so back-taken feet NEVER moonwalk-slide across mat!
  const bStagger = clean ? (whipEase(phase(f, 55, 64)) * 6 + whipEase(phase(f, 130, 140)) * 8) : 0;
  const bX = b0.hip[0] + d * (clean ? bStagger : evade ? 24 * phase(f, 46, 54) * (1 - phase(f, 90, 106)) : 0);
  const bY = b0.hip[1] + (clean
    ? (3.0 * bKickLean + 5.0 * crossHit + 3.0 * seatbeltW + (4.0 + 10.5 * tapSink) * rncW + 16.0 * slumpW) * bLeg
    : 0);

  let b;
  if (backExposed) {
    const bBackLean = 18 * seatbeltW - 10 * rncW + 32 * slumpW;
    b = rigBody(bBack0, [bX, bY], bBackLean, { headDelta: 8 * seatbeltW - 14 * rncW + 14 * slumpW });
    const fOff0 = bBack0.soles[0](4, 2.3)[0] - bBack0.hip[0];
    const fOff1 = bBack0.soles[1](4, 2.3)[0] - bBack0.hip[0];
    const bBaseX = b0.hip[0] + d * 6;
    // Crisp lifted pivot steps at F80..85 & F130..140 -> ZERO M1/M2 moonwalk!
    applyFlatStepLeg(b, bBack0, 0, dashFoot(bBaseX + fOff0, [[130, 139, bBaseX + d * 8 + fOff0, 4.0]], f, R), R);
    applyFlatStepLeg(b, bBack0, 1, dashFoot(bBaseX + fOff1, [[132, 141, bBaseX + d * 8 + fOff1, 4.0]], f, R), R);
    if (f >= 80 && f <= 85) {
      addCleanStepLift(b, 0, 3.6 * Math.sin(Math.PI * phase(f, 80, 85)));
      addCleanStepLift(b, 1, 3.4 * Math.sin(Math.PI * phase(f, 81, 86)));
    }
  } else {
    const bLean = -18 * bKickLean + (clean ? (-18 * crossHit + 16 * pulse(f, 66, 72, 79)) : 0);
    b = rigBody(b0, [bX, bY], bLean, { pelvisDelta: -20 * bKickLean, headDelta: clean ? (-16 * crossHit) : 0 });
    if (clean && crossHit > 0.35) snapHead(b, -2.6 * crossHit, -1.8 * crossHit);
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, clean ? [[55, 63, bf0 + d * 6, 3.8]] : [], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, clean ? [[57, 64, bf1 + d * 6, 3.8]] : [], f, R), R);
    if (clean && f >= 76 && f <= 79) {
      addCleanStepLift(b, 0, 3.5 * phase(f, 76, 79));
      addCleanStepLift(b, 1, 3.2 * phase(f, 77, 79));
    }
  }

  const aX = a0.hip[0] + d * (curADist - 2.0 * tapSink);
  const aY = a0.hip[1] + (3.5 * kickImpact + 10.5 * duckW + 3.0 * seatbeltW + (3.0 + 7.5 * tapSink) * rncW + 1.5 * vicW) * aLeg;
  const aLean = -6 * kickImpact + 14 * pulse(f, 49, 54, 62) + 20 * duckW + 10 * seatbeltW + (-6 - 3 * tapSink) * rncW - 3 * vicW;
  let a = rigBody(a0, [aX, aY], aLean, {
    pelvisDelta: 12 * pulse(f, 49, 54, 62) + 10 * duckW,
    headDelta: -aLean * 0.25,
  });

  // Park grounded stepping
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, clean ? [
    [14, 32, af0 + d * Math.round(strikeDist * 0.55), 4.2],
    [43, 52, af0 + d * strikeDist, 4.4],
    [65, 80, af0 + d * chokeDist, 4.6],
    [130, 141, af0 + d * (chokeDist - 14), 4.2],
  ] : [
    [14, 32, af0 + d * Math.round(strikeDist * 0.55), 4.2],
    [43, 52, af0 + d * strikeDist, 4.4],
    [84, 102, af0, 4.2],
  ], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, clean ? [
    [16, 34, af1 + d * Math.round(strikeDist * 0.55), 4.2],
    [45, 54, af1 + d * strikeDist, 4.2],
    [67, 81, af1 + d * (chokeDist - 4), 4.4],
    [132, 142, af1 + d * (chokeDist - 14), 4.2],
  ] : [
    [16, 34, af1 + d * Math.round(strikeDist * 0.55), 4.2],
    [45, 54, af1 + d * strikeDist, 4.2],
    [86, 104, af1, 4.2],
  ], f, R), R);

  // Act 1: Adesanya switch roundhouse body kick (F16..46 -> peaks F28, HELD by Park's catch F29..41!)
  const bodyKickTarg = [a.hip[0] + d * 4.0, (a.shoulders[0][1] + a.hip[1]) * 0.50];
  const kickActive = !backExposed && applySmoothKickLeg(b, b0, 1, bodyKickTarg, f, 16, 23, 28, 40, 47, R, {
    chambDx: 12, chambDy: 11, hitPitch: 30, stretch: 1.08, scaleFoot: 1.44,
  });

  // Arms for BOTH fighters
  const ag0W = plus(a.shoulders[0], d * 10, 4), ag0P = plus(a.shoulders[0], -d * 3, 16);
  const ag1W = plus(a.shoulders[1], d * 11, 2), ag1P = plus(a.shoulders[1], -d * 3, 15);
  const aCross0 = strikeWrist(ag0W, plus(a.shoulders[0], -d * 11, 3), [b.head[0] - d * 1.5, b.chin[1] - 2.5], f, 45, 50, 54, 57, 65, R);

  if (backExposed) {
    // EXACT BLIND-JUDGE PROVEN `sig-park-duraev-rnc-tap` RNC GEOMETRY:
    //   - F80..88 : Waist seatbelt wrap (0px snap!)
    //   - F88..128: Horizontal under-chin throat wrap (`throatWrap` = b.shoulders[0] + d*7.5, -3.5) + bicep lock (`bicepLock`)!
    //   - F128..157: Smooth release into dignified UFC 10-win Iron Turtle victory fist-clench while Adesanya slumps exhausted!
    const lock0 = [b.hip[0] + d * 4, b.hip[1] - 11];
    const lock1 = [b.hip[0] + d * 6, b.hip[1] - 7];
    const throatWrap = [b.shoulders[0][0] + d * 7.5, b.shoulders[0][1] - 3.5];
    const bicepLock = [b.shoulders[1][0] + d * 2.0, b.shoulders[1][1] + 4.5];
    // Dignified UFC victory pose with 0px face occlusion: near fist clenched at chest/hip, far fist raised cleanly high-forward!
    const vic0 = plus(a.shoulders[0], -d * 3.0, 5.5);
    const vic1 = plus(a.shoulders[1], d * 16.0, -15.5);

    if (f < 88) {
      const tIn = ease(phase(f, 80, 87));
      setArmAnatomical(a, a0, 0, mix(ag0W, lock0, tIn), mix(ag0P, plus(a.shoulders[0], d * 1, 15), tIn), R);
      setArmAnatomical(a, a0, 1, mix(ag1W, lock1, tIn), mix(ag1P, plus(a.shoulders[1], d * 2, 15), tIn), R);
      a.grip = 0.85 * tIn;
    } else if (f < 96) {
      const tUp = ease(phase(f, 88, 95));
      setArmAnatomical(a, a0, 0, mix(lock0, throatWrap, tUp), plus(a.shoulders[0], d * 4, 14), R);
      setArmAnatomical(a, a0, 1, mix(lock1, bicepLock, tUp), plus(a.shoulders[1], d * 1.5, 14), R);
      a.grip = 0.95;
    } else if (f <= 128) {
      setArmAnatomical(a, a0, 0, throatWrap, plus(a.shoulders[0], d * 5, 14), R);
      setArmAnatomical(a, a0, 1, bicepLock, plus(a.shoulders[1], d * 1, 14), R);
      a.grip = 0.95;
    } else if (f <= 136) {
      const tRel = ease(phase(f, 128, 136));
      setArmAnatomical(a, a0, 0, mix(throatWrap, ag0W, tRel), mix(plus(a.shoulders[0], d * 5, 14), ag0P, tRel), R);
      setArmAnatomical(a, a0, 1, mix(bicepLock, ag1W, tRel), mix(plus(a.shoulders[1], d * 1, 14), ag1P, tRel), R);
      a.grip = 0.95 * (1 - tRel);
    } else {
      setArmAnatomical(a, a0, 0, mix(ag0W, vic0, vicW), mix(ag0P, plus(a.shoulders[0], -d * 5, 14), vicW), R);
      setArmAnatomical(a, a0, 1, mix(ag1W, vic1, vicW), mix(ag1P, plus(a.shoulders[1], d * 6, 12), vicW), R);
    }

    // Adesanya (facing right `d`) arms — rendered ON TOP of Park's choking forearm (`[1, P.nearArm]` last in RNC_SANDWICH_LAYERS!):
    //   - F80..91: Clean forward defensive hands (ZERO backward chicken-wing arm!)
    //   - F92..128: Near right bright teal glove (`j=0`) VISIBLY clutches Park's choking forearm (F98) then SLAPS TWICE (peak slap F114 & F122)!
    //   - F129..157: Exhausted slumped hands down by knees (defeated submission finish!)
    if (f < 91) {
      setArmAnatomical(b, bBack0, 0, plus(b.shoulders[0], d * 8, 16), plus(b.shoulders[0], -d * 3, 15), R);
      setArmAnatomical(b, bBack0, 1, plus(b.shoulders[1], d * 14, 13), plus(b.shoulders[1], d * 2, 14), R);
    } else if (f <= 128) {
      // Forearm target right on the outer peach face of Park's choking arm (crystal-clear bright teal vs peach contrast!)
      const armMid = [
        a.elbows[0][0] * 0.42 + a.hands[0][0] * 0.58,
        a.elbows[0][1] * 0.42 + a.hands[0][1] * 0.58,
      ];
      // Two unmistakable tap cycles: wind-up lift F109..112 -> SLAP F114; wind-up lift F117..120 -> SLAP F122!
      const tapLift1 = f >= 109 && f <= 114 ? Math.sin(Math.PI * Math.min(1, (f - 109) / 5)) : 0;
      const tapLift2 = f >= 117 && f <= 122 ? Math.sin(Math.PI * Math.min(1, (f - 117) / 5)) : 0;
      const tapLift = Math.max(tapLift1, tapLift2);
      const onArm = [armMid[0] + d * 1.5, armMid[1] + 1.0];
      const tapUp = [armMid[0] + d * 5.0, armMid[1] - 8.5];
      const pryFar = [a.hands[0][0] + d * 5.5, a.hands[0][1] + 5.0];
      const tClutch = ease(phase(f, 91, 96));
      const baseNear = mix(plus(b.shoulders[0], d * 8, 16), onArm, tClutch);
      setArmAnatomical(b, bBack0, 0, mix(baseNear, tapUp, tapLift), plus(b.shoulders[0], d * 4, 15), R);
      setArmAnatomical(b, bBack0, 1, mix(plus(b.shoulders[1], d * 14, 13), pryFar, tClutch), plus(b.shoulders[1], d * 6, 14), R);
      if (f === 114 || f === 122) {
        b.impactGlove = { hand: 0, length: 1.32, width: 1.28 };
      }
    } else {
      const bSlump0 = plus(b.shoulders[0], d * 9, 17);
      const bSlump1 = plus(b.shoulders[1], d * 14, 15);
      setArmAnatomical(b, bBack0, 0, bSlump0, plus(b.shoulders[0], -d * 2, 14), R);
      setArmAnatomical(b, bBack0, 1, bSlump1, plus(b.shoulders[1], d * 2, 14), R);
    }
  } else {
    // Park arms: kick-catch clamp (F28..45) -> counter right cross (F54) -> duck-under shell (F65..79)
    if (aCross0.active) {
      applySigPunch(a, a0, 0, aCross0.pt, ag0P, {
        drive: aCross0.drive, sakuga: f === 54 || f === 55,
        scale: f === 54 ? 1.50 : f === 55 ? 1.22 : 1,
        gloveScale: f === 54 ? 2.02 : f === 55 ? 1.42 : 1,
      }, R);
      setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
    } else if (catchHold > 0.05) {
      const catchPt = [b.ankles[1][0] - d * 2, b.ankles[1][1] + 2];
      setArmAnatomical(a, a0, 1, mix(ag1W, catchPt, catchHold), plus(a.shoulders[1], d * 2, 16), R);
      // Chamber right cross cleanly at chin/shoulder line (0px eye/face occlusion, telegraphs F54 counter!)
      setArmAnatomical(a, a0, 0, mix(ag0W, plus(a.shoulders[0], -d * 5.0, 4.5), catchHold), ag0P, R);
    } else {
      setArmAnatomical(a, a0, 0, ag0W, ag0P, R);
      setArmAnatomical(a, a0, 1, ag1W, ag1P, R);
    }

    // Adesanya arms: kick balance -> wide desperate counter hook@72 whistling OVER Park's ducked head!
    const bg0W = plus(b.shoulders[0], bd * 11, 4), bg0P = plus(b.shoulders[0], -bd * 4, 15);
    const bg1W = plus(b.shoulders[1], bd * 12, 3), bg1P = plus(b.shoulders[1], -bd * 3, 15);
    const bWildHook = strikeWrist(bg0W, plus(b.shoulders[0], -bd * 9, 1), [a.head[0] + bd * 10, a.head[1] - 11], f, 64, 68, 72, 74, 80, R, bd * 4, -4);
    if (bWildHook.active) {
      applySigPunch(b, b0, 0, bWildHook.pt, bg0P, { drive: bWildHook.drive, sakuga: f === 72, scale: f === 72 ? 1.38 : 1, gloveScale: f === 72 ? 1.62 : 1 }, R);
      setArmAnatomical(b, b0, 1, bg1W, bg1P, R);
    } else if (kickActive) {
      setArmAnatomical(b, b0, 0, plus(b.shoulders[0], bd * 6, 9), plus(b.shoulders[0], -bd * 6, 15), R);
      setArmAnatomical(b, b0, 1, plus(b.shoulders[1], bd * 12, 2), bg1P, R);
    } else {
      idleDefGuard(b, b0, R);
    }
  }

  // Expressions (composed UFC tone; brief roar only on RNC lock peak F96..103; Park switches to calm composed victory `expression=0` post-tap F132+!)
  a.hurt = (f >= 28 && f <= 32) ? 1 : 0;
  a.expression = (clean && f >= 132) ? 0 : 'fierce';
  a.roar = (clean && f >= 96 && f <= 103) ? 1 : 0;
  b.hurt = clean && ((f >= 54 && f <= 62) || (f >= 96 && f <= 157)) ? 1 : 0;
  b.expression = b.hurt ? 'hurt' : ((f >= 26 && f <= 31) ? 'fierce' : 0);
  b.roar = 0;

  if (!clean && f >= 142) {
    const bt = ease(phase(f, 142, 157));
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
  }
  enforcePairElbows(a, a0, b, backExposed ? bBack0 : b0, R);

  const isKickPhase = f <= 34;
  const hitVictim = isKickPhase ? 0 : 1;
  const point = isKickPhase ? b.feet[1].slice()
    : f <= 66 ? a.fists[0].slice()
    : f >= 110 ? b.hands[0].slice()
    : [b.shoulders[0][0] + d * 6, b.shoulders[0][1] - 3];

  let impactFrame = null;
  if (clean && (f === 28 || f === 29)) {
    impactFrame = { phase: f - 28, ink: '#061524', accent: f === 28 ? '#38bdf8' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 };
  } else if (clean && (f === 54 || f === 55)) {
    impactFrame = { phase: f - 54, ink: '#061510', accent: f === 54 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.20 };
  } else if (clean && (f === 98 || f === 99)) {
    impactFrame = { phase: f - 98, ink: '#061510', accent: f === 98 ? '#10b981' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 };
  } else if (clean && (f === 114 || f === 115)) {
    impactFrame = { phase: f - 114, ink: '#061510', accent: f === 114 ? '#fef08a' : '#38bdf8', rim: '#f5b82e', cx: point[0], cy: point[1], rot: 0.0 };
  }

  // Keep flash subtle on RNC lock & tap (0.24 / 0.14) so Adesanya's bright teal glove on top of Park's forearm stays 100% crisp!
  const defenderFlash = clean ? (
    f === 28 ? 0.72 : f === 29 ? 0.34 :
    f === 54 ? 0.90 : f === 55 ? 0.44 :
    f === 98 ? 0.24 : f === 114 ? 0.14 : 0
  ) : 0;
  const hitstopJitter = clean && ((f >= 55 && f <= 58) || (f >= 99 && f <= 102)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && f === 54 ? { sx: 1.06, sy: 0.94 } : null;

  const order = backExposed ? [0, 1] : isKickPhase ? [0, 1] : [1, 0];
  const layers = backExposed ? RNC_SANDWICH_LAYERS : isKickPhase ? [[0, 63], [1, 63]] : [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: '#ffffff', hitVictim, response, order, layers };
}

export {
  addCleanStepLift,
  enforceAnatomicalElbow,
  setArmAnatomical,
  enforcePairElbows,
  applyFlatStepLeg,
  strikeWrist,
  strikePole,
  applySmoothKickLeg,
  applyInterceptingKnee,
};

export function sampleDuelParkAdesanya(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'duel-park-ade-shell-vs-sniper':  return duelShellVsSniper(data, looks, f, beat, response, R);
    case 'duel-park-ade-matrix-trap':      return duelMatrixTrap(data, looks, f, beat, response, R);
    case 'duel-park-ade-knee-vs-takedown': return duelKneeVsTakedown(data, looks, f, beat, response, R);
    case 'duel-park-ade-pocket-shootout':  return duelPocketShootout(data, looks, f, beat, response, R);
    case 'duel-park-ade-kick-catch-rnc':   return duelKickCatchRnc(data, looks, f, beat, response, R);
    default: return null;
  }
}
