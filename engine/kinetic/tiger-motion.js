// Siberian (Amur) Tiger (X+ Rank · 270 kg · 3.3m Body+Tail) Core Base 9 Signature Animations v2
// Upgraded to 100% real-time 60fps predator kinetics (ZERO baked-in fake slow-mo that interferes with YouTube post-editing!):
//   - 04 sprint_bound: Authentic low-trajectory 65km/h horizontal rotary gallop (locked fierce expression, huge leg sweep, aerodynamic tail!)
//   - 05 aerial_pounce: Explosive 16F (0.26s) real-time ambush launch & impact (ZERO artificial hang-time slow-mo!)
//   - 06 twin_paw_slash: Snappy real-time bipedal twin-paw boxing (ZERO frozen hitstop slow-mo, Z=3 near-arm depth!)
//   - 07 throat_bite: Wide open lunge -> SNAP JAWS COMPLETELY SHUT (clenched fierce bite!) + lateral tear shudder!
//   - Full 0%..100% progressive fatigue & sub-zero winter breath steam across all states!

import { buildTigerRig, asymBreath, clamp, mix, smooth, ramp, win, GROUND_Y } from './tiger-rig.js?v=20261221_092647_codex';
import { SHEETS_P2, sampleTigerPoseP2 } from './tiger-motion-p2.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, max, min, pow } = Math;

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동' },
  { id: 'normal', label: '경계' },
  { id: 'fierce', label: '매복·노려봄' },
  { id: 'roar',   label: '포효' },
  { id: 'bite',   label: '물어뜯기' },
  { id: 'hurt',   label: '피격' },
  { id: 'tired',  label: '지침' },
  { id: 'front',  label: '정면 응시' },
];

