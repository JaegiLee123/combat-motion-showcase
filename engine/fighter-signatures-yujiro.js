// fighter-signatures-yujiro.js — Yujiro Hanma ("The Ogre" · 190cm · 120kg) Bespoke 8-Signature Suite
// Engineered strictly under AI_VS_ANIMATION_PASS_PROTOCOL (v2026.12.05) — DERIVE_DONT_INVENT:
//   Y0. sig-yujiro-demon-back-pose (108F) : Iconic Hanma Demon Back Awakening — Grounded Back-Turn Pivot -> Back Double Biceps Flex (Live Lat Swell) -> Over-the-Shoulder Ogre Glare/Roar!!
//   Y1. sig-yujiro-ogre-stomp     (96F)  : No-Telegraph Earthquake Gut Punch -> 180° Overhead Ogre Axe Kick (Crown Hit -> Vertical Cleave!)
//   Y2. sig-yujiro-benda-whip     (98F)  : Open-Palm Liquid Benda Whip Slap -> Short-Inch Fa Jin Body Palm -> 90° Ogre Jaw-Shatter Uppercut
//   Y3. sig-yujiro-05sec-blitz    (94F)  : Arrogant No-Guard Bait -> 0.5-Second Unconscious Deep Slip Under Jab -> Check Hook -> Sonic Cross
//   Y4. sig-yujiro-demon-backspin (96F)  : Canonical 360° Demon-Back Synchronized Backspin (`canonicalSpinElbow`) -> Non-Stop Ogre Cross
//   Y5. sig-yujiro-tiger-slayer   (98F)  : Tiger-Slayer 12-to-6 Open-Blade Overhead Chop -> Wide Back-Coil Predator Straight-Through Haymaker
//   Y6. sig-yujiro-ogre-crusher   (147F) : Canonical `sampleGrapple` (`fault-line`) Ogre Spine-Crush Bearhug Hoist -> Crater Slam -> Mount Finisher
//   Y7. sig-yujiro-shaori-knee    (104F) : Kaku Kaioh Crusher — Collar-Tie Clinch -> Ogre Forehead Smash -> Gut Knee -> Airborne Flying Knee
//   Standards:
//     - Zero inverted/backward-bent elbows across all 8 skills (`enforcePairElbows` + anatomical backward elbow poles)
//     - Zero moonwalk (M1/M2 = 0 via `dashFoot`, `addCleanStepLift`, `canonicalPartialTurn`, and canonical `sampleGrapple`)
//     - Full 4-Tier Local Game Juice: 2F pure-white hit-flash, directional squash, hitstop micro-jitter, crimson-gold impact frames

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { fighterParts as P } from './fighter-pixels.js?v=20261219_224021_gemini';
import { canonicalSpinElbow, canonicalPartialTurn } from './skill-backspin.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds, solveStrikeGeometry,
  whipEase, coilEase, settleSpring, idleDefGuard,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

// Canonical make-weight wrestling spec fed directly into `sampleGrapple` (ZERO moonwalk, ZERO custom carry bugs!)
const CANON_FAULT_LINE = {
  id: 'fault-line', base: 'wrestling', tier: 4, count: 147,
  beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
};

// Rigid parabolic step-lift helper: guarantees visible foot lift during `sampleGrapple` penetration stride (M1/M2 = 0!)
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

// Anti-ballerina / anti-needle-foot stabilizer during 360° back-exposed spin apex (cos(yaw)≈0)
function stabilizeSpinFeet(p) {
  const d = p.d || 1;
  const yaw = p.hipYaw || 0;
  const cs = Math.cos(yaw);
  const facing = (cs < 0 ? -1 : 1) * d;
  const hx = facing * Math.max(0.68, Math.abs(cs));
  for (let j = 0; j < 2; j++) {
    const orig = p.soles[j];
    const ball = orig(4, 2.3);
    const scale = (p.size?.foot || 1) * (j ? 0.93 : 1);
    const grounded = ball[1] >= 137.5;
    const ballY = grounded ? Math.min(BUILD_MAT_Y, ball[1]) : ball[1];
    const sole = (u, v) => {
      const du = (u - 4) * scale;
      const dv = v - 2.3;
      const px = ball[0] + du * hx;
      const py = ballY + dv;
      return grounded ? [px, Math.min(BUILD_MAT_Y, py)] : [px, py];
    };
    p.soles[j] = sole;
    p.feet[j] = sole(0, 0);
    p.ankles[j] = sole(-1.45, -4.9);
  }
}

// Anatomical Elbow Polarity Guard (Zero backward-bent/inverted elbows across all standing/aerial/grapple poses!)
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

