// Giant Eurasian / Korean Wild Boar (X Rank · 250 kg · 48 km/h · 12 cm Razor Tusks · 3 cm Cartilage Shield)
// CORE 10 + PHASE 2 (24) = 34 MOTIONS — Wired from Line 1 to `locomotion-physics.js` (Zero-Slip + C2 Smooth Weight!)

import { buildBoarRig, asymBreath, GROUND_Y, clamp, mix, smooth, ramp, win } from './boar-rig.js?v=20261221_092647_codex';
import { BOAR_PHASE2_SHEETS, sampleBoarPhase2 } from './boar-motion-p2.js?v=20261221_092647_codex';
import {
  pulsedWorldX,
  buildBeatWorldX,
  worldLockedCyclicFoot,
  worldLockedScheduledFoot,
  pinInPlaceFeet,
  evaluateQuadImpact,
} from './locomotion-physics.js?v=20261221_092647_codex';

const { sin, cos, PI, abs, max, min, pow } = Math;
const TAU = PI * 2;

// C2-continuous biological muscle shock-absorption bell computed PER FOOT before max() (ZERO 1-frame jolt!)
const cushion = (imp) => (imp > 0.002 && imp < 0.999) ? pow(sin((1 - imp) * PI), 1.6) : 0;
const pairCushion = (feet, a, b) => max(cushion(feet[a]?.impact || 0), cushion(feet[b]?.impact || 0));

export const BOAR_REST_OFFSETS = [-35, 39, -48, 26];

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동 연동' },
  { id: 'normal', label: '경계 · 평상' },
  { id: 'fierce', label: '엄니 으르렁' },
  { id: 'roar',   label: '폭주 포효' },
  { id: 'bite',   label: '송곳니 물기' },
  { id: 'hurt',   label: '피격 고통' },
  { id: 'tired',  label: '지침 · 헐떡임' },
  { id: 'front',  label: '정면 응시' },
];

function blinkWindow(f, start, dur = 11) {
  if (f < start || f > start + dur) return 0;
  const u = (f - start) / dur;
  return u < 0.42 ? smooth(u / 0.42) : smooth(1 - (u - 0.42) / 0.58);
}

// World-locked ungulate gait solver (4-beat heavy mountain walk, brisk trot, 48km/h bulldozer gallop!)
export function solveBoarQuadGait(f, worldXFn, cx, cfg) {
  const {
    period,
    phases = [0.00, 0.25, 0.50, 0.75],
    stanceFrac = 0.60,
    liftH = 12,
    reachBias = 2,
    toeScale = 0.18,
    dir = 1,
    impactDur = 8.0,
    restOffsets = BOAR_REST_OFFSETS,
    dustScale = 1.0,
  } = cfg;

  const feet = restOffsets.map((off, i) => {
    const isFront = i === 1 || i === 3;
    return worldLockedCyclicFoot(f, worldXFn, {
      cx,
      restOffset: off,
      period,
      phaseOffset: phases[i],
      stanceFrac: isFront ? stanceFrac : clamp(stanceFrac + 0.02, 0.36, 0.78),
      liftH: isFront ? liftH : liftH * 0.90,
      reachBias: dir * (isFront ? reachBias : reachBias * 0.75),
      toeScale,
      dir,
      impactDur,
    });
  });

  const imp = evaluateQuadImpact(feet, GROUND_Y, dustScale);
  return { feet, ...imp };
}

