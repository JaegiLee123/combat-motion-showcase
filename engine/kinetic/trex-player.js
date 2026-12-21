// Mythic ZZ+ Rank Tyrannosaurus Rex (9.0 t · 12.8 m · 12,800 PSI) Interactive Showcase Player & Jurassic Infrasonic SFX

import { FPS, clamp } from './trex-rig.js?v=20261221_092647_codex';
import { ready } from './trex-art.js?v=20261221_092647_codex';
import { SHEETS, EXPRESSIONS } from './trex-motion.js?v=20261221_092647_codex';
import { renderTrexFrame } from './trex-stage.js?v=20261221_092647_codex';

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

// Procedural WebAudio SFX: Sub-Bass Jurassic 130 dB Infrasonic Roar, 9-Ton Seismic Stomp, 12,800 PSI Bone Crunch & Tail Whip!
let audioCtx = null;
function playSFX(kind) {
  if (!state.audio) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    if (kind === 'roar') {
      // Multi-layer Jurassic infrasonic rumble (sub 44Hz + brassy sawtooth growl + filtered air roar!)
      const sub = audioCtx.createOscillator();
      const saw = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const flt = audioCtx.createBiquadFilter();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(62, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.92);
      saw.type = 'sawtooth';
      saw.frequency.setValueAtTime(145, now);
      saw.frequency.exponentialRampToValueAtTime(98, now + 0.30);
      saw.frequency.exponentialRampToValueAtTime(52, now + 0.92);
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(420, now);
      flt.frequency.exponentialRampToValueAtTime(180, now + 0.88);
      flt.Q.value = 1.4;
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.96);
      sub.connect(gain); saw.connect(flt); flt.connect(gain); gain.connect(audioCtx.destination);
      sub.start(now); saw.start(now); sub.stop(now + 0.98); saw.stop(now + 0.98);
    } else if (kind === 'chomp') {
      // 12,800 PSI jaw clamp crunch!
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
      g.gain.setValueAtTime(0.36, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g).connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.17);
    } else if (kind === 'stomp') {
      // 9-ton earth-shaking sub-bass seismic stomp!
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(84, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + 0.24);
      g.gain.setValueAtTime(0.34, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(g).connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.30);
    } else if (kind === 'whoosh' || kind === 'snort' || kind === 'sigh') {
      const dur = kind === 'sigh' ? 0.65 : 0.24;
      const len = Math.floor(audioCtx.sampleRate * dur);
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = audioCtx.createBufferSource(); src.buffer = buf;
      const flt = audioCtx.createBiquadFilter(); flt.type = 'bandpass';
      flt.frequency.setValueAtTime(kind === 'sigh' ? 280 : 540, now);
      flt.Q.value = 1.2;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt).connect(g).connect(audioCtx.destination);
      src.start(now);
    }
  } catch (_) {}
}

const GROUPS = ['전체', '표현', '이동', '수변', '공격', '반응', '쓰러짐'];

const state = {
  idx: 0, f: 0, lap: 0,
  filterGroup: '전체',
  playing: true, loop: true, rate: 1, audio: false,
  tired: false, fatigue: 0,
  expr: 'auto', stage: 'cretaceous', zoom: 1, scaleRef: 'off',
  bones: false, fx: true, flip: false,
  spinePitchDeg: 0, neckPitchDeg: 0, headPitchDeg: 0, headYawOffset: 0, tailWaveScale: 1.0, archOffset: 0,
  damage: { head: 0, neck: 0, torso: 0, tail: 0, legs: 0, seed: 1 },
};

const pad3 = (n) => String(Math.floor(n)).padStart(3, '0');
const sheet = () => SHEETS[state.idx];
let lastRigResult = null;

