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
} from './sunbear-rig.js?v=20261219_224021_gemini';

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

export const SHEETS = [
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
    travel: 102,
    keys: [0, 33, 66, 99, 124],
    notes: ['좌후발 추진', '우전발 접지', '우후발 추진', '좌전발 접지', '루프 연결'],
    line: '편평족 특유의 육중한 4박자 정글 보행 — 10cm 낫발톱과 단단한 어깨 흔들림, 접지 100%',
    use: '정글 순찰 · 대치 진입 · 원거리 접근 이동 컷',
    detail: '4발이 교대로 정확히 접지하며(공중 부유 0프레임) 65kg 근육질 몸통의 좌우 롤링과 10cm 낫발톱 무게감을 살린 순환 보행이다.',
    sfx: [{ f: 12, kind: 'step' }, { f: 45, kind: 'step' }, { f: 78, kind: 'step' }, { f: 111, kind: 'step' }],
  },
  {
    id: 'sunbear_charge',
    name: '48km/h 정글 저자세 맹돌진',
    group: '이동',
    n: 72,
    travel: 240,
    keys: [0, 18, 36, 54, 68],
    notes: ['뒷발 폭발', '저자세 뻗음', '최대 도약', '앞발 착지', '질주 루프'],
    line: '낮게 웅크린 컴팩트 체구로 정글 덤불을 뚫고 돌격하는 48km/h 고속 질주 — 표정 고정',
    use: '근접전 진입 · 100대1/야수전 추격·기습 컷',
    detail: '도약 시 표정이 번쩍이지 않도록 위협(fierce) 표정을 고정하고 척추 신장과 4족 추진, 습한 정글 흙·잎사귀 파편으로 속도감을 전달한다.',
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
    name: '2족 직립 10cm 낫발톱 오타니급 연타',
    group: '공격',
    n: 120,
    hit: 58,
    keys: [0, 22, 46, 58, 92],
    notes: ['직립 기상', '1타 왼앞발', '백스윙 응축', '2타 풀스윙(F58)', '안정 복귀'],
    line: '10cm 낫발톱 2연속 할퀴기 — 2타는 오타니급 저→전방 200° 황금 리본 궤적(포효 턱 아래 100% 시야 확보)',
    use: '근접 필살 할퀴기 · 강타 콤보 하이라이트',
    detail: '1타 왼앞발 견제 뒤 오른앞발이 뒤·아래로 깊게 감았다가 포효하는 턱 아래를 따라 200° 광폭 황금-상아 궤적으로 폭발하며 정글 잎·흙 파편이 튄다.',
    sfx: [{ f: 24, kind: 'slash' }, { f: 52, kind: 'roar' }, { f: 58, kind: 'slash' }, { f: 58, kind: 'pop' }],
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
    // 03: BORNEO JUNGLE 4-BEAT PLANTIGRADE PROWL (132F, travel 102)
    // -----------------------------------------------------------------------
    case 'jungle_prowl': {
      const u = (f % 132) / 132;
      const f0 = bearFootCycle(u + 0.00, 36, 13.5, 0.72); // far hind
      const f1 = bearFootCycle(u + 0.25, 36, 14.5, 0.72); // far front
      const f2 = bearFootCycle(u + 0.50, 36, 13.5, 0.72); // near hind
      const f3 = bearFootCycle(u + 0.75, 36, 14.5, 0.72); // near front

      const bob = sin(u * PI * 4) * 2.2;
      const rollPitch = sin(u * PI * 2) * 0.042;
      const blink = win(f, 60, 64, 67, 71);
      const bPhase = u * 2 * mix(1.0, 1.8, fatigue);
      const br = asymBreath(bPhase);

      const dust = [];
      for (const [ph, bx] of [[0.0, cx - 28], [0.25, cx + 46], [0.5, cx - 44], [0.75, cx + 34]]) {
        const du = ((u - ph - 0.70) % 1 + 1) % 1;
        if (du < 0.16) dust.push({ x: bx - du * 24, y: GROUND_Y, life: 1 - du / 0.16, size: 0.65 });
      }

      st = {
        ...baseState,
        crouch: max(uiCrouch, 0.12),
        bodyDrop: bob + 1.5,
        pitch: rollPitch,
        arch: uiArch + sin(u * PI * 4 + 0.6) * 0.15,
        breath: br * mix(0.65, 1.25, fatigue),
        breathPhase: bPhase,
        bellyLag: -bob * 0.38,
        headPitch: uiHeadPitch + 0.04 - rollPitch * 0.55 + sin(u * PI * 4) * 0.025,
        blink,
        steam: fatigue * 0.85,
        expression: fatigue >= 0.68 ? 'tired' : 'normal',
        feet: [
          { x: cx - 28 + f0.dx, lift: f0.lift, toePitch: f0.toePitch },
          { x: cx + 48 + f1.dx, lift: f1.lift, toePitch: f1.toePitch },
          { x: cx - 44 + f2.dx, lift: f2.lift, toePitch: f2.toePitch },
          { x: cx + 34 + f3.dx, lift: f3.lift, toePitch: f3.toePitch },
        ],
        dust,
      };
      break;
    }

    // -----------------------------------------------------------------------
    // 04: 48KM/H COMPACT JUNGLE CHARGE (72F, travel 240, locked fierce!)
    // -----------------------------------------------------------------------
    case 'sunbear_charge': {
      const u = (f % 72) / 72;
      const f0 = gallopFootCycle(u + 0.00, 56, 20, 0.42);
      const f2 = gallopFootCycle(u + 0.12, 56, 20, 0.42);
      const f1 = gallopFootCycle(u + 0.48, 58, 22, 0.42);
      const f3 = gallopFootCycle(u + 0.60, 58, 22, 0.42);

      const stretch = sin(u * PI * 2 - 0.5) * 0.16;
      const bounce = sin(u * PI * 2 + 0.4) * 4.8;
      const pitchWave = cos(u * PI * 2) * 0.11;
      const airLift = max(0, sin((u - 0.24) * PI * 2)) * 7.5;

      const dust = [];
      for (const [ph, bx] of [[0.06, cx - 36], [0.54, cx + 38]]) {
        const du = ((u - ph) % 1 + 1) % 1;
        if (du < 0.28) dust.push({ x: bx - du * 42, y: GROUND_Y, life: 1 - du / 0.28, size: 1.05 });
      }

      st = {
        ...baseState,
        crouch: max(uiCrouch, 0.34),
        spineStretch: stretch,
        airY: airLift,
        bodyDrop: bounce + 2.5,
        pitch: pitchWave + 0.05,
        arch: uiArch - stretch * 1.4,
        neckStretch: 4.5 + stretch * 12,
        headPitch: uiHeadPitch - pitchWave * 0.45 + 0.04,
        clawsOut: 1.0,
        echo: 0.42, // Max 1 lightweight GPU echo, crisp speed readability!
        nostrilFlare: 0.85,
        steam: clamp(0.45 + fatigue * 0.55, 0, 1),
        breathPhase: u * 4,
        expression: 'fierce', // Locked fierce expression (zero flickering!)
        feet: [
          { x: cx - 32 + f0.dx, lift: f0.lift, toePitch: f0.toePitch },
          { x: cx + 52 + f1.dx, lift: f1.lift, toePitch: f1.toePitch },
          { x: cx - 44 + f2.dx, lift: f2.lift, toePitch: f2.toePitch },
          { x: cx + 38 + f3.dx, lift: f3.lift, toePitch: f3.toePitch },
        ],
        dust,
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
        shiftX = coil * 4;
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
        shiftX = -settle * 4 - coil2 * 4;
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
    // 07: BIPEDAL 10CM SICKLE-CLAW OHTANI-GRADE 2-HIT COMBO (120F, hit F58!)
    // -----------------------------------------------------------------------
    case 'sickle_ohtani_combo': {
      const rise = smooth(ramp(f, 4, 22));
      const settle = smooth(ramp(f, 88, 112));
      const rVal = max(uiRear, clamp(rise * (1 - settle), 0, 1) * 0.78);

      // Torso windup & whip torque around F46 -> F58
      const hit1 = win(f, 18, 24, 30, 38);
      const wind2 = win(f, 36, 46, 48, 55);
      const whip2 = smooth(ramp(f, 47, 58)) * (1 - smooth(ramp(f, 70, 90)));

      const shiftX = -wind2 * 9 + whip2 * 15 + hit1 * 5;
      const pitchMod = -wind2 * 0.12 + whip2 * 0.18 + hit1 * 0.06;
      const pX = mix(cx - 35, cx - 10, rVal) + shiftX;
      const basePY = mix(GROUND_Y - 62, GROUND_Y - 60.5, rVal) + wind2 * 2.5 - whip2 * 1.5;
      const spineAng = mix(-0.04, -1.40, rVal) + pitchMod;
      const sLen = 70 * mix(1.0, 0.96, rVal);
      const shX = pX + cos(spineAng) * sLen;
      const shY = basePY + sin(spineAng) * sLen;

      // Far arm (Hit 1 slash F20..F34)
      let farPaw;
      if (f < 20) {
        farPaw = { x: shX + 18, y: shY + 24, ang: 0.25, spread: 1.08, weight: rVal };
      } else if (f < 36) {
        const u1 = clamp((f - 20) / 14, 0, 1);
        const ang1 = mix(-0.85, 0.95, smooth(u1));
        farPaw = { x: shX + 14 + cos(ang1) * 44, y: shY + 12 + sin(ang1) * 34, ang: ang1 + 0.35, spread: 1.28, weight: rVal };
      } else {
        farPaw = { x: shX + 20 - wind2 * 10, y: shY + 26 + whip2 * 8, ang: 0.35, spread: 1.05, weight: rVal };
      }

      // Near right arm (Hit 2 OHTANI-GRADE 200° sweeping mid-chest sickle-claw arc cleanly BELOW roaring jaw!)
      let nearPaw;
      if (f < 36) {
        nearPaw = { x: shX + 10, y: shY + 34, ang: 0.45, spread: 1.08, weight: rVal };
      } else if (f < 47) {
        // Natural athletic rear-low coil (elbow stays anatomical!)
        const tw = smooth((f - 36) / 10);
        nearPaw = {
          x: mix(shX + 10, shX - 28, tw),
          y: mix(shY + 34, shY + 26, tw),
          ang: mix(0.45, 2.15, tw),
          spread: 1.22,
          weight: 1,
        };
      } else if (f <= 68) {
        // Explosive 200° arc sweeping low -> forward-outward at shY + 8 (mid-chest strike zone, cleanly below roaring chin!)
        const ts = clamp((f - 47) / 18, 0, 1);
        const e = pow(ts, 0.72);
        const arcAng = mix(2.42, -0.34, e);
        const rx = 54, ry = 32;
        nearPaw = {
          x: shX + 8 + cos(arcAng) * rx,
          y: shY + 10 + sin(arcAng) * ry,
          ang: arcAng - 0.55,
          spread: 1.38,
          weight: 1,
        };
      } else {
        const trec = smooth((f - 68) / 22);
        nearPaw = {
          x: mix(shX + 58, shX + 16, trec),
          y: mix(shY + 2, shY + 34, trec),
          ang: mix(-0.85, 0.45, trec),
          spread: mix(1.30, 1.05, trec),
          weight: clamp(1 - settle, 0, 1),
        };
      }

      // Hit 1 sharp claw slash arc
      const clawSlash = (f >= 23 && f <= 35)
        ? { x: shX + 34, y: shY + 16, ang: 0.18, scale: 0.84, flip: false, life: 1 - (f - 23) / 12 }
        : null;

      // Hit 2 Ohtani-grade path-sampled 3-layer golden-ivory ribbon + apex impact flash at F58!
      let swipeTrail = null;
      if (f >= 48 && f <= 76) {
        const aIn = smooth(ramp(f, 48, 53));
        const aOut = 1 - smooth(ramp(f, 62, 74));
        const dt = f - 58;
        swipeTrail = {
          alpha: clamp(aIn * aOut * 0.96, 0, 0.96),
          legIdx: 3,
          length: 9.0,
          flash: dt >= 0 && dt <= 17
            ? { dt, aim: [shX + 58, shY + 10], strength: 0.90, tilt: -0.14, dir: 1 }
            : null,
        };
      }

      const chalkBursts = [];
      if (f >= 48 && f <= 78) chalkBursts.push({ x: pX - 10, y: GROUND_Y, age: f - 48, dir: -1, scale: 0.88 });
      if (f >= 57 && f <= 86) chalkBursts.push({ x: pX + 14, y: GROUND_Y, age: f - 57, dir: +1, scale: 1.05 });

      const shake = (f >= 58 && f <= 64)
        ? { x: (f % 2 === 0 ? 1 : -1) * (6 - (f - 58)), y: (f % 3 === 0 ? 1 : -1) * 3 }
        : null;

      st = {
        ...baseState,
        cx: cx + shiftX,
        rear: rVal,
        crouch: max(uiCrouch, win(f, 0, 6, 10, 16) * 0.28 + win(f, 104, 110, 114, 119) * 0.20),
        bodyDrop: wind2 * 2.5 - whip2 * 1.5,
        pitch: pitchMod,
        arch: uiArch + wind2 * 0.30 - whip2 * 0.22,
        headPitch: uiHeadPitch - 0.08 - whip2 * 0.08,
        wrinkleAmt: rVal * 0.95,
        clawsOut: 1.0,
        echo: (f >= 50 && f <= 62) ? 0.56 : 0,
        expression: (f >= 20 && f <= 74) ? 'roar' : 'fierce',
        paws: rVal > 0.02 ? [farPaw, nearPaw] : null,
        feet: [
          { x: pX + 12, lift: 0, toePitch: 0 },
          { x: cx + 48, lift: 0, toePitch: 0 },
          { x: pX - 10, lift: 0, toePitch: 0 },
          { x: cx + 34, lift: 0, toePitch: 0 },
        ],
        clawSlash,
        swipeTrail,
        chalkBursts: chalkBursts.length ? chalkBursts : null,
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

      const shiftX = -coil * 12 + lunge * 26 - clampPhase * 3;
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

      // ALL 4 plantigrade feet cleanly anchored on jungle ground (0 unintended floats!)
      const fx = cx + shiftX;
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
        feet: [
          { x: fx - 28, lift: 0, toePitch: 0 },
          { x: fx + 52, lift: 0, toePitch: 0 },
          { x: fx - 42, lift: 0, toePitch: 0 },
          { x: fx + 38, lift: 0, toePitch: 0 },
        ],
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
        feet: [
          { x: fx - 26, lift: 0, toePitch: 0 },
          { x: fx + 48, lift: 0, toePitch: 0 },
          { x: fx - 40, lift: 0, toePitch: 0 },
          { x: fx + 34, lift: 0, toePitch: 0 },
        ],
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
      const shake = (f >= 30 && f <= 44)
        ? { x: (f % 2 === 0 ? 1 : -1) * 2.5, y: (f % 3 === 0 ? -1 : 1) * 1.8 }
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

    default:
      break;
  }

  if (exprOverride) {
    st = { ...st, expression: exprOverride };
  }

  return buildSunBearRig(st);
}
