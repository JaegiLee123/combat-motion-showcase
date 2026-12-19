// Hippopotamus (XXX Rank · 1,800 kg) Motion Showcase Player Controller
// Mirrors silverback.html sibling controls + live expression/rigging design tester + WebAudio synth SFX.

import { ready } from './hippo-art.js?v=20261219_224021_gemini';
import { SHEETS, EXPRESSIONS, GROUPS } from './hippo-motion.js?v=20261219_224021_gemini';
import { renderHippoFrame } from './hippo-stage.js?v=20261219_224021_gemini';
import { clamp, FPS } from './hippo-rig.js?v=20261219_224021_gemini';

const $ = (id) => document.getElementById(id);
const canvas = $('arena');
const ctx = canvas.getContext('2d', { alpha: false });

const params = new URLSearchParams(location.search);
const baseDmg = params.has('dmg') ? clamp(Number(params.get('dmg')) || 0, 0, 100) : 0;
const readDmg = (key) => params.has(key) ? clamp(Number(params.get(key)) || 0, 0, 100) : baseDmg;
const initFatigue = params.has('fatigue')
  ? clamp(Number(params.get('fatigue')) || 0, 0, 100)
  : (params.get('tired') === '1' ? 85 : 0);

const opts = {
  tired: initFatigue >= 45,
  fatigue: initFatigue,
  fx: true,
  bones: params.get('bones') === '1',
  flip: params.get('flip') === '1',
  stage: params.get('stage') || 'savanna',
  scaleRef: params.get('scale') || 'off',
  zoom: Number(params.get('zoom')) || 1,
  exprOverride: params.get('expr') || 'auto',
  headPitchDeg: Number(params.get('pitch')) || 0,
  archOffset: Number(params.get('arch')) || 0,
  bellyOffset: Number(params.get('belly')) || 0,
  wetness: params.has('wet') ? Number(params.get('wet')) : 0.58,
  damage: {
    head: readDmg('dmgHead'),
    neck: readDmg('dmgNeck'),
    torso: readDmg('dmgTorso'),
    frontLegs: readDmg('dmgFront'),
    hindLegs: readDmg('dmgHind'),
  },
  lap: 0,
};

let current = SHEETS.find((s) => s.id === params.get('move')) || SHEETS[0];
let playing = !params.has('frame');
let loop = true;
let step = clamp(Number(params.get('frame')) || 0, 0, current.n - 1);
let cursor = step;
let lastTime = 0;
let lastStep = -1;
let audioCtx = null;
let muted = true;
let activeGroup = '전체';
const RECOVERY_SEQ = ['stumble_fall', 'down_pant', 'heavy_rise'];
let seqIndex = -1;

