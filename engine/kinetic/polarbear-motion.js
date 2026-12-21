// Polar Bear (XX Rank · 500 kg · 2.8m Upright · 1,200 PSI · Arctic Sea-Ice Apex Predator) Core Animation Catalog
// Combines Phase 1 (10 Core Motions) + Phase 2 (24 Extended Motions) = 34 Total Motions across 6 Filter Groups!
// Enforces ALL 16 Distilled Invariants:
//   - Zero unintended foot floats, zero foot teleports (smooth weight ramps on every lift/land!)
//   - 100% CLOSED clenched jaws (`fierce`) on 1,200 PSI bite impacts (zero open-mouth clamping!)
//   - 0.00 echo on 2.5D snap_turn, subtle grounded 500kg muscular tension on 2.8m bipedal roar!

import { buildPolarBearRig, asymBreath, clamp, mix, smooth, ramp, win, GROUND_Y } from './polarbear-rig.js?v=20261221_092647_codex';
import { PHASE2_SHEETS, samplePolarBearPhase2 } from './polarbear-motion-p2.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, max, min, abs, pow } = Math;

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동 연동' },
  { id: 'normal', label: '01 극지 경계' },
  { id: 'fierce', label: '02 으르렁' },
  { id: 'roar',   label: '03 2.8m 포효' },
  { id: 'bite',   label: '04 1,200 PSI' },
  { id: 'hurt',   label: '05 피격' },
  { id: 'tired',  label: '06 탈진' },
  { id: 'front',  label: '07 정면 응시' },
];

