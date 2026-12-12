// The artist's frame 72 is expressed in the same coordinates as saved studio keys.
const contact = {
  joints: {
    '0/feet/0': [-0.92, -11.63],
    '0/knees/0': [3.65, -8.67],
    '1/move': [-0.92, 2.29],
    '1/hands/1': [27.93, -32.84],
    '0/head': [-0.46, 1.36],
    '0/elbows/0': [-3.66, 25.48],
    '0/hands/0': [-2.52, -6.65],
    '1/elbows/0': [3.26, -2.53],
    '1/hands/0': [13.65, -0.64],
    '0/hands/1': [-4.13, -4.32],
    '0/roots/0': [-4.53, -4.81],
    '0/move': [-3.19, -3.42],
    '1/roots/0': [-2.72, -0.94],
    '1/hip': [-1.37, -2.53],
    '1/roots/1': [2.73, -0.67],
    '0/hip': [0.46, 0.46],
    '1/head': [1.32, -3.68],
    '1/shoulders/0': [-1.15, -4.37],
  },
  angles: {
    '0/hands/1': -39,
    '0/hands/0': 27,
    '1/hands/0': 4,
    '0/feet/0': 62,
    '1/hip': -20,
  }
};

// These six constant offsets were part of the published seated leg drawing.
// The kneeling legs are now authored directly on the rig. Keep any distance
// the artist moved a handle relative to that old silhouette.
const seatedLegs={
  '1/feet/0':[68.12,5.34], '1/feet/1':[52.58,-1.42],
  '1/knees/0':[31.6,7.14], '1/knees/1':[8.81,12.27]
};
export function readArmbarDraft(track){
  if(track.armbarPose==='kneeling')return track;
  for(const cel of [...Object.values(track.keys),...Object.values(track.overrides??{})]){
    for(const [name,[x,y]] of Object.entries(seatedLegs)){
      const offset=cel.joints?.[name];
      if(offset)cel.joints[name]=[offset[0]-x,offset[1]-y];
    }
    for(const [name,degrees] of [['1/feet/0',-51],['1/feet/1',-67]]){
      if(Object.hasOwn(cel.angles??{},name))cel.angles[name]-=degrees;
    }
  }
  track.armbarPose='kneeling';
  return track;
}

function ease(frame, start, end) {
  const t = Math.max(0, Math.min(1, (frame - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function armbarCel(frame) {
  if (frame === 72) return contact;
  const held = ease(frame, 6, 64) * (1 - ease(frame, 96, 130));
  const reach = 0.64 + 0.36 * held;
  const joints = {};
  for (const [name, [x, y]] of Object.entries(contact.joints)) {
    // Keep the seated leg silhouette on the same side throughout the loop.
    const weight = /\/(hands|elbows)\//.test(name) ? reach : 1;
    joints[name] = [x * weight, y * weight];
  }
  // The three gloves ease away and return together between held drawings.
  const release = ease(frame, 72, 79) * (1 - ease(frame, 79, 88)) +
    0.6 * ease(frame, 88, 93) * (1 - ease(frame, 93, 99));
  for (const name of ['0/hands/0', '0/hands/1', '1/hands/0']) {
    joints[name][0] -= 2.4 * release;
    joints[name][1] += 1.2 * release;
  }
  return {joints, angles: contact.angles};
}