const pad = (n) => String(n).padStart(2, '0');
const svg = (d) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`;

$('prev').innerHTML = svg('M5 4h2v16H5zm14 0L8 12l11 8z');
$('next').innerHTML = svg('M17 4h2v16h-2zM5 4l11 8-11 8z');
$('full').innerHTML = svg('M2 2h8v2H4v6H2zm12 0h8v8h-2V4h-6zM2 14h2v6h6v2H2zm18 0h2v8h-8v-2h6z');

// Synthesized low-frequency hippo thud / 1,800 PSI bite snap / grunt SFX (optional audio toggle)
function playHippoSfx(kind) {
  if (muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    if (kind === 'snort' || kind === 'sigh' || kind === 'skid' || kind === 'whoosh' || kind === 'splash') {
      const isSigh = kind === 'sigh';
      const isSkid = kind === 'skid';
      const isWhoosh = kind === 'whoosh';
      const isSplash = kind === 'splash';
      const dur = isSigh ? 1.15 : isSplash ? 0.65 : isSkid ? 0.55 : isWhoosh ? 0.24 : 0.34;
      const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(isSigh ? 320 : isSplash ? 1280 : isSkid ? 920 : isWhoosh ? 520 : 620, now);
      flt.frequency.exponentialRampToValueAtTime(isSigh ? 140 : isSplash ? 340 : isSkid ? 260 : isWhoosh ? 160 : 260, now + dur);
      flt.Q.value = isSigh ? 1.1 : isSplash ? 0.65 : isSkid ? 0.9 : 1.7;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isSplash ? 0.28 : isSigh ? 0.24 : isSkid ? 0.22 : 0.20, now + (isSigh ? 0.14 : 0.04));
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt); flt.connect(gain); gain.connect(audioCtx.destination);
      src.start(now); src.stop(now + dur + 0.02);
      return;
    }
    if (kind === 'chomp' || kind === 'clap') {
      osc.type = kind === 'clap' ? 'square' : 'sawtooth';
      osc.frequency.setValueAtTime(kind === 'clap' ? 210 : 140, now);
      osc.frequency.exponentialRampToValueAtTime(kind === 'clap' ? 48 : 34, now + 0.14);
      gain.gain.setValueAtTime(kind === 'clap' ? 0.26 : 0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.21);
    } else if (kind === 'stomp' || kind === 'fall' || kind === 'thud') {
      osc.type = 'sine';
      const dur = kind === 'fall' ? 0.34 : kind === 'stomp' ? 0.24 : 0.15;
      osc.frequency.setValueAtTime(kind === 'fall' ? 88 : kind === 'stomp' ? 95 : 105, now);
      osc.frequency.exponentialRampToValueAtTime(22, now + dur);
      gain.gain.setValueAtTime(kind === 'fall' ? 0.36 : kind === 'stomp' ? 0.30 : 0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + dur + 0.03);
    } else if (kind === 'yawn') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(82, now);
      osc.frequency.linearRampToValueAtTime(58, now + 0.45);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.5);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(75, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.12);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.15);
    }
  } catch { /* ignore autoplay restrictions */ }
}

const thumbCanvas = document.createElement('canvas');
thumbCanvas.width = 1440;
thumbCanvas.height = 810;
const thumbCtx = thumbCanvas.getContext('2d', { alpha: false });

function applyGroupFilter() {
  for (const b of $('groupTabs').children) {
    b.setAttribute('aria-pressed', String(b.dataset.group === activeGroup));
  }
  for (const el of $('list').children) {
    const show = activeGroup === '전체' || el.dataset.group === activeGroup;
    el.classList.toggle('is-hidden', !show);
  }
}

function buildGroupTabs() {
  const bar = $('groupTabs');
  bar.replaceChildren();
  for (const g of GROUPS) {
    const count = g === '전체' ? SHEETS.length : SHEETS.filter((s) => s.group === g).length;
    const b = document.createElement('button');
    b.dataset.group = g;
    b.setAttribute('aria-pressed', String(activeGroup === g));
    b.innerHTML = `${g}<small>${count}</small>`;
    b.onclick = () => {
      activeGroup = g;
      applyGroupFilter();
    };
    bar.append(b);
  }
}

function buildMotionList() {
  const box = $('list');
  const quick = $('quick');
  box.replaceChildren();
  quick.replaceChildren();
  for (let i = 0; i < SHEETS.length; i++) {
    const s = SHEETS[i];
    const b = document.createElement('button');
    b.className = 'mov';
    b.dataset.id = s.id;
    b.dataset.group = s.group;
    b.innerHTML = `<canvas width="208" height="117" aria-hidden="true"></canvas><i>${pad(i + 1)}</i><span><strong>${s.name}</strong><small>${s.group} · ${(s.n / FPS).toFixed(1)}초</small></span>`;
    b.onclick = () => { seqIndex = -1; selectMotion(s, 0, true); };
    box.append(b);

    // Render crisp thumbnail frame at key highlight beat
    renderHippoFrame(thumbCtx, s, s.keys[2], { ...opts, zoom: 1, bones: false, scaleRef: 'off', exprOverride: 'auto' });
    const tc = b.firstChild.getContext('2d');
    tc.imageSmoothingEnabled = false;
    tc.drawImage(thumbCanvas, 0, 0, 208, 117);

    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${pad(i + 1)} ${s.name}`;
    quick.append(opt);
  }
  applyGroupFilter();
}

function buildExprBar() {
  const bar = $('exprBar');
  bar.replaceChildren();
  const items = [{ id: 'auto', short: '자동(동작연동)' }, ...EXPRESSIONS];
  for (const ex of items) {
    const b = document.createElement('button');
    b.dataset.expr = ex.id;
    b.textContent = ex.short;
    b.setAttribute('aria-pressed', String(opts.exprOverride === ex.id));
    b.onclick = () => {
      opts.exprOverride = ex.id;
      syncUI();
      renderNow(true);
    };
    bar.append(b);
  }
}

