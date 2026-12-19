// ufc335-stage.js — Zero-Cut Continuous Live Bout Stage Renderer for UFC 335
// Eliminates all hard cuts & center-reset teleports between exchanges using:
//   1. Continuous Octagon ring position (arenaFrom -> arenaTo, world: true, boutShift)
//   2. Exact endpoint pose + camera sampling & smooth joint/footwork dissolvePose()
//   3. Ground-to-ground mat continuity (descend()) so GnP never teleports upright
//   4. Physical KO collapse (stoppedFighter) + raised-arm Victory Celebration (victoryPose)

import { pixelAsset } from './asset-url.js?v=20261219_224021_gemini';
import { clamp, MAT_Y, mirrorRole, mix } from './build.js?v=20261219_224021_gemini';
import { idlePose, idleFrameRate } from './idle-pose.js?v=20261219_224021_gemini';
import { applySpecialMotion } from './pose-editor/special.js?v=20261219_224021_gemini';
import { applyPoseFrame, savedEdit } from './pose-editor/runtime.js?v=20261219_224021_gemini';
import { fighterRenderer } from './fighter-pixels.js?v=20261219_224021_gemini';
import { SKILLS } from './skill-library.js?v=20261219_224021_gemini';
import { createSkillPlayer } from './skill-player.js?v=20261219_224021_gemini';
import { createSkillSound } from './skill-impact.js?v=20261219_224021_gemini';
import { loadWardrobe } from './wardrobe.js?v=20261219_224021_gemini';
import { arrivalOffset, boutShift, eventPosition, physicalSide } from './arena-position.js?v=20261219_224021_gemini';
import { movePose } from './skill-backspin.js?v=20261219_224021_gemini';
import { descend } from './skill-grapple.js?v=20261219_224021_gemini';
import { stoppedFighter } from './stoppage-poses.js?v=20261219_224021_gemini';
import { victoryPose } from './victory-pose.js?v=20261219_224021_gemini';
import { UFC335_LOOKS } from './ufc335-player.js?v=20261219_224021_gemini';

const IDLE_VIEW = { x: 24, y: 14, h: 136 };
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = n => { const t = clamp(n, 0, 1); return t * t * (3 - 2 * t); };
const POINT_KEYS = ['hip', 'head', 'chin', 'home'];
const LIMB_KEYS = ['shoulders', 'elbows', 'hands', 'fists', 'roots', 'knees', 'ankles', 'feet'];

function surface(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function loadImage(relPath) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed: ' + relPath));
    img.src = pixelAsset(relPath);
  });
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

function turnToCorner(scene, lead) {
  if (!lead) return scene.poses;
  return [mirrorRole(scene.poses[1], 160), mirrorRole(scene.poses[0], 160)];
}

