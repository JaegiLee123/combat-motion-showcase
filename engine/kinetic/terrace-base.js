// The Broken Span. Frame numbers here are exposure time, not source frames.
// X points right. Heights are absolute. Positive Y points down for every actor.
import {follow,sees} from './terrace-follow.js?v=20261219_224021_gemini';
import {pulse as chestHits} from './silver-index.js?v=20261219_224021_gemini';
import {traverse,sectionFloor} from './terrace-crossing.js?v=20261219_224021_gemini';
import {pose,compile,takeById,S,soleWidth} from './average-motion.js?v=20261219_224021_gemini';
import {stand} from './average-keys.js?v=20261219_224021_gemini';
import {sample,encounters,bind} from './average-cues.js?v=20261219_224021_gemini';
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {spinPose,tackle,aim,perch} from './terrace-brawl.js?v=20261219_224021_gemini';
import {response,cueStart} from './average-reactions.js?v=20261219_224021_gemini';
import {clamp,ramp,mix,win,blend,drawing} from './average-math.js?v=20261219_224021_gemini';
const {round,abs,sign,sin,PI,max,min,exp}=Math;
// The fully extended, dressed 170 cm silverback measures 148 units on the
// original sheet. Kim's upright crown is 123 units for 174.4 cm. The requested
// 1.3x character scale applies to the drawn body, pads, reach and ankle grip.
export const size=(170/174.4)*(123/148)*1.3;
export const people=20;
export const N=4320, TOP=-112, LOW=186, WEST=450, EAST=1710, LIP=940, EDGE=1500;