function syncUI() {
  $('play').innerHTML = svg(playing ? 'M5 4h5v16H5zm9 0h5v16h-5z' : 'M5 3l16 9L5 21z');
  $('play').ariaLabel = playing ? '일시정지' : '재생';
  $('loop').setAttribute('aria-pressed', String(loop));
  $('audio').setAttribute('aria-pressed', String(!muted));
  $('tired').setAttribute('aria-pressed', String(opts.fatigue >= 45));
  $('method').textContent = opts.fatigue > 0 ? `지침 ${opts.fatigue}% · 1,800kg` : '2D 도트 헤드 · 코드 리깅';
  $('bones').setAttribute('aria-pressed', String(opts.bones));
  $('fx').setAttribute('aria-pressed', String(opts.fx));
  $('flip').setAttribute('aria-pressed', String(opts.flip));
  $('seqBtn').setAttribute('aria-pressed', String(seqIndex >= 0));
  $('stage').value = opts.stage;
  $('scaleRef').value = opts.scaleRef;
  $('zoom').value = String(opts.zoom);
  $('hint').hidden = !opts.bones;

  for (const b of $('exprBar').children) {
    b.setAttribute('aria-pressed', String(b.dataset.expr === opts.exprOverride));
  }

  $('fatigueSlider').value = String(opts.fatigue);
  $('fatigueVal').textContent = `${opts.fatigue}%`;
  $('fatigueVal').className = opts.fatigue === 0 ? 'dmg-zero' : opts.fatigue >= 65 ? 'dmg-hi' : '';
  $('pitchVal').textContent = `${opts.headPitchDeg > 0 ? '+' : ''}${opts.headPitchDeg}°`;
  $('archVal').textContent = opts.archOffset.toFixed(2);
  $('bellyVal').textContent = `${opts.bellyOffset > 0 ? '+' : ''}${opts.bellyOffset.toFixed(1)}`;
  $('wetVal').textContent = `${Math.round(opts.wetness * 100)}%`;

  $('pitchSlider').value = String(opts.headPitchDeg);
  $('archSlider').value = String(opts.archOffset);
  $('bellySlider').value = String(opts.bellyOffset);
  $('wetSlider').value = String(opts.wetness);

  // Sync per-zone 0..100% damage controls & readouts
  const d = opts.damage;
  const avg = Math.round((d.head + d.neck + d.torso + d.frontLegs + d.hindLegs) / 5);
  const paintDmgVal = (el, val) => {
    el.textContent = `${val}%`;
    el.className = val === 0 ? 'dmg-zero' : val >= 55 ? 'dmg-hi' : '';
  };
  $('dmgAvg').textContent = `평균 ${avg}%`;
  $('dmgAllSlider').value = String(avg);
  paintDmgVal($('dmgAllVal'), avg);

  const zoneMap = [
    ['head', 'dmgHeadSlider', 'dmgHeadVal'],
    ['neck', 'dmgNeckSlider', 'dmgNeckVal'],
    ['torso', 'dmgTorsoSlider', 'dmgTorsoVal'],
    ['frontLegs', 'dmgFrontSlider', 'dmgFrontVal'],
    ['hindLegs', 'dmgHindSlider', 'dmgHindVal'],
  ];
  for (const [k, sId, vId] of zoneMap) {
    $(sId).value = String(d[k]);
    paintDmgVal($(vId), d[k]);
  }
  const allEqual = d.head === d.neck && d.neck === d.torso && d.torso === d.frontLegs && d.frontLegs === d.hindLegs;
  for (const b of $('dmgPresets').querySelectorAll('button[data-dmg]')) {
    b.setAttribute('aria-pressed', String(allEqual && Number(b.dataset.dmg) === d.head));
  }
}

function selectMotion(s, f = 0, go = playing) {
  current = s;
  step = clamp(Math.floor(f), 0, s.n - 1);
  cursor = step;
  opts.lap = 0;
  lastStep = -1;
  playing = go;
  const idx = SHEETS.indexOf(s);
  $('title').textContent = `${pad(idx + 1)}　${s.name}`;
  $('method').textContent = opts.tired ? '지침 · 1,800kg' : '2D 도트 헤드 · 코드 리깅';
  $('count').textContent = `${pad(idx + 1)} / ${SHEETS.length}`;
  $('shortCount').textContent = `${pad(idx + 1)}/${SHEETS.length}`;
  $('quick').value = s.id;
  $('explain').textContent = s.line;
  $('role').textContent = s.use;
  $('note').textContent = s.detail;
  $('slide').max = String(s.n - 1);

  const ticks = $('ticks');
  ticks.replaceChildren();
  s.keys.forEach((k, i) => {
    const b = document.createElement('button');
    b.innerHTML = `<b>F${String(k).padStart(3, '0')}</b>${s.notes[i]}`;
    b.onclick = () => {
      cursor = k;
      step = k;
      playing = false;
      syncUI();
      renderNow(true);
    };
    ticks.append(b);
  });

  for (const el of $('list').children) {
    const isCur = el.dataset.id === s.id;
    el.setAttribute('aria-current', String(isCur));
    if (isCur && !el.classList.contains('is-hidden')) {
      el.scrollIntoView?.({ block: 'nearest' });
    }
  }
  syncUI();
  renderNow(true);
}

