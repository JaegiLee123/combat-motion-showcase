// signature-looks.js — Unified 30-Fighter True-Height & Neck-Free 16-Bit Caricature Registry
// Index 0 is generic modular fighter. IDs 1..30 correspond 1:1 to Rows 0..29 of engine/art/signature-heads.png (672 x 3120).

export const TYSON = 1,
  NGANNOU = 2,
  OHTANI = 3,
  SILVERBACK = 4,
  YOON = 5,
  PEREIRA = 6,
  PAVLOVICH = 7,
  JON_JONES = 8,
  KANG_HODONG = 9,
  EDDIE_HALL = 10,
  SHAQ = 11,
  ASPINALL = 12,
  OLIVEIRA = 13,
  LOPES = 14,
  ATLAS = 15,
  MR_SATAN = 16,
  DUMMY = 17,
  YUJIRO = 18,
  MADONGSEOK = 19,
  ENGINEAI_T800 = 20,
  UNITREE_H1_2 = 21,
  ENGINEAI_SE01 = 22,
  APOLLO = 23,
  FIGURE_02 = 24,
  OPTIMUS = 25,
  DIGIT = 26,
  WALKER_S2 = 27,
  UNITREE_G1 = 28,
  ONE_X_NEO = 29,
  AMECA = 30,
  BRUCE_LEE = 31,
  HWANG_INSU = 32,
  MICHEL_PEREIRA = 33,
  ADULT_GON = 34,
  KIM_JONG_UN = 35,
  TRUMP = 36,
  ADESANYA = 37,
  PARK_JUNYONG = 38,
  CARLOS_PRATES = 39,
  MICHAEL_MORALES = 40,
  ILIA_TOPURIA = 41,
  ISLAM_MAKHACHEV = 42,
  KHABIB_NURMAGOMEDOV = 43,
  CONOR_MCGREGOR = 44,
  CIRYL_GANE = 45,
  KR_AVG_MALE = 46,
  BAEKDU = 47,
  DONG_HYUN_KIM = 48, DANGUN = 49, WOOJUNG = 50, JULIEN_KANG = 51;

export const HUMANOID_ROBOT_IDS = new Set([
  ATLAS,
  ENGINEAI_T800,
  UNITREE_H1_2,
  ENGINEAI_SE01,
  APOLLO,
  FIGURE_02,
  OPTIMUS,
  DIGIT,
  WALKER_S2,
  UNITREE_G1,
  ONE_X_NEO,
  AMECA,
]);
export const isHumanoidRobotId = (id) => HUMANOID_ROBOT_IDS.has(id);

export const signatureNames = [
  '전성기 마이크 타이슨',
  '프란시스 은가누',
  '오타니 쇼헤이',
  '수컷 우두머리 실버백',
  '파랑머리 최홍만',
  '알렉스 페레이라',
  '세르게이 파블로비치',
  '존 존스',
  '전성기 강호동',
  '에디 홀',
  '전성기 샤킬 오닐',
  '톰 아스피날',
  '찰스 올리베이라',
  '디에고 로페스',
  '전동식 아틀라스',
  '미스터 사탄',
  '스파링 더미',
  '한마 유지로',
  '마동석',
  '엔진AI T800',
  '유니트리 H1-2',
  '엔진AI SE01',
  '앱트로닉 아폴로',
  '피규어 02',
  '테슬라 옵티머스',
  '애질리티 디지트',
  '유비테크 워커 S2',
  '유니트리 G1',
  '1X 네오',
  '아메카',
  '이소룡',
  '황인수',
  '미첼 페레이라',
  '곤육맨',
  '김정은',
  '도널드 트럼프',
  '이스라엘 아데산야',
  '박준용',
  '카를로스 프라치스',
  '마이클 모랄레스',
  '일리아 토푸리아',
  '이슬람 마카체프',
  '하빕 누르마고메도프',
  '코너 맥그리거',
  '시릴 간',
  '김평균 (20대 평균남)',
  '시베리아호랑이 백두',
  '김동현 · 스턴건', '단군', '우정잉', '줄리엔 강',
];

export const FIRST_SIGNATURE_FACE = 16;

export function signatureId(look) {
  const n = look?.face - FIRST_SIGNATURE_FACE + 1;
  return hasSignature(n) ? n : 0;
}

export const hasSignature = (id) => Number.isInteger(id) && id >= TYSON && id <= JULIEN_KANG;

// Verified real-world measurements (heightCm drives 100% of vertical leg/torso/head height scaling!)
const defaultMeasurements = {
  // Stylized game dimensions only. Never show these as measurements.
  [JULIEN_KANG]: {heightCm:194,weightKg:100,muscleKg:46}, // Game model, not personal measurements
  [DANGUN]: {heightCm:178,weightKg:72,muscleKg:34},
  [WOOJUNG]: {heightCm:168,weightKg:59,muscleKg:27},
  [DONG_HYUN_KIM]: {heightCm:185,weightKg:77.1,muscleKg:40.5},
  [BAEKDU]: { heightCm: 198, weightKg: 184, muscleKg: 78 }, // fictional upright build
  [TYSON]:       { heightCm: 178, weightKg: 99.0,  muscleKg: 49.0 },
  [NGANNOU]:     { heightCm: 193, weightKg: 120.0, muscleKg: 58.0 },
  [OHTANI]:      { heightCm: 193, weightKg: 95.3,  muscleKg: 44.0 },
  [SILVERBACK]:  { heightCm: 170, weightKg: 220, muscleKg: 60.0 },
  [YOON]:        { heightCm: 218, weightKg: 160.0, muscleKg: 72.0 },
  [PEREIRA]:     { heightCm: 193, weightKg: 110.2, muscleKg: 53.0 },
  [PAVLOVICH]:   { heightCm: 191, weightKg: 116.6, muscleKg: 59.0 },
  [JON_JONES]:   { heightCm: 193, weightKg: 112.0, muscleKg: 54.0 },
  [KANG_HODONG]: { heightCm: 182, weightKg: 130.0, muscleKg: 62.0 },
  [EDDIE_HALL]:  { heightCm: 190, weightKg: 165.0, muscleKg: 76.0 },
  [SHAQ]:        { heightCm: 216, weightKg: 150.0, muscleKg: 70.0 },
  [ASPINALL]:    { heightCm: 196, weightKg: 114.3, muscleKg: 55.0 },
  [OLIVEIRA]:    { heightCm: 178, weightKg: 70.3,  muscleKg: 36.0 },
  [LOPES]:       { heightCm: 180, weightKg: 70.3,  muscleKg: 35.5 },
  [ATLAS]:       { heightCm: 190, weightKg: 90.0,  muscleKg: 42.0 },
  [MR_SATAN]:    { heightCm: 188, weightKg: 94.0,  muscleKg: 48.0 },
  [DUMMY]:       { heightCm: 185, weightKg: 88.0,  muscleKg: 42.0 },
  [YUJIRO]:        { heightCm: 190, weightKg: 120.0, muscleKg: 64.0 },
  [MADONGSEOK]:    { heightCm: 178, weightKg: 108.0, muscleKg: 58.0 },
  // 11 New Humanoid Robots (S / A / B / C / D Combat-Power Tiers — Verified Official Specs)
  [ENGINEAI_T800]: { heightCm: 180, weightKg: 80.0,  muscleKg: 40.0 },
  [UNITREE_H1_2]:  { heightCm: 178, weightKg: 70.0,  muscleKg: 35.0 },
  [ENGINEAI_SE01]: { heightCm: 170, weightKg: 55.0,  muscleKg: 27.0 },
  [APOLLO]:        { heightCm: 173, weightKg: 73.0,  muscleKg: 35.0 },
  [FIGURE_02]:     { heightCm: 168, weightKg: 70.0,  muscleKg: 34.0 },
  [OPTIMUS]:       { heightCm: 173, weightKg: 57.0,  muscleKg: 28.0 },
  [DIGIT]:         { heightCm: 178, weightKg: 65.0,  muscleKg: 32.0 },
  [WALKER_S2]:     { heightCm: 176, weightKg: 70.0,  muscleKg: 35.0 },
  [UNITREE_G1]:    { heightCm: 132, weightKg: 35.0,  muscleKg: 17.5 },
  [ONE_X_NEO]:     { heightCm: 166, weightKg: 30.0,  muscleKg: 15.0 },
  [AMECA]:         { heightCm: 187, weightKg: 62.0,  muscleKg: 29.0 },
  [BRUCE_LEE]:     { heightCm: 172, weightKg: 64.0,  muscleKg: 35.0 },
  [HWANG_INSU]:    { heightCm: 182, weightKg: 92.0,  muscleKg: 48.0 },
  [MICHEL_PEREIRA]:{ heightCm: 185, weightKg: 93.0,  muscleKg: 49.0 },
  [ADULT_GON]:     { heightCm: 192, weightKg: 98.0,  muscleKg: 54.0 },
  [KIM_JONG_UN]:   { heightCm: 170, weightKg: 135.0, muscleKg: 48.0 },
  [TRUMP]:         { heightCm: 190, weightKg: 108.0, muscleKg: 48.0 },
  [ADESANYA]:      { heightCm: 193, weightKg: 84.0,  muscleKg: 44.0 },
  [PARK_JUNYONG]:    { heightCm: 183, weightKg: 84.0,  muscleKg: 46.5 },
  [CARLOS_PRATES]:   { heightCm: 185, weightKg: 85.0,  muscleKg: 44.0 },
  [MICHAEL_MORALES]: { heightCm: 183, weightKg: 87.0,  muscleKg: 48.0 },
  [ILIA_TOPURIA]:    { heightCm: 170, weightKg: 76.0,  muscleKg: 39.5 },
  [ISLAM_MAKHACHEV]: { heightCm: 178, weightKg: 84.0,  muscleKg: 44.5 },
  [KHABIB_NURMAGOMEDOV]: { heightCm: 178, weightKg: 80.0, muscleKg: 45.0 },
  [CONOR_MCGREGOR]:      { heightCm: 175, weightKg: 77.0, muscleKg: 41.5 },
  [CIRYL_GANE]:          { heightCm: 193, weightKg: 112.0, muscleKg: 55.5 },
  [KR_AVG_MALE]:         { heightCm: 174, weightKg: 75.0, muscleKg: 32.0 },
};

