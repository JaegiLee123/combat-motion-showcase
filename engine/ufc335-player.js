// ufc335-player.js — Real Cornerwork / make-weight Sakuga Skill Engine mounted for UFC 335
// Alex "Poatan" Pereira (193cm · 243 lbs · 79" reach · Tribal Tattoos · 7-Expr Portrait)
// vs Sergei Pavlovich (191cm · 257 lbs · 84" reach · Slavic 7-Expr Portrait)
// on the dedicated 16-bit Las Vegas T-Mobile Arena 30ft Octagon stage!

import { pixelAsset } from './asset-url.js?v=20261219_224021_gemini';
import { SKILLS } from './skill-library.js?v=20261219_224021_gemini';
import { createSkillPlayer, drawPoseShadows } from './skill-player.js?v=20261219_224021_gemini';
import { createSkillSound } from './skill-impact.js?v=20261219_224021_gemini';
import { loadWardrobe } from './wardrobe.js?v=20261219_224021_gemini';
import { idlePose } from './idle-pose.js?v=20261219_224021_gemini';
import { fighterRenderer } from './fighter-pixels.js?v=20261219_224021_gemini';
import { FIRST_SIGNATURE_FACE, PEREIRA, PAVLOVICH } from './signature-looks.js?v=20261219_224021_gemini';

function loadImage(relPath) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed: ' + relPath));
    img.src = pixelAsset(relPath);
  });
}

// Official authentic fighter looks bound directly to our newly packed Rows 5 & 6 of signature-heads.png!
export const UFC335_LOOKS = [
  {
    height: 193, weight: 110.2, muscle: 53.0,
    base: 4, // Kickboxing base (Alex Pereira)
    face: FIRST_SIGNATURE_FACE + PEREIRA - 1,
    hair: 0, shape: 2, gear: 0,
  },
  {
    height: 191, weight: 116.6, muscle: 59.0,
    base: 0, // Boxing / Heavyweight base (Sergei Pavlovich)
    face: FIRST_SIGNATURE_FACE + PAVLOVICH - 1,
    hair: 0, shape: 1, gear: 0,
  },
];

// Map each of the 7 Zerobi Forensic Chapters directly to a REAL pixel-fighting-impact certified Cornerwork skill!
export const STEP_SKILLS = [
  { skillId: 'idle',            lead: 0, titleKo: '스탠스 대치 (193cm 79" 페레이라 vs 191cm 84" 파블로비치)', impactHint: 24 },
  { skillId: 'double-jab',      lead: 1, titleKo: '파블로비치 84인치 더블 잽 (+12.7cm 선제 사거리)', impactHint: 32 },
  { skillId: 'typhoon-gazelle', lead: 1, titleKo: '파블로비치 핵주먹 가젤 오버핸드 폭격 (KD 1.89/15분)', impactHint: 62 },
  { skillId: 'calf-kick',       lead: 0, titleKo: '페레이라 무예고 카프킥 (볼코프전 레그킥 32발 청사진)', impactHint: 24 },
  { skillId: 'ground-pound',    lead: 1, titleKo: '파블로비치 로젠스트루이크식 테이크다운 → 헤비급 파운딩', impactHint: 74 },
  { skillId: 'midnight-bell',   lead: 1, titleKo: '만 39.4세 턱 리스크 · 헤비급 콤비네이션 정타 충격', impactHint: 75 },
  { skillId: 'check-hook',      lead: 0, titleKo: '페레이라 시그니처 피벗 레프트 훅 오브 둠 (5R 역전 트리거)', impactHint: 37 },
];

// Extra real Cornerwork skills users can click immediately to test both fighters!
export const EXTRA_SKILLS = [
  { id: 'calf-kick',       ko: '카프킥',          defaultLead: 0 },
  { id: 'check-hook',      ko: '피벗 레프트 훅',  defaultLead: 0 },
  { id: 'dutch-combo',     ko: '더치 콤보',       defaultLead: 0 },
  { id: 'wheel-kick',      ko: '360° 휠 킥',     defaultLead: 0 },
  { id: 'double-jab',      ko: '84" 더블 잽',     defaultLead: 1 },
  { id: 'one-two',         ko: '원투 크로스',     defaultLead: 1 },
  { id: 'short-hook',      ko: '파워 훅',         defaultLead: 0 },
  { id: 'uppercut',        ko: '어퍼컷',          defaultLead: 1 },
  { id: 'typhoon-gazelle', ko: '태풍 오버핸드',   defaultLead: 1 },
  { id: 'ground-pound',    ko: '태클+파운딩',     defaultLead: 1 },
  { id: 'tackle-defense',  ko: '스프롤 방어',     defaultLead: 1 },
  { id: 'phantom-cross',   ko: '일섬 크로스',     defaultLead: 0 },
  { id: 'chronos-liver',   ko: '리버 어센션',     defaultLead: 0 },
  { id: 'titan-powerbomb', ko: '헤비급 슬램',     defaultLead: 1 },
];

