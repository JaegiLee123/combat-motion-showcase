// African Male Lion (X+ Rank · 220 kg · Serengeti King) 10 Core Signature Launch Animations
// Built from Line 1 with ALL 12 Distilled Quality Invariants:
//   - 100% real-time 60fps predator kinetics (ZERO baked-in fake slow-mo!)
//   - Ohtani-grade path-sampled golden swing ribbon + 4 claw tracks + ghost cels + apex flash (07 mane_hook_combo)
//   - 33-angle feature-warped 2.5D snap turn (05 snap_turn) + 3D head-yaw mane shake (09 hit_3d_shake, ZERO phone-buzz!)
//   - True bite jaw-clamp shut (08 throat_clamp: roar -> bite -> clenched fierce!)
//   - Single locked fierce expression on 80km/h horizontal rotary gallop (04 lion_gallop)
//   - Full 0%..100% progressive fatigue & warm savanna breath across all states!

import { buildLionRig, asymBreath, clamp, mix, smooth, ramp, win, GROUND_Y } from './lion-rig.js?v=20261221_092647_codex';
import { SHEETS_P2, applyLionP2Pose } from './lion-motion-p2.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, max, min, pow, abs } = Math;

function track(keys) {
  const slopes = keys.map((r, i) => r.map((v, j) => {
    if (j === 0 || i === 0 || i === keys.length - 1) return 0;
    const p = keys[i - 1], nx = keys[i + 1];
    const a = (v - p[j]) / (r[0] - p[0]);
    const b = (nx[j] - v) / (nx[0] - r[0]);
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  }));
  return (f) => {
    let i = 0;
    while (i < keys.length - 2 && f > keys[i + 1][0]) i++;
    const p = keys[i], q = keys[i + 1];
    const d = q[0] - p[0] || 1;
    const t = clamp((f - p[0]) / d, 0, 1);
    const w = t * t * (3 - 2 * t);
    const out = [];
    for (let j = 1; j < p.length; j++) {
      out.push(p[j] + (q[j] - p[j]) * w + d * t * (1 - t) * ((1 - t) * slopes[i][j] - t * slopes[i + 1][j]));
    }
    return out;
  };
}

// 07. mane_hook_combo Ohtani-grade monotone cubic twin-paw sweep: [f, nearDx, nearDy, nearAng, farDx, farDy, farAng]
// Wide 200° low-to-forward-to-outward crescent arc keeps roaring jaws 100% UNOBSTRUCTED while carving massive Ohtani ribbon!
const LION_COMBO_TRACK = track([
  [0,   20,  38,  0.15,  32,  34,  0.15],
  [18,  26,  28,  0.22,  36,  14, -0.25], // Rise & coil far left paw high
  [28,  16,  32,  0.35,  22, -10, -0.58], // Wind up 1st hit (left paw)
  [36,  -8,  34,  0.95,  64,  24,  0.65], // 1ST HIT! Left paw slash while right paw coils deep into Ohtani slot!
  [44, -24,  30,  1.32,  46,  28,  0.38], // Deep right-paw slot load behind hip!
  [50,  10,  54,  0.86,  34,  26,  0.24], // Explosive WIDE LOW SCOOP launch into open air!
  [54,  58,  46,  0.34,  30,  28,  0.26], // Blinding wide crescent sweep!
  [58,  82,  24, -0.14,  28,  30,  0.30], // 2ND HIT APEX! Full-extension 400kgf golden king finisher BELOW roaring chin!
  [63,  64,  18, -0.30,  30,  32,  0.32], // Crisp high-outward wrap — roaring lion fangs 100% visible!
  [72,  40,  34,  0.20,  36,  34,  0.28], // Weighted follow-through
  [94,  22,  40,  0.10,  32,  38,  0.12], // Land softly
  [120, 20,  38,  0.15,  32,  34,  0.15],
]);

// 09. hit_3d_shake smooth weighted 3D left-right mane shake: [f, headYaw(rad), headPitchAdd]
const LION_SHAKE_TRACK = track([
  [0,   0.00,  0.00],
  [26,  0.00,  0.00],
  [37,  1.46,  0.04],  // +84° full 3D front-turning lion head & mane!
  [48, -0.44, -0.04],  // -25° brisk whip back into far profile
  [59,  1.06,  0.03],  // +61° weighted rebound turn
  [70, -0.18, -0.01],
  [80,  0.00,  0.00],
  [120, 0.00,  0.00],
]);

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동' },
  { id: 'normal', label: '제왕 경계' },
  { id: 'fierce', label: '으르렁·매복' },
  { id: 'roar',   label: '114dB 포효' },
  { id: 'bite',   label: '물어뜯기' },
  { id: 'hurt',   label: '피격' },
  { id: 'tired',  label: '지침' },
  { id: 'front',  label: '정면 응시' },
];

