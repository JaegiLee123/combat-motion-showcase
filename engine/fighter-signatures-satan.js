// fighter-signatures-satan.js — Mr. Satan (Hercule · 188cm · 94kg) Bespoke 7-Signature Suite (Textbook Reference Quality)
// Engineered strictly under AI_VS_ANIMATION_PASS_PROTOCOL (v2026.12.05) — DERIVE_DONT_INVENT:
//   S1. sig-satan-dynamite-kick   (94F)  : Front check-teep -> visible forward high chamber -> ICONIC HIGH DYNAMITE KICK
//   S2. sig-satan-megaton-punch   (100F) : Satan Miracle Special Ultra Super Megaton Punch (Body -> Upper -> Megaton Hook)
//   S3. sig-satan-rolling-punch   (94F)  : Rolling Satan Punch — Canonical 360° Backspin (`canonicalSpinElbow`) -> Non-stop Megaton Cross
//   S4. sig-satan-champion-slam   (108F) : World Champion 3D-Interleaved Bear-Hug Hoist -> Descending Slam -> Mount Hammerfist KO
//   S5. sig-satan-miracle-counter (98F)  : Showman Taunt Feint -> Deep Bob-and-Weave Slip Under Jab -> Body Dig -> Miracle Counter Uppercut
//   S6. sig-satan-tile-lariat     (96F)  : 14-Tile Overhead 12-to-6 Karate Chop -> Wide-Coil Pro-Wrestling Champion Lariat
//   S7. sig-satan-headbutt-knees  (104F) : Collar-Tie Clinch -> Armored-Skull Charging Headbutt -> Clinch Gut Knee -> Airborne Flying Knee
//   Standards:
//     - Zero inverted/backward-bent elbows across all 7 skills (`enforcePairElbows` + anatomical backward elbow poles)
//     - Restrained textbook Sakuga caps (stretch <= 0.16, gloveLen <= 1.44, knee partScales <= 1.20, 2F pure-white hit-flash)

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { fighterParts as P, detailParts as D } from './fighter-pixels.js?v=20261219_224021_gemini';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// 3D-Interleaved Bear-Hug & Front-Hoist Layers (Zero shorts-clip: Mr. Satan body behind lifted dummy, NEAR ARM wrapping OVER dummy's waist!)
const BEARHUG_HOIST_LAYERS = [
  [0, P.farLeg | P.farArm | D.trunk | P.head],
  [0, D.nearThigh],
  [0, D.shorts],
  [0, D.nearShin],
  [1, 63],
  [0, P.nearArm],
];

