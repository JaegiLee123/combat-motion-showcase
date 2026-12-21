// Malayan Sun Bear (S Rank · 65 kg · 1.4m · Borneo Rainforest) Core 10 Kinetic Animation Library
// Built from Line 1 to ALL 14 Distilled Quality Invariants:
//   - 05 snap_turn: echo = 0 (zero lag!), 0° 2D <-> 22F true 2.5D turnaround <-> 180° 2D (33-angle 3D head + rotating golden U-sun chest!)
//   - 02 hangzhou_stand: viral upright bipedal stand showing golden chest sun patch + loose sagging rump skin folds + playful wave
//   - 06 tongue_honey_lick: 25cm articulated prehensile pink tongue licking honey/termites + calm dual-eye blink
//   - 07 sickle_ohtani_combo: Ohtani-grade wide 200° low-to-forward golden sickle-claw ribbon cleanly BELOW roaring fangs
//   - 08 jaw_800psi_bite: real bite cycle (roar -> bite -> F34 clenched fierce jaws shut + clamping torque + 0 floats!)
//   - 09 loose_skin_twist: Sun Bear exclusive loose neck-skin 3D twist (+84° <-> -24°) with full-body traveling wave (ZERO phone-buzz!)
//   - ZERO artificial slow-mo, ZERO blank front stare, FULL 0..100% fatigue breath scaling!

import {
  GROUND_Y,
  buildSunBearRig,
  clamp,
  mix,
  smooth,
  ramp,
  win,
  asymBreath,
} from './sunbear-rig.js?v=20261221_092647_codex';
import { PHASE2_SHEETS, sampleSunBearPhase2 } from './sunbear-motion-p2.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, max, min, pow } = Math;

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동(동작연동)' },
  { id: 'normal', label: '평온 · 경계' },
  { id: 'fierce', label: '으르렁 · 위협' },
  { id: 'roar',   label: '포효 · 송곳니' },
  { id: 'bite',   label: '물어뜯기' },
  { id: 'hurt',   label: '피격 · 움찔' },
  { id: 'tired',  label: '지침 · 긴 혀' },
  { id: 'front',  label: '정면 응시' },
];

