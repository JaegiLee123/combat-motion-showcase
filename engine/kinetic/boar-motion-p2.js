// Giant Eurasian / Korean Wild Boar (X Rank · 250 kg Sus scrofa ussuricus)
// PHASE 2 EXPANSION (+24 Motions -> Total 34 Motions across 6 Groups)
// Strictly enforces ALL 19 Quality Invariants:
//   - Zero-Slip World-Pinned Locomotion (`locomotion-physics.js`) + C2 smooth cushion on EVERY gait & combo!
//   - Strict forward-stroke swimming (`river_swim`: lower propulsion pushes BACK, upper recovery sweeps FORWARD!)
//   - Ground-visible folded hooved legs during collapse/prone/getup (ZERO underground disappearance!)
//   - True 33-angle 3D head-yaw shake & sweeping slashes (ZERO flat high-freq vibration!)

import { GROUND_Y, clamp, mix, smooth, win, asymBreath } from './boar-rig.js?v=20261221_092647_codex';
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

const REST = [-35, 39, -48, 26];

function blinkWin(f, start, dur = 11) {
  if (f < start || f > start + dur) return 0;
  const u = (f - start) / dur;
  return u < 0.42 ? smooth(u / 0.42) : smooth(1 - (u - 0.42) / 0.58);
}

// INVARIANT #14 STRICT FORWARD-STROKE SWIM CYCLE:
//   Lower underwater propulsion p ∈ [0, 0.56): pushes BACKWARD (+fwd -> -back) with lowest lift -> propels FORWARD!
//   Upper recovery p ∈ [0.56, 1.0): lifts HIGH and sweeps FORWARD (-back -> +fwd)!
function swimForwardLeg(cx, restOff, phase, amp = 18) {
  const p = ((phase % 1) + 1) % 1;
  if (p < 0.56) {
    const u = p / 0.56;
    return {
      x: cx + restOff + mix(amp, -amp, smooth(u)),
      lift: 5 + (1 - sin(u * PI)) * 4,
      toePitch: mix(-0.18, 0.26, u),
      planted: false,
    };
  }
  const u = (p - 0.56) / 0.44;
  return {
    x: cx + restOff + mix(-amp, amp, smooth(u)),
    lift: mix(9, 23, sin(u * PI)),
    toePitch: mix(0.26, -0.20, u),
    planted: false,
  };
}

function quadGait(f, worldXFn, cx, cfg) {
  const { period, phases, stanceFrac, liftH, reachBias = 2, dir = 1, impactDur = 9, dustScale = 1.0 } = cfg;
  const feet = REST.map((off, i) => {
    const isFront = i === 1 || i === 3;
    return worldLockedCyclicFoot(f, worldXFn, {
      cx, restOffset: off, period, phaseOffset: phases[i],
      stanceFrac: isFront ? stanceFrac : clamp(stanceFrac + 0.02, 0.36, 0.78),
      liftH: isFront ? liftH : liftH * 0.90,
      reachBias: dir * (isFront ? reachBias : reachBias * 0.72),
      toeScale: 0.20, dir, impactDur,
    });
  });
  return { feet, ...evaluateQuadImpact(feet, GROUND_Y, dustScale) };
}

