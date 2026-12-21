// Hippopotamus (XXX Rank · 1,800 kg) Motion Exposure Sheets & Procedural Keyframe Drivers
// 60 FPS deterministic playback with asymmetric breathing, hierarchical phase lag,
// irregular micro-blinks, 4-beat grounded quadruped gait, and fatigue modulation.

import { buildHippoRig, asymBreath, clamp, mix, smooth, ramp, win, FPS } from './hippo-rig.js?v=20261221_092647_codex';
import { PHASE1_SHEETS, PHASE1_IDS, samplePhase1State } from './hippo-motion-p1.js?v=20261221_092647_codex';
import { PHASE2_SHEETS, PHASE2_IDS, samplePhase2State } from './hippo-motion-p2.js?v=20261221_092647_codex';
import { pulsedWorldX, worldLockedCyclicFoot, evaluateQuadImpact } from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, min, max, abs, floor } = Math;

export const GROUPS = ['전체', '이동', '표현', '수중', '공격', '공방', '반응', '쓰러짐', '연출'];

export const EXPRESSIONS = [
  { id: 'normal', label: '기본 경계', short: '기본', jaw: 0 },
  { id: 'fierce', label: '분노 노려봄', short: '분노', jaw: 8 },
  { id: 'yawn',   label: '150° 하품 경고', short: '150° 하품', jaw: 150 },
  { id: 'bite',   label: '1,800 PSI 물기', short: '물기', jaw: 62 },
  { id: 'hurt',   label: '피격 충격', short: '피격', jaw: 16 },
  { id: 'tired',  label: '탈진 호흡', short: '지침', jaw: 22 },
  { id: 'front',  label: '정면 3/4 응시', short: '정면 3/4', jaw: 0 },
];

