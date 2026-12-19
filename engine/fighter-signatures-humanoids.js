// fighter-signatures-humanoids.js — 11 New Humanoid Robot Bespoke Signature Attacks (S · A · B · C · D Tiers)
// Engineered strictly under docs/mastery/vs_animation_pass_spec_for_ai.md:
//   - Canonical derivations ONLY (`canonicalSpinElbow`, `MYTHIC_RIG.sampleGrapple`, `applySigPunch`, `setKickLeg`)
//   - Multi-height adaptive strides & anti-manse vertical clamps (132cm Unitree G1 <-> 218cm Choi bidirectional PASS)
//   - Zero inverted elbows (`enforcePairElbows`), zero non-beat hand snaps (`blendDefArmsToIdle`), zero moonwalking (`dashFoot` static endpoints)
//   - Mr. Satan 4-Tier Game Juice readiness (2F electric-cyan/white `defenderFlash`, `defenderSquash`, `hitstopJitter`)

import { local, MAT_Y as BUILD_MAT_Y } from './build.js?v=20261219_224021_gemini';
import { canonicalSpinElbow } from './skill-backspin.js?v=20261219_224021_gemini';
import { signatureId, isHumanoidRobotId } from './signature-looks.js?v=20261219_224021_gemini';
import {
  dashFoot, applySigPunch, snapHead, getIdleEnds,
  whipEase, coilEase, settleSpring, idleDefGuard,
  exactGuardFist, blendDefArmsToIdle,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';

const b = (kind, frame, power = 3, hand = 0, hold = 4) => ({ kind, frame, power, hand, hold });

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

function stabilizeSpinBoots(p) {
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
    const ballY = grounded ? Math.min(141, ball[1]) : ball[1];
    const sole = (u, v) => {
      const du = (u - 4) * scale;
      const dv = v - 2.3;
      const px = ball[0] + du * hx;
      const py = ballY + dv;
      return grounded ? [px, Math.min(141, py)] : [px, py];
    };
    p.soles[j] = sole;
    p.feet[j] = sole(0, 0);
    p.ankles[j] = sole(-1.45, -4.9);
  }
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

function enforcePairElbows(a, a0, b, b0, R, skipASpinArm1 = false) {
  enforceAnatomicalElbow(a, a0, 0, R);
  if (!skipASpinArm1) enforceAnatomicalElbow(a, a0, 1, R);
  enforceAnatomicalElbow(b, b0, 0, R);
  enforceAnatomicalElbow(b, b0, 1, R);
}

function flashColorFor(look) {
  return isHumanoidRobotId(signatureId(look)) ? '#e0f2fe' : '#ffffff';
}

// Adaptive vertical punch clamp (H3 anti-manse <= +20deg even when 132cm G1 strikes 190cm Atlas!)
function safePunchY(a, hand, rawY, b, bodyBias = 0) {
  const shY = a.shoulders[hand][1];
  const minY = Math.max(a.head[1] + 1.5, shY - 8.5);
  const maxY = b.hip[1] - 4.0;
  return Math.max(minY, Math.min(maxY, rawY + bodyBias));
}

function setAthleticKneeFoot(p, j, kneePt, footPt, deltaDeg = -8) {
  const d = p.d || 1;
  const kPt = [kneePt[0], Math.min(BUILD_MAT_Y - 3, kneePt[1])];
  const fPt = [footPt[0], Math.min(BUILD_MAT_Y - 1, footPt[1])];
  p.knees[j] = kPt;
  const scale = (p.size?.foot || 1) * (j === 0 ? 1 : 0.93);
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
  for (let it = 0; it < 2; it++) {
    const an = sole(-1.45, -4.9);
    shinAng = Math.atan2(an[1] - kPt[1], (an[0] - kPt[0]) * d) * 180 / Math.PI;
    sole = buildSole(shinAng - 90 + deltaDeg);
  }
  p.feet[j] = fPt;
  p.soles[j] = sole;
  p.ankles[j] = sole(-1.45, -4.9);
}

// Adaptive vertical high-kick clamp (keeps 132cm G1 kick within anatomical ROM while landing squarely!)
function safeHighKickY(a, aLeg, b) {
  const maxReachUp = a.hip[1] - 32 * Math.max(0.68, aLeg);
  return Math.max(maxReachUp, Math.min(b.shoulders[0][1] + 2, b.chin[1] - 1.0));
}

// ═════════════════════════════════════════════════════════════════════════════
// METADATA DEFINITIONS (11 New Humanoid Robot Bespoke Signatures)
// ═════════════════════════════════════════════════════════════════════════════
export const HUMANOID_SIGNATURE_DEFS = [
  // 1. S-Tier: EngineAI T800
  {
    id: 'sig-t800-capoeira-blitz',
    ownerId: 'engineai_t800',
    ownerKo: '엔진AI T800',
    ko: '[T800] 450 N·m 360° 백스핀 엘보 → 고토크 스틸 하이킥',
    tier: 6,
    count: 104,
    description: '450 N·m 전투 특화 마그네슘-알루미늄 액추에이터! 정본 360° 전신 동기 백스핀 엘보로 가드를 깨뜨린 뒤, 회전 관성을 그대로 고토크 스틸 하이킥으로 꽂아 넣는다.',
    beats: [b('elbow', 38, 4, 1, 5), b('high', 66, 4, 1, 5)],
    poses: [
      [0, '450N·m 전투 크라우치'],
      [29, '360° 전신 동기 스핀'],
      [38, '★1타 · 360° 백스핀 엘보!'],
      [58, '고토크 하이킥 챔버'],
      [66, '★2타 · 450N·m 스틸 하이킥!!'],
      [103, '전투 가드 복귀'],
    ],
    afterimage: { windows: [[29, 41], [61, 70]], trails: [[3, '#083344', .22], [1, '#22d3ee', .40], [1, '#f43f5e', .34]] },
    slamFrames: [],
  },

  // 2. A-Tier: Unitree H1-2
  {
    id: 'sig-h12-360nm-kick',
    ownerId: 'unitree_h1_2',
    ownerKo: '유니트리 H1-2',
    ko: '[H1-2] 360 N·m 카프 로우킥 → 리바운드 스틸 하이킥',
    tier: 6,
    count: 96,
    description: '무릎 토크 360 N·m의 파괴력을 하체에 집중! 정강이 카프킥으로 상대 디딤발을 안쪽으로 꺾어 균형을 무너뜨린 직후, 리바운드 스틸 하이킥으로 턱을 강타한다.',
    beats: [b('calf', 24, 3, 1, 3), b('high', 54, 4, 1, 5)],
    poses: [
      [0, '360N·m 킥복싱 대치'],
      [24, '★1타 · 360N·m 카프 로우킥'],
      [44, '디딤발 락 · 하이 챔버'],
      [54, '★2타 · 스틸 하이킥!!'],
      [95, '가드 복귀'],
    ],
    afterimage: { windows: [[20, 27], [49, 58]], trails: [[3, '#1e3a8a', .22], [1, '#3b82f6', .42], [1, '#e0f2fe', .36]] },
    slamFrames: [],
  },

  // 3. A-Tier: EngineAI SE01
  {
    id: 'sig-se01-gait-combo',
    ownerId: 'engineai_se01',
    ownerKo: '엔진AI SE01',
    ko: '[SE01] E2E 자연 보행 스텝인 3연타 (바디 → 어퍼 → 크로스)',
    tier: 6,
    count: 96,
    description: '인간과 구별되지 않는 E2E 신경망 자연 보행으로 미끄러짐 없이 스텝인한 뒤, 리버 바디훅·포켓 어퍼컷·직선 크로스 3연타를 유려하게 꽂는다.',
    beats: [b('body', 22, 3, 0, 3), b('upper', 40, 4, 1, 4), b('straight', 60, 4, 0, 5)],
    poses: [
      [0, 'E2E 자연 보행 대치'],
      [22, '★1타 · 스텝인 리버 바디'],
      [40, '★2타 · 330N·m 상승 어퍼컷'],
      [60, '★3타 · 피니시 스트레이트!!'],
      [95, '가드 복귀'],
    ],
    afterimage: { windows: [[19, 25], [37, 44], [57, 64]], trails: [[3, '#0c4a6e', .22], [1, '#38bdf8', .40]] },
    slamFrames: [],
  },

  // 4. B-Tier: Apptronik Apollo
  {
    id: 'sig-apollo-heavy-press',
    ownerId: 'apollo',
    ownerKo: '앱트로닉 아폴로',
    ko: '[아폴로] 73kg 산업 중량 바디락 리프트 슬램 → 유압 파운딩',
    tier: 6,
    count: 147,
    description: '물류 25kg 상시 페이로드와 73kg 중량 차체를 앞세워 정본 레슬링(fault-line) 체인으로 상대 허리를 감아 수직 인상한 뒤 바닥에 내리꽂고 유압 파운딩을 꽂는다.',
    beats: [b('shoot', 25, 2, 0, 3), b('lift', 46, 3, 0, 3), b('slam', 73, 4, 0, 7), b('pound', 103, 4, 1, 6)],
    poses: [
      [0, '산업용 클린치 진입'],
      [25, '★양손 산업 바디락 포획'],
      [46, '★25kg+ 수직 호이스트 리프트'],
      [73, '★73kg 중량 프레스 슬램!!'],
      [103, '★마운트 유압 파운딩!!'],
      [146, '상위 장악'],
    ],
    afterimage: { windows: [[44, 76], [100, 108]], trails: [[3, '#0e7490', .22], [1, '#22d3ee', .40]], both: true },
    slamFrames: [73, 103],
  },

  // 5. B-Tier: Figure 02
  {
    id: 'sig-figure02-factory-12',
    ownerId: 'figure_02',
    ownerKo: '피규어 02',
    ko: '[피규어 02] BMW 공정 정밀 1-2 → 스텔스 리버 훅',
    tier: 6,
    count: 96,
    description: 'BMW 스파르탄버그 공장 조립라인에서 단련된 최소 동선 정밀 제어! 군더더기 없는 직선 잽과 크로스로 시야를 잠근 뒤 묵직한 스텔스 훅으로 끝낸다.',
    beats: [b('straight', 18, 2, 0, 2), b('straight', 34, 3, 1, 3), b('hook', 54, 4, 0, 5)],
    poses: [
      [0, '스텔스 하이셸 대치'],
      [18, '★1타 · 공정 정밀 잽'],
      [34, '★2타 · 리니어 크로스'],
      [54, '★3타 · 스텔스 체크 훅!!'],
      [95, '가드 복귀'],
    ],
    afterimage: { windows: [[31, 37], [51, 58]], trails: [[3, '#1e293b', .24], [1, '#94a3b8', .38], [1, '#f43f5e', .32]] },
    slamFrames: [],
  },

  // 6. B-Tier: Tesla Optimus
  {
    id: 'sig-optimus-precision-jab',
    ownerId: 'optimus',
    ownerKo: '테슬라 옵티머스',
    ko: '[옵티머스] 22-DoF 초정밀 더블 잽 → 리니어 크로스',
    tier: 6,
    count: 94,
    description: '22자유도 초정밀 손과 2.2m/s 보행 균형으로 눈 깜짝할 새 앞손 더블 잽을 연사해 가드를 흔든 뒤 정중앙 직선 크로스를 정확히 꽂는다.',
    beats: [b('straight', 16, 2, 0, 2), b('straight', 28, 2, 0, 2), b('straight', 46, 4, 1, 5)],
    poses: [
      [0, '22-DoF 정밀 포이즈'],
      [16, '★1타 · 고속 정밀 잽'],
      [28, '★2타 · 더블 탭 잽'],
      [46, '★3타 · 테슬라 리니어 크로스!!'],
      [93, '가드 복귀'],
    ],
    afterimage: { windows: [[14, 19], [26, 31], [43, 50]], trails: [[3, '#334155', .20], [1, '#e2e8f0', .40], [1, '#f59e0b', .32]] },
    slamFrames: [],
  },

  // 7. B-Tier: Agility Digit
  {
    id: 'sig-digit-crane-teep',
    ownerId: 'digit',
    ownerKo: '애질리티 디지트',
    ko: '[디지트] 조류형 크레인 프론트 티프 → 클린치 바디 니',
    tier: 6,
    count: 96,
    description: '특유의 긴 조류형(Avian) 크레인 다리로 먼 거리에서 상대 명치를 강하게 밀어내는 프론트 티프킥 후, 즉시 따라 들어가 클린치 바디 니킥을 꽂는다.',
    beats: [b('front', 24, 3, 0, 3), b('knee', 52, 4, 0, 5)],
    poses: [
      [0, '크레인 밸런스 대치'],
      [24, '★1타 · 장거리 크레인 티프킥'],
      [42, '스텝인 클린치 포획'],
      [52, '★2타 · 유압 클린치 바디 니!!'],
      [95, '가드 복귀'],
    ],
    afterimage: { windows: [[21, 27], [48, 56]], trails: [[3, '#115e59', .22], [1, '#14b8a6', .42], [1, '#99f6e4', .34]] },
    slamFrames: [],
  },

  // 8. B-Tier: UBTECH Walker S2
  {
    id: 'sig-walker-dual-thrust',
    ownerId: 'walker_s2',
    ownerKo: '유비테크 워커 S2',
    ko: '[워커 S2] 듀얼 배터리 체크 크로스 → 복부 드라이브 니',
    tier: 6,
    count: 96,
    description: '70kg 산업 차체와 듀얼 배터리 안정 균형으로 직선 크로스를 먼저 꽂아 자세를 세운 뒤, 어깨를 당겨 복부에 묵직한 드라이브 니킥을 꽂는다.',
    beats: [b('straight', 22, 3, 1, 3), b('knee', 48, 4, 0, 5)],
    poses: [
      [0, '산업 균형 가드'],
      [22, '★1타 · 중량 스트레이트 크로스'],
      [40, '칼라타이 스텝인'],
      [48, '★2타 · 복부 드라이브 니킥!!'],
      [95, '가드 복귀'],
    ],
    afterimage: { windows: [[19, 25], [44, 52]], trails: [[3, '#0e7490', .22], [1, '#38bdf8', .40]] },
    slamFrames: [],
  },

  // 9. C-Tier: Unitree G1
  {
    id: 'sig-g1-mecha-boxing',
    ownerId: 'unitree_g1',
    ownerKo: '유니트리 G1',
    ko: '[G1] 2025 CMG 로봇 복싱 미니 1-2 훅 → 스냅 킥',
    tier: 6,
    count: 98,
    description: '2025 세계 최초 휴머노이드 로봇 복싱 대회(CMG) 실전 출전 기체! 132cm 초소형 민첩 체급으로 파고들어 1-2 훅 연타 후 날렵한 스냅 하이킥을 터뜨린다.',
    beats: [b('straight', 20, 2, 0, 2), b('hook', 36, 3, 1, 3), b('high', 58, 4, 1, 5)],
    poses: [
      [0, '132cm 미니 복싱 바운스'],
      [20, '★1타 · 다트인 미니 잽'],
      [36, '★2타 · 점프 토크 훅'],
      [58, '★3타 · CMG 스냅 킥!!'],
      [97, '복싱 가드 복귀'],
    ],
    afterimage: { windows: [[17, 23], [33, 39], [53, 62]], trails: [[3, '#083344', .22], [1, '#22d3ee', .40], [1, '#fb923c', .34]] },
    slamFrames: [],
  },

  // 10. D-Tier: 1X NEO
  {
    id: 'sig-neo-soft-flurry',
    ownerId: 'one_x_neo',
    ownerKo: '1X 네오',
    ko: '[1X 네오] 초경량 텐던 소프트 손바닥 3연 밀치기',
    tier: 5,
    count: 94,
    description: '가정 안전 특화 30kg 텐던 소프트 슈트! 묵직한 펀치 대신 부드러운 두 손바닥으로 다급하게 3연속 밀치기를 시도한 뒤 공손하게 물러선다.',
    beats: [b('straight', 18, 1, 0, 2), b('straight', 30, 1, 1, 2), b('straight', 44, 2, 0, 3)],
    poses: [
      [0, '가정용 공손 직립 대치'],
      [18, '★1타 · 소프트 왼손바닥'],
      [30, '★2타 · 소프트 오른손바닥'],
      [44, '★3타 · 전력(?) 손바닥 밀치기'],
      [93, '공손 복귀'],
    ],
    afterimage: { windows: [[41, 47]], trails: [[2, '#92400e', .18], [1, '#fcd34d', .32]] },
    slamFrames: [],
  },

  // 11. D-Tier: Engineered Arts Ameca
  {
    id: 'sig-ameca-dramatic-slap',
    ownerId: 'ameca',
    ownerKo: '아메카',
    ko: '[아메카] 연극적 극대 노려보기 → 귀족 백핸드 싸대기',
    tier: 5,
    count: 98,
    description: '전투용이 아닌 27-DoF 안면 표정 소셜 안드로이드! 극적으로 상대를 쏘아보며 팔을 크게 젖힌 뒤 뻣뻣하지만 자존심 가득한 백핸드 싸대기를 날린다.',
    beats: [b('feint', 18, 1, 0, 2), b('hook', 42, 3, 1, 5)],
    poses: [
      [0, '연극적 대화 자세'],
      [18, '극대 눈썹 치켜올림 · 와인드업'],
      [42, '★귀족 백핸드 싸대기!!'],
      [64, '도도한 균형 회복'],
      [97, '대화 자세 복귀'],
    ],
    afterimage: { windows: [[38, 46]], trails: [[3, '#334155', .20], [1, '#e2e8f0', .40]] },
    slamFrames: [],
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// 1. S-TIER: sig-t800-capoeira-blitz (104F · elbow@38 h5, high@66 h5)
// ═════════════════════════════════════════════════════════════════════════════
function sigT800CapoeiraBlitz(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 90, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const stepIn = Math.round(Math.max(22, baseGap - 66) * Math.min(1.06, aLeg));
  const step2 = Math.round(Math.max(stepIn + 10, baseGap - 48 * Math.min(1.0, aLeg)));

  const bRush = phase(f, 5, 22) * (1 - phase(f, 38, 43));
  const bClose = phase(f, 35, 38) * (1 - phase(f, 39, 44));
  const elHit = clean ? (f < 38 ? 0 : f === 38 ? 0.30 : f <= 43 ? 1.0 : pulse(f, 37, 43, 56)) : 0;
  const kHit = clean ? (f < 66 ? 0 : f === 66 ? 0.32 : f <= 71 ? 1.0 : pulse(f, 65, 71, 86)) : 0;
  const bEv = evade ? phase(f, 26, 35) * (1 - phase(f, 74, 88)) : 0;
  const bGp = guard ? (pulse(f, 37, 42, 52) + pulse(f, 65, 70, 80)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (-4 * bRush - 11 * bClose + 10 * whipEase(phase(f, 39, 50)) + 24 * whipEase(phase(f, 67, 78))) * (1 - ease(phase(f, 80, 92)))
    : evade ? 28 * bEv : -3 * bRush - 7 * bClose + 7 * bGp);
  const bY = b0.hip[1] + (clean ? (3 * bRush + 4 * elHit + 7.5 * pulse(f, 67, 73, 84) + settleSpring(f, 76, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (10 * bRush - 22 * elHit - 34 * kHit) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-30 * elHit - 42 * kHit) : 0 });
  if (clean && Math.max(elHit, kHit) > 0.35) snapHead(b, 4.8 * Math.max(elHit * 0.75, kHit), -2.4 * kHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[5, 18, bf0 - d * 4, 3.8], [34, 38, bf0 - d * 14, 3.8], [40, 50, bf0 + d * 8, 4.0], [68, 78, bf0 + d * 32, 4.2], [80, 92, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[8, 21, bf1 - d * 3, 3.8], [35, 38, bf1 - d * 11, 3.8], [42, 52, bf1 + d * 8, 4.0], [70, 80, bf1 + d * 32, 4.2], [82, 94, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[26, 34, bf0 + d * 28, 4.2], [74, 86, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[28, 36, bf1 + d * 28, 4.2], [77, 89, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 38, bf0 - d * 8, 3.8], [39, 46, bf0 + d * 7, 4.0], [66, 73, bf0 + d * 11, 4.0], [78, 90, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[35, 38, bf1 - d * 6, 3.8], [41, 48, bf1 + d * 7, 4.0], [68, 75, bf1 + d * 11, 4.0], [80, 92, bf1, 4.0]], f, R));
  }

  if (guard && ((f >= 31 && f <= 52) || (f >= 58 && f <= 80))) {
    const gw = f <= 54 ? pulse(f, 31, 38, 52) : pulse(f, 58, 66, 80);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && (elHit > 0.15 || kHit > 0.15)) {
    const outT = ease(phase(f, 78, 88));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, -3), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  let a;
  const eTarg = clean ? [b.head[0] - d * 2, b.head[1] + 2] : guard ? plus(b.fists[0], -d * 2, -1) : plus(a0.head, d * (stepIn + 30), 2);
  if (f <= 50) {
    a = canonicalSpinElbow(a0, f, {
      startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 9, hold: 5, endF: 52,
      target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
    });
    if (f === 36) {
      const aNext = canonicalSpinElbow(a0, 37, {
        startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 9, hold: 5, endF: 52,
        target: eTarg, hand: 1, clean, guard, leanPeak: 9, sinkPeak: 2.6,
      });
      a.elbows[1] = mix(a.elbows[1], aNext.elbows[1], 0.15);
      a.hands[1] = mix(a.hands[1], aNext.hands[1], 0.04);
      a.fists[1] = mix(a.fists[1], aNext.fists[1], 0.04);
    }
    if (f >= 28 && f <= 40) stabilizeSpinBoots(a);
  } else {
    const kickArc = pulse(f, 56, 66, 80);
    const ret = ease(phase(f, 80, 92));
    const adv2 = whipEase(phase(f, 51, 56));
    const aX = a0.hip[0] + d * (stepIn * (1 - ret) + (step2 - stepIn) * adv2 * (1 - ret) + 9 * kickArc);
    const aY = a0.hip[1] + 2.2 * kickArc * aLeg;
    a = rigBody(a0, [aX, aY], -22 * kickArc, { headDelta: 8 * kickArc });
    if (f >= 58 && f <= 76) a.hipYaw = -0.46 * kickArc;

    if (f >= 56 && f <= 80) {
      placeLeg(a, a0, 0, [af0 + d * step2, 140.2], 0, true, 18);
      const kY = safeHighKickY(a, aLeg, b);
      const kTarg = clean ? [b.head[0] + d * 2.5, kY] : guard ? [b.fists[0][0] - d * 2, kY + 2] : [a.head[0] + d * 40, kY];
      const kProg = f < 63 ? phase(f, 56, 63) * 0.56 : f <= 71 ? 1.0 : 1 - ease(phase(f, 71, 80));
      const chamberPt = [a.hip[0] + d * 12, a.hip[1] - 8];
      const footPt = f < 63 ? mix([af1 + d * (step2 - 4), 137], chamberPt, phase(f, 56, 63)) : mix(chamberPt, kTarg, whipEase(kProg));
      setKickLeg(a, a0, 1, footPt, 24, true, 1.08, kProg * 0.96);
      if (clean && (f === 66 || f === 67)) {
        a.partScales = { 'knees/1': f === 66 ? 1.14 : 1.06, 'feet/1': f === 66 ? 1.22 : 1.10 };
      }
      ensureShortsSafe(a, a0, 1, false, 16);
    } else {
      applyWalkLeg(a, a0, 0, dashFoot(af0 + d * stepIn, [[51, 56, af0 + d * step2, 3.8], [80, 91, af0, 4.0]], f, R));
      applyWalkLeg(a, a0, 1, dashFoot(af1 + d * stepIn, [[52, 56, af1 + d * (step2 - 4), 3.8], [83, 94, af1, 4.0]], f, R));
    }

    const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
    const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 3, 15), kickArc), mix(g1P, plus(a.shoulders[1], -d * 6, 14), kickArc), R);

    if (f <= 54) {
      const aSpinEnd = canonicalSpinElbow(a0, Math.min(f, 52), {
        startX: 0, travel: stepIn, startF: 14, hitF: 38, turnFrames: 9, hold: 5, endF: 52,
        target: eTarg, hand: 1, clean, guard, leanPeak: 8, sinkPeak: 2.4,
      });
      a = R.blendPosesClean(aSpinEnd, a, ease(phase(f, 50, 54)), a0);
    }
  }

  if ((f >= 30 && f <= 46) || (f >= 60 && f <= 74)) { a.expression = 'fierce'; if ((f >= 37 && f <= 41) || f === 66 || f === 67) a.roar = 1; }
  if (f >= 90) {
    a = blendToIdle(a, aIdle, phase(f, 90, 103));
    b = blendToIdle(b, bIdle, phase(f, 90, 103));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R, f >= 28 && f <= 46);

  const isEl = beat.kind === 'elbow';
  const point = isEl ? a.elbows[1].slice() : a.feet[1].slice();
  const trail = isEl && f >= 34 && f <= 41 ? [plus(a.shoulders[1], -d * 14, -3), plus(a.head, d * 6, -4), point]
    : !isEl && f >= 61 && f <= 70 ? [plus(a.hip, d * 12, 8), plus(a.hip, d * 24, -18), point] : [];
  let impactFrame = null;
  if (clean && (f === 38 || f === 39)) impactFrame = { phase: f - 38, ink: '#061524', accent: '#22d3ee', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.22 };
  if (clean && (f === 66 || f === 67)) impactFrame = { phase: f - 66, ink: '#061524', accent: '#f43f5e', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.28 };
  const defenderFlash = clean ? (f === 38 ? 0.84 : f === 39 ? 0.40 : f === 66 ? 0.92 : f === 67 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && ((f >= 39 && f <= 43) || (f >= 67 && f <= 71)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 38 || f === 66) ? { sx: 0.86, sy: 1.14 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: flashColorFor(looks[1]), response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. A-TIER: sig-h12-360nm-kick (96F · calf@24 h3, high@54 h5)
// ═════════════════════════════════════════════════════════════════════════════
function sigH12360NmKick(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(22, baseGap - 56 * Math.min(1.0, aLeg)));
  const step2 = Math.round(Math.max(28, baseGap - 48 * Math.min(1.0, aLeg)));

  const c1 = clean ? (f < 24 || f >= 54 ? 0 : f === 24 ? 0.30 : f <= 28 ? 1.0 : 0.45 * (1 - phase(f, 44, 54)) + 0.55 * pulse(f, 23, 28, 48)) : 0;
  const k2 = clean ? (f < 54 ? 0 : f === 54 ? 0.32 : f <= 59 ? 1.0 : pulse(f, 53, 59, 76)) : 0;
  const bEv = evade ? phase(f, 16, 24) * (1 - phase(f, 68, 80)) : 0;
  const bGp = guard ? (pulse(f, 23, 27, 36) + pulse(f, 53, 58, 70)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (6 * whipEase(phase(f, 25, 34)) + 24 * whipEase(phase(f, 55, 66))) * (1 - ease(phase(f, 72, 84)))
    : evade ? 28 * bEv : 7 * bGp);
  const bY = b0.hip[1] + (clean ? (5.5 * c1 + 7.5 * pulse(f, 55, 62, 74) + settleSpring(f, 66, 2.2)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (12 * c1 - 34 * k2) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (8 * c1 - 42 * k2) : 0 });
  if (clean && k2 > 0.35) snapHead(b, 5.0 * k2, -2.5 * k2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[25, 34, bf0 + d * 6, 4.2], [55, 66, bf0 + d * 30, 4.2], [72, 84, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[27, 36, bf1 + d * 6, 3.8], [57, 68, bf1 + d * 30, 4.2], [74, 86, bf1, 4.0]], f, R));
    if (c1 > 0.15) b.knees[0] = [b.knees[0][0] + d * 4.5 * c1, b.knees[0][1] + 2.5 * c1];
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 24, bf0 + d * 28, 4.2], [68, 80, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 26, bf1 + d * 28, 4.2], [71, 83, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[24, 31, bf0 + d * 5, 3.8], [54, 62, bf0 + d * 10, 4.0], [70, 82, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[26, 33, bf1 + d * 5, 3.8], [56, 64, bf1 + d * 10, 4.0], [72, 84, bf1, 4.0]], f, R));
  }

  if (guard && ((f >= 18 && f <= 38) || (f >= 46 && f <= 72))) {
    const gw = f <= 42 ? pulse(f, 18, 24, 38) : pulse(f, 46, 54, 72);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 24 && f <= 76) {
    // Keep continuous stunned/hurt reaction across entire 1->2 kick combo (ZERO neutral reset at F39!)
    const outT = ease(phase(f, 68, 76));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 11, 6), plus(b.shoulders[0], d * 5, 14), plus(b.shoulders[1], -d * 8, 9), plus(b.shoulders[1], d * 6, 16), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const lowArc = pulse(f, 14, 24, 36);
  const highArc = pulse(f, 44, 54, 68);
  const ret = ease(phase(f, 70, 83));
  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 2, 13)) + (step2 - step1) * whipEase(phase(f, 36, 43)) + 6 * lowArc + 10 * highArc) * (1 - ret);
  const aY = a0.hip[1] + (2.5 * lowArc + 2.2 * highArc) * aLeg;
  const aLean = -12 * lowArc - 23 * highArc;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.38 });
  if (f >= 16 && f <= 34) a.hipYaw = -0.36 * lowArc;
  if (f >= 46 && f <= 66) a.hipYaw = -0.46 * highArc;

  if (f >= 14 && f <= 36) {
    placeLeg(a, a0, 0, [af0 + d * step1, 140.2], 0, true, 18);
    const calfTarg = clean ? [b.knees[0][0] + d * 2, b.knees[0][1] + 9] : guard ? [b.knees[0][0] - d * 3, b.knees[0][1] + 6] : [a.hip[0] + d * 38, 126];
    const kProg = f < 21 ? phase(f, 14, 21) * 0.55 : f <= 27 ? 1.0 : 1 - ease(phase(f, 27, 36));
    const chamberPt = [a.hip[0] + d * 8, 122];
    const footPt = f < 21 ? mix([af1 + d * (step1 - 4), 137], chamberPt, phase(f, 14, 21)) : mix(chamberPt, calfTarg, whipEase(kProg));
    // Smooth horizontal-to-athletic boot pitch (0% vertical ballerina toe-point during F14..20 chamber lift!)
    const lowPitch = Math.round(14 * whipEase(phase(f, 19, 24)) * (1 - ease(phase(f, 28, 35))));
    setKickLeg(a, a0, 1, footPt, lowPitch, true, 1.06, kProg * 0.88);
    if (f < 21 || f > 29) setAthleticKneeFoot(a, 1, a.knees[1], a.feet[1], -6);
    if (clean && (f === 24 || f === 25)) a.partScales = { 'knees/1': 1.10, 'feet/1': 1.18 };
    ensureShortsSafe(a, a0, 1, false, 16);
  } else if (f >= 44 && f <= 68) {
    placeLeg(a, a0, 0, [af0 + d * step2, 140.2], 0, true, 18);
    const kY = safeHighKickY(a, aLeg, b);
    const kTarg = clean ? [b.head[0] + d * 2.5, kY] : guard ? [b.fists[0][0] - d * 2, kY + 2] : [a.head[0] + d * 40, kY];
    const kProg = f < 51 ? phase(f, 44, 51) * 0.56 : f <= 59 ? 1.0 : 1 - ease(phase(f, 59, 68));
    const chamberPt = [a.hip[0] + d * 12, a.hip[1] - 8];
    const footPt = f < 51 ? mix([af1 + d * (step2 - 4), 134.5], chamberPt, phase(f, 43, 51)) : mix(chamberPt, kTarg, whipEase(kProg));
    const hiPitch = Math.round(18 * whipEase(phase(f, 49, 54)) * (1 - ease(phase(f, 60, 67))));
    setKickLeg(a, a0, 1, footPt, hiPitch, true, 1.08, kProg * 0.96);
    if (f < 50 || f > 61) setAthleticKneeFoot(a, 1, a.knees[1], a.feet[1], -6);
    if (clean && (f === 54 || f === 55)) a.partScales = { 'knees/1': f === 54 ? 1.14 : 1.06, 'feet/1': f === 54 ? 1.22 : 1.10 };
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, 13, af0 + d * step1, 3.8], [36, 43, af0 + d * step2, 3.8], [70, 82, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[5, 13, af1 + d * (step1 - 4), 3.8], [37, 41, af1 + d * (step2 - 4), 4.0], [73, 85, af1, 4.0]], f, R));
  }

  const swing = Math.max(lowArc, highArc);
  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  setArmAnatomical(a, a0, 0, g0W, g0P, R);
  setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 4, 15), swing), mix(g1P, plus(a.shoulders[1], -d * 6, 14), swing), R);

  if (f >= 16 && f <= 66) { a.expression = 'fierce'; if (f === 24 || f === 54 || f === 55) a.roar = 1; }
  if (f >= 82) {
    a = blendToIdle(a, aIdle, phase(f, 82, 95));
    b = blendToIdle(b, bIdle, phase(f, 82, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.feet[1].slice();
  const trail = f >= 20 && f <= 27 ? [plus(a.hip, d * 8, 22), point]
    : f >= 49 && f <= 58 ? [plus(a.hip, d * 12, 8), plus(a.hip, d * 24, -18), point] : [];
  let impactFrame = null;
  if (clean && (f === 54 || f === 55)) impactFrame = { phase: f - 54, ink: '#061524', accent: '#3b82f6', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.25 };
  const defenderFlash = clean ? (f === 24 ? 0.68 : f === 25 ? 0.30 : f === 54 ? 0.92 : f === 55 ? 0.46 : 0) : 0;
  const hitstopJitter = clean && ((f >= 25 && f <= 27) || (f >= 55 && f <= 59)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === 24 || f === 54) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: flashColorFor(looks[1]), response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// SHARED 3-HIT BOXING/STRIKE BUILDER (SE01 · Figure 02 · Optimus · 1X NEO)
// Each robot gets bespoke tempo, target zone (body/upper/hook/straight),
// power profile, handGrip (open palm vs fist), & visual trail color!
// ═════════════════════════════════════════════════════════════════════════════
function buildThreeHitStrike(cfg, data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const total = cfg.count;
  const endStart = total - 13;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, endStart, R);

  const [f1, f2, f3] = cfg.frames;
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(24, baseGap - 52 * Math.min(1.0, aLeg)));
  const step2 = Math.round(Math.max(30, baseGap - 45 * Math.min(1.0, aLeg)));

  const softMul = cfg.soft ? 0.45 : 1.0;
  const h1 = clean ? (f < f1 ? 0 : f === f1 ? 0.25 : f <= f1 + 2 ? 0.82 : pulse(f, f1 - 1, f1 + 2, f1 + 11)) : 0;
  const h2 = clean ? (f < f2 ? 0 : f === f2 ? 0.28 : f <= f2 + 3 ? 0.92 : pulse(f, f2 - 1, f2 + 3, f2 + 14)) : 0;
  const h3 = clean ? (f < f3 ? 0 : f === f3 ? 0.30 : f <= f3 + 5 ? 1.0 : pulse(f, f3 - 1, f3 + 5, f3 + 20)) : 0;
  const bEv = evade ? phase(f, f1 - 4, f1 + 4) * (1 - phase(f, f3 + 12, endStart)) : 0;
  const bGp = guard ? (pulse(f, f1, f1 + 3, f1 + 9) * 0.5 + pulse(f, f2, f2 + 3, f2 + 10) * 0.7 + pulse(f, f3, f3 + 4, f3 + 14)) : 0;

  const r1 = Math.round(5 * softMul), r2 = Math.round(8 * softMul), r3 = Math.round(20 * softMul);
  const bX = b0.hip[0] + d * (clean
    ? (r1 * whipEase(phase(f, f1 + 1, f1 + 7)) + r2 * whipEase(phase(f, f2 + 1, f2 + 9)) + r3 * whipEase(phase(f, f3 + 1, f3 + 12))) * (1 - ease(phase(f, f3 + 16, endStart)))
    : evade ? 26 * bEv : 5 * bGp);
  const bY = b0.hip[1] + (clean ? ((cfg.types[0] === 'body' ? 5.0 : 2.2) * h1 + 3.8 * h2 + 6.0 * h3 * softMul + settleSpring(f, f3 + 12, 1.8 * softMul)) * bLeg : guard ? 3.0 * bGp * bLeg : 0);
  const bLean = clean ? ((cfg.types[0] === 'body' ? 14 : -9) * h1 * softMul - 18 * h2 * softMul - 28 * h3 * softMul) : evade ? -15 * bEv : -5 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? ((cfg.types[0] === 'body' ? 8 : -16) * h1 * softMul - 24 * h2 * softMul - 34 * h3 * softMul) : 0 });
  if (clean && Math.max(h1, h2, h3) > 0.35) snapHead(b, 4.4 * softMul * Math.max(h1 * 0.45, h2 * 0.7, h3), -2.0 * softMul * h3);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[f1 + 1, f1 + 7, bf0 + d * r1, 3.6], [f2 + 1, f2 + 9, bf0 + d * (r1 + r2), 3.8], [f3 + 1, f3 + 12, bf0 + d * (r1 + r2 + r3), 4.0], [f3 + 16, endStart, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[f1 + 3, f1 + 9, bf1 + d * r1, 3.6], [f2 + 3, f2 + 11, bf1 + d * (r1 + r2), 3.8], [f3 + 3, f3 + 14, bf1 + d * (r1 + r2 + r3), 4.0], [f3 + 18, endStart + 2, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[f1 - 4, f1 + 4, bf0 + d * 26, 4.2], [f3 + 12, endStart, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[f1 - 2, f1 + 6, bf1 + d * 26, 4.2], [f3 + 14, endStart + 2, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[f2, f2 + 7, bf0 + d * 5, 3.8], [f3, f3 + 8, bf0 + d * 8, 4.0], [f3 + 14, endStart, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[f2 + 2, f2 + 9, bf1 + d * 5, 3.8], [f3 + 2, f3 + 10, bf1 + d * 8, 4.0], [f3 + 16, endStart + 2, bf1, 4.0]], f, R));
  }

  if (guard && f >= f1 - 5 && f <= f3 + 16) {
    const gw = pulse(f, f1 - 5, f1, f3 + 16);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= f1 && f <= f3 + 18) {
    const outT = ease(phase(f, f3 + 10, f3 + 18));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, -2), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const p1 = whipEase(phase(f, f1 - 3, f1)) * (1 - ease(phase(f, f1 + 2, f1 + 9)));
  const p2 = whipEase(phase(f, f2 - 3, f2)) * (1 - ease(phase(f, f2 + 3, f2 + 11)));
  const p3 = whipEase(phase(f, f3 - 4, f3)) * (1 - ease(phase(f, f3 + 5, f3 + 15)));
  const ret = ease(phase(f, f3 + 16, endStart));
  const dip1 = cfg.types[0] === 'body' ? 6.0 * p1 : 2.0 * p1;
  const dip2 = cfg.types[1] === 'upper' ? 7.5 * coilEase(phase(f, f2 - 9, f2 - 3)) * (1 - p2) : 2.5 * p2;

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 2, f1 - 4)) + (step2 - step1) * whipEase(phase(f, f1 + 4, f2 - 2)) + 5 * p3) * (1 - ret);
  const aY = a0.hip[1] + (dip1 + dip2 + 3.0 * p3) * aLeg;
  const aLean = 9 * p1 + (cfg.types[1] === 'upper' ? 12 : 11) * p2 + 15 * p3;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.35 });
  if (f >= f2 - 4 && f <= f2 + 7) a.hipYaw = (cfg.hands[1] === 1 ? -0.32 : 0.28) * p2;
  if (f >= f3 - 5 && f <= f3 + 9) a.hipYaw = (cfg.hands[2] === 1 ? -0.40 : 0.36) * p3;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, f1 - 4, af0 + d * step1, 3.8], [f1 + 4, f2 - 2, af0 + d * step2, 3.8], [f3 + 16, endStart, af0, 4.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[5, f1 - 2, af1 + d * (step1 - 4), 3.8], [f1 + 7, f2, af1 + d * (step2 - 4), 3.8], [f3 + 19, endStart + 2, af1, 4.0]], f, R));

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const strikeTarget = (idx, hand) => {
    const k = cfg.types[idx];
    const rawY = k === 'body' ? (b.hip[1] - 10) : (clean ? b.chin[1] + 0.5 : a.head[1] + 6.5);
    const ty = safePunchY(a, hand, rawY, b, k === 'body' ? 4 : 0);
    const tx = clean ? (b.head[0] - d * (k === 'hook' ? 0.5 : 1.5)) : guard ? (b.fists[0][0] - d * 2) : (a.head[0] + d * 27);
    return [tx, ty];
  };

  const fireArm = (idx, prog, hitF) => {
    const h = cfg.hands[idx];
    const o = 1 - h;
    const gF = h === 0 ? g0F : g1F;
    const oW = o === 0 ? plus(a.shoulders[0], d * 5, 7) : g1W;
    const oP = o === 0 ? plus(a.shoulders[0], -d * 3, 16) : g1P;
    setArmAnatomical(a, a0, o, oW, oP, R);
    const targ = strikeTarget(idx, h);
    const isPeak = clean && (f === hitF || (idx === 2 && f === hitF + 1));
    const pole = cfg.types[idx] === 'hook' ? plus(a.shoulders[h], d * 4, 12) : plus(a.shoulders[h], -d * 6, 14);
    applySigPunch(a, a0, h, mix(gF, targ, prog), pole, {
      stretch: isPeak ? (cfg.soft ? 0.10 : idx === 2 ? 0.24 : 0.18) : 0,
      gloveLen: isPeak ? (cfg.soft ? 1.18 : idx === 2 ? 1.50 : 1.38) : 1,
      gloveWid: isPeak ? (cfg.soft ? 1.14 : idx === 2 ? 1.30 : 1.18) : 1,
      drive: prog, sakuga: isPeak && !cfg.soft,
    }, R);
  };

  if (f >= f1 - 4 && f <= f1 + 9 && p1 > 0.03) fireArm(0, p1, f1);
  else if (f >= f2 - 4 && f <= f2 + 11 && p2 > 0.03) fireArm(1, p2, f2);
  else if (f >= f3 - 5 && f <= f3 + 15 && p3 > 0.03) fireArm(2, p3, f3);
  else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (cfg.openPalms) a.handGrip = [0.68, 0.74];
  if (f >= f1 - 4 && f <= f3 + 10) { a.expression = 'fierce'; if (f === f2 || f === f3 || f === f3 + 1) a.roar = 1; }
  if (f >= endStart) {
    a = blendToIdle(a, aIdle, phase(f, endStart, total - 1));
    b = blendToIdle(b, bIdle, phase(f, endStart, total - 1));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const curHand = beat?.hand ?? 0;
  const point = a.fists[curHand].slice();
  const trail = (f >= f3 - 3 && f <= f3 + 3) ? [plus(a.shoulders[cfg.hands[2]], d * 6, 4), point] : [];
  let impactFrame = null;
  if (clean && !cfg.soft && (f === f3 || f === f3 + 1)) {
    impactFrame = { phase: f - f3, ink: '#061524', accent: cfg.accent, rim: '#ffffff', cx: point[0], cy: point[1], rot: 0.08 };
  }
  const defenderFlash = clean ? (
    f === f1 ? (cfg.soft ? 0.42 : 0.62) : f === f1 + 1 ? 0.24 :
    f === f2 ? (cfg.soft ? 0.48 : 0.78) : f === f2 + 1 ? 0.34 :
    f === f3 ? (cfg.soft ? 0.62 : 0.90) : f === f3 + 1 ? 0.42 : 0
  ) : 0;
  const hitstopJitter = clean && !cfg.soft && ((f >= f2 + 1 && f <= f2 + 3) || (f >= f3 + 1 && f <= f3 + 5)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === f2 || f === f3) ? (cfg.soft ? { sx: 0.94, sy: 1.06 } : { sx: 0.87, sy: 1.13 }) : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: flashColorFor(looks[1]), response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 4. B-TIER: sig-apollo-heavy-press (147F · canonical fault-line sampleGrapple!)
// ═════════════════════════════════════════════════════════════════════════════
function sigApolloHeavyPress(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, blendToIdle, phase, pulse, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;

  if (!clean) {
    const sh = pulse(f, 5, 24, 50);
    const stepX = guard ? 26 : 32;
    let a = rigBody(a0, [a0.hip[0] + d * stepX * sh, a0.hip[1] + 10 * sh * aLeg], 22 * sh);
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[4, 20, af0 + d * stepX, 4.2], [35, 50, af0, 4.2]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[8, 24, af1 + d * (stepX - 5), 4.2], [39, 54, af1, 4.2]], f, R));
    const bEv = evade ? phase(f, 11, 24) * (1 - phase(f, 42, 56)) : 0;
    let b = rigBody(b0, [b0.hip[0] + d * (evade ? 28 * bEv : 8 * sh), b0.hip[1] + (guard ? 10 * sh * bLeg : 0)], guard ? 18 * sh : -10 * bEv);
    applyWalkLeg(b, b0, 0, dashFoot(bf0, evade ? [[11, 23, bf0 + d * 28, 4.2], [42, 54, bf0, 4.2]] : guard ? [[13, 24, bf0 + d * 8, 4.2], [35, 48, bf0, 4.2]] : [], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, evade ? [[13, 25, bf1 + d * 28, 4.2], [45, 57, bf1, 4.2]] : guard ? [[15, 26, bf1 + d * 12, 4.2], [37, 50, bf1, 4.2]] : [], f, R));
    if (guard && sh > 0.02) {
      idleDefGuard(b, b0, R);
      const bh0 = b.hands[0].slice(), be0 = b.elbows[0].slice();
      const bh1 = b.hands[1].slice(), be1 = b.elbows[1].slice();
      b.expression = 'fierce';
      setArmAnatomical(a, a0, 0, mix(plus(a.shoulders[0], d * 11, 5), plus(b.hip, -d * 4, 0), sh), plus(a.shoulders[0], -d * 5, 14), R);
      setArmAnatomical(a, a0, 1, mix(plus(a.shoulders[1], d * 9, 4), plus(b.hip, d * 2, 2), sh), plus(a.shoulders[1], -d * 5, 14), R);
      setArmAnatomical(b, b0, 0, mix(bh0, [a.shoulders[0][0], Math.max(b.shoulders[0][1] - 1, a.shoulders[0][1])], sh), mix(be0, plus(b.shoulders[0], d * 6, 13), sh), R);
      setArmAnatomical(b, b0, 1, mix(bh1, [a.head[0] + d * 4, Math.max(b.shoulders[1][1] + 5, a.shoulders[0][1] + 4)], sh), mix(be1, plus(b.shoulders[1], d * 6, 15), sh), R);
    } else {
      setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 11, 5), plus(a.shoulders[0], -d * 3, 16), R);
      setArmAnatomical(a, a0, 1, plus(a.shoulders[1], d * 9, 4), plus(a.shoulders[1], -d * 4, 15), R);
      idleDefGuard(b, b0, R);
    }
    if (f >= 58) {
      a = blendToIdle(a, getIdleEnds(data, looks, f, 58, R)[0], phase(f, 58, 72));
      b = blendToIdle(b, getIdleEnds(data, looks, f, 58, R)[1], phase(f, 58, 72));
    }
    enforcePairElbows(a, a0, b, b0, R);
    return { poses: [a, b], point: a.shoulders[0].slice(), trail: [], response, order: [1, 0], layers: [[1, 63], [0, 63]] };
  }

  const g = R.sampleGrapple(data, looks, CANON_FAULT_LINE, Math.min(f, CANON_FAULT_LINE.count - 1), beat, { response: 'yield' });
  const [a, b] = g.poses;
  if (f >= 2 && f <= 24) addCleanStepLift(a, 0, 4.4 * Math.sin(Math.PI * phase(f, 2, 24)));
  if (f >= 12 && f <= 132) a.expression = 'fierce';
  if ((f >= 44 && f <= 52) || (f >= 71 && f <= 78) || (f >= 101 && f <= 108)) a.roar = 1;
  if (f >= 22) { b.hurt = 1; b.expression = 'hurt'; }

  let impactFrame = null;
  if (f === 73 || f === 74) impactFrame = { phase: f - 73, ink: '#061524', accent: '#22d3ee', rim: '#ffffff', cx: g.point[0], cy: g.point[1], rot: 0 };
  if (f === 103 || f === 104) impactFrame = { phase: f - 103, ink: '#061524', accent: '#f59e0b', rim: '#ffffff', cx: g.point[0], cy: g.point[1], rot: 0.14 };
  const defenderFlash = f === 73 ? 0.90 : f === 74 ? 0.44 : f === 103 ? 0.92 : f === 104 ? 0.46 : 0;
  const hitstopJitter = ((f >= 74 && f <= 78) || (f >= 104 && f <= 108)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = (f === 73 || f === 103) ? { sx: 1.14, sy: 0.86 } : null;
  const layers = (f === 73 || f === 74 || f === 103 || f === 104) ? [[1, 63], [0, 63]] : g.layers;
  return { ...g, layers, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: flashColorFor(looks[1]), response };
}

