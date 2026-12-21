// Mythic ZZ+ T-Rex — Approved 16-Bit Volumetric Backlit Bayer 4x4 Volcanic Reptilian Steam & Sigh Mist
// Upgraded to shared 720x405 offscreen volumetric buffer (ZERO scattered dots!)

import { GROUND_Y, clamp, mix } from './trex-rig.js?v=20261221_092647_codex';
import { renderVolumetricMist } from './volumetric-breath-core.js?v=20261221_092647_codex';

export function drawTrexBreathFX(c, rig, landmarks, showFx) {
  if (!showFx || !landmarks || !landmarks.nostril) return;
  if (Math.abs(rig.headYawDeg || 0) > 25) return;

  const fatigue = clamp(rig.fatigue || 0, 0, 1);
  const snort = clamp(rig.snort || 0, 0, 1);
  const sigh = clamp(rig.sigh || 0, 0, 1);
  const baseExhale = fatigue > 0.12 ? clamp(Math.sin((rig.breathPhase || 0) * Math.PI * 2) * 0.5 + 0.5, 0, 1) * fatigue * 0.85 : 0;
  const nPow = clamp(Math.max(snort, baseExhale, sigh * 0.72), 0, 1);
  const mPow = clamp(Math.max(sigh, fatigue > 0.45 ? (fatigue - 0.40) * 1.15 : 0), 0, 1);
  if (nPow <= 0.08 && mPow <= 0.06) return;

  const dir = rig.facing < 0 ? -1 : 1;
  const heavy = clamp(Math.max(fatigue, sigh * 0.9, snort * 0.8), 0, 1);
  const phase = ((rig.breathPhase || 0) * 1.35 + (rig.f || 0) * 0.032) % 1;
  const hp = (rig.headPitch || 0) * 0.45;
  const nAng = dir > 0 ? clamp(0.14 + hp, -0.45, 0.55) : (Math.PI - clamp(0.14 + hp, -0.45, 0.55));
  const mAng = dir > 0 ? clamp(0.24 + hp, -0.35, 0.62) : (Math.PI - clamp(0.24 + hp, -0.35, 0.62));

  const nReach = mix(22, 50, heavy) + snort * 14;
  const mReach = mix(24, 52, heavy) + sigh * 16;

  const streams = [];
  if (mPow > 0.06 && landmarks.mouth) {
    streams.push({ origin: landmarks.mouth, angle: mAng, reach: mReach, r0: 2.2, r1: mix(7.5, 14.2, heavy), strength: mPow, phase: phase * 0.85 + 0.33, count: 20, scale: 1.0, seed: 29, isMouth: true });
  }
  if (nPow > 0.08) {
    streams.push({ origin: landmarks.nostril, angle: nAng, reach: nReach, r0: 1.7, r1: mix(6.2, 12.2, heavy), strength: nPow, phase, count: 18, scale: 1.0, seed: 17 });
  }

  // Sunlit Cretaceous warm-volcanic steam mist palette
  renderVolumetricMist(c, streams, {
    groundY: GROUND_Y,
    spread: mix(0.20, 0.34, heavy),
    gravDrift: mix(-11.0, 4.0, heavy),
    density: mix(0.58, 0.80, heavy),
    shCol: [132, 128, 114],
    midCol: [240, 236, 220],
    hiCol: [255, 250, 230],
  });
}
