// Night fight • one stereo buffer per cue. Identical seeds print identically in
// the live player and OfflineAudioContext. No fetches, recordings or shared bus.
const TAU = Math.PI * 2;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const impacts = {
  // body attack / landing (Hz), decay (ms), leather centre, snap, grit
  straight: [215, 83, 102, 1490, 4800, .67],
  hook:     [183, 66, 154, 1050, 3530, .78],
  upper:    [164, 63, 168,  680, 2650, .65],
  elbow:    [245, 86, 125, 1860, 5360, .94],
  body:     [139, 53, 182,  425, 1460, .42],
  knee:     [188, 51, 287,  630, 2260, .68],
  calf:     [264, 74, 151, 1680, 4270, .98],
  leapKick: [193, 51, 221, 1300, 3910, .91],
  front:    [146, 61, 180,  625, 2360, .57],
  pound:    [158, 58, 146,  950, 2860, .69],
  slam:     [118, 40, 332,  325, 1450, .62],
  land:     [122, 47, 190,  435, 1680, .36]
};
const ceilings = {
  edge: .37, charge: .36, brace: .20, sweep: .25, launch: .33, finish: .32, clash:.415,
  block: .285, slip: .145, dash: .185, turn: .147, fence: .355,
  ko: .394, replay: .315, roar: .175, land: .415, slam: .739,
  calf:.775, knee:.79, whip:.245, draw:.215, scuff:.252, air:.222
};
const arenas = new WeakMap();

function studio(ctx, seconds, seed, hz = ctx.sampleRate) {
  const count = Math.ceil(seconds * hz);
  const buf = ctx.createBuffer(2, count, hz);
  const l = buf.getChannelData(0), r = buf.getChannelData(1);
  let state = (Math.imul(seed | 0, 0x9e3779b1) ^ 0xa50fa297) >>> 0;
  function rnd() {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) / 4294967296;
  }
  // A short attack, followed by either exponential decay or a soft swell.
  function layer(at, span, amp, pan, attack, decay, sample, endPan = pan) {
    const start = Math.round(hz * at), size = Math.round(span * hz);
    const step = 1 / size, grow = size / Math.max(1, hz * attack);
    const k = Math.exp(-decay * step);
    for (let j = 0, env = amp; j < size && j + start < count; j++, env *= k) {
      const u = j * step, p = pan + (endPan - pan) * u;
      const y = sample(j, u) * env * Math.min(1, u * grow, (1 - u) * 8);
      l[start + j] += y * (1 - p);
      r[start + j] += y * (1 + p);
    }
  }
  // Attack and body of a damped resonator, with an independent pitch drop.
  function skin(at, span, amp, pan, from, to, attack = .001, decay = 5) {
    const k = Math.exp(-7 / (span * hz)), speed = TAU / hz;
    let phase = 0, delta = from - to;
    layer(at, span, amp, pan, attack, decay, () => {
      phase += (to + delta) * speed;
      delta *= k;
      return Math.sin(phase);
    });
  }
  // White impulses through a damped bandpass. Two products instead of an
  // oscillator per partial keep the glove, breath and cage textures separate.
  function grain(at, span, amp, pan, fc, q, attack = .0006, decay = 5, endPan = pan) {
    const w = TAU * Math.min(fc, .42 * hz) / hz;
    const alpha = Math.sin(w) / (2 * q);
    const a1 = 2 * Math.cos(w) / (1 + alpha), a2 = (alpha - 1) / (1 + alpha);
    const gain = Math.sqrt(alpha / (1 + alpha)) * 1.73;
    let y1 = 0, y2 = 0, x1 = 0, x2 = 0;
    layer(at, span, amp, pan, attack, decay, () => {
      const x = 2 * rnd() - 1;
      const y = (x - x2) * gain + a1 * y1 + a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      return y;
    }, endPan);
  }
  function print(dest, peak, when, room) {
    const dl = Math.round(.0297 * hz), dr = Math.round(.0453 * hz);
    let max = 1e-6;
    for (let i = 0; i < count; i++) {
      if (room) {
        if (i >= dl) l[i] += room * r[i - dl];
        if (i >= dr) r[i] += room * l[i - dr];
      }
      const tail = Math.min(1, (count - 1 - i) / (.009 * hz));
      l[i] = Math.tanh(l[i]) * tail;
      r[i] = Math.tanh(r[i]) * tail;
      max = Math.max(max, Math.abs(l[i]), Math.abs(r[i]));
    }
    const g = peak / max;
    for (let i = 0; i < count; i++) { l[i] *= g; r[i] *= g; }
    const source = ctx.createBufferSource();
    source.buffer = buf;
    source.connect(dest || ctx.destination);
    source.start(Math.max(0, when));
    return source;
  }
  return { rnd, skin, grain, print };
}

