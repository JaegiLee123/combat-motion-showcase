// African Savanna Bull Elephant (Z Rank · 6,000 kg · 3.5m · 2.2m Ivory Tusks) Interactive Showcase Player & Savanna SFX

import { FPS, clamp } from './elephant-rig.js?v=20261221_092647_codex';
import { ready, computeElephantLandmarks } from './elephant-art.js?v=20261221_092647_codex';
import { SHEETS, EXPRESSIONS, sampleElephantPose } from './elephant-motion.js?v=20261221_092647_codex';
import { renderElephantFrame } from './elephant-stage.js?v=20261221_092647_codex';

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

// Procedural WebAudio SFX tuned for 110dB African Bull Elephant Brass Trumpet + 6-Ton Sub-Bass Seismic Stomp!
let audioCtx = null;
function playSFX(kind) {
  if (!state.audio) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    if (kind === 'trumpet') {
      // Iconic brassy elephant trumpet blast + 20Hz infrasound sub-rumble!
      const osc = audioCtx.createOscillator();
      const sub = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const flt = audioCtx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.48);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.78);
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(46, now);
      sub.frequency.exponentialRampToValueAtTime(28, now + 0.78);
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(980, now);
      flt.frequency.exponentialRampToValueAtTime(620, now + 0.76);
      flt.Q.value = 2.4;
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.82);
      osc.connect(flt); sub.connect(gain); flt.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); sub.start(now); osc.stop(now + 0.84); sub.stop(now + 0.84);
    } else if (kind === 'slash') {
      const len = audioCtx.sampleRate * 0.18;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.45);
      const src = audioCtx.createBufferSource(); src.buffer = buf;
      const flt = audioCtx.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2000, now); flt.frequency.exponentialRampToValueAtTime(380, now + 0.16); flt.Q.value = 1.2;
      const g = audioCtx.createGain(); g.gain.setValueAtTime(0.28, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      src.connect(flt).connect(g).connect(audioCtx.destination); src.start(now);
    } else if (kind === 'pop') {
      const osc = audioCtx.createOscillator(); const g = audioCtx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(420, now); osc.frequency.exponentialRampToValueAtTime(84, now + 0.08);
      g.gain.setValueAtTime(0.32, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(g).connect(audioCtx.destination); osc.start(now); osc.stop(now + 0.10);
    } else if (kind === 'stomp' || kind === 'step') {
      const heavy = kind === 'stomp';
      const osc = audioCtx.createOscillator(); const gain = audioCtx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(heavy ? 68 : 58, now); osc.frequency.exponentialRampToValueAtTime(22, now + (heavy ? 0.28 : 0.14));
      gain.gain.setValueAtTime(heavy ? 0.36 : 0.14, now); gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.30 : 0.15));
      osc.connect(gain).connect(audioCtx.destination); osc.start(now); osc.stop(now + (heavy ? 0.32 : 0.16));
    } else if (kind === 'snort' || kind === 'sigh' || kind === 'skid' || kind === 'whoosh') {
      const dur = kind === 'sigh' ? 0.66 : (kind === 'skid' ? 0.30 : 0.24);
      const len = audioCtx.sampleRate * dur;
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = audioCtx.createBufferSource(); src.buffer = buf;
      const flt = audioCtx.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(kind === 'sigh' ? 280 : 520, now); flt.Q.value = 1.4;
      const g = audioCtx.createGain(); g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt).connect(g).connect(audioCtx.destination); src.start(now);
    }
  } catch (_) {}
}

const FALL_SEQ = ['collapse_fall', 'down_exhaust', 'titan_rise_roar'];
const GROUPS = ['전체', '표현', '이동', '수변', '공격', '반응', '쓰러짐'];

const state = {
  idx: 0, f: 0, lap: 0,
  filterGroup: '전체',
  seqQueue: null,
  playing: true, loop: true, rate: 1, audio: false,
  tired: false, fatigue: 0,
  crouch: 0, earFlare: 24, trunkLift: 33,
  expr: 'auto', stage: 'savanna', zoom: 1, scaleRef: 'off',
  bones: false, fx: true, flip: false,
  headPitchDeg: 0, archOffset: 0,
  damage: { head: 0, neck: 0, torso: 0, frontLegs: 0, hindLegs: 0, seed: 1 },
};

const pad3 = (n) => String(Math.floor(n)).padStart(3, '0');
const sheet = () => SHEETS[state.idx];