const BASE_SHEETS = [
  {
    id: 'idle',
    name: '북극 해빙 경계와 영하 입김 호흡',
    group: '표현',
    n: 240,
    keys: [0, 68, 124, 174, 214],
    notes: ['500kg 해빙 경계', '깊은 극지 들숨', '1.6km 냄새 킁킁', '영하 40도 입김', '자연 눈깜빡임'],
    line: '500kg 북극곰의 유선형 4족 해빙 대기 자세. 어깨 혹 없이 매끈하게 뻗은 긴 목과 영하 40도 얼음 입김이 살아 숨 쉰다.',
    use: '대치 오프닝 · 체급 소개 · 나레이션 배경 컷. 지침도/상처/직립 슬라이더를 조합해 모든 상태를 즉시 점검할 수 있다.',
    detail: '4.0초(240F) 비대칭 호흡(36% 들숨·8% 유지·56% 날숨). 16비트 바이엘 4×4 영하 입김과 크림색 눈꺼풀 깜빡임·귀 씰룩임을 연동했다.',
    sfx: [{ f: 164, kind: 'snort' }],
  },
  {
    id: 'rear_roar',
    name: '2.8m 2족 직립 극지 포효 (시그니처)',
    group: '표현',
    n: 204,
    keys: [12, 46, 86, 128, 176],
    notes: ['뒷발 체중 응축', '2족 기립 전개', '2.8m 극지 포효', '앞발 위협 하강', '500kg 빙판 강착지'],
    line: '북극곰의 상징인 2.8m 완전 직립 위협 포효. 거대한 설피 뒷발을 빙판에 박고 수직으로 솟아올라 백색 사신의 극지 포효를 터뜨린다.',
    use: '체급 위압감 쇼케이스 · 인간(1.74m) 및 코디악/호랑이와의 압도적 체격 비교 오프닝 훅.',
    detail: 'F16~54 4족→2족(rear 0→1) 연속 척추 기립 → F64~134 2.8m 최고점 묵직한 근육 긴장 & 입 위치 정밀 포효 압력파 → F144~176 빙판 파쇄 착지.',
    hit: 82,
    sfx: [{ f: 74, kind: 'roar' }, { f: 174, kind: 'stomp' }],
  },
  {
    id: 'sigh',
    name: '영하 40도 깊은 한숨 & 탈진 호흡',
    group: '표현',
    n: 216,
    keys: [14, 62, 108, 152, 194],
    notes: ['무거운 들숨', '흉곽 최대 팽창', '긴 영하 한숨', '긴 목 가라앉음', '탈진 여운'],
    line: '긴 해빙 혈투 끝에 500kg 흉곽이 묵직하게 가라앉으며 입과 코에서 차가운 영하 입김 한숨이 몽글몽글 피어오른다.',
    use: '교전 소강 상태 · 체력 고갈 나레이션 · 지침 70~100% 연출 컷.',
    detail: '3.6초(216F) 깊은 흉부 팽창 후 F84~172 길고 묵직한 한숨 배출. 16비트 바이엘 4×4 영하 수증기가 위로 떠오르며 자연스럽게 소거된다.',
    sfx: [{ f: 88, kind: 'sigh' }],
  },
  {
    id: 'walk',
    name: '500kg 설피 발바닥 동측 보행',
    group: '이동',
    n: 132,
    keys: [0, 33, 66, 99, 120],
    notes: ['우측 동측 추진', '유선형 목 리듬', '좌측 동측 추진', '설피 발바닥 접지', '해빙 순찰 루프'],
    line: '지름 30cm 설피 발바닥으로 얼음 위를 미끄러짐 없이 디디며 유선형 목을 낮춰 걸어가는 북극곰 특유의 동측 보행.',
    use: '북극 해빙 순찰 · 전열 접근 · 코디악/호랑이와의 체급 비교 행진 컷. 해빙 스크롤과 100% 동기화했다.',
    detail: '2.2초(132F) 1보행 주기(총 104px 이동). 지면 월드 고정 접지(0.00px 슬립)와 2박자 묵직한 동측 충격 리듬을 동기화했다.',
    travel: 104,
    sfx: [{ f: 10, kind: 'step' }, { f: 76, kind: 'step' }],
  },
  {
    id: 'charge',
    name: '시속 40km 빙판 폭발 갤럽 돌진',
    group: '이동',
    n: 90,
    keys: [0, 22, 44, 66, 80],
    notes: ['뒷발 빙판 박차기', '긴 몸통 완전 신장', '설피 앞발 착지 눈보라', '등 아치 수축', '연속 극지 질주'],
    line: '500kg 거구가 시속 40km로 얼음 파편과 눈보라를 뿜어내며 튀어나가는 북극곰 특유의 바운딩 갤럽 돌진.',
    use: '거리 급접근 · 포위망 돌파 · 추격 시퀀스 메인 루프.',
    detail: '1.5초(90F) 동안 2회 폭발 바운딩(총 216px 이동). 착지마다 빙판 눈보라 구름과 얼음 파편, 거친 영하 콧김을 동기화했다.',
    travel: 216,
    sfx: [{ f: 6, kind: 'step' }, { f: 28, kind: 'step' }, { f: 50, kind: 'step' }, { f: 72, kind: 'step' }],
  },
  {
    id: 'snap_turn',
    name: '2.5D 해빙 초고속 급선회 (33각 3D)',
    group: '이동',
    n: 108,
    keys: [0, 20, 42, 64, 92],
    notes: ['우측 경계 응축', '45° 3D 회전 돌입', '90° 정면 백색 위압', '180° 완전 역전', '빙판 제동 안착'],
    line: '후방 기습에 반응해 500kg 거구와 33각도 실사 두상이 잔상·렉 없이 0°→45°→90°→180°로 입체 회전하는 초고속 급선회.',
    use: '100:1 포위전 배후 견제 · 방향 전환 하이라이트 컷.',
    detail: '3-키프레임(0°·45°·90°) 7포인트 피처 워프 33각 두상과 2.5D 원통 몸통 투영을 결합했으며 잔상 0(echo=0)으로 선명도를 극대화했다.',
    sfx: [{ f: 18, kind: 'step' }, { f: 42, kind: 'snort' }, { f: 66, kind: 'skid' }],
  },
  {
    id: 'paw_swipe',
    name: '오타니급 3D 설피 앞발톱 후려치기',
    group: '공격',
    n: 132,
    keys: [14, 42, 56, 68, 114],
    notes: ['반직립 체중 축적', '팔꿈치 하강 장전', '7F 빙하 궤적 참격', '4F 히트스톱 폭발', '500kg 빙판 안착'],
    line: '물범의 두개골을 단번에 부수는 500kg 설피 앞발 후려치기. 오타니급 3단 빙하 궤적 리본과 4갈래 얼음 발톱선이 정면을 가른다.',
    use: '결정타 임팩트 컷 · 방패/뼈 분쇄 연출 · 쇼츠 하이라이트 메인 컷.',
    detail: 'F12~46 2족 기립(rear 0.78)·팔꿈치 하강 장전 → F48~56 고속 전신 회전 + 실좌표 추적 3단 빙하 리본 + 4F 히트스톱 → F88~116 부드러운 4족 복귀.',
    hit: 56,
    sfx: [{ f: 50, kind: 'slash' }, { f: 56, kind: 'pop' }, { f: 114, kind: 'stomp' }],
  },
  {
    id: 'bite_crush',
    name: '1,200 PSI 해빙 최강 턱 분쇄 물어뜯기',
    group: '공격',
    n: 132,
    keys: [14, 46, 62, 92, 116],
    notes: ['낮은 목 신장 응축', '교차 전진·최대 개구', '1,200 PSI 완폐 파쇄', '교차 회수 스텝', '4발 완전 접지'],
    line: '현존 모든 곰 중 최강인 1,200 PSI 치악력으로 긴 목을 뻗어 턱을 100% 꽉 닫아 부수는 정밀 전진 물어뜯기.',
    use: '1,200 PSI 치악력 실측 도해 · 근접 치명타 결정 컷.',
    detail: 'F40~61 최대 개구(bite) → F62 타격 순간 100% 닫힌 송곳니(fierce) 완전 폐쇄 + 얼음/파편 스파크 + 4발 교차 접지(float 0).',
    hit: 62,
    sfx: [{ f: 62, kind: 'chomp' }, { f: 63, kind: 'pop' }, { f: 96, kind: 'snort' }],
  },
  {
    id: 'seal_ice_pounce',
    name: '물범 숨구멍 2족 수직 빙판 파쇄 찍기',
    group: '공격',
    n: 114,
    keys: [10, 34, 48, 58, 96],
    notes: ['숨구멍 포착 응축', '2족 수직 상승', '양앞발 머리 위 정점', '500kg 빙판 파쇄(F58)', '파편 잔진동 복귀'],
    line: '북극곰만의 고유 사냥 필살기 — 두꺼운 북극 해빙을 부수기 위해 2족으로 솟구쳐 500kg 전 체중을 실어 양앞발로 수직 강타!',
    use: '북극곰 생태 시그니처 하이라이트 · 다운된 적 빙판 분쇄 마무리 컷.',
    detail: 'F16~44 수직 직립 + 양앞발 머리 위 결집 → F46~58 폭발적 수직 강하로 F58 해빙 균열·대형 얼음 파편(shatter)과 지면 진동을 동시 폭발시킨다.',
    hit: 58,
    sfx: [{ f: 34, kind: 'roar' }, { f: 58, kind: 'stomp' }, { f: 59, kind: 'pop' }],
  },
  {
    id: 'hit_tired',
    name: '정면 강타 피격 반동 & 극한 탈진',
    group: '반응',
    n: 168,
    keys: [8, 22, 42, 92, 140],
    notes: ['해빙 대치', '정면 강타 움찔', '4발 슬라이드 버팀', '거친 영하 헐떡임', '지친 고개 떨굼'],
    line: '강한 충격을 앞가슴과 안면에 맞고 움찔하며 반 보 밀린 뒤, 거친 영하 입김을 내뿜으며 버텨내는 반응 동작.',
    use: '장기전 누적 피해 · 코디악/하마 강타 피격 · 부위별 상처 65~100% 연동 컷.',
    detail: 'F18~34 피격 반동(hurt 눈 질끈·백색 털뭉치 비산·히트플래시) → F52~158 tired 탈진 표정 & 거친 영하 콧김 호흡.',
    hit: 20,
    sfx: [{ f: 20, kind: 'stomp' }, { f: 78, kind: 'sigh' }],
  },
];