function crowd(s, at, span, intensity) {
  // Independent left/right banks of cheering spectators, with a few isolated claps.
  for (const side of [-1, 1]) {
    const pan = .58 * side;
    s.grain(at, span, .12 * intensity, pan, 320, 1.1, span * .15, 1.7);
    s.grain(at, span, .09 * intensity, pan, 1340, 1.3, span * .18, 1.9);
    for (let n = 0; n < 4; n++) {
      const freq = 435 + s.rnd() * 490;
      s.grain(at + s.rnd() * span * .21, span * .79, .087 * intensity,
        pan, freq, 9 + 16 * s.rnd(), span * (.10 + s.rnd() * .22), 2);
      s.skin(at + s.rnd() * span * .19, span * .81, .057 * intensity, pan,
        freq * .6, freq * .74, span * .23, 2);
    }
    for (let n = 0; n < 14; n++) {
      s.grain(at + (.1 + .75 * s.rnd()) * span, .027, .104 * intensity,
        pan, 2200 + s.rnd() * 850, 1.2);
    }
  }
}

// Absolute context time in seconds; side is the sound's position, from -1 to 1.
// Call "ko" alongside the finishing hit, not instead of it. Its attack leaves
// the glove transient clear. "roar" is a separate cue for the crowd's reaction.
export function pmSound(ctx, dest, kind, power = 3, side = 0, when = ctx?.currentTime, seed = 0) {
  if (!ctx || ctx.state === 'closed' || !Number.isFinite(when)) return null;
  const weight = clamp(Math.round(power) || 1, 1, 4), pan = .17 * clamp(side, -1, 1);
  const body = impacts[kind];
  const s = studio(ctx, kind === 'ko' ? 1.26 : kind === 'roar' ? 1.45 :
    kind==='clash'? .94 : kind==='edge'||kind==='charge'? .83 : kind==='finish'? .55 : kind==='launch'? .36 :
    kind === 'replay' ? .59 : kind === 'fence' ? .53 : body ? .17 + body[2] / 900 : .26,
    seed, kind === 'roar' ? 12000 : ctx.sampleRate);
  const {skin, grain, rnd} = s, pitch = (.962 + rnd() * .076) * (1.116 - weight * .039);
  if (body) {
    const [start, base, ms, shell, click, bite] = body;
    const len = ms / 1000, mat = kind === 'slam' || kind === 'land' || kind === 'pound';
    const low = base * pitch;
    grain(0, .014, .55 * bite, pan, click * pitch, .77, .00022);
    grain(.0008, .037, .44 * bite, pan, shell * pitch, 1.2, .00078);
    const core = kind === 'calf' ? .68 : kind === 'elbow' ? .68 : .85;
    skin(.0008, len, core, pan * .5, start * pitch, low, .0016, 4.1);
    skin(.0016, len * .55, .25, pan, start * 1.73, low * 2.14);
    grain(.003, len, .31, pan, .54 * shell, .86, .002);
    grain(.008 + rnd() * .004, .031, bite * .22, -pan, click * .65, 1.8);
    // Cloth drag, shin slap and the hollow second resonance of a body shot.
    if (kind === 'calf' || kind === 'elbow') {
      grain(.009, .073, .42, pan, shell * 1.44, 1.7, .001);
      grain(.017, .093, .24, -pan, 1070, 1.3);
      grain(.033, .047, .078, pan, 4200, 1.3);
      if(kind==='calf'){
        // Two very close transients, then the low resonance of the planted foot.
        grain(.001,.026,.59,pan,3240,1.1,.00048,4.2);
        skin(.004,.078,.37,pan,474,194,.001,4.5);
        skin(.013,.235,.52,.04,152,52,.003,4.2);
        grain(.029,.125,.26,pan*.75,321,1,.004,4.5);
      }
    } else if (kind === 'hook' || kind === 'upper') {
      grain(.004, .102, .30, pan, kind === 'hook' ? 2190 : 1090, 1.1, .014, 4.5, -pan);
    } else if (kind === 'knee' || kind === 'front' || kind === 'body') {
      skin(.023, len * .76, .39, pan, kind === 'knee' ? 187 : 157, low * 1.55, .009);
      grain(.023, .133, .18, pan, 394, 1.2, .018);
      grain(.009, .099, .075, -pan, 1650, .82, .009);
      if(kind==='knee'){
        // Keep harmonics in the small-speaker band as well as the sub.
        skin(.003,.162,.52,pan,298,128,.0019,4.4);
        grain(.006,.114,.35,pan,512,1.9,.0028,4.9);
        skin(.019,.326,.53,.02,104,43,.005,3.7);
        grain(.038,.21,.26,-pan,247,.81,.014,4);
      }
    }
    if (mat) {
      skin(.015, len * .83, .50, 0, 97, 42, .003);
      grain(.042, .125, .20, -.36, 237, .8);
      grain(.068, .084, .092, .36, 1257, 1.5);
    }
    if (weight >= 3 && kind !== 'land') {
      grain(.023, .168, .081, -.45, 845, .77, .005);
      skin(.006, .23, .11 * (weight - 2), .02, low * 1.52, low * .79, .003);
    }
  } else if(kind==='whip'||kind==='draw'){
    const cut=kind==='whip';
    grain(0,.114,.28,pan,cut?770:346,.87,.064,1.07,-pan);
    grain(.028,.092,.25,pan,cut?2850:1160,1.8,.044,1.5,-pan);
    grain(.043,.064,.41,-pan,cut?5220:610,1.61,.023,2.7);
  } else if(kind==='scuff'){
    grain(0,.127,.46,pan,712,.79,.006,4.3,pan*1.85);
    grain(.019,.139,.39,pan,1590,.92,.038,3.1,pan*2);
    skin(.065,.127,.30,.11,147,67,.003,4);
  } else if(kind==='air'){
    grain(0,.201,.45,pan,416,1.55,.019,3.8);
    grain(.018,.219,.23,pan,1220,1.2,.011,3.9,pan*.6);
    grain(.009,.094,.25,pan,2820,.74,.013,3.3);
  } else if (kind === 'block') {
    grain(0, .033, .51, pan, 2540 * pitch, 1.8);
    grain(.009, .038, .32, pan, 1450, 1.3);
    skin(.0009, .065, .36, pan, 355 * pitch, 168);
    grain(.022, .054, .17, -pan, 2780, 1.3);
  } else if (kind === 'slip' || kind === 'turn' || kind === 'dash') {
    const sweep = kind === 'slip' ? .12 : .16;
    grain(0, sweep, .23, -pan * 2, 780 * pitch, 1.6, sweep * .34, 2.4, pan * 2);
    grain(.012, sweep * .88, .17, -pan, 2640, 1, sweep * .22, 3.1, pan * 1.7);
    if (kind !== 'slip') {
      grain(.001, .064, .24, -pan, 386, .89);
      skin(.003, .079, .19, -pan, 149, 66);
      grain(.046, .095, .12, pan, 1900, 2.1);
      if (kind === 'turn') skin(.021, .076, .066, pan, 1370, 874, .012, 2.4);
    }
  } else if (kind === 'clash') {
    // Opposite corners take turns. Meet in the middle on the lightning seam.
    for(const i of [0,1]){
      const d=i?1:-1,at=i*.105;
      grain(at,.236,.31,d*.8,i?613:1430,1.12,.031,2,-.31*d);
      skin(at,.277,.56,d*.3,i?142:263,i?55:74,.004,4);
      skin(at+.023,.42,.105,d*.55,i?110:1015,i?165:880,.012,4);
    }
    grain(.17,.312,.18,0,507,1.03,.234,.84);
    grain(.396,.086,.51,0,2540,.76,.001,3.9);
    skin(.405,.474,.85,0,177,44,.005,4.2);
    skin(.418,.45,.137,-.12,705,655,.003,3.4);
    grain(.467,.378,.165,-.5,845,.84,.05,2.61,.5);
  } else if (kind === 'edge' || kind === 'charge') {
    // Two timbres for the two cut-ins. Leave the final few frames open
    // for the air tearing away from the glove or the leg.
    const hot = kind === 'edge';
    skin(.002,.285,.74,0,hot?219:129,hot?56:47,.002,4);
    grain(.002,.104,.35,pan,hot?2710:1640,1.9,.002,4,-2*pan);
    grain(.02,.56,.27,3*pan,hot?568:277,1.18,.13,2.2,-2*pan);
    skin(.082,.584,.31,-pan,hot?166:52,hot?72:96,.048,2.15);
    for(let j=0;j<3;j++){
      const tone=hot?[880,1319,1761][j]:[147,220,294][j];
      const start=hot?.073+j*.01:.078+j*.095;
      skin(start,.52-j*.068,(hot?.065:.15)/(1+.48*j),j%2?-pan:pan,
        tone*(hot?1.26:.79),tone,.004,3);
      grain(start,.09,.105,pan,tone*2.13,4.7,.008,3);
    }
    grain(.32,.39,.28,-2*pan,hot?1855:1080,1.7,.30,.37,3*pan);
    grain(.493,.204,.127,pan,3070,.81,.14,1.35,-pan);
  } else if (kind === 'brace') {
    skin(0,.14,.6,pan,137,76);
    grain(.002,.067,.25,pan,690,.76);
    grain(.035,.113,.135,pan,1810,1.84,.018);
    skin(.042,.119,.18,pan,256,109);
  } else if (kind === 'sweep' || kind === 'launch') {
    const throwoff=kind==='launch';
    const d=throwoff?.295:.181;
    grain(0,d,.48,pan*3.8,throwoff?257:449,.79,d*.44,1.61,-pan*2.6);
    grain(.026,d*.85,.29,pan*4,throwoff?836:1348,1.36,d*.31,1.05,-pan*2.5);
    grain(.04,d*.64,.09,pan*2,3550,.66,d*.16,1.64,-pan);
    if(throwoff){
      skin(.002,.237,.77,pan,163,56,.004,3);
      grain(.009,.067,.29,pan,2901,1.4);
    }
  } else if (kind === 'finish') {
    skin(.013,.469,.63,0,122,36,.026,3.71);
    grain(.012,.28,.22,pan,238,.92,.021,3.71,-pan);
    grain(.025,.365,.086,-pan,2230,1.77,.024,3.87,pan);
  } else if (kind === 'fence') {
    skin(.001, .26, .59, pan, 153, 57);
    for (let n = 0; n < 7; n++) {
      const offset = .006 + n * .007 + n * n * .0021;
      grain(offset, .079, .28 / (1 + n * .46), pan, 3370 + 700 * rnd(), 2.3);
      grain(offset + .004, .052, .22 / (1 + n * .50), -pan, 1190, 3.8);
    }
    for (const f of [264, 671, 958, 1706, 2523]) {
      skin(.014, .35, .049, pan, f * pitch, f * pitch * .986, .002);
    }
  } else if (kind === 'ko') {
    skin(.028, .74, .78, 0, 102, 36, .026, 4);
    grain(.048, .71, .18, -.33, 228, .89, .04, 4);
    grain(.056, .75, .11, .49, 512, .97, .03, 4);
    skin(.071, 1.13, .031, .23, 2878, 2851, .046, 3);
    skin(.085, 1.11, .019, -.23, 2883, 2856, .032, 3);
  } else if (kind === 'replay') {
    grain(0, .25, .22, .62, 1340, 1.8, .21, .52, -.53);
    grain(.06, .19, .14, .41, 3660, 1.1, .142, .41, -.31);
    for (const t of [.008, .096, .154, .201]) {
      grain(t, .043, .23, 0, 2430, 2.1);
      skin(t + .001, .047, .25, 0, 528, 134);
    }
    skin(.22, .30, .69, 0, 153, 47);
  } else if (kind === 'roar') {
    crowd(s, 0, 1.43, 1);
  } else return null;
  const peak = (ceilings[kind] ?? .68) * [.49, .68, .83, 1][weight - 1];
  return s.print(dest, peak, when, weight > 2 && body ? .117 : .055);
}