export const BOAR_PHASE2_SHEETS = [
  // A. 표현 (+3 -> 총 6종)
  {
    id: 'rooting_sniff',
    name: '원반 코 흙 파헤치기 · 산악 냄새 탐색',
    group: '표현', n: 126, travel: 0, keys: [0, 26, 58, 92, 116],
    notes: ['경계 대기', '원반 코 지면 강하', '흙 파헤침·먼지 분출!', '표적 포착 급고개!', '전투 경계 고정'],
    line: '단단한 연골 원반 코로 산길의 흙과 낙엽을 파헤치며 냄새를 추적하다 적의 기척에 등강모를 세우고 고개를 쳐드는 생태 도입 동작.',
    use: '생태 소개 · 기척 포착 전환 컷',
    sfx: { 38: 'scrape', 66: 'snort' },
  },
  {
    id: 'mud_wallow_shake',
    name: '3D 진흙 갑옷 털어내기 (33각도 입체 회전)',
    group: '표현', n: 112, travel: 0, keys: [0, 22, 48, 76, 102],
    notes: ['털기 압축 준비', '어깨→등 전신 롤링!', '33각도 3D 두상 회전!', '외곽 포물선 진흙 비산', '갑옷 정돈 완료'],
    line: '진흙 목욕으로 송진·진흙 갑옷을 굳힌 뒤 33각도 3D 두상 회전과 굵은 몸통 롤링으로 실루엣 바깥 외곽으로만 진흙을 털어냅니다.',
    use: '등장 연출 · 진흙 갑옷 방어력 설명 컷',
    sfx: { 26: 'whoosh', 50: 'whoosh', 82: 'snort' },
  },
  {
    id: 'exhausted_pant',
    name: '극한 탈진 · 거친 헐떡임과 콧김',
    group: '표현', n: 132, travel: 0, keys: [0, 32, 66, 98, 122],
    notes: ['어깨 처짐 탈진', '깊은 들숨 흉곽 팽창', '입 벌려 거친 날숨!', '차가운 산악 콧김', '탈진 호흡 루프'],
    line: '장시간 혈전 끝에 고개와 꼬리가 낮게 처지고, 거칠게 헐떡이며 입과 콧구멍에서 16비트 바이엘 콧김이 피어오르는 극한 탈진 표현.',
    use: '후반 라운드 체력 소진 · 역전 직전 서스펜스 컷',
    sfx: { 62: 'snort' },
  },

  // B. 이동 (+5 -> 총 8종)
  {
    id: 'brisk_trot',
    name: '경계 속보 · 뻣뻣한 강모 리듬 트롯',
    group: '이동', n: 96, travel: 120, keys: [0, 24, 48, 72, 90],
    notes: ['대각 발굽 경쾌 접지', '어깨 방패 일정 높이', '무문워크 0.00px 속보', '꼬리 반기립 추격', '속보 루프 연결'],
    line: '보행과 전속 돌진 사이의 2박자 대각 속보(Trot). C² 완충과 머리 안정화로 250kg 체구가 흔들림 없이 빠르게 거리를 좁힙니다.',
    use: '거리 좁히기 · 중거리 압박 추격 씬',
    sfx: { 12: 'step', 36: 'step', 60: 'step', 84: 'step' },
  },
  {
    id: 'ridge_leap',
    name: '산악 바위·쓰러진 나무 장애물 돌파 도약',
    group: '이동', n: 88, travel: 112, keys: [0, 20, 42, 62, 80],
    notes: ['뒷발굽 압축 장전', '폭발 추진 이륙!', '공중 수평 체공!', 'F62 250kg 충격 착지!', '전진 자세 정렬'],
    line: '짧고 단단한 뒷다리로 쓰러진 나무와 바위를 단숨에 뛰어넘어 F62에 지면 균열과 함께 착지하는 1배속 실속 장애물 도약.',
    use: '지형 돌파 · 장애물 너머 기습 컷',
    sfx: { 20: 'whoosh', 62: 'stomp' },
  },
  {
    id: 'evade_hop_back',
    name: '4발굽 튕김 급후퇴 · 돌진 거리 재정렬',
    group: '이동', n: 78, travel: -58, keys: [0, 14, 34, 52, 70],
    notes: ['강타 감지 수축', '폭발 후방 백스텝!', '공중 균형 유지', '4발굽 착지 제동!', '돌진 거리 확보'],
    line: '맹수나 무기 타격을 감지하고 네 발굽을 튕겨 후방으로 빠진 뒤 즉시 재돌진 거리를 확보하는 민첩 후퇴.',
    use: '강타 회피 · 재돌진 전 거리 벌리기 컷',
    sfx: { 16: 'whoosh', 50: 'stomp' },
  },
  {
    id: 'braking_skid',
    name: '4발굽 산길 흙 파헤침 급제동 스키드',
    group: '이동', n: 88, travel: 98, keys: [0, 22, 38, 62, 80],
    notes: ['전속 질주 진입', '앞발굽 전방 삽입!', '낙엽·흙덩이 스키드!', '완전 제동 정지', '호흡 재정렬'],
    line: '시속 48km/h 폭주 중 네 갈라진 발굽을 산길에 박아 흙덩이와 가을 낙엽을 흩뿌리며 급정지하는 극적 브레이킹.',
    use: '돌진 회피 후 급정지 · 절벽 앞 제동 컷',
    sfx: { 24: 'stomp', 38: 'scrape' },
  },
  {
    id: 'circling_stalk',
    name: '측면 선회 경계 · 3cm 어깨 방패 노출 보행',
    group: '이동', n: 120, travel: 64, keys: [0, 30, 60, 90, 112],
    notes: ['어깨 방패 측면 과시', '낮은 머리 위협 보행', '무문워크 0.00px 선회', '등강모 100% 기립', '선회 루프'],
    line: '수컷 멧돼지들이 영역 다툼 직전 서로의 3cm 어깨 방패와 등강모 크기를 과시하며 낮게 맴도는 실제 야생 대치 보행.',
    use: '1:1 기싸움 · 강적 탐색전 컷',
    sfx: { 26: 'step', 86: 'step' },
  },

  // C. 수변 (+3 -> 총 3종: 정방향 4발굽 도하 + 진흙 늪지 폭발 돌파!)
  {
    id: 'stream_wade',
    name: '산악 계곡 얕은 여울 횡단 도섭',
    group: '수변', n: 120, travel: 88, keys: [0, 30, 60, 90, 112],
    notes: ['계곡물 진입', '물보라 4박자 도섭', '무문워크 수중 접지', '물결 가르며 전진', '여울 횡단 루프'],
    line: '가슴 아래까지 차오르는 차가운 산악 계곡물을 두꺼운 체구로 가르며 물보라를 일으키며 건너는 중량 도섭 보행.',
    use: '산악 계곡 이동 · 수변 조우 도입 씬',
    sfx: { 22: 'whoosh', 82: 'whoosh' },
  },
  {
    id: 'mud_splash_dash',
    name: '진흙 늪지 폭발 돌파 질주 · 물보라 기둥',
    group: '수변', n: 92, travel: 118, keys: [0, 20, 44, 62, 84],
    notes: ['진흙 늪 저자세', '진흙 기둥 폭발 질주!', '엄니 치켜든 쇄도!', 'F62 진흙 돌파 정점', '상륙 자세 복귀'],
    line: '늪지 진흙탕을 거침없이 뚫고 지나가며 거대한 진흙 물보라 기둥을 터뜨리는 폭발 수변 돌진.',
    use: '늪지 매복 돌파 · 야성미 폭발 하이라이트 컷',
    sfx: { 18: 'stomp', 44: 'stomp', 58: 'roar' },
  },
  {
    id: 'river_swim',
    name: '산악 강 정방향 4발굽 수중 도하 유영',
    group: '수변', n: 112, travel: 88, keys: [0, 28, 56, 84, 104],
    notes: ['강물 부력 진입', '앞·뒷발 후방 추진!', '원반 코 수면 위 유지', '교대 정방향 스트로크', '도하 루프 연결'],
    line: '실제로 수 km 강과 바다까지 헤엄쳐 건너는 멧돼지의 강력한 유영 능력. 하단 후방 추진·상단 회수의 100% 정방향 4발굽 스트로크.',
    use: '강 도하 추격 · 섬/계곡 횡단 씬',
    sfx: { 20: 'whoosh', 76: 'whoosh' },
  },

  // D. 공격 (+8 -> 총 11종)
  {
    id: 'wide_head_sweep',
    name: '좌우 3D 횡(橫) 쌍엄니 왕복 휩쓸기',
    group: '공격', n: 108, hit: 26, travel: 54, keys: [0, 16, 26, 55, 86],
    notes: ['우측 극압축 장전', 'F26 1타 정면 3D 폭발 횡베기!', '정면 포효 쌍엄니 섬광!', 'F55 2타 역방향 대각선 되치기!', '포효 경계 복귀'],
    line: '2보 전진 발굽 쿵! 스텝과 5프레임 초고속 채찍 가속으로 정면 3D 포효 쌍엄니 횡베기 → 역방향 대각선 되치기를 폭발적으로 퍼붓는 광역 횡타.',
    use: '다대일 포위 돌파 · 사냥개/인간 무리 전면 휩쓸기 하이라이트',
    sfx: { 18: 'snort', 24: 'stomp', 26: 'gore', 52: 'stomp', 55: 'gore', 56: 'roar' },
  },
  {
    id: 'crushing_bite_tear',
    name: '턱 완전 폐쇄 물어뜯기 · 3D 좌우 흔들어 찢기',
    group: '공격', n: 108, hit: 30, travel: 28, keys: [0, 18, 30, 56, 92],
    notes: ['대구경 턱 개방 돌진!', 'F30 턱 100% 폐쇄 격돌!', '3D 두상 좌측 찢기!', '3D 두상 우측 강렬 찢기!', '경계 복귀'],
    line: '앞발굽을 강하게 딛고 전진해 F30에 턱을 100% 맞물려 닫은(fierce) 뒤, 33각도 3D 두상 채찍 회전과 몸통 비틀기로 거칠게 흔들어 찢습니다.',
    use: '근접 클린치 반격 · 물기 피니시 컷',
    sfx: { 18: 'roar', 28: 'stomp', 30: 'clack', 50: 'whoosh', 68: 'whoosh' },
  },
  {
    id: 'shoulder_shield_bash',
    name: '3cm 연골 어깨 방패 단거리 총알 밀치기',
    group: '공격', n: 92, hit: 29, travel: 64, keys: [0, 16, 24, 29, 72],
    notes: ['측면 방패 극압축', '9F 단거리 총알 발사!', '5중 잔상·충격원뿔!', 'F29 3cm 어깨 팡! 직격!', '자세 정렬'],
    line: '근접한 상대를 향해 두꺼운 3cm 어깨 연골 방패를 통째로 들이밀어 튕겨내는 근거리 측면 중량 강타.',
    use: '근접전 밀어내기 · 레슬러 태클 카운터 컷',
    sfx: { 24: 'stomp', 36: 'ram' },
  },
  {
    id: 'low_ankle_slash',
    name: '초저중심 발목·대퇴동맥 기습 베기',
    group: '공격', n: 90, hit: 36, travel: 36, keys: [0, 18, 36, 58, 82],
    notes: ['지면 밀착 급강하', '초저공 쇄도 진입', 'F36 발목 엄니 스윕!', '빠른 회수 정렬', '경계 복귀'],
    line: '인간의 주먹 타점 아래로 완전히 파고들어 지면 가까이에서 발목과 종아리를 면도날 엄니로 베고 빠져나오는 기습 저공 베기.',
    use: '복서/격투가 하이 가드 무력화 · 하단 기습 컷',
    sfx: { 24: 'whoosh', 36: 'gore', 56: 'step' },
  },
  {
    id: 'hoof_stomp_pin',
    name: '쓰러진 상대 앞발굽 2연속 짓밟기',
    group: '공격', n: 100, hit: 42, travel: 0, keys: [0, 22, 42, 68, 92],
    notes: ['상체 소폭 기립', '앞발굽 고각 장전!', 'F42 1차 250kg 스톰프!', 'F68 2차 확인 짓밟기!', '4발굽 착지 복귀'],
    line: '쓰러진 적 위로 앞발굽을 높게 들어 올려 Z=3 전경에서 250kg 체중을 실어 2연속으로 찍어 누르는 잔혹한 마무리.',
    use: '다운 후 추격타 · 확실한 마무리 컷',
    sfx: { 42: 'stomp', 68: 'stomp' },
  },
  {
    id: 'leap_gore_slam',
    name: '도약 하강 엄니·체중 동시 찍기',
    group: '공격', n: 96, hit: 46, travel: 76, keys: [0, 20, 36, 46, 84],
    notes: ['강력 후방 압축', '전방 도약 이륙!', '공중 엄니 하강 조준', 'F46 대지 균열 격돌!', '착지 제동 정렬'],
    line: '중거리에서 단숨에 도약해 250kg 체중과 엄니를 동시에 내리꽂으며 지면에 균열을 남기는 1배속 실속 강습.',
    use: '중거리 갭 클로저 · 호랑이/불곰 대결 진입 컷',
    sfx: { 20: 'whoosh', 46: 'ram', 48: 'stomp' },
  },
  {
    id: 'frenzy_rampage',
    name: '광폭화 연속 돌파 난동 (4연속 발굽 쇄도)',
    group: '공격', n: 128, hit: 88, travel: 168, keys: [0, 26, 56, 88, 118],
    notes: ['광폭 포효 점화!', '1차 돌파 쿵! 치받기', '2차 돌파 쿵! 3D 횡베기', 'F88 최종 폭주 대폭발!', '거친 숨 제동'],
    line: '부상과 분노가 임계점을 넘어 폭주한 대왕 멧돼지가 4박자 펄스 추진과 연쇄 엄니 치받기·3D 횡베기로 전장을 쑥대밭으로 만드는 최종 광폭기.',
    use: '피날레 광폭 연출 · 100대1 대열 붕괴 컷',
    sfx: { 14: 'roar', 28: 'stomp', 32: 'gore', 58: 'stomp', 62: 'gore', 88: 'ram' },
  },
  {
    id: 'bullet_charge_uppercut',
    name: '단거리 총알 잔상 돌진 → 도착 순간 피융팡!!!! 엄니 어퍼컷',
    group: '공격', n: 108, hit: 35, travel: 168, keys: [0, 16, 26, 35, 72],
    notes: ['4발굽 레일건 압축 장전', '9F 총알 발사! 5중 잔상 피융!', '도착 급제동·초저공 수축!', 'F35 고개 위로 팡!!!! 대폭발 어퍼컷!', '포효 착지 피니시'],
    line: '옹졸한 달리기 없이 4발굽을 극한 압축한 뒤 마카체프 태클처럼 단 9프레임 만에 총알처럼 피융! 발사돼, 도착 즉시 고개를 하늘로 팡!!!! 올려쳐 날려버리는 최강 피니시.',
    use: '쇼츠 0.5초 킬러 훅 · 롱폼 결정타 KO 피니시',
    sfx: { 16: 'snort', 22: 'whoosh', 31: 'stomp', 35: 'ram', 36: 'gore', 38: 'roar' },
  },

  // E. 반응 (+3 -> 총 4종)
  {
    id: 'face_flinch_shake',
    name: '안면 피격 → 3D 두상 털어내기 반격 태세',
    group: '반응', n: 92, travel: 0, keys: [0, 14, 38, 62, 84],
    notes: ['안면 강타 피격!', '굵은 목 반동 흡수', '33각도 3D 두상 털기!', '분노 등강모 반격 응시', '경계 복귀'],
    line: '안면 강타를 맞고도 쓰러지지 않고, 평면 진동 없이 33각도 3D 두상 좌우 회전으로 충격을 털어낸 뒤 더욱 사납게 노려봅니다.',
    use: '원펀치 버팀 · 반격 직전 역전 연출 컷',
    sfx: { 8: 'stomp', 36: 'whoosh', 54: 'whoosh', 68: 'snort' },
  },
  {
    id: 'heavy_stagger',
    name: '강타 피격 · 4발굽 밀림 중량 비틀거림',
    group: '반응', n: 88, travel: -36, keys: [0, 16, 36, 58, 80],
    notes: ['치명타 정면 피격!', '뒤로 1보 쿵 밀림', '뒷발굽 지탱 버팀!', '중심 재확보 전진', '경계 복귀'],
    line: '호랑이·불곰급 초대형 타격에 250kg 거구가 뒤로 한 걸음 밀려나면서도 발굽으로 지면을 파내며 끝내 중심을 잡아내는 중량 피격.',
    use: '대형 맹수전 공방 · 데미지 누적 표현 컷',
    sfx: { 6: 'ram', 24: 'stomp', 44: 'stomp' },
  },
  {
    id: 'surrounded_bristle',
    name: '다대일 포위 경계 · 등강모 100% 기립 저자세',
    group: '반응', n: 112, travel: 0, keys: [0, 26, 56, 84, 104],
    notes: ['포위 감지 저자세', '등강모 100% 솟구침!', '우→좌 3D 시선 견제', '엄니 딱딱 경고!', '사방 경계 유지'],
    line: '사냥개나 인간 다수에게 포위된 상황. 정면 멍때리기 없이 3D 시선 전환과 등강모 100% 기립, 엄니 딱딱 경고로 사방을 압박합니다.',
    use: '100대1 포위전 · 사냥개 무리 대치 컷',
    sfx: { 42: 'snort', 76: 'clack' },
  },

  // F. 쓰러짐 (3종 — 지면 침투 0 & 4발굽 가시화!)
  {
    id: 'collapse_fall',
    name: '치명타 측면 붕괴 쓰러짐 (4발굽 가시화)',
    group: '쓰러짐', n: 92, travel: -18, keys: [0, 18, 42, 66, 84],
    notes: ['치명타 경직', '앞무릎 꺾임 붕괴!', '250kg 대지 쿵 추락!', '4발굽 지면 위 노출', '완전 다운 정착'],
    line: '치명타로 앞무릎부터 꺾이며 쓰러질 때, 턱과 배가 지면 아래로 빠지지 않고 접힌 4개 발굽과 며느리발톱이 지면 위에 선명히 보입니다.',
    use: 'KO 피니시 · 치명타 붕괴 씬',
    sfx: { 6: 'ram', 46: 'stomp' },
  },
  {
    id: 'prone_struggle',
    name: '엎드린 탈진 상태 · 거친 호흡과 발굽 경련',
    group: '쓰러짐', n: 120, travel: 0, keys: [0, 30, 60, 90, 112],
    notes: ['쓰러진 상태 정지 없음', '흉곽 거친 팽창 들숨', '차가운 탈진 콧김!', '고개 미세 들썩임', '다운 루프 유지'],
    line: '쓰러진 채로도 멈춰 굳지 않고 굵은 흉곽 호흡, 4발굽 지면 위 가시화, 그리고 콧김이 살아있는 다운 루프.',
    use: '쓰러짐 지속 · 카운트다운/재기상 직전 컷',
    sfx: { 58: 'snort' },
  },
  {
    id: 'furious_getup',
    name: '4발굽 지면 고정 분노의 재기상 · 엄니 기립',
    group: '쓰러짐', n: 98, travel: 0, keys: [0, 24, 48, 72, 90],
    notes: ['쓰러짐 상태 시동', '앞발굽 지면 딛고 밀기!', '뒷발굽 추진 중량 기립!', '등강모 폭발 분노 포효!', '전투 자세 완전 복귀'],
    line: '공중 부양 없이 4발굽을 지면에 단단히 딛고 250kg 체구를 밀어 올린 뒤, 등강모를 끝까지 세우며 포효하는 분노의 재기상.',
    use: '좀비 맷집 역전 · 쓰러짐→재기상 연속 씬',
    sfx: { 28: 'stomp', 52: 'stomp', 70: 'roar' },
  },
];

