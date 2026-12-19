// Siberian (Amur) Tiger (X+ Rank · 270 kg · 3.3m Body+Tail) Interactive Showcase Player & Feline WebAudio SFX

import { FPS, clamp } from './tiger-rig.js?v=20261219_224021_gemini';
import { ready } from './tiger-art.js?v=20261219_224021_gemini';
import { SHEETS, EXPRESSIONS } from './tiger-motion.js?v=20261219_224021_gemini';
import { renderTigerFrame } from './tiger-stage.js?v=20261219_224021_gemini';

const $ = (id) => document.getElementById(id);
const canvas = $('arena');
const ctx = canvas.getContext('2d');

const ICONS = {
  play:  '<svg width="14" height="14" viewBox="0 0 14 14"><path fill="currentColor" d="M3 2l9 5-9 5z"/></svg>',
  pause: '<svg width="14" height="14" viewBox="0 0 14 14"><path fill="currentColor" d="M3 2h3v10H3zm5 0h3v10H8z"/></svg>',
  prev:  '<svg width="14" height="14" viewBox="0 0 14 14"><path fill="currentColor" d="M2 2h2v10H2zm9 0L5 7l6 5z"/></svg>',
  next:  '<svg width="14" height="14" viewBox="0 0 14 14"><path fill="currentColor" d="M10 2h2v10h-2zM3 2l6 5-6 5z"/></svg>',
  full:  '<svg width="14" height="14" viewBox="0 0 14 14"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M2 5V2h3M9 2h3v3M12 9v3H9M5 12H2V9"/></svg>',
};

// Procedural WebAudio SFX tuned for 270kg Siberian Tiger (infrasound resonant feline roar + whip razor slash!)
let audioCtx = null;
function playSFX(kind) {
  if (!state.audio) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    if (kind === 'roar') {
      // Resonant Amur tiger roar: infrasonic sub-bass rumble + gritty feline mid-rasp!
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const flt = audioCtx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(142, now);
      osc.frequency.exponentialRampToValueAtTime(86, now + 0.30);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.88);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(64, now);
      osc2.frequency.exponentialRampToValueAtTime(38, now + 0.88);
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(480, now);
      flt.frequency.exponentialRampToValueAtTime(240, now + 0.85);
      flt.Q.value = 1.6;
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
      osc.connect(flt); osc2.connect(flt); flt.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc2.start(now); osc.stop(now + 0.95); osc2.stop(now + 0.95);
    } else if (kind === 'slash') {
      // Razor-sharp whip claw slash through sub-zero air!
      const len = audioCtx.sampleRate * 0.18;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2100, now);
      flt.frequency.exponentialRampToValueAtTime(480, now + 0.16);
      flt.Q.value = 1.1;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      src.connect(flt).connect(g).connect(audioCtx.destination);
      src.start(now);
    } else if (kind === 'chomp') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
      gain.gain.setValueAtTime(0.30, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.15);
    } else if (kind === 'stomp' || kind === 'step') {
      const heavy = kind === 'stomp';
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(heavy ? 92 : 76, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + (heavy ? 0.19 : 0.10));
      gain.gain.setValueAtTime(heavy ? 0.28 : 0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.21 : 0.12));
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now); osc.stop(now + (heavy ? 0.22 : 0.13));
    } else if (kind === 'snort' || kind === 'sigh') {
      const dur = kind === 'sigh' ? 0.65 : 0.24;
      const len = audioCtx.sampleRate * dur;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(kind === 'sigh' ? 360 : 600, now);
      flt.Q.value = 1.7;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(kind === 'sigh' ? 0.16 : 0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt).connect(g).connect(audioCtx.destination);
      src.start(now);
    } else if (kind === 'splash') {
      const len = audioCtx.sampleRate * 0.42;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.45);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(980, now);
      flt.frequency.exponentialRampToValueAtTime(280, now + 0.38);
      flt.Q.value = 0.8;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
      src.connect(flt).connect(g).connect(audioCtx.destination);
      src.start(now);
    } else if (kind === 'pop') {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.055);
      g.gain.setValueAtTime(0.30, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(g).connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.07);
    } else if (kind === 'skid' || kind === 'whoosh') {
      const dur = kind === 'skid' ? 0.28 : 0.22;
      const len = audioCtx.sampleRate * dur;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(kind === 'skid' ? 660 : 940, now);
      flt.frequency.exponentialRampToValueAtTime(kind === 'skid' ? 240 : 320, now + dur);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.20, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt).connect(g).connect(audioCtx.destination);
      src.start(now);
    }
  } catch (_) {}
}