// Anatomical Elbow Polarity Guard:
// Ensures human elbow NEVER bows forward/outward (`sinBend = ((U x F)/(|U||F|)) * d <= 0.08`)
// on any standing, coiled, carried, or mounted arm! If an IK pole crosses the shoulder->wrist axis
// (e.g., downward mount posting arm or supine defender arm), reflect the elbow cleanly across the
// shoulder->wrist chord to the anatomical posterior bend side and resync forearm/fist angle.
function enforceAnatomicalElbow(p, base, j, R) {
  if (!p || !p.shoulders || !p.elbows || !p.hands) return;
  if (Math.sin(p.chestYaw || 0) > 0.30 || Math.sin(p.turnAngle || 0) > 0.30) return;
  const d = p.d || 1;
  let sh = p.shoulders[j], el = p.elbows[j], ha = p.hands[j];
  let ux = el[0] - sh[0], uy = el[1] - sh[1];
  let fx = ha[0] - el[0], fy = ha[1] - el[1];
  let ul = Math.hypot(ux, uy), fl = Math.hypot(fx, fy);
  // If a transition blend foreshortened upper-arm or forearm to <3px, re-solve exact 2-bone IK with posterior pole!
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

  // Reflect elbow across shoulder->hand chord to the anatomical bend side!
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

  // Resync fist angle & fist tip to exact reflected forearm axis (zero detached wrist!)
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

// Rotation-invariant athletic foot helper (G7 / H9 zero ballerina toe-point!)
function setAthleticFootST(p, j, knee, foot, deltaDeg = -8) {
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

function fixBlendAirFeet(p) {
  for (let j = 0; j < 2; j++) {
    if (p.soles[j](4, 2.3)[1] < 137.5) {
      setAthleticFootST(p, j, p.knees[j], p.feet[j], -8);
    }
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (4 Bespoke Mr. Satan Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const SATAN_SIGNATURE_DEFS = [
  {
    id: 'sig-satan-dynamite-kick',
    ownerId: 'mr_satan',
    ownerKo: '미스터 사탄',
    ko: '[미스터 사탄] 다이너마이트 킥!! (견제 티프 → 필살 하이킥)',
    tier: 6,
    count: 94,
    description: '천하제일무도회 챔피언의 대명사! 앞발 명치 견제 티프로 상대를 강하게 밀어낸 뒤, 전방 하이 챔버에서 호탕한 기합과 함께 턱 정중앙에 꽂아 넣는 필살 다이너마이트 킥.',
    beats: [b('front', 24, 3, 0, 3), b('high', 52, 4, 1, 5)],
    poses: [
      [0, '세계 챔피언 대치'],
      [24, '★1타 · 앞발 명치 견제 티프'],
      [47, '다이너마이트 전방 하이 챔버'],
      [52, '★필살 · 다이너마이트 하이킥!!'],
      [74, '착지·회수'],
      [93, '챔피언 가드 복귀'],
    ],
    afterimage: { windows: [[21, 27], [48, 57]], trails: [[3, '#78350f', .22], [1, '#f59e0b', .42], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-satan-megaton-punch',
    ownerId: 'mr_satan',
    ownerKo: '미스터 사탄',
    ko: '[미스터 사탄] 사탄 미라클 스페셜 울트라 슈퍼 메가톤 펀치',
    tier: 6,
    count: 100,
    description: '리버 바디 강타 → 깊은 코일 상승 셔블 어퍼컷 → 풀 힙 토크 울트라 슈퍼 메가톤 훅까지 끊김 없는 경직 연타로 몰아치는 챔피언 필살 콤보.',
    beats: [b('body', 24, 3, 0, 3), b('upper', 44, 4, 1, 4), b('hook', 66, 4, 0, 6)],
    poses: [
      [0, '챔피언 대치'],
      [24, '★1타 · 리버 바디 강타'],
      [39, '딥 스쿼트 어퍼 코일'],
      [44, '★2타 · 메가톤 셔블 어퍼컷'],
      [58, '풀 힙 토크 와인드업'],
      [66, '★3타 · 울트라 슈퍼 메가톤 훅!!'],
      [99, '챔피언 가드 복귀'],
    ],
    afterimage: { windows: [[21, 27], [41, 48], [62, 71]], trails: [[3, '#7f1d1d', .22], [1, '#f59e0b', .42], [1, '#fef08a', .38]] },
    slamFrames: [],
  },
  {
    id: 'sig-satan-rolling-punch',
    ownerId: 'mr_satan',
    ownerKo: '미스터 사탄',
    ko: '[미스터 사탄] 롤링 사탄 펀치 (360° 백스핀 → 논스톱 크로스)',
    tier: 6,
    count: 94,
    description: '정본 360° 전신 동기 백스핀(일관된 갈색 도복 등판·아프로 후면 돔 노출 + 골반/시선 선행 스포팅)으로 회전 백엘보를 꽂고, 아이들 끊김 없이 회전 관성을 실어 메가톤 크로스로 직결한다.',
    beats: [b('elbow', 38, 4, 1, 4), b('straight', 54, 4, 0, 5)],
    poses: [
      [0, '챔피언 대치'],
      [31, '360° 전신 동기 백스핀'],
      [38, '★1타 · 360° 롤링 백엘보!'],
      [48, '회전 관성 직결 코일'],
      [54, '★2타 · 논스톱 메가톤 크로스!'],
      [93, '챔피언 가드 복귀'],
    ],
    afterimage: { windows: [[29, 41], [51, 58]], trails: [[3, '#7f1d1d', .22], [1, '#fbbf24', .44]] },
    slamFrames: [],
  },
  {
    id: 'sig-satan-champion-slam',
    ownerId: 'mr_satan',
    ownerKo: '미스터 사탄',
    ko: '[미스터 사탄] 천하제일 프로레슬링 바디슬램 → 피니시 파운딩',
    tier: 6,
    count: 108,
    description: '버스 4대를 끄는 천하제일 괴력! 3D 레이어 교차 양손 베어허그로 허리를 감아 전면 수직 리프트로 뽑아 올린 뒤, 역동적인 하강 슬램과 마운트 해머 파운딩 KO로 끝낸다.',
    beats: [b('shoot', 20, 2, 0, 2), b('lift', 38, 3, 0, 3), b('slam', 52, 4, 0, 5), b('pound', 72, 4, 1, 5)],
    poses: [
      [0, '챔피언 여유 대치'],
      [20, '★양손 베어허그 허리 포획'],
      [38, '★천하제일 전면 수직 리프트'],
      [46, '고속 하강 바디슬램 궤적'],
      [52, '★매트 파쇄 바디슬램!!'],
      [72, '★풀마운트 챔피언 파운딩 KO'],
      [107, '챔피언 가드 복귀'],
    ],
    afterimage: { windows: [[36, 54], [69, 76]], trails: [[3, '#78350f', .22], [1, '#f59e0b', .42]], both: true },
    slamFrames: [52, 72],
  },
  {
    id: 'sig-satan-miracle-counter',
    ownerId: 'mr_satan',
    ownerKo: '미스터 사탄',
    ko: '[미스터 사탄] 챔피언 웨이브 슬립 → 미라클 카운터 어퍼!!',
    tier: 6,
    count: 98,
    description: '여유 미소로 가드를 내리는 쇼맨십 페인트로 상대의 전진 잽을 유도한 뒤, 펀치 아래로 깊게 파고드는 바빙 슬립 → 복부 카운터 → 턱을 수직으로 치켜올리는 미라클 어퍼컷으로 역전한다.',
    beats: [b('feint', 14, 1, 0, 1), b('slip', 30, 1, 0, 1), b('body', 44, 2, 1, 3), b('upper', 62, 4, 0, 5)],
    poses: [
      [0, '세계 챔피언 대치'],
      [14, '쇼맨십 로우 페인트'],
      [30, '★상대 잽 아래 딥 슬립!'],
      [44, '★1타 · 리버 카운터 바디'],
      [56, '딥 코일 어퍼 장전'],
      [62, '★필살 · 미라클 카운터 어퍼!!'],
      [97, '챔피언 가드 복귀'],
    ],
    afterimage: { windows: [[26, 33], [59, 66]], trails: [[3, '#78350f', .20], [1, '#fbbf24', .38], [1, '#fef08a', .32]] },
    slamFrames: [],
  },
  {
    id: 'sig-satan-tile-lariat',
    ownerId: 'mr_satan',
    ownerKo: '미스터 사탄',
    ko: '[미스터 사탄] 기왓장 14장 수도 격파 → 챔피언 래리어트!!',
    tier: 6,
    count: 96,
    description: '기왓장 14장을 깨부수던 12-to-6 수직 수도 내려찍기로 상대 자세를 뭉갠 직후, 팔을 등 뒤로 넓게 감아 전신 체중을 실어 밀어버리는 프로레슬링 필살 챔피언 래리어트.',
    beats: [b('elbow', 26, 3, 1, 3), b('hook', 54, 4, 0, 5)],
    poses: [
      [0, '세계 챔피언 대치'],
      [18, '기왓장 14장 수직 장전'],
      [26, '★1타 · 12-to-6 수도 격파!'],
      [44, '프로레슬링 와이드 코일'],
      [54, '★필살 · 챔피언 래리어트!!'],
      [74, '팔로우스루·회수'],
      [95, '챔피언 가드 복귀'],
    ],
    afterimage: { windows: [[23, 29], [50, 58]], trails: [[3, '#7f1d1d', .20], [1, '#f59e0b', .40], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-satan-headbutt-knees',
    ownerId: 'mr_satan',
    ownerKo: '미스터 사탄',
    ko: '[미스터 사탄] 천하제일 박치기 클린치 → 플라잉 더블 니!!',
    tier: 6,
    count: 104,
    description: '양손 칼라-타이 클린치로 목덜미를 제압한 뒤 아프로 강철 이마로 꽂는 천하제일 박치기 → 복부 라이징 니킥 → 공중 도약 플라잉 챔피언 니킥으로 이어지는 근접 필살 3연타.',
    beats: [b('clinch', 22, 1, 0, 2), b('body', 34, 3, 0, 3), b('knee', 48, 3, 1, 3), b('jumpKnee', 68, 4, 0, 5)],
    poses: [
      [0, '세계 챔피언 대치'],
      [22, '양손 칼라-타이 클린치'],
      [28, '아프로 박치기 풀 백스윙'],
      [34, '★1타 · 천하제일 박치기!!'],
      [48, '★2타 · 클린치 라이징 니킥'],
      [68, '★필살 · 플라잉 챔피언 니킥!!'],
      [103, '착지·챔피언 가드 복귀'],
    ],
    afterimage: { windows: [[31, 37], [64, 72]], trails: [[3, '#78350f', .20], [1, '#f59e0b', .40], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// SHARED V4-CLEAN 3D-INTERLEAVED BEAR-HUG HOIST & MOUNT BUILDERS (0 INVERTED ELBOWS!)
// ═════════════════════════════════════════════════════════════════════════════
function buildPhysCarryPairST(a0, b0, looks, liftAmt, R, extraHipLift = 4) {
  const { rigBody, placeLeg, seated, setFistExact, plus, MAT_Y } = R;
  const aLeg = a0.size?.leg || 1;
  const stepX = Math.max(44, Math.round((b0.hip[0] - a0.hip[0]) - 28));
  const aHipX = a0.hip[0] + stepX + 10 * liftAmt;
  const aHipY = a0.hip[1] + (13 - (8 + extraHipLift) * liftAmt) * aLeg;
  const a = rigBody(a0, [aHipX, aHipY], 24 - 22 * liftAmt, { headDelta: -6 * (1 - liftAmt) });
  placeLeg(a, a0, 0, [aHipX + 18, 140.2], 0, true, 18);
  placeLeg(a, a0, 1, [aHipX - 18, 140.4], 0, true, 18);

  const bHipX = a.shoulders[0][0] + 15 + 3 * liftAmt;
  const bHipY = a.shoulders[0][1] + 8 - 16 * liftAmt;
  const b = seated(looks[1], -1, [bHipX, bHipY], -18 - 44 * liftAmt,
    [[-10, 12], [-16, 14]], [[-18, 25], [-24, 27]], [[-10, -8], [-6, -4]]);
  b.pelvis = -14 - 38 * liftAmt;
  b.belt = local(b.hip, b.d, b.pelvis);
  setAthleticFootST(b, 0, [bHipX - 10, Math.min(MAT_Y - 5, bHipY + 12)], [bHipX - 18, Math.min(MAT_Y - 2, bHipY + 25)], -10);
  setAthleticFootST(b, 1, [bHipX - 16, Math.min(MAT_Y - 4, bHipY + 14)], [bHipX - 24, Math.min(MAT_Y - 1, bHipY + 27)], -8);

  // Victim arms defensively braced forward-down with anatomical posterior elbow poles (b.d = -1 -> posterior is +X!)
  setArmAnatomical(b, b0, 0, plus(b.head, -10, 8), plus(b.shoulders[0], 6, 14), R);
  setArmAnatomical(b, b0, 1, plus(b.head, -5, 11), plus(b.shoulders[1], 8, 14), R);

  // Attacker's NEAR arm (j=0) wraps physically OVER & AROUND victim's waist; elbow bends naturally DOWN-BACK (-X)!
  setFistExact(a, a0, 0, plus(b.hip, 4, 2), plus(a.shoulders[0], -4, 15));
  setFistExact(a, a0, 1, plus(b.shoulders[0], -2, 6), plus(a.shoulders[1], -2, 14));
  enforcePairElbows(a, a0, b, b0, R);

  a.grip = 0.96;
  a.expression = liftAmt > 0.35 ? 'fierce' : 0;
  b.hurt = 1;
  b.expression = 'hurt';
  b.matContact = 0.25;
  return [a, b];
}

function buildSupineMountGnPST(a0, b0, looks, pCoil, pHit, f, hitF, R) {
  const { seated, plus, mix, MAT_Y } = R;
  const b = seated(looks[1], -1, [180, 134], -78, [[-18, -6], [-26, -3]], [[-32, 5], [-40, 5]], [[-12, -12], [-6, -8]]);
  b.pelvis = -58;
  b.belt = local(b.hip, b.d, b.pelvis);
  setAthleticFootST(b, 0, [162, 128], [150, MAT_Y - 1], 0);
  setAthleticFootST(b, 1, [154, 130], [140, MAT_Y - 1], 0);
  // Supine victim arms: anatomical elbow bend down toward mat (+X/+Y relative to shoulder for b.d = -1!)
  setArmAnatomical(b, b0, 0, plus(b.head, -8, 2), plus(b.shoulders[0], 6, 12), R);
  setArmAnatomical(b, b0, 1, plus(b.head, -2, 6), plus(b.shoulders[1], 8, 12), R);
  b.matContact = 1;
  b.hurt = 1;
  b.expression = f >= hitF + 1 ? 'unconscious' : (f >= 52 && f <= 58 ? 'hurt' : 0);

  const aX = b.head[0] - 32 + 3 * pHit;
  const a = seated(looks[0], 1, [aX, 120 - 3 * pCoil + 4 * pHit], 16 - 10 * pCoil + 22 * pHit,
    [[10, 15], [2, 16]], [[-8, 20], [-16, 20]], [[12, -12], [10, -12]]);
  setAthleticFootST(a, 0, [aX + 10, 135], [aX - 6, MAT_Y - 1], 0);
  setAthleticFootST(a, 1, [aX - 8, 136], [aX - 22, MAT_Y - 1], 0);
  a.matContact = 1;
  a.expression = (f >= hitF - 2 && f <= hitF + 6) ? 'fierce' : 0;

  // FIX (User-reported backward-bent mount arm!):
  // Near support arm (j=0) posts downward onto victim's hip/ribs with elbow bent NATURALLY BACKWARD (-11, +12), NEVER forward (+8)!
  setArmAnatomical(a, a0, 0, plus(b.hip, 6, -10), plus(a.shoulders[0], -11, 12), R);

  // Striking rear hammerfist arm (j=1): anatomical backward-down elbow pole (-8, +10) on BOTH chamber AND smash!
  const pChamber = plus(a.head, 5, -9);
  const pTarget = plus(b.head, -5, 1);
  if (pHit > 0.05) {
    applySigPunch(a, a0, 1, mix(pChamber, pTarget, whipEase(pHit)), plus(a.shoulders[1], -8, 11), {
      stretch: f === hitF ? 0.14 : f === hitF + 1 ? 0.07 : 0,
      gloveLen: f === hitF ? 1.44 : f === hitF + 1 ? 1.22 : 1,
      gloveWid: f === hitF ? 1.28 : f === hitF + 1 ? 1.13 : 1,
      drive: 1,
      sakuga: f === hitF || f === hitF + 1,
    }, R);
    enforceAnatomicalElbow(a, a0, 1, R);
  } else {
    setArmAnatomical(a, a0, 1, mix(plus(a.head, 10, 4), pChamber, pCoil), plus(a.shoulders[1], -8, 11 - 3 * pCoil), R);
  }
  if (f >= hitF - 1 && f <= hitF + 4) a.roar = 1;
  return [a, b];
}

// ═════════════════════════════════════════════════════════════════════════════
// S1. MR. SATAN ①: sig-satan-dynamite-kick (94F · front@24 h3, high@52 h5)
// ═════════════════════════════════════════════════════════════════════════════
function sigSatanDynamiteKick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const step1 = Math.round(Math.max(26, baseGap - 54 * aLeg));
  const step2 = Math.round(Math.max(48, baseGap + 12 - 38 * aLeg));

  const t1 = clean ? (f < 24 ? 0 : f === 24 ? 0.42 : f <= 29 ? 1.0 : pulse(f, 23, 29, 44)) : 0;
  const k2 = clean ? (f < 52 ? 0 : f === 52 ? 0.32 : f <= 57 ? 1.0 : pulse(f, 51, 57, 74)) : 0;
  const bEv = evade ? phase(f, 38, 47) * (1 - phase(f, 68, 80)) : 0;
  const bGp = guard ? (pulse(f, 24, 27, 35) * 0.6 + pulse(f, 52, 56, 68)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (15 * whipEase(phase(f, 25, 34)) + 22 * whipEase(phase(f, 53, 64))) * (1 - ease(phase(f, 70, 82)))
    : evade ? 28 * bEv : 7 * bGp);
  const bY = b0.hip[1] + (clean ? (6.8 * t1 + 7.5 * pulse(f, 53, 60, 72) + settleSpring(f, 64, 2.4)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (22 * t1 - 36 * k2) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (14 * t1 - 44 * k2) : 0 });
  if (clean && k2 > 0.35) snapHead(b, 5.5 * k2, -2.8 * k2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 34, bf0 + d * 15, 3.8], [53, 64, bf0 + d * 37, 4.2], [70, 82, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 36, bf1 + d * 15, 3.8], [55, 66, bf1 + d * 37, 4.2], [72, 84, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[38, 46, bf0 + d * 28, 4.2], [68, 79, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[40, 48, bf1 + d * 28, 4.2], [71, 82, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[24, 31, bf0 + d * 5, 3.8], [52, 60, bf0 + d * 9, 4.0], [68, 79, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[26, 33, bf1 + d * 5, 3.8], [54, 62, bf1 + d * 9, 4.0], [70, 81, bf1, 4.0]], f, R));
  }

  if (guard && ((f >= 18 && f <= 34) || (f >= 46 && f <= 66))) {
    const gw = f <= 34 ? pulse(f, 18, 24, 34) : pulse(f, 46, 52, 66);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (t1 > 0.15 || k2 > 0.15)) {
    if (t1 > 0.18 && k2 < 0.1) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.hip, -d * 8, -11), plus(b.shoulders[0], d * 6, 15),
        plus(b.hip, -d * 5, -10), plus(b.shoulders[1], d * 8, 15),
        ease(phase(f, 38, 45)), R
      );
      b.hurt = 0;
      b.expression = 0;
    } else {
      const outT = ease(phase(f, 66, 78));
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

  const teepArc = pulse(f, 14, 24, 32);
  const coil = coilEase(phase(f, 34, 42)) * (1 - phase(f, 43, 47));
  const kickSnap = f < 49 ? 0 : (f <= 57 ? whipEase(phase(f, 49, 52)) : 1 - ease(phase(f, 57, 66)));
  const kickArc = pulse(f, 42, 52, 66);
  const ret = ease(phase(f, 70, 82));

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 3, 13)) + (step2 - step1) * whipEase(phase(f, 33, 41)) + 4 * kickSnap) * (1 - ret);
  const aY = a0.hip[1] + (2.0 * teepArc + 5.5 * coil + 1.8 * kickArc) * aLeg;
  const aLean = -15 * teepArc + 10 * coil - 6 * kickArc - 14 * kickSnap;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.40 });
  if (f >= 18 && f <= 28) a.hipYaw = 0.26 * teepArc;
  if (f >= 48 && f <= 62) a.hipYaw = -0.44 * kickSnap;

  if (f >= 14 && f <= 32) {
    placeLeg(a, a0, 1, [af1 + d * (step1 - 4), 140.4], 0, true, 18);
    const teepTarg = clean ? plus(b.hip, d * 5, -13) : guard ? plus(b.fists[0], -d * 2, 5) : plus(a.hip, d * 44, -15);
    const kProg = f < 21 ? phase(f, 14, 21) * 0.56 : f <= 26 ? 1.0 : 1 - ease(phase(f, 26, 32));
    const chamberPt = [a.hip[0] + d * 15, a.hip[1] - 4];
    const footPt = f < 21 ? mix([af0 + d * step1, 138], chamberPt, phase(f, 14, 21)) : mix(chamberPt, teepTarg, whipEase(kProg));
    setKickLeg(a, a0, 0, footPt, 14, true, 1.08, kProg * 0.96);
    if (clean && (f === 24 || f === 25)) {
      a.partScales = { 'knees/0': f === 24 ? 1.14 : 1.06, 'feet/0': f === 24 ? 1.24 : 1.12 };
    }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else if (f >= 42 && f <= 66) {
    placeLeg(a, a0, 0, [af0 + d * step2, 140.2], 0, true, 18);
    const kTarg = clean ? [b.head[0] + d * 2.5, b.chin[1] - 1.5] : guard ? [b.fists[0][0] - d * 2, b.head[1] + 2] : [a.head[0] + d * 42, a.head[1] - 2];
    const kProg = f < 49 ? phase(f, 42, 49) * 0.62 : f <= 57 ? 1.0 : 1 - ease(phase(f, 57, 66));
    const chamberPt = [a.hip[0] + d * 25, a.hip[1] - 11];
    const footPt = f < 49 ? mix([af1 + d * (step2 - 4), 137], chamberPt, whipEase(phase(f, 42, 49))) : mix(chamberPt, kTarg, whipEase(kProg));
    setKickLeg(a, a0, 1, footPt, 22, true, 1.08, kProg * 0.96);
    if (clean && (f === 52 || f === 53)) {
      a.partScales = { 'knees/1': f === 52 ? 1.18 : 1.08, 'feet/1': f === 52 ? 1.28 : 1.13 };
    }
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 13, af0 + d * step1, 3.8], [33, 41, af0 + d * step2, 3.8], [70, 81, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 14, af1 + d * (step1 - 4), 3.8], [34, 41, af1 + d * (step2 - 4), 3.8], [73, 84, af1, 4.0]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  if (f >= 42 && f <= 66) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 11, 7), kickSnap), g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 13), kickSnap), mix(g1P, plus(a.shoulders[1], -d * 6, 14), kickSnap), R);
  } else if (f >= 14 && f <= 32) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 6, 13), teepArc), g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 21 && f <= 60) {
    a.expression = 'fierce';
    if ((f >= 23 && f <= 26) || (f >= 50 && f <= 56)) a.roar = 1;
  }
  if (f >= 82) {
    a = blendToIdle(a, aIdle, phase(f, 82, 93));
    b = blendToIdle(b, bIdle, phase(f, 82, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'high' ? a.feet[1].slice() : a.feet[0].slice();
  const trail = beat.kind === 'high' && f >= 48 && f <= 57
    ? [plus(a.hip, d * 18, 2), plus(a.hip, d * 26, -16), point]
    : beat.kind === 'front' && f >= 20 && f <= 27 ? [plus(a.hip, d * 12, -2), point] : [];
  let impactFrame = null;
  if (clean && (f === 52 || f === 53)) {
    impactFrame = { phase: f - 52, ink: '#1a0a04', accent: f === 52 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.26 };
  }
  // 4-Tier Local Game Juice: 2F Pure-White Hit-Flash + Directional Squash + Sakurai Hitstop Micro-Jitter!
  const defenderFlash = clean ? (f === 24 ? 0.65 : f === 25 ? 0.28 : f === 52 ? 0.86 : f === 53 ? 0.42 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 25 && f <= 26) || (f >= 53 && f <= 57)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 24 || f === 52) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// S2. MR. SATAN ②: sig-satan-megaton-punch (100F · body@24, upper@44, hook@66)
// ═════════════════════════════════════════════════════════════════════════════
function sigSatanMegatonPunch(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 86, R);

  const baseGap = b0.hip[0] - a0.hip[0];
  const geom3 = solveStrikeGeometry(a0, b0, 0, 5.6, 0.88, clean, guard, R, 8, 14);
  const step1 = Math.round(Math.max(30, baseGap - 50 * aLeg));
  const step2 = Math.round(Math.max(38, baseGap - 44 * aLeg));
  const step3 = Math.round(Math.max(41, baseGap - 42 * aLeg + Math.max(0, geom3.aStepClose * 0.25)));

  const h1 = clean ? (f < 24 ? 0 : f === 24 ? 0.48 : f <= 30 ? 1.0 : pulse(f, 23, 30, 44)) : 0;
  const h2 = clean ? (f < 44 ? 0 : f === 44 ? 0.36 : f <= 50 ? 1.0 : pulse(f, 43, 50, 66)) : 0;
  const h3 = clean ? (f < 66 ? 0 : f === 66 ? 0.34 : f <= 72 ? 1.0 : pulse(f, 65, 72, 85)) : 0;
  const bEv = evade ? phase(f, 34, 43) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 24, 27, 34) * 0.5 + pulse(f, 44, 48, 56) * 0.7 + pulse(f, 66, 71, 80)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (5 * whipEase(phase(f, 25, 32)) + 7 * whipEase(phase(f, 45, 53)) + 24 * whipEase(phase(f, 67, 77))) * (1 - ease(phase(f, 79, 89)))
    : evade ? 28 * bEv : 7 * bGp);
  const bY = b0.hip[1] + (clean ? (7.5 * h1 - 3.5 * h2 + 6.5 * pulse(f, 67, 73, 83) + settleSpring(f, 77, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (24 * h1 - 20 * h2 - 34 * h3) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (14 * h1 - 30 * h2 - 42 * h3) : 0 });
  if (clean && Math.max(h2, h3) > 0.35) snapHead(b, 5.2 * Math.max(h2 * 0.5, h3), -2.6 * Math.max(h2, h3));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 32, bf0 + d * 5, 3.6], [45, 53, bf0 + d * 12, 3.8], [67, 77, bf0 + d * 36, 4.2], [79, 89, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 34, bf1 + d * 5, 3.6], [47, 55, bf1 + d * 12, 3.8], [69, 79, bf1 + d * 36, 4.2], [81, 91, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 28, 4.2], [74, 85, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 28, 4.2], [76, 87, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[44, 52, bf0 + d * 5, 3.8], [66, 74, bf0 + d * 9, 4.0], [77, 88, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[46, 54, bf1 + d * 5, 3.8], [68, 76, bf1 + d * 9, 4.0], [79, 90, bf1, 4.0]], f, R));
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
  const hCoil = coilEase(phase(f, 54, 62)) * (1 - phase(f, 63, 66));
  const p3 = whipEase(phase(f, 63, 66)) * (1 - ease(phase(f, 72, 83)));
  const ret = ease(phase(f, 78, 89));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 18))
    + (step2 - step1) * whipEase(phase(f, 30, 41))
    + (step3 - step2) * whipEase(phase(f, 52, 64))
  ) * (1 - ret);
  const aY = a0.hip[1] + (7.5 * p1 + 10.5 * uCoil - 3.5 * p2 + 4.5 * hCoil + 3.0 * p3) * aLeg;
  const aLean = 18 * p1 + 18 * uCoil - 10 * p2 - 8 * hCoil + 16 * p3;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.36 });
  if (f >= 20 && f <= 30) a.hipYaw = 0.28 * p1;
  if (f >= 40 && f <= 50) a.hipYaw = -0.34 * p2;
  if (f >= 58 && f <= 74) a.hipYaw = -0.44 * p3 + 0.20 * hCoil;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 17, af0 + d * step1, 3.8], [30, 41, af0 + d * step2, 3.8], [52, 63, af0 + d * (step3 + 2), 3.8], [78, 88, af0, 4.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (step1 - 4), 3.8], [33, 43, af1 + d * (step2 - 4), 3.8], [55, 65, af1 + d * (step3 - 4), 3.8], [80, 90, af1, 4.0]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const bodyY = Math.max(a.shoulders[0][1] + 5.0, clean ? b.hip[1] - 11.0 : a.shoulders[0][1] + 9.0);
  const bodyT = clean ? [b.hip[0] - d * 2.0, bodyY] : guard ? [b.fists[0][0] - d * 2, bodyY] : [a.hip[0] + d * 32, bodyY];

  const uCoilPt = plus(a.hip, d * 5, 8);
  const upperT = clean ? [b.head[0] - d * 1.5, b.chin[1] - 3.0] : guard ? [b.fists[0][0] - d * 2, b.chin[1] + 2] : [a.head[0] + d * 24, a.head[1] + 3];

  const hookCoilPt = plus(a.shoulders[0], -d * 2, 7);
  const hookY = Math.max(a.shoulders[0][1] - 2.5, a.head[1] + 2.5, clean ? b.chin[1] - 3.5 : a.head[1] + 5.0);
  const hookT = clean ? [b.head[0] - d * 2.5, hookY] : guard ? [b.fists[0][0] - d * 2, hookY] : [a.head[0] + d * 28, hookY];

  if (f >= 16 && f <= 34) {
    applySigPunch(a, a0, 0, mix(g0F, bodyT, p1), plus(a.shoulders[0], -d * 6, 15), {
      stretch: clean && f === 24 ? 0.22 : 0, gloveLen: clean && f === 24 ? 1.44 : 1, drive: p1, sakuga: clean && f === 24,
    }, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  } else if (f >= 34 && f <= 55) {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    const uPt = f < 41 ? mix(g1F, uCoilPt, uCoil) : mix(uCoilPt, upperT, p2);
    applySigPunch(a, a0, 1, f > 48 ? mix(g1F, upperT, p2) : uPt, plus(a.shoulders[1], -d * 8, 16), {
      stretch: clean ? (f === 44 ? 0.20 : f === 45 ? 0.10 : 0) : 0,
      gloveLen: clean ? (f === 44 ? 1.46 : f === 45 ? 1.24 : 1) : 1,
      gloveWid: clean ? (f === 44 ? 1.26 : f === 45 ? 1.12 : 1) : 1,
      drive: p2, sakuga: clean && (f === 44 || f === 45),
    }, R);
  } else if (f >= 54 && f <= 83) {
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    const hPt = f < 63 ? mix(g0F, hookCoilPt, hCoil) : (f <= 72 ? mix(hookCoilPt, hookT, p3) : mix(g0F, hookT, p3));
    applySigPunch(a, a0, 0, hPt, plus(a.shoulders[0], -d * 7, 14), {
      stretch: clean ? (f === 66 ? 0.26 : f === 67 ? 0.13 : 0) : 0,
      gloveLen: clean ? (f === 66 ? 1.58 : f === 67 ? 1.32 : 1) : 1,
      gloveWid: clean ? (f === 66 ? 1.36 : f === 67 ? 1.18 : 1) : 1,
      drive: p3, sakuga: clean && (f === 66 || f === 67),
    }, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 21 && f <= 74) {
    a.expression = 'fierce';
    if ((f >= 43 && f <= 47) || (f >= 63 && f <= 70)) a.roar = 1;
  }
  if (f >= 86) {
    a = blendToIdle(a, aIdle, phase(f, 86, 99));
    b = blendToIdle(b, bIdle, phase(f, 86, 99));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'hook' && f >= 63 && f <= 70
    ? [hookCoilPt, plus(a.head, d * 14, 6), point]
    : beat.kind === 'upper' && f >= 41 && f <= 47 ? [uCoilPt, point] : [];
  let impactFrame = null;
  if (clean && (f === 44 || f === 45)) impactFrame = { phase: f - 44, ink: '#1a0a04', accent: f === 44 ? '#f97316' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.30 };
  if (clean && (f === 66 || f === 67)) impactFrame = { phase: f - 66, ink: '#1a0a04', accent: f === 66 ? '#f59e0b' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.14 };
  const defenderFlash = clean ? (
    f === 24 ? 0.62 : f === 25 ? 0.25 :
    f === 44 ? 0.78 : f === 45 ? 0.36 :
    f === 66 ? 0.90 : f === 67 ? 0.44 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 25 && f <= 26) || (f >= 45 && f <= 47) || (f >= 67 && f <= 71)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 24 || f === 44 || f === 66) ? (f === 44 ? { sx: 0.90, sy: 1.12 } : { sx: 0.87, sy: 1.13 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// S3. MR. SATAN ③: sig-satan-rolling-punch (94F · elbow@38 h4, straight@54 h5)
// ═════════════════════════════════════════════════════════════════════════════
function sigSatanRollingPunch(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 80, R);

  const stepIn = Math.round(Math.max(22, (b0.hip[0] - a0.hip[0]) - 68) * Math.min(1.06, aLeg));

  const bRush = phase(f, 5, 22) * (1 - phase(f, 38, 43));
  const bClose = phase(f, 35, 38) * (1 - phase(f, 39, 44));
  const elHit = clean ? (f < 38 ? 0 : f === 38 ? 0.34 : f <= 44 ? 1.0 : pulse(f, 37, 44, 56)) : 0;
  const crHit = clean ? (f < 54 ? 0 : f === 54 ? 0.35 : f <= 60 ? 1.0 : pulse(f, 53, 60, 76)) : 0;
  const bEv = evade ? phase(f, 26, 35) * (1 - phase(f, 64, 78)) : 0;
  const bGp = guard ? (pulse(f, 37, 42, 48) + pulse(f, 53, 58, 68)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (-4 * bRush - 11 * bClose + 12 * whipEase(phase(f, 39, 48)) + 26 * whipEase(phase(f, 55, 66))) * (1 - ease(phase(f, 72, 84)))
    : evade ? 28 * bEv : -3 * bRush - 7 * bClose + 8 * bGp);
  const bY = b0.hip[1] + (clean ? (3 * bRush + 4 * elHit + 6 * crHit + settleSpring(f, 66, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (10 * bRush - 24 * elHit - 36 * crHit) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-32 * elHit - 44 * crHit) : 0 });
  if (clean && Math.max(elHit, crHit) > 0.35) snapHead(b, 5.2 * Math.max(elHit, crHit), -2.5 * Math.max(elHit, crHit));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[5, 18, bf0 - d * 4, 3.8], [34, 38, bf0 - d * 14, 3.8], [40, 48, bf0 + d * 11, 4.0], [56, 66, bf0 + d * 36, 4.2], [72, 83, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[8, 21, bf1 - d * 3, 3.8], [35, 38, bf1 - d * 11, 3.8], [42, 50, bf1 + d * 11, 4.0], [58, 68, bf1 + d * 36, 4.2], [74, 85, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 28, 4.2], [64, 76, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 28, 4.2], [67, 79, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 38, bf0 - d * 9, 3.8], [39, 46, bf0 + d * 7, 4.0], [54, 62, bf0 + d * 12, 4.0], [68, 80, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[35, 38, bf1 - d * 7, 3.8], [41, 48, bf1 + d * 7, 4.0], [56, 64, bf1 + d * 12, 4.0], [70, 82, bf1, 4.0]], f, R));
  }

  if (guard && f >= 33 && f <= 68) {
    const gw = pulse(f, 33, 42, 68);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 38 && f <= 74) {
    const outT = ease(phase(f, 66, 74));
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
  const eTarg = clean ? [b.head[0] - d * 3, b.head[1] + 1] : guard ? plus(b.fists[0], -d * 2, -1) : plus(a0.head, d * (stepIn + 30), 2);
  if (f <= 44) {
    a = canonicalSpinElbow(a0, f, {
      startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 10, hold: 4, endF: 48,
      target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
    });
  } else {
    const step2 = Math.max(stepIn + 14, Math.round((b.hip[0] - a0.hip[0]) - 42));
    const adv2 = whipEase(phase(f, 45, 53)) * (1 - ease(phase(f, 65, 78)));
    const crCoil = coilEase(phase(f, 45, 50)) * (1 - phase(f, 51, 54));
    const crSnap = f < 51 ? 0 : f === 51 ? 0.40 : f === 52 ? 0.78 : f === 53 ? 0.94 : f <= 59 ? 1.0 : 1 - ease(phase(f, 59, 72));
    const aX = a0.hip[0] + d * (stepIn * (1 - ease(phase(f, 65, 78))) + (step2 - stepIn) * adv2);
    const aY = a0.hip[1] + (3.8 * crCoil + 3.0 * crSnap) * aLeg;
    a = rigBody(a0, [aX, aY], -6 * crCoil + 14 * crSnap, { headDelta: -5 * crSnap });
    if (f >= 46 && f <= 62) a.hipYaw = 0.22 * crCoil - 0.38 * crSnap;
    applyWalkLeg(a, a0, 0, dashFoot(af0 + d * stepIn, [[45, 51, af0 + d * (step2 + 3), 3.6], [65, 74, af0, 3.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1 + d * stepIn, [[51, 56, af1 + d * (step2 - 3), 3.6], [70, 78, af1, 3.8]], f, R));

    setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 3), plus(a.shoulders[1], -d * 4, 15), R);
    const gW = plus(a.shoulders[0], d * 11, 5), gP = plus(a.shoulders[0], -d * 3, 16);
    const gFist = exactGuardFist(a, a0, 0, gW, gP, R);
    const coilPt = plus(a.shoulders[0], -d * 2, 6);
    const crY = Math.max(a.shoulders[0][1] - 1.5, a.head[1] + 3.0, clean ? b.chin[1] - 2.0 : (guard ? b.fists[0][1] + 2 : a.head[1] + 5.5));
    const crTarg = clean ? [b.head[0] - d * 2.0, crY] : guard ? [b.fists[0][0] - d * 2, crY] : [a.head[0] + d * 28, crY];
    if (crSnap > 0.04) {
      const pTarget = f <= 59 ? mix(coilPt, crTarg, whipEase(crSnap)) : mix(gFist, crTarg, whipEase(crSnap));
      applySigPunch(a, a0, 0, pTarget, plus(a.shoulders[0], -d * 6, 14), {
        stretch: clean ? (f === 54 ? 0.26 : f === 55 ? 0.13 : 0) : 0,
        gloveLen: clean ? (f === 54 ? 1.56 : f === 55 ? 1.30 : 1) : 1,
        gloveWid: clean ? (f === 54 ? 1.34 : f === 55 ? 1.16 : 1) : 1,
        drive: 1, sakuga: clean && (f === 54 || f === 55),
      }, R);
    } else {
      setArmAnatomical(a, a0, 0, mix(gW, coilPt, crCoil), gP, R);
    }

    if (f <= 48) {
      const aSpinEnd = canonicalSpinElbow(a0, Math.min(f, 48), {
        startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 10, hold: 4, endF: 48,
        target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
      });
      a = R.blendPosesClean(aSpinEnd, a, ease(phase(f, 44, 48)), a0);
    }
  }

  if (f >= 36 && f <= 60) {
    a.expression = 'fierce';
    if ((f >= 37 && f <= 41) || (f >= 53 && f <= 57)) a.roar = 1;
  }
  if (f >= 78) {
    a = blendToIdle(a, aIdle, phase(f, 78, 92));
    b = blendToIdle(b, bIdle, phase(f, 78, 92));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  // Preserve canonicalSpinElbow's intentional folded back-elbow weapon orientation during F28..46, enforce elbows everywhere else!
  enforcePairElbows(a, a0, b, b0, R, f >= 28 && f <= 46);

  const isEl = beat.kind === 'elbow';
  const point = isEl ? a.elbows[1].slice() : a.fists[0].slice();
  const trail = isEl && f >= 34 && f <= 41 ? [plus(a.shoulders[1], -d * 14, -3), plus(a.head, d * 6, -4), point]
    : !isEl && f >= 51 && f <= 57 ? [plus(a.shoulders[0], d * 6, 4), plus(a.head, d * 16, 5), point] : [];
  let impactFrame = null;
  if (clean && (f === 38 || f === 39)) impactFrame = { phase: f - 38, ink: '#1a0a04', accent: f === 38 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  if (clean && (f === 54 || f === 55)) impactFrame = { phase: f - 54, ink: '#1a0a04', accent: f === 54 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 };
  const defenderFlash = clean ? (
    f === 38 ? 0.80 : f === 39 ? 0.36 :
    f === 54 ? 0.88 : f === 55 ? 0.42 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 39 && f <= 42) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 38 || f === 54) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// S4. MR. SATAN ④: sig-satan-champion-slam (108F · shoot@20, lift@38, slam@52, pound@72)
//     Zero Inverted Elbows + 3D Bear-Hug Lift + Descending Slam + Finishing Mount KO!
// ═════════════════════════════════════════════════════════════════════════════
function sigSatanChampionSlam(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, ensureShortsSafe, setFistExact, blendToIdle, blendPosesClean, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 94, R);

  if (!clean) {
    const sh = pulse(f, 6, 20, 46);
    const stepX = guard ? 26 : 32;
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 15 * sh * aLeg], 30 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 18, af0 + stepX, 4.0], [32, 46, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 22, af1 + stepX - 6, 4.0], [36, 50, af1, 4.0]], f, R));
    const bEv = evade ? phase(f, 12, 20) * (1 - phase(f, 38, 52)) : 0;
    let b = rigBody(b0, [b0.hip[0] + (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 20, bf0 + 28, 4.2], [38, 50, bf0, 4.2]] : guard ? [[14, 22, bf0 + 10, 4.0], [32, 44, bf0, 4.0]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 22, bf1 + 28, 4.2], [41, 53, bf1, 4.2]] : guard ? [[16, 24, bf1 + 14, 4.0], [34, 46, bf1, 4.0]] : [], f, R));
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
    if (f >= 54) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 54, R)[0], phase(f, 54, 68));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 54, R)[1], phase(f, 54, 68));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const stepX = Math.max(44, Math.round((b0.hip[0] - a0.hip[0]) - 28));

  if (f <= 23) {
    const sh = whipEase(phase(f, 4, 20));
    let a = rigBody(a0, [a0.hip[0] + stepX * sh, a0.hip[1] + 13 * sh * aLeg], 26 * sh, { headDelta: -8 * sh });
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 17, af0 + stepX + 4, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 20, af1 + stepX - 6, 4.0]], f, R));
    const bStep = whipEase(phase(f, 4, 16));
    let b = rigBody(b0, [b0.hip[0] - 10 * bStep + 3 * phase(f, 19, 23), b0.hip[1] - 3 * phase(f, 19, 23) * bLeg], -14 * phase(f, 18, 23));
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[4, 15, bf0 - 10, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[7, 18, bf1 - 8, 4.0]], f, R));
    const armSh = phase(f, 6, 20);
    a.grip = 0.96 * armSh;
    a.expression = f >= 16 ? 'fierce' : 0;
    const g0 = exactGuardFist(a, a0, 0, plus(a.shoulders[0], 11, 5), plus(a.shoulders[0], -3, 16), R);
    const g1 = exactGuardFist(a, a0, 1, plus(a.shoulders[1], 9, 3), plus(a.shoulders[1], -4, 15), R);
    setFistExact(a, a0, 0, mix(g0, plus(b.hip, 6, 3), armSh), plus(a.shoulders[0], -4, 14));
    setFistExact(a, a0, 1, mix(g1, plus(b.hip, 2, -6), armSh), plus(a.shoulders[1], -4, 14));
    idleDefGuard(b, b0, R);
    if (f >= 19) { b.hurt = 1; b.expression = 'hurt'; }
    enforcePairElbows(a, a0, b, b0, R);
    return {
      poses: [a, b], point: a.shoulders[0].slice(), trail: [], response,
      order: [1, 0],
      layers: f >= 14 ? BEARHUG_HOIST_LAYERS : [[1, 63], [0, 63]],
    };
  }

  if (f <= 56) {
    const aStart = rigBody(a0, [a0.hip[0] + stepX, a0.hip[1] + 13 * aLeg], 26, { headDelta: -8 });
    placeLeg(aStart, a0, 0, [af0 + stepX + 4, 140.2], 0, true, 18);
    placeLeg(aStart, a0, 1, [af1 + stepX - 6, 140.4], 0, true, 18);
    const bStart = rigBody(b0, [b0.hip[0] - 7, b0.hip[1] - 3 * bLeg], -14);
    placeLeg(bStart, b0, 0, [bf0 - 10, 140.2], 0, true, 18);
    placeLeg(bStart, b0, 1, [bf1 - 8, 140.4], 0, true, 18);
    setFistExact(aStart, a0, 0, plus(bStart.hip, 6, 3), plus(aStart.shoulders[0], -4, 14));
    setFistExact(aStart, a0, 1, plus(bStart.hip, 2, -6), plus(aStart.shoulders[1], -4, 14));
    idleDefGuard(bStart, b0, R);
    enforcePairElbows(aStart, a0, bStart, b0, R);

    let a, b;
    let useInterleave = true;
    if (f <= 41) {
      const liftT = whipEase(phase(f, 23, 38));
      const [cA, cB] = buildPhysCarryPairST(a0, b0, looks, liftT, R, 5);
      if (f <= 27) {
        const t0 = phase(f, 23, 27);
        a = blendPosesClean(aStart, cA, t0, a0);
        b = blendPosesClean(bStart, cB, t0, b0);
        fixBlendAirFeet(b);
      } else {
        a = cA; b = cB;
      }
      if (f >= 35 && f <= 41) { a.expression = 'fierce'; a.roar = 1; }
    } else {
      const [cA, cB] = buildPhysCarryPairST(a0, b0, looks, 1, R, 5);
      const [mA, mB] = buildSupineMountGnPST(a0, b0, looks, 0, 0, f, 72, R);
      const slT = whipEase(phase(f, 41, 52));
      a = blendPosesClean(cA, mA, slT, a0);
      b = blendPosesClean(cB, mB, slT, b0);
      fixBlendAirFeet(b);
      if (f >= 48) { useInterleave = false; }
      if (f >= 51 && f <= 54) { a.expression = 'fierce'; a.roar = 1; }
      if (f >= 52) { b.matContact = 1; b.hurt = 1; b.expression = 'hurt'; }
    }
    enforcePairElbows(a, a0, b, b0, R);
    const point = [b.hip[0], f >= 51 ? MAT_Y - 2 : b.hip[1]];
    const impactFrame = (f === 52 || f === 53)
      ? { phase: f - 52, ink: '#1a0a04', accent: f === 52 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 } : null;
    const defenderFlash = f === 52 ? 0.84 : f === 53 ? 0.40 : 0;
    const defenderFlashColor = '#ffffff';
    const hitstopJitter = f >= 53 && f <= 56 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 52 ? { sx: 1.14, sy: 0.86 } : null;
    return {
      poses: [a, b], point, trail: [], impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response,
      order: [1, 0],
      layers: useInterleave ? BEARHUG_HOIST_LAYERS : [[1, 63], [0, 63]],
    };
  }

  if (f <= 88) {
    const pCoil = coilEase(phase(f, 58, 68)) * (1 - phase(f, 69, 72));
    const pHit = f < 69 ? 0 : f === 69 ? 0.45 : f === 70 ? 0.84 : f === 71 ? 0.95 : f <= 77 ? 1.0 : 1 - ease(phase(f, 77, 88));
    const [a, b] = buildSupineMountGnPST(a0, b0, looks, pCoil, pHit, f, 72, R);
    enforcePairElbows(a, a0, b, b0, R);
    const point = a.fists[1].slice();
    const trail = f >= 69 && f <= 75 ? [plus(a.head, 8, -14), plus(a.head, 16, -2), point] : [];
    const impactFrame = (f === 72 || f === 73)
      ? { phase: f - 72, ink: '#1a0a04', accent: f === 72 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 } : null;
    const defenderFlash = f === 72 ? 0.90 : f === 73 ? 0.45 : 0;
    const defenderFlashColor = '#ffffff';
    const hitstopJitter = f >= 73 && f <= 77 ? (f % 2 ? 2.1 : -1.8) : 0;
    const defenderSquash = f === 72 ? { sx: 1.13, sy: 0.87 } : null;
    return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const up = ease(phase(f, 89, 104));
  const [mA, mB] = buildSupineMountGnPST(a0, b0, looks, 0, 0, f, 72, R);
  let a = blendPosesClean(mA, aIdle, up, a0);
  let b = blendPosesClean(mB, bIdle, up, b0);
  a.expression = 0;
  b.expression = f < 100 ? 'hurt' : 0;
  if (f >= 96) { a = blendToIdle(a, aIdle, phase(f, 96, 107)); b = blendToIdle(b, bIdle, phase(f, 96, 107)); }
  enforcePairElbows(a, a0, b, b0, R);
  ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  return { poses: [a, b], point: a.fists[1].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// S5. MR. SATAN ⑤: sig-satan-miracle-counter (98F · feint@14, slip@30, body@44, upper@62)
//     Showman Low-Guard Bait -> Opponent Overhead Jab -> Deep Bob-and-Weave Slip
//     -> Clean Foreground Near-Arm Body Dig -> Steeply-Rising Miracle Uppercut!
// ═════════════════════════════════════════════════════════════════════════════
function sigSatanMiracleCounter(data, looks, f, beat, response, R) {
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
  // Generous negative-space pocket spacing during slip & body dig -> decisive close-in step for rising L-uppercut!
  const step1 = Math.round(Math.max(12, baseGap - 66 * aLeg));
  const step2 = Math.round(Math.max(26, baseGap - 54 * aLeg + Math.max(0, geomU.aStepClose * 0.15)));

  // Opponent bites on Mr. Satan's taunt feint and fires an active lunging lead jab (F20..36)!
  const bJab = whipEase(phase(f, 20, 29)) * (1 - ease(phase(f, 32, 40)));
  // Clear immediate body fold at F44..56 so body dig reads unmistakably before the chin uppercut!
  const h1 = clean ? (f < 43 ? 0 : f === 43 ? 0.45 : f <= 52 ? 1.0 : pulse(f, 43, 52, 60)) : 0;
  const h2 = clean ? (f < 62 ? 0 : f === 62 ? 0.55 : f <= 69 ? 1.0 : pulse(f, 61, 69, 85)) : 0;
  const bEv = evade ? phase(f, 36, 44) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 44, 48, 55) * 0.65 + pulse(f, 62, 67, 78)) : 0;

  const bStepIn = -4 * whipEase(phase(f, 18, 28)) * (1 - ease(phase(f, 36, 43)));
  const bX = b0.hip[0] + d * (
    bStepIn + (clean
      ? (6 * whipEase(phase(f, 45, 52)) + 20 * whipEase(phase(f, 63, 75))) * (1 - ease(phase(f, 77, 89)))
      : evade ? 26 * bEv : 8 * bGp)
  );
  // Body dig folds defender clearly down (+11px, +32° lean); uppercut snaps chin back cleanly WITHOUT neck detachment (<= -24° lean, <= -24° headDelta)!
  const bY = b0.hip[1] + (4.0 * bJab + (clean ? (11.5 * h1 - 3.0 * h2 + 4.0 * pulse(f, 65, 72, 82) + settleSpring(f, 75, 1.8)) : guard ? 3.5 * bGp : 0)) * bLeg;
  const bLean = 14 * bJab + (clean ? (32 * h1 - 24 * h2) : evade ? -14 * bEv : -6 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (16 * h1 - 24 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 2.2 * h2, -1.2 * h2);

  // Low athletic glide height (2.2px) prevents en-pointe ballerina toe-point during stagger!
  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.4], [45, 52, bf0 + d * 6, 2.2], [63, 74, bf0 + d * 24, 2.4], [77, 88, bf0, 2.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.4], [47, 54, bf1 + d * 6, 2.2], [65, 76, bf1 + d * 24, 2.4], [79, 90, bf1, 2.6]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.4], [36, 44, bf0 + d * 24, 2.6], [74, 85, bf0, 2.6]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.4], [38, 46, bf1 + d * 24, 2.6], [76, 87, bf1, 2.6]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 2.4], [44, 52, bf0 + d * 4, 2.4], [62, 70, bf0 + d * 8, 2.4], [76, 86, bf0, 2.4]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 2.4], [46, 54, bf1 + d * 4, 2.4], [64, 72, bf1 + d * 8, 2.4], [78, 88, bf1, 2.4]], f, R));
  }

  // Attacker (Mr. Satan): Taunt Feint (F10..20) -> Deep Slip (F23..35) -> Foreground Body Dig (F44) -> Deep Coil (F55) -> Vertical L-Uppercut (F62)!
  const feintW = pulse(f, 8, 14, 22);
  const slipW = whipEase(phase(f, 22, 29)) * (1 - ease(phase(f, 33, 39)));
  const p1 = whipEase(phase(f, 39, 44)) * (1 - ease(phase(f, 47, 52)));
  const uCoil = coilEase(phase(f, 51, 57)) * (1 - phase(f, 58, 62));
  const p2 = whipEase(phase(f, 58, 62)) * (1 - ease(phase(f, 68, 80)));
  const ret = ease(phase(f, 76, 88));

  // Decisive close-in step (+16px on F56..62) buries the vertical L-shaped uppercut deep under Dummy's chin (0px air gap!)
  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 15))
    + (step2 - step1) * whipEase(phase(f, 33, 42))
    + 16 * whipEase(phase(f, 56, 62))
  ) * (1 - ret);
  const aY = a0.hip[1] + (3.5 * feintW + 17.5 * slipW + 6.5 * p1 + 12.5 * uCoil - 4.0 * p2) * aLeg;
  const aLean = 8 * feintW + 25 * slipW + 16 * p1 + 18 * uCoil - 8 * p2;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: slipW > 0.2 ? -10 * slipW : -aLean * 0.32 });
  if (f >= 23 && f <= 37) a.hipYaw = -0.26 * slipW;
  if (f >= 40 && f <= 50) a.hipYaw = -0.34 * p1;
  if (f >= 56 && f <= 71) a.hipYaw = 0.24 * uCoil - 0.44 * p2;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + d * step1, 2.8], [33, 42, af0 + d * step2, 2.8], [56, 62, af0 + d * (step2 + 15), 2.8], [76, 87, af0, 2.8]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (step1 - 4), 2.8], [35, 44, af1 + d * (step2 - 4), 2.8], [58, 64, af1 + d * (step2 + 9), 2.8], [78, 89, af1, 2.8]], f, R));

  // Defender Arms: Active high overhead jab at F20..38 (passing CLEANLY IN FOREGROUND OVER Mr. Satan's ducked Afro!)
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
      // Clutching folded solar plexus visibly after body dig!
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

  // Attacker Arms: Unobstructed FOREGROUND near-arm (j=0) for Body Dig (F44) -> TRUE 90° L-SHAPED RISING UPPERCUT (F62)!
  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  const bodyY = Math.max(a.shoulders[0][1] + 5.0, clean ? b.hip[1] - 10.0 : a.shoulders[0][1] + 8.0);
  const bodyT = clean ? [b.hip[0] - d * 1.0, bodyY] : guard ? [b.fists[0][0] - d * 2, bodyY] : [a.hip[0] + d * 32, bodyY];

  // Clear low coil near hip/thigh -> VERTICAL 90° L-UPPERCUT (elbow DOWN-FORWARD at rib level, fist shooting vertically UP into Dummy's chin!)
  const uCoilPt = [a.hip[0] + d * 5, a.hip[1] + 10];
  const upperY = Math.max(a.shoulders[0][1] - 20.0, clean ? b.chin[1] - 3.0 : a.head[1] - 6.0);
  const upperT = clean ? [b.head[0] - d * 1.0, upperY] : guard ? [b.fists[0][0] - d * 2, b.chin[1] + 1] : [a.head[0] + d * 20, a.head[1] - 8];

  if (f >= 8 && f <= 22) {
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 14, 11), feintW), g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 6, 10), feintW), g1P, R);
  } else if (f >= 38 && f <= 51) {
    applySigPunch(a, a0, 0, mix(g0F, bodyT, p1), plus(a.shoulders[0], -d * 7, 16), {
      stretch: clean && f === 44 ? 0.14 : 0, gloveLen: clean && f === 44 ? 1.34 : 1, drive: p1, sakuga: clean && f === 44,
    }, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  } else if (f >= 51 && f <= 80) {
    // True boxing L-uppercut: elbow stays LOW-FORWARD (+d*8, +18) so forearm points vertically UPWARD into chin (sinBend ≈ -0.95, 100% anatomical!)
    const uPt = f < 58 ? mix(g0F, uCoilPt, uCoil) : f > 68 ? mix(g0F, upperT, p2) : mix(uCoilPt, upperT, p2);
    const uPole = f < 58 ? plus(a.shoulders[0], -d * 6, 16) : plus(a.shoulders[0], d * 8, 19);
    applySigPunch(a, a0, 0, uPt, uPole, {
      stretch: clean && (f === 62 || f === 63) ? (f === 62 ? 0.15 : 0.07) : 0,
      gloveLen: clean && (f === 62 || f === 63) ? (f === 62 ? 1.42 : 1.20) : 1,
      gloveWid: clean && (f === 62 || f === 63) ? (f === 62 ? 1.26 : 1.12) : 1,
      drive: p2, sakuga: clean && (f === 62 || f === 63),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], -d * 2, 8), p2), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  // Smug grin during bait & slip -> roar ONLY on counter body + Miracle Uppercut!
  if (f >= 41 && f <= 69) {
    a.expression = 'fierce';
    if ((f >= 43 && f <= 46) || (f >= 60 && f <= 66)) a.roar = 1;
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
    ? { phase: f - 62, ink: '#1a0a04', accent: f === 62 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.46 } : null;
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
// S6. MR. SATAN ⑥: sig-satan-tile-lariat (96F · elbow@26, hook@54)
//     14-Tile FOREGROUND Overhead 12-to-6 Chop -> Wide Back-Coil Champion Lariat!
// ═════════════════════════════════════════════════════════════════════════════
function sigSatanTileLariat(data, looks, f, beat, response, R) {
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
  // Keep clear daylight between heads & feet on BOTH Beat 1 chop AND Beat 2 Lariat!
  const step1 = Math.round(Math.max(22, baseGap - 56 * aLeg));
  const step2 = Math.round(Math.max(32, baseGap - 48 * aLeg + Math.max(0, geom2.aStepClose * 0.15)));

  const h1 = clean ? (f < 26 ? 0 : f === 26 ? 0.55 : f <= 35 ? 1.0 : pulse(f, 25, 35, 53)) : 0;
  const h2 = clean ? (f < 54 ? 0 : f === 54 ? 0.48 : f <= 61 ? 1.0 : pulse(f, 53, 61, 79)) : 0;
  const bEv = evade ? phase(f, 38, 46) * (1 - phase(f, 72, 84)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 38) * 0.7 + pulse(f, 54, 59, 72)) : 0;

  // Start horizontal knockback glide right at F53 so Dummy slides back cleanly under the horizontal Lariat (ZERO vertical pop-up!)
  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 27, 34)) + 24 * whipEase(phase(f, 53, 66))) * (1 - ease(phase(f, 72, 84)))
    : evade ? 26 * bEv : 8 * bGp);
  // Keep hips grounded & low across Beat 1 chop (+10.5px) AND Beat 2 Lariat (+5.5px) — ZERO unnatural vertical height surge or ballerina en-pointe!
  const bY = b0.hip[1] + (clean ? (10.5 * h1 + 5.5 * h2 + settleSpring(f, 66, 1.5)) : guard ? 4.0 * bGp : 0) * bLeg;
  const bLean = clean ? (28 * h1 - 24 * h2) : evade ? -14 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (18 * h1 - 18 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 1.8 * h2, -0.6 * h2);

  // Ultra-clean flat athletic feet (glide lift 1.8px, zero en-pointe ballerina toes!)
  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[27, 34, bf0 + d * 6, 1.8], [53, 66, bf0 + d * 28, 1.8], [72, 84, bf0, 2.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[29, 36, bf1 + d * 6, 1.8], [55, 68, bf1 + d * 28, 1.8], [74, 86, bf1, 2.2]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[38, 46, bf0 + d * 26, 2.2], [72, 83, bf0, 2.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[40, 48, bf1 + d * 26, 2.2], [74, 85, bf1, 2.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 33, bf0 + d * 4, 2.0], [54, 62, bf0 + d * 9, 2.0], [71, 82, bf0, 2.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 35, bf1 + d * 4, 2.0], [56, 64, bf1 + d * 9, 2.0], [73, 84, bf1, 2.0]], f, R));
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

  // Attacker (Mr. Satan): High Open-Gap 12-to-6 Chop (#2) -> Steep 45° Downward Smash (#3) -> Full-Extension Back Lariat Coil (#5) -> Horizontal Lariat (#6)!
  const chopUp = coilEase(phase(f, 8, 20)) * (1 - phase(f, 21, 26));
  const chopHit = whipEase(phase(f, 21, 26)) * (1 - ease(phase(f, 30, 36)));
  const larCoil = coilEase(phase(f, 36, 47)) * (1 - phase(f, 48, 54));
  const larHit = whipEase(phase(f, 48, 54)) * (1 - ease(phase(f, 61, 74)));
  const ret = ease(phase(f, 72, 84));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 17))
    + (step2 - step1) * whipEase(phase(f, 46, 53))
    + 4 * larHit
  ) * (1 - ret);
  const aY = a0.hip[1] + (-3.0 * chopUp + 4.5 * chopHit + 5.0 * larCoil + 4.0 * larHit) * aLeg;
  const aLean = -14 * chopUp + 14 * chopHit - 14 * larCoil + 18 * larHit;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.34 });
  if (f >= 14 && f <= 33) a.hipYaw = 0.24 * chopHit - 0.16 * chopUp;
  if (f >= 36 && f <= 66) a.hipYaw = 0.42 * larCoil - 0.46 * larHit;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 16, af0 + d * step1, 2.4], [46, 53, af0 + d * (step2 + 3), 2.4], [72, 83, af0, 2.4]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 19, af1 + d * (step1 - 4), 2.4], [49, 56, af1 + d * (step2 - 5), 2.4], [74, 85, af1, 2.4]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  // Beat 1: Raise near arm HIGH BEHIND/ABOVE rear shoulder (#2, ZERO pixels covering face/eyes!) -> slash STEEPLY DOWNWARD (#3)!
  const chopSky = [a.shoulders[0][0] - d * 12, a.shoulders[0][1] - 26];
  const chopY = Math.max(a.shoulders[0][1] + 20, clean ? b.hip[1] - 4 : a.shoulders[0][1] + 20);
  const chopT = clean ? [b.hip[0] - d * 2.0, chopY] : guard ? [b.fists[0][0] - d * 2, b.head[1] - 2] : [a.head[0] + d * 24, chopY];

  // Beat 2: Full-Length Extended Back-Low Lariat Coil (#5, full forearm + fist clearly visible back-down behind hip — ZERO severed stump!) -> Horizontal Chest/Neck Lariat (#6)!
  const larCoilWrist = [a.shoulders[0][0] - d * 18, a.shoulders[0][1] + 14];
  const larY = Math.max(a.shoulders[0][1] - 3.0, a.head[1] + 3.0, clean ? b.chin[1] + 3.0 : a.shoulders[0][1] + 1.0);
  const larT = clean ? [b.head[0] + d * 2.0, larY] : guard ? [b.fists[0][0] - d * 2, larY] : [a.head[0] + d * 30, larY];

  if (f >= 8 && f <= 35) {
    if (f < 21) {
      // Full-length raised overhead axe-chop cleanly BEHIND Afro/ear (face & eyes 100% open and visible!)
      setArmAnatomical(a, a0, 0, mix(g0W, chopSky, chopUp), plus(a.shoulders[0], -d * 18, -2), R);
    } else {
      // Steep 45° downward chop slash into Dummy's hunched collarbone/upper chest!
      const cPt = f > 30 ? mix(g0F, chopT, chopHit) : mix(chopSky, chopT, chopHit);
      applySigPunch(a, a0, 0, cPt, plus(a.shoulders[0], -d * 5, 16), {
        stretch: clean && f === 26 ? 0.14 : 0, gloveLen: clean && f === 26 ? 1.34 : 1, drive: chopHit, sakuga: clean && f === 26,
      }, R);
    }
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 14, 7), chopUp), plus(a.shoulders[1], d * 1, 16), R);
  } else if (f >= 35 && f <= 74) {
    if (f < 48) {
      // Full 2-bone extended back-low Pro-Wrestling Lariat wind-up (full forearm & fist clearly visible against teal wall, ZERO stump!)
      setArmAnatomical(a, a0, 0, mix(g0W, larCoilWrist, larCoil), plus(a.shoulders[0], -d * 10, 20), R);
    } else {
      const lStart = exactGuardFist(a, a0, 0, larCoilWrist, plus(a.shoulders[0], -d * 10, 20), R);
      const lPt = f > 61 ? mix(g0F, larT, larHit) : mix(lStart, larT, larHit);
      applySigPunch(a, a0, 0, lPt, plus(a.shoulders[0], -d * 8, 15), {
        stretch: clean && (f === 54 || f === 55) ? (f === 54 ? 0.15 : 0.07) : 0,
        gloveLen: clean && (f === 54 || f === 55) ? (f === 54 ? 1.42 : 1.20) : 1,
        gloveWid: clean && (f === 54 || f === 55) ? (f === 54 ? 1.28 : 1.12) : 1,
        drive: larHit, sakuga: clean && (f === 54 || f === 55),
      }, R);
    }
    // Far lead arm (j=1) extends CLEARLY FORWARD sighting the Lariat target
    const sightW = mix(g1W, plus(a.shoulders[1], d * 18, 4), larCoil);
    setArmAnatomical(a, a0, 1, mix(sightW, plus(a.shoulders[1], d * 9, 6), larHit), plus(a.shoulders[1], d * 2, 16), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if ((f >= 21 && f <= 31) || (f >= 48 && f <= 62)) {
    a.expression = 'fierce';
    if ((f >= 24 && f <= 28) || (f >= 52 && f <= 58)) a.roar = 1;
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
    ? [chopSky, plus(a.head, d * 22, 0), point]
    : beat.kind === 'hook' && f >= 49 && f <= 58
      ? [larCoilWrist, plus(a.shoulders[0], d * 10, 6), point] : [];
  const impactFrame = clean && (f === 54 || f === 55)
    ? { phase: f - 54, ink: '#1a0a04', accent: f === 54 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 } : null;
  const defenderFlash = clean ? (f === 26 ? 0.72 : f === 27 ? 0.34 : f === 54 ? 0.88 : f === 55 ? 0.44 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 27 && f <= 29) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 26 || f === 54) ? (f === 26 ? { sx: 1.12, sy: 0.88 } : { sx: 0.86, sy: 1.14 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// S7. MR. SATAN ⑦: sig-satan-headbutt-knees (104F · clinch@22, body@34, knee@48, jumpKnee@68)
//     Collar-Tie Clinch -> Armored-Skull Headbutt -> Clinch Rising Gut Knee -> Airborne Flying Knee!
// ═════════════════════════════════════════════════════════════════════════════
function sigSatanHeadbuttKnees(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setSpearKnee, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus, MAT_Y } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

  // Non-clean branches (Guard inside-frame block / Evade collar-strip backstep)
  if (!clean) {
    const rush = pulse(f, 5, 22, 48);
    const stepX = guard ? 22 : 28;
    let a = rigBody(a0, [a0.hip[0] + d * stepX * rush, a0.hip[1] + 4 * rush * aLeg], 12 * rush);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 18, af0 + d * stepX, 4.0], [34, 48, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 22, af1 + d * (stepX - 5), 4.0], [38, 52, af1, 4.0]], f, R));
    const bEv = evade ? phase(f, 13, 22) * (1 - phase(f, 40, 54)) : 0;
    const bGp = guard ? pulse(f, 18, 24, 42) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (evade ? 28 * bEv : 6 * bGp), b0.hip[1] + (guard ? 3 * bGp * bLeg : 0)], evade ? -14 * bEv : 8 * bGp);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[13, 22, bf0 + d * 28, 4.2], [40, 52, bf0, 4.2]] : guard ? [[18, 26, bf0 + d * 6, 3.8], [36, 48, bf0, 3.8]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[15, 24, bf1 + d * 28, 4.2], [42, 54, bf1, 4.2]] : guard ? [[20, 28, bf1 + d * 6, 3.8], [38, 50, bf1, 3.8]] : [], f, R));
    if (guard && rush > 0.04) {
      const rw = ease(rush);
      a.grip = 0.9 * rw; b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d * 11, 5), [b.shoulders[0][0] - d * 3, b.shoulders[0][1] + 2], rw), plus(a.shoulders[0], -d * 5, 15), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d * 9, 4), [b.shoulders[1][0] - d * 2, b.shoulders[1][1] + 2], rw), plus(a.shoulders[1], -d * 5, 15), R);
      blendDefArmsToIdle(
        b, b0,
        plus(b.head, -d * 10, 4), plus(b.shoulders[0], d * 6, 12),
        plus(b.head, -d * 13, 4), plus(b.shoulders[1], d * 5, 13),
        1 - rw, R
      );
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 11, 5), plus(a.shoulders[0], -d * 3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 4), plus(a.shoulders[1], -d * 4, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 56) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 56, R)[0], phase(f, 56, 70));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 56, R)[1], phase(f, 56, 70));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Clean Yield Choreography: Collar Clinch (#2) -> Headbutt (#3-#4 PASS!) -> Wide-Open Clinch Knee (#5) -> Forward-Surging Masvidal Flying Knee (#7) -> Upright Grounded Landing (#8)!
  const baseGap = b0.hip[0] - a0.hip[0];
  const stepA = Math.round(Math.max(18, baseGap - 54 * aLeg));
  const clinch = phase(f, 14, 21) * (1 - phase(f, 52, 58));
  const hbBack = coilEase(phase(f, 24, 30)) * (1 - phase(f, 31, 34));
  const hbHit = whipEase(phase(f, 31, 34)) * (1 - ease(phase(f, 37, 41)));
  const k1 = pulse(f, 41, 48, 55);
  const preJump = pulse(f, 55, 60, 63);
  const airT = phase(f, 61, 78);
  const jumpH = f >= 61 && f <= 78 ? Math.sin(Math.PI * airT) * 24 * aLeg : 0;
  const k2 = f < 62 ? 0 : f <= 71 ? whipEase(phase(f, 62, 68)) : 1 - ease(phase(f, 71, 78));
  const ret = ease(phase(f, 84, 96));

  // Attacker body: Forward-driving Flying Knee (+30px surge & +14° forward lunge, NEVER cramped vertical hop!) + grounded landing feet directly under hips!
  const flySurge = 30 * whipEase(phase(f, 61, 68));
  const aX = a0.hip[0] + d * (
    stepA * whipEase(phase(f, 3, 18))
    + 8 * hbHit
    + flySurge
  ) * (1 - ret);
  const aY = a0.hip[1] + (2.5 * clinch + 3.0 * hbHit + 1.5 * k1 + 10.5 * preJump - jumpH + settleSpring(f, 78, 2.2)) * aLeg;
  const aLean = 6 * clinch - 24 * hbBack + 32 * hbHit - 14 * k1 + 14 * preJump + 14 * k2;
  let a = rigBody(a0, [aX, aY], aLean, { fullBody: jumpH > 5, headDelta: -14 * hbBack + 14 * hbHit - aLean * 0.25 });

  // Defender body: unmistakable gut-knee fold at F48 -> flush head-snap recoil at F68 (0px neck detach!)
  const bHb = f < 34 ? 0 : f === 34 ? 0.55 : f <= 38 ? 1.0 : pulse(f, 33, 38, 45);
  const bK1 = f < 47 ? 0 : f === 47 ? 0.50 : f <= 53 ? 1.0 : pulse(f, 47, 53, 62);
  const bK2 = f < 68 ? 0 : f === 68 ? 0.55 : f <= 74 ? 1.0 : pulse(f, 67, 74, 88);
  const bPullX = b0.hip[0] + ((aX + d * 46) - b0.hip[0]) * clinch;
  const bPush1 = 8 * whipEase(phase(f, 49, 57)) * (1 - ease(phase(f, 84, 96)));
  const bX = bPullX + d * (4 * bHb + bPush1 + 22 * whipEase(phase(f, 69, 80)) * (1 - ease(phase(f, 84, 96))));
  const bY = b0.hip[1] + (7.5 * clinch + 12.0 * bK1 - 3.0 * pulse(f, 69, 73, 79) + 4.5 * pulse(f, 76, 81, 88) + settleSpring(f, 80, 1.8)) * bLeg;
  const bLean = 18 * clinch - 24 * bHb + 36 * bK1 - 24 * bK2;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: 10 * clinch - 26 * bHb + 18 * bK1 - 24 * bK2 });
  if (bHb > 0.35) snapHead(b, 2.2 * bHb, -1.2 * bHb);
  if (bK2 > 0.35) snapHead(b, 2.4 * bK2, -1.4 * bK2);

  // Defender legs (low athletic glide height 2.4px -> zero ballerina toe-point!)
  applyWalkLeg(b, b0, 0, dashFoot(bf0, [[15, 23, bf0 - d * 2, 2.4], [49, 57, bf0 + d * 8, 2.2], [69, 80, bf0 + d * 28, 2.4], [84, 95, bf0, 2.6]], f, R));
  applyWalkLeg(b, b0, 1, dashFoot(bf1, [[17, 25, bf1 - d * 1, 2.4], [51, 59, bf1 + d * 8, 2.2], [71, 82, bf1 + d * 28, 2.4], [86, 97, bf1, 2.6]], f, R));

  // Attacker legs: Grounded walking -> FLAT-FOOTED Rear Support + High Unobstructed FOREGROUND Gut Knee (#5) -> Forward-Surging Masvidal Flying Knee (#7) -> Upright Grounded Landing (#8)!
  if (k1 > 0.08) {
    placeLeg(a, a0, 1, [af1 + d * (stepA - 4), 140.4], 0, true, 18);
    // High foreground knee burying cleanly into Dummy's folded solar plexus (clear of clinch arms!)
    setSpearKnee(a, a0, 0, mix(plus(a.roots[0], d * 6, 12), plus(b.hip, d * 2, -21), whipEase(k1)));
    setAthleticFootST(a, 0, a.knees[0], a.feet[0], -10);
    if (f === 48 || f === 49) { a.kneeDrive = f === 48 ? 1.24 : 1.10; a.partScales = { 'knees/0': f === 48 ? 1.18 : 1.08 }; }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else if (f >= 61 && f <= 78) {
    // Dynamic forward-lunging Masvidal/Sagat Flying Knee burying DIRECTLY into Dummy's chin (0px air gap!) with diagonal trailing leg!
    const flyKneeT = [b.head[0] + d * 1, Math.max(a.roots[0][1] - 20, b.chin[1] + 1)];
    setSpearKnee(a, a0, 0, mix(plus(a.roots[0], d * 8, 12), flyKneeT, k2));
    setAthleticFootST(a, 0, a.knees[0], a.feet[0], -10);
    const trailK = plus(a.roots[1], -d * 10, 14 * aLeg);
    const trailF = plus(trailK, -d * 14, 13 * aLeg);
    setAthleticFootST(a, 1, trailK, trailF, -8);
    if (f === 68 || f === 69) { a.kneeDrive = f === 68 ? 1.26 : 1.12; a.partScales = { 'knees/0': f === 68 ? 1.20 : 1.09 }; }
    ensureShortsSafe(a, a0, 0, false, 16);
    ensureShortsSafe(a, a0, 1, false, 16);
  } else if (f > 78) {
    // Upright athletic two-foot landing directly underneath Satan's forward landing hips -> smooth return step to af0/af1 (ZERO Smooth Criminal tilt, ZERO F88 jump!)
    const landX = a0.hip[0] + d * (stepA + 30);
    const f0Land = landX + d * 8, f1Land = landX - d * 10;
    applyWalkLeg(a, a0, 0, dashFoot(f0Land, [[84, 95, af0, 2.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(f1Land, [[86, 97, af1, 2.8]], f, R));
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 17, af0 + d * (stepA + 2), 2.8]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 20, af1 + d * (stepA - 4), 2.8]], f, R));
  }

  // Attacker & Defender Arms
  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  if (clinch > 0.04) {
    a.grip = 0.95 * clinch;
    // During Headbutt (F26..39): drop grip low on chest/lapels so heads are 100% clear;
    // During Gut Knee (F41..55): lift collar grip HIGH to upper shoulders/neck so rising foreground knee has 100% open daylight!
    const lowGrip = 11 * Math.max(hbBack, hbHit) - 9 * k1;
    const c0 = [b.shoulders[0][0] - d * 2, Math.max(a.shoulders[0][1] - 6, b.shoulders[0][1] + 5 + lowGrip)];
    const c1 = [b.shoulders[1][0] - d * 1, Math.max(a.shoulders[1][1] - 6, b.shoulders[1][1] + 5 + lowGrip)];
    setArmAnatomical(a, a0, 0, mix(g0W, c0, clinch), plus(a.shoulders[0], -d * 5, 16), R);
    setArmAnatomical(a, a0, 1, mix(g1W, c1, clinch), plus(a.shoulders[1], -d * 5, 16), R);
  } else if (f >= 61 && f <= 78) {
    // Dynamic airborne pump arms (near arm drives back for balance, rear arm guards chin!)
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 8, 12), k2), plus(a.shoulders[0], -d * 10, 14), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 8, 4), k2), plus(a.shoulders[1], -d * 4, 14), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 34 && f <= 86) {
    const outT = ease(phase(f, 78, 86));
    if (f >= 47 && f < 68) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.hip, -d * 7, -9), plus(b.shoulders[0], d * 6, 15),
        plus(b.hip, -d * 4, -8), plus(b.shoulders[1], d * 8, 15),
        0, R
      );
      b.hurt = 1;
      b.expression = f <= 54 ? 'hurt' : 0;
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

  if ((f >= 30 && f <= 52) || (f >= 64 && f <= 74)) {
    a.expression = 'fierce';
    if ((f >= 32 && f <= 36) || (f >= 46 && f <= 50) || (f >= 66 && f <= 72)) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 88) {
    a = blendToIdle(a, aIdle, phase(f, 88, 103));
    b = blendToIdle(b, bIdle, phase(f, 88, 103));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'body'
    ? mix(a.head, b.head, 0.5)
    : beat.kind === 'knee' ? a.knees[0].slice()
    : beat.kind === 'jumpKnee' ? a.knees[0].slice() : a.hands[0].slice();
  const trail = beat.kind === 'jumpKnee' && f >= 63 && f <= 72
    ? [plus(a.hip, -d * 6, 14), plus(a.hip, d * 8, 2), point]
    : beat.kind === 'knee' && f >= 44 && f <= 51
      ? [plus(a.roots[0], d * 4, 14), point] : [];
  const impactFrame = (f === 68 || f === 69)
    ? { phase: f - 68, ink: '#1a0a04', accent: f === 68 ? '#f59e0b' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.32 } : null;
  const defenderFlash = f === 34 ? 0.76 : f === 35 ? 0.36 : f === 48 ? 0.68 : f === 49 ? 0.30 : f === 68 ? 0.90 : f === 69 ? 0.45 : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = ((f >= 35 && f <= 37) || (f >= 49 && f <= 50) || (f >= 69 && f <= 73)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = (f === 34 || f === 48 || f === 68) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

export function sampleSatanSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-satan-dynamite-kick': return sigSatanDynamiteKick(data, looks, f, beat, response, R);
    case 'sig-satan-megaton-punch': return sigSatanMegatonPunch(data, looks, f, beat, response, R);
    case 'sig-satan-rolling-punch': return sigSatanRollingPunch(data, looks, f, beat, response, R);
    case 'sig-satan-champion-slam': return sigSatanChampionSlam(data, looks, f, beat, response, R);
    case 'sig-satan-miracle-counter': return sigSatanMiracleCounter(data, looks, f, beat, response, R);
    case 'sig-satan-tile-lariat': return sigSatanTileLariat(data, looks, f, beat, response, R);
    case 'sig-satan-headbutt-knees': return sigSatanHeadbuttKnees(data, looks, f, beat, response, R);
    default: return null;
  }
}
