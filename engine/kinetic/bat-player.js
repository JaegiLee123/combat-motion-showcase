import {catalog,lookup,programme,book} from './bat-motion.js?v=20261219_224021_gemini';
import {groups} from './bat-book.js?v=20261219_224021_gemini';
import {draw,ready,defaultFX} from './bat-stage.js?v=20261219_224021_gemini';
import {unlock,trigger,cues,wave} from './bat-audio.js?v=20261219_224021_gemini';
import {mount} from './gear-player.js?v=20261219_224021_gemini';
mount('batRoom',{catalog,lookup,programme,book,groups,draw,ready,defaultFX,unlock,trigger,cues,wave});
