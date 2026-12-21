// African Male Lion (X+ Rank · 220 kg) — Approved 16-Bit Volumetric Backlit Bayer 4x4 Savanna Dawn Breath Mist
// Upgraded to shared 720x405 offscreen volumetric buffer (ZERO scattered nostril droplets!)

import { GROUND_Y, clamp, mix } from './lion-rig.js?v=20261221_092647_codex';
import { renderVolumetricMist } from './volumetric-breath-core.js?v=20261221_092647_codex';

export function drawLionBreathFX(c, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  if (Math.abs(rig.headYaw || 0) > 0.35) return;
  const steam = clamp(rig.steam || 0, 0, 1.15);
  const sigh = clamp(rig.sigh || 0, 0, 1.15);
  const fat = clamp(rig.fatigue || 0, 0, 1);
  if (steam <= 0.08 && sigh <= 0.06) return;

  const heavy = clamp(Math.max(fat, sigh * 0.9), 0, 1);
  const phase = rig.breathPhase !== undefined ? rig.breathPhase : ((rig.f || 0) * mix(0.068, 0.042, heavy));
  const pitchShift = (rig.headPitch || 0) * 0.45;
  const nAng = clamp(mix(0.10, 0.36, heavy) + pitchShift, -0.35, 0.56);
  const mAng = clamp(mix(0.20, 0.46, heavy) + pitchShift * 0.4, -0.20, 0.60);

  const nReach = mix(18, 42, heavy) + sigh * 12;
  const mReach = mix(18, 40, heavy) + sigh * 14;
  const nPow = clamp(Math.max(steam, sigh * 0.78), 0, 1);
  const mPow = clamp(Math.max(sigh, fat > 0.35 ? (fat - 0.35) * 1.1 * steam : 0), 0, 1);

  const streams = [];
  if (nPow > 0.08 && landmarks.farNostril) {
    streams.push({ origin: landmarks.farNostril, angle: nAng - 0.06, reach: nReach, r0: 1.4, r1: mix(5.2, 9.8, heavy), strength: nPow * 0.78, phase: phase + 0.14, count: 16, scale: 0.84, seed: 3 });
  }
  if (mPow > 0.06 && (landmarks.mouthSigh || landmarks.mouth)) {
    streams.push({ origin: landmarks.mouthSigh || landmarks.mouth, angle: mAng, reach: mReach, r0: 1.9, r1: mix(6.8, 12.6, heavy), strength: mPow, phase: phase * 0.84 + 0.37, count: 20, scale: 1.0, seed: 19, isMouth: true });
  }
  if (nPow > 0.08 && landmarks.nearNostril) {
    streams.push({ origin: landmarks.nearNostril, angle: nAng + 0.07, reach: nReach, r0: 1.5, r1: mix(5.6, 10.6, heavy), strength: nPow, phase, count: 18, scale: 1.0, seed: 11 });
  }

  // Warm golden-savanna sunlit mist palette
  renderVolumetricMist(c, streams, {
    groundY: GROUND_Y,
    spread: mix(0.18, 0.32, heavy),
    gravDrift: mix(-8.5, 5.5, heavy),
    density: mix(0.56, 0.78, heavy),
    shCol: [138, 126, 114],
    midCol: [238, 228, 212],
    hiCol: [255, 248, 226],
  });
}
