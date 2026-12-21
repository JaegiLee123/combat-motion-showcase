// African Spotted Hyena (S+ Rank · 72 kg Alpha Matriarch · 1,100 PSI)
// PHASE 2 EXPANSION (+24 Motions -> Total 34 Motions across 6 Groups)
// Built from Line 1 to ALL 18 Distilled Quality Invariants:
//   - Zero-Slip World-Pinned Locomotion (`locomotion-physics.js`) on EVERY walk, gallop, burst, lunge, ram, drag & limp!
//   - Strict forward-stroke swimming (`19 waterhole_swim`: lower propulsion pushes BACK, upper recovery sweeps FORWARD!)
//   - Ground-visible folded legs during collapse/KO (`32..34`, ZERO underground disappearance!)
//   - ZERO blank front staring (`31 lion_pack_vigilance`), ZERO baked slow-mo, ZERO PPT UI!

import { GROUND_Y, clamp, mix, smooth, win } from './hyena-rig.js?v=20261221_092647_codex';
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
const cushion = (imp) => (imp > 0.002 && imp < 0.999) ? pow(sin((1 - imp) * PI), 1.6) : 0;
const pairCushion = (feet, a, b) => max(cushion(feet[a]?.impact || 0), cushion(feet[b]?.impact || 0));

const REST = [-27, 43, -43, 32];

function blinkWin(f, start, dur = 11) {
  if (f < start || f > start + dur) return 0;
  const u = (f - start) / dur;
  return u < 0.42 ? smooth(u / 0.42) : smooth(1 - (u - 0.42) / 0.58);
}

// INVARIANT #14 STRICT FORWARD-STROKE SWIM CYCLE:
//   Lower underwater propulsion p ∈ [0, 0.56): pushes BACKWARD (+fwd -> -back) with lowest lift -> propels body FORWARD!
//   Upper recovery p ∈ [0.56, 1.0): lifts HIGH and sweeps FORWARD (-back -> +fwd)!
function swimForwardLeg(cx, restOff, phase, amp = 20) {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.56) {
    const u = p / 0.56;
    return {
      x: cx + restOff + mix(amp, -amp, smooth(u)),
      lift: 5 + (1 - sin(u * PI)) * 4,
      toePitch: mix(-0.18, 0.28, u),
      planted: false,
    };
  }
  const u = (p - 0.56) / 0.44;
  return {
    x: cx + restOff + mix(-amp, amp, smooth(u)),
    lift: mix(9, 25, sin(u * PI)),
    toePitch: mix(0.28, -0.22, u),
    planted: false,
  };
}

function quadGait(f, worldXFn, cx, cfg) {
  const { period, phases, stanceFrac, liftH, reachBias = 2, dir = 1, impactDur = 8, dustScale = 1.0 } = cfg;
  const feet = REST.map((off, i) => {
    const isFront = i === 1 || i === 3;
    return worldLockedCyclicFoot(f, worldXFn, {
      cx, restOffset: off, period, phaseOffset: phases[i],
      stanceFrac: isFront ? stanceFrac : clamp(stanceFrac + 0.02, 0.36, 0.78),
      liftH: isFront ? liftH : liftH * 0.92,
      reachBias: dir * (isFront ? reachBias : reachBias * 0.7),
      toeScale: 0.22, dir, impactDur,
    });
  });
  return { feet, ...evaluateQuadImpact(feet, GROUND_Y, dustScale) };
}