export const chapters=[[0,'위협'],[133,'회전 강타'],[396,'매달리기'],[616,'교량 압박'],[795,'붕괴'],[1053,'강바닥'],[1430,'너클 도약'],[1751,'여울 돌파'],[2160,'추격'],[2410,'물길 차단'],[2630,'덩굴 횡단'],[2820,'물보라'],[3110,'바위턱'],[3410,'거목 아래'],[3770,'폭포 추격'],[4120,'최후의 일격']];
export const gravity=9.81*(123/1.744)/3600;
export const signal=Array(people+1).fill(Infinity);
export const experiment=new URLSearchParams(globalThis.location?.search||'').get('experiment')==='stones';
export const noticed=(i,f)=>i>0&&f>=signal[i];
export const deck=f=>LOW*clamp((f-856)/44)**2;
// Vertical clearance is calculated from the surfaces, never the camera.
export function floorAt(x,f){
 if(x>=EAST)return sectionFloor(x);
 return x<WEST?TOP:x>=LIP&&x<EDGE?deck(f):0
}
export function nearest(x,y,f){
 const h=floorAt(x,f);
 return x>=EAST||y<=h+7?h:LOW
}
const unroll=(t,keys)=>{
 if(t<=keys[0][0])return keys[0][1];
 for(let i=1;i<keys.length;i++){
   const [a,x]=keys[i-1],[b,y]=keys[i];
   if(t<=b)return mix(x,y,(t-a)/(b-a))
 }
 return keys.at(-1)[1]
};
export const marks=[],roster=Array.from({length:people+1},()=>Array(N));
const ape=roster[0],e=(f,kind,i,x,y,side=1,level=1,part='')=>marks.push({f,kind,i,x,y,side,level,part});
const frame=(i,x,y,side,g,mode='stand')=>({i,x,y,side,g,mode});
const animal=id=>rowsFor(take(id),false);
const idle=animal('idle');
function span(a,b,fn){for(let f=a;f<=b;f++)fn(f)}
function keyclip(a,b,id,keys,fn){
 const rows=animal(id);
 span(a,b,f=>{
   const u=unroll(f,[[a,0],...keys,[b,rows.length-1]]);
   const g=rows[round(u)];
   ape[f]=fn(f,g,u)
 })
}
// A hit stop belongs only to the two participants. Each bystander, the
// breaking deck, particles and camera continue in display time.
function clash(a,b,h,key,i,x,y,d=1,carry=0,dy=0,land=0){
 const def=encounters.find(s=>s.id==='vs-'+key),beat=def.beats[0],H=beat.at;
 const stop=beat.kind==='miss'?0:h===2077?4:beat.kind==='hit'?3:1;
 const keys=key.startsWith('ram')?
   [[a,0],[h-9,22],[h-5,29],[h-3,34],[h-2,36],[h-1,38],[h,40]]:
   [[a,0],[h-7,H-10],[h-2,H-6],[h-1,H-4],[h,H]];
 if(stop)keys.push([h+stop,H]);
 keys.push([h+stop+5,H+6]);
 if(land)keys.push([land,H+47],[land+8,H+56]);
 keys.push([b,def.n-1]);
 const pt=sample(def,H,false).effects[0].contact,offset=pt[0]*(size-1)+({40:-7,432:-5,1256:-2,2020:-2,741:-4,1380:4,1837:-3,161:5,628:-2,1065:3,1647:3,1781:3,
      482:1.5,1701:2,2077:2,89:10,344:10,1174:12,1897:12,1314:3,1517:2,2284:2,2364:1.5,2576:12,2963:-2,3026:2,3361:2,3648:12,3991:2,4042:-2}[h]||0);
 span(a,b,f=>{
   const u=round(unroll(f,keys)),{g,cast}=sample(def,u,false);
   let p=cast[0];
   if(['guard','parry','counter'].includes(beat.kind)&&abs(u-H)<=9){
      const weight=1-ramp(abs(u-H),1,9);
      const trim=beat.kind==='parry'?(u<H?9:3):beat.kind==='guard'?4:0;
      p=bind(p,[pt[0]+trim-(beat.kind==='guard'?2:0),pt[1]*size],weight,beat.kind)
   }
   const rise=key==='scoop',k=clamp((u-(rise?51:49))/(rise?40:31));
   const slide=rise?k:1-(1-k)**2;
   const lift=0; // The original lift is already included in the hip. Never add a second arc.
   ape[f]=frame(0,x+size*d*g.x,y,d,g);
   const mode=rise&&u>48&&u<91?'air':key==='ram'&&u>49&&u<68?'skid':
              rise&&u>=91||key==='ram'&&u>=68?'rest':'stand';
   const v=frame(i,x+d*(p.x+offset+carry*slide),y+dy*k-lift,d*p.side,p.g,mode);
   // A bounded heel slide under deceleration after the shoulder check.
   if(key==='ram'&&u>49&&u<80)v.friction=1-k;
   roster[i][f]=v
 });
 e(h,beat.kind,i,x+size*d*pt[0],y+size*pt[1],beat.kind==='counter'||beat.kind==='parry'?-d:d,stop===4?2.4:stop===3?1.6:beat.kind==='counter'?1.12:.74,beat.part);
 if(land){
   const v=roster[i][land];
   e(land,'land',i,v.x,v.y,d,1.2);
   e(land+8,'step',i,v.x+42*d,v.y,d,.78)
 }
}
// Blocking for the ensemble. Every run starts and ends at a known foot
// print. The free foot passes through, the stance foot stays in world space.
const tracks=roster.slice(1);
function write(i,a,b,draw){
 const tape=tracks[i-1];
 span(a,b,f=>{
   if(tape[f])throw Error('double exposure '+i+' @ '+f);
   tape[f]=draw(f,(f-a)/max(1,b-a))
 })
}
function act(i,a,b,x,y,side,id,mode='stand'){
 const n=takeById(id).n-1,base=pose(id,0).x;
 write(i,a,b,(f,t)=>{
   const p=pose(id,round(n*t));
   return frame(i,x+(p.x-base)*side,y,side,p,mode)
 })
}
function wait(i,a,b,x,y,side,id='idle'){
 if(b<a)return;
 const base=pose(id,0).x,n=takeById(id).n-1;
 write(i,a,b,(f,t)=>{
   const p=pose(id,round(n*(t*max(1,round((b-a)/n))%1)));
   return frame(i,x+(p.x-base)*side,y,side,p,id.startsWith('fallen')?'rest':'stand')
 })
}
function run(...args){return footwork({roster,write,e},...args)}
export function footwork({roster,write,e},i,a,b,x,end,y,side=sign(end-x)){
 const d=(end-x)*side/S,back=d<0,n=b-a,steps=[],rows=[[0,...stand]];
 const stride=back?18:abs(d)<=52&&n<=20?26:24;
 const count=max(2,2*Math.ceil(abs(d)/stride/2)),period=n/(count+.40);
 const print=(v,j,x0)=>v?.side===side&&v.mode!=='grip'&&v.g.support?.[j]
    ?((v.x-x0)*side+v.g.feet[j][0])/S-soleWidth(j)*8.45:j?-8:8;
 const feet0=[0,1].map(j=>print(roster[i][a-1],j,x));
 const fast=abs(d)*S/n>1.8,amplitude=fast?50+i%3*4:23;
 for(let k=1;k<=count;k++){
   const j=back?(k+1)%2:k%2,t=period*k,phase=j?1:-1;
   const lift=fast?12.5:5.4,final=k>count-2;
   const toe=print(roster[i][b+1],j,end);
   const pos=final?d+toe:d*k/count+d/count*(fast?.26:.39);
   steps.push([j,max(.001,t-period*(k>1?(fast?1.57:1.06):.96)),t,pos,lift*(final?.73:1),back?-11:fast?26:15]);
   const last=k===count,power=last?.24:1;
   const tilt=last?6:fast?11+i%4:7;
   const hip=k===1?29.7:fast?32.5:31;
   rows.push([t,d*k/count,hip,tilt,tilt*.32,-9+phase*amplitude*power,fast?78:62,
      -7-phase*amplitude*power,fast?85:67,12*power*phase]);
   if(!last)rows.push([t+period*.56,d*(k+.56)/count,fast?34.6:32.7,tilt-2,-1,-3,74,5,58,0]);
   e(a+round(t),'step',i,x+side*pos*S,y,side,fast?.37:.2)
 }
 if(i===4&&b===934){
   rows.push([n,d,24,12,2,30,109,49,85,13])
 }else rows.push([n,d,...stand.slice(1)]);
 const seq=compile({id:'path-'+i+'-'+a,n:n+1,rows,steps,feet0,faces:[[3,n-4,back?'panic':i%2?'grit':'normal']]});
 write(i,a,b,f=>frame(i,x+seq[f-a].x*side,y,side,seq[f-a]))
}
function jump(i,a,out,land,b,x0,y0,x1,y1,arc,side=sign(x1-x0)){
 const end=pose('hop',97).x;
 const keys=[[a,0],[out,30],[land,61],[land+5,66],[b,97]];
 write(i,a,b,f=>{
   let u=round(unroll(f,keys));
   const k=clamp((f-out)/(land-out));
   if(f>out&&f<land)u=clamp(u,31,60);
   let p=pose('hop',u);
   if(i%3!==0&&k>0&&k<1)p={...p,expression:i%3===1?'panic':'grit'};
   // During free flight gravity is applied once to the pelvis, not separately to the foot rig.
   const motion=k>0&&k<1;
   const u0=pose('hop',30),u1=pose('hop',61);
   const x=motion?mix(x0+side*u0.x,x1+side*(u1.x-end),k):x0+side*p.x+(x1-x0-end*side)*k;
   const y=motion?mix(y0+u0.hip[1],y1+u1.hip[1],k)-gravity*(f-out)*(land-f)/2-p.hip[1]:mix(y0,y1,k);
   return frame(i,x,y,side,p,motion?'air':'stand')
 });
 e(out,'step',i,x0,y0,side,.74);
 e(land,'land',i,x1+side*22,y1,side,.74)
}
function pivot(i,a,b,x,y,d){
 write(i,a,b,(f,t)=>{
   const p=pose('duck',round(15*sin(t*PI)));
   return frame(i,x+(t<.5?d:-d)*p.x,y,t<.5?d:-d,p,'turn')
 })
}