function renderNow(force = false) {
  step = clamp(Math.floor(cursor), 0, current.n - 1);
  if (!force && step === lastStep) return;

  // Trigger optional SFX cues on key beats
  if (playing && step !== lastStep) {
    if (current.sfx) {
      for (const cue of current.sfx) {
        if (cue.f === step) playHippoSfx(cue.kind);
      }
    } else {
      if (current.id === 'bite' && step === 63) playHippoSfx('chomp');
      if (current.id === 'yawn' && step === 58) playHippoSfx('yawn');
      if (current.id === 'idle' && step === 98) playHippoSfx('snort');
      if (current.id === 'idle' && opts.fatigue >= 45 && step === 142) playHippoSfx('sigh');
      if (current.id === 'sigh' && step === 54) playHippoSfx('sigh');
      if ((current.id === 'walk' && (step === 0 || step === 60)) ||
          (current.id === 'charge' && (step % 24 === 0))) playHippoSfx('step');
    }
  }

  lastStep = step;
  const rig = renderHippoFrame(ctx, current, step, opts);
  $('clock').textContent = `F${String(step).padStart(3, '0')} / ${current.n - 1}`;
  $('slide').value = String(step);
  $('slide').style.setProperty('--pc', `${(100 * step) / (current.n - 1)}%`);

  // Live telemetry readout when bone inspector is open
  if (opts.bones) {
    const maxLenErr = Math.max(...rig.legs.map((l) => l.lenErr)).toFixed(2);
    const plantedCount = rig.legs.filter((l) => l.planted).length;
    $('hint').textContent = `초록·지면　노랑·가까운다리　하늘·먼다리　민트·양쪽콧구멍　분홍·입한숨　|　뼈 오차 ${maxLenErr}px · 접지 ${plantedCount}/4발 · 지침 ${Math.round(rig.fatigue * 100)}%`;
  }

  const ticks = $('ticks').children;
  for (let i = 0; i < ticks.length; i++) {
    const start = current.keys[i];
    const end = current.keys[i + 1] ?? current.n;
    ticks[i].setAttribute('aria-current', String(step >= start && step < end));
  }
}

function tick(now) {
  if (!lastTime) lastTime = now;
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (playing) {
    const rate = Number($('rate').value) || 1;
    cursor += dt * FPS * rate;
    if (cursor >= current.n) {
      if (seqIndex >= 0) {
        seqIndex = (seqIndex + 1) % RECOVERY_SEQ.length;
        const nextSheet = SHEETS.find((x) => x.id === RECOVERY_SEQ[seqIndex]);
        if (nextSheet) {
          selectMotion(nextSheet, 0, true);
          return requestAnimationFrame(tick);
        }
      }
      if (loop) {
        cursor %= current.n;
        opts.lap = (opts.lap || 0) + 1;
      } else {
        cursor = current.n - 1;
        playing = false;
        syncUI();
      }
    }
    renderNow(false);
  }
  requestAnimationFrame(tick);
}

// Wire controls
$('play').onclick = () => { playing = !playing; syncUI(); };
$('prev').onclick = () => { playing = false; cursor = (step - 1 + current.n) % current.n; syncUI(); renderNow(true); };
$('next').onclick = () => { playing = false; cursor = (step + 1) % current.n; syncUI(); renderNow(true); };
$('slide').oninput = (e) => { playing = false; cursor = Number(e.target.value); syncUI(); renderNow(true); };
$('loop').onclick = () => { loop = !loop; syncUI(); };
$('audio').onclick = () => { muted = !muted; syncUI(); if (!muted) playHippoSfx('step'); };
$('tired').onclick = () => {
  opts.fatigue = opts.fatigue >= 45 ? 0 : 85;
  opts.tired = opts.fatigue >= 45;
  syncUI();
  renderNow(true);
};
$('fatigueSlider').oninput = (e) => {
  opts.fatigue = clamp(Number(e.target.value), 0, 100);
  opts.tired = opts.fatigue >= 45;
  syncUI();
  renderNow(true);
};
$('sighBtn').onclick = () => {
  seqIndex = -1;
  if (opts.fatigue < 65) { opts.fatigue = 85; opts.tired = true; }
  const s = SHEETS.find((x) => x.id === 'sigh') || SHEETS[0];
  selectMotion(s, 0, true);
};
$('seqBtn').onclick = () => {
  if (seqIndex >= 0) {
    seqIndex = -1;
    syncUI();
    return;
  }
  seqIndex = 0;
  const s = SHEETS.find((x) => x.id === RECOVERY_SEQ[0]);
  if (s) selectMotion(s, 0, true);
};
$('bones').onclick = () => { opts.bones = !opts.bones; syncUI(); renderNow(true); };
$('fx').onclick = () => { opts.fx = !opts.fx; syncUI(); renderNow(true); };
$('flip').onclick = () => { opts.flip = !opts.flip; syncUI(); renderNow(true); };
$('stage').onchange = (e) => { opts.stage = e.target.value; syncUI(); renderNow(true); };
$('scaleRef').onchange = (e) => { opts.scaleRef = e.target.value; syncUI(); renderNow(true); };
$('zoom').onchange = (e) => { opts.zoom = Number(e.target.value); syncUI(); renderNow(true); };
$('quick').onchange = (e) => {
  seqIndex = -1;
  const s = SHEETS.find((x) => x.id === e.target.value);
  if (s) selectMotion(s, 0, true);
};
$('arena').onclick = () => { playing = !playing; syncUI(); };
$('full').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else $('player').requestFullscreen?.();
};

