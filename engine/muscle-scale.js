// Shared conversion between skeletal-muscle kilograms and the units used by the pixel rig.
export const MUSCLE_FLOOR=.40,MUSCLE_TOP=.60;
const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
export const realShare=old=>MUSCLE_FLOOR+(old-.30)*(MUSCLE_TOP-MUSCLE_FLOOR)/.26;
// The drawings were tuned on that older scale. Real kilograms go back onto it only where a body is drawn
// (art.js lookOf, the look in career.js fight profiles), measured on the frame so a cut keeps the muscle.
export const drawnMuscle=(muscle,frame)=>Math.round(frame*clamp(.30+(muscle/frame-MUSCLE_FLOOR)*.26/(MUSCLE_TOP-MUSCLE_FLOOR),.24,.58)*10)/10;
