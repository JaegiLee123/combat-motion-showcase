// ko-poses.js — Official KO Collapse & Unconscious Mat Pose Registry (Single Source of Truth)
//
// GOVERNANCE RULE (2026-12-05 Director Approved Pool Lock):
// - Production skills/duels may ONLY use presets listed in APPROVED_KO_PRESET_IDS (6-pose Official Pool).
// - Approved Official Variation Pool (6):
//     #1 KO_01_BROKEN_SPRING_SUPINE  (정통 앙와위)
//     #2 KO_02_PRONE_FACEPLANT       (안면 페이스플랜트 엎드림)
//     #4 KO_04_SIDE_CRUMPLE_SLEEP    (팔베개 꿀잠 실신)
//     #6 KO_06_STANKY_FOLD_LEG       (스탱키 레그 접힘 붕괴)
//     #9 KO_09_OVEREEM_STIFF_PLANK   (오브레임 발끝 경직 대자)
//    #10 KO_10_YAMCHA_CRATER_MEME    (야무치 크레이터 웅크림)
// - Excluded / Rejected (#3, #5, #7, #8) are permanently blocked by v3 hardgate H4
//   (anti-gravity skyward arms/knees or non-collapsed upright seated torso) and kept ONLY as negative reference.
// - Every approved KO MUST satisfy: full flat collapse (|lean|>=70deg), head resting on MAT_Y=141,
//   gravity-pulled limbs (fistY>=MAT_Y-33, kneeY>=MAT_Y-24.5), natural pelvis (supine [-78,-48] / prone [48,76]),
//   non-sliced feet, and 0 behind-skull ponytail gloves.

import { local, MAT_Y as BUILD_MAT_Y, torsoPoint } from './build.js?v=20261219_224021_gemini';

export const APPROVED_KO_PRESET_IDS = Object.freeze([
  'KO_01_BROKEN_SPRING_SUPINE',
  'KO_02_PRONE_FACEPLANT',
  'KO_04_SIDE_CRUMPLE_SLEEP',
  'KO_06_STANKY_FOLD_LEG',
  'KO_09_OVEREEM_STIFF_PLANK',
  'KO_10_YAMCHA_CRATER_MEME',
]);

export function isApprovedKoPreset(id) {
  return APPROVED_KO_PRESET_IDS.includes(id);
}

// Deterministic variation selector across the 6 officially approved KO poses
export function pickApprovedKoPreset(seed = 0) {
  const n = APPROVED_KO_PRESET_IDS.length;
  const idx = ((Math.floor(Number(seed) || 0) % n) + n) % n;
  return APPROVED_KO_PRESET_IDS[idx];
}