// ═════════════════════════════════════════════════════════════════════════════
// 7 & 8. B-TIER: sig-digit-crane-teep & sig-walker-dual-thrust (Strike -> Clinch Knee)
// ═════════════════════════════════════════════════════════════════════════════
function buildSetupToKnee(cfg, data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const f1 = cfg.f1, f2 = cfg.f2;
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(22, baseGap - 54 * Math.min(1.0, aLeg)));
  const step2 = Math.round(Math.max(32, baseGap - 38 * Math.min(1.0, aLeg)));

  const h1 = clean ? (f < f1 ? 0 : f === f1 ? 0.28 : f <= f1 + 3 ? 1.0 : pulse(f, f1 - 1, f1 + 3, f1 + 14)) : 0;
  const h2 = clean ? (f < f2 ? 0 : f === f2 ? 0.30 : f <= f2 + 5 ? 1.0 : pulse(f, f2 - 1, f2 + 5, f2 + 20)) : 0;
  const bEv = evade ? phase(f, f1 - 6, f1 + 3) * (1 - phase(f, f2 + 14, 82)) : 0;
  const bGp = guard ? (pulse(f, f1, f1 + 4, f1 + 12) + pulse(f, f2, f2 + 5, f2 + 15)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (8 * whipEase(phase(f, f1 + 1, f1 + 9)) - 5 * whipEase(phase(f, f2 - 10, f2 - 2)) + 18 * whipEase(phase(f, f2 + 1, f2 + 12))) * (1 - ease(phase(f, 70, 82)))
    : evade ? 28 * bEv : 7 * bGp);
  const bY = b0.hip[1] + (clean ? (3.5 * h1 + 8.5 * h2 + settleSpring(f, f2 + 14, 2.0)) * bLeg : guard ? 3.5 * bGp * bLeg : 0);
  const bLean = clean ? (-16 * h1 + 24 * h2) : evade ? -16 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-18 * h1 + 20 * h2) : 0 });
  if (clean && h2 > 0.35) snapHead(b, -3.5 * h2, 4.0 * h2);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[f1 + 1, f1 + 10, bf0 + d * 10, 4.0], [f2 + 1, f2 + 12, bf0 + d * 26, 4.2], [70, 82, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[f1 + 3, f1 + 12, bf1 + d * 10, 4.0], [f2 + 3, f2 + 14, bf1 + d * 26, 4.2], [72, 84, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[f1 - 6, f1 + 3, bf0 + d * 28, 4.2], [f2 + 14, 82, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[f1 - 4, f1 + 5, bf1 + d * 28, 4.2], [f2 + 16, 84, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[f1, f1 + 7, bf0 + d * 5, 3.8], [f2, f2 + 8, bf0 + d * 10, 4.0], [68, 80, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[f1 + 2, f1 + 9, bf1 + d * 5, 3.8], [f2 + 2, f2 + 10, bf1 + d * 10, 4.0], [70, 82, bf1, 4.0]], f, R));
  }

  if (guard && ((f >= f1 - 6 && f <= f1 + 14) || (f >= f2 - 8 && f <= f2 + 16))) {
    const gw = f <= f1 + 16 ? pulse(f, f1 - 6, f1, f1 + 14) : pulse(f, f2 - 8, f2, f2 + 16);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 5), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 4), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= f1 && f <= f2 + 20) {
    // Keep continuous stunned/hurt reaction across entire 1->2 combo (ZERO mid-combo neutral reset at F38!)
    const outT = ease(phase(f, f2 + 12, f2 + 20));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 8, 8), plus(b.shoulders[0], d * 5, 14), plus(b.shoulders[1], -d * 6, 10), plus(b.shoulders[1], d * 6, 15), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const isTeep = cfg.setupKind === 'front';
  const teepArc = isTeep ? pulse(f, f1 - 9, f1, f1 + 11) : 0;
  const crossP = !isTeep ? whipEase(phase(f, f1 - 3, f1)) * (1 - ease(phase(f, f1 + 3, f1 + 11))) : 0;
  const kneeArc = pulse(f, f2 - 10, f2, f2 + 14);
  const ret = ease(phase(f, 70, 82));

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 2, f1 - 6)) + (step2 - step1) * whipEase(phase(f, f1 + 10, f2 - 8)) + 10 * kneeArc) * (1 - ret);
  const aY = a0.hip[1] + (2.0 * teepArc + 2.8 * crossP - 2.0 * kneeArc) * aLeg;
  const aLean = -14 * teepArc + 14 * crossP - 10 * kneeArc;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.35 });

  if (isTeep && f >= f1 - 9 && f <= f1 + 11) {
    // Support rear foot anchored cleanly while lead crane leg drives front teep!
    placeLeg(a, a0, 1, [af1 + d * (step1 - 4), 140.2], 0, true, 18);
    const tTarg = clean ? [b.hip[0] + d * 1, b.hip[1] - 11] : guard ? [b.fists[0][0] - d * 2, b.hip[1] - 10] : [a.hip[0] + d * 42, b.hip[1] - 10];
    const kProg = f < f1 - 2 ? phase(f, f1 - 9, f1 - 2) * 0.52 : f <= f1 + 3 ? 1.0 : 1 - ease(phase(f, f1 + 3, f1 + 11));
    const chamberPt = [a.hip[0] + d * 12, a.hip[1] - 6];
    const footPt = f < f1 - 2 ? mix([af0 + d * step1, 137], chamberPt, phase(f, f1 - 9, f1 - 2)) : mix(chamberPt, tTarg, whipEase(kProg));
    // Athletic horizontal sole during chamber lift (0% vertical ballerina toe-point at F16!)
    setKickLeg(a, a0, 0, footPt, 6, false, 1.06, kProg * 0.90);
    setAthleticKneeFoot(a, 0, a.knees[0], a.feet[0], -10);
    ensureShortsSafe(a, a0, 0, false, 16);
  } else if (f >= f2 - 10 && f <= f2 + 14) {
    // UNMISTAKABLE FOREGROUND NEAR-LEG (j=0) DRIVING CLINCH KNEE!
    // Rear support leg (j=1) planted solidly on mat; near foreground knee (j=0) spears HIGH & FORWARD across daylight
    // with tucked shin visibly 26px off the floor -> instant 0.3-second blind readability!
    const supX = af1 + d * (step2 - 5);
    placeLeg(a, a0, 1, [supX, 140.2], 0, true, 18);
    const root0 = a.roots[0];
    const thighL = R.dist(a0.roots[0], a0.knees[0]);
    const shinL = R.dist(a0.knees[0], a0.ankles[0]);
    const kProg = f < f2 - 2 ? phase(f, f2 - 10, f2 - 2) * 0.52 : f <= f2 + 5 ? 1.0 : 1 - ease(phase(f, f2 + 5, f2 + 14));
    const knGoal = clean
      ? [b.hip[0] + d * 3, Math.min(a.hip[1] - 6 * aLeg, b.hip[1] - 13)]
      : guard
        ? [b.fists[0][0] - d * 2, a.hip[1] - 8 * aLeg]
        : [root0[0] + d * thighL * 0.95, root0[1] - thighL * 0.44];
    const restKnee = [root0[0] + d * 7, root0[1] + thighL * 0.72];
    let kneePt = mix(restKnee, knGoal, whipEase(kProg));
    // Clamp femur strictly <= 1.06x real thigh length (0% rubber thigh across 132cm..218cm!)
    const kdx = kneePt[0] - root0[0], kdy = kneePt[1] - root0[1], kd = Math.hypot(kdx, kdy) || 1;
    const maxThigh = thighL * 1.06;
    if (kd > maxThigh) kneePt = [root0[0] + (kdx / kd) * maxThigh, root0[1] + (kdy / kd) * maxThigh];
    // Tucked foreground shin tucked high & backward behind the driving knee (foot stays clearly airborne ~24px off mat!)
    const shinAngRad = 1.38 + (2.38 - 1.38) * whipEase(kProg);
    const tuckedFoot = [
      kneePt[0] + d * Math.cos(shinAngRad) * shinL,
      Math.min(BUILD_MAT_Y - 2.0, kneePt[1] + Math.sin(shinAngRad) * shinL),
    ];
    setAthleticKneeFoot(a, 0, kneePt, tuckedFoot, -12);
    if (clean && (f === f2 || f === f2 + 1)) a.partScales = { 'knees/0': 1.18 };
    ensureShortsSafe(a, a0, 0, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, f1 - 6, af0 + d * step1, 3.8], [f1 + 10, f2 - 10, af0 + d * step2, 3.8], [70, 82, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[5, f1 - 4, af1 + d * (step1 - 4), 3.8], [f1 + 12, f2 - 10, af1 + d * (step2 - 4), 3.8], [73, 85, af1, 4.0]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 11, 5), g0P = plus(a.shoulders[0], -d * 3, 16);
  const g1W = plus(a.shoulders[1], d * 9, 4), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  if (!isTeep && f >= f1 - 4 && f <= f1 + 11 && crossP > 0.03) {
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 5, 7), plus(a.shoulders[0], -d * 3, 16), R);
    const ty = safePunchY(a, 1, clean ? b.chin[1] + 0.5 : a.head[1] + 6.5, b, 0);
    const crT = clean ? [b.head[0] - d * 1.5, ty] : guard ? [b.fists[0][0] - d * 2, ty] : [a.head[0] + d * 28, ty];
    applySigPunch(a, a0, 1, mix(g1F, crT, crossP), plus(a.shoulders[1], -d * 6, 14), {
      stretch: clean && f === f1 ? 0.22 : 0, gloveLen: clean && f === f1 ? 1.44 : 1, drive: crossP, sakuga: clean && f === f1,
    }, R);
  } else if (f >= f2 - 12 && f <= f2 + 12 && !evade) {
    // Clinch collar-tie pull into driving body knee!
    const cw = pulse(f, f2 - 12, f2, f2 + 12);
    const cl0 = mix(g0W, [b.shoulders[0][0] - d * 2, Math.max(a.shoulders[0][1] - 4, b.shoulders[0][1] - 2)], cw);
    const cl1 = mix(g1W, [b.head[0] - d * 3, Math.max(a.shoulders[1][1] - 4, b.shoulders[1][1] - 3)], cw);
    setArmAnatomical(a, a0, 0, cl0, plus(a.shoulders[0], -d * 4, 14), R);
    setArmAnatomical(a, a0, 1, cl1, plus(a.shoulders[1], -d * 4, 14), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= f1 - 4 && f <= f2 + 10) { a.expression = 'fierce'; if (f === f1 || f === f2 || f === f2 + 1) a.roar = 1; }
  if (f >= 82) {
    a = blendToIdle(a, aIdle, phase(f, 82, 95));
    b = blendToIdle(b, bIdle, phase(f, 82, 95));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const isKnee = beat.kind === 'knee';
  const point = isKnee ? a.knees[0].slice() : (isTeep ? a.feet[0].slice() : a.fists[1].slice());
  const trail = isKnee && f >= f2 - 4 && f <= f2 + 3 ? [plus(a.hip, d * 4, 16), point] : [];
  let impactFrame = null;
  if (clean && (f === f2 || f === f2 + 1)) impactFrame = { phase: f - f2, ink: '#061524', accent: cfg.accent, rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.18 };
  const defenderFlash = clean ? (f === f1 ? 0.72 : f === f1 + 1 ? 0.32 : f === f2 ? 0.90 : f === f2 + 1 ? 0.44 : 0) : 0;
  const hitstopJitter = clean && ((f >= f1 + 1 && f <= f1 + 3) || (f >= f2 + 1 && f <= f2 + 5)) ? (f % 2 ? 2.1 : -1.8) : 0;
  const defenderSquash = clean && (f === f1 || f === f2) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: flashColorFor(looks[1]), response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 9. C-TIER: sig-g1-mecha-boxing (98F · straight@20, hook@36, high@58)
//    Adaptive 132cm mini-boxer dart-in 1-2 hook -> snappy rising kick!
// ═════════════════════════════════════════════════════════════════════════════
function sigG1MechaBoxing(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, placeLeg, setKickLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 84, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  // Update Digit/Walker beat hand to 0 for foreground near-leg knee (j=0)
  // Extra-close pocket stride for 132cm Unitree G1 with crisp silhouette separation on F36 hook!
  const step1 = Math.round(Math.max(26, baseGap - 48 * Math.min(1.0, aLeg)));
  const step2 = Math.round(Math.max(33, baseGap - 42 * Math.min(1.0, aLeg)));

  const h1 = clean ? (f < 20 ? 0 : f === 20 ? 0.25 : f <= 22 ? 0.85 : pulse(f, 19, 22, 32)) : 0;
  const h2 = clean ? (f < 36 ? 0 : f === 36 ? 0.28 : f <= 40 ? 0.95 : pulse(f, 35, 40, 52)) : 0;
  const h3 = clean ? (f < 58 ? 0 : f === 58 ? 0.30 : f <= 63 ? 1.0 : pulse(f, 57, 63, 78)) : 0;
  const bEv = evade ? phase(f, 16, 25) * (1 - phase(f, 70, 84)) : 0;
  const bGp = guard ? (pulse(f, 20, 23, 30) * 0.5 + pulse(f, 36, 40, 50) + pulse(f, 58, 62, 74)) : 0;

  const bX = b0.hip[0] + d * (clean
    ? (5 * whipEase(phase(f, 21, 27)) + 8 * whipEase(phase(f, 37, 45)) + 20 * whipEase(phase(f, 59, 70))) * (1 - ease(phase(f, 74, 86)))
    : evade ? 26 * bEv : 6 * bGp);
  const bY = b0.hip[1] + (clean ? (2.5 * h1 + 4.0 * h2 + 7.0 * h3 + settleSpring(f, 70, 2.0)) * bLeg : guard ? 3.2 * bGp * bLeg : 0);
  const bLean = clean ? (-8 * h1 - 18 * h2 - 30 * h3) : evade ? -15 * bEv : -6 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? (-14 * h1 - 24 * h2 - 36 * h3) : 0 });
  if (clean && Math.max(h1, h2, h3) > 0.35) snapHead(b, 4.5 * Math.max(h1 * 0.45, h2 * 0.7, h3), -2.2 * h3);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[21, 27, bf0 + d * 5, 3.6], [37, 45, bf0 + d * 13, 3.8], [59, 70, bf0 + d * 33, 4.2], [74, 86, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[23, 29, bf1 + d * 5, 3.6], [39, 47, bf1 + d * 13, 3.8], [61, 72, bf1 + d * 33, 4.2], [76, 88, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[16, 25, bf0 + d * 26, 4.2], [70, 84, bf0, 4.2]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[18, 27, bf1 + d * 26, 4.2], [72, 86, bf1, 4.2]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[36, 43, bf0 + d * 5, 3.8], [58, 66, bf0 + d * 9, 4.0], [72, 84, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[38, 45, bf1 + d * 5, 3.8], [60, 68, bf1 + d * 9, 4.0], [74, 86, bf1, 4.0]], f, R));
  }

  if (guard && f >= 14 && f <= 76) {
    const gw = pulse(f, 14, 20, 76);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && f >= 20 && f <= 78) {
    const outT = ease(phase(f, 70, 78));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 10, -2), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 8, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  const p1 = whipEase(phase(f, 17, 20)) * (1 - ease(phase(f, 22, 29)));
  const p2 = whipEase(phase(f, 33, 36)) * (1 - ease(phase(f, 40, 48)));
  const kickArc = pulse(f, 48, 58, 72);
  const ret = ease(phase(f, 74, 86));

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 2, 15)) + (step2 - step1) * whipEase(phase(f, 24, 34)) + 8 * kickArc) * (1 - ret);
  const aY = a0.hip[1] + (2.4 * p1 + 3.0 * p2 + 1.8 * kickArc) * aLeg;
  const aLean = 9 * p1 + 14 * p2 - 20 * kickArc;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: -aLean * 0.35 });
  if (f >= 32 && f <= 43) a.hipYaw = -0.36 * p2;
  if (f >= 50 && f <= 68) a.hipYaw = -0.44 * kickArc;

  if (f >= 48 && f <= 72) {
    placeLeg(a, a0, 0, [af0 + d * step2, 140.2], 0, true, 18);
    const kY = safeHighKickY(a, aLeg, b);
    const kTarg = clean ? [b.hip[0] - d * 2, kY] : guard ? [b.fists[0][0] - d * 2, kY + 2] : [a.head[0] + d * 34, kY];
    const kProg = f < 55 ? phase(f, 48, 55) * 0.56 : f <= 63 ? 1.0 : 1 - ease(phase(f, 63, 72));
    const chamberPt = [a.hip[0] + d * 10, a.hip[1] - 6];
    const footPt = f < 55 ? mix([af1 + d * (step2 - 4), 137], chamberPt, phase(f, 48, 55)) : mix(chamberPt, kTarg, whipEase(kProg));
    setKickLeg(a, a0, 1, footPt, 24, true, 1.08, kProg * 0.94);
    if (clean && (f === 58 || f === 59)) a.partScales = { 'knees/1': 1.12, 'feet/1': 1.20 };
    ensureShortsSafe(a, a0, 1, false, 16);
  } else {
    applyWalkLeg(a, a0, 0, dashFoot(af0, [[2, 15, af0 + d * step1, 3.8], [24, 34, af0 + d * step2, 3.8], [74, 85, af0, 4.0]], f, R));
    applyWalkLeg(a, a0, 1, dashFoot(af1, [[5, 17, af1 + d * (step1 - 4), 3.8], [26, 36, af1 + d * (step2 - 4), 3.8], [76, 87, af1, 4.0]], f, R));
  }

  const g0W = plus(a.shoulders[0], d * 10, 5), g0P = plus(a.shoulders[0], -d * 3, 15);
  const g1W = plus(a.shoulders[1], d * 8, 4), g1P = plus(a.shoulders[1], -d * 4, 14);
  const g0F = exactGuardFist(a, a0, 0, g0W, g0P, R);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  const jY = safePunchY(a, 0, clean ? b.shoulders[0][1] : a.head[1] + 5, b, 0);
  const hY = safePunchY(a, 1, clean ? b.chin[1] + 3 : a.head[1] + 5, b, 0);
  const jT = clean ? [b.hip[0] - d * 2, jY] : guard ? [b.fists[0][0] - d * 2, jY] : [a.head[0] + d * 24, jY];
  const hT = clean ? [b.hip[0] - d * 1, hY] : guard ? [b.fists[0][0] - d * 2, hY] : [a.head[0] + d * 25, hY];

  if (f >= 16 && f <= 29 && p1 > 0.03) {
    applySigPunch(a, a0, 0, mix(g0F, jT, p1), plus(a.shoulders[0], -d * 6, 14), { stretch: clean && f === 20 ? 0.20 : 0, gloveLen: clean && f === 20 ? 1.40 : 1, drive: p1, sakuga: clean && f === 20 }, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  } else if (f >= 32 && f <= 48 && p2 > 0.03) {
    setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * 4, 7), plus(a.shoulders[0], -d * 3, 15), R);
    applySigPunch(a, a0, 1, mix(g1F, hT, p2), plus(a.shoulders[1], d * 3, 12), { stretch: clean && f === 36 ? 0.24 : 0, gloveLen: clean && f === 36 ? 1.48 : 1, drive: p2, sakuga: clean && f === 36 }, R);
  } else if (f >= 48 && f <= 72) {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, mix(g1W, plus(a.shoulders[1], d * 3, 14), kickArc), mix(g1P, plus(a.shoulders[1], -d * 6, 13), kickArc), R);
  } else {
    setArmAnatomical(a, a0, 0, g0W, g0P, R);
    setArmAnatomical(a, a0, 1, g1W, g1P, R);
  }

  if (f >= 16 && f <= 68) { a.expression = 'fierce'; if (f === 36 || f === 58 || f === 59) a.roar = 1; }
  if (f >= 84) {
    a = blendToIdle(a, aIdle, phase(f, 84, 97));
    b = blendToIdle(b, bIdle, phase(f, 84, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = beat.kind === 'high' ? a.feet[1].slice() : (beat.hand === 1 ? a.fists[1].slice() : a.fists[0].slice());
  const trail = beat.kind === 'high' && f >= 53 && f <= 62 ? [plus(a.hip, d * 10, 8), plus(a.hip, d * 20, -14), point] : [];
  let impactFrame = null;
  if (clean && (f === 58 || f === 59)) impactFrame = { phase: f - 58, ink: '#061524', accent: '#22d3ee', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.24 };
  const defenderFlash = clean ? (f === 20 ? 0.60 : f === 21 ? 0.25 : f === 36 ? 0.78 : f === 37 ? 0.36 : f === 58 ? 0.90 : f === 59 ? 0.44 : 0) : 0;
  const hitstopJitter = clean && ((f >= 37 && f <= 39) || (f >= 59 && f <= 63)) ? (f % 2 ? 2.0 : -1.7) : 0;
  const defenderSquash = clean && (f === 36 || f === 58) ? { sx: 0.87, sy: 1.13 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: flashColorFor(looks[1]), response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// 11. D-TIER: sig-ameca-dramatic-slap (98F · feint@18, hook@42 h5)
//     Theatrical aristocratic stare windup -> stiff open-palm backhand slap!
// ═════════════════════════════════════════════════════════════════════════════
function sigAmecaDramaticSlap(data, looks, f, beat, response, R) {
  const { restPair, rigBody, applyWalkLeg, ensureShortsSafe, blendToIdle, phase, pulse, ease, mix, plus } = R;
  const [a0, b0] = restPair(data, looks);
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';
  const d = a0.d || 1;
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const [aIdle, bIdle] = getIdleEnds(data, looks, f, 82, R);

  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const step1 = Math.round(Math.max(24, baseGap - 50 * Math.min(1.0, aLeg)));

  const slHit = clean ? (f < 42 ? 0 : f === 42 ? 0.30 : f <= 47 ? 1.0 : pulse(f, 41, 47, 66)) : 0;
  const bEv = evade ? phase(f, 34, 42) * (1 - phase(f, 68, 82)) : 0;
  const bGp = guard ? pulse(f, 41, 46, 58) : 0;

  const bX = b0.hip[0] + d * (clean ? 15 * whipEase(phase(f, 43, 55)) * (1 - ease(phase(f, 68, 82))) : evade ? 24 * bEv : 5 * bGp);
  const bY = b0.hip[1] + (clean ? (3.5 * slHit + settleSpring(f, 56, 1.5)) * bLeg : guard ? 2.5 * bGp * bLeg : 0);
  const bLean = clean ? -22 * slHit : evade ? -14 * bEv : -5 * bGp;
  let b = rigBody(b0, [bX, bY], bLean, { headDelta: clean ? -32 * slHit : 0 });
  if (clean && slHit > 0.35) snapHead(b, 4.5 * slHit, -1.6 * slHit);

  if (clean) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[43, 55, bf0 + d * 15, 3.8], [68, 82, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[45, 57, bf1 + d * 15, 3.8], [70, 84, bf1, 4.0]], f, R));
  } else if (evade) {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[34, 42, bf0 + d * 24, 4.0], [68, 82, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[36, 44, bf1 + d * 24, 4.0], [70, 84, bf1, 4.0]], f, R));
  } else {
    applyWalkLeg(b, b0, 0, dashFoot(bf0, [[42, 49, bf0 + d * 5, 3.8], [66, 78, bf0, 4.0]], f, R));
    applyWalkLeg(b, b0, 1, dashFoot(bf1, [[44, 51, bf1 + d * 5, 3.8], [68, 80, bf1, 4.0]], f, R));
  }

  if (guard && f >= 35 && f <= 62) {
    const gw = pulse(f, 35, 42, 62);
    blendDefArmsToIdle(b, b0, plus(b.head, -d * 9, 4), plus(b.shoulders[0], d * 6, 12), plus(b.head, -d * 13, 3), plus(b.shoulders[1], d * 5, 13), 1 - gw, R);
    if (gw > 0.25) b.expression = 'fierce';
  } else if (clean && slHit > 0.15) {
    const outT = ease(phase(f, 58, 68));
    blendDefArmsToIdle(b, b0, plus(b.shoulders[0], -d * 9, -1), plus(b.shoulders[0], d * 5, 13), plus(b.shoulders[1], -d * 7, 5), plus(b.shoulders[1], d * 6, 15), outT, R);
    b.hurt = 1; b.expression = 'hurt';
  } else {
    idleDefGuard(b, b0, R);
  }

  // Slow haughty theatrical coil (F8..35) -> sharp stiff open-palm backhand slap (F42) -> aristocratic recoil!
  const wind = coilEase(phase(f, 8, 34)) * (1 - phase(f, 36, 40));
  const slap = whipEase(phase(f, 38, 42)) * (1 - ease(phase(f, 47, 64)));
  const ret = ease(phase(f, 68, 82));

  const aX = a0.hip[0] + d * (step1 * whipEase(phase(f, 6, 30)) + 4 * slap) * (1 - ret);
  const aY = a0.hip[1] + (-1.5 * wind + 2.0 * slap) * aLeg;
  const aLean = -8 * wind + 11 * slap;
  let a = rigBody(a0, [aX, aY], aLean, { headDelta: 6 * wind - 4 * slap });
  a.hipYaw = 0.24 * wind - 0.34 * slap;
  a.handGrip = [0.58, 0.78]; // Open aristocratic palm slap!
  a.backhand = slap;

  applyWalkLeg(a, a0, 0, dashFoot(af0, [[6, 28, af0 + d * step1, 3.8], [68, 81, af0, 4.0]], f, R));
  applyWalkLeg(a, a0, 1, dashFoot(af1, [[9, 31, af1 + d * (step1 - 4), 3.8], [71, 84, af1, 4.0]], f, R));

  const g0W = plus(a.shoulders[0], d * 7, 10), g0P = plus(a.shoulders[0], -d * 4, 17);
  const g1W = plus(a.shoulders[1], d * 9, 6), g1P = plus(a.shoulders[1], -d * 4, 15);
  const g1F = exactGuardFist(a, a0, 1, g1W, g1P, R);

  // Rear arm stays poised dramatically by chest while lead arm coils across chest then whips into backhand slap!
  setArmAnatomical(a, a0, 0, plus(a.shoulders[0], d * (6 - 3 * wind), 10 - 2 * wind), g0P, R);
  if (f >= 36 && f <= 64 && slap > 0.03) {
    const ty = safePunchY(a, 1, clean ? b.chin[1] + 0.5 : a.head[1] + 6, b, 0);
    const sTarg = clean ? [b.head[0] - d * 1.0, ty] : guard ? [b.fists[0][0] - d * 2, ty] : [a.head[0] + d * 27, ty];
    applySigPunch(a, a0, 1, mix(g1F, sTarg, slap), plus(a.shoulders[1], d * 3, 13), {
      stretch: clean && f === 42 ? 0.18 : 0, gloveLen: clean && f === 42 ? 1.38 : 1, gloveWid: clean && f === 42 ? 1.24 : 1,
      drive: slap, sakuga: clean && f === 42,
    }, R);
  } else {
    const wPos = mix(g1W, plus(a.shoulders[1], -d * 5, 4), wind);
    setArmAnatomical(a, a0, 1, wPos, plus(a.shoulders[1], -d * 6, 15), R);
  }

  // Dramatic Ameca facial acting!
  if (f >= 12 && f <= 58) { a.expression = 'stare'; if (f >= 40 && f <= 48) a.roar = 1; }
  if (f >= 82) {
    a = blendToIdle(a, aIdle, phase(f, 82, 97));
    b = blendToIdle(b, bIdle, phase(f, 82, 97));
    ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
  }
  enforcePairElbows(a, a0, b, b0, R);

  const point = a.fists[1].slice();
  const trail = f >= 39 && f <= 46 ? [plus(a.shoulders[1], -d * 4, 4), plus(a.head, d * 10, 4), point] : [];
  let impactFrame = null;
  if (clean && (f === 42 || f === 43)) impactFrame = { phase: f - 42, ink: '#061524', accent: '#cbd5e1', rim: '#ffffff', cx: point[0], cy: point[1], rot: -0.14 };
  const defenderFlash = clean ? (f === 42 ? 0.80 : f === 43 ? 0.36 : 0) : 0;
  const hitstopJitter = clean && f >= 43 && f <= 46 ? (f % 2 ? 1.9 : -1.6) : 0;
  const defenderSquash = clean && f === 42 ? { sx: 0.90, sy: 1.10 } : null;
  return { poses: [a, b], point, trail, impactFrame, hitstopJitter, defenderSquash, defenderFlash, defenderFlashColor: flashColorFor(looks[1]), response, order: [1, 0], layers: [[1, 63], [0, 63]] };
}