// Both lines move on the same clock. A handoff keeps the previous pair's
// outgoing momentum while the next arrival is already inside arm's reach.
function turn(a,b,x,y,d){
 const mid=round((a+b)/2);
 keyclip(a,b,'jump',[[a+3,21],[mid-1,28],[mid,29],[b-3,21],[b-1,5]],(f,g)=>{
   const side=f<mid?d:-d;
   return frame(0,x+size*side*g.x,y,side,g,'turn')
 });
 e(mid,'step',0,x,y,-d,.52)
}
function drive(a,b,x,y,d){
 keyclip(a,b,'charge',[[a+6,18],[a+11,27],[b-14,95],[b-5,117]],(f,g)=>{
   return frame(0,x+size*d*g.x,y,d,g,'drive')
 });
 for(const u of [12,22,33,43,54]){
   const v=ape[a+u];e(a+u,'step',0,v.x+size*d*v.g.pads[0][0],y,d,.75)
 }
}
function bound(a,b,x,y){
 const start=1585,land=1620;
 keyclip(a,b,'leap',[[start-5,24],[start,32],[land,64],[land+5,70]],(f,g)=>{
   const k=clamp((f-start)/(land-start));
   const xx=x+size*(k>0&&k<1?mix(19,189,k):g.x);
   const yy=k>0&&k<1?mix(-47,-55,k)*size-gravity*(f-start)*(land-f)/2-size*g.hip[1]:0;
   return frame(0,xx,y+yy,1,g,k>0&&k<1?'air':'stand')
 });
 e(start,'step',0,x,y,1,.79);
 e(land,'land',0,ape[land].x+ape[land].g.pads[0][0]*size,y,1,1.65)
}
const A=843,B=A+32*size,D=B+351*size,C=D-32*size,E=C-32*size,F=E+216*size,G=F+32*size;
function threat(a,b,x,y,d,opening=false){
 const keys=opening?[[a,22],[a+14,49],[a+51,99],[b,150]]:[[a,0],[a+24,45],[b-33,105],[b,157]];
 const sheet=animal('beat');
 let j=0;
 span(a,b,f=>{
   const u=round(unroll(f,keys)),g=sheet[u];
   ape[f]=frame(0,x+d*g.x*size,y,d,g,'display');
   if(u>=chestHits[j]){
     e(f,'drum',0,x+d*size*g.chest[0],y+size*g.chest[1],d,1,'palm'+j%2);j++
   }
 })
}
threat(0,67,A,0,1,true);
clash(68,132,89,'ram',1,A,0,1,50);
turn(133,148,A,0,1);
clash(149,192,161,'recoil',8,A,0,-1);
jawPair(193,254,8,B,0,-1,false);
turn(255,271,B,0,-1);
span(272,395,f=>{
 const {g,dir}=spinPose(idle[f-272],f);
 ape[f]=frame(0,B,0,dir,g,'sweep')
});
e(298,'windup',0,B,0,1,.78);
e(304,'step',0,B,0,1,1.18);
e(319,'step',0,B,0,-1,1.24);
turn(396,413,B,0,1);
clash(414,461,432,'brace',9,B,0,-1);
clash(462,526,482,'scoop',9,B,0,-1,27,0,518);
turn(527,543,B,0,-1);
drive(544,615,B,0,1);
clash(616,663,628,'recoil',3,D,0);
clash(664,725,683,'swipe',3,C,0);
clash(726,794,741,'buckle',4,C,0);

keyclip(795,934,'slam',[[832,45],[839,53],[842,53],[856,75],[895,83],[900,86],[917,101]],
 (f,g)=>frame(0,C+size*g.x,deck(f),1,g,'platform'));
e(839,'crack',0,ape[839].x+size*ape[839].g.pads[0][0],0,1,1.8);
e(856,'split',0,1220,0,1,1.7);
e(900,'break',0,1220,LOW,1,2.4);
// Retain the original hold, exchange the two sides in the air, and release
// the ankle. Only the portion before the built-in loop/reset is used.
keyclip(935,1052,'catch2',[[960,27],[990,65],[1007,79],[1010,84],[1013,84],[1039,110],[1052,123]],
 (f,g)=>{
   const used=g;
   const v=frame(0,C+size*used.x,LOW,1,used);
   if(f<=1039)roster[4][f]=frame(4,v.x+g.other.hip[0]+(size-1)*g.other.legs[0][2][0]-111*(1-(1-clamp((f-1018)/21))**2),LOW,
      f<997?-1:1,g,'grip');
   return v
 });
e(960,'grip',4,ape[960].x+size*ape[960].g.other.feet[0][0],LOW-6,1,.64);
e(1010,'land',4,roster[4][1010].x,LOW,-1,2);