export function measurementsFor(id, overrides) {
  return overrides?.heightCm != null ? overrides : defaultMeasurements[id];
}

// 7-step skin swatches auto-extracted directly from each fighter's 16-bit portrait tile (100% head-body match!)
export const signatureSkin = [
  '221d32 51271a 743b26 aa5432 cc7247 df8657 f7bc92', // 1. TYSON
  '201d2b 3b2a2e 553930 774e3e 98674f ba8769 d5a789', // 2. NGANNOU
  '221d32 5c3c42 986454 c48768 e7ac85 f7cda6 ffe4c4', // 3. OHTANI
  '211f29 34303b 4c4650 635c66 807986 9e98a1 bcb6bc', // 4. SILVERBACK
  '221d32 7c4438 a05c46 c87a58 e6986d f4b286 ffd3aa', // 5. YOON (CHOI)
  '221d32 7c4432 a05b47 c5774c d98856 e79a66 f4bc8e', // 6. PEREIRA
  '221d32 7f4e38 a86b54 d68970 efa488 f7bd9e ffdcc0', // 7. PAVLOVICH
  '221d32 4e221b 6e3029 88402e 9c4e38 b4644b cd7f64', // 8. JON_JONES (ESPN deep mahogany match)
  '221d32 9a5b52 c8786a e99382 f9b19d fcc6b3 fedbd0', // 9. KANG_HODONG (real fair-rosy Korean match)
  '221d32 9a544c c67165 e58b7d f49f91 fab2a3 fdccb9', // 10. EDDIE_HALL (real flushed rosy British match)
  '221d32 3c1810 552216 6e2e1d 843b24 984c32 b06346', // 11. SHAQ (ESPN deep chocolate match)
  '221d32 8e5045 c57656 e28e66 f5a680 f5a881 fab991', // 12. ASPINALL (ESPN rosy British match)
  '221d32 723525 984832 b85f3c d4794a e6915e f2ad7d', // 13. OLIVEIRA (ESPN bronzed Brazilian match)
  '221d32 763d30 98523f b66b49 d17f51 e09062 eda578', // 14. LOPES (ESPN warm olive-tan match)
  '1b2029 444e5e 69768a 8f9eb3 b5c3d6 d6e1ee f1f6fc', // 15. ELECTRIC ATLAS (brushed aluminum & titanium chassis)
  '221d32 653127 8f4e35 a36443 cb8550 da9b61 dea56c', // 16. MR. SATAN (auto-extracted tanned champion skin)
  '1b2029 363d49 4b5362 616b7d 7a8599 98a3b8 b6c0d4', // 17. MMA TRAINING DUMMY (matte charcoal-slate stitched canvas)
  '221d32 6b3523 8a4a31 af6b3f cd8344 dc9758 edb47c', // 18. YUJIRO HANMA (tanned bronze Ogre predator skin matched to portrait)
  '221d32 764032 a45a3d cc7b52 e59763 f0ae78 f8c796', // 19. MA DONG-SEOK (warm tanned Korean heavyweight boxer skin)
  '141821 2a3140 3f495e 57647d 7584a0 98a8c4 c2d0e6', // 20. ENGINEAI T800 (aerospace dark-gunmetal Mg-Al combat chassis)
  '11141c 1e2430 2e3647 414b61 59657d 7886a0 a0aec4', // 21. UNITREE H1-2 (matte industrial carbon-black skeleton)
  '1a202c 495366 6e7c94 94a3bd b8c6dc d9e3f0 f2f7fc', // 22. ENGINEAI SE01 (sleek brushed silver-white aluminum alloy)
  '1d2430 5a6678 8895a8 b5c0cf d6dee8 ecf1f7 f8fafc', // 23. APPTRONIK APOLLO (clean industrial matte-white composite)
  '0e1017 1b1f2b 2a3040 3c4457 525c73 6f7b94 94a1ba', // 24. FIGURE 02 (seamless matte obsidian-black stealth chassis)
  '1f232e 636875 9499a6 c2c6d1 e0e3eb f0f2f7 fbfcfe', // 25. TESLA OPTIMUS (satin pearl-white composite shell)
  '141a21 28333f 3e4d5e 56687d 72869e 94a9bf bbcde0', // 26. AGILITY DIGIT (dark carbon crane limbs + bright teal torso overlay)
  '1a202c 525e70 7e8da3 aab8cc ced9e8 e6eef7 f6faff', // 27. UBTECH WALKER S2 (glossy factory white-silver shell)
  '181e29 485263 6d7a90 93a1b8 b7c4d9 d7e1f0 f0f5fc', // 28. UNITREE G1 (polished compact metallic silver-grey chassis)
  '2c2623 6e6156 968778 baa999 d6c8b8 e8ded1 f5efe6', // 29. 1X NEO (warm oatmeal-cream knitted soft textile jumpsuit)
  '1f232b 575d69 808794 a8afb8 cbd0d9 e3e7ed f5f7fa', // 30. AMECA (pale matte ash-grey & alabaster studio android frame)
  '221d32 4e240e 974a13 c96e1f e79133 f6ad53 fac06d', // 31. BRUCE LEE (auto-extracted warm golden-tan martial artist skin)
  '221d32 965a52 c67a6b e8947d f8ab8e fcba9e fdc5ab', // 32. HWANG IN-SU (real ZFN 05 warm peach-ivory Korean athlete skin matched to real-likeness head)
  '221d32 8f5347 c07c5f e28e64 f3a57d f9b28a fcc39d', // 33. MICHEL PEREIRA (Demolidor real UFC warm peach-tan Brazilian skin matched to real-likeness head, 0 tattoos)
  '221d32 884330 ab5e39 bf6944 e29a60 e49d62 f5ba82', // 34. ADULT GON (곤육맨 · HxH Ep. 131 exact auto-extracted athletic skin matched 1:1 to gon-heads.png)
  '221d32 b56750 c5947c f8ad80 fdc296 fdc497 ffc999', // 35. KIM JONG-UN (exact auto-extracted fair skin matched 1:1 to kim-heads.png)
  '221d32 b35f3d c87042 e27c47 f89c56 fba868 ffc088', // 36. DONALD TRUMP (warm golden-tan orange-peach cheek match to trump-heads.png)
  '221d32 451c16 5e271c 7c3724 944830 ac5e43 c87a5b', // 37. ISRAEL ADESANYA (deep Nigerian mahogany match to adesanya-heads.png)
  '221d32 9a5240 bd6b53 df8564 f3a585 f7b999 fbc6a8', // 38. JUN YONG PARK ("The Iron Turtle" exact v8 unified warm pinkish-tan skin -> park-junyong-heads.png v7)
  '221d32 824b40 9c5e4a bb7050 d38863 de966e e5a77b', // 39. CARLOS PRATES ("The Nightmare" exact auto-extracted warm golden-olive Brazilian tan -> carlos-prates-heads.png)
  '221d32 663521 8d4a2e a55a36 b9683c cc7b47 f69d60', // 40. MICHAEL MORALES ("Spider-Man / La Araña" exact auto-extracted warm Afro-Ecuadorian bronze -> michael-morales-heads.png)
  '221d32 7e4736 ac6449 d48963 e9a577 ebac7b f6c093', // 41. ILIA TOPURIA ("El Matador" exact auto-extracted warm Mediterranean-Georgian olive-tan -> ilia-topuria-heads.png)
  '221d32 855948 be7b5c d89d78 efb285 f2b88a f8cca3', // 42. ISLAM MAKHACHEV (exact auto-extracted warm Caucasian-Dagestani light olive-tan -> islam-makhachev-heads.png)
  '221d32 865343 be7b60 ce9374 e8a983 ebb08a f3c7a2', // 43. KHABIB NURMAGOMEDOV ("The Eagle" exact auto-extracted warm Dagestani Caucasian skin -> khabib-nurmagomedov-heads.png)
  '221d32 b5704f ca8460 e8966c f3b68c f8bb8f fccea4', // 44. CONOR MCGREGOR ("The Notorious" exact auto-extracted warm fair Celtic Irish skin -> conor-mcgregor-heads.png)
  '221d32 713521 a15734 c46e3c d68852 e39c67 ffbb80', // 45. CIRYL GANE ("Bon Gamin" exact auto-extracted warm golden-bronze Afro-French skin -> ciryl-gane-heads.png)
  '221d32 b48a70 e8a67c f5c8a1 fdcea3 fecfa3 fecfa5', // 46. KR_AVG_MALE (김평균 · Korean 20s average male auto-extracted fair peach skin -> kr-avg-male-heads.png)
  '191729 64271e 9f3a15 cf5613 f88017 ffa831 ffcb72', // 47 Baekdu
  '201a2a 733528 9f5032 c67346 e7945c faae70 ffd49d', // 48. Dong Hyun Kim
  '211b2b 803b30 b46042 d5835f ea9f7e f7b490 ffccaa',
  '221a32 9f4d4c cc7866 e79c80 f6b297 ffcbb0 ffe1cd',
  '20192a 783821 a3532c cc7540 e89557 fcb775 ffcd90', // 51. Julien Kang
];

