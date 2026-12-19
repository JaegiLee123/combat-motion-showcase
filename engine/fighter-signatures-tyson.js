import {byId} from './tyson-score.js?v=20261219_224021_gemini';
import {pose,isLow} from './tyson-motion.js?v=20261219_224021_gemini';
import {impact,weight} from './tyson-fx.js?v=20261219_224021_gemini';
import {ramp} from './ohtani-motion.js?v=20261219_224021_gemini';

const bell=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
// The receiving player uses the contact points on the actual glove track.
// Each exchange has two shoe placements, staggered by half a step. Uppercuts
// rock the head up, body shots fold the ribs, jabs interrupt the stance.
function partner(R,base,s,f,reply,points,coverTarget){
 const block=reply==='guard',miss=reply==='evade',clean=reply==='yield';
 const home=base.hip[0],end=s.count-1,entry=s.slip||s.block;
 const first=s.events[0].frame,last=s.events.at(-1).frame;
 let highGuard=0,stung=false;
 let x=home,lean=0,sag=0,tilt=0,hit=0,twist=0,open=0;
 const foot=[home,home],lift=[0,0];
 const stride=(start,finish,distance,up)=>{
   if(Math.abs(distance)<.18)return;
   x+=distance*ramp(f,start,finish);
   const dur=finish-start;
   for(let i=0;i<2;i++){
     const side=distance<0?i:1-i;
     const u=limit((f-start)*2/dur-side,0,1);
     const z=ramp(u,0,1);
     foot[i]+=distance*z;
     lift[i]+=Math.min(up+.65,Math.max(2.9,Math.abs(distance)*.45))*Math.sin(Math.PI*u);
   }
 };
 let prev=home,when=0;
 const jab=entry?bell(f,entry-9,entry,entry+1,entry+10):0;
 if(entry){
   const set=coverTarget[0]+(s.block?32:34);
   stride(0,entry-2,set-home,3.4);prev=set;when=entry+1;
   lean+=jab*(s.block?14:8);sag+=jab*(s.block?4:1);
 }
 const reach=bell(f,first-11,first-2,last+6,end-5);
 for(const [i,e] of s.events.entries()){
   const t=f-e.frame,low=isLow(e),up=e.kind==='upper',w=weight(e),final=i===s.events.length-1;
   const pos=points[i][0]+(block?22:low?7.6:up?9.6:10.6)+(miss?27:0);
   stride(when,e.frame-3,pos-prev,miss?4.2:2.7);
   const next=final?end:s.events[i+1].frame;
   const duration=final?23:Math.min(15,next-e.frame-2);
   const snap=bell(t,0,up?3:2,final?7:3,duration);
   const echo=bell(t,0,final?7:4,final?10:4,duration);
   const amp=miss?0:w*(block?.25:1);
   lean+=amp*(low?14:-up*5-14)*snap;
   tilt+=amp*(low?10:up?-17:-10)*snap;
   sag+=amp*(low?5*echo:up?-2*snap+3*(echo-snap):3*echo);
   twist+=amp*(e.hand?-.42:.42)*snap;
   x+=(final?0:amp*4.3)*echo;
   hit=Math.max(hit,amp*snap);
   if(clean){
     const reach=bell(t,-9,-3,2,9);
     if(low)highGuard=Math.max(highGuard,reach);
     else open=Math.max(open,reach);
     if(t>=0&&t<=6)stung=true;
   }
   if(final){
     const push=miss?0:block?7:up?20:23;
     stride(e.frame,e.frame+11,push,5);
     stride(Math.max(e.frame+12,end-23),end,home-pos-push,4.2);
   }
   prev=pos;when=e.frame+(miss?1:4);
 }
 const duck=miss?reach:0,brace=block?reach:0;
 const hip=[x,base.hip[1]+sag+2.3*brace+duck+.36*(lift[0]+lift[1])];
 const b=R.rigBody(base,hip,lean-9*duck+brace*3,{headDelta:tilt-5*duck,yaw:twist});
 for(let i=0;i<2;i++){
   const h=lift[i];
   const lead=base.soles[i](4,2.3)[0]<base.hip[0];
   R.applyWalkLeg(b,base,i,{x:base.soles[i](4,2.3)[0]+foot[i]-home+(lead?5:0),y:140.4-h,pitch:h*1.8,grounded:h<.38});
 }
 for(let j=0;j<2;j++){
   const sh=b.shoulders[j],rear=j===1;
   const dx=rear?11:15;
   const drop=clean?open*(rear?11:13):0;
   const target=[sh[0]-dx+2*open-3*highGuard,sh[1]-4-4*duck-2*brace+drop-12*highGuard];
   R.setArmFlush(b,base,j,target,[sh[0]+(j?2:-4),sh[1]+16]);
 }
 if(jab>0){
   const goal=R.mix(b.fists[1],coverTarget,jab);
   R.setFistExact(b,base,1,goal,[b.shoulders[1][0]-8,b.shoulders[1][1]+13]);
 }
 if(block){
   for(const [i,e] of s.events.entries()){
     const k=bell(f,e.frame-8,e.frame-1,e.frame+1,e.frame+7);
     if(!k)continue;
     const pt=points[i],sh=b.shoulders[0];
     R.setFistExact(b,base,0,R.mix(b.fists[0],[pt[0]+.8+hit*5,pt[1]],k),[sh[0]-6,sh[1]+14]);
   }
   b.expression=hit>.1?'fierce':'stare';
 }else if(clean&&hit>0){
   for(let j=0;j<2;j++){
     const sh=b.shoulders[j];
     R.setArmFlush(b,base,j,R.mix(b.hands[j],[sh[0]+(j?-8:-13),sh[1]+(j?2:9)],hit),
       [sh[0]+(j?3:-5),sh[1]+15]);
   }
   if(hit>.2){b.hurt=1;b.expression='hurt'}
 }else if(duck>.6)b.expression='startle';
 if(stung){b.hurt=1;b.expression='hurt'}
 else if(clean&&!b.hurt)b.expression=reach>.3?'fierce':'stare';
 return b;
}
export function playTyson(data,looks,skill,f,reply,R){
 const s=byId[skill.id.slice('sig-tyson-'.length)];
 if(!s?.skill)return null;
 const [base,b0]=R.restPair(data,looks);
 const bias=limit(b0.head[1]-68,-5,11),samples=new Map();
 function at(k){
   if(!samples.has(k))samples.set(k,pose(base,s,k,{bias}));
   return samples.get(k);
 }
 const a=at(f),q=impact(s,f,at,reply);
 const points=s.events.map(e=>at(e.frame).fists[e.hand]);
 let counter;
 if(s.slip){const h=at(s.slip).head;counter=s.id==='slip-over'?[h[0]+20,h[1]-2]:[h[0],h[1]-20]}
 if(s.block){const u=at(s.block);counter=[u.elbows[1][0]+3,u.elbows[1][1]-1]}
 const b=partner(R,b0,s,f,reply,points,counter);
 const contact=q.t===0&&reply!=='evade'?{attacker:0,defender:1,frame:f,point:q.aim,response:reply}:null;
 const fall=reply==='yield'&&q.t>=0&&q.t<2;
 return {poses:[a,b],response:reply,point:q.aim,order:[1,0],layers:[[1,63],[0,63]],
   rush:q,report:{center:159,h:119},contact,defenderFlash:fall?(q.t?.14:.28)*q.weight:0};
}