export const HYENA_PHASE2_SHEETS = [
  // A. 표현 (+3 -> 총 6종)
  {
    id: 'carcass_scent_sniff',
    name: '사바나 잔해 체취 추적 · 지면 후각 스캔',
    group: '표현', n: 132, travel: 0, keys: [0, 28, 64, 96, 122],
    notes: ['경계 대기', '지면 가까이 코 강하', '좌우 후각 스캔·콧김', '표적 포착 급기상!', '포식 고정'],
    line: '사냥감과 사자 무리의 흔적을 지면 가까이 코를 대고 추적한 뒤, 표적을 포착하자마자 등갈기를 세우고 날카롭게 고개를 쳐드는 사냥 도입 동작.',
    use: '사냥 도입부 · 은신한 표적 위치 발각 컷',
    sfx: { 42: 'snort', 74: 'snort' },
  },
  {
    id: 'bone_gnaw_crunch',
    name: '1,100 PSI 뼈 분쇄 저작 · 굵은 목 압박',
    group: '표현', n: 120, travel: 0, keys: [0, 24, 52, 80, 110],
    notes: ['대퇴골 물기 준비', '1차 턱 폐쇄 파쇄!', '2차 굵은 목 비틀기!', '포식 여유 숨고르기', '경계 복귀'],
    line: '사자도 남기는 단단한 대퇴골을 1,100 PSI 어금니로 우지끈 부숴버리는 하이에나만의 생태 특화 연출.',
    use: '생태 스탯 소개 · 치악력 1,100 PSI 해설 컷',
    sfx: { 30: 'chomp', 64: 'chomp' },
  },
  {
    id: 'twilight_vigilance',
    name: '황혼 무리 합류 경계 · 귀 쫑긋 스캔',
    group: '표현', n: 138, travel: 0, keys: [0, 32, 68, 102, 128],
    notes: ['황혼 경계', '좌측 기척 감지', '3D 고개 돌려 감시', '등갈기 세움 경계', '중립 복귀'],
    line: '황혼 사바나에서 사자 무리의 접근을 감지하며 둥근 귀를 쫑긋 세우고 3D 두상으로 주변을 감시하는 긴장감 높은 경계 동작.',
    use: '전투 직전 서스펜스 · 야간 매복 씬',
    sfx: { 52: 'snort' },
  },

  // B. 이동 (+5 -> 총 8종)
  {
    id: 'low_stalk_creep',
    name: '초저자세 수풀 은밀 포위 잠행',
    group: '이동', n: 144, travel: 68, keys: [0, 36, 72, 108, 136],
    notes: ['낮은 사선 자세', '앞발 조용한 접지', '무문워크 0px 잠행', '뒷발 조심스런 이동', '잠행 루프'],
    line: '어깨를 낮춰 수풀 높이에 몸을 숨긴 채 발소리 없이 표적 사거리 안으로 스며드는 저자세 잠행 보행.',
    use: '기습 접근 · 늑대/사자 포위 진입 컷',
    sfx: { 36: 'step', 108: 'step' },
  },
  {
    id: 'agile_backstep_evade',
    name: '사자 앞발 회피 폭발 백스텝 도약',
    group: '이동', n: 84, travel: -64, keys: [0, 16, 36, 56, 76],
    notes: ['위협 감지 압축', '폭발 후방 도약!', '공중 자세 제어', '착지 흙먼지 제동!', '반격 태세 정렬'],
    line: '사자·호랑이의 치명적인 앞발 강타를 감지하고 탄력적으로 뒤로 뛰어 물러난 뒤 즉시 반격 자세를 잡는 민첩 회피.',
    use: '강적 필살기 회피 · 카운터 직전 거리 조절 컷',
    sfx: { 16: 'whoosh', 54: 'stomp' },
  },
  {
    id: 'dust_skid_brake',
    name: '60km/h 사바나 흙먼지 급제동 스키드',
    group: '이동', n: 96, travel: 108, keys: [0, 24, 42, 66, 88],
    notes: ['전속 추격 진입', '네 발 전방 제동 삽입!', '흙먼지 폭풍 스키드', '완전 정지 자세', '호흡 정렬'],
    line: '시속 60km 추격 중 네 발을 전방에 박아 황토 흙먼지를 일으키며 급정지하는 극적 브레이크.',
    use: '추격전 급전환 · 사자 대치 앞 급정지 컷',
    sfx: { 28: 'stomp', 42: 'whoosh' },
  },
  {
    id: 'ambush_zero_burst',
    name: '매복 정적 → 0.25초 폭발 급가속 질주',
    group: '이동', n: 104, travel: 184, keys: [0, 26, 36, 68, 96],
    notes: ['완전 매복 정적', '뒷발 대지 폭발 박차기!', '0.25초 급가속!', '60km/h 고속 질주', '추격 연결'],
    line: '완전히 엎드린 정적에서 단 0.25초 만에 지면을 부수며 최고속 추격 질주로 튀어 나가는 80/10/10 폭발 급가속.',
    use: '쇼츠 0.5초 훅 · 기습 추격 스타트 컷',
    sfx: { 28: 'stomp', 30: 'whoop', 52: 'stomp', 76: 'stomp' },
  },
  {
    id: 'gully_vault_leap',
    name: '건천 협곡 · 장애물 돌파 추진 도약',
    group: '이동', n: 96, travel: 116, keys: [0, 22, 44, 66, 88],
    notes: ['도약 준비 수축', '탄력 폭발 이륙!', '공중 수평 체공', 'F66 충격 착지!', '전진 자세 정렬'],
    line: '사바나 건천과 바위를 단숨에 뛰어넘어 사냥감의 퇴로를 차단하는 1배속 실속 도약.',
    use: '지형 돌파 · 공중 압박 진입 컷',
    sfx: { 22: 'whoosh', 66: 'stomp' },
  },

  // C. 수변 (+3 -> 총 3종: 정방향 유영 + 외곽 물방울 셰이크!)
  {
    id: 'waterhole_swim',
    name: '사바나 웅덩이 · 강 도하 정방향 유영',
    group: '수변', n: 120, travel: 96, keys: [0, 30, 60, 90, 112],
    notes: ['물결 진입 부력', '앞·뒷발 수중 후방 추진!', '둥근 귀 수면 위 유지', '교대 정방향 스트로크', '도하 루프 연결'],
    line: '물속에 사냥감을 숨기고 강을 건너는 하이에나의 실제 습성 그대로, 하단 후방 추진·상단 회수의 100% 정방향 4족 유영.',
    use: '물웅덩이 매복 · 수변전 도입 씬',
    sfx: { 20: 'whoosh', 80: 'whoosh' },
  },
  {
    id: 'mud_water_shake',
    name: '물기 · 진흙 3D 전신 털어내기',
    group: '수변', n: 116, travel: 0, keys: [0, 22, 50, 78, 106],
    notes: ['상륙 웅크림', '등→목 전신 파동 시동', '33각도 3D 두상 털기!', '외곽 포물선 물방울 비산', '털기 완료 경계'],
    line: '도하 후 33각도 3D 두상 회전과 점박이 몸통 롤링으로 실루엣 바깥 외곽으로만 물방울을 털어내는 입체 바디 셰이크.',
    use: '도하 완료 · 폭우 속 등장 컷',
    sfx: { 28: 'whoosh', 52: 'whoosh', 84: 'snort' },
  },
  {
    id: 'marsh_ambush_lunge',
    name: '물가 갈대밭 폭발 물보라 기습 돌진',
    group: '수변', n: 104, travel: 108, keys: [0, 24, 46, 60, 92],
    notes: ['여울 저자세 진입', '물보라 폭발 질주!', '대구경 물기 쇄도', 'F60 턱 100% 폐쇄 분쇄!', '여울 복귀'],
    line: '얕은 물웅덩이를 가르며 물보라 기둥과 함께 기습 돌진해 F60 타점에서 1,100 PSI 턱을 완전히 닫아 물어 부수는 수변 킬러 컷.',
    use: '수변 기습 하이라이트 · 하마/악어 대치 컷',
    sfx: { 18: 'stomp', 44: 'stomp', 60: 'chomp' },
  },

  // D. 공격 (+7 -> 총 10종)
  {
    id: 'jaw_clamp_drag',
    name: '1,100 PSI 물고 뒷걸음질 사냥감 끌기',
    group: '공격', n: 120, hit: 26, travel: -60, keys: [0, 26, 54, 86, 110],
    notes: ['물기 진입', 'F26 턱 완전 폐쇄 고정!', '1보 후진 견인 쿵!', '2보 굵은 목 끌기!', '견인 완료'],
    line: '자기 체중보다 무거운 사냥감을 턱으로 꽉 문 채 네 발을 땅에 박고 뒷걸음질치며 끌어오는 하이에나의 압도적 목·턱 근력.',
    use: '보스전 힘싸움 · 먹이 쟁탈전 컷',
    sfx: { 26: 'chomp', 50: 'stomp', 82: 'stomp' },
  },
  {
    id: 'neck_thrash_rip',
    name: '황소 목근육 3D 고속 흔들어 찢기',
    group: '공격', n: 96, hit: 28, travel: 0, keys: [0, 28, 48, 68, 88],
    notes: ['물기 잠금 진입', 'F28 턱 완전 폐쇄!', '1차 3D 두상 강렬 찢기', '2차 반대 방향 찢기!', '전투 자세 복귀'],
    line: '물어 고정한 표적을 굵은 목근육의 폭발적 회전 토크로 좌우 3D로 격렬하게 흔들어 찢어내는 근접 피니시.',
    use: '물기 연장 콤보 · 출혈 없이 타격감 극대화 컷',
    sfx: { 28: 'chomp', 44: 'whoosh', 60: 'whoosh' },
  },
  {
    id: 'leaping_throat_clamp',
    name: '도약 목덜미 1,100 PSI 물어뜯기',
    group: '공격', n: 96, hit: 50, travel: 92, keys: [0, 22, 40, 50, 84],
    notes: ['도약 수축', '공중 개구 쇄도!', '공중 정점 도달', 'F50 착지 동시 턱 폐쇄!', '안정 착지 복귀'],
    line: '상대의 상단 목덜미를 노려 뛰어올라 공중에서 턱을 벌린 뒤 F50 명중과 동시에 턱을 100% 닫아 제압하는 도약 물기.',
    use: '대형 상대(사자·인간·말레이곰) 목덜미 공략 컷',
    sfx: { 24: 'whoosh', 50: 'chomp', 52: 'stomp' },
  },
  {
    id: 'shoulder_barge_ram',
    name: '높은 어깨 · 황소 목 정면 몸통박치기',
    group: '공격', n: 96, hit: 40, travel: 96, keys: [0, 18, 34, 40, 82],
    notes: ['어깨 각도 잠금', '폭발 추진 2보!', '총알 돌진!', 'F40 어깨 직격 폭발!', '충격 반동 복귀'],
    line: '유독 발달한 높은 어깨와 두꺼운 흉곽을 낮춰 총알처럼 튀어나가 상대를 들이받는 묵직한 보디 체킹.',
    use: '늑대/인간 정면 충돌 · 밀어내기 돌파 컷',
    sfx: { 22: 'stomp', 40: 'stomp', 41: 'chomp' },
  },
  {
    id: 'pack_feint_snap',
    name: '무리 교란 페인트 → 고속 2연속 스냅 물기',
    group: '공격', n: 100, hit: 62, travel: 0, keys: [0, 24, 42, 62, 90],
    notes: ['1차 페인트 위협', '상대 빈틈 유도', '1타 빠른 스냅 콱!', '2타 급습 뼈분쇄 콱!', '회수 경계'],
    line: '사자를 괴롭히는 하이에나 특유의 얄밉고 치명적인 교란 리듬. 1차 페인트로 가드를 흔든 뒤 초근접 2연속 스냅 물기를 꽂습니다.',
    use: '사자 vs 하이에나 심리전 · 빠른 견제 콤보 컷',
    sfx: { 24: 'whoosh', 42: 'chomp', 62: 'chomp' },
  },
  {
    id: 'ohtani_forepaw_rake',
    name: '2족 직립 100% 전경 앞발 후려치기 (오타니 리본)',
    group: '공격', n: 96, hit: 42, travel: 0, keys: [0, 24, 38, 42, 84],
    notes: ['뒷발 고정 2족 기립', '앞발 고각 장전', '폭발 횡스윙 궤적!', 'F42 오타니 리본 직격!', '4족 착지 복귀'],
    line: '뒷발을 지면에 못 박고 상체를 세워 100% 불투명 전경 앞발(Z=3)을 오타니급 실궤적 리본과 함께 휘두르는 근접 타격.',
    use: '근접 난타 · 앞발 견제 하이라이트 컷',
    sfx: { 36: 'whoosh', 42: 'stomp' },
  },
  {
    id: 'bone_pin_crush',
    name: '긴 앞발 제압 고정 → 수직 1,100 PSI 마무리',
    group: '공격', n: 112, hit: 68, travel: 0, keys: [0, 28, 52, 68, 100],
    notes: ['앞발 고각 인상', 'F28 표적 짓눌러 고정!', '수직 대구경 개방 강하', 'F68 1,100 PSI 마무리!', '승리 복귀'],
    line: '길고 강한 앞발로 쓰러진 표적을 지면에 찍어 누른 뒤 머리를 수직 강하시켜 1,100 PSI 치악력으로 숨통을 끊는 처형 콤보.',
    use: '1대1 결판 피니시 · 보스 제압 컷',
    sfx: { 28: 'stomp', 68: 'chomp' },
  },

  // E. 반응 (+3 -> 총 4종)
  {
    id: 'bull_neck_brace_tank',
    name: '굵은 목 · 앞다리 정면 강타 버팀',
    group: '반응', n: 96, travel: 0, keys: [0, 16, 40, 68, 88],
    notes: ['충돌 직전 압축', '뒷발 후방 버팀 스텝!', '강타 흡수 버팀', '반격 자세 전진 복구', '경계 복귀'],
    line: '사자나 곰의 강타를 정면으로 받아내며 뒷발을 뒤로 딛어 버텨낸 뒤(무문워크 0px) 다시 전진해 반격을 노리는 맷집 연출.',
    use: '강적 정면 탱킹 · 생존력 과시 컷',
    sfx: { 16: 'stomp', 60: 'snort' },
  },
  {
    id: 'wounded_limp_lope',
    name: '중상 다리 절뚝거림 · 집념의 보행',
    group: '반응', n: 144, travel: 60, keys: [0, 36, 72, 108, 136],
    notes: ['부상 다리 보호', '건강한 발 깊은 침하', '거친 숨결 고개 숙임', '절뚝이는 짧은 디딤', '집념 전진 유지'],
    line: '후반전 다리에 중상을 입고도 특유의 끈기로 절뚝이며 전진하는 비대칭 보행. 지침도 85% 콧김과 tired/hurt 표정이 연동됩니다.',
    use: '후반전 위기 · 상처 80%+ 드라마틱 씬',
    sfx: { 36: 'stomp', 92: 'snort' },
  },
  {
    id: 'lion_pack_vigilance',
    name: '사자 무리 포위 전방위 경계 · 위협 스톰프',
    group: '반응', n: 136, travel: 0, keys: [0, 28, 60, 92, 124],
    notes: ['우측 포위 경계', '후방 감지 180° 급선회!', '좌측 위협 스톰프!', '전방 복귀 광소 포효!', '전투 경계 유지'],
    line: '정면 멍때림 0%! 빠른 2.5D 축회전으로 좌우 포위망을 번갈아 위협 스톰프와 우프 포효로 견제하는 생존 경계 동작.',
    use: '다대일 포위 위기 · 긴장감 고조 컷',
    sfx: { 28: 'whoosh', 60: 'stomp', 92: 'whoosh', 106: 'whoop' },
  },

  // F. 쓰러짐 (+3 -> 총 3종: 지상 완전 노출 접힘 사지 · 땅 파고듦 0px!)
  {
    id: 'collapse_fall',
    name: '치명타 비틀거림 → 지상 측면 붕괴 KO',
    group: '쓰러짐', n: 120, travel: 0, keys: [0, 30, 62, 78, 110],
    notes: ['치명타 경직', '하체 힘 풀림 비틀거림', '측면 붕괴 낙하!', 'F78 지면 충돌 KO!', '지상 완전 노출 정지'],
    line: '치명타를 맞고 측면으로 무너지는 KO 연출. 쓰러진 뒤에도 턱과 접힌 네 발이 모두 GROUND_Y 위에 선명하게 드러납니다(땅 파고듦 0px).',
    use: '1,000판 패배 KO 컷 · 이변 하이라이트',
    sfx: { 10: 'stomp', 78: 'stomp' },
  },
  {
    id: 'fallen_exhaust_breath',
    name: '쓰러진 채 거친 흉곽 호흡 · 얕은 콧김',
    group: '쓰러짐', n: 144, travel: 0, keys: [0, 36, 72, 108, 134],
    notes: ['붕괴 직후 탈진', '무거운 흉곽 들숨', '반쯤 감긴 눈꺼풀', '지상 위 얕은 콧김', '탈진 루프'],
    line: '지면에 완전히 쓰러진 채 네 발이 지상 위에 노출된 상태로 거칠게 숨을 몰아쉬는 탈진 루프.',
    use: '패배 판정 화면 · 부활 직전 빌드업 루프',
    sfx: { 76: 'snort' },
  },
  {
    id: 'alpha_rise_whoop',
    name: '불굴의 재기상 → 우두머리 반격 우프 포효',
    group: '쓰러짐', n: 136, travel: 0, keys: [0, 24, 58, 92, 126],
    notes: ['지상 탈진 정지', '긴 앞발 지면 지탱!', '사선 등 힘찬 재기상!', 'F92 반격 우프 포효!', '전투 복귀'],
    line: '쓰러졌던 우두머리 하이에나가 긴 앞발로 대지를 밀고 다시 일어나 등갈기를 곤두세우며 반격 우프 포효를 터뜨리는 역전 부활.',
    use: '역전극 클라이맥스 · 2페이즈 각성 컷',
    sfx: { 40: 'stomp', 86: 'whoop' },
  },
];