clash(1053,1102,1065,'recoil',5,C,LOW);
clash(1103,1153,1125,'scoop-miss',5,E,LOW);
clash(1154,1219,1174,'ram',5,E,LOW,1,49);
turn(1220,1237,E,LOW,1);
jawPair(1238,1359,6,E,LOW,-1,true);
clash(1360,1429,1380,'ram-guard',10,E,LOW,-1);
turn(1430,1445,E,LOW,-1);
clash(1446,1492,1461,'buckle',7,E,LOW);
clash(1493,1562,1517,'rake',7,E,LOW);
bound(1563,1633,E,LOW);
clash(1634,1680,1647,'recoil',3,F,LOW);
clash(1681,1750,1701,'scoop',3,F-32*size,LOW,1,27,0,1737);
turn(1751,1766,F-32*size,LOW,1);
clash(1767,1816,1781,'recoil',10,F-32*size,LOW,-1);
clash(1817,1875,1837,'swipe-guard',10,F,LOW,-1);
clash(1876,1940,1897,'ram',10,F,LOW,-1,63);
clash(1941,2007,1955,'buckle',6,F,LOW,-1);
clash(2008,2045,2020,'brace',6,F,LOW,-1);
clash(2046,2159,2077,'scoop',6,F,LOW,-1,86,0,2120);


