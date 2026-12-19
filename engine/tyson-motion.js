// Right-handed boxer. X down the ring, Y toward the canvas, Z toward the camera.
// All constraints are solved in rig space, then projected ONCE, including the feet.
import {local,MAT_Y as floor} from './build.js?v=20261219_224021_gemini';
import {track,hinge,ramp,add,mul,length} from './ohtani-motion.js?v=20261219_224021_gemini';
import {clips} from './tyson-score.js?v=20261219_224021_gemini';
const rad=Math.PI/180,sin=x=>Math.sin(x*rad),cos=x=>Math.cos(x*rad);
const sub=(a,b)=>add(a,mul(b,-1)),unit=a=>mul(a,1/(length(a)||1));
const mix=(a,b,t)=>add(a,mul(sub(b,a),t)),clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const windowAt=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const paths=new Map(clips.map(s=>[s.id,track(s.body)]));
export const lengths={thigh:15.6,shin:15.35,arm:13.55,forearm:13.9};
export const nearest=(s,f)=>s.events.reduce((a,b)=>!a||Math.abs(f-b.frame)<Math.abs(f-a.frame)?b:a,null);
export function expression(s,f){
 const id=s.id;
 if(id==='entry'&&f<82)return f<67?'low':f<71?'blink':'read';
 if(id==='win'&&f>19&&f<122)return f<39?'recover':f<50?'teeth':f<90?'roar':f<105?'grin':'recover';
 if(id==='stare'&&f>23&&f<82)return f<31?'blink':f<60?'front':f<64?'shut':f<75?'front':'grin';
 if(id==='fatigue'&&f>14&&f<129)return f<34?'low':f<51?'puff':f<74?'recover':f<87?'out':f<98?'puff':f<109?'half':'recover';
 if(id==='knee'&&f>11&&f<117)return f<21?'hurt':f<45?'half':f<67?'out':f<85?'low':f<103?'teeth':'puff';
 if(id==='headshot'&&f>=18&&f<62)return f<20?'wide':f<34?'hurt':f<40?'out':f<50?'half':'read';
 if(id==='fold'&&f>=16&&f<90)return f<28?'hurt':f<44?'out':f<63?'recover':'low';
 if(s.block&&f>=s.block&&f<s.block+5)return 'teeth';
 if(s.impulses?.some(v=>f>=v&&f<v+5))return 'blink';
 const a=nearest(s,f);
 if(a){
   const t=f-a.frame;
   if(t>=-9&&t< -3)return 'lock';
   if(t>=-3&&t<=3)return s.miss?'wide':a.power>=4?'snarl':a.action==='jab'?'lock':'teeth';
   if(t>3&&t<=9)return s.miss?'wide':'puff';
   if(t>9&&t<15)return 'read';
 }
 if(f<4||f>s.count-6)return 'guard';
 if(id==='idle')return f>=33&&f<=36||f>=114&&f<=116?'blink':f>62&&f<93?'read':'guard';
 if(f>s.count-19&&f<s.count-15&&!s.loop)return 'half';
 return s.trail?'read':'lock';
}
// Strike arcs are authored as wrist offsets from a rotating socket. The pole
// describes where the elbow travels, independently of the wrist and glove.
const attacks={
 jab:     [[26.9,-4.8, .7],[ .06,1,.24]],
 cross:   [[26.4,-6.1,-1.3],[-.12,1,.46]],
 lowjab:  [[26.9,1, .5],[.14,1,.26]],
 hook:    [[18.4,-8.1, 8.4],[.05,-1.26,1]],
 check:   [[19.2,-8.3, 8.7],[.08,-1.18,1]],
 over:    [[22.6,-9.5,-5.6],[-.06,-.49,1]],
 body:    [[22.1,4.5,-5.8],[-.22,.85,1]],
 liver:   [[21.8,4,7.5],[-.32,.86,1]],
 upper:   [[20.3,-9.1,-1.7],[.24,1,.38]],
 shovel:  [[18.1,-9.2,3.4],[.13,1,.54]]
};
export const isLow=a=>['body','liver','lowjab'].includes(a.action);
const powerShot=e=>e&&!['jab','lowjab','check'].includes(e.action);
const hooks=new Set(['hook','over','check']);
function strike(e,f,j,sh,guard,pole,bias,miss){
 const t=f-e.frame;
 if(j!==e.hand||t< -e.load-3.85||t>=e.release)return {w:guard,pole,drive:0};
 const L=e.action,upper=e.kind==='upper',wide=hooks.has(L),straight=e.kind==='straight';
 const side=j?-1:1,low=isLow(e),[finish,dir]=attacks[L];
 const power=powerShot(e);
 const coil=ramp(t,-e.load-3.85,-6.15)*(1-ramp(t,-2.5,.3));
 const fire=ramp(t,power?-4.1:-4.35,.1),reel=ramp(t,1.5,e.release);
 const blend=windowAt(t,-e.load-3,-4.2,1.8,e.release);
 let load=add(guard,[straight?-2:upper?-4.4:-5.6,upper?12.3:low?8.1:wide?3.4:.7,side*(wide?3:1.2)]);
 if(power){
   // Fold to the same-side ribs. Keep the opposite wrist on the cheek.
   const chamber=add(sh,[j?(low?-1.6:1.5):upper?4.4:low?-.65:1.1,upper?11:low?6:4.7,side*9.6]);
   load=chamber;
 }
 const rise=upper?-5.6:wide?-3.6:low?-1:0;
 const fin=add(sh,[finish[0],finish[1],finish[2]]);
 if(!low)fin[1]=(upper?-62.5:wide?-63.5:-62.2)+bias;
 const over=ramp(t,-.4,3.2);
 let target=add(fin,[wide?-3.6*over:upper?1.6*over:.4*over,
    upper?rise*over:L==='over'?4.4*over:wide?-1.5*over:0,
    wide?-side*over*4.7:0]);
 const overshoot=miss?ramp(t,0,5):0;
 target=add(target,[-overshoot*4.3,overshoot*2.6,overshoot*.8]);
 let w=mix(mix(guard,load,coil),target,fire);
 const curve=4*fire*(1-fire);
 w=add(w,[upper?3*curve:wide?1.8*curve:0,(upper?5:L==='over'?-7:wide?-3.8:low?2:0)*curve,side*(wide?6:low?3:.5)*curve]);
 const arc=4*reel*(1-reel);
 w=mix(w,guard,reel);
 w=add(w,[-arc*1.6,arc*(upper?2.3:wide?4:1.7),side*arc*2.6]);
 const flip=[dir[0],dir[1],dir[2]*side];
 if(wide){
   const wind=ramp(t,-4.1,-.1);
   flip[1]=.78+(flip[1]-.78)*wind;flip[2]*=.45+.55*wind;
 }
 const guide=mix(pole,flip,blend);
 if(upper){guide[0]-=.88*coil;guide[2]+=side*.6*coil}
 if(low){guide[0]-=(j?.79:.33)*coil}
 if(wide){guide[1]+=.5*arc;guide[2]+=side*2.3*arc}
 return {w,pole:guide,drive:windowAt(t,-5,-1,4,e.release)};
}
function guardHand(s,f,j,hip,head,sh){
 const id=s.id,side=j?-1:1;
 const W=(a,b,c,d)=>windowAt(f,a,b,c,d);
 const lower=id==='entry'?1-ramp(f,67+5*j,98+5*j):id==='win'?W(7,32,101,132):
   id==='stare'?W(6,36,64,83):id==='fatigue'?.65*W(14,42,102,143):0;
 const cover=id==='shell'?W(2,13,53,73):s.block?W(4,12,19,27):0;
 let pos=[head[0]+(j?18.9:7.5),head[1]+(j?7.2:9.25),side*(j?5.9:9.25)];
 const weight=(target,k)=>{if(k>0)pos=mix(pos,add(hip,target),k)};
 if(cover){
   pos[0]-=j?2.6*cover:.4*cover;
   pos[1]-=(j?4.3:5.6)*cover;
 }
 if(lower>0)pos=mix(pos,add(sh,[j?13:4,22.2,side*3.4]),lower);
 if(id==='win'&&!j){
   const lift=W(33,58,88,112);
   const a=84-210*lift;
   const raised=add(sh,[26.4*cos(a),26.4*sin(a),4.3]);
   pos=mix(pos,raised,W(32,39,105,113));
 }
 if(id==='stare')weight([j?14:5,-16.2,j?-2:3],W(64,81,85,103));
 if(id==='back'&&j)pos[0]+=6*W(5,18,23,39);
 if(id==='probe'&&j)pos[0]+=4*W(1,8,9,14);
 if(id==='headshot')pos=mix(pos,add(sh,j?[16,6,-5]:[8.7,11,7]),W(18,30,40,62));
 if(id==='fold')weight(j?[16,-6,-4]:[8,-3,6],W(16,27,48,82));
 if(id==='knee')weight(j?[16,-4,-5]:[10,7.8,9],W(20,46,80,115));
 if(id==='shell'&&f>26)weight(j?[13,-19,-5]:[5,-16,9],W(28,39,51,67));
 return pos;
}
function footPlan(s,f,i,heel){
 let x=(i?-11.8:21.5)+(s.offset||0),h=0;
 for(const [leg,a,b,delta,y] of s.steps){
   if(i!==leg)continue;
   const u=clamp((f-a)/(b-a),0,1);
   x+=delta*ramp(u,0,1);h+=y*Math.sin(Math.PI*u);
 }
 const a=heel+Math.min(14,h*2.6),depth=1-.19*Math.min(1,heel/36),z=i?3.6:-3.6;
 const sole=(u,v)=>{
   const vx=(u-5)*.96,vy=v-2.4;
   return [x+vx*cos(a)*depth-vy*sin(a),-.68-h+Math.min(0,vx*sin(a)+vy*cos(a)),z];
 };
 return {sole,ankle:sole(-1.2,-4.2),toe:sole(5,2.4),h,pitch:a};
}
export function pose(base,s,raw,{face=null,bias=0,miss=s.miss}={}){
 const f=clamp(raw,0,s.count-1),u=f/(s.count-1),angle=u*360;
 let [x,sink,lean,turn,chin,tilt]=paths.get(s.id)(f);
 const breath=.5-.5*cos(angle*2);
 const down=s.id==='knee'?windowAt(f,21,44,93,119):0;
 const e=nearest(s,f);
 if(s.skill)for(const hit of s.events){
   if(!powerShot(hit)||f<hit.frame-hit.load-3.85||f>hit.frame+7)continue;
   const e=hit,t=f-e.frame,upper=e.kind==='upper',right=!e.hand;
   const load=windowAt(t,-e.load-3.85,-6.7,-5.8,-1);
   const push=windowAt(t,-5,.2,1.3,6.5);
   const apex=upper?1:isLow(e)?32:e.action==='over'?32:28;
   x+=-5.4*load+1.7*push;
   lean+=(upper?26-lean:isLow(e)?-4.6-lean:-1.4-lean)*load+(apex-lean)*push;
   turn+=((right?61:-24)-turn)*load;
   sink+=load*(upper?1.6:1);
   chin+=load*4;
 }
 const back=Math.max(0,(35-turn)/83),fore=Math.max(0,(turn-41)/34);
 const heel=[Math.min(15,fore*15),Math.min(36,back*36)+27*down];
 const shoes=heel.map((pitch,i)=>footPlan(s,f,i,pitch));
 let y=-32.3+sink+breath*.34-1.12*down;
 const pelvic=clamp(11+.29*turn,-4,31);
 const roots=shoes.map((v,j)=>[x+(j?-1:1)*(3.3+sin(pelvic)*2.9),1.4+(j?-.5:.5)*sin(lean),j?3.6:-3.6]);
 const {thigh,shin,arm,forearm}=lengths;
 // Reach the mat without stretching the back leg. The toes never translate
 // until their support interval ends. The heel rotates about the toe pad.
 for(let j=0;j<2;j++){
   const a=shoes[j].ankle;
   const dx=roots[j][0]-a[0],maxH=Math.sqrt(Math.max(.01,(thigh+shin-.18)**2-dx*dx));
   y=Math.max(y,a[1]-maxH-roots[j][1]);
 }
 const hip=[x,y,0];
 for(const a of roots)a[1]+=y;
 const ankles=shoes.map(v=>v.ankle),knees=roots.map((a,j)=>hinge(a,ankles[j],thigh,shin,
    j?[1,.18,.45-.39*down]:[1,.06,-.34]));
 const joint=add(hip,[18.7*sin(lean),-18.7*cos(lean),0]);
 const neck=add(hip,[28.7*sin(lean),-28.7*cos(lean),1.3*sin(tilt)]);
 const head=add(neck,[1.75+.5*sin(chin),-.6+.25*breath,0]);
 const shoulders=[1,-1].map(side=>add(joint,[-side*(10.5*sin(turn)), -side*(tilt*.17+1.1*sin(turn)),side*10.5*cos(turn)]));
 const hands=[],fists=[],elbows=[],drive=[],angles=[];
 for(let j=0;j<2;j++){
   const side=j?-1:1,sh=shoulders[j];
   const guard=guardHand(s,f,j,hip,head,sh);
   guard[1]+=Math.sin((angle*2+45*j)*rad)*.39;
   const drop=clamp((guard[1]-sh[1]-3)/14,0,1);
   const pole=[(j?.23:-.36)*(1-drop)-.82*drop,1-.5*drop,side*(.22+.3*drop)];
   // When the near hand is raised above the shoulder, keep its elbow outside.
   if(s.id==='win'&&!j){
     const lift=windowAt(f,33,58,88,112),sweep=windowAt(f,31,39,103,116);
     const a=84-210*lift;
     const swivel=mix(pole,[-sin(a),cos(a),.75],sweep);
     pole.splice(0,3,...swivel);
   }
   const shot=s.events.find(v=>v.hand===j&&f>=v.frame-v.load-3.85&&f<v.frame+v.release);
   const r=shot?strike(shot,f,j,sh,guard,pole,bias,miss):{w:guard,pole,drive:0};
   const v=sub(r.w,sh),span=length(v);
   const wrist=add(sh,mul(unit(v),clamp(span,8.4,arm+forearm-.08)));
   const elbow=hinge(sh,wrist,arm,forearm,r.pole);
   const theta=Math.atan2(wrist[1]-elbow[1],wrist[0]-elbow[0])/rad;
   const l=(j?6.5:7.2)+r.drive*.72;
   elbows.push(elbow);hands.push(wrist);angles.push(theta);drive.push(r.drive);
   fists.push([wrist[0]+l*cos(theta),wrist[1]+l*sin(theta),wrist[2]]);
 }
 const d=base.d,origin=base.hip[0],project=a=>[origin+a[0]*d,floor+a[1]];
 const hip2=project(hip),head2=project(head),palms=hands.map(project);
 const key=face||expression(s,f);
 const soles=shoes.map(v=>(x,y)=>project(v.sole(x,y)));
 return {...base,hip:hip2,head:head2,angle:chin*.81,lean,pelvis:lean*.27,
   shoulders:shoulders.map(project),elbows:elbows.map(project),hands:palms,fists:fists.map(project),fistAngles:angles,
   roots:roots.map(project),ankles:ankles.map(project),knees:knees.map(project),
   soles,feet:soles.map(v=>v(0,0)),belt:local(hip2,d,lean*.27),chin:local(head2,d,chin)(12,6),
   frontArm:0,frontLeg:0,glove:1,grip:0,drive:0,handDrive:drive,matContact:0,squash:0,
   home:palms[0].slice(),projectedSpine:true,chestYaw:clamp((turn-46)*rad,-1.15,.44),hipYaw:pelvic*rad,
   expression:key==='hurt'?'hurt':key==='wide'?'startle':key==='snarl'?'fierce':'stare',roar:0,
   partScales:{'shoulders/0':1.04,'shoulders/1':1.05,'elbows/0':1.035,'elbows/1':1.065,'hands/1':1.08},
   tyson:{face:key,turn,tilt,f,spatial:{head,hip,shoulders,elbows,hands,fists,roots,knees,ankles},
     feet:shoes.map(b=>({rise:b.h,toe:b.toe,pitch:b.pitch})),action:e?.action,
     crossing:!!(e&&e.hand===1&&hands[1][2]>hands[0][2]-2.4&&Math.abs(f-e.frame)<7)}};
}