export function sampleBoarPhase2(id, f, n, fat) {
  const cx0 = 228;
  const feetRest = pinInPlaceFeet(cx0, BOAR_REST_OFFSETS_LOCAL);

  // 11. rooting_sniff
  if (id === 'rooting_sniff') {
    const down = win(f, 10, 26, 78, 92);
    const dig = f >= 26 && f <= 76 ? sin((f - 26) * 0.34) : 0;
    const alert = win(f, 90, 98, 112, 124);
    const dust = [];
    if (f >= 32 && f <= 74 && dig > 0.35) {
      dust.push({ x: cx0 + 82, y: GROUND_Y, life: clamp((dig - 0.35) / 0.65, 0, 1), size: 0.9 });
    }
    return {
      cx: cx0 + down * 4,
      crouch: down * 0.34,
      bodyDrop: down * 5.0,
      pitch: down * 0.22 - alert * 0.08,
      neckPitch: down * 0.42 + dig * 0.14 - alert * 0.18,
      headPitch: down * 0.48 + dig * 0.18 - alert * 0.22,
      maneFlare: 0.35 + alert * 0.65,
      tailWave: f * 0.10,
      tailLift: 0.10 + alert * 0.65,
      expression: alert > 0.3 ? 'fierce' : 'normal',
      blink: blinkWin(f, 108, 10),
      feet: feetRest,
      dust,
      steam: down * 0.48 + alert * 0.45,
    };
  }

  // 12. mud_wallow_shake (33-angle 3D head shake + body twist, ZERO flat vibration!)
  if (id === 'mud_wallow_shake') {
    const prep = win(f, 4, 18, 22, 28);
    const sh = win(f, 22, 30, 74, 86);
    const cyc = (f - 22) * 0.30; // ~21F full heavy swing cycle (NO high-freq buzz!)
    const yawRaw = sh * sin(cyc) * 0.92;
    const hYaw = yawRaw >= 0 ? yawRaw : yawRaw * 0.46;
    const hYawVel = sh * cos(cyc) * 0.30;
    return {
      cx: cx0,
      crouch: prep * 0.28 + sh * 0.14,
      bodyDrop: prep * 4.0 + sh * (2.2 + sin(cyc * 2) * 1.4),
      pitch: prep * 0.08 + sh * sin(cyc - 0.8) * 0.04,
      arch: prep * 0.22 + sh * sin(cyc * 2 - 0.5) * 0.18,
      neckPitch: sh * sin(cyc - 0.5) * 0.08,
      headPitch: sh * sin(cyc - 0.7) * 0.10,
      headYaw: hYaw,
      headYawVel: hYawVel,
      bodyTwist: sh,
      bodyTwistPhase: cyc - 0.9,
      maneFlare: 0.55 + sh * 0.45,
      tailWave: f * 0.24,
      tailLift: 0.22 + sh * 0.45,
      expression: sh > 0.35 ? 'fierce' : 'normal',
      feet: feetRest,
      water: { shakeOnly: true, muddy: true, shakeSpray: sh * 0.95 },
      steam: 0.25 + win(f, 80, 88, 98, 106) * 0.60,
    };
  }

  // 13. exhausted_pant
  if (id === 'exhausted_pant') {
    const bPhase = (f % 54) / 54;
    const br = asymBreath(bPhase);
    const exhale = clamp(-br, 0, 1);
    return {
      cx: cx0,
      fatigue: max(0.82, fat),
      crouch: 0.14,
      bodyDrop: 3.5 + br * 1.4,
      pitch: 0.06 + br * 0.02,
      arch: -0.08 + br * 0.12,
      breath: br * 1.5,
      bellyLag: asymBreath(((f - 8 + 54) % 54) / 54) * 1.3,
      neckPitch: 0.16 + br * 0.05,
      headPitch: 0.18 + br * 0.06,
      maneFlare: 0.18,
      tailWave: f * 0.04,
      tailLift: 0.02,
      blink: blinkWin(f, 44, 14),
      expression: 'tired',
      feet: feetRest,
      steam: 0.42 + exhale * 0.50,
      sigh: 0.45 + exhale * 0.50,
      breathPhase: bPhase,
    };
  }

  // 14. brisk_trot (96F, travel=120 — 2-beat diagonal trot!)
  if (id === 'brisk_trot') {
    const period = 48;
    const worldXFn = (t) => pulsedWorldX(t, period, 60, 0.14, 0.18, 2);
    const gait = quadGait(f, worldXFn, cx0, {
      period, phases: [0.00, 0.50, 0.50, 0.00], stanceFrac: 0.54, liftH: 13.5, reachBias: 3.5, dustScale: 0.88,
    });
    const cyc = (f / period) * TAU;
    const fC = pairCushion(gait.feet, 1, 3), hC = pairCushion(gait.feet, 0, 2);
    const drop = sin(cyc * 2 - 0.5) * 1.4 + fC * 1.3 + hC * 1.1;
    const ptch = (fC - hC) * 0.018 + 0.02;
    return {
      cx: cx0, scrollX: worldXFn(f),
      bodyDrop: drop, pitch: ptch, arch: sin(cyc * 2) * 0.08,
      neckPitch: -ptch * 0.45 + 0.04, headPitch: -ptch * 0.35 + 0.02, headOffsetY: -drop * 0.32,
      maneFlare: 0.58, tailWave: f * 0.15, tailLift: 0.52,
      expression: 'fierce', feet: gait.feet, dust: gait.dust, steam: 0.36 + fat * 0.40,
    };
  }

  // 15. ridge_leap (88F, travel=112 — 1x real-time obstacle vault!)
  if (id === 'ridge_leap') {
    const worldXFn = buildBeatWorldX([{ f0: 18, f1: 64, dist: 112, power: 0.92 }]);
    const scrollX = worldXFn(f);
    const coil = win(f, 4, 18, 20, 26);
    const airT = f >= 20 && f <= 62 ? (f - 20) / 42 : -1;
    const airY = airT >= 0 ? sin(airT * PI) * 34 : 0;
    const land = win(f, 61, 64, 70, 82);

    const feet = [0, 1, 2, 3].map((i) => worldLockedScheduledFoot(f, worldXFn, cx0, [
      { liftF: i === 1 || i === 3 ? 18 : 22, landF: i === 1 || i === 3 ? 60 : 64, pinF: 64, liftH: 22 },
    ], REST[i], { liftH: 22 }));
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.35);

    return {
      cx: cx0, scrollX,
      crouch: coil * 0.44 + land * 0.36,
      airY,
      spineStretch: airT >= 0 ? sin(airT * PI) * 8.0 : 0,
      bodyDrop: coil * 6.0 + land * 6.5,
      pitch: coil * 0.14 + (airT >= 0 ? mix(-0.22, 0.20, airT) : 0) + land * 0.10,
      neckPitch: airT >= 0 ? mix(-0.18, 0.16, airT) : coil * 0.12,
      headPitch: airT >= 0 ? mix(-0.20, 0.14, airT) : coil * 0.14,
      maneFlare: 0.72 + (airT >= 0 ? 0.28 : 0),
      tailWave: f * 0.22, tailLift: 0.35 + (airT >= 0 ? 0.60 : 0),
      expression: 'fierce', feet, dust: imp.dust,
      stompWave: f >= 61 && f <= 75 ? { x: cx0 + 20, y: GROUND_Y, life: 1 - (f - 61) / 14, scale: 1.25 } : null,
      steam: 0.35 + land * 0.45,
    };
  }

  // 16. evade_hop_back (78F, travel=-58)
  if (id === 'evade_hop_back') {
    const worldXFn = buildBeatWorldX([{ f0: 14, f1: 52, dist: -58, power: 0.85 }]);
    const scrollX = worldXFn(f);
    const coil = win(f, 2, 12, 14, 18);
    const airT = f >= 14 && f <= 50 ? (f - 14) / 36 : -1;
    const airY = airT >= 0 ? sin(airT * PI) * 20 : 0;
    const land = win(f, 49, 53, 60, 72);

    const feet = [0, 1, 2, 3].map((i) => worldLockedScheduledFoot(f, worldXFn, cx0, [
      { liftF: 14, landF: 50, pinF: 50, liftH: 15 },
    ], REST[i], { liftH: 15, dir: -1 }));
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.1);

    return {
      cx: cx0, scrollX, crouch: coil * 0.34 + land * 0.30, airY,
      bodyDrop: coil * 4.5 + land * 5.0,
      pitch: (airT >= 0 ? -0.14 * sin(airT * PI) : 0) + land * 0.08,
      neckPitch: -0.06, headPitch: -0.08, maneFlare: 0.82,
      tailWave: f * 0.20, tailLift: 0.55,
      expression: 'fierce', feet, dust: imp.dust, steam: 0.42,
    };
  }

  // 17. braking_skid (88F, travel=98)
  if (id === 'braking_skid') {
    const worldXFn = buildBeatWorldX([{ f0: 0, f1: 28, dist: 64, power: 0.95 }, { f0: 28, f1: 62, dist: 34, power: 0.55 }]);
    const scrollX = worldXFn(f);
    const skid = win(f, 26, 36, 56, 70);
    const gait = quadGait(f, worldXFn, cx0, { period: 28, phases: [0, 0.45, 0.14, 0.58], stanceFrac: 0.44, liftH: 14, dustScale: 1.2 });
    const feet = f < 26 ? gait.feet : pinInPlaceFeet(cx0, REST, [-4 * skid, 14 * skid, -6 * skid, 16 * skid]);
    const dust = f < 26 ? gait.dust : (f <= 66 ? [
      { x: cx0 + 44, y: GROUND_Y, life: 1 - (f - 26) / 40, size: 1.45 },
      { x: cx0 - 30, y: GROUND_Y, life: 1 - (f - 26) / 40, size: 1.15 },
    ] : []);
    return {
      cx: cx0, scrollX, crouch: 0.16 + skid * 0.32,
      bodyDrop: 2.0 + skid * 6.5, pitch: -skid * 0.14, arch: skid * 0.22,
      neckPitch: -skid * 0.10, headPitch: -skid * 0.12,
      maneFlare: 0.88, tailWave: f * 0.20, tailLift: mix(0.85, 0.30, smooth((f - 30) / 36)),
      expression: 'fierce', feet, dust,
      stompWave: f >= 28 && f <= 46 ? { x: cx0 + 40, y: GROUND_Y, life: 1 - (f - 28) / 18, scale: 1.15 } : null,
      steam: 0.55 + skid * 0.35,
    };
  }

  // 18. circling_stalk (120F, travel=64)
  if (id === 'circling_stalk') {
    const period = 60;
    const worldXFn = (t) => pulsedWorldX(t, period, 32, 0.10, 0.20, 2);
    const gait = quadGait(f, worldXFn, cx0, { period, phases: [0, 0.25, 0.5, 0.75], stanceFrac: 0.68, liftH: 9, dustScale: 0.5 });
    const cyc = (f / period) * TAU;
    const drop = 4.2 + sin(cyc * 2) * 0.9 + pairCushion(gait.feet, 1, 3) * 0.8;
    return {
      cx: cx0, scrollX: worldXFn(f), crouch: 0.26, bodyDrop: drop,
      pitch: 0.08, arch: 0.22, neckPitch: 0.12, headPitch: 0.14, headOffsetY: -drop * 0.25,
      maneFlare: 0.98, tailWave: f * 0.10, tailLift: 0.42,
      expression: 'fierce', feet: gait.feet, dust: gait.dust, steam: 0.45,
    };
  }

  // 19. stream_wade (120F, travel=88)
  if (id === 'stream_wade') {
    const period = 60;
    const worldXFn = (t) => pulsedWorldX(t, period, 44, 0.14, 0.22, 2);
    const gait = quadGait(f, worldXFn, cx0, { period, phases: [0, 0.25, 0.5, 0.75], stanceFrac: 0.62, liftH: 13, dustScale: 0 });
    const cyc = (f / period) * TAU;
    return {
      cx: cx0, scrollX: worldXFn(f),
      bodyDrop: sin(cyc * 2) * 1.2 + pairCushion(gait.feet, 1, 3) * 1.1,
      pitch: -0.02 + sin(cyc * 2) * 0.015,
      neckPitch: -0.08, headPitch: -0.08, maneFlare: 0.48,
      tailWave: f * 0.12, tailLift: 0.32,
      expression: 'normal', feet: gait.feet,
      water: { surfaceY: GROUND_Y - 26, muddy: false, wake: 0.68, bowWave: 0.75 },
      steam: 0.30,
    };
  }

  // 20. mud_splash_dash (92F, travel=118)
  if (id === 'mud_splash_dash') {
    const worldXFn = buildBeatWorldX([{ f0: 12, f1: 72, dist: 118, power: 1.15 }]);
    const scrollX = worldXFn(f);
    const gait = quadGait(f, worldXFn, cx0, { period: 30, phases: [0, 0.45, 0.14, 0.58], stanceFrac: 0.44, liftH: 15, dustScale: 0 });
    const burst = win(f, 24, 42, 60, 78);
    return {
      cx: cx0, scrollX, crouch: 0.18,
      bodyDrop: 2.0 + pairCushion(gait.feet, 1, 3) * 2.0,
      pitch: 0.04 - burst * 0.08, neckPitch: -burst * 0.12, headPitch: -burst * 0.14,
      maneFlare: 0.88, tailWave: f * 0.22, tailLift: 0.88,
      expression: burst > 0.45 ? 'roar' : 'fierce', feet: gait.feet,
      water: { surfaceY: GROUND_Y - 22, muddy: true, wake: 0.95, bowWave: 1.0, splashBurst: burst, splashX: cx0 + 28 },
      steam: 0.55,
    };
  }

  // 21. river_swim (112F, travel=88 — STRICT FORWARD STROKE!)
  if (id === 'river_swim') {
    const period = 56;
    const scrollX = (f / period) * 44;
    const ph = f / period;
    const feet = [
      swimForwardLeg(cx0, REST[0], ph + 0.00, 17),
      swimForwardLeg(cx0, REST[1], ph + 0.50, 19),
      swimForwardLeg(cx0, REST[2], ph + 0.50, 17),
      swimForwardLeg(cx0, REST[3], ph + 0.00, 19),
    ];
    const bob = sin(ph * TAU * 2) * 1.8;
    return {
      cx: cx0, scrollX,
      airY: 16 + bob,
      pitch: -0.10 + sin(ph * TAU * 2 - 0.6) * 0.025,
      neckPitch: -0.22, headPitch: -0.20,
      maneFlare: 0.42, tailWave: f * 0.14, tailLift: 0.35,
      expression: 'normal', feet,
      water: { surfaceY: GROUND_Y - 52, muddy: false, wake: 0.85, bowWave: 0.85 },
      steam: 0.35,
    };
  }

  // 22. wide_head_sweep (108F, hit=26, travel=54 — EXPLOSIVE 2-STEP 3D HORIZONTAL TWIN-TUSK WHIP!)
  if (id === 'wide_head_sweep') {
    const worldXFn = buildBeatWorldX([
      { f0: 18, f1: 30, dist: 26, power: 1.50 },
      { f0: 48, f1: 60, dist: 28, power: 1.55 },
    ]);
    const scrollX = worldXFn(f);
    const feet = [
      worldLockedScheduledFoot(f, worldXFn, cx0, [{ liftF: 18, landF: 29, pinF: 30 }, { liftF: 48, landF: 59, pinF: 60 }], REST[0], { liftH: 11 }),
      worldLockedScheduledFoot(f, worldXFn, cx0, [{ liftF: 18, landF: 26, pinF: 28 }, { liftF: 48, landF: 56, pinF: 58 }], REST[1], { liftH: 13 }),
      worldLockedScheduledFoot(f, worldXFn, cx0, [{ liftF: 19, landF: 30, pinF: 31 }, { liftF: 49, landF: 60, pinF: 61 }], REST[2], { liftH: 11 }),
      worldLockedScheduledFoot(f, worldXFn, cx0, [{ liftF: 18, landF: 26, pinF: 28 }, { liftF: 48, landF: 56, pinF: 58 }], REST[3], { liftH: 14 }),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.35);

    const coil1 = win(f, 2, 16, 20, 24);
    const sw1   = win(f, 21, 26, 33, 42); // 5F EXPLOSIVE forehand whip across foreground!
    const coil2 = win(f, 38, 46, 49, 52);
    const sw2   = win(f, 50, 55, 64, 78); // 5F EXPLOSIVE backhand upper-sweep rip!

    // Dynamic 3D head yaw: winds far back (-0.46) -> whips VIOLENTLY across roaring front (+1.38) -> rips back (-0.48)!
    const hYaw = -coil1 * 0.46 + sw1 * 1.38 + coil2 * 1.15 - sw2 * 0.48;
    const hYawVel = (f >= 21 && f <= 28 ? 0.36 : (f >= 49 && f <= 57 ? -0.40 : 0));

    // Placed cleanly AT TUSK LEVEL (oy=+16, ox=+24) + Ohtani directional apex flashes on BOTH whips!
    let swipeTrail = null;
    if (f >= 22 && f <= 35) {
      const u = clamp((f - 22) / 8, 0.16, 1);
      const life = f <= 29 ? 1.0 : clamp(1 - (f - 29) / 6, 0, 1);
      swipeTrail = {
        mode: 'sweep_h', u, life, sweepDir: 1, rx: 80, ry: 22, tilt: 0.08, width: 22, ox: 24, oy: 18,
        flash: f >= 26 && f <= 41 ? { dt: f - 26, aim: [cx0 + 96, GROUND_Y - 56], strength: 1.08, tilt: 0.10 } : null,
      };
    } else if (f >= 51 && f <= 66) {
      const u = clamp((f - 51) / 8, 0.16, 1);
      const life = f <= 59 ? 1.0 : clamp(1 - (f - 59) / 7, 0, 1);
      swipeTrail = {
        mode: 'sweep_h', u, life, sweepDir: -1, rx: 84, ry: 26, tilt: -0.22, width: 24, ox: 22, oy: 2,
        flash: f >= 55 && f <= 71 ? { dt: f - 55, aim: [cx0 + 98, GROUND_Y - 76], strength: 1.22, tilt: -0.28 } : null,
      };
    }

    const hit1 = f >= 25 && f <= 33 ? 1 - (f - 25) / 8 : 0;
    const hit2 = f >= 54 && f <= 64 ? 1 - (f - 54) / 10 : 0;
    const shake = (f >= 25 && f <= 29)
      ? { x: (f % 2 ? 7 : -7), y: (f % 2 ? -3 : 4) }
      : (f >= 54 && f <= 59 ? { x: (f % 2 ? -8 : 8), y: (f % 2 ? 4 : -4) } : null);

    // Savage roaring jaws throughout windup & backhand rip; blazing bared-fangs 3D roaring front during peak 1!
    const expr = (f >= 12 && f <= 22) || (f >= 51 && f <= 74) ? 'roar' : 'fierce';

    return {
      cx: cx0, scrollX,
      crouch: 0.18 + coil1 * 0.42 + coil2 * 0.34 - sw2 * 0.16,
      bodyDrop: 2.5 + coil1 * 7.5 + coil2 * 5.5 + pairCushion(feet, 1, 3) * 2.8 - sw2 * 5.0,
      pitch: coil1 * 0.20 - sw1 * 0.14 + coil2 * 0.16 - sw2 * 0.22,
      arch: coil1 * 0.28 - sw1 * 0.18 + coil2 * 0.24 - sw2 * 0.22,
      neckPitch: coil1 * 0.30 - sw1 * 0.24 + coil2 * 0.22 - sw2 * 0.44,
      headPitch: coil1 * 0.34 - sw1 * 0.28 + coil2 * 0.26 - sw2 * 0.52,
      headYaw: hYaw,
      headYawVel: hYawVel,
      bodyTwist: max(sw1 * 1.45, sw2 * 1.55),
      bodyTwistPhase: sw1 > sw2 ? 1.35 : -1.35,
      maneFlare: 0.96, tailWave: f * 0.24, tailLift: 0.78 + max(sw1, sw2) * 0.22,
      expression: expr, feet, dust: imp.dust,
      biteSnap: max(hit1, hit2) * 0.45,
      hitFlash: max(f === 26 || f === 27 ? 0.42 : 0, f === 55 || f === 56 ? 0.52 : 0),
      stompWave: f >= 25 && f <= 37
        ? { x: cx0 + 36, y: GROUND_Y, life: 1 - (f - 25) / 12, scale: 1.25 }
        : (f >= 54 && f <= 68 ? { x: cx0 + 40, y: GROUND_Y, life: 1 - (f - 54) / 14, scale: 1.45 } : null),
      chalkBursts: f >= 25 && f <= 37
        ? [{ x: cx0 + 36, y: GROUND_Y, life: 1 - (f - 25) / 12, r: 15, seed: 23 }]
        : (f >= 54 && f <= 68 ? [{ x: cx0 + 40, y: GROUND_Y, life: 1 - (f - 54) / 14, r: 17, seed: 37 }] : null),
      swipeTrail,
      shake,
      steam: coil1 * 0.55 + win(f, 80, 88, 98, 106) * 0.45,
    };
  }

  // 23. crushing_bite_tear (108F, hit=30, travel=28 — Advancing Stomp Lunge -> Jaws LOCK CLOSED at F30 + Violent 3D Shake Tear!)
  if (id === 'crushing_bite_tear') {
    const worldXFn = buildBeatWorldX([{ f0: 14, f1: 30, dist: 28, power: 1.50 }]);
    const scrollX = worldXFn(f);
    const feet = [0, 1, 2, 3].map((i) => worldLockedScheduledFoot(f, worldXFn, cx0, [
      { liftF: 14 + (i % 2 === 0 ? 3 : 0), landF: 26 + (i % 2 === 0 ? 4 : 0), pinF: 30, liftH: 12 },
    ], REST[i], { liftH: 12 }));
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.3);

    const open = win(f, 6, 20, 26, 30);
    const clampHold = win(f, 28, 32, 76, 92);
    const tearCyc = (f - 34) * 0.30;
    const tear = f >= 34 && f <= 80 ? win(f, 34, 40, 72, 82) : 0;
    const yawRaw = tear * sin(tearCyc) * 1.02;
    return {
      cx: cx0, scrollX,
      crouch: 0.24 + open * 0.24 + tear * 0.14,
      bodyDrop: 3.5 + open * 4.5 + pairCushion(feet, 1, 3) * 2.5,
      pitch: 0.10 + tear * sin(tearCyc) * 0.06,
      neckPitch: open * 0.10 + clampHold * 0.18,
      neckStretch: clampHold * 1.4,
      headPitch: open * 0.08 + clampHold * 0.18,
      headYaw: yawRaw >= 0 ? yawRaw : yawRaw * 0.45,
      headYawVel: tear * cos(tearCyc) * 0.30,
      bodyTwist: tear * 1.25,
      bodyTwistPhase: tearCyc - 0.5,
      maneFlare: 0.94, tailWave: f * 0.22, tailLift: 0.68,
      expression: f >= 30 ? 'fierce' : (open > 0.20 ? 'bite' : 'roar'), // INVARIANT #8: Jaws LOCK CLOSED at F30!
      feet, dust: imp.dust,
      biteSnap: max(f >= 29 && f <= 41 ? (1 - (f - 29) / 12) * 0.65 : 0, tear * max(0, abs(sin(tearCyc)) - 0.72) * 1.8),
      apexFlash: f >= 30 && f <= 44 ? { dt: f - 30, aim: [cx0 + 68, GROUND_Y - 54], strength: 0.96, tilt: 0.08 } : null,
      stompWave: f >= 29 && f <= 43 ? { x: cx0 + 34, y: GROUND_Y, life: 1 - (f - 29) / 14, scale: 1.2 } : null,
      shake: f >= 29 && f <= 33 ? { x: (f % 2 ? 6 : -6), y: 3 } : null,
      steam: 0,
    };
  }

  // 24. shoulder_shield_bash (92F, hit=29, travel=64 — Short-Range 9F Makhachev Bullet Shoulder Smash!)
  if (id === 'shoulder_shield_bash') {
    const coilFn = (t) => smooth(clamp((t - 3) / 15)) * (1 - smooth(clamp((t - 19) / 2)));
    const scrollFn = buildBeatWorldX([
      { f0: 20, f1: 29, dist: 54, power: 0.58 }, // 9F explosive short-range bullet slam!
      { f0: 29, f1: 42, dist: 10, power: 0.65 },
    ]);
    const scrollX = scrollFn(f);
    const coil = coilFn(f);
    const outCx = cx0 - coil * 9;
    const worldXFn = (t) => scrollFn(t) - coilFn(t) * 9;

    const feet = [0, 1, 2, 3].map((i) => worldLockedScheduledFoot(f, worldXFn, outCx, [
      { liftF: 20, landF: 29 + (i === 0 || i === 2 ? 1 : 0), pinF: 30, liftH: 14 },
      { liftF: 33, landF: 41, pinF: 42, liftH: 7 },
    ], REST[i], { liftH: 14 }));
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.4);
    const launch = win(f, 19, 22, 28, 32);
    const hit = win(f, 28, 30, 38, 52);
    return {
      cx: outCx, scrollX,
      crouch: coil * 0.48 + launch * 0.24 + hit * 0.22,
      bodyDrop: coil * 6.5 + launch * 2.2 + hit * 4.5 + pairCushion(feet, 1, 3) * 2.4,
      pitch: coil * 0.14 + launch * 0.08 - hit * 0.10, arch: coil * 0.32 + hit * 0.28,
      neckPitch: hit * 0.14, headPitch: hit * 0.16, headYaw: hit * 0.56,
      maneFlare: 0.96, tailWave: f * 0.24, tailLift: 0.82,
      expression: f >= 29 && f <= 46 ? 'roar' : 'fierce', feet, dust: imp.dust,
      apexFlash: f >= 29 && f <= 45 ? { dt: f - 29, aim: [outCx + 76, GROUND_Y - 56], strength: 1.15, tilt: -0.10 } : null,
      stompWave: f >= 29 && f <= 45 ? { x: outCx + 38, y: GROUND_Y, life: 1 - (f - 29) / 16, scale: 1.45 } : null,
      chalkBursts: f >= 20 && f <= 30
        ? [{ x: outCx - 46, y: GROUND_Y, life: 1 - (f - 20) / 10, r: 15, seed: 20, dir: -1 }]
        : (f >= 29 && f <= 44 ? [{ x: outCx + 38, y: GROUND_Y, life: 1 - (f - 29) / 15, r: 17, seed: 41, dir: 1 }] : null),
      biteSnap: hit * 0.55,
      hitFlash: f === 29 || f === 30 ? 0.55 : 0,
      echo: f >= 20 && f <= 31 ? clamp(launch * 0.98, 0, 0.98) : 0,
      shake: f >= 29 && f <= 35 ? { x: (f % 2 ? 8 : -8), y: 4 } : null,
      steam: coil * 0.55,
    };
  }

  // 25. low_ankle_slash (90F, hit=36, travel=36 — Ground-Skimming Ohtani 3D Low Horizontal Tusk Slash!)
  if (id === 'low_ankle_slash') {
    const worldXFn = buildBeatWorldX([{ f0: 18, f1: 40, dist: 36, power: 1.45 }]);
    const scrollX = worldXFn(f);
    const dive = win(f, 6, 22, 46, 66);
    const flick = win(f, 32, 37, 44, 54);
    const feet = [0, 1, 2, 3].map((i) => worldLockedScheduledFoot(f, worldXFn, cx0, [
      { liftF: 18 + (i % 2) * 3, landF: 36 + (i % 2) * 3, pinF: 38, liftH: 10 },
    ], REST[i], { liftH: 10 }));
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.25);
    const sU = f >= 31 && f <= 46 ? clamp((f - 31) / 8, 0.14, 1) : 0;
    const sLife = f >= 31 && f <= 46 ? (f <= 38 ? 1.0 : clamp(1 - (f - 38) / 8, 0, 1)) : 0;
    return {
      cx: cx0, scrollX, crouch: dive * 0.64,
      bodyDrop: dive * 11.0, pitch: dive * 0.24 - flick * 0.18,
      neckPitch: dive * 0.36 - flick * 0.38, headPitch: dive * 0.42 - flick * 0.48,
      headYaw: flick * 0.65,
      maneFlare: 0.92, tailWave: f * 0.20, tailLift: 0.68,
      expression: flick > 0.30 ? 'roar' : 'fierce', feet, dust: imp.dust,
      biteSnap: f >= 34 && f <= 45 ? (1 - (f - 34) / 11) * 0.45 : 0,
      stompWave: f >= 35 && f <= 47 ? { x: cx0 + 42, y: GROUND_Y, life: 1 - (f - 35) / 12, scale: 1.15 } : null,
      swipeTrail: sLife > 0.05 ? {
        mode: 'sweep_h', u: sU, life: sLife, sweepDir: -1, rx: 72, ry: 18, tilt: -0.15, width: 20, ox: 18, oy: 12,
        flash: f >= 35 && f <= 50 ? { dt: f - 35, aim: [cx0 + 88, GROUND_Y - 26], strength: 0.98, tilt: -0.18 } : null,
      } : null,
      shake: f >= 35 && f <= 39 ? { x: (f % 2 ? 6 : -6), y: 3 } : null,
      steam: 0,
    };
  }

  // 26. hoof_stomp_pin (100F, hit=42 — Z=3 Raised Front Hoof Double Smash + Ohtani Hoof Smear + Flash!)
  if (id === 'hoof_stomp_pin') {
    const r1 = win(f, 8, 26, 36, 42);
    const s1 = win(f, 40, 43, 48, 54);
    const r2 = win(f, 48, 58, 63, 68);
    const s2 = win(f, 66, 69, 76, 86);
    const liftAmt = max(r1, r2);
    const paws = [null, null, null, null];
    if (liftAmt > 0.08) {
      paws[3] = { active: true, x: cx0 + 44 + liftAmt * 8, y: GROUND_Y - 10 - liftAmt * 38, bipedal: liftAmt, toePitch: 0.42 };
    }
    const stompLife = max(
      f >= 41 && f <= 53 ? 1 - (f - 41) / 12 : 0,
      f >= 67 && f <= 79 ? 1 - (f - 67) / 12 : 0
    );
    let swipeTrail = null;
    if (f >= 36 && f <= 44) swipeTrail = { mode: 'hoof', legIdx: 3, fStart: 35, fEnd: min(f, 41), life: sin(((f - 36) / 8) * PI), width: 15 };
    else if (f >= 62 && f <= 70) swipeTrail = { mode: 'hoof', legIdx: 3, fStart: 61, fEnd: min(f, 67), life: sin(((f - 62) / 8) * PI), width: 16 };
    const apexFlash = f >= 41 && f <= 54
      ? { dt: f - 41, aim: [cx0 + 42, GROUND_Y - 10], strength: 0.96, tilt: 0.12 }
      : (f >= 67 && f <= 81 ? { dt: f - 67, aim: [cx0 + 42, GROUND_Y - 10], strength: 1.08, tilt: -0.10 } : null);
    const shake = (f >= 41 && f <= 45) || (f >= 67 && f <= 71) ? { x: (f % 2 ? 5 : -5), y: 5 } : null;
    return {
      cx: cx0, rear: liftAmt * 0.36,
      bodyDrop: (s1 + s2) * 5.5 - liftAmt * 4.0,
      pitch: -liftAmt * 0.24 + (s1 + s2) * 0.14,
      neckPitch: -liftAmt * 0.14 + (s1 + s2) * 0.20,
      headPitch: -liftAmt * 0.12 + (s1 + s2) * 0.22,
      maneFlare: 0.92, tailWave: f * 0.18, tailLift: 0.55 + liftAmt * 0.40,
      expression: liftAmt > 0.25 ? 'roar' : 'fierce',
      feet: feetRest, paws, swipeTrail, apexFlash, shake,
      stompWave: stompLife > 0.05 ? { x: cx0 + 36, y: GROUND_Y, life: stompLife, scale: 1.35 } : null,
      dust: stompLife > 0.1 ? [{ x: cx0 + 36, y: GROUND_Y, life: stompLife, size: 1.4 }] : [],
      steam: 0,
    };
  }

  // 27. leap_gore_slam (96F, hit=46, travel=76 — Aerial Gore Slam + Ohtani Apex Flash + Heavy Shake!)
  if (id === 'leap_gore_slam') {
    const worldXFn = buildBeatWorldX([{ f0: 18, f1: 48, dist: 76, power: 1.15 }]);
    const scrollX = worldXFn(f);
    const coil = win(f, 4, 18, 20, 24);
    const airT = f >= 18 && f <= 46 ? (f - 18) / 28 : -1;
    const airY = airT >= 0 ? sin(airT * PI) * 28 : 0;
    const slam = win(f, 45, 48, 56, 72);
    const feet = [0, 1, 2, 3].map((i) => worldLockedScheduledFoot(f, worldXFn, cx0, [
      { liftF: 18, landF: 46, pinF: 46, liftH: 18 },
    ], REST[i], { liftH: 18 }));
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.5);
    return {
      cx: cx0, scrollX, crouch: coil * 0.44 + slam * 0.48, airY,
      bodyDrop: coil * 5.5 + slam * 8.5,
      pitch: coil * 0.14 + (airT >= 0 ? mix(-0.18, 0.26, airT) : 0) + slam * 0.18,
      neckPitch: airT >= 0 ? mix(-0.14, 0.28, airT) : slam * 0.24,
      headPitch: airT >= 0 ? mix(-0.16, 0.34, airT) : slam * 0.28,
      maneFlare: 0.96, tailWave: f * 0.24, tailLift: 0.88,
      expression: slam > 0.3 ? 'fierce' : 'roar', feet, dust: imp.dust,
      biteSnap: f >= 45 && f <= 57 ? (1 - (f - 45) / 12) * 0.55 : 0,
      swipeTrail: f >= 38 && f <= 53 ? {
        mode: 'tusk', fStart: 37, fEnd: min(f, 48), life: sin(((f - 38) / 15) * PI), width: 20,
        flash: f >= 45 && f <= 62 ? { dt: f - 45, aim: [cx0 + 62, GROUND_Y - 26], strength: 1.24, tilt: 0.32 } : null,
      } : null,
      stompWave: f >= 45 && f <= 62 ? { x: cx0 + 34, y: GROUND_Y, life: 1 - (f - 45) / 17, scale: 1.55 } : null,
      hitFlash: f === 46 || f === 47 ? 0.50 : 0,
      shake: f >= 46 && f <= 51 ? { x: (f % 2 ? 7 : -7), y: 5 } : null,
      steam: coil * 0.50,
    };
  }

  // 28. frenzy_rampage (128F, hit=88, travel=168 — 4-Beat Unstoppable Rampage + Full Ohtani Ribbons & Flash!)
  if (id === 'frenzy_rampage') {
    const worldXFn = buildBeatWorldX([
      { f0: 18, f1: 42, dist: 42, power: 1.35 },
      { f0: 44, f1: 68, dist: 44, power: 1.35 },
      { f0: 70, f1: 96, dist: 50, power: 1.45 },
      { f0: 96, f1: 118, dist: 32, power: 0.70 },
    ]);
    const scrollX = worldXFn(f);
    const gait = quadGait(f, worldXFn, cx0, { period: 26, phases: [0, 0.45, 0.14, 0.58], stanceFrac: 0.42, liftH: 15, reachBias: 5, dustScale: 1.35 });
    const g1 = win(f, 26, 32, 38, 44);
    const g2 = win(f, 56, 62, 68, 74);
    const g3 = win(f, 82, 88, 96, 106);
    const hPitch = -(g1 * 0.40 + g2 * 0.42 + g3 * 0.58) + 0.16;
    let swipeTrail = null;
    if (f >= 26 && f <= 39) swipeTrail = { mode: 'tusk', fStart: 25, fEnd: min(f, 34), life: sin(((f - 26) / 13) * PI), width: 17 };
    else if (f >= 56 && f <= 70) swipeTrail = {
      mode: 'sweep_h', u: clamp((f - 56) / 8, 0.14, 1), life: f <= 63 ? 1.0 : clamp(1 - (f - 63) / 7, 0, 1), sweepDir: 1, rx: 76, ry: 22, width: 20, ox: 20, oy: 14,
      flash: f >= 61 && f <= 74 ? { dt: f - 61, aim: [cx0 + 88, GROUND_Y - 56], strength: 0.98, tilt: 0.08 } : null,
    };
    else if (f >= 83 && f <= 102) swipeTrail = {
      mode: 'uppercut_boom', u: clamp((f - 83) / 7, 0.16, 1), life: f <= 91 ? 1.0 : clamp(1 - (f - 91) / 11, 0, 1), width: 26,
      flash: f >= 87 && f <= 105 ? { dt: f - 87, aim: [cx0 + 96, GROUND_Y - 102], strength: 1.32, tilt: -0.50 } : null,
    };
    return {
      cx: cx0, scrollX, crouch: 0.22,
      bodyDrop: 2.5 + pairCushion(gait.feet, 1, 3) * 2.2 - g3 * 5.0,
      pitch: 0.08 - (g1 + g2) * 0.12 - g3 * 0.22,
      neckPitch: hPitch * 0.75, headPitch: hPitch,
      headYaw: g2 * 0.95,
      maneFlare: 1.0, tailWave: f * 0.28, tailLift: 0.96,
      expression: (f < 22 || g2 > 0.35 || g3 > 0.25) ? 'roar' : 'fierce',
      feet: gait.feet, dust: gait.dust,
      biteSnap: max(g1, g2, g3) * 0.55,
      swipeTrail,
      stompWave: f >= 86 && f <= 100 ? { x: cx0 + 38, y: GROUND_Y, life: 1 - (f - 86) / 14, scale: 1.45 } : null,
      shake: f >= 87 && f <= 92 ? { x: (f % 2 ? 7 : -7), y: 4 } : null,
      steam: win(f, 104, 112, 122, 127) * 0.60,
      echo: f >= 72 && f <= 88 ? 0.78 : 0,
    };
  }

  // 35. bullet_charge_uppercut (108F, hit=35, travel=168 — MAKHACHEV 9F BULLET SHOT "피융!" -> ARRIVAL "팡!!!!!!!!" SKYWARD UPPERCUT!)
  // ZERO choppy running steps! Deep coil -> 9F supersonic missile launch w/ 5x afterimage -> arrival dip -> EXPLOSIVE skyward tusk uppercut!
  if (id === 'bullet_charge_uppercut') {
    const coilFn = (t) => smooth(clamp((t - 2) / 18)) * (1 - smooth(clamp((t - 21) / 2)));
    const scrollFn = buildBeatWorldX([
      { f0: 22, f1: 31, dist: 152, power: 0.54 }, // 9F PURE SUPERSONIC BULLET SHOT ("피융!!!!")
      { f0: 31, f1: 35, dist: 16,  power: 0.55 }, // crisp 4F arrival impact stop right into skyward launch!
    ]);
    const scrollX = scrollFn(f);
    const coil = coilFn(f);
    const outCx = cx0 - coil * 13;
    const worldXFn = (t) => scrollFn(t) - coilFn(t) * 13;

    // ONE SINGLE EXPLOSIVE BULLET LEAP (liftF=22 -> landF=32) -> 4 hooves slam solidly into dirt & stay 100% ROOTED for the uppercut!
    const feet = [
      worldLockedScheduledFoot(f, worldXFn, outCx, [{ liftF: 22, landF: 33, pinF: 35, liftH: 15 }], REST[0], { liftH: 15 }),
      worldLockedScheduledFoot(f, worldXFn, outCx, [{ liftF: 22, landF: 32, pinF: 35, bias: 5, liftH: 17 }], REST[1], { liftH: 17 }),
      worldLockedScheduledFoot(f, worldXFn, outCx, [{ liftF: 22, landF: 33, pinF: 35, liftH: 14 }], REST[2], { liftH: 14 }),
      worldLockedScheduledFoot(f, worldXFn, outCx, [{ liftF: 22, landF: 32, pinF: 35, bias: 6, liftH: 18 }], REST[3], { liftH: 18 }),
    ];
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.55);

    const launch = win(f, 21, 24, 30, 33);
    const dip    = win(f, 30, 32, 33, 35); // razor 2F arrival compression dip!
    const boom   = win(f, 33, 36, 48, 70); // 3F EXPLOSIVE SKYWARD HEAD-WHIP "팡!!!!!!!!"

    const dust = [...imp.dust];
    if (f >= 22 && f <= 34) dust.push({ x: outCx - 54, y: GROUND_Y, life: 1 - (f - 22) / 12, size: 1.90 });
    if (f >= 31 && f <= 52) dust.push({ x: outCx + 42, y: GROUND_Y, life: 1 - (f - 31) / 21, size: 1.85 });

    const boomU = f >= 33 && f <= 52 ? clamp((f - 33) / 5, 0.22, 1) : 0;
    const boomLife = f >= 33 && f <= 52 ? (f <= 42 ? 1.0 : clamp(1 - (f - 42) / 10, 0, 1)) : 0;
    const shake = f >= 34 && f <= 41
      ? { x: (f % 2 ? 9 : -9) * (1 - (f - 34) / 8), y: (f % 2 ? -7 : 7) * (1 - (f - 34) / 8) }
      : null;

    return {
      cx: outCx, scrollX,
      rear: 0, // All 4 cloven hooves stay 100% ROOTED SOLIDLY on ground for maximum upward neck torque!
      crouch: coil * 0.58 + launch * 0.28 + dip * 0.58 - boom * 0.16,
      spineStretch: launch * 9.5 - coil * 5.0,
      airY: f >= 22 && f <= 31 ? sin(((f - 22) / 9) * PI) * 8.0 : 0,
      bodyDrop: coil * 9.5 + launch * 2.5 + dip * 9.0 + pairCushion(feet, 1, 3) * 2.4 - boom * 5.5,
      pitch: coil * 0.20 + launch * 0.12 + dip * 0.24 - boom * 0.28,
      arch: coil * 0.36 - launch * 0.22 + dip * 0.26 - boom * 0.30,
      neckPitch: coil * 0.28 + launch * 0.18 + dip * 0.38 - boom * 0.52,
      headPitch: coil * 0.34 + launch * 0.22 + dip * 0.48 - boom * 0.74, // Skyward explosive whip "팡!!!!!!!!"
      maneFlare: 0.76 + max(launch, boom) * 0.24,
      tailWave: f * 0.30,
      tailLift: 0.28 + max(launch, boom) * 0.72,
      tailTension: 0.98,
      expression: f >= 34 && f <= 66 ? 'roar' : 'fierce',
      feet, dust,
      biteSnap: f >= 34 && f <= 44 ? (1 - (f - 34) / 10) * 0.55 : 0,
      hitFlash: f === 35 || f === 36 ? 0.72 : 0,
      swipeTrail: boomLife > 0.05 ? {
        mode: 'uppercut_boom', u: boomU, life: boomLife, width: 28,
        flash: f >= 35 && f <= 54 ? { dt: f - 35, aim: [outCx + 96, GROUND_Y - 106], strength: 1.40, tilt: -0.52 } : null,
      } : null,
      stompWave: f >= 33 && f <= 52 ? { x: outCx + 42, y: GROUND_Y, life: 1 - (f - 33) / 19, scale: 1.75 } : null,
      chalkBursts: f >= 22 && f <= 34
        ? [{ x: outCx - 52, y: GROUND_Y, life: 1 - (f - 22) / 12, r: 19, seed: 22, dir: -1 }]
        : (f >= 33 && f <= 52 ? [
          { x: outCx + 44, y: GROUND_Y, life: 1 - (f - 33) / 19, r: 20, seed: 54, dir: 1 },
          { x: outCx - 22, y: GROUND_Y, life: 1 - (f - 33) / 19, r: 15, seed: 71, dir: -1 },
        ] : null),
      echo: f >= 22 && f <= 34 ? clamp(win(f, 22, 24, 31, 34) * 1.0, 0, 1.0) : 0, // 5-layer streaked bullet afterimage!
      shake,
      steam: coil * 0.65 + win(f, 68, 76, 94, 104) * 0.60,
    };
  }

  // 29. face_flinch_shake (92F — 3D Head-Yaw Recovery Shake, ZERO Flat Buzz!)
  if (id === 'face_flinch_shake') {
    const flinch = win(f, 4, 12, 22, 32);
    const sh = win(f, 30, 38, 68, 78);
    const cyc = (f - 30) * 0.30;
    const yawRaw = sh * sin(cyc) * 0.85;
    return {
      cx: cx0 - flinch * 6.5,
      crouch: flinch * 0.18 + sh * 0.10,
      bodyDrop: flinch * 3.5 + sh * 1.8,
      pitch: -flinch * 0.12,
      neckPitch: -flinch * 0.24, headPitch: -flinch * 0.28,
      headYaw: yawRaw >= 0 ? yawRaw : yawRaw * 0.46,
      headYawVel: sh * cos(cyc) * 0.26,
      bodyTwist: sh * 0.7, bodyTwistPhase: cyc - 0.8,
      maneFlare: 0.70 + (flinch + sh) * 0.30,
      tailWave: f * 0.16, tailLift: 0.40,
      expression: flinch > 0.35 ? 'hurt' : 'fierce',
      feet: feetRest, hitFlash: flinch * 0.85, steam: 0.45,
    };
  }

  // 30. heavy_stagger (88F, travel=-36)
  if (id === 'heavy_stagger') {
    const worldXFn = buildBeatWorldX([{ f0: 6, f1: 38, dist: -36, power: 0.75 }]);
    const scrollX = worldXFn(f);
    const hit = win(f, 4, 10, 26, 44);
    const feet = [0, 1, 2, 3].map((i) => worldLockedScheduledFoot(f, worldXFn, cx0, [
      { liftF: 10 + (i % 2) * 8, landF: 24 + (i % 2) * 8, pinF: 28 + (i % 2) * 6, liftH: 10 },
    ], REST[i], { liftH: 10, dir: -1 }));
    const imp = evaluateQuadImpact(feet, GROUND_Y, 1.15);
    return {
      cx: cx0, scrollX, crouch: hit * 0.36, bodyDrop: hit * 6.5,
      pitch: -hit * 0.12, arch: hit * 0.24, neckPitch: -hit * 0.16, headPitch: -hit * 0.18,
      maneFlare: 0.82, tailWave: f * 0.14, tailLift: 0.22,
      expression: hit > 0.40 ? 'hurt' : 'fierce',
      feet, dust: imp.dust, hitFlash: hit * 0.90, steam: 0.50,
    };
  }

  // 31. surrounded_bristle (112F — 3D Glance Vigilance + 100% Bristle Crest, ZERO Blank Front Staring!)
  if (id === 'surrounded_bristle') {
    const low = win(f, 6, 20, 92, 106);
    const scan = win(f, 26, 40, 62, 76);
    const clack = win(f, 74, 78, 82, 86);
    return {
      cx: cx0, crouch: low * 0.36, bodyDrop: low * 5.2,
      pitch: low * 0.10, arch: low * 0.26,
      neckPitch: low * 0.14 - clack * 0.08, headPitch: low * 0.16 - clack * 0.10,
      headYaw: scan * 0.72, // Crisp 40° 3D side glance (NEVER blank front stare!)
      maneFlare: 0.65 + low * 0.35, tailWave: f * 0.14, tailLift: 0.45 + low * 0.40,
      expression: 'fierce', feet: feetRest,
      steam: 0.42 + clack * 0.52,
    };
  }

  // 32. collapse_fall (92F, travel=-18 — Ground-Visible Folded Hooved Legs!)
  if (id === 'collapse_fall') {
    const hit = win(f, 2, 10, 20, 30);
    const fallU = smooth(clamp((f - 18) / 34, 0, 1));
    const bounce = f >= 48 && f <= 62 ? sin(((f - 48) / 14) * PI) * 2.5 : 0;
    return {
      cx: cx0 - fallU * 14,
      prone: fallU,
      crouch: (1 - fallU) * hit * 0.40,
      bodyDrop: bounce,
      pitch: mix(-hit * 0.12, 0.06, fallU),
      neckPitch: mix(-hit * 0.16, 0.16, fallU),
      headPitch: mix(-hit * 0.20, 0.14, fallU),
      maneFlare: mix(0.65, 0.15, fallU),
      tailWave: f * 0.06, tailLift: 0.02,
      expression: fallU > 0.72 ? 'tired' : 'hurt',
      feet: feetRest,
      hitFlash: hit * 0.90,
      stompWave: f >= 46 && f <= 60 ? { x: cx0 - 8, y: GROUND_Y, life: 1 - (f - 46) / 14, scale: 1.3 } : null,
      dust: f >= 46 && f <= 62 ? [{ x: cx0 - 10, y: GROUND_Y, life: 1 - (f - 46) / 16, size: 1.45 }] : [],
      steam: fallU * 0.55,
    };
  }

  // 33. prone_struggle (120F — Ground-Visible Prone Heavy Breathing!)
  if (id === 'prone_struggle') {
    const bPhase = (f % 60) / 60;
    const br = asymBreath(bPhase);
    const exhale = clamp(-br, 0, 1);
    return {
      cx: cx0 - 14,
      prone: 1.0,
      fatigue: max(0.85, fat),
      breath: br * 1.4,
      bellyLag: br * 1.1,
      bodyDrop: br * 1.1,
      pitch: 0.05 + br * 0.02,
      neckPitch: 0.16 + br * 0.04,
      headPitch: 0.14 + br * 0.05,
      maneFlare: 0.16,
      tailWave: f * 0.05, tailLift: 0.02,
      blink: blinkWin(f, 48, 14),
      expression: 'tired',
      feet: feetRest,
      steam: 0.45 + exhale * 0.50,
      sigh: 0.50 + exhale * 0.45,
      breathPhase: bPhase,
    };
  }

  // 34. furious_getup (98F — Ground-Pinned Heavy Push-Up -> Furious Roar!)
  if (id === 'furious_getup') {
    const riseU = smooth(clamp((f - 16) / 48, 0, 1));
    const roarP = win(f, 64, 72, 86, 96);
    const dust = [];
    if (f >= 26 && f <= 40) dust.push({ x: cx0 + 26, y: GROUND_Y, life: 1 - (f - 26) / 14, size: 1.1 });
    if (f >= 48 && f <= 62) dust.push({ x: cx0 - 38, y: GROUND_Y, life: 1 - (f - 48) / 14, size: 1.15 });
    return {
      cx: mix(cx0 - 14, cx0, riseU),
      prone: 1 - riseU,
      crouch: sin(riseU * PI) * 0.45,
      bodyDrop: sin(riseU * PI) * 4.5 - roarP * 2.5,
      pitch: mix(0.06, -0.08 * roarP, riseU),
      neckPitch: mix(0.16, -0.20 * roarP, riseU),
      headPitch: mix(0.14, -0.22 * roarP, riseU),
      maneFlare: mix(0.18, 0.98, riseU),
      tailWave: f * 0.14, tailLift: mix(0.02, 0.82, riseU),
      expression: roarP > 0.35 ? 'roar' : (riseU > 0.35 ? 'fierce' : 'tired'),
      feet: pinInPlaceFeet(mix(cx0 - 14, cx0, riseU), REST),
      dust,
      roarWave: f >= 68 && f <= 88 ? { life: sin(((f - 68) / 20) * PI), scale: 1.0 } : null,
      steam: 0.48 + roarP * 0.42,
    };
  }

  return null;
}

const BOAR_REST_OFFSETS_LOCAL = REST;