export const SHEETS = [
  {
    id: 'savanna_idle',
    name: '세렝게티 황혼 경계와 갈기 호흡',
    group: '표현',
    n: 240,
    travel: 0,
    keys: [0, 62, 90, 178, 226],
    notes: ['제왕의 기립', '가슴·갈기 팽창', '양안 음영 눈깜빡임', '흑색 꼬리술 S파동', '호흡 순환'],
    line: '세렝게티 황혼 초원 위에서 풍성한 흑갈색 갈기와 조각 같은 황금 근육을 드러낸 채 제자리를 지키는 220kg 아프리카 수사자의 기본 경계와 0~100% 지침 호흡입니다.',
    use: '대치 오프닝, 호랑이·실버백 체급 비교 컷, 지침도 0~100% 단계 연출',
    detail: '비대칭 맹수 호흡 + 지침도 연동 호흡 가속·입김 + 0.5px 실측 양안 동기화 음영 눈깜빡임 + 갈기 바람결(maneSway).',
    sfx: [{ f: 112, kind: 'snort' }],
  },
  {
    id: 'ambush_stalk',
    name: '초원 저자세 매복 웅크림 (어깨뼈 융기)',
    group: '표현',
    n: 180,
    travel: 0,
    keys: [0, 34, 68, 114, 162],
    notes: ['경계 출발', '무게중심 하강', '어깨뼈 융기·갈기 압축', '흑색 꼬리술 긴장 틱', '자세 복원'],
    line: '키 큰 사바나 풀숲에 몸을 낮게 깔고 어깨뼈를 솟구친 채 사냥감을 조준하는 수사자의 매복 자세입니다.',
    use: '기습 직전 긴장감 조성, 100대 1 대치 인서트',
    detail: '고양이과 매복 해부학(scapulaLift + 디지티그레이드 발목 접힘 + 발톱 반개방 + 긴장한 흑색 꼬리술 틱).',
    sfx: [{ f: 64, kind: 'snort' }],
  },
  {
    id: 'savanna_prowl',
    name: '제왕의 위엄 있는 초원 보행',
    group: '이동',
    n: 132,
    travel: 108,
    keys: [0, 33, 66, 99, 124],
    notes: ['뒷발 밀어내기', '근육질 허리 파동', '앞발 묵직한 착지', '수평 시선·갈기 출렁임', '보행 순환'],
    line: '발톱을 수납한 채 풍성한 갈기를 출렁이며 위엄 있게 사바나를 가로지르는 대형 수사자의 4박자 보행입니다.',
    use: '등장 씬, 거리 좁히기, 포위 순회',
    detail: '월드 고정 접지(0.00px 슬립)와 머리를 수평 고정한 채 어깨·골반 근육이 교차 파동하는 고양이과 4박자 보행 + 사바나 황토 먼지.',
    sfx: [{ f: 18, kind: 'step' }, { f: 84, kind: 'step' }],
  },
  {
    id: 'lion_gallop',
    name: '80km/h 수평 로터리 질주',
    group: '이동',
    n: 72,
    travel: 264,
    keys: [0, 12, 22, 36, 58],
    notes: ['배 밑 사지 집결', '뒷발 후방 폭발 킥', '수평 공중 신전(+21%)', '앞발 전방 착지·끌기', '2차 고속 로터리'],
    line: '위아래로 통통 튀지 않고 낮고 길게 사바나를 훑으며 순간 80km/h로 쏘아 나가는 실제 수사자의 수평 로터리 갤럽입니다.',
    use: '초원 추격전, 호랑이·인간 진영 정면 돌파 돌진',
    detail: '펄스 추진 로터리 갤럽 + 월드 고정 접지(0.00px 슬립, 문워크 0) + 앞발 착지 압축·황토 먼지·단일 고정 으르렁 표정.',
    sfx: [{ f: 6, kind: 'step' }, { f: 28, kind: 'stomp' }, { f: 42, kind: 'step' }, { f: 64, kind: 'stomp' }],
  },
  {
    id: 'snap_turn',
    name: '180° 2.5D 입체 급선회',
    group: '이동',
    n: 120,
    travel: 0,
    keys: [0, 24, 29, 42, 77],
    notes: ['우측 매복 코일', '45° 3D 회전 진입', '90° 정면 입체 수사자', '180° 좌측 급제동 착지', '90° 정면 역선회 복귀'],
    line: '잔상 없이 33각도 특징점 워핑 3D 두상, 입체 원근 원통형 몸통·갈기, 3D 교차 발디딤으로 2D에서 실제 3D처럼 자연스럽게 180°를 선회합니다.',
    use: '다수 포위망 후방 대응, 호랑이·곰 1대1 방향 전환, 입체 연출 컷',
    detail: '잔상 0% 무지연 60fps — 0°(2D) → 22F 입체 3D 회전(원근 스케일·회전 광원·교차 발디딤·33각도 두상) → 180°(2D) 급제동 착지.',
    sfx: [{ f: 18, kind: 'whoosh' }, { f: 40, kind: 'skid' }, { f: 66, kind: 'whoosh' }, { f: 88, kind: 'skid' }],
  },
  {
    id: 'king_pounce',
    name: '실시간 60fps 폭발 도약 덮치기',
    group: '공격',
    n: 96,
    hit: 36,
    keys: [0, 20, 31, 40, 74],
    notes: ['매복 압축 코일', '16F 실시간 폭발 도약', '공중 정점·양앞발 전개', '착지 턱 폐쇄·충격파', '교차 스텝 복귀'],
    line: '임의 슬로모션 없이 실제 1배속 맹수 속도로 0.26초 만에 폭발 도약해 덮치는 수사자의 시그니처 급습기입니다(유튜브 타임리맵 편집 최적화).',
    use: '선제 기습, 유튜브 후반 슬로모션 편집 소스, 결정타',
    detail: '인위 슬로모션 0F — 16F 실시간 탄도 + 4겹 잔상 + 입 고정 포효 기류 + 착지 즉시 턱 폐쇄(fierce) + 무부유 복귀.',
    sfx: [{ f: 25, kind: 'roar' }, { f: 35, kind: 'slash' }, { f: 40, kind: 'stomp' }],
  },
  {
    id: 'mane_hook_combo',
    name: '2족 양앞발 찢기 · 오타니급 실궤적 피니셔',
    group: '공격',
    n: 120,
    hit: 58,
    keys: [0, 22, 36, 58, 94],
    notes: ['스프링 2족 기립', '1타 왼앞발 베기·오른팔 슬롯', '2타 400kgf 황금 리본 훅', 'F58 정점 섬광·사바나 파편', '무음 착지 복귀'],
    line: '1타 왼앞발로 견제하며 오른앞발을 깊게 감았다가, 오타니급 실궤적 3중 황금 리본과 정점 섬광을 터뜨리며 꽂아 넣는 제왕의 연격입니다.',
    use: '근접 난타 하이라이트, 호랑이·실버백 정면 교차전, 썸네일 액션',
    detail: 'Z=3 앞면 팔 100% 불투명 + 단조 3차 스플라인 스윙 + 28샘플 3중 스크린 황금 리본·4발톱 속도선·4잔상 셀·정점 섬광·설면/흙 파편.',
    sfx: [{ f: 18, kind: 'roar' }, { f: 35, kind: 'slash' }, { f: 56, kind: 'slash' }, { f: 58, kind: 'pop' }, { f: 94, kind: 'stomp' }],
  },
  {
    id: 'throat_clamp',
    name: '급소 목덜미 완전 폐쇄 물어뜯기',
    group: '공격',
    n: 102,
    hit: 34,
    keys: [0, 16, 28, 34, 76],
    notes: ['저자세 조준 코일', '교차 스텝 돌진·개구', 'F34 송곳니 완전 폐쇄', '물고 흔들기 토크', '교차 스텝 원위치'],
    line: '턱을 크게 벌리며 급습한 뒤 명중 순간 송곳니를 완전히 닫아(폐쇄) 목덜미를 물어 흔드는 수사자의 급소 제압기입니다.',
    use: '1대1 결판, 맹수전 급소 마무리, 킬 피니셔',
    detail: 'F20~33 개구 돌진(roar→bite) → F34 명중 즉시 clenched `fierce` 턱 완전 폐쇄 + 사쿠가 파편 + 좌우 찢기 반동 + 부유 0건.',
    sfx: [{ f: 22, kind: 'roar' }, { f: 34, kind: 'chomp' }],
  },
  {
    id: 'hit_3d_shake',
    name: '강타 피격 1회 젖힘 · 3D 갈기 털어내기',
    group: '반응',
    n: 120,
    keys: [0, 8, 37, 48, 86],
    notes: ['충격 직격·갈기털 비산', '1회 단호한 고개 젖힘', '3D 좌측 갈기 털기(+84°)', '3D 우측 되감기(-25°)', '매서운 시선·호흡 복구'],
    line: '강한 일격을 허용해 갈기털이 튀며 1회 고개가 젖혀진 뒤, 33각도 3D 두상 회전으로 풍성한 갈기를 좌우로 묵직하게 털어내고 전의를 되찾는 반응입니다.',
    use: '호랑이·곰 강타 허용 후 맷집 버팀 컷, 장기전 반응',
    detail: '진동형 평면 흔들림 0% — 33각도 3D 두상 좌우 회전(+84°↔-25°) + 갈기 출렁임 + 거친 사바나 입김 후 즉각 `fierce` 복귀.',
    sfx: [{ f: 2, kind: 'chomp' }, { f: 32, kind: 'snort' }, { f: 52, kind: 'snort' }],
  },
  {
    id: 'king_roar_sigh',
    name: '114dB 세렝게티 제왕의 포효와 깊은 한숨',
    group: '표현',
    n: 192,
    keys: [0, 26, 62, 118, 168],
    notes: ['가슴 팽창 들숨', '114dB 제왕의 포효', '입 고정 포효 기류', '양안 감음·깊은 한숨', '위엄 있는 경계 복원'],
    line: '8km 밖까지 울려 퍼진다는 114dB 사자의 포효를 터뜨린 뒤, 양쪽 눈을 지그시 감고 깊은 한숨을 내쉬며 전장을 내려다보는 제왕의 서사 표현입니다.',
    use: '오프닝 타이틀 컷, 승리 선언, 전투 후 여운 서사',
    detail: '입 좌표 동적 결속 포효 기류(F22~78) → 양안 동기화 음영 눈감음(F102~140) → 16비트 바이엘 4×4 반투명 상승 한숨.',
    sfx: [{ f: 24, kind: 'roar' }, { f: 112, kind: 'sigh' }],
  },
  ...SHEETS_P2,
];

