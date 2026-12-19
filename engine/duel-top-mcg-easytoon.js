// duel-top-mcg-easytoon.js — 100%-Original EasyToon Flipbook × Stickman Slugfest:
// Ilia "El Matador" Topuria vs Conor "The Notorious" McGregor (`duel-top-mcg-easytoon-slugfest`, 408F / 6.80s @ 60fps)
// 17-Beat 5-Act Choreographic Arc:
//   Act 1 (F0..94):   McGregor Strut Probe (F14) -> Topuria Calf Kick (F26) -> Bolo Uppercut (F44) -> C-Curve Liver Crunch (F64)
//   Act 2 (F74..160): McGregor Body Roundhouse (F84) -> High Whip Roundhouse (F104) -> Topuria Check Hook (F124) -> Spinning Elbow (F144)
//   Act 3 (F154..238):UFC 308 Canvas Point-Down (F168) -> F181 Dynamic Sprint Clash -> CLIMAX #1 Celtic Left Cross (F184)
//                     -> Overhand Right Hook (F206) -> Inside Calf Check (F226)
//   Act 4 (F236..320):Relentless Octagon March — Lead Uppercut (F248) -> Rib Body Hook (F264) -> Laser Cross (F284) -> CLIMAX #2 EL MATADOR LEFT HOOK KO (F312)!!
//   Act 5 (F320..407):Official KO_01_SPRAWL_BACKFALL (F320..358) -> Calm Separated Matador Victory Walk-Off (F328..407)!
import { local, MAT_Y } from './build.js?v=20261219_224021_gemini';
import { buildKoCollapsePose } from './ko-poses.js?v=20261219_224021_gemini';
import {
  whipEase, coilEase, idleDefGuard, fixAirborneFootNatural, dashFoot,
  applySigPunch, applySigElbow, blendDefArmsToIdle, snapHead, getIdleEnds,
} from './fighter-signatures-a.js?v=20261219_224021_gemini';
import {
  setArmAnatomical, enforcePairElbows, applyFlatStepLeg,
  strikeWrist, strikePole, guardArmsFor, applySmoothKickLeg,
} from './duel-topuria-makhachev.js?v=20261219_224021_gemini';

const DUR = 408;

function beatSpec(kind, frame, power, hand, hold = 2, extra = {}) {
  return { kind, frame, power, hand, hold, sound: kind, target: 'enemy', ...extra };
}

export const DUEL_TOP_MCG_EASYTOON_DEFS = [
  {
    id: 'duel-top-mcg-easytoon-slugfest',
    ownerId: 'ilia_topuria',
    duelPair: ['ilia_topuria', 'conor_mcgregor'],
    stage: 'octagon',
    ownerKo: '일리아 토푸리아 · 맥그리거',
    ko: '[박빙 난타전] 토푸리아 vs 맥그리거 · 이지툰 원툴 난타전 (6.8초)',
    tier: 6,
    count: DUR,
    hit: 312,
    hold: 3,
    description: '플립북 이지툰 감성과 듀얼 컬러 잔상(크림슨 vs 에메랄드)으로 재구성한 토푸리아 vs 맥그리거 6.8초(408F) 초고밀도 타격전! UFC 308 바닥 찍기 도발, 13초 켈틱 크로스 클라이맥스, 전진 4연타 몰아치기, 엘 마타도르 레프트 훅 KO와 깔끔한 분리 워킹 세리머니까지 전 구간 실접촉 물리 타격으로 완성.',
    beats: [
      beatSpec('feint',    14, 1, 0, 2, { actor: 1 }),
      beatSpec('calf',     26, 3, 1, 2, { actor: 0 }),
      beatSpec('upper',    44, 3, 0, 2, { actor: 1 }),
      beatSpec('body',     64, 4, 0, 3, { actor: 0 }),
      beatSpec('round',    84, 3, 0, 2, { actor: 1 }),
      beatSpec('high',    104, 4, 0, 3, { actor: 1 }),
      beatSpec('hook',    124, 3, 1, 2, { actor: 0 }),
      beatSpec('elbow',   144, 3, 0, 2, { actor: 1 }),
      beatSpec('feint',   168, 1, 1, 2, { actor: 0 }),
      beatSpec('straight',184, 5, 0, 3, { actor: 1 }),
      beatSpec('hook',    206, 3, 0, 2, { actor: 0 }),
      beatSpec('calf',    226, 3, 0, 2, { actor: 1 }),
      beatSpec('upper',   248, 3, 1, 2, { actor: 0 }),
      beatSpec('body',    264, 3, 0, 2, { actor: 0 }),
      beatSpec('straight',284, 4, 0, 2, { actor: 0 }),
      beatSpec('hook',    312, 5, 1, 3, { actor: 0 }),
    ],
    poses: [
      [0,   '마타도르 vs 노토리어스 센터 대치'],
      [14,  '맥그리거 가라테 스트럿 페인트'],
      [26,  '★토푸리아 오픈 카프킥 선제타'],
      [44,  '★맥그리거 카운터 볼로 어퍼컷'],
      [64,  '★★토푸리아 딥 C-커브 리버 크런치!!'],
      [84,  '★맥그리거 바디 라운드하우스 킥'],
      [104, '★★맥그리거 74인치 하이 휩 킥!!'],
      [124, '★토푸리아 타이슨 위브 레프트 체크 훅'],
      [144, '★맥그리거 인파이트 커팅 스피닝 엘보'],
      [168, '★UFC 308 센터 바닥 찍기 난타 선포!!'],
      [184, '★★클라이맥스① 맥그리거 UFC 194 켈틱 크로스!!'],
      [206, '★토푸리아 즉각 반격 오버핸드 라이트 훅'],
      [226, '★맥그리거 로우 인사이드 카프 체크'],
      [248, '★4연타 러시① 리드 어퍼컷 직격'],
      [264, '★4연타 러시② 우측 늑골 바디 훅'],
      [284, '★4연타 러시③ 레이저 라이트 스트레이트'],
      [312, '★★피니시!! UFC 308 엘 마타도르 레프트 훅 KO!!'],
      [358, '맥그리거 완전 실신 · 토푸리아 여유 워킹 분리'],
      [407, '사이클 복귀'],
    ],
    slamFrames: [],
  },
];

// Recoil stays strictly 0.0 AT hitF so striker buries cleanly into target ON beat.frame;
// snaps violently starting at hitF + 1!
function slugRecoil(f, hitF, peakF, endF, R) {
  if (f <= hitF || f >= endF) return 0;
  if (f <= peakF) return whipEase(R.phase(f, hitF, peakF));
  return 1 - R.ease(R.phase(f, peakF, endF));
}

// Piecewise smooth curve through monotonic [t0, t1, targetValue] segments
function evalSegValue(baseVal, segs, f, R) {
  let cur = baseVal;
  let prev = baseVal;
  for (const seg of segs) {
    const [t0, t1, target] = seg;
    if (f < t0) break;
    if (f <= t1) {
      cur = R.lerp(prev, target, R.ease(R.phase(f, t0, t1)));
      break;
    }
    prev = target;
    cur = target;
  }
  return cur;
}