// Live code-controlled rigging sliders
$('pitchSlider').oninput = (e) => { opts.headPitchDeg = Number(e.target.value); syncUI(); renderNow(true); };
$('archSlider').oninput = (e) => { opts.archOffset = Number(e.target.value); syncUI(); renderNow(true); };
$('bellySlider').oninput = (e) => { opts.bellyOffset = Number(e.target.value); syncUI(); renderNow(true); };
$('wetSlider').oninput = (e) => { opts.wetness = Number(e.target.value); syncUI(); renderNow(true); };

// Per-zone 0..100% battle damage sliders & presets
const setAllDamage = (val) => {
  const v = clamp(Math.round(val), 0, 100);
  opts.damage.head = v;
  opts.damage.neck = v;
  opts.damage.torso = v;
  opts.damage.frontLegs = v;
  opts.damage.hindLegs = v;
  syncUI();
  renderNow(true);
};
$('dmgAllSlider').oninput = (e) => setAllDamage(Number(e.target.value));
$('dmgHeadSlider').oninput  = (e) => { opts.damage.head      = Number(e.target.value); syncUI(); renderNow(true); };
$('dmgNeckSlider').oninput  = (e) => { opts.damage.neck      = Number(e.target.value); syncUI(); renderNow(true); };
$('dmgTorsoSlider').oninput = (e) => { opts.damage.torso     = Number(e.target.value); syncUI(); renderNow(true); };
$('dmgFrontSlider').oninput = (e) => { opts.damage.frontLegs = Number(e.target.value); syncUI(); renderNow(true); };
$('dmgHindSlider').oninput  = (e) => { opts.damage.hindLegs  = Number(e.target.value); syncUI(); renderNow(true); };
for (const b of $('dmgPresets').querySelectorAll('button[data-dmg]')) {
  b.onclick = () => setAllDamage(Number(b.dataset.dmg));
}
$('dmgRand').onclick = () => {
  const r = () => Math.round((15 + Math.random() * 85) / 5) * 5;
  opts.damage.head = r();
  opts.damage.neck = r();
  opts.damage.torso = r();
  opts.damage.frontLegs = r();
  opts.damage.hindLegs = r();
  syncUI();
  renderNow(true);
};

$('resetRig').onclick = () => {
  opts.exprOverride = 'auto';
  opts.fatigue = 0;
  opts.tired = false;
  opts.headPitchDeg = 0;
  opts.archOffset = 0;
  opts.bellyOffset = 0;
  opts.wetness = 0.58;
  opts.zoom = 1;
  setAllDamage(0);
};

// Keyboard shortcuts
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') { e.preventDefault(); playing = !playing; syncUI(); }
  else if (e.code === 'ArrowLeft') { e.preventDefault(); playing = false; cursor = (step - 1 + current.n) % current.n; syncUI(); renderNow(true); }
  else if (e.code === 'ArrowRight') { e.preventDefault(); playing = false; cursor = (step + 1) % current.n; syncUI(); renderNow(true); }
});

// Boot once 2D realistic pixel head sprite sheet finishes decoding
ready.then(() => {
  $('loader').hidden = true;
  buildExprBar();
  buildGroupTabs();
  buildMotionList();
  selectMotion(current, step, playing);
  requestAnimationFrame(tick);
});