export async function createUFC335Engine() {
  const [data, wardrobe, bg] = await Promise.all([
    fetch(pixelAsset('art/rush-rig.json')).then(r => { if (!r.ok) throw Error('rush-rig.json ' + r.status); return r.json(); }),
    loadWardrobe(loadImage),
    loadImage('art/octagon_ufc335.png?v=1'),
  ]);

  // Lock wardrobe's default fighters to Alex Pereira (Slot 0 / Left) & Sergei Pavlovich (Slot 1 / Right)!
  wardrobe.choices[0] = { ...UFC335_LOOKS[0] };
  wardrobe.choices[1] = { ...UFC335_LOOKS[1] };

  const drawActor = fighterRenderer(data.drawings, wardrobe);
  const skills = createSkillPlayer(data, wardrobe, bg, drawActor);
  const sound = createSkillSound();

  // Crisp metallic Octagon Bell chime (round start & KO stoppage!)
  let bellCtx = null;
  function ringBell(count = 1) {
    try {
      const AudioCtor = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioCtor) return;
      if (!bellCtx) bellCtx = new AudioCtor();
      if (bellCtx.state === 'suspended') bellCtx.resume().catch(() => {});
      const now = bellCtx.currentTime;
      for (let i = 0; i < count; i++) {
        const t = now + i * 0.24;
        for (const [freq, amp] of [[880, 0.16], [1765, 0.08], [2640, 0.04]]) {
          const osc = bellCtx.createOscillator();
          const g = bellCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(amp, t + 0.006);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
          osc.connect(g); g.connect(bellCtx.destination);
          osc.start(t); osc.stop(t + 0.58);
        }
      }
    } catch { /* ignore headless audio restriction */ }
  }

  function unlockAudio() {
    sound.unlock();
    if (bellCtx && bellCtx.state === 'suspended') bellCtx.resume().catch(() => {});
  }

  function playBeatAudio(skillId, frameIdx) {
    const sk = SKILLS[skillId];
    if (!sk || !sk.beats) return;
    for (const beat of sk.beats) {
      if (beat.frame === frameIdx) sound.hit(sk, beat);
    }
  }

  // Offscreen 640x320 crisp stage buffer for idle faceoff rendering
  const idleBuf = document.createElement('canvas');
  idleBuf.width = 640; idleBuf.height = 320;
  const idleCtx = idleBuf.getContext('2d');

  function getSkillMeta(skillId) {
    if (skillId === 'idle') {
      return { id: 'idle', ko: '옥타곤 대치 스탠스', count: data.moves.idle.count || 72, hit: 24, tier: 0 };
    }
    const sk = SKILLS[skillId] || SKILLS['check-hook'];
    return {
      id: sk.id,
      ko: sk.ko,
      count: sk.count,
      hit: sk.hit ?? sk.beats?.[0]?.frame ?? Math.floor(sk.count * 0.45),
      beats: sk.beats || [],
      tier: sk.tier ?? 2,
    };
  }

  function renderToCanvas(outCanvas, skillId, rawFrame, opts = {}) {
    const { lead = 0, fx = true, outcome = 'yield', sketch = false } = opts;

    if (skillId === 'idle') {
      const f = Math.floor(rawFrame) % (data.moves.idle.count || 72);
      const p0 = idlePose(data, f, UFC335_LOOKS[0], 0);
      const p1 = idlePose(data, (f + 19) % (data.moves.idle.count || 72), UFC335_LOOKS[1], 1);
      // Center both fighters with clean athletic staring spacing on the 30ft Octagon spotlight!
      p0.expression = 'stare';
      p1.expression = 'stare';
      idleCtx.setTransform(2, 0, 0, 2, 0, 0);
      idleCtx.imageSmoothingEnabled = false;
      idleCtx.drawImage(bg, 0, 0, 320, 160);
      drawPoseShadows(idleCtx, [p0, p1], false);
      drawActor(idleCtx, 1, UFC335_LOOKS[1], p1, 'stare');
      drawActor(idleCtx, 0, UFC335_LOOKS[0], p0, 'stare');
      const dst = outCanvas.getContext('2d');
      dst.imageSmoothingEnabled = false;
      dst.clearRect(0, 0, outCanvas.width, outCanvas.height);
      dst.drawImage(idleBuf, 0, 0, 640, 320, 0, 0, outCanvas.width, outCanvas.height);
      return { response: 'idle', hit: false };
    }

    const sk = SKILLS[skillId] || SKILLS['check-hook'];
    const safeRaw = Number.isFinite(rawFrame) ? rawFrame : 0;
    const f = Math.max(0, Math.min(sk.count - 1, Math.floor(safeRaw)));
    const ring = outcome && outcome !== 'yield' ? { response: outcome } : undefined;
    return skills.render(outCanvas, sk, f, { fx, sketch, lead, ring });
  }

  return { getSkillMeta, renderToCanvas, SKILLS, unlockAudio, playBeatAudio, ringBell };
}