// Lift strictly vertical past 2.4px BEFORE translating horizontally, then set down cleanly!
function easyFootStep(homeX, steps, f, R, baseY = 140.4) {
  const { clamp, lerp } = R;
  let x = homeX;
  for (const [a, b, toX, lift = 4.8] of steps) {
    if (f < a) return { x, y: baseY, pitch: 0, grounded: true };
    if (f >= b) { x = toX; continue; }
    const t = clamp((f - a) / Math.max(1, b - a), 0, 1);
    const arc = Math.sin(Math.PI * t);
    const m = clamp((t - 0.24) / 0.52, 0, 1);
    const prog = m * m * (3 - 2 * m);
    const curLift = Math.max(4.6, lift) * arc;
    const y = baseY - curLift;
    return { x: lerp(x, toX, prog), y, pitch: -2.0 * arc, grounded: y >= baseY - 1.2 };
  }
  return { x, y: baseY, pitch: 0, grounded: true };
}

// Synchronized alternating MMA step trajectories derived from exact hip movement segments:
// foot[0] steps cleanly in [t0..mid], foot[1] follows cleanly in [mid-1..t1] so grounded feet NEVER slide!
function buildSyncedFootTraj(homeHip, homeF0, homeF1, moveSegs, groundY) {
  const seg0 = [];
  const seg1 = [];
  for (const [t0, t1, targetHip, liftPx = 4.8] of moveSegs) {
    const dx = targetHip - homeHip;
    const mid = Math.round((t0 + t1) * 0.52);
    const t0End = Math.max(t0 + 2, mid);
    const t1Start = Math.max(t0 + 1, Math.min(t1 - 2, mid - 1));
    seg0.push([t0, t0End, homeF0 + dx, liftPx]);
    seg1.push([t1Start, t1, homeF1 + dx, liftPx]);
  }
  return [seg0, seg1, groundY];
}

// Resolve foot trajectories including guard / evade adjustments cleanly without overlapping segments
function buildArenaMovePlans(a0, b0, d, groundY, clean, guard, evade) {
  const baseGap = (b0.hip[0] - a0.hip[0]) * d;
  const mid0 = (a0.hip[0] + b0.hip[0]) * 0.5;
  const aAt = (cOff, gap) => mid0 + d * (cOff - gap * 0.5);
  const bAt = (cOff, gap) => mid0 + d * (cOff + gap * 0.5);

  // Arena flow: center offset + target hip separation tuned to actual anatomical arm/leg reach!
  // Base clean movement timeline (t0..t1 strictly non-overlapping; >=2F clear gap around every kick!):
  const evPush = evade ? 16 : guard ? 6 : 0;
  const aSegs = [
    [4,   14, aAt(-2, 49), 4.6],    // Act 1 settle for F26 calf kick (Kick1 a[1]: 16..34)
    [36,  43, aAt(-4, 43), 4.6],    // Close pocket for Conor F44 uppercut
    [45,  53, aAt(-12, 54), 4.8],   // F44 recoil slide (clean), then closes into F64 body
    [53,  60, aAt(-6, 42), 4.6],    // Deep pocket for F64 C-Curve Liver Crunch
    [66,  74, aAt(-8, 50), 4.8],    // Tight kick range for F84 round & F104 high!
    [85,  93, aAt(-12, 50), 4.8],   // F84 body roundhouse push (stays solidly in F104 high-kick range!)
    [105, 114, aAt(-18, 58), 4.8],  // F104 high whip kick rock-back
    [115, 121, aAt(-8, 44), 4.6],   // Burst inside for F124 check hook
    [131, 139, aAt(-5, 36), 4.6],   // Crisp Muay Thai clinch-pocket for F144 anatomical V-elbow!
    [145, 154, aAt(-14, 54), 4.8],  // F144 elbow recoil
    [155, 165, aAt(0, 62), 4.8],    // Reset dead center for UFC 308 Point-Down (F168)
    [172, 179, aAt(0, 46), 4.6],    // Step forward daring Conor before F181 burst!
    [185, 196, aAt(-13, 56), 4.8],  // F184 Celtic Cross blast left!
    [197, 204, aAt(-2, 46), 4.6],   // Surge back for F206 right hook
    [211, 219, aAt(-4, 49), 4.6],   // Crisp F226 calf kick range
    [227, 235, aAt(-10, 58), 4.8],  // F226 inside calf check hop
    [237, 245, aAt(6, 44), 4.6],    // ACT 4 march #1 -> F248 uppercut
    [255, 261, aAt(12, 42), 4.6],   // ACT 4 march #2 -> F264 liver hook
    [272, 280, aAt(18, 46), 4.6],   // ACT 4 march #3 -> F284 laser cross
    [293, 304, aAt(18, 47), 4.6],   // ACT 4 stalk -> F312 Matador Hook KO!
    ...(clean
      ? [
          [326, 340, aAt(4, 50), 4.8],         // Walk-off step 1 (clear smooth pace)
          [341, 355, a0.hip[0] - d * 12, 4.8], // Walk-off step 2 cleanly separated from KO body!
        ]
      : [
          [336, 352, aAt(6, 56), 4.8],
          [353, 368, a0.hip[0], 4.8],
        ]
    ),
  ];

  // Note: for guard/evade on attacker-A beats, defender B stays slightly further on evade (`evPush`)
  // and recovers cleanly in F336..368 without collapse!
  const bSegs = [
    [4,   14, bAt(-2, 49) + (evade ? d * 12 : 0), 4.6],   // Probe slide (stays back on evade for F26)
    [27,  35, bAt(-2, 49) + (clean ? d * 6 : evade ? d * 12 : 0), 4.8], // F26 calf hop
    [36,  42, bAt(-4, 43) + d * evPush, 4.6],             // Dart into F44 uppercut pocket
    [52,  60, bAt(-6, 42) + d * (evade ? 18 : 0), 4.6],   // Hold F64 pocket (evade fades cleanly!)
    [65,  74, bAt(-8, 50) + (clean ? 0 : d * evPush), 4.8], // F64 liver hop; settles F74 before Kick2 (F76..92) & Kick3 (F94..113)
    [116, 122, bAt(-8, 44) + d * (evade ? 18 : 0), 4.8],  // After Kick3 lands (F113), hold F124 pocket!
    [125, 132, bAt(-8, 44) + (clean ? d * 8 : d * evPush), 4.6], // F124 check hook recoil
    [133, 140, bAt(-5, 36) + d * (evade ? 14 : 0), 4.6],  // Crisp pocket for F144 anatomical V-elbow!
    [154, 165, bAt(0, 62), 4.8],                          // Center reset before Point-Down
    [173, 180, bAt(0, 46) + (evade ? d * 8 : 0), 3.6],    // Sprint lunge completes by F180 so Conor plants cleanly at F181 coil!
    [195, 203, bAt(-2, 46) + d * (evade ? 18 : 0), 4.6],  // Pocket stance for F206
    [207, 215, bAt(-4, 49) + (clean ? d * 2 : d * evPush), 4.8], // F206 recoil; settles F215 before Kick4 (F217..235)
    [237, 245, bAt(6, 44) + d * (evade ? 18 : 0), 4.6],   // ACT 4 F248 uppercut pocket
    [249, 255, bAt(10, 46) + (clean ? d * 5 : d * evPush), 4.6],
    [256, 261, bAt(12, 42) + d * (evade ? 18 : 0), 4.6],  // F264 body pocket
    [265, 272, bAt(16, 48) + (clean ? d * 6 : d * evPush), 4.6],
    [273, 280, bAt(18, 46) + d * (evade ? 18 : 0), 4.6],  // F284 straight pocket
    [285, 293, bAt(18, 52) + (clean ? d * 10 : d * evPush), 4.8],
    [294, 304, bAt(18, 47) + d * (evade ? 20 : 0), 4.6],  // F312 Matador Hook KO distance!
    ...(clean
      ? [[313, 320, bAt(18, 48) + d * 14, 4.8]]  // Reeling upright F313..320 right before KO_01 collapse!
      : [
          [336, 352, bAt(8, 56), 4.8],
          [353, 368, b0.hip[0], 4.8],
        ]
    ),
  ];

  // Guarantee non-overlapping strict timestamps on same fighter's move plan
  function clampSequential(segs) {
    const out = [];
    for (let i = 0; i < segs.length; i++) {
      let [s, e, val, h] = segs[i];
      if (i > 0 && s < out[i - 1][1]) s = out[i - 1][1];
      if (e <= s) e = s + 2;
      out.push([s, e, val, h]);
    }
    return out;
  }

  return {
    aSegs: clampSequential(aSegs),
    bSegs: clampSequential(bSegs),
    mid0,
    baseGap,
  };
}