function renderNow() {
  const s = sheet();
  const fInt = clamp(Math.floor(state.f), 0, s.n - 1);
  renderElephantFrame(ctx, s, fInt, state);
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
  state.f = 0; state.lap = 0;
  const s = sheet();
  $('title').textContent = `${String(state.idx + 1).padStart(2, '0')}　${s.name}`;
  $('explain').textContent = s.line;
  $('role').textContent = s.use;
  $('note').textContent = s.detail;
  $('count').textContent = `${String(state.idx + 1).padStart(2, '0')} / ${String(SHEETS.length).padStart(2, '0')}`;
  $('shortCount').textContent = `${String(state.idx + 1).padStart(2, '0')}/${String(SHEETS.length).padStart(2, '0')}`;
  $('quick').value = s.id;

  const list = $('list').children;
  for (let i = 0; i < list.length; i++) list[i].setAttribute('aria-current', i === state.idx ? 'true' : 'false');

  const tickBox = $('ticks');
  tickBox.innerHTML = '';
  s.keys.forEach((kf, i) => {
    const btn = document.createElement('button');
    btn.innerHTML = `<b>F${pad3(kf)}</b>${s.notes[i] || ''}`;
    btn.addEventListener('click', () => {
      state.f = kf; state.playing = false; $('play').innerHTML = ICONS.play; renderNow();
    });
    tickBox.appendChild(btn);
  });
  renderNow();
}

function applyGroupFilter(grp) {
  state.filterGroup = grp;
  const bar = $('groupFilter');
  if (bar) Array.from(bar.children).forEach((b) => b.setAttribute('aria-pressed', b.dataset.group === grp ? 'true' : 'false'));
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
  list.innerHTML = ''; quick.innerHTML = '';
  SHEETS.forEach((s, i) => {
    const opt = document.createElement('option');
    opt.value = s.id; opt.textContent = `${String(i + 1).padStart(2, '0')} ${s.name}`;
    quick.appendChild(opt);

    const btn = document.createElement('button');
    btn.className = 'mov'; btn.dataset.id = s.id;
    btn.innerHTML = `<canvas width="320" height="180"></canvas><div><strong>${s.name}</strong><small>${s.group} · ${(s.n / FPS).toFixed(1)}초</small></div><i>${String(i + 1).padStart(2, '0')}</i>`;
    const tc = btn.querySelector('canvas').getContext('2d');
    const previewF = s.hit ?? s.keys[Math.min(2, s.keys.length - 1)] ?? 0;
    renderElephantFrame(tc, s, previewF, { stage: 'savanna', fx: true, fatigue: 0 });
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
      Array.from(bar.children).forEach((b, j) => b.setAttribute('aria-pressed', EXPRESSIONS[j].id === state.expr ? 'true' : 'false'));
      renderNow();
    });
    bar.appendChild(btn);
  });
}