export const SHEETS = [
  // =========================================================================
  // 01. KOREAN MOUNTAIN FOREST IDLE (180F, 표현)
  // =========================================================================
  {
    id: 'forest_idle',
    name: '산악 숲 경계 호흡 · 등강모 미세 긴장',
    group: '표현',
    n: 180,
    travel: 0,
    keys: [0, 44, 92, 134, 168],
    notes: ['불도저 쐐기 대기', '깊은 흉곽 들숨', '양안 동기화 눈깜빡임', '등강모 미세 긴장', '차가운 산악 콧김'],
    line: '높게 솟은 어깨 강모와 3cm 연골 방패, 12cm 면도날 하악 엄니와 갈라진 발굽이 지면에 뿌리내린 250kg 대왕 수컷 멧돼지 기본 대기.',
    use: '대치 오프닝 · 체급 비교 · 스탯 카드 기본 컷',
    sfx: { 124: 'snort' },
  },
  // =========================================================================
  // 02. TUSK-CLACKING ROAR & SNORT (116F, 표현 — ZERO SHIVER!)
  // =========================================================================
  {
    id: 'tusk_clack_roar',
    name: '엄니 딱딱 부딪힘 · 폭주 굉음 포효',
    group: '표현',
    n: 116,
    travel: 0,
    keys: [0, 22, 46, 78, 106],
    notes: ['어깨 압축·콧김', '엄니 딱딱!(Clack) 위협', '등강모 100% 기립 포효!', '음향 충격파 발산', '전투 경계 복귀'],
    line: '성난 대왕 멧돼지가 돌진 직전 상·하악 엄니를 딱딱 부딪쳐 날을 세운 뒤, 굵은 등강모를 끝까지 세우고 산을 울리는 저음 굉음을 토해냅니다.',
    use: '등장 인트로 · 돌진 전 위협 도발 · 승리 포효 컷',
    sfx: { 24: 'clack', 34: 'clack', 48: 'roar' },
  },
  // =========================================================================
  // 03. 250KG MOUNTAIN 4-BEAT HEAVY WALK (144F, 이동 — C2 SMOOTH!)
  // =========================================================================
  {
    id: 'mountain_walk',
    name: '250kg 산악 4박 중량 보행 (무문워크 C²)',
    group: '이동',
    n: 144,
    travel: 96,
    keys: [0, 36, 72, 108, 136],
    notes: ['우앞발굽 중량 접지', '어깨 3cm 방패 묵직함', '무문워크 0.00px 추진', '뒷발굽 단단한 딛기', '보행 루프 연결'],
    line: '발굽이 땅에 박힌 순간 월드 좌표를 완벽히 고정(0.00px 슬립)하고 C² 완충 곡선으로 250kg 중량감을 매끄럽게 전달하는 산악 보행.',
    use: '영역 순찰 · 대치 진입 · 숲속 접근 빌드업',
    sfx: { 18: 'step', 54: 'step', 90: 'step', 126: 'step' },
  },
  // =========================================================================
  // 04. 48KM/H BULLDOZER CHARGE GALLOP (72F, 이동 — C2 SMOOTH & ECHO=0!)
  // =========================================================================
  {
    id: 'bulldozer_charge',
    name: '시속 48km/h 저중심 불도저 폭주 질주',
    group: '이동',
    n: 72,
    travel: 192,
    keys: [0, 14, 28, 44, 60],
    notes: ['머리 낮춘 쐐기 수축', '뒷발굽 쿵! 대지 박차기', '꼬리 안테나 수직 기립!', '앞발굽 쿵! 중량 착지', '폭주 추진 루프'],
    line: '시속 48km/h로 머리를 낮추고 꼬리를 수직으로 치켜세운 채 1.5톤 운동에너지로 밀고 나가는 불도저 질주. 무잔상·C² 완충으로 깔끔한 1배속 동작.',
    use: '추격전 · 인간/맹수 정면 쇄도 롱폼 하이라이트',
    sfx: { 4: 'stomp', 22: 'stomp', 40: 'stomp', 58: 'stomp' },
  },
  // =========================================================================
  // 05. 180° 2.5D CYLINDRICAL SNAP TURN (78F, 이동 — ECHO=0!)
  // =========================================================================
  {
    id: 'snap_turn',
    name: '180° 2.5D 원통 급선회 (정면 엄니 응시)',
    group: '이동',
    n: 78,
    travel: 0,
    keys: [0, 16, 28, 46, 64],
    notes: ['0° 우측 경계', '2.5D 원통 회전 개시', '90° 정면 쌍엄니 응시!', '180° 좌측 대치 고정', '0° 채찍 복귀'],
    line: '잔상 0(echo=0) 33각도 2.5D 원통 급선회. 정면(90°) 관통 순간 좌우 대칭 12cm 쌍엄니와 솟구친 등강모의 압도적 위압감이 드러납니다.',
    use: '측면 회피한 상대 재조준 · 3D 입체 쇼케이스 킬러 컷',
    sfx: { 14: 'whoosh', 36: 'stomp', 54: 'whoosh', 70: 'stomp' },
  },
  // =========================================================================
  // 06. 12CM RAZOR TUSK FEMORAL UPPERCUT (96F, 공격 — OHTANI RIBBON!)
  // =========================================================================
  {
    id: 'tusk_uppercut',
    name: '12cm 면도날 하악 엄니 대퇴부 치받기',
    group: '공격',
    n: 96,
    hit: 38,
    travel: 0,
    keys: [0, 22, 38, 56, 86],
    notes: ['초저자세 주둥이 강하', '앞발굽 고정 압축!', 'F38 엄니 수직 폭발 치받기!', '오타니 실궤적 섬광 궤적', '경계 자세 복귀'],
    line: '실제 멧돼지가 성인 남성의 대퇴동맥을 노리는 치명 필살기. 주둥이를 지면 가까이 내렸다가 F38에 굵은 목근육으로 폭발 치받아 올립니다.',
    use: '인간 vs 멧돼지 필살기 · 대퇴부 치명타 피니시 컷',
    sfx: { 22: 'snort', 38: 'gore', 40: 'whoosh' },
  },
  // =========================================================================
  // 07. 250KG FULL-SPEED BATTERING RAM (96F, 공격 — BULLET IMPACT + ECHO!)
  // =========================================================================
  {
    id: 'battering_ram',
    name: '250kg 단거리 총알 몸통박치기 (피융팡!)',
    group: '공격',
    n: 96,
    hit: 34,
    travel: 156,
    keys: [0, 20, 28, 34, 68],
    notes: ['4발굽 레일건 압축 장전', '10F 총알 발사! 5중 잔상 피융!', '초음속 충격원뿔 돌파!', 'F34 1.5톤 팡!!!! 히트스톱 격돌!', '발굽 제동·포효 정착'],
    line: '옹졸한 달리기 없이 4발굽을 압축했다가 마카체프 태클처럼 단 10프레임 만에 총알처럼 피융! 발사돼 5중 잔상과 함께 1.5톤 어깨 방패로 팡!!!! 격돌합니다.',
    use: '정면 대충돌 하이라이트 · 쇼츠 0.5초 충격 훅',
    sfx: { 16: 'snort', 24: 'whoosh', 34: 'ram', 35: 'roar', 52: 'stomp' },
  },
  // =========================================================================
  // 08. ADVANCING TRIPLE GORE COMBO (132F, 공격 — 무문워크 3연속 돌진!)
  // =========================================================================
  {
    id: 'triple_gore_combo',
    name: '전진 3연속 돌진 엄니 난타 콤보',
    group: '공격',
    n: 132,
    hit: 96,
    travel: 118,
    keys: [0, 28, 62, 96, 122],
    notes: ['1보 쿵! 하단 찌르기!', '2보 쿵! 중단 횡치기!', '3보 쿵! 상단 치받기 KO!', '3박자 무문워크 전진', '폭주 종료 경계'],
    line: '3박자 펄스 추진과 월드 고정 교대 발굽 스텝으로 "쿵! 베기! · 쿵! 베기! · 쿵! 치받기!" 앞으로 밀고 들어가며 3연속 엄니 난타를 퍼붓습니다.',
    use: '정면 돌파 하이라이트 · 방어선 붕괴 킬러 컷',
    sfx: { 24: 'stomp', 28: 'gore', 58: 'stomp', 62: 'gore', 92: 'stomp', 96: 'gore' },
  },
  // =========================================================================
  // 09. GROUND PAW SCRAPE & SNORT THREAT (110F, 표현)
  // =========================================================================
  {
    id: 'ground_paw_snort',
    name: '앞발굽 땅 긁기 · 콧바람 돌진 예고',
    group: '표현',
    n: 110,
    travel: 0,
    keys: [0, 24, 52, 78, 102],
    notes: ['전방 응시 저자세', '앞발굽 1차 땅 파헤침!', '흙먼지·콧김 동시 분사!', '앞발굽 2차 강한 긁기', '돌진 직전 잠금'],
    line: '돌진 직전 오른 앞발굽으로 산길을 거칠게 긁어 흙덩이를 뒤로 차올리며 차가운 콧김을 뿜어내는 대왕 멧돼지의 시그니처 예고 의식.',
    use: '전투 개시 긴장 빌드업 · 대치 1초 전 컷',
    sfx: { 28: 'scrape', 56: 'snort', 76: 'scrape' },
  },
  // =========================================================================
  // 10. 3CM CARTILAGE SHIELD TANK BLOCK (84F, 반응)
  // =========================================================================
  {
    id: 'shield_tank_block',
    name: '3cm 어깨 연골 방패 강타 버티기',
    group: '반응',
    n: 84,
    travel: 0,
    keys: [0, 18, 36, 58, 76],
    notes: ['어깨 방패 측면 정렬', '강타 직격(3cm 연골 흡수!)', '발굽 0px 밀림 무반동', '등강모 치솟으며 반격 응시', '경계 복귀'],
    line: '호랑이 발톱과 창날도 빗겨내는 수컷 멧돼지 특유의 3cm 피하 연골 어깨 방패로 정면 타격을 튕겨내고 흔들림 없이 반격 태세를 잡습니다.',
    use: '어깨 방패 스펙 해설 · 맷집 과시 역전 컷',
    sfx: { 20: 'ram', 46: 'snort' },
  },
  ...BOAR_PHASE2_SHEETS,
];