// Compressed arrival, then brake on the nearest open print. Front and
// back use separate actions. Neither side ever waits for the other to reset.
const prior=(i,a)=>roster[i][a-1].x,go=(i,a,b,x,y=0,d)=>run(i,a,b,prior(i,a),x,y,d);
function move(i,a,b,id,y=0,d=roster[i][a-1].side,mode='stand'){
 act(i,a,b,prior(i,a),y,d,id,mode)
}
function hold(i,a,b,id='guard',y=0,d=roster[i][a-1].side){wait(i,a,b,prior(i,a),y,d,id)}
function drop(i,a,b,y,d){
 move(i,a,b,'sideFall',y,d,'seat');hold(i,b+1,b>=2160?N-1:2159,'fallen2',y,d)
}
function getup(i,a,b,y,d){move(i,a,b,'rise',y,d,'seat')}
function rocked(i,a,rest,resume,y,d){
 const b=a+29;
 move(i,a,b,'down',y,d,'seat');
 hold(i,b+1,rest,'fallen1',y,d);
 if(resume){
   const rise=round(mix(rest,resume,.43));
   move(i,rest+1,rise,'sit',y,d,'seat');getup(i,rise+1,resume,y,d)
 }
}
// A short patrol enters the same camera that the audience sees. The
// alert and the first attacking step are both consequences of visibility.
function enter(i,x,d,y,stop,walk=0){
 const p=pose('idle',0),a=walk?max(0,stop-Math.ceil(Math.abs(walk)/1.53)):stop;
 const base=x-d*walk;

 if(a>0)write(i,0,a-1,()=>frame(i,base,y,d,p,'unaware'));
 if(walk)run(i,a,stop,base,x,y,d);
 let f=0;
 for(;f<N;f++){
    const v=roster[i][f]||frame(i,x,y,d,p);
    if(sees(v,ape[f],lens[f]))break;
    if(!roster[i][f])roster[i][f]=v;
    roster[i][f].mode='unaware'
 }
 if(f===N)throw Error('never seen '+i);
 const at=roster[i][f]||frame(i,x,y,d,p);
 const ax=at.x;
 signal[i]=f;
 for(let u=f;u<=stop;u++)roster[i][u]=undefined;
 for(let n=marks.length-1;n>=0;n--)if(marks[n].i===i&&marks[n].kind==='step'&&marks[n].f>=f&&marks[n].f<=stop)marks.splice(n,1);
 // Keep the actor on the same print when the camera first reveals him.
 const origin=walk?lens[f].x-d*(327.6+pose('startle',0).head[0]):ax;
 write(i,f,f+7,k=>{
   const u=k-f,g=pose('startle',round(u*9/7));
   return frame(i,origin+d*g.x,y,d,{...g,expression:'startle'},'spot')
 });
 if(walk&&f>a+1){
    // End the previous stride with the same sole positions as the alert.
    for(let j=a;j<f;j++)roster[i][j]=undefined;
    for(let n=marks.length-1;n>=0;n--)if(marks[n].i===i&&marks[n].kind==='step'&&marks[n].f<f)marks.splice(n,1);
    run(i,a,f-1,base,origin,y,d);
    for(let j=a;j<f;j++){
      const v=roster[i][j];
      v.mode='unaware';
      // An upright head on patrol. The chin comes forward on recognition.
      v.g={...v.g,head:[v.g.head[0]-3.8*clamp((j-a)/4),v.g.head[1]]}
    }
    for(let n=marks.length-1;n>=0;n--)if(marks[n].i===i&&marks[n].kind==='step'&&marks[n].f<f)marks.splice(n,1)
 }
 e(f+8,'step',i,origin,y,d,.46);
 return f+8
}
function start(i,x,end,b,y=0,d=Math.sign(end-x),walk=0,arrival=0){
 const a=enter(i,x,d,y,arrival,walk);
 if(a>=b)throw Error('no time for approach '+i+' '+a+' '+b);
 run(i,a,b,prior(i,a),end,y,d)
}
// The wrist is solved in Kim's own rig. Never swap his size or expression
// sheet when the jaw closes. Rotation in the second catch pivots at the seat.
function jawPair(a,b,i,x,y,d,grounded){
 const id=grounded?'bite3':'bite',src=animal(id);
 const keys=grounded?[[a,0],[1263,18],[1276,28],[1281,34],[1283,34],[1297,47],[1306,62],[1314,72],[1316,72],[1331,88],[1337,95],[1346,108],[1354,152],[b,204]]:
  [[a,0],[204,28],[209,36],[213,42],[215,42],[225,58],[229,62],[232,66],[238,78],[b,125]];
 const tug=!grounded&&compile({id:'jaw-pull',n:126,faces:[[26,41,'grit'],[42,67,'hurt'],[68,100,'panic']],
   rows:[[0,...stand],[21,2,28,11,2,22,76,12,100,2],[35,3,26,13,6,64,47,19,97,16],
   [42,3,27,9,8,72,32,3,97,20],[48,1,24,7,12,73,32,-21,75,16],
   [58,11,20,25,13,64,47,-37,66,-10],[64,11,20,32,22,51,66,16,78,1],
   [71,7,24,5,-4,15,118,31,89,-3],[83,-6,27,-19,-28,29,103,34,85,-12],
   [103,-8,24,7,18,9,120,53,86,-7],[125,-8,...stand.slice(1)]],
   steps:[[0,44,55,17,6,18],[1,58,76,-16,8,11],[0,68,88,0,6,15]]});
 for(let f=a;f<=b;f++){
   const u=round(unroll(f,keys)),g=src[u];
   const v=ape[f]=frame(0,x+d*size*g.x,y,d,g);
   let p=grounded?(f<1292?pose('fall',round(unroll(f,[[a,0],[1274,7],[1281,13],[1284,26],[1291,96]]))):
     pose('down',round(unroll(f,[[1292,0],[1298,40],[1305,69],[b,82]])))):tug[u];
   const drag=grounded?15*(1-ramp(f,1284,1286))+14*(1-ramp(f,1295,1300)):0;
   const X=x+d*((grounded?103:143)+drag-p.x);
   const weight=grounded?win(f,1301,1314,1336,1345):win(u,31,42,62,71);
   if(grounded&&f>=1292){
     const ang=win(f,1316,1331,1336,1346)*.83;
     const turn=([x,y])=>[x*Math.cos(ang)-(y-p.hip[1])*sin(ang),p.hip[1]+x*sin(ang)+(y-p.hip[1])*Math.cos(ang)];
     p={...p,id:'pin',f,chest:turn(p.chest),head:turn(p.head),arms:p.arms.map(l=>l.map(turn)),
       tilt:p.tilt+ang*180/PI,gaze:p.gaze+ang*180/PI,expression:f<1346?'hurt':'unconscious'}
   }
   const target=[(X-v.x)*d-size*g.mouth[0],size*g.mouth[1]];
   if(weight)p=aim(p,0,target,weight,'teeth'+f);
   roster[i][f]={...frame(i,X,y,-d,p,grounded&&f>=1286?'seat':'jaw'),jaw:true,locked:g.biting}
 }
 const h=grounded?1314:213,v=ape[h],m=v.g.mouth;
 e(h,'hit',i,v.x+d*m[0]*size,y+m[1]*size,d,1.25,'jaw');
 if(grounded){
    const u=ape[1281],p=u.g.pads[0];e(1281,'hit',i,u.x+d*size*p[0],y+size*p[1],d,1.54,'press');
    e(1297,'land',i,roster[i][1297].x,y,d,1.29);e(1346,'land',i,roster[i][1346].x,y,d,.74)
 }
}
const advance=(i,a,b,x,y=0,d=roster[i][a-1].side)=>go(i,a,b,x,y,d);
const offset={52:78,108:90,185:89,231:86,696:69,1100:93,1199:74,1353:92,1401:76,1555:78,1810:94,1865:75};
// One physical track per attacker, with both hands or both legs retained.
// A hit is keyed to the striking limb rather than the actor's leading side.
function engage(i,from,a,h,b,id,dist,side,y=0,second=0){
 const v=ape[h],d=side??v.side,x=v.x-d*(dist||offset[h]);
 const isCombo=id==='combo',isLow=id==='tackle',heel=id==='roundKick';
 const leg=heel||id==='frontKick'||id==='kick',sheet=isLow?tackle:null;
 const H={punch:26,hook:37,frontKick:39,kick:38,roundKick:45,combo:22,tackle:27,push:35,hold:33,swing:41}[id];
 const last=isLow?64:takeById(id).n-1;
 const keys=[[a,0],[h-5,H-11],[h-2,H-(isLow?3:6)],[h,H],[h+1,H]];
 if(second)keys.push([second-5,32],[second-1,37],[second,41],[second+2,41]);
 keys.push([b,last]);
 if(from<a)advance(i,from,a-1,x,y,d);
 write(i,a,b,f=>{
   const u=round(unroll(f,keys)),p=sheet?sheet[u]:pose(id,u);
   let g=p;
   if(h===185){
      if(f>=180&&f<191)g=aim(p,1,[49,-80],win(f,180,185,186,191),'jab'+f);
      if(f>=192&&f<=202)g=aim(p,0,[40,-90],win(f,192,197,199,202),'cross'+f)
   }
   return frame(i,x+d*p.x,y,d,g,isLow?'rush':'close')
 });
 for(const at of (second?[h,second]:[h])){
    const far=heel||isCombo&&at===h;
    const part=leg?(heel?'heel':'foot'):isLow?'tackle':far?'jab':id==='push'?'shove':id==='hold'?'wrap':'back';
    const p=roster[i][at],r=ape[at],j=far?1:0,t=leg?p.g.feet[j]:isLow?p.g.arms[0][0]:p.g.arms[j][2];
    const px=p.x+d*(t[0]+(leg?0:isLow?10:11));
    e(at,'counter',i,px,y+t[1],d,isLow?1.37:leg?1.16:far?.67:.96,part);
    Object.assign(marks.at(-1),{rear:true,move:id,limb:j})
 }
}
// Recoil after a common arc is different for each extra. Feet recover
// in place, take a compensating step or go completely airborne.
function impact(i,from,h,b,x,d,kind,part='wheel',y=0){
 const a=h-8;
 if(from<a)advance(i,from,a-1,x,y,-d);
 const flight=kind==='fly',p=flight?null:response(kind);
 const H=flight?16:-cueStart(kind),end=flight?123:p.length-1;
 const keys=[[a,0],[h,H],[h+1,H],[h+4,H+6]];
 if(flight)keys.push([h+44,62],[h+51,73]);
 else keys.push([h+min(13,Math.floor((b-h)*.55)),H+21]);
 keys.push([b,end]);
 write(i,a,b,f=>{
   const u=round(unroll(f,keys)),g=flight?pose('fly',u):p[u];
   const slide=part==='wheel'?(flight?21:29):h===2484?51.68:0;
   const drag=slide*(1-(1-clamp((f-h-1)/(h===2484?13:16)))**2);
   const v=frame(i,x+d*(drag-g.x),y,-d,g,flight?(u>=62?'rest':u>20?'air':'stand'):'stand');
   if(slide&&f>h+1&&f<h+17)v.friction=1-(f-h-1)/16;
   return v
 });
 const v=ape[h],pt=part==='wheel'?v.g.pads[0]:part==='hammer'?[h===3082?102:85,-46]:v.g.shoulders[0];
 const offset={2212:[21,2],2484:[30,5],2888:[65,55],2751:[-23,-18],4137:[-23,-18],3082:[-17,18],3555:[-3,18]}[h]||[0,0];
 e(h,'hit',i,v.x+v.side*size*pt[0]+(part==='rushHit'?18*d:0)+offset[0],v.y+size*pt[1]+offset[1],d,flight?1.7:1.08,part);
 if(flight)e(h+44,'land',i,roster[i][h+44].x,y,d,1.45)
}
function hang(i,from,a,b,d,x){
 advance(i,from,a-1,x,0,d);
 write(i,a,b,f=>{
   const u=round(unroll(f,[[a,0],[454,35],[459,41],[475,62],[486,89],[494,101],[501,115],[b,145]]));
   let p=pose('cling',u);
   const v=ape[f],grip=win(f,447,456,487,494),free=win(f,454,460,486,494);
   const targets=[0,1].map(j=>perch(v,d,size,j));
   const root=mix(x+d*p.x,targets[0][0]-d*(18+3*sin((f-455)*.24)),free);
   const Y=free*min(0,targets[0][1]-p.chest[1]+6);
   for(let j of [0,1])p=aim(p,j,[(targets[j][0]-root)*d,targets[j][1]-Y],grip,'hooked'+f);
   return {...frame(i,root,Y,d,p,'hang'),grip:grip===1?targets:null}
 });
 const t=perch(ape[456],d,size,0);
 e(456,'counter',i,...t,d,.76,'cling');
 e(497,'land',i,roster[i][497].x,0,d,.68)
}
function link(i,a,b,y,d){
 const end=roster[i][b+1].x;
 span(a,b,f=>roster[i][f]=undefined);
 go(i,a,b,end,y,d)
}
function join(i,a,b,y=0,d=roster[i][a-1].side){advance(i,a,b,roster[i][b+1].x,y,d)}
function doubleIn(i,a,h,k,b,x,y,d){
 span(a,b,f=>roster[i][f]=undefined);
 for(let n=marks.length-1;n>=0;n--)if(marks[n].i===i&&marks[n].kind==='counter'&&marks[n].f>=a&&marks[n].f<=b)marks.splice(n,1);
 engage(i,a,a,h,b,'combo',x,d,y,k)
}


