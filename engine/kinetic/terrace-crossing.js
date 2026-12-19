// The same world continues east from the fallen deck. No scene change,
// actor relocation or replacement under the camera.
import {add,blend,length,mix,ramp,win,chain,clamp} from './average-math.js?v=20261219_224021_gemini';
const {sin,cos,atan2,asin,sqrt,PI,round,max,min}=Math;
export const bank=120,climb=3840,lip=5180,water=186;
export const sectionFloor=x=>x>=climb&&x<lip?bank:water;
export function traverse(ctx){
 const {ape,frame,e,animal,span,unroll,keyclip,turn,drive,clash,threat,size:s,gravity:g,N,LOW,F}=ctx;
 const {start,advance,engage,impact,join,prior,drop,rocked,getup,hang,pivot,jump,doubleIn,hold,move,write,enter,go,roster}=ctx;
 const a=F+351*s,b=a+351*s,c=b+540,d=c+351*s,l=d+615.95*s,p=l+216*s,q=p+351*s,r=q+135*s,t=r+615.95*s,u=t+216*s;
 const jumps=[];
 const cue=(f,kind='land',level=1.4,part='')=>{
   const v=ape[f],x=v.x+s*v.side*v.g.pads[0][0];
   e(f,kind,0,x,v.y,v.side,level,part)
 };
 function run(a,b,x,y){
   keyclip(a,b,'run',[],(f,w)=>frame(0,x+s*w.x,y,1,w,'drive'));
   for(let f=a+4;f<=b;f+=12)cue(f,'step',.68)
 }
 function leap(a,b,x,h,k,out,land,id='leap'){
   const src=animal(id),fall=id==='meteor',A=fall?36:32,B=fall?71:64,p=src[A],r=src[B];
   const keys=[[a,0],[out-4,A-8],[out,A],[land-1,B-1],[land,B],[land+3,B],[b,src.length-1]];
   span(a,b,f=>{
     const w=src[round(unroll(f,keys))],m=clamp((f-out)/(land-out));
     const fly=f>out&&f<land;
     const X=x+s*(fly?mix(p.x,r.x,m):w.x);
     const Y=fly?mix(h+p.hip[1]*s,k+r.hip[1]*s,m)-g*(f-out)*(land-f)/2-w.hip[1]*s:f<=out?h:k;
     ape[f]=frame(0,X,Y,1,w,fly?'air':'stand')
   });
   cue(out,'step',.89);cue(land,'land',fall?2.1:1.45,fall?'hammer':'');
   jumps.push([0,out,land])
 }
 // A branch carries the weight at a single fixed pivot. Forearm and upper
 // arm lengths are those of the original actor. Both grips land on the vine.
 const pivotX=b+270,pivotY=-241,radius=198;
 const catchAt=2675,release=2728;
 const cable=f=>{
   const k=clamp((f-catchAt)/(release-catchAt));
   const phase=1.59*(k-.5),tilt=sin(phase)*.98;
   const loose=max(0,f-release);
   const theta=loose?.70*cos(.038*loose)*Math.exp(-.010*loose):tilt;
   return [pivotX+radius*sin(theta),pivotY+radius*cos(theta)]
 };
 function swing(){
   const out=2653,land=2751,src=animal('meteor');
   const attach=(f,j)=>{const [x,y]=cable(f);return [x+(j?2:-2),y+(j?-6:6)]};
   const x0=b+s*src[36].x,x1=c+s*(src[71].x-135);
   const hanging=f=>{
      const [x,y]=cable(f),k=clamp((f-catchAt)/(release-catchAt));
      return [x+24+18*(k-.5),y+149+3*sin(k*PI)]
   };
   const v0=hanging(catchAt),v1=hanging(release);
   const arc=(f,p,q,t0,t1)=>{
     const k=clamp((f-t0)/(t1-t0));
     return [mix(p[0],q[0],k),mix(p[1],q[1],k)-g*(f-t0)*(t1-f)/2]
   };
   span(2630,2819,f=>{
     const row=round(unroll(f,[[2630,0],[2647,25],[out,36],[catchAt,47],[release,54],[2747,65],[land,71],[2755,71],[2773,98],[2819,145]]));
     let w=src[row];
     const active=f>out&&f<land;
     let x=f<=out?b+s*w.x:c+s*(w.x-135),y=LOW;
     const strength=win(f,out-5,catchAt,release,land-4);
     if(active){
       const pos=f<catchAt?arc(f,[x0,LOW+s*src[36].hip[1]],[v0[0],v0[1]-s*53],out,catchAt):
         f>release?arc(f,[v1[0],v1[1]-s*53],[x1,LOW+s*src[71].hip[1]],release,land):hanging(f);
       [x,y]=pos;
       if(f<catchAt||f>release)y-=s*mix(w.hip[1],-53,strength)
     }
     if(strength){
       const k=clamp((f-catchAt)/(release-catchAt));
       const hip=blend(w.hip,[-1,-53],strength);
       const chest=blend(w.chest,[-6+5*sin(k*PI),-93+2*cos(2*k*PI)],strength);
       const head=blend(w.head,[18,-112+2*sin(k*PI)],strength),arms=[],pads=[],wrists=[],legs=[],feet=[],shoulders=[];
       for(let j=0;j<2;j++){
         const [h,e,m]=w.arms[j],pt=attach(f,j);
         const target=[(pt[0]-x)/s,(pt[1]-y)/s];
         const shoulder=blend(h,add(chest,j?-10:10,j?1:-2),strength);
         const wrist=blend(m,add(target,0,10),strength);
         const arm=chain(shoulder,wrist,length(h,e),length(e,m),1,156);
         arms.push(arm);shoulders.push(shoulder);
         const angle=mix(w.wrists[j],-90,strength);
         wrists.push(angle);pads.push(add(arm[2],(13-3*strength)*cos(angle*PI/180),(13-3*strength)*sin(angle*PI/180)));
         const [a,z,toe]=w.legs[j],pass=sin(PI*(k-.58));
         const root=blend(a,[j?-14:1,j?-56:-51],strength);
         const leg=chain(root,blend(toe,[pass*48+(j?-24:12),-10+(j?-7:3)-Math.abs(pass)*14],strength),length(a,z),length(z,toe),1,155);
         legs.push(leg);feet.push(leg[2])
       }
       w={...w,hip,chest,head,arms,pads,wrists,legs,feet,shoulders,tilt:mix(w.tilt,8,strength),turn:.24*strength}
     }
     const v=ape[f]=frame(0,x,y,1,w,active?'air':'stand');
     if(f>=catchAt&&f<=release)v.cable=[attach(f,0),attach(f,1)]
   });
   cue(out,'step',.87);cue(catchAt,'snag',.94,'vine');cue(release,'release',.75,'vine');cue(land,'land',2.0,'hammer')
 }
 turn(2160,2177,F,LOW,-1);
 drive(2178,2256,F,LOW,1);
 clash(2257,2319,2284,'swipe',11,a,LOW);
 clash(2320,2410,2364,'scoop',12,a,LOW,1,36,0,2403);
 drive(2411,2498,a,LOW,1);
 clash(2499,2546,2518,'brace',13,b,LOW);
 clash(2547,2629,2576,'ram',13,b,LOW,1,65);
 swing();
 keyclip(2820,2865,'bluff',[[2837,39],[2850,84]],(f,w)=>frame(0,c+w.x*s,LOW,1,w));
 drive(2866,2944,c,LOW,1);
 clash(2945,3000,2963,'swipe-guard',16,d,LOW);
 clash(3001,3057,3026,'rake',16,d,LOW);
 keyclip(3058,3109,'slam',[[3076,45],[3082,53],[3085,53],[3097,82]],(f,w)=>frame(0,d+w.x*s,LOW,1,w));
 cue(3082,'land',1.94,'hammer');
 run(3110,3229,d,LOW);
 leap(3230,3306,l,LOW,bank,3248,3284);
 clash(3307,3338,3323,'brace',17,p,bank);
 clash(3339,3419,3361,'scoop',17,p,bank,1,27,0,3403);
 drive(3420,3499,p,bank,1);
 leap(3500,3585,q,bank,bank,3520,3555,'meteor');
 clash(3586,3626,3602,'buckle',18,r,bank);
 clash(3627,3700,3648,'ram',18,r,bank,1,68);
 keyclip(3701,3769,'bluff',[[3723,38],[3748,85]],(f,w)=>frame(0,r+w.x*s,bank,1,w));
 run(3770,3880,r,bank);
 leap(3881,3959,t,bank,water,3893,3935);
 clash(3960,4021,3991,'swipe',19,u,water);
 clash(4022,4069,4042,'rake-guard',20,u,water);
 leap(4070,4208,u,water,water,4102,4137,'meteor');
 threat(4209,4319,u+135*s,water,1);
 // Keep the original actors in world space after a hard knockdown.
 function floor(i,from,y,d=-1,id='fallen1'){
   hold(i,from,N-1,id,y,d)
 }
 function hitRun(i,from,h,end,off,y,kind='fly',part='rushHit'){
   impact(i,from,h,end,ape[h].x+off,1,kind,part,y)
 }
 function entry(i,x,y,b,end){
    const f=enter(i,x,-1,y,-1);
    if(f>=b)throw Error('late entry '+i+' '+f+' '+b);
    go(i,f,b,end,y,-1)
 }
 function cast(){
   hitRun(5,2160,2212,2276,111,LOW);
   floor(5,2277,LOW);
   entry(11,2012,LOW,2256,roster[11][2257].x);
   drop(11,2320,2359,LOW,-1);
   const first12=enter(12,2093,-1,LOW,-1);
   engage(12,first12,2293,2305,2309,'frontKick',102,-1,LOW);
   join(12,2310,2319,LOW);
   floor(12,2411,LOW);
   const first13=enter(13,2276,-1,LOW,-1);
   hitRun(13,first13,2484,2498,89,LOW,'whip');
   rocked(13,2630,N-1,null,LOW,-1);
   const first14=enter(14,2864,-1,LOW,-1);
   hitRun(14,first14,2751,2823,117,LOW,'fly','hammer');floor(14,2824,LOW);
   const first15=enter(15,3002,-1,LOW,-1);
   engage(15,first15,2794,2811,2836,'tackle',199,-1,LOW);
   engage(15,2837,2845,2857,2866,'hook',120,-1,LOW);
   hitRun(15,2867,2888,2967,130,LOW);floor(15,2968,LOW);
   entry(16,3302,LOW,2944,roster[16][2945].x);
   hitRun(16,3058,3082,3150,120,LOW,'fly','hammer');floor(16,3151,LOW);
   entry(17,4177,bank,3306,roster[17][3307].x);
   floor(17,3420,bank);
   const first18=enter(18,4610,-1,bank,-1);
   hitRun(18,first18,3555,3576,116,bank,'whip','hammer');
   join(18,3577,3585,bank);
   rocked(18,3701,N-1,null,bank,-1);
   entry(19,5550,water,3959,roster[19][3960].x);
   drop(19,4022,4065,water,-1);
   entry(20,5636,water,4021,roster[20][4022].x);
   engage(20,4070,4087,4098,4111,'punch',122,-1,water);
   hitRun(20,4112,4137,4208,116,water,'fly','hammer');floor(20,4209,water);
 }
 return {cast,jumps,pivotX,pivotY,cable,catchAt,release,bank,climb,lip,finish:u+135*s}
}
