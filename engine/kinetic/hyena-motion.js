// African Spotted Hyena (S+ Rank · 72 kg Alpha Matriarch · 1,100 PSI Bone-Crushing Jaws)
// CORE 10 + PHASE 2 (24) = 34 MOTIONS — Wired from Line 1 to `locomotion-physics.js` (Zero-Slip + "쿵! 쿵! 쿵!" Cadence!)

import { buildHyenaRig, asymBreath, GROUND_Y, clamp, mix, smooth, ramp, win } from './hyena-rig.js?v=20261221_092647_codex';
import { HYENA_PHASE2_SHEETS, sampleHyenaPhase2 } from './hyena-motion-p2.js?v=20261221_092647_codex';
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

// C2-continuous biological muscle shock-absorption bell computed PER FOOT before max()
// (prevents second-paw touchdown from resetting first-paw compression -> ZERO 1-frame jolt!)
const cushion = (imp) => (imp > 0.002 && imp < 0.999) ? pow(sin((1 - imp) * PI), 1.6) : 0;
const pairCushion = (feet, a, b) => max(cushion(feet[a]?.impact || 0), cushion(feet[b]?.impact || 0));

export const HYENA_REST_OFFSETS = [-27, 43, -43, 32];

export const EXPRESSIONS = [
  { id: 'auto',   label: '자동 연동' },
  { id: 'normal', label: '경계 · 평상' },
  { id: 'fierce', label: '으르렁 · 폐쇄' },
  { id: 'roar',   label: '우프 · 광소' },
  { id: 'bite',   label: '1,100PSI 물기' },
  { id: 'hurt',   label: '피격 고통' },
  { id: 'tired',  label: '지침 · 헐떡임' },
  { id: 'front',  label: '정면 응시' },
];

function blinkWindow(f, start, dur = 11) {
  if (f < start || f > start + dur) return 0;
  const u = (f - start) / dur;
  return u < 0.42 ? smooth(u / 0.42) : smooth(1 - (u - 0.42) / 0.58);
}

