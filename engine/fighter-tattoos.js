// fighter-tattoos.js — Authentic real-fighter healed-ink body tattoos (ZERO neck tattoos!)
// Draws strictly inside existing limb/torso skin pixels via PixelLayer.inkShape() so silhouettes & 1px outlines NEVER bulge.
import {
  PEREIRA,
  JON_JONES,
  EDDIE_HALL,
  SHAQ,
  ASPINALL,
  OLIVEIRA,
  LOPES,
  ATLAS,
  MR_SATAN,
  DUMMY,
  YUJIRO,
  MADONGSEOK,
  BRUCE_LEE,
  HWANG_INSU,
  ADULT_GON,
  KIM_JONG_UN,
  TRUMP,
  ADESANYA,
  PARK_JUNYONG,
  CARLOS_PRATES,
  MICHAEL_MORALES,
  ILIA_TOPURIA,
  ISLAM_MAKHACHEV,
  KHABIB_NURMAGOMEDOV,
  CONOR_MCGREGOR,
  CIRYL_GANE,
  KR_AVG_MALE,
} from './signature-looks.js?v=20261219_224021_gemini';
import {
  drawHumanoidUpperArmArmor,
  drawHumanoidForearmArmor,
  drawHumanoidTorsoArmor,
  drawHumanoidThighArmor,
  drawHumanoidCalfArmor,
} from './humanoid-armor.js?v=20261219_224021_gemini';