export const SHEETS = [
  {
    id: 'idle',
    name: '수변 경계와 호흡',
    group: '표현',
    n: 240,
    keys: [0, 56, 108, 166, 210],
    notes: ['깊은 들숨', '정면 3/4 응시', '짧은 콧김', '귀 씰룩임', '긴 날숨'],
    line: '1.8톤 흉곽과 복부가 비대칭 박자로 부풀고 가라앉는다. 콧김과 불규칙 눈깜빡임, 꼬리 잔진동이 서로 다른 주기로 살아 움직인다.',
    use: '대치 및 영역 감시 기본 자세. 뱃살·목주름이 척추 호흡보다 +80~120ms 늦게 따라온다.',
    detail: '들숨 38% · 미세 정지 6% · 날숨 56% 비대칭 곡선. 4.0초(240F) 동안 2회 불규칙 호흡과 2회 눈깜빡임(더블 블링크 포함), 1회 콧김을 배치했다.',
    travel: 0,
  },
  {
    id: 'yawn',
    name: '150° 턱 경고 · 송곳니 과시',
    group: '표현',
    n: 180,
    keys: [14, 44, 78, 128, 158],
    notes: ['체중 후방', '턱 열기 시작', '150° 최대 개구', '턱 닫기 반동', '거친 콧김 정착'],
    line: '하마 시그니처 위협 동작. 턱을 150°까지 벌려 50cm 하악 송곳니와 분홍 구강을 과시한 뒤 묵직하게 닫아 콧김을 뿜는다.',
    use: '100명 군중 앞에서 공포를 유발하는 영역 경고 연출. 공격 전 심리전 신호로 쓴다.',
    detail: 'F14 체중을 뒷다리로 싣고 목을 끌어당긴 뒤, F44 bite → F62~114 yawn 최대 개구(고개 상향 -11° + 턱 미세 떨림) → F132 중량 닫기 충격.',
    hit: 78,
    travel: 0,
  },
  {
    id: 'walk',
    name: '1.8톤 4족 묵직한 보행',
    group: '이동',
    n: 120,
    keys: [0, 30, 60, 90, 108],
    notes: ['먼 뒷발 착지', '먼 앞발 지지', '가까운 뒷발 추진', '가까운 앞발 착지', '뱃살 관성 지연'],
    line: '실제 하마의 측대보(LH→LF→RH→RF) 4박자 보행. 1.8톤 체중이 발굽에 실릴 때마다 뱃살과 목주름이 4프레임 늦게 출렁인다.',
    use: '상대에게 묵직하게 걸어 들어가는 접근 동작. 지면 접지 락으로 발 미끄러짐을 0으로 억제한다.',
    detail: '2.0초(120F) 1보폭 주기 = 104px 전진. 각 발은 72% 지지(지면 고정) · 28% 공중 스윙으로 무거운 초식 거수의 육중한 체중 이동을 구현한다.',
    travel: 92,
  },
  {
    id: 'charge',
    name: '시속 30km 전력 돌진',
    group: '이동',
    n: 96,
    keys: [8, 26, 48, 70, 86],
    notes: ['머리 낮춤', '뒷다리 폭발 추진', '4족 바운드 최고속', '앞발 강착지', '연속 가속'],
    line: '머리를 낮추고 분노 표정으로 시속 30km 전차 돌진. 짧은 기둥 다리가 빠르게 지면을 박차며 거친 흙먼지를 일으킨다.',
    use: '100명 전열을 한 번에 갈라버리는 돌파 돌진. 1.8톤의 운동량으로 접촉 상대를 날려 보낸다.',
    detail: '1.6초(96F) 동안 2회 고속 바운드(주기 48F, 총 212px 이동). 지면 고정 무문워크(0.00px 슬립) + 쿵!쿵! 착지 충격 압축과 흙먼지를 동기화했다.',
    travel: 212,
  },
  {
    id: 'bite',
    name: '1,800 PSI 턱 분쇄 물어뜯기',
    group: '공격',
    n: 132,
    keys: [16, 42, 60, 64, 102],
    notes: ['예비동작 수축', '150° 전진 개구', '고속 하향 돌파', '2F 분쇄 임팩트', '반동 정착'],
    line: '목을 깊게 뒤로 당겼다가 순식간에 전진하며 150°로 벌린 턱을 단 3프레임 만에 찍어 닫는다. 1,800 PSI 충격파가 터진다.',
    use: '근접 핵심 필살기. 예비동작(Anticipation) → 3F 고속 폐구 → 4F 히트스톱 → 반동 정착의 4단계 타격 구조를 따른다.',
    detail: 'F16~34 몸통 수축·체중 후방 → F42~57 전진 도약+yawn 개구 → F60 bite → F63~66 2F 고속 폐구·순백 플래시·충격파 → F76~125 목/뱃살 오버슈트 정착.',
    hit: 63,
    travel: 0,
  },
  {
    id: 'hit_tired',
    name: '피격 반동 & 탈진 호흡',
    group: '반응',
    n: 168,
    keys: [12, 22, 42, 86, 134],
    notes: ['정면 충격', '머리 선행 반동', '앞다리 버팀', '고개 떨굼', '거친 탈진 호흡'],
    line: '충격이 머리(+0f) → 목(+3f) → 몸통(+6f) 순으로 위상차 반동하고, 앞다리로 1.8톤 체중을 버틴 뒤 지친 눈꺼풀로 숨을 몰아쉰다.',
    use: '누적 타격이나 투석에 맞았을 때의 리액션과 탈진 전환 장면. 표정이 hurt → tired로 자연스럽게 이어진다.',
    detail: '접촉 전 미리 물러나지 않는다(F12 임팩트 시점에 머리 먼저 반동). F55 이후 fatigued tired 표정과 깊은 흉곽/복부 들썩임으로 전환한다.',
    hit: 12,
    travel: 0,
  },
  {
    id: 'sigh',
    name: '깊은 한숨 & 극한 탈진 호흡',
    group: '표현',
    n: 216,
    keys: [0, 38, 66, 118, 166],
    notes: ['깊은 들숨', '정점 정적·눈감음', '대형 한숨 방출', '바닥 잔류 와류', '거친 여운 호흡'],
    line: '1.8톤 흉곽을 깊게 부풀렸다가 어깨와 고개를 툭 떨구며 양쪽 콧구멍과 반쯤 벌어진 입에서 묵직한 한숨 구름을 길게 토해낸다.',
    use: '지침도(0~100%) 슬라이더에 따라 콧바람 분사 위치·각도·크기와 입 한숨 구름 밀도가 실시간으로 변하는 호흡 검수 전용 동작.',
    detail: 'F00~36 깊은 들숨 → F38~52 정점 정지·눈꺼풀 반감음 → F52~136 양쪽 콧구멍 쌍제트 + 입 한숨 3단 명암 구름(지면 쿠션 와류) → F144~182 여운 날숨.',
    travel: 0,
  },
  ...PHASE1_SHEETS,
  ...PHASE2_SHEETS,
];

// Asymmetric blink pulse helper
function blinkPulse(f, at, dur = 9) {
  if (f < at || f > at + dur) return 0;
  const u = (f - at) / dur;
  return u < 0.35 ? smooth(u / 0.35) : 1 - smooth((u - 0.35) / 0.65);
}