function renderNow() {
  const s = sheet();
  const fInt = clamp(Math.floor(state.f), 0, s.n - 1);
  lastRigResult = renderTrexFrame(ctx, s, fInt, state);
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

function selectSheet(index) {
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
    renderTrexFrame(tc, s, previewF, { stage: 'cretaceous', fx: true, fatigue: 0 });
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
  const pct = Math.round(state.fatigue * 100);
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
    ['torso', 'dmgTorsoSlider', 'dmgTorsoVal'], ['tail', 'dmgTailSlider', 'dmgTailVal'],
    ['legs', 'dmgLegsSlider', 'dmgLegsVal'],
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

  $('tired').addEventListener('click', () => { state.tired = state.fatigue < 0.45; state.fatigue = state.tired ? 0.80 : 0; syncFatigueUI(); renderNow(); });
  const ftBar = $('fatiguePresets');
  if (ftBar) ftBar.querySelectorAll('button[data-fat]').forEach((btn) => {
    btn.addEventListener('click', () => { state.fatigue = Number(btn.dataset.fat) / 100; state.tired = state.fatigue >= 0.45; syncFatigueUI(); renderNow(); });
  });

  $('stage').addEventListener('change', (e) => { state.stage = e.target.value; renderNow(); });
  $('zoom').addEventListener('change', (e) => { state.zoom = Number(e.target.value); renderNow(); });
  $('scaleRef').addEventListener('change', (e) => { state.scaleRef = e.target.value; renderNow(); });
  $('bones').addEventListener('click', (e) => { state.bones = !state.bones; e.currentTarget.setAttribute('aria-pressed', String(state.bones)); renderNow(); });
  $('fx').addEventListener('click', (e) => { state.fx = !state.fx; e.currentTarget.setAttribute('aria-pressed', String(state.fx)); renderNow(); });
  $('flip').addEventListener('click', (e) => { state.flip = !state.flip; e.currentTarget.setAttribute('aria-pressed', String(state.flip)); renderNow(); });

  const jumpTo = (id) => { const i = SHEETS.findIndex((s) => s.id === id); if (i >= 0) { state.playing = true; $('play').innerHTML = ICONS.pause; selectSheet(i); } };
  $('stompWalkBtn')?.addEventListener('click', () => jumpTo('seismic_stomp_walk'));
  $('chargeBtn')?.addEventListener('click', () => jumpTo('apex_45kmh_charge'));
  $('snapTurnBtn')?.addEventListener('click', () => jumpTo('snap_turn_25d'));
  $('crushBtn')?.addEventListener('click', () => jumpTo('jaw_12800psi_crush'));
  $('tailWhipBtn')?.addEventListener('click', () => jumpTo('ohtani_tail_whip'));
  $('flurryBtn')?.addEventListener('click', () => jumpTo('advancing_bite_flurry'));
  $('stompBtn')?.addEventListener('click', () => jumpTo('seismic_foot_stomp'));
  $('shakeBtn')?.addEventListener('click', () => jumpTo('counter_thrash_shake'));
  $('roarBtn')?.addEventListener('click', () => jumpTo('infrasonic_king_roar'));
  $('swimBtn')?.addEventListener('click', () => jumpTo('hell_creek_river_swim'));
  $('tossBtn')?.addEventListener('click', () => jumpTo('jaw_clamp_ragdoll_toss'));
  $('doubleTailBtn')?.addEventListener('click', () => jumpTo('surrounded_double_tail_cleave'));
  $('collapseBtn')?.addEventListener('click', () => jumpTo('titan_collapse_fall'));

  // Rig inspection sliders
  $('spineSlider').addEventListener('input', (e) => { state.spinePitchDeg = Number(e.target.value); $('spineVal').textContent = `${e.target.value}°`; renderNow(); });
  $('neckSlider').addEventListener('input', (e) => { state.neckPitchDeg = Number(e.target.value); $('neckVal').textContent = `${e.target.value}°`; renderNow(); });
  $('headYawSlider').addEventListener('input', (e) => { state.headYawOffset = Number(e.target.value); $('headYawVal').textContent = `${e.target.value}°`; renderNow(); });
  $('tailSlider').addEventListener('input', (e) => { state.tailWaveScale = Number(e.target.value) / 100; $('tailVal').textContent = `${e.target.value}%`; renderNow(); });
  $('fatigueSlider').addEventListener('input', (e) => { state.fatigue = Number(e.target.value) / 100; state.tired = state.fatigue >= 0.45; syncFatigueUI(); renderNow(); });
  $('archSlider').addEventListener('input', (e) => { state.archOffset = Number(e.target.value); $('archVal').textContent = Number(e.target.value).toFixed(2); renderNow(); });

  // Battle damage simulator
  const bindDmg = (id, key) => $(id).addEventListener('input', (e) => { state.damage[key] = Number(e.target.value); syncDamageUI(); renderNow(); });
  bindDmg('dmgHeadSlider', 'head');
  bindDmg('dmgNeckSlider', 'neck');
  bindDmg('dmgTorsoSlider', 'torso');
  bindDmg('dmgTailSlider', 'tail');
  bindDmg('dmgLegsSlider', 'legs');
  $('dmgAllSlider').addEventListener('input', (e) => {
    const v = Number(e.target.value);
    state.damage.head = state.damage.neck = state.damage.torso = state.damage.tail = state.damage.legs = v;
    syncDamageUI(); renderNow();
  });
  $('dmgPresets').querySelectorAll('button[data-dmg]').forEach((b) => {
    b.addEventListener('click', () => {
      const v = Number(b.dataset.dmg);
      state.damage.head = state.damage.neck = state.damage.torso = state.damage.tail = state.damage.legs = v;
      syncDamageUI(); renderNow();
    });
  });
  $('dmgRand').addEventListener('click', () => {
    for (const k of ['head', 'neck', 'torso', 'tail', 'legs']) state.damage[k] = Math.round(Math.random() * 95);
    syncDamageUI(); renderNow();
  });
  $('dmgShuffle').addEventListener('click', () => { state.damage.seed = (state.damage.seed % 99) + 1; renderNow(); });

  $('resetRig').addEventListener('click', () => {
    state.spinePitchDeg = 0; state.neckPitchDeg = 0; state.headPitchDeg = 0; state.headYawOffset = 0;
    state.tailWaveScale = 1.0; state.archOffset = 0; state.fatigue = 0; state.tired = false;
    state.expr = 'auto'; state.zoom = 1; state.scaleRef = 'off'; state.bones = false; state.flip = false;
    state.damage = { head: 0, neck: 0, torso: 0, tail: 0, legs: 0, seed: 1 };
    $('spineSlider').value = '0'; $('spineVal').textContent = '0°';
    $('neckSlider').value = '0'; $('neckVal').textContent = '0°';
    $('headYawSlider').value = '0'; $('headYawVal').textContent = '0°';
    $('tailSlider').value = '100'; $('tailVal').textContent = '100%';
    $('archSlider').value = '0'; $('archVal').textContent = '0.00';
    $('zoom').value = '1'; $('scaleRef').value = 'off';
    $('bones').setAttribute('aria-pressed', 'false'); $('flip').setAttribute('aria-pressed', 'false');
    syncFatigueUI(); syncDamageUI(); buildExprBar(); renderNow();
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.code === 'ArrowLeft') { e.preventDefault(); $('prev').click(); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); $('next').click(); }
    else if (e.code === 'ArrowUp') { e.preventDefault(); selectSheet((state.idx - 1 + SHEETS.length) % SHEETS.length); }
    else if (e.code === 'ArrowDown') { e.preventDefault(); selectSheet((state.idx + 1) % SHEETS.length); }
  });
}