// ═════════════════════════════════════════════════════════════════════════════
// DISPATCHER
// ═════════════════════════════════════════════════════════════════════════════
export function sampleHumanoidSignatures(data, looks, skill, f, beat, response, R) {
  switch (skill.id) {
    case 'sig-t800-capoeira-blitz':
      return sigT800CapoeiraBlitz(data, looks, f, beat, response, R);
    case 'sig-h12-360nm-kick':
      return sigH12360NmKick(data, looks, f, beat, response, R);
    case 'sig-se01-gait-combo':
      return buildThreeHitStrike({ count: 96, frames: [22, 40, 60], hands: [0, 1, 0], types: ['body', 'upper', 'straight'], accent: '#38bdf8', soft: false, openPalms: false }, data, looks, f, beat, response, R);
    case 'sig-apollo-heavy-press':
      return sigApolloHeavyPress(data, looks, f, beat, response, R);
    case 'sig-figure02-factory-12':
      return buildThreeHitStrike({ count: 96, frames: [18, 34, 54], hands: [0, 1, 0], types: ['straight', 'straight', 'hook'], accent: '#f43f5e', soft: false, openPalms: false }, data, looks, f, beat, response, R);
    case 'sig-optimus-precision-jab':
      return buildThreeHitStrike({ count: 94, frames: [16, 28, 46], hands: [0, 0, 1], types: ['straight', 'straight', 'straight'], accent: '#f59e0b', soft: false, openPalms: false }, data, looks, f, beat, response, R);
    case 'sig-digit-crane-teep':
      return buildSetupToKnee({ f1: 24, f2: 52, setupKind: 'front', accent: '#14b8a6' }, data, looks, f, beat, response, R);
    case 'sig-walker-dual-thrust':
      return buildSetupToKnee({ f1: 22, f2: 48, setupKind: 'straight', accent: '#38bdf8' }, data, looks, f, beat, response, R);
    case 'sig-g1-mecha-boxing':
      return sigG1MechaBoxing(data, looks, f, beat, response, R);
    case 'sig-neo-soft-flurry':
      return buildThreeHitStrike({ count: 94, frames: [18, 30, 44], hands: [0, 1, 0], types: ['straight', 'straight', 'straight'], accent: '#fcd34d', soft: true, openPalms: true }, data, looks, f, beat, response, R);
    case 'sig-ameca-dramatic-slap':
      return sigAmecaDramaticSlap(data, looks, f, beat, response, R);
    default:
      return null;
  }
}