export const KO_POSE_CATALOG = [
  {
    id: 'KO_01_BROKEN_SPRING_SUPINE',
    num: 1,
    status: 'APPROVED',
    category: '공식 바리에이션 풀 · 정통 KO',
    nameKo: '① 브로큰 스프링 앙와위',
    badge: '공식 풀 1호',
    descKo: '디렉터 합격 정본. 뒤통수·어깨·등·팔꿈치가 매트 그림자에 밀착되고, 앞무릎은 힘없이 세워진 채 뒷다리가 뻗는 정통 UFC 헤비급 앙와위 KO.',
    memeTag: null,
  },
  {
    id: 'KO_02_PRONE_FACEPLANT',
    num: 2,
    status: 'APPROVED',
    category: '공식 바리에이션 풀 · 정통 MMA KO',
    nameKo: '② 안면 페이스플랜트 (엎드림)',
    badge: '공식 풀 등록',
    descKo: '전진 관성 속 정타에 무너져 뺨·이마와 가슴이 매트에 꽂히는 엎드린 실신. 한 팔은 옆구리·다른 팔은 매트 안쪽 3/4 깊이로 안착.',
    memeTag: null,
  },
  {
    id: 'KO_03_FENCING_RESPONSE',
    num: 3,
    status: 'EXCLUDED',
    category: '탈락 아카이브 (v3 차단)',
    nameKo: '③ 펜싱 리스폰스 (뇌간 경직)',
    badge: '탈락 · 공중 팔',
    descKo: '앞팔이 중력을 거슬러 허공(y=93.7)으로 치솟아 디렉터 심사 탈락. v3 H4 공중 팔 금지 기준(fistY≥108)으로 영구 차단.',
    memeTag: '탈락 · 공중 팔 금지',
    excludeReasonKo: '실신 상태에서 팔이 허공으로 치솟음 (fistY < 108)',
  },
  {
    id: 'KO_04_SIDE_CRUMPLE_SLEEP',
    num: 4,
    status: 'APPROVED',
    category: '공식 바리에이션 풀 · 정통 MMA KO',
    nameKo: '④ 팔베개 꿀잠 실신',
    badge: '공식 풀 등록',
    descKo: '앞으로 무너지며 접힌 팔 위에 뺨을 대고 잠든 것처럼 웅크리는 "Good Night" 측면 숙면 KO. 얼굴이 100% 개방되고 양무릎이 느슨히 접힘.',
    memeTag: '꿀잠 / Good Night',
  },
  {
    id: 'KO_05_SEATED_SLUMP_ROCKHOLD',
    num: 5,
    status: 'EXCLUDED',
    category: '탈락 아카이브 (v3 차단)',
    nameKo: '⑤ 락홀드 멍때림 주저앉기',
    badge: '탈락 · 상체 직립',
    descKo: '상체와 머리가 매트에 눕지 않고 세워져 있어(lean=-30°, headY=103) 디렉터 심사 탈락. v3 H4 완전 매트 붕괴 기준(|lean|≥70°)으로 영구 차단.',
    memeTag: '탈락 · 완전 눕힘 필수',
    excludeReasonKo: '상체가 매트에 완전히 무너지지 않음 (|lean| < 70°)',
  },
  {
    id: 'KO_06_STANKY_FOLD_LEG',
    num: 6,
    status: 'APPROVED',
    category: '공식 바리에이션 풀 · 정통 MMA KO',
    nameKo: '⑥ 스탱키 레그 접힘 붕괴',
    badge: '공식 풀 등록',
    descKo: '하체 힘이 순식간에 풀려 앞다리 종아리가 엉덩이 밑으로 깊게 접힌 채 뒤로 쓰러진 KO. 앞팔은 매트 바닥 앞쪽으로 힘없이 펼쳐짐.',
    memeTag: '크로캅 / 곤자가 붕괴',
  },
  {
    id: 'KO_07_PESANGGU_EXIT_MEME',
    num: 7,
    status: 'EXCLUDED',
    category: '탈락 아카이브 (v3 차단)',
    nameKo: '⑦ 페상구 (비상구 표지판 밈)',
    badge: '탈락 · 공중 팔/무릎',
    descKo: '질주 픽토그램 연출상 뒷팔(y=96.8)과 앞무릎(y=113.5)이 허공에 떠 있어 디렉터 심사 탈락. v3 H4 공중 사지 금지 기준으로 영구 차단.',
    memeTag: '탈락 · 공중 사지 금지',
    excludeReasonKo: '팔·무릎이 허공에 과도하게 들림 (fistY < 108, kneeY < 116.5)',
  },
  {
    id: 'KO_08_JOHNNY_WALKER_STARFISH',
    num: 8,
    status: 'EXCLUDED',
    category: '탈락 아카이브 (v3 차단)',
    nameKo: '⑧ 조니 워커 예술 점수 10점 실신',
    badge: '탈락 · 공중 팔',
    descKo: '뒷팔이 하늘로 직선 뻗어(y=88.1) 중력에 어색해 디렉터 심사 탈락. v3 H4 공중 팔 금지 기준(fistY≥108)으로 영구 차단.',
    memeTag: '탈락 · 공중 팔 금지',
    excludeReasonKo: '실신 팔이 하늘로 뻗음 (fistY < 108)',
  },
  {
    id: 'KO_09_OVEREEM_STIFF_PLANK',
    num: 9,
    status: 'APPROVED',
    category: '공식 바리에이션 풀 · 실신 아티스트 밈',
    nameKo: '⑨ 오브레임 발끝 경직 대자',
    badge: '공식 풀 · 밈',
    descKo: '원조 실신 아티스트 오브레임(vs 은가누) 오마주. 양다리가 발끝까지 뻣뻣하게 뻗어 매트에 납작 눕고 양팔도 몸통 옆으로 길게 굳은 대자 실신.',
    memeTag: '실신 아티스트 · 오브레임',
  },
  {
    id: 'KO_10_YAMCHA_CRATER_MEME',
    num: 10,
    status: 'APPROVED',
    category: '공식 바리에이션 풀 · 실신 아티스트 밈',
    nameKo: '⑩ 야무치 크레이터 웅크림',
    badge: '공식 풀 · 밈',
    descKo: '만화·격투 밈의 전설 "야무치 포즈". 옆얼굴을 매트에 묻고 앞무릎을 복부 쪽으로 말아 올린 채 꺾인 앞팔과 함께 완전히 널브러진 실신.',
    memeTag: '실신 밈 · 야무치',
  },
];

const SUPINE_BACK_EDGE = [[-9, -22], [-13, -17], [-11, -10], [-9, -3], [-7, 3], [2, 6]];
const PRONE_FRONT_EDGE = [[8, -22], [11, -16], [10, -9], [8, -2], [6, 4], [-2, 6]];
const FOOT_EDGE = [
  [-4.4, -4.8], [-2.8, -6.2], [-0.6, -6.1], [1.1, -4.7],
  [5.6, -1.1], [9.4, 0.5], [9.0, 1.7], [7.0, 2.6],
  [3.4, 2.9], [-3.7, 2.8], [-5.0, 1.7], [-5.1, -0.2],
];

function buildHeelRestSole(d, scale, heelPt, pitchDeg) {
  const rot0 = local([0, 0], d, pitchDeg);
  const [hx, hy] = rot0(-4 * scale, 0.3 * scale);
  const orig = [heelPt[0] - hx, heelPt[1] - hy];
  const sole = (u, v) => local(orig, d, pitchDeg)(u * scale, v * scale);
  return { orig, pitch: pitchDeg, sole };
}

// Rigid-body grounded foot for ANY pitch (supine, prone +165deg, seated 0deg) with 0px vertex slicing!
function buildMatRestSole(d, scale, footCenterX, pitchDeg, floorY = BUILD_MAT_Y - 0.3) {
  const rot0 = local([0, 0], d, pitchDeg);
  const maxV = Math.max(...FOOT_EDGE.map(([u, v]) => rot0(u * scale, v * scale)[1]));
  const orig = [footCenterX, floorY - maxV];
  const sole = (u, v) => local(orig, d, pitchDeg)(u * scale, v * scale);
  return { orig, pitch: pitchDeg, sole };
}

function extractSoleParams(sole, d) {
  const o = sole(0, 0);
  const x1 = sole(1, 0);
  const pitch = Math.atan2(x1[1] - o[1], d * (x1[0] - o[0])) * 180 / Math.PI;
  return { orig: o, pitch };
}