export const SHEETS = [...BASE_SHEETS, ...PHASE2_SHEETS];

function blinkPulse(f, at, dur = 8) {
  const u = (f - at) / dur;
  return (u >= 0 && u <= 1) ? sin(u * PI) : 0;
}

// Grounded quadruped foot trajectory (guaranteed stance >= 50%, crisp lift & snow strike)
function quadFoot(baseX, phase01, stanceFrac, stride, liftH) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < stanceFrac) {
    const t = u / stanceFrac;
    return { x: baseX + mix(stride * 0.5, -stride * 0.5, t), lift: 0, toePitch: 0, planted: true, strike: t < 0.08 };
  }
  const t = (u - stanceFrac) / (1 - stanceFrac);
  const lift = pow(sin(t * PI), 0.85) * liftH;
  const x = baseX + mix(-stride * 0.5, stride * 0.5, smooth(t));
  return { x, lift, toePitch: sin(t * PI * 2) * 0.15, planted: false, strike: false };
}

export function samplePolarBearPose(sheet, f, opts = {}) {
  const n = sheet.n;
  const fatigue = clamp(opts.fatigue ?? (opts.tired ? 0.78 : 0), 0, 1);
  const manualRear = clamp(opts.rear ?? 0, 0, 1);
  const manualCrouch = clamp(opts.crouch ?? 0, 0, 1);
  const manualClaws = clamp(opts.clawsOut ?? 0.80, 0, 1);
  const manualExpr = opts.expr && opts.expr !== 'auto' ? opts.expr : null;
  const manualHeadPitch = (opts.headPitchDeg || 0) * (PI / 180);
  const manualArch = opts.archOffset || 0;
  const damage = opts.damage || null;
  const cx = opts.scaleRef && opts.scaleRef !== 'off' ? 164 : 224;

  let st = {
    cx, f,
    rear: 0, crouch: 0, prone: 0, spineStretch: 0, airY: 0,
    yaw: null, yawVel: 0,
    bodyDrop: 0, pitch: 0, arch: 0, breath: 0, bellyLag: 0,
    neckPitch: 0, neckStretch: 0, headPitch: 0,
    headYaw: 0, headYawVel: 0, bodyTwist: 0, bodyTwistPhase: 0,
    headOffsetX: 0, headOffsetY: 0, facing: 1, echo: 0,
    clawsOut: manualClaws, jawOpen: 0,
    expression: fatigue >= 0.65 ? 'tired' : 'normal',
    blink: 0, earTwitch: 0, nostrilFlare: 0,
    feet: null, paws: null,
    fatigue, wetness: 0.25, hitFlash: 0,
    steam: 0, sigh: 0, breathPhase: undefined,
    biteSnap: 0, roarWave: null, clawSlash: null, swipeTrail: null,
    iceShards: null, stompWave: null, furBounce: 0,
    water: null, shake: null, scrollX: null, damage, dust: [],
  };

  if (sheet.id === 'idle') {
    const cyc = f / n;
    const bFreq = fatigue > 0.5 ? 2.0 : 1.0;
    st.breath = asymBreath(cyc * bFreq) * mix(0.88, 1.55, fatigue);
    const bLag = asymBreath(cyc * bFreq - 0.06);
    st.bodyDrop = st.breath * -1.4 + fatigue * 2.0;
    st.bellyLag = bLag * mix(1.4, 3.0, fatigue);
    st.arch = st.breath * 0.08;
    st.neckPitch = -st.breath * 0.02 + sin(cyc * PI * 2) * 0.015;
    st.headPitch = -st.breath * 0.025 + win(f, 114, 126, 144, 158) * -0.06;
    st.earTwitch = win(f, 118, 124, 134, 142) * sin(f * 0.85);
    st.blink = max(blinkPulse(f, 46, 8), blinkPulse(f, 206, 8));
    const exhaleU = ((cyc * bFreq) % 1);
    const exMask = exhaleU > 0.44 ? sin(clamp((exhaleU - 0.44) / 0.52) * PI) : 0;
    st.steam = exMask * mix(0.50, 0.96, fatigue);
    st.sigh = fatigue >= 0.55 ? exMask * (fatigue - 0.45) * 1.15 : 0;
    st.nostrilFlare = clamp(0.20 + st.steam * 0.72, 0, 1);
  } else if (sheet.id === 'rear_roar') {
    const coil = win(f, 4, 16, 22, 34);
    const up = smooth(clamp((f - 18) / 36)) * (1 - smooth(clamp((f - 142) / 32)));
    const roarPeak = win(f, 64, 78, 118, 136);
    const land = win(f, 172, 176, 182, 196);

    st.rear = up;
    st.bodyDrop = coil * 5.0 + land * 6.5 - roarPeak * 1.8;
    st.pitch = coil * 0.05 - roarPeak * 0.07 + land * 0.04;
    st.arch = coil * 0.22 - roarPeak * 0.14;
    st.breath = roarPeak * 1.8 + sin(f * 0.14) * 0.4;
    st.bellyLag = land * 4.5;
    st.neckStretch = roarPeak * 5.5;
    st.neckPitch = -roarPeak * 0.14 + land * 0.06;
    st.headPitch = -roarPeak * 0.16 + land * 0.06;

    // Grounded subtle 500kg muscular tension (~0.65px, NEVER vibrating hands!)
    const roarTension = roarPeak > 0.35 ? sin(f * 0.40) * 0.65 * roarPeak : 0;
    if (up > 0.01) {
      const shEstX = cx - 18 + cos(-1.26) * 81;
      const shEstY = GROUND_Y - 68 + sin(-1.26) * 81;
      st.paws = [
        { x: shEstX + 44 + roarPeak * 6, y: shEstY + 28 - roarPeak * 7 + roarTension, ang: 0.28 - roarPeak * 0.16, spread: 1.04 + roarPeak * 0.18, weight: up },
        { x: shEstX + 28 + roarPeak * 5, y: shEstY + 38 - roarPeak * 6 - roarTension * 0.6, ang: 0.42 - roarPeak * 0.14, spread: 1.04 + roarPeak * 0.18, weight: up },
      ];
    }

    if (f < 64) st.expression = 'fierce';
    else if (f < 134) { st.expression = 'roar'; st.jawOpen = 128 * roarPeak; }
    else if (f < 186) st.expression = 'fierce';
    else st.expression = fatigue >= 0.6 ? 'tired' : 'normal';

    if (f >= 72 && f <= 126) {
      const life = 1 - ((f - 72) % 27) / 27;
      st.roarWave = { life: life * roarPeak, scale: 1.10 };
      // Brief commanding onset thump ONLY (6F, ZERO continuous roar shiver!)
      if (f >= 74 && f <= 79) st.shake = { x: (f % 2 === 0 ? -2.2 : 2.2), y: 1.8 };
    }
    st.steam = clamp(max(roarPeak * 0.94, win(f, 178, 186, 198, 204) * 0.76), 0, 1);
    st.nostrilFlare = clamp(max(roarPeak, st.steam), 0, 1);

    if (f >= 172 && f <= 190) {
      const life = 1 - (f - 172) / 18;
      st.stompWave = { x: cx + 44, y: GROUND_Y, life, scale: 1.05 };
      st.dust.push({ x: cx + 52, y: GROUND_Y, life, size: 1.5 });
      st.dust.push({ x: cx + 28, y: GROUND_Y, life: life * 0.85, size: 1.3 });
      if (f <= 178) st.shake = { x: (f % 2 === 0 ? -4 : 4), y: 4 };
    }
  } else if (sheet.id === 'sigh') {
    const inhale = win(f, 6, 54, 72, 92);
    const exhale = win(f, 82, 102, 162, 196);
    st.breath = inhale * 1.9 - exhale * 1.45;
    st.bodyDrop = -inhale * 2.4 + exhale * 5.2 + fatigue * 1.5;
    st.bellyLag = exhale * 3.8;
    st.pitch = -inhale * 0.03 + exhale * 0.06;
    st.arch = inhale * 0.14 - exhale * 0.16;
    st.neckPitch = -inhale * 0.05 + exhale * 0.16;
    st.headPitch = -inhale * 0.06 + exhale * 0.22;
    st.expression = f > 76 && f < 194 ? 'tired' : (fatigue >= 0.55 ? 'tired' : 'normal');
    st.blink = max(blinkPulse(f, 34, 10), blinkPulse(f, 138, 16));
    st.sigh = exhale * mix(0.88, 1.0, fatigue);
    st.steam = exhale * 0.95;
    st.breathPhase = clamp((f - 82) / 96, 0, 1);
    st.nostrilFlare = clamp(inhale * 0.4 + exhale * 0.88, 0, 1);
  } else if (sheet.id === 'walk') {
    const cyc = f / n;
    const dist = sheet.travel || 104;
    const worldX = (t) => pulsedWorldX(t, n, dist, 0.14, 0.12, 2);
    st.scrollX = worldX(f);
    const liftH = mix(10.5, 7.5, fatigue);
    const stanceFrac = 0.64;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -41, liftH, toeScale: 0.14 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.14, stanceFrac, restOffset: +53, liftH, toeScale: 0.14 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -59, liftH, toeScale: 0.14 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.64, stanceFrac, restOffset: +37, liftH, toeScale: 0.14 });
    st.feet = [f0, f1, f2, f3];

    const imp = evaluateQuadImpact(st.feet, GROUND_Y, 1.0);
    const prevFeet = [
      worldLockedCyclicFoot(f - 3, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -41, liftH }),
      worldLockedCyclicFoot(f - 3, worldX, { cx, period: n, phaseOffset: 0.14, stanceFrac, restOffset: +53, liftH }),
      worldLockedCyclicFoot(f - 3, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -59, liftH }),
      worldLockedCyclicFoot(f - 3, worldX, { cx, period: n, phaseOffset: 0.64, stanceFrac, restOffset: +37, liftH }),
    ];
    const impLag = evaluateQuadImpact(prevFeet, GROUND_Y, 0.8);

    const c2F = Math.max(0, ...[f1, f3].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2H = Math.max(0, ...[f0, f2].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2M = Math.max(c2F, c2H);
    const c2LagF = Math.max(0, ...[prevFeet[1], prevFeet[3]].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2LagM = Math.max(0, ...prevFeet.map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));

    const dropA = sin((cyc * 2 + 0.18) * PI * 2);
    st.bodyDrop = dropA * 1.0 + 1.2 + c2M * 1.5;
    st.bellyLag = c2LagM * 2.8 + sin(((cyc - 0.06) * 2 + 0.18) * PI * 2) * 1.5;
    st.pitch = sin((cyc + 0.1) * PI * 2) * 0.018 + (c2F - c2H) * 0.014;
    st.arch = -dropA * 0.07 - c2M * 0.05;
    st.neckPitch = -sin((cyc * 2 - 0.12) * PI * 2) * 0.024 + c2F * 0.032;
    st.headPitch = sin((cyc * 2 - 0.18) * PI * 2) * 0.028 + c2LagF * 0.032;
    st.breath = asymBreath(cyc) * mix(0.9, 1.35, fatigue);
    st.expression = fatigue >= 0.6 ? 'tired' : 'normal';
    st.blink = blinkPulse(f, 52, 8);
    st.steam = win(f, 54, 72, 108, 126) * mix(0.45, 0.95, fatigue);
    st.nostrilFlare = st.steam;
    for (const d of imp.dust) st.dust.push(d);
  } else if (sheet.id === 'charge') {
    // 500kg Arctic Bounding Gallop: Zero-slip snowshoe push-off -> explosive lunge -> heavy front catch ("쿵! 쾅! 쿵!")
    const period = 45;
    const distPerCycle = (sheet.travel || 216) / 2; // 108px per 45F bound
    const worldX = (t) => pulsedWorldX(t, period, distPerCycle, 0.36, 0.24, 1);
    st.scrollX = worldX(f);
    const cyc = (f % period) / period;
    const liftH = mix(18.5, 13.5, fatigue);
    const stanceFrac = 0.42; // 45.4px ground travel -> fits 500kg snowshoe leg reach with 0.00px slip!

    const f0 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -41, liftH, toeScale: 0.22 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.09, stanceFrac, restOffset: -59, liftH, toeScale: 0.22 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.50, stanceFrac, restOffset: +55, liftH: liftH * 1.06, toeScale: 0.22 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.59, stanceFrac, restOffset: +39, liftH: liftH * 1.06, toeScale: 0.22 });
    st.feet = [f0, f1, f2, f3];

    const imp = evaluateQuadImpact(st.feet, GROUND_Y, 1.35);
    const prevFeet = [
      worldLockedCyclicFoot(f - 3, worldX, { cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -41, liftH }),
      worldLockedCyclicFoot(f - 3, worldX, { cx, period, phaseOffset: 0.50, stanceFrac, restOffset: +55, liftH }),
      worldLockedCyclicFoot(f - 3, worldX, { cx, period, phaseOffset: 0.09, stanceFrac, restOffset: -59, liftH }),
      worldLockedCyclicFoot(f - 3, worldX, { cx, period, phaseOffset: 0.59, stanceFrac, restOffset: +39, liftH }),
    ];
    const impLag = evaluateQuadImpact(prevFeet, GROUND_Y, 0.8);

    const bound = sin((cyc - 0.24) * PI * 2);
    const airEnv = (!f0.planted && !f1.planted && !f2.planted && !f3.planted) ? 1 : 0;
    st.airY = airEnv * 5.0;
    st.bodyDrop = -bound * 3.6 + 2.2 + imp.frontImpact * 6.8 + imp.hindImpact * 4.8;
    st.bellyLag = impLag.maxImpact * 5.2 - sin((cyc - 0.32) * PI * 2) * 2.2;
    st.pitch = cos((cyc - 0.20) * PI * 2) * 0.072 + 0.03 + (imp.frontImpact - imp.hindImpact) * 0.075;
    st.arch = bound * 0.30 - imp.maxImpact * 0.14;
    st.spineStretch = max(0, bound) * 0.08;
    st.neckStretch = 6.5 + max(0, bound) * 4.0;
    st.neckPitch = 0.06 - st.pitch * 0.24 + imp.frontImpact * 0.08;
    st.headPitch = 0.04 + impLag.frontImpact * 0.09;
    st.breath = sin(cyc * PI * 2) * 1.25;
    st.expression = fatigue >= 0.72 ? 'tired' : (cyc > 0.38 && cyc < 0.64 ? 'bite' : 'fierce');
    st.steam = clamp(win(f % period, 14, 22, 36, 44) * mix(0.84, 1.12, fatigue) + fatigue * 0.3, 0, 1);
    st.nostrilFlare = 0.94;
    for (const d of imp.dust) st.dust.push(d);
    if (imp.frontImpact > 0.42) {
      st.stompWave = { x: f1.impact >= f3.impact ? f1.x : f3.x, y: GROUND_Y, life: imp.frontImpact * 0.9, scale: 1.02 };
      st.shake = { x: 0, y: Math.round(imp.frontImpact * 3.8) };
    } else if (imp.hindImpact > 0.55) {
      st.shake = { x: 0, y: Math.round(imp.hindImpact * 2.4) };
    }
  } else if (sheet.id === 'snap_turn') {
    // True 2.5D cylindrical turnaround 0 -> 180 -> 0 with ZERO echo (Invariant #11!)
    const coil = win(f, 0, 12, 16, 26);
    const uFwd = smooth(clamp((f - 14) / 48));
    const uBack = smooth(clamp((f - 78) / 26));
    const yawNow = uFwd * PI * (1 - uBack);
    const uPrev = smooth(clamp((max(0, f - 1) - 14) / 48));
    const uBPrev = smooth(clamp((max(0, f - 1) - 78) / 26));
    const yawPrev = uPrev * PI * (1 - uBPrev);
    st.yaw = yawNow;
    st.yawVel = (yawNow - yawPrev) * 60;
    st.echo = 0; // Ironclad Invariant #11: ZERO echo on 2.5D turnaround!
    st.crouch = coil * 0.24 + sin(yawNow) * 0.14;
    st.bodyDrop = coil * 4.2 + sin(yawNow) * 2.5;
    st.arch = coil * 0.20;
    st.expression = 'fierce';
    const stepL = sin(clamp((f - 18) / 22) * PI);
    const stepR = sin(clamp((f - 36) / 22) * PI);
    const stepB = sin(clamp((f - 80) / 20) * PI);
    st.feet = [
      { dxLocal: -stepL * 8, dzLocal: 0, lift: stepL * 9 },
      { dxLocal:  stepR * 10, dzLocal: 0, lift: stepR * 11 + stepB * 8 },
      { dxLocal:  stepR * 8, dzLocal: 0, lift: stepR * 8 },
      { dxLocal: -stepL * 10, dzLocal: 0, lift: stepL * 10 + stepB * 9 },
    ];
    st.steam = clamp(0.45 + sin(yawNow) * 0.50, 0, 1);
    if (f >= 60 && f <= 74) {
      st.dust.push({ x: cx - 32, y: GROUND_Y, life: 1 - (f - 60) / 14, size: 1.25 });
    }
  } else if (sheet.id === 'paw_swipe') {
    // Ohtani-Grade 3D Polar Bear Snowshoe-Claw Bipedal Whip!
    const riseT = smooth(clamp((f - 10) / 32));
    const dropT = smooth(clamp((f - 86) / 28));
    const windup = win(f, 12, 42, 48, 55);
    const swipe = smooth(clamp((f - 48) / 8));
    const follow = win(f, 56, 64, 80, 102);
    const land = win(f, 110, 114, 120, 130);
    const inHitstop = f >= 56 && f <= 59;
    const jitter = inHitstop ? ((f % 2 === 0 ? 1 : -1) * 1.8) : 0;

    st.rear = clamp((riseT * 0.78 - swipe * 0.18) * (1 - dropT), 0, 1);
    const cxShiftFn = (t) => {
      const w = win(t, 12, 42, 48, 55);
      const sw = smooth(clamp((t - 48) / 8));
      const dr = smooth(clamp((t - 86) / 28));
      return -w * 10 + sw * (1 - dr) * 20;
    };
    const shiftNow = cxShiftFn(f);
    st.cx = cx + shiftNow + jitter;
    // World-pinned hind stance with 1 grounded forward brace step -> ZERO sliding during strike!
    st.feet = [
      worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
        { liftF: 34, landF: 48, pinF: 58, bias: 6, liftH: 8 },
        { liftF: 96, landF: 112, pinF: 120, bias: 0, liftH: 7 },
      ], -32),
      { x: cx + 53, lift: 0, toePitch: 0 },
      worldLockedScheduledFoot(f, cxShiftFn, st.cx, [
        { liftF: 40, landF: 52, pinF: 58, bias: 8, liftH: 9 },
        { liftF: 102, landF: 118, pinF: 124, bias: 0, liftH: 8 },
      ], -48),
      { x: cx + 37, lift: 0, toePitch: 0 },
    ];
    st.bodyDrop = land * 5.8 - windup * 2.0 + follow * 2.5;
    st.pitch = -windup * 0.08 + swipe * (1 - dropT) * 0.14 + land * 0.04;
    st.arch = windup * 0.20 - follow * 0.14;
    st.neckStretch = swipe * (1 - dropT) * 6.5;
    st.headPitch = -windup * 0.08 + follow * 0.08;
    st.echo = win(f, 48, 52, 58, 66) * 0.72;

    const armW = clamp(st.rear / 0.28, 0, 1);
    if (armW > 0.01) {
      const spAng = mix(0.02, -1.26, st.rear) + st.pitch;
      const shX = mix(st.cx - 44, st.cx - 18, st.rear) + cos(spAng) * 81;
      const shY = mix(GROUND_Y - 72.5, GROUND_Y - 68.0, st.rear) + st.bodyDrop * (1 - st.rear * 0.45) + sin(spAng) * 81;
      // Near striking paw: cocked down-back behind ribs -> explosive arc cleanly BELOW roaring jaw!
      const farX = shX + 26 + swipe * 16;
      const farY = shY + 34 + follow * 6;
      const nearX = shX + mix(-26, 62, swipe) - follow * 8;
      const nearY = shY + mix(42, 22, sin(swipe * PI * 0.72)) + follow * 18;
      st.paws = [
        { x: farX,  y: farY,  ang: 0.36, spread: 1.05, weight: armW },
        { x: nearX, y: nearY, ang: mix(0.88, -0.18, swipe), spread: 1.15 + swipe * 0.25, weight: armW },
      ];
    }
    st.expression = f < 46 ? 'fierce' : (f < 74 ? 'roar' : (f < 118 ? 'fierce' : (fatigue >= 0.6 ? 'tired' : 'normal')));
    if (f >= 49 && f <= 66) {
      const life = clamp(1 - max(0, f - 57) / 9, 0, 1);
      const apex = win(f, 54, 56, 59, 63);
      st.swipeTrail = { pawIdx: 3, f0: 48, f1: 58, span: 10, life, apex, scale: 1.12, dir: 0.12 };
    }
    if (f >= 56 && f <= 78) {
      st.iceShards = [{ x: st.cx + 72, y: GROUND_Y - 96, f0: 56, dur: 22, n: 12, ang: -0.25, spread: 1.2, scale: 1.05 }];
    }
    if (inHitstop) st.shake = { x: (f % 2 === 0 ? -4 : 4), y: 2 };
    if (f >= 110 && f <= 126) {
      const life = 1 - (f - 110) / 16;
      st.stompWave = { x: st.cx + 42, y: GROUND_Y, life, scale: 0.92 };
    }
    st.steam = clamp(0.45 + swipe * 0.5, 0, 1);
  } else if (sheet.id === 'bite_crush') {
    // 1,200 PSI Closed-Jaw Clamp (Invariant #7: F62 switches bite -> 100% CLOSED fierce!)
    const coil = win(f, 6, 22, 30, 42);
    const lunge = smooth(clamp((f - 26) / 36)) * (1 - smooth(clamp((f - 78) / 38)));
    const clampImpact = win(f, 62, 63, 66, 74);
    const inHitstop = f >= 62 && f <= 65;

    st.cx = cx - coil * 8 + lunge * 24 + (inHitstop ? (f % 2 === 0 ? 2 : -2) : 0);
    st.crouch = coil * 0.28 + lunge * 0.18;
    st.bodyDrop = coil * 4.5 + clampImpact * 3.5;
    st.pitch = -coil * 0.05 + lunge * 0.09;
    st.neckStretch = lunge * 11.5;
    st.neckPitch = lunge * 0.08 + clampImpact * 0.06;
    st.headPitch = -win(f, 38, 54, 60, 62) * 0.14 + clampImpact * 0.16;

    // Alternating grounded footsteps forward & back so ZERO unintended floats & ZERO foot teleports!
    const step1 = smooth(clamp((f - 24) / 18)) - smooth(clamp((f - 82) / 18));
    const step2 = smooth(clamp((f - 40) / 18)) - smooth(clamp((f - 96) / 18));
    const lift1 = (win(f, 24, 33, 33, 42) + win(f, 82, 91, 91, 100)) * 9;
    const lift2 = (win(f, 40, 49, 49, 58) + win(f, 96, 105, 105, 114)) * 9;
    st.feet = [
      { x: cx - 41 + step2 * 18, lift: lift2 * 0.7, toePitch: 0 },
      { x: cx + 53 + step1 * 24, lift: lift1,       toePitch: 0 },
      { x: cx - 59 + step1 * 18, lift: lift1 * 0.7, toePitch: 0 },
      { x: cx + 37 + step2 * 24, lift: lift2,       toePitch: 0 },
    ];

    // CRITICAL INVARIANT #7: Open jaw (`bite`) ONLY during lunge approach (F38..61), then 100% CLOSED (`fierce`) on F62 clamp!
    if (f < 38) st.expression = 'fierce';
    else if (f < 62) { st.expression = 'bite'; st.jawOpen = 115 * smooth((f - 38) / 16); }
    else if (f < 114) { st.expression = 'fierce'; st.jawOpen = 0; }
    else st.expression = fatigue >= 0.6 ? 'tired' : 'normal';

    if (f >= 62 && f <= 74) {
      st.biteSnap = clamp(1 - (f - 62) / 12, 0, 1);
      if (inHitstop) st.shake = { x: (f % 2 === 0 ? -4 : 4), y: 3 };
    }
    st.steam = clamp(0.45 + clampImpact * 0.52, 0, 1);
  } else if (sheet.id === 'seal_ice_pounce') {
    // Signature Polar Bear Seal-Hole Vertical Ice-Break Slam (500kg double-paw smash!)
    // Smooth continuous paw lift & smash-down ramp (14F down -> Δfoot <= 18px/F, ZERO foot teleports + full headroom!)
    const coil = win(f, 2, 14, 18, 28);
    const up = smooth(clamp((f - 14) / 26));
    const slam = smooth(clamp((f - 44) / 14));
    const hold = win(f, 58, 60, 74, 96);
    const rearVal = clamp(up * (1 - slam) * 0.86, 0, 1);

    st.rear = rearVal;
    st.crouch = coil * 0.25 + hold * 0.34;
    st.airY = sin(clamp((f - 34) / 22, 0, 1) * PI) * 8 * (1 - slam * 0.6);
    st.bodyDrop = coil * 5.0 + hold * 7.5;
    st.pitch = -rearVal * 0.05 + hold * 0.14;
    st.arch = coil * 0.22 - hold * 0.12;
    st.neckPitch = -rearVal * 0.10 + hold * 0.18;
    st.headPitch = -rearVal * 0.08 + hold * 0.22;

    const armW = smooth(clamp((f - 14) / 14)) * (1 - smooth(clamp((f - 44) / 14)));
    if (armW > 0.01) {
      const spAng = mix(0.025, -1.24, rearVal) + st.pitch;
      const shX = mix(cx - 44, cx - 18, rearVal) + cos(spAng) * 77;
      const shY = mix(GROUND_Y - 77.0, GROUND_Y - 61.5, rearVal) - st.airY + sin(spAng) * 77;
      const apexLift = win(f, 22, 40, 44, 56);
      st.paws = [
        { x: shX + 38 + apexLift * 14, y: shY + 18 - apexLift * 16, ang: -0.18 + slam * 0.78, spread: 1.15, weight: armW },
        { x: shX + 26 + apexLift * 14, y: shY + 24 - apexLift * 14, ang: -0.12 + slam * 0.78, spread: 1.15, weight: armW },
      ];
    }
    st.expression = f < 24 ? 'fierce' : (f < 58 ? 'roar' : (f < 96 ? 'fierce' : (fatigue >= 0.6 ? 'tired' : 'normal')));
    if (f >= 58 && f <= 82) {
      const life = 1 - (f - 58) / 24;
      st.stompWave = { x: cx + 48, y: GROUND_Y, life, scale: 1.32, shatter: true };
      st.dust.push({ x: cx + 62, y: GROUND_Y, life, size: 1.65 });
      st.dust.push({ x: cx + 30, y: GROUND_Y, life: life * 0.9, size: 1.45 });
      if (f <= 66) st.shake = { x: (f % 2 === 0 ? -6 : 6), y: 5 };
    }
    st.steam = clamp(0.42 + win(f, 34, 46, 72, 92) * 0.55, 0, 1);
  } else if (sheet.id === 'hit_tired') {
    const hit = win(f, 16, 20, 26, 44);
    const recover = smooth(clamp((f - 42) / 26));
    const slideBack = smooth(clamp((f - 18) / 14)) * (1 - smooth(clamp((f - 110) / 48)));
    st.cx = cx - slideBack * 16;
    st.bodyDrop = hit * 6.5 + recover * 3.8;
    st.pitch = -hit * 0.10 + recover * 0.04;
    st.arch = hit * 0.24;
    st.neckPitch = -hit * 0.20 + recover * 0.14;
    st.headPitch = -hit * 0.24 + recover * 0.18;
    st.hitFlash = win(f, 18, 20, 23, 28);
    st.furBounce = win(f, 18, 20, 28, 44);
    st.expression = f < 17 ? 'fierce' : (f < 48 ? 'hurt' : 'tired');
    const pant = sin((f - 48) * 0.22) * recover;
    st.breath = pant * 1.35;
    st.steam = clamp(recover * (0.55 + max(0, -pant) * 0.45), 0, 1);
    st.sigh = win(f, 74, 86, 126, 150) * 0.85;
    st.fatigue = max(fatigue, recover * 0.82);
    if (f >= 20 && f <= 38) {
      st.dust.push({ x: st.cx + 42, y: GROUND_Y, life: 1 - (f - 20) / 18, size: 1.2 });
    }
  } else {
    st = samplePolarBearPhase2(sheet.id, f, st, {
      cx, fatigue, manualCrouch, manualClaws, manualRear, manualHeadPitch, manualArch,
    });
  }

  // Apply user manual UI overrides cleanly on top of motion state
  if (manualExpr) st.expression = manualExpr;
  if (manualRear > 0.01 && st.yaw === null && st.prone < 0.05 && !st.water) {
    st.rear = max(st.rear, manualRear);
  }
  if (manualCrouch > 0.01 && st.rear < 0.1 && st.prone < 0.05) {
    st.crouch = max(st.crouch, manualCrouch);
  }
  st.headPitch += manualHeadPitch;
  st.arch += manualArch;
  st.damage = damage;

  return buildPolarBearRig(st);
}