// Loose stones are carried by the original grasp until release. Solve both
// horizontal and vertical velocities to the moving animal's shoulder.
export const stones=[];
function toss(i,a,release,h,b,x,d){
 const y=0;
 write(i,a,b,f=>{
   const u=round(unroll(f,[[a,0],[release-9,93],[release-2,106],[release,114],[b,163]])),p=pose('stone',u);
   return frame(i,x+d*p.x,y,d,u>114?{...p,stone:null}:p)
 });
 const u=roster[i][release],v=ape[h];
 const p0=[u.x+d*u.g.stone.p[0],u.g.stone.p[1]],p1=[v.x-d*14,v.y+size*v.g.head[1]-17];
 stones.push({i,release,h,d,p0,p1});
 e(h,'stone',i,...p1,d,.53,'stone')
}
// The river beyond the shattered bridge. Plan the entire path before
// solving any notices. No extra has a vote in the tracking shot.
export const journey=traverse({ape,roster,frame,e,marks,animal,span,unroll,keyclip,turn,drive,clash,threat,size,gravity,N,LOW,F,enter,start,go,move,hold,wait,write,advance,engage,impact,join,prior,drop,rocked,getup,hang,pivot,jump,doubleIn});
export const lens=follow(ape);
start(1,1140,roster[1][68].x,67,0,-1,77,43);
start(8,619,ape[52].x-90,34,0,1);
start(9,547,704,34,0,1);
start(2,1159,989,86,0,-1,81,61);
start(10,554,678,88,0,1,85,72);
start(3,1168,1056,149,0,-1,112,126);
start(4,1163,1106,167,0,-1,125,149);
start(5,1170,1130,296,0,-1,125,256);
start(6,565,625,308,0,1,89,259);
start(7,1185,1110,331,0,-1,118,297);

// Two different gloves arrive on the front as the first heel comes from the rear.
engage(8,35,35,52,80,'frontKick',90,1);
engage(8,81,91,108,127,'hook',77,1);
join(8,128,148);
drop(8,255,295,0,1);
rocked(1,133,165,221,0,-1);
engage(1,222,242,252,274,'hook',81,-1);
advance(1,275,289,1080);
impact(1,290,316,369,B+161,1,'whip');
move(1,370,382,'duck');
hang(1,383,438,509,-1,B+45);
move(1,510,541,'fall',0,-1,'seat');
rocked(1,542,585,635,0,-1);
pivot(1,636,646,prior(1,636),0,-1);
engage(1,647,678,696,722,'frontKick',69,1);
advance(1,723,756,1100);
move(1,757,796,'brace');
advance(1,797,832,840);
drop(1,833,871,0,1);