export const CORE_SHEETS = [
  {
    id: 'jungle_idle',
    name: '열대우림 경계와 습기 호흡',
    group: '표현',
    n: 240,
    keys: [0, 56, 120, 176, 224],
    notes: ['경계 대기', '양눈 깜빡', '들숨 팽창', '귀 쫑긋', '호흡 정리'],
    line: '짧고 촘촘한 흑단 벨벳 털과 가슴 황금 태양 무늬, 양눈 쉐이딩 깜빡임·습기 콧바람 기본 루프',
    use: '기본 대기 · 0~100% 지침도 호흡 · 부위별 상처·외관 검수 기준',
    detail: '240프레임(4초) 비대칭 들숨·날숨과 양눈 쉐이딩 깜빡임, 지침도 0~100%에 비례하는 열대 습기 콧바람(Bayer 4×4)이 연속 연동된다.',
    sfx: [{ f: 122, kind: 'sigh' }],
  },
  {
    id: 'hangzhou_stand',
    name: '항저우 2족 직립 시그니처 (태양 무늬)',
    group: '표현',
    n: 192,
    keys: [0, 34, 78, 126, 168],
    notes: ['4족 준비', '직립 기상', '태양 무늬 · 인사', '좌우 두리번', '안정 착지'],
    line: '"안에 사람 들어있는 거 아냐?" 바이럴 2족 직립 — 황금 U자 가슴 무늬·느슨한 엉덩이 주름·앞발 흔들기',
    use: '말레이곰 핵심 아이덴티티 훅 · 썸네일/인트로 시그니처 · 체급 대비 존재감 연출',
    detail: '편평족 뒷발바닥으로 단단히 접지한 채 상체를 거의 수직(-1.40 rad)으로 세워 황금 태양 무늬와 특유의 늘어진 둔부 피부 주름을 선명히 드러낸다.',
    sfx: [{ f: 30, kind: 'step' }, { f: 164, kind: 'stomp' }],
  },
  {
    id: 'jungle_prowl',
    name: '보르네오 정글 4박자 안짱다리 보행',
    group: '이동',
    n: 132,
    travel: 94,
    keys: [0, 33, 66, 99, 124],
    notes: ['좌후발 추진', '우전발 접지', '우후발 추진', '좌전발 접지', '루프 연결'],
    line: '편평족 특유의 육중한 4박자 정글 보행 — 10cm 낫발톱과 단단한 어깨 흔들림, 접지 100%',
    use: '정글 순찰 · 대치 진입 · 원거리 접근 이동 컷',
    detail: '월드 고정 접지(0.00px 슬립)와 4박자 편평족 착지 리듬으로 65kg 근육질 몸통의 좌우 롤링과 10cm 낫발톱 무게감을 살렸다.',
    sfx: [{ f: 12, kind: 'step' }, { f: 45, kind: 'step' }, { f: 78, kind: 'step' }, { f: 111, kind: 'step' }],
  },
  {
    id: 'sunbear_charge',
    name: '48km/h 정글 저자세 맹돌진',
    group: '이동',
    n: 72,
    travel: 216,
    keys: [0, 18, 36, 54, 68],
    notes: ['뒷발 폭발', '저자세 뻗음', '최대 도약', '앞발 착지', '질주 루프'],
    line: '낮게 웅크린 컴팩트 체구로 정글 덤불을 뚫고 돌격하는 48km/h 2주기 바운딩 고속 질주 — 표정 고정',
    use: '근접전 진입 · 100대1/야수전 추격·기습 컷',
    detail: '36F×2 바운딩 질주(총 216px)에 펄스 추진과 월드 고정 접지(0.00px 슬립), 앞발 착지 쿵! 임팩트를 결합해 문워크를 완전 제거했다.',
    sfx: [{ f: 10, kind: 'stomp' }, { f: 44, kind: 'stomp' }],
  },
  {
    id: 'snap_turn',
    name: '180° 2.5D 초고속 정글 급선회',
    group: '이동',
    n: 120,
    keys: [0, 16, 27, 46, 85],
    notes: ['0° 2D 응축', '2.5D 회전', '90° 정면 태양무늬', '180° 2D 전환', '2.5D 복귀'],
    line: '잔상 0(무렉 60fps) · 22F 진짜 2.5D 입체 회전 — 정면 통과 시 황금 태양 무늬·33각도 두상·4발 3D 공전',
    use: '방향 전환 · 포위 돌파 · 100대1 난전 시선 전환 컷',
    detail: '잔상 없이(echo=0) 0° 2D에서 22프레임 원통 2.5D 투영으로 회전해 90° 정면의 황금 가슴 무늬와 33각도 두상을 선명히 거쳐 180° 2D로 착지한다.',
    sfx: [{ f: 16, kind: 'skid' }, { f: 38, kind: 'step' }, { f: 74, kind: 'skid' }, { f: 96, kind: 'step' }],
  },
  {
    id: 'tongue_honey_lick',
    name: '25cm 긴 혀 꿀·흰개미 핥기',
    group: '표현',
    n: 156,
    keys: [0, 32, 68, 110, 144],
    notes: ['고개 숙임', '25cm 혀 돌출', '유연한 핥기', '만족 깜빡임', '혀 수납'],
    line: '말레이곰 세계 최장급 25cm 분홍 혀를 유연하게 뻗어 꿀과 흰개미를 핥아먹는 고유 생태 시그니처',
    use: '캐릭터 설명 도해 · 생태 특징 소개 · 유쾌한 전환 인서트',
    detail: '말레이곰의 상징인 25cm 분홍 혀가 주둥이에서 유연한 베지어 파동으로 뻗어 나오며, 양눈 쉐이딩 깜빡임으로 생동감을 더한다.',
    sfx: [{ f: 34, kind: 'snort' }],
  },
  {
    id: 'sickle_ohtani_combo',
    name: '2족 전진 10cm 낫발톱 오타니급 연타',
    group: '공격',
    n: 120,
    travel: 72,
    hit: 58,
    keys: [0, 24, 46, 58, 94],
    notes: ['직립 전진 1보', '1타 전진 왼발', '축회전 백스윙', '2타 전진 풀스윙(F58)', '안정 착지'],
    line: '앞으로 2보 육중하게 내디디며 베는 10cm 낫발톱 전진 2연타 — 2타는 오타니급 200° 황금 리본(포효 턱 아래 100% 개방)',
    use: '전진 근접 돌파 · 강타 콤보 하이라이트',
    detail: '제자리 휘두르기가 아니라 1타(F24 왼뒷발 전진 스텝)→백스윙 응축→2타(F57 오른뒷발 폭발 런지 스톰프+F58 오타니 리본)로 체중이 실린 전진 연타를 구현한다.',
    sfx: [{ f: 22, kind: 'step' }, { f: 24, kind: 'slash' }, { f: 52, kind: 'roar' }, { f: 57, kind: 'stomp' }, { f: 58, kind: 'slash' }, { f: 58, kind: 'pop' }],
  },
  {
    id: 'jaw_800psi_bite',
    name: '800 PSI 코코넛 파쇄 턱 물어뜯기',
    group: '공격',
    n: 102,
    hit: 34,
    keys: [0, 18, 28, 34, 68],
    notes: ['저자세 노림', '돌진 개구', '턱 최대 개방', '800PSI 완폐(F34)', '물고 비틀기'],
    line: '체구 대비 최강급 800 PSI 치악력 — 포효→개구→F34 턱 완전 폐쇄 물기+비틀기 (4발 완벽 접지)',
    use: '급소 물어뜯기 · 코코넛/뼈 파쇄 위력 시연 컷',
    detail: '입을 벌린 채 끝나지 않고 F34에 턱이 완전히 닫히며(fierce) 파편이 터지고, 4발 모두 지면에 박힌 채 턱으로 물어 비트는 실전 토크를 구현한다.',
    sfx: [{ f: 16, kind: 'step' }, { f: 34, kind: 'chomp' }, { f: 35, kind: 'pop' }],
  },
  {
    id: 'loose_skin_twist',
    name: '피격 → 느슨한 목가죽 3D 반전 반격',
    group: '반응',
    n: 120,
    keys: [0, 18, 42, 66, 94],
    notes: ['대기', '어깨 피격', '+84° 목가죽 비틀기', '-24° 3D 반전', '즉각 반격 포효'],
    line: '말레이곰 고유 방어기 — 헐거운 목가죽 덕에 물려도 몸통·어깨 파동과 함께 3D로 고개를 꺾어 반격!',
    use: '호랑이/표범 기습 생존 메커니즘 도해 · 피격 반격 하이라이트',
    detail: '피격 순간 흑단·황금 털뭉치가 흩날린 뒤, 고정 몸통 떨림이 아닌 전신 상하 파동(bodyDrop/arch/pitch)과 33각도 두상 +84°↔-24° 3D 비틀기로 반격한다.',
    sfx: [{ f: 16, kind: 'chomp' }, { f: 40, kind: 'whoosh' }, { f: 78, kind: 'roar' }],
  },
  {
    id: 'jungle_roar_sigh',
    name: '정글 경고 포효 & 지친 긴 혀 한숨',
    group: '표현',
    n: 192,
    keys: [0, 32, 64, 118, 160],
    notes: ['흉부 팽창', '경고 포효 폭발', '포효 잔향', '4족 안착', '긴 혀 한숨'],
    line: '가슴 황금 태양 무늬를 과시하며 입 정위치 포효 분출 → 4족 안착 후 긴 혀 한숨·열대 습기 콧바람',
    use: '전투 개시 위협 · 1,000판 종료 후 지침/여운 컷',
    detail: '반직립(rear 0.52) 가슴 과시 포효 시 포효 입자 방향이 입 위치와 정확히 일치하며, 후반에는 지침 표정과 양눈 깜빡임·습기 콧바람 한숨으로 자연스럽게 마무리한다.',
    sfx: [{ f: 30, kind: 'roar' }, { f: 102, kind: 'step' }, { f: 132, kind: 'sigh' }],
  },
];

export const SHEETS = [...CORE_SHEETS, ...PHASE2_SHEETS];

// Clean 4-beat plantigrade bear gait helper (0 floats!)
function bearFootCycle(phase01, stride, liftMax, duty = 0.72) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < duty) {
    const t = u / duty;
    return { dx: mix(stride * 0.5, -stride * 0.5, t), lift: 0, toePitch: 0 };
  }
  const t = (u - duty) / (1 - duty);
  const s = sin(t * PI);
  return {
    dx: mix(-stride * 0.5, stride * 0.5, smooth(t)),
    lift: pow(s, 0.82) * liftMax,
    toePitch: sin(t * PI) * 0.16,
  };
}