function walkFoot(baseX, u, phaseOff, stride, liftH, stance = 0.68) {
  const p = ((u - phaseOff) % 1 + 1) % 1;
  if (p < stance) {
    const t = p / stance;
    return { x: baseX + mix(stride * 0.5, -stride * 0.5, t), lift: 0, toePitch: 0 };
  }
  const t = (p - stance) / (1 - stance);
  const swing = smooth(t);
  return {
    x: baseX + mix(-stride * 0.5, stride * 0.5, swing),
    lift: sin(t * PI) * liftH,
    toePitch: sin(t * PI) * 0.24 - (t - 0.5) * 0.16,
  };
}

function gallopLeg(baseX, cycle, phaseOff, fwdReach, backKick, liftH, isHind) {
  const p = ((cycle - phaseOff) % 1 + 1) % 1;
  if (p < 0.34) {
    const t = p / 0.34;
    return { x: baseX + mix(fwdReach, -backKick * 0.72, t), lift: 0, toePitch: 0 };
  }
  if (p < 0.58) {
    const t = (p - 0.34) / 0.24;
    const s = smooth(t);
    return {
      x: baseX + mix(-backKick * 0.72, -backKick, s),
      lift: sin(t * PI * 0.5) * liftH * (isHind ? 0.95 : 0.85),
      toePitch: isHind ? -0.34 * s : 0.12,
    };
  }
  const t = (p - 0.58) / 0.42;
  const s = smooth(t);
  return {
    x: baseX + mix(-backKick, fwdReach, s),
    lift: cos(t * PI * 0.5) * liftH,
    toePitch: isHind ? mix(-0.34, 0.22, s) : mix(0.12, 0.28, s),
  };
}

function buildCrossStepFeet(cxFrom, cxTo, tRaw, liftH = 10) {
  const t = clamp(tRaw, 0, 1);
  // Fixed world offsets independent of transient crouch -> mathematically 0.00px slip while planted!
  const offs = [
    [-38, 0.62, 1.00],
    [+60, 0.00, 0.38],
    [-54, 0.20, 0.58],
    [+44, 0.42, 0.80],
  ];
  return offs.map(([dx, a, b]) => {
    const p = clamp((t - a) / (b - a), 0, 1);
    const s = smooth(p);
    const lift = (p > 0.02 && p < 0.98) ? sin(p * PI) * liftH : 0;
    return { x: mix(cxFrom + dx, cxTo + dx, s), lift, toePitch: lift > 0.5 ? sin(p * PI) * 0.18 : 0 };
  });
}