export const SHEETS = [
  {
    id: 'stalk_idle',
    name: '설산 자작나무숲 경계와 호흡',
    group: '표현',
    n: 240,
    travel: 0,
    keys: [0, 62, 90, 178, 226],
    notes: ['경계 자세', '가슴 팽창', '양안 눈깜빡임', '꼬리 끝 S파동', '호흡 순환'],
    line: '시베리아 타이가 설원에서 발톱을 수납한 채 균형을 잡는 270kg 아무르 호랑이의 제자리 경계와 0~100% 지침 호흡입니다.',
    use: '대치 오프닝, 체급 비교 컷, 지침도 0~100% 단계별 연출',
    detail: '비대칭 맹수 호흡 + 지침도(0~100%) 연동 호흡 가속·고개/어깨 처짐·겨울 입김 증강 + 양안 동기화 음영 눈깜빡임.',
    sfx: [{ f: 112, kind: 'snort' }],
  },
  {
    id: 'ambush_crouch',
    name: '매복 저자세 웅크림 (어깨뼈 융기)',
    group: '표현',
    n: 180,
    travel: 0,
    keys: [0, 34, 68, 114, 162],
    notes: ['경계 출발', '무게중심 하강', '어깨뼈 융기·발톱 반개방', '꼬리 끝 긴장 틱', '자세 복원'],
    line: '호랑이 특유의 매복 저자세입니다. 몸이 바닥에 낮게 깔리면서 등 위로 어깨뼈가 솟구치고 꼬리 끝만 살기를 띠며 흔들립니다.',
    use: '100대 1 기습 직전, 타깃 조준 컷, 수풀 매복 인서트',
    detail: '고양이과 해부학(scapulaLift + 디지티그레이드 발목 접힘 + 스핑크스 전방 앞발 접지)과 반개방 발톱(clawsOut=0.68).',
    sfx: [{ f: 64, kind: 'snort' }],
  },
  {
    id: 'feline_prowl',
    name: '은밀한 고양이과 포복 보행',
    group: '이동',
    n: 132,
    travel: 108,
    keys: [0, 33, 66, 99, 124],
    notes: ['뒷발 밀어내기', '유연한 허리 파동', '앞발 무음 착지', '수평 시선 고정', '연속 순환'],
    line: '발톱을 완전히 집어넣고 눈 위를 소리 없이 미끄러지듯 다가가는 대형 고양이과 포복 보행입니다.',
    use: '거리 좁히기, 먹잇감 포위 순회, 입장 씬',
    detail: '월드 고정 접지(0.00px 슬립)와 머리를 수평으로 고정한 채 어깨·골반만 교차 파동하는 고양이과 4박자 보행 및 7마디 꼬리 관성 지연.',
    sfx: [{ f: 18, kind: 'step' }, { f: 84, kind: 'step' }],
  },
  {
    id: 'sprint_bound',
    name: '65km/h 수평 로터리 질주',
    group: '이동',
    n: 72,
    travel: 264,
    keys: [0, 12, 22, 36, 58],
    notes: ['배 밑 사지 집결', '뒷발 후방 폭발 킥', '수평 공중 신전(+21%)', '앞발 전방 착지·끌기', '2차 고속 로터리'],
    line: '위아래로 통통 튀지 않고 낮고 길게 지면을 훑으며 65km/h로 쏘아 나가는 실제 대형 고양이과 수평 로터리 갤럽입니다.',
    use: '고속 추격전, 돌파 돌진, 100명 진영 급습 이동',
    detail: '펄스 추진 로터리 갤럽 + 월드 고정 접지(0.00px 슬립, 문워크 0) + 앞발 착지 압축·눈보라·단일 고정 노려봄 표정.',
    sfx: [{ f: 6, kind: 'step' }, { f: 28, kind: 'stomp' }, { f: 42, kind: 'step' }, { f: 64, kind: 'stomp' }],
  },
  {
    id: 'aerial_pounce',
    name: '10m 공중 급습 도약 덮치기',
    group: '공격',
    n: 96,
    hit: 36,
    keys: [0, 20, 31, 40, 74],
    notes: ['매복 압축 코일', '16F 실시간 폭발 도약', '공중 정점·양앞발 전개', '착지 물어 고정·충격파', '교차 스텝 복귀'],
    line: '임의 슬로모션 없이 실제 1배속 맹수 속도로 0.26초 만에 폭발 도약해 덮치는 시그니처 급습기입니다(유튜브 후반 슬로 편집 최적화).',
    use: '오프닝 선제 기습, 유튜브 후반부 타임리맵 슬로모션 소스, 킬 피니셔',
    detail: '인위적 공중 정지·슬로모션 0F — 16F 실시간 탄도 궤적 + 4겹 잔상 + 입 고정 포효 미스트 + 착지 즉시 턱 고정(fierce) + 무부유 복귀.',
    sfx: [{ f: 25, kind: 'roar' }, { f: 35, kind: 'slash' }, { f: 40, kind: 'stomp' }],
  },
  {
    id: 'twin_paw_slash',
    name: '2족 직립 양앞발 10cm 연속 찢기',
    group: '공격',
    n: 120,
    hit: 56,
    keys: [0, 20, 36, 56, 94],
    notes: ['스프링 2족 기립', '1타 왼앞발 베기', '2타 오른앞발 피니셔', 'Z=3 앞발·4선 궤적', '유연한 무음 착지'],
    line: '인위적 정지 없이 실제 60fps 맹수 복싱 속도로 왼·오른 앞발 10cm 발톱을 연속으로 휘두르는 근접 연격입니다.',
    use: '근접 난타, 코디악 불곰·실버백 정면 교차전, 다수 격퇴',
    detail: '앞면 팔 Z=3 최전경 고정(가슴·턱털·뒷팔 원근 완벽 분리), 1타(F36)→2타(F56) 실시간 연속 찢기 후 충격 흡수 착지.',
    sfx: [{ f: 18, kind: 'roar' }, { f: 35, kind: 'slash' }, { f: 55, kind: 'slash' }, { f: 94, kind: 'stomp' }],
  },
  {
    id: 'throat_bite',
    name: '1,050 PSI 급소 목덜미 물어뜯기',
    group: '공격',
    n: 102,
    hit: 34,
    keys: [0, 16, 28, 34, 76],
    notes: ['저자세 조준 코일', '교차 스텝 돌진·개구', '1,050 PSI 턱 완전 폐쇄', '물고 흔들기 토크', '교차 스텝 원위치'],
    line: '턱을 크게 벌리며 급습한 뒤 명중 순간 송곳니를 꽉 다물어(완전 폐쇄) 목덜미를 물어 흔드는 시베리아 호랑이 결정타입니다.',
    use: '1대1 결판, 맹수전 급소 제압, 킬 카운트 마무리',
    detail: 'F20~33 최대 개구 돌진 → F34 명중 즉시 clenched `fierce` 턱 완전 폐쇄 + 사쿠가 파편 + 좌우 찢기 반동 + 전 구간 교차 스텝(부유 0건).',
    sfx: [{ f: 22, kind: 'roar' }, { f: 34, kind: 'chomp' }],
  },
  {
    id: 'hit_tired',
    name: '강타 피격 반동과 거친 숨 몰아쉬기',
    group: '반응',
    n: 168,
    keys: [0, 8, 26, 84, 140],
    notes: ['충격 직격·털 비산', '교차 반스텝 버팀', '거친 호흡 전환', '어깨 처짐·겨울 입김', '지친 경계 유지'],
    line: '강한 일격을 맞고 털이 튀며 반 스텝 밀려난 뒤, 차가운 설원 공기 속으로 거친 숨과 입김을 토해내는 피격 반응입니다.',
    use: '장기전 피로 누적, 대형 맹수 반격 허용 컷, 체력 저하 연출',
    detail: '주황·백색·흑색 겨울털 비산(furBounce)과 1회 단호한 반동 후 교차 스텝 접지, 거친 흉곽 호흡과 농밀한 겨울 입김으로 연결.',
    sfx: [{ f: 2, kind: 'chomp' }, { f: 22, kind: 'step' }, { f: 78, kind: 'snort' }, { f: 126, kind: 'snort' }],
  },
  {
    id: 'deep_sigh',
    name: '지친 맹수의 깊은 한숨',
    group: '표현',
    n: 216,
    keys: [0, 48, 66, 122, 186],
    notes: ['깊은 들숨·가슴 팽창', '양안 감음·정적', '길게 뱉는 겨울 한숨', '어깨·꼬리 처짐', '서서히 회복'],
    line: '전투 후 숨을 깊이 들이마셨다가 양쪽 눈을 감고 차가운 시베리아 공기 속으로 길고 옅은 한숨을 토해내는 서사 표현입니다.',
    use: '전투 직후 여운 컷, 100대 1 후반부 체력 소진 서사 연출',
    detail: '양안 동기화 음영 눈감음(F52~86) + 승인된 16비트 Bayer 4×4 반투명 입김으로 자연스럽게 상승·소거되는 한숨.',
    sfx: [{ f: 72, kind: 'sigh' }],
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

// Rotary gallop single-leg stride solver: smooth continuous full forward-back feline sweep!
function gallopLeg(baseX, cycle, phaseOff, fwdReach, backKick, liftH, isHind) {
  const p = ((cycle - phaseOff) % 1 + 1) % 1;
  // 0.00..0.34: Stance ground drive (sweeps smoothly from front contact to rear push-off!)
  // 0.34..0.58: Rear follow-through kick / lift
  // 0.58..1.00: Explosive forward recovery sweep
  if (p < 0.34) {
    const t = p / 0.34;
    return {
      x: baseX + mix(fwdReach, -backKick * 0.72, t),
      lift: 0,
      toePitch: 0,
    };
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
    [-41, 0.62, 1.00],
    [+63, 0.00, 0.38],
    [-57, 0.20, 0.58],
    [+47, 0.42, 0.80],
  ];
  return offs.map(([dx, a, b]) => {
    const p = clamp((t - a) / (b - a), 0, 1);
    const s = smooth(p);
    const lift = (p > 0.02 && p < 0.98) ? sin(p * PI) * liftH : 0;
    return {
      x: mix(cxFrom + dx, cxTo + dx, s),
      lift,
      toePitch: lift > 0.5 ? sin(p * PI) * 0.18 : 0,
    };
  });
}

export function sampleTigerPose(sheet, f, opts = {}) {
  const n = sheet.n;
  const u = (f % n) / n;
  const fatigueOpt = clamp(opts.fatigue ?? (opts.tired ? 0.80 : 0), 0, 1);
  const userRear = clamp(opts.rear ?? 0, 0, 1);
  const userCrouch = clamp(opts.crouch ?? 0, 0, 1);
  const userClaws = clamp(opts.clawsOut ?? 0, 0, 1);
  const exprOverride = opts.expr && opts.expr !== 'auto' ? opts.expr : null;
  const headPitchOff = ((opts.headPitchDeg || 0) * PI) / 180;
  const archOff = opts.archOffset || 0;
  const wetOpt = opts.wetness ?? 0.25;
  const dmgOpt = opts.damage || null;

  // Dynamic fatigue-driven breathing frequency & winter breath steam (0% -> subtle winter nose mist; 100% -> heavy panting steam!)
  const breathCycles = mix(2, 4, fatigueOpt);
  const baseBreathPhase = (u * breathCycles) % 1;
  const baseBr = asymBreath(baseBreathPhase);
  const baseBrLag = asymBreath(baseBreathPhase - 0.09);
  const exhaleAmt = clamp(-baseBr, 0, 1);
  const baseSteam = clamp(mix(0.24, 1.00, fatigueOpt) * exhaleAmt + fatigueOpt * 0.22, 0, 1);

  let s = {
    cx: 228,
    f,
    rear: userRear,
    crouch: userCrouch,
    prone: 0,
    spineStretch: 0,
    airY: 0,
    bodyDrop: fatigueOpt * 3.8,
    pitch: fatigueOpt * 0.035,
    arch: archOff - fatigueOpt * 0.10,
    breath: baseBr * mix(0.55, 1.35, fatigueOpt),
    bellyLag: baseBrLag * mix(0.35, 0.90, fatigueOpt),
    neckPitch: fatigueOpt * 0.09,
    neckStretch: 0,
    headPitch: headPitchOff + fatigueOpt * 0.15,
    headOffsetX: 0,
    headOffsetY: fatigueOpt * 2.2,
    facing: 1,
    echo: 0,
    clawsOut: userClaws,
    tailWave: u * PI * 4,
    tailLift: 0.05 - fatigueOpt * 0.34,
    tailTension: mix(0.25, 0.12, fatigueOpt),
    jawOpen: 0,
    expression: fatigueOpt >= 0.45 ? 'tired' : 'normal',
    blink: 0,
    earTwitch: 0,
    nostrilFlare: max(0, -baseBr) * mix(0.35, 0.95, fatigueOpt),
    feet: null,
    paws: null,
    fatigue: fatigueOpt,
    wetness: wetOpt,
    hitFlash: 0,
    dust: [],
    steam: baseSteam,
    sigh: 0,
    breathPhase: baseBreathPhase,
    biteSnap: 0,
    roarWave: null,
    clawSlash: null,
    stompWave: null,
    furBounce: 0,
    shake: null,
    scrollX: null,
    damage: dmgOpt,
  };

  if (sheet.id === 'stalk_idle') {
    s.bodyDrop = baseBr * (-0.9 - fatigueOpt * 0.7) + fatigueOpt * 4.4;
    s.headPitch = headPitchOff + sin(u * PI * 2) * 0.02 + baseBr * (-0.015 - fatigueOpt * 0.015) + fatigueOpt * 0.16;
    s.neckPitch = baseBr * -0.015 + fatigueOpt * 0.10;
    s.blink = win(f, 84, 88, 92, 96) + win(f, 186, 190, 194, 198);
    s.earTwitch = sin(win(f, 110, 114, 120, 125) * PI) * (1.1 - fatigueOpt * 0.6);
    s.tailWave = u * PI * mix(4, 2.5, fatigueOpt);
    s.tailLift = 0.05 + sin(u * PI * 2) * 0.07 - fatigueOpt * 0.36;
    s.tailTension = mix(0.28, 0.10, fatigueOpt) + userCrouch * 0.40;
  }

  else if (sheet.id === 'ambush_crouch') {
    const cr = win(f, 14, 54, 136, 174);
    s.crouch = max(userCrouch, cr);
    s.spineStretch = -cr * 0.06;
    s.arch = archOff - cr * 0.18;
    s.neckPitch = cr * 0.08 + fatigueOpt * 0.06;
    s.neckStretch = cr * 4.0;
    s.headPitch = headPitchOff - cr * 0.07 + sin(f * 0.08) * 0.014 + fatigueOpt * 0.08;
    s.clawsOut = max(userClaws, cr * 0.68);
    s.tailWave = u * PI * 8;
    s.tailLift = mix(0.05, -0.44, cr);
    s.tailTension = mix(0.25, 0.96, cr);
    s.expression = cr > 0.36 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');
    s.blink = win(f, 154, 158, 162, 166);
    s.nostrilFlare = max(cr * 0.55, s.nostrilFlare);
    const px = s.cx - 45 - s.spineStretch * 28;
    const shx = px + 92 * (1 + s.spineStretch);
    s.feet = [
      { x: px + 6 - cr * 10,   lift: 0, toePitch: 0 },
      { x: shx + 18 + cr * 32, lift: 0, toePitch: 0 },
      { x: px - 12 - cr * 12,  lift: 0, toePitch: 0 },
      { x: shx + 2 + cr * 28,  lift: 0, toePitch: 0 },
    ];
  }

  else if (sheet.id === 'feline_prowl') {
    const dist = sheet.travel || 108;
    const worldX = (t) => pulsedWorldX(t, n, dist, 0.14, 0.12, 2);
    s.scrollX = worldX(f);
    const cr = max(userCrouch, 0.34);
    s.crouch = cr;
    const stanceFrac = 0.64;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -41, liftH: 10.5, toeScale: 0.18 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.24, stanceFrac, restOffset: +62, liftH: 11.5, toeScale: 0.18 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -57, liftH: 10.5, toeScale: 0.18 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period: n, phaseOffset: 0.74, stanceFrac, restOffset: +46, liftH: 11.5, toeScale: 0.18 });
    s.feet = [f0, f1, f2, f3];
    const imp = evaluateQuadImpact(s.feet, GROUND_Y, 0.68);

    const bob = sin(u * PI * 4) * 1.4 + imp.maxImpact * 1.8;
    s.bodyDrop = bob + fatigueOpt * 3.0;
    s.pitch = sin(u * PI * 4 + 0.6) * 0.024 + (imp.frontImpact - imp.hindImpact) * 0.022 + fatigueOpt * 0.03;
    s.arch = archOff + sin(u * PI * 4) * 0.15 - imp.maxImpact * 0.06;
    s.neckPitch = -s.pitch * 0.7 + 0.05 + fatigueOpt * 0.06;
    s.headPitch = headPitchOff - s.pitch * 0.6 - 0.04 + fatigueOpt * 0.10;
    s.headOffsetY = -bob * 0.55 + fatigueOpt * 1.5;
    s.clawsOut = userClaws;
    s.tailWave = u * PI * 4;
    s.tailLift = -0.18 + sin(u * PI * 2) * 0.12 - fatigueOpt * 0.20;
    s.tailTension = 0.42;
    s.expression = fatigueOpt >= 0.55 ? 'tired' : 'fierce';
    for (const d of imp.dust) s.dust.push(d);
  }

  else if (sheet.id === 'sprint_bound') {
    // AUTHENTIC 65km/h ZERO-SLIP HORIZONTAL TIGER ROTARY GALLOP (2 bounds × 36F = 72F, travel 264!)
    // - World-pinned paws (0.00px slip, ZERO backward treadmill moonwalk!)
    // - Pulsed hind-coil launch -> sleek horizontal missile stretch -> crisp front-paw catch ("탁! 쿵! 탁! 쿵!")
    const period = 36;
    const distPerCycle = (sheet.travel || 264) / 2; // 132px per 36F rotary bound
    const worldX = (t) => pulsedWorldX(t, period, distPerCycle, 0.38, 0.22, 1);
    s.scrollX = worldX(f);
    const cycle = (f % period) / period;
    const stanceFrac = 0.36; // 47.5px ground span -> inside feline digitigrade IK reach, 0.00px slip!

    const f2 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -55, liftH: 18.0, toeScale: 0.28 }); // nearHind
    const f0 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period, phaseOffset: 0.09, stanceFrac, restOffset: -41, liftH: 17.0, toeScale: 0.28 }); // farHind
    const f1 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period, phaseOffset: 0.50, stanceFrac, restOffset: +62, liftH: 17.5, toeScale: 0.28 }); // farFront
    const f3 = worldLockedCyclicFoot(f, worldX, { cx: s.cx, period, phaseOffset: 0.59, stanceFrac, restOffset: +48, liftH: 18.5, toeScale: 0.28 }); // nearFront
    s.feet = [f0, f1, f2, f3];

    const imp = evaluateQuadImpact(s.feet, GROUND_Y, 1.15);
    const prevFeet = [
      worldLockedCyclicFoot(f - 3, worldX, { cx: s.cx, period, phaseOffset: 0.09, stanceFrac, restOffset: -41, liftH: 17 }),
      worldLockedCyclicFoot(f - 3, worldX, { cx: s.cx, period, phaseOffset: 0.50, stanceFrac, restOffset: +62, liftH: 17.5 }),
      worldLockedCyclicFoot(f - 3, worldX, { cx: s.cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -55, liftH: 18 }),
      worldLockedCyclicFoot(f - 3, worldX, { cx: s.cx, period, phaseOffset: 0.59, stanceFrac, restOffset: +48, liftH: 18.5 }),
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
    s.clawsOut = max(userClaws, 0.88);
    s.echo = (glideWin > 0.20 || airEnv) ? clamp(max(glideWin, airEnv * 0.6) * 0.44, 0, 0.42) : 0;
    s.tailWave = u * PI * 8;
    s.tailLift = 0.52 + extWave * 0.14;
    s.tailTension = 0.75;
    s.expression = fatigueOpt >= 0.75 ? 'tired' : 'fierce';
    s.steam = clamp(0.42 * max(0, -sin(cycle * PI * 2)) + fatigueOpt * 0.35, 0, 1);
    s.breathPhase = cycle;
    for (const d of imp.dust) s.dust.push(d);
    if (imp.frontImpact > 0.48) {
      s.stompWave = { x: f1.impact >= f3.impact ? f1.x : f3.x, y: GROUND_Y, life: imp.frontImpact * 0.85, scale: 0.90 };
      s.shake = { x: 0, y: Math.round(imp.frontImpact * 3.0) };
    } else if (imp.hindImpact > 0.58) {
      s.shake = { x: 0, y: Math.round(imp.hindImpact * 2.2) };
    }
  }

  else if (sheet.id === 'aerial_pounce') {
    // REAL-TIME 60FPS EXPLOSIVE AMBUSH POUNCE (96F = 1.6s — ZERO baked-in fake slow-mo!)
    // 0..24: Low ambush crouch coil
    // 24..40: 16F (0.26s) EXPLOSIVE REAL-TIME LAUNCH & DIVE (YouTube editors can slow-mo cleanly to any speed!)
    // 40..48: Crushing touchdown & clenched impact grip
    // 48..92: Smooth grounded alternating cross-step return (0 floats!)
    const coil = win(f, 2, 18, 22, 27);
    const flightT = clamp((f - 24) / 16, 0, 1);
    const inAir = f >= 24 && f < 40;
    const airArc = inAir ? sin(flightT * PI) : 0;
    const landAbsorb = win(f, 39, 42, 46, 54);
    const retT = clamp((f - 50) / 40, 0, 1);

    const startCx = 212;
    const landCx = 274;
    if (f < 24) s.cx = mix(228, startCx, ramp(f, 0, 18));
    else if (f < 40) s.cx = mix(startCx, landCx, flightT); // Pure linear real-time ballistic horizontal velocity!
    else if (f < 50) s.cx = landCx;
    else s.cx = mix(landCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 1.0 + landAbsorb * 0.58);
    s.airY = airArc * 38;
    s.spineStretch = -coil * 0.14 + airArc * 0.24 - landAbsorb * 0.10;
    s.arch = archOff + coil * 0.25 - airArc * 0.22 + landAbsorb * 0.30;
    s.pitch = coil * 0.06 + (inAir ? mix(-0.30, 0.20, flightT) : 0) + landAbsorb * 0.10;
    s.neckPitch = inAir ? mix(-0.16, 0.10, flightT) : coil * 0.05;
    s.headPitch = headPitchOff + (inAir ? mix(-0.20, 0.08, flightT) : -coil * 0.08);
    s.clawsOut = max(userClaws, clamp(ramp(f, 12, 22) * (1 - ramp(f, 74, 88)), 0, 1));
    s.echo = (f >= 25 && f <= 40) ? clamp(0.45 + airArc * 0.52, 0, 0.96) : 0;
    s.tailWave = u * PI * 6;
    s.tailLift = inAir ? 0.42 : mix(-0.42, 0.08, 1 - coil);
    s.tailTension = inAir ? 0.95 : (coil > 0.2 ? 0.92 : 0.32);

    if (f >= 24 && f <= 39) s.expression = 'roar';
    else if (f >= 6 && f < 24) s.expression = 'fierce';
    else if (f >= 40 && f <= 54) s.expression = 'fierce'; // Snaps jaws SHUT on crushing impact!
    else s.expression = fatigueOpt >= 0.45 ? 'tired' : 'normal';

    if (f >= 25 && f <= 39) {
      s.roarWave = { life: 1 - (f - 25) / 14, scale: 1.02 };
      s.steam = 0;
    }

    if (f < 24) {
      s.feet = buildCrossStepFeet(228, startCx, ramp(f, 0, 18), 8, s.crouch);
    } else if (inAir) {
      const spAng = mix(-0.03, 0.05, s.crouch) + s.pitch;
      const pelY = (GROUND_Y - 82) + s.crouch * 22.5 - s.airY;
      const px = s.cx - 45 - s.spineStretch * 28;
      const shx = px + cos(spAng) * 92 * (1 + s.spineStretch);
      const shy = pelY + sin(spAng) * 92 * (1 + s.spineStretch);
      const hindTrail = sin(flightT * PI);
      s.feet = [
        { x: px - 16 - hindTrail * 36, lift: airArc * 10, toePitch: -0.45 * hindTrail },
        { x: shx + 44,                 lift: airArc * 10, toePitch: 0.30 },
        { x: px - 28 - hindTrail * 40, lift: airArc * 12, toePitch: -0.48 * hindTrail },
        { x: shx + 36,                 lift: airArc * 10, toePitch: 0.32 },
      ];
      const pawW = pow(sin(flightT * PI), 0.42);
      const strikeDrop = smooth(clamp((flightT - 0.45) / 0.55, 0, 1));
      s.paws = [
        { x: shx + 62, y: shy + mix(18, 42, strikeDrop), ang: mix(0.22, 0.58, strikeDrop), spread: 1.32, weight: pawW },
        { x: shx + 52, y: shy + mix(28, 48, strikeDrop), ang: mix(0.28, 0.65, strikeDrop), spread: 1.35, weight: pawW },
      ];
      if (f >= 34 && f <= 43) {
        s.clawSlash = { x: shx + 18, y: shy + 24, life: 1 - (f - 34) / 9, ang: 0.34, scale: 1.05, flip: false };
      }
    } else if (f < 50) {
      // Fixed world-locked landing feet (NEVER slide with dynamic spineStretch!)
      s.feet = pinInPlaceFeet(landCx, [-41, +63, -57, +47]);
    } else {
      s.feet = buildCrossStepFeet(landCx, 228, retT, 10);
    }

    if (f >= 23 && f <= 33) {
      s.dust.push({ x: startCx - 54, y: GROUND_Y, life: 1 - (f - 23) / 10, size: 1.30 });
    }
    if (f >= 40 && f <= 56) {
      s.stompWave = { x: landCx + 52, y: GROUND_Y, life: 1 - (f - 40) / 16, scale: 1.25 };
      if (f <= 43) s.shake = { x: (f % 2 ? 4 : -4), y: (f % 3 ? 3 : -2) };
    }
  }

  else if (sheet.id === 'twin_paw_slash') {
    // REAL-TIME 60FPS FELINE BIPEDAL TWIN-PAW BOXING (120F = 2.0s — ZERO artificial frozen hitstop!)
    const rise = ramp(f, 3, 18);
    const desc = 1 - ramp(f, 70, 94);
    const r = max(userRear, rise * desc * 0.86);
    const preCoil = win(f, 0, 4, 8, 14);
    const landAbsorb = win(f, 91, 95, 100, 110);

    s.rear = r;
    s.crouch = max(userCrouch, preCoil * 0.34 + landAbsorb * 0.32);
    s.clawsOut = max(userClaws, clamp(ramp(f, 6, 16) * (1 - ramp(f, 102, 116)), 0, 1));

    const w1 = win(f, 18, 28, 32, 36);
    const s1 = win(f, 32, 36, 40, 46);
    const w2 = win(f, 40, 50, 52, 56);
    const s2 = win(f, 52, 56, 61, 70);

    s.pitch = -w1 * 0.10 + s1 * 0.16 - w2 * 0.14 + s2 * 0.22;
    s.arch = archOff - w2 * 0.22 + s2 * 0.30;
    s.headPitch = headPitchOff - r * 0.08 + s1 * 0.06 + s2 * 0.10;
    s.tailWave = u * PI * 6;
    s.tailLift = -0.30 * r;
    s.tailTension = 0.85;
    s.expression = (f >= 16 && f <= 68) ? 'roar' : (f > 68 && f <= 98 ? 'fierce' : (fatigueOpt >= 0.45 ? 'tired' : 'normal'));

    if (f >= 18 && f <= 40) { s.roarWave = { life: 1 - (f - 18) / 22, scale: 0.94 }; s.steam = 0; }
    if (f >= 52 && f <= 70) { s.roarWave = { life: 1 - (f - 52) / 18, scale: 1.08 }; s.steam = 0; }

    const pelX = mix(s.cx - 45, s.cx - 22, r);
    const pelY = mix(GROUND_Y - 82, GROUND_Y - 68, r) + s.crouch * 22.5;
    const spAng = mix(-0.03, -1.16, r) + s.pitch;
    const sLen = 92 * mix(1.0, 0.96, r);
    const shX = pelX + cos(spAng) * sLen;
    const shY = pelY + sin(spAng) * sLen;

    const farX = shX + mix(36, 62, s1) - w1 * 6;
    const farY = shY + mix(24, -8, w1) + s1 * 30;
    const nearX = shX + mix(30, 66, s2) - w2 * 8;
    const nearY = shY + mix(32, 6, w2) + s2 * 24;

    if (r > 0.04) {
      s.paws = [
        { x: farX,  y: farY,  ang: mix(0.20, 0.72, s1) - w1 * 0.45, spread: 1.15 + s1 * 0.20, weight: clamp(r / 0.65, 0, 1) },
        { x: nearX, y: nearY, ang: mix(0.26, 0.80, s2) - w2 * 0.48, spread: 1.18 + s2 * 0.25, weight: clamp(r / 0.65, 0, 1) },
      ];
    }

    if (f >= 34 && f <= 45) {
      s.clawSlash = { x: shX + 6, y: shY + 12, life: 1 - (f - 34) / 11, ang: 0.22, scale: 0.92, flip: true };
      s.echo = 0.82 * (1 - (f - 34) / 11);
    }
    if (f >= 54 && f <= 68) {
      s.clawSlash = { x: shX + 10, y: shY + 18, life: 1 - (f - 54) / 14, ang: 0.30, scale: 1.08, flip: false };
      s.echo = 0.94 * (1 - (f - 54) / 14);
      if (f >= 55 && f <= 58) s.shake = { x: (f % 2 ? 4 : -4), y: (f % 3 ? 3 : -2) };
    }
    if (f >= 92 && f <= 108) {
      s.stompWave = { x: s.cx + 42, y: GROUND_Y, life: 1 - (f - 92) / 16, scale: 0.92 };
    }
  }

  else if (sheet.id === 'throat_bite') {
    // 1,050 PSI THROAT-CLAMP KILLING BITE (102F = 1.7s — JAWS SNAP COMPLETELY SHUT ON IMPACT!)
    // 0..18: Low predatory coil (fierce)
    // 18..34: Explosive cross-step lunge with jaws opening WIDE (roar F20..29 -> bite F29..33)
    // 34..56: IMPACT! JAWS SNAP COMPLETELY SHUT into clenched interlocking-fang `fierce` + crushing splinters + lateral tear shudder!
    // 56..98: Clean grounded alternating cross-step recovery (0 floats!)
    const coil = win(f, 2, 14, 18, 24);
    const lungeT = clamp((f - 18) / 16, 0, 1);
    const clampHold = win(f, 33, 36, 52, 58);
    const retT = clamp((f - 56) / 42, 0, 1);

    const coilCx = 216;
    const biteCx = 264;
    if (f < 18) s.cx = mix(228, coilCx, ramp(f, 0, 14));
    else if (f < 34) s.cx = mix(coilCx, biteCx, smooth(lungeT));
    else if (f < 56) s.cx = biteCx;
    else s.cx = mix(biteCx, 228, smooth(retT));

    s.crouch = max(userCrouch, coil * 0.76 + clampHold * 0.36);
    s.spineStretch = -coil * 0.12 + smooth(lungeT) * (1 - ramp(f, 56, 76)) * 0.14;
    s.pitch = coil * 0.06 - win(f, 20, 28, 32, 35) * 0.10 + clampHold * 0.10;
    s.neckStretch = clampHold * 6.0 + smooth(lungeT) * (1 - retT) * 4.5;
    s.headPitch = headPitchOff - win(f, 20, 28, 32, 35) * 0.16 + clampHold * 0.15;

    // Vicious clamped-jaw lateral/rotational tear shudder AFTER jaws snap shut at F34!
    if (f >= 36 && f <= 54) {
      const env = sin(((f - 36) / 18) * PI);
      s.headOffsetX = sin((f - 36) * 1.45) * 3.0 * env;
      s.headOffsetY = cos((f - 36) * 1.45) * 1.8 * env;
      s.headPitch += sin((f - 36) * 1.45) * 0.08 * env;
    }
    s.clawsOut = max(userClaws, clamp(ramp(f, 8, 18) * (1 - ramp(f, 78, 94)), 0, 1));
    // Keep standing/lunging bite silhouette razor-sharp (no muddy ghost smear on bite!)
    s.echo = 0;
    s.tailWave = u * PI * 6;
    s.tailLift = mix(0.05, -0.35, coil) + clampHold * 0.25;
    s.tailTension = 0.90;

    // REAL BITE CYCLE: coil(fierce) -> wide-open lunge(roar -> bite) -> SNAP COMPLETELY SHUT(clenched fierce!) -> recover!
    if (f >= 20 && f < 29) s.expression = 'roar';
    else if (f >= 29 && f < 34) s.expression = 'bite';
    else if (f >= 34 && f <= 60) s.expression = 'fierce'; // JAWS CLAMPED SHUT WITH INTERLOCKING FANGS!
    else if (f >= 4 && f < 20) s.expression = 'fierce';
    else s.expression = fatigueOpt >= 0.45 ? 'tired' : 'normal';

    if (f >= 34 && f <= 45) {
      s.biteSnap = 1 - (f - 34) / 11;
      if (f <= 37) s.shake = { x: (f % 2 ? 4 : -4), y: (f % 3 ? 2 : -2) };
      s.steam = 0;
    }
    if (f >= 21 && f <= 32) {
      s.roarWave = { life: 1 - (f - 21) / 11, scale: 0.82 };
      s.steam = 0;
    }

    if (f < 18) {
      s.feet = buildCrossStepFeet(228, coilCx, ramp(f, 0, 14), 8, s.crouch);
    } else if (f < 34) {
      s.feet = buildCrossStepFeet(coilCx, biteCx, lungeT, 11, s.crouch);
      if (f >= 20 && f <= 30) s.dust.push({ x: coilCx - 50, y: GROUND_Y, life: 1 - (f - 20) / 10, size: 1.1 });
    } else if (f < 56) {
      s.feet = pinInPlaceFeet(biteCx, [-41, +63, -57, +47]);
    } else {
      s.feet = buildCrossStepFeet(biteCx, 228, retT, 9);
    }
  }

  else if (sheet.id === 'hit_tired') {
    const shock = win(f, 0, 3, 9, 18);
    const recoilT = clamp((f - 6) / 22, 0, 1);
    const recoverT = clamp((f - 128) / 36, 0, 1);
    const pantPhase = ((f - 26) / 38) % 1;
    const pant = f >= 26 ? asymBreath(pantPhase) : 0;

    if (f < 28) s.cx = mix(228, 212, smooth(recoilT));
    else if (f < 128) s.cx = 212;
    else s.cx = mix(212, 228, smooth(recoverT));

    s.hitFlash = win(f, 0, 2, 5, 11);
    s.furBounce = f <= 26 ? 1 - f / 26 : 0;
    s.fatigue = max(fatigueOpt, ramp(f, 18, 36) * (1 - ramp(f, 146, 166) * 0.45));
    s.crouch = max(userCrouch, shock * 0.24 + s.fatigue * 0.14);
    s.pitch = -shock * 0.11 + s.fatigue * 0.045;
    s.arch = archOff + shock * 0.34;
    s.headPitch = headPitchOff - shock * 0.24 + s.fatigue * 0.15;
    s.headOffsetX = -shock * 4.5;
    s.breath = f >= 26 ? pant * 1.25 : -0.6;
    s.bellyLag = f >= 26 ? asymBreath(pantPhase - 0.10) * 0.78 : -0.3;
    s.breathPhase = f >= 26 ? pantPhase : 0.2;
    s.steam = f >= 26 ? clamp(0.25 + max(0, -pant) * 0.85, 0, 1) : 0;
    s.nostrilFlare = max(shock * 0.9, max(0, -pant) * 0.85);
    s.tailWave = u * PI * 3;
    s.tailLift = -0.30 * s.fatigue - shock * 0.22;
    s.tailTension = 0.18;
    s.expression = f <= 22 ? 'hurt' : 'tired';

    if (f < 28) {
      s.feet = buildCrossStepFeet(228, 212, recoilT, 8, s.crouch);
      if (f >= 6 && f <= 20) s.dust.push({ x: 248, y: GROUND_Y, life: 1 - (f - 6) / 14, size: 0.95 });
    } else if (f >= 128) {
      s.feet = buildCrossStepFeet(212, 228, recoverT, 8, s.crouch);
    }
  }

  else if (sheet.id === 'deep_sigh') {
    const inhale = ramp(f, 0, 52);
    const exhale = ramp(f, 70, 162);
    const recover = ramp(f, 168, 212);
    const sighEnv = win(f, 70, 82, 138, 168);

    const chest = inhale * (1 - exhale * 1.25) + recover * 0.25;
    s.breath = chest * 0.95;
    s.bellyLag = chest * 0.55;
    s.sigh = sighEnv;
    s.steam = clamp(sighEnv * 0.95, 0, 1);
    s.fatigue = max(fatigueOpt, win(f, 44, 72, 152, 206) * 0.72);
    s.bodyDrop = -inhale * 1.5 + exhale * 3.8 * (1 - recover) + fatigueOpt * 2.5;
    s.pitch = -inhale * 0.025 + exhale * 0.045 * (1 - recover);
    s.headPitch = headPitchOff - inhale * 0.04 + exhale * 0.11 * (1 - recover);
    s.blink = win(f, 52, 60, 74, 86);
    s.tailWave = u * PI * 2.5;
    s.tailLift = -0.28 * sighEnv - fatigueOpt * 0.20;
    s.tailTension = 0.14;
    s.expression = (f >= 52 && f <= 178) ? 'tired' : (fatigueOpt >= 0.45 ? 'tired' : 'normal');
    s.breathPhase = f < 70 ? 0.25 : 0.68;
  }

  else {
    sampleTigerPoseP2(sheet, f, s, {
      walkFoot, gallopLeg, buildCrossStepFeet,
      fatigueOpt, userRear, userCrouch, userClaws, headPitchOff, archOff,
    });
  }

  if (exprOverride) s.expression = exprOverride;
  return buildTigerRig(s);
}