function settleTorsoToMat(b0, curHipX, curHipY, curLeanDelta, curPelvDelta, curHeadDelta, tFall, isProne, floorMargin, R) {
  const { rigBody } = R;
  const d = b0.d || -1;
  const pose = rigBody(b0, [curHipX, curHipY], curLeanDelta, { pelvisDelta: curPelvDelta, headDelta: curHeadDelta });
  const edge = isProne ? PRONE_FRONT_EDGE : SUPINE_BACK_EDGE;
  const lowestY = Math.max(...edge.map(([x, y]) => torsoPoint(pose, x, y)[1]));
  const settleY = (BUILD_MAT_Y - floorMargin - lowestY) * tFall;
  if (Math.abs(settleY) > 0.01 && tFall > 0.01) {
    pose.hip = [pose.hip[0], pose.hip[1] + settleY];
    pose.head = [pose.head[0], pose.head[1] + settleY];
    pose.chin = [pose.chin[0], pose.chin[1] + settleY];
    pose.shoulders = pose.shoulders.map(pt => [pt[0], pt[1] + settleY]);
    pose.roots = pose.roots.map(pt => [pt[0], pt[1] + settleY]);
    pose.belt = local(pose.hip, d, pose.pelvis);
  }
  return pose;
}

// ── Official Preset #1 (APPROVED): Pixel-exact locked KO_01_BROKEN_SPRING_SUPINE ──
function buildApprovedBrokenSpringSupine(b0, startPose, f, fallStart, landFrame, R) {
  const { setArmFlush, ease, lerp, mix, dist, clamp } = R;
  const d = b0.d || -1;
  const bLeg = b0.size?.leg || 1;
  const rawP = clamp((f - fallStart) / Math.max(1, landFrame - fallStart), 0, 1);

  const tHip = ease(clamp(rawP / 0.80, 0, 1));
  const tFall = ease(clamp((rawP - 0.04) / 0.78, 0, 1));
  const tHead = ease(clamp((rawP - 0.10) / 0.78, 0, 1));
  const bounce = rawP > 0.78 && rawP < 1.0 ? Math.sin(clamp((rawP - 0.78) / 0.22, 0, 1) * Math.PI) * 2.2 : 0;

  const landHipX = startPose.hip[0] - d * 17 * bLeg;
  const landHipY = BUILD_MAT_Y - 12.0;
  const curHipX = lerp(startPose.hip[0], landHipX, tHip);
  const curHipY = lerp(startPose.hip[1], landHipY, tHip * tHip * (2 - tHip)) - bounce * 0.45;

  const startLeanDelta = (startPose.lean ?? b0.lean) - b0.lean;
  const startPelvDelta = (startPose.pelvis ?? b0.pelvis) - b0.pelvis;
  const startHeadDelta = (startPose.angle ?? b0.angle) - (b0.angle + startLeanDelta);
  const targetLeanDelta = -87 - b0.lean;
  const targetPelvDelta = -68 - b0.pelvis;
  const targetHeadDelta = -96 - (b0.angle + targetLeanDelta);

  const curLeanDelta = lerp(startLeanDelta, targetLeanDelta, tFall);
  const curPelvDelta = lerp(startPelvDelta, targetPelvDelta, tFall);
  const curHeadDelta = lerp(startHeadDelta, targetHeadDelta, tHead);

  const b = settleTorsoToMat(b0, curHipX, curHipY, curLeanDelta, curPelvDelta, curHeadDelta, tFall, false, 0.8, R);
  const bLandRef = settleTorsoToMat(b0, landHipX, landHipY, targetLeanDelta, targetPelvDelta, targetHeadDelta, 1, false, 0.8, R);

  const sh0TargetY = Math.min(bLandRef.shoulders[0][1], BUILD_MAT_Y - 6.0);
  const sh1TargetY = Math.max(bLandRef.shoulders[1][1], BUILD_MAT_Y - 15.0);
  b.shoulders[0] = [b.shoulders[0][0], lerp(b.shoulders[0][1], sh0TargetY, tFall) - bounce * 0.7];
  b.shoulders[1] = [b.shoulders[1][0], lerp(b.shoulders[1][1], sh1TargetY, tFall) - bounce * 0.9];
  const landSh0 = [bLandRef.shoulders[0][0], sh0TargetY];
  const landSh1 = [bLandRef.shoulders[1][0], sh1TargetY];

  const headRestY = BUILD_MAT_Y - 12.4 * (b.size?.head || 1);
  if (b.head[1] > headRestY) {
    const dy = headRestY - b.head[1];
    b.head[1] += dy; b.chin[1] += dy;
  } else if (tHead > 0.01) {
    const dy = (headRestY - b.head[1]) * tHead * tHead;
    b.head[1] += dy; b.chin[1] += dy;
  }
  if (bounce > 0.01) {
    b.head[1] -= bounce * 1.1;
    b.chin[1] -= bounce * 1.1;
  }

  const kLand = [
    [landHipX + d * 15.5 * bLeg, BUILD_MAT_Y - 18.2],
    [landHipX + d * 22.0 * bLeg, BUILD_MAT_Y - 7.8],
  ];
  const heelLand = [
    [landHipX + d * 24.0 * bLeg, BUILD_MAT_Y - 0.3],
    [landHipX + d * 39.5 * bLeg, BUILD_MAT_Y - 0.3],
  ];
  const pitchLand = [-6, -50];

  for (let j = 0; j < 2; j++) {
    const scale = b.size.foot * (j === 0 ? 1 : 0.93);
    const st = extractSoleParams(startPose.soles[j], d);
    const rest = buildHeelRestSole(d, scale, heelLand[j], pitchLand[j]);
    let curPitch = lerp(st.pitch, rest.pitch, tFall);
    let curOrig = mix(st.orig, rest.orig, tFall);
    const testSole = (u, v) => local(curOrig, d, curPitch)(u * scale, v * scale);
    const maxY = Math.max(testSole(-4, 0.3)[1], testSole(4, 2.3)[1], testSole(9, 1.0)[1]);
    if (maxY > BUILD_MAT_Y - 0.2) {
      curOrig = [curOrig[0], curOrig[1] - (maxY - (BUILD_MAT_Y - 0.2))];
    }
    const finalSole = (u, v) => local(curOrig, d, curPitch)(u * scale, v * scale);
    const curKnee = mix(startPose.knees[j], kLand[j], tFall);
    b.knees[j] = [curKnee[0], Math.min(BUILD_MAT_Y - 6.8, curKnee[1]) - bounce * (j === 0 ? 0.8 : 0.4)];
    b.soles[j] = finalSole;
    b.ankles[j] = finalSole(-1.45, -4.9);
    b.feet[j] = finalSole(0, 0);
  }

  const u0 = dist(b0.shoulders[0], b0.elbows[0]), f0 = dist(b0.elbows[0], b0.hands[0]);
  const u1 = dist(b0.shoulders[1], b0.elbows[1]), f1 = dist(b0.elbows[1], b0.hands[1]);
  // Grounded gravity-pulled arms (2026-12-08 Park red-glove fix):
  //   - Near arm rests limp along thigh/mat (0 spiky below-mat elbow poke, fistY ~ 132)
  //   - Far arm sinks naturally beside ribs/mat (fistY >= 121, 0 floating chest glove!)
  const wLand = [
    [landSh0[0] + d * (u0 + f0) * 0.66, BUILD_MAT_Y - 8.5],
    [landSh1[0] + d * (u1 + f1) * 0.68, BUILD_MAT_Y - 17.5],
  ];
  const elLandPole = [
    [landSh0[0] + d * u0 * 0.30, BUILD_MAT_Y - 3.2],
    [landSh1[0] + d * u1 * 0.28, BUILD_MAT_Y - 13.0],
  ];
  for (let j = 0; j < 2; j++) {
    const wCur = mix(startPose.hands[j], wLand[j], tFall);
    const poleCur = mix(startPose.elbows[j], elLandPole[j], tFall);
    if (bounce > 0.01) {
      wCur[1] -= bounce * 1.2;
      poleCur[1] -= bounce * 0.6;
    }
    setArmFlush(b, b0, j, wCur, poleCur);
  }

  b.matContact = tFall;
  b.grip = lerp(startPose.grip ?? 0.6, 0.35, tFall);
  b.hurt = 1;
  b.expression = f >= fallStart + 3 ? 'unconscious' : 'hurt';
  b.koPresetId = 'KO_01_BROKEN_SPRING_SUPINE';
  b.koPresetApproved = true;
  b.koSettled = rawP >= 1.0;
  b.koBouncing = bounce > 0.01;
  return b;
}