export function pmAmbience(ctx, dest, when = ctx?.currentTime, duration = 6, seed = 0) {
  if (!ctx || ctx.state === 'closed' || !Number.isFinite(when) ||
      !Number.isFinite(duration) || duration < .05) return null;
  // Distant murmur fits under 5 kHz. Reuse a short seamless stereo bed instead
  // of synthesising a multi-second crowd on every scene change or seek.
  let buffer = arenas.get(ctx);
  if (!buffer) {
    const rate = 12000, span = 3.91, n = Math.ceil(rate * span);
    buffer = ctx.createBuffer(2, n, rate);
    let state = 0x87c1f9;
    for (let channel = 0; channel < 2; channel++) {
      const dst = buffer.getChannelData(channel);
      let breath = 0, air = 0, rumble = 0, last = 0, before = 0;
      for (let i = 0; i < n; i++) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        const input = state / 2147483648 - 1;
        air += .42 * (input - air);
        breath += .084 * (air - breath);
        rumble += .014 * (breath - rumble);
        const note = .052 * input + 1.819 * last - .932 * before;
        before = last; last = note;
        const phase = TAU * i / n;
        const swell = .52 + .14 * Math.sin(phase * 2) + .08 * Math.sin(phase * 5 + channel);
        const edge = Math.min(1, i / 66, (n - 1 - i) / 66);
        dst[i] = .117 * edge * swell * (breath - rumble + .29 * air + note * .43);
      }
    }
    arenas.set(ctx, buffer);
  }
  const source = ctx.createBufferSource(), fade = ctx.createGain();
  source.buffer = buffer;
  source.loop = true;
  const start = Math.max(0, when), end = start + duration;
  fade.gain.setValueAtTime(0, start);
  fade.gain.linearRampToValueAtTime(1, start + Math.min(.09, duration * .24));
  fade.gain.setValueAtTime(1, end - Math.min(.22, duration * .40));
  fade.gain.linearRampToValueAtTime(0, end);
  source.connect(fade).connect(dest || ctx.destination);
  source.start(start, (Math.imul(seed, 0x9e3779b1) >>> 0) * buffer.duration / 4294967296);
  source.stop(end);
  return source;
}