function syncFatigueUI() {
  const pct = Math.round(state.fatigue);
  $('fatigueSlider').value = String(pct);
  $('fatigueVal').textContent = `${pct}%`;
  const btn = $('tired');
  btn.setAttribute('aria-pressed', String(pct >= 45));
  btn.dataset.pct = `${pct}%`;
  const ftBar = $('fatiguePresets');
  if (ftBar) ftBar.querySelectorAll('button[data-fat]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.fat) === pct)));
}

function syncDamageUI() {
  const d = state.damage;
  const zones = [
    ['head', 'dmgHeadSlider', 'dmgHeadVal'], ['neck', 'dmgNeckSlider', 'dmgNeckVal'],
    ['torso', 'dmgTorsoSlider', 'dmgTorsoVal'], ['frontLegs', 'dmgFrontSlider', 'dmgFrontVal'],
    ['hindLegs', 'dmgHindSlider', 'dmgHindVal'],
  ];
  let sum = 0;
  for (const [k, sid, vid] of zones) {
    const v = Math.round(d[k]); sum += v;
    $(sid).value = String(v);
    const out = $(vid); out.textContent = `${v}%`;
    out.className = v === 0 ? 'dmg-zero' : (v >= 65 ? 'dmg-hi' : '');
  }
  const avg = Math.round(sum / 5);
  $('dmgAllSlider').value = String(avg);
  $('dmgAllVal').textContent = `${avg}%`;
  $('dmgAllVal').className = avg === 0 ? 'dmg-zero' : (avg >= 65 ? 'dmg-hi' : '');
  $('dmgAvg').textContent = `평균 ${avg}%`;
}

function bindControls() {
  $('play').innerHTML = ICONS.pause; $('prev').innerHTML = ICONS.prev;
  $('next').innerHTML = ICONS.next; $('full').innerHTML = ICONS.full;

  const togglePlay = () => { state.playing = !state.playing; $('play').innerHTML = state.playing ? ICONS.pause : ICONS.play; };
  $('play').addEventListener('click', togglePlay);
  canvas.addEventListener('click', togglePlay);

  $('prev').addEventListener('click', () => { state.playing = false; $('play').innerHTML = ICONS.play; state.f = (Math.floor(state.f) - 1 + sheet().n) % sheet().n; renderNow(); });
  $('next').addEventListener('click', () => { state.playing = false; $('play').innerHTML = ICONS.play; state.f = (Math.floor(state.f) + 1) % sheet().n; renderNow(); });
  $('slide').addEventListener('input', (e) => { state.playing = false; $('play').innerHTML = ICONS.play; state.f = Number(e.target.value); renderNow(); });
  $('rate').addEventListener('change', (e) => { state.rate = Number(e.target.value); });
  $('loop').addEventListener('click', (e) => { state.loop = !state.loop; e.currentTarget.setAttribute('aria-pressed', String(state.loop)); });
  $('audio').addEventListener('click', (e) => { state.audio = !state.audio; e.currentTarget.setAttribute('aria-pressed', String(state.audio)); });
  $('full').addEventListener('click', () => { const el = $('player'); if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.(); });
  $('quick').addEventListener('change', (e) => { const i = SHEETS.findIndex((s) => s.id === e.target.value); if (i >= 0) selectSheet(i); });

  $('tired').addEventListener('click', () => { state.tired = state.fatigue < 45; state.fatigue = state.tired ? 80 : 0; syncFatigueUI(); renderNow(); });
  const ftBar = $('fatiguePresets');
  if (ftBar) ftBar.querySelectorAll('button[data-fat]').forEach((btn) => {
    btn.addEventListener('click', () => { state.fatigue = Number(btn.dataset.fat); state.tired = state.fatigue >= 45; syncFatigueUI(); renderNow(); });
  });

  $('stage').addEventListener('change', (e) => { state.stage = e.target.value; renderNow(); });
  $('zoom').addEventListener('change', (e) => { state.zoom = Number(e.target.value); renderNow(); });
  $('scaleRef').addEventListener('change', (e) => { state.scaleRef = e.target.value; renderNow(); });
  $('bones').addEventListener('click', (e) => { state.bones = !state.bones; e.currentTarget.setAttribute('aria-pressed', String(state.bones)); renderNow(); });
  $('fx').addEventListener('click', (e) => { state.fx = !state.fx; e.currentTarget.setAttribute('aria-pressed', String(state.fx)); renderNow(); });
  $('flip').addEventListener('click', (e) => { state.flip = !state.flip; e.currentTarget.setAttribute('aria-pressed', String(state.flip)); renderNow(); });

  const jumpTo = (id) => { const i = SHEETS.findIndex((s) => s.id === id); if (i >= 0) { state.playing = true; $('play').innerHTML = ICONS.pause; selectSheet(i); } };
  $('trumpetBtn')?.addEventListener('click', () => jumpTo('trumpet_roar'));
  $('tuskBtn')?.addEventListener('click', () => jumpTo('tusk_gore_uppercut'));
  $('trunkBtn')?.addEventListener('click', () => jumpTo('trunk_whip_slam'));
  $('stompBtn')?.addEventListener('click', () => jumpTo('titan_stomp_crush'));
  $('ramBtn')?.addEventListener('click', () => jumpTo('juggernaut_ram'));
  $('snapTurnBtn')?.addEventListener('click', () => jumpTo('snap_turn'));
  $('swimBtn')?.addEventListener('click', () => jumpTo('river_snorkel_swim'));
  $('sprayBtn')?.addEventListener('click', () => jumpTo('water_trunk_spray'));
  $('comboBtn')?.addEventListener('click', () => jumpTo('advance_trample_combo'));
  $('vigilBtn')?.addEventListener('click', () => jumpTo('surrounded_vigilance'));
  $('fallSeqBtn')?.addEventListener('click', (e) => {
    state.seqQueue = FALL_SEQ.slice(1);
    e.currentTarget.setAttribute('aria-pressed', 'true');
    const i = SHEETS.findIndex((s) => s.id === FALL_SEQ[0]);
    if (i >= 0) { state.playing = true; $('play').innerHTML = ICONS.pause; selectSheet(i, true); }
  });

  $('earSlider').addEventListener('input', (e) => { state.earFlare = Number(e.target.value); $('earVal').textContent = `${e.target.value}%`; renderNow(); });
  $('trunkSlider').addEventListener('input', (e) => { state.trunkLift = Number(e.target.value); $('trunkVal').textContent = `${e.target.value}%`; renderNow(); });
  $('crouchSlider').addEventListener('input', (e) => { state.crouch = Number(e.target.value); $('crouchVal').textContent = `${e.target.value}%`; renderNow(); });
  $('fatigueSlider').addEventListener('input', (e) => { state.fatigue = Number(e.target.value); state.tired = state.fatigue >= 45; syncFatigueUI(); renderNow(); });
  $('pitchSlider').addEventListener('input', (e) => { state.headPitchDeg = Number(e.target.value); $('pitchVal').textContent = `${e.target.value}°`; renderNow(); });
  $('archSlider').addEventListener('input', (e) => { state.archOffset = Number(e.target.value); $('archVal').textContent = Number(e.target.value).toFixed(2); renderNow(); });

  $('resetRig').addEventListener('click', () => {
    state.crouch = 0; state.earFlare = 24; state.trunkLift = 33;
    state.fatigue = 0; state.tired = false;
    state.headPitchDeg = 0; state.archOffset = 0; state.expr = 'auto'; state.zoom = 1; state.scaleRef = 'off';
    state.bones = false; state.flip = false;
    state.damage = { head: 0, neck: 0, torso: 0, frontLegs: 0, hindLegs: 0, seed: 1 };
    $('earSlider').value = '24'; $('earVal').textContent = '24%';
    $('trunkSlider').value = '33'; $('trunkVal').textContent = '33%';
    $('crouchSlider').value = '0'; $('crouchVal').textContent = '0%';
    $('pitchSlider').value = '0'; $('pitchVal').textContent = '0°';
    $('archSlider').value = '0'; $('archVal').textContent = '0.00';
    $('zoom').value = '1'; $('scaleRef').value = 'off';
    $('bones').setAttribute('aria-pressed', 'false'); $('flip').setAttribute('aria-pressed', 'false');
    buildExprBar(); syncFatigueUI(); syncDamageUI(); renderNow();
  });

  $('dmgAllSlider').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    state.damage = { head: v, neck: v, torso: v, frontLegs: v, hindLegs: v, seed: state.damage.seed };
    syncDamageUI(); renderNow();
  });
  for (const [id, key] of [['dmgHeadSlider','head'],['dmgNeckSlider','neck'],['dmgTorsoSlider','torso'],['dmgFrontSlider','frontLegs'],['dmgHindSlider','hindLegs']]) {
    $(id).addEventListener('input', (e) => { state.damage[key] = Number(e.target.value); syncDamageUI(); renderNow(); });
  }
  $('dmgPresets').querySelectorAll('button[data-dmg]').forEach((btn) => {
    btn.addEventListener('click', () => { const v = Number(btn.dataset.dmg); state.damage = { head: v, neck: v, torso: v, frontLegs: v, hindLegs: v, seed: state.damage.seed }; syncDamageUI(); renderNow(); });
  });
  $('dmgRand').addEventListener('click', () => {
    const r = () => Math.round(Math.random() * 100);
    state.damage = { head: r(), neck: r(), torso: r(), frontLegs: r(), hindLegs: r(), seed: state.damage.seed + 1 };
    syncDamageUI(); renderNow();
  });
  $('dmgShuffle').addEventListener('click', () => { state.damage.seed += 1; renderNow(); });

  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); state.playing = false; $('play').innerHTML = ICONS.play; state.f = (Math.floor(state.f) - 1 + sheet().n) % sheet().n; renderNow(); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); state.playing = false; $('play').innerHTML = ICONS.play; state.f = (Math.floor(state.f) + 1) % sheet().n; renderNow(); }
    else if (e.code === 'ArrowUp') { e.preventDefault(); selectSheet((state.idx - 1 + SHEETS.length) % SHEETS.length); }
    else if (e.code === 'ArrowDown') { e.preventDefault(); selectSheet((state.idx + 1) % SHEETS.length); }
  });
}

