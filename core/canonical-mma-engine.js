import {drawPixelView} from '../engine/face-sampling.js?v=20261221_092647_codex';
// canonical-mma-engine.js — Universal Shared MMA Video Tool Core
// Powered 100% by the canonical `make-weight` / `ufc335` 640x320 Sakuga Skill Engine:
//   - 86+ hand-authored authentic martial-arts skills (Boxing, Kickboxing, Muay Thai, Wrestling, BJJ, Freestyle, Common)
//   - Genuine Clean / Guard / Evade outcome branches + standing-to-mat entries (`entryFrames`)
//   - Canonical `stoppage-poses.js` KO/TKO finishes + `victory-pose.js` celebration + `idle-pose.js` breathing stances
//   - Zero-cut continuous multi-skill Bout Sequence Compiler (`dissolvePose` footwork transitions)
//   - Safe Git Toolkit Production Bridges ONLY:
//       1) `Vanilagy/mediabunny` WebCodecs 60fps H.264 MP4 export (+ `#00FF00` Chroma Green background)
//       2) Frame-exact SFX / OTIO cues JSON export (`master_audio.py` Pedalboard & `export_otio.py` DaVinci Resolve)
//       3) `rembg` BiRefNet 96x104 custom PNG head hot-swap (`wardrobe.setCustomHead`)
//   - ZERO synthetic 4-key DSL, ZERO Rapier2D fighter ragdolls, ZERO gorilla-jaw bleed onto human heads.

import '../engine/viewer-compat.js?v=20261221_092647_codex';
import { pixelAsset } from '../engine/asset-url.js?v=20261221_092647_codex';
import { clamp, MAT_Y, mirrorRole, mix } from '../engine/build.js?v=20261221_092647_codex';
import { fighterRenderer } from '../engine/fighter-pixels.js?v=20261221_092647_codex';
import { idlePose, idleFrameRate } from '../engine/idle-pose.js?v=20261221_092647_codex';
import { applySpecialMotion } from '../engine/pose-editor/special.js?v=20261221_092647_codex';
import { applyPoseFrame, savedEdit } from '../engine/pose-editor/runtime.js?v=20261221_092647_codex';
import { SKILLS, ROUTES, routeName, LEVELS, currentBeat } from '../engine/skill-library.js?v=20261221_092647_codex';
import { createSkillPlayer, drawPoseShadows } from '../engine/skill-player.js?v=20261221_092647_codex';
import { createSkillSound } from '../engine/skill-impact.js?v=20261221_092647_codex';
import { loadWardrobe } from '../engine/wardrobe.js?v=20261221_092647_codex';
import { movePose } from '../engine/skill-backspin.js?v=20261221_092647_codex';
import { descend } from '../engine/skill-grapple.js?v=20261221_092647_codex';
import { stoppedFighter } from '../engine/stoppage-poses.js?v=20261221_092647_codex';
import { victoryPose } from '../engine/victory-pose.js?v=20261221_092647_codex';
import {
  APPROVED_KO_PRESET_IDS,
  KO_POSE_CATALOG,
  buildKoCollapsePose,
  isApprovedKoPreset,
  pickApprovedKoPreset,
} from '../engine/ko-poses.js?v=20261221_092647_codex';
import { MYTHIC_RIG } from '../engine/mythic-skills.js?v=20261221_092647_codex';
import {
  FIGHTER_PRESETS,
  getFighterPreset,
  listAllFighterPresets,
  registerCustomFighter,
} from './fighter-registry.js?v=20261221_092647_codex';

export const ENGINE_VERSION = '3.0-canonical-make-weight';
export const FPS = 60;
const IDLE_VIEW = { x: 24, y: 14, h: 136 };
const POINT_KEYS = ['hip', 'head', 'chin', 'home'];
const LIMB_KEYS = ['shoulders', 'elbows', 'hands', 'fists', 'roots', 'knees', 'ankles', 'feet'];

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (n) => {
  const t = clamp(n, 0, 1);
  return t * t * (3 - 2 * t);
};

export const STAGE_PRESETS = [
  { id: 'octagon', nameKo: 'UFC 옥타곤', asset: 'art/octagon_ufc335.png?v=1' },
  { id: 'concrete', nameKo: '콘크리트 주차장', asset: 'art/concrete_arena.png?v=1' },
  { id: 'hall', nameKo: '격투 체육관', asset: 'art/hall.png' },
  { id: 'roof', nameKo: '옥상 대결장', asset: 'art/roof.png' },
  { id: 'yard', nameKo: '야외 도장', asset: 'art/yard.png' },
  { id: 'savanna', nameKo: '사바나 아레나', asset: 'art/savanna_arena.png' },
  { id: 'sketch', nameKo: '원화 스케치', asset: null, sketch: true },
  { id: 'chroma', nameKo: '크로마키 그린 (#00FF00)', asset: null, chromaKey: true },
];

export const ROUTE_CATALOG = [
  ...ROUTES.map((id) => ({ id, nameKo: routeName(id) })),
  { id: 'finish', nameKo: '피니시·KO·대치' },
];

export const FINISH_SCENES = {
  'idle-stance': {
    id: 'idle-stance',
    ko: '전투 대치 스탠스 · 호흡',
    base: 'finish',
    tier: 1,
    description: '두 선수가 실측 체격과 고유 스탠스 실루엣·호흡으로 마주 선다.',
    count: 72,
    entryFrames: 0,
    hit: 36,
    beats: [{ kind: 'idle', frame: 36, power: 1, hand: 0 }],
    poses: [[0, '호흡 들숨'], [36, '호흡 날숨'], [71, '루프']],
    motion: 'stance',
    isSpecialScene: true,
  },
  'ko-head-collapse': {
    id: 'ko-head-collapse',
    ko: '헤드 KO 실신 쓰러짐 + 승리',
    base: 'finish',
    tier: 4,
    description: '공식 승인 ko-poses.js 6종 풀(①·②·④·⑥·⑨·⑩) 기반 서기→매트 연속 낙하 KO와 승자 세리머니.',
    count: 108,
    entryFrames: 0,
    hit: 34,
    beats: [{ kind: 'slam', frame: 34, power: 4, hand: 0 }],
    poses: [[0, '충격 직후'], [18, '균형 붕괴'], [34, '매트 안착'], [68, '승자 팔 들기'], [107, '피니시 확정']],
    motion: 'finish',
    stoppagePart: 'head',
    isSpecialScene: true,
  },
  'tko-body-fold': {
    id: 'tko-body-fold',
    ko: '바디샷 복부 접힘 TKO',
    base: 'finish',
    tier: 3,
    description: '복부·간 타격 누적 뒤 무릎을 꿇고 몸을 접는 정본 바디 스톱 자세.',
    count: 96,
    entryFrames: 0,
    hit: 36,
    beats: [{ kind: 'body', frame: 36, power: 3, hand: 0 }],
    poses: [[0, '복부 경직'], [24, '무릎 꺾임'], [48, '복부 감싸기'], [95, 'TKO 선언']],
    motion: 'finish',
    stoppagePart: 'body',
    isSpecialScene: true,
  },
  'tko-leg-crawl': {
    id: 'tko-leg-crawl',
    ko: '카프킥 다리 붕괴 TKO',
    base: 'finish',
    tier: 3,
    description: '하체 손상으로 체중을 지탱하지 못하고 매트에 무너지는 정본 레그 스톱.',
    count: 120,
    entryFrames: 0,
    hit: 42,
    beats: [{ kind: 'calf', frame: 42, power: 3, hand: 0 }],
    poses: [[0, '디딤발 붕괴'], [34, '매트 착지'], [72, '기어가기 시도'], [119, '레프리 스톱']],
    motion: 'finish',
    stoppagePart: 'legs',
    isSpecialScene: true,
  },
  'victory-raise': {
    id: 'victory-raise',
    ko: 'KO 승리 팔 번쩍 세리머니',
    base: 'finish',
    tier: 4,
    description: '쓰러진 상대 옆에서 승자가 두 팔을 번쩍 들어 올리는 정본 victory-pose.js.',
    count: 96,
    entryFrames: 0,
    hit: 54,
    beats: [{ kind: 'victory', frame: 54, power: 2, hand: 0 }],
    poses: [[0, 'KO 확정'], [32, '세리머니 시작'], [66, '승리 포효'], [95, '홀드']],
    motion: 'finish',
    stoppagePart: 'victory',
    isSpecialScene: true,
  },
};

