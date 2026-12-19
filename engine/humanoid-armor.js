// humanoid-armor.js — Authentic Hardware Shell, Actuator, OLED & Textile Body Detailing for All 11 New Humanoids
// Draws strictly inside existing limb/torso skin pixels via PixelLayer.inkShape() so silhouettes & 1px outlines NEVER bulge!
import {
  ENGINEAI_T800,
  UNITREE_H1_2,
  ENGINEAI_SE01,
  APOLLO,
  FIGURE_02,
  OPTIMUS,
  DIGIT,
  WALKER_S2,
  UNITREE_G1,
  ONE_X_NEO,
  AMECA,
} from './signature-looks.js?v=20261219_224021_gemini';

function packHex(hex) {
  const n = parseInt(hex, 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
}

const C = {
  // Metals & structural darks
  obsidian: packHex('0d1018'),
  dark:     packHex('1b2130'),
  slate:    packHex('313b4f'),
  steel:    packHex('55647d'),
  silver:   packHex('9cb0cc'),
  white:    packHex('edf3fa'),
  spec:     packHex('f8fbff'),
  // Brand LED & Chassis accents
  cyan:     packHex('22d3ee'),
  cyanDim:  packHex('0891b2'),
  blue:     packHex('3b82f6'),
  blueHi:   packHex('93c5fd'),
  crimson:  packHex('f43f5e'),
  amber:    packHex('f59e0b'),
  // Agility Digit iconic TEAL warehouse torso carapace
  tealDark: packHex('0f5956'),
  tealMid:  packHex('0d9488'),
  tealHi:   packHex('2dd4bf'),
  tealSpec: packHex('99f6e4'),
  // 1X NEO soft knitted oatmeal/beige textile folds
  knitDark: packHex('6b5e52'),
  knitMid:  packHex('8c7c6d'),
  knitHi:   packHex('e3d7c8'),
  // Ameca studio translucent-grey & white linkages
  amDark:   packHex('2f3542'),
  amMid:    packHex('687080'),
  amWhite:  packHex('e8ecf2'),
};

export function drawHumanoidUpperArmArmor(skin, id, upper, out) {
  switch (id) {
    case ENGINEAI_T800:
      // Angular Mg-Al combat pauldron + cyan seam + dark hydraulic elbow cap
      skin.inkShape(0, [-.05, -3.1, .34, -3.0, .38, 2.8, -.05, 2.8], upper, C.dark, out);
      skin.inkShape(1, [.28, -2.5, .28, 2.4], upper, C.cyan, out);
      skin.inkShape(0, [.78, -2.5, 1.02, -2.4, 1.02, 2.4, .78, 2.5], upper, C.obsidian, out);
      skin.inkShape(1, [.44, -2.2, .72, -2.1], upper, C.silver, out);
      return true;
    case UNITREE_H1_2:
      // Exposed black skeleton with brushed-silver rotary shoulder & elbow motor rings
      skin.inkShape(0, [-.04, -2.9, .24, -2.9, .26, 2.8, -.04, 2.8], upper, C.obsidian, out);
      skin.inkShape(0, [.04, -1.8, .20, -1.8, .20, 1.8, .04, 1.8], upper, C.steel, out);
      skin.inkShape(1, [.34, -1.8, .72, -1.7], upper, C.blue, out);
      skin.inkShape(0, [.80, -2.4, 1.02, -2.3, 1.02, 2.3, .80, 2.4], upper, C.steel, out);
      return true;
    case ENGINEAI_SE01:
    case UNITREE_G1:
      // Sleek silver-white shell with matte-black inner joint pods & ice-blue micro-trim
      skin.inkShape(0, [-.04, -2.8, .22, -2.8, .24, 2.7, -.04, 2.7], upper, C.dark, out);
      skin.inkShape(0, [.80, -2.4, 1.02, -2.3, 1.02, 2.3, .80, 2.4], upper, C.dark, out);
      skin.inkShape(1, [.34, -2.1, .70, -2.0], upper, C.spec, out);
      skin.inkShape(1, [.42, 0.2, .68, 0.2], upper, C.cyanDim, out);
      return true;
    case APOLLO:
    case WALKER_S2:
      // White industrial composite armor with heavy dark-slate rotary joint caps
      skin.inkShape(0, [-.04, -2.9, .26, -2.9, .28, 2.8, -.04, 2.8], upper, C.dark, out);
      skin.inkShape(0, [.05, -1.6, .20, -1.6, .20, 1.6, .05, 1.6], upper, C.slate, out);
      skin.inkShape(0, [.78, -2.4, 1.02, -2.3, 1.02, 2.3, .78, 2.4], upper, C.dark, out);
      skin.inkShape(1, [.36, -2.2, .72, -2.1], upper, C.spec, out);
      return true;
    case FIGURE_02:
      // Seamless obsidian stealth sleeve with subtle gunmetal bevel seam
      skin.inkShape(0, [-.04, -2.8, .20, -2.8, .22, 2.7, -.04, 2.7], upper, C.obsidian, out);
      skin.inkShape(1, [.28, -2.1, .76, -2.0], upper, C.steel, out);
      skin.inkShape(0, [.82, -2.3, 1.02, -2.2, 1.02, 2.2, .82, 2.3], upper, C.obsidian, out);
      return true;
    case OPTIMUS:
      // Tesla satin pearl-white upper arm + stark matte-black shoulder & elbow ball joints
      skin.inkShape(0, [-.04, -2.9, .26, -2.9, .28, 2.8, -.04, 2.8], upper, C.obsidian, out);
      skin.inkShape(0, [.78, -2.4, 1.02, -2.3, 1.02, 2.3, .78, 2.4], upper, C.obsidian, out);
      skin.inkShape(1, [.36, -2.2, .70, -2.1], upper, C.spec, out);
      return true;
    case DIGIT:
      // Slender dark carbon arm with bright teal shoulder pivot accent!
      skin.inkShape(0, [-.04, -2.8, .26, -2.8, .28, 2.7, -.04, 2.7], upper, C.tealMid, out);
      skin.inkShape(1, [.04, -2.0, .20, -2.0], upper, C.tealHi, out);
      skin.inkShape(0, [.80, -2.3, 1.02, -2.2, 1.02, 2.2, .80, 2.3], upper, C.obsidian, out);
      return true;
    case ONE_X_NEO:
      // Cozy knitted soft-fabric sweater sleeve crease (zero harsh black joints!)
      skin.inkShape(1, [.16, -2.4, .18, 2.4], upper, C.knitMid, out);
      skin.inkShape(1, [.48, -2.0, .50, 2.0], upper, C.knitHi, out);
      skin.inkShape(1, [.82, -2.1, .84, 2.1], upper, C.knitDark, out);
      return true;
    case AMECA:
      // White contoured upper-arm shell over exposed dark-grey studio shoulder joint
      skin.inkShape(0, [-.04, -2.8, .24, -2.8, .24, 2.7, -.04, 2.7], upper, C.amDark, out);
      skin.inkShape(0, [.26, -2.3, .76, -2.2, .76, 2.1, .26, 2.2], upper, C.amWhite, out);
      skin.inkShape(0, [.80, -2.3, 1.02, -2.2, 1.02, 2.2, .80, 2.3], upper, C.amDark, out);
      return true;
    default:
      return false;
  }
}

export function drawHumanoidForearmArmor(skin, id, lower, out) {
  switch (id) {
    case ENGINEAI_T800:
      skin.inkShape(0, [-.02, -2.2, .22, -2.1, .24, 2.1, -.02, 2.2], lower, C.obsidian, out);
      skin.inkShape(0, [.76, -1.9, 1.02, -1.8, 1.02, 1.8, .76, 1.9], lower, C.obsidian, out);
      skin.inkShape(1, [.28, -1.6, .72, -1.5], lower, C.cyan, out);
      return true;
    case UNITREE_H1_2:
      skin.inkShape(0, [-.02, -2.1, .22, -2.0, .22, 2.0, -.02, 2.1], lower, C.steel, out);
      skin.inkShape(0, [.78, -1.8, 1.02, -1.8, 1.02, 1.8, .78, 1.8], lower, C.obsidian, out);
      skin.inkShape(1, [.26, -1.4, .74, -1.4], lower, C.silver, out);
      return true;
    case ENGINEAI_SE01:
    case APOLLO:
    case OPTIMUS:
    case WALKER_S2:
    case UNITREE_G1:
      skin.inkShape(0, [-.02, -2.1, .20, -2.0, .20, 2.0, -.02, 2.1], lower, C.dark, out);
      skin.inkShape(0, [.78, -1.8, 1.02, -1.7, 1.02, 1.7, .78, 1.8], lower, C.dark, out);
      skin.inkShape(1, [.26, -1.6, .74, -1.5], lower, C.spec, out);
      return true;
    case FIGURE_02:
      skin.inkShape(0, [-.02, -2.1, .18, -2.0, .18, 2.0, -.02, 2.1], lower, C.obsidian, out);
      skin.inkShape(1, [.24, -1.5, .78, -1.4], lower, C.steel, out);
      return true;
    case DIGIT:
      skin.inkShape(0, [-.02, -2.1, .20, -2.0, .20, 2.0, -.02, 2.1], lower, C.obsidian, out);
      skin.inkShape(1, [.26, -1.5, .74, -1.4], lower, C.tealHi, out);
      return true;
    case ONE_X_NEO:
      // Ribbed knitted wrist cuff
      skin.inkShape(0, [.76, -1.9, .98, -1.8, .98, 1.8, .76, 1.9], lower, C.knitMid, out);
      skin.inkShape(1, [.82, -1.7, .82, 1.7], lower, C.knitDark, out);
      return true;
    case AMECA:
      skin.inkShape(0, [.18, -1.9, .76, -1.8, .76, 1.8, .18, 1.9], lower, C.amWhite, out);
      skin.inkShape(0, [.78, -1.8, 1.02, -1.7, 1.02, 1.7, .78, 1.8], lower, C.amDark, out);
      return true;
    default:
      return false;
  }
}

export function drawHumanoidTorsoArmor(pen, id, rearTorso, abdomen, out) {
  switch (id) {
    case ENGINEAI_T800:
      // Angular dark-gunmetal combat armor chestplate + glowing cyan reactor chevron + dark waist pistons
      if (!rearTorso) {
        pen.inkShape(0, [-7.2, -21.0, 7.2, -21.0, 6.4, -10.8, 3.8, -7.8, -3.8, -7.8, -6.4, -10.8], abdomen, C.dark, out);
        pen.inkShape(0, [-5.4, -19.8, 5.4, -19.8, 4.8, -12.0, -4.8, -12.0], abdomen, C.obsidian, out);
        pen.inkShape(0, [-3.6, -16.8, 3.6, -16.8, 2.2, -14.8, -2.2, -14.8], abdomen, C.cyan, out);
        pen.inkShape(1, [-6.6, -21.2, 6.6, -21.2], abdomen, C.silver, out);
        pen.inkShape(0, [-4.8, -7.2, 4.8, -7.2, 4.4, -2.0, -4.4, -2.0], abdomen, C.obsidian, out);
        pen.inkShape(1, [-3.0, -4.6, 3.0, -4.6], abdomen, C.steel, out);
      } else {
        pen.inkShape(0, [-6.8, -20.8, 6.8, -20.8, 5.8, -8.2, -5.8, -8.2], abdomen, C.dark, out);
        pen.inkShape(0, [-3.6, -19.0, 3.6, -19.0, 3.0, -9.8, -3.0, -9.8], abdomen, C.obsidian, out);
        pen.inkShape(1, [0.0, -18.2, 0.0, -10.6], abdomen, C.cyan, out);
        pen.inkShape(0, [-4.8, -7.2, 4.8, -7.2, 4.4, -2.0, -4.4, -2.0], abdomen, C.obsidian, out);
      }
      return true;

    case UNITREE_H1_2:
      // Exposed industrial black skeleton torso + silver structural ribs + glowing blue sensor bar
      if (!rearTorso) {
        pen.inkShape(0, [-6.2, -20.6, 6.2, -20.6, 5.4, -8.2, -5.4, -8.2], abdomen, C.obsidian, out);
        pen.inkShape(1, [-5.2, -18.6, 5.2, -18.6], abdomen, C.steel, out);
        pen.inkShape(0, [-3.6, -16.6, 3.6, -16.6, 3.6, -15.2, -3.6, -15.2], abdomen, C.blue, out);
        pen.inkShape(1, [-2.8, -16.0, 2.8, -16.0], abdomen, C.blueHi, out);
        pen.inkShape(0, [-4.4, -12.6, 4.4, -12.6, 4.0, -8.8, -4.0, -8.8], abdomen, C.dark, out);
        pen.inkShape(1, [-4.0, -5.2, 4.0, -5.2], abdomen, C.silver, out);
      } else {
        pen.inkShape(0, [-6.0, -20.4, 6.0, -20.4, 5.2, -8.4, -5.2, -8.4], abdomen, C.obsidian, out);
        pen.inkShape(0, [-4.2, -18.8, 4.2, -18.8, 3.8, -10.4, -3.8, -10.4], abdomen, C.slate, out);
        pen.inkShape(1, [-2.8, -15.4, 2.8, -15.4], abdomen, C.blue, out);
      }
      return true;

    case ENGINEAI_SE01:
      // Sleek brushed silver-white aerodynamic shell over black inner waist & cyan center seam
      if (!rearTorso) {
        pen.inkShape(0, [-6.4, -20.8, 6.4, -20.8, 5.4, -10.6, -5.4, -10.6], abdomen, C.white, out);
        pen.inkShape(0, [-2.4, -19.6, 2.4, -19.6, 1.8, -12.4, -1.8, -12.4], abdomen, C.dark, out);
        pen.inkShape(1, [0.0, -18.4, 0.0, -13.2], abdomen, C.cyan, out);
        pen.inkShape(0, [-5.0, -9.8, 5.0, -9.8, 4.4, -2.0, -4.4, -2.0], abdomen, C.dark, out);
      } else {
        pen.inkShape(0, [-6.2, -20.6, 6.2, -20.6, 5.2, -10.6, -5.2, -10.6], abdomen, C.white, out);
        pen.inkShape(0, [-3.0, -19.2, 3.0, -19.2, 2.6, -11.4, -2.6, -11.4], abdomen, C.slate, out);
        pen.inkShape(0, [-4.8, -9.8, 4.8, -9.8, 4.4, -2.0, -4.4, -2.0], abdomen, C.dark, out);
      }
      return true;

    case APOLLO:
      // Iconic Apptronik Apollo: Clean white chest shell framing a dark OLED status display with glowing cyan bar!
      if (!rearTorso) {
        pen.inkShape(0, [-7.2, -21.0, 7.2, -21.0, 6.4, -9.0, -6.4, -9.0], abdomen, C.white, out);
        pen.inkShape(0, [-4.6, -18.8, 4.6, -18.8, 4.4, -12.6, -4.4, -12.6], abdomen, C.obsidian, out);
        pen.inkShape(0, [-3.4, -16.2, 3.4, -16.2, 3.4, -14.8, -3.4, -14.8], abdomen, C.cyan, out);
        pen.inkShape(1, [-2.6, -17.4, 1.4, -17.4], abdomen, C.spec, out);
        pen.inkShape(0, [-5.6, -8.4, 5.6, -8.4, 5.0, -2.0, -5.0, -2.0], abdomen, C.dark, out);
      } else {
        pen.inkShape(0, [-6.8, -20.8, 6.8, -20.8, 6.0, -9.0, -6.0, -9.0], abdomen, C.white, out);
        pen.inkShape(0, [-4.4, -19.0, 4.4, -19.0, 4.0, -10.4, -4.0, -10.4], abdomen, C.slate, out);
        pen.inkShape(1, [-2.8, -14.8, 2.8, -14.8], abdomen, C.cyan, out);
        pen.inkShape(0, [-5.4, -8.4, 5.4, -8.4, 4.8, -2.0, -4.8, -2.0], abdomen, C.dark, out);
      }
      return true;

    case FIGURE_02:
      // Iconic seamless matte obsidian-black monolithic torso with crisp dark-silver bevel seams
      if (!rearTorso) {
        pen.inkShape(0, [-6.8, -21.0, 6.8, -21.0, 5.8, -8.4, -5.8, -8.4], abdomen, C.obsidian, out);
        pen.inkShape(0, [-5.2, -19.8, 5.2, -19.8, 4.4, -10.4, -4.4, -10.4], abdomen, C.dark, out);
        pen.inkShape(1, [-5.2, -19.6, 5.2, -19.6], abdomen, C.steel, out);
        pen.inkShape(1, [0.0, -18.8, 0.0, -10.8], abdomen, C.obsidian, out);
        pen.inkShape(0, [-5.0, -7.8, 5.0, -7.8, 4.6, -2.0, -4.6, -2.0], abdomen, C.obsidian, out);
      } else {
        pen.inkShape(0, [-6.6, -20.8, 6.6, -20.8, 5.6, -8.4, -5.6, -8.4], abdomen, C.obsidian, out);
        pen.inkShape(1, [-4.4, -18.6, 4.4, -18.6], abdomen, C.steel, out);
      }
      return true;

    case OPTIMUS:
      // Iconic Tesla Optimus Gen 2: Clean satin pearl-white sculpted upper chest shell + stark jet-black waist/abdomen!
      if (!rearTorso) {
        pen.inkShape(0, [-7.0, -21.2, 7.0, -21.2, 5.8, -11.2, -5.8, -11.2], abdomen, C.spec, out);
        pen.inkShape(1, [-5.6, -20.2, 5.6, -20.2], abdomen, C.white, out);
        pen.inkShape(1, [-1.8, -17.4, 1.8, -17.4], abdomen, C.slate, out); // subtle minimal Tesla emblem mark
        pen.inkShape(1, [0.0, -17.4, 0.0, -14.8], abdomen, C.slate, out);
        pen.inkShape(0, [-5.4, -10.8, 5.4, -10.8, 4.6, -1.8, -4.6, -1.8], abdomen, C.obsidian, out);
        pen.inkShape(1, [-3.6, -7.4, 3.6, -7.4], abdomen, C.slate, out);
      } else {
        pen.inkShape(0, [-6.8, -21.0, 6.8, -21.0, 5.6, -11.2, -5.6, -11.2], abdomen, C.spec, out);
        pen.inkShape(0, [-5.2, -10.8, 5.2, -10.8, 4.4, -1.8, -4.4, -1.8], abdomen, C.obsidian, out);
      }
      return true;

    case DIGIT:
      // Unmistakable Agility Digit V4: VIBRANT BRIGHT TEAL warehouse torso shell + dark charcoal bumpers!
      if (!rearTorso) {
        pen.inkShape(0, [-7.6, -21.4, 7.6, -21.4, 6.8, -6.2, -6.8, -6.2], abdomen, C.tealMid, out);
        pen.inkShape(0, [-6.4, -20.4, 6.4, -20.4, 5.8, -13.0, -5.8, -13.0], abdomen, C.tealHi, out);
        pen.inkShape(1, [-5.8, -20.2, 5.8, -20.2], abdomen, C.tealSpec, out);
        pen.inkShape(0, [-4.2, -11.8, 4.2, -11.8, 3.8, -7.2, -3.8, -7.2], abdomen, C.tealDark, out);
        pen.inkShape(0, [-5.0, -6.0, 5.0, -6.0, 4.6, -1.8, -4.6, -1.8], abdomen, C.obsidian, out);
      } else {
        pen.inkShape(0, [-7.4, -21.2, 7.4, -21.2, 6.6, -6.2, -6.6, -6.2], abdomen, C.tealMid, out);
        pen.inkShape(0, [-4.8, -19.2, 4.8, -19.2, 4.4, -8.4, -4.4, -8.4], abdomen, C.tealDark, out);
        pen.inkShape(1, [-3.4, -16.2, 3.4, -16.2], abdomen, C.tealSpec, out);
        pen.inkShape(0, [-5.0, -6.0, 5.0, -6.0, 4.6, -1.8, -4.6, -1.8], abdomen, C.obsidian, out);
      }
      return true;

    case WALKER_S2:
      // UBTECH Walker S2: Glossy white chest armor flanking piano-black central core + twin cyan LED strips + rear hot-swap pack!
      if (!rearTorso) {
        pen.inkShape(0, [-7.2, -21.0, 7.2, -21.0, 6.4, -9.2, -6.4, -9.2], abdomen, C.white, out);
        pen.inkShape(0, [-3.4, -19.8, 3.4, -19.8, 2.8, -10.8, -2.8, -10.8], abdomen, C.obsidian, out);
        pen.inkShape(1, [-1.8, -18.2, -1.8, -12.4], abdomen, C.cyan, out);
        pen.inkShape(1, [1.8, -18.2, 1.8, -12.4], abdomen, C.cyan, out);
        pen.inkShape(0, [-5.4, -8.6, 5.4, -8.6, 4.8, -2.0, -4.8, -2.0], abdomen, C.dark, out);
      } else {
        // Signature rear dual hot-swap battery pack!
        pen.inkShape(0, [-6.8, -20.8, 6.8, -20.8, 6.0, -9.0, -6.0, -9.0], abdomen, C.white, out);
        pen.inkShape(0, [-4.8, -19.2, -0.6, -19.2, -0.6, -10.4, -4.8, -10.4], abdomen, C.dark, out);
        pen.inkShape(0, [0.6, -19.2, 4.8, -19.2, 4.8, -10.4, 0.6, -10.4], abdomen, C.dark, out);
        pen.inkShape(1, [-2.7, -17.6, -2.7, -12.0], abdomen, C.cyan, out);
        pen.inkShape(1, [2.7, -17.6, 2.7, -12.0], abdomen, C.cyan, out);
      }
      return true;

    case UNITREE_G1:
      // Compact brushed silver-grey chest plate + dark sensor band + glowing cyan core dot
      if (!rearTorso) {
        pen.inkShape(0, [-6.4, -20.6, 6.4, -20.6, 5.6, -9.6, -5.6, -9.6], abdomen, C.white, out);
        pen.inkShape(0, [-4.8, -17.8, 4.8, -17.8, 4.2, -14.2, -4.2, -14.2], abdomen, C.obsidian, out);
        pen.inkShape(0, [-1.4, -16.8, 1.4, -16.8, 1.4, -15.2, -1.4, -15.2], abdomen, C.cyan, out);
        pen.inkShape(0, [-5.0, -9.0, 5.0, -9.0, 4.4, -2.0, -4.4, -2.0], abdomen, C.dark, out);
      } else {
        pen.inkShape(0, [-6.2, -20.4, 6.2, -20.4, 5.4, -9.6, -5.4, -9.6], abdomen, C.silver, out);
        pen.inkShape(0, [-3.6, -18.4, 3.6, -18.4, 3.2, -11.4, -3.2, -11.4], abdomen, C.dark, out);
      }
      return true;

    case ONE_X_NEO:
      // Cozy warm beige/cream knitted home jumpsuit with subtle crewneck collar & soft vertical knit folds!
      pen.inkShape(1, [-5.6, -20.6, 0.0, -18.8, 5.6, -20.6], abdomen, C.knitDark, out);
      pen.inkShape(1, [-4.2, -17.0, -3.8, -6.2], abdomen, C.knitMid, out);
      pen.inkShape(1, [4.2, -17.0, 3.8, -6.2], abdomen, C.knitMid, out);
      pen.inkShape(1, [0.0, -18.2, 0.0, -5.8], abdomen, C.knitHi, out);
      pen.inkShape(0, [-6.0, -5.2, 6.0, -5.2, 5.6, -2.6, -5.6, -2.6], abdomen, C.knitMid, out);
      return true;

    case AMECA:
      // Engineered Arts Ameca: White contoured studio chestplate over clear/grey ribbed inner mechanical torso!
      if (!rearTorso) {
        pen.inkShape(0, [-6.8, -21.0, 6.8, -21.0, 5.8, -11.8, -5.8, -11.8], abdomen, C.amWhite, out);
        pen.inkShape(1, [-4.6, -19.4, 4.6, -19.4], abdomen, C.amMid, out);
        pen.inkShape(0, [-5.0, -11.2, 5.0, -11.2, 4.4, -2.2, -4.4, -2.2], abdomen, C.amDark, out);
        pen.inkShape(1, [-3.6, -8.4, 3.6, -8.4], abdomen, C.amMid, out);
        pen.inkShape(1, [-3.4, -5.4, 3.4, -5.4], abdomen, C.amMid, out);
      } else {
        pen.inkShape(0, [-6.4, -20.8, 6.4, -20.8, 5.4, -11.6, -5.4, -11.6], abdomen, C.amWhite, out);
        pen.inkShape(1, [0.0, -20.0, 0.0, -3.0], abdomen, C.amMid, out);
        pen.inkShape(0, [-4.8, -11.0, 4.8, -11.0, 4.2, -2.2, -4.2, -2.2], abdomen, C.amDark, out);
      }
      return true;

    default:
      return false;
  }
}

export function drawHumanoidThighArmor(skin, id, upper, pal) {
  switch (id) {
    case ENGINEAI_T800:
      skin.inkShape(0, [.02, -3.0, .26, -3.0, .28, 2.8, .02, 2.8], upper, C.obsidian, pal);
      skin.inkShape(0, [.72, -3.1, 1.02, -2.8, 1.02, 2.8, .72, 3.1], upper, C.dark, pal);
      skin.inkShape(1, [.36, -2.4, .66, -2.2], upper, C.cyan, pal);
      return true;
    case UNITREE_H1_2:
      // Iconic giant silver-ring 360 N·m hip & knee circular torque actuators!
      skin.inkShape(0, [.02, -3.1, .28, -3.1, .30, 3.0, .02, 3.0], upper, C.steel, pal);
      skin.inkShape(0, [.70, -3.2, 1.02, -2.8, 1.02, 2.8, .70, 3.2], upper, C.steel, pal);
      skin.inkShape(0, [.78, -2.0, .96, -1.8, .96, 1.8, .78, 2.0], upper, C.obsidian, pal);
      return true;
    case DIGIT:
      skin.inkShape(0, [.02, -2.9, .24, -2.9, .26, 2.8, .02, 2.8], upper, C.tealMid, pal);
      skin.inkShape(0, [.76, -2.9, 1.02, -2.7, 1.02, 2.7, .76, 2.9], upper, C.obsidian, pal);
      return true;
    case ONE_X_NEO:
      // Seamless knit trouser fold
      skin.inkShape(1, [.48, -2.4, .92, -2.0], upper, C.knitHi, pal);
      skin.inkShape(1, [.54, 1.8, .94, 1.6], upper, C.knitDark, pal);
      return true;
    case ENGINEAI_SE01:
    case APOLLO:
    case FIGURE_02:
    case OPTIMUS:
    case WALKER_S2:
    case UNITREE_G1:
    case AMECA:
      skin.inkShape(0, [.74, -3.0, 1.02, -2.7, 1.02, 2.7, .74, 3.0], upper, C.dark, pal);
      skin.inkShape(1, [.36, -2.3, .68, -2.1], upper, id === FIGURE_02 ? C.steel : C.spec, pal);
      return true;
    default:
      return false;
  }
}

export function drawHumanoidCalfArmor(skin, id, lower, pal) {
  switch (id) {
    case ENGINEAI_T800:
      skin.inkShape(0, [.08, -2.6, .78, -2.2, .80, 1.8, .10, 2.3], lower, C.obsidian, pal);
      skin.inkShape(1, [.20, -1.8, .70, -1.5], lower, C.cyan, pal);
      skin.inkShape(0, [.82, -1.7, 1.02, -1.6, 1.02, 1.6, .82, 1.7], lower, C.dark, pal);
      return true;
    case UNITREE_H1_2:
      // 360 N·m high-torque carbon shin struts + silver ankle servo
      skin.inkShape(0, [.06, -2.5, .78, -2.1, .80, 1.9, .08, 2.2], lower, C.obsidian, pal);
      skin.inkShape(1, [.18, -1.9, .72, -1.6], lower, C.blue, pal);
      skin.inkShape(0, [.80, -1.8, 1.02, -1.6, 1.02, 1.6, .80, 1.8], lower, C.steel, pal);
      return true;
    case DIGIT:
      // Avian/crane hydraulic twin-strut calf detailing with bright teal accent!
      skin.inkShape(0, [.08, -2.5, .80, -2.0, .80, 1.8, .10, 2.2], lower, C.obsidian, pal);
      skin.inkShape(1, [.16, -2.0, .76, -1.5], lower, C.tealHi, pal);
      skin.inkShape(1, [.22, 0.8, .74, 0.6], lower, C.silver, pal);
      return true;
    case ONE_X_NEO:
      // Soft knit ribbed ankle cuff above minimalist beige slipper foot
      skin.inkShape(0, [.78, -2.0, .96, -1.9, .96, 1.9, .78, 2.0], lower, C.knitMid, pal);
      skin.inkShape(1, [.18, -1.8, .72, -1.5], lower, C.knitHi, pal);
      return true;
    case OPTIMUS:
    case APOLLO:
    case WALKER_S2:
    case ENGINEAI_SE01:
    case UNITREE_G1:
    case FIGURE_02:
    case AMECA:
      skin.inkShape(0, [.10, -2.4, .76, -2.0, .78, 1.7, .12, 2.1], lower, id === AMECA ? C.amWhite : C.dark, pal);
      skin.inkShape(1, [.20, -1.8, .68, -1.5], lower, id === FIGURE_02 ? C.steel : C.silver, pal);
      skin.inkShape(0, [.82, -1.6, 1.02, -1.5, 1.02, 1.5, .82, 1.6], lower, C.obsidian, pal);
      return true;
    default:
      return false;
  }
}
