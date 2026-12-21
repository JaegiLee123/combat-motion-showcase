// Polar Bear (XX Rank · 500 kg · -40°C Arctic Sea-Ice) — Approved 16-Bit Volumetric Backlit Bayer 4x4 Glacier Frost Mist
// Upgraded to shared 720x405 offscreen volumetric buffer (ZERO scattered droplets!)

import { GROUND_Y, clamp, mix } from './polarbear-rig.js?v=20261221_092647_codex';
import { renderVolumetricMist } from './volumetric-breath-core.js?v=20261221_092647_codex';

export function drawPolarBearBreathFX(c, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  if (Math.abs(rig.headYaw || 0) > 0.35) return;
  const steam = clamp(rig.steam || 0, 0, 1.15);
  const sigh = clamp(rig.sigh || 0, 0, 1.15);
  const fat = clamp(rig.fatigue || 0, 0, 1);
  if (steam <= 0.08 && sigh <= 0.06) return;

  const heavy = clamp(Math.max(fat, sigh * 0.9), 0, 1);
  const phase = rig.breathPhase !== undefined ? rig.breathPhase : ((rig.f || 0) * mix(0.064, 0.040, heavy));
  const pitchShift = (rig.headPitch || 0) * 0.45;
  const nAng = clamp(mix(0.08, 0.34, heavy) + pitchShift, -0.38, 0.56);
  const mAng = clamp(mix(0.18, 0.44, heavy) + pitchShift * 0.4, -0.25, 0.60);

  const nReach = mix(22, 48, heavy) + sigh * 14;
  const mReach = mix(24, 50, heavy) + sigh * 16;
  const nPow = clamp(Math.max(steam, sigh * 0.82), 0, 1);
  const mPow = clamp(Math.max(sigh, fat > 0.30 ? (fat - 0.30) * 1.15 * steam : 0), 0, 1);

  const streams = [];
  if (nPow > 0.08 && landmarks.farNostril) {
    streams.push({ origin: landmarks.farNostril, angle: nAng - 0.06, reach: nReach, r0: 1.6, r1: mix(6.0, 11.6, heavy), strength: nPow * 0.80, phase: phase + 0.14, count: 18, scale: 0.85, seed: 9 });
  }
  if (mPow > 0.06 && (landmarks.mouthSigh || landmarks.mouth)) {
    streams.push({ origin: landmarks.mouthSigh || landmarks.mouth, angle: mAng, reach: mReach, r0: 2.1, r1: mix(7.6, 14.0, heavy), strength: mPow, phase: phase * 0.84 + 0.37, count: 22, scale: 1.0, seed: 23, isMouth: true });
  }
  if (nPow > 0.08 && landmarks.nearNostril) {
    streams.push({ origin: landmarks.nearNostril, angle: nAng + 0.07, reach: nReach, r0: 1.7, r1: mix(6.4, 12.2, heavy), strength: nPow, phase, count: 20, scale: 1.0, seed: 15 });
  }

  // Luminous -40°C Arctic glacier-cyan backlit frost mist palette
  renderVolumetricMist(c, streams, {
    groundY: GROUND_Y,
    spread: mix(0.20, 0.34, heavy),
    gravDrift: mix(-10.5, 4.5, heavy),
    density: mix(0.62, 0.84, heavy),
    shCol: [106, 144, 174],
    midCol: [212, 240, 255],
    hiCol: [246, 254, 255],
  });
}