// Fast compact jungle gallop cycle (high power, crisp ground contact!)
function gallopFootCycle(phase01, stride, liftMax, duty = 0.44) {
  const u = ((phase01 % 1) + 1) % 1;
  if (u < duty) {
    const t = u / duty;
    return { dx: mix(stride * 0.52, -stride * 0.48, t), lift: 0, toePitch: 0 };
  }
  const t = (u - duty) / (1 - duty);
  return {
    dx: mix(-stride * 0.48, stride * 0.52, smooth(t)),
    lift: pow(sin(t * PI), 0.78) * liftMax,
    toePitch: sin(t * PI) * 0.24,
  };
}

export function sampleSunBearPose(sheet, f, opts = {}) {
  const fatigue = clamp(opts.fatigue ?? (opts.tired ? 0.80 : 0), 0, 1);
  const uiCrouch = clamp(opts.crouch ?? 0, 0, 1);
  const uiClaws  = clamp(opts.clawsOut ?? 0.72, 0, 1);
  const uiRear   = clamp(opts.rear ?? 0, 0, 1);
  const uiTongue = clamp(opts.tongueOut ?? 0, 0, 1);
  const uiHeadPitch = ((opts.headPitchDeg ?? 0) * PI) / 180;
  const uiArch = opts.archOffset ?? 0;
  const exprOverride = opts.expr && opts.expr !== 'auto' ? opts.expr : null;
  const damage = opts.damage || null;

  const cx = 232;
  const baseState = {
    cx, f, fatigue, damage,
    rear: uiRear, crouch: uiCrouch, prone: 0,
    spineStretch: 0, airY: 0, bodyDrop: 0,
    pitch: 0, arch: uiArch, breath: 0, bellyLag: 0,
    neckPitch: 0, neckStretch: 0,
    headPitch: uiHeadPitch, headYaw: 0, headYawVel: 0,
    bodyTwist: 0, bodyTwistPhase: 0,
    headOffsetX: 0, headOffsetY: 0,
    facing: 1, echo: 0, clawsOut: uiClaws,
    tongueOut: uiTongue, tongueWave: f * 0.22, wrinkleAmt: uiRear * 0.9,
    jawOpen: 0, expression: fatigue >= 0.72 ? 'tired' : 'normal',
    blink: 0, earTwitch: 0, nostrilFlare: 0,
    feet: null, paws: null,
    hitFlash: 0, dust: [], steam: 0, sigh: 0,
    breathPhase: undefined, biteSnap: 0, roarWave: null,
    clawSlash: null, swipeTrail: null, chalkBursts: null,
    stompWave: null, furBounce: 0, shake: null, scrollX: null,
    yaw: null, yawVel: 0,
  };

  let st = baseState;

  switch (sheet.id) {
    // -----------------------------------------------------------------------
    // 01: JUNGLE IDLE & HUMIDITY BREATH
    // -----------------------------------------------------------------------
    case 'jungle_idle': {
      const rate = mix(1.0, 2.15, fatigue);
      const bPhase = (f / 240) * 2 * rate;
      const br = asymBreath(bPhase);
      const blink1 = win(f, 52, 56, 59, 64);
      const blink2 = win(f, 186, 190, 193, 198);
      const ear = sin(win(f, 170, 174, 179, 184) * PI) * 1.0;
      const sighAmt = fatigue > 0.35 ? win(f, 114, 126, 152, 168) * fatigue : 0;

      st = {
        ...baseState,
        breath: br * mix(0.62, 1.35, fatigue),
        breathPhase: bPhase,
        bellyLag: -br * mix(0.45, 0.95, fatigue),
        bodyDrop: br * 0.55 + sighAmt * 1.4,
        arch: uiArch + br * 0.14,
        headPitch: uiHeadPitch + sin(f * 0.026) * 0.03 + sighAmt * 0.08,
        blink: max(blink1, blink2),
        earTwitch: ear,
        nostrilFlare: max(0, -br) * (0.35 + fatigue * 0.65),
        steam: clamp(fatigue * 0.95 + (br < -0.2 ? 0.20 : 0), 0, 1),
        sigh: sighAmt,
        expression: fatigue >= 0.62 ? 'tired' : 'normal',
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 02: HANGZHOU UPRIGHT BIPEDAL STAND (VIRAL SIGNATURE!)
    // -----------------------------------------------------------------------
    case 'hangzhou_stand': {
      const rise = smooth(ramp(f, 12, 46));
      const drop = smooth(ramp(f, 146, 174));
      const stand = clamp(rise * (1 - drop), 0, 1);
      const rVal = max(uiRear, stand * 0.94);

      const br = asymBreath(f / 96);
      const swayX = sin((f - 44) * 0.055) * 3.5 * stand;
      const waveAmt = win(f, 62, 74, 108, 120);
      const waveOsc = sin((f - 68) * 0.28) * waveAmt;
      // Playful curious head tilt & ear twitch while keeping friendly normal expression (ZERO snarling face flash!)
      const curiousTilt = sin((f - 44) * 0.085) * 0.09 * stand;
      const blink = max(win(f, 82, 86, 89, 93), win(f, 128, 132, 135, 139));

      // Compute anchor coordinates matching buildSunBearRig Branch B!
      const pX = mix(cx - 35, cx - 10, rVal) + swayX * 0.25;
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal);
      const spineAng = mix(-0.04, -1.40, rVal) + sin(f * 0.05) * 0.02 * stand;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      // Iconic Hangzhou standing posture: relaxed paws & friendly wave showing golden sun chest clearly!
      const farPaw = {
        x: shX + mix(28, 38, waveAmt) + waveOsc * 5.5,
        y: shY + mix(26, 4, waveAmt) - abs(waveOsc) * 3.5,
        ang: mix(0.45, -0.35, waveAmt) + waveOsc * 0.22,
        spread: 1.05,
        weight: stand,
      };
      const nearPaw = {
        x: shX + 12 + sin(f * 0.07) * 3.0 * stand,
        y: shY + 34 + cos(f * 0.07) * 2.5 * stand,
        ang: 0.52,
        spread: 1.02,
        weight: stand,
      };

      const landDust = [];
      if (f >= 170 && f <= 186) {
        const dl = 1 - (f - 170) / 16;
        landDust.push({ x: cx + 44, y: GROUND_Y, life: dl, size: 0.95 });
        landDust.push({ x: cx + 28, y: GROUND_Y, life: dl * 0.85, size: 0.82 });
      }

      st = {
        ...baseState,
        cx: cx + swayX * 0.35,
        rear: rVal,
        crouch: max(uiCrouch, win(f, 4, 14, 18, 28) * 0.32 + win(f, 168, 174, 180, 190) * 0.24),
        bodyDrop: win(f, 4, 14, 18, 28) * 3.5 + win(f, 168, 174, 180, 190) * 3.0,
        pitch: sin(f * 0.05) * 0.02 * stand,
        arch: uiArch + stand * 0.12 + br * 0.08,
        breath: br * 0.72,
        headPitch: uiHeadPitch + mix(0.0, 0.05, stand) + curiousTilt,
        headYaw: -win(f, 96, 110, 132, 144) * 0.12, // Subtle cute side-glance on normal sprite (NEVER switches to fierce!)
        wrinkleAmt: max(0.35, stand * 1.0),
        clawsOut: max(uiClaws, 0.82),
        blink,
        earTwitch: sin(win(f, 52, 56, 60, 64) * PI) * 0.9,
        expression: 'normal',
        paws: stand > 0.02 ? [farPaw, nearPaw] : null,
        feet: [
          { x: pX + mix(6, 13, rVal),  lift: 0, toePitch: 0 },
          { x: cx + 46,                lift: 0, toePitch: 0 },
          { x: pX - mix(10, 11, rVal), lift: 0, toePitch: 0 },
          { x: cx + 32,                lift: 0, toePitch: 0 },
        ],
        dust: landDust,
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 03: BORNEO JUNGLE 4-BEAT PLANTIGRADE PROWL (132F, travel 94, Zero-Slip!)
    // -----------------------------------------------------------------------
    case 'jungle_prowl': {
      const n = 132;
      const dist = sheet.travel || 94;
      const worldX = (t) => pulsedWorldX(t, n, dist, 0.14, 0.12, 2);
      const u = (f % n) / n;
      const stanceFrac = 0.64;
      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.00, stanceFrac, restOffset: -28, liftH: 12.5, toeScale: 0.16 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.25, stanceFrac, restOffset: +48, liftH: 13.5, toeScale: 0.16 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.50, stanceFrac, restOffset: -44, liftH: 12.5, toeScale: 0.16 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period: n, phaseOffset: 0.75, stanceFrac, restOffset: +34, liftH: 13.5, toeScale: 0.16 });
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 0.72);

      const bob = sin(u * PI * 4) * 1.4 + imp.maxImpact * 2.2;
      const rollPitch = sin(u * PI * 2) * 0.038 + (imp.frontImpact - imp.hindImpact) * 0.025;
      const blink = win(f, 60, 64, 67, 71);
      const bPhase = u * 2 * mix(1.0, 1.8, fatigue);
      const br = asymBreath(bPhase);

      st = {
        ...baseState,
        scrollX: worldX(f),
        crouch: max(uiCrouch, 0.12),
        bodyDrop: bob + 1.5,
        pitch: rollPitch,
        arch: uiArch + sin(u * PI * 4 + 0.6) * 0.12 - imp.maxImpact * 0.06,
        breath: br * mix(0.65, 1.25, fatigue),
        breathPhase: bPhase,
        bellyLag: -bob * 0.35 + imp.maxImpact * 2.4,
        headPitch: uiHeadPitch + 0.04 - rollPitch * 0.50 + imp.frontImpact * 0.04,
        blink,
        steam: fatigue * 0.85,
        expression: fatigue >= 0.68 ? 'tired' : 'normal',
        feet,
        dust: imp.dust,
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 04: 48KM/H COMPACT JUNGLE CHARGE (72F = 2×36F, travel 216, Zero-Slip Bound!)
    // -----------------------------------------------------------------------
    case 'sunbear_charge': {
      const period = 36;
      const distPerCycle = (sheet.travel || 216) / 2; // 108px per 36F compact jungle bound
      const worldX = (t) => pulsedWorldX(t, period, distPerCycle, 0.38, 0.24, 1);
      const u = (f % period) / period;
      const stanceFrac = 0.38; // 41px ground span -> fits compact 65kg Sun Bear legs with 0.00px slip!

      const f0 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -30, liftH: 18.5, toeScale: 0.24 });
      const f2 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.10, stanceFrac, restOffset: -44, liftH: 18.5, toeScale: 0.24 });
      const f1 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.50, stanceFrac, restOffset: +50, liftH: 20.5, toeScale: 0.24 });
      const f3 = worldLockedCyclicFoot(f, worldX, { cx, period, phaseOffset: 0.60, stanceFrac, restOffset: +36, liftH: 20.5, toeScale: 0.24 });
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.15);
      const prevFeet = [
        worldLockedCyclicFoot(f - 3, worldX, { cx, period, phaseOffset: 0.00, stanceFrac, restOffset: -30, liftH: 18.5 }),
        worldLockedCyclicFoot(f - 3, worldX, { cx, period, phaseOffset: 0.50, stanceFrac, restOffset: +50, liftH: 20.5 }),
        worldLockedCyclicFoot(f - 3, worldX, { cx, period, phaseOffset: 0.10, stanceFrac, restOffset: -44, liftH: 18.5 }),
        worldLockedCyclicFoot(f - 3, worldX, { cx, period, phaseOffset: 0.60, stanceFrac, restOffset: +36, liftH: 20.5 }),
      ];
      const impLag = evaluateQuadImpact(prevFeet, GROUND_Y, 0.7);

      const bound = sin((u - 0.24) * PI * 2);
      const stretch = max(0, bound) * 0.16;
      const airEnv = (!f0.planted && !f1.planted && !f2.planted && !f3.planted) ? 1 : 0;
      const airLift = airEnv * 6.5;
      const pitchWave = cos((u - 0.20) * PI * 2) * 0.10 + (imp.frontImpact - imp.hindImpact) * 0.08;
      const shake = imp.frontImpact > 0.48
        ? { x: 0, y: Math.round(imp.frontImpact * 3.2) }
        : (imp.hindImpact > 0.60 ? { x: 0, y: Math.round(imp.hindImpact * 2.0) } : null);
      const stompWave = imp.frontImpact > 0.55
        ? { x: f1.impact >= f3.impact ? f1.x : f3.x, y: GROUND_Y, life: imp.frontImpact * 0.85, scale: 0.84 }
        : null;

      st = {
        ...baseState,
        scrollX: worldX(f),
        crouch: max(uiCrouch, 0.30),
        spineStretch: stretch,
        airY: airLift,
        bodyDrop: -bound * 3.4 + 2.2 + imp.frontImpact * 5.8 + imp.hindImpact * 4.0,
        bellyLag: impLag.maxImpact * 4.4,
        pitch: pitchWave + 0.04,
        arch: uiArch - stretch * 1.2 - imp.maxImpact * 0.14,
        neckStretch: 4.5 + stretch * 12,
        headPitch: uiHeadPitch - pitchWave * 0.42 + 0.04 + impLag.frontImpact * 0.08,
        clawsOut: 1.0,
        echo: 0.42,
        nostrilFlare: 0.88,
        steam: clamp(0.45 + fatigue * 0.55, 0, 1),
        breathPhase: u * 2,
        expression: 'fierce',
        feet,
        dust: imp.dust,
        stompWave,
        shake,
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 05: 180° 2.5D SNAP TURN (Invariant #13: echo = 0, ZERO lag, 22F true 3D!)
    // -----------------------------------------------------------------------
    case 'snap_turn': {
      let yaw = null;
      let yawVel = 0;
      let facing = 1;
      let crouch = 0.24;
      let drop = 0;
      let arch = 0;
      let pitch = 0;
      let shiftX = 0;
      let feet3D = null;
      const dust = [];

      if (f < 16) {
        // 0° Full 2D crouch-coil anticipation
        const coil = smooth(ramp(f, 4, 15));
        crouch = 0.16 + coil * 0.36;
        drop = coil * 4.5;
        arch = coil * 0.30;
        pitch = coil * 0.06;
        shiftX = 0;
        feet3D = pinInPlaceFeet(cx, [-28, +48, -44, +34]);
      } else if (f <= 37) {
        // 22F True 2.5D Turnaround 0 -> PI (passes 90° dead-front at F26.5!)
        const t = (f - 16) / 21;
        const e = smooth(t);
        yaw = e * PI;
        yawVel = 6 * t * (1 - t);
        const mid = sin(e * PI);
        crouch = mix(0.50, 0.30, mid);
        drop = mix(4.5, 1.5, mid);
        arch = 0.32 * mid;
        pitch = 0.04 * (1 - mid);
        // Strictly alternating diagonal pairs: at least 2 feet ALWAYS planted (floatCount = 0!)
        feet3D = [
          { dxLocal: -4 * mid, dzLocal: -2 * mid, lift: sin(clamp((t - 0.52) / 0.42, 0, 1) * PI) * 9  },
          { dxLocal: +6 * mid, dzLocal: +3 * mid, lift: sin(clamp((t - 0.04) / 0.40, 0, 1) * PI) * 12 },
          { dxLocal: +4 * mid, dzLocal: +2 * mid, lift: sin(clamp((t - 0.04) / 0.40, 0, 1) * PI) * 9  },
          { dxLocal: -5 * mid, dzLocal: -3 * mid, lift: sin(clamp((t - 0.52) / 0.42, 0, 1) * PI) * 11 },
        ];
        if (t > 0.06 && t < 0.72) {
          dust.push({ x: cx + 26 - t * 38, y: GROUND_Y, life: 1 - (t - 0.06) / 0.66, size: 0.92 });
        }
      } else if (f < 74) {
        // 180° Full 2D Locked Fierce Stance (facing = -1!)
        facing = -1;
        const settle = 1 - smooth(ramp(f, 38, 48));
        const coil2 = smooth(ramp(f, 62, 73));
        crouch = 0.22 + settle * 0.20 + coil2 * 0.30;
        drop = settle * 3.0 + coil2 * 4.2;
        arch = settle * 0.16 + coil2 * 0.26;
        shiftX = 0;
        feet3D = pinInPlaceFeet(cx, [-28, +48, -44, +34]);
        if (f >= 38 && f <= 49) {
          dust.push({ x: cx - 34, y: GROUND_Y, life: 1 - (f - 38) / 11, size: 0.85 });
        }
      } else if (f <= 95) {
        // 22F True 2.5D Return Turnaround PI -> 0
        const t = (f - 74) / 21;
        const e = smooth(t);
        yaw = (1 - e) * PI;
        yawVel = -6 * t * (1 - t);
        const mid = sin(e * PI);
        crouch = mix(0.50, 0.30, mid);
        drop = mix(4.2, 1.5, mid);
        arch = 0.32 * mid;
        feet3D = [
          { dxLocal: +4 * mid, dzLocal: +2 * mid, lift: sin(clamp((t - 0.52) / 0.42, 0, 1) * PI) * 9  },
          { dxLocal: -6 * mid, dzLocal: -3 * mid, lift: sin(clamp((t - 0.04) / 0.40, 0, 1) * PI) * 12 },
          { dxLocal: -4 * mid, dzLocal: -2 * mid, lift: sin(clamp((t - 0.04) / 0.40, 0, 1) * PI) * 9  },
          { dxLocal: +5 * mid, dzLocal: +3 * mid, lift: sin(clamp((t - 0.52) / 0.42, 0, 1) * PI) * 11 },
        ];
        if (t > 0.06 && t < 0.72) {
          dust.push({ x: cx - 26 + t * 38, y: GROUND_Y, life: 1 - (t - 0.06) / 0.66, size: 0.92 });
        }
      } else {
        // 0° Full 2D crisp landing & recover
        const settle = 1 - smooth(ramp(f, 96, 108));
        crouch = 0.16 + settle * 0.22;
        drop = settle * 3.0;
        arch = settle * 0.16;
        feet3D = pinInPlaceFeet(cx, [-28, +48, -44, +34]);
        if (f >= 96 && f <= 107) {
          dust.push({ x: cx + 34, y: GROUND_Y, life: 1 - (f - 96) / 11, size: 0.85 });
        }
      }

      st = {
        ...baseState,
        cx: cx + shiftX,
        crouch: max(uiCrouch, crouch),
        bodyDrop: drop,
        arch: uiArch + arch,
        pitch,
        facing,
        yaw,
        yawVel,
        echo: 0, // INVARIANT #13: STRICT ZERO GHOST ECHO ON 2.5D TURNAROUND!
        clawsOut: 0.92,
        expression: 'fierce',
        feet: feet3D,
        dust,
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 06: 25CM PREHENSILE HONEY / TERMITE TONGUE LICK (156F)
    // -----------------------------------------------------------------------
    case 'tongue_honey_lick': {
      const dip = win(f, 6, 26, 126, 148);
      const ext = win(f, 22, 42, 114, 134);
      const tVal = max(uiTongue, ext);
      const lickBob = sin((f - 36) * 0.24) * ext;
      const enjoyBlink = win(f, 66, 74, 96, 106);

      st = {
        ...baseState,
        crouch: max(uiCrouch, dip * 0.34),
        bodyDrop: dip * 4.5 + lickBob * 0.8,
        pitch: dip * 0.08,
        arch: uiArch + dip * 0.16,
        neckPitch: dip * 0.18,
        neckStretch: dip * 3.5,
        headPitch: uiHeadPitch + dip * 0.24 + lickBob * 0.07,
        tongueOut: tVal,
        tongueWave: (f - 22) * 0.28,
        blink: enjoyBlink,
        earTwitch: sin(win(f, 46, 50, 54, 58) * PI) * 0.8,
        breath: asymBreath(f / 120) * 0.65,
        expression: 'normal', // Single 25cm articulated prehensile tongue (ZERO double-tongue overlap!)
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 07: BIPEDAL ADVANCING 10CM SICKLE-CLAW OHTANI 2-HIT COMBO (120F, travel 72, hit F58!)
    //     Forward 2-step stomping advance driving full 65kg bodyweight into both slashes!
    // -----------------------------------------------------------------------
    case 'sickle_ohtani_combo': {
      const rise = smooth(ramp(f, 4, 20));
      const settle = smooth(ramp(f, 88, 114));
      const rVal = max(uiRear, clamp(rise * (1 - settle), 0, 1) * 0.78);

      // World-locked 2-step forward advancing drive (Step 1: F14..F25, Step 2: F47..F58!)
      const scrollFn = buildBeatWorldX([
        { f0: 14, f1: 27, dist: 28, power: 1.20 },
        { f0: 47, f1: 60, dist: 44, power: 1.30 },
      ]);
      const cxShiftFn = (t) => {
        const s1 = smooth(ramp(t, 14, 25));
        const s2 = smooth(ramp(t, 47, 58));
        const w2 = win(t, 35, 46, 48, 55);
        const rec = smooth(ramp(t, 86, 116));
        return (mix(212, 228, s1) + s2 * 24 - w2 * 7 - rec * 20) - 212;
      };
      const worldX = (t) => scrollFn(t) + cxShiftFn(t);

      const hit1 = win(f, 18, 25, 31, 38);
      const wind2 = win(f, 35, 46, 48, 55);
      const whip2 = smooth(ramp(f, 47, 58)) * (1 - smooth(ramp(f, 70, 90)));

      const advCx = 212 + cxShiftFn(f);
      const scrollX = scrollFn(f);
      const f0 = worldLockedScheduledFoot(f, worldX, advCx, [
        { liftF: 14, landF: 25, pinF: 32, bias: 6, liftH: 12.5 },
        { liftF: 84, landF: 102, pinF: 112, bias: 0, liftH: 8 },
      ], -4);
      const f2 = worldLockedScheduledFoot(f, worldX, advCx, [
        { liftF: 47, landF: 58, pinF: 68, bias: 8, liftH: 14.0 },
        { liftF: 94, landF: 112, pinF: 118, bias: 0, liftH: 8 },
      ], -24);
      const f1 = worldLockedScheduledFoot(f, worldX, advCx, [
        { liftF: 5, landF: 112, pinF: 118, bias: 0, liftH: 22 },
      ], +48);
      const f3 = worldLockedScheduledFoot(f, worldX, advCx, [
        { liftF: 5, landF: 112, pinF: 118, bias: 0, liftH: 22 },
      ], +34);

      const pitchMod = -wind2 * 0.14 + whip2 * 0.22 + hit1 * 0.10;
      const pX = mix(advCx - 35, advCx - 10, rVal);
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal) + wind2 * 3.0 - whip2 * 2.0 + hit1 * 2.0 + (f0.impact + f2.impact) * 3.2;
      const spineAng = mix(-0.04, -1.40, rVal) + pitchMod;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      // Far arm (Hit 1 forward-advancing chest-height slash F18..F34 — cleanly BELOW roaring chin!)
      let farPaw;
      if (f < 18) {
        farPaw = { x: shX + 18, y: shY + 24, ang: 0.25, spread: 1.08, weight: rVal };
      } else if (f < 36) {
        const u1 = clamp((f - 18) / 15, 0, 1);
        const ang1 = mix(-0.45, 1.05, smooth(u1));
        farPaw = { x: shX + 14 + cos(ang1) * 46, y: shY + 18 + sin(ang1) * 26, ang: ang1 + 0.35, spread: 1.30, weight: 1 };
      } else {
        farPaw = { x: shX + 18 - wind2 * 12, y: shY + 28 + whip2 * 8, ang: 0.38, spread: 1.05, weight: rVal };
      }

      // Near right arm (Hit 2 OHTANI-GRADE 200° forward-lunging sickle-claw sweep! Strictly BELOW roaring jaw!)
      let nearPaw;
      if (f < 35) {
        nearPaw = { x: shX + 8 - hit1 * 12, y: shY + 34, ang: 0.55, spread: 1.08, weight: rVal };
      } else if (f < 47) {
        const tw = smooth((f - 35) / 11);
        nearPaw = {
          x: mix(shX + 8, shX - 32, tw),
          y: mix(shY + 34, shY + 28, tw),
          ang: mix(0.55, 2.25, tw),
          spread: 1.24,
          weight: 1,
        };
      } else if (f <= 68) {
        const ts = clamp((f - 47) / 18, 0, 1);
        const e = pow(ts, 0.70);
        const arcAng = mix(2.44, -0.28, e);
        nearPaw = {
          x: shX + 10 + cos(arcAng) * 56,
          y: shY + 12 + sin(arcAng) * 30,
          ang: arcAng - 0.55,
          spread: 1.40,
          weight: 1,
        };
      } else {
        const trec = smooth((f - 68) / 22);
        nearPaw = {
          x: mix(shX + 60, shX + 16, trec),
          y: mix(shY + 6, shY + 34, trec),
          ang: mix(-0.80, 0.45, trec),
          spread: mix(1.30, 1.05, trec),
          weight: clamp(1 - settle, 0, 1),
        };
      }

      const clawSlash = (f >= 21 && f <= 34)
        ? { x: shX + 38, y: shY + 20, ang: 0.22, scale: 0.88, flip: false, life: 1 - (f - 21) / 13 }
        : null;

      let swipeTrail = null;
      if (f >= 48 && f <= 76) {
        const aIn = smooth(ramp(f, 48, 53));
        const aOut = 1 - smooth(ramp(f, 62, 74));
        const dt = f - 58;
        swipeTrail = {
          alpha: clamp(aIn * aOut * 0.98, 0, 0.98),
          legIdx: 3,
          length: 9.2,
          flash: dt >= 0 && dt <= 17
            ? { dt, aim: [shX + 62, shY + 12], strength: 0.94, tilt: -0.14, dir: 1 }
            : null,
        };
      }

      const chalkBursts = [];
      if (f >= 23 && f <= 52) chalkBursts.push({ x: pX + 14, y: GROUND_Y, age: f - 23, dir: -1, scale: 0.80 });
      if (f >= 48 && f <= 78) chalkBursts.push({ x: pX - 10, y: GROUND_Y, age: f - 48, dir: -1, scale: 0.92 });
      if (f >= 57 && f <= 86) chalkBursts.push({ x: pX + 16, y: GROUND_Y, age: f - 57, dir: +1, scale: 1.12 });

      const dust = [];
      if (f >= 24 && f <= 36) dust.push({ x: pX + 12, y: GROUND_Y, life: 1 - (f - 24) / 12, size: 0.82 });
      if (f >= 106 && f <= 119) dust.push({ x: advCx + 42, y: GROUND_Y, life: 1 - (f - 106) / 13, size: 0.85 });

      const shake = (f >= 58 && f <= 64)
        ? { x: (f % 2 === 0 ? 1 : -1) * (6 - (f - 58)), y: (f % 3 === 0 ? 1 : -1) * 3 }
        : (f >= 24 && f <= 27 ? { x: 2.5, y: 1.5 } : null);

      st = {
        ...baseState,
        cx: advCx,
        scrollX,
        rear: rVal,
        crouch: max(uiCrouch, win(f, 0, 6, 10, 16) * 0.28 + win(f, 104, 110, 114, 119) * 0.22),
        bodyDrop: wind2 * 3.0 - whip2 * 2.0 + hit1 * 2.0,
        pitch: pitchMod,
        arch: uiArch + wind2 * 0.30 - whip2 * 0.24,
        headPitch: uiHeadPitch - 0.08 - whip2 * 0.06,
        wrinkleAmt: rVal * 0.95,
        clawsOut: 1.0,
        echo: (f >= 50 && f <= 62) ? 0.56 : (f >= 20 && f <= 28 ? 0.36 : 0),
        expression: (f >= 20 && f <= 74) ? 'roar' : 'fierce',
        paws: rVal > 0.02 ? [farPaw, nearPaw] : null,
        feet: [f0, f1, f2, f3],
        clawSlash,
        swipeTrail,
        chalkBursts: chalkBursts.length ? chalkBursts : null,
        dust,
        shake,
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 08: 800 PSI COCONUT-CRUSHING JAW BITE (102F, hit F34 — JAWS SHUT & 0 FLOATS!)
    // -----------------------------------------------------------------------
    case 'jaw_800psi_bite': {
      const coil = win(f, 2, 14, 16, 24);
      const lunge = smooth(ramp(f, 15, 32)) * (1 - smooth(ramp(f, 66, 92)));
      const clampPhase = win(f, 34, 37, 56, 66);
      const torqueOsc = sin((f - 34) * 0.52) * clampPhase;

      const cxShiftFn = (t) => -win(t, 2, 14, 16, 24) * 12 + smooth(ramp(t, 15, 32)) * (1 - smooth(ramp(t, 66, 92))) * 26 - win(t, 34, 37, 56, 66) * 3;
      const shiftX = cxShiftFn(f);
      const expr = f < 16 ? 'fierce'
        : f < 25 ? 'roar'
        : f < 34 ? 'bite'
        : 'fierce'; // F34+: Jaws SNAPPED COMPLETELY SHUT (clenched fierce!)

      const biteSnap = (f >= 34 && f <= 43) ? 1 - (f - 34) / 9 : 0;
      const dust = [];
      if (f >= 16 && f <= 32) dust.push({ x: cx - 34, y: GROUND_Y, life: 1 - (f - 16) / 16, size: 0.95 });
      if (f >= 32 && f <= 48) dust.push({ x: cx + 62, y: GROUND_Y, life: 1 - (f - 32) / 16, size: 0.85 });

      const shake = (f >= 34 && f <= 41)
        ? { x: (f % 2 === 0 ? 1 : -1) * 4, y: (f % 3 === 0 ? -1 : 1) * 3 }
        : null;

      // ALL 4 plantigrade feet world-locked with grounded forward/back lunge steps (0.00px slip!)
      const fx = cx + shiftX;
      const bFeet = [
        worldLockedScheduledFoot(f, cxShiftFn, fx, [
          { liftF: 18, landF: 30, pinF: 44, bias: 0, liftH: 8 },
          { liftF: 70, landF: 84, pinF: 94, bias: 0, liftH: 7 },
        ], -28),
        worldLockedScheduledFoot(f, cxShiftFn, fx, [
          { liftF: 15, landF: 28, pinF: 42, bias: 4, liftH: 10 },
          { liftF: 68, landF: 82, pinF: 94, bias: 0, liftH: 8 },
        ], +52),
        worldLockedScheduledFoot(f, cxShiftFn, fx, [
          { liftF: 22, landF: 33, pinF: 46, bias: 0, liftH: 8 },
          { liftF: 76, landF: 90, pinF: 96, bias: 0, liftH: 7 },
        ], -42),
        worldLockedScheduledFoot(f, cxShiftFn, fx, [
          { liftF: 20, landF: 32, pinF: 46, bias: 4, liftH: 10 },
          { liftF: 74, landF: 88, pinF: 96, bias: 0, liftH: 8 },
        ], +38),
      ];
      st = {
        ...baseState,
        cx: fx,
        crouch: max(uiCrouch, 0.24 + coil * 0.34 + lunge * 0.18),
        spineStretch: -coil * 0.08 + lunge * 0.14,
        bodyDrop: coil * 4.5 + lunge * 3.5 + abs(torqueOsc) * 1.6,
        pitch: coil * 0.06 + lunge * 0.08 + torqueOsc * 0.04,
        arch: uiArch + coil * 0.28 - lunge * 0.14,
        neckStretch: lunge * 7.5,
        neckPitch: lunge * 0.08 + torqueOsc * 0.09,
        headPitch: uiHeadPitch + (f >= 24 && f < 34 ? -0.10 : 0.08) + torqueOsc * 0.14,
        headOffsetY: torqueOsc * 2.2,
        clawsOut: 0.95,
        echo: (f >= 20 && f <= 32) ? 0.45 : 0,
        biteSnap,
        expression: expr,
        feet: bFeet,
        dust,
        shake,
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 09: SUN BEAR EXCLUSIVE LOOSE NECK-SKIN 3D TWIST COUNTER (120F)
    //     Heavy hit -> fur flies -> full-body traveling wave + +84° <-> -24° 3D head twist -> roar counter!
    // -----------------------------------------------------------------------
    case 'loose_skin_twist': {
      const impact = win(f, 12, 16, 26, 36);
      const twistEnv = win(f, 28, 38, 70, 82);
      const counter = win(f, 76, 86, 102, 114);

      // Dramatic, smooth 3D head twist (NOT phone vibration! Slow purposeful +84° -> -24° -> +36° -> 0°)
      let hYaw = 0;
      let hYawVel = 0;
      if (f >= 28 && f <= 82) {
        const u = (f - 28) / 54;
        if (u < 0.34) {
          const t = u / 0.34;
          hYaw = mix(0, 1.46, smooth(t)); // +84° turning inside loose neck skin!
          hYawVel = 1.46 * 6 * t * (1 - t);
        } else if (u < 0.68) {
          const t = (u - 0.34) / 0.34;
          hYaw = mix(1.46, -0.42, smooth(t)); // whips back to -24° away
          hYawVel = -1.88 * 6 * t * (1 - t);
        } else {
          const t = (u - 0.68) / 0.32;
          hYaw = mix(-0.42, 0, smooth(t)); // snaps straight forward to bite/roar!
          hYawVel = 0.42 * 6 * t * (1 - t);
        }
      }

      // Full-body rolling wave synced to the 3D twist (Invariant #14: ZERO frozen torso!)
      const waveDrop = impact * 5.2 + twistEnv * (sin((f - 28) * 0.22) * 4.8 + 2.6) - counter * 2.5;
      const waveArch = -impact * 0.28 + twistEnv * (cos((f - 28) * 0.22) * 0.36);
      const wavePitch = impact * 0.11 + twistEnv * (sin((f - 28) * 0.22) * 0.09) - counter * 0.10;
      const shiftX = -impact * 10 + counter * 14;

      const furBounce = (f >= 14 && f <= 36) ? 1 - (f - 14) / 22 : 0;
      const hitFlash = (f >= 14 && f <= 21) ? 1 - (f - 14) / 7 : 0;
      const roarWave = (f >= 78 && f <= 104) ? { life: 1 - (f - 78) / 26, scale: 0.92 } : null;
      const shake = (f >= 14 && f <= 20)
        ? { x: -5, y: 2 }
        : null;

      const dust = [];
      if (f >= 14 && f <= 30) dust.push({ x: cx - 22, y: GROUND_Y, life: 1 - (f - 14) / 16, size: 1.0 });
      if (f >= 76 && f <= 92) dust.push({ x: cx + 44, y: GROUND_Y, life: 1 - (f - 76) / 16, size: 0.85 });

      const fx = cx + shiftX;
      st = {
        ...baseState,
        cx: fx,
        crouch: max(uiCrouch, impact * 0.32 + twistEnv * 0.24 + counter * 0.16),
        bodyDrop: waveDrop,
        pitch: wavePitch,
        arch: uiArch + waveArch,
        headPitch: uiHeadPitch + impact * 0.18 - counter * 0.14,
        headYaw: hYaw,
        headYawVel: hYawVel,
        headOffsetY: impact * 2.0 + twistEnv * sin((f - 28) * 0.22) * 3.5,
        bodyTwist: twistEnv,
        bodyTwistPhase: (f - 28) * 0.22,
        wrinkleAmt: clamp(0.45 + twistEnv * 0.55, 0, 1),
        clawsOut: 0.95,
        hitFlash,
        furBounce,
        roarWave,
        expression: f < 13 ? 'fierce' : f < 32 ? 'hurt' : f < 76 ? 'fierce' : f < 104 ? 'roar' : 'fierce',
        feet: pinInPlaceFeet(cx, [-26, +48, -40, +34]),
        dust,
        shake,
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 10: JUNGLE WARNING ROAR & EXHAUSTED LONG-TONGUE SIGH (192F)
    // -----------------------------------------------------------------------
    case 'jungle_roar_sigh': {
      const rearUp = win(f, 8, 28, 76, 104);
      const rVal = max(uiRear, rearUp * 0.52);
      const roarEnv = win(f, 26, 32, 70, 82);
      const sighEnv = win(f, 118, 134, 168, 188);

      const pX = mix(cx - 35, cx - 10, rVal);
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 56, rVal);
      const spineAng = mix(-0.04, -1.40, rVal) - roarEnv * 0.08;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      // Proud chest-flaring arms displaying the bright golden U-sun warning badge!
      const paws = rVal > 0.03 ? [
        { x: shX + 34, y: shY + 22, ang: 0.18, spread: 1.24, weight: rVal },
        { x: shX + 18, y: shY + 30, ang: 0.28, spread: 1.24, weight: rVal },
      ] : null;

      const roarWave = (f >= 30 && f <= 78)
        ? { life: 1 - (f - 30) / 48, scale: 1.05 }
        : null;
      const stompWave = (f >= 100 && f <= 118)
        ? { x: cx + 38, y: GROUND_Y, life: 1 - (f - 100) / 18, scale: 0.82 }
        : null;

      const sighBlink = win(f, 132, 138, 152, 160);
      const shake = (f >= 30 && f <= 35)
        ? { x: (f % 2 === 0 ? 1 : -1) * 2.2, y: (f % 3 === 0 ? -1 : 1) * 1.4 }
        : null;

      st = {
        ...baseState,
        rear: rVal,
        crouch: max(uiCrouch, win(f, 0, 8, 12, 18) * 0.24 + sighEnv * 0.16),
        bodyDrop: sighEnv * 3.2,
        pitch: -roarEnv * 0.08 + sighEnv * 0.05,
        arch: uiArch + roarEnv * 0.22 + sighEnv * 0.10,
        headPitch: uiHeadPitch - roarEnv * 0.22 + sighEnv * 0.16,
        breath: roarEnv * 1.2 - sighEnv * 1.15,
        wrinkleAmt: rVal * 0.85,
        clawsOut: mix(0.76, 1.0, roarEnv),
        nostrilFlare: max(roarEnv, sighEnv * 0.8),
        steam: clamp(max(fatigue, sighEnv * 0.95), 0, 1),
        sigh: sighEnv,
        blink: sighBlink,
        roarWave,
        stompWave,
        paws,
        expression: f < 26 ? 'fierce' : f < 82 ? 'roar' : f < 112 ? 'fierce' : 'tired',
        shake,
      };
      break;
    }

    default: {
      const p2 = sampleSunBearPhase2(sheet.id, f, baseState, {
        cx, fatigue, uiCrouch, uiClaws, uiRear, uiHeadPitch, uiArch,
      });
      if (p2) st = p2;
      break;
    }
  }

  if (exprOverride) {
    st = { ...st, expression: exprOverride };
  }

  return buildSunBearRig(st);
}