let lastT = 0;
let lastSfxF = -1;
function tick(now) {
  if (!lastT) lastT = now;
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (state.playing) {
    const s = sheet();
    state.f += dt * FPS * state.rate;
    const fInt = Math.floor(state.f);
    if (fInt !== lastSfxF && s.sfx) {
      for (const cue of s.sfx) {
        if (cue.f === fInt) playSFX(cue.kind);
      }
      lastSfxF = fInt;
    }
    if (state.f >= s.n) {
      if (state.seqQueue && state.seqQueue.length) {
        const nextId = state.seqQueue.shift();
        const ni = SHEETS.findIndex((sh) => sh.id === nextId);
        if (ni >= 0) selectSheet(ni, true);
      } else if (state.loop) {
        state.f -= s.n;
        state.lap += 1;
        lastSfxF = -1;
      } else {
        state.f = s.n - 1;
        state.playing = false;
        $('play').innerHTML = ICONS.play;
      }
    }
    renderNow();
  }
  requestAnimationFrame(tick);
}

ready.then(() => {
  $('loader').hidden = true;
  buildGroupFilters();
  buildThumbnails();
  buildExprBar();
  bindControls();
  syncFatigueUI();
  syncDamageUI();

  const qMove = new URLSearchParams(location.search).get('move');
  const startIdx = qMove ? Math.max(0, SHEETS.findIndex((s) => s.id === qMove)) : 0;
  selectSheet(startIdx);

  window.elephantLab = {
    state,
    SHEETS,
    selectSheet,
    renderNow,
    sampleElephantPose,
    computeElephantLandmarks,
  };
  requestAnimationFrame(tick);
});
