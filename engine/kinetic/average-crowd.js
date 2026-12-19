// A side-scrolling stage. There is one horizontal world axis and one
// vertical axis, no lanes or per-person perspective transforms.
import {pose,cast,approach,retreat,takeById} from './average-motion.js?v=20261219_224021_gemini';
const {floor,max,min,round}=Math;
export const width=5680;
const reactions=['startle','duck','brace','slip','fold','guardLow','guard','cower'];
const lead={startle:13,brace:39,duck:28,slip:16,fold:21,guard:32,guardLow:32,cower:35,recoil:22,fall:15};
const formation=Array.from({length:100},(_,i)=>{
 const col=i%50,side=i<50?1:-1,p=cast(i);
 // Reserve room behind a stumbling actor for two steps and a seated pose.
 const margin=(side===1?155:108)+col*109+(col?25:0);
 const reaction=col===0?(side===1?'recoil':'fall'):col===1?(side===1?'brace':'duck'):
   reactions[(col*3+floor(i/50)+floor(p.reaction/4))%reactions.length];
 const id=reaction==='recoil'?'walk1':(i*7)%11<5?p.run:p.walk;
 const enter=approach(id),exit=retreat(id);
 const begin=6+floor(20*p.phase)+floor(col*.53);
 const finish=begin+enter.n;
 const when=211+floor(col*1.38)+floor(p.reaction*.43)-lead[reaction];
 const back=when+takeById(reaction).n+(reaction==='fall'?takeById('rise').n:0);
 const leave=max(back+4,388+floor(p.phase*35)+floor(col*.52));
 const end=reaction==='recoil'?back:leave+exit.length;
 return {i,col,side,margin,enter,exit,begin,finish,when,reaction,back,leave,end}
});
// A short wait is one shallow breath, not a sped-up full idle.
function hold(id,t,duration){
 if(id==='idle'&&duration<106){
   const u=t/duration;
   return pose(id,round(duration*.36*Math.sin(Math.PI*u)**2))
 }
 return pose(id,floor(t*takeById(id).n/duration))
}
export function crowdAt(frame){
 const f=((floor(frame)%540)+540)%540;
 return formation.map(v=>{
   const {i,side,margin,enter,exit,begin,finish,when,reaction,back,leave,end}=v;
   let g,dx=0;
   if(f<begin||f>=end){
     g=hold('idle',f<begin?f+540-end:f-end,begin+540-end);dx=g.x-enter.distance
   }else if(f<finish){
     g=enter.rows[f-begin];dx=g.x-enter.distance
   }else if(f<when){
     g=hold(i%12===0&&when-finish>=107?'rally':'idle',f-finish,when-finish);dx=g.x
   }else if(f<back){
     const n=takeById(reaction).n,t=f-when;
     g=t<n?pose(reaction,t):pose('rise',t-n);dx=g.x
   }else if(f<leave){
     const wait=leave-back;
     g=hold(i%6===0&&wait>=135?'rest':i%11===0&&wait>=101?'signal':'idle',f-back,wait);dx=g.x
   }else{g=exit[f-leave];dx=g.x}
   // Change the expression before the body recoils. The two nearest
   // observers can see the wind-up. The rest react to their neighbours.
   if(g.expression==='normal'&&f>=when-(v.col<3?26:8)&&f<back+15)
     g={...g,expression:i%3?'panic':'grit'};
   // World x already includes root motion. Keep the original g.x for
   // source-take inspection, never add it a second time in the renderer.
   return {i,x:side*(dx-margin),y:0,z:1,side,g}
 })
}
export function crowdCamera(o,f){
 const zoom=o.wide?720/width:2.12;
 const pan=min(1,max(-1,Number(o.pan)||0)),limit=width-720/zoom;
 const t=f-211;
 const shake=o.warp&&!o.bones&&t>=0&&t<15?Math.sin(t*1.37)*3.2*Math.exp(-t*.18):0;
 return {center:pan*limit-(o.wide?0:18*(1-Math.abs(pan))),zoom,deck:o.wide?416:Math.round(599+zoom*shake)}
}