// Compute grounded quadruped foot trajectory (zero ground sliding during stance!)
// phase: 0..1 cycle, stanceFrac: fraction of cycle planted on ground (e.g. 0.72 walk, 0.52 charge)
function quadFoot(baseX, phase, stanceFrac, strideLen, liftH) {
  const u = ((phase % 1) + 1) % 1;
  if (u < stanceFrac) {
    // Planted on ground: moves linearly backward relative to advancing hippo center -> ZERO world slip!
    const t = u / stanceFrac;
    const x = baseX + (0.5 - t) * strideLen;
    return { x, lift: 0, toePitch: (t - 0.5) * 0.14, planted: true, strike: t < 0.08 };
  }
  // Swing phase: asymmetric arc (quick lift, heavy forward reach, firm stomp)
  const t = (u - stanceFrac) / (1 - stanceFrac);
  const adv = t < 0.72 ? smooth(t / 0.72) : 1 + sin(((t - 0.72) / 0.28) * PI) * 0.04;
  const x = baseX + (-0.5 + adv) * strideLen;
  const lift = sin(PI * Math.pow(t, 0.88)) * liftH;
  const toePitch = mix(-0.28, 0.18, smooth(t));
  return { x, lift, toePitch, planted: false, strike: false };
}

export function sampleHippoPose(sheet, f, opts = {}) {
  const fatigue = clamp(opts.fatigue !== undefined ? opts.fatigue / 100 : (opts.tired ? 0.85 : 0), 0, 1);
  const n = sheet.n;
  const cx = (opts.scaleRef && opts.scaleRef !== 'off') ? 158 : 216;
  const wetness = opts.wetness ?? 0.58;

  // Manual rigging overrides (live sliders + expression lock)
  const manualExpr = opts.exprOverride && opts.exprOverride !== 'auto' ? opts.exprOverride : null;
  const manualHeadPitch = ((opts.headPitchDeg ?? 0) * PI) / 180;
  const manualArch = opts.archOffset ?? 0;
  const manualBelly = opts.bellyOffset ?? 0;

  if (PHASE1_IDS.has(sheet.id)) {
    const p1 = samplePhase1State(sheet, f, { cx, fatigue, dmg: opts.damage });
    if (p1) {
      return buildHippoRig({
        ...p1,
        f,
        arch: p1.arch + manualArch,
        bellyLag: p1.bellyLag + manualBelly,
        headPitch: p1.headPitch + manualHeadPitch,
        expression: manualExpr || p1.expression,
        wetness,
        damage: opts.damage,
      });
    }
  }
  if (PHASE2_IDS.has(sheet.id)) {
    const p2 = samplePhase2State(sheet, f, { cx, fatigue, dmg: opts.damage });
    if (p2) {
      return buildHippoRig({
        ...p2,
        f,
        arch: p2.arch + manualArch,
        bellyLag: p2.bellyLag + manualBelly,
        headPitch: p2.headPitch + manualHeadPitch,
        expression: manualExpr || p2.expression,
        wetness,
        damage: opts.damage,
      });
    }
  }

  let bodyDrop = 0;
  let pitch = 0;
  let arch = 0;
  let breath = 0;
  let bellyLag = 0;
  let neckPitch = 0;
  let neckStretch = 0;
  let headPitch = 0;
  let jawOpen = 0;
  let expression = fatigue >= 0.55 ? 'tired' : 'normal';
  let blink = 0;
  let earTwitch = 0;
  let nostrilFlare = 0;
  let tailWave = f * 0.045;
  let tailLift = 0;
  let feet = null;
  let hitFlash = 0;
  let steam = 0;
  let sigh = 0;
  let biteSnap = 0;
  let scrollX = null;
  let stompWave = null;
  let shake = null;
  const dust = [];

  if (sheet.id === 'idle') {
    const p1 = f / mix(138, 108, fatigue); // faster, heavier breathing as fatigue climbs!
    const pLag = (f - 6) / mix(138, 108, fatigue);
    breath = asymBreath(p1) * mix(0.92, 1.42, fatigue);
    bellyLag = -asymBreath(pLag) * mix(2.1, 3.8, fatigue);

    // Periodic exhausted Deep Sigh wave on the second exhale when fatigue >= 40%!
    const sighWin = fatigue >= 0.40 ? win(f, 134, 154, 198, 226) * smooth((fatigue - 0.35) / 0.55) : 0;
    const sighInhale = fatigue >= 0.40 ? win(f, 108, 124, 132, 144) * smooth((fatigue - 0.35) / 0.55) : 0;

    bodyDrop = -breath * mix(1.1, 1.8, fatigue) + fatigue * 2.2 - sighInhale * 2.2 + sighWin * 3.4;
    arch = breath * 0.12 - fatigue * 0.16 + sighInhale * 0.14 - sighWin * 0.18;
    neckPitch = -breath * 0.035 - sighInhale * 0.05 + sighWin * 0.09;
    headPitch = -asymBreath((f - 9) / mix(138, 108, fatigue)) * 0.035 - sighInhale * 0.06 + sighWin * 0.11;

    // Brief intimidating front-3/4 glance around F56..98 (only when fresh < 45% fatigue)
    if (fatigue < 0.45 && f >= 54 && f <= 98) {
      expression = 'front';
      headPitch += 0.02 * win(f, 54, 66, 86, 98);
    } else if (sighWin > 0.25) {
      expression = 'tired';
    }
    // Irregular blinks + slow heavy droopy eyelids during exhausted sigh
    blink = max(blinkPulse(f, 26, 9), blinkPulse(f, 138, 8), blinkPulse(f, 151, 8), sighWin * 0.52);
    // Ear flick at F164..186 (dims when exhausted)
    earTwitch = (1 - fatigue * 0.6) * win(f, 162, 169, 177, 188) * sin((f - 162) * 0.65);

    // Fatigue-responsive exhale steam:
    //   0%: sharp alert snort at F96..138 + subtle ambient mist at F200..230
    //   30..100%: visible continuous dual-nostril exhale plumes on BOTH breathing cycles + deep sigh cloud!
    const snort1 = win(f, 96, 106, 124, 142);
    const pant1  = win(f, 38, 52, 82, 102) * smooth(fatigue / 0.55) * 0.85;
    const pant2  = win(f, 152, 166, 204, 228) * mix(0.24, 1.0, fatigue);
    steam = clamp(max(snort1 * mix(0.86, 1.0, fatigue), pant1, pant2), 0, 1);
    sigh = sighWin;
    nostrilFlare = clamp(max(steam * 0.95, sighWin * 0.85), 0, 1);
    tailWave = f * mix(0.052, 0.032, fatigue);
  } else if (sheet.id === 'yawn') {
    // Anticipation F8..34 -> Jaw Opening F38..66 -> Max 150° Hold F66..114 -> Heavy Close F116..140 -> Snort Settle
    const antic = win(f, 6, 26, 38, 52);
    const openUp = win(f, 36, 62, 114, 132);
    const closeSnap = win(f, 128, 134, 136, 148);

    bodyDrop = antic * 4.5 - openUp * 3.8 + closeSnap * 3.2;
    pitch = antic * 0.04 - openUp * 0.085 + closeSnap * 0.05;
    arch = antic * 0.25 - openUp * 0.22;
    neckStretch = -antic * 7 + openUp * 6 - closeSnap * 2;
    neckPitch = antic * 0.08 - openUp * 0.16 + closeSnap * 0.09;
    // Tremor during colossal 150° yawn hold
    const tremor = openUp > 0.7 ? sin(f * 1.35) * 0.015 * openUp : 0;
    headPitch = antic * 0.09 - openUp * 0.19 + closeSnap * 0.12 + tremor;
    breath = -antic * 0.8 + openUp * 1.2 - closeSnap * 1.0;
    bellyLag = -win(f, 42, 68, 120, 138) * 3.2 + win(f, 132, 138, 144, 158) * 4.0;
    tailLift = openUp * 0.55;
    tailWave = f * 0.09;

    if (f < 36) {
      expression = f > 14 ? 'fierce' : (fatigue ? 'tired' : 'normal');
      jawOpen = mix(0, 15, ramp(f, 14, 36));
    } else if (f < 56) {
      expression = 'bite';
      jawOpen = mix(15, 78, ramp(f, 36, 56));
    } else if (f < 118) {
      expression = 'yawn';
      jawOpen = mix(78, 150, ramp(f, 56, 74));
    } else if (f < 131) {
      expression = 'bite';
      jawOpen = mix(150, 45, ramp(f, 118, 131));
    } else {
      expression = f < 156 ? 'fierce' : (fatigue ? 'tired' : 'normal');
      jawOpen = mix(45, 0, ramp(f, 131, 140));
    }
    steam = win(f, 142, 149, 162, 174);
    nostrilFlare = max(openUp * 0.7, steam);
    blink = max(blinkPulse(f, 134, 8), blinkPulse(f, 166, 9));
    // Slight front foot brace shift during heavy rear weight transfer
    const brace = openUp * 3.0;
    feet = [
      { x: cx - 51 + 14 - brace * 0.4, lift: 0, toePitch: 0 },
      { x: cx + 51 + 15 + brace * 0.5, lift: 0, toePitch: 0 },
      { x: cx - 51 - 6 - brace * 0.4, lift: 0, toePitch: 0 },
      { x: cx + 51 - 3 + brace * 0.7, lift: 0, toePitch: 0 },
    ];
  } else if (sheet.id === 'walk') {
    const cyc = f / n; // 1 full lateral gait cycle in 120F
    const worldX = (t) => pulsedWorldX(t, n, 92, 0.16, 0.18, 2);
    const liftH = fatigue ? 6.5 : 9.5;
    const stance = 0.64;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -37, period: n, phaseOffset: 0.00, stanceFrac: stance, liftH, toeScale: 0.16 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  66, period: n, phaseOffset: 0.26, stanceFrac: stance, liftH, toeScale: 0.16 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -57, period: n, phaseOffset: 0.50, stanceFrac: stance, liftH, toeScale: 0.16 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  48, period: n, phaseOffset: 0.76, stanceFrac: stance, liftH, toeScale: 0.16 });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);
    const imp = evaluateQuadImpact(feet, 224, 1.0);

    // Heavy double-frequency hippo body drop synced smoothly (C2 bell curve, ZERO 1F snap clunk!)
    const c2F = Math.max(0, ...[f1, f3].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2H = Math.max(0, ...[f0, f2].map((ft) => (ft.impact > 0.001 && ft.impact < 0.999 ? Math.pow(sin((1 - ft.impact) * PI), 1.6) : 0)));
    const c2M = Math.max(c2F, c2H);
    const dropA = sin((cyc * 2 + 0.15) * PI * 2);
    const dropLag = sin(((cyc - 0.055) * 2 + 0.15) * PI * 2);
    bodyDrop = (c2F * 2.8 + c2H * 1.6 + dropA * 1.2 + 0.8) * (fatigue ? 1.15 : 1);
    bellyLag = dropLag * 2.6 + c2M * 2.2;
    pitch = c2F * 0.026 - c2H * 0.018 + sin((cyc + 0.12) * PI * 2) * 0.016;
    arch = -c2M * 0.07 - dropA * 0.06;
    neckPitch = c2F * 0.028 - sin(((cyc - 0.08) * 2) * PI * 2) * 0.022;
    headPitch = c2F * 0.032 + sin(((cyc - 0.11) * 2) * PI * 2) * 0.025;
    breath = asymBreath(cyc * 1.0) * mix(1.0, 1.35, fatigue);
    expression = fatigue >= 0.55 ? 'tired' : 'normal';
    blink = blinkPulse(f, 44, 8);
    tailWave = cyc * PI * 2;
    tailLift = 0.12;
    steam = win(f, 44, 58, 92, 114) * mix(0.28, 0.96, fatigue);
    sigh = fatigue >= 0.65 ? win(f, 48, 64, 96, 116) * (fatigue - 0.55) * 1.2 : 0;
    nostrilFlare = steam;
    dust.push(...imp.dust);
  } else if (sheet.id === 'charge') {
    // Explosive 30 km/h ZERO-SLIP Hippo Bulldozer Bound (2 heavy cycles in 96F -> 48F/bound, "두둥-쿵! 두둥-쿵!")
    const cyc = (f / 48) % 1;
    const worldX = (t) => pulsedWorldX(t, 48, 106, 0.36, 0.22, 2);
    const liftH = fatigue ? 12 : 18;
    const stance = 0.40;
    const f0 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -37, period: 48, phaseOffset: 0.00, stanceFrac: stance, liftH, toeScale: 0.24 });
    const f2 = worldLockedCyclicFoot(f, worldX, { cx, restOffset: -57, period: 48, phaseOffset: 0.08, stanceFrac: stance, liftH, toeScale: 0.24 });
    const f1 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  66, period: 48, phaseOffset: 0.46, stanceFrac: stance, liftH, toeScale: 0.26 });
    const f3 = worldLockedCyclicFoot(f, worldX, { cx, restOffset:  48, period: 48, phaseOffset: 0.54, stanceFrac: stance, liftH, toeScale: 0.26 });
    feet = [f0, f1, f2, f3];
    scrollX = worldX(f);
    const imp = evaluateQuadImpact(feet, 224, 1.48);

    const lagF = f - 3;
    const lagImp = max(
      worldLockedCyclicFoot(lagF, worldX, { cx, restOffset: 66, period: 48, phaseOffset: 0.46, stanceFrac: stance, liftH }).impact,
      worldLockedCyclicFoot(lagF, worldX, { cx, restOffset: 48, period: 48, phaseOffset: 0.54, stanceFrac: stance, liftH }).impact,
    );

    const bound = sin((cyc - 0.22) * PI * 2);
    // Crisp asymmetric 1.8-ton compression ("쿵!") on front-pair slam vs upward-forward surge on hind thrust!
    bodyDrop = 1.6 + imp.frontImpact * 8.4 + imp.hindImpact * 4.2 - imp.hindPush * 4.0;
    bellyLag = lagImp * 6.0 - imp.hindPush * 2.5;
    pitch = 0.032 + imp.frontImpact * 0.085 - imp.hindImpact * 0.065;
    arch = imp.hindPush * 0.30 - imp.frontImpact * 0.16;
    neckStretch = 6 + imp.hindPush * 4.0;
    neckPitch = 0.05 + imp.frontImpact * 0.065 - imp.hindImpact * 0.04;
    headPitch = 0.03 + imp.frontImpact * 0.075 - imp.hindPush * 0.04;
    breath = sin(cyc * PI * 2) * 1.1;
    expression = fatigue >= 0.7 ? 'tired' : (cyc > 0.35 && cyc < 0.65 ? 'bite' : 'fierce');
    jawOpen = expression === 'bite' ? 48 : 12;
    tailLift = 0.72;
    tailWave = f * 0.22;
    steam = clamp(win(f % 48, 16, 24, 38, 46) * mix(0.85, 1.15, fatigue) + fatigue * 0.35, 0, 1);
    nostrilFlare = 0.92;
    if (imp.frontImpact > 0.24) {
      stompWave = { x: f3.impact >= f1.impact ? f3.x : f1.x, y: 224, life: imp.frontImpact, scale: 0.96 };
    }
    if (imp.maxImpact > 0.22) {
      shake = { x: (f % 2 === 0 ? 1 : -1) * imp.maxImpact * 2.4, y: imp.frontImpact * 4.5 + imp.hindImpact * 2.2 };
    }
    dust.push(...imp.dust);
  } else if (sheet.id === 'bite') {
    // 4-Stage Horizontal 1,800 PSI Chomp at chest/torso target height (NEVER dipping chin into dirt!)
    const coil = win(f, 4, 24, 34, 46);
    const lunge = win(f, 36, 54, 72, 108);
    const snap = win(f, 59, 63, 66, 74);
    const settle = win(f, 70, 84, 106, 126);

    const inHitstop = f >= 63 && f <= 66;
    const jitter = inHitstop ? ((f % 2 === 0 ? 1 : -1) * 1.6) : 0;

    const surgeX = -coil * 12 + lunge * 20 + jitter;
    bodyDrop = coil * 3.5 - win(f, 38, 52, 58, 66) * 4.5 + snap * 1.8 - settle * 1.0;
    pitch = -coil * 0.05 + lunge * 0.025 + snap * 0.02;
    arch = coil * 0.28 - lunge * 0.16 + snap * 0.22;
    neckStretch = -coil * 8 + lunge * 13 + snap * 3;
    neckPitch = -coil * 0.08 - win(f, 38, 56, 59, 64) * 0.14 + snap * 0.04;
    headPitch = -coil * 0.05 - win(f, 38, 56, 59, 64) * 0.18 + snap * 0.05;
    bellyLag = coil * 2.2 + win(f, 64, 70, 80, 96) * 4.5;
    breath = -coil + lunge * 1.2 - snap * 1.3;
    tailLift = max(coil * 0.4, lunge * 0.8);
    tailWave = f * 0.16;

    if (f < 36) {
      expression = 'fierce';
      jawOpen = 10;
    } else if (f < 58) {
      expression = 'yawn';
      jawOpen = mix(20, 145, ramp(f, 36, 54));
    } else if (f < 63) {
      expression = 'bite';
      jawOpen = mix(145, 55, ramp(f, 58, 63));
    } else if (f < 78) {
      expression = 'fierce';
      jawOpen = 0;
    } else {
      expression = fatigue ? 'tired' : 'normal';
      jawOpen = 0;
    }

    hitFlash = f === 63 || f === 64 ? 1 : f === 65 ? 0.45 : 0;
    biteSnap = win(f, 62, 63, 66, 78);
    steam = win(f, 82, 90, 108, 122);
    nostrilFlare = max(lunge * 0.8, steam);

    // Natural heavy quadruped lunge-and-recover footwork (ALWAYS >= 3 hooves planted at every single frame!):
    // Forward surge: farFront steps F26..44 (lands BEFORE nearFront lifts!) -> nearFront steps F44..60 -> F60..78 all 4 planted!
    // Recovery: nearFront steps back F80..98 -> farFront steps back F98..116 -> seamless F131->F00 loop!
    const ffAdv = smooth(clamp((f - 26) / 18));
    const nfAdv = smooth(clamp((f - 44) / 16));
    const nfRet = smooth(clamp((f - 80) / 18));
    const ffRet = smooth(clamp((f - 98) / 18));
    const hindAdv = smooth(clamp((f - 36) / 22));
    const hindRet = smooth(clamp((f - 86) / 24));

    const ffX = cx + 66 + (ffAdv - ffRet) * 18;
    const nfX = cx + 48 + (nfAdv - nfRet) * 20;
    const ffLift = sin(PI * clamp((f - 26) / 18)) * 7.0 + sin(PI * clamp((f - 98) / 18)) * 5.5;
    const nfLift = sin(PI * clamp((f - 44) / 16)) * 8.0 + sin(PI * clamp((f - 80) / 18)) * 6.0;
    const hindShift = -coil * 4 + (hindAdv - hindRet) * 6;
    const lhLift = sin(PI * clamp((f - 86) / 18)) * 3.5;
    const rhLift = sin(PI * clamp((f - 104) / 16)) * 3.5;

    feet = [
      { x: cx - 37 + hindShift, lift: lhLift, toePitch: 0 },
      { x: ffX,                 lift: ffLift, toePitch: 0 },
      { x: cx - 57 + hindShift, lift: rhLift, toePitch: 0 },
      { x: nfX,                 lift: nfLift, toePitch: 0 },
    ];
    if (f >= 60 && f <= 68) {
      dust.push({ x: cx + 70, y: 224, life: 1 - (f - 60) / 8, size: 1.5 });
    }
    if (f >= 98 && f <= 104) {
      dust.push({ x: nfX, y: 224, life: 1 - (f - 98) / 6, size: 0.9 });
    }
    if (f >= 114 && f <= 120) {
      dust.push({ x: ffX, y: 221, life: 1 - (f - 114) / 6, size: 0.85 });
    }
    return buildHippoRig({
      cx: cx + surgeX,
      f,
      bodyDrop,
      pitch,
      arch: arch + manualArch,
      breath,
      bellyLag: bellyLag + manualBelly,
      neckPitch,
      neckStretch,
      headPitch: headPitch + manualHeadPitch,
      jawOpen,
      expression: manualExpr || expression,
      blink,
      earTwitch,
      nostrilFlare,
      tailWave,
      tailLift,
      feet,
      fatigue,
      wetness,
      hitFlash,
      steam,
      biteSnap,
      damage: opts.damage,
      dust,
    });
  } else if (sheet.id === 'hit_tired') {
    // Contact at F12 -> Head whips back at F12 (+0f), Neck at F15 (+3f), Trunk at F18 (+6f) -> Settle into tired panting
    const headHit = win(f, 12, 16, 26, 46);
    const neckHit = win(f, 15, 20, 30, 50);
    const bodyHit = win(f, 18, 25, 36, 58);
    const recover = ramp(f, 52, 82);

    const recoilX = -bodyHit * 13;
    bodyDrop = bodyHit * 5.0 + recover * 4.5;
    pitch = -bodyHit * 0.08 + recover * 0.045;
    arch = bodyHit * 0.25 - recover * 0.22;
    neckStretch = -neckHit * 9 - recover * 2;
    neckPitch = -neckHit * 0.14 + recover * 0.11;
    headPitch = -headHit * 0.20 + recover * 0.13;
    breath = -bodyHit * 0.9 + recover * asymBreath((f - 52) / 72) * 1.35;
    bellyLag = bodyHit * 4.2 - recover * asymBreath((f - 58) / 72) * 3.4;
    hitFlash = f === 12 || f === 13 ? 0.9 : 0;
    expression = f < 12 ? 'normal' : f < 48 ? 'hurt' : 'tired';
    jawOpen = f >= 12 && f < 46 ? 18 : recover * 22;
    blink = f >= 48 ? max(blinkPulse(f, 76, 12), blinkPulse(f, 134, 12)) : 0;
    steam = recover * win((f - 52) % 72, 22, 34, 56, 70);
    sigh = recover * win(f, 74, 92, 132, 162) * 0.85;
    nostrilFlare = max(steam, sigh);
    tailWave = f * 0.04;

    const slipBack = smooth(clamp((f - 16) / 14)) * 9;
    feet = [
      { x: cx - 37 - slipBack, lift: sin(PI * clamp((f - 16) / 14)) * 5, toePitch: 0 },
      { x: cx + 66 - slipBack * 0.6, lift: 0, toePitch: 0 },
      { x: cx - 57 - slipBack, lift: 0, toePitch: 0 },
      { x: cx + 48 - slipBack * 0.6, lift: sin(PI * clamp((f - 18) / 14)) * 5, toePitch: 0 },
    ];
    if (f >= 18 && f <= 26) {
      dust.push({ x: cx + 40, y: 224, life: 1 - (f - 18) / 8, size: 1.2 });
    }
    return buildHippoRig({
      cx: cx + recoilX,
      f,
      bodyDrop,
      pitch,
      arch: arch + manualArch,
      breath,
      bellyLag: bellyLag + manualBelly,
      neckPitch,
      neckStretch,
      headPitch: headPitch + manualHeadPitch,
      jawOpen,
      expression: manualExpr || expression,
      blink,
      earTwitch,
      nostrilFlare,
      tailWave,
      tailLift,
      feet,
      fatigue: max(fatigue, recover * 0.85),
      wetness,
      hitFlash,
      steam,
      sigh,
      biteSnap,
      damage: opts.damage,
      dust,
    });
  } else if (sheet.id === 'sigh') {
    // Dedicated Deep Sigh & Exhausted Breath Showcase (216F = 3.6s)
    // Responds live to fatigue slider (0% = annoyed heavy bull snort-sigh -> 100% = colossal ground-rolling exhausted sigh!)
    const inhale = win(f, 0, 28, 38, 56);
    const hold   = win(f, 34, 42, 48, 56);
    const exhale = win(f, 52, 68, 114, 140);
    const after  = win(f, 144, 158, 176, 198);

    const sagScale = mix(0.70, 1.12, fatigue);
    breath   = inhale * 1.35 - exhale * 1.25 - after * 0.55;
    bellyLag = -win(f, 6, 34, 44, 62) * 3.0 + win(f, 58, 76, 122, 148) * 4.2 * sagScale;
    bodyDrop = -inhale * 2.2 + exhale * 2.6 * sagScale + after * 1.0;
    pitch    = -inhale * 0.025 + exhale * 0.028 * sagScale;
    arch     = inhale * 0.18 - exhale * 0.20 * sagScale;
    neckStretch = -inhale * 3.0 + exhale * 2.4;
    neckPitch = -inhale * 0.06 + exhale * 0.065 * sagScale + after * 0.03;
    headPitch = -inhale * 0.08 + exhale * 0.075 * sagScale + after * 0.035;

    // Expression automatically parts mouth to 'tired' during heavy sigh when fatigue >= 30%
    expression = (fatigue >= 0.30 || exhale > 0.35) ? 'tired' : 'normal';
    jawOpen = exhale * mix(12, 28, fatigue);
    // Heavy slow eyelid closure at crest & start of sigh release!
    blink = max(hold * 0.62, win(f, 44, 58, 86, 108) * mix(0.45, 0.78, fatigue), blinkPulse(f, 178, 13));
    steam = clamp(max(exhale * 1.0, after * mix(0.45, 0.88, fatigue)), 0, 1);
    sigh = clamp(exhale * mix(0.62, 1.08, fatigue) + after * fatigue * 0.45, 0, 1.15);
    nostrilFlare = clamp(max(exhale * 1.0, after * 0.72), 0, 1);
    tailWave = f * mix(0.045, 0.028, fatigue);
  }

  return buildHippoRig({
    cx,
    f,
    bodyDrop,
    pitch,
    arch: arch + manualArch,
    breath,
    bellyLag: bellyLag + manualBelly,
    neckPitch,
    neckStretch,
    headPitch: headPitch + manualHeadPitch,
    jawOpen,
    expression: manualExpr || expression,
    blink,
    earTwitch,
    nostrilFlare,
    tailWave,
    tailLift,
    feet,
    fatigue,
    wetness,
    hitFlash,
    steam,
    sigh,
    biteSnap,
    scrollX,
    stompWave,
    shake,
    damage: opts.damage,
    dust,
  });
}