export function sampleLionPose(sheet, f, opts = {}) {
  const n = sheet.n;
  const u = (f % n) / n;
  const fatigueOpt = clamp(opts.fatigue ?? (opts.tired ? 0.80 : 0), 0, 1);
  const userRear = clamp(opts.rear ?? 0, 0, 1);
  const userCrouch = clamp(opts.crouch ?? 0, 0, 1);
  const userClaws = clamp(opts.clawsOut ?? 0, 0, 1);
  const exprOverride = opts.expr && opts.expr !== 'auto' ? opts.expr : null;
  const headPitchOff = ((opts.headPitchDeg || 0) * PI) / 180;
  const archOff = opts.archOffset || 0;
  const dmgOpt = opts.damage || null;

  const breathCycles = mix(2, 4, fatigueOpt);
  const baseBreathPhase = (u * breathCycles) % 1;
  const baseBr = asymBreath(baseBreathPhase);
  const baseBrLag = asymBreath(baseBreathPhase - 0.09);
  const exhaleAmt = clamp(-baseBr, 0, 1);
  // Subtle warm savanna panting breath (scales naturally with fatigue 0..100%)
  const baseSteam = clamp(mix(0.08, 0.95, fatigueOpt) * exhaleAmt + fatigueOpt * 0.18, 0, 1);

  let s = {
    cx: 228, f,
    rear: userRear, crouch: userCrouch, prone: 0,
    spineStretch: 0, airY: 0,
    bodyDrop: fatigueOpt * 3.8,
    pitch: fatigueOpt * 0.035,
    arch: archOff - fatigueOpt * 0.10,
    breath: baseBr * mix(0.55, 1.35, fatigueOpt),
    bellyLag: baseBrLag * mix(0.35, 0.90, fatigueOpt),
    neckPitch: fatigueOpt * 0.09, neckStretch: 0,
    headPitch: headPitchOff + fatigueOpt * 0.14,
    headYaw: 0, headYawVel: 0, bodyTwist: 0, bodyTwistPhase: 0,
    maneSway: sin(u * PI * 4) * 0.25,
    headOffsetX: 0, headOffsetY: fatigueOpt * 2.2,
    facing: 1, echo: 0, clawsOut: userClaws,
    tailWave: u * PI * 4, tailLift: 0.04 - fatigueOpt * 0.32, tailTension: mix(0.26, 0.12, fatigueOpt),
    jawOpen: 0, expression: fatigueOpt >= 0.45 ? 'tired' : 'normal',
    blink: 0, earTwitch: 0, nostrilFlare: max(0, -baseBr) * mix(0.32, 0.92, fatigueOpt),
    feet: null, paws: null, fatigue: fatigueOpt, hitFlash: 0, dust: [],
    steam: baseSteam, sigh: 0, breathPhase: baseBreathPhase,
    biteSnap: 0, roarWave: null, clawSlash: null, swipeTrail: null, chalkBursts: null,
    stompWave: null, furBounce: 0, shake: null, scrollX: null, damage: dmgOpt,
  };

  if (sheet.id === 'savanna_idle') {
    s.bodyDrop = baseBr * (-0.9 - fatigueOpt * 0.7) + fatigueOpt * 4.2;
    s.headPitch = headPitchOff + sin(u * PI * 2) * 0.02 + baseBr * (-0.015 - fatigueOpt * 0.015) + fatigueOpt * 0.15;
    s.neckPitch = baseBr * -0.015 + fatigueOpt * 0.09;
    s.maneSway = sin(u * PI * 4) * 0.40 + baseBr * 0.18;
    s.blink = win(f, 84, 88, 92, 96) + win(f, 186, 190, 194, 198);
    s.earTwitch = sin(win(f, 110, 114, 120, 125) * PI) * (1.1 - fatigueOpt * 0.6);
    s.tailWave = u * PI * mix(4, 2.5, fatigueOpt);
    s.tailLift = 0.04 + sin(u * PI * 2) * 0.08 - fatigueOpt * 0.34;
    s.tailTension = mix(0.28, 0.10, fatigueOpt) + userCrouch * 0.40;
  }

  else if (sheet.id === 'ambush_stalk') {
    const cr = win(f, 14, 54, 136, 174);
    s.crouch = max(userCrouch, cr);
    s.spineStretch = -cr * 0.06;
    s.arch = archOff - cr * 0.18;
    s.neckPitch = cr * 0.08 + fatigueOpt * 0.06;
    s.neckStretch = cr * 3.8;
    s.headPitch = headPitchOff - cr * 0.07 + sin(f * 0.08) * 0.014 + fatigueOpt * 0.08;
    s.clawsOut = max(userClaws, cr * 0.68);
    s.tailWave = u * PI * 8;
    s.tailLift = mix(0.04, -0.42, cr);
    s.tailTension = mix(0.25, 0.96, cr);
    s.expression = cr > 0.36 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');
    s.blink = win(f, 154, 158, 162, 166);
    s.nostrilFlare = max(cr * 0.55, s.nostrilFlare);
    const px = s.cx - 42 - s.spineStretch * 26;
    const shx = px + 86 * (1 + s.spineStretch);
    s.feet = [
      { x: px + 6 - cr * 10,   lift: 0, toePitch: 0 },
      { x: shx + 17 + cr * 30, lift: 0, toePitch: 0 },
      { x: px - 11 - cr * 12,  lift: 0, toePitch: 0 },
      { x: shx + 2 + cr * 26,  lift: 0, toePitch: 0 },
    ];
  }

  else if (sheet.id === 'savanna_prowl') {
    const dist = sheet.travel || 108;
    const worldX = (t) => pulsedWorldX(t, n, dist, 0.14, 0.12, 2);
    s.scrollX = worldX(f);
    const cr = max(userCrouch, 0.28);
    s.crouch = cr;
    const stanceFrac = 0.64;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -38, liftH: 10.5, toeScale: 0.18 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.24, stanceFrac, restOffset: +58, liftH: 11.5, toeScale: 0.18 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -54, liftH: 10.5, toeScale: 0.18 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.74, stanceFrac, restOffset: +42, liftH: 11.5, toeScale: 0.18 });
    s.feet = [f0, f1, f2, f3];
    const imp = evaluateQuadImpact(s.feet, GROUND_Y, 0.70);

    const bob = sin(u * PI * 4) * 1.4 + imp.maxImpact * 1.8;
    s.bodyDrop = bob + fatigueOpt * 3.0;
    s.pitch = sin(u * PI * 4 + 0.6) * 0.024 + (imp.frontImpact - imp.hindImpact) * 0.022 + fatigueOpt * 0.03;
    s.arch = archOff + sin(u * PI * 4) * 0.15 - imp.maxImpact * 0.06;
    s.neckPitch = -s.pitch * 0.7 + 0.04 + fatigueOpt * 0.06;
    s.headPitch = headPitchOff - s.pitch * 0.6 - 0.03 + fatigueOpt * 0.10;
    s.headOffsetY = -bob * 0.55 + fatigueOpt * 1.5;
    s.maneSway = sin(u * PI * 4 - 0.8) * 0.65;
    s.tailWave = u * PI * 4;
    s.tailLift = -0.16 + sin(u * PI * 2) * 0.12 - fatigueOpt * 0.20;
    s.tailTension = 0.42;
    s.expression = fatigueOpt >= 0.55 ? 'tired' : 'normal';
    for (const d of imp.dust) s.dust.push(d);
  }

  else if (sheet.id === 'lion_gallop') {
    // AUTHENTIC 80km/h ZERO-SLIP SERENGETI LION ROTARY GALLOP (2 bounds × 36F = 72F, travel 264!)
    const period = 36;
    const distPerCycle = (sheet.travel || 264) / 2; // 132px per 36F rotary bound
    const worldX = (t) => pulsedWorldX(t, period, distPerCycle, 0.38, 0.22, 1);
    s.scrollX = worldX(f);
    const cycle = (f % period) / period;
    const stanceFrac = 0.36; // 47.5px ground span -> inside lion digitigrade IK reach, 0.00px slip!

    const f2 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -52, liftH: 18.0, toeScale: 0.28 }); // nearHind
    const f0 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period, phaseOffset: 0.09, stanceFrac, restOffset: -38, liftH: 17.0, toeScale: 0.28 }); // farHind
    const f1 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period, phaseOffset: 0.50, stanceFrac, restOffset: +58, liftH: 17.5, toeScale: 0.28 }); // farFront
    const f3 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period, phaseOffset: 0.59, stanceFrac, restOffset: +44, liftH: 18.5, toeScale: 0.28 }); // nearFront
    s.feet = [f0, f1, f2, f3];

    const imp = evaluateQuadImpact(s.feet, GROUND_Y, 1.18);
    const prevFeet = [
      worldLockedCyclicFoot(f - 3, worldX, { cx: s.cx, period, phaseOffset: 0.09, stanceFrac, restOffset: -38, liftH: 17 }),
      worldLockedCyclicFoot(f - 3, worldX, { cx: s.cx, period, phaseOffset: 0.50, stanceFrac, restOffset: +58, liftH: 17.5 }),
      worldLockedCyclicFoot(f - 3, worldX, { cx: s.cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -52, liftH: 18 }),
      worldLockedCyclicFoot(f - 3, worldX, { cx: s.cx, period, phaseOffset: 0.59, stanceFrac, restOffset: +44, liftH: 18.5 }),
    ];
    const impLag = evaluateQuadImpact(prevFeet, GROUND_Y, 0.7);

    const extWave = sin((cycle - 0.26) * PI * 2);
    const airEnv = (!f0.planted && !f1.planted && !f2.planted && !f3.planted) ? 1 : 0;
    const glideWin = (cycle >= 0.34 && cycle <= 0.52) ? pow(sin(((cycle - 0.34) / 0.18) * PI), 0.85) : 0;

    s.spineStretch = clamp(extWave * 0.16 + 0.03, -0.12, 0.19);
    s.airY = max(airEnv * 6.5, glideWin * 8.0);
    s.crouch = max(userCrouch, 0.22 + max(0, -extWave) * 0.16);
    s.bodyDrop = fatigueOpt * 2.5 + imp.frontImpact * 5.6 + imp.hindImpact * 4.0 - max(0, extWave) * 2.2;
    s.bellyLag = impLag.maxImpact * 4.4;
    s.arch = archOff - extWave * 0.42 - imp.maxImpact * 0.14;
    s.pitch = cos((cycle - 0.26) * PI * 2) * 0.088 + (imp.frontImpact - imp.hindImpact) * 0.075;
    s.neckPitch = -s.pitch * 0.62 + 0.06;
    s.headPitch = headPitchOff - s.pitch * 0.52 - 0.03 + impLag.frontImpact * 0.06;
    s.maneSway = -1.2 + extWave * 0.6 - imp.frontImpact * 0.4;
    s.clawsOut = max(userClaws, 0.88);
    s.echo = (glideWin > 0.20 || airEnv) ? clamp(max(glideWin, airEnv * 0.6) * 0.44, 0, 0.42) : 0;
    s.tailWave = u * PI * 8;
    s.tailLift = 0.52 + extWave * 0.14;
    s.tailTension = 0.78;
    s.expression = fatigueOpt >= 0.75 ? 'tired' : 'fierce';
    for (const d of imp.dust) s.dust.push(d);
    if (imp.frontImpact > 0.48) {
      s.stompWave = { x: f1.impact >= f3.impact ? f1.x : f3.x, y: GROUND_Y, life: imp.frontImpact * 0.85, scale: 0.90 };
      s.shake = { x: 0, y: Math.round(imp.frontImpact * 3.0) };
    } else if (imp.hindImpact > 0.58) {
      s.shake = { x: 0, y: Math.round(imp.hindImpact * 2.2) };
    }
  }

  else if (sheet.id === 'snap_turn') {
    // PURE 60FPS 2.5D VOLUMETRIC 3D TURNAROUND (ZERO LAGGY GHOSTS! Matches Hippo's crisp 3D illusion!)
    // F00..18: Full-detail 2D Right crouch coil (yaw = null, facing = +1)
    // F18..40: 22F Crisp 3D Front-Pass Turn (0° -> 45° -> 90° Dead-Front -> 135° -> 180° Left, echo = 0!)
    // F40..66: Full-detail 2D Left brake slam & fierce lock (yaw = null, facing = -1)
    // F66..88: 22F Crisp 3D Front-Pass Return (180° -> 90° Dead-Front -> 0° Right, echo = 0!)
    // F88..120: Full-detail 2D Right settle & combat guard (yaw = null, facing = +1)
    const coil1 = win(f, 4, 15, 19, 24);
    const land1 = win(f, 38, 41, 46, 54);
    const coil2 = win(f, 54, 63, 67, 72);
    const land2 = win(f, 86, 89, 94, 104);

    s.echo = 0; // ZERO smeared afterimage ghosts — razor-sharp 60fps 3D illusion!
    s.clawsOut = max(userClaws, 0.85);
    s.expression = 'fierce';
    s.tailWave = u * PI * 6;
    s.tailTension = 0.86;

    if (f >= 18 && f < 40) {
      // Turn 1: 0° -> 180° true 3D front-pass!
      const tu = (f - 18) / 22;
      const su = smooth(tu);
      const yaw = su * PI;
      const turning = sin(su * PI);
      const yawVel = (PI / (22 / 60)) * (6 * tu * (1 - tu));

      s.yaw = yaw;
      s.yawVel = yawVel;
      s.facing = 1;
      s.cx = 228;
      s.crouch = max(userCrouch, 0.28 + coil1 * 0.24 + turning * 0.14 + land1 * 0.22);
      s.bodyDrop = -turning * 3.0 + land1 * 3.5;
      s.arch = archOff + turning * 0.24;
      s.pitch = -turning * 0.05 + coil1 * 0.04;
      s.headPitch = headPitchOff - turning * 0.04;
      s.tailLift = turning * 0.55;
      s.nostrilFlare = clamp(0.45 + turning * 0.45, 0, 1);

      // True 3D orbiting quadruped footwork (Right Hind stays planted as pivot post, Front legs sweep past in 3D!)
      const lfLift = sin(clamp((tu - 0.08) / 0.86, 0, 1) * PI) * 14.5;
      const rfLift = sin(clamp(tu / 0.86, 0, 1) * PI) * 17.0;
      const lhLift = sin(clamp((tu - 0.16) / 0.76, 0, 1) * PI) * 8.0;
      s.feet = [
        { dxLocal:  sin(tu * PI) * 8,  dzLocal: -sin(tu * PI) * 3, lift: lhLift, toePitch: -0.14 * turning },
        { dxLocal:  sin(tu * PI) * 10, dzLocal: -sin(tu * PI) * 4, lift: lfLift, toePitch: -0.22 * turning },
        { dxLocal:  0,                 dzLocal:  0,                lift: 0,      toePitch: 0 },
        { dxLocal: -sin(tu * PI) * 6,  dzLocal: +sin(tu * PI) * 5, lift: rfLift, toePitch: -0.24 * turning },
      ];
      if (f >= 21 && f <= 37) {
        s.dust.push({ x: s.cx - 24 * cos(yaw), y: GROUND_Y, life: clamp((1 - (f - 21) / 16) * 0.85, 0, 1), size: 1.05 });
      }
    } else if (f >= 66 && f < 88) {
      // Turn 2: 180° -> 0° true 3D front-pass return!
      const tu = (f - 66) / 22;
      const su = smooth(tu);
      const yaw = (1 - su) * PI;
      const turning = sin(su * PI);
      const yawVel = -(PI / (22 / 60)) * (6 * tu * (1 - tu));

      s.yaw = yaw;
      s.yawVel = yawVel;
      s.facing = 1;
      s.cx = 228;
      s.crouch = max(userCrouch, 0.28 + coil2 * 0.24 + turning * 0.14 + land2 * 0.22);
      s.bodyDrop = -turning * 3.0 + land2 * 3.5;
      s.arch = archOff + turning * 0.24;
      s.pitch = -turning * 0.05 + coil2 * 0.04;
      s.headPitch = headPitchOff - turning * 0.04;
      s.tailLift = turning * 0.55;
      s.nostrilFlare = clamp(0.45 + turning * 0.45, 0, 1);

      // Mirror 3D pivot footwork: Left Hind planted as pivot post, Front legs sweep smoothly back across foreground!
      const rfLift = sin(clamp((tu - 0.08) / 0.86, 0, 1) * PI) * 14.5;
      const lfLift = sin(clamp(tu / 0.86, 0, 1) * PI) * 17.0;
      const rhLift = sin(clamp((tu - 0.16) / 0.76, 0, 1) * PI) * 8.0;
      s.feet = [
        { dxLocal:  0,                 dzLocal:  0,                lift: 0,      toePitch: 0 },
        { dxLocal: -sin(tu * PI) * 6,  dzLocal: -sin(tu * PI) * 5, lift: lfLift, toePitch: -0.24 * turning },
        { dxLocal:  sin(tu * PI) * 8,  dzLocal: +sin(tu * PI) * 3, lift: rhLift, toePitch: -0.14 * turning },
        { dxLocal:  sin(tu * PI) * 10, dzLocal: +sin(tu * PI) * 4, lift: rfLift, toePitch: -0.22 * turning },
      ];
      if (f >= 69 && f <= 85) {
        s.dust.push({ x: s.cx - 24 * cos(yaw), y: GROUND_Y, life: clamp((1 - (f - 69) / 16) * 0.85, 0, 1), size: 1.05 });
      }
    } else if (f >= 40 && f < 66) {
      // Full-detail 2D Left-facing fierce stance & brake absorption!
      s.yaw = null;
      s.facing = -1;
      s.cx = 228;
      s.crouch = max(userCrouch, 0.28 + land1 * 0.30 + coil2 * 0.28);
      s.arch = archOff + land1 * 0.20 + coil2 * 0.14;
      s.pitch = land1 * 0.05 + coil2 * 0.04;
      s.tailLift = 0.08 - coil2 * 0.26;
      if (f >= 40 && f <= 52) {
        s.stompWave = { x: s.cx + 38, y: GROUND_Y, life: 1 - (f - 40) / 12, scale: 0.96 };
        if (f <= 42) s.shake = { x: -3, y: 2 };
      }
    } else {
      // Full-detail 2D Right-facing fierce stance & coil/settle!
      s.yaw = null;
      s.facing = 1;
      s.cx = 228;
      s.crouch = max(userCrouch, 0.28 + coil1 * 0.28 + land2 * 0.30);
      s.arch = archOff + coil1 * 0.14 + land2 * 0.20;
      s.pitch = coil1 * 0.04 + land2 * 0.05;
      s.tailLift = 0.08 - coil1 * 0.26;
      if (f >= 88 && f <= 100) {
        s.stompWave = { x: s.cx + 38, y: GROUND_Y, life: 1 - (f - 88) / 12, scale: 0.96 };
        if (f <= 90) s.shake = { x: 3, y: 2 };
      }
    }
  }

  else if (sheet.id === 'king_pounce') {
    const coil = win(f, 2, 18, 22, 27);
    const flightT = clamp((f - 24) / 16, 0, 1);
    const inAir = f >= 24 && f < 40;
    const airArc = inAir ? sin(flightT * PI) : 0;
    const landAbsorb = win(f, 39, 42, 46, 54);
    const retT = clamp((f - 50) / 40, 0, 1);

    const startCx = 212, landCx = 272;
    if (f < 24) s.cx = mix(228, startCx, ramp(f, 0, 18));
    else if (f < 40) s.cx = mix(startCx, landCx, flightT);
    else if (f < 50) s.cx = landCx;
    else s.cx = mix(landCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 0.96 + landAbsorb * 0.56);
    s.airY = airArc * 36;
    s.spineStretch = -coil * 0.14 + airArc * 0.22 - landAbsorb * 0.10;
    s.arch = archOff + coil * 0.25 - airArc * 0.22 + landAbsorb * 0.30;
    s.pitch = coil * 0.06 + (inAir ? mix(-0.30, 0.20, flightT) : 0) + landAbsorb * 0.10;
    s.neckPitch = inAir ? mix(-0.16, 0.10, flightT) : coil * 0.05;
    s.headPitch = headPitchOff + (inAir ? mix(-0.20, 0.08, flightT) : -coil * 0.08);
    s.maneSway = inAir ? -1.4 : coil * 0.5;
    s.clawsOut = max(userClaws, clamp(ramp(f, 12, 22) * (1 - ramp(f, 74, 88)), 0, 1));
    s.echo = (f >= 25 && f <= 40) ? clamp(0.45 + airArc * 0.52, 0, 0.96) : 0;
    s.tailWave = u * PI * 6;
    s.tailLift = inAir ? 0.44 : mix(-0.40, 0.08, 1 - coil);
    s.tailTension = inAir ? 0.95 : 0.65;

    if (f >= 24 && f <= 39) s.expression = 'roar';
    else if (f >= 6 && f < 24) s.expression = 'fierce';
    else if (f >= 40 && f <= 54) s.expression = 'fierce';
    else s.expression = fatigueOpt >= 0.45 ? 'tired' : 'normal';

    if (f >= 25 && f <= 39) { s.roarWave = { life: 1 - (f - 25) / 14, scale: 1.05 }; s.steam = 0; }

    if (f < 24) {
      s.feet = buildCrossStepFeet(228, startCx, ramp(f, 0, 18), 8, s.crouch);
    } else if (inAir) {
      const spAng = mix(-0.05, 0.05, s.crouch) + s.pitch;
      const pelY = (GROUND_Y - 80) + s.crouch * 21.5 - s.airY;
      const px = s.cx - 42 - s.spineStretch * 26;
      const shx = px + cos(spAng) * 86 * (1 + s.spineStretch);
      const shy = pelY + sin(spAng) * 86 * (1 + s.spineStretch);
      const hindTrail = sin(flightT * PI);
      s.feet = [
        { x: px - 16 - hindTrail * 34, lift: airArc * 10, toePitch: -0.45 * hindTrail },
        { x: shx + 42,                 lift: airArc * 10, toePitch: 0.30 },
        { x: px - 26 - hindTrail * 38, lift: airArc * 12, toePitch: -0.48 * hindTrail },
        { x: shx + 34,                 lift: airArc * 10, toePitch: 0.32 },
      ];
      const pawW = pow(sin(flightT * PI), 0.42);
      const strikeDrop = smooth(clamp((flightT - 0.45) / 0.55, 0, 1));
      s.paws = [
        { x: shx + 58, y: shy + mix(18, 42, strikeDrop), ang: mix(0.22, 0.58, strikeDrop), spread: 1.32, weight: pawW },
        { x: shx + 48, y: shy + mix(28, 48, strikeDrop), ang: mix(0.28, 0.65, strikeDrop), spread: 1.35, weight: pawW },
      ];
      if (f >= 34 && f <= 43) s.clawSlash = { x: shx + 16, y: shy + 24, life: 1 - (f - 34) / 9, ang: 0.34, scale: 1.05, flip: false };
    } else if (f < 50) {
      s.feet = pinInPlaceFeet(landCx, [-38, +60, -54, +44]);
    } else {
      s.feet = buildCrossStepFeet(landCx, 228, retT, 10);
    }

    if (f >= 23 && f <= 33) s.dust.push({ x: startCx - 50, y: GROUND_Y, life: 1 - (f - 23) / 10, size: 1.30 });
    if (f >= 40 && f <= 56) {
      s.stompWave = { x: landCx + 48, y: GROUND_Y, life: 1 - (f - 40) / 16, scale: 1.25 };
      if (f <= 43) s.shake = { x: (f % 2 ? 4 : -4), y: (f % 3 ? 3 : -2) };
    }
  }

  else if (sheet.id === 'mane_hook_combo') {
    const rise = ramp(f, 3, 18);
    const desc = 1 - ramp(f, 74, 96);
    const r = max(userRear, rise * desc * 0.84);
    const preCoil = win(f, 0, 4, 8, 14);
    const landAbsorb = win(f, 92, 96, 102, 112);

    const [nDx, nDy, nAng, fDx, fDy, fAng] = LION_COMBO_TRACK(f);
    const s1 = win(f, 30, 36, 40, 46);
    const w2 = win(f, 40, 48, 52, 56);
    const s2 = win(f, 52, 58, 63, 72);

    s.rear = r;
    s.crouch = max(userCrouch, preCoil * 0.34 + landAbsorb * 0.34);
    s.clawsOut = max(userClaws, clamp(ramp(f, 6, 16) * (1 - ramp(f, 102, 116)), 0, 1));
    s.pitch = s1 * 0.14 - w2 * 0.16 + s2 * 0.22;
    s.arch = archOff - w2 * 0.24 + s2 * 0.32;
    s.headPitch = headPitchOff - r * 0.08 + s1 * 0.06 + s2 * 0.08;
    s.maneSway = -s2 * 1.4 + w2 * 0.9;
    s.tailWave = u * PI * 6;
    s.tailLift = -0.28 * r;
    s.tailTension = 0.92;
    s.expression = (f >= 16 && f <= 70) ? 'roar' : (f > 70 && f <= 98 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    if (f >= 18 && f <= 40) { s.roarWave = { life: 1 - (f - 18) / 22, scale: 0.96 }; s.steam = 0; }
    if (f >= 54 && f <= 72) { s.roarWave = { life: 1 - (f - 54) / 18, scale: 1.12 }; s.steam = 0; }

    const pelX = mix(s.cx - 42, s.cx - 20, r);
    const pelY = mix(GROUND_Y - 80, GROUND_Y - 66, r) + s.crouch * 21.5;
    const spAng = mix(-0.05, -1.16, r) + s.pitch;
    const sLen = 86 * mix(1.0, 0.96, r);
    const shX = pelX + cos(spAng) * sLen;
    const shY = pelY + sin(spAng) * sLen;

    if (r > 0.04) {
      const w = clamp(r / 0.58, 0, 1);
      s.paws = [
        { x: shX + fDx, y: shY + fDy, ang: fAng, spread: 1.18 + s1 * 0.22, weight: w },
        { x: shX + nDx, y: shY + nDy, ang: nAng, spread: 1.22 + s2 * 0.30, weight: w },
      ];
    }

    if (f >= 33 && f <= 44) {
      s.clawSlash = { x: shX + 6, y: shY + 14, life: 1 - (f - 33) / 11, ang: 0.24, scale: 0.94, flip: true };
      s.echo = 0.78 * (1 - (f - 33) / 11);
    }

    // OHTANI-GRADE PATH-SAMPLED 3-LAYER GOLDEN SWING RIBBON + 4 CLAW TRACKS + GHOST CELS + APEX FLASH on 2nd Hit!
    const trailAlpha = ramp(f, 47, 51) * (1 - ramp(f, 62, 71));
    const apexDt = f - 58;
    if (trailAlpha > 0.02 || (apexDt >= 0 && apexDt <= 17)) {
      s.swipeTrail = {
        alpha: trailAlpha,
        length: 8.2,
        legIdx: 3,
        flash: (apexDt >= 0 && apexDt <= 17)
          ? { dt: apexDt, aim: [shX + 88, shY + 26], strength: 0.90, tilt: -0.18, dir: 1 }
          : null,
      };
      s.echo = max(s.echo, clamp(trailAlpha * 0.96, 0, 0.96));
    }
    const bursts = [];
    if (f >= 46 && f <= 74) bursts.push({ x: s.cx - 34, y: GROUND_Y, age: f - 46, dir: -1, scale: 1.05 });
    if (f >= 57 && f <= 85) bursts.push({ x: s.cx + 12, y: GROUND_Y, age: f - 57, dir: +1, scale: 1.10 });
    if (bursts.length) s.chalkBursts = bursts;

    if (f >= 57 && f <= 60) s.shake = { x: (f % 2 ? 5 : -4), y: (f % 3 ? -3 : 2) };
    if (f >= 92 && f <= 108) s.stompWave = { x: s.cx + 40, y: GROUND_Y, life: 1 - (f - 92) / 16, scale: 0.94 };
  }

  else if (sheet.id === 'throat_clamp') {
    const coil = win(f, 2, 14, 18, 24);
    const lungeT = clamp((f - 18) / 16, 0, 1);
    const clampHold = win(f, 33, 36, 52, 58);
    const retT = clamp((f - 56) / 42, 0, 1);

    const coilCx = 216, biteCx = 262;
    if (f < 18) s.cx = mix(228, coilCx, ramp(f, 0, 14));
    else if (f < 34) s.cx = mix(coilCx, biteCx, smooth(lungeT));
    else if (f < 56) s.cx = biteCx;
    else s.cx = mix(biteCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 0.72 + clampHold * 0.34);
    s.spineStretch = -coil * 0.12 + smooth(lungeT) * (1 - ramp(f, 56, 76)) * 0.14;
    s.pitch = coil * 0.06 - win(f, 20, 28, 32, 35) * 0.10 + clampHold * 0.08;
    s.neckStretch = clampHold * 5.5 + smooth(lungeT) * (1 - retT) * 4.2;
    s.headPitch = headPitchOff - win(f, 20, 28, 32, 35) * 0.16 + clampHold * 0.14;

    if (f >= 36 && f <= 54) {
      const env = sin(((f - 36) / 18) * PI);
      s.headOffsetX = sin((f - 36) * 1.45) * 3.0 * env;
      s.headOffsetY = cos((f - 36) * 1.45) * 1.8 * env;
      s.headPitch += sin((f - 36) * 1.45) * 0.08 * env;
    }
    s.clawsOut = max(userClaws, clamp(ramp(f, 8, 18) * (1 - ramp(f, 78, 94)), 0, 1));
    s.echo = (f >= 20 && f <= 35) ? 0.74 * sin(((f - 20) / 15) * PI) : 0;
    s.tailWave = u * PI * 6;
    s.tailLift = mix(0.04, -0.34, coil) + clampHold * 0.25;
    s.tailTension = 0.90;

    // REAL BITE CYCLE: wide open (roar -> bite) -> F34 SNAP COMPLETELY SHUT (clenched fierce!)
    if (f >= 20 && f < 29) s.expression = 'roar';
    else if (f >= 29 && f < 34) s.expression = 'bite';
    else if (f >= 34 && f <= 60) s.expression = 'fierce';
    else if (f >= 4 && f < 20) s.expression = 'fierce';
    else s.expression = fatigueOpt >= 0.45 ? 'tired' : 'normal';

    if (f >= 34 && f <= 45) {
      s.biteSnap = 1 - (f - 34) / 11;
      if (f <= 37) s.shake = { x: (f % 2 ? 4 : -4), y: (f % 3 ? 2 : -2) };
      s.steam = 0;
    }
    if (f >= 21 && f <= 32) { s.roarWave = { life: 1 - (f - 21) / 11, scale: 0.84 }; s.steam = 0; }

    if (f < 18) s.feet = buildCrossStepFeet(228, coilCx, ramp(f, 0, 14), 8, s.crouch);
    else if (f < 34) {
      s.feet = buildCrossStepFeet(coilCx, biteCx, lungeT, 11, s.crouch);
      if (f >= 20 && f <= 30) s.dust.push({ x: coilCx - 48, y: GROUND_Y, life: 1 - (f - 20) / 10, size: 1.1 });
    } else if (f < 56) {
      s.feet = pinInPlaceFeet(biteCx, [-38, +60, -54, +44]);
    } else {
      s.feet = buildCrossStepFeet(biteCx, 228, retT, 9);
    }
  }

  else if (sheet.id === 'hit_3d_shake') {
    const shock = win(f, 0, 3, 10, 19);
    const recoilT = clamp((f - 5) / 18, 0, 1);
    const shakeEnv = win(f, 26, 33, 66, 78);
    const retT = clamp((f - 82) / 34, 0, 1);

    const [hYaw, hPitchAdd] = LION_SHAKE_TRACK(f);
    const [hYawPrev] = LION_SHAKE_TRACK(max(0, f - 1));
    const hYawVel = hYaw - hYawPrev;

    if (f < 23) s.cx = mix(228, 212, smooth(recoilT));
    else if (f < 82) s.cx = 212;
    else s.cx = mix(212, 228, smooth(retT));

    s.hitFlash = win(f, 0, 2, 5, 11);
    s.furBounce = f <= 26 ? 1 - f / 26 : 0;
    s.crouch = max(userCrouch, shock * 0.24 + shakeEnv * 0.14);
    s.pitch = -shock * 0.12 + shakeEnv * 0.025;
    s.arch = archOff + shock * 0.34;
    // True 3D head-yaw mane shake (+84° <-> -25°) — ZERO vibrating X jitter!
    s.headYaw = hYaw;
    s.headYawVel = hYawVel;
    s.headPitch = headPitchOff - shock * 0.26 + hPitchAdd;
    s.headOffsetX = -shock * 4.5;
    s.bodyTwist = shakeEnv * 0.44;
    s.bodyTwistPhase = hYaw * 1.8;
    s.maneSway = sin(hYaw * 1.4) * 1.25 * shakeEnv - shock * 1.2;
    s.nostrilFlare = max(shock * 0.9, shakeEnv * 0.9);
    s.steam = clamp(max(s.steam, win(f, 32, 40, 56, 68) * 0.72), 0, 1);
    s.tailWave = u * PI * 4;
    s.tailLift = -0.22 * shock + 0.14 * shakeEnv;
    s.tailTension = 0.65;
    s.expression = f <= 21 ? 'hurt' : 'fierce';
    if (f <= 4) s.shake = { x: -4, y: 2 };

    if (f < 23) {
      s.feet = buildCrossStepFeet(228, 212, recoilT, 8, s.crouch);
      if (f >= 6 && f <= 18) s.dust.push({ x: 246, y: GROUND_Y, life: 1 - (f - 6) / 12, size: 0.95 });
    } else if (f >= 82) {
      s.feet = buildCrossStepFeet(212, 228, retT, 8, s.crouch);
    }
  }

  else if (sheet.id === 'king_roar_sigh') {
    const roarIn = win(f, 8, 22, 74, 90);
    const inhale = win(f, 88, 102, 114, 126);
    const sighEnv = win(f, 112, 122, 158, 178);

    s.breath = roarIn * 1.25 + inhale * 0.90 - sighEnv * 0.85;
    s.bellyLag = s.breath * 0.55;
    s.crouch = max(userCrouch, roarIn * 0.18);
    s.pitch = -roarIn * 0.09 + sighEnv * 0.04;
    s.arch = archOff + roarIn * 0.22;
    s.neckStretch = roarIn * 5.0;
    s.headPitch = headPitchOff - roarIn * 0.20 + sighEnv * 0.10;
    s.maneSway = roarIn * sin(f * 0.35) * 0.45;
    s.sigh = sighEnv;
    s.steam = clamp(sighEnv * 0.92, 0, 1);
    s.blink = win(f, 102, 110, 134, 144);
    s.tailWave = u * PI * 3.5;
    s.tailLift = roarIn * 0.32 - sighEnv * 0.26;
    s.tailTension = roarIn > 0.2 ? 0.85 : 0.18;
    s.expression = (f >= 20 && f <= 84) ? 'roar' : (f >= 102 && f <= 174 ? 'tired' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));
    if (f >= 22 && f <= 78) {
      s.roarWave = { life: 1 - (f - 22) / 56, scale: 1.24 };
      s.steam = 0;
    }
  } else {
    applyLionP2Pose(s, sheet, f, u, {
      fatigueOpt, userRear, userCrouch, userClaws, headPitchOff, archOff, baseBr,
    });
  }

  if (exprOverride) s.expression = exprOverride;
  return buildLionRig(s);
}
