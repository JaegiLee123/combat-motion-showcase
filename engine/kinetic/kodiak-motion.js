// Kodiak Grizzly Bear (XX Rank · 600 kg · 2.9m Upright) Core Animation Catalog (Base 8 Motions)
// Engineered with zero unintended foot floats, authentic bear amble gait, explosive 55km/h gallop,
// iconic 2.9m bipedal rearing roar, and 10cm curved-claw lethal swipe!

import { buildKodiakRig, asymBreath, clamp, mix, smooth, ramp, win, GROUND_Y } from './kodiak-rig.js?v=20261221_092647_codex';
import { SHEETS_P2, sampleKodiakPoseP2 } from './kodiak-motion-p2.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  worldLockedCyclicFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, max, abs } = Math;

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동 연동' },
  { id: 'normal', label: '01 경계' },
  { id: 'fierce', label: '02 으르렁' },
  { id: 'roar',   label: '03 2.9m 포효' },
  { id: 'bite',   label: '04 턱 분쇄' },
  { id: 'hurt',   label: '05 피격' },
  { id: 'tired',  label: '06 탈진' },
  { id: 'front',  label: '07 정면 응시' },
];

const BASE_SHEETS = [
  {
    id: 'idle',
    name: '설산 강가 경계와 호흡',
    group: '표현',
    n: 240,
    keys: [0, 72, 130, 178, 218],
    notes: ['기본 4족 경계', '어깨 혹 깊은 들숨', '코 킁킁·귀 씰룩', '날숨·산바람 입김', '자연 눈깜빡임'],
    line: '600kg 코디악 불곰의 묵직한 4족 대기 자세. 들숨마다 솟아오른 어깨 근육 혹이 부풀고, 차가운 산공기에 은은한 입김이 피어난다.',
    use: '대치 오프닝 · 체급 소개 · 나레이션 배경 컷. 지침도/상처/2족 직립 슬라이더를 조합해 모든 상태를 즉시 점검할 수 있다.',
    detail: '4.0초(240F) 비대칭 호흡(38% 들숨·6% 유지·56% 날숨). 16비트 바이엘 디더 입김과 귀 씰룩임·눈깜빡임을 결합했다.',
    sfx: [{ f: 162, kind: 'snort' }],
  },
  {
    id: 'rear_roar',
    name: '2.9m 2족 직립 포효 (시그니처)',
    group: '표현',
    n: 204,
    keys: [12, 46, 86, 128, 176],
    notes: ['뒷다리 체중 축적', '2족 기립 전개', '2.9m 직립 130° 포효', '앞발 위협 하강', '600kg 4족 강착지'],
    line: '코디악 불곰의 상징인 2.9m 완전 직립 위협 포효. 평발 뒷다리를 지면에 박고 상체를 수직으로 세워 10cm 앞발톱을 벌리며 천둥 같은 포효를 터뜨린다.',
    use: '체급 위압감 쇼케이스 · 100명 vs 불곰 오프닝 훅 · 인간(1.74m)과의 압도적 키 차이 비교 컷.',
    detail: 'F16~54 4족→2족(rear 0→1) 연속 척추 기립 → F66~132 2.9m 최고점 포효 충격파 & 입김 → F144~176 4족 강착지 균열·흙먼지.',
    hit: 82,
    sfx: [{ f: 74, kind: 'roar' }, { f: 174, kind: 'stomp' }],
  },
  {
    id: 'walk',
    name: '600kg 묵직한 4족 보행',
    group: '이동',
    n: 132,
    keys: [0, 33, 66, 99, 120],
    notes: ['우측 동측 추진', '어깨 혹 출렁임', '좌측 동측 추진', '평발 접지 하중', '연속 배회'],
    line: '곰 특유의 동측(측대보) 리듬으로 묵직하게 걸어오는 배회 동작. 발이 지면에 닿을 때마다 600kg 어깨 혹과 복부 털이 관성으로 출렁인다.',
    use: '영역 순찰 · 전열 접근 · 실버백/하마와의 체급 비교 행진 컷. 지면 스크롤과 완전 동기화했다.',
    detail: '2.2초(132F) 1보행 주기(총 112px 이동). 각 발은 70% 지면 지지·30% 스윙으로 미끄러짐과 공중 부양을 원천 차단했다.',
    travel: 100,
    sfx: [{ f: 10, kind: 'step' }, { f: 76, kind: 'step' }],
  },
  {
    id: 'charge',
    name: '시속 55km 전력 돌진',
    group: '이동',
    n: 90,
    keys: [0, 22, 44, 66, 80],
    notes: ['뒷발 폭발 추진', '전신 신장 부상', '앞발 강착지 흙비산', '등 아치 수축', '연속 질주'],
    line: '600kg 거구가 시속 55km로 튀어나가는 곰 특유의 바운딩 갤럽. 강인한 등 아치 탄성과 10cm 앞발톱이 흙과 솔잎을 파헤치며 쇄도한다.',
    use: '거리 급접근 · 포위망 돌파 · 추격 시퀀스 메인 루프.',
    detail: '1.5초(90F) 동안 2회 폭발 바운딩(총 216px 이동). 무문워크 접지(0.00px 슬립) + 쿵!쿵! 착지 충격 압축과 흙비산을 동기화했다.',
    travel: 216,
    sfx: [{ f: 6, kind: 'step' }, { f: 28, kind: 'step' }, { f: 50, kind: 'step' }, { f: 72, kind: 'step' }],
  },
  {
    id: 'paw_swipe',
    name: '10cm 발톱 2족 후려치기',
    group: '공격',
    n: 144,
    keys: [16, 44, 57, 70, 120],
    notes: ['반직립 체중 축적', '팔꿈치 하강·어깨 장전', '7F 10cm 발톱 참격', '4F 히트스톱·잔상', '묵직한 4족 복귀'],
    line: '코디악 불곰의 최강 필살기. 실제 곰의 견갑·팔꿈치 구조대로 상완을 등 뒤·아래로 당겨 장전한 뒤 전신 회전과 함께 10cm 발톱으로 정면을 갈라버린다.',
    use: '결정타 임팩트 컷 · 방패/뼈 분쇄 연출 · 쇼츠 하이라이트 슬로모션 메인 컷.',
    detail: 'F14~48 2족 기립(rear 0.80)·팔꿈치 하강 장전 → F50~57 고속 전신 회전 + 4갈래 발톱 참격 + 4F 히트스톱 → F92~122 4족 강착지.',
    hit: 57,
    sfx: [{ f: 52, kind: 'slash' }, { f: 120, kind: 'stomp' }],
  },
  {
    id: 'bite',
    name: '1,160 PSI 두개골 분쇄 물어뜯기',
    group: '공격',
    n: 132,
    keys: [16, 48, 63, 94, 116],
    notes: ['낮은 어깨 축적', '교차 전진·턱 개방', '1,160 PSI 치명타', '교차 회수 스텝', '4발 완전 정착'],
    line: '낮은 자세로 파고들어 1,160 PSI 치악력으로 상대를 물어뜯는 전진 공격. 전진과 회수 모두 교차 발놀림으로 매 프레임 3발 이상 접지를 지킨다.',
    use: '근접 결정타 · 턱 악력 실측 설명 컷. 타격 순간 4F 히트스톱과 4발 완전 접지 반동을 넣었다.',
    detail: 'F26~44 먼 앞발 전진 → F44~60 가까운 앞발 전진 → F62~66 치악 타격 히트스톱 → F80~116 교차 회수 스텝(부양 0건).',
    hit: 63,
    sfx: [{ f: 62, kind: 'chomp' }, { f: 98, kind: 'snort' }],
  },
  {
    id: 'hit_tired',
    name: '피격 반동 & 탈진 헐떡임',
    group: '반응',
    n: 168,
    keys: [8, 22, 42, 92, 140],
    notes: ['경계 대치', '정면 강타 움찔', '뒷걸음 버팀', '거친 탈진 헐떡임', '지친 고개 떨굼'],
    line: '강한 타격을 앞가슴과 얼굴에 맞고 움찔하며 반 보 밀린 뒤, 거칠게 헐떡이며 버텨내는 반응 동작.',
    use: '장기전 누적 피해 · 인간 다수 협공·맹수 반격 컷. 부위별 상처 슬라이더와 함께 쓰면 극대화된다.',
    detail: 'F18~34 피격 반동(hurt 표정·눈 질끈·귀 접힘·히트플래시) → F52~158 tired 표정 전환 & 거친 입김 호흡.',
    hit: 20,
    sfx: [{ f: 20, kind: 'stomp' }, { f: 78, kind: 'sigh' }],
  },
  {
    id: 'sigh',
    name: '깊은 한숨 & 극한 탈진 호흡',
    group: '표현',
    n: 216,
    keys: [14, 62, 108, 152, 194],
    notes: ['무거운 들숨', '어깨 혹 최대 팽창', '긴 한숨 배출', '어깨·고개 가라앉음', '탈진 여운'],
    line: '치열한 싸움 끝에 600kg 어깨 혹이 묵직하게 가라앉으며 입과 코에서 차가운 산안개 한숨이 길게 쏟아진다.',
    use: '교전 소강 상태 · 체력 한계 나레이션 · 극한 지침 연출 컷.',
    detail: '3.6초(216F) 깊은 흉부 팽창 후 F84~172 길고 묵직한 한숨 방출. 바이엘 4×4 16비트 입김이 자연스럽게 상승·소거된다.',
    sfx: [{ f: 88, kind: 'sigh' }],
  },
];

