// African Savanna Bull Elephant (Z Rank · 6,000 kg) — Approved 16-Bit Volumetric Backlit Bayer 4x4 Trunk-Tip & Sigh Mist
// Preserves authentic trunk-tip twin-nostril exhale geometry using shared 720x405 volumetric buffer!

import { GROUND_Y, clamp, mix } from './elephant-rig.js?v=20261221_092647_codex';
import { renderVolumetricMist } from './volumetric-breath-core.js?v=20261221_092647_codex';

export function drawElephantBreathFX(c, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  if (Math.abs(rig.headYaw || 0) > 0.38) return;
  const steam = clamp(rig.steam || 0, 0, 1.15);
  const sigh = clamp(rig.sigh || 0, 0, 1.15);
  const fat = clamp(rig.fatigue || 0, 0, 1);
  if (steam <= 0.08 && sigh <= 0.06) return;

  const heavy = clamp(Math.max(fat, sigh * 0.9), 0, 1);
  const phase = rig.breathPhase !== undefined ? rig.breathPhase : ((rig.f || 0) * mix(0.060, 0.038, heavy));
  const tip = landmarks.trunkTip || landmarks.mouth;
  const tipDir = landmarks.trunkTipDir || [0.7, 0.7];
  const tipAng = Math.atan2(tipDir[1], tipDir[0]);
  const nearGround = tip && tip[1] > GROUND_Y - 38;

  const tReach = mix(20, 44, heavy) + sigh * 12;
  const nPow = clamp(Math.max(steam, sigh * 0.88), 0, 1);
  const mPow = clamp(sigh * 0.95, 0, 1);

  const streams = [];
  if (nPow > 0.08 && tip) {
    streams.push({
      origin: tip, angle: tipAng, reach: tReach,
      r0: 1.8, r1: mix(6.6, 12.6, heavy), strength: nPow, phase, count: 20, scale: 1.0, seed: 31,
      shCol: nearGround ? [156, 126, 94] : [138, 128, 114],
      midCol: nearGround ? [232, 206, 172] : [238, 230, 214],
      hiCol: [255, 248, 228],
    });
  }
  if (mPow > 0.06 && landmarks.mouth) {
    streams.push({
      origin: landmarks.mouth, angle: 0.28 + (rig.headPitch || 0) * 0.35, reach: mix(18, 38, heavy),
      r0: 2.0, r1: mix(6.8, 12.4, heavy), strength: mPow * 0.82, phase: phase * 0.84 + 0.35, count: 18, scale: 0.95, seed: 47, isMouth: true,
    });
  }

  renderVolumetricMist(c, streams, {
    groundY: GROUND_Y,
    spread: mix(0.22, 0.36, heavy),
    gravDrift: nearGround ? -6.0 : mix(-8.0, 5.0, heavy),
    density: mix(0.56, 0.78, heavy),
    shCol: [138, 128, 114],
    midCol: [238, 230, 214],
    hiCol: [255, 248, 228],
  });
}