// Rotation-invariant athletic foot helper (G7 / ROM zero ballerina toe-point & clean axe-kick heel dorsiflexion!)
function setAthleticFootY(p, j, knee, foot, deltaDeg = -10) {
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

// Flat-sole athletic walk step helper: preserves M1/M2 foot lift (<138.0) & maxSpan leg length (G3=0) while keeping sole FLAT (0° pitch -> ZERO ballerina toe!)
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

// Yujiro's iconic low-open Ogre predator guard anchor coordinates (never covers his face!)
function ogreGuardArms(a, d, plus) {
  return {
    g0W: plus(a.shoulders[0], d * 9.5, 9.0),
    g0P: plus(a.shoulders[0], -d * 4.5, 16.5),
    g1W: plus(a.shoulders[1], d * 17.5, 6.5),
    g1P: plus(a.shoulders[1], d * 4.0, 15.0),
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (8 Bespoke Yujiro Hanma Signatures — Demon Back Flex + 7 Attacks)
// ═════════════════════════════════════════════════════════════════════════════
export const YUJIRO_SIGNATURE_DEFS = [
  {
    id: 'sig-yujiro-demon-back-pose',
    ownerId: 'yujiro',
    ownerKo: '한마 유지로',
    ko: '[한마 유지로] 귀신의 등(데몬 백) · 지상 최강 Y자 개방 포즈!!',
    tier: 6,
    count: 108,
    description: '원작 레퍼런스 정면·후면 완전 재현! 양팔을 좌우 대각선 위로 활짝 펼친 Y자 윙스프레드와 개방 갈퀴손으로 흉곽을 과시한 뒤, 등을 돌려 광배근을 극한 팽창시켜 입체 3D \'귀신의 등(오니의 얼굴)\'을 100% 개방하고 정면 Y자 포효로 상대를 압도한다.',
    beats: [b('feint', 44, 4, 0, 6)],
    poses: [
      [0, '오거 Y자 만개 스탠스'],
      [16, '★정면 Y자 윙스프레드 흉곽 개방'],
      [30, '등 전환 · 근육 압축'],
      [44, '★귀신의 등(데몬 백) Y자 폭발 개방!!'],
      [62, '★광배근 최대 팽창 · 오니의 등 극대화!!'],
      [86, '★정면 복귀 · Y자 오거 위압 포효!!'],
      [97, '상대 회복·대치 복귀'],
      [107, 'Y자 스탠스 복귀'],
    ],
    afterimage: { windows: [[40, 48]], trails: [[3, '#450a0a', .26], [1, '#ef4444', .46], [1, '#fbbf24', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-yujiro-ogre-stomp',
    ownerId: 'yujiro',
    ownerKo: '한마 유지로',
    ko: '[한마 유지로] 오거 정권 명치 관통 → 180° 수직 내려차기!!',
    tier: 6,
    count: 96,
    description: '지상 최강의 여유로 거리를 좁혀 무예고 정권으로 명치를 접어 버린 뒤, 앞다리를 하늘 높이 치켜들어 뒤꿈치로 정수리를 수직 절단하는 오거 필살 액스 킥.',
    beats: [b('body', 24, 3, 0, 3), b('axe', 54, 4, 0, 5)],
    poses: [
      [0, '오거 압도 대치'],
      [24, '★1타 · 무예고 명치 정권'],
      [46, '180° 수직 하이 챔버'],
      [54, '★필살 · 정수리 수직 내려차기!!'],
      [74, '착지·회수'],
      [95, '오거 스탠스 복귀'],
    ],
    afterimage: { windows: [[21, 27], [49, 59]], trails: [[3, '#450a0a', .24], [1, '#ef4444', .44], [1, '#fef08a', .34]] },
    slamFrames: [54],
  },
  {
    id: 'sig-yujiro-benda-whip',
    ownerId: 'yujiro',
    ownerKo: '한마 유지로',
    ko: '[한마 유지로] 채찍 타격(벤다) → 촌경 바디 → 아구 파쇄 어퍼!!',
    tier: 6,
    count: 98,
    description: '극한 이완의 개방 손바닥으로 피부를 찢는 채찍 타격(벤다) → 영거리 촌경 복부 타격 → 턱 밑에서 수직으로 솟구치는 90° 아구 파쇄 어퍼컷 3연 필살기.',
    beats: [b('hook', 26, 3, 0, 3), b('body', 48, 3, 1, 3), b('upper', 66, 4, 0, 5)],
    poses: [
      [0, '오거 대치'],
      [18, '극이완 개방 손바닥 코일'],
      [26, '★1타 · 채찍 타격 벤다!!'],
      [48, '★2타 · 영거리 촌경 복부 장타'],
      [60, '딥 코일 어퍼 장전'],
      [66, '★필살 · 오거 아구 파쇄 어퍼!!'],
      [97, '오거 스탠스 복귀'],
    ],
    afterimage: { windows: [[23, 29], [45, 51], [62, 71]], trails: [[3, '#450a0a', .24], [1, '#ef4444', .42], [1, '#fbbf24', .36]] },
    slamFrames: [],
  },
  {
    id: 'sig-yujiro-05sec-blitz',
    ownerId: 'yujiro',
    ownerKo: '한마 유지로',
    ko: '[한마 유지로] 0.5초 무의식 돌파 → 체크 훅 · 음속 정권!!',
    tier: 6,
    count: 94,
    description: '양팔을 내린 압도적 노가드 도발로 상대의 전진 잽을 유도한 뒤, 뇌의 인지 공백 0.5초 안쪽으로 냉소하며 파고들어 체크 훅과 음속 정권 크로스로 분쇄한다.',
    beats: [b('feint', 14, 1, 0, 1), b('slip', 29, 1, 0, 1), b('hook', 44, 3, 1, 3), b('straight', 60, 4, 0, 5)],
    poses: [
      [0, '오거 노가드 대치'],
      [14, '압도적 로우 도발'],
      [29, '★0.5초 무의식 딥 슬립!'],
      [44, '★1타 · 영거리 체크 훅'],
      [54, '풀 힙 토크 장전'],
      [60, '★필살 · 음속 정권 소닉 크로스!!'],
      [93, '오거 스탠스 복귀'],
    ],
    afterimage: { windows: [[25, 32], [41, 47], [57, 65]], trails: [[3, '#450a0a', .22], [1, '#f43f5e', .42], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-yujiro-demon-backspin',
    ownerId: 'yujiro',
    ownerKo: '한마 유지로',
    ko: '[한마 유지로] 귀신의 등(데몬 백) 360° 백엘보 → 정권 크로스!!',
    tier: 6,
    count: 96,
    description: '정본 360° 전신 동기 백스핀(등판에 귀신의 등 근육 형상과 붉은 사자갈기 후면 100% 노출)으로 회전 백엘보를 꽂고, 회전 관성을 그대로 실어 정권 크로스로 직결한다.',
    beats: [b('elbow', 38, 4, 1, 4), b('straight', 54, 4, 0, 5)],
    poses: [
      [0, '오거 대치'],
      [31, '★귀신의 등(데몬 백) 360° 노출'],
      [38, '★1타 · 360° 오거 백엘보!'],
      [48, '회전 관성 직결 코일'],
      [54, '★필살 · 관통 정권 크로스!!'],
      [95, '오거 스탠스 복귀'],
    ],
    afterimage: { windows: [[29, 41], [51, 58]], trails: [[3, '#450a0a', .24], [1, '#ef4444', .44], [1, '#fbbf24', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-yujiro-tiger-slayer',
    ownerId: 'yujiro',
    ownerKo: '한마 유지로',
    ko: '[한마 유지로] 대호(大虎) 도살 — 수도 내려찍기 → 관통 정권!!',
    tier: 6,
    count: 98,
    description: '거대 맹수를 맨손으로 도살하던 수직 12-to-6 개방 손날 수도 찍기로 상대 중심을 무너뜨린 직후, 등 뒤로 깊게 감아 전신 체중을 싣는 관통 정권 일격으로 날려 버린다.',
    beats: [b('elbow', 26, 3, 0, 3), b('hook', 54, 4, 0, 5)],
    poses: [
      [0, '오거 대치'],
      [18, '개방 손날 수직 장전'],
      [26, '★1타 · 12-to-6 대호 수도 찍기!'],
      [44, '포식자 풀 와이드 백코일'],
      [54, '★필살 · 지상 최강 관통 정권!!'],
      [74, '팔로우스루·회수'],
      [97, '오거 스탠스 복귀'],
    ],
    afterimage: { windows: [[23, 29], [50, 58]], trails: [[3, '#450a0a', .22], [1, '#ef4444', .44], [1, '#fef08a', .34]] },
    slamFrames: [],
  },
  {
    id: 'sig-yujiro-ogre-crusher',
    ownerId: 'yujiro',
    ownerKo: '한마 유지로',
    ko: '[한마 유지로] 오거 베어허그 스파인 크러시 → 지면 패대기 파운딩!!',
    tier: 6,
    count: 147,
    description: '정본 레슬링 엔진(`sampleGrapple`) 계승! 120kg 괴력으로 허리를 감아 전면 수직 리프트로 척추를 짓누른 뒤, 지면을 부수는 패대기 슬램과 풀마운트 정권 파운딩으로 끝낸다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 0, 6)],
    poses: [
      [0, '오거 압도 대치'],
      [25, '★허리 포획 베어허그'],
      [46, '★오거 스파인 크러시 리프트'],
      [73, '★지면 파쇄 바디슬램!!'],
      [103, '★풀마운트 오거 파운딩 피니시!!'],
      [146, '오거 스탠스 복귀'],
    ],
    afterimage: { windows: [[44, 75], [100, 108]], trails: [[3, '#450a0a', .24], [1, '#ef4444', .44]], both: true },
    slamFrames: [73, 103],
  },
  {
    id: 'sig-yujiro-shaori-knee',
    ownerId: 'yujiro',
    ownerKo: '한마 유지로',
    ko: '[한마 유지로] 카쿠 해황 쇄파 — 박치기 클린치 → 폭쇄 플라잉 니!!',
    tier: 6,
    count: 104,
    description: '양손 칼라타이로 상대 목덜미를 일방적으로 제압한 뒤 오거 안면 박치기 → 복부 라이징 니킥 → 폭발적 전진 도약 공중 오거 플라잉 니킥으로 쇄파하는 근접 3연 필살기.',
    beats: [b('clinch', 22, 1, 0, 2), b('body', 34, 3, 0, 3), b('knee', 48, 3, 1, 3), b('jumpKnee', 68, 4, 0, 5)],
    poses: [
      [0, '오거 대치'],
      [22, '일방적 칼라타이 제압'],
      [28, '박치기 풀 백스윙'],
      [34, '★1타 · 오거 안면 박치기!!'],
      [48, '★2타 · 클린치 복부 니킥'],
      [68, '★필살 · 폭쇄 오거 플라잉 니!!'],
      [103, '착지·오거 스탠스 복귀'],
    ],
    afterimage: { windows: [[31, 37], [64, 72]], trails: [[3, '#450a0a', .22], [1, '#ef4444', .42], [1, '#fbbf24', .34]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// Y1. YUJIRO ①: sig-yujiro-ogre-stomp (96F · body@24 h3, axe@54 h5)
//     No-telegraph Earthquake Gut Punch -> 180° Vertical Crown Axe Kick (Vertical Downward Cleave!)
// ═════════════════════════════════════════════════════════════════════════════
function sigYujiroOgreStomp(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(30, baseGap - 45 * aLeg));
  const step2 = Math.round(Math.max(38, baseGap - 40 * aLeg));

  // Defender reacts immediately on gut punch (F24) & stays visibly hunched/hurt straight into F54 axe kick (ZERO P5 hitstun reset!)
  const t1 = clean ? (f < 24 ? 0 : f === 24 ? 0.78 : f <= 48 ? 0.92 : pulse(f, 23, 48, 56)) : 0;
  const k2 = clean ? (f < 54 ? 0 : f === 54 ? 0.42 : f <= 60 ? 1.0 : pulse(f, 53, 60, 78)) : 0;
  const bEv = evade ? phase(f, 40, 48) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? (pulse(f, 24, 27, 35) * 0.6 + pulse(f, 54, 58, 70)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 25, 33)) + 16 * whipEase(phase(f, 56, 67))) * (1 - ease(phase(f, 72, 84)))
    : evade ? 28 * bEv : 7 * bGp);
  // Axe kick crushes defender downward (+15px squat + forward crumple, ZERO neck detach!)
  const bY = b0.hip[1] + (clean
    ? (10.5 * t1 + 15.5 * k2 + settleSpring(f, 66, 2.0)) * bLeg
    : guard ? 4.5 * bGp * bLeg : 0);
  const bLean = clean ? (26 * t1 + 22 * k2) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (14 * t1 + 20 * k2) : 0 });
  if (clean && k2 > 0.35) snapHead(b, 2.0 * k2, 3.0 * k2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 33, bf0 + d * 6, 3.8], [56, 67, bf0 + d * 22, 3.8], [72, 84, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 35, bf1 + d * 6, 3.8], [58, 69, bf1 + d * 22, 3.8], [74, 86, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[40, 48, bf0 + d * 28, 4.0], [70, 81, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[42, 50, bf1 + d * 28, 4.0], [72, 83, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[24, 31, bf0 + d * 4, 3.8], [54, 62, bf0 + d * 8, 3.8], [70, 80, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[26, 33, bf1 + d * 4, 3.8], [56, 64, bf1 + d * 8, 3.8], [72, 82, bf1, 3.8]], f, R));
  }

  if (guard && ((f >= 18 && f <= 34) || (f >= 46 && f <= 68))) {
    const gw = f <= 34 ? pulse(f, 18, 24, 34) : pulse(f, 46, 54, 68);
    const highY = f >= 46 ? -7 : 4;
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, highY), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, highY), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (t1 > 0.15 || k2 > 0.15)) {
    const outT = ease(phase(f, 70, 82));
    if (f < 54) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.hip, -d * 8, -10), plus(b.shoulders[0], d * 6, 15),
        plus(b.hip, -d * 5, -9), plus(b.shoulders[1], d * 8, 15),
        ease(phase(f, 50, 56)), R
      );
      b.hurt = 1; b.expression = 'hurt';
    } else {
      blendDefArmsToIdle(
        b, b0,
        plus(b.shoulders[0], -d * 10, 6), plus(b.shoulders[0], d * 6, 15),
        plus(b.shoulders[1], -d * 7, 8), plus(b.shoulders[1], d * 7, 15),
        outT, R
      );
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  // Attacker (Yujiro): Sudden Gut Punch (F24) -> Sky-High 180° Axe Chamber (F40..50) -> Crown Impact (F54) -> Vertical Cleave Down (F55..60)!
  const p1 = whipEase(phase(f, 19, 24)) * (1 - ease(phase(f, 27, 35)));
  const axeUp = coilEase(phase(f, 38, 50)) * (1 - phase(f, 51, 55));
  const axePeak = f < 51 ? 0 : (f <= 55 ? whipEase(phase(f, 51, 54)) : 1 - ease(phase(f, 55, 62)));
  const axeCleave = clean ? whipEase(phase(f, 55, 60)) * (1 - ease(phase(f, 60, 69))) : 0;
  const axeActive = Math.max(axeUp, axePeak, axeCleave);
  const ret = ease(phase(f, 72, 84));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 16))
    + (step2 - step1) * whipEase(phase(f, 32, 40))
    + 2 * axePeak + 3 * axeCleave
  ) * (1 - ret);
  const aY = a0.hip[1] + (6.5 * p1 - 2.5 * Math.max(axeUp, axePeak) + 5.5 * axeCleave) * aLeg;
  // Biomechanical Axe Kick counterbalance: torso & pelvis stay tilted BACK at F48..F54 so high kicking thigh NEVER crosses waistband!
  const aLean = 16 * p1 - 18 * axeUp - 16 * axePeak + 10 * axeCleave;
  const aPelvis = -22 * Math.max(axeUp, axePeak);
  let a = rigBody(a0, [aX, aY], aLean, { pelvisDelta: aPelvis, headDelta: -aLean * 0.35 });
  if (f >= 19 && f <= 30) a.hipYaw = 0.28 * p1;
  if (f >= 42 && f <= 66) a.hipYaw = -0.26 * Math.max(axePeak, axeCleave);

  // Legs: Grounded walk -> Vertical Pivot Rear Support Leg directly under hip (keeps split <= 125°!) + 180° High Front Axe Kick (j=0)
  const pivotRearX = a0.hip[0] + d * (step2 - 3);
  if (f >= 40 && f <= 69) {
    placeLeg(a, a0, 1, [pivotRearX, 140.4], 0, true, 18);
    const skyPt = [a.hip[0] + d * 18, Math.max(12, a.head[1] - 32)];
    const crownPt = clean
      ? [b.head[0] + d * 1.5, b.head[1] - 5.0]
      : guard ? [b.fists[0][0] - d * 2, b.head[1] - 6] : [a.head[0] + d * 34, a.head[1] - 4];
    const cleavePt = clean ? [b.head[0] + d * 2.0, Math.min(124, b.chin[1] + 16)] : [crownPt[0], crownPt[1] + 18];
    const homeFoot = [af0 + d * step2, 139.0];

    let footPt;
    if (f < 51) {
      footPt = mix(homeFoot, skyPt, coilEase(phase(f, 40, 50)));
    } else if (f <= 54) {
      footPt = mix(skyPt, crownPt, whipEase(phase(f, 51, 54)));
    } else if (f <= 60) {
      // Mandatory Axe Kick downward vertical penetration cleave (NO upward bounce during hitstop!)
      footPt = mix(crownPt, cleavePt, whipEase(phase(f, 54, 59)));
    } else {
      // Keep foot visibly airborne on arc until crisp grounded plant at F69 (ZERO flat-floor slide!)
      const retT = ease(phase(f, 60, 69));
      const basePt = mix(cleavePt, [af0 + d * step2, 140.2], retT);
      footPt = [basePt[0], basePt[1] - 7.5 * Math.sin(Math.PI * retT)];
    }
    const ext = f < 51 ? phase(f, 40, 50) * 0.85 : f <= 60 ? 1.0 : 1 - ease(phase(f, 60, 69));
    setKickLeg(a, a0, 0, footPt, 14, true, 1.12, ext * 0.92);
    // Dorsiflexed heel for authentic Axe Kick ROM (-12° ∈ [-15°, +18°]!)
    setAthleticFootY(a, 0, a.knees[0], a.feet[0], -12);
    if (clean && (f === 54 || f === 55)) {
      a.partScales = { 'knees/0': f === 54 ? 1.18 : 1.08, 'feet/0': f === 54 ? 1.28 : 1.13 };
    }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 15, af0 + d * step1, 4.2], [32, 39, af0 + d * step2, 4.2], [72, 83, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 18, af1 + d * (step1 - 4), 4.2], [32, 39, pivotRearX, 4.2], [74, 85, af1, 4.2]], f, R));
  }

  // Arms: Ogre open low guard -> F24 sudden gut straight -> Axe balance arms (continuous 0-jump handoff!)
  const { g0W, g0P, g1W, g1P } = ogreGuardArms(a, d, plus);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const bodyY = Math.max(a.shoulders[0][1] + 5.0, clean ? b.hip[1] - 11.0 : a.shoulders[0][1] + 9.0);
  const bodyT = clean ? [b.hip[0] + d * 1.0, bodyY] : guard ? [b.fists[0][0] - d * 2, bodyY] : [a.hip[0] + d * 32, bodyY];

  if (f >= 16 && f <= 35) {
    applySigPunch(a, a0, 0, mix(g0F, bodyT, p1), plus(a.shoulders[0], -d * 6, 15), {
      stretch: clean && f === 24 ? 0.16 : 0, gloveLen: clean && f === 24 ? 1.38 : 1, drive: p1, sakuga: clean && f === 24,
    }, R);
    // Retract non-striking lead hand back toward hip/guard during gut punch so hands never clump together!
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 5, 2), p1), g1P, R);
  } else if (f >= 38 && f <= 69) {
    const balW = axeActive * (1 - ease(phase(f, 62, 69)));
    // Keep rear counterbalance arm visibly extended down-back (ZERO foreshortened stub!)
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 13, 14), balW), plus(a.shoulders[0], -d * 8, 12), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 10, 10), balW), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.65];
  }

  if (f >= 21 && f <= 62) {
    a.expression = 'fierce';
    if ((f >= 23 && f <= 26) || (f >= 52 && f <= 58)) a.roar = 1;
  }
  if (f >= 82) {
    a = blendToIdle(a, aIdle, phase(f, 82, 95));
    b = blendToIdle(b, bIdle, phase(f, 82, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'axe' ? a.feet[0].slice() : a.fists[0].slice();
  const trail = beat.kind === 'axe' && f >= 49 && f <= 59
    ? [plus(a.head, d * 18, -28), plus(a.head, d * 24, -6), point]
    : beat.kind === 'body' && f >= 20 && f <= 27 ? [plus(a.shoulders[0], d * 8, 8), point] : [];
  const impactFrame = clean && (f === 54 || f === 55)
    ? { phase: f - 54, ink: '#180408', accent: f === 54 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.42 } : null;
  const defenderFlash = clean ? (f === 24 ? 0.65 : f === 25 ? 0.28 : f === 54 ? 0.90 : f === 55 ? 0.44 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 25 && f <= 26) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 24 || f === 54) ? (f === 54 ? { sx: 1.14, sy: 0.86 } : { sx: 0.88, sy: 1.12 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// Y2. YUJIRO ②: sig-yujiro-benda-whip (98F · hook@26, body@48, upper@66)
//     Open-Palm Liquid Benda Whip Slap -> Short-Inch Fa Jin Body -> 90° Jaw-Shatter Uppercut!
// ═════════════════════════════════════════════════════════════════════════════
function sigYujiroBendaWhip(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geomU = solveStrikeGeometry(a0, b0, 0, 4.0, 0.88, clean, guard, R, 8, 12);
  const step1 = Math.round(Math.max(32, baseGap - 43 * aLeg));
  const step2 = Math.round(Math.max(38, baseGap - 40 * aLeg));
  // Goldilocks pocket spacing: ~12px clear sky between heads at F60 coil + deep chin bury at F66 rising uppercut!
  const step3 = Math.round(Math.max(48, baseGap - 30 * aLeg));

  const h1 = clean ? (f < 26 ? 0 : f === 26 ? 0.65 : f <= 38 ? 1.0 : pulse(f, 25, 38, 47)) : 0;
  const h2 = clean ? (f < 48 ? 0 : f === 48 ? 0.82 : f <= 56 ? 1.0 : pulse(f, 47, 56, 65)) : 0;
  const h3 = clean ? (f < 66 ? 0 : f === 66 ? 0.58 : f <= 72 ? 1.0 : pulse(f, 65, 72, 86)) : 0;
  const bEv = evade ? phase(f, 34, 43) * (1 - phase(f, 74, 86)) : 0;
  const bGp = guard ? (pulse(f, 26, 29, 36) * 0.55 + pulse(f, 48, 52, 59) * 0.70 + pulse(f, 66, 71, 80)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 27, 34)) + 6 * whipEase(phase(f, 49, 56)) + 22 * whipEase(phase(f, 67, 78))) * (1 - ease(phase(f, 80, 90)))
    : evade ? 28 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean
    ? (3.5 * h1 + 11.5 * h2 - 3.0 * h3 + 4.5 * pulse(f, 68, 74, 83) + settleSpring(f, 78, 1.8)) * bLeg
    : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (-22 * h1 + 30 * h2 - 24 * h3) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-26 * h1 + 16 * h2 - 24 * h3) : 0 });
  if (clean && Math.max(h1, h3) > 0.35) snapHead(b, 2.4 * Math.max(h1 * 0.6, h3), -1.3 * Math.max(h1, h3));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[27, 34, bf0 + d * 6, 3.8], [49, 56, bf0 + d * 12, 3.8], [67, 78, bf0 + d * 32, 4.0], [80, 90, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[29, 36, bf1 + d * 6, 3.8], [51, 58, bf1 + d * 12, 3.8], [69, 80, bf1 + d * 32, 4.0], [82, 92, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 28, 4.0], [74, 85, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 28, 4.0], [76, 87, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 33, bf0 + d * 4, 3.8], [48, 55, bf0 + d * 7, 3.8], [66, 74, bf0 + d * 10, 3.8], [78, 88, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 35, bf1 + d * 4, 3.8], [50, 57, bf1 + d * 7, 3.8], [68, 76, bf1 + d * 10, 3.8], [80, 90, bf1, 3.8]], f, R));
  }

  if (guard && f >= 18 && f <= 80) {
    const gw = pulse(f, 18, 28, 80);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 26 && f <= 86) {
    const outT = ease(phase(f, 77, 86));
    if (f >= 48 && f < 66) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.hip, -d * 8, -9), plus(b.shoulders[0], d * 6, 15),
        plus(b.hip, -d * 5, -8), plus(b.shoulders[1], d * 8, 15),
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

  // Attacker (Yujiro): Loose Open-Hand Benda Whip (F26) -> Fa Jin Body (F48) -> Clean Open-Space 90° Rising Uppercut (F66)!
  const bCoil = coilEase(phase(f, 10, 21)) * (1 - phase(f, 22, 26));
  const p1 = whipEase(phase(f, 22, 26)) * (1 - ease(phase(f, 30, 37)));
  const p2 = whipEase(phase(f, 43, 48)) * (1 - ease(phase(f, 51, 55)));
  const uCoil = ease(phase(f, 53, 61)) * (1 - phase(f, 62, 66));
  const p3 = whipEase(phase(f, 62, 66)) * (1 - ease(phase(f, 72, 80)));
  const ret = ease(phase(f, 75, 85));

  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 18))
    + (step2 - step1) * whipEase(phase(f, 35, 44))
    + (step3 - step2) * whipEase(phase(f, 50, 57))
  ) * (1 - ret);
  // Keep hips grounded (+0.5px at uppercut launch) so lead foot stays 100% flat-planted (ZERO ballerina tiptoe!)
  const aY = a0.hip[1] + (3.0 * bCoil + 2.5 * p1 + 7.5 * p2 + 11.0 * uCoil + 0.5 * p3) * aLeg;
  const aLean = -10 * bCoil + 14 * p1 + 16 * p2 + 11 * uCoil + 3 * p3;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.34 });
  if (f >= 14 && f <= 34) a.hipYaw = 0.36 * bCoil - 0.42 * p1;
  if (f >= 42 && f <= 54) a.hipYaw = 0.32 * p2;
  if (f >= 53 && f <= 74) a.hipYaw = 0.24 * uCoil - 0.44 * p3;

  // Staggered non-overlapping flat-sole footwork: ONE foot always 100% grounded (ZERO bunny-hop / ZERO ballerina toe at P4, P6, P7!)
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[3, 13, af0 + d * step1, 3.8], [32, 38, af0 + d * step2, 3.8], [49, 54, af0 + d * step3, 3.8], [74, 80, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (step1 - 4), 3.8], [39, 45, af1 + d * (step2 - 4), 3.8], [54, 59, af1 + d * (step3 - 4), 3.8], [80, 86, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = ogreGuardArms(a, d, plus);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const bendaCoilPt = [a.shoulders[0][0] - d * 18, a.shoulders[0][1] + 10];
  const bendaY = Math.max(a.shoulders[0][1] - 2.0, clean ? b.chin[1] - 2.0 : a.head[1] + 4.0);
  const bendaT = clean ? [b.head[0] + d * 6.0, bendaY] : guard ? [b.fists[0][0] - d * 2, bendaY] : [a.head[0] + d * 30, bendaY];

  const bodyY = Math.max(a.shoulders[1][1] + 5.0, clean ? b.hip[1] - 10.5 : a.shoulders[1][1] + 8.5);
  const bodyT = clean ? [b.hip[0] - d * 1.5, bodyY] : guard ? [b.fists[0][0] - d * 2, bodyY] : [a.hip[0] + d * 32, bodyY];

  // Low pocket dip -> steep upward rising uppercut (clearly rising from low waist coil to under Dummy's chin!)
  const uCoilPt = [a.hip[0] + d * 11, a.hip[1] + 9];
  const upperY = Math.max(a.shoulders[0][1] - 24.0, clean ? b.chin[1] - 9.0 : a.head[1] - 10.0);
  const upperT = clean ? [b.head[0] - d * 0.5, upperY] : guard ? [b.fists[0][0] - d * 2, b.chin[1] + 1] : [a.head[0] + d * 20, a.head[1] - 8];

  if (f >= 10 && f <= 37) {
    // Open-Palm Liquid Benda Whip Slap (handGrip[0] = 0.96, drive = 0 -> unmistakably an open whipping palm!)
    const wPt = f < 22 ? mix(g0F, bendaCoilPt, bCoil) : f > 30 ? mix(g0F, bendaT, p1) : mix(bendaCoilPt, bendaT, p1);
    applySigPunch(a, a0, 0, wPt, plus(a.shoulders[0], -d * 8, 15), {
      stretch: clean && (f === 26 || f === 27) ? (f === 26 ? 0.16 : 0.08) : 0,
      gloveLen: clean && (f === 26 || f === 27) ? (f === 26 ? 1.40 : 1.18) : 1,
      drive: 0, sakuga: clean && (f === 26 || f === 27),
    }, R);
    a.handGrip = [0.96, 0.30];
    // Tuck non-striking lead hand cleanly back at chest/cheek guard during Benda whip!
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 2), p1), g1P, R);
  } else if (f >= 38 && f <= 55) {
    // Smoothly begin lowering j=0 into uCoil during F53..55 so zero jump into F56!
    const earlyDip = ease(phase(f, 53, 61));
    if (earlyDip > 0.01) {
      applySigPunch(a, a0, 0, mix(g0F, uCoilPt, earlyDip), plus(a.shoulders[0], -d * 5, 16), { stretch: 0, gloveLen: 1, drive: 0, sakuga: false }, R);
    } else {
      setArmAnatomical(a, a0, 0, g0W, g0P, R);
    }
    applySigPunch(a, a0, 1, mix(g1F, bodyT, p2), plus(a.shoulders[1], -d * 6, 16), {
      stretch: clean && f === 48 ? 0.14 : 0, gloveLen: clean && f === 48 ? 1.34 : 1, drive: 0, sakuga: clean && f === 48,
    }, R);
    a.handGrip = [0.10, 0.90]; // Open Fa Jin palm strike!
  } else if (f >= 56 && f <= 80) {
    // True steep rising L-Uppercut (elbow anchored far LOW-FORWARD -> unmistakable upward arc from P6 coil to P7 chin!)
    const uPt = f < 62 ? mix(g0F, uCoilPt, uCoil) : f > 72 ? mix(g0F, upperT, p3) : mix(uCoilPt, upperT, p3);
    const poleBlend = phase(f, 58, 63) * (1 - phase(f, 72, 79));
    const uPole = mix(plus(a.shoulders[0], -d * 4, 16), plus(a.shoulders[0], d * 16, 28), poleBlend);
    applySigPunch(a, a0, 0, uPt, uPole, {
      stretch: clean && (f === 66 || f === 67) ? (f === 66 ? 0.14 : 0.07) : 0,
      gloveLen: clean && (f === 66 || f === 67) ? (f === 66 ? 1.40 : 1.20) : 1,
      gloveWid: clean && (f === 66 || f === 67) ? (f === 66 ? 1.26 : 1.12) : 1,
      drive: p3, sakuga: clean && (f === 66 || f === 67),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], -d * 2, 8), p3), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.65];
  }

  // Continuous fierce Ogre intensity across the entire 3-hit combo (NO mid-combo calm smile reset at P4!)
  if (f >= 22 && f <= 74) {
    a.expression = 'fierce';
    if ((f >= 25 && f <= 28) || (f >= 47 && f <= 50) || (f >= 64 && f <= 70)) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 84) {
    a = blendToIdle(a, aIdle, phase(f, 84, 97));
    b = blendToIdle(b, bIdle, phase(f, 84, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'upper' && f >= 62 && f <= 70
    ? [uCoilPt, plus(a.hip, d * 18, -2), point]
    : beat.kind === 'hook' && f >= 22 && f <= 30 ? [bendaCoilPt, plus(a.shoulders[0], d * 10, 4), point] : [];
  let impactFrame = null;
  if (clean && (f === 26 || f === 27)) impactFrame = { phase: f - 26, ink: '#180408', accent: f === 26 ? '#fb923c' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.12 };
  if (clean && (f === 66 || f === 67)) impactFrame = { phase: f - 66, ink: '#180408', accent: f === 66 ? '#ef4444' : '#ffffff', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.44 };
  const defenderFlash = clean ? (
    f === 26 ? 0.72 : f === 27 ? 0.34 :
    f === 48 ? 0.68 : f === 49 ? 0.30 :
    f === 66 ? 0.90 : f === 67 ? 0.44 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 27 && f <= 28) || (f >= 49 && f <= 50) || (f >= 67 && f <= 71)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 26 || f === 48 || f === 66) ? (f === 66 ? { sx: 0.86, sy: 1.14 } : { sx: 0.89, sy: 1.11 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// Y3. YUJIRO ③: sig-yujiro-05sec-blitz (94F · feint@14, slip@29, hook@44, straight@60)
//     0.5-Second Unconscious Gap — No-Guard Bait -> Deep Cold-Smirk Slip -> Check Hook -> Sonic Cross!
// ═════════════════════════════════════════════════════════════════════════════
function sigYujiro05SecBlitz(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 80, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geomC = solveStrikeGeometry(a0, b0, 0, 4.5, 0.88, clean, guard, R, 8, 12);
  const step1 = Math.round(Math.max(12, baseGap - 66 * aLeg));
  const step2 = Math.round(Math.max(28, baseGap - 52 * aLeg + Math.max(0, geomC.aStepClose * 0.15)));

  // Opponent bites on Yujiro's hands-down taunt and stays visibly overextended through F42 (ZERO neutral reset at F38!)
  const bJab = whipEase(phase(f, 20, 28)) * (1 - ease(phase(f, 35, 43)));
  const h1 = clean ? (f < 44 ? 0 : f === 44 ? 0.48 : f <= 50 ? 1.0 : pulse(f, 43, 50, 58)) : 0;
  const h2 = clean ? (f < 60 ? 0 : f === 60 ? 0.50 : f <= 66 ? 1.0 : pulse(f, 59, 66, 82)) : 0;
  const bEv = evade ? phase(f, 36, 44) * (1 - phase(f, 70, 82)) : 0;
  const bGp = guard ? (pulse(f, 44, 48, 54) * 0.65 + pulse(f, 60, 65, 76)) : 0;

  const bStepIn = -4 * whipEase(phase(f, 18, 27)) * (1 - ease(phase(f, 38, 44)));
  const bX = b0.hip[0] + d * (
    bStepIn + (clean
      ? (8 * whipEase(phase(f, 45, 52)) + 24 * whipEase(phase(f, 61, 73))) * (1 - ease(phase(f, 75, 86)))
      : evade ? 26 * bEv : 8 * bGp)
  );
  const bY = b0.hip[1] + (4.0 * bJab + (clean ? (4.5 * h1 + 6.0 * pulse(f, 62, 69, 80) + settleSpring(f, 73, 1.8)) : guard ? 3.5 * bGp : 0)) * bLeg;
  const bLean = 14 * bJab + (clean ? (-18 * h1 - 26 * h2) : evade ? -14 * bEv : -6 * bGp);
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-22 * h1 - 26 * h2) : 0 });
  if (clean && Math.max(h1, h2) > 0.35) snapHead(b, 2.4 * Math.max(h1 * 0.6, h2), -1.2 * Math.max(h1, h2));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 3.8], [45, 52, bf0 + d * 8, 3.8], [61, 73, bf0 + d * 30, 4.0], [75, 86, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 3.8], [47, 54, bf1 + d * 8, 3.8], [63, 75, bf1 + d * 30, 4.0], [77, 88, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 3.8], [36, 44, bf0 + d * 24, 4.0], [70, 81, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 3.8], [38, 46, bf1 + d * 24, 4.0], [72, 83, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[18, 27, bf0 - d * 4, 3.8], [44, 51, bf0 + d * 4, 3.8], [60, 68, bf0 + d * 8, 3.8], [74, 84, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[20, 29, bf1 - d * 3, 3.8], [46, 53, bf1 + d * 4, 3.8], [62, 70, bf1 + d * 8, 3.8], [76, 86, bf1, 3.8]], f, R));
  }

  // Attacker (Yujiro): Hands-Down Bait (F8..20) -> Deep Slip (F22..35) -> Rising Mid-Coil (F33..40) -> Chin Check Hook (F44) -> Sonic Cross (F60)!
  const feintW = pulse(f, 8, 14, 21);
  const slipW = whipEase(phase(f, 22, 29)) * (1 - ease(phase(f, 33, 40)));
  const hCoil = coilEase(phase(f, 33, 39)) * (1 - phase(f, 40, 44));
  const p1 = whipEase(phase(f, 40, 44)) * (1 - ease(phase(f, 47, 52)));
  const cCoil = coilEase(phase(f, 50, 56)) * (1 - phase(f, 57, 60));
  const p2 = whipEase(phase(f, 57, 60)) * (1 - ease(phase(f, 66, 75)));
  const ret = ease(phase(f, 71, 82));

  // Clean athletic boxing slip (+15.5px bent-knee crouch, ZERO crumpled rear leg!) -> smooth coiled rise -> crisp bent-elbow chin check hook -> sonic cross!
  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 15))
    + (step2 - step1) * whipEase(phase(f, 16, 25))
    + 16 * whipEase(phase(f, 48, 57))
  ) * (1 - ret);
  const aY = a0.hip[1] + (2.5 * feintW + 15.5 * slipW + 7.0 * hCoil + 1.5 * p1 + 5.0 * cCoil + 1.5 * p2) * aLeg;
  const aLean = -4 * feintW + 21 * slipW + 12 * hCoil + 10 * p1 - 10 * cCoil + 18 * p2;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: slipW > 0.2 ? -10 * slipW : -aLean * 0.34 });
  if (f >= 23 && f <= 40) a.hipYaw = -0.24 * slipW - 0.32 * hCoil;
  if (f >= 40 && f <= 50) a.hipYaw = 0.34 * p1;
  if (f >= 53 && f <= 68) a.hipYaw = 0.30 * cCoil - 0.48 * p2;

  // Staggered non-overlapping flat-sole footwork: ONE foot always 100% flat-grounded (ZERO crumpled rear foot on P3, ZERO double-lift on P6!)
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[3, 10, af0 + d * step1, 3.8], [16, 21, af0 + d * step2, 3.8], [48, 53, af0 + d * (step2 + 15), 3.8], [71, 77, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[10, 16, af1 + d * (step1 - 4), 3.8], [21, 26, af1 + d * (step2 - 4), 3.8], [53, 58, af1 + d * (step2 + 10), 3.8], [77, 83, af1, 3.8]], f, R), R);

  // Defender Arms: Authentic horizontal straight jab sailing cleanly OVER Yujiro's ducked head (visible across BOTH P3 & P4!)
  if (bJab > 0.04) {
    idleDefGuard(b, b0, R);
    const horizJabY = Math.min(b.head[1] - 4.0, a.head[1] - 13.0);
    const jabT = [a.head[0] - d * 10, horizJabY];
    const gStart = exactGuardFist(b, b0, 0, plus(b.shoulders[0], -d * 10, 5), plus(b.shoulders[0], d * 4, 15), R);
    applySigPunch(b, b0, 0, mix(gStart, jabT, bJab), plus(b.shoulders[0], d * 6, 12), {
      stretch: 0.10 * bJab, gloveLen: 1 + 0.14 * bJab, drive: bJab, sakuga: false,
    }, R);
    b.expression = bJab > 0.4 ? 'fierce' : 0;
  } else if (guard && f >= 39 && f <= 76) {
    const gw = pulse(f, 39, 46, 76);
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12),
      plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13),
      1 - gw, R
    );
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 44 && f <= 82) {
    const outT = ease(phase(f, 73, 82));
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

  // Attacker Arms: No-Guard Provocation -> Check Hook (j=1) -> Supersonic Foreground Straight Cross (j=0)!
  const { g0W, g0P, g1W, g1P } = ogreGuardArms(a, d, plus);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const hookCoilPt = plus(a.shoulders[1], -d * 8, 12);
  // Crisp compact bent-elbow chin check hook (NO straight-rod overextension past Dummy's skull!)
  const hookY = Math.max(a.shoulders[1][1] - 10.0, clean ? b.head[1] + 2.5 : a.head[1] + 2.0);
  const hookT = clean ? [b.head[0] - d * 2.5, hookY] : guard ? [b.fists[0][0] - d * 2, hookY] : [a.head[0] + d * 26, hookY];

  const crossCoilPt = plus(a.shoulders[0], -d * 8, 6);
  const crossY = Math.max(a.shoulders[0][1] - 3.0, a.head[1] + 2.0, clean ? b.chin[1] - 2.5 : a.head[1] + 4.0);
  const crossT = clean ? [b.head[0] + d * 3.0, crossY] : guard ? [b.fists[0][0] - d * 2, crossY] : [a.head[0] + d * 32, crossY];

  if (f >= 8 && f <= 21) {
    // Yujiro drops BOTH arms confidently low beside his hips (unmistakable no-guard Ogre bait!)
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 6, 16), feintW), g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 12, 15), feintW), g1P, R);
    a.handGrip = [0.70, 0.80];
  } else if (f >= 32 && f <= 51) {
    // Seamless slip -> coiled low hook load (F32..39) -> crisp bent-elbow chin check hook (F40..44)!
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], d * 4, 12), hCoil), g0P, R);
    const hPt = f < 40 ? mix(g1F, hookCoilPt, hCoil) : f > 47 ? mix(g1F, hookT, p1) : mix(hookCoilPt, hookT, p1);
    applySigPunch(a, a0, 1, hPt, plus(a.shoulders[1], d * 4, 15), {
      stretch: 0, gloveLen: clean && f === 44 ? 1.24 : 1, drive: p1, sakuga: clean && f === 44,
    }, R);
  } else if (f >= 50 && f <= 76) {
    const cPt = f < 57 ? mix(g0F, crossCoilPt, cCoil) : f > 66 ? mix(g0F, crossT, p2) : mix(crossCoilPt, crossT, p2);
    applySigPunch(a, a0, 0, cPt, plus(a.shoulders[0], -d * 7, 14), {
      stretch: clean && (f === 60 || f === 61) ? (f === 60 ? 0.22 : 0.10) : 0,
      gloveLen: clean && (f === 60 || f === 61) ? (f === 60 ? 1.50 : 1.24) : 1,
      gloveWid: clean && (f === 60 || f === 61) ? (f === 60 ? 1.32 : 1.14) : 1,
      drive: p2, sakuga: clean && (f === 60 || f === 61),
    }, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], -d * 2, 7), p2), g1P, R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.65];
  }

  // Cold arrogant smirk during bait & deep slip -> predator glare rising straight into check hook -> Ogre roar on Sonic Cross!
  if (f >= 34 && f <= 68) {
    a.expression = 'fierce';
    if (f >= 43 && f <= 46 || f >= 58 && f <= 64) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 80) {
    a = blendToIdle(a, aIdle, phase(f, 80, 93));
    b = blendToIdle(b, bIdle, phase(f, 80, 93));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice();
  const trail = beat.kind === 'straight' && f >= 57 && f <= 64
    ? [crossCoilPt, plus(a.head, d * 14, 4), point]
    : beat.kind === 'hook' && f >= 41 && f <= 47 ? [plus(a.shoulders[1], d * 6, 4), point] : [];
  const impactFrame = clean && (f === 60 || f === 61)
    ? { phase: f - 60, ink: '#180408', accent: f === 60 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.05 } : null;
  const defenderFlash = clean ? (f === 44 ? 0.68 : f === 45 ? 0.30 : f === 60 ? 0.90 : f === 61 ? 0.44 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 45 && f <= 46) || (f >= 61 && f <= 65)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 44 || f === 60) ? { sx: 0.87, sy: 1.13 } : null;
  const layers = [[1, 63], [0, 63]];
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers };
}