export function sampleBoarPose(sheet, f, opts = {}) {
  const id = typeof sheet === 'string' ? sheet : sheet.id;
  const n = (typeof sheet === 'object' && sheet.n) ? sheet.n : 120;
  const fat = clamp(opts.fatigue || 0, 0, 1);
  const dmg = opts.damage || null;
  const expOverride = (opts.expr && opts.expr !== 'auto') ? opts.expr : ((opts.expression && opts.expression !== 'auto') ? opts.expression : null);

  const finalize = (st) => {
    const out = {
      ...st,
      f,
      fatigue: max(fat, st.fatigue || 0),
      damage: dmg,
      crouch: clamp((st.crouch || 0) + (opts.crouch || 0), 0, 1),
      rear: clamp((st.rear || 0) + (opts.rear || 0), 0, 1),
      maneFlare: clamp((st.maneFlare ?? 0.35) + (opts.maneFlareOffset || 0), 0, 1),
      headPitch: (st.headPitch || 0) + ((opts.headPitchDeg || 0) * PI) / 180,
      arch: (st.arch || 0) + (opts.archOffset || 0),
    };
    if (expOverride) {
      out.expression = expOverride;
    } else if (out.fatigue >= 0.65 && (out.expression === 'normal' || !out.expression)) {
      out.expression = 'tired';
    }
    if (out.fatigue > 0.05) {
      out.steam = max(out.steam || 0, out.fatigue * 0.78);
      if (out.fatigue >= 0.72) out.sigh = max(out.sigh || 0, (out.fatigue - 0.65) * 1.4);
    }
    return buildBoarRig(out);
  };

  // Delegate Phase 2 (24 motions)
  const p2 = sampleBoarPhase2(id, f, n, fat);
  if (p2) return finalize(p2);

  const cx0 = 228;
  const feetRest = pinInPlaceFeet(cx0, BOAR_REST_OFFSETS);

  // =========================================================================
  // 01. forest_idle (180F)
  // =========================================================================
  if (id === 'forest_idle') {
    const bCycle = mix(104, 52, fat);
    const bPhase = (f % bCycle) / bCycle;
    const br = asymBreath(bPhase);
    const brLag = asymBreath((f - 10 + bCycle) % bCycle / bCycle);
    const bl = max(blinkWindow(f, 52, 11), blinkWindow(f, 138, 10));
    const exhale = clamp(-br, 0, 1);
    const tense = win(f, 96, 112, 136, 154);

    return finalize({
      cx: cx0,
      breath: br * (1 + fat * 0.45),
      bellyLag: brLag * (1 + fat * 0.35),
      bodyDrop: br * 0.65 + fat * 2.4,
      pitch: br * 0.010 + tense * -0.025 + fat * 0.02,
      arch: br * 0.08 + tense * 0.14,
      neckPitch: sin(f * TAU / 180) * 0.025 - tense * 0.05 + fat * 0.08,
      headPitch: sin((f - 8) * TAU / 180) * 0.032 - tense * 0.04 + fat * 0.07,
      maneFlare: 0.36 + tense * 0.34 + br * 0.04,
      tailWave: f * 0.052,
      tailLift: 0.08 + tense * 0.22,
      tailTension: 0.32 + tense * 0.35,
      blink: bl,
      earTwitch: win(f, 82, 87, 92, 97) * 0.85,
      expression: tense > 0.55 ? 'fierce' : 'normal',
      feet: feetRest,
      steam: exhale * (0.28 + fat * 0.55) + win(f, 120, 126, 138, 146) * 0.52,
      breathPhase: bPhase,
    });
  }

  // =========================================================================
  // 02. tusk_clack_roar (116F — ZERO SHIVER! Authentic jaw-clack + heavy bellow!)
  // =========================================================================
  if (id === 'tusk_clack_roar') {
    const coil = win(f, 4, 20, 38, 48);
    const clack1 = win(f, 22, 25, 27, 30);
    const clack2 = win(f, 32, 35, 37, 40);
    const roarP = win(f, 44, 54, 84, 100);
    const roarRise = ramp(f, 44, 56) * (1 - ramp(f, 84, 102));

    let expr = 'normal';
    if (roarP > 0.38) expr = 'roar';
    else if (coil > 0.25 || clack1 > 0.2 || clack2 > 0.2 || roarRise > 0.15) expr = 'fierce';

    const waveLife = f >= 48 && f <= 86 ? sin(((f - 48) / 38) * PI) : 0;
    const dust = [];
    if (f >= 44 && f <= 56) dust.push({ x: cx0 + 28, y: GROUND_Y, life: 1 - (f - 44) / 12, size: 0.95 });

    return finalize({
      cx: cx0 - coil * 3.5 + roarP * 5.0,
      crouch: coil * 0.38 - roarP * 0.10,
      bodyDrop: coil * 4.5 - roarP * 2.5,
      pitch: coil * 0.08 - roarP * 0.11,
      arch: coil * 0.30 - roarP * 0.14,
      breath: coil * 0.9 + roarP * 1.4,
      bellyLag: roarP * 0.8,
      neckPitch: coil * 0.10 - roarP * 0.22 - (clack1 + clack2) * 0.05,
      neckStretch: roarP * 1.2,
      headPitch: coil * 0.12 - roarP * 0.24 - (clack1 + clack2) * 0.08,
      maneFlare: 0.42 + coil * 0.35 + roarP * 0.58,
      tailWave: f * 0.085,
      tailLift: 0.22 + roarP * 0.68,
      tailTension: 0.45 + roarP * 0.50,
      expression: expr,
      feet: pinInPlaceFeet(cx0, BOAR_REST_OFFSETS),
      steam: coil * 0.68 + (clack1 + clack2) * 0.45 + roarP * 0.42,
      roarWave: waveLife > 0.05 ? { life: waveLife, scale: 1.05 } : null,
      dust,
      shake: null, // INVARIANT #19: ZERO high-frequency shiver during roar!
    });
  }

  // =========================================================================
  // 03. mountain_walk (144F, travel=96 — 100% Zero-Slip C2 Smooth Walk!)
  // =========================================================================
  if (id === 'mountain_walk') {
    const period = 72;
    const distPerCycle = 48;
    const worldXFn = (t) => pulsedWorldX(t, period, distPerCycle, 0.12, 0.22, 2);
    const gait = solveBoarQuadGait(f, worldXFn, cx0, {
      period,
      phases: [0.00, 0.25, 0.50, 0.75],
      stanceFrac: 0.65,
      liftH: 10.5,
      reachBias: 1.8,
      toeScale: 0.16,
      impactDur: 10,
      dustScale: 0.58,
    });
    const scrollX = worldXFn(f);
    const cyc = (f / period) * TAU;
    const fCush = pairCushion(gait.feet, 1, 3);
    const hCush = pairCushion(gait.feet, 0, 2);
    const bodyDrop = sin(cyc * 2 - 0.55) * 1.15 + fCush * 0.95 + hCush * 0.75;
    const bodyPitch = sin(cyc * 2 - 0.10) * 0.015 + (fCush - hCush) * 0.014;

    return finalize({
      cx: cx0,
      scrollX,
      bodyDrop,
      pitch: bodyPitch,
      arch: sin(cyc * 2) * 0.06,
      breath: asymBreath((f % 96) / 96) * 0.72,
      bellyLag: sin(cyc * 2 - 1.2) * 0.75,
      // Bulldozer head gimbal stabilization: counteracts shoulder bob smoothly!
      neckPitch: -bodyPitch * 0.50 + sin(cyc * 2 - 1.1) * 0.016,
      headPitch: -bodyPitch * 0.35 + sin(cyc * 2 - 1.6) * 0.018,
      headOffsetY: -bodyDrop * 0.34,
      maneFlare: 0.38,
      tailWave: f * 0.095,
      tailLift: 0.14 + sin(cyc) * 0.06,
      blink: blinkWindow(f, 84, 11),
      expression: 'normal',
      feet: gait.feet,
      dust: gait.dust,
      steam: 0.24 + fat * 0.45,
    });
  }

  // =========================================================================
  // 04. bulldozer_charge (72F, travel=216 — 48 km/h Fluid C2 Gallop, ECHO=0!)
  // =========================================================================
  if (id === 'bulldozer_charge') {
    const period = 36;
    const distPerCycle = 96;
    const worldXFn = (t) => pulsedWorldX(t, period, distPerCycle, 0.20, 0.12, 1);
    const gait = solveBoarQuadGait(f, worldXFn, cx0, {
      period,
      phases: [0.00, 0.46, 0.13, 0.60],
      stanceFrac: 0.48,
      liftH: 12.2,
      reachBias: 4.8,
      toeScale: 0.22,
      impactDur: 10,
      dustScale: 1.22,
    });
    const scrollX = worldXFn(f);
    const cyc = (f / period) * TAU;
    const stretch = sin(cyc - 0.85);
    const fCush = pairCushion(gait.feet, 1, 3);
    const hCush = pairCushion(gait.feet, 0, 2);
    const airArc = max(0, sin(cyc - 1.28)) * 2.2;
    const bodyDrop = fCush * 2.2 + hCush * 1.6;
    const bodyPitch = -stretch * 0.046 + (fCush - hCush) * 0.032 + 0.04; // low charging wedge pitch!

    return finalize({
      cx: cx0,
      scrollX,
      crouch: 0.18,
      spineStretch: stretch * 5.2,
      airY: airArc,
      bodyDrop,
      pitch: bodyPitch,
      arch: -stretch * 0.22,
      breath: sin(cyc) * 0.8,
      bellyLag: sin(cyc - 0.9) * 1.1,
      // Bulldozer head tucked low & rock-steady aimed straight ahead!
      neckPitch: -bodyPitch * 0.48 + 0.08,
      neckStretch: 0.6 + max(0, stretch) * 0.9,
      headPitch: -bodyPitch * 0.35 + 0.05,
      headOffsetY: -bodyDrop * 0.30 + airArc * 0.22,
      maneFlare: 0.86,
      tailWave: f * 0.22,
      tailLift: 0.92, // Signature wild boar vertical antenna tail when charging!
      tailTension: 0.92,
      expression: 'fierce',
      feet: gait.feet,
      dust: gait.dust,
      steam: 0.58 + fat * 0.35,
      echo: 0, // INVARIANT #19: ZERO 8-leg ghosting on normal gallop!
    });
  }

  // =========================================================================
  // 05. snap_turn (78F — 180° 2.5D Cylindrical Turnaround, ECHO=0!)
  // =========================================================================
  if (id === 'snap_turn') {
    let yaw = 0, yawVel = 0, crouch = 0.06, bodyDrop = 0;
    const dust = [];
    if (f < 10) {
      const u = smooth(f / 10);
      crouch = mix(0.06, 0.34, u);
      bodyDrop = u * 3.5;
    } else if (f < 36) {
      const u = (f - 10) / 26;
      const e = smooth(u);
      yaw = e * PI;
      yawVel = (6 * u * (1 - u)) * PI / 26;
      crouch = mix(0.34, 0.14, e);
      bodyDrop = sin(e * PI) * 2.5;
      if (f >= 30 && f <= 36) dust.push({ x: cx0 - 24, y: GROUND_Y, life: 1 - (f - 30) / 6, size: 1.15 });
    } else if (f < 52) {
      yaw = PI;
      const settle = expDecay(f - 36, 7);
      crouch = 0.14 + settle * 0.16;
      bodyDrop = settle * 2.8;
    } else if (f < 72) {
      const u = (f - 52) / 20;
      const e = smooth(u);
      yaw = PI * (1 - e);
      yawVel = -(6 * u * (1 - u)) * PI / 20;
      crouch = mix(0.24, 0.08, e);
      if (f >= 66 && f <= 72) dust.push({ x: cx0 + 26, y: GROUND_Y, life: 1 - (f - 66) / 6, size: 1.1 });
    } else {
      yaw = 0;
      crouch = mix(0.08, 0.04, smooth((f - 72) / 6));
    }

    const turnAmt = sin(yaw);
    const feet = [
      { dxLocal: -turnAmt * 6, dzLocal: 0, lift: turnAmt > 0.35 ? sin(turnAmt * PI) * 8 : 0 },
      { dxLocal:  turnAmt * 8, dzLocal: 0, lift: turnAmt > 0.25 ? sin(turnAmt * PI) * 11 : 0 },
      { dxLocal:  turnAmt * 5, dzLocal: 0, lift: 0 },
      { dxLocal: -turnAmt * 6, dzLocal: 0, lift: turnAmt > 0.55 ? (turnAmt - 0.55) * 14 : 0 },
    ];

    // Keep entire boar visually dead-center on stage when facing left (yaw -> PI)!
    const turnCenterX = cx0 + (1 - cos(yaw)) * 12;

    return finalize({
      cx: turnCenterX,
      yaw,
      yawVel,
      crouch,
      bodyDrop,
      maneFlare: 0.74 + turnAmt * 0.26,
      tailWave: f * 0.14,
      tailLift: 0.12 + turnAmt * 0.22,
      expression: 'fierce',
      feet,
      dust,
      steam: 0.38 + turnAmt * 0.35,
      echo: 0, // INVARIANT #13: ZERO echo on 2.5D snap turn!
    });
  }

  // =========================================================================
  // 06. tusk_uppercut (96F, hit=38 — 12cm Razor Tusk Femoral Gore + Ohtani Ribbon!)
  // =========================================================================
  if (id === 'tusk_uppercut') {
    const dip = win(f, 4, 24, 30, 36);
    const snapUp = win(f, 31, 38, 48, 66);
    const lunge = sin(clamp((f - 24) / 36, 0, 1) * PI);
    const worldXFn = buildBeatWorldX([{ f0: 24, f1: 40, dist: 16, power: 1.5 }, { f0: 54, f1: 82, dist: -16, power: 0.9 }]);
    const wx = worldXFn(f);
    const cx = cx0 + wx;

    const frontStep = worldLockedScheduledFoot(f, worldXFn, cx, [
      { liftF: 24, landF: 36, pinF: 36, bias: 6, liftH: 10 },
      { liftF: 58, landF: 74, pinF: 78, bias: 0, liftH: 8 },
    ], BOAR_REST_OFFSETS[3], { liftH: 10 });
    const farFront = worldLockedScheduledFoot(f, worldXFn, cx, [
      { liftF: 26, landF: 38, pinF: 38, bias: 5, liftH: 9 },
      { liftF: 62, landF: 78, pinF: 82, bias: 0, liftH: 8 },
    ], BOAR_REST_OFFSETS[1], { liftH: 9 });
    const farHind = worldLockedScheduledFoot(f, worldXFn, cx, [], BOAR_REST_OFFSETS[0]);
    const nearHind = worldLockedScheduledFoot(f, worldXFn, cx, [], BOAR_REST_OFFSETS[2]);
    const feet = [farHind, farFront, nearHind, frontStep];

    const goreLife = f >= 36 && f <= 48 ? 1 - (f - 36) / 12 : 0;
    const trailLife = f >= 31 && f <= 50 ? sin(((f - 31) / 19) * PI) : 0;

    return finalize({
      cx,
      crouch: dip * 0.45 - snapUp * 0.14,
      bodyDrop: dip * 7.5 - snapUp * 5.0,
      pitch: dip * 0.20 - snapUp * 0.16,
      arch: dip * 0.30 - snapUp * 0.24,
      neckPitch: dip * 0.36 - snapUp * 0.44,
      neckStretch: snapUp * 1.5,
      headPitch: dip * 0.42 - snapUp * 0.56,
      headOffsetX: snapUp * 1.4,
      headOffsetY: dip * 5.0 - snapUp * 7.0,
      maneFlare: 0.65 + (dip + snapUp) * 0.35,
      tailWave: f * 0.14,
      tailLift: 0.35 + snapUp * 0.55,
      expression: f >= 35 && f <= 52 ? 'roar' : (f >= 20 && f < 35 ? 'bite' : 'fierce'),
      feet,
      biteSnap: goreLife * 0.65,
      swipeTrail: trailLife > 0.05 ? {
        mode: 'tusk', fStart: 30, fEnd: min(f, 44), life: trailLife, width: 21,
        flash: f >= 37 && f <= 53 ? { dt: f - 37, aim: [cx + 84, GROUND_Y - 82], strength: 1.05, tilt: -0.45 } : null,
      } : null,
      chalkBursts: f >= 36 && f <= 50 ? [{ x: cx + 32, y: GROUND_Y, life: 1 - (f - 36) / 14, r: 14, seed: 19 }] : null,
      stompWave: f >= 36 && f <= 48 ? { x: cx + 32, y: GROUND_Y, life: 1 - (f - 36) / 12, scale: 1.05 } : null,
      shake: f >= 37 && f <= 41 ? { x: (f % 2 ? 6 : -6), y: -4 } : null,
      steam: dip * 0.55,
    });
  }

  // =========================================================================
  // 07. battering_ram (96F, hit=34, travel=156 — MAKHACHEV 10F BULLET LAUNCH "피융팡!!!!" + 5x ECHO!)
  // ZERO choppy running steps! Coils tight -> explodes across 138px in 10F like a 250kg bullet -> 4F hitstop collision!
  // =========================================================================
  if (id === 'battering_ram') {
    const coilFn = (t) => smooth(clamp((t - 3) / 19)) * (1 - smooth(clamp((t - 23) / 2)));
    const scrollFn = buildBeatWorldX([
      { f0: 24, f1: 34, dist: 138, power: 0.56 }, // 10F PURE BULLET LAUNCH ("피융!!!!")
      { f0: 34, f1: 50, dist: 18,  power: 0.65 }, // heavy braced impact follow-through
    ]);
    const scrollX = scrollFn(f);
    const coil = coilFn(f);
    const outCx = cx0 - coil * 12;
    const worldXFn = (t) => scrollFn(t) - coilFn(t) * 12;

    // Single explosive missile leap (liftF=24 -> landF=34) + braced settle step -> ZERO cramped running & ZERO slip spike!
    const feet = [
      worldLockedScheduledFoot(f, worldXFn, outCx, [
        { liftF: 24, landF: 35, pinF: 35, liftH: 15 },
        { liftF: 39, landF: 49, pinF: 50, liftH: 9 },
      ], BOAR_REST_OFFSETS[0], { liftH: 15 }),
      worldLockedScheduledFoot(f, worldXFn, outCx, [
        { liftF: 24, landF: 34, pinF: 34, bias: 5, liftH: 17 },
        { liftF: 38, landF: 48, pinF: 50, bias: 2, liftH: 9 },
      ], BOAR_REST_OFFSETS[1], { liftH: 17 }),
      worldLockedScheduledFoot(f, worldXFn, outCx, [
        { liftF: 24, landF: 35, pinF: 35, liftH: 14 },
        { liftF: 40, landF: 50, pinF: 50, liftH: 9 },
      ], BOAR_REST_OFFSETS[2], { liftH: 14 }),
      worldLockedScheduledFoot(f, worldXFn, outCx, [
        { liftF: 24, landF: 34, pinF: 34, bias: 6, liftH: 18 },
        { liftF: 38, landF: 48, pinF: 50, bias: 2, liftH: 9 },
      ], BOAR_REST_OFFSETS[3], { liftH: 18 }),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.45);

    const launch = win(f, 23, 26, 33, 37);
    const impact = win(f, 33, 35, 42, 56);
    const dust = [...imp.dust];
    if (f >= 24 && f <= 36) dust.push({ x: outCx - 54, y: GROUND_Y, life: 1 - (f - 24) / 12, size: 1.85 });
    if (f >= 34 && f <= 54) dust.push({ x: outCx + 42, y: GROUND_Y, life: 1 - (f - 34) / 20, size: 1.75 });

    return finalize({
      cx: outCx,
      scrollX,
      crouch: coil * 0.56 + launch * 0.28 + impact * 0.24,
      spineStretch: launch * 9.0 - coil * 5.0,
      airY: f >= 24 && f <= 34 ? sin(((f - 24) / 10) * PI) * 7.5 : 0,
      bodyDrop: coil * 9.0 + launch * 2.5 + impact * 6.5 + pairCushion(feet, 1, 3) * 2.5,
      pitch: coil * 0.18 + launch * 0.12 - impact * 0.14,
      arch: coil * 0.36 - launch * 0.22 + impact * 0.26,
      neckPitch: coil * 0.22 + launch * 0.20 - impact * 0.28,
      neckStretch: launch * 1.4,
      headPitch: coil * 0.24 + launch * 0.22 - impact * 0.34,
      maneFlare: 0.72 + max(coil, launch, impact) * 0.28,
      tailWave: f * 0.30,
      tailLift: 0.25 + max(launch, impact) * 0.75,
      tailTension: 0.98,
      expression: f >= 34 && f <= 58 ? 'roar' : 'fierce',
      feet,
      dust,
      biteSnap: f >= 34 && f <= 42 ? (1 - (f - 34) / 8) * 0.75 : 0,
      hitFlash: f >= 34 && f <= 36 ? 0.80 : 0,
      apexFlash: f >= 34 && f <= 52 ? { dt: f - 34, aim: [outCx + 80, GROUND_Y - 56], strength: 1.28, tilt: -0.14 } : null,
      stompWave: f >= 34 && f <= 52 ? { x: outCx + 44, y: GROUND_Y, life: 1 - (f - 34) / 18, scale: 1.65 } : null,
      chalkBursts: f >= 24 && f <= 36
        ? [{ x: outCx - 50, y: GROUND_Y, life: 1 - (f - 24) / 12, r: 18, seed: 24, dir: -1 }]
        : (f >= 34 && f <= 52 ? [{ x: outCx + 46, y: GROUND_Y, life: 1 - (f - 34) / 18, r: 19, seed: 34, dir: 1 }] : null),
      steam: coil * 0.65 + win(f, 58, 66, 82, 92) * 0.55,
      echo: f >= 24 && f <= 36 ? clamp(win(f, 24, 26, 33, 36) * 1.0, 0, 1.0) : 0, // 5-layer streaked bullet afterimage!
      shake: f >= 34 && f <= 40 ? { x: (f % 2 ? 9 : -9) * (1 - (f - 34) / 7), y: (f % 2 ? 5 : -4) * (1 - (f - 34) / 7) } : null,
    });
  }

  // =========================================================================
  // 08. triple_gore_combo (132F, hit=96, travel=118 — 3-Beat Advancing Gore!)
  // =========================================================================
  if (id === 'triple_gore_combo') {
    const worldXFn = buildBeatWorldX([
      { f0: 14, f1: 30, dist: 36, power: 1.35 },
      { f0: 48, f1: 64, dist: 40, power: 1.35 },
      { f0: 82, f1: 98, dist: 42, power: 1.45 },
    ]);
    const scrollX = worldXFn(f);

    const feet = [
      worldLockedScheduledFoot(f, worldXFn, cx0, [
        { liftF: 18, landF: 30, pinF: 30 }, { liftF: 52, landF: 64, pinF: 64 }, { liftF: 86, landF: 98, pinF: 98 },
      ], BOAR_REST_OFFSETS[0], { liftH: 11 }),
      worldLockedScheduledFoot(f, worldXFn, cx0, [
        { liftF: 14, landF: 26, pinF: 28 }, { liftF: 48, landF: 60, pinF: 62 }, { liftF: 82, landF: 94, pinF: 96 },
      ], BOAR_REST_OFFSETS[1], { liftH: 13 }),
      worldLockedScheduledFoot(f, worldXFn, cx0, [
        { liftF: 22, landF: 34, pinF: 34 }, { liftF: 56, landF: 68, pinF: 68 }, { liftF: 90, landF: 102, pinF: 102 },
      ], BOAR_REST_OFFSETS[2], { liftH: 11 }),
      worldLockedScheduledFoot(f, worldXFn, cx0, [
        { liftF: 16, landF: 28, pinF: 30 }, { liftF: 50, landF: 62, pinF: 64 }, { liftF: 84, landF: 96, pinF: 98 },
      ], BOAR_REST_OFFSETS[3], { liftH: 14 }),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.25);

    const g1 = win(f, 22, 28, 34, 42);
    const g2 = win(f, 56, 62, 68, 76);
    const g3 = win(f, 90, 96, 104, 118);
    const dip1 = win(f, 12, 21, 24, 28);
    const dip2 = win(f, 46, 55, 58, 62);
    const dip3 = win(f, 80, 89, 92, 96);

    const hPitch = (dip1 + dip2 + dip3) * 0.34 - g1 * 0.36 - g2 * 0.20 - g3 * 0.52;
    const hYaw = g2 * 0.62; // Beat 2 sweeps horizontally across 3D head yaw!
    const snap = max(
      f >= 27 && f <= 35 ? 1 - (f - 27) / 8 : 0,
      f >= 61 && f <= 69 ? 1 - (f - 61) / 8 : 0,
      f >= 95 && f <= 107 ? 1 - (f - 95) / 12 : 0
    );

    let swipeTrail = null;
    if (f >= 22 && f <= 36) swipeTrail = {
      mode: 'tusk', fStart: 21, fEnd: min(f, 32), life: sin(((f - 22) / 14) * PI), width: 17,
      flash: f >= 27 && f <= 40 ? { dt: f - 27, aim: [cx0 + 74, GROUND_Y - 68], strength: 0.85, tilt: -0.35 } : null,
    };
    else if (f >= 56 && f <= 70) swipeTrail = {
      mode: 'sweep_h', u: clamp((f - 56) / 8, 0.14, 1), life: f <= 63 ? 1.0 : clamp(1 - (f - 63) / 7, 0, 1), sweepDir: 1, rx: 76, ry: 22, width: 20, ox: 22, oy: 14,
      flash: f >= 61 && f <= 74 ? { dt: f - 61, aim: [cx0 + 82, GROUND_Y - 56], strength: 0.92, tilt: 0.12 } : null,
    };
    else if (f >= 90 && f <= 108) swipeTrail = {
      mode: 'uppercut_boom', u: clamp((f - 90) / 7, 0.18, 1), life: f <= 98 ? 1.0 : clamp(1 - (f - 98) / 10, 0, 1), width: 25,
      flash: f >= 95 && f <= 112 ? { dt: f - 95, aim: [cx0 + 80, GROUND_Y - 102], strength: 1.25, tilt: -0.52 } : null,
    };

    return finalize({
      cx: cx0,
      scrollX,
      crouch: (dip1 + dip2 + dip3) * 0.30,
      bodyDrop: (dip1 + dip2 + dip3) * 4.5 + pairCushion(feet, 1, 3) * 2.5 - g3 * 4.0,
      pitch: (dip1 + dip2 + dip3) * 0.12 - (g1 * 0.08 + g3 * 0.16),
      neckPitch: hPitch * 0.72,
      headPitch: hPitch,
      headYaw: hYaw,
      maneFlare: 0.72 + (g1 + g2 + g3) * 0.28,
      tailWave: f * 0.20,
      tailLift: 0.55 + (g1 + g2 + g3) * 0.40,
      expression: g3 > 0.35 ? 'roar' : 'fierce',
      feet,
      dust: imp.dust,
      biteSnap: snap * 0.55,
      swipeTrail,
      stompWave: f >= 95 && f <= 107 ? { x: cx0 + 36, y: GROUND_Y, life: 1 - (f - 95) / 12, scale: 1.25 } : null,
      shake: f >= 95 && f <= 100 ? { x: (f % 2 ? 7 : -7), y: -4 } : null,
      steam: 0,
      echo: 0,
    });
  }

  // =========================================================================
  // 09. ground_paw_snort (110F — Hoof Scraping Dirt & Nostril Steam Warning!)
  // =========================================================================
  if (id === 'ground_paw_snort') {
    const low = win(f, 8, 22, 86, 102);
    const scrape1 = f >= 24 && f <= 46 ? (f - 24) / 22 : -1;
    const scrape2 = f >= 66 && f <= 88 ? (f - 66) / 22 : -1;
    const activeSc = scrape1 >= 0 ? scrape1 : scrape2;

    const feet = pinInPlaceFeet(cx0, BOAR_REST_OFFSETS);
    const dust = [];
    if (activeSc >= 0) {
      // Lift front hoof forward, dig into dirt, drag backward throwing loam clods!
      const lift = activeSc < 0.35 ? sin((activeSc / 0.35) * PI) * 14 : (activeSc > 0.75 ? sin(((activeSc - 0.75) / 0.25) * PI) * 8 : 0);
      const dx = activeSc < 0.35 ? mix(0, 14, smooth(activeSc / 0.35)) : (activeSc < 0.75 ? mix(14, -14, smooth((activeSc - 0.35) / 0.40)) : mix(-14, 0, smooth((activeSc - 0.75) / 0.25)));
      feet[3] = { x: cx0 + BOAR_REST_OFFSETS[3] + dx, lift, toePitch: activeSc < 0.75 ? 0.35 : -0.15, planted: lift < 1 };
      if (activeSc >= 0.38 && activeSc <= 0.85) {
        dust.push({ x: cx0 + BOAR_REST_OFFSETS[3] + dx - 6, y: GROUND_Y, life: 1 - (activeSc - 0.38) / 0.47, size: 1.15 });
      }
    }

    const snort = win(f, 46, 54, 62, 72);
    return finalize({
      cx: cx0,
      crouch: low * 0.28,
      bodyDrop: low * 4.2 + (activeSc >= 0.35 && activeSc <= 0.75 ? 1.8 : 0),
      pitch: low * 0.14,
      arch: low * 0.18,
      neckPitch: low * 0.24 - snort * 0.08,
      headPitch: low * 0.28 - snort * 0.10,
      maneFlare: 0.55 + low * 0.45,
      tailWave: f * 0.12,
      tailLift: 0.25 + low * 0.45,
      expression: low > 0.2 ? 'fierce' : 'normal',
      feet,
      dust,
      steam: 0.32 + snort * 0.68 + low * 0.32,
    });
  }

  // =========================================================================
  // 10. shield_tank_block (84F — 3cm Cartilage Shoulder Shield Absorbs Heavy Hit!)
  // =========================================================================
  if (id === 'shield_tank_block') {
    const brace = win(f, 4, 16, 62, 76);
    const hit = win(f, 19, 22, 28, 42);
    const counter = win(f, 42, 52, 68, 78);

    return finalize({
      cx: cx0 - hit * 4.5 + counter * 3.0,
      crouch: brace * 0.34 + hit * 0.14,
      bodyDrop: brace * 5.0 + hit * 4.0,
      pitch: brace * 0.06 - hit * 0.05 - counter * 0.08,
      arch: brace * 0.28 + hit * 0.22,
      neckPitch: brace * 0.10 + hit * 0.08 - counter * 0.16,
      headPitch: brace * 0.12 + hit * 0.10 - counter * 0.18,
      maneFlare: 0.60 + brace * 0.40,
      tailWave: f * 0.12,
      tailLift: 0.20 + counter * 0.55,
      expression: hit > 0.45 ? 'hurt' : (brace > 0.2 ? 'fierce' : 'normal'),
      feet: pinInPlaceFeet(cx0, BOAR_REST_OFFSETS),
      hitFlash: hit * 0.85,
      stompWave: f >= 20 && f <= 34 ? { x: cx0 + 18, y: GROUND_Y, life: 1 - (f - 20) / 14, scale: 0.95 } : null,
      dust: f >= 20 && f <= 32 ? [{ x: cx0 - 38, y: GROUND_Y, life: 1 - (f - 20) / 12, size: 1.05 }] : [],
      steam: 0.30 + counter * 0.60,
      shake: f >= 20 && f <= 24 ? { x: (f % 2 ? -4 : 4), y: 2 } : null,
    });
  }

  return finalize({ cx: cx0, feet: feetRest });
}

function expDecay(dt, tau) {
  return dt <= 0 ? 1 : Math.exp(-dt / tau);
}