// Continuous arm controller blending clean strikes, recoils, guards, and point-down without 1F seam jumps!
function driveFighterArms(p, p0, d, f, specs, opp, R, isSelfB) {
  const { plus, mix, pulse } = R;
  const gg = guardArmsFor(p, plus);
  const gW = [gg.g0W, gg.g1W];
  const gP = [gg.g0P, gg.g1P];

  // Check if recoil/flail or guard-brace is active smoothly via continuous weights
  let bestRecoil = null;
  let bestBrace = null;
  for (const sp of specs) {
    if (sp.kind === 'recoil' && f >= sp.f0 && f <= sp.f1) bestRecoil = sp;
    if (sp.kind === 'brace' && f >= sp.f0 && f <= sp.f1) bestBrace = sp;
  }

  // Per-arm active attack / tuck check (non-overlapping action windows!)
  for (let j = 0; j < 2; j++) {
    let activeAtk = null;
    let activeOff = null;
    for (const sp of specs) {
      if (sp.kind === 'atk' && sp.j === j && f >= sp.f0 && f <= sp.f1) activeAtk = sp;
      if (sp.kind === 'atk' && sp.j !== j && f >= sp.f0 && f <= sp.f1) activeOff = sp;
    }

    if (activeAtk) {
      if (activeAtk.mode === 'feint') {
        const w = pulse(f, activeAtk.f0, activeAtk.hf, activeAtk.f1);
        const wGoal = activeAtk.pointDown
          ? plus(p.hip, d * 21.0, 16.0)
          : plus(p.head, d * 24.0, 1.5);
        const pGoal = activeAtk.pointDown
          ? plus(p.shoulders[j], d * 5.0, 13.5)
          : plus(p.shoulders[j], d * 2.0, 12.5);
        setArmAnatomical(p, p0, j, mix(gW[j], wGoal, coilEase(w)), mix(gP[j], pGoal, coilEase(w)), R);
      } else if (activeAtk.mode === 'kickOff') {
        // Real Muay Thai / MMA kick counterbalance: kicking-side arm (j=0) whips DOWN-AND-BACK past hip
        // with natural slight inward bend (cross <= 0, NEVER backward ostrich-knee!), guard arm (j=1) locks high cheek!
        const w = pulse(f, activeAtk.f0, activeAtk.hf, activeAtk.f1);
        const wGoal = j === 0
          ? plus(p.shoulders[0], -d * 6.5, 18.0)
          : plus(p.shoulders[1], d * 11.5, -1.5);
        const pGoal = j === 0
          ? plus(p.shoulders[0], -d * 9.5, 8.5)
          : plus(p.shoulders[1], d * 4.0, 13.0);
        setArmAnatomical(p, p0, j, mix(gW[j], wGoal, w), mix(gP[j], pGoal, w), R);
      } else if (activeAtk.mode === 'elbow') {
        // Textbook Anatomical Cutting Muay Thai V-Elbow (sinB < 0, intDeg ~60°, ZERO hairpin pretzel, ZERO post-hit salute!):
        // Locked cleanly to striker's own shoulder so elbow blade drives straight forward into opponent's jaw
        // while glove stays tucked tight by striker's temple across the entire hit + follow-through!
        const eProg = f < activeAtk.fc
          ? coilEase(R.phase(f, activeAtk.f0, activeAtk.fc)) * 0.35
          : f <= activeAtk.hf
            ? 0.35 + 0.65 * whipEase(R.phase(f, activeAtk.fc, activeAtk.hf))
            : f <= activeAtk.fh
              ? 1.0
              : 1.0 - R.ease(R.phase(f, activeAtk.fh, activeAtk.f1));
        const sh = p.shoulders[j];
        const wTuck = plus(sh, d * 5.5, -10.5);
        const curW = mix(gW[j], wTuck, eProg);
        const curPole = mix(gP[j], plus(sh, d * 21.0, 2.5), eProg);
        setArmAnatomical(p, p0, j, curW, curPole, R);
        if (activeAtk.sakuga && (f === activeAtk.hf || f === activeAtk.hf + 1)) {
          p.sakugaArm = j;
          p.partScales = { ...(p.partScales || {}), [`elbows/${j}`]: 1.18 };
        }
      } else {
        const tg = activeAtk.targetFn(p, opp);
        const cock = activeAtk.cockFn ? activeAtk.cockFn(p) : plus(p.shoulders[j], -d * 9.5, 4.5);
        const w = strikeWrist(
          gW[j], cock, tg, f,
          activeAtk.f0, activeAtk.fc, activeAtk.hf, activeAtk.fh, activeAtk.f1, R,
          activeAtk.arcDx || 0, activeAtk.arcDy || 0,
        );
        const pole = strikePole(gP[j], plus(p.shoulders[j], d * (activeAtk.poleDx || 2.5), activeAtk.poleDy || 13.5), f, activeAtk.f0, activeAtk.fc, activeAtk.fh, activeAtk.f1, R);
        const isPeak = activeAtk.sakuga && (f === activeAtk.hf || f === activeAtk.hf + 1);
        applySigPunch(p, p0, j, w.pt, pole, {
          drive: w.drive,
          gloveLen: isPeak ? (activeAtk.gLen || 1.38) : 1.0,
          gloveWid: isPeak ? (activeAtk.gWid || 1.22) : 1.0,
          stretch: (activeAtk.stretch && f === activeAtk.hf) ? activeAtk.stretch : 0,
        }, R);
        if (isPeak) {
          p.sakugaArm = j;
          p.partScales = { ...(p.partScales || {}), [`hands/${j}`]: 1.30, [`fists/${j}`]: 1.38 };
        }
      }
      continue;
    }

    // Off-arm active counterbalance OR kick counterbalance OR smooth guard/recoil
    // Anchored relative to p.shoulders[j] with >=11px wrist clearance (ZERO hairpin 1.4° collapse or 1.46x stretch!)
    let goalW = gW[j];
    let goalP = gP[j];
    if (activeOff) {
      const ob = pulse(f, activeOff.f0, activeOff.hf, activeOff.f1);
      const offTarget = activeOff.mode === 'kickOff'
        ? (j === 0 ? plus(p.shoulders[0], -d * 6.5, 18.0) : plus(p.shoulders[1], d * 11.5, -1.5))
        : (j === 0 ? plus(p.shoulders[0], d * 6.5, 2.0) : plus(p.shoulders[1], d * 10.0, 5.0));
      const offPole = activeOff.mode === 'kickOff'
        ? (j === 0 ? plus(p.shoulders[0], -d * 9.5, 8.5) : plus(p.shoulders[1], d * 4.0, 13.0))
        : (j === 0 ? plus(p.shoulders[0], -d * 4.5, 13.5) : plus(p.shoulders[1], -d * 1.5, 14.5));
      goalW = mix(gW[j], offTarget, ob);
      goalP = mix(gP[j], offPole, ob);
    }

    if (bestBrace) {
      const bw = pulse(f, bestBrace.f0, bestBrace.hf, bestBrace.f1);
      const braceW = j === 0 ? plus(p.shoulders[0], d * 11.0, -3.5) : plus(p.shoulders[1], d * 12.5, -2.0);
      goalW = mix(goalW, braceW, bw);
      goalP = mix(goalP, plus(p.shoulders[j], d * 4.5, 12.5), bw);
    }

    if (bestRecoil) {
      const rw = bestRecoil.weightFn(f);
      if (rw > 0.01) {
        // Keep flail wrists forward/lower of shoulders so dist(sh, w) NEVER collapses to 0.2x or flips elbow above head!
        const flW = j === 0
          ? plus(p.shoulders[0], d * (bestRecoil.bodyFold ? 7.5 : 4.5), bestRecoil.bodyFold ? 13.5 : 11.5)
          : plus(p.shoulders[1], d * (bestRecoil.bodyFold ? 10.5 : 9.5), bestRecoil.bodyFold ? 12.0 : 9.5);
        const flP = j === 0
          ? plus(p.shoulders[0], -d * 5.5, 13.5)
          : plus(p.shoulders[1], -d * 2.0, 14.5);
        goalW = mix(goalW, flW, rw);
        goalP = mix(goalP, flP, rw);
      }
    }

    setArmAnatomical(p, p0, j, goalW, goalP, R);
  }
}

