// Transfer contact timing onto the artist's Silverback instead of shaping
// his body into the measured individual's sagittal projection. All offsets
// below are relative to the original Tyson cut's belt pivot at 1.72 x.
import {chain,add,blend,clamp,ramp,win,mix,R,length} from './silver-motion.js?v=20261219_224021_gemini';
import {drumming,drumArm} from './silver-drum.js?v=20261219_224021_gemini';
import {lung} from './silver-face.js?v=20261219_224021_gemini';
import {follow,prop,fist} from './silver-strike.js?v=20261219_224021_gemini';
import {present,rollHand} from './silver-response.js?v=20261219_224021_gemini';
const {sin,cos,min,max,sqrt,hypot,atan2}=Math;
const softPlus=(x,r)=>x<=-r?0:x>=r?x:(x+r)**2/(4*r);
const rotate=([x,y],deg)=>[x*cos(deg*R)-y*sin(deg*R),x*sin(deg*R)+y*cos(deg*R)];
const hinge=(root,to,a,b,sign,limit,gap)=>{
 for(let i=0;i<10;i++){
   const y=chain(root,to,a,b,sign,limit)[1][1]+gap;
   if(y<.04)break;root[1]-=min(y,2);
 }
 return chain(root,to,a,b,sign,limit)
};
export function retarget(g,id,f){
 const walk=id==='walk',cyclic=['charge','stop','run'].includes(id)||(id==='chain'&&f<130);
 const h=-g.hip[1],settle=cyclic?(id==="run"?1:id==="stop"?1-ramp(f,24,62):win(f,6,33,93,122)):0,bias=walk?66.2:61;
 const drum=id==='beat'?drumming(f):null;
 const height=g.air?.height??47.5+(h-bias)*(drum ? .79 : cyclic||g.action||g.slam||g.response?mix(.63,1,ramp(h,60,70)):h>65&&!walk?1:.63);
 let tilt=walk?46+(g.tilt-80)*.52:clamp(46+((g.air?.tilt??g.action?.tilt??g.slam?.tilt??g.response?.tilt??g.tilt)-74)*.77,4,76);
 if(drum)tilt+=drum.up*(1.35*drum.roll+.48*drum.sway+.5*drum.recoil);
 if(cyclic)tilt=mix(tilt,clamp(50+(g.tilt-77)*.55,36,66),settle);
 const lift=id==='slam'?win(f,101,111,113,123):0;
 const hip=[0,-height-.86*lift],spine=(x,y)=>add(hip,...rotate([x,y],tilt-46));
 const head=spine(27.68,-51.94);
 if(walk){
   head[0]+=(g.raw[15][0]-72)*.011;
   head[1]+=(g.ear[1]+85)*.48;
 }else head[1]+=(g.nod||0)*.9;
 if(g.action)follow(g,head);
 if(g.pursuit){
   const {turn,load,glance,press}=g.pursuit;
   g.face='watch';g.turn=turn;
   head[1]+=1.54*load+1.31*press-1.91*glance;
   head[0]+=1.76*load-1.25*press;
   g.yaw+=R*(1.89*load-3.6*glance);
 }
 if(g.response){
   const r=g.response;
   head[0]+=r.head[0];head[1]+=r.head[1];
   g.turn=r.turn;g.face='watch';
 }
 if(g.slam){
   const {phase:t,high,press}=g.slam;
   // Look between the hands before they fall. The head follows the
   // compression a little later than the shoulder girdle.
   head[0]+=1.75*press-7.2*high-1.6*win(t,43,47,49,54);
   head[1]+=1.7*win(t,55,62,63,74)-1.2*high-2.85*win(t,42,47,50,54);
   g.turn=.24*win(t,8,18,21,29)+.23*win(t,69,82,88,100)+.14*lift;
   g.yaw-=2.9*lift*R;
   head[1]-=.97*lift;
   g.face='watch';
 }
 if(g.air){
   const {a,b,brace}=g.air;
   // The eyes pick the landing before the shoulders come around.
   const focus=win(f,a-6,a+5,b-4,b+4);
   const pull=id==='meteor'?win(f,31,43,61,67):0;
   head[0]+=2.6*focus+.9*brace-5.7*pull;
   head[1]-=1.9*focus-1.2*brace+1.3*pull;
   g.yaw+=R*(3.1*win(f,b-19,b-8,b,b+7)+.85*brace);
   g.turn=.19*win(f,b+9,b+20,b+26,b+44);
   g.face='watch';
 }
 if(drum){
   head[0]+=drum.up*(-1.95+1.1*drum.roll-.96*drum.nod);
   head[1]+=drum.up*(-1.7+1.29*drum.nod-1.8*drum.lift);
   g.yaw+=drum.up*(drum.nod*1.92-drum.roll*1.2)*R;
   g.turn=.54*win(f,28,54,63,93)+.28*win(f,72,86,91,111);
 }
 if(id==='catch'){
   const carry=win(f,44,67,90,102),flinch=win(f,106,110,112,126);
   head[0]-=carry*6.5;
   head[1]+=2*flinch-carry*3.1;
   g.yaw+=(6.4*win(f,8,23,28,46)-5.6*carry+3.8*flinch)*R;
   g.turn=.33*win(f,118,136,142,169);
   // The eyes follow the grounded partner first. The chest then
   // rocks onto the forelimbs as he starts to get up.
   const low=win(f,135,154,164,184),alert=win(f,163,182,191,222);
   head[0]+=2.07*low-1.6*alert;head[1]+=2.6*low-2.2*alert;
   g.yaw+=R*(8.1*low-2.1*alert);
 }
 const quiet=id==='idle'||id==='rest';
 const rise=quiet?lung({id,f:max(0,f-3)}).swell:0;
 const shoulders=[],roots=[],legs=[],arms=[],wrists=[],pads=[],feet=[],hands=[];
 const x=walk?g.x*.78:g.x;
 const rearPhase=walk?Math.sin(f*Math.PI/50):0;
 for(let j=0;j<2;j++){
   const z=j?1:-1;
   const foot=g.feet[j].slice();
   foot[0]=walk?foot[0]*.78+(j?-6:-27):foot[0]-17;
   const root=add(hip,j?-25.17:-35.36,j?-9.95:-15.35);
   const upright=g.slam?win(g.slam.phase,17,35,43,54):1-ramp(tilt,6,42);
   root[0]+=(j?19:22)*upright;
   root[1]+=11*upright;
   const dx=foot[0]-root[0];
   const div=cyclic||g.air||g.action||g.slam||g.response?softPlus(Math.abs(dx)-36,9):max(0,Math.abs(dx)-36);
   root[0]+=Math.sign(dx)*div;
   const [start,v,w]=g.legs[j];
   const angle=Math.acos(clamp(((v[0]-start[0])*(w[0]-v[0])+(v[1]-start[1])*(w[1]-v[1]))/(33*28),-1,1));
   const klen=walk?31**2+27**2+2*31*27*cos(angle):57.94**2;
   const hy=foot[1]-sqrt(max(0,klen-(foot[0]-root[0])**2));
   root[1]=walk?hy:cyclic||g.air||g.action||g.slam||g.response?root[1]+softPlus(hy-root[1],6):max(root[1],hy);
   legs.push(hinge(root,foot,31,27,1,131,15));feet.push(foot);roots.push(root);
   const s=j?spine(38.74,-28.64):spine(5.43,-35.96);
   if(id==='catch'){
     const push=win(f,154,174,180,204),inhale=win(f,171,184,192,220);
     s[0]+=(j?1.82:3.18)*push-1.42*z*inhale;
     s[1]+=(j?2.06:1.62)*push-1.97*inhale;
   }
   if(quiet){
     // A braced arm transmits the rib expansion through the shoulder
     // before the weight settles back onto the same two knuckles.
     s[0]+=z*(1.95*g.turn+.69*rise);
     s[1]-=rise*(j?.96:1.32)+1.1*z*g.turn;
   }
   const p=g.hands[j].slice(),u=clamp((-p[1]-16)/36);
   const elbowLift=win(p[1],-195,-152,-54,-18);
   const a=j?33.5:39,b=j?34:37.5;
   const drive=id==='catch'&&!j?win(f,3,23,122,151):0;
   if(walk){
     const cycle=(f-j*50+200)%100,phase=clamp((cycle-67)/33);
     const anchor=103-.9*cycle+90*ramp(phase,.04,.97);
     p[0]=(j?69:18)+.78*(anchor-73)-13*cos(g.wrists[j]*R);
     s[0]+=z*1.22*rearPhase+clamp((p[0]-s[0]-26)*.78,0,14);
     const flex=clamp(2*Math.acos(clamp(length(g.arms[j][0],g.arms[j][2])/63))/R,3,34);
     s[1]=p[1]-sqrt(max(0,a*a+b*b+2*a*b*cos(flex*R)-(p[0]-s[0])**2));
   }else {
     p[0]-=(j?10:8)*(1-.76*drive);
     if(cyclic){
       s[0]+=6*settle;
     }
     s[0]+=drive*17+elbowLift*(j?3:8);
     if(id==='beat')s[0]-=12*upright;
     if(g.action)prop(g,f,j,s,p);
     if(g.response)present(g,j,s,p);
     if(g.slam){
       const {phase:t,high,press}=g.slam;
       s[0]+=(j?8:14)*high+(j?1.7:2.7)*press;
       s[1]+=(j?-2:4.7)*high+(j?1.5:2.3)*press
          +(j?0:3.1)*win(t,43,47,50,52)-(j?3.6:4.5)*win(t,51,53,56,62);
       // Use the authored world contact, also when the run has added
       // 351 units to the hip. No drift from a second local-space blend.
       if(-p[1]<16.36){
         const loaded=t>45&&t<(j?94:80);
         p[0]=(loaded?(j?92:61):(j?70:39))+(id==='chain'?351:0)-x;
         p[1]=-16;
       }
     }
     if(g.air){
       const {a,b,strain,brace}=g.air;
       const high=id==='meteor'?win(f,a+2,a+10,b-12,b-5):0;
       s[0]+=strain*(j?2:3.8)+high*(j?6:11.5)+brace*1.6;
       s[1]+=high*(j?-2:4)-strain*2.25+brace*(j?1:3);
       const planted=1-ramp(-p[1],16.35,22);
       const anchor=(f<b/2?0:id==='leap'?216:id==='meteor'?135:0)+(j?70:39);
       p[0]=mix(p[0],anchor-x,planted);
       if(planted===1)p[1]=-16;
     }
     const dx=p[0]-s[0],dy=p[1]-s[1],d=hypot(dx,dy);
     if(cyclic||g.air||g.action||g.slam||g.response){
       // Slide the shoulder progressively as the arm unfolds. Switching
       // solves at a fixed wrist height made the shoulder pop on touchdown.
       const slide=softPlus(d-a-b+.38,9)/(d||1);
       s[0]+=dx*slide;s[1]+=dy*slide;
     }else{
       s[0]+=dx/(d||1)*min(12,max(0,d-a-b+.4));
       s[1]+=dy/(d||1)*min(9,max(0,d-a-b+.4));
       if(p[1]>-25){
         s[0]=clamp(s[0],p[0]-(a+b)*.8,p[0]+(a+b)*.8);
         s[1]=max(s[1],p[1]-sqrt(max(0,(a+b-.09)**2-(p[0]-s[0])**2)));
       }
     }
   }
   let ang=walk?g.wrists[j]:mix(67,g.wrists[j],u);
   if(drum){
     ang=drumArm(drum,j,hip,s,p,ang,f);
     // The hand that breaks contact later also takes the first landing.
     // Maintain a single world anchor during the last fraction of support.
     const planted=1-ramp(-p[1],16.36,20);
     ang=mix(ang,67,planted);
     p[0]=mix(p[0],(j?70:39)-x,planted);
   }
   if(id==='catch'&&(j||f<9||f>145)){
     // Both feet stay loaded. The free knuckles return to their starting
     // patch and take the body weight before the gripped hand is opened.
     const hold=1-ramp(-p[1],16.36,20);
     p[0]=mix(p[0],(j?70:39)-x,hold);
     if(hold===1)p[1]=-16;
     ang=mix(ang,67,hold);
   }
   const arm=hinge(s,p,a,b,-1,134,14);
   if(g.action)ang=fist(g.action,j,arm);
   if(g.response)ang=rollHand(g.response,j,arm);
   if(g.slam){
     const t=g.slam.phase,fore=atan2(arm[2][1]-arm[1][1],arm[2][0]-arm[1][0])/R;
     const curl=fore+3+11*win(t,19,30,45,52);
     // Turn through the descent while clear of the floor. Both wrists
     // finish the roll at first contact, never on the next exposure.
     const roll=67-24*max(0,53-t)-(j?22*win(t,87,91,93,99):25*win(t,73,77,79,85));
     ang=mix(mix(67,curl,ramp(-p[1],16.36,54)),roll,ramp(t,47,50));
   }
   if(g.air){
     // Angle the glove along the current forearm, then roll onto the
     // knuckles as they take weight. No block change at the apex.
     const fore=atan2(arm[2][1]-arm[1][1],arm[2][0]-arm[1][0])/R;
     const {a,b}=g.air;
     const wind=win(f,a-10,a,b-10,b-1);
     ang=mix(67,fore+12*wind+2,ramp(-p[1],16.36,51));
     if(id==='meteor')ang=mix(ang,67,ramp(f,67,71));
   }
   if(id==='catch'){
     // Don't leave the fist hanging downward as the forearm rises past the
     // face. The lifted ankle turns with the wrist throughout the swing.
     const fore=atan2(arm[2][1]-arm[1][1],arm[2][0]-arm[1][0])/R;
     if(!j)ang=mix(ang,fore+24+9*win(f,51,66,87,97),win(f,36,59,93,102));
     else{
       ang=mix(ang,fore+12,win(f,47,58,87,97));
       if(p[1]>-16.36)ang=67;
     }
   }
   arms.push(arm);hands.push(p);shoulders.push(s);wrists.push(ang);
   pads.push(add(arm[2],13*cos(ang*R),13*sin(ang*R)));
 }
 const support=[...arms.map(a=>Math.abs(a[2][1]+16)<.35),...legs.map(a=>Math.abs(a[2][1]+8)<.35)];
 const out={...g,x,hip,head,feet,hands,arms,legs,roots,shoulders,tilt,chest:blend(...shoulders,.5),support,wrists,pads,authored:true};
 if(drum)out.drum=drum;
 if(walk)out.raw=g.raw.map(p=>[p[0]-20,p[1]]);
 return out;
}