// ═════════════════════════════════════════════════════════════════════════════
// Y4. YUJIRO ④: sig-yujiro-demon-backspin (96F · elbow@38 h4, straight@54 h5)
//     Canonical 360° Demon-Back Synchronized Backspin (`canonicalSpinElbow` -> Demon Back 100% Exposed!)
//     chained nonstop into Ogre Straight Cross!
// ═════════════════════════════════════════════════════════════════════════════
function sigYujiroDemonBackspin(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const stepIn = Math.round(Math.max(22, (b0.hip[0] - a0.hip[0]) * d - 68) * Math.min(1.06, aLeg));

  const bRush = phase(f, 5, 22) * (1 - phase(f, 38, 43));
  const bClose = phase(f, 35, 38) * (1 - phase(f, 39, 44));
  // Immediate defender snap-back ON F38 impact peak (ZERO 1-frame reaction lag!)
  const elHit = clean ? (f < 38 ? 0 : f === 38 ? 0.78 : f <= 44 ? 1.0 : pulse(f, 37, 44, 56)) : 0;
  const crHit = clean ? (f < 54 ? 0 : f === 54 ? 0.58 : f <= 60 ? 1.0 : pulse(f, 53, 60, 76)) : 0;
  const bEv = evade ? phase(f, 26, 35) * (1 - phase(f, 64, 78)) : 0;
  const bGp = guard ? (pulse(f, 37, 42, 48) + pulse(f, 53, 58, 68)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (-4 * bRush - 11 * bClose + 5 * elHit + 10 * whipEase(phase(f, 39, 48)) + 26 * whipEase(phase(f, 55, 66))) * (1 - ease(phase(f, 72, 84)))
    : evade ? 28 * bEv : -3 * bRush - 7 * bClose + 8 * bGp);
  const bY = b0.hip[1] + (clean ? (3 * bRush + 4 * elHit + 6 * crHit + settleSpring(f, 66, 2.0)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (10 * bRush - 22 * elHit - 28 * crHit) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-26 * elHit - 28 * crHit) : 0 });
  if (clean && Math.max(elHit, crHit) > 0.35) snapHead(b, 3.0 * Math.max(elHit, crHit), -1.5 * Math.max(elHit, crHit));

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[5, 18, bf0 - d * 4, 3.8], [34, 38, bf0 - d * 14, 3.8], [40, 48, bf0 + d * 11, 3.8], [56, 66, bf0 + d * 36, 4.0], [72, 83, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[8, 21, bf1 - d * 3, 3.8], [35, 38, bf1 - d * 11, 3.8], [42, 50, bf1 + d * 11, 3.8], [58, 68, bf1 + d * 36, 4.0], [74, 85, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 28, 4.0], [64, 76, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 28, 4.0], [67, 79, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 38, bf0 - d * 9, 3.8], [39, 46, bf0 + d * 7, 3.8], [54, 62, bf0 + d * 12, 3.8], [68, 80, bf0, 3.8]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[35, 38, bf1 - d * 7, 3.8], [41, 48, bf1 + d * 7, 3.8], [56, 64, bf1 + d * 12, 3.8], [70, 82, bf1, 3.8]], f, R));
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
    // 100% canonical 360° spin back-elbow: exposes HANMA DEMON BACK cleanly on F28..F36!
    a = canonicalSpinElbow(a0, f, {
      startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 10, hold: 4, endF: 48,
      target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
    });
    // Keep FX OFF spinning-elbow arm crisp and anatomical (cap bloated forearm/glove inflation on bare-hand Yujiro!)
    if (a.elbowAccent && a.elbowAccent.amount > 0.55) a.elbowAccent = { ...a.elbowAccent, amount: 0.55 };
    if (a.impactGlove) a.impactGlove = { ...a.impactGlove, length: Math.min(1.12, a.impactGlove.length || 1), width: Math.min(1.08, a.impactGlove.width || 1) };
    if (a.partScales) {
      a.partScales = { ...a.partScales };
      for (const k of Object.keys(a.partScales)) a.partScales[k] = Math.min(1.12, a.partScales[k]);
    }
    if (f >= 24 && f <= 40) stabilizeSpinFeet(a);
  } else {
    // Lock step2 strictly to STATIC initial b0.hip[0] AND finish rear foot step by F52 BEFORE F54 cross peak (100% flat-planted, ZERO ballerina toe!)
    const step2 = Math.max(stepIn + 14, Math.round((b0.hip[0] - a0.hip[0]) * d - 34));
    const adv2 = whipEase(phase(f, 45, 52)) * (1 - ease(phase(f, 65, 80)));
    const crCoil = coilEase(phase(f, 45, 50)) * (1 - phase(f, 51, 54));
    const crSnap = f < 51 ? 0 : f === 51 ? 0.40 : f === 52 ? 0.78 : f === 53 ? 0.94 : f <= 59 ? 1.0 : 1 - ease(phase(f, 59, 70));
    const ret = ease(phase(f, 68, 82));

    const aX = a0.hip[0] + d * (stepIn + (step2 - stepIn) * adv2) * (1 - ret);
    const aY = a0.hip[1] + (3.2 * crCoil + 2.0 * crSnap) * aLeg;
    const aLean = -8 * crCoil + 16 * crSnap;
    a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.35 });
    if (f <= 64) a.hipYaw = 0.25 * crCoil - 0.44 * crSnap;

    // Staggered non-overlapping flat-sole footwork -> ZERO double-lift at P6 (F48) & BOTH feet 100% flat at P7 (F54)!
    applyFlatStepLeg(a, a0, 0, dashFoot(af0 + d * stepIn, [[45, 48, af0 + d * (step2 + 2), 3.8], [68, 74, af0, 3.8]], f, R), R);
    applyFlatStepLeg(a, a0, 1, dashFoot(af1 + d * (stepIn - 4), [[48, 52, af1 + d * (step2 - 4), 3.8], [74, 80, af1, 3.8]], f, R), R);

    const { g0W, g0P, g1W, g1P } = ogreGuardArms(a, d, plus);
    const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
    const cCoilPt = plus(a.shoulders[0], -d * 5, 6);
    const crossY = Math.max(a.shoulders[0][1] - 3.0, a.head[1] + 2.0, clean ? b.chin[1] - 2.5 : a.head[1] + 4.0);
    const crossT = clean ? [b.head[0] + d * 2.5, crossY] : guard ? [b.fists[0][0] - d * 2, crossY] : [a.head[0] + d * 32, crossY];

    if (f <= 70) {
      const pt = f < 51 ? mix(g0F, cCoilPt, crCoil) : f > 59 ? mix(g0F, crossT, crSnap) : mix(cCoilPt, crossT, crSnap);
      applySigPunch(a, a0, 0, pt, plus(a.shoulders[0], -d * 7, 14), {
        stretch: clean && (f === 54 || f === 55) ? (f === 54 ? 0.22 : 0.10) : 0,
        gloveLen: clean && (f === 54 || f === 55) ? (f === 54 ? 1.50 : 1.24) : 1,
        gloveWid: clean && (f === 54 || f === 55) ? (f === 54 ? 1.32 : 1.14) : 1,
        drive: crSnap, sakuga: clean && (f === 54 || f === 55),
      }, R);
      setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], -d * 2, 7), crSnap), g1P, R);
    } else {
      setArmAnatomical(a, a0, 0, g0W, g0P, R);
      setArmAnatomical(a, a0, 1, g1W, g1P, R);
    }
  }

  if (f >= 36 && f <= 62) {
    a.expression = 'fierce';
    if ((f >= 37 && f <= 41) || (f >= 53 && f <= 57)) a.roar = 1;
  }
  if (f >= 80) {
    a = blendToIdle(a, aIdle, phase(f, 80, 94));
    b = blendToIdle(b, bIdle, phase(f, 80, 94));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  // Preserve canonicalSpinElbow's authentic folded back-elbow weapon orientation during F28..46, enforce elbows everywhere else!
  enforcePairElbows(a, a0, b, b0, R, f >= 28 && f <= 46);

  const isEl = beat.kind === 'elbow';
  const point = isEl ? a.elbows[1].slice() : a.fists[0].slice();
  const trail = isEl && f >= 34 && f <= 41 ? [plus(a.shoulders[1], -d * 14, -3), plus(a.head, d * 6, -4), point]
    : !isEl && f >= 51 && f <= 57 ? [plus(a.shoulders[0], d * 6, 4), plus(a.head, d * 16, 5), point] : [];
  let impactFrame = null;
  if (clean && (f === 38 || f === 39)) impactFrame = { phase: f - 38, ink: '#180408', accent: f === 38 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  if (clean && (f === 54 || f === 55)) impactFrame = { phase: f - 54, ink: '#180408', accent: f === 54 ? '#f43f5e' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 };
  const defenderFlash = clean ? (
    f === 38 ? 0.80 : f === 39 ? 0.36 :
    f === 54 ? 0.90 : f === 55 ? 0.44 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 39 && f <= 42) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 38 || f === 54) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// Y5. YUJIRO ⑤: sig-yujiro-tiger-slayer (98F · elbow@26, hook@54)
//     Tiger-Slayer 12-to-6 Open-Blade Overhead Chop -> Wide Back-Coil Predator Straight-Through Haymaker!
// ═════════════════════════════════════════════════════════════════════════════
function sigYujiroTigerSlayer(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const geom2 = solveStrikeGeometry(a0, b0, 0, 4.5, 0.90, clean, guard, R, 10, 16);
  const step1 = Math.round(Math.max(26, baseGap - 50 * aLeg));
  const step2 = Math.round(Math.max(36, baseGap - 42 * aLeg + Math.max(0, geom2.aStepClose * 0.15)));

  const h1 = clean ? (f < 26 ? 0 : f === 26 ? 0.55 : f <= 34 ? 1.0 : pulse(f, 25, 34, 52)) : 0;
  const h2 = clean ? (f < 54 ? 0 : f === 54 ? 0.50 : f <= 60 ? 1.0 : pulse(f, 53, 60, 79)) : 0;
  const bEv = evade ? phase(f, 38, 46) * (1 - phase(f, 72, 84)) : 0;
  const bGp = guard ? (pulse(f, 26, 30, 38) * 0.7 + pulse(f, 54, 59, 72)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 27, 34)) + 24 * whipEase(phase(f, 55, 67))) * (1 - ease(phase(f, 73, 85)))
    : evade ? 26 * bEv : 8 * bGp);
  const bY = b0.hip[1] + (clean ? (12.0 * h1 + 4.5 * pulse(f, 56, 63, 76) + settleSpring(f, 67, 1.8)) : guard ? 4.0 * bGp : 0) * bLeg;
  const bLean = clean ? (28 * h1 - 24 * h2) : evade ? -14 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (18 * h1 - 24 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, 2.4 * h2, -1.2 * h2);

  if (clean) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[27, 34, bf0 + d * 6, 3.8], [55, 67, bf0 + d * 28, 3.8], [73, 85, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[29, 36, bf1 + d * 6, 3.8], [57, 69, bf1 + d * 28, 3.8], [75, 87, bf1, 3.8]], f, R), R);
  } else if (evade) {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[38, 46, bf0 + d * 26, 3.8], [72, 83, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[40, 48, bf1 + d * 26, 3.8], [74, 85, bf1, 3.8]], f, R), R);
  } else {
    applyFlatStepLeg(b, b0, 0, dashFoot(bf0, [[26, 33, bf0 + d * 4, 3.8], [54, 62, bf0 + d * 9, 3.8], [71, 82, bf0, 3.8]], f, R), R);
    applyFlatStepLeg(b, b0, 1, dashFoot(bf1, [[28, 35, bf1 + d * 4, 3.8], [56, 64, bf1 + d * 9, 3.8], [73, 84, bf1, 3.8]], f, R), R);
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

  const chopUp = coilEase(phase(f, 8, 20)) * (1 - phase(f, 21, 26));
  const chopHit = whipEase(phase(f, 21, 26)) * (1 - ease(phase(f, 29, 34)));
  // Chain immediately from chop follow-through into haymaker coil (ZERO neutral idle reset at P4!)
  const hayCoil = coilEase(phase(f, 33, 47)) * (1 - phase(f, 48, 54));
  const hayHit = whipEase(phase(f, 48, 54)) * (1 - ease(phase(f, 61, 74)));
  const ret = ease(phase(f, 73, 85));

  // Sync hip advance [41, 51] DIRECTLY WITH lead foot [41, 46] -> clean bent-knee power lunge on P5 (ZERO locked 45° peg-leg / ballerina toe!)
  const aX = a0.hip[0] + d * (
    step1 * whipEase(phase(f, 3, 17))
    + (step2 - step1) * whipEase(phase(f, 41, 51))
    + 4 * hayHit
  ) * (1 - ret);
  const aY = a0.hip[1] + (-2.5 * chopUp + 7.5 * chopHit + 5.5 * hayCoil + 4.0 * hayHit) * aLeg;
  const aLean = -12 * chopUp + 18 * chopHit - 10 * hayCoil + 18 * hayHit;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.34 });
  if (f >= 14 && f <= 33) a.hipYaw = 0.24 * chopHit - 0.16 * chopUp;
  if (f >= 35 && f <= 66) a.hipYaw = 0.42 * hayCoil - 0.48 * hayHit;

  // Staggered non-overlapping flat-sole footwork synced with hip -> BOTH feet 100% flat-grounded with bent knee on P5 (F46) AND P6 (F54)!
  applyFlatStepLeg(a, a0, 0, dashFoot(af0, [[3, 14, af0 + d * step1, 3.8], [41, 46, af0 + d * (step2 + 1), 3.8], [73, 79, af0, 3.8]], f, R), R);
  applyFlatStepLeg(a, a0, 1, dashFoot(af1, [[6, 17, af1 + d * (step1 - 4), 3.8], [47, 52, af1 + d * (step2 - 5), 3.8], [79, 85, af1, 3.8]], f, R), R);

  const { g0W, g0P, g1W, g1P } = ogreGuardArms(a, d, plus);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);

  const chopSky = [a.head[0] + d * 4, a.head[1] - 24];
  const chopY = Math.max(a.shoulders[0][1] - 3, clean ? b.chin[1] + 2 : a.shoulders[0][1] + 2);
  const chopT = clean ? [b.head[0] + d * 1.5, chopY] : guard ? [b.fists[0][0] - d * 2, b.head[1] - 2] : [a.head[0] + d * 26, chopY];

  // Crisp cocked-high rear haymaker windup (shoulder level, NOT drooping!) + visible forward lead sighting arm!
  const hayCoilPt = [a.shoulders[0][0] - d * 17, a.shoulders[0][1] + 1];
  const hayY = Math.max(a.shoulders[0][1] - 4.0, a.head[1] + 2.0, clean ? b.chin[1] + 1.5 : a.shoulders[0][1] + 1.0);
  const hayT = clean ? [b.head[0] + d * 4.5, hayY] : guard ? [b.fists[0][0] - d * 2, hayY] : [a.head[0] + d * 30, hayY];

  if (f >= 8 && f <= 34) {
    const cPt = f < 21 ? mix(g0F, chopSky, chopUp) : f > 29 ? mix(g0F, chopT, chopHit) : mix(chopSky, chopT, chopHit);
    const chopPole = mix(g0P, plus(a.shoulders[0], -d * 8, 10), Math.max(chopUp, chopHit));
    applySigPunch(a, a0, 0, cPt, chopPole, {
      stretch: clean && f === 26 ? 0.14 : 0, gloveLen: clean && f === 26 ? 1.34 : 1, drive: 0, sakuga: clean && f === 26,
    }, R);
    a.handGrip = [0.92, 0.40]; // Open karate-blade knife hand chop!
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 6, 10), chopHit), g1P, R);
  } else if (f >= 35 && f <= 74) {
    const lPt = f < 48 ? mix(g0F, hayCoilPt, hayCoil) : f > 61 ? mix(g0F, hayT, hayHit) : mix(hayCoilPt, hayT, hayHit);
    const hayPole = mix(g0P, plus(a.shoulders[0], -d * 10, 11), Math.max(hayCoil, hayHit));
    applySigPunch(a, a0, 0, lPt, hayPole, {
      stretch: clean && (f === 54 || f === 55) ? (f === 54 ? 0.18 : 0.08) : 0,
      gloveLen: clean && (f === 54 || f === 55) ? (f === 54 ? 1.46 : 1.22) : 1,
      gloveWid: clean && (f === 54 || f === 55) ? (f === 54 ? 1.30 : 1.13) : 1,
      drive: hayHit, sakuga: clean && (f === 54 || f === 55),
    }, R);
    // Keep far sighting arm clearly extended forward in front of torso during haymaker coil (ZERO vanishing left arm!)
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 15, 6), hayCoil), mix(g1P, plus(a.shoulders[1], d * 5, 14), hayCoil), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.65];
  }

  if (f >= 18 && f <= 64) {
    a.expression = 'fierce';
    if ((f >= 24 && f <= 28) || (f >= 52 && f <= 58)) a.roar = 1;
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
  const trail = beat.kind === 'elbow' && f >= 21 && f <= 29
    ? [chopSky, plus(a.head, d * 18, -6), point]
    : beat.kind === 'hook' && f >= 49 && f <= 58
      ? [hayCoilPt, plus(a.shoulders[0], d * 10, 4), point] : [];
  const impactFrame = clean && (f === 54 || f === 55)
    ? { phase: f - 54, ink: '#180408', accent: f === 54 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 } : null;
  const defenderFlash = clean ? (f === 26 ? 0.72 : f === 27 ? 0.34 : f === 54 ? 0.90 : f === 55 ? 0.44 : 0) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 27 && f <= 29) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 26 || f === 54) ? (f === 26 ? { sx: 1.12, sy: 0.88 } : { sx: 0.86, sy: 1.14 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// Y6. YUJIRO ⑥: sig-yujiro-ogre-crusher (147F · shoot@25, lift@46, slam@73, pound@103)
//     Derived 100% DIRECTLY from canonical `skill-grapple.js` `fault-line` (`sampleGrapple`)!
//     Zero moonwalk (M1/M2=0), visible front waist-wrap, high chest hoist, crater slam, mount finisher!
// ═════════════════════════════════════════════════════════════════════════════
function sigYujiroOgreCrusher(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  // Guard (Sprawl) / Evade branches — explicit lifted footwork (0 moonwalk, d-signed!)
  if (!clean) {
    const sh = pulse(f, 6, 25, 52);
    const stepX = guard ? 26 : 32;
    let a = rigBody(a0, [a0.hip[0] + d * stepX * sh, a0.hip[1] + 15 * sh * aLeg], 30 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[5, 21, af0 + d * stepX, 4.2], [36, 52, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 25, af1 + d * (stepX - 6), 4.2], [40, 56, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 12, 25) * (1 - phase(f, 44, 58)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 12 * sh * bLeg : 0)], guard ? 22 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[12, 24, bf0 + d * 28, 4.2], [44, 56, bf0, 4.2]] : guard ? [[14, 25, bf0 + d * 10, 4.2], [36, 50, bf0, 4.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[14, 26, bf1 + d * 28, 4.2], [47, 59, bf1, 4.2]] : guard ? [[16, 27, bf1 + d * 14, 4.2], [38, 52, bf1, 4.2]] : [], f, R));
    const { g0W, g0P, g1W, g1P } = ogreGuardArms(a, d, plus);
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
      a = blendToIdle(a, getIdleEnds(data, looks, f, 60, R)[0], phase(f, 60, 76));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 60, R)[1], phase(f, 60, 76));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  // Canonical `fault-line` execution via `sampleGrapple`!
  const g = R.sampleGrapple(data, looks, CANON_FAULT_LINE, Math.min(f, CANON_FAULT_LINE.count - 1), beat, { response: 'yield' });
  const [a, b] = g.poses;
  // 1. Crisp lifted penetration step arc on lead foot (F2..27) so ZERO flat floor slide!
  if (f >= 2 && f <= 27) addCleanStepLift(a, 0, 4.6 * Math.sin(Math.PI * phase(f, 2, 27)));
  // 2. Flatten planted hoist feet (F38..62) to 0° flat soles (ZERO tiptoe/ballerina pitch during heavy bearhug hoist, preserving exact X!)
  if (f >= 38 && f <= 62) {
    for (let j = 0; j < 2; j++) {
      const ball = a.soles[j](4, 2.3);
      if (ball[1] >= 136.5) {
        R.setSoleClean(a, j, [ball[0], Math.min(BUILD_MAT_Y, ball[1])], 0, ball[1] >= 138.2);
      }
    }
  }
  // 3. Settle defender's lower legs flat along mat during slam impact (F68..84) -> ZERO "grey tail" poking behind Yujiro's shorts!
  if (f >= 68 && f <= 84) {
    for (let j = 0; j < 2; j++) {
      if (b.knees[j][1] < 131 || b.feet[j][1] < 135) {
        const nk = [b.knees[j][0], Math.max(b.knees[j][1], 131.5)];
        const nf = [b.feet[j][0], Math.max(b.feet[j][1], 136.0)];
        setAthleticFootY(b, j, nk, nf, -4);
      }
    }
  }
  // 4. Crystal-clear Foreground Overhead Mount-Pound (F84..122):
  //    - Rotate head/chin/shoulders RIGIDLY with any lean moderation around a.hip -> ZERO chest wedge distortion on F95/F96!
  //    - Raise poundSky cleanly BEHIND/ABOVE crimson mane so roaring face stays 100% unobstructed; far arm posts forward onto Dummy's chest!
  if (f >= 84 && f <= 122) {
    const mountW = Math.min(1, phase(f, 84, 90)) * (1 - ease(phase(f, 116, 122)));
    // Match Y6 F92's exact clean upright torso (-3..+18 deg) so NO chest wedge or deltoid clumping ever forms on F95/F96!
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
    // Clean F92-calibrated high overhead windup (shoulder->elbow->fist fully separated, ZERO torso bulge/clump!)
    const poundSky = [a.head[0] - d * 12, Math.max(28, a.head[1] - 20)];
    const poundFace = [b.head[0] - d * 2, Math.min(134, b.head[1] - 2)];
    const restNear = plus(a.shoulders[0], d * 10, 14);
    const armPt = f < 97 ? mix(restNear, poundSky, pUp) : f > 110 ? mix(restNear, poundFace, pHit) : mix(poundSky, poundFace, pHit);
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
  }
  if (f >= 10) a.expression = 'fierce';
  if ((f >= 44 && f <= 50) || (f >= 71 && f <= 77) || (f >= 102 && f <= 108)) a.roar = 1;
  if (f >= 22) { b.hurt = 1; b.expression = 'hurt'; }
  // Preserve zero inverted elbows on non-wrapped standing/mount arms while respecting canonical waist-wrap geometry
  if (f <= 20 || f >= 84) enforcePairElbows(a, a0, b, b0, R);

  const point = (f >= 96 && f <= 112) ? a.fists[0].slice() : g.point;
  let impactFrame = null;
  if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#180408', accent: f === 73 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 };
  if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#180408', accent: f === 103 ? '#f43f5e' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.34 };
  const defenderFlash = f === 73 ? 0.88 : f === 74 ? 0.42 : f === 103 ? 0.92 : f === 104 ? 0.46 : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = (f === 73 || f === 103) ? { sx: 1.14, sy: 0.86 } : null;
  const layers = (f === 73 || f === 74 || (f >= 84 && f <= 122)) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, point, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response };
}