const FALL_SEQ = ['stumble_fall', 'down_pant', 'fierce_rise'];
const GROUPS = ['전체', '표현', '이동', '수변', '공격', '반응', '쓰러짐'];

const state = {
  idx: 0,
  f: 0,
  lap: 0,
  filterGroup: '전체',
  seqQueue: null,
  playing: true,
  loop: true,
  rate: 1,
  audio: false,
  tired: false,
  fatigue: 0,
  crouch: 0,
  clawsOut: 0,
  rear: 0,
  expr: 'auto',
  stage: 'taiga',
  zoom: 1,
  scaleRef: 'off',
  bones: false,
  fx: true,
  flip: false,
  headPitchDeg: 0,
  archOffset: 0,
  wetness: 0.25,
  damage: { head: 0, neck: 0, torso: 0, frontLegs: 0, hindLegs: 0, seed: 1 },
};

const pad3 = (n) => String(Math.floor(n)).padStart(3, '0');
const sheet = () => SHEETS[state.idx];

function renderNow() {
  const s = sheet();
  const fInt = clamp(Math.floor(state.f), 0, s.n - 1);
  renderTigerFrame(ctx, s, fInt, state);
  $('clock').textContent = `F${pad3(fInt)} / ${pad3(s.n - 1)}`;
  const slide = $('slide');
  slide.max = String(s.n - 1);
  slide.value = String(fInt);
  slide.style.setProperty('--pc', `${(fInt / Math.max(1, s.n - 1)) * 100}%`);
  const ticks = $('ticks').children;
  for (let i = 0; i < ticks.length; i++) {
    const kf = s.keys[i];
    const nextKf = i + 1 < s.keys.length ? s.keys[i + 1] : s.n;
    ticks[i].setAttribute('aria-current', fInt >= kf && fInt < nextKf ? 'true' : 'false');
  }
}

function selectSheet(index, keepSeq = false) {
  if (!keepSeq) {
    state.seqQueue = null;
    const sb = $('fallSeqBtn');
    if (sb) sb.setAttribute('aria-pressed', 'false');
  }
  state.idx = clamp(index, 0, SHEETS.length - 1);
  state.f = 0;
  state.lap = 0;
  const s = sheet();
  $('title').textContent = `${String(state.idx + 1).padStart(2, '0')}　${s.name}`;
  $('explain').textContent = s.line;
  $('role').textContent = s.use;
  $('note').textContent = s.detail;
  $('count').textContent = `${String(state.idx + 1).padStart(2, '0')} / ${String(SHEETS.length).padStart(2, '0')}`;
  $('shortCount').textContent = `${String(state.idx + 1).padStart(2, '0')}/${String(SHEETS.length).padStart(2, '0')}`;
  $('quick').value = s.id;

  const list = $('list').children;
  for (let i = 0; i < list.length; i++) {
    list[i].setAttribute('aria-current', i === state.idx ? 'true' : 'false');
  }

  const tickBox = $('ticks');
  tickBox.innerHTML = '';
  s.keys.forEach((kf, i) => {
    const btn = document.createElement('button');
    btn.innerHTML = `<b>F${pad3(kf)}</b>${s.notes[i] || ''}`;
    btn.addEventListener('click', () => {
      state.f = kf;
      state.playing = false;
      $('play').innerHTML = ICONS.play;
      renderNow();
    });
    tickBox.appendChild(btn);
  });

  renderNow();
}

function applyGroupFilter(grp) {
  state.filterGroup = grp;
  const bar = $('groupFilter');
  if (bar) {
    Array.from(bar.children).forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.group === grp ? 'true' : 'false');
    });
  }
  const items = $('list').children;
  let visibleCount = 0;
  for (let i = 0; i < items.length; i++) {
    const show = grp === '전체' || SHEETS[i].group === grp;
    items[i].hidden = !show;
    if (show) visibleCount++;
  }
  $('count').textContent = grp === '전체'
    ? `${String(state.idx + 1).padStart(2, '0')} / ${String(SHEETS.length).padStart(2, '0')}`
    : `${grp} ${visibleCount}종`;
}

function buildGroupFilters() {
  const bar = $('groupFilter');
  if (!bar) return;
  bar.innerHTML = '';
  for (const grp of GROUPS) {
    const cnt = grp === '전체' ? SHEETS.length : SHEETS.filter((s) => s.group === grp).length;
    const btn = document.createElement('button');
    btn.dataset.group = grp;
    btn.textContent = `${grp} ${cnt}`;
    btn.setAttribute('aria-pressed', state.filterGroup === grp ? 'true' : 'false');
    btn.addEventListener('click', () => applyGroupFilter(grp));
    bar.appendChild(btn);
  }
}

