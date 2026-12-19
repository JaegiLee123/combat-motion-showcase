import {catalog,lookup,programme,book} from './dagger-motion.js?v=20261219_224021_gemini';
import {groups} from './dagger-book.js?v=20261219_224021_gemini';
import {draw,ready,defaultFX} from './dagger-stage.js?v=20261219_224021_gemini';
import {unlock,trigger,cues,wave} from './dagger-audio.js?v=20261219_224021_gemini';
import {mount} from './gear-player.js?v=20261219_224021_gemini';
mount('daggerRoom',{catalog,lookup,programme,book,groups,draw,ready,defaultFX,unlock,trigger,cues,wave},s=>({
 walk:8,run:30,idle:16,reverse:34,down:44,rest:48,feint:19,bind:38,strip:69,ground:30,cross:25,
 over:14,press:26,rush:88,late:46,drop:42,cut:26
}[s.kind]??(s.h||12)));