export const PRESET_SEQUENCES = {
  gane_vs_aspinall_10duels: {
    id: 'gane_vs_aspinall_10duels',
    nameKo: '시릴 간 vs 톰 아스피날 · UFC 321 & 리매치 실전 예상 10대 격돌 풀 시퀀스 (GA1~GA10)',
    fighterA: 'ciryl_gane',
    fighterB: 'aspinall',
    stage: 'octagon',
    steps: [
      { skillId: 'duel-gane-asp-jab-vs-blitz-ko', lead: 0, outcome: 'yield', titleKo: '① 시릴 간 81" 잽·카프킥 ↔ 아스피날 어깨 페이크 · 1-2 파이프 블리츠 KO!!' },
      { skillId: 'duel-gane-asp-blitz-slip-bodykick-ko', lead: 0, outcome: 'yield', titleKo: '② 아스피날 1-2 블리츠 ↔ 시릴 간 풀슬립 · 체크 훅 · 리버 바디킥 · 크로스 KO!!' },
      { skillId: 'duel-gane-asp-legkick-chess-headkick-ko', lead: 0, outcome: 'yield', titleKo: '③ UFC 321 로우킥·크로스 ↔ 시릴 간 프론트 팁 · 전경 관자놀이 하이킥 KO!!' },
      { skillId: 'duel-gane-asp-pocket-counter-uppercut-ko', lead: 0, outcome: 'yield', titleKo: '④ 시릴 간 1-2 ↔ 동시 크로스카운터 · 아스피날 포켓 어퍼컷 · 라이트 훅 KO!!' },
      { skillId: 'duel-gane-asp-sprawl-muaythai-elbow-knee', lead: 0, outcome: 'yield', titleKo: '⑤ UFC 321 더블레그 슈트 ↔ 시릴 간 스프롤 · 라이징 엘보 · 스피어 니킥 KO!!' },
      { skillId: 'duel-gane-asp-feint-blast-double-gnp', lead: 0, outcome: 'yield', titleKo: '⑥ 시릴 간 카프킥 ↔ 아스피날 블래스트 더블레그 슬램 · 풀마운트 교차 파운딩 KO!!' },
      { skillId: 'duel-gane-asp-kick-catch-trip-gnp', lead: 0, outcome: 'yield', titleKo: '⑦ 시릴 간 미들킥 캐치 ↔ 아스피날 인사이드 트립 · 사이드 패스 · 3연 탑 파운딩!!' },
      { skillId: 'duel-gane-asp-clinch-trip-elbows-tko', lead: 0, outcome: 'yield', titleKo: '⑧ 아스피날 바디훅 ↔ 시릴 간 무에타이 플럼 니킥 · 클린치 스윕 · 탑 파운딩 TKO!!' },
      { skillId: 'duel-gane-asp-bjj-pass-arm-triangle', lead: 0, outcome: 'yield', titleKo: '⑨ 카운터 오버핸드 잠입 → BJJ 블랙벨트 하프 패스 · 암트라이앵글 탭아웃!!' },
      { skillId: 'duel-gane-asp-scramble-guillotine-tap', lead: 0, outcome: 'yield', titleKo: '⑩ 아스피날 저각 더블레그 ↔ 시릴 간 81" 하이엘보 스탠딩 길로틴 탭아웃!!' },
    ],
  },
  gane_vs_ngannou_full: {
    id: 'gane_vs_ngannou_full',
    nameKo: '시릴 간 (Bon Gamin · 193cm 112kg · UFC 헤비급 잠정 챔프) 단독 풀 쇼케이스 (UFC 270 매치업 vs 은가누 · 스탠스 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'ciryl_gane',
    fighterB: 'ngannou',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 193cm 81" 본 가맹 페더급 탄성 스탠스' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 카프킥' },
      { skillId: 'sig-gane-ufcparis-tuivasa-ko', lead: 0, outcome: 'yield', titleKo: '전용 ① UFC 파리 투이바사전 · 리버 바디킥 → 스나이퍼 크로스 KO (KO ①)!!' },
      { skillId: 'sig-gane-ufc256-jds-elbow', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 256 JDS전 · 무에타이 더블 크로스 엘보 컷!!' },
      { skillId: 'sig-gane-ufc265-lewis-clinic', lead: 0, outcome: 'yield', titleKo: '전용 ③ UFC 265 잠정 타이틀 · 81" 잽 → 카프킥 → 리버훅 · 크로스 클리닉!!' },
      { skillId: 'sig-gane-bon-gamin-redline', lead: 0, outcome: 'yield', titleKo: '전용 ④ "페더급처럼 움직이는 헤비급" · 레드라인 4단 킥 스톰!!' },
      { skillId: 'sig-gane-ufcparis-spivac-8limbs', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ UFC 파리 스피박전 · 13승 무패 무에타이 8지 연무!!' },
      { skillId: 'sig-gane-ufc-mayes-heelhook', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ UFC 싱가포르 메이스전 · 헤비급 희귀 이마나리 힐 훅!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + UFC 헤비급 잠정 챔피언 승리 세리머니' },
    ],
  },
  mcgregor_vs_khabib_full: {
    id: 'mcgregor_vs_khabib_full',
    nameKo: '코너 맥그리거 (The Notorious · UFC 2체급 챔프) 단독 풀 쇼케이스 (UFC 229 슈퍼파이트 vs 하빕 · 스탠스 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'conor_mcgregor',
    fighterB: 'khabib_nurmagomedov',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 175cm 74" 블레이드 가라테-복싱 스탠스' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'high-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 가라테 하이 헤드킥' },
      { skillId: 'sig-mcgregor-ufc194-13sec-ko', lead: 0, outcome: 'yield', titleKo: '전용 ① UFC 194 13초 KO · 페이드백 풀카운터 켈틱 크로스 (KO ②)!!' },
      { skillId: 'sig-mcgregor-ufc205-alvarez-4piece', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 205 두 체급 석권 · 포켓 4연타 머신건 피니시!!' },
      { skillId: 'sig-mcgregor-ufc246-shoulder-headkick', lead: 0, outcome: 'yield', titleKo: '전용 ③ UFC 246 40초 피니시 · 클린치 숄더 2연타 → 하이킥 → 크로스!!' },
      { skillId: 'sig-mcgregor-teep-spinning-backkick', lead: 0, outcome: 'yield', titleKo: '전용 ④ UFC 189 가라테-태권도 · 앞발 팁킥 → 180° 스피닝 백킥!!' },
      { skillId: 'sig-mcgregor-bolo-uppercut-left', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 미스틱 맥 · 볼로 어퍼컷 → 74" 핸드트랩 → 켈틱 크로스!!' },
      { skillId: 'sig-mcgregor-billionaire-left-ko', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 더 노토리어스 · 빌리어네어 스트럿 → 번개 켈틱 크로스 KO (KO ①)!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + UFC 최초 동시 두 체급 챔피언 승리 세리머니' },
    ],
  },
  khabib_vs_topuria_full: {
    id: 'khabib_vs_topuria_full',
    nameKo: '하빕 누르마고메도프 (The Eagle · 29-0 GOAT) 단독 풀 쇼케이스 (드림매치 vs 토푸리아 · 스탠스 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'khabib_nurmagomedov',
    fighterB: 'ilia_topuria',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 178cm 70" 더 이글 전진 압박 스탠스' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'mat-return', lead: 0, outcome: 'yield', titleKo: '공용 ② 다게스탄 매트 리턴 테이크다운' },
      { skillId: 'sig-khabib-ufc229-overhand-drop', lead: 0, outcome: 'yield', titleKo: '전용 ① UFC 229 맥그리거전 · 태클 페인트 → 스카이 오버핸드 KO!!' },
      { skillId: 'sig-khabib-ufc205-armbar-lock', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 205/254 · 암캐치 플라잉 암바 완전 신전!!' },
      { skillId: 'sig-khabib-ufc229-neck-crank', lead: 0, outcome: 'yield', titleKo: '전용 ③ UFC 229/242 · 백테이크 넥크랭크 · RNC 탭아웃!!' },
      { skillId: 'sig-khabib-ufc160-trujillo-suplex', lead: 0, outcome: 'yield', titleKo: '전용 ④ UFC 160 21회 테이크다운 신기록 · 컴뱃 삼보 스카이브리지 슬램!!' },
      { skillId: 'sig-khabib-eagle-flying-knee', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ "THE EAGLE" 독수리 점핑 니킥 → 라이징 셔블 어퍼컷!!' },
      { skillId: 'sig-khabib-smesh-handcuff-gnp', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ "Let\'s Talk Now · SMESH" 안다리 트립 → 3연 탑 파운딩!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 29승 무패 UFC 라이트급 GOAT 승리 세리머니' },
    ],
  },
  topuria_vs_makhachev_10duels: {
    id: 'topuria_vs_makhachev_10duels',
    nameKo: '일리아 토푸리아 vs 이슬람 마카체프 · 실전 예상 10대 격돌 풀 시퀀스 (TM1~TM10)',
    fighterA: 'ilia_topuria',
    fighterB: 'islam_makhachev',
    stage: 'octagon',
    steps: [
      { skillId: 'duel-top-mak-range-pocket-blitz', lead: 0, outcome: 'yield', titleKo: '① 티프·원거리 잽 돌파 → 토푸리아 딥 슬립 리버훅·레프트 훅·크로스 3연 포켓 블리츠!!' },
      { skillId: 'duel-top-mak-pocket-check-headkick', lead: 0, outcome: 'yield', titleKo: '② 포켓 진입 ↔ 마카체프 체크 훅 · UFC 294 관자놀이 하이킥 KO!!' },
      { skillId: 'duel-top-mak-sprawl-uppercut-ko', lead: 0, outcome: 'yield', titleKo: '③ 저각 싱글레그 태클 ↔ 조지아 그레코 스프롤 · 어퍼컷 · 오버핸드 KO!!' },
      { skillId: 'duel-top-mak-calf-kick-catch-counter', lead: 0, outcome: 'yield', titleKo: '④ 카프·미들킥 ↔ 마카체프 킥캐치 · 카운터 크로스 · 클린치 스피어 니!!' },
      { skillId: 'duel-top-mak-pocket-shootout-matador-ko', lead: 0, outcome: 'yield', titleKo: '⑤ UFC 308 중앙 바닥 찍기 → 동시 크로스카운터 · 엘 마타도르 레프트 훅 KO!!' },
      { skillId: 'duel-top-mak-kick-catch-trip-gnp', lead: 0, outcome: 'yield', titleKo: '⑥ 바디샷 압박 ↔ 마카체프 다게스탄 안다리 트립 · 사이드 패스 · 탑 파운딩!!' },
      { skillId: 'duel-top-mak-shot-guillotine-darce-trap', lead: 0, outcome: 'yield', titleKo: '⑦ 저각 태클 슈트 ↔ 토푸리아 스냅다운 길로틴·다스 초크 트랩!!' },
      { skillId: 'duel-top-mak-sambo-suplex-armtri', lead: 0, outcome: 'yield', titleKo: '⑧ 클린치 어퍼컷 ↔ 마카체프 덕언더 · 180° 오버헤드 컴뱃 삼보 수플렉스!!' },
      { skillId: 'duel-top-mak-greco-bodylock-slam-gnp', lead: 0, outcome: 'yield', titleKo: '⑨ 카프킥 ↔ 토푸리아 조지아 그레코 역전 슬램 · 풀마운트 2연 파운딩!!' },
      { skillId: 'duel-top-mak-scramble-arm-triangle-tap', lead: 0, outcome: 'yield', titleKo: '⑩ 포켓 훅 흡수 → 테이크다운 · 하프 패스 · UFC 280 암트라이앵글 탭아웃!!' },
    ],
  },
  makhachev_vs_topuria_full: {
    id: 'makhachev_vs_topuria_full',
    nameKo: '이슬람 마카체프 (P4P #1) 단독 풀 쇼케이스 (드림매치 vs 토푸리아 · 스탠스 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'islam_makhachev',
    fighterB: 'ilia_topuria',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 178cm 70.5" 다게스탄 컴뱃 삼보 스탠스' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 아웃사이드 카프킥' },
      { skillId: 'sig-makhachev-volk-headkick-ko', lead: 0, outcome: 'yield', titleKo: '전용 ① UFC 294 볼카노프스키전 · 페인트 → 관자놀이 하이킥 KO!!' },
      { skillId: 'sig-makhachev-oliveira-armtri', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 280 올리베이라전 · 다게스탄 암트라이앵글 초크 탭아웃!!' },
      { skillId: 'sig-makhachev-poirier-darce', lead: 0, outcome: 'yield', titleKo: '전용 ③ UFC 302/311 · 스냅다운 프론트 헤드락 다스 초크!!' },
      { skillId: 'sig-makhachev-sambo-judo-throw', lead: 0, outcome: 'yield', titleKo: '전용 ④ 세계 컴뱃 삼보 챔피언 · 공중 하이아치 수플렉스 스로우!!' },
      { skillId: 'sig-makhachev-check-hook-counter', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 다게스탄 복싱 마스터클래스 · 슬립 → 체크 훅 · 파워 크로스!!' },
      { skillId: 'sig-makhachev-dagestan-gnp-smash', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ "다게스탄 2~3년 유학" · 더블레그 슬램 → 풀마운트 2연 파운딩 KO!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + UFC P4P #1 2체급 챔피언 승리 세리머니' },
    ],
  },
  topuria_vs_oliveira_full: {
    id: 'topuria_vs_oliveira_full',
    nameKo: '일리아 토푸리아 (엘 마타도르) 단독 풀 쇼케이스 (UFC 317 vs 올리베이라 · 스탠스 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'ilia_topuria',
    fighterB: 'oliveira',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 170cm 69" 엘 마타도르 컴팩트 압박 복싱 스탠스' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'body-shot', lead: 0, outcome: 'yield', titleKo: '공용 ② 리버 바디샷' },
      { skillId: 'sig-topuria-holloway-point-ko', lead: 0, outcome: 'yield', titleKo: '전용 ① UFC 308 할로웨이전 · 바닥 찍기 → 사상 최초 레프트 훅 KO!!' },
      { skillId: 'sig-topuria-volk-pocket-bomb', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 298 볼카노프스키전 · 타이틀 탈취 3연 라이트 폭탄 KO!!' },
      { skillId: 'sig-topuria-oliveira-r1-ko', lead: 0, outcome: 'yield', titleKo: '전용 ③ UFC 317 올리베이라전 · 1R 2체급 석권 리버훅 → 체크훅 KO!!' },
      { skillId: 'sig-topuria-calf-overhand-trap', lead: 0, outcome: 'yield', titleKo: '전용 ④ 엘 마타도르 로우-하이 트랩 · 카프킥 → 수직 어퍼컷 · 훅!!' },
      { skillId: 'sig-topuria-herbert-body-head', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ UFC 런던 허버트전 · 하이셸 흡수 → 셔블 바디훅 · 오버핸드 KO!!' },
      { skillId: 'sig-topuria-greco-slam-gnp', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 조지아 그레코로만 · 매트 슬램 → 풀마운트 2연 파운딩 TKO!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + UFC 2체급 챔피언 승리 세리머니' },
    ],
  },
  morales_vs_prates_full: {
    id: 'morales_vs_prates_full',
    nameKo: '마이클 모랄레스 단독 풀 쇼케이스 (UFC 336 가상 매치 vs 프라치스 · 스탠스 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'michael_morales',
    fighterB: 'carlos_prates',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 183cm 79" 스파이더맨 엔트람 복싱-유도 스탠스' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 아웃사이드 카프킥' },
      { skillId: 'sig-morales-brady-uppercut-ko', lead: 0, outcome: 'yield', titleKo: '전용 ① UFC 322 브래디전 · 79" 라이플 크로스 → 어퍼컷 · 훅 TKO!!' },
      { skillId: 'sig-morales-magny-spin-elbow', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 베가스 96 매그니전 · 360° 스피닝 백엘보 다운!!' },
      { skillId: 'sig-morales-burns-uppercut-blitz', lead: 0, outcome: 'yield', titleKo: '전용 ③ UFC 베가스 106 번즈전 · 딥 크라우치 어퍼컷 → 오버핸드!!' },
      { skillId: 'sig-morales-spider-reach-combo', lead: 0, outcome: 'yield', titleKo: '전용 ④ 201cm 스파이더 리치 · 피스톤 잽 → 카프킥 · 크로스!!' },
      { skillId: 'sig-morales-entram-knee-highkick', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 엔트람 하이브리드 · 목 클린치 니킥 → 헤드 하이킥 KO!!' },
      { skillId: 'sig-morales-judo-slam-gnp', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 유도 3단·레슬링 · 매트 슬램 → 풀마운트 2연 파운딩 TKO!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 19승 무패 승리 세리머니' },
    ],
  },
  prates_vs_morales_5duels: {
    id: 'prates_vs_morales_5duels',
    nameKo: 'UFC 336 프라치스 vs 모랄레스 실전 예상 전투 5선 (장거리 팁·카프↔201cm 폭격 · 풀카운터 워크오프KO · 동시 크로스카운터 · 요격니↔유도슬램 · 360° 맞스핀KO)',
    fighterA: 'carlos_prates',
    fighterB: 'michael_morales',
    stage: 'octagon',
    steps: [
      { skillId: 'duel-pra-mor-range-chess', lead: 0, outcome: 'yield', titleKo: '예상전 ① 78" vs 79" 장거리 수싸움 — 타이 팁·카프킥 ↔ 스파이더 201cm 어퍼컷·크로스 돌파' },
      { skillId: 'duel-pra-mor-blitz-sniper-ko', lead: 0, outcome: 'yield', titleKo: '예상전 ② 모랄레스 1R 폭격 돌파 ↔ 프라치스 냉혈 풀카운터 · 에드워즈식 왼손 워크오프 KO!!' },
      { skillId: 'duel-pra-mor-pocket-crosscounter', lead: 0, outcome: 'yield', titleKo: '예상전 ③ 수소폭탄 vs 원자폭탄 포켓 난타전 — 동시 크로스카운터 충돌 · 슬립 어퍼컷!!' },
      { skillId: 'duel-pra-mor-knee-vs-judo-slam', lead: 0, outcome: 'yield', titleKo: '예상전 ④ 래드키식 복부 요격 니킥 ↔ 모랄레스 유도 3단 더블렉 슬램 · 풀마운트 파운딩!!' },
      { skillId: 'duel-pra-mor-double-spin-war', lead: 0, outcome: 'yield', titleKo: '예상전 ⑤ 360° 스피닝 백엘보 맞대결 — 매그니전 스핀 ↔ UFC 319 제프 닐식 역스핀 KO!!' },
    ],
  },
  park_vs_adesanya_10duels: {
    id: 'park_vs_adesanya_10duels',
    nameKo: '박준용 vs 아데산야 실전 근거 쌍방향 공방 10선 (D1~D10 전체 연속 재생)',
    fighterA: 'park_junyong',
    fighterB: 'adesanya',
    stage: 'octagon',
    steps: [
      { skillId: 'duel-park-ade-shell-vs-sniper', lead: 0, outcome: 'yield', titleKo: '① 80" 카프킥·잽 스나이핑 ↔ 철거북 하이셸 돌파 · 오버핸드 역습' },
      { skillId: 'duel-park-ade-matrix-trap', lead: 0, outcome: 'yield', titleKo: '② 박준용 원투 맹추격 ↔ 아데산야 매트릭스 풀카운터 · 물음표 킥 KO' },
      { skillId: 'duel-park-ade-knee-vs-takedown', lead: 0, outcome: 'yield', titleKo: '③ 브런슨식 요격 니킥 ↔ 철거북 맷집 돌파 · 더블렉·258타 파운딩' },
      { skillId: 'duel-park-ade-pocket-shootout', lead: 0, outcome: 'yield', titleKo: '④ 옥타곤 포켓 난타전 — 동시 크로스카운터 충돌 · 슬립 어퍼컷 반격' },
      { skillId: 'duel-park-ade-kick-catch-rnc', lead: 0, outcome: 'yield', titleKo: '⑤ 스위치 바디킥 캐치 → 덕언더 백테이크 · 두라예프/뒤플레시식 RNC' },
      { skillId: 'duel-park-ade-kick-catch-trip-gnp', lead: 0, outcome: 'yield', titleKo: '⑥ 바디킥 캐치 → 축발 안다리 트립 넘기기 → 좌·우·좌 3연타 파운딩' },
      { skillId: 'duel-park-ade-cage-underhook-elbow', lead: 0, outcome: 'yield', titleKo: '⑦ 싱글렉 진입 ↔ 아데산야 73% TDD 스프롤 · 클린치 컷 엘보·팁킥' },
      { skillId: 'duel-park-ade-calf-check-bodylock', lead: 0, outcome: 'yield', titleKo: '⑧ 카프킥 정강이 체크 → 스탠딩 바디락 허리후리기 → 사이드 니·엘보' },
      { skillId: 'duel-park-ade-slip-scramble-snapdown', lead: 0, outcome: 'yield', titleKo: '⑨ 잽 슬립 로우싱글 ↔ 위저 스크램블·체크훅 → 스냅다운 프런트헤드락 니' },
      { skillId: 'duel-park-ade-blitz-teep-switch-ko', lead: 0, outcome: 'yield', titleKo: '⑩ 철거북 1-2 러시 ↔ 아데산야 프런트 팁 스톱 · 스위치 니킥 · 훅 KO' },
    ],
  },
  park_vs_adesanya_5duels: {
    id: 'park_vs_adesanya_5duels',
    nameKo: '박준용 vs 아데산야 실전 근거 쌍방향 맞교환 5선 (카프킥↔오버핸드 · 매트릭스 물음표KO · 요격니↔258타 슬램 · 동시 크로스카운터 · 킥캐치 RNC)',
    fighterA: 'park_junyong',
    fighterB: 'adesanya',
    stage: 'octagon',
    steps: [
      { skillId: 'duel-park-ade-shell-vs-sniper', lead: 0, outcome: 'yield', titleKo: '맞교환 ① 80" 카프킥·잽 스나이핑 ↔ 철거북 하이셸 돌파 · 오버핸드 역습' },
      { skillId: 'duel-park-ade-matrix-trap', lead: 0, outcome: 'yield', titleKo: '맞교환 ② 박준용 원투 맹추격 ↔ 아데산야 매트릭스 풀카운터 · 물음표 킥 KO' },
      { skillId: 'duel-park-ade-knee-vs-takedown', lead: 0, outcome: 'yield', titleKo: '맞교환 ③ 브런슨식 요격 니킥 ↔ 철거북 맷집 돌파 · 더블렉·258타 파운딩' },
      { skillId: 'duel-park-ade-pocket-shootout', lead: 0, outcome: 'yield', titleKo: '맞교환 ④ 옥타곤 포켓 난타전 — 동시 크로스카운터 충돌 · 슬립 어퍼컷 반격' },
      { skillId: 'duel-park-ade-kick-catch-rnc', lead: 0, outcome: 'yield', titleKo: '맞교환 ⑤ 스위치 바디킥 캐치 → 덕언더 백테이크 · 두라예프/뒤플레시식 RNC' },
    ],
  },
  park_vs_adesanya_full: {
    id: 'park_vs_adesanya_full',
    nameKo: '박준용 (아이언 터틀) 단독 풀 쇼케이스 (하이셸 카운터·258타 3연타 파운딩·두라예프 RNC·딥 리버훅·철턱 러시 7종 + 공용 + 피니시)',
    fighterA: 'park_junyong',
    fighterB: 'adesanya',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 183cm 84kg 아이언 터틀 하이셸 압박 스탠스' },
      { skillId: 'sig-park-turtle-shell-dance', lead: 0, outcome: 'yield', titleKo: '전용 ⓪ 아이언 터틀 하이셸 가드 → 카운터 훅 · 오버핸드 KO!!' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'body-shot', lead: 0, outcome: 'yield', titleKo: '공용 ② 리버 바디샷' },
      { skillId: 'sig-park-258-ground-pound', lead: 0, outcome: 'yield', titleKo: '전용 ① UFC 역대 신기록 258타 · 더블렉 슬램 → 2연타 파운딩 지옥!!' },
      { skillId: 'sig-park-duraev-rnc-tap', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 4연승 두라예프전 · 압박 크로스 → 백초크(RNC) 탭아웃!!' },
      { skillId: 'sig-park-rps-faceoff-bomb', lead: 0, outcome: 'yield', titleKo: '전용 ③ 코리안 탑팀 레벨체인지 페인트 → 딥 리버 바디훅 · 오버핸드!!' },
      { skillId: 'sig-park-iron-zombie-walk', lead: 0, outcome: 'yield', titleKo: '전용 ④ 길바닥 잡초 철턱 안면 흡수 → 전진 크로스 · 어퍼컷 · 훅 러시!!' },
      { skillId: 'sig-park-pressure-jab-body', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 복싱하는 거북이 · 압박 잽 → 바디 스트레이트 · 숏 레프트 훅!!' },
      { skillId: 'sig-park-chain-slam-knee', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 체력 무한 더티복싱 · 목 클린치 니킥 → 브레이크 어퍼컷 KO!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 한국인 UFC 10승 승리 세리머니' },
    ],
  },
  adesanya_vs_pereira_full: {
    id: 'adesanya_vs_pereira_full',
    nameKo: '이스라엘 아데산야 단독 풀 쇼케이스 (UFC 287 활시위·물음표킥·매트릭스·록리·데스노트 7종 + 공용 + 피니시)',
    fighterA: 'adesanya',
    fighterB: 'pereira',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 193cm 80" 스타일벤더 스위치 스탠스' },
      { skillId: 'sig-adesanya-bow-arrow-ko', lead: 0, outcome: 'yield', titleKo: '전용 ⓪ UFC 287 페레이라 복수전 · 오른손 2연타 KO → 3연발 활시위!!' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 카프킥' },
      { skillId: 'sig-adesanya-question-mark', lead: 0, outcome: 'yield', titleKo: '전용 ① 스타일벤더 시그니처 · 44.5" 물음표 킥!!' },
      { skillId: 'sig-adesanya-matrix-pull', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 243 휘태커 KO · 매트릭스 네오 회피 → 체크 훅!!' },
      { skillId: 'sig-adesanya-rock-lee-combo', lead: 0, outcome: 'yield', titleKo: '전용 ③ UFC 234 앤더슨 실바전 · 록 리 체술 도발 → 2연타!!' },
      { skillId: 'sig-adesanya-death-note', lead: 0, outcome: 'yield', titleKo: '전용 ④ UFC 243 데스노트 이름 적기 → 44.5" 스나이퍼 하이킥!!' },
      { skillId: 'sig-adesanya-calf-check-tko', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ UFC 253 코스타전 · 카프킥 난타 → 체크 훅 TKO!!' },
      { skillId: 'sig-adesanya-flying-knee-whip', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 193cm 스위치 플라잉 스피어 니 → 203cm 카운터 크로스!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 챔피언 승리 세리머니' },
    ],
  },
  trump_vs_dummy_full: {
    id: 'trump_vs_dummy_full',
    nameKo: '도널드 트럼프 단독 풀 쇼케이스 (어코드언·YMCA·황금골프·벽돌장벽·WWE 23 7종 + 공용 + 피니시)',
    fighterA: 'trump',
    fighterB: 'dummy',
    stage: 'yard',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 190cm 어코드언 손짓 스탠스' },
      { skillId: 'sig-trump-youre-fired', lead: 0, outcome: 'yield', titleKo: '전용 ⓪ 어코드언 손짓 → "YOU\'RE FIRED!!" 해고 선고!!' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 카프킥' },
      { skillId: 'sig-trump-ymca-dance-cross', lead: 0, outcome: 'yield', titleKo: '전용 ① YMCA 더블 펌프 댄스 페이크 → 108kg 헤비 크로스!!' },
      { skillId: 'sig-trump-golden-golf', lead: 0, outcome: 'yield', titleKo: '전용 ② 황금 골프 드라이버 풀스윙 홈런 스매시!!' },
      { skillId: 'sig-trump-great-wall', lead: 0, outcome: 'yield', titleKo: '전용 ③ 거대 빨간 벽돌 장벽 소환 → 양손 장벽 돌진!!' },
      { skillId: 'sig-trump-yuge-slap', lead: 0, outcome: 'yield', titleKo: '전용 ④ "세상에서 제일 큰 손!" YUGE 왕손 따귀 2연타!!' },
      { skillId: 'sig-trump-wrestlemania-23', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ WWE 레슬매니아 23 · 빈스 맥마흔 태클 & 난타!!' },
      { skillId: 'sig-trump-tariff-uppercut', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ "WRONG!" 삿대질 페이크 → 108kg 승천 어퍼컷!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 보스 승리 세리머니' },
    ],
  },
  kim_vs_dummy_full: {
    id: 'kim_vs_dummy_full',
    nameKo: '김정은 단독 풀 쇼케이스 (현장지도 뒷짐 + 박수·빨간버튼·쌍안경·배치기 7종 + 공용 + 피니시)',
    fighterA: 'kim_jong_un',
    fighterB: 'dummy',
    stage: 'yard',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 현장지도 뒷짐 & 135kg 배 내밀기 스탠스' },
      { skillId: 'sig-kim-inspection-clap', lead: 0, outcome: 'yield', titleKo: '전용 ⓪ 영혼 없는 박수(K-박수) & 현장지도 삿대질!!' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 카프킥' },
      { skillId: 'sig-kim-belly-bump', lead: 0, outcome: 'yield', titleKo: '전용 ① 135kg 초중량 배치기 들이받기!!' },
      { skillId: 'sig-kim-red-button', lead: 0, outcome: 'yield', titleKo: '전용 ② 빨간 버튼 ("발사? 아니 점심(Lunch)이라 했다우!!")' },
      { skillId: 'sig-kim-binocular-bait', lead: 0, outcome: 'yield', titleKo: '전용 ③ 초근접 쌍안경 정찰 페이크 → 기습 뺨따귀!!' },
      { skillId: 'sig-kim-dictator-palm', lead: 0, outcome: 'yield', titleKo: '전용 ④ 135kg 인민복 스모 양손 장타!!' },
      { skillId: 'sig-kim-sumo-body-slam', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 135kg 육탄 바디프레스 · 지면 압살!!' },
      { skillId: 'sig-kim-aoji-uppercut', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ "현장지도 끝!" 삿대질 페이크 → 135kg 승천 어퍼컷!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 보스 승리 세리머니' },
    ],
  },
  gon_vs_dummy_full: {
    id: 'gon_vs_dummy_full',
    nameKo: '곤육맨 단독 풀 쇼케이스 (초장발 각성 + 스탠스 + 공용 + 자쟌켄/131화 전용 7종 + 피니시)',
    fighterA: 'gon',
    fighterB: 'dummy',
    stage: 'yard',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 곤육맨 천장 돌파 웨이브 초장발 스탠스' },
      { skillId: 'sig-gon-vow-awakening', lead: 0, outcome: 'yield', titleKo: '전용 ⓪ 제약과 서약 · 천장 돌파 웨이브 초장발 각성!!' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 카프킥' },
      { skillId: 'sig-gon-pitou-blitz-kick', lead: 0, outcome: 'yield', titleKo: '전용 ① 131화 개막 초고속 명치 킥!!' },
      { skillId: 'sig-gon-jajanken-rock', lead: 0, outcome: 'yield', titleKo: '전용 ② 자쟌켄: 묵 ("처음은 주먹! 가위 바위 묵!!")' },
      { skillId: 'sig-gon-jajanken-scissors', lead: 0, outcome: 'yield', titleKo: '전용 ③ 자쟌켄: 가위(치) — 넨 블레이드 2연 참격!!' },
      { skillId: 'sig-gon-jajanken-paper', lead: 0, outcome: 'yield', titleKo: '전용 ④ 자쟌켄: 보(빠) — 영거리 넨 충격파 → 추격 묵!!' },
      { skillId: 'sig-gon-pitou-ground-pound', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 피트 안면 쇄파 — 131화 연속 지면 파운딩!!' },
      { skillId: 'sig-gon-final-jajanken', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ "이걸로 끝이다" — 최후의 각성 자쟌켄 피니시!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 곤육맨 승리 세리머니' },
    ],
  },
  michelpereira_vs_dummy_full: {
    id: 'michelpereira_vs_dummy_full',
    nameKo: '미첼 페레이라 단독 풀 쇼케이스 (시그니처 자세 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'michel_pereira',
    fighterB: 'dummy',
    stage: 'hall',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 미첼 페레이라 카포에라-가라테 징가 스탠스' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ① 아웃사이드 카프킥' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ② 원투 스트레이트' },
      { skillId: 'sig-michel-flying-knee-right', lead: 0, outcome: 'yield', titleKo: '전용 ① 데몰리도르 플라잉 니 → 오른손 원펀치!!' },
      { skillId: 'sig-michel-liver-blitz-hook', lead: 0, outcome: 'yield', titleKo: '전용 ② UFC 299 61초 폭격 (리버 팁킥 → 바디 훅 → 턱 강타!!)' },
      { skillId: 'sig-michel-superman-low-cross', lead: 0, outcome: 'yield', titleKo: '전용 ③ 슈퍼맨 펀치 → 카프킥 → 원펀치 크로스!!' },
      { skillId: 'sig-michel-karate-question-kick', lead: 0, outcome: 'yield', titleKo: '전용 ④ 가라테 페인트 → 퀘스천 마크 하이킥!!' },
      { skillId: 'sig-michel-potieria-guillotine', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ UFC 301 54초 스탠딩 하이엘보 길로틴 초크!!' },
      { skillId: 'sig-michel-demolidor-suplex', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 데몰리도르 바디락 슬램 → 풀마운트 2연 파운딩!!' },
      { skillId: 'victory-raise', lead: 0, outcome: 'yield', titleKo: '승리 · 데몰리도르 옥타곤 포효 세리머니' },
    ],
  },
  hwanginsu_vs_dummy_full: {
    id: 'hwanginsu_vs_dummy_full',
    nameKo: '황인수 단독 풀 쇼케이스 (시그니처 자세 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'hwanginsu',
    fighterB: 'dummy',
    stage: 'hall',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 황인수 ROAD FC 킥복싱-MMA 압박 스탠스' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ① 아웃사이드 카프킥' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ② 원투 스트레이트' },
      { skillId: 'sig-hwang-calf-overhand', lead: 0, outcome: 'yield', titleKo: '전용 ① 카프킥 → 원펀맨 오버핸드 라이트!!' },
      { skillId: 'sig-hwang-one-punch-12', lead: 0, outcome: 'yield', titleKo: '전용 ② 원펀맨 3연 폭격 (잽 → 크로스 → 핵훅!!)' },
      { skillId: 'sig-hwang-slip-check-counter', lead: 0, outcome: 'yield', titleKo: '전용 ③ 페인트 딥 슬립 → 리버·핵어퍼 카운터!!' },
      { skillId: 'sig-hwang-low-high-kick', lead: 0, outcome: 'yield', titleKo: '전용 ④ 하이-로우 트랩 (카프킥 → 헤드 하이킥!!)' },
      { skillId: 'sig-hwang-sprawl-gnp-slam', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 챔피언 더블레그 슬램 → 풀마운트 2연 파운딩!!' },
      { skillId: 'sig-hwang-teep-blitz-hook', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 명치 프론트 팁킥 → 돌파 원펀치 훅!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 미들급 챔피언 승리 세리머니' },
    ],
  },
  madongseok_vs_dummy_full: {
    id: 'madongseok_vs_dummy_full',
    nameKo: '마동석 단독 풀 쇼케이스 (시그니처 자세 + 공용 + 전용 6종 + 피니시)',
    fighterA: 'madongseok',
    fighterB: 'dummy',
    stage: 'hall',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 마동석 30년 복싱 압박 스탠스' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'body-shot', lead: 0, outcome: 'yield', titleKo: '공용 ② 리버 바디샷' },
      { skillId: 'sig-ma-truth-room-slap', lead: 0, outcome: 'yield', titleKo: '전용 ① 진실의 방 싸다귀 → 21인치 핵원펀치 훅!!' },
      { skillId: 'sig-ma-crime-city-12', lead: 0, outcome: 'yield', titleKo: '전용 ② 30년 정통 복싱 (바디 → 어퍼 → 핵크로스!!)' },
      { skillId: 'sig-ma-boxing-bob-counter', lead: 0, outcome: 'yield', titleKo: '전용 ③ 록키 위빙 슬립 → 카운터 리버·핵어퍼!!' },
      { skillId: 'sig-ma-collar-bodylock-slam', lead: 0, outcome: 'yield', titleKo: '전용 ④ 마석도 바디락 괴력 슬램 → 철퇴 파운딩!!' },
      { skillId: 'sig-ma-collar-knee-cross', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 마석도 멱살 제압 니킥 → 21인치 불도저 크로스!!' },
      { skillId: 'sig-ma-double-hammer-lariat', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 불도저 해머 → 21인치 전완 래리어트!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 괴물형사 승리 세리머니' },
    ],
  },
  yujiro_vs_dummy_full: {
    id: 'yujiro_vs_dummy_full',
    nameKo: '한마 유지로 단독 풀 쇼케이스 (오거 스탠스 + 귀신의 등 개방 + 공용 + 시그니처 8종 + 피니시)',
    fighterA: 'yujiro',
    fighterB: 'dummy',
    stage: 'yard',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '시그니처 자세 · 오거 압도 스탠스 (유지로 vs 더미)' },
      { skillId: 'sig-yujiro-demon-back-pose', lead: 0, outcome: 'yield', titleKo: '전용 ⓪ 귀신의 등(데몬 백) 개방 포즈 · 어깨 너머 포효!!' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 카프킥' },
      { skillId: 'sig-yujiro-ogre-stomp', lead: 0, outcome: 'yield', titleKo: '전용 ① 오거 명치 정권 → 180° 수직 내려차기!!' },
      { skillId: 'sig-yujiro-benda-whip', lead: 0, outcome: 'yield', titleKo: '전용 ② 채찍 타격(벤다) → 촌경 바디 → 아구 파쇄 어퍼!!' },
      { skillId: 'sig-yujiro-05sec-blitz', lead: 0, outcome: 'yield', titleKo: '전용 ③ 0.5초 무의식 돌파 → 체크 훅 · 음속 정권!!' },
      { skillId: 'sig-yujiro-demon-backspin', lead: 0, outcome: 'yield', titleKo: '전용 ④ 귀신의 등(데몬 백) 360° 백엘보 → 정권 크로스!!' },
      { skillId: 'sig-yujiro-tiger-slayer', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 대호 도살 수도 내려찍기 → 관통 정권!!' },
      { skillId: 'sig-yujiro-ogre-crusher', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 오거 베어허그 스파인 크러시 → 지면 패대기 파운딩!!' },
      { skillId: 'sig-yujiro-shaori-knee', lead: 0, outcome: 'yield', titleKo: '전용 ⑦ 카쿠 해황 쇄파 — 박치기 클린치 → 폭쇄 플라잉 니!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 지상 최강 승리 세리머니' },
    ],
  },
  bruce_vs_dummy_full: {
    id: 'bruce_vs_dummy_full',
    nameKo: '이소룡 단독 풀 쇼케이스 (절권도 자세 + 공용 + 시그니처 8종 + 피니시)',
    fighterA: 'bruce_lee',
    fighterB: 'dummy',
    stage: 'yard',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '이소룡 시그니처 자세 · 절권도 배종(Bai Jong)' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'side-stop', lead: 0, outcome: 'yield', titleKo: '공용 ② 스톱 사이드킥' },
      { skillId: 'sig-bruce-one-inch-punch', lead: 0, outcome: 'yield', titleKo: '전용 ① 촌경 · 원 인치 펀치!!' },
      { skillId: 'sig-bruce-dragon-side-kick', lead: 0, outcome: 'yield', titleKo: '전용 ② 절권도 스톱 킥 → 드래곤 사이드 킥!!' },
      { skillId: 'sig-bruce-flying-dragon-kick', lead: 0, outcome: 'yield', titleKo: '전용 ③ 핑거 잽 → 이단옆차기 공중 드래곤 킥!!' },
      { skillId: 'sig-bruce-chain-fist-flurry', lead: 0, outcome: 'yield', titleKo: '전용 ④ 영춘권 연환권 · 드래곤 4연타!!' },
      { skillId: 'sig-bruce-nose-flick-counter', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 코 쓸기 도발 → 절권도 요격 카운터!!' },
      { skillId: 'sig-bruce-dragon-whip-spin', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 360° 드래곤 백스핀 → 하이 휩 킥!!' },
      { skillId: 'sig-bruce-enter-dragon-finish', lead: 0, outcome: 'yield', titleKo: '전용 ⑦ 용쟁호투 트래핑 슬램 → 피니시 파운딩' },
      { skillId: 'sig-bruce-stop-kick-intercept', lead: 0, outcome: 'yield', titleKo: '전용 ⑧ 무릎 스톱 체크 → 고스트 스텝 백피스트!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 드래곤 승리 세리머니' },
    ],
  },
  satan_vs_dummy_full: {
    id: 'satan_vs_dummy_full',
    nameKo: '미스터 사탄 단독 풀 쇼케이스 (공용 + 시그니처 7종 + 피니시)',
    fighterA: 'mr_satan',
    fighterB: 'dummy',
    stage: 'yard',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '세계 챔피언 대치 스탠스 (사탄 vs 더미)' },
      { skillId: 'one-two', lead: 0, outcome: 'yield', titleKo: '공용 ① 원투 스트레이트' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '공용 ② 카프킥' },
      { skillId: 'sig-satan-dynamite-kick', lead: 0, outcome: 'yield', titleKo: '전용 ① 다이너마이트 킥!!' },
      { skillId: 'sig-satan-megaton-punch', lead: 0, outcome: 'yield', titleKo: '전용 ② 사탄 미라클 스페셜 울트라 슈퍼 메가톤 펀치' },
      { skillId: 'sig-satan-rolling-punch', lead: 0, outcome: 'yield', titleKo: '전용 ③ 롤링 사탄 펀치 (360° 백스핀 → 크로스)' },
      { skillId: 'sig-satan-champion-slam', lead: 0, outcome: 'yield', titleKo: '전용 ④ 천하제일 바디슬램 → 피니시 파운딩' },
      { skillId: 'sig-satan-miracle-counter', lead: 0, outcome: 'yield', titleKo: '전용 ⑤ 챔피언 웨이브 슬립 → 미라클 카운터 어퍼!!' },
      { skillId: 'sig-satan-tile-lariat', lead: 0, outcome: 'yield', titleKo: '전용 ⑥ 기왓장 14장 수도 격파 → 챔피언 래리어트!!' },
      { skillId: 'sig-satan-headbutt-knees', lead: 0, outcome: 'yield', titleKo: '전용 ⑦ 천하제일 박치기 클린치 → 플라잉 더블 니!!' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: '공식 승인 KO 실신 + 챔피언 세리머니' },
    ],
  },
  ngannou_vs_atlas_3duels: {
    id: 'ngannou_vs_atlas_3duels',
    nameKo: '은가누 vs 전동식 아틀라스 전용전투 3종 하이라이트',
    fighterA: 'ngannou',
    fighterB: 'atlas',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '대치 스탠스 (120kg 은가누 vs 90kg 아틀라스)' },
      { skillId: 'duel-nga-atl-piston-escort', lead: 0, outcome: 'yield', titleKo: '전용전투 ① 피스톤 슬립 → 120kg 어퍼컷 셧다운 KO' },
      { skillId: 'duel-nga-atl-gyro-counter', lead: 0, outcome: 'yield', titleKo: '전용전투 ② 훅 가드 → 360° 자이로 백엘보·피스톤 KO' },
      { skillId: 'duel-nga-atl-slam-overload', lead: 0, outcome: 'yield', titleKo: '전용전투 ③ 바디락 슬램 → 액추에이터 과부하 파쇄 KO' },
    ],
  },
  ngannou_vs_atlas_full: {
    id: 'ngannou_vs_atlas_full',
    nameKo: '은가누 vs 전동식 아틀라스 풀 매치 (시그니처 + 공용기)',
    fighterA: 'ngannou',
    fighterB: 'atlas',
    stage: 'octagon',
    steps: [
      { skillId: 'one-two', lead: 0, outcome: 'guard', titleKo: '은가누 공용 원투 (아틀라스 가드)' },
      { skillId: 'sig-atlas-piston-blitz', lead: 1, outcome: 'yield', titleKo: '아틀라스 제로-백래시 피스톤 3연타' },
      { skillId: 'calf-kick', lead: 0, outcome: 'yield', titleKo: '은가누 공용 카프킥' },
      { skillId: 'sig-atlas-gyro-spin', lead: 1, outcome: 'evade', titleKo: '아틀라스 360° 자이로 스핀 (은가누 회피)' },
      { skillId: 'sig-ngannou-gane-slam', lead: 0, outcome: 'yield', titleKo: '은가누 120kg 바디락 파워 슬램·파운딩' },
      { skillId: 'duel-nga-atl-piston-escort', lead: 0, outcome: 'yield', titleKo: '전용전투 ① 포드 에스코트 어퍼컷 셧다운 KO' },
    ],
  },
  oliveira_vs_lopes_3duels: {
    id: 'oliveira_vs_lopes_3duels',
    nameKo: '올리베이라 vs 로페스 전용전투 3종 하이라이트',
    fighterA: 'oliveira',
    fighterB: 'lopes',
    stage: 'octagon',
    steps: [
      { skillId: 'duel-oli-lopes-kd-trap', lead: 0, outcome: 'yield', titleKo: '전용전투 ① 다운 → 가드 업킥·트라이앵글' },
      { skillId: 'duel-oli-lopes-armbar-backpack', lead: 0, outcome: 'yield', titleKo: '전용전투 ② 점핑 암바 → 히치하이커 백팩 RNC' },
      { skillId: 'duel-oli-lopes-bmf-spin-war', lead: 0, outcome: 'yield', titleKo: '전용전투 ③ 빰 니킥 × 스피닝 백엘보 BMF 난타전' },
      { skillId: 'victory-raise', lead: 0, outcome: 'yield', titleKo: '승리 세리머니' },
    ],
  },
  prates_vs_dummy_full: {
    id: 'prates_vs_dummy_full',
    nameKo: '카를로스 프라치스 시그니처 6종 완주 (The Nightmare · Fighting Nerds)',
    fighterA: 'carlos_prates',
    fighterB: 'dummy',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '나이트메어 롱가드 무에타이 대치' },
      { skillId: 'sig-prates-geoff-neal-spin-elbow', lead: 0, outcome: 'yield', titleKo: 'UFC 319 제프 닐 버저비터 360° 스피닝 백엘보 KO' },
      { skillId: 'sig-prates-nightmare-left-sniper', lead: 0, outcome: 'yield', titleKo: 'UFC 322 78" 나이트메어 저격 스트레이트 · 체크 훅' },
      { skillId: 'sig-prates-radtke-liver-knee', lead: 0, outcome: 'yield', titleKo: '타이 클린치 리버 니킥 → 수평 커팅 엘보' },
      { skillId: 'sig-prates-jdm-kick-elbows', lead: 0, outcome: 'yield', titleKo: 'UFC 퍼스 JDM전 DANGER 카프킥 → 바디킥 · 숏 엘보' },
      { skillId: 'sig-prates-thai-teep-headkick', lead: 0, outcome: 'yield', titleKo: '태국 100전 리드 팁 → 스나이퍼 하이킥 KO' },
      { skillId: 'sig-prates-thai-clinch-slam-elbows', lead: 0, outcome: 'yield', titleKo: '매트 슬램 → 풀마운트 2연타 파운딩 TKO' },
    ],
  },
  oliveira_vs_lopes_ufc335: {
    id: 'oliveira_vs_lopes_ufc335',
    nameKo: 'UFC 335 BMF 메인 (올리베이라 vs 로페스)',
    fighterA: 'oliveira',
    fighterB: 'lopes',
    stage: 'octagon',
    steps: [
      { skillId: 'sig-lopes-calf-counter', lead: 1, outcome: 'yield', titleKo: '로페스 카프킥 → 카운터 라이트 훅' },
      { skillId: 'sig-oliveira-chute-combo', lead: 0, outcome: 'guard', titleKo: '올리베이라 슈트복스 훅-오버핸드 (가드)' },
      { skillId: 'sig-lopes-spinning-elbow', lead: 1, outcome: 'evade', titleKo: '로페스 180° 스피닝 백엘보 (회피)' },
      { skillId: 'sig-oliveira-backpack-rnc', lead: 0, outcome: 'yield', titleKo: '올리베이라 인간 백팩 RNC 실신 피니시' },
      { skillId: 'victory-raise', lead: 0, outcome: 'yield', titleKo: '승리 세리머니' },
    ],
  },
  pereira_vs_pavlovich_3duels: {
    id: 'pereira_vs_pavlovich_3duels',
    nameKo: '페레이라 vs 파블로비치 전용전투 3종 하이라이트',
    fighterA: 'pereira',
    fighterB: 'pavlovich',
    stage: 'octagon',
    steps: [
      { skillId: 'idle-stance', lead: 0, outcome: 'yield', titleKo: '전투 대치 스탠스 (모아이 vs 84" 리치)' },
      { skillId: 'duel-per-pav-reach-calf', lead: 0, outcome: 'yield', titleKo: '전용전투 ① 84" 리치 슬립 → 카프킥·체크 훅 역전' },
      { skillId: 'duel-per-pav-blitz-ko', lead: 1, outcome: 'yield', titleKo: '전용전투 ② 파블로비치 레슬링 페이크 → 84" 3연 KO' },
      { skillId: 'duel-per-pav-chama-war', lead: 0, outcome: 'yield', titleKo: '전용전투 ③ 5R 심해 교차전 → 90° 차마 훅 KO' },
    ],
  },
  ufc335_highlights: {
    id: 'ufc335_highlights',
    nameKo: 'UFC 335 하이라이트 (페레이라 vs 파블로비치)',
    fighterA: 'pereira',
    fighterB: 'pavlovich',
    stage: 'octagon',
    steps: [
      { skillId: 'poatan-calf-hook', lead: 0, outcome: 'yield', titleKo: '페레이라 톡-빡 (쇼트컷 카프킥 → 체크 훅)' },
      { skillId: 'pavlovich-piston-cross', lead: 1, outcome: 'guard', titleKo: '파블로비치 84인치 잽-잽-크로스 (가드)' },
      { skillId: 'poatan-seuk-ppak', lead: 0, outcome: 'yield', titleKo: '페레이라 슥-빡 (바디 → 돌주먹 레프트 훅)' },
      { skillId: 'duel-per-pav-chama-war', lead: 0, outcome: 'yield', titleKo: '5R 차마 카운터 레프트 훅 KO 피니시' },
    ],
  },
  ngannou_vs_tyson: {
    id: 'ngannou_vs_tyson',
    nameKo: '은가누 vs 타이슨 (헤비급 타격전)',
    fighterA: 'ngannou',
    fighterB: 'tyson',
    stage: 'octagon',
    steps: [
      { skillId: 'one-two', lead: 0, outcome: 'evade', titleKo: '은가누 원투 (타이슨 회피)' },
      { skillId: 'dempsey-roll', lead: 1, outcome: 'yield', titleKo: '타이슨 피카부 댐프시롤 연타' },
      { skillId: 'uppercut', lead: 0, outcome: 'yield', titleKo: '은가누 카운터 헤비급 어퍼컷' },
      { skillId: 'ko-head-collapse', lead: 0, outcome: 'yield', titleKo: 'KO 피니시' },
    ],
  },
  aspinall_highlights: {
    id: 'aspinall_highlights',
    nameKo: '아스피날 vs 은가누 (초고속 시그니처)',
    fighterA: 'aspinall',
    fighterB: 'ngannou',
    stage: 'octagon',
    steps: [
      { skillId: 'sig-aspinall-blitz-12', lead: 0, outcome: 'yield', titleKo: '아스피날 1-2 탄성 블리츠' },
      { skillId: 'sig-ngannou-escort-upper', lead: 1, outcome: 'evade', titleKo: '은가누 포드 에스코트 어퍼 (회피)' },
      { skillId: 'sig-aspinall-speed-tackle', lead: 0, outcome: 'yield', titleKo: '아스피날 번개 블래스트 태클·파운딩' },
      { skillId: 'victory-raise', lead: 0, outcome: 'yield', titleKo: '승리 세리머니' },
    ],
  },
  mma_grapple_finish: {
    id: 'mma_grapple_finish',
    nameKo: '레슬링 → 주짓수 피니시 체인',
    fighterA: 'pereira',
    fighterB: 'jon_jones',
    stage: 'octagon',
    steps: [
      { skillId: 'ground-pound', lead: 1, outcome: 'yield', titleKo: '존 존스 태클 후 파운딩' },
      { skillId: 'rear-naked-choke', lead: 1, outcome: 'yield', titleKo: '리어 네이키드 초크' },
      { skillId: 'victory-raise', lead: 1, outcome: 'yield', titleKo: '승리 세리머니' },
    ],
  },
};

function loadImage(relPath, timeout = 0) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = timeout && setTimeout(() => {
      img.removeAttribute('src');
      reject(new Error('Image timeout: ' + relPath));
    }, timeout);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); reject(new Error('Image load failed: ' + relPath)); };
    img.src = pixelAsset(relPath);
  });
}

async function loadRig(path, timeout = 0) {
  const controller = new AbortController();
  const timer = timeout && setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(pixelAsset(path), { signal: controller.signal });
    if (!response.ok) throw new Error('rush-rig.json ' + response.status);
    return await response.json();
  } finally { clearTimeout(timer); }
}

async function loadForViewer(loader, path) {
  try { return await loader(path, 18000); }
  catch {
    const url = new URL(pixelAsset(path));
    url.searchParams.set('retry', Date.now());
    return loader(url.href, 25000);
  }
}

function makeSurface(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function mapPose(p, mapper) {
  const pose = { ...p };
  for (const key of POINT_KEYS) pose[key] = mapper(p[key], key);
  for (const key of LIMB_KEYS) pose[key] = p[key].map((pt, idx) => mapper(pt, key, idx));
  pose.belt = (x, y) => mapper(p.belt(x, y), 'belt');
  pose.soles = p.soles.map((sole, idx) => (x, y) => mapper(sole(x, y), 'sole', idx));
  return pose;
}

function blendPose(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const pose = { ...(t < 0.5 ? a : b) };
  for (const key of POINT_KEYS) pose[key] = mix(a[key], b[key], t);
  for (const key of LIMB_KEYS) pose[key] = a[key].map((pt, j) => mix(pt, b[key][j], t));
  pose.soles = a.soles.map((sole, j) => (x, y) => mix(sole(x, y), b.soles[j](x, y), t));
  pose.belt = (x, y) => mix(a.belt(x, y), b.belt(x, y), t);
  for (const key of ['lean', 'pelvis', 'angle', 'grip', 'squash', 'glove', 'drive', 'matContact', 'ribExpansion', 'breathHeadRise']) {
    pose[key] = lerp(a[key] || 0, b[key] || 0, t);
  }
  pose.fistAngles = a.fistAngles.map((n, j) => lerp(n, b.fistAngles[j], t));
  return pose;
}

// Anatomical standing-knee refinement from ufc335-stage.js:
// Prevents rear-knee bow-legged 'O' fold on standing strikes while leaving kicks and mat poses untouched.
function fixKnees(pose) {
  if (!pose || !pose.knees || !pose.roots || !pose.ankles) return pose;
  // Preserve 3D-rotated knee direction during genuine lower-body spins (turnBackspin / footPose)
  if (pose.hipYaw != null && (Math.abs(Math.sin(pose.hipYaw)) > 0.25 || Math.cos(pose.hipYaw) < 0.7)) return pose;
  const mat = 1 - smooth(((pose.matContact || 0) - 0.15) / 0.15);
  if (mat <= 0) return pose;
  const d = pose.d || 1;
  let out = null;
  for (let j = 0; j < 2; j++) {
    const r = pose.roots[j], k = pose.knees[j], a = pose.ankles[j];
    if (!r || !k || !a) continue;
    const vx = a[0] - r[0], vy = a[1] - r[1], len = Math.hypot(vx, vy) || 1;
    const w = mat * smooth((a[1] - (141 - 17)) / 6) * smooth((vy / len - 0.5) / 0.1);
    if (w <= 0.001) continue;
    let L1 = Math.hypot(k[0] - r[0], k[1] - r[1]);
    let L2 = Math.hypot(a[0] - k[0], a[1] - k[1]);
    const ratio = len / (L1 + L2);
    const target = clamp(0.965 + (ratio - 0.965) * 0.35, 0.955, 0.985);
    const sc = clamp(len / (target * (L1 + L2)), 0.80, 1.05);
    L1 *= sc; L2 *= sc;
    const reach = Math.min(Math.max(len, Math.abs(L1 - L2) + 0.01), L1 + L2 - 0.01);
    const along = (L1 * L1 - L2 * L2 + reach * reach) / (2 * reach);
    const bend = Math.sqrt(Math.max(0, L1 * L1 - along * along));
    const side = -d;
    const mx = r[0] + (vx * along) / reach;
    const my = r[1] + (vy * along) / reach;
    const nk = [mx - (side * vy * bend) / len, my + (side * vx * bend) / len];
    if (!out) out = { ...pose, knees: [...pose.knees] };
    out.knees[j] = [k[0] + (nk[0] - k[0]) * w, k[1] + (nk[1] - k[1]) * w];
  }
  return out || pose;
}

function sfxTypeForBeat(beat) {
  const k = beat.kind;
  if (['slam', 'suplex', 'splash', 'throw'].includes(k)) return 'mat_slam_heavy';
  if (['calf', 'low', 'round', 'high', 'spinKick', 'axe', 'leapKick', 'front', 'side', 'oblique'].includes(k)) return 'kick_whip_impact';
  if (['knee', 'jumpKnee', 'elbow'].includes(k)) return 'bone_crunch_hit';
  if (['pound', 'hook', 'upper', 'backfist'].includes(k)) return beat.power >= 4 ? 'heavy_ko_punch' : 'punch_thud';
  if (['straight', 'body'].includes(k)) return 'snap_punch';
  if (['choke', 'lock', 'clinch', 'shoot', 'trip', 'sprawl', 'control', 'pass', 'sweep', 'roll', 'lift'].includes(k)) return 'grapple_cloth_grip';
  return 'whoosh_footwork';
}

export function listAllSkills() {
  const std = Object.values(SKILLS).map((sk) => ({
    id: sk.id,
    ko: sk.ko,
    base: sk.base,
    baseNameKo: routeName(sk.base),
    ownerId: sk.ownerId || null,
    ownerKo: sk.ownerKo || null,
    tier: sk.tier,
    tierNameKo: LEVELS[sk.tier] || '기본',
    description: sk.description,
    count: sk.count,
    entryFrames: sk.entryFrames || 0,
    hit: sk.hit,
    beats: sk.beats,
    poses: sk.poses,
    motion: sk.motion,
    isSpecialScene: false,
  }));
  const specials = Object.values(FINISH_SCENES).map((sk) => ({
    ...sk,
    baseNameKo: '피니시·KO·대치',
    tierNameKo: LEVELS[sk.tier] || '피니시',
  }));
  return [...std, ...specials];
}

export function getSkillById(skillId) {
  return SKILLS[skillId] || FINISH_SCENES[skillId] || SKILLS['calf-kick'];
}

export async function createCanonicalMmaEngine({ progressive = false } = {}) {
  const stageImages = {};
  const image = progressive ? path => loadForViewer(loadImage, path) : loadImage;
  const stages = STAGE_PRESETS.filter(s => s.asset);
  const [data, wardrobe] = await Promise.all([
    progressive ? loadForViewer(loadRig, 'art/rush-rig.json') : loadRig('art/rush-rig.json'),
    loadWardrobe(image, { progressive }),
    ...stages.filter(s => !progressive || s.id === 'hall').map(async s => {
      try { stageImages[s.id] = await image(s.asset); }
      catch (error) {
        if (!progressive) throw error;
        const backdrop = makeSurface(320, 160);
        const ctx = backdrop.getContext('2d');
        ctx.fillStyle = '#1b293b';
        ctx.fillRect(0, 0, 320, 160);
        stageImages[s.id] = backdrop;
      }
    }),
  ]);
  const stageRequests = new Map();
  function prepareFighter(id) {
    return wardrobe.prepareHead(getFighterPreset(id).look);
  }
  function prepareStage(id) {
    if (stageImages[id]) return null;
    const stage = stages.find(s => s.id === id);
    if (!stage) return null;
    if (!stageRequests.has(id)) {
      const task = image(stage.asset).then(img => {
        stageImages[id] = img;
        if (id === 'octagon') player = createSkillPlayer(data, wardrobe, img, drawActor);
      }).catch(() => { stageImages[id] = stageImages.hall; })
        .finally(() => stageRequests.delete(id));
      stageRequests.set(id, task);
    }
    return stageRequests.get(id);
  }

  const looks = [
    { ...FIGHTER_PRESETS.pereira.look, bareHands: FIGHTER_PRESETS.pereira.bareHands },
    { ...FIGHTER_PRESETS.pavlovich.look, bareHands: FIGHTER_PRESETS.pavlovich.bareHands },
  ];
  wardrobe.choices[0] = looks[0];
  wardrobe.choices[1] = looks[1];

  const drawActorRaw = fighterRenderer(data.drawings, wardrobe);
  let lastDrawnPoses = [];
  const drawActor = (ctx, i, look, pose0, ...rest) => {
    const pose = fixKnees(pose0);
    lastDrawnPoses[i] = pose;
    return drawActorRaw(ctx, i, look, pose, ...rest);
  };

  let player = createSkillPlayer(data, wardrobe, stageImages.octagon || stageImages.hall, drawActor);
  const sound = createSkillSound();
  const plate = makeSurface(640, 320);
  const pCtx = plate.getContext('2d');

  let slotPresets = [FIGHTER_PRESETS.pereira, FIGHTER_PRESETS.pavlovich];

  function setFighters(idA, idB, overrides = {}) {
    const pA = getFighterPreset(idA);
    const pB = getFighterPreset(idB);
    slotPresets = [pA, pB];
    const bareOverride = overrides.bareHands;
    const batHiddenOverride = overrides.batHidden;
    const exprMode = overrides.expressionMode || 'auto';
    for (let i = 0; i < 2; i++) {
      const preset = slotPresets[i];
      const nextLook = {
        ...preset.look,
        bareHands: bareOverride != null ? Boolean(bareOverride) : Boolean(preset.bareHands),
        batHidden: batHiddenOverride != null ? Boolean(batHiddenOverride) : Boolean(preset.batHidden),
        forceExpression: exprMode === 'auto' ? null : exprMode,
      };
      if (overrides.customHeads?.[i]) {
        nextLook.customHeadImg = overrides.customHeads[i];
      }
      looks[i] = nextLook;
      wardrobe.choices[i] = nextLook;
    }
    return { fighterA: pA, fighterB: pB, looks };
  }

  function setCustomHead(slot, imgOrNull) {
    if (slot !== 0 && slot !== 1) return;
    wardrobe.setCustomHead(slot, imgOrNull);
    looks[slot] = { ...looks[slot], customHeadImg: imgOrNull || null };
    wardrobe.choices[slot] = looks[slot];
  }

  function idleShot(timeSec = 0) {
    const count = data.moves.idle.count || 72;
    const f = Math.floor(Math.max(0, timeSec) * FPS) % count;
    const frames = looks.map((look) => Math.floor(Math.max(0, timeSec) * idleFrameRate(look)) % count);
    const poses = looks.map((look, i) => movePose(idlePose(data, frames[i], look, i), i === 0 ? -8 : 8));
    const base = applyPoseFrame({ poses, looks, view: { ...IDLE_VIEW }, order: [1, 0] }, savedEdit('idle', f, count));
    return applySpecialMotion(base, 'idle', frames[0], count, 0, frames[1]);
  }

  function paintSpecialShot(outCanvas, poses, view, { stage = 'octagon', order = [1, 0] } = {}) {
    const stPreset = STAGE_PRESETS.find((s) => s.id === stage) || STAGE_PRESETS[0];
    const isChroma = Boolean(stPreset.chromaKey);
    const isSketch = Boolean(stPreset.sketch);
    const bgImg = stageImages[stPreset.id] || stageImages.octagon;

    pCtx.setTransform(2, 0, 0, 2, 0, 0);
    pCtx.imageSmoothingEnabled = false;
    if (isChroma) {
      pCtx.fillStyle = '#00ff00';
      pCtx.fillRect(0, 0, 320, 160);
    } else if (isSketch) {
      pCtx.fillStyle = '#dfcdb6';
      pCtx.fillRect(0, 0, 320, 160);
      pCtx.fillStyle = '#b6a791';
      pCtx.fillRect(0, MAT_Y, 320, 1);
    } else if (bgImg) {
      pCtx.drawImage(bgImg, 0, 0, 320, 160);
    }

    if (!isChroma) {
      drawPoseShadows(pCtx, poses, isSketch);
      for (const p of poses) {
        if (p.floorContacts) {
          pCtx.fillStyle = 'rgba(12, 16, 24, 0.56)';
          for (const [at, fw] of p.floorContacts) {
            const hw = Math.round(fw);
            if (hw > 0) pCtx.fillRect(Math.round(at) - hw, MAT_Y, hw * 2, 1);
          }
        }
      }
    }

    lastDrawnPoses = [];
    for (const i of order) {
      drawActor(pCtx, i, looks[i], poses[i]);
    }

    const h = clamp(view.h, 64, 160);
    const x = clamp(view.x, 0, 320 - h * 2);
    const y = clamp(view.y, 0, 160 - h);
    const out = outCanvas.getContext('2d');
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, outCanvas.width, outCanvas.height);
    drawPixelView(out,
      plate,
      Math.round(x * 2),
      Math.round(y * 2),
      Math.round(h * 4),
      Math.round(h * 2),
      outCanvas.width,
      outCanvas.height
    );
  }

  function renderSpecialScene(outCanvas, sceneDef, frameIdx, opts = {}) {
    const lead = opts.lead ?? 0;
    const loser = 1 - lead;
    const f = clamp(Math.round(frameIdx), 0, sceneDef.count - 1);
    const tSec = f / FPS;

    if (sceneDef.id === 'idle-stance') {
      const shot = idleShot(tSec);
      paintSpecialShot(outCanvas, shot.poses, shot.view, { stage: opts.stage, order: shot.order });
      return {
        skill: sceneDef,
        frame: f,
        startFrame: 0,
        endFrame: sceneDef.count - 1,
        totalFrames: sceneDef.count,
        beatLabel: f < 36 ? '호흡 들숨' : '호흡 날숨',
        isHit: false,
        hips: shot.poses.map((p) => [p.hip[0], p.hip[1]]),
      };
    }

    const baseIdle = idleShot(tSec);
    const readyPoses = idleShot(0.48).poses;
    const poses = baseIdle.poses.slice();
    const loserAnchor = loser === 1 ? 196 : 124;
    const winnerAnchor = lead === 0 ? 114 : 206;

    const winnerBase = movePose(baseIdle.poses[lead], winnerAnchor - baseIdle.poses[lead].hip[0]);
    const winnerReady = movePose(readyPoses[lead], winnerAnchor - readyPoses[lead].hip[0]);

    const koPresetId = (opts.koPreset && isApprovedKoPreset(opts.koPreset))
      ? opts.koPreset
      : (opts.koSeed != null ? pickApprovedKoPreset(opts.koSeed) : 'KO_01_BROKEN_SPRING_SUPINE');

    const buildOfficialKoLoser = (koFrame, alreadySettled = false) => {
      const [restA, restB] = MYTHIC_RIG.restPair(data, looks);
      const loserRest = loser === 0 ? restA : restB;
      const loserBase = MYTHIC_RIG.shiftPose(loserRest, loserAnchor - loserRest.hip[0], 0);
      const FALL_START = 6;
      const LAND_FRAME = 34;
      const startPose = MYTHIC_RIG.rigBody(
        loserBase,
        [loserBase.hip[0] - loserBase.d * 3, loserBase.hip[1] + 2],
        -12,
        { headDelta: -22 },
      );
      if (alreadySettled) {
        const settled = buildKoCollapsePose(loserBase, startPose, LAND_FRAME + 6, FALL_START, LAND_FRAME, MYTHIC_RIG, koPresetId);
        settled.expression = 'unconscious';
        return settled;
      }
      if (koFrame < FALL_START) {
        // Standing stunned recoil (feet planted, |lean|<=12deg — ZERO mid-air seated floating!)
        const st = koFrame / FALL_START;
        const p = MYTHIC_RIG.rigBody(
          loserBase,
          [loserBase.hip[0] - loserBase.d * 3 * st, loserBase.hip[1] + 2 * st],
          -12 * st,
          { headDelta: -22 * st },
        );
        p.hurt = 1;
        p.expression = 'hurt';
        p.koPresetId = koPresetId;
        p.koPresetApproved = true;
        p.koSettled = false;
        p.koBouncing = false;
        return p;
      }
      return buildKoCollapsePose(loserBase, startPose, koFrame, FALL_START, LAND_FRAME, MYTHIC_RIG, koPresetId);
    };

    if (sceneDef.stoppagePart === 'victory') {
      poses[loser] = buildOfficialKoLoser(40, true);
      poses[lead] = victoryPose(winnerBase, winnerReady, tSec + 0.32);
      poses[lead].expression = 'fierce';
      poses[lead].roar = 1;
    } else if (sceneDef.stoppagePart === 'head') {
      poses[loser] = buildOfficialKoLoser(f, false);
      if (tSec > 0.55) {
        poses[lead] = victoryPose(winnerBase, winnerReady, tSec - 0.15);
        poses[lead].expression = 'fierce';
        poses[lead].roar = 1;
      } else {
        poses[lead] = winnerBase;
        poses[lead].expression = tSec < 0.45 ? 'fierce' : 'neutral';
      }
    } else {
      poses[loser] = stoppedFighter(baseIdle.poses[loser], sceneDef.stoppagePart, loserAnchor, tSec, false);
      poses[loser].expression = 'hurt';
      poses[lead] = winnerBase;
      poses[lead].expression = tSec < 0.45 ? 'fierce' : 'neutral';
    }

    // Ensure living wavy hair phase on special scenes (KO / TKO / Victory) when not already set
    for (const p of poses) {
      if (p && p.hairWavePhase == null) p.hairWavePhase = f * 0.24;
    }
    // Draw downed fighter first so standing victor never gets clipped by floor layer
    const order = [loser, lead];
    const view = { x: 24, y: 18, h: 132 };
    paintSpecialShot(outCanvas, poses, view, { stage: opts.stage, order });

    let beatLabel = sceneDef.ko;
    for (const [pf, lbl] of sceneDef.poses) {
      if (f >= pf) beatLabel = lbl;
    }
    return {
      skill: sceneDef,
      frame: f,
      startFrame: 0,
      endFrame: sceneDef.count - 1,
      totalFrames: sceneDef.count,
      beatLabel,
      isHit: Math.abs(f - sceneDef.hit) <= 2,
      hips: poses.map((p) => [p.hip[0], p.hip[1]]),
    };
  }

  function renderSkillFrame(outCanvas, skillId, frameIdx, opts = {}) {
    const skill = getSkillById(skillId);
    if (skill.isSpecialScene) {
      return renderSpecialScene(outCanvas, skill, frameIdx, opts);
    }
    const showEntry = Boolean(opts.showEntry && skill.entryFrames > 0);
    const startFrame = showEntry ? -skill.entryFrames : 0;
    const endFrame = skill.count - 1;
    const f = clamp(Math.round(frameIdx), startFrame, endFrame);

    const lead = opts.lead ?? 0;
    const fx = opts.fx ?? true;
    const outcome = opts.outcome || 'yield';
    const ring = outcome === 'yield' ? undefined : { response: outcome };
    const stPreset = STAGE_PRESETS.find((s) => s.id === (opts.stage || 'octagon')) || STAGE_PRESETS[0];

    lastDrawnPoses = [];
    const display = player.render(outCanvas, skill, f, {
      fx,
      sketch: Boolean(stPreset.sketch),
      chromaKey: Boolean(stPreset.chromaKey),
      stageBg: stPreset.asset ? stageImages[stPreset.id] : null,
      lead,
      ring,
      flipStage: false,
    });

    const beat = currentBeat(skill, Math.max(0, f));
    let beatLabel = beat?.kind || '';
    if (f < 0 && skill.entryPoses) {
      const ef = skill.entryFrames + f;
      for (const [pf, lbl] of skill.entryPoses) {
        if (ef >= pf) beatLabel = `진입 · ${lbl}`;
      }
    } else if (skill.poses) {
      for (const [pf, lbl] of skill.poses) {
        if (f >= pf) beatLabel = lbl;
      }
    }
    const isHit = skill.beats.some((b) => Math.abs(f - b.frame) <= 1);
    return {
      skill,
      frame: f,
      startFrame,
      endFrame,
      totalFrames: endFrame - startFrame + 1,
      beat,
      beatLabel,
      isHit,
      ...(display?.contact ? {contact:display.contact} : {}),
      hips: lastDrawnPoses.map((p) => (p ? [p.hip[0], p.hip[1]] : [0, 0])),
    };
  }

  // Sample exact start/end world pose of a skill for seamless zero-cut sequence dissolve
  function sampleSkillEndpoint(step, isEnd, fx = true) {
    const skill = getSkillById(step.skillId);
    const lead = step.lead ?? 0;
    if (skill.isSpecialScene) {
      const shot = idleShot(0);
      return { poses: shot.poses, view: shot.view, order: shot.order };
    }
    const f = isEnd ? skill.count - 1 : 0;
    const ring = step.outcome && step.outcome !== 'yield' ? { response: step.outcome } : undefined;
    let view = { ...IDLE_VIEW };
    const sampler = {
      width: 640,
      height: 320,
      getContext: () => ({
        drawImage(src, x, y, _w, h) {
          view = { x: (x - (src.width === 1280 ? 320 : 0)) / 2, y: y / 2, h: h / 2 };
        },
      }),
    };
    player.render(sampler, skill, f, { fx, lead, ring, flipStage: false });
    const scene = player.frame(skill, f, looks, lead, ring);
    const order = (scene.order || [1, 0]).map((i) => (lead ? 1 - i : i));
    const poses = lead ? [mirrorRole(scene.poses[1], 160), mirrorRole(scene.poses[0], 160)] : scene.poses;
    return { poses, view, order };
  }

  function compileSequencePlan(steps, blendFrames = 14) {
    const segments = [];
    let cursor = 0;
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const skill = getSkillById(step.skillId);
      if (i > 0) {
        segments.push({
          kind: 'blend',
          fromStep: steps[i - 1],
          toStep: step,
          startFrame: cursor,
          duration: blendFrames,
          endFrame: cursor + blendFrames - 1,
        });
        cursor += blendFrames;
      }
      segments.push({
        kind: 'skill',
        step,
        skill,
        stepIdx: i,
        startFrame: cursor,
        duration: skill.count,
        endFrame: cursor + skill.count - 1,
      });
      cursor += skill.count;
    }
    return { steps, segments, totalFrames: cursor, blendFrames };
  }

  function renderSequenceFrame(outCanvas, plan, globalFrame, opts = {}) {
    const f = clamp(Math.round(globalFrame), 0, Math.max(0, plan.totalFrames - 1));
    const seg = plan.segments.find((s) => f >= s.startFrame && f <= s.endFrame) || plan.segments.at(-1);
    if (!seg) return null;

    if (seg.kind === 'skill') {
      const localF = f - seg.startFrame;
      const meta = renderSkillFrame(outCanvas, seg.step.skillId, localF, {
        ...opts,
        lead: seg.step.lead ?? 0,
        outcome: seg.step.outcome || 'yield',
      });
      return {
        ...meta,
        globalFrame: f,
        totalSequenceFrames: plan.totalFrames,
        segmentKind: 'skill',
        stepTitle: seg.step.titleKo || meta.skill.ko,
      };
    }

    // Smooth MMA footwork dissolve between consecutive canonical skills!
    const progress = (f - seg.startFrame + 1) / (seg.duration + 1);
    const t = smooth(progress);
    const from = sampleSkillEndpoint(seg.fromStep, true, opts.fx ?? true);
    const to = sampleSkillEndpoint(seg.toStep, false, opts.fx ?? true);
    const grounded = from.poses.some((p) => (p.matContact || 0) > 0.35) && to.poses.some((p) => (p.matContact || 0) > 0.35);

    const poses = from.poses.map((p, i) => {
      const next = to.poses[i];
      if (grounded) return descend(p, next, t);
      const tween = blendPose(p, next, t);
      const stride = clamp(Math.abs(p.hip[0] - next.hip[0]) / 12, 0, 1);
      if (stride < 0.06) return tween;
      return mapPose(tween, (pt, key, j) => {
        const phase = clamp(progress * 2 - ((j || 0) ^ (i & 1)), 0, 1);
        const lift = Math.sin(Math.PI * phase) * stride * 3.0;
        return [pt[0], pt[1] - (key === 'feet' || key === 'ankles' || key === 'sole' ? lift : key === 'knees' ? lift * 0.55 : 0)];
      });
    });

    const view = {
      x: lerp(from.view.x, to.view.x, t),
      y: lerp(from.view.y, to.view.y, t),
      h: lerp(from.view.h, to.view.h, t),
    };
    paintSpecialShot(outCanvas, poses, view, { stage: opts.stage, order: t < 0.5 ? from.order : to.order });
    return {
      skill: getSkillById(seg.toStep.skillId),
      frame: f,
      globalFrame: f,
      totalSequenceFrames: plan.totalFrames,
      segmentKind: 'blend',
      beatLabel: '스텝 전환 · 거리 조율',
      stepTitle: `전환 → ${seg.toStep.titleKo || getSkillById(seg.toStep.skillId).ko}`,
      isHit: false,
      hips: poses.map((p) => [p.hip[0], p.hip[1]]),
    };
  }

  function playFrameSound(skillId, frameIdx) {
    const sk = SKILLS[skillId];
    if (!sk || !sk.beats) return;
    for (const beat of sk.beats) {
      if (beat.frame === frameIdx) sound.hit(sk, beat);
    }
  }

  // Git Toolkit Bridge #1: Frame-exact SFX & OTIO timeline JSON for master_audio.py & export_otio.py
  function exportSkillCues(skillId, opts = {}) {
    const sk = getSkillById(skillId);
    const startOffset = opts.showEntry && sk.entryFrames > 0 ? sk.entryFrames : 0;
    const totalFrames = sk.count + startOffset;
    const durSec = Number((totalFrames / FPS).toFixed(4));
    const events = (sk.beats || []).map((b, idx) => {
      const f = b.frame + startOffset;
      return {
        id: `${sk.id}_beat_${idx + 1}`,
        frame: f,
        t_sec: Number((f / FPS).toFixed(4)),
        kind: b.kind,
        sfx_type: sfxTypeForBeat(b),
        power: b.power || 2,
        hitstop_frames: b.hold || 2,
        outcome: opts.outcome || 'yield',
      };
    });
    return {
      engine: ENGINE_VERSION,
      meta: { fps: FPS, fighter_a: slotPresets[0].id, fighter_b: slotPresets[1].id },
      fps: FPS,
      skill_id: sk.id,
      title_ko: sk.ko,
      fighter_a: slotPresets[0].id,
      fighter_b: slotPresets[1].id,
      duration_frames: totalFrames,
      duration_sec: durSec,
      compatible_tools: [
        'tools/git-toolkit/video/master_audio.py',
        'tools/git-toolkit/video/export_otio.py',
      ],
      scenes: [
        {
          id: `${sk.id}_${opts.outcome || 'yield'}`,
          t0: 0,
          t1: durSec,
          markers: events.map((e) => ({ name: `${e.sfx_type} (F${e.frame})`, t_sec: e.t_sec })),
        },
      ],
      sfx_events: events,
    };
  }

  function exportSequenceCues(plan) {
    const sfxEvents = [];
    const scenes = [];
    for (const seg of plan.segments) {
      if (seg.kind !== 'skill') continue;
      const sk = seg.skill;
      const t0 = Number((seg.startFrame / FPS).toFixed(4));
      const t1 = Number(((seg.startFrame + seg.duration) / FPS).toFixed(4));
      scenes.push({
        id: `${seg.stepIdx + 1}_${sk.id}_${seg.step.outcome || 'yield'}`,
        t0,
        t1,
      });
      for (const b of sk.beats || []) {
        const gf = seg.startFrame + b.frame;
        sfxEvents.push({
          id: `${sk.id}_F${gf}`,
          frame: gf,
          t_sec: Number((gf / FPS).toFixed(4)),
          skill_id: sk.id,
          kind: b.kind,
          sfx_type: sfxTypeForBeat(b),
          power: b.power || 2,
          outcome: seg.step.outcome || 'yield',
        });
      }
    }
    return {
      engine: ENGINE_VERSION,
      meta: { fps: FPS, fighter_a: slotPresets[0].id, fighter_b: slotPresets[1].id },
      fps: FPS,
      fighter_a: slotPresets[0].id,
      fighter_b: slotPresets[1].id,
      duration_frames: plan.totalFrames,
      duration_sec: Number((plan.totalFrames / FPS).toFixed(4)),
      compatible_tools: [
        'tools/git-toolkit/video/master_audio.py',
        'tools/git-toolkit/video/export_otio.py',
      ],
      scenes,
      sfx_events: sfxEvents,
    };
  }

  // Git Toolkit Bridge #2: Vanilagy/mediabunny WebCodecs 60fps H.264 MP4 export
  async function exportCanvasSequenceToMp4(outCanvas, renderAtFrame, totalFrames, { filename = 'mma_clip.mp4', onProgress } = {}) {
    const mod = await import('../../../tools/git-toolkit/web/webcodecs-exporter.mjs');
    const blob = await mod.exportCanvasToMp4(outCanvas, {
      fps: FPS,
      durationSec: Math.max(1, totalFrames) / FPS,
      bitrate: 10_000_000,
      renderAt: (_tSec, frameIdx) => renderAtFrame(frameIdx),
      onProgress,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return { bytes: blob.size, filename, frames: totalFrames };
  }

  return {
    ENGINE_VERSION,
    FPS,
    SKILLS,
    FINISH_SCENES,
    STAGE_PRESETS,
    ROUTE_CATALOG,
    PRESET_SEQUENCES,
    FIGHTER_PRESETS,
    APPROVED_KO_PRESET_IDS,
    KO_POSE_CATALOG,
    listAllSkills,
    getSkillById,
    listAllFighterPresets,
    registerCustomFighter,
    prepareFighter,
    renderRosterPortrait(id,canvas) {
      const head = wardrobe.head(0,0,getFighterPreset(id).look);
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      // Sample the full head directly, with no gloves or camera crop in the icon.
      ctx.drawImage(head,6,12,84,84,0,0,canvas.width,canvas.height);
    },
    prepareStage,
    setFighters,
    setCustomHead,
    renderSkillFrame,
    compileSequencePlan,
    renderSequenceFrame,
    playFrameSound,
    unlockAudio: () => sound.unlock(),
    exportSkillCues,
    exportSequenceCues,
    exportCanvasSequenceToMp4,
    getLooks: () => looks,
    getLastDrawnPoses: () => lastDrawnPoses,
  };
}