// Programmatic QA & Ruthless 5-Round Audit API
window.__TREX_API__ = {
  get sheets() { return SHEETS; },
  get state() { return state; },
  get lastResult() { return lastRigResult; },
  setSheet(idOrIdx) {
    const i = typeof idOrIdx === 'number' ? idOrIdx : SHEETS.findIndex((s) => s.id === idOrIdx);
    if (i >= 0) selectSheet(i);
  },
  setFrame(f) { state.playing = false; $('play').innerHTML = ICONS.play; state.f = clamp(f, 0, sheet().n - 1); renderNow(); return lastRigResult; },
  setOpts(o = {}) {
    Object.assign(state, o);
    if (o.damage) state.damage = { ...state.damage, ...o.damage };
    syncFatigueUI(); syncDamageUI(); renderNow();
    return lastRigResult;
  },
  renderFrame(sheetId, f, o = {}) {
    const s = SHEETS.find((x) => x.id === sheetId) || sheet();
    return renderTrexFrame(ctx, s, f, { ...state, ...o });
  },
};

let lastTs = 0;
let lastSfxF = -1;
function tick(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  if (state.playing) {
    const s = sheet();
    const prevInt = Math.floor(state.f);
    state.f += dt * FPS * state.rate;
    if (state.f >= s.n) {
      if (state.loop) { state.f %= s.n; state.lap++; }
      else { state.f = s.n - 1; state.playing = false; $('play').innerHTML = ICONS.play; }
    }
    const curInt = Math.floor(state.f);
    if (curInt !== prevInt) {
      if (s.sfx && s.sfx[curInt] && lastSfxF !== curInt) { playSFX(s.sfx[curInt]); lastSfxF = curInt; }
      renderNow();
    }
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

  // Optional URL ?move=... support
  const moveParam = new URLSearchParams(location.search).get('move');
  const startIdx = moveParam ? Math.max(0, SHEETS.findIndex((s) => s.id === moveParam)) : 0;
  selectSheet(startIdx);
  requestAnimationFrame(tick);
});