// World-locked quadruped gait solver for Spotted Hyena (lope walk, 60km/h rotary gallop, stalk, limp)
export function solveHyenaQuadGait(f, worldXFn, cx, cfg) {
  const {
    period,
    phases = [0.00, 0.25, 0.50, 0.75],
    stanceFrac = 0.58,
    liftH = 14,
    reachBias = 2,
    toeScale = 0.20,
    dir = 1,
    impactDur = 8.0,
    restOffsets = HYENA_REST_OFFSETS,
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
      liftH: isFront ? liftH : liftH * 0.92,
      reachBias: dir * (isFront ? reachBias : reachBias * 0.7),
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
  // 01. BADLANDS DUSK IDLE (180F, 표현)
  // =========================================================================
  {
    id: 'badlands_idle',
    name: '황혼 사바나 경계 호흡 · 등갈기 미세 긴장',
    group: '표현',
    n: 180,
    travel: 0,
    keys: [0, 44, 92, 134, 168],
    notes: ['사선 등 포식 대기', '깊은 흉곽 들숨', '양안 동기화 눈깜빡임', '경계 시선 스캔', '무거운 황혼 날숨'],
    line: '높은 어깨와 낮게 떨어지는 사선 등 실루엣, 두꺼운 황소 목근육 호흡과 양안 동기화 눈깜빡임·지침도 연동 콧김을 갖춘 기본 대기.',
    use: '대치 오프닝 · 체급 비교 · 스탯 카드 기본 컷',
    sfx: { 122: 'snort' },
  },
  // =========================================================================
  // 02. ICONIC WHOOP & CACKLE ROAR (116F, 표현)
  // =========================================================================
  {
    id: 'whoop_cackle_roar',
    name: '하이에나 특유 우프(Whoop) · 광소 포효',
    group: '표현',
    n: 116,
    travel: 0,
    keys: [0, 26, 52, 82, 108],
    notes: ['어깨 압축 장전', '등갈기 100% 곤두섬!', '우프·광소 대구경 포효!', '음향 충격파 발산', '포식 경계 복귀'],
    line: '수 km 밖 무리를 집결시키는 점박이 하이에나 특유의 우프(Whoop)와 광소 포효. 목·등갈기가 바짝 솟아오르며 1,100 PSI 송곳니를 과시합니다.',
    use: '무리 소집 인트로 · 사자 도발 · 승리 세리머니 컷',
    sfx: { 30: 'whoop', 64: 'cackle' },
  },
  // =========================================================================
  // 03. ENDURANCE LOPE WALK (144F, 이동)
  // =========================================================================
  {
    id: 'hyena_lope_walk',
    name: '3시간 지구력 사선 등 로핑(Lope) 보행',
    group: '이동',
    n: 144,
    travel: 112,
    keys: [0, 36, 72, 108, 136],
    notes: ['앞다리 긴 보폭 딛기', '어깨-엉덩이 묵직한 리듬', '무문워크 0px 접지', '뒷다리 짧은 추진', '지구력 루프 연결'],
    line: '앞다리가 뒷다리보다 긴 하이에나 특유의 어깨 흔들림 로핑 보행. 월드 고정 접지로 발 미끄러짐 0.00px를 유지합니다.',
    use: '사냥감 추적 접근 · 장거리 추격 롱폼 빌드업',
    sfx: { 18: 'step', 54: 'step', 90: 'step', 126: 'step' },
  },
  // =========================================================================
  // 04. 60KM/H MARATHON PACK GALLOP (72F, 이동)
  // =========================================================================
  {
    id: 'hyena_60kmh_gallop',
    name: '시속 60km 사바나 추격 폭발 질주',
    group: '이동',
    n: 72,
    travel: 216,
    keys: [0, 14, 28, 46, 62],
    notes: ['로터리 수축 장전', '뒷발 쿵! 폭발 박차기', '수평 체공 신장', '앞발 쿵! 대지 착지', '꼬리 치켜든 추격'],
    line: '시속 60km로 누·얼룩말을 지칠 때까지 몰아붙이는 고속 로터리 질주. 24F×3주기 펄스 추진과 착지 흙먼지로 묵직한 쿵!쿵! 리듬을 살립니다.',
    use: '고속 추격전 · 사자/표범 협공 돌입 씬',
    sfx: { 2: 'stomp', 14: 'stomp', 26: 'stomp', 38: 'stomp', 50: 'stomp', 62: 'stomp' },
  },
  // =========================================================================
  // 05. 180° 2.5D CYLINDRICAL SNAP TURN (76F, 이동 — ECHO=0!)
  // =========================================================================
  {
    id: 'snap_turn',
    name: '180° 2.5D 원통 급선회 (정면 포식 응시)',
    group: '이동',
    n: 76,
    travel: 0,
    keys: [0, 16, 28, 44, 62],
    notes: ['0° 우측 경계', '2.5D 원통 회전 시동', '90° 정면 송곳니 응시!', '180° 좌측 대치 고정', '0° 채찍 복귀'],
    line: '잔상 0(echo=0) 60fps 렉 없는 33각도 2.5D 원통 급선회. 정면(90°) 관통 시 둥근 귀와 1,100 PSI 송곳니 압박이 선명하게 드러납니다.',
    use: '사자 배후 기습 대응 · 3D 입체 쇼케이스 킬러 컷',
    sfx: { 14: 'whoosh', 36: 'stomp', 54: 'whoosh', 70: 'stomp' },
  },
  // =========================================================================
  // 06. 1,100 PSI FEMUR-CRUSHING BITE & 3D DEATH-SHAKE (96F, 공격)
  // =========================================================================
  {
    id: 'bone_1100psi_crush',
    name: '1,100 PSI 대퇴골 분쇄 물기 · 3D 찢기',
    group: '공격',
    n: 96,
    hit: 36,
    travel: 0,
    keys: [0, 22, 36, 58, 86],
    notes: ['저자세 턱 개방 장전', '앞발 딛고 폭발 돌입!', 'F36 턱 100% 폐쇄 분쇄!', '굵은 목 3D 좌우 찢기', '경계 자세 복귀'],
    line: '사자·호랑이를 능가하는 1,100 PSI 치악력으로 F36 명중 순간 턱을 완전히 맞물려(fierce) 대퇴골을 분쇄하고 굵은 목으로 3D 좌우 찢기를 퍼붓습니다.',
    use: '결정타 필살기 · 늑대/표범/인간 1:1 피니시 컷',
    sfx: { 20: 'whoop', 36: 'chomp', 52: 'whoosh', 66: 'whoosh' },
  },
  // =========================================================================
  // 07. ADVANCING 3-STEP PACK BITE FLURRY (126F, 공격 — 3연속 돌진!)
  // =========================================================================
  {
    id: 'advancing_pack_flurry',
    name: '전진 3연속 돌진 뼈분쇄 물어뜯기 폭주',
    group: '공격',
    n: 126,
    hit: 62,
    travel: 108,
    keys: [0, 26, 60, 94, 118],
    notes: ['1보 쿵! 상단 콱!', '2보 쿵! 중단 뼈분쇄!', '3보 쿵! 하단 피니시!', '3박자 무문워크 전진', '폭주 종료 경계'],
    line: '3박자 펄스 추진과 월드 고정 교대 스텝으로 쿵! 콱! · 쿵! 콱! · 쿵! 콱! 앞으로 밀고 들어가며 3연속 폐쇄 치악력 물어뜯기를 꽂는 전진 폭주.',
    use: '정면 돌파 하이라이트 · 무리 난전 킬러 컷',
    sfx: { 24: 'stomp', 28: 'chomp', 58: 'stomp', 62: 'chomp', 92: 'stomp', 96: 'chomp' },
  },
  // =========================================================================
  // 08. HAMSTRING TENDON DARTING SNAP (88F, 공격)
  // =========================================================================
  {
    id: 'hamstring_low_snap',
    name: '초저자세 아킬레스건 기습 물어채기',
    group: '공격',
    n: 88,
    hit: 36,
    travel: 0,
    keys: [0, 20, 36, 56, 78],
    notes: ['지면 밀착 급강하', '아킬레스건 조준 쇄도', 'F36 초저자세 턱 폐쇄!', '후방 뜯어채기 회수', '경계 복귀'],
    line: '하이에나가 대형 초식동물과 사자의 뒷다리 아킬레스건을 노리는 실제 사냥 전술. 지면 가까이 낮춰 쇄도해 F36에 물어채고 빠르게 빠져나옵니다.',
    use: '대형 야수(버팔로·사자·코끼리) 다리 견제 킬러 컷',
    sfx: { 24: 'whoosh', 36: 'chomp', 52: 'step' },
  },
  // =========================================================================
  // 09. HIT STAGGER -> 3D BODY SHAKE & COUNTER WHOOP (116F, 반응)
  // =========================================================================
  {
    id: 'hit_3d_shake',
    name: '피격 경직 → 3D 전신 털어내기 · 반격 광소',
    group: '반응',
    n: 116,
    travel: 0,
    keys: [0, 18, 48, 82, 108],
    notes: ['강타 피격 경직', '굵은 목 버팀 웨이브', '33각도 3D 두상 털기!', '반격 우프·광소 포효', '전투 자세 회복'],
    line: '사자 앞발 강타를 버텨낸 뒤, 평면 진동 없이 33각도 3D 두상 회전과 점박이 몸통 롤링으로 충격을 털어내고 광소하며 반격 태세를 갖춥니다.',
    use: '맷집 과시 · 역전 반격 연출 컷',
    sfx: { 6: 'stomp', 38: 'whoosh', 56: 'whoosh', 80: 'whoop' },
  },
  // =========================================================================
  // 10. ALPHA MATRIARCH DOMINANCE DISPLAY (120F, 표현)
  // =========================================================================
  {
    id: 'matriarch_dominance',
    name: '우두머리 암컷 등갈기 · 이중 발구름 위압',
    group: '표현',
    n: 120,
    travel: 0,
    keys: [0, 28, 56, 86, 110],
    notes: ['우두머리 자세 정렬', '등갈기·꼬리 수직 기립!', '왼앞발 경고 쿵!', '오른앞발 이중 쿵!', '포식 위압 고정'],
    line: '모계 사회 최상위 우두머리 암컷의 위압 의식. 등갈기와 붓꼬리를 끝까지 세우고 양앞발을 번갈아 쿵·쿵 내려찍어 상대를 압박합니다.',
    use: '라운드 시작 기싸움 · 1대1 대치 컷',
    sfx: { 30: 'stomp', 58: 'stomp', 80: 'cackle' },
  },
  ...HYENA_PHASE2_SHEETS,
];

export function sampleHyenaPose(sheet, f, opts = {}) {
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
      maneFlare: clamp((st.maneFlare ?? 0.3) + (opts.maneFlareOffset || 0), 0, 1),
      headPitch: (st.headPitch || 0) + ((opts.headPitchDeg || 0) * PI) / 180,
      arch: (st.arch || 0) + (opts.archOffset || 0),
    };
    if (expOverride) out.expression = expOverride;
    if (out.fatigue > 0.12 && (out.steam === undefined || out.steam < out.fatigue * 0.65)) {
      out.steam = max(out.steam || 0, out.fatigue * 0.72);
    }
    return buildHyenaRig(out);
  };

  // Delegate Phase 2 sheets cleanly
  const p2 = sampleHyenaPhase2(id, f, n, fat, opts);
  if (p2) return finalize(p2);

  switch (id) {
    // -----------------------------------------------------------------------
    // 01. BADLANDS DUSK IDLE (180F)
    // -----------------------------------------------------------------------
    case 'badlands_idle': {
      const t = f / 180;
      const br = asymBreath(t * 2);
      const scan = win(f, 108, 126, 152, 170);
      const blink = max(blinkWindow(f, 68, 11), blinkWindow(f, 156, 10));
      const baseCx = 228;
      const cx = baseCx + sin(t * TAU) * 1.4;
      const feet = pinInPlaceFeet(baseCx, HYENA_REST_OFFSETS);
      return finalize({
        cx,
        feet,
        breath: br * (1 + fat * 0.45),
        bellyLag: asymBreath(t * 2 - 0.06),
        bodyDrop: br * (1.2 + fat * 1.0),
        pitch: br * 0.015 + fat * 0.04,
        neckPitch: -br * 0.03 - scan * 0.10 + fat * 0.10,
        headPitch: br * 0.02 - scan * 0.08 + fat * 0.08,
        maneFlare: 0.25 + scan * 0.35,
        tailWave: t * TAU * 2,
        tailLift: 0.08 + scan * 0.22 - fat * 0.12,
        earTwitch: sin(t * TAU * 3) * (scan > 0.2 ? 1.0 : 0.3),
        expression: fat >= 0.68 ? 'tired' : (scan > 0.35 ? 'fierce' : 'normal'),
        blink,
        steam: max(fat * 0.75, win(f, 116, 124, 134, 144) * 0.60),
        breathPhase: (t * 2) % 1,
      });
    }

    // -----------------------------------------------------------------------
    // 02. ICONIC WHOOP & CACKLE ROAR (116F)
    // -----------------------------------------------------------------------
    case 'whoop_cackle_roar': {
      const baseCx = 226;
      let cx = baseCx, crouch = 0, bodyDrop = 0, pitch = 0, neckPitch = 0, headPitch = 0;
      let maneFlare = 0.35, tailLift = 0.20, expr = 'fierce', roarWave = null, shake = null, sigh = 0;

      if (f < 28) {
        const u = smooth(f / 28);
        cx = mix(baseCx, baseCx - 4, u);
        crouch = u * 0.34;
        bodyDrop = u * 3.0;
        pitch = u * 0.08;
        neckPitch = u * 0.12;
        headPitch = u * 0.08;
        maneFlare = mix(0.35, 0.90, u);
        tailLift = mix(0.20, 0.65, u);
      } else if (f < 88) {
        // Rock-steady, deep lung-heaving Alpha Whoop Roar (ZERO 7.5Hz cackle buzz or 30Hz body shivering!)
        const u = (f - 28) / 60;
        const rise = smooth(clamp(u / 0.24, 0, 1));
        const fall = u > 0.78 ? smooth((u - 0.78) / 0.22) : 0;
        const k = rise * (1 - fall * 0.35);
        const lungHeave = sin((f - 28) * 0.11) * 0.014 * k; // Slow 1.1Hz majestic diaphragm swell!
        cx = mix(baseCx - 4, baseCx + 4, k);
        crouch = (1 - k) * 0.28;
        bodyDrop = -k * 1.8 + lungHeave * 18;
        pitch = mix(0.08, -0.13, k) + lungHeave;
        neckPitch = mix(0.12, -0.26, k) + lungHeave * 1.2;
        headPitch = mix(0.08, -0.22, k) + lungHeave * 1.1;
        maneFlare = 1.0;
        tailLift = 0.88;
        expr = f >= 32 && f <= 82 ? 'roar' : 'fierce';
        if (f >= 34 && f <= 80) {
          const cyc = ((f - 34) % 24) / 24;
          roarWave = { life: 1 - cyc, scale: 1.12 };
        }
        shake = null; // ZERO earthquake body shivering during roar!
      } else {
        const u = smooth((f - 88) / 28);
        cx = mix(baseCx + 4, baseCx, u);
        bodyDrop = mix(-1.8, 0, u);
        pitch = mix(-0.10, 0, u);
        neckPitch = mix(-0.18, 0, u);
        headPitch = mix(-0.15, 0, u);
        maneFlare = mix(1.0, 0.35, u);
        tailLift = mix(0.88, 0.20, u);
        sigh = win(f, 92, 98, 108, 115) * 0.65;
        expr = u > 0.65 ? 'normal' : 'fierce';
      }

      return finalize({
        cx,
        feet: pinInPlaceFeet(baseCx, HYENA_REST_OFFSETS),
        crouch, bodyDrop, pitch, neckPitch, headPitch, maneFlare, tailLift,
        tailWave: (f / 116) * TAU * 3,
        expression: expr, roarWave, shake, sigh,
        breath: sin((f / 116) * TAU * 2) * 0.8,
      });
    }

    // -----------------------------------------------------------------------
    // 03. ENDURANCE LOPE WALK (144F, travel=108 — SILKY ZERO-SLIP PREDATOR LOPE!)
    // Smooth double-harmonic suspension + predator head gimbal stabilization (ZERO rattle!)
    // -----------------------------------------------------------------------
    case 'hyena_lope_walk': {
      const baseCx = 228;
      const period = 72;
      const scrollFn = (t) => pulsedWorldX(t, period, 54, 0.11, 0.14, 2);
      const worldX = (t) => scrollFn(t);
      const g = solveHyenaQuadGait(f, worldX, baseCx, {
        period,
        phases: [0.00, 0.25, 0.50, 0.75],
        stanceFrac: 0.64,
        liftH: 11.5,
        reachBias: 1.5,
        toeScale: 0.18,
        impactDur: 13,
        dustScale: 0.55,
      });
      const cyc = (f % period) / period;
      // C2-continuous smooth carnivore weight transfer + biological muscle shock cushion (ZERO rattle!)
      const cF = pairCushion(g.feet, 1, 3);
      const cH = pairCushion(g.feet, 0, 2);
      const bob = sin(cyc * TAU * 2) * 1.25 + (cF * 0.85 + cH * 0.55);
      const pitch = sin(cyc * TAU * 2 + 0.55) * 0.022 + (cF - cH) * 0.012;
      return finalize({
        cx: baseCx,
        scrollX: scrollFn(f),
        feet: g.feet,
        dust: g.dust,
        bodyDrop: bob,
        bellyLag: sin((cyc - 0.06) * TAU * 2) * 0.80,
        pitch,
        arch: 0.04 + sin(cyc * TAU * 2) * 0.07,
        // Predator head gimbal stabilization (eyes glide dead-level on target!)
        neckPitch: -pitch * 0.74 + 0.02,
        headPitch: -pitch * 0.64,
        headOffsetY: -bob * 0.58,
        maneFlare: 0.30,
        tailWave: cyc * TAU * 2,
        tailLift: 0.14 + sin(cyc * TAU) * 0.07,
        expression: fat >= 0.7 ? 'tired' : 'normal',
        blink: blinkWindow(f, 82, 10),
        breath: sin(cyc * TAU * 2) * 0.55,
      });
    }

    // -----------------------------------------------------------------------
    // 04. 60KM/H MARATHON PACK GALLOP (72F, travel=216 — 2×36F FLUID ATHLETIC ROTARY GALLOP!)
    // C2-continuous parabolic aerial suspension + biological muscle cushion + head gimbal lock!
    // -----------------------------------------------------------------------
    case 'hyena_60kmh_gallop': {
      const baseCx = 226;
      const period = 36;
      const scrollFn = (t) => pulsedWorldX(t, period, 108, 0.24, 0.20, 1);
      const worldX = (t) => scrollFn(t);
      const g = solveHyenaQuadGait(f, worldX, baseCx, {
        period,
        phases: [0.00, 0.50, 0.10, 0.60],
        stanceFrac: 0.36,
        liftH: 17.0,
        reachBias: 4.5,
        toeScale: 0.24,
        impactDur: 12,
        dustScale: 1.15,
      });
      const cyc = (f % period) / period;
      const extWave = sin((cyc - 0.26) * TAU);
      const cF = pairCushion(g.feet, 1, 3);
      const cH = pairCushion(g.feet, 0, 2);
      // Smooth continuous aerial flight curve (ZERO 1-frame step jump!)
      const glideWin = (cyc >= 0.30 && cyc <= 0.54) ? pow(sin(((cyc - 0.30) / 0.24) * PI), 1.35) : 0;
      const airY = glideWin * 5.8;
      const bodyDrop = -max(0, extWave) * 2.0 + cF * 2.6 + cH * 1.8;
      const pitch = 0.05 + cos((cyc - 0.26) * TAU) * 0.070 + (cF - cH) * 0.026;
      return finalize({
        cx: baseCx,
        scrollX: scrollFn(f),
        feet: g.feet,
        dust: g.dust,
        crouch: 0.16 + max(0, -extWave) * 0.14,
        airY,
        bodyDrop,
        bellyLag: sin((cyc - 0.08) * TAU) * 1.2,
        spineStretch: clamp(extWave * 0.13 + 0.02, -0.09, 0.15),
        pitch,
        arch: -extWave * 0.26,
        // Predator head gimbal lock (eyes stay laser-focused on prey while body coils smoothly!)
        neckPitch: -pitch * 0.60 + 0.08,
        neckStretch: 4.2,
        headPitch: -pitch * 0.50 - 0.03,
        headOffsetY: -(bodyDrop - airY * 0.55) * 0.42,
        maneFlare: 0.88,
        tailWave: cyc * TAU * 2,
        tailLift: 0.72 + extWave * 0.11,
        expression: 'fierce',
        echo: 0, // ZERO multi-leg ghost stacking on gallop!
        shake: null,
        breath: sin(cyc * TAU) * 0.85,
      });
    }

    // -----------------------------------------------------------------------
    // 05. 180° 2.5D CYLINDRICAL SNAP TURN (76F — ECHO=0!)
    // -----------------------------------------------------------------------
    case 'snap_turn': {
      let yaw = 0, yawVel = 0, crouch = 0, bodyDrop = 0;
      let l0 = 0, l1 = 0, l2 = 0, l3 = 0, stompWave = null;
      if (f < 12) {
        const u = smooth(f / 12);
        crouch = u * 0.35; bodyDrop = u * 3.5;
        yaw = 0;
      } else if (f < 36) {
        const u = (f - 12) / 24;
        const s = smooth(u);
        yaw = s * PI;
        yawVel = sin(u * PI) * 0.28;
        crouch = (1 - sin(u * PI) * 0.4) * 0.30;
        bodyDrop = sin(u * PI) * 4.0;
        l0 = u < 0.5 ? sin(u * 2 * PI) * 11 : 0;
        l3 = u < 0.5 ? sin(u * 2 * PI) * 12 : 0;
        l1 = u >= 0.5 ? sin((u - 0.5) * 2 * PI) * 12 : 0;
        l2 = u >= 0.5 ? sin((u - 0.5) * 2 * PI) * 11 : 0;
      } else if (f < 48) {
        yaw = PI;
        const u = (f - 36) / 12;
        bodyDrop = (1 - u) * 5.0;
        if (f < 44) stompWave = { x: 228, y: GROUND_Y, life: 1 - (f - 36) / 8, scale: 0.78 };
      } else if (f < 70) {
        const u = (f - 48) / 22;
        const s = smooth(u);
        yaw = PI * (1 - s);
        yawVel = -sin(u * PI) * 0.28;
        bodyDrop = sin(u * PI) * 4.0;
        l1 = u < 0.5 ? sin(u * 2 * PI) * 12 : 0;
        l2 = u < 0.5 ? sin(u * 2 * PI) * 11 : 0;
        l0 = u >= 0.5 ? sin((u - 0.5) * 2 * PI) * 11 : 0;
        l3 = u >= 0.5 ? sin((u - 0.5) * 2 * PI) * 12 : 0;
      } else {
        yaw = 0;
        const u = (f - 70) / 6;
        bodyDrop = (1 - u) * 4.0;
        stompWave = { x: 228, y: GROUND_Y, life: 1 - u, scale: 0.72 };
      }
      return finalize({
        cx: 228,
        yaw, yawVel, crouch, bodyDrop,
        feet: [{ lift: l0 }, { lift: l1 }, { lift: l2 }, { lift: l3 }],
        maneFlare: 0.85, tailLift: 0.55,
        tailWave: (f / 76) * TAU * 2,
        expression: 'fierce',
        stompWave,
        echo: 0, // HARD INVARIANT #13: ZERO ECHO!
      });
    }

    // -----------------------------------------------------------------------
    // 06. 1,100 PSI FEMUR-CRUSHING BITE & 3D DEATH-SHAKE (96F, hit=36)
    // -----------------------------------------------------------------------
    case 'bone_1100psi_crush': {
      const baseCx = 216;
      const cxOf = (t) => {
        if (t < 22) return mix(baseCx, baseCx - 12, smooth(t / 22));
        if (t < 36) return mix(baseCx - 12, baseCx + 24, pow((t - 22) / 14, 1.5));
        if (t < 48) return baseCx + 24 + (1 - (t - 36) / 12) * 4;
        if (t < 78) return mix(baseCx + 24, baseCx + 6, smooth((t - 48) / 30));
        return mix(baseCx + 6, baseCx, smooth((t - 78) / 18));
      };
      const worldX = (t) => cxOf(t) - baseCx;
      const cx = cxOf(f);

      // Front paws take an explosive world-locked lunge stomp into F35/F36 impact; hind paws stay nailed to earth!
      const f0 = worldLockedScheduledFoot(f, worldX, cx, [], HYENA_REST_OFFSETS[0], { initPinF: 0 });
      const f2 = worldLockedScheduledFoot(f, worldX, cx, [], HYENA_REST_OFFSETS[2], { initPinF: 0 });
      const f1 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 21, landF: 35, pinF: 36, bias: 6, liftH: 17 },
        { liftF: 78, landF: 92, pinF: 94, bias: 0, liftH: 12 },
      ], HYENA_REST_OFFSETS[1], { initPinF: 0, impactDur: 10 });
      const f3 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 23, landF: 36, pinF: 36, bias: 6, liftH: 18 },
        { liftF: 80, landF: 94, pinF: 95, bias: 0, liftH: 12 },
      ], HYENA_REST_OFFSETS[3], { initPinF: 0, impactDur: 10 });
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.15);

      let crouch = 0, bodyDrop = 0, pitch = 0, neckPitch = 0, neckStretch = 0, headPitch = 0;
      let headYaw = 0, headYawVel = 0, expr = 'fierce', biteSnap = 0, echo = 0, shake = null, stompWave = null;

      if (f < 22) {
        const u = smooth(f / 22);
        crouch = u * 0.45; bodyDrop = u * 4; pitch = -u * 0.08; neckPitch = -u * 0.14; headPitch = -u * 0.16;
        expr = u > 0.3 ? 'roar' : 'fierce';
      } else if (f < 36) {
        const u = pow((f - 22) / 14, 1.4);
        crouch = mix(0.45, 0.25, u); pitch = mix(-0.08, 0.16, u);
        neckPitch = mix(-0.14, 0.14, u); neckStretch = u * 12; headPitch = mix(-0.16, 0.04, u);
        expr = 'bite'; // Wide-open lunging jaws right before impact!
        echo = 0;
      } else if (f < 48) {
        // F36 IMPACT! 1,100 PSI JAWS SLAMMED 100% CLENCHED SHUT (`fierce`!) + BONE SPLINTERS!
        const u = (f - 36) / 12;
        crouch = 0.28; bodyDrop = 3 + imp.frontImpact * 5.5;
        pitch = 0.16 + (1 - u) * 0.06; neckPitch = 0.14; neckStretch = 12 - u * 2;
        headPitch = 0.18 - u * 0.06;
        expr = 'fierce'; // HARD INVARIANT #8: 100% CLENCHED INTERLOCKING TEETH ON BITE IMPACT!
        biteSnap = clamp(1 - u * 1.1, 0, 1);
        shake = { x: (f % 2 ? 1 : -1) * (1 - u) * 5.0, y: (1 - u) * 3.8 };
        stompWave = { x: f3.x + 4, y: GROUND_Y, life: 1 - u, scale: 1.0 };
      } else if (f < 78) {
        // Violent bull-neck 3D death-shake rip while jaws stay CLENCHED SHUT!
        const u = (f - 48) / 30;
        const thrash = sin(u * PI * 3.0) * (1 - u * 0.25);
        crouch = 0.30; bodyDrop = 2 + abs(thrash) * 3.0;
        pitch = 0.10 + thrash * 0.08; neckPitch = 0.08 + thrash * 0.16;
        neckStretch = mix(10, 3, u); headPitch = 0.08 + thrash * 0.14;
        headYaw = clamp(abs(thrash) * 1.18, 0, 1.25);
        headYawVel = cos(u * PI * 3.0) * 0.4;
        expr = 'fierce';
        biteSnap = abs(thrash) > 0.72 ? (abs(thrash) - 0.72) * 2.2 : 0;
        shake = { x: thrash * 2.8, y: abs(thrash) * 1.8 };
      } else {
        const u = smooth((f - 78) / 18);
        crouch = mix(0.30, 0, u); pitch = mix(0.08, 0, u); neckPitch = mix(0.06, 0, u);
        neckStretch = mix(3, 0, u); headPitch = mix(0.06, 0, u);
        expr = u > 0.65 ? 'normal' : 'fierce';
      }

      return finalize({
        cx, feet, dust: imp.dust, crouch, bodyDrop, pitch, neckPitch, neckStretch, headPitch,
        headYaw, headYawVel, maneFlare: 0.95, tailLift: 0.80, tailWave: (f / 96) * TAU * 3,
        expression: expr, biteSnap, echo, shake, stompWave,
      });
    }

    // -----------------------------------------------------------------------
    // 07. ADVANCING 3-STEP PACK BITE FLURRY (126F, travel=108 — "쿵! 콱! ×3"!)
    // -----------------------------------------------------------------------
    case 'advancing_pack_flurry': {
      const baseCx = 212;
      const scrollFn = buildBeatWorldX([
        { f0: 6,  f1: 30, dist: 36, power: 1.55 },
        { f0: 40, f1: 64, dist: 36, power: 1.55 },
        { f0: 74, f1: 98, dist: 36, power: 1.65 },
      ]);
      const cxOf = (t) => {
        if (t < 36) return baseCx + sin((t / 36) * PI) * 9;
        if (t < 70) return baseCx + sin(((t - 36) / 34) * PI) * 10;
        if (t < 106) return baseCx + sin(((t - 70) / 36) * PI) * 11;
        return baseCx;
      };
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      // 4 world-locked paws stepping in heavy 3-beat rhythm (0.00px slip!)
      const f0 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 18, landF: 32, pinF: 33, bias: 6, liftH: 15 },
        { liftF: 52, landF: 66, pinF: 67, bias: 6, liftH: 15 },
        { liftF: 86, landF: 100, pinF: 101, bias: 0, liftH: 16 },
      ], HYENA_REST_OFFSETS[0], { initPinF: 0, impactDur: 8 });
      const f2 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 12, landF: 26, pinF: 27, bias: 6, liftH: 16 },
        { liftF: 46, landF: 60, pinF: 61, bias: 6, liftH: 16 },
        { liftF: 80, landF: 94, pinF: 95, bias: 0, liftH: 17 },
      ], HYENA_REST_OFFSETS[2], { initPinF: 0, impactDur: 8 });
      const f1 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 8,  landF: 23, pinF: 24, bias: 8, liftH: 18 },
        { liftF: 42, landF: 57, pinF: 58, bias: 8, liftH: 18 },
        { liftF: 76, landF: 91, pinF: 92, bias: 4, liftH: 19 },
        { liftF: 108, landF: 121, pinF: 122, bias: 0, liftH: 12 },
      ], HYENA_REST_OFFSETS[1], { initPinF: 0, impactDur: 9 });
      const f3 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 10, landF: 25, pinF: 26, bias: 8, liftH: 19 },
        { liftF: 44, landF: 59, pinF: 60, bias: 8, liftH: 19 },
        { liftF: 78, landF: 93, pinF: 94, bias: 4, liftH: 20 },
        { liftF: 110, landF: 123, pinF: 124, bias: 0, liftH: 12 },
      ], HYENA_REST_OFFSETS[3], { initPinF: 0, impactDur: 9 });
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.3);

      let seg = 0, u = 0;
      if (f < 36) { seg = 0; u = f / 36; }
      else if (f < 70) { seg = 1; u = (f - 36) / 34; }
      else if (f < 106) { seg = 2; u = (f - 70) / 36; }
      else { seg = 3; u = (f - 106) / 20; }

      let crouch = 0.22, pitch = 0.06, neckPitch = 0, neckStretch = 4, headPitch = 0;
      let expr = 'fierce', biteSnap = 0, echo = 0, shake = null, stompWave = null;

      if (seg < 3) {
        const tgtPitch = seg === 0 ? 0.04 : (seg === 1 ? 0.14 : 0.24);
        const tgtHead  = seg === 0 ? -0.10 : (seg === 1 ? 0.06 : 0.16);
        if (u < 0.62) {
          const a = smooth(u / 0.62);
          crouch = mix(0.28, 0.18 + seg * 0.08, a);
          pitch = mix(-0.08, tgtPitch, a);
          neckPitch = mix(-0.14, 0.14, a);
          neckStretch = mix(2, 12, a);
          headPitch = mix(-0.14, tgtHead, a);
          expr = a > 0.22 ? 'bite' : 'roar';
          echo = 0;
        } else {
          const b = (u - 0.62) / 0.38;
          crouch = 0.26 + seg * 0.06;
          pitch = tgtPitch + (1 - b) * 0.08;
          neckPitch = 0.14 - b * 0.12;
          neckStretch = mix(12, 4, b);
          headPitch = tgtHead + 0.14 * (1 - b);
          expr = 'fierce'; // 100% CLENCHED JAWS ON ALL 3 IMPACTS!
          biteSnap = clamp(1 - b * 1.3, 0, 1);
          shake = { x: (f % 2 ? 1 : -1) * (1 - b) * (3.5 + seg * 1.0), y: (1 - b) * 3.2 };
          stompWave = { x: f3.x + 4, y: GROUND_Y, life: clamp(1 - b * 1.2, 0, 1), scale: 0.92 + seg * 0.14 };
        }
      } else {
        const r = smooth(u);
        crouch = mix(0.32, 0, r); pitch = mix(0.14, 0, r); neckPitch = mix(0.06, 0, r);
        neckStretch = mix(4, 0, r); headPitch = mix(0.10, 0, r);
        expr = r > 0.65 ? 'normal' : 'fierce';
      }

      return finalize({
        cx, scrollX: scrollFn(f), feet, dust: imp.dust,
        crouch, bodyDrop: imp.frontImpact * 3.4 + imp.hindImpact * 2.0,
        pitch, neckPitch, neckStretch, headPitch,
        maneFlare: 0.96, tailLift: 0.86, tailWave: (f / 126) * TAU * 4,
        expression: expr, biteSnap, echo, shake, stompWave,
      });
    }

    // -----------------------------------------------------------------------
    // 08. HAMSTRING TENDON DARTING SNAP (88F, hit=36)
    // -----------------------------------------------------------------------
    case 'hamstring_low_snap': {
      const baseCx = 218;
      const cxOf = (t) => {
        if (t < 20) return mix(baseCx, baseCx - 6, smooth(t / 20));
        if (t < 36) return mix(baseCx - 6, baseCx + 22, pow((t - 20) / 16, 1.35));
        if (t < 50) return baseCx + 22 - ((t - 36) / 14) * 5;
        return mix(baseCx + 17, baseCx, smooth((t - 50) / 38));
      };
      const worldX = (t) => cxOf(t) - baseCx;
      const cx = cxOf(f);

      const f0 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 21, landF: 33, pinF: 35, bias: 2, liftH: 12 },
        { liftF: 56, landF: 74, pinF: 78, bias: 0, liftH: 11 },
      ], HYENA_REST_OFFSETS[0], { initPinF: 0, impactDur: 8 });
      const f2 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 23, landF: 35, pinF: 36, bias: 2, liftH: 12 },
        { liftF: 60, landF: 78, pinF: 82, bias: 0, liftH: 11 },
      ], HYENA_REST_OFFSETS[2], { initPinF: 0, impactDur: 8 });
      const f1 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 18, landF: 33, pinF: 35, bias: 5, liftH: 14 },
        { liftF: 58, landF: 76, pinF: 80, bias: 0, liftH: 12 },
      ], HYENA_REST_OFFSETS[1], { initPinF: 0, impactDur: 9 });
      const f3 = worldLockedScheduledFoot(f, worldX, cx, [
        { liftF: 20, landF: 34, pinF: 36, bias: 5, liftH: 15 },
        { liftF: 62, landF: 80, pinF: 84, bias: 0, liftH: 12 },
      ], HYENA_REST_OFFSETS[3], { initPinF: 0, impactDur: 9 });
      const feet = [f0, f1, f2, f3];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.0);

      let crouch = 0, pitch = 0, neckPitch = 0, neckStretch = 0, headPitch = 0, expr = 'fierce', biteSnap = 0, echo = 0;
      if (f < 20) {
        const u = smooth(f / 20);
        crouch = u * 0.54; pitch = u * 0.20; neckPitch = u * 0.24; headPitch = u * 0.14;
      } else if (f < 36) {
        const u = smooth((f - 20) / 16);
        crouch = mix(0.54, 0.62, u); pitch = mix(0.20, 0.26, u);
        neckPitch = mix(0.24, 0.30, u); neckStretch = u * 14; headPitch = mix(0.14, 0.04, u);
        expr = 'bite'; echo = 0;
      } else if (f < 54) {
        const u = (f - 36) / 18;
        crouch = mix(0.62, 0.42, u); pitch = mix(0.26, 0.14, u);
        neckPitch = mix(0.30, 0.10, u); neckStretch = mix(14, 6, u); headPitch = mix(0.22, 0.06, u);
        expr = 'fierce'; // CLENCHED SHUT!
        biteSnap = clamp(1 - u * 1.3, 0, 1);
      } else {
        const u = smooth((f - 54) / 34);
        crouch = mix(0.42, 0, u); pitch = mix(0.14, 0, u); neckPitch = mix(0.10, 0, u);
        neckStretch = mix(6, 0, u); headPitch = mix(0.06, 0, u);
        expr = u > 0.65 ? 'normal' : 'fierce';
      }

      return finalize({
        cx, feet, dust: imp.dust, crouch, bodyDrop: imp.frontImpact * 4.5,
        pitch, neckPitch, neckStretch, headPitch, maneFlare: 0.90, tailLift: 0.65,
        tailWave: (f / 88) * TAU * 3, expression: expr, biteSnap, echo,
      });
    }

    // -----------------------------------------------------------------------
    // 09. HIT STAGGER -> 3D BODY SHAKE & COUNTER WHOOP (116F)
    // -----------------------------------------------------------------------
    case 'hit_3d_shake': {
      const baseCx = 228;
      let cx = baseCx, crouch = 0, bodyDrop = 0, pitch = 0, arch = 0, neckPitch = 0, headPitch = 0;
      let headYaw = 0, headYawVel = 0, bodyTwist = 0, bodyTwistPhase = 0;
      let expr = 'normal', hitFlash = 0, furBounce = 0, roarWave = null, shake = null;

      if (f < 26) {
        const u = smooth(f / 12);
        const rec = f > 12 ? smooth((f - 12) / 14) : 0;
        cx = mix(baseCx, baseCx - 16, u) + rec * 4;
        crouch = u * 0.42; bodyDrop = u * 6 - rec * 2;
        pitch = -u * 0.14 + rec * 0.06; arch = -u * 0.16;
        neckPitch = -u * 0.20; headPitch = -u * 0.24;
        expr = 'hurt';
        hitFlash = f < 8 ? 1 - f / 8 : 0;
        furBounce = f < 16 ? 1 - f / 16 : 0;
        if (f < 10) shake = { x: -4.5 * (1 - f / 10), y: 2.2 * (1 - f / 10) };
      } else if (f < 72) {
        // INVARIANT #11: Authentic 3D 33-angle skull shake + rolling spotted torso twist (ZERO smartphone vibration!)
        const u = (f - 26) / 46;
        const env = sin(u * PI);
        const w = sin(u * PI * 3.5);
        cx = mix(baseCx - 12, baseCx, smooth(u));
        crouch = (1 - u) * 0.28;
        bodyDrop = sin(u * PI * 7) * 2.2 * env;
        pitch = -0.06 * (1 - u) + w * 0.07 * env;
        arch = sin(u * PI * 3.5 - 0.7) * 0.18 * env;
        neckPitch = w * 0.14 * env;
        headPitch = sin(u * PI * 3.5 - 0.5) * 0.12 * env;
        headYaw = clamp(abs(w) * 1.25 * env, 0, 1.32);
        headYawVel = cos(u * PI * 3.5) * 0.35 * env;
        bodyTwist = env;
        bodyTwistPhase = u * PI * 3.5;
        furBounce = env * 0.75;
        expr = 'fierce';
      } else if (f < 102) {
        const u = (f - 72) / 30;
        const env = sin(u * PI);
        cx = baseCx + env * 6;
        bodyDrop = -env * 4;
        pitch = -env * 0.14; neckPitch = -env * 0.22; headPitch = -env * 0.22;
        expr = u > 0.12 && u < 0.82 ? 'roar' : 'fierce';
        if (u > 0.15 && u < 0.80) roarWave = { life: 1 - (u - 0.15) / 0.65, scale: 1.04 };
      } else {
        expr = f > 110 ? 'normal' : 'fierce';
      }

      return finalize({
        cx, feet: pinInPlaceFeet(baseCx, HYENA_REST_OFFSETS),
        crouch, bodyDrop, pitch, arch, neckPitch, headPitch, headYaw, headYawVel, bodyTwist, bodyTwistPhase,
        maneFlare: 0.92, tailLift: f < 26 ? -0.10 : 0.75, tailWave: (f / 116) * TAU * 3,
        expression: expr, hitFlash, furBounce, roarWave, shake,
      });
    }

    // -----------------------------------------------------------------------
    // 10. ALPHA MATRIARCH DOMINANCE DISPLAY (120F)
    // -----------------------------------------------------------------------
    case 'matriarch_dominance': {
      const baseCx = 228;
      const feet = pinInPlaceFeet(baseCx, HYENA_REST_OFFSETS);
      let bodyDrop = 0, pitch = -0.05, neckPitch = -0.10, headPitch = 0.04;
      let expr = 'fierce', stompWave = null, shake = null, dust = [];

      // Left front (farFront index 1) stomp @ F30; Right front (nearFront index 3) stomp @ F58!
      if (f >= 12 && f < 30) {
        const u = (f - 12) / 18;
        feet[1].lift = pow(sin(u * PI), 0.72) * 20;
        bodyDrop = -sin(u * PI) * 4;
      } else if (f >= 30 && f < 40) {
        const u = (f - 30) / 10;
        bodyDrop = (1 - u) * 5.5;
        stompWave = { x: feet[1].x, y: GROUND_Y, life: 1 - u, scale: 0.88 };
        dust = [{ x: feet[1].x, y: GROUND_Y, r: 9, life: 1 - u, cracks: true }];
        shake = { x: 0, y: (1 - u) * 3.0 };
      } else if (f >= 40 && f < 58) {
        const u = (f - 40) / 18;
        feet[3].lift = pow(sin(u * PI), 0.72) * 22;
        bodyDrop = -sin(u * PI) * 4.5;
      } else if (f >= 58 && f < 72) {
        const u = (f - 58) / 14;
        bodyDrop = (1 - u) * 6.2;
        stompWave = { x: feet[3].x, y: GROUND_Y, life: 1 - u, scale: 0.98 };
        dust = [{ x: feet[3].x, y: GROUND_Y, r: 10, life: 1 - u, cracks: true }];
        shake = { x: 0, y: (1 - u) * 3.6 };
      } else if (f >= 72 && f < 104) {
        const u = (f - 72) / 32;
        const env = sin(u * PI);
        bodyDrop = env * 6;
        pitch = 0.08 * env;
        neckPitch = 0.10 * env;
        headPitch = 0.06 * env;
        expr = u > 0.2 && u < 0.72 ? 'roar' : 'fierce';
      } else if (f >= 104) {
        expr = f > 114 ? 'normal' : 'fierce';
      }

      return finalize({
        cx: baseCx, feet, dust, bodyDrop, pitch, neckPitch, headPitch,
        maneFlare: 1.0, tailLift: 0.95, tailWave: (f / 120) * TAU * 3,
        expression: expr, stompWave, shake,
      });
    }

    default:
      return finalize({ cx: 228, feet: pinInPlaceFeet(228, HYENA_REST_OFFSETS), expression: 'normal' });
  }
}
