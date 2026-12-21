import {pose,low} from './julien-motion.js?v=20261221_092647_codex';
import {byId,signatures} from './julien-score.js?v=20261221_092647_codex';
import {impact,weight} from './julien-fx.js?v=20261221_092647_codex';
import {ramp} from './ohtani-motion.js?v=20261221_092647_codex';

// Keep the registered ids literal for the combat bank's inventory audit.
const registry=['sig-julien-range','sig-julien-corner','sig-julien-tie','sig-julien-pull','sig-julien-level','sig-julien-pivot','sig-julien-shell','sig-julien-split'];
export const julienSkills=registry.map(id=>signatures.find(s=>s.id===id));
const replyBeat={pull:18,shell:16,split:12};
export function playJulien(data,looks,skill,f,reply,R){
 const s=byId[skill.id.slice(11)];
 if(!s)throw new Error('Unknown Julien skill '+skill.id);
 const [a0,b0]=R.restPair(data,looks),cache=new Map();
 const bias=Math.max(-9,Math.min(11,b0.head[1]-75));
 function at(t){
   if(!cache.has(t))cache.set(t,pose(a0,s,t,{bias}));
   return cache.get(t);
 }
 const a=at(f),q=impact(s,f,at,reply),block=reply==='guard',miss=reply==='evade',clean=!block&&!miss;
 const W=(x,y,z,t)=>ramp(f,x,y)*(1-ramp(f,z,t));
 const foot=[0,0],up=[0,0],home=b0.hip[0],end=s.count-1;
 let last=home,x=home,when=0;
 function step(to,start,finish){
   const dx=to-last;
   if(Math.abs(dx)<.01)return;
   const span=Math.max(1,finish-start);
   x+=dx*ramp(f,start,start+span);
   for(let i=0;i<2;i++){
     const lead=(b0.ankles[i][0]<home)===(dx<0),u=Math.min(1,Math.max(0,(f-start)*2/span-(lead?0:1)));
     foot[i]+=dx*ramp(u,0,1);
     up[i]+=Math.min(4.7,Math.max(3.1,.6+Math.abs(dx)*.23))*Math.sin(Math.PI*u);
   }
   last=to;
 }
 const jab=replyBeat[s.id],tie=s.id==='tie',jabbing=jab?W(jab-8,jab,jab+1,jab+10):0;
 const bind=tie?W(12,25,52,70):0;
 let rock=0,chin=0,sink=0,roll=0,high=0,open=0,force=0,stung=false;
 if(tie){
   step(a0.hip[0]+65,1,21);step(a0.hip[0]+63,22,40);step(a0.hip[0]+65,49,64);
   when=64;rock+=bind*14;sink+=bind*4;
 }else if(jab){
   step(a0.hip[0]+(s.id==='pull'?49:54),0,jab-1);
   rock+=9*jabbing;sink+=2*jabbing;when=jab+2;
 }
 const pts=s.events.map(e=>at(e.frame).fists[e.hand]);
 const reach=W(s.events[0].frame-12,s.events[0].frame-3,s.hit+5,end-7);
 let cover=0,guard;
 for(const [i,e] of s.events.entries()){
   const t=f-e.frame,point=pts[i],final=i===pts.length-1,body=low(e),upper=e.kind==='upper';
   const distance=point[0]+(block?24:body?8:11)+(miss?25:0);
   step(distance,when,e.frame-3);
   const k=weight(e)*(miss?0:block?.23:1),stop=final?20:Math.min(14,s.events[i+1].frame-e.frame-1);
   const snap=W(e.frame,e.frame+2,e.frame+(final?6:3),e.frame+stop);
   const follow=W(e.frame,e.frame+(final?7:4),e.frame+(final?9:4),e.frame+stop);
   force=Math.max(force,snap*k);
   rock+=k*(body?15:upper?-18:-14)*snap;chin+=k*(body?11:upper?-19:-13)*snap;
   sink+=k*(body?5*follow:upper?-2*snap+4*follow:3*follow);roll+=k*(e.hand?-.4:.4)*snap;
   if(clean&&e.power===4&&!body)chin-=6*W(e.frame,e.frame+2,e.frame+3,e.frame+8);
   if(clean){
     const k=W(e.frame-9,e.frame-3,e.frame+2,e.frame+10);
     if(body)high=Math.max(high,k);else open=Math.max(open,k);
     if(t>=0&&t<7)stung=true;
   }
   if(block){
     const brace=W(e.frame-8,e.frame-2,e.frame+2,e.frame+9);
     if(brace>cover){cover=brace;guard=point}
   }
   if(final){
     const push=miss?0:block?6:e.power===4?19:12;
     step(distance+push,e.frame,e.frame+12);
     step(home,e.frame+14,end-1);
   }
   when=e.frame+3;
 }
 const hip=[x,b0.hip[1]+sink+(block?2:miss?1:0)*reach+.26*(up[0]+up[1])];
 const b=R.rigBody(b0,hip,rock+(miss?-10:block?3:0)*reach,{headDelta:chin-(miss?4:0)*reach,yaw:roll});
 for(let i=0;i<2;i++){
   const h=up[i];
   R.applyWalkLeg(b,b0,i,{x:b0.soles[i](4,2.3)[0]+foot[i],y:140.4-h,pitch:h*2,grounded:h<.25});
   const sh=b.shoulders[i];
   let target=[sh[0]-(i?10:14)+2*open-3*high,sh[1]-4-(miss?4:block?2:0)*reach+open*(i?10:12)-12*high];
   if(bind)target=R.mix(target,[a.shoulders[1][0]+(i?6:3),a.shoulders[1][1]+(i?11:-2)],bind);
   if(clean&&force)target=R.mix(target,[sh[0]-(i?8:13),sh[1]+(i?2:8)],force);
   R.setArmFlush(b,b0,i,target,[sh[0]+(i?2:-4),sh[1]+16]);
 }
 if(jabbing){
   const ref=at(jab);
   const goal=s.id==='pull'?[a0.head[0]+5,a0.head[1]-1]:s.id==='shell'?ref.elbows[0]:ref.fists[1];
   R.setFistExact(b,b0,1,R.mix(b.fists[1],goal,jabbing),[b.shoulders[1][0]-9,b.shoulders[1][1]+13]);
 }
 if(cover)R.setFistExact(b,b0,0,R.mix(b.fists[0],[guard[0]+1+force*4,guard[1]],cover),[b.shoulders[0][0]-5,b.shoulders[0][1]+15]);
 b.expression=stung?'hurt':force>.14?'fierce':'stare';b.hurt=Number(stung);
 const contact=!miss&&q.t===0?{attacker:0,defender:1,frame:f,point:q.aim,response:reply}:null;
 const held=bind>.1;
 // Each mask appears once. A distal arm closes across the other shoulder.
 const layers=held?[[0,5],[1,31],[0,26],[1,32],[0,32]]:
   block?[[1,31],[0,63],[1,32]]:[[1,63],[0,63]];
 return {poses:[a,b],response:reply,point:q.aim,order:[1,0],layers,
  rush:q,report:{center:159,h:119},contact,defenderFlash:clean&&q.t>=0&&q.t<2?(q.t?.13:.27)*q.weight:0};
}
