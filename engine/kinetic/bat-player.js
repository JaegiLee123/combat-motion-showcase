import {catalog,lookup,programme,book} from './bat-motion.js?v=20261221_092647_codex';
import {groups} from './bat-book.js?v=20261221_092647_codex';
import {draw,ready,defaultFX} from './bat-stage.js?v=20261221_092647_codex';
import {unlock,trigger,cues,wave} from './bat-audio.js?v=20261221_092647_codex';
import {mount} from './gear-player.js?v=20261221_092647_codex';
mount('batRoom',{catalog,lookup,programme,book,groups,draw,ready,defaultFX,unlock,trigger,cues,wave});