export async function createUFC335SeamlessStage() {
  let lastShot = null;
  const [data, loadedWardrobe, bg] = await Promise.all([
    fetch(pixelAsset('art/rush-rig.json')).then(r => { if (!r.ok) throw Error('rush-rig.json ' + r.status); return r.json(); }),
    loadWardrobe(loadImage),
    loadImage('art/octagon_ufc335.png?v=1'),
  ]);

  const looks = [
    { ...UFC335_LOOKS[0] },
    { ...UFC335_LOOKS[1] },
  ];
  const wardrobe = { ...loadedWardrobe, choices: looks };
  const drawActorRaw = fighterRenderer(data.drawings, wardrobe);
  // QA hook (verify_ufc_anim): record the exact pose + canvas transform of every actor draw, and the final crop
  let qaDraw = [], qaCrop = null;
  // Optional per-actor film hook (default off): {dx, dy, rot, flash}. rot pivots on the ankles (lean / whiplash without
  // lifting the feet); flash tints only this actor's silhouette (drawn through an offscreen copy). Used by the longform film.
  let actorFx = null, flashCv = null, kneeFix = true;
  // Standing legs: a knee folded BACKWARD (against the facing direction) reads as a bow-legged 'O' when the hips drop
  // in a strike. Re-solve such knees forward with the same bone lengths. Raised (kicking) legs and mat poses untouched.
  function fixKnees(pose) {
    if (!kneeFix || !pose || !pose.knees || !pose.roots || !pose.ankles) return pose;
    const mat = 1 - smooth(((pose.matContact || 0) - 0.15) / 0.15); if (mat <= 0) return pose;
    const d = pose.d || 1; let out = null;
    for (let j = 0; j < 2; j++) {
      const r = pose.roots[j], k = pose.knees[j], a = pose.ankles[j]; if (!r || !k || !a) continue;
      const vx = a[0] - r[0], vy = a[1] - r[1], len = Math.hypot(vx, vy) || 1;
      // blend weight: standing leg only (foot near the floor, leg roughly vertical); fades smoothly so nothing pops
      const w = mat * smooth((a[1] - (141 - 17)) / 6) * smooth((vy / len - 0.5) / 0.1); if (w <= 0.001) continue;
      let L1 = Math.hypot(k[0] - r[0], k[1] - r[1]), L2 = Math.hypot(a[0] - k[0], a[1] - k[1]);
      // continuous athletic-stance remap: knee always softly FORWARD, bend ratio squeezed into 0.955..0.985.
      // (Copied idle rear-knee perspective + deep strike dips drew a bowed 'O' / frog squat with these leg sprites.)
      const ratio = len / (L1 + L2), target = clamp(0.965 + (ratio - 0.965) * 0.35, 0.955, 0.985);
      const sc = clamp(len / (target * (L1 + L2)), 0.80, 1.05); L1 *= sc; L2 *= sc;
      const reach = Math.min(Math.max(len, Math.abs(L1 - L2) + 0.01), L1 + L2 - 0.01), along = (L1 * L1 - L2 * L2 + reach * reach) / (2 * reach);
      const bend = Math.sqrt(Math.max(0, L1 * L1 - along * along)), side = -d, mx = r[0] + vx * along / reach, my = r[1] + vy * along / reach;
      const nk = [mx - side * vy * bend / len, my + side * vx * bend / len];
      if (!out) out = { ...pose, knees: [...pose.knees] };
      out.knees[j] = [k[0] + (nk[0] - k[0]) * w, k[1] + (nk[1] - k[1]) * w];
    }
    return out || pose;
  }
  const drawActor = (ctx, i, look, pose0, ...rest) => {
    let pose = fixKnees(pose0);
    const o = actorFx ? actorFx(i, pose) : null;
    // u6 (default off): the film hook may return a re-posed copy ({pose}) — e.g. the calf-kick leg buckle. Never mutates pose0.
    if (o && o.pose) pose = o.pose;
    if (!o) { qaDraw.push({ i, pose, m: ctx.getTransform() }); if (qaDraw.length > 24) qaDraw.shift(); return drawActorRaw(ctx, i, look, pose, ...rest); }
    const M = ctx.getTransform(), A = pose.ankles || [pose.hip, pose.hip];
    const ax = (A[0][0] + A[1][0]) / 2, ay = (A[0][1] + A[1][1]) / 2;
    const pvx = M.a * ax + M.c * ay + M.e, pvy = M.b * ax + M.d * ay + M.f;
    const N = new DOMMatrix().translate(pvx + (o.dx || 0), pvy + (o.dy || 0)).rotate(o.rot || 0).translate(-pvx, -pvy).multiply(M);
    qaDraw.push({ i, pose, m: N }); if (qaDraw.length > 24) qaDraw.shift();
    let r;
    if (o.flash) {
      const w = ctx.canvas.width, h = ctx.canvas.height;
      if (!flashCv || flashCv.width !== w || flashCv.height !== h) { flashCv = document.createElement('canvas'); flashCv.width = w; flashCv.height = h; }
      const oc = flashCv.getContext('2d'); oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, w, h);
      oc.imageSmoothingEnabled = false; oc.setTransform(N); r = drawActorRaw(oc, i, look, pose, ...rest);
      oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop'; oc.fillStyle = o.flash; oc.fillRect(0, 0, w, h); oc.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(flashCv, 0, 0); ctx.restore();
    } else { ctx.save(); ctx.setTransform(N); r = drawActorRaw(ctx, i, look, pose, ...rest); ctx.restore(); }
    return r;
  };
  const wrapOut = (cv) => { const o = cv.getContext('2d'); if (o.__qaWrapped) return; const orig = o.drawImage.bind(o);
    o.drawImage = (...a) => { if (a.length === 9) qaCrop = { sx: a[1], sy: a[2], sw: a[3], sh: a[4], dw: a[7], dh: a[8], srcW: a[0].width, srcH: a[0].height, apron: a[0].width > 700 ? 320 : 0, src: a[0] }; return orig(...a); }; o.__qaWrapped = true; };
  const player = createSkillPlayer(data, wardrobe, bg, drawActor);
  const sound = createSkillSound();

  const plate = surface(640, 320);
  const ctx = plate.getContext('2d');

  // Crisp WebAudio Octagon Bell (1 ring = round start, 3 rings = KO/final bell)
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
    } catch { /* ignore headless restriction */ }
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

  // Per-event continuity caches (keyed by event object identity)
  let edges = new WeakMap();
  let arrivals = new WeakMap();
  let lastMetrics = { hips: [[120, 100], [200, 100]], view: IDLE_VIEW, mode: 'idle', skillId: 'idle', frame: 0 };

  function resetBoutCache() {
    edges = new WeakMap();
    arrivals = new WeakMap();
  }

  function positionShot(shot, position, moveView = true) {
    const dx = boutShift(shot.poses, position);
    if (!dx) return shot;
    const view = moveView ? { ...shot.view, x: clamp(shot.view.x + dx, 0, 320 - 2 * shot.view.h) } : shot.view;
    return {
      ...shot,
      view,
      poses: shot.poses.map(p => {
        const next = movePose(p, dx);
        if (p.floorContacts) next.floorContacts = p.floorContacts.map(([x, w]) => [x + dx, w]);
        return next;
      }),
    };
  }

  function idleShot(time, position = 0) {
    const count = data.moves.idle.count || 72;
    const f = Math.floor(Math.max(0, time) * 60) % count;
    const frames = looks.map(look => Math.floor(Math.max(0, time) * idleFrameRate(look)) % count);
    const poses = looks.map((look, i) => movePose(idlePose(data, frames[i], look, i), i === 0 ? -8 : 8));
    const base = applyPoseFrame({ poses, looks, view: { ...IDLE_VIEW }, order: [1, 0] }, savedEdit('idle', f, count));
    const shot = applySpecialMotion(base, 'idle', frames[0], count, 0, frames[1]);
    return positionShot(shot, position, true);
  }

  const victoryReady = idleShot(0.48, 0).poses;

  function drawOptions(ev, frame, fx = true) {
    const lead = ev.lead ?? 0;
    const ring = ev.outcome && ev.outcome !== 'yield' ? { response: ev.outcome } : undefined;
    const arena = eventPosition({
      arenaFrom: ev.arenaFrom ?? 0,
      arenaTo: ev.arenaTo ?? (ev.arenaFrom ?? 0),
      arenaSteps: ev.arenaSteps,
      actor: lead,
      leftFrom: 0,
      skillId: ev.skillId,
      terminalFrame: ev.terminalFrame,
    }, frame);
    return {
      lead,
      arena,
      world: true,
      arrival: arrivals.get(ev),
      fx,
      ring,
      flipStage: false,
    };
  }

  function withArrival(shot, ev, frame) {
    const arrival = arrivals.get(ev);
    if (!arrival || frame >= arrival.contact - 2) return shot;
    return {
      ...shot,
      poses: shot.poses.map((p, i) => movePose(p, arrivalOffset(p.hip[0], arrival.x[i], frame, arrival.contact))),
    };
  }

  // Exact world-coordinate pose & camera viewport at start (f=0) or end (f=terminalFrame) of an event!
  function endpoint(ev, end = false, fx = true) {
    let cached = edges.get(ev);
    if (!cached) { cached = {}; edges.set(ev, cached); }
    const key = end ? 'exit' : 'entry';
    if (cached[key]) return cached[key];

    const skill = SKILLS[ev.skillId];
    if (!skill) {
      return cached[key] = idleShot(0, end ? (ev.arenaTo ?? 0) : (ev.arenaFrom ?? 0));
    }

    const f = end ? ev.terminalFrame : 0;
    const opts = drawOptions(ev, f, fx);
    let view = { ...IDLE_VIEW };
    const sampler = {
      drawImage(source, x, y, _w, h) {
        view = { x: (x - (source.width === 1280 ? 320 : 0)) / 2, y: y / 2, h: h / 2 };
      },
    };
    player.render({ width: 640, height: 320, getContext: () => sampler }, skill, f, opts);

    const scene = player.frame(skill, f, looks, opts.lead, opts.ring);
    const order = (scene.order || [1, 0]).map(i => (opts.lead ? 1 - i : i));
    const layers = scene.layers?.map(([slot, parts]) => [opts.lead ? 1 - slot : slot, parts]);
    const corners = turnToCorner(scene, opts.lead);

    let shot = positionShot({ poses: corners, order, view, layers }, opts.arena, false);
    shot = withArrival(shot, ev, f);
    cached[key] = shot;
    return shot;
  }

  // Pre-register arrival anchor from previous event's exact ending foot positions!
  function prepareArrival(ev, prevEv, fx = true) {
    if (!prevEv || prevEv.round !== ev.round || arrivals.has(ev)) return;
    const skill = SKILLS[ev.skillId];
    if (!skill || ev.ground) return;
    const prevEnd = endpoint(prevEv, true, fx);
    // Only apply standing foot arrival when both fighters ended standing!
    if (prevEnd.poses.every(p => !(p.matContact > 0.38))) {
      const firstBeat = skill.beats?.[0];
      const firstContact = firstBeat ? Math.max(10, firstBeat.frame) : 16;
      if (!firstBeat || !['stepBack', 'slip'].includes(firstBeat.kind)) {
        edges.delete(ev);
        arrivals.set(ev, { x: prevEnd.poses.map(p => p.hip[0]), contact: firstContact });
      }
    }
  }

  function paint(outCanvas, poses, view, order = [1, 0], layers = null) {
    lastShot = { poses, view, order, layers };   // QA hook (verify_ufc_anim): the exact poses that were drawn
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bg, 0, 0, 320, 160);

    // Grounded contact shadows (exact Cornerwork style!)
    for (const p of poses) {
      const ground = p.matContact || 0;
      const width = 19 * p.size.hip + ground * Math.abs(p.hip[0] - p.head[0]) * 0.35;
      const x = lerp(p.hip[0], p.head[0], 0.36 * ground);
      ctx.fillStyle = 'rgba(18, 24, 34, 0.44)';
      for (let i = -2; i <= 2; i++) {
        const w = Math.round(width * (1 - 0.21 * Math.abs(i)));
        ctx.fillRect(Math.round(x) - w, MAT_Y + i, w * 2, 1);
      }
      if (p.floorContacts) {
        ctx.fillStyle = 'rgba(12, 16, 24, 0.56)';
        for (const [at, fw] of p.floorContacts) {
          const hw = Math.round(fw);
          if (hw > 0) ctx.fillRect(Math.round(at) - hw, MAT_Y, hw * 2, 1);
        }
      }
    }

    if (layers) {
      for (const [i, parts] of layers) drawActor(ctx, i, looks[i], poses[i], undefined, undefined, parts);
    } else {
      for (const i of order) drawActor(ctx, i, looks[i], poses[i]);
    }

    const h = clamp(view.h, 64, 160);
    const x = clamp(view.x, 0, 320 - h * 2);
    const y = clamp(view.y, 0, 160 - h);
    const out = outCanvas.getContext('2d');
    out.imageSmoothingEnabled = false;
    out.clearRect(0, 0, outCanvas.width, outCanvas.height);
    out.drawImage(plate, Math.round(x * 2), Math.round(y * 2), Math.round(h * 4), Math.round(h * 2), 0, 0, outCanvas.width, outCanvas.height);

    lastMetrics = {
      hips: [
        [Number(poses[0].hip[0].toFixed(2)), Number(poses[0].hip[1].toFixed(2))],
        [Number(poses[1].hip[0].toFixed(2)), Number(poses[1].hip[1].toFixed(2))],
      ],
      view: { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)), h: Number(h.toFixed(2)) },
    };
  }

  function dissolvePose(outCanvas, from, to, progress, stepping = false, grounded = false) {
    const t = smooth(progress);
    const poses = from.poses.map((p, i) => {
      const next = to.poses[i];
      if (grounded) {
        const pose = descend(p, next, t);
        if (p.ribExpansion || next.ribExpansion) pose.ribExpansion = lerp(p.ribExpansion || 0, next.ribExpansion || 0, t);
        if (p.breathHeadRise || next.breathHeadRise) pose.breathHeadRise = lerp(p.breathHeadRise || 0, next.breathHeadRise || 0, t);
        if (t > 0 && t < 1) {
          const ink = t < 0.5 ? p : next;
          for (const key of ['frontLeg', 'frontArm', 'partScales', 'farArmBehindLegs', 'shinOverShorts']) pose[key] = ink[key];
        }
        return pose;
      }
      const tween = blendPose(p, next, t);
      if (!stepping || progress <= 0 || progress >= 1) return tween;
      const stride = clamp(Math.abs(p.hip[0] - next.hip[0]) / 12, 0, 1);
      if (stride < 0.06) return tween;
      // Alternating natural MMA footwork lift as fighters step into range!
      return mapPose(tween, (pt, key, j) => {
        const phase = clamp(progress * 2 - ((j || 0) ^ (i & 1)), 0, 1);
        const lift = Math.sin(Math.PI * phase) * stride * 3.2;
        return [pt[0], pt[1] - (key === 'feet' || key === 'ankles' || key === 'sole' ? lift : key === 'knees' ? lift * 0.6 : 0)];
      });
    });

    const view = {
      x: lerp(from.view.x, to.view.x, t),
      y: lerp(from.view.y, to.view.y, t),
      h: lerp(from.view.h, to.view.h, t),
    };
    const depth = t < 0.45 ? from : to;
    paint(outCanvas, poses, view, depth.order, depth.layers);
  }

  /**
   * Render one seamless frame of a continuous bout at `fightTimeSec`!
   * Returns rich playback metadata: { evIdx, phase, actionFrame, finishTime, isHit, skillId, metrics }
   */
  function drawContinuousBout(outCanvas, bout, fightTimeSec, { fx = true } = {}) {
    wrapOut(outCanvas); qaDraw = [];
    const events = bout.events;
    if (!events || events.length === 0) {
      const shot = idleShot(fightTimeSec, 0);
      paint(outCanvas, shot.poses, shot.view, shot.order, shot.layers);
      return { evIdx: 0, phase: 'idle', actionFrame: 0, finishTime: -1, isHit: false, skillId: 'idle', metrics: lastMetrics };
    }

    // 1. Check if past the final exchange -> KO Collapse + Victory Celebration!
    const lastEv = events[events.length - 1];
    const boutActionEnd = lastEv.startSec + lastEv.duration;
    if (fightTimeSec >= boutActionEnd) {
      const finishTime = Math.max(0, fightTimeSec - boutActionEnd);
      const from = endpoint(lastEv, true, fx);
      const next = idleShot(fightTimeSec, lastEv.arenaTo ?? 0);
      const winnerSlot = bout.winner === 'pereira' ? 0 : 1;
      const loserSlot = 1 - winnerSlot;

      if (bout.method !== 'Decision') {
        const lastPose = from.poses[loserSlot];
        const alreadyDown = (lastPose.matContact || 0) > 0.65 && lastPose.head[1] > lastPose.hip[1] - 20;
        const part = bout.finishPart || 'head';
        const anchor = clamp(lastPose.hip[0], 54, 266);
        next.poses[loserSlot] = stoppedFighter(next.poses[loserSlot], part, anchor, finishTime, alreadyDown);

        // Winner steps cleanly clear of downed opponent & raises victory fist!
        const standing = next.poses[winnerSlot];
        const separation = part === 'legs' ? 128 : 92;
        const dir = winnerSlot === 0 ? -1 : 1;
        const safeX = clamp(anchor + dir * separation, 50, 270);
        next.poses[winnerSlot] = mapPose(standing, pt => [pt[0] + safeX - standing.hip[0], pt[1]]);
        next.order = [loserSlot, winnerSlot];
      }

      next.poses[winnerSlot] = victoryPose(next.poses[winnerSlot], victoryReady[winnerSlot], finishTime);

      const dropDur = bout.method === 'Decision' ? 0.55 : ((bout.finishPart || 'head') === 'head' ? 0.42 : 0.65);
      dissolvePose(outCanvas, from, next, clamp(finishTime / dropDur, 0, 1), bout.method === 'Decision', false);
      return {
        evIdx: events.length - 1,
        phase: 'finish',
        actionFrame: lastEv.terminalFrame,
        finishTime,
        isHit: false,
        skillId: lastEv.skillId,
        metrics: { ...lastMetrics, mode: 'finish' },
      };
    }

    // 2. Locate active event on continuous timeline
    let evIdx = 0;
    for (let i = 0; i < events.length; i++) {
      if (fightTimeSec >= events[i].startSec) evIdx = i;
      else break;
    }
    const ev = events[evIdx];
    const prevEv = evIdx > 0 ? events[evIdx - 1] : null;
    const elapsed = Math.max(0, fightTimeSec - ev.startSec);
    const leadIn = ev.leadIn || 0;

    // Ensure arrival anchor is computed cleanly from previous exchange!
    prepareArrival(ev, prevEv, fx);

    // 3. Lead-in seamless approach / footwork / ground transition!
    if (elapsed < leadIn) {
      const entry = endpoint(ev, false, fx);
      const isRoundOpen = !prevEv || prevEv.round !== ev.round;
      const from = isRoundOpen ? idleShot(fightTimeSec, ev.arenaFrom ?? 0) : endpoint(prevEv, true, fx);

      // Continuous mat-to-mat ground transition (NEVER stand up between GnP flurries!)
      const bothGrounded = ev.ground && !isRoundOpen && from.poses.some(p => (p.matContact || 0) > 0.38);
      if (bothGrounded) {
        dissolvePose(outCanvas, from, entry, elapsed / leadIn, false, true);
      } else if (isRoundOpen) {
        // Round opening: live Octagon stance bounce -> smooth step into first exchange!
        const stepDur = Math.min(0.32, leadIn * 0.42);
        if (elapsed < leadIn - stepDur) {
          paint(outCanvas, from.poses, from.view, from.order, from.layers);
        } else {
          dissolvePose(outCanvas, from, entry, (elapsed - (leadIn - stepDur)) / stepDur, true, false);
        }
      } else if (leadIn >= 0.50 && from.poses.every(p => !(p.matContact > 0.38))) {
        // Mid-range footwork probe beat: prevEnd -> brief living stance bounce -> step into next strike!
        const recDur = 0.20, stepDur = 0.22;
        const ready = idleShot(fightTimeSec, ev.arenaFrom ?? 0);
        if (elapsed < recDur) {
          dissolvePose(outCanvas, from, ready, elapsed / recDur, true, false);
        } else if (elapsed < leadIn - stepDur) {
          paint(outCanvas, ready.poses, ready.view, ready.order, ready.layers);
        } else {
          dissolvePose(outCanvas, ready, entry, (elapsed - (leadIn - stepDur)) / stepDur, true, false);
        }
      } else {
        // Direct continuous combo / counter / get-up dissolve!
        const wasGrounded = from.poses.some(p => (p.matContact || 0) > 0.38);
        dissolvePose(outCanvas, from, entry, elapsed / leadIn, !wasGrounded, false);
      }

      return {
        evIdx,
        phase: isRoundOpen && elapsed < leadIn * 0.55 ? 'round_open' : 'approach',
        actionFrame: 0,
        finishTime: -1,
        isHit: false,
        skillId: ev.skillId,
        metrics: { ...lastMetrics, mode: 'approach', skillId: ev.skillId, frame: 0 },
      };
    }

    // 4. Active Skill Execution (with authentic 60fps Sakuga playback & KO slow-mo!)
    const actionElapsed = elapsed - leadIn;
    const skill = SKILLS[ev.skillId] || SKILLS['check-hook'];
    const rawF = clamp(Math.floor(actionElapsed * 60), 0, ev.terminalFrame);
    const opts = drawOptions(ev, rawF, fx);
    const res = player.render(outCanvas, skill, rawF, opts);

    // Record exact world hip coordinates for continuity telemetry
    const scene = player.frame(skill, rawF, looks, opts.lead, opts.ring);
    const corners = turnToCorner(scene, opts.lead);
    const shifted = withArrival(positionShot({ poses: corners, view: res?.viewport || IDLE_VIEW }, opts.arena, false), ev, rawF);
    lastShot = { poses: shifted.poses, view: res?.viewport || IDLE_VIEW, order: null, layers: null, mode: 'action', rawF };   // QA hook
    lastMetrics = {
      hips: [
        [Number(shifted.poses[0].hip[0].toFixed(2)), Number(shifted.poses[0].hip[1].toFixed(2))],
        [Number(shifted.poses[1].hip[0].toFixed(2)), Number(shifted.poses[1].hip[1].toFixed(2))],
      ],
      view: res?.viewport || IDLE_VIEW,
      mode: 'action',
      skillId: ev.skillId,
      frame: rawF,
    };

    const isHit = (skill.beats || []).some(b => rawF >= b.frame && rawF <= b.frame + (b.hold || 3));
    return {
      evIdx,
      phase: 'action',
      actionFrame: rawF,
      finishTime: -1,
      isHit,
      skillId: ev.skillId,
      metrics: lastMetrics,
    };
  }

  // Standalone single-skill render for the "7-Step Fact Analysis" tab!
  function renderStandaloneSkill(outCanvas, skillId, rawFrame, { lead = 0, fx = true, outcome = 'yield' } = {}) {
    if (skillId === 'idle') {
      const shot = idleShot((rawFrame || 0) / 60, 0);
      paint(outCanvas, shot.poses, shot.view, shot.order, shot.layers);
      return;
    }
    const sk = SKILLS[skillId] || SKILLS['check-hook'];
    const safeRaw = Number.isFinite(rawFrame) ? rawFrame : 0;
    const f = clamp(Math.floor(safeRaw), 0, sk.count - 1);
    const ring = outcome && outcome !== 'yield' ? { response: outcome } : undefined;
    player.render(outCanvas, sk, f, { lead, fx, ring });
  }

  function getSkillMeta(skillId) {
    if (skillId === 'idle') return { id: 'idle', ko: '옥타곤 대치 스탠스', count: data.moves.idle.count || 72, hit: 24, beats: [] };
    const sk = SKILLS[skillId] || SKILLS['check-hook'];
    return {
      id: sk.id,
      ko: sk.ko,
      count: sk.count,
      hit: sk.hit ?? sk.beats?.[0]?.frame ?? Math.floor(sk.count * 0.45),
      beats: sk.beats || [],
    };
  }

  // Dedicated 60fps Signature Stance Showcase (Head-to-Toe Framing: Pereira Poatan Stance vs Pavlovich 84" Stalker Stance!)
  function renderStanceShowcase(outCanvas, timeSec, focus = 'both') {
    const shot = idleShot(timeSec, 0);
    // Keep MAT_Y (141) + full shoes cleanly inside frame so footwork (light lead foot vs planted wide front foot) is 100% visible!
    let view = { x: 24, y: 16, h: 132 };
    if (focus === 'pereira') view = { x: 6, y: 20, h: 128 };
    else if (focus === 'pavlovich') view = { x: 58, y: 20, h: 128 };
    paint(outCanvas, shot.poses, view, shot.order, shot.layers);
    return { poses: shot.poses, view };
  }

  return {
    getLastShot: () => lastShot,
    setActorFx: (fn) => { actorFx = fn || null; },
    setKneeFix: (on) => { kneeFix = !!on; },
    getDrawn: () => { const last = {}; for (const d of qaDraw) last[d.i] = d; return { actors: last, crop: qaCrop }; },
    drawContinuousBout,
    renderStandaloneSkill,
    renderStanceShowcase,
    getSkillMeta,
    resetBoutCache,
    unlockAudio,
    playBeatAudio,
    ringBell,
    SKILLS,
  };
}