function packHex(hex) {
  const n = parseInt(hex, 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
}
const ATLAS_DARK = packHex('222732');
const ATLAS_SLATE = packHex('394252');
const ATLAS_STEEL = packHex('596578');
const ATLAS_AMBER = packHex('f59e0b');
const ATLAS_SPEC = packHex('eef5ff');

// Mr. Satan iconic martial-arts gi, chest hair, gold World Champion belt & wrestling boots
const SATAN_GI_DARK = packHex('3f1c14');
const SATAN_GI_MID = packHex('662d20');
const SATAN_GI_HI = packHex('8a4230');
const SATAN_CREAM = packHex('f2e5ce');
const SATAN_CAPE = packHex('9e242c');
const SATAN_GOLD = packHex('e5b324');
const SATAN_GOLD_HI = packHex('fff08a');
const SATAN_HAIR = packHex('221d32');
const SATAN_BOOT_DARK = packHex('2a1612');
const SATAN_BOOT_MID = packHex('52271d');

// MMA Training / Crash-Test Dummy stitched seams & yellow-black target markers
const DUMMY_SEAM = packHex('252b36');
const DUMMY_PANEL = packHex('424a59');
const DUMMY_YELLOW = packHex('eab308');
const DUMMY_YEL_HI = packHex('fef08a');
const DUMMY_BLACK = packHex('181c24');

// Yujiro Hanma ("The Ogre"): Shirtless 3D Sculpted Demon-Back + Classic White Cloth Waist Wrap + Black Kung-Fu Trousers
const YUJIRO_PANTS_DARK = packHex('12151f');
const YUJIRO_PANTS_MID = packHex('1f2433');
const YUJIRO_PANTS_HI = packHex('343d54');
const YUJIRO_SASH_DARK = packHex('7c8799');
const YUJIRO_SASH_MID = packHex('cbd5e1');
const YUJIRO_SASH_HI = packHex('f8fafc');
const YUJIRO_MUSCLE_VOID = packHex('3b170e');
const YUJIRO_MUSCLE_DEEP = packHex('5b2819');
const YUJIRO_MUSCLE_MID = packHex('7c3c26');
const YUJIRO_MUSCLE_HI = packHex('f5be84');

// Adult Gon Freecss (곤육맨 · HxH Ep. 131 / Bandai HG 43cm & Ichiban Kuji 1m):
// Stretched ultra-cropped Hunter-Green sleeveless tank top (exposing shredded 6-pack abs!) + orange-gold hem trim + tall green laced boots
const GON_TANK_DARK = packHex('0b381f');
const GON_TANK_MID = packHex('155c35');
const GON_TANK_HI = packHex('25824d');
const GON_TRIM_ORANGE = packHex('e66a1e');
const GON_TRIM_CREAM = packHex('f5f0dc');
const GON_ABS_DEEP = packHex('6e3824');
const GON_ABS_MID = packHex('925137');
const GON_ABS_HI = packHex('f8c8a2');
const GON_BOOT_DARK = packHex('0b301b');
const GON_BOOT_MID = packHex('14522f');
const GON_BOOT_HI = packHex('247546');

// Kim Jong-un (16-bit arcade parody): Obsidian black Mao tunic suit, central buttons, red lapel pin, crisp white dress cuffs & wide black dress trousers
const KIM_SUIT_DARK = packHex('10131c');
const KIM_SUIT_MID = packHex('1c212f');
const KIM_SUIT_HI = packHex('30384d');
const KIM_BTN = packHex('525e78');
const KIM_CUFF_WHITE = packHex('eef2f7');
const KIM_PIN_RED = packHex('dc2626');
const KIM_PIN_GOLD = packHex('fbbf24');

// Donald Trump (16-bit arcade parody): Deep tailored navy-blue business suit, crisp white V-shirt, ICONIC EXTRA-LONG BRIGHT RED POWER TIE, tiny US flag lapel pin & white dress cuffs
const TRUMP_SUIT_DARK = packHex('0d1526');
const TRUMP_SUIT_MID = packHex('182846');
const TRUMP_SUIT_HI = packHex('2d4575');
const TRUMP_SHIRT_WHITE = packHex('f4f7fb');
const TRUMP_TIE_DARK = packHex('991616');
const TRUMP_TIE_RED = packHex('e02424');
const TRUMP_TIE_HI = packHex('ff6b6b');
const TRUMP_PIN_BLUE = packHex('2563eb');
const TRUMP_PIN_RED = packHex('ef4444');

// Ma Dong-seok (Detective Ma Seok-do): Fitted dark charcoal-navy crewneck tee, detective steel watch, tactical trousers & boots
const MA_TEE_DARK = packHex('1c222e');
const MA_TEE_MID = packHex('2b3446');
const MA_TEE_HI = packHex('3f4c64');
const MA_BELT_DARK = packHex('16131a');
const MA_BUCKLE = packHex('cbd5e1');
const MA_WATCH_BAND = packHex('334155');

// Korean 20s Average Male ('김평균'): Crisp everyday heather-white crewneck tee + subtle emerald '456' chest tag
const KRAVG_TEE_DARK = packHex('9aa7b8');
const KRAVG_TEE_MID = packHex('dce4ee');
const KRAVG_TEE_HI = packHex('fafcff');
const KRAVG_EMERALD = packHex('146b56');
const KRAVG_GOLD = packHex('f59e0b');
const MA_WATCH_FACE = packHex('e2e8f0');

// Bruce Lee (Game of Death): Iconic Dragon Yellow tracksuit with bold jet-black side racing stripes & Onitsuka cuffs!
const BRUCE_YEL_DARK = packHex('b08005');
const BRUCE_YEL_MID = packHex('e5b312');
const BRUCE_YEL_HI = packHex('fde047');
const BRUCE_STRIPE = packHex('14161e');
const BRUCE_STRIPE_HI = packHex('2b3040');
const MA_PANTS_DARK = packHex('141a26');
const MA_PANTS_MID = packHex('212b3d');
const MA_PANTS_HI = packHex('36445c');
const MA_BOOT_DARK = packHex('14171f');
const MA_BOOT_MID = packHex('272d3a');
const MA_BOOT_HI = packHex('4d576b');

function blendPacked(base, targetHex, t) {
  const tr = (targetHex >>> 16) & 255;
  const tg = (targetHex >>> 8) & 255;
  const tb = targetHex & 255;
  const br = base & 255;
  const bg = (base >>> 8) & 255;
  const bb = (base >>> 16) & 255;
  const r = Math.round(br * (1 - t) + tr * t);
  const g = Math.round(bg * (1 - t) + tg * t);
  const b = Math.round(bb * (1 - t) + tb * t);
  return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
}

// Compute organic healed-ink tones harmonized with each fighter's live skin palette.
export function tattooPalette(pal) {
  return {
    deep: blendPacked(pal[1], 0x1a202e, 0.72), // rich healed charcoal-slate ink
    mid:  blendPacked(pal[2], 0x262e40, 0.56), // mid shaded black-and-grey ink
    soft: blendPacked(pal[3], 0x353d50, 0.38), // misty cloud/grey-wash shading
    red:  blendPacked(pal[2], 0x9b2d30, 0.62), // healed crimson accent (Pereira collarbone snake)
  };
}

export function drawUpperArmTattoos(skin, id, j, upper, pal, isBridge = false) {
  const ink = tattooPalette(pal);
  const out = pal;

  if (id === BRUCE_LEE) {
    // Game of Death yellow tracksuit sleeve with bold black outer racing stripe!
    skin.inkShape(0, [-.05, -3.1, 1.04, -2.7, 1.04, 2.7, -.05, 3.1], upper, BRUCE_YEL_MID, out);
    skin.inkShape(0, [-.04, 0.2, 1.02, 0.2, 1.02, 2.6, -.04, 2.9], upper, BRUCE_YEL_DARK, out);
    skin.inkShape(0, [-.02, -2.9, 1.02, -2.5, 1.02, -1.0, -.02, -1.2], upper, BRUCE_STRIPE, out);
    skin.inkShape(1, [.10, -0.5, .92, -0.4], upper, BRUCE_YEL_HI, out);
    return;
  }

  if (id === MADONGSEOK) {
    // Ma Dong-seok: Fitted short charcoal-navy t-shirt sleeves smoothly hugging the full deltoid bridge & shoulder cap, exposing 21-inch bare biceps & forearms!
    if (isBridge) {
      skin.inkShape(0, [-.18, -4.6, 1.16, -4.3, 1.16, 4.3, -.18, 4.5], upper, MA_TEE_MID, out);
      skin.inkShape(0, [-.14, -4.2, .56, -4.2, .58, 3.9, -.14, 4.0], upper, MA_TEE_DARK, out);
      skin.inkShape(1, [.24, -2.8, .92, -2.5], upper, MA_TEE_HI, out);
      return;
    }
    skin.inkShape(0, [-.14, -4.1, .34, -3.9, .36, 3.9, -.14, 4.1], upper, MA_TEE_MID, out);
    skin.inkShape(0, [-.12, -3.7, .16, -3.7, .18, 3.6, -.12, 3.7], upper, MA_TEE_DARK, out);
    skin.inkShape(1, [.14, -2.4, .30, -2.3], upper, MA_TEE_HI, out);
    skin.inkShape(1, [.34, -3.7, .34, 3.7], upper, MA_TEE_DARK, out);
    return;
  }

  if (id === KR_AVG_MALE) {
    // Korean 20s Average Male: Clean everyday white cotton crewneck short sleeves
    if (isBridge) {
      skin.inkShape(0, [-.18, -4.4, 1.16, -4.1, 1.16, 4.1, -.18, 4.3], upper, KRAVG_TEE_MID, out);
      skin.inkShape(0, [-.14, -4.0, .52, -4.0, .54, 3.7, -.14, 3.8], upper, KRAVG_TEE_DARK, out);
      skin.inkShape(1, [.24, -2.6, .90, -2.3], upper, KRAVG_TEE_HI, out);
      return;
    }
    skin.inkShape(0, [-.14, -3.9, .38, -3.7, .40, 3.7, -.14, 3.9], upper, KRAVG_TEE_MID, out);
    skin.inkShape(0, [-.12, -3.5, .18, -3.5, .20, 3.4, -.12, 3.5], upper, KRAVG_TEE_DARK, out);
    skin.inkShape(1, [.14, -2.2, .34, -2.1], upper, KRAVG_TEE_HI, out);
    skin.inkShape(1, [.38, -3.5, .38, 3.5], upper, KRAVG_TEE_DARK, out);
    return;
  }

  if (id === MR_SATAN) {
    // Mr. Satan: Short brown martial-arts gi shoulder sleeves with clean cream cuff border!
    skin.inkShape(0, [-.05, -3.1, .42, -3.0, .44, 2.9, -.05, 2.9], upper, SATAN_GI_MID, out);
    skin.inkShape(0, [-.04, -2.9, .18, -2.9, .20, 2.7, -.04, 2.7], upper, SATAN_GI_DARK, out);
    skin.inkShape(1, [.22, -2.3, .36, -2.2], upper, SATAN_GI_HI, out);
    skin.inkShape(0, [.38, -2.9, .47, -2.8, .47, 2.8, .38, 2.9], upper, SATAN_CREAM, out);
    return;
  }

  if (id === YUJIRO) {
    // Yujiro Hanma: Hyper-sculpted deltoid-bicep separation & battle veins (shirtless Ogre arms)
    skin.inkShape(1, [.28, -2.2, .36, 0.2, .26, 2.1], upper, YUJIRO_MUSCLE_MID, out);
    skin.inkShape(1, [.48, -1.3, .82, -0.6], upper, YUJIRO_MUSCLE_DEEP, out);
    skin.inkShape(1, [.42, 0.8, .76, 1.3], upper, YUJIRO_MUSCLE_MID, out);
    return;
  }

  if (id === ADULT_GON) {
    // Adult Gon (sleeveless cropped tank): Chiseled hyper-dense deltoid cap & bicep peak separation
    skin.inkShape(1, [.26, -2.1, .34, 0.2, .24, 2.0], upper, GON_ABS_MID, out);
    skin.inkShape(1, [.48, -1.2, .80, -0.5], upper, GON_ABS_DEEP, out);
    skin.inkShape(1, [.44, 0.9, .74, 1.3], upper, GON_ABS_MID, out);
    return;
  }

  if (id === KIM_JONG_UN) {
    // Full-coverage obsidian black Mao suit jacket upper sleeve (bridge + full deltoid cap + upperarm, 0px skin leak!)
    if (isBridge) {
      skin.inkShape(0, [-.50, -6.8, 1.38, -6.5, 1.38, 6.5, -.50, 6.8], upper, KIM_SUIT_MID, out);
      skin.inkShape(0, [-.42, -5.8, .58, -5.8, .60, 5.8, -.42, 5.8], upper, KIM_SUIT_DARK, out);
      skin.inkShape(1, [.18, -2.8, .92, -2.5], upper, KIM_SUIT_HI, out);
      return;
    }
    skin.inkShape(0, [-.52, -6.8, 1.32, -6.2, 1.32, 6.2, -.52, 6.8], upper, KIM_SUIT_MID, out);
    skin.inkShape(0, [-.44, 0.2, 1.28, 0.2, 1.28, 5.8, -.44, 6.4], upper, KIM_SUIT_DARK, out);
    skin.inkShape(1, [.08, -2.5, .92, -2.0], upper, KIM_SUIT_HI, out);
    return;
  }

  if (id === TRUMP) {
    // Full-coverage tailored navy-blue business suit upper sleeve (bridge + full shoulder pad cap + upperarm, 0px skin leak!)
    if (isBridge) {
      skin.inkShape(0, [-.52, -6.8, 1.38, -6.5, 1.38, 6.5, -.52, 6.8], upper, TRUMP_SUIT_MID, out);
      skin.inkShape(0, [-.44, -5.8, .58, -5.8, .60, 5.8, -.44, 5.8], upper, TRUMP_SUIT_DARK, out);
      skin.inkShape(1, [.16, -2.8, .92, -2.4], upper, TRUMP_SUIT_HI, out);
      return;
    }
    skin.inkShape(0, [-.54, -6.8, 1.32, -6.2, 1.32, 6.2, -.54, 6.8], upper, TRUMP_SUIT_MID, out);
    skin.inkShape(0, [-.44, 0.2, 1.28, 0.2, 1.28, 5.8, -.44, 6.4], upper, TRUMP_SUIT_DARK, out);
    skin.inkShape(1, [.08, -2.5, .92, -2.0], upper, TRUMP_SUIT_HI, out);
    return;
  }

  if (id === TRUMP) {
    // Tailored navy-blue business suit jacket + crisp white V-shirt + ICONIC EXTRA-LONG BRIGHT RED POWER TIE + tiny US flag lapel pin!
    if (!rearTorso) {
      // Crisp white dress-shirt V-opening across upper chest
      pen.inkShape(0, [-4.0, -22.8, 4.4, -22.8, 2.6, -13.2, 0.4, -10.8, -1.8, -13.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Suit jacket lapels framing white shirt V-front
      pen.inkShape(1, [-4.4, -22.4, -2.2, -13.0, -0.4, -10.2], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [4.6, -22.4, 2.8, -13.0, 1.2, -10.2], abdomen, TRUMP_SUIT_HI, out);
      // Center unbuttoned jacket vent shadow
      pen.inkShape(1, [0.4, -10.4, 0.4, -2.0], abdomen, TRUMP_SUIT_DARK, out);
      // ICONIC EXTRA-LONG BRIGHT RED POWER NECKTIE hanging all the way down past waistband!
      pen.inkShape(0, [-1.1, -22.2, 1.8, -22.2, 2.5, -4.2, 0.4, -1.6, -1.7, -4.2], abdomen, TRUMP_TIE_RED, out);
      pen.inkShape(0, [0.9, -20.5, 2.3, -4.4, 0.4, -1.8, 0.4, -4.4], abdomen, TRUMP_TIE_DARK, out);
      pen.inkShape(1, [-0.3, -21.0, -0.5, -4.5], abdomen, TRUMP_TIE_HI, out);
      // Tiny US Flag lapel pin cleanly on unobstructed front lapel below chin!
      pen.inkShape(0, [3.2, -16.0, 5.8, -16.0, 5.8, -14.0, 3.2, -14.0], abdomen, TRUMP_PIN_RED, out);
      pen.inkShape(0, [3.2, -16.0, 4.5, -16.0, 4.5, -15.0, 3.2, -15.0], abdomen, TRUMP_PIN_BLUE, out);
      pen.inkShape(1, [4.7, -15.2, 5.6, -15.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Jacket bottom hem & front pocket trim
      pen.inkShape(1, [-7.0, -4.4, -2.2, -4.0], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [2.8, -4.0, 7.0, -4.4], abdomen, TRUMP_SUIT_HI, out);
    } else {
      pen.inkShape(1, [0.0, -21.8, 0.0, -3.2], abdomen, TRUMP_SUIT_DARK, out);
      pen.inkShape(1, [-7.4, -18.4, 7.4, -18.4], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [-6.6, -4.6, 6.6, -4.6], abdomen, TRUMP_SUIT_HI, out);
    }
    return;
  }

  if (id === DUMMY) {
    // Training Dummy: Stitched canvas shoulder joint ring & yellow-black alignment dot
    skin.inkShape(0, [-.04, -2.8, .18, -2.8, .20, 2.7, -.04, 2.7], upper, DUMMY_SEAM, out);
    skin.inkShape(0, [.82, -2.4, 1.02, -2.3, 1.02, 2.3, .82, 2.4], upper, DUMMY_SEAM, out);
    skin.inkShape(0, [.42, -.9, .62, -.9, .62, .9, .42, .9], upper, DUMMY_YELLOW, out);
    skin.inkShape(0, [.42, -.9, .52, -.9, .52, 0, .42, 0], upper, DUMMY_BLACK, out);
    skin.inkShape(0, [.52, 0, .62, 0, .62, .9, .52, .9], upper, DUMMY_BLACK, out);
    return;
  }

  if (id === ATLAS) {
    // Electric Atlas: Matte-black rotary shoulder actuator pod + dark elbow servo joint ring + machined panel seam
    skin.inkShape(0, [-.05, -2.9, .24, -3.1, .34, -1.6, .34, 1.6, .22, 2.9, -.05, 2.7], upper, ATLAS_DARK, out);
    skin.inkShape(0, [.04, -1.8, .20, -1.9, .24, 0.0, .20, 1.8, .04, 1.7], upper, ATLAS_SLATE, out);
    skin.inkShape(0, [.78, -2.5, 1.02, -2.4, 1.04, 2.3, .78, 2.4], upper, ATLAS_DARK, out);
    skin.inkShape(1, [.42, -2.2, .68, -2.2], upper, ATLAS_SPEC, out);
    skin.inkShape(1, [.50, -1.8, .52, 1.8], upper, ATLAS_STEEL, out);
    return;
  }
  if (drawHumanoidUpperArmArmor(skin, id, upper, out)) return;

  if (id === ASPINALL) {
    // Tom Aspinall: Organic dense black-and-grey storm/cloud/roman full sleeves wrapping shoulder-to-elbow!
    skin.inkShape(0, [-.04, -3.0, .42, -3.1, .52, -1.1, .40, .8, .48, 2.9, -.02, 2.8, .08, .2], upper, ink.mid, out);
    skin.inkShape(0, [.04, -2.5, .32, -2.4, .40, -.7, .26, .9, .36, 2.2, .08, 1.8], upper, ink.deep, out);
    skin.inkShape(0, [.42, -2.7, .96, -2.5, .98, .2, .92, 2.6, .46, 2.7, .54, .1], upper, ink.mid, out);
    skin.inkShape(0, [.48, -1.9, .80, -1.4, .88, .4, .70, 2.0, .52, 1.3, .62, -.2], upper, ink.deep, out);
    skin.inkShape(1, [.14, -2.1, .42, -.4, .22, 1.5, .58, 2.0], upper, ink.soft, out);
    skin.inkShape(1, [.56, -1.9, .76, -.1, .88, 1.5], upper, ink.soft, out);
    return;
  }

  if (id === HWANG_INSU) {
    // Hwang In-su (황인수): Authentic full-sleeve Korean Irezumi (Dokkaebi/Oni, dark wind-bars & swirling waves, crimson accent)
    skin.inkShape(0, [.03, -2.5, .44, -2.4, .48, .2, .42, 2.3, .05, 2.2], upper, ink.mid, out);
    skin.inkShape(0, [.08, -1.9, .38, -1.7, .40, 1.3, .12, 1.6], upper, ink.deep, out);
    skin.inkShape(0, [.50, -2.2, .92, -2.0, .94, 1.9, .52, 2.1, .58, -.1], upper, ink.mid, out);
    skin.inkShape(0, [.58, -1.4, .84, -1.1, .84, 1.1, .60, 1.3], upper, ink.deep, out);
    skin.inkShape(0, [.18, -0.7, .34, -0.8, .36, 0.3, .20, 0.4], upper, ink.red, out);
    skin.inkShape(1, [.14, -1.5, .46, .1, .62, -1.1, .86, .8], upper, ink.soft, out);
    return;
  }

  if (id === OLIVEIRA) {
    // Charles Oliveira: Dense iconic full-sleeve black-and-grey realism on both arms
    skin.inkShape(0, [.03, -2.5, .42, -2.4, .48, .2, .40, 2.2, .05, 2.1], upper, ink.mid, out);
    skin.inkShape(0, [.10, -1.7, .34, -1.5, .36, .8, .14, 1.2], upper, ink.deep, out);
    skin.inkShape(0, [.52, -2.2, .90, -1.9, .92, 1.7, .54, 2.0, .60, -.1], upper, ink.mid, out);
    skin.inkShape(0, [.60, -1.3, .82, -1.0, .82, 1.0, .62, 1.2], upper, ink.deep, out);
    skin.inkShape(1, [.24, -2.0, .44, .4, .64, -1.2, .82, .9], upper, ink.soft, out);
    return;
  }

  if (id === LOPES) {
    // Diego Lopes: Bold gothic/floral dark deltoid & bicep sleeves
    skin.inkShape(0, [.06, -2.3, .38, -2.2, .44, -.4, .34, 1.9, .08, 1.8], upper, ink.mid, out);
    skin.inkShape(0, [.12, -1.4, .30, -1.2, .32, .8, .14, 1.0], upper, ink.deep, out);
    skin.inkShape(0, [.52, -1.9, .82, -1.7, .84, 1.5, .54, 1.7], upper, ink.deep, out);
    skin.inkShape(1, [.44, -1.6, .50, 1.4], upper, ink.soft, out);
    return;
  }

  if (id === PEREIRA) {
    // Alex Pereira: Healed Pataxó tribal deltoid cap chevron + tapered bicep band
    skin.inkShape(0, [.04, -2.1, .24, -2.5, .40, -1.4, .32, -.1, .40, 1.2, .24, 2.1, .06, 1.6, .18, .1], upper, ink.deep, out);
    skin.inkShape(1, [.14, -1.7, .28, -.6, .22, .8, .32, 1.5], upper, ink.mid, out);
    skin.inkShape(0, [.54, -1.8, .68, -1.6, .70, 1.5, .56, 1.7, .60, .0], upper, ink.deep, out);
    skin.inkShape(1, [.74, -1.4, .76, 1.3], upper, ink.mid, out);
    return;
  }

  if (id === PARK_JUNYONG) {
    // Jun Yong Park ("The Iron Turtle"): Minimal respectful thin dark script lines on inner biceps (late parents' names tribute; clean torso!)
    skin.inkShape(1, [.34, -0.6, .74, -0.4], upper, ink.deep, out);
    skin.inkShape(1, [.38, 0.5, .70, 0.6], upper, ink.mid, out);
    return;
  }

  if (id === CARLOS_PRATES) {
    // Carlos "The Nightmare" Prates (verified UFC full-body studio stance photo):
    // Dense black-and-grey realism & Oni/mask full sleeves covering deltoids & biceps on both arms, with a subtle crimson accent!
    skin.inkShape(0, [.02, -2.6, .44, -2.5, .50, .1, .42, 2.4, .04, 2.3], upper, ink.mid, out);
    skin.inkShape(0, [.08, -1.9, .38, -1.7, .40, 1.4, .12, 1.6], upper, ink.deep, out);
    skin.inkShape(0, [.50, -2.3, .94, -2.0, .94, 1.9, .52, 2.2, .58, -.1], upper, ink.mid, out);
    skin.inkShape(0, [.58, -1.5, .86, -1.2, .86, 1.1, .60, 1.4], upper, ink.deep, out);
    skin.inkShape(0, [.18, -0.7, .32, -0.8, .34, 0.2, .20, 0.3], upper, ink.red, out);
    skin.inkShape(1, [.14, -1.7, .46, .2, .66, -1.2, .86, .9], upper, ink.soft, out);
    return;
  }

  if (id === MICHAEL_MORALES) {
    // Michael Morales (verified 1:1 from UFC 322 full-body studio photo 4869426):
    // Geometric honeycomb deltoid cap + iconic crimson-accented Japanese Oni/Hannya bicep mask wrapping both upper arms!
    skin.inkShape(0, [.02, -2.6, .42, -2.5, .48, .1, .40, 2.4, .04, 2.3], upper, ink.mid, out);
    skin.inkShape(0, [.08, -1.8, .36, -1.6, .38, 1.4, .12, 1.6], upper, ink.deep, out);
    skin.inkShape(1, [.12, -2.0, .38, -.6, .16, .9, .36, 1.7], upper, ink.soft, out);
    skin.inkShape(0, [.48, -2.3, .94, -2.0, .94, 1.9, .50, 2.2, .56, -.1], upper, ink.mid, out);
    skin.inkShape(0, [.56, -1.5, .86, -1.2, .86, 1.2, .58, 1.5], upper, ink.deep, out);
    // Vivid crimson Japanese Oni/Hannya mask flash on outer bicep (matching UFC 322 photo!)
    skin.inkShape(0, [.60, -0.8, .82, -0.8, .84, 0.5, .62, 0.6], upper, ink.red, out);
    skin.inkShape(1, [.66, -0.3, .78, 0.1], upper, ink.soft, out);
    return;
  }

  if (id === ILIA_TOPURIA) {
    // Ilia "El Matador" Topuria (verified 1:1 from ESPN 4350812 studio photo — ASYMMETRIC!):
    //   - LEFT arm (j === 1, orthodox lead arm): Full black-and-grey realism sleeve (Greek/Roman temple columns on deltoid + dark bicep wrap)
    //   - RIGHT arm (j === 0, nuclear rear hand): 100% CLEAN BARE SKIN!
    if (j === 1) {
      skin.inkShape(0, [.02, -2.6, .46, -2.5, .50, .1, .42, 2.4, .04, 2.3], upper, ink.mid, out);
      skin.inkShape(0, [.08, -1.9, .40, -1.7, .40, 1.5, .10, 1.7], upper, ink.deep, out);
      // Classical temple pillar vertical light lines on deltoid cap
      skin.inkShape(1, [.14, -1.5, .14, 1.2], upper, ink.soft, out);
      skin.inkShape(1, [.28, -1.4, .28, 1.1], upper, ink.soft, out);
      // Lower bicep wolf/warrior dark shading
      skin.inkShape(0, [.50, -2.3, .95, -2.0, .95, 1.9, .52, 2.2, .56, -.1], upper, ink.mid, out);
      skin.inkShape(0, [.58, -1.5, .88, -1.3, .88, 1.2, .60, 1.4], upper, ink.deep, out);
      skin.inkShape(1, [.64, -0.8, .86, 0.6], upper, ink.soft, out);
    }
    return;
  }

  if (id === EDDIE_HALL) {
    // Eddie Hall (verified from Wikimedia photo): Bold jagged black-grey tribal spikes over massive delts & biceps!
    skin.inkShape(0, [.02, -2.7, .24, -2.6, .48, -1.4, .30, -.3, .54, .9, .30, 2.2, .04, 2.0, .18, .2], upper, ink.deep, out);
    skin.inkShape(0, [.42, -2.1, .76, -1.2, .56, -.2, .82, 1.0, .54, 1.9, .46, .2], upper, ink.mid, out);
    skin.inkShape(1, [.12, -1.9, .44, -.6, .22, .6, .64, 1.4], upper, ink.deep, out);
    return;
  }

  if (id === ADESANYA) {
    // Israel Adesanya: Sleek anime shoulder/bicep line ink on tall sniper arms (verified from UFC 287!)
    if (j === 1) {
      skin.inkShape(0, [.12, -1.8, .36, -1.6, .38, 1.4, .14, 1.6], upper, ink.mid, out);
      skin.inkShape(1, [.18, -1.3, .34, 1.0], upper, ink.deep, out);
      skin.inkShape(1, [.56, -1.4, .78, .9], upper, ink.deep, out);
    } else {
      skin.inkShape(1, [.24, -1.2, .52, 1.1], upper, ink.deep, out);
    }
    return;
  }

  if (id === SHAQ) {
    // Shaquille O'Neal (verified from ESPN photo): Iconic bold shoulder/upper-bicep Superman shield & tribal wrap
    if (j === 0) {
      // Near/left shoulder: bold diamond shield emblem + wrap
      skin.inkShape(0, [.18, -.9, .36, -1.8, .56, -.9, .38, 1.3, .20, .6], upper, ink.deep, out);
      skin.inkShape(1, [.26, -.7, .48, -.7, .34, .3, .46, .7], upper, ink.soft, out);
    } else {
      // Far/right shoulder: curved tribal bands
      skin.inkShape(0, [.14, -2.0, .34, -1.6, .46, 1.2, .26, 1.6, .22, -.2], upper, ink.deep, out);
      skin.inkShape(1, [.48, -1.5, .58, 1.3], upper, ink.mid, out);
    }
  }
}

export function drawForearmTattoos(skin, id, j, lower, pal) {
  const ink = tattooPalette(pal);
  const out = pal;

  if (id === BRUCE_LEE) {
    // Game of Death yellow forearm sleeve + bold black side stripe + crisp black wrist cuff right before bare fists!
    skin.inkShape(0, [-.04, -2.5, .92, -2.0, .92, 2.0, -.04, 2.5], lower, BRUCE_YEL_MID, out);
    skin.inkShape(0, [.02, 0.2, .90, 0.2, .90, 1.9, .02, 2.3], lower, BRUCE_YEL_DARK, out);
    skin.inkShape(0, [-.02, -2.3, .90, -1.9, .90, -0.8, -.02, -1.0], lower, BRUCE_STRIPE, out);
    skin.inkShape(0, [.86, -2.0, .98, -1.9, .98, 1.9, .86, 2.0], lower, BRUCE_STRIPE, out);
    skin.inkShape(1, [.12, -0.3, .78, -0.3], lower, BRUCE_YEL_HI, out);
    return;
  }

  if (id === KIM_JONG_UN) {
    // Full-coverage obsidian black Mao suit forearm sleeve + crisp white dress shirt wrist cuff!
    skin.inkShape(0, [-.32, -5.8, .92, -5.0, .92, 5.0, -.32, 5.8], lower, KIM_SUIT_MID, out);
    skin.inkShape(0, [-.22, 0.2, .90, 0.2, .90, 4.8, -.22, 5.4], lower, KIM_SUIT_DARK, out);
    skin.inkShape(1, [.10, -2.1, .82, -1.7], lower, KIM_SUIT_HI, out);
    skin.inkShape(0, [.86, -4.4, 1.08, -4.2, 1.08, 4.2, .86, 4.4], lower, KIM_CUFF_WHITE, out);
    return;
  }

  if (id === TRUMP) {
    // Full-coverage tailored navy-blue suit forearm sleeve + crisp white dress shirt cuff!
    skin.inkShape(0, [-.32, -5.8, .90, -5.0, .90, 5.0, -.32, 5.8], lower, TRUMP_SUIT_MID, out);
    skin.inkShape(0, [-.22, 0.2, .88, 0.2, .88, 4.8, -.22, 5.4], lower, TRUMP_SUIT_DARK, out);
    skin.inkShape(1, [.10, -2.1, .82, -1.7], lower, TRUMP_SUIT_HI, out);
    skin.inkShape(0, [.84, -4.4, 1.08, -4.2, 1.08, 4.2, .84, 4.4], lower, TRUMP_SHIRT_WHITE, out);
    return;
  }

  if (id === MADONGSEOK) {
    // Ma Dong-seok: Rugged silver-steel detective tactical wristwatch on lead wrist (j=1), massive bare 21" forearms!
    if (j === 1) {
      skin.inkShape(0, [.74, -2.0, .92, -1.9, .92, 1.9, .74, 2.0], lower, MA_WATCH_BAND, out);
      skin.inkShape(0, [.78, -1.1, .89, -1.1, .89, 1.1, .78, 1.1], lower, MA_WATCH_FACE, out);
    }
    return;
  }

  if (id === MR_SATAN) {
    // Mr. Satan: Classic martial-arts taped white/gold wrist bands right before bare fists
    skin.inkShape(0, [.76, -2.0, 1.02, -1.9, 1.02, 1.9, .76, 2.0], lower, SATAN_CREAM, out);
    skin.inkShape(1, [.78, -1.8, .78, 1.8], lower, SATAN_GI_DARK, out);
    skin.inkShape(1, [.89, -1.7, .89, 1.7], lower, SATAN_GOLD, out);
    return;
  }

  if (id === YUJIRO) {
    // Yujiro Hanma: Shredded brachioradialis tendon & vascular forearm creases (100% bare arms)
    skin.inkShape(1, [.16, -0.9, .74, -0.5], lower, YUJIRO_MUSCLE_MID, out);
    skin.inkShape(1, [.24, 0.7, .68, 0.5], lower, YUJIRO_MUSCLE_DEEP, out);
    return;
  }

  if (id === TRUMP) {
    // Tailored navy-blue business suit jacket + crisp white V-shirt + ICONIC EXTRA-LONG BRIGHT RED POWER TIE + tiny US flag lapel pin!
    if (!rearTorso) {
      // Crisp white dress-shirt V-opening across upper chest
      pen.inkShape(0, [-4.0, -22.8, 4.4, -22.8, 2.6, -13.2, 0.4, -10.8, -1.8, -13.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Suit jacket lapels framing white shirt V-front
      pen.inkShape(1, [-4.4, -22.4, -2.2, -13.0, -0.4, -10.2], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [4.6, -22.4, 2.8, -13.0, 1.2, -10.2], abdomen, TRUMP_SUIT_HI, out);
      // Center unbuttoned jacket vent shadow
      pen.inkShape(1, [0.4, -10.4, 0.4, -2.0], abdomen, TRUMP_SUIT_DARK, out);
      // ICONIC EXTRA-LONG BRIGHT RED POWER NECKTIE hanging all the way down past waistband!
      pen.inkShape(0, [-1.1, -22.2, 1.8, -22.2, 2.5, -4.2, 0.4, -1.6, -1.7, -4.2], abdomen, TRUMP_TIE_RED, out);
      pen.inkShape(0, [0.9, -20.5, 2.3, -4.4, 0.4, -1.8, 0.4, -4.4], abdomen, TRUMP_TIE_DARK, out);
      pen.inkShape(1, [-0.3, -21.0, -0.5, -4.5], abdomen, TRUMP_TIE_HI, out);
      // Tiny US Flag lapel pin cleanly on unobstructed front lapel below chin!
      pen.inkShape(0, [3.2, -16.0, 5.8, -16.0, 5.8, -14.0, 3.2, -14.0], abdomen, TRUMP_PIN_RED, out);
      pen.inkShape(0, [3.2, -16.0, 4.5, -16.0, 4.5, -15.0, 3.2, -15.0], abdomen, TRUMP_PIN_BLUE, out);
      pen.inkShape(1, [4.7, -15.2, 5.6, -15.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Jacket bottom hem & front pocket trim
      pen.inkShape(1, [-7.0, -4.4, -2.2, -4.0], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [2.8, -4.0, 7.0, -4.4], abdomen, TRUMP_SUIT_HI, out);
    } else {
      pen.inkShape(1, [0.0, -21.8, 0.0, -3.2], abdomen, TRUMP_SUIT_DARK, out);
      pen.inkShape(1, [-7.4, -18.4, 7.4, -18.4], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [-6.6, -4.6, 6.6, -4.6], abdomen, TRUMP_SUIT_HI, out);
    }
    return;
  }

  if (id === DUMMY) {
    // Training Dummy: Stitched canvas elbow & wrist seam rings
    skin.inkShape(0, [-.02, -2.2, .18, -2.1, .18, 2.1, -.02, 2.2], lower, DUMMY_SEAM, out);
    skin.inkShape(0, [.82, -1.8, 1.02, -1.8, 1.02, 1.8, .82, 1.8], lower, DUMMY_SEAM, out);
    skin.inkShape(1, [.22, 0, .78, 0], lower, DUMMY_PANEL, out);
    return;
  }

  if (id === ATLAS) {
    // Electric Atlas: Dark elbow rotary actuator housing + brushed forearm rail + black wrist servo cuff
    skin.inkShape(0, [-.02, -2.2, .22, -2.2, .26, 2.1, -.02, 2.1], lower, ATLAS_DARK, out);
    skin.inkShape(0, [.76, -1.9, 1.02, -1.8, 1.02, 1.8, .76, 1.9], lower, ATLAS_DARK, out);
    skin.inkShape(0, [.34, -1.2, .66, -1.1, .66, 0.4, .34, 0.5], lower, ATLAS_SLATE, out);
    skin.inkShape(1, [.28, -1.8, .72, -1.7], lower, ATLAS_SPEC, out);
    return;
  }
  if (drawHumanoidForearmArmor(skin, id, lower, out)) return;

  if (id === ASPINALL) {
    // Tom Aspinall: Seamless organic black-and-grey storm forearm full sleeve wrapping elbow-to-wrist
    skin.inkShape(0, [.02, -2.4, .56, -2.2, .94, -1.8, .94, 1.8, .50, 2.1, .04, 2.3], lower, ink.mid, out);
    skin.inkShape(0, [.08, -1.7, .44, -1.3, .52, .6, .36, 1.7, .12, 1.5, .24, -.2], lower, ink.deep, out);
    skin.inkShape(0, [.54, -1.6, .88, -1.1, .84, 1.4, .56, 1.6, .66, .1], lower, ink.deep, out);
    skin.inkShape(1, [.18, -1.8, .48, -.2, .38, 1.4], lower, ink.soft, out);
    skin.inkShape(1, [.52, -1.2, .76, .2, .88, -.6], lower, ink.soft, out);
    return;
  }

  if (id === HWANG_INSU) {
    // Hwang In-su: Traditional Irezumi full forearm wind-bars, wave curls & shaded cuff stopping cleanly at MMA glove wrist
    skin.inkShape(0, [.04, -2.2, .48, -2.0, .50, 1.9, .06, 2.1], lower, ink.mid, out);
    skin.inkShape(0, [.10, -1.4, .42, -1.2, .42, 1.2, .12, 1.4], lower, ink.deep, out);
    skin.inkShape(0, [.54, -1.8, .86, -1.6, .86, 1.5, .56, 1.7], lower, ink.deep, out);
    skin.inkShape(0, [.26, -0.5, .40, -0.6, .42, 0.4, .28, 0.5], lower, ink.red, out);
    skin.inkShape(1, [.18, -1.6, .48, .2, .74, -1.0], lower, ink.soft, out);
    return;
  }

  if (id === OLIVEIRA) {
    // Charles Oliveira: Full forearm black-and-grey sleeve with dark cuffs
    skin.inkShape(0, [.08, -1.7, .50, -1.5, .52, 1.4, .10, 1.6], lower, ink.mid, out);
    skin.inkShape(0, [.16, -1.0, .44, -.8, .44, .8, .18, 1.0], lower, ink.deep, out);
    skin.inkShape(0, [.56, -1.4, .84, -1.2, .84, 1.1, .58, 1.3], lower, ink.deep, out);
    skin.inkShape(1, [.34, -1.2, .68, .9], lower, ink.soft, out);
    return;
  }

  if (id === LOPES) {
    // Diego Lopes: Bold gothic band + dark forearm motifs
    skin.inkShape(0, [.14, -1.5, .44, -1.4, .48, 1.3, .16, 1.4], lower, ink.deep, out);
    skin.inkShape(0, [.56, -1.2, .78, -1.1, .80, 1.0, .58, 1.1], lower, ink.mid, out);
    skin.inkShape(1, [.24, -.8, .40, .8], lower, ink.soft, out);
    return;
  }

  if (id === PEREIRA) {
    // Alex Pereira: Sleek diagonal forearm tribal wrap
    skin.inkShape(0, [.18, -1.4, .34, -1.1, .44, .4, .36, 1.2, .22, 1.1, .28, -.2], lower, ink.deep, out);
    skin.inkShape(1, [.50, -1.1, .62, .9], lower, ink.deep, out);
    skin.inkShape(1, [.64, -.9, .72, .8], lower, ink.mid, out);
    return;
  }

  if (id === ADESANYA) {
    // Israel Adesanya: Crisp white UFC athletic wrist tape right above 4oz black MMA gloves + subtle forearm ink!
    skin.inkShape(1, [.22, -1.0, .54, .6], lower, ink.deep, out);
    skin.inkShape(0, [.76, -1.9, .95, -1.8, .95, 1.8, .76, 1.9], lower, packHex('f1f5f9'), out);
    skin.inkShape(1, [.82, -1.5, .82, 1.5], lower, packHex('cbd5e1'), out);
    return;
  }

  if (id === PARK_JUNYONG || id === ISLAM_MAKHACHEV) {
    // Jun Yong Park & Islam Makhachev: 100% clean bare forearms (0% tattoos) + crisp white UFC athletic wrist tape above 4oz black MMA gloves!
    skin.inkShape(0, [.75, -2.0, .95, -1.9, .95, 1.9, .75, 2.0], lower, packHex('f1f5f9'), out);
    skin.inkShape(1, [.83, -1.6, .83, 1.6], lower, packHex('cbd5e1'), out);
    return;
  }

  if (id === KHABIB_NURMAGOMEDOV) {
    // Khabib Nurmagomedov: 100% clean bare forearms (0% tattoos) + crisp bright-white UFC athletic wrist tape
    // placed cleanly at t∈[0.42..0.74] JUST ABOVE the 4oz black glove cuff so it reads unmistakably at BOTH 1x & 4x!
    skin.inkShape(0, [.42, -2.2, .74, -2.1, .74, 2.1, .42, 2.2], lower, packHex('ffffff'), out);
    skin.inkShape(1, [.56, -1.9, .56, 1.9], lower, packHex('cbd5e1'), out);
    skin.inkShape(1, [.42, -2.1, .42, 2.1], lower, packHex('221d32'), out);
    return;
  }

  if (id === CONOR_MCGREGOR) {
    // Conor "The Notorious" McGregor (1:1 ESPN studio photo ID 3022677):
    //   - LEFT forearm (j === 1): Iconic Rosebush, Pocket Watch & Crimson Bloom dark realism sleeve (t∈[0.02..0.44])!
    //   - RIGHT forearm (j === 0): 100% clean bare Celtic forearm (authentic asymmetry vs left sleeve!)
    //   - BOTH wrists: Crisp bright-white UFC athletic wrist tape at t∈[0.42..0.74] JUST ABOVE 4oz black glove cuff!
    if (j === 1) {
      skin.inkShape(0, [.02, -2.2, .44, -2.0, .44, 2.0, .02, 2.2], lower, ink.mid, out);
      skin.inkShape(0, [.08, -1.5, .38, -1.3, .38, 1.3, .08, 1.5], lower, ink.deep, out);
      // Crimson rose bloom & pocket-watch silver dial highlight on left forearm
      skin.inkShape(0, [.12, -0.9, .28, -0.8, .28, 0.5, .12, 0.6], lower, ink.red, out);
      skin.inkShape(1, [.28, -0.8, .38, 0.7], lower, ink.soft, out);
    }
    skin.inkShape(0, [.42, -2.2, .74, -2.1, .74, 2.1, .42, 2.2], lower, packHex('ffffff'), out);
    skin.inkShape(1, [.56, -1.9, .56, 1.9], lower, packHex('cbd5e1'), out);
    skin.inkShape(1, [.42, -2.1, .42, 2.1], lower, packHex('221d32'), out);
    return;
  }

  if (id === CIRYL_GANE) {
    // Ciryl "Bon Gamin" Gane (1:1 ESPN 4426000 studio photo):
    //   - BOTH arms 100% CLEAN un-tattooed warm golden-bronze skin!
    //   - Crisp bright-white UFC athletic wrist tape at t∈[0.42..0.74] right above 4oz matte-black gloves!
    skin.inkShape(0, [.42, -2.2, .74, -2.1, .74, 2.1, .42, 2.2], lower, packHex('ffffff'), out);
    skin.inkShape(1, [.56, -1.9, .56, 1.9], lower, packHex('cbd5e1'), out);
    skin.inkShape(1, [.42, -2.1, .42, 2.1], lower, packHex('221d32'), out);
    return;
  }

  if (id === CARLOS_PRATES) {
    // Carlos Prates: Full black-and-grey forearm sleeves wrapping down to crisp white UFC athletic wrist tape above 4oz matte-black gloves!
    skin.inkShape(0, [.03, -2.2, .48, -2.0, .50, 1.9, .05, 2.1], lower, ink.mid, out);
    skin.inkShape(0, [.10, -1.5, .42, -1.3, .42, 1.2, .12, 1.4], lower, ink.deep, out);
    skin.inkShape(0, [.50, -1.9, .75, -1.7, .75, 1.7, .52, 1.8], lower, ink.deep, out);
    skin.inkShape(1, [.16, -1.5, .46, .2, .68, -0.8], lower, ink.soft, out);
    skin.inkShape(0, [.76, -1.9, .95, -1.8, .95, 1.8, .76, 1.9], lower, packHex('f1f5f9'), out);
    skin.inkShape(1, [.83, -1.5, .83, 1.5], lower, packHex('cbd5e1'), out);
    return;
  }

  if (id === MICHAEL_MORALES) {
    // Michael Morales: Dense geometric mandala forearm sleeves down to crisp white UFC wrist tape above 4oz matte-black gloves!
    skin.inkShape(0, [.03, -2.2, .46, -2.0, .48, 1.9, .05, 2.1], lower, ink.mid, out);
    skin.inkShape(0, [.10, -1.5, .40, -1.3, .40, 1.2, .12, 1.4], lower, ink.deep, out);
    skin.inkShape(0, [.48, -1.9, .74, -1.7, .74, 1.7, .50, 1.8], lower, ink.mid, out);
    skin.inkShape(0, [.54, -1.2, .70, -1.1, .70, 1.1, .56, 1.2], lower, ink.deep, out);
    skin.inkShape(1, [.16, -1.4, .44, .1, .66, -1.0, .70, 1.0], lower, ink.soft, out);
    skin.inkShape(0, [.76, -1.9, .95, -1.8, .95, 1.8, .76, 1.9], lower, packHex('f1f5f9'), out);
    skin.inkShape(1, [.83, -1.5, .83, 1.5], lower, packHex('cbd5e1'), out);
    return;
  }

  if (id === ILIA_TOPURIA) {
    // Ilia Topuria (1:1 ESPN studio match):
    //   - LEFT forearm (j === 1): Full dark realism sleeve (wolf + crimson "HASTA LA MUERTE" script flash!) + crisp white UFC wrist tape
    //   - RIGHT forearm (j === 0): Clean bare skin + crisp white UFC athletic wrist tape above 4oz matte-black gloves!
    if (j === 1) {
      skin.inkShape(0, [.03, -2.2, .48, -2.0, .50, 1.9, .05, 2.1], lower, ink.mid, out);
      skin.inkShape(0, [.10, -1.5, .42, -1.3, .42, 1.3, .12, 1.5], lower, ink.deep, out);
      // Crimson "HASTA LA MUERTE" script highlight on upper-mid left forearm
      skin.inkShape(0, [.16, -0.8, .34, -0.7, .34, 0.4, .18, 0.5], lower, ink.red, out);
      skin.inkShape(0, [.48, -1.9, .75, -1.7, .75, 1.7, .50, 1.8], lower, ink.mid, out);
      skin.inkShape(0, [.54, -1.2, .70, -1.1, .70, 1.1, .56, 1.2], lower, ink.deep, out);
      skin.inkShape(1, [.48, -1.1, .68, 0.7], lower, ink.soft, out);
    }
    // Crisp white UFC wrist tape on both wrists right above 4oz black MMA gloves
    skin.inkShape(0, [.76, -1.9, .95, -1.8, .95, 1.8, .76, 1.9], lower, packHex('f1f5f9'), out);
    skin.inkShape(1, [.83, -1.5, .83, 1.5], lower, packHex('cbd5e1'), out);
    return;
  }

  if (id === EDDIE_HALL) {
    // Eddie Hall: Heavy gothic "THE BEAST" dark forearm cuffs & jagged tribal
    skin.inkShape(0, [.10, -1.7, .58, -1.5, .62, 1.4, .14, 1.6], lower, ink.mid, out);
    skin.inkShape(0, [.18, -1.1, .52, -.9, .54, .9, .22, 1.0], lower, ink.deep, out);
    skin.inkShape(1, [.64, -1.2, .78, 1.1], lower, ink.deep, out);
  }
}

export function drawTorsoTattoos(pen, id, rearTorso, abdomen, pal) {
  const ink = tattooPalette(pal);
  const out = pal;

  if (id === BRUCE_LEE) {
    // Game of Death iconic bright yellow tracksuit jacket + bold black side stripes + center zip (front & back consistent!)
    if (!rearTorso) {
      pen.inkShape(0, [-9.6, -22.2, 9.6, -22.2, 9.0, -12.6, 8.0, -1.6, -8.0, -1.6, -9.0, -12.6], abdomen, BRUCE_YEL_MID, out);
      pen.inkShape(0, [-4.8, -20.2, 4.8, -20.2, 4.2, -12.8, -4.2, -12.8], abdomen, BRUCE_YEL_HI, out);
      pen.inkShape(0, [-6.4, -10.8, 6.4, -10.8, 5.8, -2.4, -5.8, -2.4], abdomen, BRUCE_YEL_DARK, out);
      // Iconic bold jet-black racing stripes running vertically down BOTH sides of the yellow tracksuit!
      pen.inkShape(0, [-9.4, -22.0, -6.6, -22.0, -5.8, -1.8, -8.2, -1.8], abdomen, BRUCE_STRIPE, out);
      pen.inkShape(0, [6.6, -22.0, 9.4, -22.0, 8.2, -1.8, 5.8, -1.8], abdomen, BRUCE_STRIPE, out);
      // Collar trim & crisp front zipper seam
      pen.inkShape(0, [-5.4, -22.2, 5.4, -22.2, 4.2, -20.2, -4.2, -20.2], abdomen, BRUCE_STRIPE, out);
      pen.inkShape(1, [0.0, -20.2, 0.0, -2.0], abdomen, BRUCE_STRIPE_HI, out);
    } else {
      pen.inkShape(0, [-9.6, -22.2, 9.6, -22.2, 8.2, -1.6, -8.2, -1.6], abdomen, BRUCE_YEL_MID, out);
      pen.inkShape(0, [-5.4, -20.6, 5.4, -20.6, 4.6, -5.0, -4.6, -5.0], abdomen, BRUCE_YEL_DARK, out);
      pen.inkShape(0, [-9.4, -22.0, -6.4, -22.0, -5.6, -1.8, -8.2, -1.8], abdomen, BRUCE_STRIPE, out);
      pen.inkShape(0, [6.4, -22.0, 9.4, -22.0, 8.2, -1.8, 5.6, -1.8], abdomen, BRUCE_STRIPE, out);
      pen.inkShape(0, [-5.6, -22.2, 5.6, -22.2, 4.8, -20.0, -4.8, -20.0], abdomen, BRUCE_STRIPE, out);
    }
    return;
  }

  if (id === MADONGSEOK) {
    // Ma Dong-seok: Torso fabric itself is rendered via native 5-tone charcoal-navy `torsoPal` (0px back wedge, 0px arm bleed!).
    // Add only crisp crewneck collar seam & brushed-steel rectangular detective belt buckle strictly inside torso bounds.
    if (!rearTorso) {
      pen.inkShape(1, [-4.2, -21.8, 0.0, -20.5, 4.2, -21.8], abdomen, MA_TEE_DARK, out);
      pen.inkShape(0, [-6.8, -4.0, 6.8, -4.0, 6.6, -1.2, -6.6, -1.2], abdomen, MA_BELT_DARK, out);
      pen.inkShape(0, [-2.2, -3.9, 2.2, -3.9, 2.2, -1.3, -2.2, -1.3], abdomen, MA_BUCKLE, out);
      pen.inkShape(0, [-1.0, -3.2, 1.0, -3.2, 1.0, -2.0, -1.0, -2.0], abdomen, MA_BELT_DARK, out);
    } else {
      pen.inkShape(1, [-4.4, -21.6, 4.4, -21.6], abdomen, MA_TEE_HI, out);
      pen.inkShape(0, [-6.8, -4.0, 6.8, -4.0, 6.6, -1.2, -6.6, -1.2], abdomen, MA_BELT_DARK, out);
    }
    return;
  }

  if (id === KR_AVG_MALE) {
    // Korean 20s Average Male: Crisp white cotton crewneck collar seam + subtle emerald 456 challenge patch on left chest
    if (!rearTorso) {
      pen.inkShape(1, [-4.0, -21.8, 0.0, -20.4, 4.0, -21.8], abdomen, KRAVG_TEE_DARK, out);
      pen.inkShape(0, [1.2, -17.2, 5.4, -17.2, 5.4, -14.8, 1.2, -14.8], abdomen, KRAVG_EMERALD, out);
      pen.inkShape(1, [2.0, -16.0, 4.6, -16.0], abdomen, KRAVG_GOLD, out);
    } else {
      pen.inkShape(1, [-4.2, -21.6, 4.2, -21.6], abdomen, KRAVG_TEE_DARK, out);
    }
    return;
  }

  if (id === MR_SATAN) {
    // Mr. Satan: Open-front maroon-brown martial arts gi vest lapels + bold macho black chest hair + gleaming Gold World Champion Belt plate!
    if (!rearTorso) {
      pen.inkShape(0, [-9.2, -22.2, -3.4, -22.2, -2.2, -12.0, -3.0, -5.6, -8.8, -5.6, -9.4, -14.0], abdomen, SATAN_GI_MID, out);
      pen.inkShape(0, [3.6, -22.2, 9.2, -22.0, 9.0, -13.5, 8.2, -5.6, 2.8, -5.6, 2.2, -12.2], abdomen, SATAN_GI_MID, out);
      pen.inkShape(0, [-8.8, -21.8, -5.6, -21.8, -5.0, -7.0, -8.4, -7.0], abdomen, SATAN_GI_DARK, out);
      pen.inkShape(0, [5.4, -21.8, 8.6, -21.6, 8.0, -7.0, 5.0, -7.0], abdomen, SATAN_GI_DARK, out);
      pen.inkShape(1, [-3.4, -22.0, -2.2, -12.2, -2.8, -5.8], abdomen, SATAN_CREAM, out);
      pen.inkShape(1, [3.6, -22.0, 2.2, -12.2, 2.6, -5.8], abdomen, SATAN_CREAM, out);
      pen.inkShape(0, [-2.2, -18.8, 2.2, -18.8, 2.4, -15.4, 0.8, -13.4, -0.8, -13.4, -2.4, -15.4], abdomen, SATAN_HAIR, out);
      pen.inkShape(1, [0.0, -13.4, 0.0, -7.2], abdomen, SATAN_HAIR, out);
      pen.inkShape(0, [-7.6, -5.8, 7.6, -5.8, 7.2, -1.6, -7.2, -1.6], abdomen, SATAN_GOLD, out);
      pen.inkShape(0, [-3.4, -6.4, 3.4, -6.4, 3.8, -1.6, -3.8, -1.6], abdomen, SATAN_GOLD_HI, out);
      pen.inkShape(0, [-1.8, -5.0, 1.8, -5.0, 1.8, -2.6, -1.8, -2.6], abdomen, SATAN_CAPE, out);
      pen.inkShape(1, [-6.8, -5.4, 6.8, -5.4], abdomen, SATAN_GOLD_HI, out);
    } else {
      // Rear torso: Consistent warm dark-brown martial arts gi back (zero 1-frame red flash!) + cream collar + gold World Champion belt wrap!
      pen.inkShape(0, [-9.0, -22.0, 9.0, -22.0, 8.2, -5.8, -8.2, -5.8], abdomen, SATAN_GI_MID, out);
      pen.inkShape(0, [-7.8, -21.2, 7.8, -21.2, 7.0, -6.8, -7.0, -6.8], abdomen, SATAN_GI_DARK, out);
      pen.inkShape(0, [-4.4, -20.4, 4.4, -20.4, 3.8, -8.2, -3.8, -8.2], abdomen, SATAN_GI_MID, out);
      pen.inkShape(0, [-7.6, -22.2, 7.6, -22.2, 6.4, -19.2, -6.4, -19.2], abdomen, SATAN_CREAM, out);
      pen.inkShape(0, [-7.6, -5.8, 7.6, -5.8, 7.2, -1.6, -7.2, -1.6], abdomen, SATAN_GOLD, out);
      pen.inkShape(1, [-6.8, -5.4, 6.8, -5.4], abdomen, SATAN_GOLD_HI, out);
    }
    return;
  }

  if (id === YUJIRO) {
    // Yujiro Hanma ("The Ogre") — Reference Photos 1–3 Exact Anatomy:
    //   - Front: Deeply chiseled broad pecs, flared serratus/lats, 6-pack abs + iconic White Cloth Waist Wrap!
    //   - Rear:  PHOTO-2 ORGANIC 3D SCULPTED HANMA DEMON BACK (귀신의 등):
    //            Massive V-traps -> bulging rhomboid/infraspinatus eye & nose lobes -> flared outer lat wings
    //            -> deep curved sub-lat snarl crease -> 3-tier sculpted lumbar blocks -> crossed White Waist Wrap!
    if (!rearTorso) {
      // Sculpted broad pectoral under-cut + bright upper-pec highlight ridges (Photo 1)
      pen.inkShape(1, [-7.8, -14.6, -1.2, -14.0, 0.0, -15.6, 1.4, -14.0, 7.6, -14.6], abdomen, YUJIRO_MUSCLE_DEEP, out);
      pen.inkShape(1, [-6.2, -18.6, -1.8, -18.2], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [1.8, -18.2, 6.2, -18.6], abdomen, YUJIRO_MUSCLE_HI, out);
      // Deep central linea alba + 6-pack abdominal blocks + flared serratus/lat wings
      pen.inkShape(1, [0.0, -20.2, 0.0, -5.8], abdomen, YUJIRO_MUSCLE_DEEP, out);
      pen.inkShape(1, [-3.8, -11.8, 3.8, -11.8], abdomen, YUJIRO_MUSCLE_MID, out);
      pen.inkShape(1, [-3.4, -9.2, 3.4, -9.2], abdomen, YUJIRO_MUSCLE_MID, out);
      pen.inkShape(1, [-2.8, -6.8, 2.8, -6.8], abdomen, YUJIRO_MUSCLE_MID, out);
      pen.inkShape(1, [-7.2, -13.0, -4.6, -11.2, -6.4, -9.2], abdomen, YUJIRO_MUSCLE_DEEP, out);
      pen.inkShape(1, [7.0, -13.0, 4.6, -11.2, 6.2, -9.2], abdomen, YUJIRO_MUSCLE_DEEP, out);
      pen.inkShape(1, [-2.2, -13.2, -2.0, -10.0], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [2.2, -13.2, 2.0, -10.0], abdomen, YUJIRO_MUSCLE_HI, out);
      // Iconic White Cloth Martial-Arts Waist Wrap (Photos 1 & 3)
      pen.inkShape(0, [-8.2, -5.6, 8.2, -5.6, 7.6, -1.6, -7.6, -1.6], abdomen, YUJIRO_SASH_MID, out);
      pen.inkShape(0, [-7.8, -3.2, 7.8, -3.2, 7.4, -1.6, -7.4, -1.6], abdomen, YUJIRO_SASH_DARK, out);
      pen.inkShape(1, [-7.4, -5.0, 0.0, -4.2, 7.4, -5.0], abdomen, YUJIRO_SASH_HI, out);
      pen.inkShape(1, [-6.6, -3.8, 0.0, -3.0, 6.6, -3.8], abdomen, YUJIRO_SASH_HI, out);
    } else {
      // PHOTO-2 ORGANIC 3D SCULPTED HANMA DEMON BACK (귀신의 등 / 오니의 등)
      // 1. Central deep spinal cleft running top-to-waist (organic muscle symmetry axis)
      pen.inkShape(0, [-0.9, -22.4, 0.9, -22.4, 0.7, -5.8, -0.7, -5.8], abdomen, YUJIRO_MUSCLE_VOID, out);
      // 2. Massive bulging upper-trap V-brow highlights sweeping down toward glabella
      pen.inkShape(0, [-9.2, -22.2, -2.4, -20.2, -1.0, -18.2, -5.8, -19.2, -9.4, -20.4], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(0, [9.2, -22.2, 2.4, -20.2, 1.0, -18.2, 5.8, -19.2, 9.4, -20.4], abdomen, YUJIRO_MUSCLE_HI, out);
      // 3. Deep angry V-furrowed Demon Brow crevices (trapezius-to-scapula shadow valleys)
      pen.inkShape(0, [-9.0, -20.4, -2.4, -18.2, -0.7, -16.4, -5.6, -17.4, -8.8, -18.8], abdomen, YUJIRO_MUSCLE_VOID, out);
      pen.inkShape(0, [9.0, -20.4, 2.4, -18.2, 0.7, -16.4, 5.6, -17.4, 8.8, -18.8], abdomen, YUJIRO_MUSCLE_VOID, out);
      // 4. Sculpted piercing Demon Eye sockets + twin central rhomboid "hooked nose" muscle lobes (Photo 2 centerpiece!)
      pen.inkShape(0, [-7.4, -17.2, -2.2, -16.0, -3.0, -13.4, -6.8, -14.6], abdomen, YUJIRO_MUSCLE_VOID, out);
      pen.inkShape(0, [7.4, -17.2, 2.2, -16.0, 3.0, -13.4, 6.8, -14.6], abdomen, YUJIRO_MUSCLE_VOID, out);
      pen.inkShape(0, [-3.0, -16.4, -0.9, -16.0, -0.9, -12.6, -2.8, -13.2], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(0, [3.0, -16.4, 0.9, -16.0, 0.9, -12.6, 2.8, -13.2], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [-5.8, -15.4, -3.4, -14.4], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [5.8, -15.4, 3.4, -14.4], abdomen, YUJIRO_MUSCLE_HI, out);
      // 5. Huge ballooning outer Latissimus / Teres wings framing the Demon Cheeks (Photo 2 wide V-flare!)
      pen.inkShape(0, [-10.8, -17.6, -7.8, -16.4, -7.0, -11.6, -9.6, -11.0, -10.8, -14.2], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(0, [10.8, -17.6, 7.8, -16.4, 7.0, -11.6, 9.6, -11.0, 10.8, -14.2], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [-9.2, -15.6, -7.6, -12.0], abdomen, YUJIRO_MUSCLE_MID, out);
      pen.inkShape(1, [9.2, -15.6, 7.6, -12.0], abdomen, YUJIRO_MUSCLE_MID, out);
      // 6. Deep curved under-lat Demon Snarl / Grin arch (sweeping dramatically under the flared lats!)
      pen.inkShape(0, [-8.2, -11.8, -3.4, -10.2, 0.0, -10.8, 3.4, -10.2, 8.2, -11.8, 6.8, -9.2, 0.0, -8.8, -6.8, -9.2], abdomen, YUJIRO_MUSCLE_VOID, out);
      // 7. Photo-2 Stacked Lower-Back Erector / Lumbar Muscle Blocks ("snarling Demon jaw & muscle teeth")
      pen.inkShape(0, [-5.4, -9.2, -1.1, -9.0, -1.1, -6.4, -4.6, -6.8], abdomen, YUJIRO_MUSCLE_MID, out);
      pen.inkShape(0, [5.4, -9.2, 1.1, -9.0, 1.1, -6.4, 4.6, -6.8], abdomen, YUJIRO_MUSCLE_MID, out);
      pen.inkShape(1, [-4.8, -8.6, -1.5, -8.4], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [4.8, -8.6, 1.5, -8.4], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [-4.4, -7.2, -1.4, -7.0], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [4.4, -7.2, 1.4, -7.0], abdomen, YUJIRO_MUSCLE_HI, out);
      pen.inkShape(1, [-5.2, -7.8, 5.2, -7.8], abdomen, YUJIRO_MUSCLE_DEEP, out);
      // 8. Iconic Crossed White Cloth Martial-Arts Waist Wrap (Photo 2 exact crossed V-fold!)
      pen.inkShape(0, [-8.2, -5.6, 8.2, -5.6, 7.6, -1.6, -7.6, -1.6], abdomen, YUJIRO_SASH_MID, out);
      pen.inkShape(0, [-7.8, -3.2, 7.8, -3.2, 7.4, -1.6, -7.4, -1.6], abdomen, YUJIRO_SASH_DARK, out);
      pen.inkShape(1, [-7.2, -5.0, 0.0, -3.6, 7.2, -5.0], abdomen, YUJIRO_SASH_HI, out);
      pen.inkShape(1, [-6.6, -3.8, 0.0, -2.4, 6.6, -3.8], abdomen, YUJIRO_SASH_DARK, out);
    }
    return;
  }

  if (id === ADULT_GON) {
    // Adult Gon (곤육맨 · HxH Ep. 131 / Official Bandai HG & Ichiban Kuji Figure):
    // 12-year-old sleeveless Hunter-Green tank top stretched tight & super-cropped across massive upper pecs,
    // exposing his entire shredded 6-pack abs, serratus & waist!
    if (!rearTorso) {
      // Cropped Hunter-Green sleeveless tank top with proper shoulder straps & U-scoop neckline (y = -22.6 .. -12.6)
      pen.inkShape(0, [-8.8, -22.6, -3.6, -22.6, -2.6, -18.8, 2.6, -18.8, 3.6, -22.6, 8.8, -22.6, 8.2, -13.0, 0.0, -12.4, -8.2, -13.0], abdomen, GON_TANK_MID, out);
      pen.inkShape(0, [-8.4, -16.8, 8.4, -16.8, 8.0, -13.0, 0.0, -12.4, -8.0, -13.0], abdomen, GON_TANK_DARK, out);
      // Distinct shoulder straps anchoring tank top onto traps
      pen.inkShape(0, [-8.2, -22.6, -4.4, -22.6, -4.0, -18.0, -7.8, -18.0], abdomen, GON_TANK_HI, out);
      pen.inkShape(0, [4.4, -22.6, 8.2, -22.6, 7.8, -18.0, 4.0, -18.0], abdomen, GON_TANK_HI, out);
      // Chest stretch highlight folds & neckline / bottom orange-cream trim
      pen.inkShape(1, [-6.4, -18.4, -1.8, -17.8], abdomen, GON_TANK_HI, out);
      pen.inkShape(1, [1.8, -17.8, 6.4, -18.4], abdomen, GON_TANK_HI, out);
      pen.inkShape(1, [-3.6, -22.2, -2.5, -18.6, 2.5, -18.6, 3.6, -22.2], abdomen, GON_TRIM_ORANGE, out);
      pen.inkShape(1, [-8.0, -13.1, 0.0, -12.5, 8.0, -13.1], abdomen, GON_TRIM_ORANGE, out);
      pen.inkShape(1, [-7.6, -13.6, 0.0, -13.0, 7.6, -13.6], abdomen, GON_TRIM_CREAM, out);
      // Exposed hyper-shredded lower-rib 6-pack abs & obliques below cropped tank top (y = -12.0 .. -2.4)
      pen.inkShape(1, [0.0, -12.0, 0.0, -3.2], abdomen, GON_ABS_DEEP, out);
      pen.inkShape(1, [-3.8, -10.2, 3.8, -10.2], abdomen, GON_ABS_MID, out);
      pen.inkShape(1, [-3.5, -7.6, 3.5, -7.6], abdomen, GON_ABS_MID, out);
      pen.inkShape(1, [-2.8, -5.2, 2.8, -5.2], abdomen, GON_ABS_MID, out);
      pen.inkShape(1, [-2.2, -11.4, -2.0, -8.4], abdomen, GON_ABS_HI, out);
      pen.inkShape(1, [2.2, -11.4, 2.0, -8.4], abdomen, GON_ABS_HI, out);
      pen.inkShape(1, [-6.6, -11.2, -4.4, -9.2, -5.8, -6.4], abdomen, GON_ABS_DEEP, out);
      pen.inkShape(1, [6.4, -11.2, 4.4, -9.2, 5.6, -6.4], abdomen, GON_ABS_DEEP, out);
    } else {
      // Rear cropped Hunter-Green racerback tank top exposing chiseled lower lats & lumbar V-taper
      pen.inkShape(0, [-8.2, -22.2, 8.2, -22.2, 7.4, -12.8, -7.4, -12.8], abdomen, GON_TANK_MID, out);
      pen.inkShape(0, [-7.8, -16.4, 7.8, -16.4, 7.2, -12.8, -7.2, -12.8], abdomen, GON_TANK_DARK, out);
      pen.inkShape(1, [-6.8, -19.2, 0.0, -19.6, 6.8, -19.2], abdomen, GON_TANK_HI, out);
      pen.inkShape(1, [-7.2, -13.0, 7.2, -13.0], abdomen, GON_TRIM_ORANGE, out);
      pen.inkShape(1, [0.0, -12.2, 0.0, -3.0], abdomen, GON_ABS_DEEP, out);
      pen.inkShape(1, [-5.4, -9.6, -1.6, -8.8], abdomen, GON_ABS_HI, out);
      pen.inkShape(1, [5.4, -9.6, 1.6, -8.8], abdomen, GON_ABS_HI, out);
    }
    return;
  }

  if (id === KIM_JONG_UN) {
    // Obsidian black Mao suit jacket (stand collar, central button placket, 4 metallic buttons, twin chest pockets & crisp red/gold lapel pin!)
    if (!rearTorso) {
      pen.inkShape(0, [-4.2, -22.6, 4.2, -22.6, 3.8, -19.8, -3.8, -19.8], abdomen, KIM_SUIT_DARK, out);
      pen.inkShape(1, [-3.6, -21.8, 3.6, -21.8], abdomen, KIM_SUIT_HI, out);
      pen.inkShape(1, [0.4, -20.2, 0.4, -2.2], abdomen, KIM_SUIT_DARK, out);
      for (const by of [-17.4, -13.6, -9.8, -6.0]) {
        pen.inkShape(0, [-0.4, by - 0.6, 1.1, by - 0.6, 1.1, by + 0.6, -0.4, by + 0.6], abdomen, KIM_BTN, out);
      }
      pen.inkShape(1, [-6.4, -15.4, -2.4, -15.4, -2.6, -12.6, -6.2, -12.6], abdomen, KIM_SUIT_HI, out);
      pen.inkShape(1, [2.6, -15.4, 6.2, -15.4, 6.0, -12.6, 2.8, -12.6], abdomen, KIM_SUIT_HI, out);
      // Iconic tiny crimson-gold chest lapel pin placed cleanly below chin on unobstructed front upper-left chest!
      pen.inkShape(0, [2.6, -15.8, 5.4, -15.8, 5.4, -13.6, 2.6, -13.6], abdomen, KIM_PIN_RED, out);
      pen.inkShape(0, [3.4, -15.1, 4.6, -15.1, 4.6, -14.3, 3.4, -14.3], abdomen, KIM_PIN_GOLD, out);
      pen.inkShape(1, [-7.2, -4.4, 0.0, -3.6, 7.2, -4.4], abdomen, KIM_SUIT_HI, out);
    } else {
      pen.inkShape(1, [0.0, -21.8, 0.0, -3.2], abdomen, KIM_SUIT_DARK, out);
      pen.inkShape(1, [-7.2, -18.4, 7.2, -18.4], abdomen, KIM_SUIT_HI, out);
      pen.inkShape(1, [-6.4, -4.6, 6.4, -4.6], abdomen, KIM_SUIT_HI, out);
    }
    return;
  }

  if (id === TRUMP) {
    // Tailored navy-blue business suit jacket + crisp white V-shirt + ICONIC EXTRA-LONG BRIGHT RED POWER TIE + tiny US flag lapel pin!
    if (!rearTorso) {
      // Crisp white dress-shirt V-opening across upper chest
      pen.inkShape(0, [-4.0, -22.8, 4.4, -22.8, 2.6, -13.2, 0.4, -10.8, -1.8, -13.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Suit jacket lapels framing white shirt V-front
      pen.inkShape(1, [-4.4, -22.4, -2.2, -13.0, -0.4, -10.2], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [4.6, -22.4, 2.8, -13.0, 1.2, -10.2], abdomen, TRUMP_SUIT_HI, out);
      // Center unbuttoned jacket vent shadow
      pen.inkShape(1, [0.4, -10.4, 0.4, -2.0], abdomen, TRUMP_SUIT_DARK, out);
      // ICONIC EXTRA-LONG BRIGHT RED POWER NECKTIE hanging all the way down past waistband!
      pen.inkShape(0, [-1.1, -22.2, 1.8, -22.2, 2.5, -4.2, 0.4, -1.6, -1.7, -4.2], abdomen, TRUMP_TIE_RED, out);
      pen.inkShape(0, [0.9, -20.5, 2.3, -4.4, 0.4, -1.8, 0.4, -4.4], abdomen, TRUMP_TIE_DARK, out);
      pen.inkShape(1, [-0.3, -21.0, -0.5, -4.5], abdomen, TRUMP_TIE_HI, out);
      // Tiny US Flag lapel pin cleanly on unobstructed front lapel below chin!
      pen.inkShape(0, [3.2, -16.0, 5.8, -16.0, 5.8, -14.0, 3.2, -14.0], abdomen, TRUMP_PIN_RED, out);
      pen.inkShape(0, [3.2, -16.0, 4.5, -16.0, 4.5, -15.0, 3.2, -15.0], abdomen, TRUMP_PIN_BLUE, out);
      pen.inkShape(1, [4.7, -15.2, 5.6, -15.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Jacket bottom hem & front pocket trim
      pen.inkShape(1, [-7.0, -4.4, -2.2, -4.0], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [2.8, -4.0, 7.0, -4.4], abdomen, TRUMP_SUIT_HI, out);
    } else {
      pen.inkShape(1, [0.0, -21.8, 0.0, -3.2], abdomen, TRUMP_SUIT_DARK, out);
      pen.inkShape(1, [-7.4, -18.4, 7.4, -18.4], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [-6.6, -4.6, 6.6, -4.6], abdomen, TRUMP_SUIT_HI, out);
    }
    return;
  }

  if (id === DUMMY) {
    if (!rearTorso) {
      pen.inkShape(1, [0, -21.6, 0, -2.0], abdomen, DUMMY_SEAM, out);
      pen.inkShape(1, [-7.2, -14.8, 7.2, -14.8], abdomen, DUMMY_SEAM, out);
      pen.inkShape(0, [-3.2, -18.2, 3.2, -18.2, 3.2, -11.8, -3.2, -11.8], abdomen, DUMMY_YELLOW, out);
      pen.inkShape(0, [-3.2, -18.2, 0.0, -18.2, 0.0, -15.0, -3.2, -15.0], abdomen, DUMMY_BLACK, out);
      pen.inkShape(0, [0.0, -15.0, 3.2, -15.0, 3.2, -11.8, 0.0, -11.8], abdomen, DUMMY_BLACK, out);
      pen.inkShape(1, [-2.4, -17.6, 2.4, -17.6], abdomen, DUMMY_YEL_HI, out);
      pen.inkShape(0, [-5.8, -6.4, 5.8, -6.4, 5.4, -4.4, -5.4, -4.4], abdomen, DUMMY_SEAM, out);
    } else {
      pen.inkShape(1, [0, -21.6, 0, -2.0], abdomen, DUMMY_SEAM, out);
      pen.inkShape(0, [-4.8, -18.6, 4.8, -18.6, 4.4, -12.4, -4.4, -12.4], abdomen, DUMMY_PANEL, out);
      pen.inkShape(0, [-2.0, -16.8, 2.0, -16.8, 2.0, -14.0, -2.0, -14.0], abdomen, DUMMY_YELLOW, out);
    }
    return;
  }

  if (id === ATLAS) {
    // Electric Atlas (verified directly from uploaded photo):
    // Brushed aluminum outer shell framing a central dark-titanium chest plate + dark exposed cylindrical waist actuator!
    if (!rearTorso) {
      // Dark central titanium chest armor plate
      pen.inkShape(0, [-5.6, -20.2, 5.6, -20.2, 6.2, -13.0, 4.4, -7.8, -4.4, -7.8, -6.2, -13.0], abdomen, ATLAS_SLATE, out);
      pen.inkShape(0, [-4.4, -19.2, 4.4, -19.2, 4.8, -13.2, 3.2, -9.0, -3.2, -9.0, -4.8, -13.2], abdomen, ATLAS_DARK, out);
      // Subtle specular aluminum collar highlight + Boston Dynamics amber chest micro-badge
      pen.inkShape(1, [-6.4, -21.2, 6.4, -21.2], abdomen, ATLAS_SPEC, out);
      pen.inkShape(1, [-3.0, -18.2, 2.6, -18.2], abdomen, ATLAS_SPEC, out);
      pen.inkShape(0, [2.2, -17.0, 4.0, -17.0, 4.0, -16.0, 2.2, -16.0], abdomen, ATLAS_AMBER, out);
      // Exposed dark rotary cylindrical waist-actuator assembly right above pelvis
      pen.inkShape(0, [-5.2, -7.4, 5.2, -7.4, 4.8, -2.0, -4.8, -2.0], abdomen, ATLAS_DARK, out);
      pen.inkShape(1, [-3.6, -5.0, 3.6, -5.0], abdomen, ATLAS_STEEL, out);
      pen.inkShape(1, [-3.4, -3.2, 3.4, -3.2], abdomen, ATLAS_SPEC, out);
    } else {
      // Rear battery pack / dark titanium dorsal module + ventilation slots
      pen.inkShape(0, [-6.2, -20.4, 6.2, -20.4, 5.6, -8.4, -5.6, -8.4], abdomen, ATLAS_SLATE, out);
      pen.inkShape(0, [-4.4, -18.8, 4.4, -18.8, 4.0, -10.2, -4.0, -10.2], abdomen, ATLAS_DARK, out);
      pen.inkShape(1, [-3.0, -16.4, 3.0, -16.4], abdomen, ATLAS_AMBER, out);
      pen.inkShape(1, [-3.0, -13.4, 3.0, -13.4], abdomen, ATLAS_STEEL, out);
      pen.inkShape(0, [-5.0, -7.4, 5.0, -7.4, 4.6, -2.0, -4.6, -2.0], abdomen, ATLAS_DARK, out);
    }
    return;
  }
  if (drawHumanoidTorsoArmor(pen, id, rearTorso, abdomen, out)) return;

  if (id === ASPINALL) {
    if (!rearTorso) {
      // Tom Aspinall (verified from ESPN photo):
      // Sweeping dark-grey storm/clouds across BOTH upper pecs & collarbone (y = -21..-12, ZERO neck!)
      // + Roman numeral banner "IV.V.MMXIX" line right across upper sternum + side-rib storm wash
      pen.inkShape(0, [-8.2, -21.2, -2.0, -21.6, 4.8, -21.0, 8.6, -18.2, 6.8, -14.2, 1.2, -13.6, -5.8, -14.6, -8.8, -17.6], abdomen, ink.soft, out);
      pen.inkShape(0, [-7.2, -20.2, -1.2, -20.6, 5.2, -19.6, 6.8, -16.8, 2.4, -15.6, -4.6, -16.2, -7.6, -18.0], abdomen, ink.mid, out);
      // Center vortex spiral & Roman numeral dark bar across sternum
      pen.inkShape(0, [-4.4, -19.0, 3.6, -18.6, 4.2, -16.8, -4.0, -17.2], abdomen, ink.deep, out);
      pen.inkShape(1, [-6.4, -15.4, -1.0, -14.8, 5.0, -15.6], abdomen, ink.deep, out);
      // Lower-rib & oblique cloud shading on side torso
      pen.inkShape(0, [-7.6, -12.4, -3.4, -11.6, -2.6, -7.8, -6.8, -8.4], abdomen, ink.mid, out);
      pen.inkShape(1, [2.6, -12.8, 5.8, -10.8, 4.4, -7.6], abdomen, ink.mid, out);
    } else {
      // Rear upper-back dark cloud/wing shading across traps & shoulder blades
      pen.inkShape(0, [-8.2, -21.0, 0.0, -22.2, 8.2, -20.4, 7.2, -14.2, 0.0, -13.4, -7.6, -14.6], abdomen, ink.mid, out);
      pen.inkShape(0, [-5.6, -19.6, 5.4, -19.2, 4.6, -15.6, -5.0, -16.0], abdomen, ink.deep, out);
    }
    return;
  }

  if (id === HWANG_INSU) {
    // Hwang In-su: Iconic full-body Korean Irezumi chest/ribs Dokkaebi & rolling waves (strictly x in [-8.2,+8.0], y <= -4.5, ZERO neck & ZERO far-arm bleed!)
    if (!rearTorso) {
      // Twin chest hikae plates wrapping pecs & upper ribs with crisp sternum center split
      pen.inkShape(0, [-8.0, -20.8, -0.8, -20.4, -1.0, -13.0, -7.8, -13.8], abdomen, ink.mid, out);
      pen.inkShape(0, [0.8, -20.4, 7.8, -20.6, 7.6, -13.6, 1.0, -13.0], abdomen, ink.mid, out);
      pen.inkShape(0, [-6.6, -19.2, -1.8, -18.8, -2.0, -14.4, -6.4, -14.8], abdomen, ink.deep, out);
      pen.inkShape(0, [1.8, -18.8, 6.4, -19.0, 6.2, -14.6, 2.0, -14.4], abdomen, ink.deep, out);
      // Crimson Oni/peony accent flashes inside each pec panel
      pen.inkShape(0, [-5.2, -17.6, -3.2, -17.4, -3.4, -15.8, -5.0, -16.0], abdomen, ink.red, out);
      pen.inkShape(0, [3.2, -17.4, 5.0, -17.6, 4.8, -16.0, 3.4, -15.8], abdomen, ink.red, out);
      // Side oblique / rib cage munewari wave panels framing abs cleanly
      pen.inkShape(0, [-7.2, -12.0, -2.6, -11.4, -2.8, -5.6, -6.8, -6.2], abdomen, ink.mid, out);
      pen.inkShape(0, [2.6, -11.4, 7.0, -11.8, 6.6, -6.0, 2.8, -5.6], abdomen, ink.mid, out);
      pen.inkShape(1, [-6.0, -10.0, -3.4, -8.4, -5.8, -7.0], abdomen, ink.deep, out);
      pen.inkShape(1, [5.8, -10.0, 3.4, -8.4, 5.6, -7.0], abdomen, ink.deep, out);
      pen.inkShape(1, [-6.8, -16.4, -1.6, -16.0], abdomen, ink.soft, out);
      pen.inkShape(1, [1.6, -16.0, 6.6, -16.4], abdomen, ink.soft, out);
    } else {
      // Full traditional Irezumi Dokkaebi backpiece across traps, lats & lower back
      pen.inkShape(0, [-8.2, -21.0, 0.0, -21.8, 8.0, -20.8, 6.8, -6.8, 0.0, -5.4, -7.0, -6.8], abdomen, ink.mid, out);
      pen.inkShape(0, [-5.8, -19.4, 5.8, -19.2, 4.8, -9.2, -5.0, -9.4], abdomen, ink.deep, out);
      pen.inkShape(0, [-2.4, -16.6, 2.4, -16.6, 2.0, -13.0, -2.0, -13.0], abdomen, ink.red, out);
      pen.inkShape(1, [-5.2, -14.2, 0.0, -15.6, 5.2, -14.2], abdomen, ink.soft, out);
    }
    return;
  }

  if (id === OLIVEIRA) {
    if (!rearTorso) {
      // Charles Oliveira (verified from ESPN photo):
      // Iconic HUGE detailed roaring Lion / chest masterpiece spanning both pecs & sternum + ribs!
      pen.inkShape(0, [-7.6, -20.8, 6.8, -20.4, 7.6, -14.2, 3.6, -11.4, -4.2, -11.6, -7.8, -14.8], abdomen, ink.mid, out);
      pen.inkShape(0, [-5.4, -19.4, 4.8, -19.0, 5.4, -14.6, 1.8, -12.8, -2.8, -13.0, -5.6, -15.2], abdomen, ink.deep, out);
      // Lion mane radial highlights & central script down sternum/abs
      pen.inkShape(1, [-4.2, -17.4, 0.0, -18.2, 3.8, -17.2], abdomen, ink.soft, out);
      pen.inkShape(1, [-3.0, -15.0, 0.2, -14.2, 2.8, -15.0], abdomen, ink.soft, out);
      pen.inkShape(0, [-5.2, -10.2, -1.4, -9.8, -1.8, -6.2, -5.6, -6.8], abdomen, ink.mid, out);
      pen.inkShape(0, [1.8, -10.2, 5.4, -9.6, 4.8, -6.4, 1.6, -6.8], abdomen, ink.mid, out);
    } else {
      // Iconic full-back angel wings & portrait masterpiece
      pen.inkShape(0, [-8.6, -21.2, 0.0, -22.4, 8.6, -20.8, 6.8, -10.4, 0.0, -7.8, -7.0, -10.8], abdomen, ink.mid, out);
      pen.inkShape(0, [-6.0, -19.4, 6.0, -19.2, 4.4, -12.2, -4.6, -12.4], abdomen, ink.deep, out);
    }
    return;
  }

  if (id === LOPES) {
    if (!rearTorso) {
      // Diego Lopes (verified from ESPN photo):
      // Bold curved upper-chest script arc ("DREAM BELIEVE AND MAKE IT HAPPEN") + lower-sternum gothic emblem
      pen.inkShape(0, [-7.2, -20.6, -1.2, -19.2, 5.8, -20.2, 6.4, -17.8, -1.0, -16.8, -7.4, -18.2], abdomen, ink.deep, out);
      pen.inkShape(1, [-6.2, -19.2, -0.8, -18.0, 5.2, -18.8], abdomen, ink.soft, out);
      // Second curved lettering bar + rib filigree
      pen.inkShape(0, [-4.6, -14.8, 3.8, -14.6, 3.2, -12.8, -4.2, -13.0], abdomen, ink.mid, out);
      pen.inkShape(1, [-6.0, -10.8, -2.6, -8.2], abdomen, ink.deep, out);
      pen.inkShape(1, [2.8, -10.6, 5.6, -8.0], abdomen, ink.deep, out);
    } else {
      pen.inkShape(0, [-6.2, -20.4, 6.0, -20.2, 4.8, -13.2, -5.0, -13.6], abdomen, ink.mid, out);
      pen.inkShape(1, [-4.4, -18.2, 4.2, -18.0], abdomen, ink.deep, out);
    }
    return;
  }

  if (id === PEREIRA) {
    if (!rearTorso) {
      // Alex Pereira (verified from ESPN photo):
      // Muted crimson curved snake arc on collarbone + detailed dark chest dragon & floral shading
      pen.inkShape(0, [-6.8, -21.2, -3.4, -20.6, -2.4, -17.4, -5.2, -17.2, -6.2, -19.2], abdomen, ink.red, out);
      pen.inkShape(0, [-2.0, -20.2, 5.6, -19.6, 6.8, -14.8, 2.4, -13.4, -2.2, -15.4], abdomen, ink.mid, out);
      pen.inkShape(0, [-4.6, -17.6, 1.4, -17.2, 4.8, -14.8, 3.6, -13.4, .2, -15.2, -4.4, -15.8], abdomen, ink.deep, out);
      pen.inkShape(1, [-3.6, -16.4, .6, -16.0, 3.8, -14.2], abdomen, ink.soft, out);
      pen.inkShape(0, [-3.8, -12.2, .8, -11.8, 2.6, -10.2, 1.2, -9.6, -3.2, -10.6], abdomen, ink.deep, out);
      pen.inkShape(1, [2.8, -12.0, 5.2, -9.6, 4.0, -7.4], abdomen, ink.deep, out);
    }
    return;
  }

  if (id === JON_JONES) {
    if (!rearTorso) {
      // Jon Jones: Iconic clean diagonal "Philippians 4:13" script across upper chest (clearly visible in guard!)
      pen.inkShape(0, [-4.8, -19.2, 4.4, -17.0, 4.0, -15.4, -5.0, -17.6], abdomen, ink.deep, out);
      pen.inkShape(1, [-4.2, -18.2, 3.6, -16.2], abdomen, ink.soft, out);
    }
    return;
  }

  if (id === ADESANYA) {
    // Israel Adesanya (verified UFC 243 / UFC 287 real-life tattoos — ZERO neck ink!):
    //   1. "BROKEN NATIVE" bold gothic horizontal lettering banner across upper chest (y = -20.5..-18.3)
    //   2. African continent outline + Nigeria highlight on center sternum (y = -16.8..-12.6)
    //   3. Naruto Eight-Trigrams (Kurama) circular sealing spiral cleanly around lower abdomen/navel (y = -9.6..-5.4)
    if (!rearTorso) {
      // 1. "BROKEN NATIVE" upper-chest bold gothic script bar
      pen.inkShape(0, [-7.0, -20.4, 7.0, -20.4, 6.8, -18.3, -6.8, -18.3], abdomen, ink.deep, out);
      pen.inkShape(1, [-6.0, -19.4, -3.4, -19.4], abdomen, ink.soft, out);
      pen.inkShape(1, [-1.8, -19.4, 1.8, -19.4], abdomen, ink.soft, out);
      pen.inkShape(1, [3.2, -19.4, 5.8, -19.4], abdomen, ink.soft, out);
      // 2. African continent silhouette on center sternum + tiny Nigerian emerald highlight dot!
      pen.inkShape(0, [-2.2, -16.8, 1.6, -16.8, 2.8, -15.2, 1.2, -12.6, -0.4, -12.8, -1.4, -14.6, -2.6, -15.6], abdomen, ink.mid, out);
      pen.inkShape(1, [-1.6, -16.2, 1.4, -16.0, 1.8, -14.8, 0.4, -13.0], abdomen, ink.deep, out);
      pen.inkShape(0, [-1.4, -15.4, -0.2, -15.4, -0.2, -14.4, -1.4, -14.4], abdomen, packHex('16a34a'), out);
      // 3. Naruto Eight-Trigrams / Kurama circular sealing spiral around lower belly/navel!
      pen.inkShape(0, [-2.8, -8.8, 2.8, -8.8, 3.2, -6.4, 2.0, -5.2, -2.0, -5.2, -3.2, -6.4], abdomen, ink.mid, out);
      pen.inkShape(1, [-2.4, -7.2, 0.0, -8.4, 2.4, -7.2, 0.0, -5.6, -2.4, -7.2], abdomen, ink.deep, out);
      pen.inkShape(1, [-1.0, -7.2, 1.0, -7.2], abdomen, ink.soft, out);
    } else {
      // Rear upper-back script line & shoulder-blade linework
      pen.inkShape(0, [-6.4, -20.2, 6.4, -20.2, 5.8, -18.2, -5.8, -18.2], abdomen, ink.deep, out);
      pen.inkShape(1, [-4.2, -15.6, 4.2, -15.6], abdomen, ink.mid, out);
    }
    return;
  }

  if (id === CARLOS_PRATES) {
    // Carlos "The Nightmare" Prates (verified from UFC official full-body studio stance photo — ZERO neck ink!):
    //   - Front: Bold ornate cursive "Muay Thai" script spanning upper chest/pecs (y = -20.2 .. -15.0) + dark side-rib script; clean lean lower 6-pack abs!
    //   - Rear : Iconic "The Nightmare" dark clown / gothic full backpiece visible during 360° Spinning Back Elbow!
    if (!rearTorso) {
      // Ornate cursive "Muay Thai" upper-chest script arc (strictly below collarbone)
      pen.inkShape(0, [-7.2, -20.0, -1.4, -19.2, 6.8, -19.8, 7.0, -17.0, 0.2, -16.4, -7.2, -17.2], abdomen, ink.deep, out);
      pen.inkShape(1, [-6.4, -18.8, -2.0, -17.8, 2.2, -18.6, 6.0, -18.0], abdomen, ink.soft, out);
      // Secondary lower-pec script flourishes & side rib ink (clean sculpted lower abdomen)
      pen.inkShape(0, [-5.6, -15.6, -1.0, -15.2, -1.4, -13.8, -5.4, -14.2], abdomen, ink.mid, out);
      pen.inkShape(0, [1.2, -15.4, 5.6, -15.6, 5.2, -14.0, 1.4, -13.8], abdomen, ink.mid, out);
      pen.inkShape(1, [-6.8, -11.6, -4.4, -8.8], abdomen, ink.deep, out);
      pen.inkShape(1, [4.6, -11.4, 6.6, -8.6], abdomen, ink.deep, out);
    } else {
      // Full "The Nightmare" dark gothic clown backpiece (visible during 360° spinning back elbow!)
      pen.inkShape(0, [-7.8, -20.8, 0.0, -21.6, 7.8, -20.6, 6.4, -8.6, 0.0, -7.4, -6.6, -8.8], abdomen, ink.mid, out);
      pen.inkShape(0, [-5.4, -19.2, 5.4, -19.0, 4.4, -10.8, -4.6, -11.0], abdomen, ink.deep, out);
      pen.inkShape(0, [-2.2, -16.4, 2.2, -16.4, 1.8, -13.8, -1.8, -13.8], abdomen, ink.red, out);
      pen.inkShape(1, [-4.4, -13.2, 0.0, -12.0, 4.4, -13.2], abdomen, ink.soft, out);
    }
    return;
  }

  if (id === MICHAEL_MORALES) {
    // Michael "Spider-Man" Morales (verified 1:1 from UFC 322 studio photo 4869426 — ZERO neck ink!):
    //   - Front: Right pec Sun/Eye sunburst mandala + Left pec Demon Slayer Tanjiro portrait w/ crimson forehead scar accent (`ink.red`) + center sternum crest; clean sculpted 6-pack abs!
    //   - Rear : Ornamental geometric dark upper-back piece visible during 360° Magny Spinning Back Elbow!
    if (!rearTorso) {
      // Right pec: Sun / All-Seeing Eye sunburst mandala
      pen.inkShape(0, [-7.4, -19.6, -2.0, -19.4, -1.8, -14.2, -7.2, -14.6], abdomen, ink.mid, out);
      pen.inkShape(0, [-5.8, -18.2, -3.2, -18.0, -3.4, -15.6, -5.6, -15.8], abdomen, ink.deep, out);
      pen.inkShape(1, [-6.6, -16.8, -2.4, -16.8], abdomen, ink.soft, out);
      // Left pec: Iconic Demon Slayer Tanjiro piece w/ subtle crimson scar flash!
      pen.inkShape(0, [1.2, -20.0, 7.4, -19.6, 7.2, -13.2, 1.4, -13.6], abdomen, ink.mid, out);
      pen.inkShape(0, [2.2, -18.8, 6.2, -18.6, 6.0, -14.4, 2.4, -14.6], abdomen, ink.deep, out);
      pen.inkShape(0, [3.6, -18.2, 5.2, -18.0, 5.0, -16.6, 3.6, -16.8], abdomen, ink.red, out);
      pen.inkShape(1, [2.2, -15.4, 6.2, -15.6], abdomen, ink.soft, out);
      // Center sternum ornamental point (strictly below collarbone; clean lower 6-pack abs!)
      pen.inkShape(0, [-1.4, -20.2, 1.4, -20.2, 0.8, -15.0, -0.8, -15.0], abdomen, ink.deep, out);
    } else {
      // Rear geometric ornamental upper-back piece (flashes during UFC Vegas 96 360° Spinning Back Elbow!)
      pen.inkShape(0, [-7.6, -20.6, 0.0, -21.4, 7.6, -20.6, 6.0, -10.8, 0.0, -9.2, -6.2, -10.8], abdomen, ink.mid, out);
      pen.inkShape(0, [-5.0, -19.0, 5.0, -19.0, 4.0, -12.6, -4.0, -12.6], abdomen, ink.deep, out);
      pen.inkShape(1, [-4.8, -16.4, 0.0, -14.8, 4.8, -16.4], abdomen, ink.soft, out);
    }
    return;
  }

  if (id === ILIA_TOPURIA) {
    // Ilia "El Matador" Topuria (verified 1:1 from ESPN 4350812 studio photo — ZERO neck ink!):
    //   - Front: Massive full-chest piece strictly below collarbone:
    //       1. Upper center sternum: Crowned Octagon Shield with bold "T" + flanking dark wings
    //       2. Both pectorals: Iconic split roaring Tiger face ("Knight in the Panther's Skin") w/ fiery amber-gold eyes & outer pine silhouettes!
    //       3. Lower abdomen: 100% CLEAN sculpted 6-pack abs!
    //   - Rear : Clean athletic back w/ subtle dark rear-delt sleeve wrap on left shoulder!
    if (!rearTorso) {
      const tigerAmber = packHex('d97706');
      // Full-chest base dark realism canvas covering both pecs (y = -20.6..-12.6, clean abs below!)
      pen.inkShape(0, [-8.4, -20.2, -1.6, -19.6, 1.6, -19.6, 8.4, -20.2, 8.0, -12.6, 1.0, -13.0, 0.0, -12.4, -1.0, -13.0, -8.0, -12.6], abdomen, ink.mid, out);
      // Upper center sternum: Crowned octagon shield "T" crest
      pen.inkShape(0, [-1.8, -21.2, 1.8, -21.2, 2.0, -17.6, 0.0, -16.8, -2.0, -17.6], abdomen, ink.deep, out);
      pen.inkShape(1, [-1.1, -20.0, 1.1, -20.0], abdomen, ink.soft, out);
      pen.inkShape(1, [0.0, -20.0, 0.0, -17.6], abdomen, ink.soft, out);
      // Split roaring Tiger head halves across right & left pecs (dark stripes + muzzle)
      pen.inkShape(0, [-7.2, -18.8, -1.4, -18.2, -1.4, -13.4, -7.0, -13.8], abdomen, ink.deep, out);
      pen.inkShape(0, [1.4, -18.2, 7.2, -18.8, 7.0, -13.8, 1.4, -13.4], abdomen, ink.deep, out);
      // Fiery amber-orange tiger eyes piercing out from each pec!
      pen.inkShape(0, [-4.8, -16.8, -2.8, -16.6, -2.8, -15.6, -4.8, -15.8], abdomen, tigerAmber, out);
      pen.inkShape(0, [2.8, -16.6, 4.8, -16.8, 4.8, -15.8, 2.8, -15.6], abdomen, tigerAmber, out);
      // Subtle roaring fangs & tiger stripe highlights
      pen.inkShape(1, [-6.4, -14.8, -2.0, -14.4], abdomen, ink.soft, out);
      pen.inkShape(1, [2.0, -14.4, 6.4, -14.8], abdomen, ink.soft, out);
      pen.inkShape(1, [-6.6, -18.0, -3.6, -17.8], abdomen, ink.soft, out);
      pen.inkShape(1, [3.6, -17.8, 6.6, -18.0], abdomen, ink.soft, out);
    } else {
      // Clean athletic upper back with subtle left-shoulder temple-sleeve bleed
      pen.inkShape(0, [3.6, -21.0, 8.2, -20.4, 7.6, -15.8, 4.0, -16.4], abdomen, ink.mid, out);
      pen.inkShape(1, [4.6, -19.6, 7.2, -17.4], abdomen, ink.deep, out);
    }
    return;
  }

  if (id === CONOR_MCGREGOR) {
    // Conor "The Notorious" McGregor (1:1 ESPN studio photo ID 3022677 — ZERO neck ink!):
    //   - Front Upper Chest (y = -20.4..-13.0): Iconic Crowned Silverback Gorilla biting crimson heart + sunburst rays!
    //   - Front Mid-Abdomen (y = -11.8..-10.2): Bold arched dark "McGREGOR" script bar!
    //   - Front Lower Belly (y = -9.6..-4.6): Iconic roaring Bengal Tiger head w/ warm amber-orange muzzle highlight!
    //   - Rear Back: Clean athletic Irish back with Conor's signature vertical dark spine-helix tattoo!
    if (!rearTorso) {
      const crimsonHeart = packHex('b91c1c');
      const crownGold = packHex('d97706');
      const tigerAmber = packHex('c26124');
      // 1. Crowned Silverback Gorilla roaring across BOTH pecs (strictly below collarbone: y <= -13.0!)
      pen.inkShape(0, [-7.8, -19.8, -1.6, -20.4, 1.6, -20.4, 7.8, -19.8, 7.2, -13.2, 0.0, -12.8, -7.2, -13.2], abdomen, ink.mid, out);
      pen.inkShape(0, [-6.0, -18.8, 6.0, -18.8, 5.4, -13.8, -5.4, -13.8], abdomen, ink.deep, out);
      // Small crown gold glint & crimson heart/sunburst rays centered cleanly on sternum
      pen.inkShape(0, [-1.8, -20.2, 1.8, -20.2, 1.4, -18.8, -1.4, -18.8], abdomen, crownGold, out);
      pen.inkShape(0, [-2.4, -16.6, 2.4, -16.6, 1.8, -14.0, 0.0, -13.2, -1.8, -14.0], abdomen, crimsonHeart, out);
      // Gorilla brow & fang highlight strokes
      pen.inkShape(1, [-5.4, -17.8, -2.0, -17.4], abdomen, ink.soft, out);
      pen.inkShape(1, [2.0, -17.4, 5.4, -17.8], abdomen, ink.soft, out);
      pen.inkShape(1, [-2.2, -15.2, 2.2, -15.2], abdomen, ink.soft, out);
      // 2. Bold arched "McGREGOR" abdominal script banner
      pen.inkShape(0, [-6.4, -11.6, 0.0, -12.0, 6.4, -11.6, 6.0, -10.3, 0.0, -10.6, -6.0, -10.3], abdomen, ink.deep, out);
      // 3. Roaring Bengal Tiger head centered on lower abdomen
      pen.inkShape(0, [-5.4, -9.4, 0.0, -9.8, 5.4, -9.4, 4.6, -5.0, 0.0, -4.4, -4.6, -5.0], abdomen, ink.mid, out);
      pen.inkShape(0, [-3.8, -8.8, 3.8, -8.8, 3.2, -5.6, -3.2, -5.6], abdomen, tigerAmber, out);
      pen.inkShape(1, [-4.4, -8.0, -1.6, -7.6], abdomen, ink.deep, out);
      pen.inkShape(1, [1.6, -7.6, 4.4, -8.0], abdomen, ink.deep, out);
      pen.inkShape(1, [-2.4, -6.4, 2.4, -6.4], abdomen, ink.soft, out);
    } else {
      // Conor's iconic narrow dark vertical helix-cross running straight down the center spine (flashes during 180° Spinning Back Kick!)
      pen.inkShape(0, [-1.4, -20.4, 1.4, -20.4, 1.2, -5.4, -1.2, -5.4], abdomen, ink.mid, out);
      pen.inkShape(1, [0.0, -19.8, 0.0, -5.8], abdomen, ink.deep, out);
      pen.inkShape(1, [-2.4, -16.2, 2.4, -16.2], abdomen, ink.deep, out);
      pen.inkShape(1, [-2.2, -11.8, 2.2, -11.8], abdomen, ink.deep, out);
    }
    return;
  }

  if (id === CIRYL_GANE) {
    // Ciryl "Bon Gamin" Gane (verified 1:1 from ESPN studio photos 4426000 — ZERO neck ink!):
    //   - Front Upper Sternum (y = -19.8..-14.6): Iconic sharp black Sak Yant / Tribal Sunburst geometric emblem right between pecs; clean sculpted 6-pack abs!
    //   - Rear Back: Sleek vertical French geometric spine monogram (visible cleanly on turning elbows/spin kicks!).
    if (!rearTorso) {
      // Center-chest Tribal Sun / Sak Yant starburst mandala (strictly centered between pecs, zero collarbone/neck bleed!)
      pen.inkShape(0, [-2.8, -18.8, 0.0, -20.0, 2.8, -18.8, 3.4, -16.8, 2.2, -14.8, 0.0, -14.0, -2.2, -14.8, -3.4, -16.8], abdomen, ink.mid, out);
      pen.inkShape(0, [-1.8, -18.0, 1.8, -18.0, 2.2, -16.2, 0.0, -15.0, -2.2, -16.2], abdomen, ink.deep, out);
      // Crisp radial sun rays flaring cleanly outward from sternum disk
      pen.inkShape(1, [0.0, -20.4, 0.0, -13.6], abdomen, ink.deep, out);
      pen.inkShape(1, [-4.4, -17.0, 4.4, -17.0], abdomen, ink.deep, out);
      pen.inkShape(1, [-3.4, -19.4, 3.4, -14.6], abdomen, ink.deep, out);
      pen.inkShape(1, [3.4, -19.4, -3.4, -14.6], abdomen, ink.deep, out);
      // Subtle center medallion highlight dot
      pen.inkShape(0, [-0.7, -17.3, 0.7, -17.3, 0.7, -16.3, -0.7, -16.3], abdomen, ink.soft, out);
    } else {
      // Sleek vertical French geometric spine monogram running down upper-mid spine
      pen.inkShape(0, [-1.0, -19.6, 1.0, -19.6, 0.8, -8.8, -0.8, -8.8], abdomen, ink.mid, out);
      pen.inkShape(1, [0.0, -20.0, 0.0, -8.4], abdomen, ink.deep, out);
      pen.inkShape(1, [-2.2, -16.4, 2.2, -16.4], abdomen, ink.deep, out);
      pen.inkShape(1, [-1.8, -12.6, 1.8, -12.6], abdomen, ink.deep, out);
    }
    return;
  }

  if (id === EDDIE_HALL) {
    if (!rearTorso) {
      // Eddie Hall (verified from Wikimedia photo): Upper-shoulder tribal bleed + dark chest cross/script on pec!
      pen.inkShape(0, [-8.4, -21.4, -4.2, -21.6, -5.2, -18.2, -8.2, -18.6], abdomen, ink.deep, out);
      pen.inkShape(0, [4.6, -21.2, 8.2, -20.6, 7.4, -17.8, 4.8, -18.2], abdomen, ink.deep, out);
      // Iconic small vertical cross on left chest visible in photo
      pen.inkShape(1, [1.8, -17.4, 2.0, -13.4], abdomen, ink.deep, out);
      pen.inkShape(1, [0.4, -16.0, 3.4, -16.0], abdomen, ink.deep, out);
    }
  }
}

export function drawThighTattoos(skin, id, upper, pal) {
  if (id === BRUCE_LEE) {
    // Game of Death yellow tracksuit trousers down thighs with bold black outer racing stripe!
    skin.inkShape(0, [.38, -3.4, 1.04, -3.0, 1.04, 3.0, .38, 3.4], upper, BRUCE_YEL_MID, pal);
    skin.inkShape(0, [.42, 0.4, 1.02, 0.4, 1.02, 2.8, .42, 3.2], upper, BRUCE_YEL_DARK, pal);
    skin.inkShape(0, [.40, -1.1, 1.02, -1.0, 1.02, 0.5, .40, 0.5], upper, BRUCE_STRIPE, pal);
    skin.inkShape(1, [.48, -2.4, .96, -2.0], upper, BRUCE_YEL_HI, pal);
    return;
  }
  if (id === MADONGSEOK) return; // Clean athletic boxing/MMA shorts silhouette (no partial thigh strips)
  if (id === YUJIRO) {
    // Yujiro Hanma: Full-coverage baggy black martial-arts trousers covering entire thigh width (ZERO knee/slit flesh poke!)
    skin.inkShape(0, [-.08, -5.2, 1.12, -4.8, 1.12, 4.8, -.08, 5.2], upper, YUJIRO_PANTS_MID, pal);
    skin.inkShape(0, [.02, -0.6, 1.10, -0.4, 1.10, 4.6, .02, 5.0], upper, YUJIRO_PANTS_DARK, pal);
    skin.inkShape(1, [.22, -2.6, .96, -2.0], upper, YUJIRO_PANTS_HI, pal);
    return;
  }
  if (id === KIM_JONG_UN) {
    // Wide obsidian tailored black Mao suit trousers (100% thigh coverage)
    skin.inkShape(0, [-.10, -5.4, 1.14, -5.0, 1.14, 5.0, -.10, 5.4], upper, KIM_SUIT_MID, pal);
    skin.inkShape(0, [.02, -0.4, 1.12, -0.2, 1.12, 4.8, .02, 5.2], upper, KIM_SUIT_DARK, pal);
    skin.inkShape(1, [.18, -2.5, .96, -2.0], upper, KIM_SUIT_HI, pal);
    return;
  }
  if (id === TRUMP) {
    // Tailored deep navy-blue business suit trousers (100% thigh coverage)
    skin.inkShape(0, [-.10, -5.4, 1.14, -5.0, 1.14, 5.0, -.10, 5.4], upper, TRUMP_SUIT_MID, pal);
    skin.inkShape(0, [.02, -0.4, 1.12, -0.2, 1.12, 4.8, .02, 5.2], upper, TRUMP_SUIT_DARK, pal);
    skin.inkShape(1, [.18, -2.5, .96, -2.0], upper, TRUMP_SUIT_HI, pal);
    return;
  }
  if (id === TRUMP) {
    // Tailored navy-blue business suit jacket + crisp white V-shirt + ICONIC EXTRA-LONG BRIGHT RED POWER TIE + tiny US flag lapel pin!
    if (!rearTorso) {
      // Crisp white dress-shirt V-opening across upper chest
      pen.inkShape(0, [-4.0, -22.8, 4.4, -22.8, 2.6, -13.2, 0.4, -10.8, -1.8, -13.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Suit jacket lapels framing white shirt V-front
      pen.inkShape(1, [-4.4, -22.4, -2.2, -13.0, -0.4, -10.2], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [4.6, -22.4, 2.8, -13.0, 1.2, -10.2], abdomen, TRUMP_SUIT_HI, out);
      // Center unbuttoned jacket vent shadow
      pen.inkShape(1, [0.4, -10.4, 0.4, -2.0], abdomen, TRUMP_SUIT_DARK, out);
      // ICONIC EXTRA-LONG BRIGHT RED POWER NECKTIE hanging all the way down past waistband!
      pen.inkShape(0, [-1.1, -22.2, 1.8, -22.2, 2.5, -4.2, 0.4, -1.6, -1.7, -4.2], abdomen, TRUMP_TIE_RED, out);
      pen.inkShape(0, [0.9, -20.5, 2.3, -4.4, 0.4, -1.8, 0.4, -4.4], abdomen, TRUMP_TIE_DARK, out);
      pen.inkShape(1, [-0.3, -21.0, -0.5, -4.5], abdomen, TRUMP_TIE_HI, out);
      // Tiny US Flag lapel pin cleanly on unobstructed front lapel below chin!
      pen.inkShape(0, [3.2, -16.0, 5.8, -16.0, 5.8, -14.0, 3.2, -14.0], abdomen, TRUMP_PIN_RED, out);
      pen.inkShape(0, [3.2, -16.0, 4.5, -16.0, 4.5, -15.0, 3.2, -15.0], abdomen, TRUMP_PIN_BLUE, out);
      pen.inkShape(1, [4.7, -15.2, 5.6, -15.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Jacket bottom hem & front pocket trim
      pen.inkShape(1, [-7.0, -4.4, -2.2, -4.0], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [2.8, -4.0, 7.0, -4.4], abdomen, TRUMP_SUIT_HI, out);
    } else {
      pen.inkShape(1, [0.0, -21.8, 0.0, -3.2], abdomen, TRUMP_SUIT_DARK, out);
      pen.inkShape(1, [-7.4, -18.4, 7.4, -18.4], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [-6.6, -4.6, 6.6, -4.6], abdomen, TRUMP_SUIT_HI, out);
    }
    return;
  }

  if (id === DUMMY) {
    skin.inkShape(0, [.78, -2.8, 1.02, -2.6, 1.02, 2.6, .78, 2.8], upper, DUMMY_SEAM, pal);
    skin.inkShape(1, [.48, -2.2, .48, 2.2], upper, DUMMY_PANEL, pal);
    return;
  }
  if (id === ATLAS) {
    // Electric Atlas: Dark circular hip rotary actuator + machined knee-actuator side pod on brushed silver thigh
    skin.inkShape(0, [.02, -3.0, .24, -3.0, .28, 2.8, .02, 2.8], upper, ATLAS_DARK, pal);
    skin.inkShape(0, [.72, -3.2, 1.02, -2.8, 1.02, 2.8, .72, 3.1], upper, ATLAS_SLATE, pal);
    skin.inkShape(0, [.80, -2.0, .96, -1.8, .96, 1.8, .80, 2.0], upper, ATLAS_DARK, pal);
    skin.inkShape(1, [.36, -2.4, .66, -2.2], upper, ATLAS_SPEC, pal);
    return;
  }
  if (drawHumanoidThighArmor(skin, id, upper, pal)) return;
  if (id === HWANG_INSU) {
    // Hwang In-su: Bold Korean Irezumi leg-sleeve wind-bars & waves visible below ROAD FC fight shorts
    const ink = tattooPalette(pal);
    skin.inkShape(0, [.50, -2.4, .92, -2.2, .94, 2.0, .52, 2.2], upper, ink.mid, pal);
    skin.inkShape(0, [.58, -1.5, .86, -1.3, .86, 1.3, .60, 1.5], upper, ink.deep, pal);
    skin.inkShape(1, [.56, -1.8, .88, .4], upper, ink.soft, pal);
    return;
  }
  if (id === MICHAEL_MORALES) {
    // Michael Morales: Dark realism lower-thigh ink peeking cleanly below Royal Purple UFC Venum compression shorts!
    const ink = tattooPalette(pal);
    skin.inkShape(0, [.56, -2.1, .90, -1.9, .90, 1.7, .58, 1.9], upper, ink.mid, pal);
    skin.inkShape(0, [.62, -1.3, .82, -1.1, .82, 1.1, .64, 1.2], upper, ink.deep, pal);
    return;
  }
  if (id === CIRYL_GANE) {
    // Ciryl "Bon Gamin" Gane: Subtle dark "BON GAMIN" script band peeking just below Burgundy UFC shorts hem!
    const ink = tattooPalette(pal);
    skin.inkShape(0, [.58, -1.7, .74, -1.6, .74, 1.6, .58, 1.7], upper, ink.mid, pal);
    skin.inkShape(1, [.66, -1.4, .66, 1.4], upper, ink.deep, pal);
    return;
  }
  if (id !== OLIVEIRA) return;
  // Charles Oliveira: Real-life lower-quad ink peeking right below UFC shorts hem!
  const ink = tattooPalette(pal);
  const out = pal;
  skin.inkShape(0, [.56, -2.0, .86, -1.8, .88, 1.6, .58, 1.8], upper, ink.mid, out);
  skin.inkShape(0, [.62, -1.2, .80, -1.0, .80, 1.0, .64, 1.1], upper, ink.deep, out);
}

export function drawCalfTattoos(skin, id, lower, pal) {
  if (id === BRUCE_LEE) {
    // Game of Death yellow tracksuit leg + bold black side stripe + iconic Onitsuka yellow-and-black ankle shoe cuff!
    skin.inkShape(0, [-.04, -3.0, .86, -2.3, .86, 2.3, -.04, 3.0], lower, BRUCE_YEL_MID, pal);
    skin.inkShape(0, [.02, 0.4, .84, 0.4, .84, 2.2, .02, 2.8], lower, BRUCE_YEL_DARK, pal);
    skin.inkShape(0, [-.02, -1.0, .84, -0.8, .84, 0.5, -.02, 0.5], lower, BRUCE_STRIPE, pal);
    skin.inkShape(0, [.82, -2.3, 1.02, -2.1, 1.02, 2.1, .82, 2.3], lower, BRUCE_STRIPE, pal);
    skin.inkShape(1, [.12, -2.1, .76, -1.7], lower, BRUCE_YEL_HI, pal);
    return;
  }
  if (id === MADONGSEOK) return; // Clean bare athletic calves matching barefoot MMA gym stance
  if (id === YUJIRO) {
    // Yujiro Hanma: Full-coverage black Chinese kung-fu trousers cuffed cleanly above bare feet (ZERO inner-knee flesh gap!)
    skin.inkShape(0, [-.12, -5.2, .88, -4.4, .88, 4.4, -.12, 5.2], lower, YUJIRO_PANTS_MID, pal);
    skin.inkShape(0, [-.06, -0.4, .86, -0.3, .86, 4.2, -.06, 4.8], lower, YUJIRO_PANTS_DARK, pal);
    skin.inkShape(1, [.08, -2.2, .74, -1.8], lower, YUJIRO_PANTS_HI, pal);
    skin.inkShape(0, [.80, -4.2, .91, -4.0, .91, 4.0, .80, 4.2], lower, YUJIRO_PANTS_DARK, pal);
    return;
  }
  if (id === KIM_JONG_UN) {
    // Wide obsidian black suit trousers extending cleanly down onto platform dress shoes!
    skin.inkShape(0, [-.12, -5.4, 1.06, -4.6, 1.06, 4.6, -.12, 5.4], lower, KIM_SUIT_MID, pal);
    skin.inkShape(0, [-.06, -0.4, 1.04, -0.2, 1.04, 4.4, -.06, 5.0], lower, KIM_SUIT_DARK, pal);
    skin.inkShape(1, [.08, -2.4, .88, -1.9], lower, KIM_SUIT_HI, pal);
    return;
  }
  if (id === TRUMP) {
    // Tailored navy-blue suit trousers extending cleanly down onto glossy black leather Oxford shoes!
    skin.inkShape(0, [-.12, -5.4, 1.06, -4.6, 1.06, 4.6, -.12, 5.4], lower, TRUMP_SUIT_MID, pal);
    skin.inkShape(0, [-.06, -0.4, 1.04, -0.2, 1.04, 4.4, -.06, 5.0], lower, TRUMP_SUIT_DARK, pal);
    skin.inkShape(1, [.08, -2.4, .88, -1.9], lower, TRUMP_SUIT_HI, pal);
    return;
  }
  if (id === MR_SATAN) {
    // Mr. Satan: Classic tall dark-brown/maroon pro-wrestling boots with cream-and-gold top cuff!
    skin.inkShape(0, [.16, -2.8, 1.02, -2.2, 1.02, 2.2, .16, 2.6], lower, SATAN_BOOT_MID, pal);
    skin.inkShape(0, [.42, -2.5, 1.02, -2.1, 1.02, 2.1, .42, 2.4], lower, SATAN_BOOT_DARK, pal);
    skin.inkShape(0, [.14, -2.8, .28, -2.7, .28, 2.5, .14, 2.6], lower, SATAN_CREAM, pal);
    skin.inkShape(1, [.28, -2.6, .28, 2.4], lower, SATAN_GOLD, pal);
    skin.inkShape(1, [.34, -1.6, .88, -1.3], lower, SATAN_GI_HI, pal);
    return;
  }
  if (id === ADULT_GON) {
    // Adult Gon: Iconic full-coverage tall dark-green laced Hunter Boots wrapping entire calf down into ankle & boot foot!
    skin.inkShape(0, [.20, -4.4, 1.12, -3.8, 1.12, 3.8, .20, 4.4], lower, GON_BOOT_MID, pal);
    skin.inkShape(0, [.42, -0.4, 1.12, -0.2, 1.12, 3.8, .42, 4.2], lower, GON_BOOT_DARK, pal);
    skin.inkShape(0, [.18, -4.4, .32, -4.2, .32, 4.2, .18, 4.4], lower, GON_TRIM_CREAM, pal);
    skin.inkShape(1, [.33, -4.0, .33, 4.0], lower, GON_TRIM_ORANGE, pal);
    skin.inkShape(1, [.38, -2.4, .96, -1.8], lower, GON_BOOT_HI, pal);
    // Crisp front boot lace cross ticks
    skin.inkShape(1, [.46, -1.4, .46, 0.4], lower, GON_TRIM_CREAM, pal);
    skin.inkShape(1, [.64, -1.2, .64, 0.4], lower, GON_TRIM_CREAM, pal);
    skin.inkShape(1, [.82, -1.1, .82, 0.3], lower, GON_TRIM_CREAM, pal);
    return;
  }
  if (id === TRUMP) {
    // Tailored navy-blue business suit jacket + crisp white V-shirt + ICONIC EXTRA-LONG BRIGHT RED POWER TIE + tiny US flag lapel pin!
    if (!rearTorso) {
      // Crisp white dress-shirt V-opening across upper chest
      pen.inkShape(0, [-4.0, -22.8, 4.4, -22.8, 2.6, -13.2, 0.4, -10.8, -1.8, -13.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Suit jacket lapels framing white shirt V-front
      pen.inkShape(1, [-4.4, -22.4, -2.2, -13.0, -0.4, -10.2], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [4.6, -22.4, 2.8, -13.0, 1.2, -10.2], abdomen, TRUMP_SUIT_HI, out);
      // Center unbuttoned jacket vent shadow
      pen.inkShape(1, [0.4, -10.4, 0.4, -2.0], abdomen, TRUMP_SUIT_DARK, out);
      // ICONIC EXTRA-LONG BRIGHT RED POWER NECKTIE hanging all the way down past waistband!
      pen.inkShape(0, [-1.1, -22.2, 1.8, -22.2, 2.5, -4.2, 0.4, -1.6, -1.7, -4.2], abdomen, TRUMP_TIE_RED, out);
      pen.inkShape(0, [0.9, -20.5, 2.3, -4.4, 0.4, -1.8, 0.4, -4.4], abdomen, TRUMP_TIE_DARK, out);
      pen.inkShape(1, [-0.3, -21.0, -0.5, -4.5], abdomen, TRUMP_TIE_HI, out);
      // Tiny US Flag lapel pin cleanly on unobstructed front lapel below chin!
      pen.inkShape(0, [3.2, -16.0, 5.8, -16.0, 5.8, -14.0, 3.2, -14.0], abdomen, TRUMP_PIN_RED, out);
      pen.inkShape(0, [3.2, -16.0, 4.5, -16.0, 4.5, -15.0, 3.2, -15.0], abdomen, TRUMP_PIN_BLUE, out);
      pen.inkShape(1, [4.7, -15.2, 5.6, -15.2], abdomen, TRUMP_SHIRT_WHITE, out);
      // Jacket bottom hem & front pocket trim
      pen.inkShape(1, [-7.0, -4.4, -2.2, -4.0], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [2.8, -4.0, 7.0, -4.4], abdomen, TRUMP_SUIT_HI, out);
    } else {
      pen.inkShape(1, [0.0, -21.8, 0.0, -3.2], abdomen, TRUMP_SUIT_DARK, out);
      pen.inkShape(1, [-7.4, -18.4, 7.4, -18.4], abdomen, TRUMP_SUIT_HI, out);
      pen.inkShape(1, [-6.6, -4.6, 6.6, -4.6], abdomen, TRUMP_SUIT_HI, out);
    }
    return;
  }

  if (id === DUMMY) {
    // Training Dummy: Stitched canvas shin pad seam + yellow-black knee target marker
    skin.inkShape(0, [.02, -2.4, .22, -2.3, .22, 2.2, .02, 2.3], lower, DUMMY_SEAM, pal);
    skin.inkShape(0, [.82, -1.6, 1.02, -1.5, 1.02, 1.5, .82, 1.6], lower, DUMMY_SEAM, pal);
    skin.inkShape(0, [.36, -.9, .58, -.9, .58, .9, .36, .9], lower, DUMMY_YELLOW, pal);
    skin.inkShape(0, [.36, -.9, .47, -.9, .47, 0, .36, 0], lower, DUMMY_BLACK, pal);
    return;
  }
  if (id === HWANG_INSU) {
    // Hwang In-su: Full lower-leg Irezumi wave & Oni shading wrapping shins & calves
    const ink = tattooPalette(pal);
    skin.inkShape(0, [.08, -2.4, .78, -2.0, .80, 1.8, .10, 2.2], lower, ink.mid, pal);
    skin.inkShape(0, [.16, -1.6, .68, -1.3, .70, 1.1, .18, 1.4], lower, ink.deep, pal);
    skin.inkShape(0, [.32, -0.6, .52, -0.5, .52, 0.5, .32, 0.6], lower, ink.red, pal);
    skin.inkShape(1, [.18, -1.8, .70, .2], lower, ink.soft, pal);
    return;
  }
  if (id === CARLOS_PRATES) {
    // Carlos Prates: Iconic bold vertical gothic "DANGER" shin tattoo running down the front tibia!
    const ink = tattooPalette(pal);
    skin.inkShape(0, [.16, -1.7, .82, -1.4, .82, 0.6, .16, 0.8], lower, ink.deep, pal);
    skin.inkShape(1, [.24, -1.3, .24, 0.4], lower, ink.soft, pal);
    skin.inkShape(1, [.42, -1.2, .42, 0.3], lower, ink.soft, pal);
    skin.inkShape(1, [.60, -1.1, .60, 0.3], lower, ink.soft, pal);
    skin.inkShape(1, [.74, -1.0, .74, 0.2], lower, ink.soft, pal);
    return;
  }
  if (id === MICHAEL_MORALES) {
    // Michael Morales: Dark realism calf shading + crisp geometric ankle-band ring!
    const ink = tattooPalette(pal);
    skin.inkShape(0, [.14, -1.9, .62, -1.6, .64, 1.3, .16, 1.6], lower, ink.mid, pal);
    skin.inkShape(0, [.22, -1.2, .54, -1.0, .54, 0.8, .24, 1.0], lower, ink.deep, pal);
    skin.inkShape(0, [.72, -1.5, .86, -1.4, .86, 1.3, .72, 1.4], lower, ink.deep, pal);
    return;
  }
  if (id === CIRYL_GANE) {
    // Ciryl "Bon Gamin" Gane: Subtle sleek vertical geometric shin line running down front tibia (ESPN stance photo!)
    const ink = tattooPalette(pal);
    skin.inkShape(1, [.18, -1.0, .74, -0.8], lower, ink.deep, pal);
    skin.inkShape(1, [.34, -1.4, .34, -0.4], lower, ink.mid, pal);
    skin.inkShape(1, [.56, -1.3, .56, -0.3], lower, ink.mid, pal);
    return;
  }
  if (drawHumanoidCalfArmor(skin, id, lower, pal)) return;
  if (id !== ATLAS) return;
  // Electric Atlas (verified directly from uploaded photo):
  // Sleek matte-black carbon-fiber shin guard + dark ankle servo collar
  skin.inkShape(0, [.10, -2.5, .74, -2.1, .78, 1.6, .12, 2.2], lower, ATLAS_DARK, pal);
  skin.inkShape(0, [.20, -1.8, .64, -1.5, .66, 0.2, .22, 0.5], lower, ATLAS_SLATE, pal);
  skin.inkShape(1, [.22, -2.0, .66, -1.7], lower, ATLAS_STEEL, pal);
  skin.inkShape(0, [.82, -1.6, 1.02, -1.5, 1.02, 1.5, .82, 1.6], lower, ATLAS_DARK, pal);
}
