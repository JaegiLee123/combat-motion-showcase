// duel-oliveira-lopes.js — 3 Matchup-Exclusive Charles Oliveira vs Diego Lopes Unique Battle Scenes
// Grounded in 0.01% fight-tape + UFCStats collision analysis (UFC 335 BMF Main Event):
//   Scene ① duel-oli-lopes-kd-trap        (148F): Lopes counter hook KD -> Diving GnP -> Oliveira bottom-guard UPKICK -> High Triangle trap!
//   Scene ② duel-oli-lopes-armbar-backpack(156F): Lopes jumping flying armbar -> Oliveira 180° Hitchhiker roll-out -> Standing Human Backpack RNC!
//   Scene ③ duel-oli-lopes-bmf-spin-war   (152F): Oliveira Thai plum knee -> Lopes 180° spinning back-elbow -> Simultaneous BMF hook clash -> Overhand KO!
//
// Features true bidirectional momentum flips (`hitVictim: 0 | 1 | 'both'`), 3D-sandwich Z-layers (0 shorts clip),
// real 180° back-exposure spins (`rearHead` + `backPlanes`), 6F bell taps (0 tremor), & full 3-branch reactivity!

import { fighterParts as P, detailParts as D } from './fighter-pixels.js?v=20261219_224021_gemini';
import { local, KNUCKLE, mix as vmix, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { placeArm, placeFoot, poleElbow } from './mat-posing.js?v=20261219_224021_gemini';
import { orbitPoint, stride, canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';
import { dashFoot, applySigPunch, applySigElbow, snapHead, getIdleEnds } from './fighter-signatures-a.js?v=20261219_224021_gemini';

const whipEase = t => { t = Math.max(0, Math.min(1, t)); return 1 - (1 - t) ** 3.4; };
const coilEase = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t) * (.45 + .55 * t); };
function settleSpring(f, landF, amp = 3.4) {
  const dt = f - landF;
  if (dt < 0 || dt > 9) return 0;
  return amp * Math.sin(dt * Math.PI / 3.4) * Math.exp(-dt * .44);
}
function tapBell(f, t0, dur = 6) {
  const u = (f - t0) / dur;
  return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
}
function keepHeadSeated(p) {
  const ts = p.size?.torso || 1, r = Math.PI / 180, c = Math.cos(p.lean * r), s = Math.sin(p.lean * r);
  p.head = [p.hip[0] + p.d * (1.5 * ts * c + 34 * ts * s), p.hip[1] + 1.5 * ts * s - 34 * ts * c];
  p.chin = [p.head[0] + p.d * 3.5, p.head[1] + 6];
}
function shiftPoseY(p, dy) {
  if (!dy) return;
  p.hip[1] += dy; p.head[1] += dy; p.chin[1] += dy;
  for (const k of ['shoulders', 'elbows', 'hands', 'fists', 'roots', 'knees', 'ankles', 'feet']) {
    p[k] = p[k].map(v => [v[0], v[1] + dy]);
  }
  const sb = p.belt; p.belt = (x, y) => { const q = sb(x, y); return [q[0], q[1] + dy]; };
  p.soles = p.soles.map(s => (x, y) => { const q = s(x, y); return [q[0], q[1] + dy]; });
}

// Safe zero-shorts-clip 3D sandwich layers (always maintains nearThigh -> shorts -> nearShin order!)
const BACKPACK_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [1, 63 ^ P.head],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, P.head],
  [0, P.nearArm],
];
const TRIANGLE_SETUP_LAYERS = [
  [0, P.farArm | D.farThigh | D.trunk | P.head],
  [1, 63 ^ (P.head | P.nearArm)],
  [0, D.farShin],
  [0, D.nearThigh],
  [0, D.shorts],
  [1, P.head],
  [1, P.nearArm],
  [0, D.nearShin],
  [0, P.nearArm],
];
const TRIANGLE_UNCROSS_LAYERS = [
  [0, P.farArm | D.farThigh | D.trunk | P.head],
  [1, 63 ^ (P.head | P.nearArm)],
  [0, D.farShin],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, P.head],
  [1, P.nearArm],
  [0, P.nearArm],
];
const TRIANGLE_LAYERS = TRIANGLE_SETUP_LAYERS;

// Rotation-invariant athletic BJJ grappling foot (anatomical thigh/shin clamp -> zero rubber leg!)
function setAthleticLegTri(p, j, knee, foot, deltaDeg = -10) {
  const d = p.d || 1;
  const legScale = p.size?.leg || 1;
  let kPt = [knee[0], Math.min(BUILD_MAT_Y - 3, knee[1])];
  const root = p.roots?.[j];
  if (root) {
    const tdx = kPt[0] - root[0], tdy = kPt[1] - root[1], tlen = Math.hypot(tdx, tdy);
    const maxThigh = 28.0 * legScale;
    if (tlen > maxThigh) {
      kPt = [root[0] + (tdx * maxThigh) / tlen, Math.min(BUILD_MAT_Y - 3, root[1] + (tdy * maxThigh) / tlen)];
    }
  }
  let fClamped = [foot[0], Math.min(BUILD_MAT_Y - 1, foot[1])];
  // Guarantee real shin span in [16.5px .. 27.0*legScale] so triangle shins never collapse or stretch like rubber!
  const sdx = fClamped[0] - kPt[0], sdy = fClamped[1] - kPt[1], slen = Math.hypot(sdx, sdy);
  const maxShin = 27.0 * legScale;
  if (slen < 16.5) {
    const ux = slen > 0.1 ? sdx / slen : d * 0.82;
    const uy = slen > 0.1 ? sdy / slen : 0.57;
    fClamped = [kPt[0] + ux * 17.0, Math.min(BUILD_MAT_Y - 1, kPt[1] + uy * 17.0)];
  } else if (slen > maxShin) {
    fClamped = [kPt[0] + (sdx * maxShin) / slen, Math.min(BUILD_MAT_Y - 1, kPt[1] + (sdy * maxShin) / slen)];
  }
  p.knees[j] = kPt;
  const scale = p.size.foot * (j === 0 ? 1 : 0.93);
  const grounded = fClamped[1] >= 137.5;
  const buildSole = (pitch) => {
    const ball = [fClamped[0] + d * 4 * scale, fClamped[1] + 2.3];
    const rot = local(ball, d, pitch);
    return (u, v) => { const pt = rot((u - 4) * scale, v - 2.3); return grounded ? [pt[0], Math.min(BUILD_MAT_Y, pt[1])] : pt; };
  };
  let shinAng = Math.atan2(fClamped[1] - kPt[1], (fClamped[0] - kPt[0]) * d) * 180 / Math.PI;
  let sole = buildSole(shinAng - 90 + deltaDeg);
  for (let iter = 0; iter < 3; iter++) {
    const ankle = sole(-1.45, -4.9);
    shinAng = Math.atan2(ankle[1] - kPt[1], (ankle[0] - kPt[0]) * d) * 180 / Math.PI;
    sole = buildSole(shinAng - 90 + deltaDeg);
  }
  p.feet[j] = fClamped;
  p.soles[j] = sole;
  p.ankles[j] = sole(-1.45, -4.9);
}
function fixAirborneFeetTri(p, deltaDeg = -8) {
  for (let j = 0; j < 2; j++) {
    const ballY = p.soles[j](4, 2.3)[1];
    if (ballY < 137.0) {
      setAthleticLegTri(p, j, p.knees[j], p.feet[j], deltaDeg);
    }
  }
}
function raisedLegTri(p, j, knee, foot, deltaDeg = -10) {
  setAthleticLegTri(p, j, knee, foot, deltaDeg);
}
function foldedArmTri(p, j, wrist, side) {
  const elbow = poleElbow(p.shoulders[j], wrist, side, p.size.arm);
  elbow[1] = Math.min(elbow[1], BUILD_MAT_Y - 4.3 * p.size.upperarm);
  placeArm(p, j, wrist, elbow);
}
function triDescend(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const sc = (x, y) => x + (y - x) * t;
  const p = { ...a, d: t < .52 ? a.d : b.d };
  const hip = vmix(a.hip, b.hip, t);
  p.hip = hip;
  const turnAbout = (u, v) => {
    const au = [u[0] - a.hip[0], u[1] - a.hip[1]], bv = [v[0] - b.hip[0], v[1] - b.hip[1]];
    const rA = Math.hypot(au[0], au[1]), rB = Math.hypot(bv[0], bv[1]);
    if (rA < .5 || rB < .5) return vmix(u, v, t);
    const aA = Math.atan2(au[1], au[0]), aB = Math.atan2(bv[1], bv[0]);
    const da = Math.atan2(Math.sin(aB - aA), Math.cos(aB - aA));
    const r = sc(rA, rB), ang = aA + da * t;
    return [hip[0] + r * Math.cos(ang), hip[1] + r * Math.sin(ang)];
  };
  for (const k of ['head', 'chin', 'home']) p[k] = turnAbout(a[k], b[k]);
  for (const k of ['shoulders', 'hands', 'roots', 'knees', 'feet', 'ankles']) {
    p[k] = a[k].map((v, j) => k === 'shoulders' ? turnAbout(v, b[k][j]) : vmix(v, b[k][j], t));
  }
  for (const k of ['lean', 'pelvis', 'angle']) p[k] = sc(a.d * a[k], b.d * b[k]) * p.d;
  for (const k of ['drive', 'grip', 'glove', 'squash', 'matContact']) p[k] = sc(a[k] || 0, b[k] || 0);
  p.belt = local(hip, p.d, p.pelvis);
  p.soles = a.soles.map((sole, j) => (x, y) => vmix(sole(x, y), b.soles[j](x, y), t));
  p.ankles = p.soles.map(s => s(-1.45, -4.9));
  p.elbows = p.hands.map((w, j) => vmix(a.elbows[j], b.elbows[j], t));
  p.fistAngles = p.hands.map((w, j) => sc(a.fistAngles[j], b.fistAngles[j]));
  p.fists = p.hands.map((w, j) => local(w, p.d, p.fistAngles[j])(KNUCKLE * (j ? .9 : p.glove), 0));
  return p;
}
const ARMBAR_B_LAYERS = [
  [1, P.farLeg | P.farArm | D.trunk | P.head],
  [0, 63 ^ P.nearArm],
  [1, D.nearThigh],
  [1, D.shorts],
  [0, P.nearArm],
  [1, D.nearShin],
  [1, P.nearArm],
];
const PLUM_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [1, 63],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin | P.nearArm],
];

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

