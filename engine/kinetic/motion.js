// Neutral stunt doubles. Canonical world coordinates, with a separate 60 Hz exposure sheet.
import {createSkillPlayer} from '../skill-player.js?v=20261219_224021_gemini';
import {SKILLS} from '../skill-library.js?v=20261219_224021_gemini';
import {canonicalSpinElbow,movePose} from '../skill-backspin.js?v=20261219_224021_gemini';

import {partnerStudy} from './exchanges.js?v=20261219_224021_gemini';

const recipes=[
 // id, label, group, direction, display frame -> source drawing, accents [frame, type, intensity]
 ['turning-elbow','회전 팔꿈치','회전','등이 보이는 짧은 정적 뒤에 팔꿈치 궤적이 한 바퀴 돌아온다.',
  [[0,0],[17,17],[33,33],[45,41],[49,43],[51,45],[53,49],[58,49],[67,58],[82,66],[103,78],[114,84]],[[53,'arc',1]]],
 ['switch-cross','스텝 크로스','반격','발의 방향이 바뀌고 한 박자 뒤에 뒷손이 따라온다.',
  [[0,0],[18,15],[34,25],[44,36],[47,40],[50,40],[57,48],[68,53],[91,73]],[[47,'line',.88]]],
 ['dart-hook','돌진 훅','전진','첫 가속은 거리를 좁히고 두 번째 가속은 짧은 호로 끝난다.',
  [[0,0],[16,12],[22,21],[35,30],[44,36],[47,40],[50,40],[59,49],[78,62],[92,73]],[[22,'dash',.55],[47,'arc',.85]]],
 ['outside-trip','바깥걸이','균형','두 몸이 맞물려 잠시 버틴 뒤 기울어진 축을 따라 바닥이 다가온다.',
  [[0,0],[17,18],[23,23],[36,30],[47,39],[54,48],[57,48],[70,57],[92,72],[103,81]],[[23,'tie',.35],[54,'floor',.8]]],
 ['mat-return','들어 메치기','낙차','떠 있는 동안 호흡을 늘이고 착지할 때 시선을 매트로 내린다.',
  [[0,0],[14,16],[29,30],[39,37],[49,45],[57,53],[62,57],[67,57],[77,66],[105,92]],[[32,'lift',.42],[62,'floor',1]]],
 ['back-take','등 뒤 장악','이동','한 덩어리였던 두 실루엣이 옆으로 구르며 앞뒤로 갈라진다.',
  [[0,0],[21,25],[34,33],[43,45],[50,50],[59,58],[73,62],[80,67],[101,86],[117,100]],[[21,'tie',.35],[43,'roll',.6],[80,'tie',.4]]],
 ['knee-slide','가드 통과','전환','매트 높이에서 버티던 두 몸 사이로 무릎의 이동이 드러난다.',
  [[0,0],[19,22],[28,29],[40,43],[46,49],[56,54],[58,54],[78,69],[98,87]],[[28,'tie',.22],[56,'slide',.56]]],
 ['scramble-rise','스크램블 역전','역전','위아래가 바뀌는 회전의 정점과 중심이 가라앉는 순간을 나눈다.',
  [[0,0],[23,20],[30,29],[42,37],[53,52],[56,52],[69,62],[84,72],[115,105]],[[30,'roll',.46],[53,'floor',.74],[84,'tie',.3]]],
 ['arm-triangle','암 트라이앵글','제압','회전이 멎은 뒤 주황색 글러브가 매트를 두 번 두드린다.',
  [[0,0],[20,20],[37,33],[49,42],[60,48],[71,62],[77,66],[82,66],[96,80],[115,101],[132,122]],[[20,'tie',.36],[49,'slide',.55],[77,'tie',.64],[100,'tap',.28],[116,'tap',.28]]],
 ['ground-pound','테이크다운 연계','연속','낮은 진입부터 착지까지 넓게 보고 상위 공방에서 단숨에 다가간다.',
  [[0,0],[25,30],[29,35],[51,55],[71,66],[77,74],[81,74],[102,94],[106,100],[108,100],[122,118],[125,123],[127,123],[153,143],[157,149],[162,149],[177,162],[204,185]],[[29,'tie',.44],[77,'floor',.96],[106,'down',.5],[125,'down',.6],[157,'down',1]]]
];
export const clips=recipes.map(([id,title,group,note,keys,beats],i)=>({
 id,title,group,note,keys,beats,i,length:keys.at(-1)[0]+1,peak:beats.reduce((a,b)=>a[2]>=b[2]?a:b)[0]
}));
export const sat=v=>Math.min(1,Math.max(0,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
export const ease=t=>sat(t)**2*(3-2*sat(t));
function original(c,f){
 const j=c.keys.findIndex(([x])=>x>=f);
 if(j<=0)return 0;
 const [l,a]=c.keys[j-1], [r,b]=c.keys[j];
 return Math.round(lerp(a,b,(f-l)/(r-l)));
}
function wind(p,deg){
 if(!deg)return p;
 const [x,y]=p.hip,a=deg*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
 const turn=([u,v])=>[x+cs*(u-x)-sn*(v-y),y+sn*(u-x)+cs*(v-y)];
 const out={...p,lean:p.lean+deg,angle:p.angle+deg,head:turn(p.head),chin:turn(p.chin)};
 for(const k of ['hands','fists','elbows','shoulders'])out[k]=p[k].map(turn);
 return out
}
// Two separate impulses: the helmet leads, the chest follows and the base
// compresses last. Preserve the planted soles and rotate both arms with the ribcage.
function reaction(b,elapsed,power,hold){
 if(elapsed<=0)return b;
 const age=Math.max(1,elapsed-hold);
 const displacement=19*ease((age-1)/8);
 b=movePose(b,displacement);
 if(age>=32)return b;
 const pulse=(off,len)=>ease((age-off)/5)*(1-ease((age-off-6)/len));
 const q=pulse(1,23)*power,h=(1-ease((age-6)/16))*power,r=.29*q;
 const swing=([x,y])=>[b.hip[0]+(x-b.hip[0])*Math.cos(r)-(y-b.hip[1])*Math.sin(r)+q*2,
  b.hip[1]+(x-b.hip[0])*Math.sin(r)+(y-b.hip[1])*Math.cos(r)+q*2.4];
 const out={...b,angle:b.angle-12*h-16*q,lean:b.lean-16*q};
 for(const key of ['shoulders','elbows','hands','fists'])out[key]=b[key].map(swing);
 const [x,y]=swing(b.head);
 out.head=[x+3.4*h,y-1.45*h];out.chin=swing(b.chin);
 out.hip=swing(b.hip);out.roots=b.roots.map(swing);
 out.knees=b.knees.map(([x,y])=>[x-q*1.7,y+q*.9]);
 out.soles=[...b.soles];out.feet=[...b.feet];out.ankles=[...b.ankles];
 for(const j of [1,0]){
  const phase=sat((age-(j?1:7))/6);
  const dx=9*(ease(phase)-displacement/19),dy=-3.2*Math.sin(phase*Math.PI);
  const step=([x,y])=>[x+dx,y+dy];
  out.soles[j]=(u,v)=>step(b.soles[j](u,v));
  out.feet[j]=step(b.feet[j]);out.ankles[j]=step(b.ankles[j]);
  out.knees[j][0]+=.55*dx;out.knees[j][1]+=.5*dy
 }
 return out;
}
// Shorten the distant arm in projection. Author the nearer glove's arc above
// the surface, then two small taps while the upper body's momentum settles.
function pin(s,t,f){
 const [a,b]=s.poses;
 if(t<28)return;
 const k=ease((t-28)/9),z=ease((t-40)/12),r=ease((t-40)/11);
 const tap=(a,b)=>Math.sin(Math.PI*sat((f-a)/(b-a)));
 const bend=Math.PI-.67*tap(86,100)-.78*tap(103,116);
 const p={...b,elbows:b.elbows.slice(),hands:b.hands.slice(),fists:b.fists.slice()};
 p.elbows[0]=mix(b.elbows[0],[166-5*z,137],k);
 const reach=d=>[p.elbows[0][0]+d*Math.cos(bend),p.elbows[0][1]-d*Math.sin(bend)];
 p.hands[0]=mix(b.hands[0],reach(13.5),k);
 p.fists[0]=mix(b.fists[0],reach(21.5),k);
 p.elbows[1]=mix(b.elbows[1],[170,107],r);
 p.hands[1]=mix(b.hands[1],[180,99],r);
 p.fists[1]=mix(b.fists[1],[187,97],r);
 const lift=4*r;
 s.poses=[{...a,head:[a.head[0]+lift,a.head[1]-lift],chin:[a.chin[0]+lift,a.chin[1]-lift]},p]
}
function turningArc(p,t){
 const u=ease((t-36)/6)*(1-ease((t-45)/4));
 const a={...p,elbows:p.elbows.slice(),hands:p.hands.slice(),fists:p.fists.slice(),knees:p.knees.slice()};
 const [x,y]=p.shoulders[1],s=ease((t-44)/4);
 a.elbows[1]=mix(p.elbows[1],[x-14+18*s,y-8],u);
 a.hands[1]=mix(p.hands[1],[x-13+15*s,y+4],u);
 a.fists[1]=mix(p.fists[1],[x-8+12*s,y+10],u);
 const pivot=ease((t-40)/6)*(1-ease((t-55)/13));
 a.knees[1]=mix(p.knees[1],[p.ankles[1][0]+8,128],pivot);
 const shift=6.5*ease((t-35)/6)*(1-ease((t-45)/4));
 if(shift){
  const pull=([x,y])=>[x-shift,y];
  a.soles=[(x,y)=>pull(p.soles[0](x,y)),p.soles[1]];
  a.feet=[pull(p.feet[0]),p.feet[1]];a.ankles=[pull(p.ankles[0]),p.ankles[1]];
  a.knees[0]=[p.knees[0][0]-shift*.28,p.knees[0][1]-shift*.95];
 }
 return a;
}
function ride(s,t){
 const [a,b]=s.poses,roll=ease((t-36)/8)*(1-ease((t-56)/6)),close=ease((t-54)/12);
 const adj=([x,y])=>[x-5*roll,y-6*roll];
 const p={...a,head:adj(a.head),chin:adj(a.chin),hands:a.hands.slice(),fists:a.fists.slice(),elbows:a.elbows.slice()};
 const [x,y]=b.head;
 p.hands[0]=mix(a.hands[0],[x-9,y+15],close);
 p.elbows[0]=mix(a.elbows[0],[x-22,y+18],close);
 p.fists[0]=mix(a.fists[0],[x-1,y+15],close);
 const d={...b,hands:b.hands.slice(),fists:b.fists.slice()};
 d.hands[0]=mix(b.hands[0],[x+8,y+16],close);
 d.fists[0]=mix(b.fists[0],[x+11,y+9],close);
 d.hands[1]=mix(b.hands[1],[x+16,y+10],close);
 d.fists[1]=mix(b.fists[1],[x+17,y+3],close);
 s.poses=[p,d]
}
export async function studio(){
 const rig=await fetch(new URL('../art/rush-rig.json',import.meta.url)).then(r=>{
   if(!r.ok)throw Error('rig '+r.status);return r.json();
 });
 const choices=[0,1].map(()=>({face:0,height:178,weight:76,muscle:33,base:0}));
 const blank=document.createElement('canvas');blank.width=640;blank.height=320;
 const actor=createSkillPlayer(rig,{choices},blank,()=>{});
 const sample=(id,f)=>actor.frame(SKILLS[id],f,choices,0,{response:'yield'});
 const home=sample('switch-cross',0).poses[0];
 const cache=new Map();
 function cel(c,f){
  const t=original(c,Math.max(0,Math.min(c.length-1,f))),key=c.i*500+f;
  if(cache.has(key))return cache.get(key);
  const s=sample(c.id,t), [a,b]=s.poses;
  if(c.i===0){
   const p=canonicalSpinElbow(home,t,{startF:18,hitF:49,turnFrames:16,travel:30,hold:4,endF:70,target:[173,86],hand:1,leanPeak:1.5});
   const k=ease((t-42)/7)*(1-ease((t-54)/10));
   p.head=[p.head[0]-9*k,p.head[1]-3*k];p.chin=[p.chin[0]-9*k,p.chin[1]-3*k];
   const sweep=ease((t-46)/3)*(1-ease((t-54)/10));
   const drag=4*Math.sin(Math.PI*ease((t-46)/3));
   p.shoulders[1]=mix(p.shoulders[1],[156,93],k);
   p.elbows[1]=mix(p.elbows[1],[171,88],sweep);
   p.elbows[1][0]-=drag;
   p.hands[1]=mix(p.hands[1],[170,101],sweep);
   p.hands[1][0]-=drag;
   p.fists[1]=mix(p.fists[1],[166,107],sweep);
   p.fists[1][0]-=drag;
   p.fistAngles[1]=lerp(p.fistAngles[1],124,sweep);
   s.poses=[p,b];s.point=p.elbows[1];s.layers=[[0,5],[1,5],[1,26],[0,26],[1,32],[0,32]];
  }
  if(c.i<3){
   const coil=c.i===0?-28*ease((t-34)/6)*(1-ease((t-42)/6)):
    -12*ease((t-31)/5)*(1-ease((t-37)/3));
   s.poses=[wind(s.poses[0],coil),reaction(b,f-c.peak,[.93,.97,.82][c.i],c.i===0?4:2)];
   if(!c.i){s.poses[0]=turningArc(s.poses[0],t);s.point=s.poses[0].elbows[1]}
  }
  if(c.i===5)ride(s,t);
  if(c.i===8)pin(s,t,f);
  if(c.i===9&&t>=31){
   s.layers=t<60?[[0,5],[1,31],[0,10],[1,32],[0,48]]:[[0,1],[1,31],[0,14],[1,32],[0,48]];
  }
  // The timing sheet supplies the still contact exposure. Use only the first
  // clean drawing during each stop, then release the secondary motion.
  s.src=t;
  cache.set(key,s);return s;
 }
 const duel=partnerStudy(rig,choices,cel);
 return (c,f)=>c.exchange?duel(c,f):cel(c,f);
}