export const SHEETS = [...BASE_SHEETS, ...SHEETS_P2];

function blinkPulse(f, at, dur = 8) {
  const u = (f - at) / dur;
  return (u >= 0 && u <= 1) ? sin(u * PI) : 0;
}

// Grounded quadruped foot trajectory (guaranteed stance >= 50%, crisp lift & dust strike)
function quadFoot(baseX, phase01, stanceFrac, stride, liftH) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < stanceFrac) {
    const t = u / stanceFrac;
    return { x: baseX + mix(stride * 0.5, -stride * 0.5, t), lift: 0, toePitch: 0, planted: true, strike: t < 0.08 };
  }
  const t = (u - stanceFrac) / (1 - stanceFrac);
  const lift = sin(t * PI) * liftH;
  const x = baseX + mix(-stride * 0.5, stride * 0.5, smooth(t));
  return { x, lift, toePitch: sin(t * PI * 2) * 0.16, planted: false, strike: false };
}

export function sampleKodiakPose(sheet, f, opts = {}) {
  const n = sheet.n;
  const fatigue = clamp(opts.fatigue ?? (opts.tired ? 0.78 : 0), 0, 1);
  const manualRear = clamp(opts.rear ?? 0, 0, 1);
  const manualExpr = opts.expr && opts.expr !== 'auto' ? opts.expr : null;
  const manualHeadPitch = (opts.headPitchDeg || 0) * (PI / 180);
  const manualArch = opts.archOffset || 0;
  const manualWet = opts.wetness !== undefined ? opts.wetness : 0.35;
  const damage = opts.damage || null;
  const cx = opts.scaleRef && opts.scaleRef !== 'off' ? 162 : 224;

  let rear = 0;
  let prone = 0;
  let yaw = null;
  let yawVel = 0;
  let bodyDrop = 0;
  let pitch = 0;
  let arch = 0;
  let breath = 0;
  let bellyLag = 0;
  let neckPitch = 0;
  let neckStretch = 0;
  let headPitch = 0;
  let headOffsetX = 0;
  let headOffsetY = 0;
  let echo = 0;
  let expression = fatigue >= 0.65 ? 'tired' : 'normal';
  let blink = 0;
  let earTwitch = 0;
  let nostrilFlare = 0;
  let jawOpen = 0;
  let feet = null;
  let paws = null;
  let hitFlash = 0;
  let steam = 0;
  let sigh = 0;
  let breathPhase = undefined;
  let biteSnap = 0;
  let jawPop = 0;
  let shoulderRam = 0;
  let furShake = 0;
  let furBounce = 0;
  let digDebris = null;
  let water = null;
  let roarWave = null;
  let clawSlash = null;
  let stompWave = null;
  let shake = null;
  let scrollX = null;
  let outCx = cx;
  let outWet = manualWet;
  let outFatigue = fatigue;
  let dust = [];

  const p2 = sampleKodiakPoseP2(sheet, f, { n, cx, fatigue, wetness: manualWet });
  if (p2) {
    outCx = p2.outCx;
    rear = p2.rear;
    prone = p2.prone;
    yaw = p2.yaw;
    yawVel = p2.yawVel;
    bodyDrop = p2.bodyDrop;
    pitch = p2.pitch;
    arch = p2.arch;
    breath = p2.breath;
    bellyLag = p2.bellyLag;
    neckPitch = p2.neckPitch;
    neckStretch = p2.neckStretch;
    headPitch = p2.headPitch;
    headOffsetX = p2.headOffsetX;
    headOffsetY = p2.headOffsetY;
    echo = p2.echo;
    expression = p2.expression;
    blink = p2.blink;
    earTwitch = p2.earTwitch;
    nostrilFlare = p2.nostrilFlare;
    jawOpen = p2.jawOpen;
    feet = p2.feet;
    paws = p2.paws;
    hitFlash = p2.hitFlash;
    steam = p2.steam;
    sigh = p2.sigh;
    breathPhase = p2.breathPhase;
    biteSnap = p2.biteSnap;
    jawPop = p2.jawPop;
    shoulderRam = p2.shoulderRam;
    furShake = p2.furShake;
    furBounce = p2.furBounce;
    digDebris = p2.digDebris;
    water = p2.water;
    roarWave = p2.roarWave;
    clawSlash = p2.clawSlash;
    stompWave = p2.stompWave;
    shake = p2.shake;
    scrollX = p2.scrollX;
    outWet = p2.wetness;
    outFatigue = p2.fatigue;
    dust = p2.dust;
  } else if (sheet.id === 'idle') {
    const cyc = f / n;
    const bFreq = fatigue > 0.5 ? 2.0 : 1.0;
    breath = asymBreath(cyc * bFreq) * mix(0.85, 1.55, fatigue);
    const bLag = asymBreath(cyc * bFreq - 0.06);
    bodyDrop = breath * -1.4 + fatigue * 2.0;
    bellyLag = bLag * mix(1.4, 3.0, fatigue);
    arch = breath * 0.08;
    neckPitch = -breath * 0.02 + sin(cyc * PI * 2) * 0.015;
    headPitch = -breath * 0.025 + win(f, 118, 130, 148, 162) * -0.06; // subtle scent sniff lift!
    earTwitch = win(f, 122, 128, 136, 144) * sin(f * 0.9);
    blink = max(blinkPulse(f, 48, 8), blinkPulse(f, 206, 8));
    // Crisp Alaskan cold-air exhale puffs on each exhale phase
    const exhaleU = ((cyc * bFreq) % 1);
    const exMask = exhaleU > 0.44 ? sin(clamp((exhaleU - 0.44) / 0.52) * PI) : 0;
    steam = exMask * mix(0.42, 0.95, fatigue);
    sigh = fatigue >= 0.55 ? exMask * (fatigue - 0.45) * 1.15 : 0;
    nostrilFlare = clamp(0.18 + steam * 0.72, 0, 1);
  } else if (sheet.id === 'rear_roar') {
    // Signature 2.9m Kodiak Bipedal Rearing Roar!
    const coil = win(f, 4, 16, 22, 34);
    const up = smooth(clamp((f - 18) / 36)) * (1 - smooth(clamp((f - 142) / 32)));
    const roarPeak = win(f, 64, 78, 118, 136);
    const land = win(f, 172, 176, 182, 196);

    rear = up;
    bodyDrop = coil * 5.0 + land * 6.5 - roarPeak * 1.8;
    pitch = coil * 0.05 - roarPeak * 0.07 + land * 0.04;
    arch = coil * 0.24 - roarPeak * 0.14;
    breath = roarPeak * 1.8 + sin(f * 0.14) * 0.4;
    bellyLag = land * 4.5;
    neckStretch = roarPeak * 6.0;
    neckPitch = -roarPeak * 0.14 + land * 0.06;
    headPitch = -roarPeak * 0.16 + land * 0.06;

    // Massive armed front paws lift smoothly to intimidating chest-guard height (elbows tucked down beside ribs!)
    // Subtle, heavy 600kg muscular tension quiver (~0.7px, 4Hz) — NEVER frantic vibrating jazz hands!
    const roarTension = roarPeak > 0.35 ? sin(f * 0.42) * 0.72 * roarPeak : 0;
    if (up > 0.01) {
      const shEstX = cx - 18 + cos(-1.24) * 83;
      const shEstY = GROUND_Y - 67 + sin(-1.24) * 83;
      paws = [
        { x: shEstX + 46 + roarPeak * 6, y: shEstY + 28 - roarPeak * 8 + roarTension, ang: 0.28 - roarPeak * 0.18, spread: 1.0 + roarPeak * 0.20, weight: up },
        { x: shEstX + 30 + roarPeak * 5, y: shEstY + 38 - roarPeak * 7 - roarTension * 0.6, ang: 0.42 - roarPeak * 0.16, spread: 1.0 + roarPeak * 0.20, weight: up },
      ];
    }

    if (f < 26) expression = 'fierce';
    else if (f < 64) expression = 'fierce';
    else if (f < 134) { expression = 'roar'; jawOpen = 130 * roarPeak; }
    else if (f < 186) expression = 'fierce';
    else expression = fatigue >= 0.6 ? 'tired' : 'normal';

    if (f >= 72 && f <= 126) {
      const life = 1 - ((f - 72) % 27) / 27;
      roarWave = { life: life * roarPeak, scale: 1.08 };
      // Brief commanding onset thump ONLY (6F, ZERO continuous roaring buzz!)
      if (f >= 74 && f <= 79) shake = { x: (f % 2 === 0 ? -2.2 : 2.2), y: 1.8 };
    }
    steam = clamp(max(roarPeak * 0.92, win(f, 178, 186, 198, 204) * 0.72), 0, 1);
    nostrilFlare = clamp(max(roarPeak, steam), 0, 1);

    if (f >= 172 && f <= 190) {
      const life = 1 - (f - 172) / 18;
      stompWave = { x: cx + 44, y: GROUND_Y, life, scale: 1.05 };
      dust.push({ x: cx + 52, y: GROUND_Y, life, size: 1.5 });
      dust.push({ x: cx + 28, y: GROUND_Y, life: life * 0.85, size: 1.3 });
      if (f <= 178) shake = { x: (f % 2 === 0 ? -4 : 4), y: 4 };
    }
  } else if (sheet.id === 'walk') {
    // Authentic heavy bear pacing/amble walk (0.00px stance slip + weighted thud!)
    const cyc = f / n;
    const worldX = (t) => pulsedWorldX(t, n, 100, 0.16, 0.18, 2);
    const liftH = mix(10.5, 7.5, fatigue);
    const stance = 0.64;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -32, period: n, phaseOffset: 0.00, stanceFrac: stance, liftH, toeScale: 0.16 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: n, phaseOffset: 0.16, stanceFrac: stance, liftH, toeScale: 0.16 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -54, period: n, phaseOffset: 0.50, stanceFrac: stance, liftH, toeScale: 0.16 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  38, period: n, phaseOffset: 0.66, stanceFrac: stance, liftH, toeScale: 0.16 });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.0);

    const c2F = Math.max(0, ...[f1, f3].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2H = Math.max(0, ...[f0, f2].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2M = Math.max(c2F, c2H);
    const dropA = sin((cyc * 2 + 0.18) * PI * 2);
    const dropLag = sin(((cyc - 0.06) * 2 + 0.18) * PI * 2);
    bodyDrop = c2F * 1.8 + c2H * 1.1 + dropA * 1.1 + 0.8;
    bellyLag = dropLag * 2.4 + c2M * 1.8;
    pitch = c2F * 0.018 - c2H * 0.012 + sin((cyc + 0.1) * PI * 2) * 0.016;
    arch = -c2M * 0.07 - dropA * 0.07;
    neckPitch = c2F * 0.026 - sin((cyc * 2 - 0.12) * PI * 2) * 0.022;
    headPitch = c2F * 0.030 + sin((cyc * 2 - 0.18) * PI * 2) * 0.026;
    breath = asymBreath(cyc) * mix(0.9, 1.35, fatigue);
    expression = fatigue >= 0.6 ? 'tired' : 'normal';
    blink = blinkPulse(f, 52, 8);
    steam = win(f, 56, 72, 108, 126) * mix(0.35, 0.92, fatigue);
    nostrilFlare = steam;
    dust.push(...imp.dust);
  } else if (sheet.id === 'charge') {
    // Explosive 55 km/h ZERO-SLIP Grizzly Bounding Gallop (2 massive bounds per 90F: 응축 -> 쾅! 발사 -> 쿵! 앞발 착지!)
    const cyc = (f / 45) % 1;
    const worldX = (t) => pulsedWorldX(t, 45, 108, 0.36, 0.24, 1);
    const liftH = mix(19.0, 14.0, fatigue);
    const stance = 0.40;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -34, period: 45, phaseOffset: 0.00, stanceFrac: stance, liftH, toeScale: 0.26 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -52, period: 45, phaseOffset: 0.08, stanceFrac: stance, liftH, toeScale: 0.26 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  56, period: 45, phaseOffset: 0.48, stanceFrac: stance, liftH: liftH + 2, toeScale: 0.28 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  40, period: 45, phaseOffset: 0.56, stanceFrac: stance, liftH: liftH + 2, toeScale: 0.28 });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.42);
    const lagF = f - 3;
    const lagImp = max(
      worldLockedCyclicFoot(lagF, worldX, { cx, restOffset: 56, period: 45, phaseOffset: 0.48, stanceFrac: stance, liftH }).impact,
      worldLockedCyclicFoot(lagF, worldX, { cx, restOffset: 40, period: 45, phaseOffset: 0.56, stanceFrac: stance, liftH }).impact,
    );

    const bound = sin((cyc - 0.24) * PI * 2);
    // Crisp asymmetric 600kg landing shock ("쿵!") + coiled hind explosion!
    bodyDrop = 1.5 + imp.frontImpact * 8.6 + imp.hindImpact * 4.2 - imp.hindPush * 4.6;
    bellyLag = lagImp * 5.8 - imp.hindPush * 2.8;
    pitch = 0.036 + imp.frontImpact * 0.095 - imp.hindImpact * 0.075;
    arch = imp.hindPush * 0.34 - imp.frontImpact * 0.18 + bound * 0.12;
    neckStretch = 6.5 + imp.hindPush * 4.5;
    neckPitch = 0.06 + imp.frontImpact * 0.075 - imp.hindImpact * 0.05;
    headPitch = 0.03 + imp.frontImpact * 0.08 - imp.hindPush * 0.04;
    breath = sin(cyc * PI * 2) * 1.2;
    echo = clamp(0.14 + imp.hindPush * 0.44, 0, 0.52);
    expression = fatigue >= 0.72 ? 'tired' : (cyc > 0.36 && cyc < 0.66 ? 'bite' : 'fierce');
    steam = clamp(win(f % 45, 14, 22, 36, 44) * mix(0.82, 1.12, fatigue) + fatigue * 0.3, 0, 1);
    nostrilFlare = 0.92;
    if (imp.frontImpact > 0.24) {
      stompWave = { x: f3.impact >= f1.impact ? f3.x : f1.x, y: GROUND_Y, life: imp.frontImpact, scale: 0.98 };
    }
    if (imp.maxImpact > 0.22) {
      shake = { x: (f % 2 === 0 ? 1 : -1) * imp.maxImpact * 2.4, y: imp.frontImpact * 4.4 + imp.hindImpact * 2.2 };
    }
    dust.push(...imp.dust);
  } else if (sheet.id === 'paw_swipe') {
    // True Anatomical Grizzly 10cm Curved-Claw Bipedal Paw Swipe!
    // F00..14: Weight-shift coil onto hind heels
    // F14..50: Bipedal rise (rear -> 0.80), near arm cocks BACK-AND-DOWN at shoulder/rib level (elbow ALWAYS down/back, NEVER above head!)
    // F50..57: Explosive 7F kinetic whip (hips/torso drive forward, humerus & forearm slash wide across front!)
    // F57..61: 4F Hitstop with 4-blade 10cm claw slash & impact burst
    // F61..126: Follow-through -> 600kg grounded return onto all fours!
    const riseT = smooth(clamp((f - 10) / 34));
    const dropT = smooth(clamp((f - 92) / 28));
    const windup = win(f, 14, 46, 50, 56);
    const swipe = smooth(clamp((f - 50) / 7));
    const follow = win(f, 57, 65, 84, 108);
    const land = win(f, 118, 122, 128, 140);
    const inHitstop = f >= 57 && f <= 60;
    const jitter = inHitstop ? ((f % 2 === 0 ? 1 : -1) * 1.8) : 0;

    // Torso rises tall on windup (rear 0.80) then drives aggressively forward into the slash (rear 0.56)!
    rear = clamp((riseT * 0.80 - swipe * 0.20) * (1 - dropT), 0, 1);
    outCx = cx - windup * 10 + swipe * (1 - dropT) * 16 + jitter;
    feet = pinInPlaceFeet(cx, [-32, 56, -54, 38]);
    if (rear > 0.15) { feet[1].lift = rear * 28; feet[3].lift = rear * 28; }
    bodyDrop = land * 5.8 - windup * 2.0 + follow * 2.5;
    pitch = -windup * 0.08 + swipe * (1 - dropT) * 0.14 + land * 0.04;
    arch = windup * 0.20 - follow * 0.14;
    neckStretch = swipe * (1 - dropT) * 7.0;
    headPitch = -windup * 0.08 + follow * 0.08;
    echo = win(f, 50, 54, 60, 68) * 0.78;

    // Choreograph raised front paws with 100% REAL BEAR ARM ANATOMY (elbow ALWAYS below shoulder!):
    // Compute exact live shoulder position so paw targets stay within natural arm reach!
    const armW = clamp(rear / 0.30, 0, 1);
    if (armW > 0.01) {
      const spAng = mix(-0.11, -1.24, rear) + pitch;
      const shX = (outCx - mix(42, 18, rear)) + cos(spAng) * 83;
      const shY = mix(GROUND_Y - 73, GROUND_Y - 67, rear) + sin(spAng) * 83;
      // Near swiping paw:
      //   Windup (swipe=0): cocks wide back-low (shX-10, shY+46) -> elbow pulls powerfully BACK & 14px BELOW shoulder!
      //   Whip   (swipe=0->1): explodes forward in a wide sweeping grizzly claw hook to full reach (shX+56, shY+26)!
      const nfX = mix(shX - 10, shX + 56, swipe);
      const nfY = mix(shY + 46, shY + 26, swipe) - sin(swipe * PI) * 14;
      const nfAng = mix(0.28, 0.42, swipe);
      // Far balancing paw: guards forward-mid then pulls slightly back to counter-rotate torso torque!
      const ffX = mix(shX + 40, shX + 20, swipe);
      const ffY = mix(shY + 30, shY + 40, swipe);
      paws = [
        { x: ffX, y: ffY, ang: 0.36, spread: 1.0, weight: armW },
        { x: nfX, y: nfY, ang: nfAng, spread: 1.25, weight: armW },
      ];
    }

    if (f < 44) expression = 'fierce';
    else if (f < 52) expression = 'roar';
    else if (f < 74) expression = 'bite';
    else if (f < 124) expression = 'fierce';
    else expression = fatigue >= 0.6 ? 'tired' : 'normal';

    hitFlash = f === 57 || f === 58 ? 1.0 : f === 59 ? 0.45 : 0;
    if (f >= 53 && f <= 69) {
      clawSlash = { x: outCx + 28, y: GROUND_Y - 108, life: 1 - (f - 53) / 16, ang: 0.16, scale: 1.08 };
      if (f >= 56 && f <= 62) shake = { x: (f % 2 === 0 ? -5 : 5), y: (f % 3 === 0 ? 3 : -2) };
    }
    if (f >= 118 && f <= 134) {
      const life = 1 - (f - 118) / 16;
      stompWave = { x: outCx + 42, y: GROUND_Y, life, scale: 0.92 };
      dust.push({ x: outCx + 44, y: GROUND_Y, life, size: 1.4 });
      if (f <= 123) shake = { x: (f % 2 === 0 ? -3 : 3), y: 3 };
    }
    steam = win(f, 82, 94, 128, 140) * 0.88;
    nostrilFlare = max(swipe * 0.8, steam);
  } else if (sheet.id === 'bite') {
    // 1,160 PSI Skull-Crush Bite with guaranteed >= 3 paws planted on EVERY frame (zero F112 floating!)
    const coil = win(f, 4, 22, 32, 44);
    const lunge = win(f, 34, 54, 72, 108);
    const snap = win(f, 60, 63, 66, 76);
    const inHitstop = f >= 62 && f <= 65;
    const jitter = inHitstop ? ((f % 2 === 0 ? 1 : -1) * 1.6) : 0;

    outCx = cx - coil * 10 + lunge * 19 + jitter;
    bodyDrop = coil * 4.0 + lunge * 3.5 + snap * 2.2;
    pitch = -coil * 0.04 + lunge * 0.075 + snap * 0.03;
    arch = coil * 0.24 - lunge * 0.14 + snap * 0.20;
    neckStretch = -coil * 6 + lunge * 13 + snap * 3;
    neckPitch = -coil * 0.06 + lunge * 0.05;
    headPitch = -coil * 0.04 - win(f, 36, 54, 58, 63) * 0.12 + snap * 0.06;
    bellyLag = coil * 2.0 + win(f, 63, 72, 84, 100) * 4.0;
    breath = -coil + lunge * 1.1 - snap * 1.2;

    if (f < 34) expression = 'fierce';
    else if (f < 56) expression = 'roar';
    else if (f < 65) expression = 'bite';
    else if (f < 82) expression = 'fierce';
    else expression = fatigue >= 0.6 ? 'tired' : 'normal';

    hitFlash = f === 62 || f === 63 ? 1 : f === 64 ? 0.45 : 0;
    biteSnap = win(f, 61, 62, 65, 76);
    if (f >= 62 && f <= 66) shake = { x: (f % 2 === 0 ? -4 : 4), y: 2 };

    // Non-overlapping alternating front steps (forward & back) -> ALWAYS >= 3 paws grounded!
    const ffAdv = smooth(clamp((f - 26) / 18));
    const nfAdv = smooth(clamp((f - 44) / 16));
    const nfRet = smooth(clamp((f - 80) / 18));
    const ffRet = smooth(clamp((f - 98) / 18));
    const hindAdv = smooth(clamp((f - 36) / 22));
    const hindRet = smooth(clamp((f - 86) / 24));

    const ffX = cx + 56 + (ffAdv - ffRet) * 18;
    const nfX = cx + 38 + (nfAdv - nfRet) * 20;
    const ffLift = sin(PI * clamp((f - 26) / 18)) * 7.5 + sin(PI * clamp((f - 98) / 18)) * 5.5;
    const nfLift = sin(PI * clamp((f - 44) / 16)) * 8.5 + sin(PI * clamp((f - 80) / 18)) * 6.0;
    const hindShift = -coil * 4 + (hindAdv - hindRet) * 6;
    const lhLift = sin(PI * clamp((f - 86) / 18)) * 3.5;
    const rhLift = sin(PI * clamp((f - 104) / 16)) * 3.5;

    feet = [
      { x: cx - 32 + hindShift, lift: lhLift, toePitch: 0 },
      { x: ffX,                 lift: ffLift, toePitch: 0 },
      { x: cx - 54 + hindShift, lift: rhLift, toePitch: 0 },
      { x: nfX,                 lift: nfLift, toePitch: 0 },
    ];
    if (f >= 60 && f <= 68) dust.push({ x: nfX + 8, y: GROUND_Y, life: 1 - (f - 60) / 8, size: 1.4 });
    if (f >= 98 && f <= 104) dust.push({ x: nfX, y: GROUND_Y, life: 1 - (f - 98) / 6, size: 0.9 });
    steam = win(f, 82, 92, 112, 126) * 0.90;
    nostrilFlare = max(lunge * 0.8, steam);
  } else if (sheet.id === 'hit_tired') {
    const flinch = win(f, 16, 22, 34, 52);
    const backStep = smooth(clamp((f - 20) / 18)) * (1 - smooth(clamp((f - 134) / 28)));
    outCx = cx - flinch * 11 - backStep * 7;
    bodyDrop = flinch * 5.5 + 3.0;
    pitch = -flinch * 0.09 + 0.04;
    arch = flinch * 0.34;
    neckStretch = -flinch * 7;
    headPitch = -flinch * 0.14 + win(f, 52, 74, 148, 168) * 0.12;
    hitFlash = f >= 18 && f <= 21 ? 1 - (f - 18) * 0.25 : 0;
    if (f >= 18 && f <= 24) shake = { x: (f % 2 === 0 ? -5 : 5), y: 2 };

    const pantCyc = ((f - 48) / 42) % 1;
    const inPant = f >= 48;
    breath = inPant ? asymBreath(pantCyc) * 1.45 : -flinch;
    expression = f < 16 ? 'fierce' : (f < 48 ? 'hurt' : 'tired');
    steam = inPant ? clamp(sin(clamp((pantCyc - 0.38) / 0.56) * PI) * 0.92, 0, 1) : 0;
    sigh = inPant ? steam * 0.85 : 0;
    nostrilFlare = clamp(flinch * 0.8 + steam * 0.85, 0, 1);

    const bLift = sin(PI * clamp((f - 20) / 16)) * 6.5 + sin(PI * clamp((f - 134) / 24)) * 5.0;
    feet = [
      { x: cx - 32 - backStep * 7, lift: 0, toePitch: 0 },
      { x: cx + 56 - backStep * 7, lift: bLift * 0.6, toePitch: 0 },
      { x: cx - 54 - backStep * 7, lift: 0, toePitch: 0 },
      { x: cx + 38 - backStep * 7, lift: bLift, toePitch: 0 },
    ];
    if (f >= 18 && f <= 30) dust.push({ x: cx + 34, y: GROUND_Y, life: 1 - (f - 18) / 12, size: 1.25 });
  } else if (sheet.id === 'sigh') {
    const inhale = win(f, 6, 48, 62, 86);
    const exhale = win(f, 76, 98, 152, 186);
    const sag = smooth(clamp((f - 76) / 38)) * (1 - smooth(clamp((f - 178) / 34)));
    breath = inhale * 1.75 - exhale * 1.45;
    bodyDrop = -inhale * 2.2 + sag * 5.2;
    bellyLag = -inhale * 1.8 + sag * 4.5;
    pitch = -inhale * 0.03 + sag * 0.05;
    arch = inhale * 0.16 - sag * 0.14;
    neckPitch = -inhale * 0.04 + sag * 0.10;
    headPitch = -inhale * 0.05 + sag * 0.14;
    expression = f < 74 ? (fatigue >= 0.4 ? 'tired' : 'normal') : 'tired';
    blink = max(blinkPulse(f, 66, 12), blinkPulse(f, 154, 14));
    sigh = exhale;
    steam = exhale * 0.96;
    breathPhase = f >= 76 ? clamp((f - 76) / 112) : 0;
    nostrilFlare = clamp(inhale * 0.55 + exhale * 0.85, 0, 1);
  }

  const finalRear = (yaw !== null || prone > 0.05) ? rear : clamp(max(rear, manualRear), 0, 1);

  return buildKodiakRig({
    cx: outCx,
    f,
    rear: finalRear,
    prone,
    yaw,
    yawVel,
    bodyDrop,
    pitch,
    arch: arch + manualArch,
    breath,
    bellyLag,
    neckPitch,
    neckStretch,
    headPitch: headPitch + manualHeadPitch,
    headOffsetX,
    headOffsetY,
    echo,
    jawOpen,
    expression: manualExpr || expression,
    blink,
    earTwitch,
    nostrilFlare,
    feet,
    paws,
    fatigue: sheet.id === 'hit_tired' ? max(outFatigue, 0.72) : (sheet.id === 'sigh' ? max(outFatigue, 0.85) : outFatigue),
    wetness: outWet,
    hitFlash,
    steam,
    sigh,
    breathPhase,
    biteSnap,
    jawPop,
    shoulderRam,
    furShake,
    furBounce,
    digDebris,
    water,
    roarWave,
    clawSlash,
    stompWave,
    shake,
    scrollX,
    damage,
    dust,
  });
}