// ═════════════════════════════════════════════════════════════════════════════
// Y7. YUJIRO ⑦: sig-yujiro-shaori-knee (104F · clinch@22, body@34, knee@48, jumpKnee@68)
//     Collar-Tie Clinch -> Ogre Forehead Smash -> Clinch Gut Knee -> Airborne Flying Ogre Knee!
// ═════════════════════════════════════════════════════════════════════════════
function sigYujiroShaoriKnee(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setSpearKnee, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 88, R);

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
    const { g0W, g0P, g1W, g1P } = ogreGuardArms(a, d, plus);
    if (guard && rush > 0.04) {
      const rw = ease(rush);
      a.grip = 0.9 * rw; b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(g0W, [b.shoulders[0][0] - d * 3, b.shoulders[0][1] + 2], rw), plus(a.shoulders[0], -d * 5, 15), R);
      setArmAnatomical(a, a0, 1, mix(g1W, [b.shoulders[1][0] - d * 2, b.shoulders[1][1] + 2], rw), plus(a.shoulders[1], -d * 5, 15), R);
      blendDefArmsToIdle(
        b, b0,
        plus(b.head, -d * 10, 4), plus(b.shoulders[0], d * 6, 12),
        plus(b.head, -d * 13, 4), plus(b.shoulders[1], d * 5, 13),
        1 - rw, R
      );
    } else {
      setArmAnatomical(a, a0, 0, g0W, g0P, R);
      setArmAnatomical(a, a0, 1, g1W, g1P, R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 56) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 56, R)[0], phase(f, 56, 70));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 56, R)[1], phase(f, 56, 70));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.hands[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepA = Math.round(Math.max(18, baseGap - 54 * aLeg));
  const clinch = phase(f, 14, 21) * (1 - phase(f, 52, 57));
  const hbBack = coilEase(phase(f, 24, 30)) * (1 - phase(f, 31, 34));
  const hbHit = whipEase(phase(f, 31, 34)) * (1 - ease(phase(f, 37, 41)));
  const k1 = pulse(f, 41, 48, 55);
  // Deep visible pre-jump crouch launch coil (F55..61) -> explosive airborne leap (F62..77)
  const preJump = pulse(f, 54, 60, 63);
  const airT = phase(f, 61, 78);
  const jumpH = f >= 61 && f <= 78 ? Math.sin(Math.PI * airT) * 25 * aLeg : 0;
  const k2 = f < 62 ? 0 : f <= 71 ? whipEase(phase(f, 62, 68)) : 1 - ease(phase(f, 71, 78));
  const ret = ease(phase(f, 80, 91));

  const flySurge = 49 * whipEase(phase(f, 61, 68));
  const aX = a0.hip[0] + d * (
    stepA * whipEase(phase(f, 3, 18))
    + 4 * hbHit
    + flySurge
  ) * (1 - ret);
  const aY = a0.hip[1] + (2.5 * clinch + 3.0 * hbHit + 1.5 * k1 + 13.5 * preJump - jumpH + settleSpring(f, 78, 2.2)) * aLeg;
  const aLean = 6 * clinch - 22 * hbBack + 31 * hbHit - 8 * k1 + 20 * preJump + 16 * k2;
  let a = rigBody(a0, [aX, aY], aLean, { fullBody: jumpH > 5, headDelta: -14 * hbBack + 16 * hbHit - aLean * 0.25 });

  // Coherent defender biomechanics: violent flying-knee head & torso snap-back ON F68 with Dummy's hurt face 100% visible!
  const bHb = f < 34 ? 0 : f === 34 ? 0.30 : f <= 38 ? 1.0 : pulse(f, 33, 38, 43);
  const bK1 = f < 47 ? 0 : f === 47 ? 0.55 : f <= 56 ? 1.0 : pulse(f, 47, 56, 67);
  const bK2 = f < 68 ? 0 : f === 68 ? 0.90 : f <= 75 ? 1.0 : pulse(f, 67, 75, 89);
  const bPullX = b0.hip[0] + ((aX + d * 38) - b0.hip[0]) * clinch;
  const bPush1 = 8 * whipEase(phase(f, 49, 58)) * (1 - ease(phase(f, 84, 96)));
  const bSnapK2 = (10 * whipEase(phase(f, 68, 69)) + 24 * whipEase(phase(f, 69, 79))) * (1 - ease(phase(f, 84, 96)));
  const bX = bPullX + d * (6 * bHb + bPush1 + bSnapK2);
  const bY = b0.hip[1] + (5.5 * clinch + 12.0 * bK1 - 3.0 * pulse(f, 68, 72, 78) + 5.5 * pulse(f, 75, 81, 88) + settleSpring(f, 80, 1.8)) * bLeg;
  const bLean = 12 * clinch * (1 - bHb) - 18 * bHb + 30 * bK1 * (1 - bK2) - 36 * bK2;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: 8 * clinch * (1 - bHb) - 24 * bHb + 16 * bK1 * (1 - bK2) - 36 * bK2 });
  if (bHb > 0.35) snapHead(b, 2.6 * bHb, -1.5 * bHb);
  if (bK2 > 0.35) snapHead(b, 4.2 * bK2, -2.4 * bK2);

  // Keep Dummy's feet flat-grounded on early clinch P2 (F22) -> clean steps on gut knee & flying-knee knockback!
  applyWalkLeg(b, b0, 0, dashFoot(bf0, [[49, 58, bf0 + d * 8, 3.8], [68, 79, bf0 + d * 34, 4.0], [84, 95, bf0, 4.0]], f, R));
  applyWalkLeg(b, b0, 1, dashFoot(bf1, [[51, 60, bf1 + d * 8, 3.8], [70, 81, bf1 + d * 34, 4.0], [86, 97, bf1, 4.0]], f, R));

  if (k1 > 0.08) {
    placeLeg(a, a0, 1, [af1 + d * (stepA - 4), 140.4], 0, true, 18);
    setSpearKnee(a, a0, 0, mix(plus(a.roots[0], d * 6, 12), plus(b.hip, d * 2, -21), whipEase(k1)));
    setAthleticFootY(a, 0, a.knees[0], a.feet[0], -10);
    if (f === 48 || f === 49) { a.kneeDrive = f === 48 ? 1.24 : 1.10; a.partScales = { 'knees/0': f === 48 ? 1.18 : 1.08 }; }
    ensureShortsSafe(a, a0, 0, false, 16);
  } else if (f >= 62 && f <= 77) {
    const flyKneeT = [b.head[0] + d * 2.5, Math.max(a.roots[0][1] - 22, b.chin[1] - 2)];
    setSpearKnee(a, a0, 0, mix(plus(a.roots[0], d * 8, 12), flyKneeT, k2));
    setAthleticFootY(a, 0, a.knees[0], a.feet[0], -10);
    const trailK = plus(a.roots[1], -d * 9, 12 * aLeg);
    const trailF = plus(trailK, -d * 13, 11 * aLeg);
    setAthleticFootY(a, 1, trailK, trailF, -8);
    if (f === 68 || f === 69) { a.kneeDrive = f === 68 ? 1.26 : 1.12; a.partScales = { 'knees/0': f === 68 ? 1.20 : 1.09 }; }
    ensureShortsSafe(a, a0, 0, false, 16);
    ensureShortsSafe(a, a0, 1, false, 16);
  } else if (f >= 78) {
    const landX = a0.hip[0] + d * (stepA + 49);
    const f0Land = landX + d * 8, f1Land = landX - d * 10;
    applyWalkLeg(a, a0, 0, dashFoot(f0Land, [[80, 89, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(f1Land, [[82, 91, af1, 4.2]], f, R));
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[3, 17, af0 + d * (stepA + 2), 5.4]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[6, 20, af1 + d * (stepA - 4), 5.4]], f, R));
  }

  const { g0W, g0P, g1W, g1P } = ogreGuardArms(a, d, plus);
  if (clinch > 0.04) {
    a.grip = 0.95 * clinch;
    const lowGrip = 11 * Math.max(hbBack, hbHit) - 9 * k1;
    const c0 = [b.shoulders[0][0] - d * 2, Math.max(a.shoulders[0][1] - 6, b.shoulders[0][1] + 5 + lowGrip)];
    const c1 = [b.shoulders[1][0] - d * 1, Math.max(a.shoulders[1][1] - 6, b.shoulders[1][1] + 5 + lowGrip)];
    setArmAnatomical(a, a0, 0, mix(g0W, c0, clinch), plus(a.shoulders[0], -d * 5, 16), R);
    setArmAnatomical(a, a0, 1, mix(g1W, c1, clinch), plus(a.shoulders[1], -d * 5, 16), R);
  } else if (f >= 55 && f <= 61) {
    // Deep pre-jump athletic launch swing (arms swept back-low ready to explode upward!)
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 10, 16), preJump), plus(a.shoulders[0], -d * 12, 12), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 10, 14), preJump), g1P, R);
  } else if (f >= 62 && f <= 77) {
    // Clean extended counterbalance near arm + lower tucked far hand so Dummy's snapped-back hurt face stays 100% open & readable!
    setArmAnatomical(a, a0, 0, mix(g0W, plus(a.shoulders[0], -d * 15, 15), k2), plus(a.shoulders[0], -d * 8, 12), R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 11), k2), plus(a.shoulders[1], -d * 4, 15), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
    a.handGrip = [0.05, 0.65];
  }

  // Defender Arms during Clean sequence (flung wide on F68 flying knee knockback!)
  if (f >= 34 && f <= 88) {
    const outT = ease(phase(f, 78, 88));
    if (f >= 47 && f < 67) {
      blendDefArmsToIdle(
        b, b0,
        plus(b.hip, -d * 8, -9), plus(b.shoulders[0], d * 6, 15),
        plus(b.hip, -d * 5, -8), plus(b.shoulders[1], d * 8, 15),
        ease(phase(f, 60, 67)) * 0.45, R
      );
      b.hurt = 1; b.expression = 'hurt';
    } else if (f >= 68) {
      // Throw Dummy's arms BACKWARD & OUTWARD on flying knee impact (NEVER underneath Yujiro's thigh looking like he's holding Yujiro up!)
      blendDefArmsToIdle(
        b, b0,
        plus(b.shoulders[0], d * 13, 3), plus(b.shoulders[0], d * 6, 13),
        plus(b.shoulders[1], d * 15, -2), plus(b.shoulders[1], d * 7, 14),
        outT, R
      );
      b.hurt = 1; b.expression = 'hurt';
    } else {
      blendDefArmsToIdle(
        b, b0,
        plus(b.shoulders[0], -d * 10, -2), plus(b.shoulders[0], d * 5, 13),
        plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15),
        0, R
      );
      b.hurt = 1; b.expression = 'hurt';
    }
  } else {
    idleDefGuard(b, b0, R);
  }

  if (f >= 28 && f <= 74) {
    a.expression = 'fierce';
    if ((f >= 32 && f <= 36) || (f >= 47 && f <= 50) || (f >= 66 && f <= 71)) a.roar = 1;
  } else {
    a.expression = 0;
  }

  if (f >= 92) {
    a = blendToIdle(a, aIdle, phase(f, 92, 103));
    b = blendToIdle(b, bIdle, phase(f, 92, 103));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'jumpKnee' || beat.kind === 'knee'
    ? a.knees[0].slice()
    : beat.kind === 'body' ? a.head.slice() : a.hands[0].slice();
  const trail = beat.kind === 'jumpKnee' && f >= 63 && f <= 72
    ? [plus(a.roots[0], d * 4, 14), plus(a.hip, d * 16, 0), point]
    : beat.kind === 'knee' && f >= 44 && f <= 51 ? [plus(a.roots[0], d * 6, 12), point] : [];
  const impactFrame = clean && (f === 68 || f === 69)
    ? { phase: f - 68, ink: '#180408', accent: f === 68 ? '#ef4444' : '#fef08a', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.32 } : null;
  const defenderFlash = clean ? (
    f === 34 ? 0.74 : f === 35 ? 0.34 :
    f === 48 ? 0.72 : f === 49 ? 0.32 :
    f === 68 ? 0.90 : f === 69 ? 0.44 : 0
  ) : 0;
  const defenderFlashColor = '#ffffff';
  const hitstopJitter = clean && ((f >= 35 && f <= 37) || (f >= 49 && f <= 50) || (f >= 69 && f <= 73)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 34 || f === 48 || f === 68) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor, response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// Symmetrical wide power-stance foot helper for back-facing Demon Back showcase:
// Right foot (`j=0`) plants outward right (+d), left foot (`j=1`) smoothly pivots outward left (-d) as backExpose -> 1!
// Guarantees full-width flat athletic feet (ZERO stubby pinched pivot toes, ZERO static front-locked lower body!)
function stabilizeDemonBackFeet(p, backExpose) {
  const d = p.d || 1;
  for (let j = 0; j < 2; j++) {
    const orig = p.soles[j];
    const ball = orig(4, 2.3);
    const scale = (p.size?.foot || 1) * (j ? 0.96 : 1.0);
    const grounded = ball[1] >= 137.5;
    const ballY = grounded ? Math.min(BUILD_MAT_Y, ball[1]) : ball[1];
    // Lead/right foot (j=0) plants outward (+d); rear/left foot (j=1) turns symmetrically outward (-d) once back is turned!
    const hx = j === 0
      ? d * 0.92
      : (backExpose > 0.45 ? -d * (0.76 + 0.16 * backExpose) : d * Math.max(0.76, 1 - 0.35 * backExpose));
    const sole = (u, v) => {
      const du = (u - 4) * scale;
      const dv = v - 2.3;
      const px = ball[0] + du * hx;
      const py = ballY + dv;
      return grounded ? [px, Math.min(BUILD_MAT_Y, py)] : [px, py];
    };
    p.soles[j] = sole;
    p.feet[j] = sole(0, 0);
    p.ankles[j] = sole(-1.45, -4.9);
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// Y0. sig-yujiro-demon-back-pose (108F)
//   TRUE Reference Photos 1–3 Hanma Yujiro Signature Pose (Front Y-Wing -> Rear Demon Back Y-Wing -> Front Y-Wing Roar!):
//   - F0..20: Photo 1 & 3 FRONT Y-Wing Predator Spread (both arms flung diagonally upward ~32°, open clawing hands, chest flare!)
//   - F21..34: Crisp grounded pivot turn to back view (arms drop cleanly to outer flanks -> ZERO arm crossing over torso!)
//   - F35..70: PHOTO 2 REAR DEMON BACK Y-WING SPREAD EXPLOSION & TITAN SURGE!
//              Both massive arms stretch straight diagonally UP & OUT (~32°->36°), open clawing hands arched outward-downward,
//              perfectly level shoulders + matched left/right arm mass + `ribExpansion` swelling 2.85 -> 3.45!
//              100% UNOBSTRUCTED sculpted 3D Photo-2 Demon Back + crossed white cloth waist wrap + obsidian kung-fu trousers!
//   - F71..82: Smooth unwind pivot back to front view (arms sweep cleanly low-outward)
//   - F82..94: FRONT Y-WING OGRE ROAR (both arms flung wide upward again roaring at cowering Dummy!)
//   - F93..107: Dummy visibly steps forward recovering while Yujiro settles seamlessly into Y-Wing Ogre Stance (`aIdle`)!
// ═════════════════════════════════════════════════════════════════════════════
function sigYujiroDemonBackPose(data, looks, f, beat, response, R) {
  const { restPair, rigBody, clamp, mix, phase, plus, ensureShortsSafe, blendToIdle } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 96, R);

  // Exact bone lengths from canonical `a0` so Y-wing arms keep 100.0% exact bone lengths (G3 = 0 fails across all heights!)
  const uLen0 = R.dist(a0.shoulders[0], a0.elbows[0]);
  const lLen0 = R.dist(a0.elbows[0], a0.hands[0]);
  const uLen1 = R.dist(a0.shoulders[1], a0.elbows[1]);
  const lLen1 = R.dist(a0.elbows[1], a0.hands[1]);
  const fLen0 = R.dist(a0.hands[0], a0.fists[0]);
  const fLen1 = R.dist(a0.hands[1], a0.fists[1]);

  // 1. Photo 1 Front Surge (F4..21) -> Grounded Back Turn (F21..33) -> Photo 2 Rear Hold (F33..71) -> Unwind (F71..82)
  const frontSurge = phase(f, 4, 15) * (1 - phase(f, 19, 26));
  const turnIn = phase(f, 21, 33);
  const turnOut = phase(f, 71, 82);
  const backExpose = turnIn * (1 - turnOut);
  const hipYaw = backExpose * (Math.PI * 0.44);
  const chestYaw = backExpose * (Math.PI * 0.465);
  const headYaw = backExpose * (Math.PI * 0.48);

  // 2. Rear Gather Crouch (F25..35) -> Photo 2 Explosive Y-Wing Demon Back (F36..70) -> Front Y-Wing Roar (F81..94)
  const gather = phase(f, 24, 31) * (1 - phase(f, 34, 41));
  const rearWingIn = whipEase(clamp((f - 36) / 7, 0, 1));
  const rearWingOut = phase(f, 67, 74);
  const rearWing = rearWingIn * (1 - rearWingOut);
  const burstOvershoot = Math.sin(clamp((f - 38) / 8, 0, 1) * Math.PI) * (f >= 38 && f <= 46 ? 1 : 0);
  const titanSurge = phase(f, 52, 60) * (1 - phase(f, 66, 73));
  const frontRoar = phase(f, 80, 85) * (1 - phase(f, 92, 100));

  const tremor = rearWing > 0.7 ? Math.sin((f - 42) * 0.48) : 0;
  const hipDy = 2.4 * frontSurge + 4.0 * gather - 1.5 * rearWing - 0.5 * burstOvershoot + 0.8 * titanSurge - 1.2 * frontRoar + 0.20 * tremor * rearWing;
  const lean = 6.5 * frontSurge + 5.5 * gather - 3.0 * rearWing - 1.2 * burstOvershoot - 2.2 * titanSurge + 5.0 * frontRoar;

  let a = canonicalPartialTurn(a0, 0, hipDy, lean, hipYaw, chestYaw, headYaw, f, -10, -5, 0, backExpose);
  a.headTurn = headYaw;
  if (frontSurge > 0.05) {
    a.angle = (a.angle || 0) + 6.5 * frontSurge;
  }
  if (titanSurge > 0.05) {
    a.angle = (a.angle || 0) - 7.5 * titanSurge;
    a.head = [a.head[0], a.head[1] - 1.0 * titanSurge];
  }
  if (backExpose > 0.12) stabilizeDemonBackFeet(a, backExpose);

  // Clean staggered 1-foot pivot micro-lift (finishes cleanly by F29 so P3=F30 sits 100% level on baseline!)
  const pivLift0 = (f >= 20 && f <= 25 ? Math.sin(((f - 20) / 5) * Math.PI) * 2.2 : 0)
                 + (f >= 71 && f <= 76 ? Math.sin(((f - 71) / 5) * Math.PI) * 2.2 : 0);
  const pivLift1 = (f >= 25 && f <= 29 ? Math.sin(((f - 25) / 4) * Math.PI) * 1.8 : 0)
                 + (f >= 76 && f <= 81 ? Math.sin(((f - 76) / 5) * Math.PI) * 1.8 : 0);
  if (pivLift0 > 0.05) addCleanStepLift(a, 0, pivLift0);
  if (pivLift1 > 0.05) addCleanStepLift(a, 1, pivLift1);

  // Live Chest & Demon Back Lat-Spread Swell (Front Photo 1: 1.95, Rear Photo 2: 2.85 -> 3.45 Titan Surge!)
  const ribBurst = 0.85 * (1 - backExpose) + 1.15 * frontSurge + 0.45 * gather
                 + (2.75 + 0.65 * titanSurge + 0.20 * Math.sin((f - 44) * 0.34)) * rearWing
                 + 0.40 * burstOvershoot + 1.25 * frontRoar;
  if (ribBurst > 0.02) a.ribExpansion = ribBurst;

  // 3. Level & Symmetrical Shoulders + Balanced Left/Right Arm & Claw Scale!
  const avgShY = (a.shoulders[0][1] + a.shoulders[1][1]) * 0.5;
  const symT = Math.max(rearWing, backExpose * 0.85);
  const shSpread = (2.4 + 0.8 * titanSurge) * (a.size?.chest || 1) * rearWing
                 + 1.4 * (a.size?.chest || 1) * backExpose * (1 - rearWing)
                 + 1.2 * (a.size?.chest || 1) * Math.max(frontSurge, frontRoar);
  // In front view (backExpose=0), sh0 is viewer-LEFT (-d) and sh1 is viewer-RIGHT (+d);
  // in rear view (backExpose=1), canonicalPartialTurn puts sh0 viewer-RIGHT (+d) and sh1 viewer-LEFT (-d)!
  const shSign = backExpose > 0.5 ? 1 : -1;
  a.shoulders[0] = [a.shoulders[0][0] + d * shSign * shSpread, a.shoulders[0][1] + (avgShY - a.shoulders[0][1]) * symT - 0.5 * rearWing];
  a.shoulders[1] = [a.shoulders[1][0] - d * shSign * shSpread, a.shoulders[1][1] + (avgShY - a.shoulders[1][1]) * symT - 0.5 * rearWing];

  const wingActive = Math.max(rearWing, frontSurge, frontRoar, 1 - backExpose);
  const eq = 1 + 0.14 * Math.max(rearWing, backExpose * 0.8, 0.55 * wingActive);
  a.partScales = {
    ...(a.partScales || {}),
    'shoulders/1': eq,
    'elbows/1': eq,
    'hands/0': 1 + 0.05 * wingActive,
    'hands/1': eq + 0.02 * wingActive,
  };

  // Helper: compute exact 2-bone Y-wing arm pose (elbow subtly below diagonal line -> exact Photo 1, 2, 3 silhouette!)
  const solveWingPose = (sh, uLen, lLen, dirX, angDeg, reachFrac) => {
    const span = (uLen + lLen) * reachFrac;
    const rad = angDeg * Math.PI / 180;
    const vx = dirX * Math.cos(rad), vy = -Math.sin(rad);
    const ha = [sh[0] + vx * span, sh[1] + vy * span];
    const along = (uLen * uLen - lLen * lLen + span * span) / (2 * span);
    const bend = Math.sqrt(Math.max(0, uLen * uLen - along * along));
    const px = Math.abs(vy) * dirX, py = Math.abs(vx);
    const norm = Math.hypot(px, py) || 1;
    const el = [sh[0] + vx * along + (px / norm) * bend, sh[1] + vy * along + (py / norm) * bend];
    const clawDeg = dirX * d > 0 ? (-4 - 3 * titanSurge) : (-176 + 3 * titanSurge);
    return { el, ha, clawDeg };
  };

  // Active Y-Wing spread weight:
  //   - Front view (F0..21 & F82..107): Photo 1/3 Front Y-Wing Spread (`j=0` viewer-LEFT `-d`, `j=1` viewer-RIGHT `+d`)
  //   - Rear view (F36..70): Photo 2 Rear Demon Back Y-Wing Spread (`j=0` viewer-RIGHT `+d`, `j=1` viewer-LEFT `-d`)
  //   - Brief pivot transitions (F22..35 & F70..81): clean low outer-flank gather (ZERO torso crossing!)
  const armS = a.size?.arm || 1;
  const sh0 = a.shoulders[0], sh1 = a.shoulders[1];
  const frontWingT = (1 - phase(f, 20, 26)) + phase(f, 79, 85);

  if (rearWing > 0.08 && backExpose > 0.5) {
    // PHOTO 2: Rear Demon Back Wide Diagonal Y-Wing Spread!
    const low0 = { ha: plus(sh0, d * 11.2 * armS, 13.8 * armS), p: plus(sh0, d * 15.0 * armS, 7.6 * armS) };
    const low1 = { ha: plus(sh1, -d * 11.2 * armS, 13.8 * armS), p: plus(sh1, -d * 15.0 * armS, 7.6 * armS) };
    const wingAng = 32 + 4.5 * titanSurge + 1.5 * burstOvershoot + 0.8 * tremor;
    const reachF = 0.935 + 0.025 * titanSurge + 0.015 * burstOvershoot;
    const wp0 = solveWingPose(sh0, uLen0, lLen0, +d, wingAng, reachF);
    const wp1 = solveWingPose(sh1, uLen1, lLen1, -d, wingAng, reachF);
    if (rearWing >= 0.95) {
      a.elbows[0] = wp0.el; a.hands[0] = wp0.ha;
      a.elbows[1] = wp1.el; a.hands[1] = wp1.ha;
    } else {
      R.setArmFlush(a, a0, 0, mix(low0.ha, wp0.ha, rearWing), mix(low0.p, plus(wp0.el, d * 4, 6), rearWing));
      R.setArmFlush(a, a0, 1, mix(low1.ha, wp1.ha, rearWing), mix(low1.p, plus(wp1.el, -d * 4, 6), rearWing));
    }
    a.fistAngles[0] = wp0.clawDeg;
    a.fistAngles[1] = wp1.clawDeg;
    a.fists[0] = local(a.hands[0], d, a.fistAngles[0])(fLen0, 0);
    a.fists[1] = local(a.hands[1], d, a.fistAngles[1])(fLen1, 0);
    a.handGrip = [0.96, 0.96];
  } else if (backExpose <= 0.35 && frontWingT > 0.15) {
    // PHOTO 1 & 3: Front Wide Diagonal Y-Wing Predator Spread (opening F0..21 & Roar F81..107)!
    const wT = clamp(frontWingT, 0, 1);
    const fAng = 31 + 3.5 * frontSurge + 4.0 * frontRoar;
    const fReach = 0.925 + 0.025 * Math.max(frontSurge, frontRoar);
    const wp0 = solveWingPose(sh0, uLen0, lLen0, -d, fAng, fReach);
    const wp1 = solveWingPose(sh1, uLen1, lLen1, +d, fAng, fReach);
    const drop0 = plus(sh0, d * 2.5 * armS, 14.0 * armS);
    const drop1 = plus(sh1, d * 10.5 * armS, 13.5 * armS);
    if (wT >= 0.95) {
      a.elbows[0] = wp0.el; a.hands[0] = wp0.ha;
      a.elbows[1] = wp1.el; a.hands[1] = wp1.ha;
    } else {
      R.setArmFlush(a, a0, 0, mix(drop0, wp0.ha, wT), mix(plus(sh0, -d * 9.5 * armS, 12.5 * armS), plus(wp0.el, -d * 4, 6), wT));
      R.setArmFlush(a, a0, 1, mix(drop1, wp1.ha, wT), mix(plus(sh1, d * 4.0 * armS, 14.0 * armS), plus(wp1.el, d * 4, 6), wT));
      enforceAnatomicalElbow(a, a0, 0, R);
      enforceAnatomicalElbow(a, a0, 1, R);
    }
    a.fistAngles[0] = wp0.clawDeg;
    a.fistAngles[1] = wp1.clawDeg;
    a.fists[0] = local(a.hands[0], d, a.fistAngles[0])(fLen0, 0);
    a.fists[1] = local(a.hands[1], d, a.fistAngles[1])(fLen1, 0);
    a.handGrip = [0.96, 0.96];
  } else {
    // Clean low outer-flank gather during brief pivot turn-in (F22..35) & unwind (F70..81) — ZERO torso crossing!
    const s0 = backExpose > 0.5 ? d : -d;
    const s1 = -s0;
    R.setArmFlush(a, a0, 0, plus(sh0, s0 * (10.5 + 1.5 * gather) * armS, (14.2 - 1.2 * gather) * armS), plus(sh0, s0 * (14.2 + 2.0 * gather) * armS, 8.2 * armS));
    R.setArmFlush(a, a0, 1, plus(sh1, s1 * (10.5 + 1.5 * gather) * armS, (14.2 - 1.2 * gather) * armS), plus(sh1, s1 * (14.2 + 2.0 * gather) * armS, 8.2 * armS));
    a.handGrip = [0.55, 0.55];
  }

  // Facial expression: Sinister Ogre smirk in Photo 1 opening -> Front-facing Fierce Roar AFTER unwinding (F82..94)!
  if (f >= 82 && f <= 94) {
    a.expression = 'fierce';
    if (f >= 84 && f <= 91) a.roar = 1;
  } else {
    a.expression = 0;
  }

  // 4. Opponent (`b`): Alive idle guard (F0..39) -> Flinch & Step-Back Cower (F40..82) -> Extra Roar Flinch Escalation (F83..90)
  //    -> True Halfway Mid-Guard & Mid-Step Forward Recovery (`P7=F96`: halfway X, arms half-lowered, lead foot visibly lifted!)
  //    -> Settled Neutral Guard (`P8=F106`) — ZERO teleport, ZERO split, ZERO static P5->P6 hold!
  const recoilDist = response === 'evade' ? 14 : response === 'guard' ? 9 : 11;
  const roarExtra = response === 'guard' ? 2.5 : 4.0;
  const baseRetreat = phase(f, 40, 54) * (1 - phase(f, 91, 105));
  const roarFlinch = phase(f, 82, 86) * (1 - phase(f, 90, 99));
  const bX = b0.hip[0] + d * (recoilDist * baseRetreat + roarExtra * roarFlinch);
  const bLean = ((response === 'guard' ? -4 : -7.0) * phase(f, 40, 50) * (1 - phase(f, 91, 103))) - 6.5 * roarFlinch;
  const bY = b0.hip[1] + (1.8 * phase(f, 40, 48) * (1 - phase(f, 91, 103))) + 2.2 * roarFlinch;
  let b = rigBody(b0, [bX, bY], bLean);

  // Staggered flat-sole athletic steps:
  //   - Initial Demon Back recoil: rear foot F40..48, lead foot F46..54 (to +recoilDist)
  //   - Roar stagger intensification: rear foot F82..86 (+roarExtra), settling smoothly
  //   - Visible Halfway Forward Recovery: lead foot F92..99 (visibly lifted ~4px at P7=F96!), rear foot F98..105!
  const bStep1 = dashFoot(bf1, [[40, 48, bf1 + d * recoilDist, 3.4], [82, 86, bf1 + d * (recoilDist + roarExtra), 2.8], [98, 105, bf1, 3.6]], f, R);
  const bStep0 = dashFoot(bf0, [[46, 54, bf0 + d * recoilDist, 3.6], [83, 87, bf0 + d * (recoilDist + roarExtra * 0.7), 2.4], [92, 99, bf0, 4.0]], f, R);
  applyFlatStepLeg(b, b0, 1, bStep1, R);
  applyFlatStepLeg(b, b0, 0, bStep0, R);

  const shockT = phase(f, 40, 46) * (1 - phase(f, 91, 101));
  if (f < 40) {
    b = bIdle;
    b.expression = 0;
  } else if (shockT > 0.02) {
    // At P7=F96 (`shockT≈0.50`), arms are cleanly HALFWAY lowered out of face-shield into cautious guard!
    const headCoverY = -2.5 - 2.0 * roarFlinch;
    blendDefArmsToIdle(
      b, b0,
      plus(b.head, -d * 9.5, headCoverY), plus(b.shoulders[0], d * 6.0, 12.5),
      plus(b.head, -d * 13.0, headCoverY - 1.0), plus(b.shoulders[1], d * 5.0, 13.5),
      1 - shockT, R
    );
    b.expression = shockT > 0.35 ? 'fierce' : 0;
  } else {
    b.elbows = bIdle.elbows.map((pt, j) => [pt[0] + (b.shoulders[j][0] - bIdle.shoulders[j][0]), pt[1] + (b.shoulders[j][1] - bIdle.shoulders[j][1])]);
    b.hands = bIdle.hands.map((pt, j) => [pt[0] + (b.shoulders[j][0] - bIdle.shoulders[j][0]), pt[1] + (b.shoulders[j][1] - bIdle.shoulders[j][1])]);
    b.fists = bIdle.fists.map((pt, j) => [pt[0] + (b.shoulders[j][0] - bIdle.shoulders[j][0]), pt[1] + (b.shoulders[j][1] - bIdle.shoulders[j][1])]);
    b.fistAngles = bIdle.fistAngles.slice();
    b.expression = 0;
  }

  // 5. Clean Return Blend to Idle Stance (`aIdle` = Photo 1/3 Y-Wing Ogre Stance, exact claw-angle continuity!)
  if (f >= 101) {
    const bt = phase(f, 101, 107);
    a = blendToIdle(a, aIdle, bt);
    b = blendToIdle(b, bIdle, bt);
    a.fistAngles[0] = aIdle.fistAngles[0];
    a.fistAngles[1] = aIdle.fistAngles[1];
    a.fists[0] = local(a.hands[0], d, a.fistAngles[0])(fLen0, 0);
    a.fists[1] = local(a.hands[1], d, a.fistAngles[1])(fLen1, 0);
    a.handGrip = [0.96, 0.96];
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  // Keep defender elbows anatomical always; enforce attacker elbows outside rear/full-wing windows
  enforcePairElbows(a, a0, b, b0, R, backExpose > 0.25 || (frontWingT >= 0.92 && backExpose <= 0.25));

  const point = [a.hip[0], a.hip[1] - 18];
  const impactFrame = (f === 44 || f === 45)
    ? { phase: f - 44, ink: '#120306', accent: f === 44 ? '#ef4444' : '#fbbf24', rim: '#ffffff', cx: point[0], cy: point[1], rot: 0 }
    : null;
  const hitstopJitter = (f >= 44 && f <= 48) ? (f % 2 ? 1.4 : -1.2) : 0;
  return {
    poses: [a, b],
    point,
    trail: [],
    impactFrame,
    hitstopJitter,
    defenderSquash: null,
    defenderFlash: 0,
    defenderFlashColor: '#ffffff',
    response,
    order: [1, 0],
    layers: [[1, 63], [0, 63]],
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// DISPATCHER
// ═════════════════════════════════════════════════════════════════════════════
export function sampleYujiroSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-yujiro-demon-back-pose': return sigYujiroDemonBackPose(data, looks, f, beat, response, R);
    case 'sig-yujiro-ogre-stomp':     return sigYujiroOgreStomp(data, looks, f, beat, response, R);
    case 'sig-yujiro-benda-whip':     return sigYujiroBendaWhip(data, looks, f, beat, response, R);
    case 'sig-yujiro-05sec-blitz':    return sigYujiro05SecBlitz(data, looks, f, beat, response, R);
    case 'sig-yujiro-demon-backspin': return sigYujiroDemonBackspin(data, looks, f, beat, response, R);
    case 'sig-yujiro-tiger-slayer':   return sigYujiroTigerSlayer(data, looks, f, beat, response, R);
    case 'sig-yujiro-ogre-crusher':   return sigYujiroOgreCrusher(data, looks, f, beat, response, R);
    case 'sig-yujiro-shaori-knee':    return sigYujiroShaoriKnee(data, looks, f, beat, response, R);
    default: return null;
  }
}