// ── Generic Parameterized Gravity-Valid KO Builder for Candidates #2..#10 ──
// Guarantees 100% continuous fall from startPose, bidirectional MAT_Y=141 grounding,
// non-sliced rigid feet, valid elbow/wrist IK, and 0 behind-skull ponytail gloves.
function buildCandidateKoPose(b0, startPose, f, fallStart, landFrame, R, spec) {
  const { setArmFlush, ease, lerp, mix, dist, clamp } = R;
  const d = b0.d || -1;
  const bLeg = b0.size?.leg || 1;
  const bHead = b0.size?.head || 1;
  const rawP = clamp((f - fallStart) / Math.max(1, landFrame - fallStart), 0, 1);

  const tHip = ease(clamp(rawP / 0.80, 0, 1));
  const tFall = ease(clamp((rawP - 0.04) / 0.78, 0, 1));
  const tHead = ease(clamp((rawP - 0.10) / 0.78, 0, 1));
  const bounce = rawP > 0.78 && rawP < 1.0
    ? Math.sin(clamp((rawP - 0.78) / 0.22, 0, 1) * Math.PI) * (spec.bounceAmp ?? 2.2)
    : 0;

  const isProne = Boolean(spec.prone);
  const isSeated = Boolean(spec.seated);
  const landHipX = startPose.hip[0] + d * (spec.hipShiftD ?? -17) * bLeg;
  const landHipY = BUILD_MAT_Y - (spec.hipAboveMat ?? 12.0);
  const curHipX = lerp(startPose.hip[0], landHipX, tHip);
  const curHipY = lerp(startPose.hip[1], landHipY, tHip * tHip * (2 - tHip)) - bounce * 0.45;

  const startLeanDelta = (startPose.lean ?? b0.lean) - b0.lean;
  const startPelvDelta = (startPose.pelvis ?? b0.pelvis) - b0.pelvis;
  const startHeadDelta = (startPose.angle ?? b0.angle) - (b0.angle + startLeanDelta);
  const targetLeanDelta = spec.lean - b0.lean;
  const targetPelvDelta = spec.pelvis - b0.pelvis;
  const targetHeadDelta = spec.headAngle - (b0.angle + targetLeanDelta);

  const curLeanDelta = lerp(startLeanDelta, targetLeanDelta, tFall);
  const curPelvDelta = lerp(startPelvDelta, targetPelvDelta, tFall);
  const curHeadDelta = lerp(startHeadDelta, targetHeadDelta, tHead);

  let b, bLandRef;
  if (isSeated) {
    // Seated slump (Rockhold): hip itself rests ON MAT_Y - 7.5 (glutes solidly planted on canvas, upper torso reclined!)
    const { rigBody } = R;
    b = rigBody(b0, [curHipX, curHipY], curLeanDelta, { pelvisDelta: curPelvDelta, headDelta: curHeadDelta });
    bLandRef = rigBody(b0, [landHipX, landHipY], targetLeanDelta, { pelvisDelta: targetPelvDelta, headDelta: targetHeadDelta });
  } else {
    const margin = spec.floorMargin ?? 0.8;
    b = settleTorsoToMat(b0, curHipX, curHipY, curLeanDelta, curPelvDelta, curHeadDelta, tFall, isProne, margin, R);
    bLandRef = settleTorsoToMat(b0, landHipX, landHipY, targetLeanDelta, targetPelvDelta, targetHeadDelta, 1, isProne, margin, R);
  }

  // Shoulders
  const sh0Y = spec.sh0MaxY != null ? Math.min(bLandRef.shoulders[0][1], BUILD_MAT_Y - spec.sh0MaxY) : bLandRef.shoulders[0][1];
  const sh1Y = spec.sh1MinY != null ? Math.max(bLandRef.shoulders[1][1], BUILD_MAT_Y - spec.sh1MinY) : bLandRef.shoulders[1][1];
  b.shoulders[0] = [b.shoulders[0][0], lerp(b.shoulders[0][1], sh0Y, tFall) - bounce * 0.65];
  b.shoulders[1] = [b.shoulders[1][0], lerp(b.shoulders[1][1], sh1Y, tFall) - bounce * 0.85];
  const landSh0 = [bLandRef.shoulders[0][0], sh0Y];
  const landSh1 = [bLandRef.shoulders[1][0], sh1Y];

  // Head grounding (for supine & prone — seated keeps head naturally atop slumped torso!)
  if (!isSeated) {
    const headRestY = BUILD_MAT_Y - (spec.headRadius ?? 12.4) * bHead;
    if (b.head[1] > headRestY) {
      const dy = headRestY - b.head[1];
      b.head[1] += dy; b.chin[1] += dy;
    } else if (tHead > 0.01) {
      const dy = (headRestY - b.head[1]) * tHead * tHead;
      b.head[1] += dy; b.chin[1] += dy;
    }
    if (spec.headShiftD) {
      const hxOff = d * spec.headShiftD * tHead;
      b.head[0] += hxOff; b.chin[0] += hxOff;
    }
    if (bounce > 0.01) {
      b.head[1] -= bounce * 1.05;
      b.chin[1] -= bounce * 1.05;
    }
  }

  // Legs & Rigid Non-Sliced Feet
  const kLand = spec.knees(landHipX, d, bLeg);
  const fSpecs = spec.feet(landHipX, d, bLeg);
  for (let j = 0; j < 2; j++) {
    const scale = b.size.foot * (j === 0 ? 1 : 0.93);
    const st = extractSoleParams(startPose.soles[j], d);
    const fs = fSpecs[j];
    const rest = fs.mode === 'heel'
      ? buildHeelRestSole(d, scale, [fs.x, BUILD_MAT_Y - (fs.floorOff ?? 0.3)], fs.pitch)
      : buildMatRestSole(d, scale, fs.x, fs.pitch, BUILD_MAT_Y - (fs.floorOff ?? 0.3));
    let curPitch = lerp(st.pitch, rest.pitch, tFall);
    let curOrig = mix(st.orig, rest.orig, tFall);
    // Rigid-body mat clearance (never flattens/slices foot polygon!)
    const rotT = local(curOrig, d, curPitch);
    const maxY = Math.max(...FOOT_EDGE.map(([u, v]) => rotT(u * scale, v * scale)[1]));
    if (maxY > BUILD_MAT_Y - 0.2) {
      curOrig = [curOrig[0], curOrig[1] - (maxY - (BUILD_MAT_Y - 0.2))];
    }
    const finalSole = (u, v) => local(curOrig, d, curPitch)(u * scale, v * scale);
    const curKnee = mix(startPose.knees[j], kLand[j], tFall);
    const minKneeClear = spec.minKneeClear ?? 6.5;
    b.knees[j] = [curKnee[0], Math.min(BUILD_MAT_Y - minKneeClear, curKnee[1]) - bounce * (j === 0 ? 0.7 : 0.35)];
    b.soles[j] = finalSole;
    b.ankles[j] = finalSole(-1.45, -4.9);
    b.feet[j] = finalSole(0, 0);
  }

  // Arms (Guaranteed anatomical elbow/wrist continuity + zero behind-skull ponytail!)
  const u0 = dist(b0.shoulders[0], b0.elbows[0]), f0 = dist(b0.elbows[0], b0.hands[0]);
  const u1 = dist(b0.shoulders[1], b0.elbows[1]), f1 = dist(b0.elbows[1], b0.hands[1]);
  const { wLand, elLandPole } = spec.arms(landSh0, landSh1, landHipX, d, u0 + f0, u1 + f1, u0, u1);
  for (let j = 0; j < 2; j++) {
    const wCur = mix(startPose.hands[j], wLand[j], tFall);
    const poleCur = mix(startPose.elbows[j], elLandPole[j], tFall);
    if (bounce > 0.01) {
      wCur[1] -= bounce * 1.1;
      poleCur[1] -= bounce * 0.5;
    }
    setArmFlush(b, b0, j, wCur, poleCur);
  }

  b.matContact = isSeated ? tFall * 0.92 : tFall;
  b.grip = lerp(startPose.grip ?? 0.6, spec.grip ?? 0.35, tFall);
  b.hurt = 1;
  b.expression = f >= fallStart + 3 ? (spec.expression ?? 'unconscious') : 'hurt';
  b.koPresetId = spec.id;
  b.koPresetApproved = APPROVED_KO_PRESET_IDS.includes(spec.id);
  b.koSettled = rawP >= 1.0;
  b.koBouncing = bounce > 0.01;
  return b;
}