function buildThumbnails() {
  const list = $('list');
  const quick = $('quick');
  list.innerHTML = '';
  quick.innerHTML = '';

  SHEETS.forEach((s, i) => {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${String(i + 1).padStart(2, '0')} ${s.name}`;
    quick.appendChild(opt);

    const btn = document.createElement('button');
    btn.className = 'mov';
    btn.dataset.id = s.id;
    btn.innerHTML = `<canvas width="320" height="180"></canvas><div><strong>${s.name}</strong><small>${s.group} · ${(s.n / FPS).toFixed(1)}초</small></div><i>${String(i + 1).padStart(2, '0')}</i>`;
    const tc = btn.querySelector('canvas').getContext('2d');
    const previewF = s.hit ?? s.keys[Math.min(2, s.keys.length - 1)] ?? 0;
    renderTigerFrame(tc, s, previewF, { stage: 'taiga', fx: true, fatigue: 0 });
    btn.addEventListener('click', () => selectSheet(i));
    list.appendChild(btn);
  });
}

function buildExprBar() {
  const bar = $('exprBar');
  bar.innerHTML = '';
  EXPRESSIONS.forEach((e) => {
    const btn = document.createElement('button');
    btn.textContent = e.label;
    btn.setAttribute('aria-pressed', state.expr === e.id ? 'true' : 'false');
    btn.addEventListener('click', () => {
      state.expr = e.id;
      Array.from(bar.children).forEach((b, j) => {
        b.setAttribute('aria-pressed', EXPRESSIONS[j].id === state.expr ? 'true' : 'false');
      });
      renderNow();
    });
    bar.appendChild(btn);
  });
}

function syncFatigueUI() {
  const pct = Math.round(state.fatigue * 100);
  $('fatigueSlider').value = String(pct);
  $('fatigueVal').textContent = `${pct}%`;
  const btn = $('tired');
  btn.setAttribute('aria-pressed', String(pct >= 45));
  btn.dataset.pct = `${pct}%`;
  const ftBar = $('fatiguePresets');
  if (ftBar) {
    ftBar.querySelectorAll('button[data-fat]').forEach((b) => {
      b.setAttribute('aria-pressed', String(Number(b.dataset.fat) === pct));
    });
  }
}

function syncDamageUI() {
  const d = state.damage;
  const zones = [
    ['head', 'dmgHeadSlider', 'dmgHeadVal'],
    ['neck', 'dmgNeckSlider', 'dmgNeckVal'],
    ['torso', 'dmgTorsoSlider', 'dmgTorsoVal'],
    ['frontLegs', 'dmgFrontSlider', 'dmgFrontVal'],
    ['hindLegs', 'dmgHindSlider', 'dmgHindVal'],
  ];
  let sum = 0;
  for (const [k, sid, vid] of zones) {
    const v = Math.round(d[k]);
    sum += v;
    $(sid).value = String(v);
    const out = $(vid);
    out.textContent = `${v}%`;
    out.className = v === 0 ? 'dmg-zero' : (v >= 65 ? 'dmg-hi' : '');
  }
  const avg = Math.round(sum / 5);
  $('dmgAllSlider').value = String(avg);
  $('dmgAllVal').textContent = `${avg}%`;
  $('dmgAllVal').className = avg === 0 ? 'dmg-zero' : (avg >= 65 ? 'dmg-hi' : '');
  $('dmgAvg').textContent = `평균 ${avg}%`;
}

function bindControls() {
  $('play').innerHTML = ICONS.pause;
  $('prev').innerHTML = ICONS.prev;
  $('next').innerHTML = ICONS.next;
  $('full').innerHTML = ICONS.full;

  const togglePlay = () => {
    state.playing = !state.playing;
    $('play').innerHTML = state.playing ? ICONS.pause : ICONS.play;
  };
  $('play').addEventListener('click', togglePlay);
  canvas.addEventListener('click', togglePlay);

  $('prev').addEventListener('click', () => {
    state.playing = false; $('play').innerHTML = ICONS.play;
    state.f = (Math.floor(state.f) - 1 + sheet().n) % sheet().n;
    renderNow();
  });
  $('next').addEventListener('click', () => {
    state.playing = false; $('play').innerHTML = ICONS.play;
    state.f = (Math.floor(state.f) + 1) % sheet().n;
    renderNow();
  });
  $('slide').addEventListener('input', (e) => {
    state.playing = false; $('play').innerHTML = ICONS.play;
    state.f = Number(e.target.value);
    renderNow();
  });
  $('rate').addEventListener('change', (e) => { state.rate = Number(e.target.value); });
  $('loop').addEventListener('click', (e) => {
    state.loop = !state.loop;
    e.currentTarget.setAttribute('aria-pressed', String(state.loop));
  });
  $('audio').addEventListener('click', (e) => {
    state.audio = !state.audio;
    e.currentTarget.setAttribute('aria-pressed', String(state.audio));
  });
  $('full').addEventListener('click', () => {
    const el = $('player');
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  });
  $('quick').addEventListener('change', (e) => {
    const i = SHEETS.findIndex((s) => s.id === e.target.value);
    if (i >= 0) selectSheet(i);
  });

  $('tired').addEventListener('click', () => {
    state.tired = state.fatigue < 0.45;
    state.fatigue = state.tired ? 0.80 : 0;
    syncFatigueUI();
    renderNow();
  });
  const ftBar = $('fatiguePresets');
  if (ftBar) {
    ftBar.querySelectorAll('button[data-fat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.fatigue = Number(btn.dataset.fat) / 100;
        state.tired = state.fatigue >= 0.45;
        syncFatigueUI();
        renderNow();
      });
    });
  }

  $('stage').addEventListener('change', (e) => { state.stage = e.target.value; renderNow(); });
  $('zoom').addEventListener('change', (e) => { state.zoom = Number(e.target.value); renderNow(); });
  $('scaleRef').addEventListener('change', (e) => { state.scaleRef = e.target.value; renderNow(); });
  $('bones').addEventListener('click', (e) => { state.bones = !state.bones; e.currentTarget.setAttribute('aria-pressed', String(state.bones)); renderNow(); });
  $('fx').addEventListener('click', (e) => { state.fx = !state.fx; e.currentTarget.setAttribute('aria-pressed', String(state.fx)); renderNow(); });
  $('flip').addEventListener('click', (e) => { state.flip = !state.flip; e.currentTarget.setAttribute('aria-pressed', String(state.flip)); renderNow(); });

  const jumpTo = (id) => {
    const i = SHEETS.findIndex((s) => s.id === id);
    if (i >= 0) { state.playing = true; $('play').innerHTML = ICONS.pause; selectSheet(i); }
  };
  $('crouchBtn').addEventListener('click', () => jumpTo('ambush_crouch'));
  $('pounceBtn').addEventListener('click', () => jumpTo('aerial_pounce'));
  $('slashBtn').addEventListener('click', () => jumpTo('twin_paw_slash'));
  $('sighBtn').addEventListener('click', () => jumpTo('deep_sigh'));
  const snapBtn = $('snapTurnBtn');
  if (snapBtn) snapBtn.addEventListener('click', () => jumpTo('snap_turn'));
  const fallBtn = $('fallSeqBtn');
  if (fallBtn) {
    fallBtn.addEventListener('click', () => {
      state.seqQueue = FALL_SEQ.slice();
      fallBtn.setAttribute('aria-pressed', 'true');
      const firstIdx = SHEETS.findIndex((s) => s.id === state.seqQueue[0]);
      if (firstIdx >= 0) {
        state.playing = true;
        $('play').innerHTML = ICONS.pause;
        selectSheet(firstIdx, true);
      }
    });
  }

  // Live Feline Rig Sliders
  $('crouchSlider').addEventListener('input', (e) => {
    state.crouch = Number(e.target.value) / 100;
    $('crouchVal').textContent = `${e.target.value}%`;
    renderNow();
  });
  $('clawsSlider').addEventListener('input', (e) => {
    state.clawsOut = Number(e.target.value) / 100;
    $('clawsVal').textContent = `${e.target.value}%`;
    renderNow();
  });
  $('rearSlider').addEventListener('input', (e) => {
    state.rear = Number(e.target.value) / 100;
    $('rearVal').textContent = `${e.target.value}%`;
    renderNow();
  });
  $('fatigueSlider').addEventListener('input', (e) => {
    state.fatigue = Number(e.target.value) / 100;
    state.tired = state.fatigue >= 0.45;
    syncFatigueUI();
    renderNow();
  });
  $('pitchSlider').addEventListener('input', (e) => {
    state.headPitchDeg = Number(e.target.value);
    $('pitchVal').textContent = `${e.target.value}°`;
    renderNow();
  });
  $('archSlider').addEventListener('input', (e) => {
    state.archOffset = Number(e.target.value);
    $('archVal').textContent = Number(e.target.value).toFixed(2);
    renderNow();
  });

  $('resetRig').addEventListener('click', () => {
    state.crouch = 0; state.clawsOut = 0; state.rear = 0;
    state.fatigue = 0; state.tired = false;
    state.headPitchDeg = 0; state.archOffset = 0;
    state.expr = 'auto'; state.zoom = 1; state.scaleRef = 'off'; state.bones = false; state.flip = false;
    state.damage = { head: 0, neck: 0, torso: 0, frontLegs: 0, hindLegs: 0, seed: 1 };
    $('crouchSlider').value = '0'; $('crouchVal').textContent = '0%';
    $('clawsSlider').value = '0'; $('clawsVal').textContent = '0%';
    $('rearSlider').value = '0'; $('rearVal').textContent = '0%';
    $('pitchSlider').value = '0'; $('pitchVal').textContent = '0°';
    $('archSlider').value = '0'; $('archVal').textContent = '0.00';
    $('zoom').value = '1'; $('scaleRef').value = 'off';
    $('bones').setAttribute('aria-pressed', 'false'); $('flip').setAttribute('aria-pressed', 'false');
    buildExprBar();
    syncFatigueUI();
    syncDamageUI();
    renderNow();
  });

  // 5-Zone Battle Damage Controls
  $('dmgAllSlider').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    state.damage = { head: v, neck: v, torso: v, frontLegs: v, hindLegs: v, seed: state.damage.seed };
    syncDamageUI(); renderNow();
  });
  const zoneMap = [
    ['dmgHeadSlider', 'head'], ['dmgNeckSlider', 'neck'], ['dmgTorsoSlider', 'torso'],
    ['dmgFrontSlider', 'frontLegs'], ['dmgHindSlider', 'hindLegs'],
  ];
  for (const [id, key] of zoneMap) {
    $(id).addEventListener('input', (e) => {
      state.damage[key] = Number(e.target.value);
      syncDamageUI(); renderNow();
    });
  }
  $('dmgPresets').querySelectorAll('button[data-dmg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = Number(btn.dataset.dmg);
      state.damage = { head: v, neck: v, torso: v, frontLegs: v, hindLegs: v, seed: state.damage.seed };
      syncDamageUI(); renderNow();
    });
  });
  $('dmgRand').addEventListener('click', () => {
    const r = () => Math.floor(Math.random() * 101);
    state.damage = { head: r(), neck: r(), torso: r(), frontLegs: r(), hindLegs: r(), seed: Math.floor(Math.random() * 9999) + 1 };
    syncDamageUI(); renderNow();
  });
  const shuf = $('dmgShuffle');
  if (shuf) {
    shuf.addEventListener('click', () => {
      state.damage.seed = (state.damage.seed || 1) + 1 + Math.floor(Math.random() * 97);
      const avg = state.damage.head + state.damage.neck + state.damage.torso + state.damage.frontLegs + state.damage.hindLegs;
      if (avg === 0) state.damage = { head: 65, neck: 65, torso: 65, frontLegs: 65, hindLegs: 65, seed: state.damage.seed };
      syncDamageUI(); renderNow();
    });
  }
}

let lastT = performance.now();
let lastSfxF = -1;
function tick(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (state.playing) {
    const s = sheet();
    const prevF = Math.floor(state.f);
    state.f += dt * FPS * state.rate;
    if (state.f >= s.n) {
      if (state.seqQueue && state.seqQueue.length > 0) {
        const curPos = state.seqQueue.indexOf(s.id);
        const nextPos = curPos >= 0 ? (curPos + 1) % state.seqQueue.length : 0;
        const nextIdx = SHEETS.findIndex((m) => m.id === state.seqQueue[nextPos]);
        if (nextIdx >= 0) {
          selectSheet(nextIdx, true);
          lastSfxF = -1;
          requestAnimationFrame(tick);
          return;
        }
      }
      if (state.loop) {
        state.f %= s.n;
        state.lap += 1;
      } else {
        state.f = s.n - 1;
        state.playing = false;
        $('play').innerHTML = ICONS.play;
      }
    }
    const curF = Math.floor(state.f);
    if (curF !== prevF && curF !== lastSfxF && s.sfx) {
      for (const cue of s.sfx) {
        if (cue.f === curF) playSFX(cue.kind);
      }
      lastSfxF = curF;
    }
    renderNow();
  }
  requestAnimationFrame(tick);
}

ready.then(() => {
  $('loader').hidden = true;
  buildExprBar();
  buildGroupFilters();
  buildThumbnails();
  bindControls();
  syncFatigueUI();
  syncDamageUI();

  const moveParam = new URLSearchParams(location.search).get('move');
  const startIdx = moveParam ? SHEETS.findIndex((s) => s.id === moveParam) : 0;
  selectSheet(startIdx >= 0 ? startIdx : 0);
  requestAnimationFrame(tick);
});