impact(2,87,95,145,989,1,'whip','rushHit');
engage(2,146,166,185,207,'combo',85,-1,0,197);
engage(2,208,215,231,253,'roundKick',95,-1);
impact(2,254,304,369,B+169,1,'fly');
hold(2,370,2159,'fallen1',0,-1);

engage(9,35,53,73,97,'roundKick',97,1);
advance(9,98,124,669);
move(9,125,153,'duck');
engage(9,154,179,190,207,'frontKick',107,1);
advance(9,208,238,719);
move(9,239,248,'slip');
engage(9,249,268,277,286,'hook',76,1);
impact(9,287,310,363,B-162,-1,'crumple');
join(9,364,413);
hold(9,527,2159,'fallen1',0,1);

if(experiment)toss(3,150,191,217,228,1112,-1);
else{
 engage(3,150,157,174,187,'tackle',166,-1);
 engage(3,188,194,203,228,'hold',109,-1)
}
advance(3,229,253,1069);
move(3,254,274,'guardLow');
impact(3,275,306,358,B+157,1,'whip');
engage(3,359,381,397,418,'hook',120,-1);
advance(3,419,448,1082);
move(3,449,484,'duck');
engage(3,485,501,518,533,'punch',86,-1);
advance(3,534,593,1395);
join(3,594,615);
move(3,726,759,'fall',0,-1,'seat');
rocked(3,760,1408,1536,0,-1);
advance(3,1537,1582,1590,LOW);
join(3,1583,1633,LOW);
hold(3,1751,2159,'fallen1',LOW,-1);

engage(4,168,201,219,225,'frontKick',67,-1);
engage(4,226,255,272,286,'push',140,-1);
advance(4,287,297,1031);
impact(4,298,318,376,B+162,1,'crumple');
move(4,377,394,'guardLow');
engage(4,395,446,461,488,'punch',88,-1);
advance(4,489,520,1122);
move(4,521,542,'slip');
advance(4,543,606,1417);
move(4,607,651,'guardLow');
join(4,652,725);
write(4,795,909,f=>{
 const p=f<880?pose('guardLow',round(103*(f-795)/84)):pose('duck',round(82*(f-880)/29));
 return frame(4,roster[4][794].x-p.x,deck(f),-1,p,'platform')
});
go(4,910,934,roster[4][935].x,LOW);
hold(4,1040,2159,'fallen1',LOW,1);

engage(5,297,356,367,388,'roundKick',131,-1);
engage(5,389,409,423,443,'hold',112,-1);
advance(5,444,482,1094);
move(5,483,509,'duck');
engage(5,510,530,544,549,'frontKick',105,-1);
impact(5,550,581,646,1170,1,'fly','rushHit');
move(5,647,677,'sit',0,-1,'seat');
getup(5,678,717,0,-1);
engage(5,718,751,772,795,'push',133,-1);
move(5,796,849,'brace');
move(5,850,905,'cower');
move(5,906,957,'guardLow',LOW);
advance(5,958,989,1360,LOW);
move(5,990,1021,'duck',LOW);
doubleIn(5,1053,1059,1071,1091,129,LOW,-1);
join(5,1022,1052,LOW);
rocked(5,1220,1705,1775,LOW,-1);
engage(5,1776,1794,1810,1831,'punch',87,-1,LOW);
engage(5,1832,1846,1865,1890,'roundKick',93,-1,LOW);
advance(5,1891,1943,1623,LOW);
move(5,1944,2016,'guard',LOW);
move(5,2017,2074,'recoil',LOW);
move(5,2075,2159,'cower',LOW);

engage(7,332,400,417,445,'push',117,-1);
advance(7,446,465,1111);
engage(7,466,493,511,538,'roundKick',92,-1);
impact(7,539,597,658,1290,1,'whip','rushHit');
if(experiment){
 advance(7,659,725,1560);
 toss(7,726,758,777,795,1560,-1)
}else{
 engage(7,659,693,708,734,'hook',113,-1);
 advance(7,735,767,1510);
 move(7,768,795,'duck')
}
advance(7,796,840,1556);
move(7,841,923,'cower');
advance(7,924,968,1590);
move(7,969,1009,'brace');
advance(7,1010,1049,1534);
move(7,1050,1090,'duck');
move(7,1091,1142,'guardLow');
advance(7,1143,1197,1514);
jump(7,1198,1208,1258,1272,1514,0,1360,LOW,0);
engage(7,1273,1335,1353,1373,'punch',87,-1,LOW);
engage(7,1374,1383,1401,1426,'frontKick',76,-1,LOW);
span(1446,1479,f=>roster[7][f]=undefined);
marks.splice(marks.findIndex(m=>m.f===1461&&m.kind==='counter'),1);
engage(7,1427,1443,1461,1479,'tackle',192,-1,LOW);
drop(7,1563,1602,LOW,-1);

engage(6,309,348,360,381,'push',107,1);
advance(6,382,416,683);
move(6,417,448,'brace');
engage(6,449,459,475,494,'punch',132,1);
advance(6,495,517,631);
move(6,518,557,'duck');
advance(6,558,617,897);
advance(6,618,655,1094);
move(6,656,705,'push');
engage(6,706,756,776,795,'roundKick',96,1);
advance(6,796,840,918);
move(6,841,898,'duck');
advance(6,899,935,813);
advance(6,936,966,925);
jump(6,967,978,1028,1041,925,0,1060,LOW,0);
engage(6,1042,1083,1100,1124,'hook',84,1,LOW);
advance(6,1125,1145,1028,LOW);
engage(6,1146,1180,1199,1223,'kick',69,1,LOW);
join(6,1224,1237,LOW);
hold(6,1360,1552,'fallen1',LOW,1);
move(6,1553,1607,'sit',LOW,1,'seat');getup(6,1608,1679,LOW,1);
advance(6,1680,1736,1169,LOW);
engage(6,1737,1752,1770,1791,'frontKick',106,1,LOW);
advance(6,1792,1811,1204,LOW);
move(6,1812,1853,'guard',LOW);
move(6,1854,1891,'duck',LOW);
join(6,1892,1940,LOW);