// PURE RELATIVE physique multipliers (NO double height scaling!):
//   - Vertical length keys (`leg`, `torso`, `arm`, `head`, `foot`) are MULTIPLIERS around 1.00 on top of `heightCm`!
//   - Same-height human fighters (Pereira 193 / Ngannou 193 / Ohtani 193 / Jon Jones 193) ALWAYS render at equal standing height!
//   - Width/bulk keys (`chest`, `waist`, `hip`, `upperarm`, `forearm`, `thigh`, `calf`) express true body mass & silhouette.
export const signatureBuild = {
  [JULIEN_KANG]: {leg:1,arm:1.04,chest:1.10,waist:.93,hip:.96,upperarm:1.10,forearm:1.065,thigh:1.03,calf:.99,head:1.025},
  [DANGUN]: {leg:1,arm:1,chest:.96,waist:1.02,hip:1,upperarm:.93,forearm:.95,thigh:.94,calf:.95,head:1.08},
  [WOOJUNG]: {leg:1.01,arm:1,chest:.93,waist:.93,hip:1,upperarm:.89,forearm:.89,thigh:.98,calf:.93,head:1.12},
  [DONG_HYUN_KIM]: {leg:1.01,arm:1.045,chest:1.05,waist:.95,hip:1.01,upperarm:1.025,forearm:1.05,thigh:1.045,calf:1,head:1},
  [BAEKDU]: {leg:.94, arm:1.09, chest:1.26, waist:.98, hip:1.04, upperarm:1.19, forearm:1.24, thigh:1.17, calf:1.06, head:1.12},
  [TYSON]:       { chest: 1.15, waist: 0.96, upperarm: 1.16, forearm: 1.08, thigh: 1.12, head: 1.01 },
  [NGANNOU]:     { arm: 1.04, chest: 1.20, waist: 0.98, upperarm: 1.20, forearm: 1.11, thigh: 1.12 },
  [OHTANI]:      { chest: 1.03, waist: 0.94, upperarm: 0.98, forearm: 0.98 },
  [SILVERBACK]:  { leg: 0.82, torso: 1.02, arm: 1.22, chest: 1.38, waist: 1.12, hip: 1.08, upperarm: 1.38, forearm: 1.32, thigh: 1.16, calf: 1.08, head: 1.02 },
  // YOON (Choi) Row 4 portrait is 75px tall vs 66px standard -> head: 0.89 normalizes visual skull size!
  [YOON]:        { chest: 1.15, waist: 1.04, upperarm: 1.15, forearm: 1.08, thigh: 1.12, calf: 1.07, head: 0.89 },
  [PEREIRA]:     { chest: 1.05, waist: 0.89, hip: 0.94, upperarm: 1.05, forearm: 1.02, thigh: 1.04, calf: 1.02 },
  [PAVLOVICH]:   { arm: 1.07, chest: 1.15, waist: 1.04, hip: 1.06, upperarm: 1.14, forearm: 1.09, thigh: 1.11, calf: 1.06 },
  [JON_JONES]:   { arm: 1.08, leg: 1.01, torso: 0.99, chest: 1.07, waist: 0.93, hip: 0.95, upperarm: 1.06, forearm: 1.04, thigh: 0.96, calf: 0.93 },
  [KANG_HODONG]: { chest: 1.28, waist: 1.16, hip: 1.14, upperarm: 1.24, forearm: 1.15, thigh: 1.22, calf: 1.15 },
  [EDDIE_HALL]:  { chest: 1.35, waist: 1.22, hip: 1.18, upperarm: 1.33, forearm: 1.24, thigh: 1.27, calf: 1.19 },
  [SHAQ]:        { arm: 1.05, chest: 1.24, waist: 1.11, hip: 1.13, upperarm: 1.23, forearm: 1.15, thigh: 1.18, calf: 1.12 },
  [ASPINALL]:    { arm: 1.00, chest: 1.13, waist: 0.96, hip: 0.99, upperarm: 1.12, forearm: 1.07, thigh: 1.10, calf: 1.05 },
  // OLIVEIRA: 178cm LW with freakish 74" (+4" ape index!) long grappling arms & shredded Chute Boxe waist
  [OLIVEIRA]:    { arm: 1.045, chest: 0.96, waist: 0.87, hip: 0.91, upperarm: 0.95, forearm: 0.96, thigh: 0.96, calf: 0.94 },
  // LOPES: 180cm explosive featherweight-to-lightweight frame, dense pocket punching shoulders
  [LOPES]:       { arm: 1.00, chest: 0.99, waist: 0.89, hip: 0.92, upperarm: 0.99, forearm: 0.98, thigh: 0.98, calf: 0.95 },
  // ELECTRIC ATLAS: 190cm · 90kg Boston Dynamics 56-DoF industrial humanoid (long 2.3m-envelope arms, narrow rotary waist, sleek titanium legs, proportional ring-light head)
  [ATLAS]:       { arm: 1.07, chest: 0.96, waist: 0.80, hip: 0.92, upperarm: 0.92, forearm: 0.88, thigh: 1.02, calf: 0.88, head: 0.86 },
  // MR. SATAN: 188cm · 94kg World Martial Arts Champion — barrel-chested pro-wrestler upper frame, normalized head scale (0.90) for tall Afro volume (matching Choi's 0.89!)
  [MR_SATAN]:    { chest: 1.20, waist: 0.99, hip: 1.02, upperarm: 1.18, forearm: 1.10, thigh: 1.12, calf: 1.06, head: 0.90 },
  // MMA TRAINING DUMMY: 185cm · 88kg balanced sparring dummy target
  [DUMMY]:       { chest: 1.02, waist: 0.94, hip: 0.98, upperarm: 1.00, forearm: 0.98, thigh: 1.00, calf: 0.96 },
  // YUJIRO HANMA (THE OGRE): 190cm · 120kg extreme V-taper Demon-Back hyper-muscular frame, normalized head scale (0.94) for wild crimson lion-mane
  [YUJIRO]:      { arm: 1.03, chest: 1.26, waist: 0.86, hip: 0.96, upperarm: 1.24, forearm: 1.15, thigh: 1.16, calf: 1.09, head: 0.94 },
  // MA DONG-SEOK (Don Lee · 마석도): 178cm · 108kg — iconic 21-inch arms & massive heavyweight barrel chest (ZERO vertical double-scaling!)
  [MADONGSEOK]:    { chest: 1.30, waist: 1.12, hip: 1.10, upperarm: 1.32, forearm: 1.24, thigh: 1.18, calf: 1.12, head: 0.98 },
  // 11 NEW HUMANOID ROBOTS — true hardware silhouettes & normalized head scales!
  [ENGINEAI_T800]: { arm: 1.03, chest: 1.06, waist: 0.84, hip: 0.94, upperarm: 1.00, forearm: 0.94, thigh: 1.04, calf: 0.94, head: 0.90 },
  [UNITREE_H1_2]:  { arm: 1.04, chest: 0.96, waist: 0.80, hip: 0.92, upperarm: 0.90, forearm: 0.86, thigh: 1.02, calf: 0.92, head: 0.88 },
  [ENGINEAI_SE01]: { arm: 1.01, chest: 0.90, waist: 0.78, hip: 0.88, upperarm: 0.86, forearm: 0.84, thigh: 0.94, calf: 0.86, head: 0.90 },
  [APOLLO]:        { arm: 1.00, chest: 1.06, waist: 0.92, hip: 0.98, upperarm: 0.98, forearm: 0.94, thigh: 1.02, calf: 0.94, head: 0.90 },
  [FIGURE_02]:     { arm: 1.01, chest: 0.98, waist: 0.84, hip: 0.92, upperarm: 0.92, forearm: 0.88, thigh: 0.96, calf: 0.88, head: 0.89 },
  [OPTIMUS]:       { arm: 1.02, chest: 0.92, waist: 0.78, hip: 0.88, upperarm: 0.86, forearm: 0.82, thigh: 0.92, calf: 0.84, head: 0.89 },
  [DIGIT]:         { arm: 1.05, chest: 0.98, waist: 0.82, hip: 0.88, upperarm: 0.84, forearm: 0.80, thigh: 0.90, calf: 0.82, head: 0.88 },
  [WALKER_S2]:     { arm: 1.01, chest: 1.02, waist: 0.86, hip: 0.94, upperarm: 0.94, forearm: 0.90, thigh: 0.98, calf: 0.90, head: 0.90 },
  // UNITREE G1 (132cm · 35kg): unmistakably compact ~132cm mini-boxer humanoid while keeping G0~G8 IK & zero-neck overlap rock-solid!
  [UNITREE_G1]:    { leg: 0.90, torso: 0.90, arm: 0.92, head: 0.90, chest: 0.86, waist: 0.76, hip: 0.84, upperarm: 0.84, forearm: 0.82, thigh: 0.88, calf: 0.84 },
  [ONE_X_NEO]:     { arm: 0.99, chest: 0.86, waist: 0.78, hip: 0.86, upperarm: 0.82, forearm: 0.78, thigh: 0.88, calf: 0.82, head: 0.90 },
  [AMECA]:         { arm: 1.01, chest: 0.90, waist: 0.78, hip: 0.88, upperarm: 0.84, forearm: 0.80, thigh: 0.90, calf: 0.84, head: 0.87 },
  // BRUCE LEE (이소룡): 172cm · 64kg — ultra-lean shredded cobra-lat V-taper Jeet Kune Do striker frame (long kicking legs + compact torso preserving exact 172cm standing height!)
  [BRUCE_LEE]:     { leg: 1.02, torso: 0.98, arm: 1.02, chest: 1.02, waist: 0.82, hip: 0.86, upperarm: 0.96, forearm: 0.98, thigh: 0.96, calf: 0.94, head: 0.98 },
  // HWANG IN-SU (황인수 · ROAD FC 8대 미들급 챔피언): 182cm · 92kg fight-night — dense heavy-handed kickboxer-MMA middleweight frame (ZERO vertical double-scaling!)
  [HWANG_INSU]:    { chest: 1.14, waist: 0.98, hip: 1.02, upperarm: 1.15, forearm: 1.10, thigh: 1.14, calf: 1.10, head: 0.99 },
  // MICHEL PEREIRA (미첼 페레이라 · Demolidor): 185cm · 93kg MW — broad-shouldered, athletic-muscular capoeira-karate middleweight frame (ZERO tattoos, ZERO vertical double-scaling!)
  [MICHEL_PEREIRA]:{ chest: 1.13, waist: 0.93, hip: 0.98, upperarm: 1.13, forearm: 1.07, thigh: 1.12, calf: 1.06, head: 0.99 },
  // ADULT GON (곤육맨 · HxH Ep. 131): 192cm · 98kg — extreme shredded V-taper muscle growth stretching 12-year-old green crop top & shorts!
  [ADULT_GON]:     { arm: 1.04, chest: 1.23, waist: 0.84, hip: 0.92, upperarm: 1.22, forearm: 1.14, thigh: 1.14, calf: 1.06, head: 0.95 },
  // KIM JONG-UN (16-bit arcade caricature): 170cm · 135kg — unmistakable compact round barrel heavyweight in black Mao suit!
  [KIM_JONG_UN]:   { arm: 0.95, chest: 1.36, waist: 1.46, hip: 1.36, upperarm: 1.22, forearm: 1.12, thigh: 1.26, calf: 1.14, head: 1.03 },
  // DONALD TRUMP (16-bit arcade caricature): 190cm · 108kg — tall broad-shouldered barrel-chested heavyweight business suit silhouette!
  [TRUMP]:         { arm: 1.01, chest: 1.24, waist: 1.26, hip: 1.20, upperarm: 1.12, forearm: 1.04, thigh: 1.12, calf: 1.04, head: 1.03 },
  // ISRAEL ADESANYA ("The Last Stylebender"): 193cm · 84kg · 80" reach · 44.5" leg reach — ultra-tall razor-lean sniper kickboxer frame!
  [ADESANYA]:      { arm: 1.07, leg: 1.02, torso: 0.98, chest: 0.96, waist: 0.84, hip: 0.90, upperarm: 0.94, forearm: 0.92, thigh: 0.94, calf: 0.90, head: 0.97 },
  // JUN YONG PARK ("The Iron Turtle" / 박준용): 183cm · 84kg · 73" reach — dense, thick-cored Korean Top Team tank pressure boxer & grappler!
  [PARK_JUNYONG]:  { arm: 0.99, leg: 0.99, torso: 1.01, chest: 1.15, waist: 1.03, hip: 1.05, upperarm: 1.14, forearm: 1.08, thigh: 1.14, calf: 1.09, head: 0.99 },
  // CARLOS PRATES ("The Nightmare" / 카를로스 프라치스): 185cm · 85kg fight-night WW · 78" (198cm) sniper reach — tall lean Muay Thai striker frame!
  [CARLOS_PRATES]:   { arm: 1.07, leg: 1.01, torso: 0.99, chest: 0.96, waist: 0.87, hip: 0.92, upperarm: 0.97, forearm: 0.98, thigh: 0.96, calf: 0.94, head: 0.98 },
  // MICHAEL MORALES ("Spider-Man / La Araña" / 마이클 모랄레스): 183cm · 87kg fight-night WW · FREAKISH 79" (201cm, +7" ape index!) arms + broad explosive Entram Gym boxing-judo frame!
  [MICHAEL_MORALES]: { arm: 1.10, chest: 1.07, waist: 0.90, hip: 0.96, upperarm: 1.06, forearm: 1.04, thigh: 1.04, calf: 1.01, head: 0.99 },
  // ILIA TOPURIA ("El Matador" / 일리아 토푸리아): 170cm · 70.3kg LW / 76kg fight-night · 69" (175cm) compact dense pocket-powerhouse boxing-Greco frame!
  [ILIA_TOPURIA]:    { arm: 0.99, chest: 1.07, waist: 0.89, hip: 0.95, upperarm: 1.07, forearm: 1.04, thigh: 1.07, calf: 1.03, head: 0.99 },
  // ISLAM MAKHACHEV (이슬람 마카체프 · UFC P4P #1): 178cm · 84kg fight-night · 70.5" (179cm) dense Dagestani Sambo grappler frame (broad lats, thick grip forearms, solid base)!
  [ISLAM_MAKHACHEV]: { arm: 1.00, chest: 1.11, waist: 0.93, hip: 0.98, upperarm: 1.08, forearm: 1.05, thigh: 1.08, calf: 1.03, head: 0.99 },
  // KHABIB NURMAGOMEDOV ("The Eagle" / 하빕 누르마고메도프 · 29-0 GOAT): 178cm · 80kg fight-night · 70" (178cm) thick-cored Dagestani barrel-chest wrestling powerhouse!
  [KHABIB_NURMAGOMEDOV]: { arm: 0.995, chest: 1.14, waist: 0.96, hip: 1.01, upperarm: 1.10, forearm: 1.07, thigh: 1.11, calf: 1.05, head: 0.99 },
  // CONOR MCGREGOR ("The Notorious" / 코너 맥그리거 · UFC 2-Div Champ): 175cm · 77kg fight-night · FREAKISH 74" (188cm, +5" ape index!) sniper reach & broad lean karate-boxing V-taper!
  [CONOR_MCGREGOR]:      { arm: 1.055, chest: 1.06, waist: 0.89, hip: 0.94, upperarm: 1.05, forearm: 1.04, thigh: 1.04, calf: 1.01, head: 0.99 },
  // CIRYL GANE ("Bon Gamin" / 시릴 간 · UFC Interim HW Champ · 13-0 Muay Thai): 193cm · 112kg · 81" (206cm) reach sculpted athletic heavyweight V-taper!
  [CIRYL_GANE]:          { arm: 1.05, chest: 1.15, waist: 0.93, hip: 0.97, upperarm: 1.13, forearm: 1.07, thigh: 1.09, calf: 1.04, head: 0.99 },
  // KR_AVG_MALE (김평균 · 대한민국 20대 평균남 · Size Korea 8th 174.4cm · NHIS 75kg): Everyday untrained slim-average Korean civilian frame!
  [KR_AVG_MALE]:         { arm: 0.97, chest: 0.91, waist: 0.97, hip: 0.95, upperarm: 0.85, forearm: 0.86, thigh: 0.91, calf: 0.90, head: 1.01 },
};