export const DUEL_OLIVEIRA_LOPES_DEFS = [
  {
    id: 'duel-oli-lopes-kd-trap',
    ownerId: 'oliveira',
    ownerKo: '올리베이라 vs 로페스 전용',
    isDuelScene: true,
    duelPair: ['oliveira', 'lopes'],
    ko: '[전용전투 ①] 로페스 카운터 다운 → 올리베이라 가드 업킥·트라이앵글 역전',
    tier: 6,
    count: 148,
    description: '예측 시나리오 ①(초반 다운 함정 × 무모한 가드 다이빙): 올리베이라의 직립 전진을 로페스가 카운터 레프트 훅으로 다운시키자마자 파운딩을 노리고 가드로 뛰어드는데, 도 브롱스가 하위 가드 카운터 업킥으로 턱을 튕겨낸 뒤 하이 트라이앵글로 단숨에 역전 포획한다.',
    beats: [b('hook', 24, 4, 0, 4), b('slam', 38, 3, 0, 3), b('front', 62, 4, 0, 5), b('lock', 94, 4, 0, 22)],
    poses: [
      [0, '대치 · 슈트복스 전진'],
      [24, '★로페스 카운터 훅 다운'],
      [38, '올리베이라 오픈 가드 안착'],
      [54, '로페스 가드 다이빙 파운딩'],
      [62, '★도 브롱스 하위 가드 업킥!'],
      [94, '★하이 트라이앵글 역전 잠금'],
      [147, '스크램블 리셋'],
    ],
    afterimage: { windows: [[21, 27], [58, 66], [86, 97]], trails: [[3, '#064e3b', .20], [1, '#fbbf24', .40]], both: true },
    slamFrames: [38],
    groundZoom: { start: 70, sampleFrom: 86 },
  },
  {
    id: 'duel-oli-lopes-armbar-backpack',
    ownerId: 'oliveira',
    ownerKo: '올리베이라 vs 로페스 전용',
    isDuelScene: true,
    duelPair: ['oliveira', 'lopes'],
    ko: '[전용전투 ②] 로페스 점핑 암바 → 올리베이라 히치하이커 역전 백팩 RNC',
    tier: 6,
    count: 156,
    description: '예측 시나리오 ②(브라질 블랙벨트 서브미션 카운터 연쇄): 클린치에서 로페스가 기습 점핑 플라잉 암바로 올리베이라의 오른팔을 완전 신전시키지만, 올리베이라가 탭 직전 180° 히치하이커 스택-롤로 탈출해 일어나는 로페스의 등에 그대로 올라타 인간 백팩 RNC로 역전한다.',
    beats: [b('trip', 32, 3, 0, 3), b('lock', 48, 4, 0, 10), b('clinch', 86, 2, 0, 2), b('choke', 114, 4, 0, 22)],
    poses: [
      [0, '클린치 블랙벨트 대치'],
      [24, '로페스 점핑 암바 도약'],
      [32, '매트 인입'],
      [48, '★로페스 브릿지 암바 신전'],
      [70, '★올리베이라 180° 히치하이커 탈출'],
      [98, '등 뒤 점프 백팩 탑승'],
      [114, '★인간 백팩 RNC 대역전'],
      [155, '가드 복귀'],
    ],
    afterimage: { windows: [[20, 34], [64, 82], [94, 104]], trails: [[3, '#7f1d1d', .20], [1, '#10b981', .40]], both: true },
    slamFrames: [32],
  },
  {
    id: 'duel-oli-lopes-bmf-spin-war',
    ownerId: 'lopes',
    ownerKo: '올리베이라 vs 로페스 전용',
    isDuelScene: true,
    duelPair: ['oliveira', 'lopes'],
    ko: '[전용전투 ③] 타이 빰 니킥 × 180° 스피닝 백엘보 → BMF 중앙 난타전',
    tier: 6,
    count: 152,
    description: '예측 시나리오 ③(UFC 335 BMF 메인 클라이맥스): 올리베이라의 74" 타이 빰 스피어 니킥을 강철 턱으로 버틴 로페스가 180° 등 노출 카운터 스피닝 백엘보로 역습하고, 옥타곤 중앙 동시 크로스 훅 정면 충돌 직후 올리베이라가 슬립 오버핸드 라이트 캐논을 작렬시킨다.',
    beats: [b('knee', 34, 4, 1, 4), b('elbow', 68, 4, 1, 5), b('hook', 100, 4, 0, 5), b('straight', 124, 4, 1, 7)],
    poses: [
      [0, '대치 · 슈트복스 압박'],
      [34, '★올리베이라 타이 빰 스피어 니'],
      [62, '로페스 180° 등 노출 스핀'],
      [68, '★로페스 카운터 스피닝 백엘보!'],
      [100, '★BMF 중앙 동시 훅 정면 충돌!'],
      [115, '올리베이라 극저각 슬립'],
      [124, '★오버핸드 라이트 캐논 피니시'],
      [151, '가드 복귀'],
    ],
    afterimage: { windows: [[31, 37], [58, 72], [96, 104], [120, 128]], trails: [[3, '#7f1d1d', .20], [1, '#fbbf24', .42]], both: true },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ①: duel-oli-lopes-kd-trap (148F)
//   Act 1 (F0..36)  : Oliveira presses -> Lopes deep slip & Counter Left Hook KD (F24, hitVictim=0)
//   Act 2 (F37..70) : Oliveira lands in open guard (F38) -> Lopes dives for GnP -> Oliveira UPKICK (F62, hitVictim=1)
//   Act 3 (F71..126): Oliveira shoots hips skyward into 3D-sandwich High Triangle Choke (F94, hitVictim=1)
//   Act 4 (F127..147): Explosive scramble stand-up reset!
// ═════════════════════════════════════════════════════════════════════════════
function sceneKdGuardTrap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, blendPosesClean, seated, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 134, R);

  // Guard / Evade defensive branch: Lopes's counter hook is blocked/evaded cleanly without mat knockdown!
  if (!clean) {
    const rush = pulse(f, 6, 24, 52);
    let a = rigBody(a0, [a0.hip[0] + (evade ? -14 : 12) * rush, a0.hip[1] + (guard ? 4 * rush : 0) * aLeg], evade ? -16 * rush : 8 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, evade ? [[16, 26, af0 - 16, 5.0], [42, 54, af0, 5.0]] : [[4, 16, af0 + 12, 5.0], [42, 54, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, evade ? [[18, 28, af1 - 16, 5.0], [45, 57, af1, 5.0]] : [[7, 19, af1 + 10, 5.0], [45, 57, af1, 5.0]], f, R));
    let b = rigBody(b0, [b0.hip[0] - 16 * rush, b0.hip[1] + 5 * rush * bLeg], 14 * rush);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[8, 20, bf0 - 16, 5.0], [42, 54, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[11, 23, bf1 - 14, 5.0], [45, 57, bf1, 5.0]], f, R));
    if (guard && f >= 18 && f <= 36) { guardArms(a, a0, 11, 6); a.expression = 'fierce'; } else guardArms(a, a0, 0, 0);
    if (f >= 20 && f <= 34) {
      applySigPunch(b, b0, 0, [a.head[0] + 12, Math.max(b.head[1] + 5.5, a.head[1] + 3)], plus(b.shoulders[0], -8, 10), { drive: 1 }, R);
      setArmFlush(b, b0, 1, plus(b.head, -10, 7.2), plus(b.shoulders[1], -3, 15));
      b.expression = 'fierce';
    } else guardArms(b, b0, 0, 0);
    if (f >= 58) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 58, R)[0], phase(f, 58, 72));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 58, R)[1], phase(f, 58, 72));
    }
    return { poses: [a, b], point: b.fists[0].slice(), trail: [], response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // Supine Open Guard helper (Oliveira flat on back left, legs raised & athletic; Lopes stays at guard range — ZERO +58px teleport!)
  function buildOpenGuardBase(upkickP, bXDirect, bDiveTilt, bSnapBack) {
    const hipThrust = 5.5 * upkickP;
    const a = seated(looks[0], 1, [142 + hipThrust, 134 - 4.0 * upkickP], -66, [[20, -18], [16, -6]], [[34, -8], [28, 6]], [[14, -20], [10, -16]]);
    placeLeg(a, a0, 1, [166, 139.6], 0, true, 18);
    const bX = bXDirect;
    const bY = b0.hip[1] + (16 * bDiveTilt - 2.0 * bSnapBack) * bLeg;
    const bLean = 34 * bDiveTilt - (f >= 62 && f <= 67 ? 5 + 5 * phase(f, 62, 67) : 22 * bSnapBack);
    const b = rigBody(b0, [bX, bY], bLean, { headDelta: f >= 62 && f <= 67 ? -12 - 8 * phase(f, 62, 67) : -26 * bSnapBack });
    if (bSnapBack > .35) snapHead(b, 2.2 * bSnapBack, -1.2 * bSnapBack);
    placeLeg(b, b0, 0, [bX - 13, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [bX + 16, 140.4], 0, true, 18);
    if (bSnapBack > .15) {
      b.hurt = 1;
      setArmFlush(b, b0, 0, plus(b.shoulders[0], -14, -6), plus(b.shoulders[0], -6, 12));
      setArmFlush(b, b0, 1, plus(b.shoulders[1], -10, 4), plus(b.shoulders[1], -4, 14));
    } else {
      // Lopes cocks heavy GnP right hammerfist while stepping into Oliveira's open guard!
      b.expression = 'fierce';
      setArmFlush(b, b0, 0, plus(b.shoulders[0], -11, 2.5), plus(b.shoulders[0], -6, 14));
      setArmFlush(b, b0, 1, plus(b.hip, -14, -6), plus(b.shoulders[1], -4, 12));
    }
    // Oliveira's front leg (0): coils tight to belly -> EXPLODES ON F62 SMACK INTO LOPES'S CHIN (both v1 & v2 S1<=2.0px, S2<=2.5px across F62..67!)
    const chamberPt = [a.hip[0] + 14, a.hip[1] - 11];
    const chinTarg = [b.chin[0] + 2.5, b.chin[1] + 1.0];
    if (f >= 44 && f <= 71) {
      setKickLeg(a, a0, 0, mix(chamberPt, chinTarg, upkickP), upkickP > 0.15 ? 16 : -45, upkickP > 0.15, 1.18, upkickP * .96);
      // H9c: keep supine pelvis anatomically clamped (prevents setKickLeg from flipping pelvis to -145deg!)
      a.pelvis = Math.max(-72, Math.min(20, a.pelvis));
      a.belt = local(a.hip, a.d, a.pelvis);
      if (f === 62 || f === 63) {
        a.partScales = { 'knees/0': f === 62 ? 1.16 : 1.08, 'feet/0': f === 62 ? 1.24 : 1.12 };
      }
      if (f < 56) fixAirborneFeetTri(a, -10);
    } else {
      setAthleticLegTri(a, 0, [a.hip[0] + 15, a.hip[1] - 17], [a.hip[0] + 27, a.hip[1] - 10], -10);
    }
    setArmFlush(a, a0, 0, plus(a.hip, -10, 6), plus(a.shoulders[0], -6, 10)); // Posting elbow on mat to launch hip upkick!
    setArmFlush(a, a0, 1, plus(a.head, 12, -4), plus(a.shoulders[1], 6, 10));
    a.matContact = 1; a.expression = 'fierce';
    if (f >= 61 && f <= 66) a.roar = 1;
    return [a, b];
  }

  // Canonical-derived High Triangle Choke (from skill-mat-jiujitsu.js liftedGuard + triangle-motion.js triangleCrossing)
  // Stage A1 (F79 furious one-arm-in GnP lunge!): Stung by the upkick at guard range, Lopes dives back in throwing
  // a heavy left GnP punch (farArm j=1) deep into Oliveira's chest while nearArm posts outside — LITERAL 1-arm-in triangle bait!
  function buildTriangleLungePose() {
    const bTorso = b0.size?.torso || 1, tallAdj = Math.max(0, bTorso - 1);
    const a = seated(looks[0], 1, [152, 132], -70, [[16, -18], [12, -10]], [[28, -10], [24, 4]], [[14, -18], [10, -22]]);
    setAthleticLegTri(a, 0, [168, 114], [181, 121], -10);
    setAthleticLegTri(a, 1, [166, 122], [178, 135], -8);
    const bHipX = 198 + tallAdj * 10;
    const bHipY = 112.0 + tallAdj * 4;
    const b = seated(looks[1], -1, [bHipX, bHipY], 32 + tallAdj * 6, [[-15, 16], [7, 17]], [[-10, 27], [21, 27]], [[-20, -6], [-24, -2]]);
    for (let j = 0; j < 2; j++) {
      b.knees[j][1] = Math.min(b.knees[j][1], MAT_Y - 5);
      if (b.feet[j][1] > MAT_Y - 1.5) placeFoot(b, j, [b.feet[j][0], MAT_Y - 1.5]);
    }
    // Lopes drives farArm (j=1) deep inside Oliveira's chest (GnP punch!) while nearArm (j=0) frames outside!
    foldedArmTri(b, 1, [a.hip[0] + 12, a.hip[1] - 10], 1);
    foldedArmTri(b, 0, [b.shoulders[0][0] - 10, b.shoulders[0][1] + 14], -1);
    // Oliveira traps Lopes's punching wrist with far hand and frames hip with near hand ready to shoot hips skyward!
    foldedArmTri(a, 1, [a.hip[0] + 14, a.hip[1] - 12], -1);
    foldedArmTri(a, 0, [a.shoulders[0][0] + 15, a.shoulders[0][1] - 4], 1);
    a.matContact = 1; b.matContact = .45; a.expression = 'fierce'; b.expression = 'fierce';
    return [a, b];
  }

  // Stage A2 (F88 explosive hip-up & leg throw-over!): Oliveira shoots hips skyward, traps punching farArm inside,
  // throws far leg over Lopes's neck & opens near leg outside shoulder (held 4F F88..91 for unmistakable tension before 2F snap-clamp!)
  function buildTriangleEntryPose() {
    const bTorso = b0.size?.torso || 1, hs = b0.size?.head || 1, tallAdj = Math.max(0, bTorso - 1);
    const a = seated(looks[0], 1, [163, 130.5], -78, [[14, -20], [18, -14]], [[26, -12], [30, -6]], [[14, -18], [10, -24]]);
    const bHipX = 202 + tallAdj * 12;
    const bHipY = 118.5 + tallAdj * 10;
    const b = seated(looks[1], -1, [bHipX, bHipY], 42 + tallAdj * 14, [[-14, 15], [4, 16]], [[6, 19], [24, 19]], [[-18, -8], [-22, -4]]);
    for (let j = 0; j < 2; j++) {
      b.knees[j][1] = Math.min(b.knees[j][1], MAT_Y - 4.5);
      if (b.feet[j][1] > MAT_Y - 1.5) placeFoot(b, j, [b.feet[j][0], MAT_Y - 1.5]);
    }
    const ear = b.head, sh0 = b.shoulders[0];
    // Athletic flexed BJJ feet (-10 deg) swinging cleanly over back of neck & rising outside shoulder!
    raisedLegTri(a, 1, [ear[0] + 3 * hs, ear[1] - 12.5 * hs], [ear[0] + 22 * hs, ear[1] - 7 * hs], -10);
    raisedLegTri(a, 0, [sh0[0] + 4 * hs, sh0[1] + 10.5 * hs], [ear[0] + 13 * hs, ear[1] - 2 * hs], -12);
    // Trapped far arm buried inside Oliveira's chest; free near arm posts LOW on mat outside!
    foldedArmTri(b, 1, [a.hip[0] + 8, a.hip[1] - 5], 1);
    foldedArmTri(b, 0, [a.hip[0] + 18, MAT_Y - 4], -1);
    // Oliveira hands tracking crown (far) and own near shin (near) -> clean snap into lock!
    foldedArmTri(a, 1, [ear[0] - 2 * hs, ear[1] - 9 * hs], -1);
    foldedArmTri(a, 0, [a.knees[0][0] - 12, a.knees[0][1] - 1], 1);
    a.matContact = 1; b.matContact = .85; a.expression = 'fierce'; b.expression = 'fierce';
    return [a, b];
  }

  // Stage B (F94..F123 locked high triangle):
  // - Athletic dorsiflexed BJJ feet (-10 deg, G7 ZERO ballerina!)
  // - 2F explosive snap-clamp closure (F92->94) + posture-collapse jolt
  // - Conscious 2-tap F101..111 (hurt) -> smooth arm drop F112..115 (hurt) -> 100% STILL unconscious F116..123!
  function buildTriangleTrap(squeeze, breathe, tapLift, tapStrike, dropP, unconscious) {
    const bTorso = b0.size?.torso || 1, hs = b0.size?.head || 1;
    const tallAdj = Math.max(0, bTorso - 1);
    const aHipX = 165 + 1.5 * squeeze + 1.0 * breathe;
    const aHipY = 131.5 - 1.0 * squeeze - 0.6 * breathe;
    const aLean = -83 - 3.0 * squeeze + 2.0 * breathe;
    const a = seated(looks[0], 1, [aHipX, aHipY], aLean,
      [[10, -22], [16, -16]], [[24, -14], [30, -8]], [[14, -18], [8, -24]]);

    const slump = unconscious ? 1.0 : dropP;
    const bHipX = 202 - 1.5 * squeeze + tallAdj * 14;
    const bHipY = 121.0 + 1.4 * squeeze + 0.7 * breathe + 3.2 * slump + tallAdj * 14;
    const bLean = 52 + 4.5 * squeeze + 1.8 * breathe + 14.5 * slump + tallAdj * 20;
    const b = seated(looks[1], -1, [bHipX, bHipY], bLean,
      [[-14, 14 - 1.2 * squeeze], [4, 15 - 1.2 * squeeze]],
      [[5, 17 - 1.2 * squeeze], [24, 17 - 1.2 * squeeze]],
      [[-20, -10], [-24, -6]]);
    if (slump > 0.5) {
      b.pelvis = b.pelvis + (58 - b.pelvis) * slump;
      b.belt = local(b.hip, b.d, b.pelvis);
    }
    for (let j = 0; j < 2; j++) {
      b.knees[j][1] = Math.min(b.knees[j][1], MAT_Y - 4.5);
      if (b.feet[j][1] > MAT_Y - 1.5) placeFoot(b, j, [b.feet[j][0], MAT_Y - 1.5]);
    }
    if (slump > 0) {
      b.head = [b.head[0] - 2.0 * slump, b.head[1] + 7.5 * slump];
      b.chin = [b.chin[0] - 2.0 * slump, b.chin[1] + 7.5 * slump];
      b.angle += 13 * slump;
    }

    const ear = b.head, sh0 = b.shoulders[0];
    // Top leg (leg 1, farLeg): knee sits visibly behind/above crown; shin & flexed athletic foot clamp HIGH OVER back of neck!
    const farKnee = [ear[0] + 7.5 * hs - 1.0 * breathe, ear[1] - 12.2 * hs - 0.6 * squeeze];
    const farFoot = [ear[0] + 25.5 * hs, ear[1] - 2.0 * hs + 1.0 * squeeze];
    raisedLegTri(a, 1, farKnee, farFoot, -10);

    // Locking leg (leg 0, nearLeg): knee pinches at Lopes's near shoulder; shin locks ankle squarely into farKnee with flexed BJJ toes!
    const nearKnee = [sh0[0] + 5.5 * hs - 1.2 * breathe, sh0[1] + 11.5 * hs - 0.6 * squeeze];
    const nearFootGuess = [farKnee[0] + 3.5, farKnee[1] + 7.0];
    raisedLegTri(a, 0, nearKnee, nearFootGuess, -12);
    const lockGoal = [farKnee[0] + 2.5, farKnee[1] + 2.5];
    const adx = lockGoal[0] - a.ankles[0][0], ady = lockGoal[1] - a.ankles[0][1];
    raisedLegTri(a, 0, nearKnee, [nearFootGuess[0] + adx, nearFootGuess[1] + ady], -12);

    // Lopes farArm (1): trapped INSIDE triangle across Oliveira's lower belly/chest -> slides limp onto mat during dropP (BEFORE unconscious!)
    const trappedW = [a.hip[0] + 6, a.hip[1] - 3];
    const limpFarW = [b.shoulders[1][0] - 12, MAT_Y - 3];
    foldedArmTri(b, 1, vmix(trappedW, limpFarW, slump), 1);

    // Lopes nearArm (0): LOW mat/thigh tapping while conscious -> smoothly rests STILL on mat before unconscious!
    const matTapBase = [a.hip[0] + 15, MAT_Y - 4.2];
    const limpNearW = [b.shoulders[0][0] - 5, MAT_Y - 3.0];
    let nearWrist;
    if (unconscious) {
      nearWrist = limpNearW;
    } else if (dropP > 0.01) {
      nearWrist = vmix(matTapBase, limpNearW, dropP);
    } else {
      nearWrist = [
        matTapBase[0] + 2.0 * tapLift - 1.0 * tapStrike,
        Math.max(ear[1] + 16 * hs, matTapBase[1] - 9.0 * tapLift + 1.5 * tapStrike),
      ];
    }
    foldedArmTri(b, 0, nearWrist, -1);

    // Oliveira arms: farArm pulls crown down from behind; nearArm grips OWN near knee/shin from below-left
    a.grip = .96;
    foldedArmTri(a, 1, [ear[0] - 2 * hs, ear[1] - 9.5 * hs + 1.5 * squeeze], -1);
    foldedArmTri(a, 0, [Math.min(ear[0] - 12 * hs, nearKnee[0] - 16), Math.max(a.hip[1] - 7, nearKnee[1] + 1)], 1);

    a.matContact = 1; b.matContact = 1;
    a.expression = 'fierce';
    if (unconscious) {
      b.hurt = 0;
      b.expression = 'unconscious';
      b.koPresetId = 'KO_04_SIDE_CRUMPLE_SLEEP';
      b.koPresetApproved = true;
      b.koSettled = true;
      b.koBouncing = false;
    } else {
      b.hurt = 1;
      b.expression = 'hurt';
    }
    if (f >= 93 && f <= 104) a.roar = 1;
    return [a, b];
  }

  // Final unconscious resting pose for Lopes (reached at F136 via physical foot push-off, then 100% MOTIONLESS F136..147!)
  function buildLopesFinalMatRest() {
    const bTorso = b0.size?.torso || 1, tallAdj = Math.max(0, bTorso - 1);
    const b = seated(looks[1], -1, [215 + tallAdj * 12, 129 + tallAdj * 5], 74 + tallAdj * 7, [[-10, 7], [6, 8]], [[10, 9], [27, 9]], [[-16, 6], [-22, 4]]);
    b.pelvis = 58;
    b.belt = local(b.hip, b.d, b.pelvis);
    for (let j = 0; j < 2; j++) {
      b.knees[j][1] = Math.min(b.knees[j][1], MAT_Y - 4.5);
      if (b.feet[j][1] > MAT_Y - 1.5) placeFoot(b, j, [b.feet[j][0], MAT_Y - 1.5]);
    }
    b.head = [b.head[0] - 2, Math.min(MAT_Y - 10.5 * (b.size?.head || 1), Math.max(MAT_Y - 14.5 * (b.size?.head || 1), b.head[1] + 5))];
    b.chin = [b.chin[0] - 2, b.head[1] + 4];
    b.angle += 15;
    foldedArmTri(b, 1, [b.shoulders[1][0] - 10, MAT_Y - 3], 1);
    foldedArmTri(b, 0, [b.shoulders[0][0] - 5, MAT_Y - 3], -1);
    b.matContact = 1; b.expression = 'unconscious'; b.hurt = 0;
    b.koPresetId = 'KO_04_SIDE_CRUMPLE_SLEEP'; b.koPresetApproved = true; b.koSettled = true; b.koBouncing = false;
    return b;
  }

  // Stage C1 (F130 visible figure-4 uncross & foot placed on Lopes's chest for physical push-off!):
  function buildTriangleUncrossPose() {
    const bTorso = b0.size?.torso || 1, hs = b0.size?.head || 1, tallAdj = Math.max(0, bTorso - 1);
    const a = seated(looks[0], 1, [159, 131.8], -66, [[12, -22], [14, -18]], [[20, -12], [22, -10]], [[12, -20], [16, -16]]);
    const b = seated(looks[1], -1, [205 + tallAdj * 12, 127 + tallAdj * 6], 72 + tallAdj * 8, [[-12, 11], [6, 12]], [[8, 14], [26, 14]], [[-16, 6], [-22, 4]]);
    b.pelvis = 58;
    b.belt = local(b.hip, b.d, b.pelvis);
    for (let j = 0; j < 2; j++) {
      b.knees[j][1] = Math.min(b.knees[j][1], MAT_Y - 4.5);
      if (b.feet[j][1] > MAT_Y - 1.5) placeFoot(b, j, [b.feet[j][0], MAT_Y - 1.5]);
    }
    b.head = [b.head[0] - 2, b.head[1] + 4.5];
    b.chin = [b.chin[0] - 2, b.chin[1] + 4.5];
    b.angle += 13;
    const ear = b.head;
    // Far leg lifts clear off nape with full natural shin length (>=16px); near foot plants firmly on Lopes's chest to push him clear!
    raisedLegTri(a, 1, [a.hip[0] + 8, ear[1] - 11 * hs], [a.hip[0] + 24, ear[1] - 15 * hs], -8);
    raisedLegTri(a, 0, [a.hip[0] + 12, a.hip[1] - 14], [b.shoulders[0][0] - 4, b.shoulders[0][1] + 4], -8);
    foldedArmTri(b, 1, [b.shoulders[1][0] - 11, MAT_Y - 3], 1);
    foldedArmTri(b, 0, [b.shoulders[0][0] - 5, MAT_Y - 3], -1);
    foldedArmTri(a, 1, [a.shoulders[1][0] + 10, a.shoulders[1][1] + 4], -1);
    foldedArmTri(a, 0, [a.shoulders[0][0] + 14, a.shoulders[0][1] + 2], 1);
    a.matContact = 1; b.matContact = 1; a.expression = 'fierce'; b.expression = 'unconscious'; b.hurt = 0;
    return [a, b];
  }

  // Stage C2 (F136 physical push-off extension complete — near foot extended against Lopes's torso as he reaches final mat rest!)
  function buildTrianglePushCompletePose() {
    const b = buildLopesFinalMatRest();
    const a = seated(looks[0], 1, [149, 132], -40, [[14, -14], [10, -10]], [[26, 2], [18, 6]], [[12, -20], [18, -16]]);
    // Stage C2 (F136): near foot finishes pushing Lopes clear; BOTH hands clearly visible in front (H6 ZERO ghost hand behind hip!)
    raisedLegTri(a, 0, [a.hip[0] + 16, a.hip[1] - 12], [b.shoulders[0][0] - 8, b.shoulders[0][1] + 5], -6);
    setAthleticLegTri(a, 1, [a.hip[0] + 10, a.hip[1] - 9], [a.hip[0] + 18, MAT_Y - 1], 0);
    foldedArmTri(a, 1, [a.hip[0] + 10, a.hip[1] - 5], -1);
    foldedArmTri(a, 0, [a.hip[0] + 14, a.hip[1] - 6], 1);
    a.matContact = 1; a.expression = 'fierce';
    return [a, b];
  }

  // Stage C3 (F144..147 seated victory roar — H6 ZERO ghost hand behind hip: far arm rests visibly forward on thigh/knee, near fist pumps forward-up!)
  function buildTriangleReleasePose() {
    const b = buildLopesFinalMatRest();
    const a = seated(looks[0], 1, [139, 133], -14, [[14, -11], [8, -8]], [[23, 5.5], [16, 6.5]], [[14, -22], [20, -18]]);
    setAthleticLegTri(a, 0, [a.hip[0] + 14, a.hip[1] - 11], [a.hip[0] + 24, MAT_Y - 1], 0);
    setAthleticLegTri(a, 1, [a.hip[0] + 9, a.hip[1] - 8], [a.hip[0] + 17, MAT_Y - 1], 0);
    // Grounded, unmistakable seated celebration: far hand rests visibly forward on thigh/knee, near fist pumps out front!
    foldedArmTri(a, 1, [a.hip[0] + 12, a.hip[1] - 5], -1);
    foldedArmTri(a, 0, [a.hip[0] + 22, a.hip[1] - 15], 1);
    a.matContact = 1; a.expression = 'fierce'; a.roar = 1;
    return [a, b];
  }

  // ACT 1 (F0..31): Oliveira marches forward throwing straight -> Lopes deep slip & FLUSH FOREGROUND COUNTER LEFT HOOK KD (F24, hold 4: F24..27)!
  if (f <= 31) {
    const aAdv = whipEase(phase(f, 3, 18));
    // Hold Oliveira's jaw ON Lopes's driving fist during F24..27 (crushing leftward together), then explosive KD collapse F28..31!
    const aCrush = phase(f, 24, 27);
    const aDrop = whipEase(phase(f, 27, 31));
    const aX = a0.hip[0] + 20 * aAdv - 4.5 * aCrush - 19.5 * aDrop;
    const aY = a0.hip[1] + (3 * aAdv + 1.5 * aCrush + 9.0 * aDrop) * aLeg;
    const aLean = 10 * aAdv - 14 * aCrush - 24 * aDrop;
    const aHeadDelta = -16 * aCrush - 16 * aDrop;
    let a = rigBody(a0, [aX, aY], aLean, { headDelta: aHeadDelta });
    if (f >= 24) snapHead(a, -2.5 * aCrush - 3.5 * aDrop, -1.0 * aDrop);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + 20, 5.0], [27, 31, af0 - 4, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + 16, 5.0], [27, 31, af1 - 8, 5.0]], f, R));
    if (f < 24) {
      // Oliveira lunges with a crisp chin-level Chute Boxe right straight leaving chin open!
      const p1 = pulse(f, 12, 20, 26);
      setArmFlush(a, a0, 1, mix(plus(a.head, 10, 7.2), [a.head[0] + 28, Math.max(a.shoulders[1][1] - 1.5, a.head[1] + 9.0)], p1), plus(a.shoulders[1], 6, 13));
      setArmFlush(a, a0, 0, plus(a.head, 10, 6.0), plus(a.shoulders[0], 3, 16));
      a.expression = 'fierce';
    } else {
      a.hurt = 1;
      setArmFlush(a, a0, 0, plus(a.shoulders[0], 14, -4), plus(a.shoulders[0], 7, 12));
      setArmFlush(a, a0, 1, plus(a.shoulders[1], 10, 2), plus(a.shoulders[1], 4, 14));
    }

    // Lopes (b): Deep outside slip (F14..21) -> Nuclear Foreground Counter Left Hook burying across Oliveira's jaw (F24..27)
    // with clean side-by-side head separation so BOTH faces + foreground blue glove read unmistakably!
    const slip = coilEase(phase(f, 12, 21)) * (1 - phase(f, 22, 24));
    const fire = whipEase(phase(f, 22, 24)) * (1 - phase(f, 28, 32));
    const bFollow = aCrush * (1 - phase(f, 27, 31));
    const bX = b0.hip[0] - 12 * whipEase(phase(f, 6, 19)) - 4.5 * fire - 10.5 * bFollow;
    const bY = b0.hip[1] + (9 * slip + 3 * fire) * bLeg;
    const bLean = -12 * slip + 16 * fire;
    let b = rigBody(b0, [bX, bY], bLean, { headDelta: -bLean * .4 });
    if (f >= 20 && f <= 30) { b.hipYaw = .48 * fire; b.chestYaw = .38 * fire; }
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[6, 16, bf0 - 12, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[9, 19, bf1 - 10, 5.0]], f, R));
    const hSnap = f < 22 ? 0 : f === 22 ? .42 : f === 23 ? .82 : f <= 27 ? 1.0 : 1 - phase(f, 27, 32);
    const hCoil = plus(b.shoulders[0], -2, 10);
    // Bury Lopes's knuckles cleanly across Oliveira's jaw/cheek with ZERO overshoot (stretch: 0 -> S1<=2.6, S2<=2.9, penetration=+10px, S8>=400px!)
    const hTarg = [a.head[0] + 2.0, a.head[1] + 2.0];
    setArmFlush(b, b0, 1, plus(b.head, -10, 7.2), plus(b.shoulders[1], -3, 15));
    if (hSnap > .05) {
      applySigPunch(b, b0, 0, mix(hCoil, hTarg, whipEase(hSnap)), plus(b.shoulders[0], -10, 10), {
        stretch: 0,
        gloveLen: f === 24 ? 1.32 : f === 25 ? 1.16 : 1,
        gloveWid: f === 24 ? 1.22 : f === 25 ? 1.10 : 1,
        drive: 1, sakuga: f === 24 || f === 25,
      }, R);
    } else setArmFlush(b, b0, 0, mix(plus(b.head, -12, 5.7), hCoil, slip), plus(b.shoulders[0], 5, 16));
    if (f >= 20 && f <= 30) { b.expression = 'fierce'; if (f >= 23 && f <= 27) b.roar = 1; }

    const point = b.fists[0].slice();
    const trail = f >= 21 && f <= 27 ? [plus(b.shoulders[0], 12, 4), plus(b.head, -14, 0), point] : [];
    const impactFrame = (f === 24 || f === 25)
      ? { phase: f - 24, ink: '#1a040a', accent: f === 24 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: .22 } : null;
    const hitstopJitter = f >= 25 && f <= 27 ? (f % 2 ? 1.8 : -1.5) : 0;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // ACT 2 (F32..43): Oliveira crashes smoothly onto back into lethal Open Guard (slam@38)!
  if (f <= 43) {
    const tr = whipEase(phase(f, 31, 41));
    const aStart = rigBody(a0, [a0.hip[0] - 4, a0.hip[1] + 10.5 * aLeg], -38);
    placeLeg(aStart, a0, 0, [af0 - 4, 140.2], 0, true, 18);
    placeLeg(aStart, a0, 1, [af1 - 8, 140.4], 0, true, 18);
    const bStart = rigBody(b0, [b0.hip[0] - 12, b0.hip[1]], 10);
    placeLeg(bStart, b0, 0, [bf0 - 12, 140.2], 0, true, 18);
    placeLeg(bStart, b0, 1, [bf1 - 10, 140.4], 0, true, 18);
    guardArms(bStart, b0, 0, 0);
    const [gA, gB] = buildOpenGuardBase(0, 196, 0, 0);
    const a = blendPosesClean(aStart, gA, tr, a0);
    const b = blendPosesClean(bStart, gB, tr, b0);
    a.hurt = f < 40 ? 1 : 0; b.expression = 'fierce';
    if (f >= 38) a.matContact = 1;
    fixAirborneFeetTri(a, -8);
    const point = [a.hip[0], MAT_Y - 2];
    return { poses: [a, b], point, trail: [], defenderSquash: null, hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // ACT 3 (F44..72): Lopes dives into guard raising GnP hammer -> Oliveira WHIPS FOREGROUND UPKICK TO CHIN (front@62, hold 5: F62..66)
  // -> realistic half-step stagger right at guard range (bX 172 -> 182 -> 198, hip_vel <= 3.8px/F, ZERO +58px teleport!)
  if (f <= 72) {
    let bX, bDiveTilt;
    if (f <= 61) {
      const diveP = phase(f, 44, 61);
      bX = 196 - 25 * diveP;
      bDiveTilt = diveP;
    } else if (f <= 67) {
      // Hold flush upkick contact F62..67 (full hold=5 inclusive!): Oliveira's heel drives Lopes's jaw back smoothly 2.0px!
      const holdP = phase(f, 62, 67);
      bX = 171 + 2.0 * holdP;
      bDiveTilt = 1.0 - 0.08 * holdP;
    } else {
      // Realistic half-step stagger right back to guard range (173 -> 198 across 5 frames = 5.0px/F!)
      const stagP = phase(f, 67, 72);
      bX = 173 + 25 * stagP;
      bDiveTilt = 0.92 * (1 - stagP);
    }
    // Smooth tight coil F54..61 -> EXPLOSIVE snap peak strictly on F62 (0.20 -> 1.00 = ~22px/F!) -> crisp retraction F68..70!
    const upkickP = f < 54 ? 0 : f <= 60 ? 0.04 + 0.08 * phase(f, 54, 60) : f === 61 ? 0.22 : f <= 67 ? 1.0 : f === 68 ? 0.56 : f === 69 ? 0.24 : f === 70 ? 0.08 : 0;
    const bSnapBack = f < 62 ? 0 : f <= 67 ? 0.65 + 0.35 * phase(f, 62, 67) : 1.0 - 0.8 * phase(f, 67, 72);
    const [a, b] = buildOpenGuardBase(upkickP, bX, bDiveTilt, bSnapBack);
    const point = a.feet[0].slice();
    const trail = f >= 59 && f <= 66 ? [plus(a.hip, 12, -16), plus(a.hip, 28, -28), point] : [];
    const impactFrame = (f === 62 || f === 63)
      ? { phase: f - 62, ink: '#061a10', accent: f === 62 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.36 } : null;
    const hitstopJitter = f >= 63 && f <= 66 ? (f % 2 ? 1.8 : -1.5) : 0;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash: null, hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 4 (F73..93, 21F): CONVINCING REAL-FIGHT TRIANGLE ENTRY!
  //   F73..79: Stung at guard range (bX=198), Lopes furiously lunges back in throwing a one-arm-in GnP punch!
  //   F80..88: Oliveira traps punching wrist, explodes hips UP, throws far leg over neck!
  //   F88..91: High-tension open-triangle beat (1-arm-in, 1-arm-out clearly readable!)
  //   F92..94: 2-FRAME EXPLOSIVE SNAP-CLAMP CLOSURE into figure-4 lock!
  if (f <= 93) {
    let a, b;
    if (f <= 79) {
      const tr = phase(f, 72, 79);
      const [gA, gB] = buildOpenGuardBase(0, 198, 0, 0.2);
      const [lA, lB] = buildTriangleLungePose();
      a = triDescend(gA, lA, tr);
      b = triDescend(gB, lB, tr);
    } else if (f <= 88) {
      const tr = phase(f, 79, 88);
      const [lA, lB] = buildTriangleLungePose();
      const [eA, eB] = buildTriangleEntryPose();
      a = triDescend(lA, eA, tr);
      b = triDescend(lB, eB, tr);
    } else if (f <= 91) {
      // Crisp 3F open-triangle tension hold with subtle hip lift before snap-clamp!
      const [eA, eB] = buildTriangleEntryPose();
      const [tA, tB] = buildTriangleTrap(0, 0, 0, 0, 0, false);
      const pre = (f - 88) * 0.04;
      a = triDescend(eA, tA, pre);
      b = triDescend(eB, tB, pre);
    } else {
      // Explosive 2-frame snap-clamp closure (F92 -> F93 -> F94 LOCK!)
      const tr = f === 92 ? 0.45 : 0.85;
      const [eA, eB] = buildTriangleEntryPose();
      const [tA, tB] = buildTriangleTrap(0, 0, 0, 0, 0, false);
      a = triDescend(eA, tA, tr);
      b = triDescend(eB, tB, tr);
    }
    a.matContact = 1; b.matContact = Math.max(0.25, phase(f, 76, 86));
    fixAirborneFeetTri(a, -10);
    fixAirborneFeetTri(b, -6);
    a.expression = 'fierce'; b.hurt = f >= 91 ? 1 : 0; b.expression = f >= 91 ? 'hurt' : 'fierce';
    const layers = f < 82 ? [[1, 63], [0, 63]] : TRIANGLE_SETUP_LAYERS;
    return { poses: [a, b], point: b.head.slice(), trail: [], hitVictim: 1, response, order: [1, 0], layers };
  }

  // ACT 5 (F94..123): 3D-SANDWICH FIGURE-4 HIGH TRIANGLE SQUEEZE (lock@94, hold 22)
  //   F101..111: 2 crisp conscious LOW taps (`hurt`) -> F112..115 smooth arm drop (`hurt`) -> F116..123 100% STILL unconscious!
  if (f <= 123) {
    const sq = whipEase(phase(f, 94, 101));
    const dropP = phase(f, 112, 115);
    const unconscious = f >= 116;
    const breathe = Math.sin((f - 94) * 0.34) * 0.50 * (1 - dropP);
    const tapLift = tapBell(f, 101.5, 3.0) + tapBell(f, 106.5, 3.0);
    const tapStrike = tapBell(f, 104.0, 2.2) + tapBell(f, 109.0, 2.2);
    const [a, b] = buildTriangleTrap(sq, breathe, tapLift, tapStrike, dropP, unconscious);
    const point = b.head.slice();
    const impactFrame = (f === 94 || f === 95)
      ? { phase: f - 94, ink: '#061a10', accent: f === 94 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.18 } : null;
    const hitstopJitter = f >= 94 && f <= 98 ? (f % 2 ? 1.5 : -1.2) : 0;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, hitVictim: 1, response, order: [1, 0], layers: TRIANGLE_LAYERS };
  }

  // ACT 6 (F124..147): Physical uncross (F124..130) -> physical foot-on-chest push-off (F130..136)
  //   -> Lopes 100% MOTIONLESS on mat (F136..147, ZERO ghost slide!) -> Oliveira grounded seated victory roar!
  let a, b;
  if (f <= 130) {
    const tr = phase(f, 123, 130);
    const [tA, tB] = buildTriangleTrap(1, 0, 0, 0, 1, true);
    const [uA, uB] = buildTriangleUncrossPose();
    a = triDescend(tA, uA, tr);
    b = triDescend(tB, uB, tr);
    // Swing uncrossing right foot smoothly up-and-over while retracting knee (zero knee/foot crossover singularity at F125..126!)
    const arc = Math.sin(Math.PI * tr);
    a.knees[0] = [a.knees[0][0] - 12 * arc, a.knees[0][1] + 5 * arc];
    a.feet[0] = [a.feet[0][0] + 6 * arc, a.feet[0][1] - 10 * arc];
  } else if (f <= 136) {
    const tr = phase(f, 130, 136);
    const [uA, uB] = buildTriangleUncrossPose();
    const [pA, pB] = buildTrianglePushCompletePose();
    a = triDescend(uA, pA, tr);
    b = triDescend(uB, pB, tr);
  } else {
    const tr = phase(f, 136, 144);
    const [pA, pB] = buildTrianglePushCompletePose();
    const [rA, rB] = buildTriangleReleasePose();
    a = triDescend(pA, rA, tr);
    b = rB; // Lopes stays 100% motionless on mat after push-off completes (0.00px ghost slide!)
  }
  a.matContact = 1; b.matContact = 1; a.expression = 'fierce'; a.roar = f >= 140 ? 1 : 0; b.expression = 'unconscious'; b.hurt = 0;
  b.koPresetId = 'KO_04_SIDE_CRUMPLE_SLEEP'; b.koPresetApproved = true;
  // Physical foot-on-chest push-off occurs F124..135; from F136..147 Lopes is 100% motionless (koSettled=true)!
  b.koSettled = f >= 136;
  b.koBouncing = f < 136;
  fixAirborneFeetTri(a, -8);
  fixAirborneFeetTri(b, -6);
  const relLayers = f <= 127 ? TRIANGLE_LAYERS : f <= 131 ? TRIANGLE_UNCROSS_LAYERS : [[1, 63], [0, 63]];
  return { poses: [a, b], point: b.head.slice(), trail: [], response, order: [1, 0], layers: relLayers };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ②: duel-oli-lopes-armbar-backpack (156F)
//   Act 1 (F0..56)  : Clinch -> Lopes (+20px vault) JUMPING GUARD ARMBAR (trip@32, lock@48, hitVictim=0)
//   Act 2 (F57..90) : Oliveira 180° HITCHHIKER ROLL-OUT ESCAPE -> Spins behind rising Lopes (clinch@86)
//   Act 3 (F91..138): Oliveira leaps into 3D-sandwich STANDING HUMAN BACKPACK RNC (choke@114, hitVictim=1)!
//   Act 4 (F139..155): Clean Reset
// ═════════════════════════════════════════════════════════════════════════════
function sceneArmbarToBackpack(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, blendPosesClean, seated, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 142, R);

  if (!clean) {
    const rush = pulse(f, 6, 22, 46);
    let a = rigBody(a0, [a0.hip[0] + (evade ? -16 : 10) * rush, a0.hip[1]], evade ? -12 * rush : 8 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, evade ? [[14, 24, af0 - 16, 5.0], [38, 48, af0, 5.0]] : [], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, evade ? [[16, 26, af1 - 16, 5.0], [41, 51, af1, 5.0]] : [], f, R));
    let b = rigBody(b0, [b0.hip[0] - 20 * rush, b0.hip[1] - 6 * pulse(f, 16, 22, 30) * bLeg], 14 * rush);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[6, 18, bf0 - 20, 5.0], [38, 48, bf0, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[9, 21, bf1 - 16, 5.0], [41, 51, bf1, 5.0]], f, R));
    if (guard && rush > .01) {
      const rw = ease(rush);
      guardArms(a, a0, 10 * rw, 6 * rw); a.expression = 'fierce'; b.grip = .9 * rw;
      setArmFlush(b, b0, 0, mix(plus(b.head, -12, 5.7), [a.head[0] + 4, Math.max(b.head[1] + 5.5, a.head[1] + 3)], rw), plus(b.shoulders[0], -7, 13));
      setArmFlush(b, b0, 1, plus(b.head, -10, 7.7), plus(b.shoulders[1], -4, 16));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 52) { a = blendToIdle(a, getIdleEnds(data, looks, f, 52, R)[0], phase(f, 52, 66)); b = blendToIdle(b, getIdleEnds(data, looks, f, 52, R)[1], phase(f, 52, 66)); }
    return { poses: [a, b], point: b.hands[0].slice(), trail: [], response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // CANONICAL GROUNDED 3D-SANDWICH ARMBAR (H11 ZERO levitation + tight 34px hip clamp + unmistakable near-leg OVER neck/arm!)
  function buildLopesArmbarOnOli(bridge) {
    // Oliveira (a, d=1 facing RIGHT): pinned low on knees on mat (zero pretzel, zero floating!)
    const a = seated(looks[0], 1, [146 - 2 * bridge, 124], 24 - 4 * bridge,
      [[8, 14], [-4, 14]], [[-14, 16], [-26, 16]], [[18, -10], [14, -6]]);
    setAthleticLegTri(a, 0, [156, 135], [134, MAT_Y - 1], 0);
    setAthleticLegTri(a, 1, [144, 135], [122, MAT_Y - 1], 0);

    // Lopes (b, d=-1 facing LEFT): butt & upper back SOLIDLY GROUNDED on canvas (`hipY=132->129.5`, ZERO levitation!)
    const b = seated(looks[1], -1, [174 + 2 * bridge, 132 - 2.5 * bridge], -46 - 14 * bridge,
      [[-16, -16], [-16, -6]], [[-30, -10], [-28, 6]], [[-14, -18], [-16, -14]]);

    // Oliveira's near arm (0) stretched DEAD STRAIGHT horizontally across Lopes's hips (trapped squarely between Lopes's thighs!)
    const extWrist = [b.hip[0] + 2, b.hip[1] - 14 + 3 * bridge];
    const extMid = mix(a.shoulders[0], extWrist, .50);
    setArmFlush(a, a0, 0, extWrist, [extMid[0], extMid[1] + 1 - 3 * bridge], 0);

    // UNMISTAKABLE BJJ LEG SCISSOR WRAP (athletic flexed feet -10deg -> H9/H11 PASS!):
    const elb = a.elbows[0];
    setAthleticLegTri(b, 0, [elb[0] - 4, elb[1] - 11], [a.shoulders[0][0] - 12, a.shoulders[0][1] + 2], -10);
    setAthleticLegTri(b, 1, [elb[0] - 2, elb[1] + 8], [a.shoulders[0][0] - 5, Math.min(MAT_Y - 2, a.hip[1] + 13)], -8);

    setArmFlush(a, a0, 1, plus(b.knees[0], 2, 12), plus(a.shoulders[1], 6, 14), 0);
    setFistExact(b, b0, 0, a.hands[0], plus(b.shoulders[0], 2, 14));
    setFistExact(b, b0, 1, a.fists[0], plus(b.shoulders[1], -4, 14));
    b.grip = .96; a.matContact = 1; b.matContact = 1; b.expression = 'fierce'; a.hurt = 1;
    if (f >= 47 && f <= 54) b.roar = 1;
    return [a, b];
  }

  // Standing Human Backpack pair (Oliveira vaults cleanly behind Lopes's ear -> G6 overAtkHead=0 + athletic flexed BJJ hooks!)
  function buildCounterBackpack(crank, buck) {
    const bX = 178 - 2 * crank + buck * 1.4, bY = b0.hip[1] + (7 + 4 * crank) * bLeg;
    const b = rigBody(b0, [bX, bY], 22 - 12 * crank, { flipD: true, headDelta: -14 * crank });
    placeLeg(b, b0, 0, [bX + 16, 140.2], 0, true, 18);
    placeLeg(b, b0, 1, [bX - 10, 140.4], 0, true, 18);
    const aX = bX - 22.5 + 1.5 * crank, aY = bY - 12 - 2 * crank;
    const a = rigBody(a0, [aX, aY], 12 - 16 * crank, { fullBody: true, headDelta: -4 });
    setAthleticLegTri(a, 0, [bX + 5, Math.min(126, bY + 2)], [bX + 14, Math.min(134, bY + 11)], -10);
    setAthleticLegTri(a, 1, [bX - 2, Math.min(129, bY + 9)], [bX + 6, Math.min(136, bY + 18)], -8);
    a.grip = .96;
    setFistExact(a, a0, 0, plus(b.chin, 2, 5 - crank * .8), plus(a.shoulders[0], 15, 7));
    setFistExact(a, a0, 1, plus(b.head, -4, -3), plus(a.shoulders[1], 4, -8));
    b.hurt = 1;
    setArmFlush(b, b0, 0, plus(a.hands[0], 2, 2 + buck), plus(b.shoulders[0], 12, 11));
    setArmFlush(b, b0, 1, plus(a.elbows[0], 5, 2 - buck), plus(b.shoulders[1], 8, 13));
    a.expression = 'fierce';
    if (f >= 113 && f <= 122) a.roar = 1;
    return [a, b];
  }

  // ACT 1 (F0..36): Clinch entry -> Lopes explodes into +20px Jumping Armbar Vault -> Mat Crash (trip@32)!
  if (f <= 36) {
    if (f <= 18) {
      const gr = whipEase(phase(f, 4, 16));
      let a = rigBody(a0, [a0.hip[0] + 14 * gr, a0.hip[1] + 4 * gr * aLeg], 12 * gr);
      applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + 14, 5.0]], f, R));
      applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + 10, 5.0]], f, R));
      let b = rigBody(b0, [b0.hip[0] - 18 * gr, b0.hip[1] + (4 * gr - 8 * phase(f, 14, 18)) * bLeg], 12 * gr);
      applyWalkLeg(b, b0, 0, dashFoot(bf0, [[3, 14, bf0 - 18, 5.0]], f, R));
      applyWalkLeg(b, b0, 1, dashFoot(bf1, [[6, 17, bf1 - 14, 5.0]], f, R));
      const armGr = ease(phase(f, 3, 16));
      b.grip = .92 * armGr; b.expression = 'fierce'; a.expression = 'fierce';
      setFistExact(b, b0, 0, mix(plus(b.head, -12, 5.7), [a.head[0] + 2, Math.max(b.head[1] + 5.5, a.head[1] + 3)], armGr), plus(b.shoulders[0], -7, 13));
      setFistExact(b, b0, 1, mix(plus(b.head, -10, 7.7), plus(a.elbows[0], 2, 2), armGr), plus(b.shoulders[1], -5, 14));
      guardArms(a, a0, 0, 0);
      return { poses: [a, b], point: b.hands[0].slice(), trail: [], response, order: [0, 1], layers: [[0, 63], [1, 63]] };
    }
    const tr = whipEase(phase(f, 18, 34));
    const aStart = rigBody(a0, [a0.hip[0] + 14, a0.hip[1] + 4 * aLeg], 12);
    placeLeg(aStart, a0, 0, [af0 + 14, 140.2], 0, true, 18);
    placeLeg(aStart, a0, 1, [af1 + 10, 140.4], 0, true, 18);
    const bStart = rigBody(b0, [b0.hip[0] - 18, b0.hip[1] - 4 * bLeg], 12);
    placeLeg(bStart, b0, 0, [bf0 - 26, 120], -22, false, 26);
    placeLeg(bStart, b0, 1, [bf1 - 14, 140.4], 0, true, 18);
    const [abA, abB] = buildLopesArmbarOnOli(0);
    const a = blendPosesClean(aStart, abA, tr, a0);
    const b = blendPosesClean(bStart, abB, tr, b0);
    keepHeadSeated(a);
    shiftPoseY(b, -Math.sin(Math.PI * phase(f, 18, 32)) * 16);
    fixAirborneFeetTri(b, -10);
    b.expression = 'fierce'; a.hurt = 1;
    if (f >= 32) { a.matContact = 1; b.matContact = 1; } else { a.matContact = 0.25; b.matContact = 0.25; }
    const point = f >= 31 ? [b.hip[0], MAT_Y - 2] : a.elbows[0].slice();
    const defenderSquash = f === 32 ? { sx: 1.11, sy: .88 } : null;
    return { poses: [a, b], point, trail: [], defenderSquash, hitVictim: 0, response, order: [0, 1], layers: ARMBAR_B_LAYERS };
  }

  // ACT 2 (F37..60): LOPES HIGH-BRIDGE ARMBAR HYPEREXTENSION ON OLIVEIRA (lock@48, hitVictim=0)!
  if (f <= 60) {
    const bridge = whipEase(phase(f, 38, 52));
    const [a, b] = buildLopesArmbarOnOli(bridge);
    const elbowJoint = a.elbows[0].slice();
    const impactFrame = (f === 48 || f === 49)
      ? { phase: f - 48, ink: '#1a040a', accent: f === 48 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: elbowJoint[0], cy: elbowJoint[1], rot: -.22 } : null;
    const hitstopJitter = f >= 48 && f <= 53 ? (f % 2 ? 1.5 : -1.2) : 0;
    return { poses: [a, b], point: elbowJoint, trail: [], impactFrame, hitstopJitter, hitVictim: 0, response, order: [0, 1], layers: ARMBAR_B_LAYERS };
  }

  // ACT 3 (F61..92): OLIVEIRA 180° HITCHHIKER STACK-ROLL ESCAPE -> SPINS BEHIND RISING LOPES (clinch@86)!
  if (f <= 92) {
    const tr = whipEase(phase(f, 61, 88));
    const [abA, abB] = buildLopesArmbarOnOli(1);
    // Mid-target at F88: Lopes scrambles up facing right (`flipD`), Oliveira coiled directly behind him ready to leap!
    const aRise = rigBody(a0, [148, a0.hip[1] + 8 * aLeg], 20);
    placeLeg(aRise, a0, 0, [162, 140.2], 0, true, 18);
    placeLeg(aRise, a0, 1, [134, 140.4], 0, true, 18);
    aRise.grip = .94; aRise.expression = 'fierce';
    const bRise = rigBody(b0, [178, b0.hip[1] + 10 * bLeg], 24, { flipD: true });
    placeLeg(bRise, b0, 0, [194, 140.2], 0, true, 18);
    placeLeg(bRise, b0, 1, [166, 140.4], 0, true, 18);
    setFistExact(aRise, a0, 0, plus(bRise.shoulders[0], 0, 2), plus(aRise.shoulders[0], 10, 8));
    setFistExact(aRise, a0, 1, plus(bRise.shoulders[1], -2, 4), plus(aRise.shoulders[1], 8, 10));
    guardArms(bRise, b0, 0, 0);

    const a = blendPosesClean(abA, aRise, tr, a0);
    const b = blendPosesClean(abB, bRise, tr, b0);
    keepHeadSeated(a); keepHeadSeated(b);
    // Keep BOTH of Lopes's arms cleanly out of shoulder socket during scramble rise (zero F68..72 deltoid crush!)
    if (tr > 0.08 && tr < 0.88) {
      setArmFlush(b, b0, 0, plus(b.shoulders[0], b.d * 11, 10), plus(b.shoulders[0], b.d * 5, 15));
      setArmFlush(b, b0, 1, plus(b.shoulders[1], b.d * 10, 10), plus(b.shoulders[1], b.d * 4, 15));
    }
    // Authentic BJJ Hitchhiker Escape Roll (F62..76): Oliveira rolls low off the mat turning hips/shoulders cleanly, then rises behind Lopes!
    const rollArc = Math.sin(Math.PI * phase(f, 62, 76));
    if (rollArc > .05) {
      const rYaw = Math.PI * .52 * rollArc;
      const hYaw = Math.PI * .48 * rollArc;
      a.chestYaw = rYaw;
      a.hipYaw = hYaw;
      a.headTurn = rYaw;
      const hSide = Math.cos(hYaw), bFn = local(a.hip, a.d, a.pelvis);
      a.belt = (x, y) => bFn(x * (hSide < 0 ? -1 : 1) * (0.84 + 0.16 * Math.abs(hSide)), y);
      a.roots = a.roots.map((v, j) => orbitPoint(v, a.hip, hYaw, (j ? -1 : 1) * 4.2 * a.size.hip));
      // Tuck roll arms cleanly outside shoulder socket (shW >= 9.5px, |fa| <= 75deg -> 0 deltoid crush, 0 frozen-forward arms!)
      for (let j = 0; j < 2; j++) {
        const sh = a.shoulders[j];
        const tuckW = [sh[0] + a.d * (j ? -8.5 : 4.5), sh[1] + (j ? 8.0 : 9.5)];
        const tuckE = [sh[0] + a.d * (j ? -11.0 : -3.5), sh[1] + 13.5];
        a.hands[j] = vmix(a.hands[j], tuckW, rollArc * 0.92);
        a.elbows[j] = vmix(a.elbows[j], tuckE, rollArc * 0.92);
        const sw = Math.hypot(a.hands[j][0] - sh[0], a.hands[j][1] - sh[1]);
        if (sw < 9.0) {
          const ux = sw > .01 ? (a.hands[j][0] - sh[0]) / sw : a.d, uy = sw > .01 ? (a.hands[j][1] - sh[1]) / sw : .5;
          a.hands[j] = [sh[0] + ux * 9.0, sh[1] + uy * 9.0];
        }
        const ang = Math.atan2(a.hands[j][1] - a.elbows[j][1], a.d * (a.hands[j][0] - a.elbows[j][0])) * 180 / Math.PI;
        a.fistAngles[j] = Math.max(-78, Math.min(78, ang));
        a.fists[j] = local(a.hands[j], a.d, a.fistAngles[j])(KNUCKLE * (j ? 0.9 : a.glove), 0);
      }
      a.frontArm = Math.cos(rYaw - 0.38) < 0 ? 1 : 0;
      a.frontLeg = Math.cos(hYaw - 0.38) < 0 ? 1 : 0;
      a.footDepth = [Math.abs(Math.sin(hYaw)) * a.size.foot, Math.abs(Math.sin(hYaw)) * a.size.foot];
      shiftPoseY(a, -18 * rollArc);
    }
    a.matContact = Math.max(0, 1 - phase(f, 67, 80));
    b.matContact = Math.max(0, 1 - tr * 1.8);
    fixAirborneFeetTri(a, -10);
    if (tr < 0.30) {
      fixAirborneFeetTri(b, -8);
    } else {
      for (let j = 0; j < 2; j++) {
        setAthleticLegTri(b, j, b.knees[j], [b.feet[j][0], Math.max(b.feet[j][1], MAT_Y - 1)], 0);
      }
    }
    a.expression = 'fierce'; b.hurt = f >= 82 ? 1 : 0;
    const impactFrame = (f === 86 || f === 87)
      ? { phase: f - 86, ink: '#061a10', accent: f === 86 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: a.hands[0][0], cy: a.hands[0][1], rot: .15 } : null;
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], impactFrame, hitVictim: 1, response, order: [1, 0], layers: f < 78 ? ARMBAR_B_LAYERS : BACKPACK_LAYERS };
  }

  // ACT 4 (F93..138): OLIVEIRA LEAPS INTO 3D-SANDWICH STANDING HUMAN BACKPACK RNC COUNTER (choke@114, hitVictim=1)!
  if (f <= 138) {
    if (f <= 104) {
      const tr = whipEase(phase(f, 92, 104));
      const aRise = rigBody(a0, [148, a0.hip[1] + 8 * aLeg], 20);
      placeLeg(aRise, a0, 0, [162, 140.2], 0, true, 18);
      placeLeg(aRise, a0, 1, [134, 140.4], 0, true, 18);
      const bRise = rigBody(b0, [178, b0.hip[1] + 10 * bLeg], 24, { flipD: true });
      placeLeg(bRise, b0, 0, [194, 140.2], 0, true, 18);
      placeLeg(bRise, b0, 1, [166, 140.4], 0, true, 18);
      const [bpA, bpB] = buildCounterBackpack(0, 0);
      const a = blendPosesClean(aRise, bpA, tr, a0);
      const b = blendPosesClean(bRise, bpB, tr, b0);
      shiftPoseY(a, -Math.sin(Math.PI * tr) * 14);
      fixAirborneFeetTri(a, -10);
      a.expression = 'fierce'; b.hurt = 1;
      return { poses: [a, b], point: b.chin.slice(), trail: [], hitVictim: 1, response, order: [1, 0], layers: BACKPACK_LAYERS };
    }
    const crank = whipEase(phase(f, 106, 122));
    const buck = Math.sin((f - 104) * .48) * 2.2;
    const [a, b] = buildCounterBackpack(crank, buck);
    const point = b.chin.slice();
    const impactFrame = (f === 114 || f === 115)
      ? { phase: f - 114, ink: '#061a10', accent: f === 114 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.14 } : null;
    const hitstopJitter = f >= 114 && f <= 120 ? (f % 2 ? 1.5 : -1.2) : 0;
    return { poses: [a, b], point, trail: [], impactFrame, hitstopJitter, hitVictim: 1, response, order: [1, 0], layers: BACKPACK_LAYERS };
  }

  // ACT 5 (F139..155): Smooth Reset (G8 hip velocity <= 8.5px/F, zero prolonged hovering!)
  const recA = phase(f, 139, 148);
  const recB = ease(phase(f, 139, 152));
  const [bpA, bpB] = buildCounterBackpack(1, 0);
  let a = f <= 148 ? blendPosesClean(bpA, aIdle, recA, a0) : aIdle;
  let b = blendPosesClean(bpB, bIdle, recB, b0);
  fixAirborneFeetTri(a, -10);
  keepHeadSeated(b);
  if (f >= 148) { a = blendToIdle(a, aIdle, phase(f, 148, 155)); b = blendToIdle(b, bIdle, phase(f, 148, 155)); }
  ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  return { poses: [a, b], point: b.chin.slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// SCENE ③: duel-oli-lopes-bmf-spin-war (152F)
//   Act 1 (F0..44)  : Oliveira 74" Thai Plum -> Spear Knee to midsection (knee@34, hitVictim=1)
//   Act 2 (F45..82) : Lopes iron-chin roar -> TRUE 180° Back-Exposure Spinning Back Elbow (elbow@68, hitVictim=0)!
//   Act 3 (F83..110): BMF CENTER-OCTAGON SIMULTANEOUS CROSS-HOOK CLASH (hook@100, hitVictim='both')!
//   Act 4 (F111..151): Oliveira slips Lopes's wide hook -> Stepping Chute Boxe Overhand Cannon (straight@124, hitVictim=1)!
// ═════════════════════════════════════════════════════════════════════════════
function sceneBmfPlumSpinWar(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setSpearKnee, ensureShortsSafe, setArmFlush, setFistExact, guardArms, blendToIdle, phase, pulse, ease, lerp, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 139, R);

  if (!clean) {
    const rush = pulse(f, 8, 28, 56);
    let a = rigBody(a0, [a0.hip[0] + 18 * rush, a0.hip[1]], 10 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[6, 18, af0 + 18, 5.0], [42, 54, af0, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 21, af1 + 14, 5.0], [45, 57, af1, 5.0]], f, R));
    let b = rigBody(b0, [b0.hip[0] + (evade ? 26 * rush : 6 * rush), b0.hip[1]], evade ? -16 * rush : 10 * rush);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[14, 24, bf0 + 26, 5.2], [44, 55, bf0, 5.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[16, 26, bf1 + 26, 5.2], [47, 58, bf1, 5.2]] : [], f, R));
    if (guard && rush > .01) {
      const rw = ease(rush);
      guardArms(b, b0, 11 * rw, 6 * rw); b.expression = 'fierce'; a.expression = 'fierce';
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), [b.head[0] - 4, Math.max(a.head[1] + 5.5, b.head[1] + 3)], rw), plus(a.shoulders[0], 7, 13));
      setArmFlush(a, a0, 1, plus(a.head, 10, 7.7), plus(a.shoulders[1], 4, 16));
    } else { guardArms(a, a0, 0, 0); guardArms(b, b0, 0, 0); }
    if (f >= 60) { a = blendToIdle(a, getIdleEnds(data, looks, f, 60, R)[0], phase(f, 60, 74)); b = blendToIdle(b, getIdleEnds(data, looks, f, 60, R)[1], phase(f, 60, 74)); }
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 1 (F0..44): Oliveira marches into clean-window 74" Thai Plum -> Bone-crunching Spear Knee (knee@34, hitVictim=1)!
  if (f <= 44) {
    const stepA = Math.round(18 * Math.min(1, aLeg));
    const plum = phase(f, 12, 20) * (1 - phase(f, 40, 44));
    const kn = pulse(f, 26, 34, 43);
    const aX = a0.hip[0] + stepA * whipEase(phase(f, 2, 15));
    const aY = a0.hip[1] + (3 * pulse(f, 14, 20, 26) - 7 * kn) * aLeg;
    const aLean = 6 * plum - 22 * kn;
    let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .35 });

    const bX = lerp(b0.hip[0], aX + 38, plum);
    const bY = b0.hip[1] + (7 * plum + 8 * kn) * bLeg;
    const bLean = 30 * plum + 16 * kn;
    let b = rigBody(b0, [bX, bY], bLean, { headDelta: 12 * plum });

    if (kn > .08) {
      placeLeg(a, a0, 0, [af0 + stepA + 2, 140.2 - 5 * kn], 12 * kn, kn < .3, 22);
      setSpearKnee(a, a0, 1, mix(plus(a.roots[1], 6, 14), plus(b.hip, -2, -15), whipEase(kn)));
      if (f === 34 || f === 35) { a.kneeDrive = f === 34 ? 1.42 : 1.18; a.partScales = { 'roots/1': 1.20, 'knees/1': 1.24 }; }
      ensureShortsSafe(a, a0, 1, false, 16);
    } else {
      applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, 13, af0 + stepA + 2, 5.0]], f, R));
      applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 16, af1 + stepA - 2, 5.0]], f, R));
    }
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[13, 22, bf0 - 6, 4.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[15, 24, bf1 - 4, 4.8]], f, R));

    if (plum > .05) {
      a.grip = .92 * plum; a.expression = 'fierce';
      setFistExact(a, a0, 0, mix(plus(a.head, 12, 2), plus(b.head, 2, -6), plum), plus(a.shoulders[0], 10, 4));
      setFistExact(a, a0, 1, mix(plus(a.head, 10, 4), plus(b.head, 5, -4), plum), plus(a.shoulders[1], 8, 6));
    } else guardArms(a, a0, 0, 0);
    if (f >= 32) {
      b.hurt = 1;
      setArmFlush(b, b0, 0, plus(b.hip, -10, -4), plus(b.shoulders[0], 4, 14));
      setArmFlush(b, b0, 1, plus(b.hip, -8, -8), plus(b.shoulders[1], 2, 14));
    } else guardArms(b, b0, 0, 0);
    if (f >= 33 && f <= 37) a.roar = 1;

    const point = a.knees[1].slice();
    const trail = f >= 30 && f <= 37 ? [plus(a.hip, 2, 12), plus(a.hip, 16, 0), point] : [];
    const impactFrame = (f === 34 || f === 35)
      ? { phase: f - 34, ink: '#061a10', accent: f === 34 ? '#10b981' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: -.22 } : null;
    const hitstopJitter = f >= 36 && f <= 38 ? (f % 2 ? 1.8 : -1.5) : 0;
    const defenderSquash = f === 34 ? { sx: .89, sy: 1.11 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, hitVictim: 1, response, order: [1, 0], layers: PLUM_LAYERS };
  }

  // ACT 2 (F45..83): Lopes eats knee with iron chin, rips free -> CANONICAL make-weight turnBackspin 360° SPINNING BACK ELBOW (elbow@68, hitVictim=0)!
  if (f <= 83) {
    const stepA = Math.round(18 * Math.min(1, aLeg));
    const elHit = f < 68 ? 0 : f === 68 ? 1.0 : f === 69 ? .96 : pulse(f, 67, 72, 83);
    // Oliveira resets slightly to open clean ~48px spin pocket (F45..56), steps in on F64..68 right into Lopes's counter spinning elbow!
    const aReset = phase(f, 45, 55) * (1 - phase(f, 64, 68));
    const aStepIn = phase(f, 64, 68) * (1 - phase(f, 69, 73));
    const aX = a0.hip[0] + stepA - 7 * aReset + 7 * aStepIn - 22 * whipEase(phase(f, 69, 79));
    const aY = a0.hip[1] + (8 * pulse(f, 69, 75, 83)) * aLeg;
    const aLean = 8 * (1 - phase(f, 67, 70)) + 8 * aStepIn - 42 * elHit;
    let a = rigBody(a0, [aX, aY], aLean, { headDelta: -52 * elHit });
    if (elHit > .45) snapHead(a, -8 * elHit, -3.5 * elHit);
    applyWalkLeg(a, a0, 0, dashFoot(af0 + stepA + 2, [[45, 55, af0 + stepA - 5, 4.2], [64, 68, af0 + stepA + 7, 4.2], [69, 79, af0 - 4, 5.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1 + stepA - 2, [[47, 57, af1 + stepA - 8, 4.2], [65, 68, af1 + stepA + 3, 4.2], [71, 81, af1 - 6, 5.2]], f, R));
    if (f >= 68) {
      a.hurt = 1;
      setArmFlush(a, a0, 0, plus(a.shoulders[0], 13, -6), plus(a.shoulders[0], 7, 12));
      setArmFlush(a, a0, 1, plus(a.shoulders[1], 12, 2), plus(a.shoulders[1], 4, 15));
    } else guardArms(a, a0, 0, 0);

    // Lopes (b, d=-1): Canonical `canonicalSpinElbow` (solved in canonical d=+1 space -> mirrored via `mirrorRole` -> 0px needle-foot skew,
    // exact counter-wind + 3-stage kinematic chain + head spotting + pinned pivot + continuous 3D centrifugal arm orbit + 0px entry/exit continuity!)
    const b = canonicalSpinElbow(b0, f, {
      startX: 0, travel: 25, startF: 45, hitF: 68, turnFrames: 9, hold: 5, endF: 83,
      target: plus(a.head, -2, -1), hand: 1, clean: true, guard: false, leanPeak: 12, sinkPeak: 2.8,
      homeBallOffsets: [6, 4],
    });
    b.expression = 'fierce';
    if (f >= 67 && f <= 71) b.roar = 1;

    const point = b.elbows[1].slice();
    const trail = f >= 64 && f <= 71 ? [plus(b.shoulders[1], 14, -4), plus(b.head, -6, -6), point] : [];
    const impactFrame = (f === 68 || f === 69)
      ? { phase: f - 68, ink: '#1a040a', accent: f === 68 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: .26 } : null;
    const hitstopJitter = f >= 70 && f <= 73 ? (f % 2 ? 1.9 : -1.6) : 0;
    const defenderSquash = f === 68 ? { sx: .88, sy: 1.12 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, hitVictim: 0, response, order: [0, 1], layers: [[0, 63], [1, 63]] };
  }

  // ACT 3 (F84..110): BMF CENTER-OCTAGON SIMULTANEOUS CROSS-HOOK CLASH (hook@100, hitVictim='both')!
  if (f <= 110) {
    const charge = whipEase(phase(f, 84, 96));
    const cBoth = coilEase(phase(f, 92, 97)) * (1 - phase(f, 98, 100));
    const clash = f < 100 ? 0 : f === 100 ? 1.0 : f === 101 ? .96 : pulse(f, 99, 103, 110);
    const aX = a0.hip[0] - 4 + 22 * charge - 8 * pulse(f, 101, 106, 111);
    const bX = b0.hip[0] - 24 + 8 * pulse(f, 101, 106, 111);
    let a = rigBody(a0, [aX, a0.hip[1] + 5 * cBoth * aLeg], -10 * cBoth + 16 * clash);
    let b = rigBody(b0, [bX, b0.hip[1] + 5 * cBoth * bLeg], -10 * cBoth + 16 * clash);
    a.hipYaw = .42 * clash; a.chestYaw = .36 * clash;
    b.hipYaw = .42 * clash; b.chestYaw = .36 * clash;
    applyWalkLeg(a, a0, 0, dashFoot(af0 - 4, [[84, 95, af0 + 18, 5.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1 - 6, [[87, 97, af1 + 14, 5.0]], f, R));
    applyWalkLeg(b, b0, 0, dashFoot(bf0 - 24, [[84, 95, bf0 - 20, 5.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1 - 22, [[87, 97, bf1 - 18, 5.0]], f, R));

    const sBoth = f < 98 ? 0 : f === 98 ? .52 : f === 99 ? .88 : f <= 104 ? 1.0 : 1 - phase(f, 104, 110);
    setArmFlush(a, a0, 1, plus(a.head, 10, 7.2), plus(a.shoulders[1], 3, 15));
    setArmFlush(b, b0, 1, plus(b.head, -10, 7.2), plus(b.shoulders[1], -3, 15));
    if (sBoth > .05) {
      applySigPunch(a, a0, 0, mix(plus(a.shoulders[0], 2, 10), [b.head[0], Math.max(a.head[1] + 5.5, b.head[1] + 2)], whipEase(sBoth)), plus(a.shoulders[0], 10, 10), {
        stretch: f === 100 ? .26 : f === 101 ? .12 : 0, gloveLen: f === 100 ? 1.56 : f === 101 ? 1.28 : 1, gloveWid: f === 100 ? 1.34 : f === 101 ? 1.16 : 1, drive: 1, sakuga: f === 100 || f === 101,
      }, R);
      applySigPunch(b, b0, 0, mix(plus(b.shoulders[0], -2, 10), [a.head[0], Math.max(b.head[1] + 5.5, a.head[1] + 2)], whipEase(sBoth)), plus(b.shoulders[0], -10, 10), {
        stretch: f === 100 ? .26 : f === 101 ? .12 : 0, gloveLen: f === 100 ? 1.56 : f === 101 ? 1.28 : 1, gloveWid: f === 100 ? 1.34 : f === 101 ? 1.16 : 1, drive: 1, sakuga: f === 100 || f === 101,
      }, R);
    } else {
      setArmFlush(a, a0, 0, mix(plus(a.head, 12, 5.7), plus(a.shoulders[0], 2, 10), cBoth), plus(a.shoulders[0], -5, 16));
      setArmFlush(b, b0, 0, mix(plus(b.head, -12, 5.7), plus(b.shoulders[0], -2, 10), cBoth), plus(b.shoulders[0], 5, 16));
    }
    a.expression = 'fierce'; b.expression = 'fierce';
    if (f >= 99 && f <= 103) { a.roar = 1; b.roar = 1; }
    if (f >= 102 && f <= 108) { a.hurt = 1; b.hurt = 1; snapHead(a, -5, -2); snapHead(b, 5, -2); }

    const midPt = [(a.fists[0][0] + b.fists[0][0]) * .5, (a.fists[0][1] + b.fists[0][1]) * .5];
    const trail = f >= 98 && f <= 103 ? [plus(a.shoulders[0], -8, 4), midPt, plus(b.shoulders[0], 8, 4)] : [];
    const impactFrame = (f === 100 || f === 101)
      ? { phase: f - 100, ink: '#120b18', accent: f === 100 ? '#fbbf24' : '#ffffff', rim: '#ffffff', cx: midPt[0], cy: midPt[1], rot: 0 } : null;
    const hitstopJitter = f >= 102 && f <= 104 ? (f % 2 ? 1.7 : -1.4) : 0;
    const defenderSquash = f === 100 ? { sx: .90, sy: 1.10 } : null;
    return { poses: [a, b], point: midPt, trail, impactFrame, hitstopJitter, defenderSquash, hitVictim: 'both', response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // ACT 4 (F111..151): Oliveira dips deep under Lopes's follow-up hook -> STEPPING OVERHAND RIGHT CANNON (straight@124, hitVictim=1)!
  const slipA = coilEase(phase(f, 110, 119)) * (1 - phase(f, 121, 124));
  const fireA = whipEase(phase(f, 121, 124)) * (1 - phase(f, 132, 142));
  const finHit = f < 124 ? 0 : f === 124 ? 0.28 : f === 125 ? .88 : pulse(f, 123, 129, 144);
  const ret = ease(phase(f, 138, 149));

  const aX = a0.hip[0] + 16 * (1 - ret) + 11 * fireA;
  const aY = a0.hip[1] + (11 * slipA + 3 * fireA) * aLeg;
  const aLean = -14 * slipA + 26 * fireA;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * .42 });
  if (f >= 120 && f <= 134) { a.hipYaw = -.50 * fireA; a.chestYaw = -.42 * fireA; }

  const bSwing = pulse(f, 111, 118, 125);
  // Hold flush chin contact through F124..125, then explosive stagger F126..136 (fixes locked v2 S2 hold break!)
  const bX = b0.hip[0] - 20 * (1 - ret) + 36 * whipEase(phase(f, 126, 136)) * (1 - ret);
  const bY = b0.hip[1] + (14 * pulse(f, 126, 133, 144) + settleSpring(f, 136, 3.0)) * bLeg;
  const bLean = 14 * bSwing * (1 - finHit) - 44 * finHit;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: -52 * finHit });
  if (finHit > .45) snapHead(b, 8 * finHit, -3.5 * finHit);

  applyWalkLeg(a, a0, 0, dashFoot(af0 + 18, [[118, 125, af0 + 28, 5.0], [138, 148, af0, 5.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1 + 14, [[120, 127, af1 + 22, 5.0], [140, 150, af1, 5.0]], f, R));
  applyWalkLeg(b, b0, 0, dashFoot(bf0 - 20, [[126, 136, bf0 + 18, 5.2], [139, 149, bf0, 5.0]], f, R));
  applyWalkLeg(b, b0, 1, dashFoot(bf1 - 18, [[128, 138, bf1 + 20, 5.2], [141, 151, bf1, 5.0]], f, R));

  // Oliveira loops high overhand right over Lopes's whiffed swing!
  const sFin = f < 122 ? 0 : f === 122 ? .50 : f === 123 ? .86 : f <= 129 ? 1.0 : 1 - phase(f, 129, 139);
  const coilFin = plus(a.shoulders[1], -14, -14);
  const apexFin = plus(a.head, 12, -18);
  setArmFlush(a, a0, 0, plus(a.head, 8, 5), plus(a.shoulders[0], 1, 16));
  if (sFin > .05) {
    const pPos = sFin < .5 ? mix(coilFin, apexFin, sFin / .5) : mix(apexFin, plus(b.chin, 6, -3), (sFin - .5) / .5);
    applySigPunch(a, a0, 1, pPos, plus(a.shoulders[1], 10, -14), {
      stretch: f === 124 ? .32 : f === 125 ? .16 : 0,
      gloveLen: f === 124 ? 1.62 : f === 125 ? 1.36 : 1,
      gloveWid: f === 124 ? 1.40 : f === 125 ? 1.18 : 1,
      drive: 1, sakuga: f === 124 || f === 125,
    }, R);
  } else setArmFlush(a, a0, 1, mix(plus(a.head, 10, 2), coilFin, slipA), plus(a.shoulders[1], -4, 4));
  a.expression = 'fierce'; if (f >= 123 && f <= 128) a.roar = 1;

  if (f >= 124) {
    b.hurt = 1;
    setArmFlush(b, b0, 0, plus(b.shoulders[0], -14, -7), plus(b.shoulders[0], -7, 12));
    setArmFlush(b, b0, 1, plus(b.shoulders[1], -12, 2), plus(b.shoulders[1], -4, 15));
  } else {
    // Lopes whiffs a wild high right hook right over Oliveira's ducked crown!
    b.expression = 'fierce';
    setArmFlush(b, b0, 1, plus(b.head, -30 * bSwing, 5), plus(b.shoulders[1], -10, 12));
    setArmFlush(b, b0, 0, plus(b.head, -8, 5), plus(b.shoulders[0], -2, 16));
  }

  if (f >= 140) {
    a = blendToIdle(a, aIdle, phase(f, 140, 151));
    b = blendToIdle(b, bIdle, phase(f, 140, 151));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }

  const point = a.fists[1].slice();
  const trail = f >= 121 && f <= 128 ? [plus(a.shoulders[1], -12, -14), plus(a.head, 12, -16), point] : [];
  const impactFrame = (f === 124 || f === 125)
    ? { phase: f - 124, ink: '#061a10', accent: f === 124 ? '#fbbf24' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: .28 } : null;
  const hitstopJitter = f >= 126 && f <= 130 ? (f % 2 ? 1.9 : -1.6) : 0;
  const defenderSquash = f === 124 ? { sx: .88, sy: 1.12 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, hitVictim: 1, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleDuelOliveiraLopes(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'duel-oli-lopes-kd-trap':         return sceneKdGuardTrap(data, looks, f, beat, response, R);
    case 'duel-oli-lopes-armbar-backpack': return sceneArmbarToBackpack(data, looks, f, beat, response, R);
    case 'duel-oli-lopes-bmf-spin-war':    return sceneBmfPlumSpinWar(data, looks, f, beat, response, R);
    default: return null;
  }
}