export function sampleHyenaPhase2(id, f, n, fat, opts) {
  switch (id) {
    // 11. CARCASS SCENT SNIFF (132F)
    case 'carcass_scent_sniff': {
      const baseCx = 226;
      let crouch = 0, pitch = 0, neckPitch = 0, headPitch = 0, headYaw = 0, expr = 'normal', steam = 0;
      if (f < 28) {
        const u = smooth(f / 28);
        crouch = u * 0.42; pitch = u * 0.22; neckPitch = u * 0.34; headPitch = u * 0.30;
      } else if (f < 88) {
        const u = (f - 28) / 60;
        const sniff = sin(u * PI * 3);
        crouch = 0.42 + sin(u * PI * 4) * 0.04;
        pitch = 0.22 + sniff * 0.03; neckPitch = 0.34 + sniff * 0.06;
        headPitch = 0.30 + sin(u * PI * 6) * 0.05;
        headYaw = clamp(abs(sniff) * 0.42, 0, 0.45);
        steam = abs(sin(u * PI * 3)) > 0.6 ? 0.68 : 0.15;
      } else if (f < 110) {
        const u = smooth((f - 88) / 22);
        crouch = mix(0.42, 0, u); pitch = mix(0.22, -0.06, u);
        neckPitch = mix(0.34, -0.14, u); headPitch = mix(0.30, -0.08, u);
        expr = 'fierce';
      } else {
        const u = smooth((f - 110) / 22);
        pitch = mix(-0.06, 0, u); neckPitch = mix(-0.14, 0, u); headPitch = mix(-0.08, 0, u);
        expr = u > 0.55 ? 'normal' : 'fierce';
      }
      return {
        cx: baseCx, feet: pinInPlaceFeet(baseCx, REST),
        crouch, pitch, neckPitch, headPitch, headYaw,
        maneFlare: f >= 88 ? 0.78 : 0.30, tailLift: f >= 88 ? 0.52 : 0.12,
        tailWave: (f / 132) * TAU * 2, expression: expr, blink: blinkWin(f, 118, 10), steam,
      };
    }

    // 12. BONE GNAW CRUNCH (120F)
    case 'bone_gnaw_crunch': {
      const baseCx = 224;
      let crouch = 0.32, pitch = 0.16, neckPitch = 0.24, headPitch = 0.18, headYaw = 0, expr = 'fierce', biteSnap = 0, shake = null;
      if (f < 26) {
        const u = smooth(f / 26);
        crouch = u * 0.44; pitch = u * 0.20; neckPitch = u * 0.28; headPitch = u * 0.22;
        expr = u > 0.45 ? 'bite' : 'fierce';
      } else if (f < 48) {
        const u = (f - 26) / 22;
        crouch = 0.44; pitch = 0.22; neckPitch = 0.30; headPitch = 0.26 - u * 0.08;
        expr = 'fierce'; biteSnap = clamp(1 - u * 1.4, 0, 1);
        if (u < 0.4) shake = { x: (f % 2 ? 1 : -1) * 3.5 * (1 - u / 0.4), y: 2.5 * (1 - u / 0.4) };
      } else if (f < 84) {
        const u = (f - 48) / 36;
        const twist = sin(u * PI * 2);
        crouch = 0.44; pitch = 0.20 + twist * 0.06; neckPitch = 0.28 + twist * 0.10;
        headPitch = 0.22 + abs(twist) * 0.06; headYaw = clamp(abs(twist) * 0.62, 0, 0.65);
        expr = f >= 62 && f <= 66 ? 'bite' : 'fierce';
        if (f >= 66 && f <= 76) biteSnap = 1 - (f - 66) / 10;
      } else {
        const u = smooth((f - 84) / 36);
        crouch = mix(0.44, 0, u); pitch = mix(0.20, 0, u); neckPitch = mix(0.28, 0, u); headPitch = mix(0.22, 0, u);
        expr = u > 0.6 ? 'normal' : 'fierce';
      }
      return {
        cx: baseCx, feet: pinInPlaceFeet(baseCx, REST), crouch, pitch, neckPitch, headPitch, headYaw,
        maneFlare: 0.72, tailLift: 0.42, tailWave: (f / 120) * TAU * 2, expression: expr, biteSnap, shake,
      };
    }

    // 13. TWILIGHT VIGILANCE (138F)
    case 'twilight_vigilance': {
      const baseCx = 228;
      const t = f / 138;
      const scan = win(f, 34, 52, 86, 108);
      return {
        cx: baseCx, feet: pinInPlaceFeet(baseCx, REST),
        bodyDrop: sin(t * TAU * 2) * 1.4,
        neckPitch: -scan * 0.14,
        headPitch: -scan * 0.08,
        headYaw: scan * 0.78,
        maneFlare: 0.35 + scan * 0.55,
        tailLift: 0.20 + scan * 0.45,
        tailWave: t * TAU * 2,
        earTwitch: sin(t * TAU * 6) * scan,
        expression: scan > 0.25 ? 'fierce' : 'normal',
        blink: blinkWin(f, 118, 10),
      };
    }

    // 14. LOW STALK CREEP (144F, travel=68 — SILKY ZERO-SLIP STALK!)
    case 'low_stalk_creep': {
      const baseCx = 226;
      const period = 144;
      const scrollFn = (t) => pulsedWorldX(t, period, 68, 0.10, 0.14, 2);
      const worldX = (t) => scrollFn(t);
      const g = quadGait(f, worldX, baseCx, { period, phases: [0.00, 0.25, 0.50, 0.75], stanceFrac: 0.66, liftH: 9.5, reachBias: 1, impactDur: 14, dustScale: 0.40 });
      const cyc = f / period;
      const bob = sin(cyc * TAU * 2) * 0.90 + max(pairCushion(g.feet, 1, 3), pairCushion(g.feet, 0, 2)) * 0.75;
      const pitch = 0.14 + sin(cyc * TAU * 2 + 0.5) * 0.016;
      return {
        cx: baseCx, scrollX: scrollFn(f), feet: g.feet, dust: g.dust,
        crouch: 0.52, bodyDrop: bob,
        pitch, neckPitch: 0.18 - (pitch - 0.14) * 0.6, neckStretch: 6,
        headPitch: 0.04 - (pitch - 0.14) * 0.5, headOffsetY: -bob * 0.55,
        maneFlare: 0.55, tailLift: -0.06, tailWave: cyc * TAU * 2,
        expression: 'fierce',
      };
    }

    // 15. AGILE BACKSTEP EVADE (84F, travel=-64 — ZERO-SLIP AIRBORNE DODGE!)
    case 'agile_backstep_evade': {
      const baseCx = 228;
      const scrollFn = buildBeatWorldX([{ f0: 16, f1: 54, dist: -64, power: 1.15 }]);
      const feet = pinInPlaceFeet(baseCx, REST);
      let crouch = 0, airY = 0, bodyDrop = 0, pitch = 0, neckPitch = 0, echo = 0, stompWave = null, dust = [];
      if (f < 16) {
        const u = smooth(f / 16);
        crouch = u * 0.55; bodyDrop = u * 5; pitch = u * 0.10;
      } else if (f < 54) {
        const u = (f - 16) / 38;
        const arc = pow(sin(u * PI), 0.72);
        airY = arc * 26;
        pitch = mix(0.10, -0.18, arc);
        for (let i = 0; i < 4; i++) {
          feet[i].lift = arc * (i % 2 === 1 ? 26 : 22);
          feet[i].x += sin(u * PI) * (i % 2 === 1 ? 8 : -6);
        }
        echo = 0;
      } else if (f < 72) {
        const u = (f - 54) / 18;
        crouch = (1 - u) * 0.42;
        bodyDrop = pow(1 - u, 1.8) * 8.5;
        stompWave = { x: baseCx + 10, y: GROUND_Y, life: 1 - u, scale: 0.95 };
        dust = [{ x: baseCx + 28, y: GROUND_Y, r: 10, life: 1 - u, cracks: true }];
      }
      return {
        cx: baseCx, scrollX: scrollFn(f), feet, dust, crouch, airY, bodyDrop, pitch, neckPitch,
        maneFlare: 0.85, tailLift: 0.65, tailWave: (f / 84) * TAU * 3,
        expression: f > 76 ? 'normal' : 'fierce', echo, stompWave,
      };
    }

    // 16. DUST SKID BRAKE (96F, travel=108 — SKID(ok))
    case 'dust_skid_brake': {
      const baseCx = 222;
      const scrollFn = buildBeatWorldX([
        { f0: 0,  f1: 28, dist: 72, power: 1.0 },
        { f0: 28, f1: 72, dist: 36, power: 0.52 },
      ]);
      const worldX = (t) => scrollFn(t);
      if (f < 28) {
        const g = quadGait(f, worldX, baseCx, { period: 24, phases: [0.0, 0.50, 0.15, 0.64], stanceFrac: 0.42, liftH: 19, reachBias: 5, impactDur: 6, dustScale: 1.2 });
        return {
          cx: baseCx, scrollX: scrollFn(f), feet: g.feet, dust: g.dust,
          crouch: 0.25, pitch: 0.08, neckPitch: 0.12, maneFlare: 0.90, tailLift: 0.80,
          expression: 'fierce', echo: 0,
        };
      }
      const u = clamp((f - 28) / 44, 0, 1);
      const rec = f >= 72 ? smooth((f - 72) / 24) : 0;
      const brake = (1 - rec) * sin(min(1, u * 1.4) * PI * 0.6);
      const feet = pinInPlaceFeet(baseCx, REST, [10 * brake, 14 * brake, 10 * brake, 16 * brake]);
      return {
        cx: baseCx, scrollX: scrollFn(f), feet,
        crouch: 0.42 * (1 - rec), bodyDrop: 5.5 * (1 - rec),
        pitch: -0.20 * (1 - rec), neckPitch: -0.18 * (1 - rec),
        maneFlare: 0.92, tailLift: 0.30,
        dust: f < 68 ? [{ x: baseCx + 42, y: GROUND_Y, r: 12, life: 1 - u * 0.7, cracks: true }, { x: baseCx - 20, y: GROUND_Y, r: 9, life: 1 - u * 0.7 }] : [],
        expression: rec > 0.6 ? 'normal' : 'fierce',
      };
    }

    // 17. AMBUSH ZERO BURST (104F, travel=184 — ZERO-SLIP!)
    case 'ambush_zero_burst': {
      const baseCx = 204;
      const scrollFn = buildBeatWorldX([
        { f0: 28, f1: 47, dist: 42, power: 1.48 },
        { f0: 47, f1: 66, dist: 46, power: 1.32 },
        { f0: 66, f1: 85, dist: 48, power: 1.32 },
        { f0: 85, f1: 104, dist: 48, power: 1.32 },
      ]);
      const cxOf = (t) => t < 28 ? baseCx : mix(baseCx, 224, smooth(clamp((t - 28) / 28, 0, 1)));
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      if (f < 28) {
        const u = smooth(f / 28);
        return {
          cx, scrollX: 0, feet: pinInPlaceFeet(baseCx, REST),
          crouch: 0.74 + u * 0.08, bodyDrop: 4 + u * 2, pitch: 0.16, neckPitch: 0.18, neckStretch: 5,
          maneFlare: 0.75 + u * 0.25, tailLift: 0.15, expression: 'fierce',
        };
      }
      // Smooth world-locked 4-stride sprint bursts over F28..104 (zero IK overstretch!)
      const stepsH0 = [{ liftF: 31, landF: 43, bias: 4, liftH: 18 }, { liftF: 52, landF: 64, bias: 4, liftH: 18 }, { liftF: 73, landF: 85, bias: 4, liftH: 18 }, { liftF: 91, landF: 102, bias: 2, liftH: 17 }];
      const stepsH2 = [{ liftF: 33, landF: 45, bias: 4, liftH: 18 }, { liftF: 54, landF: 66, bias: 4, liftH: 18 }, { liftF: 75, landF: 87, bias: 4, liftH: 18 }, { liftF: 93, landF: 103, bias: 2, liftH: 17 }];
      const stepsF1 = [{ liftF: 28, landF: 40, bias: 6, liftH: 20 }, { liftF: 49, landF: 61, bias: 6, liftH: 20 }, { liftF: 70, landF: 82, bias: 6, liftH: 20 }, { liftF: 89, landF: 100, bias: 4, liftH: 19 }];
      const stepsF3 = [{ liftF: 30, landF: 42, bias: 6, liftH: 21 }, { liftF: 51, landF: 63, bias: 6, liftH: 21 }, { liftF: 72, landF: 84, bias: 6, liftH: 21 }, { liftF: 91, landF: 102, bias: 4, liftH: 20 }];
      const feet = [
        worldLockedScheduledFoot(f, worldX, cx, stepsH0, REST[0], { initPinF: 0, impactDur: 7 }),
        worldLockedScheduledFoot(f, worldX, cx, stepsF1, REST[1], { initPinF: 0, impactDur: 7 }),
        worldLockedScheduledFoot(f, worldX, cx, stepsH2, REST[2], { initPinF: 0, impactDur: 7 }),
        worldLockedScheduledFoot(f, worldX, cx, stepsF3, REST[3], { initPinF: 0, impactDur: 7 }),
      ];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.2);
      const sf = f - 28;
      const launchEase = smooth(clamp(sf / 18, 0, 1));
      const p = (sf / 24) % 1;
      const extWave = sin(p * TAU);
      const cF = pairCushion(feet, 1, 3);
      const cH = pairCushion(feet, 0, 2);
      // Smooth continuous crouch rise & aerial suspension (ZERO 28px F28 step snap!)
      const airY = launchEase * pow(max(0, sin((p - 0.12) * TAU)), 1.35) * 4.8;
      const bodyDrop = mix(6.0, cF * 2.6 + cH * 1.7 - max(0, extWave) * 1.6, launchEase);
      const pitch = mix(0.16, 0.07 + cos(p * TAU) * 0.06, launchEase);
      return {
        cx, scrollX: scrollFn(f), feet, dust: imp.dust,
        crouch: mix(0.82, 0.20, launchEase), airY, bodyDrop,
        spineStretch: launchEase * clamp(extWave * 0.10, -0.08, 0.11),
        pitch, neckPitch: mix(0.18, -pitch * 0.5 + 0.09, launchEase), neckStretch: 5.2,
        headPitch: -pitch * 0.45 * launchEase, headOffsetY: -(bodyDrop - airY * 0.5) * 0.35 * launchEase,
        maneFlare: 0.96, tailLift: mix(0.15, 0.85, launchEase), tailWave: p * TAU * 2,
        expression: sf < 22 ? 'roar' : 'fierce',
        echo: 0,
        stompWave: sf < 12 ? { x: baseCx - 28, y: GROUND_Y, life: 1 - sf / 12, scale: 1.15 } : null,
      };
    }

    // 18. GULLY VAULT LEAP (96F, travel=116 — ZERO-SLIP AIRBORNE VAULT!)
    case 'gully_vault_leap': {
      const baseCx = 216;
      const scrollFn = buildBeatWorldX([{ f0: 22, f1: 66, dist: 116, power: 1.05 }]);
      const feet = pinInPlaceFeet(baseCx, REST);
      let crouch = 0, airY = 0, bodyDrop = 0, pitch = 0, neckPitch = 0, echo = 0, stompWave = null, dust = [];
      if (f < 22) {
        const u = smooth(f / 22);
        crouch = u * 0.68; bodyDrop = u * 5; pitch = u * 0.16;
      } else if (f < 66) {
        const u = (f - 22) / 44;
        const arc = pow(sin(u * PI), 0.72);
        airY = arc * 38;
        pitch = mix(0.14, -0.26, sin(u * PI * 0.55)) + (u > 0.55 ? (u - 0.55) * 0.85 : 0);
        neckPitch = mix(0.10, -0.14, arc);
        for (let i = 0; i < 4; i++) {
          feet[i].lift = arc * (i % 2 === 1 ? 40 : 34);
          feet[i].x += sin(u * PI) * (i % 2 === 1 ? 14 : -14);
        }
        echo = 0;
      } else if (f < 84) {
        const u = (f - 66) / 18;
        crouch = (1 - u) * 0.55; bodyDrop = pow(1 - u, 1.7) * 10;
        pitch = mix(0.14, 0, smooth(u));
        stompWave = { x: baseCx + 24, y: GROUND_Y, life: 1 - u, scale: 1.25 };
        dust = [{ x: baseCx + 36, y: GROUND_Y, r: 12, life: 1 - u, cracks: true }];
      }
      return {
        cx: baseCx, scrollX: scrollFn(f), feet, dust, crouch, airY, bodyDrop, pitch, neckPitch,
        maneFlare: 0.90, tailLift: 0.72, tailWave: (f / 96) * TAU * 3,
        expression: f >= 24 && f < 60 ? 'roar' : (f > 88 ? 'normal' : 'fierce'), echo, stompWave,
      };
    }

    // 19. WATERHOLE SWIM (120F, travel=96 — INVARIANT #14 STRICT FORWARD-STROKE!)
    case 'waterhole_swim': {
      const cx = 224;
      const p = f / 120;
      const bob = sin(p * TAU * 2);
      const feet = [
        swimForwardLeg(cx, REST[0], p + 0.00, 18),
        swimForwardLeg(cx, REST[1], p + 0.50, 20),
        swimForwardLeg(cx, REST[2], p + 0.50, 18),
        swimForwardLeg(cx, REST[3], p + 0.00, 20),
      ];
      return {
        cx, scrollX: p * 96, feet,
        bodyDrop: 10 + bob * 3.0, pitch: -0.06 + bob * 0.04,
        neckPitch: -0.26 - bob * 0.04, headPitch: 0.04 + bob * 0.03,
        maneFlare: 0.45, tailLift: 0.15, tailWave: p * TAU * 3,
        expression: 'normal',
        water: { surfaceY: GROUND_Y - 38, swim: true, wake: 0.85, bowWave: 0.78 },
      };
    }

    // 20. MUD & WATER 3D BODY SHAKE (116F — INVARIANT #11 & #14!)
    case 'mud_water_shake': {
      const baseCx = 226;
      let crouch = 0, bodyDrop = 0, pitch = 0, arch = 0, neckPitch = 0, headPitch = 0;
      let headYaw = 0, headYawVel = 0, bodyTwist = 0, bodyTwistPhase = 0, spray = 0, expr = 'normal', steam = 0;
      if (f < 20) {
        const u = smooth(f / 20);
        crouch = u * 0.35; bodyDrop = u * 4; pitch = u * 0.08;
      } else if (f < 90) {
        const u = (f - 20) / 70;
        const env = sin(u * PI);
        const w = sin(u * PI * 4.5);
        crouch = (1 - env * 0.4) * 0.25;
        bodyDrop = sin(u * PI * 9) * 2.2 * env;
        pitch = w * 0.08 * env;
        arch = sin(u * PI * 4.5 - 0.7) * 0.20 * env;
        neckPitch = w * 0.15 * env;
        headPitch = sin(u * PI * 4.5 - 0.5) * 0.13 * env;
        headYaw = clamp(abs(w) * 1.24 * env, 0, 1.30);
        headYawVel = cos(u * PI * 4.5) * 0.38 * env;
        bodyTwist = env;
        bodyTwistPhase = u * PI * 4.5;
        spray = env * 0.96;
        expr = 'fierce';
      } else {
        const u = smooth((f - 90) / 26);
        steam = win(f, 92, 98, 108, 115) * 0.72;
        expr = u > 0.55 ? 'normal' : 'fierce';
      }
      return {
        cx: baseCx, feet: pinInPlaceFeet(baseCx, REST),
        crouch, bodyDrop, pitch, arch, neckPitch, headPitch, headYaw, headYawVel, bodyTwist, bodyTwistPhase,
        maneFlare: 0.72, tailLift: 0.35, tailWave: (f / 116) * TAU * 4,
        expression: expr, steam,
        water: { shakeOnly: true, shakeSpray: spray },
      };
    }

    // 21. MARSH AMBUSH LUNGE (104F, travel=108 — ZERO-SLIP!)
    case 'marsh_ambush_lunge': {
      const baseCx = 204;
      const scrollFn = buildBeatWorldX([
        { f0: 0,  f1: 20, dist: 32, power: 1.25 },
        { f0: 20, f1: 42, dist: 38, power: 1.35 },
        { f0: 42, f1: 60, dist: 38, power: 1.45 },
      ]);
      const cxOf = (t) => {
        if (t < 60) return mix(baseCx, 224, smooth(t / 60));
        if (t < 82) return mix(224, 218, (t - 60) / 22);
        return mix(218, baseCx, smooth((t - 82) / 22));
      };
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      const feet = [
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 10, landF: 26, bias: 4, liftH: 17 }, { liftF: 40, landF: 55, bias: 2, liftH: 18 }, { liftF: 84, landF: 98, bias: 0, liftH: 12 }], REST[0], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 2,  landF: 18, bias: 6, liftH: 19 }, { liftF: 32, landF: 48, bias: 6, liftH: 19 }, { liftF: 50, landF: 60, bias: 6, liftH: 18 }, { liftF: 86, landF: 100, bias: 0, liftH: 12 }], REST[1], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 14, landF: 30, bias: 4, liftH: 17 }, { liftF: 44, landF: 58, bias: 2, liftH: 18 }, { liftF: 88, landF: 102, bias: 0, liftH: 12 }], REST[2], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 6,  landF: 22, bias: 6, liftH: 19 }, { liftF: 36, landF: 52, bias: 6, liftH: 19 }, { liftF: 82, landF: 96, bias: 0, liftH: 12 }], REST[3], { initPinF: 0 }),
      ];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.1);
      const isClamp = f >= 60 && f < 82;
      const clampU = isClamp ? (f - 60) / 22 : 0;
      return {
        cx, scrollX: scrollFn(f), feet, dust: imp.dust,
        crouch: f < 60 ? 0.34 : mix(0.36, 0, clamp((f - 82) / 22, 0, 1)),
        bodyDrop: imp.frontImpact * 5.5 + (isClamp ? (1 - clampU) * 4.0 : 0),
        pitch: f < 60 ? 0.14 : (isClamp ? 0.16 : mix(0.16, 0, clamp((f - 82) / 22, 0, 1))),
        neckPitch: f < 60 ? 0.16 : 0.10, neckStretch: f < 60 ? 10 : (isClamp ? 10 * (1 - clampU) : 0),
        headPitch: isClamp ? 0.16 * (1 - clampU) : 0,
        maneFlare: 0.94, tailLift: 0.80,
        expression: f >= 36 && f < 60 ? 'bite' : (isClamp ? 'fierce' : (f > 96 ? 'normal' : 'fierce')),
        biteSnap: isClamp ? clamp(1 - clampU * 1.4, 0, 1) : 0,
        echo: 0,
        water: { surfaceY: GROUND_Y - 16, wake: 0.8, splashBurst: f < 72 ? clamp(1 - abs(f - 54) / 36, 0.25, 1.0) : 0.15, splashX: cx + 26 },
      };
    }

    // 22. JAW CLAMP BACKWARD CARCASS DRAG (120F, travel=-60 — ZERO-SLIP!)
    case 'jaw_clamp_drag': {
      const baseCx = 230;
      const scrollFn = buildBeatWorldX([
        { f0: 28, f1: 54, dist: -20, power: 1.4 },
        { f0: 54, f1: 80, dist: -20, power: 1.4 },
        { f0: 80, f1: 106, dist: -20, power: 1.4 },
      ]);
      const cxOf = (t) => t < 26 ? mix(baseCx, 240, smooth(t / 26)) : (t < 106 ? mix(240, 222, (t - 26) / 80) : mix(222, baseCx, smooth((t - 106) / 14)));
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      const feet = [
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 32, landF: 46, bias: -4, liftH: 14 }, { liftF: 68, landF: 82, bias: -4, liftH: 14 }, { liftF: 96, landF: 110, bias: 0, liftH: 12 }], REST[0], { initPinF: 0, dir: -1 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 8,  landF: 24, bias: 4,  liftH: 14 }, { liftF: 44, landF: 58, bias: -4, liftH: 14 }, { liftF: 80, landF: 94, bias: -2, liftH: 14 }, { liftF: 106, landF: 118, bias: 0, liftH: 12 }], REST[1], { initPinF: 0, dir: -1 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 40, landF: 54, bias: -4, liftH: 14 }, { liftF: 76, landF: 90, bias: -4, liftH: 14 }, { liftF: 102, landF: 116, bias: 0, liftH: 12 }], REST[2], { initPinF: 0, dir: -1 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 10, landF: 25, bias: 4,  liftH: 14 }, { liftF: 52, landF: 66, bias: -4, liftH: 14 }, { liftF: 86, landF: 100, bias: -2, liftH: 14 }, { liftF: 108, landF: 119, bias: 0, liftH: 12 }], REST[3], { initPinF: 0, dir: -1 }),
      ];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 0.95);
      const pulling = f >= 26 && f < 106;
      const tug = pulling ? sin(((f - 26) / 80) * PI * 3) : 0;
      return {
        cx, scrollX: scrollFn(f), feet, dust: imp.dust,
        crouch: pulling ? 0.50 : (f < 26 ? smooth(f / 26) * 0.45 : mix(0.50, 0, smooth((f - 106) / 14))),
        bodyDrop: imp.maxImpact * 4.0 + abs(tug) * 2.5,
        pitch: pulling ? -0.06 - abs(tug) * 0.06 : 0.08,
        neckPitch: pulling ? 0.14 : 0.08, neckStretch: pulling ? 10 : 4,
        headPitch: pulling ? 0.10 + tug * 0.04 : 0,
        maneFlare: 0.88, tailLift: 0.20,
        expression: f >= 10 && f < 26 ? 'bite' : 'fierce',
        biteSnap: f >= 26 && f < 36 ? 1 - (f - 26) / 10 : 0,
      };
    }

    // 23. NECK THRASH RIP (96F, hit=28)
    case 'neck_thrash_rip': {
      const baseCx = 224;
      let crouch = 0.25, pitch = 0.08, neckPitch = 0.08, headPitch = 0.06, headYaw = 0, headYawVel = 0, expr = 'fierce', biteSnap = 0, shake = null;
      if (f < 28) {
        const u = smooth(f / 28);
        crouch = u * 0.38; pitch = u * 0.14; neckPitch = u * 0.16; expr = u > 0.35 ? 'bite' : 'fierce';
      } else if (f < 78) {
        const u = (f - 28) / 50;
        const w = sin(u * PI * 3.5);
        crouch = 0.38; pitch = 0.12 + w * 0.08; neckPitch = 0.14 + w * 0.18;
        headPitch = 0.10 + sin(u * PI * 7) * 0.08;
        headYaw = clamp(abs(w) * 1.28, 0, 1.32);
        headYawVel = cos(u * PI * 3.5) * 0.42;
        expr = 'fierce';
        biteSnap = f < 38 ? 1 - (f - 28) / 10 : (abs(w) > 0.8 ? (abs(w) - 0.8) * 3.2 : 0);
        shake = { x: w * 3.2, y: abs(w) * 2.0 };
      } else {
        const u = smooth((f - 78) / 18);
        crouch = mix(0.38, 0, u); pitch = mix(0.12, 0, u); neckPitch = mix(0.14, 0, u); headPitch = mix(0.10, 0, u);
        expr = u > 0.6 ? 'normal' : 'fierce';
      }
      return {
        cx: baseCx, feet: pinInPlaceFeet(baseCx, REST),
        crouch, pitch, neckPitch, headPitch, headYaw, headYawVel,
        maneFlare: 0.96, tailLift: 0.78, tailWave: (f / 96) * TAU * 4,
        expression: expr, biteSnap, shake,
      };
    }

    // 24. LEAPING THROAT CLAMP (96F, travel=92, hit=50 — ZERO-SLIP!)
    case 'leaping_throat_clamp': {
      const baseCx = 214;
      const scrollFn = buildBeatWorldX([{ f0: 22, f1: 50, dist: 92, power: 1.15 }]);
      const feet = pinInPlaceFeet(baseCx, REST);
      let crouch = 0, airY = 0, bodyDrop = 0, pitch = 0, neckPitch = 0, neckStretch = 0, headPitch = 0;
      let expr = 'fierce', biteSnap = 0, echo = 0, stompWave = null, dust = [];
      if (f < 22) {
        const u = smooth(f / 22);
        crouch = u * 0.65; bodyDrop = u * 5; pitch = u * 0.14;
      } else if (f < 50) {
        const u = (f - 22) / 28;
        const arc = pow(sin(u * PI), 0.72);
        airY = arc * 32;
        pitch = mix(0.10, -0.22, sin(u * PI * 0.6)) + (u > 0.6 ? (u - 0.6) * 0.7 : 0);
        neckStretch = arc * 12;
        for (let i = 0; i < 4; i++) {
          feet[i].lift = arc * 34;
          feet[i].x += sin(u * PI) * (i % 2 === 1 ? 12 : -12);
        }
        expr = u > 0.25 ? 'bite' : 'roar';
        echo = 0;
      } else if (f < 74) {
        const u = (f - 50) / 24;
        crouch = mix(0.48, 0.22, smooth(u));
        bodyDrop = pow(1 - u, 1.7) * 9.0;
        pitch = 0.12 * (1 - u); headPitch = 0.16 * (1 - u);
        expr = 'fierce'; // CLENCHED SHUT ON F50 IMPACT!
        biteSnap = clamp(1 - u * 1.35, 0, 1);
        stompWave = { x: baseCx + 28, y: GROUND_Y, life: 1 - u, scale: 1.15 };
        dust = [{ x: baseCx + 34, y: GROUND_Y, r: 11, life: 1 - u, cracks: true }];
      } else {
        const u = smooth((f - 74) / 22);
        crouch = mix(0.22, 0, u); expr = u > 0.6 ? 'normal' : 'fierce';
      }
      return {
        cx: baseCx, scrollX: scrollFn(f), feet, dust, crouch, airY, bodyDrop, pitch, neckPitch, neckStretch, headPitch,
        maneFlare: 0.96, tailLift: 0.82, expression: expr, biteSnap, echo, stompWave,
      };
    }

    // 25. SHOULDER BARGE RAM (96F, travel=96, hit=40 — ZERO-SLIP!)
    case 'shoulder_barge_ram': {
      const baseCx = 206;
      const scrollFn = buildBeatWorldX([
        { f0: 12, f1: 26, dist: 38, power: 1.4 },
        { f0: 26, f1: 40, dist: 46, power: 1.55 },
        { f0: 40, f1: 56, dist: 12, power: 0.7 },
      ]);
      const cxOf = (t) => t < 12 ? mix(baseCx, 200, smooth(t / 12)) : (t < 40 ? mix(200, 224, smooth((t - 12) / 28)) : mix(224, baseCx, smooth((t - 40) / 56)));
      const worldX = (t) => scrollFn(t) + (cxOf(t) - baseCx);
      const cx = cxOf(f);

      const feet = [
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 14, landF: 25, bias: 6, liftH: 18 }, { liftF: 29, landF: 39, bias: 6, liftH: 18 }, { liftF: 52, landF: 68, bias: 0, liftH: 13 }], REST[0], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 12, landF: 23, bias: 8, liftH: 19 }, { liftF: 27, landF: 38, bias: 8, liftH: 19 }, { liftF: 62, landF: 78, bias: 0, liftH: 13 }], REST[1], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 16, landF: 27, bias: 6, liftH: 18 }, { liftF: 31, landF: 41, bias: 6, liftH: 18 }, { liftF: 58, landF: 74, bias: 0, liftH: 13 }], REST[2], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 14, landF: 25, bias: 8, liftH: 19 }, { liftF: 29, landF: 40, bias: 8, liftH: 19 }, { liftF: 68, landF: 84, bias: 0, liftH: 13 }], REST[3], { initPinF: 0 }),
      ];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.3);
      const hitU = f >= 40 && f < 62 ? (f - 40) / 22 : -1;
      return {
        cx, scrollX: scrollFn(f), feet, dust: imp.dust,
        crouch: f < 40 ? 0.36 : mix(0.36, 0, clamp((f - 58) / 38, 0, 1)),
        bodyDrop: imp.frontImpact * 6.5 + (hitU >= 0 ? (1 - hitU) * 5.0 : 0),
        pitch: f < 40 ? 0.18 : (hitU >= 0 ? mix(0.18, -0.06, hitU) : mix(-0.06, 0, clamp((f - 62) / 34, 0, 1))),
        neckPitch: f < 40 ? 0.24 : 0.04, headPitch: f < 40 ? 0.24 : 0.04,
        maneFlare: 1.0, tailLift: 0.84,
        expression: 'fierce',
        biteSnap: hitU >= 0 ? clamp(1 - hitU * 1.5, 0, 1) : 0,
        echo: f >= 14 && f < 40 ? 0.62 : 0,
        stompWave: hitU >= 0 ? { x: feet[3].x + 6, y: GROUND_Y, life: 1 - hitU, scale: 1.25 } : null,
        shake: hitU >= 0 ? { x: (1 - hitU) * 5.5, y: (1 - hitU) * 3.5 } : null,
      };
    }

    // 26. PACK FEINT -> FAST 2-SNAP BITE (100F, hit=62)
    case 'pack_feint_snap': {
      const baseCx = 218;
      const cxOf = (t) => {
        if (t < 20) return mix(baseCx, baseCx + 12, sin((t / 20) * PI));
        if (t < 46) return mix(baseCx, baseCx + 18, sin(((t - 20) / 26) * PI));
        if (t < 76) return mix(baseCx, baseCx + 24, sin(((t - 46) / 30) * PI));
        return baseCx;
      };
      const worldX = (t) => cxOf(t) - baseCx;
      const cx = cxOf(f);
      const feet = [
        worldLockedScheduledFoot(f, worldX, cx, [], REST[0], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 28, landF: 40, bias: 6, liftH: 14 }, { liftF: 52, landF: 62, bias: 6, liftH: 15 }, { liftF: 76, landF: 90, bias: 0, liftH: 12 }], REST[1], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [], REST[2], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 30, landF: 41, bias: 6, liftH: 15 }, { liftF: 54, landF: 62, bias: 6, liftH: 16 }, { liftF: 78, landF: 92, bias: 0, liftH: 12 }], REST[3], { initPinF: 0 }),
      ];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.0);
      const snap1 = f >= 40 && f < 49;
      const snap2 = f >= 61 && f < 74;
      return {
        cx, feet, dust: imp.dust,
        crouch: 0.30 * (1 - smooth(clamp((f - 78) / 22, 0, 1))),
        bodyDrop: imp.frontImpact * 4.5,
        pitch: 0.12 * (1 - smooth(clamp((f - 78) / 22, 0, 1))),
        neckStretch: (f >= 32 && f < 46) || (f >= 54 && f < 70) ? 11 : 2,
        maneFlare: 0.92, tailLift: 0.76,
        expression: (f >= 32 && f < 40) || (f >= 53 && f < 61) ? 'bite' : (f > 90 ? 'normal' : 'fierce'),
        biteSnap: snap1 ? 1 - (f - 40) / 9 : (snap2 ? 1 - (f - 61) / 13 : 0),
      };
    }

    // 27. REARING FORE-PAW RAKE WITH OHTANI-GRADE RIBBON (96F, hit=42 — Z=3 OPAQUE NEAR ARM!)
    case 'ohtani_forepaw_rake': {
      const baseCx = 224;
      const feet = pinInPlaceFeet(baseCx, REST);
      let rear = 0, bodyDrop = 0, pitch = 0, neckPitch = 0, clawsOut = 0, expr = 'fierce', paws = null, swipeTrail = null, chalkBursts = null, shake = null;
      if (f < 26) {
        const u = smooth(f / 26);
        rear = u * 0.78;
        clawsOut = u;
        paws = [
          { x: baseCx + 36, y: GROUND_Y - 102, ang: -0.25, weight: u },
          { x: baseCx + 42, y: GROUND_Y - 138, ang: -0.75, weight: u },
        ];
        expr = u > 0.4 ? 'roar' : 'fierce';
      } else if (f < 48) {
        const u = (f - 26) / 22;
        const swing = pow(smooth(u), 0.72);
        rear = mix(0.78, 0.62, u);
        clawsOut = 1.0;
        // Outward sweeping predator crescent IN FRONT OF FACE & CHEST (never cutting across own ribs!)
        const px = mix(baseCx + 42, baseCx + 74, swing) + sin(swing * PI) * 24;
        const py = mix(GROUND_Y - 138, GROUND_Y - 44, swing) - sin(swing * PI) * 10;
        paws = [
          { x: baseCx + 28, y: GROUND_Y - 96, ang: 0.15, weight: 1 },
          { x: px, y: py, ang: mix(-0.75, 0.85, swing), weight: 1 },
        ];
        swipeTrail = { legIdx: 3, fStart: 28, fEnd: 46, width: 16, life: clamp(1 - max(0, (f - 42) / 14), 0, 1), apex: f >= 40 && f <= 46, apexScale: 0.95 };
        if (f >= 40 && f <= 52) {
          chalkBursts = [{ x: baseCx - 30, y: GROUND_Y, r: 12, life: 1 - (f - 40) / 12, seed: 13 }];
          shake = { x: (1 - (f - 40) / 12) * 4.2, y: (1 - (f - 40) / 12) * 2.8 };
        }
        expr = 'roar';
      } else if (f < 66) {
        const u = (f - 48) / 18;
        rear = mix(0.62, 0.25, smooth(u));
        paws = [
          { x: baseCx + 38, y: mix(GROUND_Y - 96, GROUND_Y - 22, smooth(u)), ang: 0.25, weight: 1 - smooth(u) },
          { x: mix(baseCx + 74, baseCx + 42, smooth(u)), y: mix(GROUND_Y - 44, GROUND_Y - 18, smooth(u)), ang: 0.5, weight: 1 - smooth(u) },
        ];
        if (f < 58) swipeTrail = { legIdx: 3, fStart: 28, fEnd: 46, width: 16, life: 1 - (f - 48) / 10 };
        expr = 'fierce';
      } else {
        const u = smooth((f - 66) / 30);
        rear = mix(0.25, 0, u);
        bodyDrop = f < 74 ? (1 - (f - 66) / 8) * 5.5 : 0;
        expr = u > 0.65 ? 'normal' : 'fierce';
      }
      return {
        cx: baseCx, feet, paws, rear, bodyDrop, pitch, neckPitch, clawsOut,
        maneFlare: 1.0, tailLift: 0.65, expression: expr, swipeTrail, chalkBursts, shake,
      };
    }

    // 28. FRONT-PAW PIN -> 1,100 PSI EXECUTION CRUSH (112F, hit=68)
    case 'bone_pin_crush': {
      const baseCx = 222;
      const feet = pinInPlaceFeet(baseCx, REST);
      let crouch = 0, bodyDrop = 0, pitch = 0, neckPitch = 0, neckStretch = 0, headPitch = 0, expr = 'fierce', biteSnap = 0, stompWave = null, dust = [];
      if (f < 26) {
        const u = smooth(f / 26);
        feet[3].lift = sin(u * PI * 0.85) * 32;
        feet[3].x = baseCx + REST[3] + u * 16;
        pitch = -u * 0.14; expr = 'roar';
      } else if (f < 38) {
        const u = (f - 26) / 12;
        feet[3].x = baseCx + REST[3] + 16;
        bodyDrop = (1 - u) * 6.0;
        stompWave = { x: feet[3].x, y: GROUND_Y, life: 1 - u, scale: 1.08 };
        dust = [{ x: feet[3].x, y: GROUND_Y, r: 10, life: 1 - u, cracks: true }];
      } else if (f < 68) {
        const u = smooth((f - 38) / 30);
        feet[3].x = baseCx + REST[3] + 16;
        crouch = u * 0.68; pitch = u * 0.28; neckPitch = u * 0.34; neckStretch = u * 12; headPitch = u * 0.24;
        expr = u > 0.4 ? 'bite' : 'fierce';
      } else if (f < 88) {
        const u = (f - 68) / 20;
        feet[3].x = baseCx + REST[3] + 16;
        crouch = 0.68; pitch = 0.28; neckPitch = 0.34; neckStretch = 12; headPitch = 0.30 - u * 0.08;
        expr = 'fierce'; // 100% CLENCHED SHUT!
        biteSnap = clamp(1 - u * 1.3, 0, 1);
      } else {
        const u = smooth((f - 88) / 24);
        feet[3].x = mix(baseCx + REST[3] + 16, baseCx + REST[3], u);
        feet[3].lift = pow(sin(u * PI), 0.72) * 14;
        crouch = mix(0.68, 0, u); pitch = mix(0.28, 0, u); neckPitch = mix(0.34, 0, u); neckStretch = mix(12, 0, u); headPitch = mix(0.22, 0, u);
        expr = u > 0.65 ? 'normal' : 'fierce';
      }
      return {
        cx: baseCx, feet, dust, crouch, bodyDrop, pitch, neckPitch, neckStretch, headPitch,
        maneFlare: 0.94, tailLift: 0.72, expression: expr, biteSnap, stompWave,
      };
    }

    // 29. BULL-NECK BRACE TANK (96F — ZERO-SLIP REAR BRACE STEP!)
    case 'bull_neck_brace_tank': {
      const baseCx = 230;
      const cxOf = (t) => t < 14 ? baseCx : (t < 46 ? mix(baseCx, 212, smooth((t - 14) / 32)) : mix(212, baseCx, smooth((t - 46) / 50)));
      const worldX = (t) => cxOf(t) - baseCx;
      const cx = cxOf(f);
      const feet = [
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 14, landF: 28, bias: -6, liftH: 14 }, { liftF: 56, landF: 74, bias: 0, liftH: 13 }], REST[0], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [], REST[1], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [{ liftF: 16, landF: 30, bias: -6, liftH: 14 }, { liftF: 62, landF: 80, bias: 0, liftH: 13 }], REST[2], { initPinF: 0 }),
        worldLockedScheduledFoot(f, worldX, cx, [], REST[3], { initPinF: 0 }),
      ];
      const imp = evaluateQuadImpact(feet, GROUND_Y, 1.0);
      const hitU = f >= 14 && f < 46 ? (f - 14) / 32 : -1;
      return {
        cx, feet, dust: imp.dust,
        crouch: hitU >= 0 ? sin(hitU * PI * 0.75) * 0.55 : mix(0.45, 0, clamp((f - 46) / 50, 0, 1)),
        bodyDrop: imp.hindImpact * 4.5 + (hitU >= 0 ? (1 - hitU) * 5.0 : 0),
        pitch: hitU >= 0 ? -0.14 * sin(hitU * PI * 0.7) : 0,
        maneFlare: 0.96, tailLift: 0.25,
        expression: hitU >= 0 && hitU < 0.5 ? 'hurt' : (f > 84 ? 'normal' : 'fierce'),
        furBounce: hitU >= 0 ? (1 - hitU) * 0.75 : 0,
        shake: hitU >= 0 ? { x: -(1 - hitU) * 4.5, y: (1 - hitU) * 2.2 } : null,
      };
    }

    // 30. WOUNDED LIMPING LOPE (144F, travel=60 — SMOOTH ASYMMETRIC LIMP, ZERO RATTLE!)
    case 'wounded_limp_lope': {
      const baseCx = 226;
      const period = 144;
      const scrollFn = (t) => pulsedWorldX(t, period, 60, 0.20, 0.22, 2);
      const worldX = (t) => scrollFn(t);
      const g = quadGait(f, worldX, baseCx, { period, phases: [0.00, 0.28, 0.54, 0.78], stanceFrac: 0.66, liftH: 8.5, reachBias: 1, impactDur: 16, dustScale: 0.45 });
      const p = f / 144;
      const limpDip = pow(max(0, sin(p * TAU * 2 - 0.6)), 1.5) * 3.6;
      const bodyDrop = limpDip + pairCushion(g.feet, 1, 3) * 1.8 + pairCushion(g.feet, 0, 2) * 1.0;
      return {
        cx: baseCx, scrollX: scrollFn(f), feet: g.feet, dust: g.dust,
        crouch: 0.30, bodyDrop,
        pitch: 0.06 + limpDip * 0.018, neckPitch: 0.12 + limpDip * 0.016, headPitch: 0.12,
        maneFlare: 0.15, tailLift: -0.18, tailWave: p * TAU,
        expression: p > 0.28 && p < 0.52 ? 'hurt' : 'tired',
        sigh: win(f, 80, 92, 114, 128) * 0.82,
        fatigue: max(fat, 0.85),
      };
    }

    // 31. LION PACK SURROUNDED VIGILANCE (136F — ZERO BLANK FRONT STARE!)
    case 'lion_pack_vigilance': {
      const baseCx = 228;
      let yaw = null, yawVel = 0, facing = 1, bodyDrop = 0, expr = 'fierce', stompWave = null, roarWave = null;
      const feet = pinInPlaceFeet(baseCx, REST);
      if (f < 24) {
        bodyDrop = sin((f / 24) * PI * 2) * 2.0;
      } else if (f < 44) {
        const u = (f - 24) / 20;
        yaw = smooth(u) * PI; yawVel = sin(u * PI) * 0.3;
        return { cx: baseCx, yaw, yawVel, feet: [{ lift: sin(u * PI) * 11 }, { lift: 0 }, { lift: 0 }, { lift: sin(u * PI) * 12 }], maneFlare: 1.0, tailLift: 0.82, expression: 'fierce', echo: 0 };
      } else if (f < 80) {
        facing = -1;
        const sf = f - 44;
        if (sf < 16) { feet[3].lift = sin((sf / 16) * PI) * 20; bodyDrop = -sin((sf / 16) * PI) * 4; }
        else if (sf < 26) { const b = (sf - 16) / 10; bodyDrop = (1 - b) * 5.5; stompWave = { x: baseCx + 34, y: GROUND_Y, life: 1 - b, scale: 0.96 }; expr = 'roar'; }
      } else if (f < 100) {
        const u = (f - 80) / 20;
        yaw = PI * (1 - smooth(u)); yawVel = -sin(u * PI) * 0.3;
        return { cx: baseCx, yaw, yawVel, feet: [{ lift: 0 }, { lift: sin(u * PI) * 12 }, { lift: sin(u * PI) * 11 }, { lift: 0 }], maneFlare: 1.0, tailLift: 0.82, expression: 'fierce', echo: 0 };
      } else {
        const u = (f - 100) / 36;
        const env = sin(u * PI);
        bodyDrop = -env * 4;
        expr = u < 0.72 ? 'roar' : 'fierce';
        if (u > 0.12 && u < 0.68) roarWave = { life: 1 - (u - 0.12) / 0.56, scale: 1.02 };
      }
      return { cx: baseCx, facing, feet, bodyDrop, maneFlare: 1.0, tailLift: 0.88, expression: expr, stompWave, roarWave, echo: 0 };
    }

    // 32. COLLAPSE FALL KO (120F — ALL 4 LEGS & CHIN VISIBLE ABOVE GROUND_Y!)
    case 'collapse_fall': {
      const baseCx = 222;
      let prone = 0, crouch = 0, bodyDrop = 0, pitch = 0, expr = 'hurt', blink = 0, stompWave = null, shake = null, sigh = 0;
      if (f < 30) {
        const u = smooth(f / 30);
        crouch = u * 0.45; bodyDrop = u * 6; pitch = -u * 0.10;
        if (f < 12) shake = { x: -4.2 * (1 - f / 12), y: 2.2 * (1 - f / 12) };
      } else if (f < 78) {
        const u = (f - 30) / 48;
        prone = pow(u, 1.5);
        crouch = mix(0.45, 0.20, prone);
        pitch = mix(-0.10, 0.18, prone);
        if (f >= 72) {
          const b = (f - 72) / 6;
          stompWave = { x: baseCx + 10, y: GROUND_Y, life: 1 - b * 0.4, scale: 1.25 };
          shake = { x: 0, y: (1 - b) * 6.5 };
        }
      } else {
        const u = (f - 78) / 42;
        prone = 1.0 - Math.exp(-u * 6.0) * abs(sin(u * PI * 2)) * 0.05;
        pitch = 0.18;
        expr = u > 0.35 ? 'tired' : 'hurt';
        blink = u > 0.52 ? 0.78 : 0.25;
        sigh = win(f, 88, 96, 108, 118) * 0.70;
        if (f < 92) stompWave = { x: baseCx + 10, y: GROUND_Y, life: 1 - (f - 78) / 14, scale: 1.20 };
      }
      return {
        cx: baseCx, prone, crouch, bodyDrop, pitch,
        maneFlare: 0.12, tailLift: -0.20, expression: expr, blink, stompWave, shake, sigh,
        fatigue: max(fat, prone * 0.9),
      };
    }

    // 33. FALLEN EXHAUST BREATH (144F)
    case 'fallen_exhaust_breath': {
      const t = f / 144;
      const br = sin(t * TAU * 2);
      return {
        cx: 222, prone: 0.98 + br * 0.02, pitch: 0.18 + br * 0.02,
        breath: br * 1.1, maneFlare: 0.10, tailLift: -0.20,
        expression: 'tired', blink: 0.62 + sin(t * TAU * 3) * 0.15,
        sigh: max(0, -br) * 0.72, fatigue: 1.0,
      };
    }

    // 34. ALPHA RESURRECTION RISE & WHOOP ROAR (136F)
    case 'alpha_rise_whoop': {
      const baseCx = 222;
      let prone = 1.0, crouch = 0, bodyDrop = 0, pitch = 0.18, neckPitch = 0, headPitch = 0, expr = 'tired', blink = 0.6, stompWave = null, roarWave = null;
      if (f < 20) {
        const u = f / 20;
        blink = mix(0.75, 0, smooth(u));
        expr = u > 0.6 ? 'fierce' : 'tired';
      } else if (f < 74) {
        const u = smooth((f - 20) / 54);
        prone = clamp(1 - u, 0, 1);
        crouch = sin(u * PI) * 0.45;
        pitch = mix(0.18, 0, u);
        expr = 'fierce'; blink = 0;
        if (f >= 38 && f < 52) stompWave = { x: baseCx + 24, y: GROUND_Y, life: 1 - (f - 38) / 14, scale: 0.92 };
      } else if (f < 118) {
        const u = (f - 74) / 44;
        const env = sin(u * PI);
        prone = 0; bodyDrop = -env * 5;
        pitch = -env * 0.16; neckPitch = -env * 0.28; headPitch = -env * 0.24;
        expr = u > 0.12 && u < 0.84 ? 'roar' : 'fierce'; blink = 0;
        if (u > 0.15 && u < 0.80) roarWave = { life: 1 - (u - 0.15) / 0.65, scale: 1.15 };
      } else {
        prone = 0; pitch = 0; blink = 0;
        expr = f > 128 ? 'normal' : 'fierce';
      }
      return {
        cx: baseCx, prone, crouch, bodyDrop, pitch, neckPitch, headPitch,
        maneFlare: mix(0.15, 1.0, 1 - prone), tailLift: mix(-0.18, 0.86, 1 - prone),
        expression: expr, blink, stompWave, roarWave,
      };
    }

    default:
      return null;
  }
}