const CANDIDATE_SPECS = {
  // ② Prone Faceplant (엎드려 안면 실신 — 정통 MMA)
  KO_02_PRONE_FACEPLANT: {
    id: 'KO_02_PRONE_FACEPLANT',
    prone: true,
    lean: 84,
    pelvis: 66,
    headAngle: 76,
    hipShiftD: 6,
    hipAboveMat: 12.5,
    floorMargin: 1.0,
    headRadius: 11.8,
    minKneeClear: 5.5,
    sh0MaxY: 7.5,
    sh1MinY: 14.0,
    grip: 0.25,
    knees: (hx, d, leg) => [
      [hx - d * 19.5 * leg, BUILD_MAT_Y - 7.0],
      [hx - d * 24.0 * leg, BUILD_MAT_Y - 10.5],
    ],
    feet: (hx, d, leg) => [
      { mode: 'mat', x: hx - d * 36.5 * leg, pitch: 162 },
      { mode: 'mat', x: hx - d * 43.0 * leg, pitch: 148 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Near arm sprawled limp backward along hip on canvas; far arm grounded low flat along mat (0 red-cap skull overlap!)
      wLand: [
        [sh0[0] - d * span0 * 0.72, BUILD_MAT_Y - 5.2],
        [sh1[0] + d * span1 * 0.44, BUILD_MAT_Y - 7.5],
      ],
      elLandPole: [
        [sh0[0] - d * u0 * 0.25, BUILD_MAT_Y - 12.5],
        [sh1[0] + d * u1 * 0.12, BUILD_MAT_Y - 13.5],
      ],
    }),
  },

  // ③ Fencing Response (뇌간 충격 경직 실신 — ATNR)
  KO_03_FENCING_RESPONSE: {
    id: 'KO_03_FENCING_RESPONSE',
    lean: -87,
    pelvis: -68,
    headAngle: -96,
    hipShiftD: -17,
    hipAboveMat: 12.0,
    sh0MaxY: 6.0,
    sh1MinY: 15.0,
    grip: 0.96, // clenched stiff tonic fists!
    knees: (hx, d, leg) => [
      [hx + d * 21.5 * leg, BUILD_MAT_Y - 11.5],
      [hx + d * 23.0 * leg, BUILD_MAT_Y - 7.5],
    ],
    feet: (hx, d, leg) => [
      { mode: 'heel', x: hx + d * 38.5 * leg, pitch: -34 },
      { mode: 'heel', x: hx + d * 43.0 * leg, pitch: -44 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Textbook neurological ATNR fencing posture: near arm stiffly locked SKYWARD-DIAGONAL, far arm rigidly flexed on chest!
      wLand: [
        [sh0[0] + d * span0 * 0.36, BUILD_MAT_Y - 42.5],
        [sh1[0] + d * span1 * 0.44, BUILD_MAT_Y - 24.5],
      ],
      elLandPole: [
        [sh0[0] + d * u0 * 0.42, BUILD_MAT_Y - 22.0],
        [sh1[0] - d * u1 * 0.12, BUILD_MAT_Y - 16.5],
      ],
    }),
  },

  // ④ Side Crumple "Good Night" Sleep (팔베개 꿀잠 웅크림 — 얼굴 100% 개방!)
  KO_04_SIDE_CRUMPLE_SLEEP: {
    id: 'KO_04_SIDE_CRUMPLE_SLEEP',
    prone: true,
    lean: 72,
    pelvis: 54,
    headAngle: 80,
    hipShiftD: 6,
    hipAboveMat: 13.0,
    floorMargin: 1.0,
    headRadius: 11.8,
    minKneeClear: 5.5,
    sh0MaxY: 8.5,
    sh1MinY: 15.0,
    grip: 0.18,
    knees: (hx, d, leg) => [
      // Clean curled sleeping knees without crowding shorts!
      [hx - d * 5.0 * leg, BUILD_MAT_Y - 12.2],
      [hx - d * 18.0 * leg, BUILD_MAT_Y - 7.5],
    ],
    feet: (hx, d, leg) => [
      { mode: 'mat', x: hx - d * 22.5 * leg, pitch: 158 },
      { mode: 'mat', x: hx - d * 36.5 * leg, pitch: 154 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Far arm tucked neatly under chin/cheek as a soft pillow (0 forehead bump!); near arm curled gently under chest!
      wLand: [
        [sh0[0] + d * span0 * 0.14, BUILD_MAT_Y - 4.8],
        [sh1[0] + d * span1 * 0.44, BUILD_MAT_Y - 6.0],
      ],
      elLandPole: [
        [sh0[0] - d * u0 * 0.50, BUILD_MAT_Y - 13.0],
        [sh1[0] + d * u1 * 0.12, BUILD_MAT_Y - 14.0],
      ],
    }),
  },

  // ⑤ 실신 아티스트 ① · 루크 락홀드 멍때림 주저앉기 (Seated Cage-Line Slump)
  KO_05_SEATED_SLUMP_ROCKHOLD: {
    id: 'KO_05_SEATED_SLUMP_ROCKHOLD',
    seated: true,
    lean: -30,
    pelvis: -22,
    headAngle: -38, // classic stunned Rockhold chin-up gaze!
    hipShiftD: -10,
    hipAboveMat: 7.2,
    bounceAmp: 1.4,
    grip: 0.16,
    knees: (hx, d, leg) => [
      [hx + d * 17.5 * leg, BUILD_MAT_Y - 15.5],
      [hx + d * 24.0 * leg, BUILD_MAT_Y - 10.5],
    ],
    feet: (hx, d, leg) => [
      { mode: 'heel', x: hx + d * 28.5 * leg, pitch: -10 },
      { mode: 'heel', x: hx + d * 41.0 * leg, pitch: -32 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Near arm draped limply forward beside thigh on mat; far arm clearly propped behind back on mat!
      wLand: [
        [hx + d * 12.0, BUILD_MAT_Y - 4.6],
        [hx - d * 24.0, BUILD_MAT_Y - 4.6],
      ],
      elLandPole: [
        [sh0[0] - d * 3.5, BUILD_MAT_Y - 15.5],
        [sh1[0] - d * 12.0, BUILD_MAT_Y - 19.5],
      ],
    }),
  },

  // ⑥ Stanky Fold-Leg Collapse (무릎 접힘 주저앉기 붕괴 — 크로캅/곤자가 스타일)
  KO_06_STANKY_FOLD_LEG: {
    id: 'KO_06_STANKY_FOLD_LEG',
    lean: -76,
    pelvis: -56,
    headAngle: -90,
    hipShiftD: -14,
    hipAboveMat: 12.2,
    sh0MaxY: 6.8,
    sh1MinY: 15.5,
    grip: 0.22,
    knees: (hx, d, leg) => [
      // Near knee buckled low-forward with shin folded sharply underneath; far knee popped awkwardly high!
      [hx + d * 20.5 * leg, BUILD_MAT_Y - 8.2],
      [hx + d * 14.5 * leg, BUILD_MAT_Y - 22.0],
    ],
    feet: (hx, d, leg) => [
      { mode: 'mat', x: hx + d * 5.0 * leg, pitch: 154 },
      { mode: 'heel', x: hx + d * 27.5 * leg, pitch: -8 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Near arm stretched totally lifeless out forward on floor; far arm sunk low beside ribs/mat (0 floating collarbone glove!)
      wLand: [
        [sh0[0] + d * span0 * 0.94, BUILD_MAT_Y - 4.5],
        [sh1[0] + d * span1 * 0.66, BUILD_MAT_Y - 16.0],
      ],
      elLandPole: [
        [sh0[0] + d * u0 * 0.46, BUILD_MAT_Y - 6.5],
        [sh1[0] + d * u1 * 0.25, BUILD_MAT_Y - 11.5],
      ],
    }),
  },

  // ⑦ ★ 비상구 모양 (밈) · "페상구" (Green Emergency Exit Sign Running-Man KO Meme!)
  KO_07_PESANGGU_EXIT_MEME: {
    id: 'KO_07_PESANGGU_EXIT_MEME',
    lean: -87,
    pelvis: -68,
    headAngle: -95,
    hipShiftD: -17,
    hipAboveMat: 12.0,
    sh0MaxY: 6.0,
    sh1MinY: 15.0,
    grip: 0.18, // open flat running-man pictogram hands!
    knees: (hx, d, leg) => [
      // RAZOR-SHARP Emergency Exit running-man legs:
      // j=0 (front stride leg): crisp 90° knee raised HIGH UP with shin dropping straight vertical to mat!
      // j=1 (trailing stride leg): extended straight-out trailing sprint leg along the canvas!
      [hx + d * 12.5 * leg, BUILD_MAT_Y - 27.5],
      [hx + d * 24.0 * leg, BUILD_MAT_Y - 7.8],
    ],
    feet: (hx, d, leg) => [
      { mode: 'heel', x: hx + d * 18.5 * leg, pitch: -4 },
      { mode: 'heel', x: hx + d * 43.5 * leg, pitch: -54 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Iconic opposite-phase Emergency Exit running-man 90° L-arms (ZERO behind-head ponytail!):
      // j=0 (lower trailing arm): elbow dropped to mat, forearm angled cleanly forward-down in crisp L!
      // j=1 (upper leading arm): upper arm raised UP-FORWARD, forearm bent crisply skyward-forward in 90° sprint L!
      wLand: [
        [sh0[0] + d * span0 * 0.68, BUILD_MAT_Y - 4.6],
        [sh1[0] + d * span1 * 0.66, BUILD_MAT_Y - 37.5],
      ],
      elLandPole: [
        [sh0[0] - d * u0 * 0.24, BUILD_MAT_Y - 1.5],
        [sh1[0] + d * u1 * 0.78, BUILD_MAT_Y - 22.5],
      ],
    }),
  },

  // ⑧ ★ 실신 아티스트 ② · 조니 워커 예술 점수 10점 실신 (vs 자마할 힐 대자 스타피시 밈)
  KO_08_JOHNNY_WALKER_STARFISH: {
    id: 'KO_08_JOHNNY_WALKER_STARFISH',
    lean: -84,
    pelvis: -66,
    headAngle: -105, // dramatic jaw-dropped head snapped back!
    hipShiftD: -17,
    hipAboveMat: 12.0,
    sh0MaxY: 5.8,
    sh1MinY: 15.0,
    bounceAmp: 3.2, // signature theatrical Johnny Walker thud-rebound!
    grip: 0.08, // wide open splayed hands!
    knees: (hx, d, leg) => [
      // Wide splayed asymmetrical V-legs: near leg flung long & awkward, far leg kicked wide open!
      [hx + d * 24.5 * leg, BUILD_MAT_Y - 14.5],
      [hx + d * 17.0 * leg, BUILD_MAT_Y - 7.5],
    ],
    feet: (hx, d, leg) => [
      { mode: 'heel', x: hx + d * 42.5 * leg, pitch: -44 },
      { mode: 'heel', x: hx + d * 32.5 * leg, pitch: -24 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Dramatic full-span X-starfish sprawl: near arm flung STRAIGHT ALL THE WAY forward on canvas, far arm flung STRAIGHT SKYWARD!
      wLand: [
        [sh0[0] + d * span0 * 0.96, BUILD_MAT_Y - 4.2],
        [sh1[0] + d * span1 * 0.22, BUILD_MAT_Y - 45.5],
      ],
      elLandPole: [
        [sh0[0] + d * u0 * 0.52, BUILD_MAT_Y - 2.5],
        [sh1[0] + d * u1 * 0.14, BUILD_MAT_Y - 28.0],
      ],
    }),
  },

  // ⑨ ★ 실신 아티스트 ③ · 오브레임/은가누 발끝 경직 대자 (Stiff Plank KO)
  KO_09_OVEREEM_STIFF_PLANK: {
    id: 'KO_09_OVEREEM_STIFF_PLANK',
    lean: -89,
    pelvis: -70,
    headAngle: -96,
    hipShiftD: -18,
    hipAboveMat: 11.8,
    sh0MaxY: 5.8,
    sh1MinY: 14.5,
    grip: 0.88, // stiff rigid shock tension!
    knees: (hx, d, leg) => [
      // Both legs locked flat & completely straight low along canvas (iconic Overeem/Ngannou rigid-toes plank!)
      [hx + d * 21.5 * leg, BUILD_MAT_Y - 8.2],
      [hx + d * 19.5 * leg, BUILD_MAT_Y - 10.5],
    ],
    feet: (hx, d, leg) => [
      { mode: 'heel', x: hx + d * 39.5 * leg, pitch: -24 }, // stiffly frozen upward-curled toes!
      { mode: 'heel', x: hx + d * 36.0 * leg, pitch: -30 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Both arms locked stiffly straight down along hips/thighs like a flatlined horizontal board!
      wLand: [
        [sh0[0] + d * span0 * 0.92, BUILD_MAT_Y - 7.0],
        [sh1[0] + d * span1 * 0.78, BUILD_MAT_Y - 21.5],
      ],
      elLandPole: [
        [sh0[0] + d * u0 * 0.45, BUILD_MAT_Y - 3.0],
        [sh1[0] + d * u1 * 0.35, BUILD_MAT_Y - 19.0],
      ],
    }),
  },

  // ⑩ ★ 실신 아티스트 ④ · 야무치 크레이터 웅크림 (Yamcha Crater Meme — 얼굴 100% 개방!)
  KO_10_YAMCHA_CRATER_MEME: {
    id: 'KO_10_YAMCHA_CRATER_MEME',
    prone: true,
    lean: 78,
    pelvis: 60,
    headAngle: 86, // iconic sideways unconscious face resting on canvas (0% covered by arm!)
    hipShiftD: 8,
    hipAboveMat: 12.2,
    floorMargin: 0.8,
    headRadius: 11.4,
    minKneeClear: 5.5,
    sh0MaxY: 7.5,
    sh1MinY: 14.5,
    grip: 0.14, // lifeless slack open Yamcha hands!
    knees: (hx, d, leg) => [
      // Classic Yamcha fetal curl: near knee tucked sharply high toward chest, far leg crooked back!
      [hx + d * 8.5 * leg, BUILD_MAT_Y - 13.5],
      [hx - d * 15.0 * leg, BUILD_MAT_Y - 9.5],
    ],
    feet: (hx, d, leg) => [
      { mode: 'mat', x: hx - d * 11.5 * leg, pitch: 148 },
      { mode: 'mat', x: hx - d * 33.5 * leg, pitch: 154 },
    ],
    arms: (sh0, sh1, hx, d, span0, span1, u0, u1) => ({
      // Iconic Yamcha silhouette: near arm curled down-forward with sharp broken elbow behind cheek, far arm grounded flat on mat beside chest (0 floating neck glove!)
      wLand: [
        [sh0[0] + d * span0 * 0.28, BUILD_MAT_Y - 4.6],
        [sh1[0] + d * span1 * 0.46, BUILD_MAT_Y - 8.0],
      ],
      elLandPole: [
        [sh0[0] - d * u0 * 0.48, BUILD_MAT_Y - 18.5],
        [sh1[0] + d * u1 * 0.14, BUILD_MAT_Y - 14.0],
      ],
    }),
  },
};

export function buildKoCollapsePose(
  b0,
  startPose,
  f,
  fallStart,
  landFrame,
  R,
  presetId = 'KO_01_BROKEN_SPRING_SUPINE',
) {
  if (presetId === 'KO_01_BROKEN_SPRING_SUPINE' || !CANDIDATE_SPECS[presetId]) {
    return buildApprovedBrokenSpringSupine(b0, startPose, f, fallStart, landFrame, R);
  }
  return buildCandidateKoPose(b0, startPose, f, fallStart, landFrame, R, CANDIDATE_SPECS[presetId]);
}