engage(10,89,100,117,137,'push',112,1);
advance(10,138,151,688);
if(experiment)toss(10,152,245,267,280,688,1);
else{
 move(10,152,198,'slip');
 engage(10,199,230,247,280,'tackle',201,1)
}
impact(10,281,312,376,B-160,-1,'whip');
engage(10,377,398,416,438,'frontKick',106,1);
advance(10,439,470,610);
move(10,471,508,'duck');
advance(10,509,559,840);
advance(10,560,616,1090);
engage(10,617,637,652,673,'hook',76,1);
advance(10,674,716,1002);
engage(10,717,738,751,772,'punch',84,1);
advance(10,773,825,876);
move(10,826,885,'cower');
advance(10,886,929,817);
move(10,930,997,'brace');
advance(10,998,1049,927);
jump(10,1050,1060,1110,1124,927,0,1040,LOW,0);
move(10,1125,1188,'guardLow',LOW);
advance(10,1189,1237,966,LOW);
move(10,1238,1291,'guard',LOW);
move(10,1292,1327,'duck',LOW);
join(10,1328,1359,LOW);
advance(10,1430,1453,1008,LOW);
move(10,1454,1492,'brace',LOW);
engage(10,1493,1535,1555,1578,'frontKick',74,1,LOW);
advance(10,1579,1631,1230,LOW);
move(10,1632,1669,'push',LOW);
advance(10,1670,1703,1239,LOW);
move(10,1704,1738,'duck',LOW);
doubleIn(10,1767,1779,1790,1801,129,LOW,1);
join(10,1739,1766,LOW);
rocked(10,1941,2159,null,LOW,1);

for(const shift of [[8,181,192,0,1],[1,58,67,0,-1],[9,449,461,0,1],[3,649,663,0,-1],
 [5,1092,1102,LOW,-1],[5,1139,1153,LOW,-1],[7,1480,1492,LOW,-1],
 [3,1668,1680,LOW,-1],[10,1802,1816,LOW,1],[10,1861,1875,LOW,1],[6,1993,2007,LOW,1],[6,2037,2045,LOW,1]])link(...shift);

for(let i=1;i<=10;i++){
 if(i===5)continue;
 const v=roster[i][2159];hold(i,2160,N-1,v.g.id==='fallen2'?'fallen2':'fallen1',v.y,v.side)
}
journey.cast();
for(const shift of [[16,2990,3000,LOW,-1],[13,2535,2546,LOW,-1],[17,3330,3338,journey.bank,-1],[18,3617,3626,journey.bank,-1]])link(...shift);
for(let i=0;i<=people;i++)for(let f=0;f<N;f++){
 const v=roster[i][f];
 if(!v)throw Error('missing '+i+' at '+f);
 if(f>=856&&v.y===0&&v.x>=LIP&&v.x<EDGE&&v.mode!=='air')v.y=deck(f)
}
// Separate secondary rotations from the planted limbs. Force goes through
// the shoulder into the head; the far foot keeps the counterweight.
for(const m of marks.filter(m=>m.kind==='counter'&&m.rear||m.kind==='stone')){
 for(let f=m.f+2;f<=m.f+11;f++){
   const v=ape[f],g=v.g;
   if(v.side!==ape[m.f].side||g.id!==ape[m.f].g.id||g.other||g.id==='spin')break;
   const t=(f-m.f-1)/11,w=sin(t*PI)*exp(-t*.92);
   const dx=w*(m.kind==='stone'?3.8:m.part==='foot'?8:6)*v.side*m.side;
   ape[f]={...v,g:{...g,head:[g.head[0]+dx,g.head[1]-abs(dx)*.55],chest:[g.chest[0]+dx*.32,g.chest[1]-abs(dx)*.2]}}
 }
}
for(const m of marks)if(m.f>=856&&m.y===0&&m.x>=LIP&&m.x<EDGE&&m.kind==='step')m.y=deck(m.f);
for(const [i,h]of [[1,89],[5,1174],[10,1897]]){
 let t=h+1;while(t<h+41&&roster[i][t].mode!=='rest')t++;
 const v=roster[i][t];
 e(t,'land',i,v.x,v.y,-v.side,1.04)
}
marks.sort((a,b)=>a.f-b.f);
// Shared attacks do not consume their hit on the first actor. Register one
// response per standing target inside the sweep, in order of contact.
export const groups=[
 {id:'shoulder',a:89,b:95,range:113},
 {id:'spin',a:304,b:318,range:183},
 {id:'drive',a:581,b:597,range:116}
];
for(const group of groups){
 const struck=new Set();
 const beats=marks.filter(m=>m.kind==='hit'&&m.f>=group.a&&m.f<=group.b);
 for(const m of beats){
    const a=ape[m.f],b=roster[m.i][m.f];
    if((b.x-a.x)*m.side<0||abs(b.x-a.x)>group.range||struck.has(m.i))
      throw Error('unreachable or duplicate '+group.id+' contact '+m.i);
    struck.add(m.i);m.area=group.id
 }
 group.victims=[...struck]
}
export const shot=f=>roster.map(track=>track[clamp(round(f),0,N-1)]);