// UNIFORM 178cm reference stance height across ALL human fighters (`hip_y = -36`, `head_y = -70`, max ±0.5px posture flavor).
// Real-world cm differences (178 vs 182 vs 190 vs 191 vs 193 vs 216 vs 218) come 100% faithfully from `proportions()`!
const rest = {
  [JULIEN_KANG]: {hip:[0,-35.8],head:[5,-69.3],shoulders:[[-6,-57],[10,-56]],elbows:[[-10,-42],[17,-43]],hands:[[2,-50],[28,-55]],knees:[[17,-20],[-10,-18]],feet:[[19,0],[-16,-1]],lean:7},
  [DANGUN]: {hip:[-1,-36],head:[2,-70.2],shoulders:[[-7,-58],[8,-57]],elbows:[[-10,-46],[18,-49]],hands:[[3,-58],[29,-55]],knees:[[14,-19],[-10,-18]],feet:[[18,0],[-16,-1]],lean:4},
  [WOOJUNG]: {hip:[-2,-34],head:[6,-67],shoulders:[[-6,-55],[9,-54]],elbows:[[-7,-41],[17,-43]],hands:[[5,-57],[22,-59]],knees:[[17,-18],[-8,-19]],feet:[[20,0],[-16,-1]],lean:13},
  [DONG_HYUN_KIM]: {hip:[-1,-35.3],head:[4.5,-69.6],shoulders:[[-7.3,-57.7],[8.2,-57.1]],elbows:[[-8,-43.5],[18.5,-46.5]],hands:[[3.3,-57.2],[29.3,-56.7]],knees:[[16,-19.4],[-11,-19.4]],feet:[[19.4,0],[-17.4,-1]],lean:8},
  [BAEKDU]: {hip:[-3,-32],head:[9,-63.5],shoulders:[[-6,-53],[10,-52]],elbows:[[-10,-38],[18,-39]],hands:[[4,-44],[31,-47]],knees:[[16,-18],[-9,-18]],feet:[[19,0],[-20,-1]],lean:18},
  [TYSON]:       { hip: [0, -35.5], head: [5, -69.5],   shoulders: [[-6, -57], [9, -56]],    elbows: [[-10, -43], [18, -44]], hands: [[-3, -62], [20, -60]],  knees: [[16, -20], [-9, -19]],  feet: [[18, 0], [-15, -1]], lean: 9 },
  [NGANNOU]:     { hip: [0, -36],   head: [4.5, -70],   shoulders: [[-7, -58], [8, -58]],    elbows: [[-7, -44], [20, -46]],  hands: [[2, -58], [26, -60]],   knees: [[15, -20], [-10, -20]], feet: [[18, 0], [-15, -1]], lean: 7 },
  [OHTANI]:      { hip: [0, -36],   head: [3.5, -70],   shoulders: [[-6, -58], [7, -57]],    elbows: [[-16, -47], [14, -40]], hands: [[-9, -55], [-7, -51]],  knees: [[14, -20], [-11, -20]], feet: [[19, 0], [-16, -1]], lean: 4 },
  [SILVERBACK]:  { hip: [-9, -23],  head: [15, -50],    shoulders: [[6, -41], [14, -42]],    elbows: [[15, -24], [25, -26]],  hands: [[13, -5], [31, -6]],    knees: [[-20, -16], [-4, -15]], feet: [[-24, 0], [-4, -2]], lean: 46 },
  [YOON]:        { hip: [0, -36],   head: [3.5, -70],   shoulders: [[-7, -58], [8, -57.5]],  elbows: [[-7, -44], [20, -46]],  hands: [[2, -59], [25, -59]],   knees: [[15, -20], [-10, -20]], feet: [[18, 0], [-15, -1]], lean: 5 },
  // PEREIRA: Upright GLORY Moai stance — unobstructed Moai face (rear glove at jaw/cheek), full-length low lead left bait, grounded kickboxing base!
  [PEREIRA]:     { hip: [0, -36.5], head: [1.5, -70.5], shoulders: [[-6.5, -58], [6.5, -58]],  elbows: [[-9.5, -43], [10.5, -43.5]], hands: [[-1.5, -56.5], [26, -48]], knees: [[13.5, -20], [-9, -20]], feet: [[16, 0], [-13, -1]], lean: 2 },
  // PAVLOVICH: Heavy wide Russian boxer-sambo stance — clear fierce gaze (rear glove framing jaw, zero mouth cover) + freakish 84" long lead probe!
  [PAVLOVICH]:   { hip: [0, -36],   head: [4.5, -70],   shoulders: [[-7.5, -58], [8.5, -57.5]], elbows: [[-9.5, -43.5], [20.5, -45.5]], hands: [[-0.5, -56.5], [31.5, -59.5]], knees: [[15.5, -20], [-10.5, -20]], feet: [[18.5, 0], [-15.5, -1]], lean: 6 },
  [JON_JONES]:   { hip: [0, -36],   head: [3.5, -70],   shoulders: [[-6.5, -58], [7.5, -58]],elbows: [[-7, -44], [19, -45]],  hands: [[3, -59], [27, -56]],   knees: [[14, -20], [-10, -20]], feet: [[17, 0], [-15, -1]], lean: 5 },
  [KANG_HODONG]: { hip: [0, -35.5], head: [4.5, -69.5], shoulders: [[-7, -57.5], [8.5, -57]],elbows: [[-8, -43], [19, -44]],  hands: [[2, -57], [24, -55]],   knees: [[16, -20], [-10, -20]], feet: [[19, 0], [-16, -1]], lean: 8 },
  [EDDIE_HALL]:  { hip: [0, -35.5], head: [4.5, -69.5], shoulders: [[-7, -57.5], [8.5, -57]],elbows: [[-8, -43], [19, -44]],  hands: [[2, -59], [23, -58]],   knees: [[16, -20], [-10, -20]], feet: [[19, 0], [-16, -1]], lean: 8 },
  [SHAQ]:        { hip: [0, -36],   head: [3.5, -70],   shoulders: [[-7, -58], [8, -57.5]],  elbows: [[-7, -44], [19, -45]],  hands: [[2, -59], [25, -57]],   knees: [[15, -20], [-10, -20]], feet: [[18, 0], [-15, -1]], lean: 5 },
  // ASPINALL: Wide elastic middleweight-speed orthodox base (low COM, high ready boxing-grappling hands)
  [ASPINALL]:    { hip: [0, -36],   head: [4, -70],     shoulders: [[-6.5, -58], [8, -57.5]],elbows: [[-7, -44], [18, -45]],  hands: [[4, -60], [25, -58]],   knees: [[15, -20], [-11, -20]], feet: [[19, 0], [-16, -1]], lean: 6 },
  // OLIVEIRA: Upright Chute Boxe Thai-march stance (square chest, high ready plum/teep guard, long 74" front reach)
  [OLIVEIRA]:    { hip: [0, -36],   head: [2.5, -70],   shoulders: [[-6, -58], [7, -58]],    elbows: [[-5, -45], [15, -46]],  hands: [[4, -61], [23, -62]],   knees: [[13, -20], [-9, -20]],  feet: [[16, 0], [-14, -1]], lean: 3 },
  // LOPES: Aggressive Entram high-guard forward pressure stance (explosive pocket coil ready to unleash hooks/spin elbow)
  [LOPES]:       { hip: [0, -36],   head: [4.5, -70],   shoulders: [[-6.5, -58], [8, -57.5]],elbows: [[-7, -44], [18, -45]],  hands: [[4, -60], [24, -59]],   knees: [[15, -20], [-10, -20]], feet: [[18, 0], [-15, -1]], lean: 7 },
  // ELECTRIC ATLAS: Upright kHz-ZMP precision robotics combat stance (zero wasted bob, crisp mechanical guard keeping 100% of ring-light visor unobstructed!)
  [ATLAS]:       { hip: [0, -36.5], head: [1.8, -70.5], shoulders: [[-6.5, -58], [7, -58]],  elbows: [[-8.5, -42.5], [16, -45]], hands: [[4.5, -51.5], [27, -56.5]], knees: [[14.5, -20], [-10, -20]], feet: [[17.5, 0], [-14.5, -1]], lean: 3 },
  // MR. SATAN: Proud World Martial Arts Champion stance — open chest, ready martial-arts fists keeping Afro & mustache 100% unobstructed!
  [MR_SATAN]:    { hip: [0, -36],   head: [2.8, -70],   shoulders: [[-7.4, -58], [8.4, -57.5]], elbows: [[-9.0, -43.5], [18.0, -44.5]], hands: [[5.0, -57.0], [24.5, -57.5]], knees: [[15, -20], [-10, -20]], feet: [[18, 0], [-15, -1]], lean: 4 },
  // MMA TRAINING DUMMY: Balanced neutral sparring dummy guard
  [DUMMY]:       { hip: [0, -36],   head: [3.2, -70],   shoulders: [[-6.5, -58], [7.5, -57.5]], elbows: [[-7.5, -43.5], [17, -45]], hands: [[2.0, -56.5], [23.0, -56.5]], knees: [[14.5, -20], [-10, -20]], feet: [[17.5, 0], [-14.5, -1]], lean: 5 },
  // YUJIRO HANMA: Arrogant apex-predator "Ogre Open Stance" — wide rooted base, proud upright chest, low-open martial arts hands (0% face occlusion!)
  [YUJIRO]:      { hip: [0, -36],   head: [2.0, -70],   shoulders: [[-8.0, -58], [8.6, -57.5]], elbows: [[-10.5, -42.5], [16.5, -43.5]], hands: [[2.5, -49.0], [27.5, -51.5]], knees: [[16.0, -20], [-11.0, -20]], feet: [[19.5, 0], [-16.5, -1]], lean: 2 },
  // MA DONG-SEOK: 30-year heavyweight boxer pressure stance — broad barrel chest, rear 21" hammer fist cocked low-jaw, heavy lead hand measuring distance (0% face occlusion!)
  [MADONGSEOK]:    { hip: [0, -35.5], head: [4.0, -69.5], shoulders: [[-7.6, -57.5], [8.8, -57.0]], elbows: [[-9.8, -42.5], [17.8, -44.2]], hands: [[3.5, -54.5], [25.0, -52.5]], knees: [[15.5, -20], [-10.0, -20]], feet: [[18.5, 0], [-15.5, -1]], lean: 7 },
  // 11 NEW HUMANOID ROBOTS — distinct real-world signature stances (0% visor/face occlusion!)
  // S · ENGINEAI T800: Low wide 450N·m combat martial-arts crouch — sharp fighting guard ready for spinning blitz!
  [ENGINEAI_T800]: { hip: [0, -35.0], head: [4.8, -69.0], shoulders: [[-7.2, -57.0], [8.4, -56.5]], elbows: [[-9.6, -42.0], [18.5, -43.5]], hands: [[3.0, -55.0], [26.5, -56.5]], knees: [[16.5, -19.5], [-11.0, -19.5]], feet: [[19.5, 0], [-16.5, -1]], lean: 9 },
  // A · UNITREE H1-2: Heavy square 360N·m kickboxer stance — rooted high-torque legs, sharp forearm check!
  [UNITREE_H1_2]:  { hip: [0, -36.0], head: [2.4, -70.0], shoulders: [[-6.8, -58.0], [7.2, -57.5]], elbows: [[-8.6, -43.0], [16.2, -44.5]], hands: [[2.5, -55.5], [25.0, -54.0]], knees: [[14.5, -20.0], [-10.0, -20.0]], feet: [[17.0, 0], [-14.0, -1]], lean: 4 },
  // A · ENGINEAI SE01: Fluid E2E natural human-gait boxing stance — crisp lead probe, athletic rhythm!
  [ENGINEAI_SE01]: { hip: [0, -36.0], head: [3.8, -70.0], shoulders: [[-6.6, -58.0], [7.8, -57.5]], elbows: [[-8.2, -43.5], [17.8, -45.0]], hands: [[2.2, -56.5], [26.8, -57.0]], knees: [[15.0, -20.0], [-10.2, -20.0]], feet: [[18.0, 0], [-15.0, -1]], lean: 6 },
  // B · APPTRONIK APOLLO: Sturdy 73kg upright warehouse clinch guard — chest OLED screen clearly visible!
  [APOLLO]:        { hip: [0, -36.2], head: [1.8, -70.2], shoulders: [[-7.2, -58.0], [7.6, -58.0]], elbows: [[-9.4, -43.0], [15.5, -44.0]], hands: [[3.5, -50.5], [23.5, -52.5]], knees: [[15.0, -20.0], [-10.5, -20.0]], feet: [[18.2, 0], [-15.2, -1]], lean: 3 },
  // B · FIGURE 02: Compact matte-black stealth precision shell guard — minimal-energy industrial efficiency!
  [FIGURE_02]:     { hip: [0, -36.0], head: [3.0, -70.0], shoulders: [[-6.5, -58.0], [7.5, -57.5]], elbows: [[-8.0, -43.5], [16.5, -45.5]], hands: [[3.0, -56.5], [22.8, -57.5]], knees: [[14.5, -20.0], [-9.8, -20.0]], feet: [[17.2, 0], [-14.2, -1]], lean: 5 },
  // B · TESLA OPTIMUS: Poised tall 22-DoF precision stance — refined upright torso, nimble dexterous lead hand!
  [OPTIMUS]:       { hip: [0, -36.5], head: [1.6, -70.5], shoulders: [[-6.4, -58.0], [6.8, -58.0]], elbows: [[-8.4, -43.0], [15.8, -45.0]], hands: [[2.0, -53.5], [26.2, -55.0]], knees: [[14.0, -20.0], [-9.4, -20.0]], feet: [[16.5, 0], [-13.8, -1]], lean: 2 },
  // B · AGILITY DIGIT: High-balance avian/crane leg stance — vivid teal chest open, front leg poised for crane teep!
  [DIGIT]:         { hip: [0, -36.5], head: [1.5, -70.5], shoulders: [[-6.5, -58.0], [6.8, -58.0]], elbows: [[-9.2, -43.0], [14.8, -44.0]], hands: [[1.5, -50.0], [24.5, -50.5]], knees: [[14.0, -20.0], [-9.5, -20.0]], feet: [[16.2, 0], [-13.5, -1]], lean: 2 },
  // B · UBTECH WALKER S2: Balanced dual-guard factory stance — sturdy shoulders & crisp straight-line guard!
  [WALKER_S2]:     { hip: [0, -36.0], head: [2.8, -70.0], shoulders: [[-7.0, -58.0], [7.8, -57.5]], elbows: [[-8.5, -43.2], [17.0, -44.8]], hands: [[3.2, -55.5], [24.5, -56.0]], knees: [[15.0, -20.0], [-10.0, -20.0]], feet: [[17.8, 0], [-14.8, -1]], lean: 5 },
  // C · UNITREE G1: 2025 CMG World Robot Boxing compact bouncy mini-boxer stance!
  [UNITREE_G1]:    { hip: [0, -35.5], head: [4.2, -69.5], shoulders: [[-6.8, -57.5], [8.0, -57.0]], elbows: [[-8.8, -43.0], [17.6, -44.5]], hands: [[3.5, -56.5], [24.0, -58.0]], knees: [[15.5, -19.8], [-10.2, -19.8]], feet: [[18.0, 0], [-14.8, -1]], lean: 7 },
  // D · 1X NEO: Polite upright domestic tendon-soft home-assistant stance — gentle open chest-height palms!
  [ONE_X_NEO]:     { hip: [0, -36.5], head: [1.2, -70.5], shoulders: [[-6.0, -58.0], [6.4, -58.0]], elbows: [[-8.2, -43.5], [13.2, -44.0]], hands: [[1.5, -49.5], [21.5, -50.5]], knees: [[13.2, -20.0], [-8.8, -20.0]], feet: [[15.2, 0], [-12.8, -1]], lean: 1 },
  // D · AMECA: Tall 187cm theatrical conversational android posture — aristocratic upright poise!
  [AMECA]:         { hip: [0, -36.5], head: [1.0, -70.5], shoulders: [[-6.2, -58.0], [6.4, -58.0]], elbows: [[-9.0, -43.0], [13.5, -43.5]], hands: [[0.5, -48.0], [22.0, -51.5]], knees: [[13.0, -20.0], [-8.6, -20.0]], feet: [[15.0, 0], [-12.5, -1]], lean: 1 },
  // BRUCE LEE: Iconic Jeet Kune Do (절권도) Bai Jong fencing stance — wide bladed spring base, extended probing high lead hand, coiled solar-plexus rear guard (0% face occlusion!)
  [BRUCE_LEE]:     { hip: [0, -35.8], head: [2.5, -70.0], shoulders: [[-6.5, -58.0], [7.5, -57.5]], elbows: [[-7.0, -43.5], [16.5, -46.5]], hands: [[6.5, -52.5], [27.5, -60.5]], knees: [[16.5, -19.5], [-10.5, -19.5]], feet: [[19.5, 0], [-16.0, -1]], lean: 4 },
  // HWANG IN-SU: ROAD FC Middleweight "One-Punch Man" kickboxing-MMA orthodox stance — athletic squared kicking base, coiled nuclear right at jaw-cheek, lead distance probe (0% face occlusion!)
  [HWANG_INSU]:    { hip: [0, -35.8], head: [3.8, -69.8], shoulders: [[-7.0, -57.8], [8.2, -57.3]], elbows: [[-8.8, -43.5], [17.5, -44.8]], hands: [[3.2, -56.0], [25.2, -55.8]], knees: [[15.5, -20.0], [-10.2, -20.0]], feet: [[18.5, 0], [-15.2, -1]], lean: 6 },
  // MICHEL PEREIRA: Demolidor Capoeira-Karate wide spring stance — low rhythmic baiting lead hand, coiled 4oz rear right below jaw (0% beard/face occlusion!), explosive wide kicking base!
  [MICHEL_PEREIRA]:{ hip: [0, -35.6], head: [3.4, -69.6], shoulders: [[-7.2, -57.6], [8.2, -57.2]], elbows: [[-9.2, -43.0], [16.8, -44.2]], hands: [[2.8, -54.0], [26.8, -52.2]], knees: [[16.2, -19.8], [-10.8, -19.8]], feet: [[19.2, 0], [-15.8, -1]], lean: 5 },
  // ADULT GON (곤육맨 · Bandai HG 43cm / Ichiban Kuji 1m / Ep. 131): Eerie tall upright predator stance — lowered clenched fists at waist/thighs, unobstructed cold hollow stare & colossal sky-piercing wavy hair!
  [ADULT_GON]:     { hip: [0, -36.5], head: [1.8, -70.5], shoulders: [[-7.8, -58.2], [8.2, -58.0]], elbows: [[-11.8, -43.0], [12.4, -43.2]], hands: [[-6.5, -31.5], [17.8, -32.2]], knees: [[13.5, -20.0], [-9.5, -20.0]], feet: [[16.5, 0], [-13.5, -1]], lean: 2 },
  // KIM JONG-UN ("현장지도 뒷짐 & 배 내밀기" Inspection Stance): Proud belly-out upright 135kg posture, rear hand tucked behind lower back, lead hand gesturing calmly at waist height!
  [KIM_JONG_UN]:   { hip: [1.5, -35.8], head: [0.5, -69.8], shoulders: [[-7.2, -57.8], [7.8, -57.6]], elbows: [[-12.2, -44.2], [11.2, -44.5]], hands: [[-10.2, -36.8], [21.5, -44.0]], knees: [[12.5, -19.8], [-9.5, -19.8]], feet: [[15.0, 0], [-12.5, -1]], lean: -3 },
  // DONALD TRUMP ("어코드언 손짓" Rally Executive Stance): Tall 190cm slight forward lean, broad navy suit + extra-long red tie unobstructed, hands poised front-chest for rhythmic Accordion gesture!
  [TRUMP]:         { hip: [0, -36.2],   head: [2.8, -70.2], shoulders: [[-7.2, -58.0], [8.0, -57.8]], elbows: [[-9.8, -43.2], [13.5, -43.8]], hands: [[1.0, -45.0], [23.0, -46.5]], knees: [[14.0, -20.0], [-9.8, -20.0]], feet: [[16.8, 0], [-14.0, -1]], lean: 4 },
  // ISRAEL ADESANYA ("The Last Stylebender" Sniper Switch Stance): Tall 193cm · 80" reach bladed kickboxer base — low probing lead hand feinting forward, coiled counter right near jaw (0% face occlusion!)
  [ADESANYA]:      { hip: [0, -36.2],   head: [2.6, -70.2], shoulders: [[-6.8, -58.0], [7.8, -57.6]], elbows: [[-8.6, -43.2], [17.0, -43.8]], hands: [[2.2, -56.2], [28.0, -51.2]], knees: [[15.5, -20.0], [-10.5, -20.0]], feet: [[18.5, 0], [-15.5, -1]], lean: 4 },
  // JUN YONG PARK ("The Iron Turtle" High-Shell Pressure Stance): Compact 183cm · 84kg chin-tucked turtle-shell orthodox boxing-grappling base (0% face occlusion, tight relentless forward pressure!)
  [PARK_JUNYONG]:  { hip: [0, -35.6],   head: [4.2, -69.6], shoulders: [[-7.2, -57.6], [8.2, -57.2]], elbows: [[-8.8, -43.2], [16.8, -45.2]], hands: [[3.6, -57.8], [22.8, -59.0]], knees: [[15.5, -19.8], [-10.5, -19.8]], feet: [[18.2, 0], [-15.2, -1]], lean: 7 },
  // CARLOS PRATES ("The Nightmare" Muay Thai Long-Guard Sniper Stance): Upright 185cm · 78" reach relaxed Thai frame — long probing lead hand measuring range, coiled sniper rear hand below chin (0% face/mustache occlusion!)
  [CARLOS_PRATES]:   { hip: [0, -36.2],   head: [2.2, -70.2], shoulders: [[-6.4, -58.0], [7.2, -57.8]], elbows: [[-8.2, -43.5], [17.8, -45.5]], hands: [[2.6, -55.2], [28.6, -56.4]], knees: [[14.5, -20.0], [-9.8, -20.0]], feet: [[17.2, 0], [-14.2, -1]], lean: 3 },
  // MICHAEL MORALES ("Spider-Man / La Araña" Entram Gym Boxing-Wrestling Stance): Wide athletic 183cm · 79" reach explosive orthodox base — long probing sniper left hand, coiled nuclear right below jaw (0% face occlusion!)
  [MICHAEL_MORALES]: { hip: [0, -35.8],   head: [3.4, -69.8], shoulders: [[-7.0, -57.8], [8.2, -57.4]], elbows: [[-9.0, -43.2], [18.4, -45.0]], hands: [[2.8, -55.4], [27.5, -56.2]], knees: [[16.0, -19.8], [-10.6, -19.8]], feet: [[19.0, 0], [-15.8, -1]], lean: 5 },
  // ILIA TOPURIA ("El Matador" Compact Pocket-Boxing Orthodox Stance): Low-gravity 170cm · 69" reach pressurized high-shell stance — tight coiled right bomb below cheek, active lead hook guard, 0% face/beard/chest-tattoo occlusion!
  [ILIA_TOPURIA]:    { hip: [0, -35.6],   head: [3.8, -69.6], shoulders: [[-7.0, -57.6], [8.0, -57.2]], elbows: [[-8.6, -43.0], [16.8, -45.2]], hands: [[3.2, -57.2], [23.8, -58.0]], knees: [[15.8, -19.8], [-10.4, -19.8]], feet: [[18.6, 0], [-15.4, -1]], lean: 6.5 },
  // ISLAM MAKHACHEV (UFC P4P #1 Combat Sambo Hybrid Stance): Balanced 178cm · 70.5" reach Dagestani wrestling-striking stance — grounded hip readiness, active probing lead hand for headkick/clinch/check-hook, coiled rear guard below cheek (0% chinstrap-beard occlusion!)
  [ISLAM_MAKHACHEV]: { hip: [0, -35.8],   head: [3.2, -69.8], shoulders: [[-7.0, -57.8], [8.0, -57.4]], elbows: [[-8.8, -43.2], [17.4, -44.8]], hands: [[2.8, -56.2], [25.6, -55.8]], knees: [[15.8, -19.8], [-10.5, -19.8]], feet: [[18.8, 0], [-15.6, -1]], lean: 5.2 },
  // KHABIB NURMAGOMEDOV ("The Eagle" 29-0 Pressure Sambo Stance): Dense forward-pressured 178cm · 70" orthodox wrestling-boxing base — slightly lower heavy-hip stance ready to feint low shot & detonate UFC 229 overhand right, wide stalking paws (0% bushy beard occlusion!)
  [KHABIB_NURMAGOMEDOV]: { hip: [0, -35.5], head: [3.8, -69.5], shoulders: [[-7.2, -57.5], [8.2, -57.1]], elbows: [[-9.0, -43.0], [17.8, -44.6]], hands: [[3.2, -55.4], [24.8, -55.0]], knees: [[16.2, -19.8], [-10.8, -19.8]], feet: [[19.2, 0], [-15.8, -1]], lean: 6.4 },
  // CONOR MCGREGOR ("The Notorious" Bladed Karate-Boxing Stance): Wide elastic 175cm · 74" reach bounce base — long outstretched fencing lead probe, coiled rear Celtic Cross cocked low-cheek (0% gorilla-chest / ginger-beard occlusion!)
  [CONOR_MCGREGOR]:      { hip: [0, -35.7], head: [2.2, -69.7], shoulders: [[-6.8, -57.8], [7.8, -57.4]], elbows: [[-9.4, -43.0], [18.4, -44.8]], hands: [[2.2, -53.8], [28.4, -55.2]], knees: [[16.4, -19.8], [-11.0, -19.8]], feet: [[19.6, 0], [-16.2, -1]], lean: 3.4 },
  // CIRYL GANE ("Bon Gamin" Featherweight-Bounce Heavyweight Stance): Upright elastic 193cm · 81" Muay Thai switch-stance base — long probing 81" lead jab hand, coiled rear sniper cross below cheek (0% Tribal-Sun chest or face occlusion!)
  [CIRYL_GANE]:          { hip: [0, -36.0], head: [2.4, -70.0], shoulders: [[-7.0, -58.0], [7.8, -57.6]], elbows: [[-9.2, -43.2], [18.6, -45.2]], hands: [[2.6, -54.8], [28.2, -56.0]], knees: [[16.0, -19.8], [-10.8, -19.8]], feet: [[19.2, 0], [-16.0, -1]], lean: 3.6 },
  // KR_AVG_MALE (김평균 · 평상시 일반인 자세): Everyday slightly nervous upright civilian stance — narrower foot base, hands awkwardly held chest-low (0% face occlusion, crisp civilian silhouette vs 193cm Ngannou!)
  [KR_AVG_MALE]:         { hip: [0, -36.2], head: [1.8, -70.2], shoulders: [[-6.0, -58.0], [6.6, -57.8]], elbows: [[-8.6, -43.5], [13.8, -44.2]], hands: [[1.8, -48.5], [20.5, -50.2]], knees: [[13.2, -20.0], [-8.8, -20.0]], feet: [[15.4, 0], [-12.6, -1]], lean: 2.0 },
};

export function signatureRestRow(raw, id, who) {
  const r = rest[id];
  if (!r) return raw;
  const d = who ? -1 : 1,
    ground = Math.max(...raw[6].map((pt) => pt[1]));
  const x = raw[0][0],
    bob = (raw[0][1] - ground + 30) * 0.25;
  const point = ([u, v]) => [x + d * u, ground + v + (v < -20 ? bob : 0)];
  const row = raw.slice();
  row[0] = point(r.hip);
  row[1] = point(r.head);
  for (const [j, key] of ['shoulders', 'elbows', 'hands', 'knees', 'feet'].entries()) {
    row[2 + j] = r[key].map(point);
  }
  row[7] = r.lean;
  row[8] = r.lean * 0.23;
  row[9] = id === SILVERBACK ? -9 : 0;
  row[16] = row[4][0];
  row[18] = [0, 0];
  return row;
}
