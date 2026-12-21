// Malayan Sun Bear (S Rank · 65 kg) — Approved 16-Bit Volumetric Backlit Bayer 4x4 Humid Rainforest Breath Mist
// Upgraded to shared 720x405 offscreen volumetric buffer (ZERO scattered nostril droplets!)

import { GROUND_Y, clamp, mix } from './sunbear-rig.js?v=20261221_092647_codex';
import { renderVolumetricMist } from './volumetric-breath-core.js?v=20261221_092647_codex';

export function drawSunBearBreathFX(c, rig, landmarks, showFx) {
  if (!showFx || !landmarks) return;
  if (Math.abs(rig.headYaw || 0) > 0.35) return;
  const steam = clamp(rig.steam || 0, 0, 1.15);
  const sigh = clamp(rig.sigh || 0, 0, 1.15);
  const fat = clamp(rig.fatigue || 0, 0, 1);
  if (steam <= 0.08 && sigh <= 0.06) return;

  const heavy = clamp(Math.max(fat, sigh * 0.9), 0, 1);
  const phase = rig.breathPhase !== undefined ? rig.breathPhase : ((rig.f || 0) * mix(0.066, 0.042, heavy));
  const pitchShift = (rig.headPitch || 0) * 0.45;
  const nAng = clamp(mix(0.08, 0.34, heavy) + pitchShift, -0.35, 0.56);
  const mAng = clamp(mix(0.18, 0.44, heavy) + pitchShift * 0.4, -0.20, 0.60);

  const nReach = mix(16, 36, heavy) + sigh * 10;
  const mReach = mix(16, 36, heavy) + sigh * 12;
  const nPow = clamp(Math.max(steam, sigh * 0.78), 0, 1);
  const mPow = clamp(Math.max(sigh, fat > 0.35 ? (fat - 0.35) * 1.1 * steam : 0), 0, 1);

  const streams = [];
  if (nPow > 0.08 && landmarks.farNostril) {
    streams.push({ origin: landmarks.farNostril, angle: nAng - 0.06, reach: nReach, r0: 1.3, r1: mix(4.8, 9.2, heavy), strength: nPow * 0.78, phase: phase + 0.14, count: 16, scale: 0.84, seed: 5 });
  }
  if (mPow > 0.06 && (landmarks.mouthSigh || landmarks.mouth)) {
    streams.push({ origin: landmarks.mouthSigh || landmarks.mouth, angle: mAng, reach: mReach, r0: 1.8, r1: mix(6.2, 11.8, heavy), strength: mPow, phase: phase * 0.84 + 0.35, count: 18, scale: 1.0, seed: 21, isMouth: true });
  }
  if (nPow > 0.08 && landmarks.nearNostril) {
    streams.push({ origin: landmarks.nearNostril, angle: nAng + 0.07, reach: nReach, r0: 1.4, r1: mix(5.2, 10.0, heavy), strength: nPow, phase, count: 18, scale: 1.0, seed: 13 });
  }

  // Humid Borneo jungle pale-jade sunlit mist palette
  renderVolumetricMist(c, streams, {
    groundY: GROUND_Y,
    spread: mix(0.18, 0.32, heavy),
    gravDrift: mix(-9.5, 4.5, heavy),
    density: mix(0.56, 0.78, heavy),
    shCol: [108, 128, 120],
    midCol: [222, 238, 228],
    hiCol: [248, 255, 242],
  });
}