export function sampleDuelTopMcgEasytoon(data, looks, skill, f, beat, response, R) {
  if (!skill || skill.id !== 'duel-top-mcg-easytoon-slugfest') return null;

  const {
    restPair, rigBody, shiftPose, ensureShortsSafe, blendToIdle,
    phase, pulse, ease, plus, mix, clamp, MAT_Y: rMatY,
  } = R;
  const [a0, b0] = restPair(data, looks);
  const d = a0.d || 1;
  const groundY = Math.max(a0.soles[0](4, 2.3)[1], b0.soles[0](4, 2.3)[1], rMatY || MAT_Y || 140.4);
  const af0 = a0.soles[0](4, 2.3)[0], af1 = a0.soles[1](4, 2.3)[0];
  const bf0 = b0.soles[0](4, 2.3)[0], bf1 = b0.soles[1](4, 2.3)[0];
  const aLeg = a0.size?.leg || 1, bLeg = b0.size?.leg || 1;
  const clean = response === 'yield', guard = response === 'guard', evade = response === 'evade';

  const { aSegs, bSegs } = buildArenaMovePlans(a0, b0, d, groundY, clean, guard, evade);
  const [aF0Segs, aF1Segs] = buildSyncedFootTraj(a0.hip[0], af0, af1, aSegs, groundY);
  const [bF0Segs, bF1Segs] = buildSyncedFootTraj(b0.hip[0], bf0, bf1, bSegs, groundY);

  // Check if F320+ in clean KO mode (we compute pre-KO continuous frames cleanly up to F319)
  function buildLivePair(fr) {
    // Active beat curves (recoil fires strictly on fr >= hf + 1 -> slugRecoil!)
    const bF14  = pulse(fr, 8, 14, 21);
    const aK26  = pulse(fr, 16, 26, 35);
    const bR26  = clean ? slugRecoil(fr, 26, 29, 36, R) : 0;

    const bU44  = pulse(fr, 34, 44, 52);
    const aR44  = clean ? slugRecoil(fr, 44, 47, 54, R) : 0;

    const aB64  = pulse(fr, 54, 64, 73);
    const bR64  = clean ? slugRecoil(fr, 64, 68, 76, R) : 0;

    const bK84  = pulse(fr, 76, 84, 92);
    const aR84  = clean ? slugRecoil(fr, 84, 87, 94, R) : 0;

    const bH104 = pulse(fr, 94, 104, 115);
    const aR104 = clean ? slugRecoil(fr, 104, 108, 117, R) : 0;

    const aH124 = pulse(fr, 116, 124, 132);
    const bR124 = clean ? slugRecoil(fr, 124, 127, 134, R) : 0;

    const bE144 = pulse(fr, 134, 144, 154);
    const aR144 = clean ? slugRecoil(fr, 144, 147, 156, R) : 0;

    const aP168 = pulse(fr, 160, 168, 176);
    const bC184 = pulse(fr, 175, 184, 196);
    const aR184 = clean ? slugRecoil(fr, 184, 188, 198, R) : 0;

    const aH206 = pulse(fr, 197, 206, 216);
    const bR206 = clean ? slugRecoil(fr, 206, 209, 217, R) : 0;

    const bK226 = pulse(fr, 217, 226, 236);
    const aR226 = clean ? slugRecoil(fr, 226, 229, 236, R) : 0;

    const aU248 = pulse(fr, 238, 248, 256);
    const bR248 = clean ? slugRecoil(fr, 248, 251, 258, R) : 0;

    const aB264 = pulse(fr, 256, 264, 272);
    const bR264 = clean ? slugRecoil(fr, 264, 267, 274, R) : 0;

    const aS284 = pulse(fr, 274, 284, 294);
    const bR284 = clean ? slugRecoil(fr, 284, 288, 297, R) : 0;

    const aWind = pulse(fr, 295, 304, 309);
    const aK312 = pulse(fr, 306, 312, 324);
    const bR312 = clean ? (fr <= 312 ? 0 : R.clamp((fr - 312) / 5, 0, 1)) : 0;

    // Guard / Evade defensive posture curves (never limp/hurt!)
    const aEv = evade ? Math.max(pulse(fr, 38, 44, 52), pulse(fr, 78, 84, 92), pulse(fr, 97, 104, 114), pulse(fr, 138, 144, 153), pulse(fr, 178, 184, 195), pulse(fr, 220, 226, 235)) : 0;
    const bEv = evade ? Math.max(pulse(fr, 20, 26, 34), pulse(fr, 58, 64, 72), pulse(fr, 118, 124, 132), pulse(fr, 200, 206, 215), pulse(fr, 242, 248, 256), pulse(fr, 258, 264, 272), pulse(fr, 278, 284, 293), pulse(fr, 304, 312, 326)) : 0;

    const aGp = guard ? Math.max(pulse(fr, 39, 44, 52), pulse(fr, 79, 84, 92), pulse(fr, 99, 104, 114), pulse(fr, 139, 144, 152), pulse(fr, 179, 184, 194), pulse(fr, 221, 226, 235)) : 0;
    const bGp = guard ? Math.max(pulse(fr, 21, 26, 34), pulse(fr, 59, 64, 72), pulse(fr, 119, 124, 132), pulse(fr, 201, 206, 214), pulse(fr, 243, 248, 256), pulse(fr, 259, 264, 272), pulse(fr, 279, 284, 293), pulse(fr, 306, 312, 326)) : 0;

    const idleWalkBack = clean ? ease(phase(fr, 326, 356)) : ease(phase(fr, 336, 370));
    const aAx = evalSegValue(a0.hip[0], aSegs, fr, R);
    const bBx = evalSegValue(b0.hip[0], bSegs, fr, R);

    // Rich vertical weight pump, lean & chest/hip yaw torque chains on EVERY strike (`G10b` kinetic coupling!)
    const aBreath = Math.sin(fr * 0.14) * 1.1 * (1 - idleWalkBack);
    const bBreath = Math.sin(fr * 0.14 + 1.4) * 1.1;

    const aLean =
      -4 * aK26 + 15 * aB64 + 10 * aH124 + 5 * aP168 + 14 * aH206
      + 10 * aU248 + 15 * aB264 + 12 * aS284 - 9 * aWind + 22 * aK312
      - 16 * aR44 - 12 * aR84 - 28 * aR104 - 15 * aR144 - 29 * aR184 - 10 * aR226
      - 14 * aEv - 6 * aGp;

    const aSink = (
      4.5 * aK26 + 5.2 * aB64 + 4.4 * aH124 + 3.8 * aP168 + 3.4 * aH206
      + 8.0 * aU248 + 5.8 * aB264 + 2.8 * aS284 + 6.4 * aWind + 2.5 * aK312
      + 3.6 * aR44 + 4.5 * aR84 + 3.8 * aR104 + 4.0 * aR184 + 3.2 * aGp + 4.5 * aEv
    ) * aLeg + aBreath;

    const aChestYaw =
      -0.34 * aK26 + 0.36 * aB64 - 0.34 * aH124 - 0.18 * aP168 + 0.30 * aH206
      - 0.28 * aU248 + 0.34 * aB264 + 0.32 * aS284 - 0.36 * aWind + 0.42 * aK312;

    const bLean =
      -6 * bF14 + 4 * bU44 - 5 * bK84 - 7 * bH104 + 18 * bE144 + 10 * bC184 - 4 * bK226
      - 14 * bR26 + 24 * bR64 - 22 * bR124 - 18 * bR206 - 24 * bR248 + 22 * bR264 - 24 * bR284 - 30 * bR312
      - 15 * bEv - 7 * bGp;

    const bSink = (
      2.2 * bF14 + 5.4 * bU44 + 3.8 * bK84 + 4.8 * bH104 + 4.2 * bE144 + 3.6 * bC184 + 3.8 * bK226
      + 3.0 * bR26 + 10.2 * bR64 + 4.2 * bR124 + 3.6 * bR206 + 4.2 * bR248 + 9.4 * bR264 + 4.5 * bR284 + 6.5 * bR312
      + 3.2 * bGp + 4.4 * bEv
    ) * bLeg + bBreath;

    const bChestYaw =
      0.20 * bF14 - 0.32 * bU44 + 0.32 * bK84 + 0.38 * bH104 - 0.42 * bE144 + 0.36 * bC184 + 0.28 * bK226;

    const a = rigBody(a0, [aAx, a0.hip[1] + aSink], aLean, {
      pelvisDelta: aLean * 0.42,
      headDelta: clean ? (-22 * aR44 - 28 * aR104 - 18 * aR144 - 32 * aR184 - aLean * 0.22) : -aLean * 0.20,
      yaw: aChestYaw,
    });
    const b = rigBody(b0, [bBx, b0.hip[1] + bSink], bLean, {
      pelvisDelta: bLean * 0.42,
      headDelta: clean ? (18 * bR64 - 24 * bR124 - 22 * bR206 - 28 * bR248 + 16 * bR264 - 26 * bR284 - 34 * bR312 - bLean * 0.22) : -bLean * 0.20,
      yaw: bChestYaw,
    });

    if (clean) {
      if (Math.max(aR44, aR84, aR104, aR144, aR184) > 0.22) {
        snapHead(a, -d * 3.2 * Math.max(aR44, aR104, aR184), -2.4 * Math.max(aR44, aR184));
      }
      if (Math.max(bR26, bR124, bR206, bR248, bR284, bR312) > 0.22) {
        snapHead(b, d * 3.4 * Math.max(bR124, bR206, bR284, bR312), -2.8 * Math.max(bR248, bR312));
      }
    }

    // ── Synchronized Flat Legs & Smooth Kicks (0 moonwalk, 0 kick seam!) ───────
    const aFoot0St = easyFootStep(af0, aF0Segs, fr, R, groundY);
    const aFoot1St = easyFootStep(af1, aF1Segs, fr, R, groundY);
    applyFlatStepLeg(a, a0, 0, aFoot0St, R);
    if (fr >= 16 && fr <= 34) {
      const tCalfA = clean
        ? [b.ankles[0][0] + d * 1.5, groundY - 4.4]
        : guard
          ? [b.knees[0][0] - d * 4.0, groundY - 8.5]
          : [a.hip[0] + d * 40.0, groundY - 5.0];
      applySmoothKickLeg(a, a0, 1, fr, {
        fStart: 16, fChamber: 23, fHit: 26, fHoldEnd: 27, fRetract: 31, fEnd: 34,
        startPt: [aFoot1St.x, groundY],
        chamberPt: plus(a.roots[1], d * 10, 14),
        targetPt: tCalfA,
        landPt: [aFoot1St.x, groundY],
        ankleDev: 6,
        maxSpan: 1.24,
      }, R);
    } else {
      applyFlatStepLeg(a, a0, 1, aFoot1St, R);
    }

    const bFoot0St = easyFootStep(bf0, bF0Segs, fr, R, groundY);
    const bFoot1St = easyFootStep(bf1, bF1Segs, fr, R, groundY);
    applyFlatStepLeg(b, b0, 1, bFoot1St, R);
    if (fr >= 76 && fr <= 92) {
      const tRoundB = clean
        ? [a.hip[0] - d * 1.5, a.hip[1] - 12.0]
        : guard
          ? [a.hip[0] + d * 11.0, a.hip[1] - 11.0]
          : [b.hip[0] - d * 36.0, b.hip[1] - 14.0];
      applySmoothKickLeg(b, b0, 0, fr, {
        fStart: 76, fChamber: 81, fHit: 84, fHoldEnd: 85, fRetract: 89, fEnd: 92,
        startPt: [bFoot0St.x, groundY],
        chamberPt: plus(b.roots[0], -d * 10, 8),
        targetPt: tRoundB,
        landPt: [bFoot0St.x, groundY],
        ankleDev: 18,
        maxSpan: 1.25,
      }, R);
      if (fr === 84 || fr === 85) {
        b.sakugaLeg = 0;
        b.partScales = { ...(b.partScales || {}), 'knees/0': 1.20, 'ankles/0': 1.26, 'feet/0': 1.30 };
      }
    } else if (fr >= 94 && fr <= 113) {
      const tHighB = clean
        ? [a.head[0] - d * 1.5, a.head[1] + 2.5]
        : guard
          ? [a.head[0] + d * 11.0, a.head[1] + 1.0]
          : [b.head[0] - d * 34.0, b.head[1] - 4.0];
      applySmoothKickLeg(b, b0, 0, fr, {
        fStart: 94, fChamber: 101, fHit: 104, fHoldEnd: 105, fRetract: 109, fEnd: 113,
        startPt: [bFoot0St.x, groundY],
        chamberPt: plus(b.roots[0], -d * 12, 4),
        targetPt: tHighB,
        landPt: [bFoot0St.x, groundY],
        ankleDev: 20,
        maxSpan: 1.25,
      }, R);
      if (fr === 104 || fr === 105) {
        b.sakugaLeg = 0;
        b.partScales = { ...(b.partScales || {}), 'knees/0': 1.24, 'ankles/0': 1.30, 'feet/0': 1.34 };
      }
    } else if (fr >= 217 && fr <= 235) {
      const tCalfB = clean
        ? [a.ankles[0][0] - d * 1.5, groundY - 4.4]
        : guard
          ? [a.knees[0][0] + d * 4.5, groundY - 8.5]
          : [b.hip[0] - d * 40.0, groundY - 5.0];
      applySmoothKickLeg(b, b0, 0, fr, {
        fStart: 217, fChamber: 223, fHit: 226, fHoldEnd: 227, fRetract: 231, fEnd: 235,
        startPt: [bFoot0St.x, groundY],
        chamberPt: plus(b.roots[0], -d * 10, 14),
        targetPt: tCalfB,
        landPt: [bFoot0St.x, groundY],
        ankleDev: 6,
        maxSpan: 1.24,
      }, R);
    } else if (evade && fr >= 21 && fr <= 33) {
      const chk = Math.sin(Math.PI * phase(fr, 21, 33));
      placeFootCheck(b, b0, 0, bFoot0St, chk * 7.5, R);
    } else {
      applyFlatStepLeg(b, b0, 0, bFoot0St, R);
    }
    if (evade && fr >= 220 && fr <= 233) {
      const chkA = Math.sin(Math.PI * phase(fr, 220, 233));
      placeFootCheck(a, a0, 0, aFoot0St, chkA * 7.5, R);
    }

    // Helper functions for aim targets: lock directly onto defender live hitbox in clean, guard hand in guard, controlled sweep in evade!
    const headAim = (att, oppPose, sd, yOff = 2.0) =>
      clean ? [oppPose.chin[0] + sd * 0.5, oppPose.chin[1] + yOff * 0.4]
        : guard ? [oppPose.head[0] - sd * 10.5, oppPose.head[1] + yOff]
          : [att.shoulders[0][0] + sd * 29.0, att.head[1] + yOff];

    const bodyAim = (att, oppPose, sd) =>
      clean ? [oppPose.hip[0] + sd * 1.5, oppPose.hip[1] - 11.5]
        : guard ? [oppPose.hip[0] - sd * 10.0, oppPose.hip[1] - 10.5]
          : [att.shoulders[0][0] + sd * 27.0, oppPose.hip[1] - 11.0];

    // ── Continuous Arms & Counterbalance for Both Fighters ──────────────────────
    driveFighterArms(a, a0, d, fr, [
      { kind: 'atk', mode: 'kickOff', j: 0, f0: 16, hf: 26, f1: 35 },
      { kind: 'atk', mode: 'punch', j: 0, f0: 54, fc: 60, hf: 64, fh: 66, f1: 73, sakuga: true, gLen: 1.20, gWid: 1.08, targetFn: (s, o) => bodyAim(s, o, d), cockFn: (s) => plus(s.shoulders[0], -d * 9.5, 8.5), arcDy: 4.5 },
      { kind: 'atk', mode: 'punch', j: 1, f0: 116, fc: 120, hf: 124, fh: 126, f1: 132, targetFn: (s, o) => headAim(s, o, d, 0.5), cockFn: (s) => plus(s.shoulders[1], -d * 7.5, 4.5), arcDy: -2.0 },
      { kind: 'atk', mode: 'feint', j: 1, f0: 160, hf: 168, f1: 176, pointDown: true },
      { kind: 'atk', mode: 'punch', j: 0, f0: 197, fc: 202, hf: 206, fh: 208, f1: 216, targetFn: (s, o) => headAim(s, o, d, 1.5), cockFn: (s) => plus(s.shoulders[0], -d * 10.0, 3.0), arcDy: -3.5 },
      { kind: 'atk', mode: 'punch', j: 1, f0: 238, fc: 243, hf: 248, fh: 250, f1: 256, targetFn: (s, o) => headAim(s, o, d, 1.0), cockFn: (s) => plus(s.shoulders[1], d * 4.5, 13.5), arcDy: 4.0 },
      { kind: 'atk', mode: 'punch', j: 0, f0: 256, fc: 260, hf: 264, fh: 266, f1: 272, targetFn: (s, o) => bodyAim(s, o, d), cockFn: (s) => plus(s.shoulders[0], -d * 9.0, 9.0), arcDy: 4.0 },
      { kind: 'atk', mode: 'punch', j: 0, f0: 274, fc: 279, hf: 284, fh: 286, f1: 294, sakuga: true, gLen: 1.18, gWid: 1.08, targetFn: (s, o) => headAim(s, o, d, 0.5), cockFn: (s) => plus(s.shoulders[0], -d * 10.0, 4.0) },
      { kind: 'atk', mode: 'punch', j: 1, f0: 295, fc: 306, hf: 312, fh: 315, f1: 325, sakuga: true, gLen: 1.22, gWid: 1.10, stretch: 0.08, targetFn: (s, o) => headAim(s, o, d, 0.0), cockFn: (s) => plus(s.shoulders[1], -d * 11.5, 4.0), arcDy: -2.0 },
      { kind: 'recoil', f0: 44, f1: 54, bodyFold: false, weightFn: () => aR44 },
      { kind: 'recoil', f0: 84, f1: 94, bodyFold: true, weightFn: () => aR84 },
      { kind: 'recoil', f0: 104, f1: 117, bodyFold: false, weightFn: () => aR104 },
      { kind: 'recoil', f0: 144, f1: 156, bodyFold: false, weightFn: () => aR144 },
      { kind: 'recoil', f0: 184, f1: 198, bodyFold: false, weightFn: () => aR184 },
      { kind: 'brace', f0: 38, hf: 44, f1: 53 },
      { kind: 'brace', f0: 78, hf: 84, f1: 93 },
      { kind: 'brace', f0: 98, hf: 104, f1: 115 },
      { kind: 'brace', f0: 138, hf: 144, f1: 153 },
      { kind: 'brace', f0: 178, hf: 184, f1: 195 },
    ].filter((sp) => (sp.kind !== 'recoil' || clean) && (sp.kind !== 'brace' || guard)), b, R, false);

    driveFighterArms(b, b0, -d, fr, [
      { kind: 'atk', mode: 'feint', j: 0, f0: 7, hf: 14, f1: 22, pointDown: false },
      { kind: 'atk', mode: 'punch', j: 0, f0: 34, fc: 39, hf: 44, fh: 46, f1: 52, targetFn: (s, o) => headAim(s, o, -d, 1.0), cockFn: (s) => plus(s.shoulders[0], d * 4.5, 13.5), arcDy: 4.0 },
      { kind: 'atk', mode: 'kickOff', j: 0, f0: 76, hf: 84, f1: 92 },
      { kind: 'atk', mode: 'kickOff', j: 0, f0: 94, hf: 104, f1: 113 },
      { kind: 'atk', mode: 'elbow', j: 0, f0: 134, fc: 140, hf: 144, fh: 146, f1: 154, sakuga: true, targetFn: (s, o) => clean ? [o.chin[0], o.chin[1] - 1.5] : headAim(s, o, -d, 0.5) },
      { kind: 'atk', mode: 'punch', j: 0, f0: 174, fc: 181, hf: 184, fh: 186, f1: 196, sakuga: true, gLen: 1.18, gWid: 1.08, stretch: 0.04, targetFn: (s, o) => clean ? [o.chin[0] - d * 1.2, o.chin[1] + 2.2] : headAim(s, o, -d, 0.5), cockFn: (s) => plus(s.shoulders[0], d * 11.5, 4.5) },
      { kind: 'atk', mode: 'kickOff', j: 0, f0: 217, hf: 226, f1: 235 },
      { kind: 'recoil', f0: 64, f1: 76, bodyFold: true, weightFn: () => bR64 },
      { kind: 'recoil', f0: 124, f1: 134, bodyFold: false, weightFn: () => bR124 },
      { kind: 'recoil', f0: 206, f1: 217, bodyFold: false, weightFn: () => bR206 },
      { kind: 'recoil', f0: 248, f1: 258, bodyFold: false, weightFn: () => bR248 },
      { kind: 'recoil', f0: 264, f1: 274, bodyFold: true, weightFn: () => bR264 },
      { kind: 'recoil', f0: 284, f1: 297, bodyFold: false, weightFn: () => bR284 },
      { kind: 'recoil', f0: 312, f1: 325, bodyFold: false, weightFn: () => bR312 },
      { kind: 'brace', f0: 58, hf: 64, f1: 73 },
      { kind: 'brace', f0: 118, hf: 124, f1: 133 },
      { kind: 'brace', f0: 200, hf: 206, f1: 215 },
      { kind: 'brace', f0: 242, hf: 248, f1: 257 },
      { kind: 'brace', f0: 258, hf: 264, f1: 273 },
      { kind: 'brace', f0: 278, hf: 284, f1: 294 },
      { kind: 'brace', f0: 304, hf: 312, f1: 326 },
    ].filter((sp) => (sp.kind !== 'recoil' || clean) && (sp.kind !== 'brace' || guard)), a, R, true);

    // Non-overlapping clean expressions & <= 12% roar bursts strictly at apexes!
    a.hurt = clean && (
      (fr >= 45 && fr <= 51) || (fr >= 85 && fr <= 91) || (fr >= 105 && fr <= 113)
      || (fr >= 145 && fr <= 152) || (fr >= 185 && fr <= 195) || (fr >= 227 && fr <= 233)
    ) ? 1 : 0;
    a.expression = a.hurt ? 'hurt' : (fr >= 12 && fr <= 332 ? 'fierce' : 0);
    a.roar = (!a.hurt && ((fr >= 121 && fr <= 127) || (fr >= 308 && fr <= 318))) ? 1 : 0; // 18F / 408F = 4.4%

    b.hurt = clean && (
      (fr >= 27 && fr <= 33) || (fr >= 65 && fr <= 73) || (fr >= 125 && fr <= 132)
      || (fr >= 207 && fr <= 214) || (fr >= 249 && fr <= 255) || (fr >= 265 && fr <= 272)
      || (fr >= 285 && fr <= 294) || (fr >= 313 && fr <= 320)
    ) ? 1 : 0;
    b.expression = b.hurt ? 'hurt' : (fr >= 12 && fr <= 332 ? 'fierce' : 0);
    b.roar = (!b.hurt && (fr >= 180 && fr <= 189)) ? 1 : 0; // 10F / 408F = 2.5%

    enforcePairElbows(a, a0, b, b0, R);
    return { a, b };
  }

  let a, b;
  const isKoPhase = clean && f >= 320;
  if (!isKoPhase) {
    ({ a, b } = buildLivePair(f));
    if (!clean && f >= 360) {
      const [aIdle, bIdle] = getIdleEnds(data, looks, f, 360, R);
      const bt = ease(phase(f, 360, 405));
      a = blendToIdle(a, shiftPose(aIdle, a0.hip[0] - aIdle.hip[0], 0), bt);
      b = blendToIdle(b, shiftPose(bIdle, b0.hip[0] - bIdle.hip[0], 0), bt);
      ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
      ensureShortsSafe(b, b0, 0, true, 18); ensureShortsSafe(b, b0, 1, true, 18);
    }
  } else {
    // Official KO ① (KO_01_BROKEN_SPRING_SUPINE): Continuous collapse F320..358 -> Zero-drift still F358..407!
    const preEnd = buildLivePair(319);
    b = buildKoCollapsePose(b0, preEnd.b, f, 320, 358, R, 'KO_01_BROKEN_SPRING_SUPINE');
    b.hurt = 1;
    b.expression = f >= 332 ? 'unconscious' : 'hurt';
    b.koSettled = f >= 358;
    b.koBouncing = f >= 324 && f < 358;

    // Topuria smoothly transitions from KO hook follow-through into calm Matador poise across F324..368
    ({ a } = buildLivePair(f));
    if (f >= 324) {
      const calmT = ease(phase(f, 324, 368));
      const ag = guardArmsFor(a, plus);
      const vic0 = plus(a.shoulders[0], d * 4.5, 18.0);
      const vic1 = plus(a.shoulders[1], d * 12.5, 11.5);
      setArmAnatomical(a, a0, 0, mix(ag.g0W, vic0, calmT), mix(ag.g0P, plus(a.shoulders[0], -d * 5.5, 11.5), calmT), R);
      setArmAnatomical(a, a0, 1, mix(ag.g1W, vic1, calmT), mix(ag.g1P, plus(a.shoulders[1], -d * 2.0, 13.5), calmT), R);
      a.expression = calmT > 0.65 ? 0 : 'fierce';
      a.roar = 0;
    }
    if (f >= 362) {
      const [aIdle] = getIdleEnds(data, looks, f, 362, R);
      const bt = ease(phase(f, 362, 405));
      a = blendToIdle(a, shiftPose(aIdle, a.hip[0] - aIdle.hip[0], 0), bt);
      ensureShortsSafe(a, a0, 0, true, 18); ensureShortsSafe(a, a0, 1, true, 18);
    }
    enforcePairElbows(a, a0, b, b0, R, false, true);
  }

  // Dual-color trail + EasyToon multi-phase impact frames + crisp contact point!
  let point;
  if (f <= 35) point = a.feet[1].slice();
  else if (f <= 52) point = b.fists[0].slice();
  else if (f <= 73) point = a.fists[0].slice();
  else if (f <= 115) point = b.feet[0].slice();
  else if (f <= 132) point = a.fists[1].slice();
  else if (f <= 154) point = b.elbows[0].slice();
  else if (f <= 196) point = b.fists[0].slice();
  else if (f <= 216) point = a.fists[0].slice();
  else if (f <= 236) point = b.feet[0].slice();
  else if (f <= 256) point = a.fists[1].slice();
  else if (f <= 294) point = a.fists[0].slice();
  else point = a.fists[1].slice();

  // Correct bidirectional victim slot so defender flashes on impact while attacker keeps vivid opaque rim!
  const hitVictim = (
    (f >= 36 && f <= 53) || (f >= 76 && f <= 115)
    || (f >= 134 && f <= 156) || (f >= 174 && f <= 198) || (f >= 217 && f <= 236)
  ) ? 0 : 1;

  // Dynamic afterimages suppressed on 1F bw_invert cuts (`F185, F313`) so monochrome ink reads razor-clean
  let trail = [];
  let customAfterimages = null;
  if (f >= 60 && f <= 66) {
    trail = [f - 3, f - 2, f - 1, f].map((tf) => buildLivePair(Math.max(54, tf)).a.fists[0].slice());
    customAfterimages = [
      { slot: 0, delay: 3, color: '#9f1239', alpha: 0.22 },
      { slot: 0, delay: 1, color: '#e11d48', alpha: 0.40 },
    ];
  } else if (f >= 99 && f <= 107) {
    trail = [f - 3, f - 2, f - 1, f].map((tf) => buildLivePair(Math.max(94, tf)).b.feet[0].slice());
    customAfterimages = [
      { slot: 1, delay: 3, color: '#065f46', alpha: 0.22 },
      { slot: 1, delay: 1, color: '#10b981', alpha: 0.40 },
    ];
  } else if (f >= 180 && f <= 187 && f !== 185) {
    trail = [f - 3, f - 2, f - 1, f].map((tf) => buildLivePair(Math.max(174, tf)).b.fists[0].slice());
    customAfterimages = [
      { slot: 1, delay: 3, color: '#064e3b', alpha: 0.18 },
      { slot: 1, delay: 1, color: '#10b981', alpha: 0.36 },
    ];
  } else if (f >= 307 && f <= 316 && f !== 313) {
    trail = [f - 3, f - 2, f - 1, f].map((tf) => buildLivePair(Math.max(296, tf)).a.fists[1].slice());
    customAfterimages = [
      { slot: 0, delay: 3, color: '#881337', alpha: 0.20 },
      { slot: 0, delay: 1, color: '#e11d48', alpha: 0.38 },
    ];
  }

  // True 1-frame Nakamura B&W impact cuts at Climax #1 (F184 ink_void -> F185 bw_invert) and Climax #2 (F312 ink_void -> F313 bw_invert -> F314 crimson_void)
  let impactFrame = null;
  if (clean) {
    if (f === 184) {
      impactFrame = { mode: 'ink_void', phase: 0, ink: '#042214', accent: '#10b981', rim: '#fde047', cx: point[0], cy: point[1], rot: -0.10, dir: -1 };
    } else if (f === 185) {
      impactFrame = { mode: 'bw_invert', phase: 1, ink: '#05050a', accent: '#10b981', rim: '#05050a', cx: point[0], cy: point[1], rot: -0.10, dir: -1 };
    } else if (f === 312) {
      impactFrame = { mode: 'ink_void', phase: 0, ink: '#1b0409', accent: '#e11d48', rim: '#fde047', cx: point[0], cy: point[1], rot: 0.14, dir: 1 };
    } else if (f === 313) {
      impactFrame = { mode: 'bw_invert', phase: 1, ink: '#05050a', accent: '#e11d48', rim: '#05050a', cx: point[0], cy: point[1], rot: 0.14, dir: 1 };
    } else if (f === 314) {
      impactFrame = { mode: 'crimson_void', phase: 2, ink: '#1b0409', accent: '#e11d48', rim: '#fde047', cx: point[0], cy: point[1], rot: 0.14, dir: 1 };
    } else if (f === 64 || f === 104 || f === 284) {
      impactFrame = { phase: 0, ink: f === 104 ? '#042214' : '#1b0409', accent: f === 104 ? '#10b981' : '#e11d48', rim: '#fde047', cx: point[0], cy: point[1], rot: 0.12 };
    }
  }

  const hitFlashMap = {
    26: 0.30, 44: 0.32, 64: 0.38, 84: 0.30, 104: 0.38,
    124: 0.32, 144: 0.32, 184: 0.42, 206: 0.32, 226: 0.30,
    248: 0.32, 264: 0.34, 284: 0.38, 312: 0.44,
  };
  const defenderFlash = clean ? (hitFlashMap[f] || 0) : 0;
  const hitstopJitter = clean && (
    f === 65 || f === 66 || f === 105 || f === 106
    || (f >= 185 && f <= 188) || (f >= 313 && f <= 318)
  ) ? (f % 2 ? 2.5 : -2.2) : 0;

  let defenderSquash = null;
  if (clean) {
    if (f === 64 || f === 264) defenderSquash = { sx: 0.86, sy: 1.15 };
    else if (f === 104 || f === 184 || f === 312) defenderSquash = { sx: 0.85, sy: 1.16 };
  }

  const slot0Front = (f >= 54 && f <= 74) || (f >= 115 && f <= 133) || f >= 197;
  const order = slot0Front ? [1, 0] : [0, 1];
  return {
    poses: [a, b],
    point,
    trail,
    customAfterimages,
    impactFrame,
    hitVictim,
    hitstopJitter,
    defenderSquash,
    defenderFlash,
    defenderFlashColor: hitVictim === 0 ? '#fff1f2' : '#ecfdf5',
    response,
    order,
    layers: [[order[0], 63], [order[1], 63]],
  };
}

// Local check-step helper without colliding with shared export names
function placeFootCheck(p, base, j, footSt, liftPx, R) {
  R.placeLeg(p, base, j, [footSt.x, footSt.y - liftPx], Math.round(liftPx * 1.4), false, 16, true);
}
