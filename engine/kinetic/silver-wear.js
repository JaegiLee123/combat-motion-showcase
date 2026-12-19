// Same 60 Hz exposure numbers in both performances. The mapping to elapsed
// time changes between plants and releases. Contact exposures stay seekable.
import {clips,add,win,mix,ramp} from './silver-motion.js?v=20261219_224021_gemini';
import {loadRig} from './silver-weight.js?v=20261219_224021_gemini';
import {faceState,outlet} from './silver-face.js?v=20261219_224021_gemini';
import {chain} from './silver-motion.js?v=20261219_224021_gemini';
import {catchArm} from './silver-bite.js?v=20261219_224021_gemini';
const {sin,cos,PI,max,min,floor,round}=Math;
const stride={walk:.73,run:.78,charge:.82,stop:.82,vault:.83};
const air={jump:.28,leap:.23,meteor:.2,vault:.25};
const notes={
 walk:'손을 오래 짚고 작은 보폭으로 걷는다. 숨을 뱉을 때 턱이 한 번 더 내려간다.',
 run:'보폭이 짧다. 앞손이 무게를 받은 뒤에야 뒷다리를 모은다.',
 charge:'숨을 고르고 출발한다. 짧아진 걸음으로 쫓다가 어깨부터 주저앉는다.',
 stop:'손이 제동을 받아 낸다. 다음 출발 전 팔꿈치를 편 채 잠시 버틴다.',
 idle:'양팔에 체중을 싣는다. 콧김이 먼저 새고 입을 벌려 거칠게 숨을 뱉는다.',
 beat:'몸을 일으키는 데 힘이 든다. 가슴을 친 뒤 턱이 먼저 떨어진다.',
 bluff:'고개를 숙이고 있다가 한 번에 몸을 세운다. 포효가 끝나면 어깨로 숨을 쉰다.',
 swipe:'어깨를 낮춰 힘을 모은다. 휘두른 팔이 몸보다 늦게 돌아온다.',
 rake:'먼 손이 무거워진다. 되감은 뒤 한쪽으로 기대서 호흡을 고른다.',
 ram:'밀어붙이는 순간에만 고개를 고정한다. 발을 수습하고 천천히 몸을 일으킨다.',
 scoop:'낮은 가슴으로 버티다가 한 번에 들어 올린다. 다시 짚고 숨을 뱉는다.',
 slam:'무릎을 깊게 굽힌다. 내려찍은 뒤 땅을 오래 짚는다.',
 jump:'한 번 더 눌렀다 낮게 뛴다. 뒷발로 무게를 받은 뒤 앞손에 기댄다.',
 leap:'덜 높이 떠서 앞으로 뻗는다. 두 손이 번갈아 바닥에 닿으면 한동안 고개를 들지 못한다.',
 meteor:'낮은 궤도로 뛰어오른다. 두 손으로 떨어진 뒤 가슴이 늦게 돌아온다.',
 catch:'발목은 놓치지 않는다. 들어 올릴 때 한 박자 더 버티고 내려놓은 뒤 길게 숨을 내쉰다.',
 brace:'뒷발을 옮기기 전에 어깨가 먼저 가라앉는다. 숨을 삼키고 자세를 고친다.',
 recoil:'몸을 추스르는 동안 팔에 무게가 남고 고개가 뒤늦게 돌아온다.',
 rest:'짧고 거친 날숨이 이어진다. 고개를 들어도 턱이 완전히 닫히지 않는다.',
 chain:'제동 뒤 가슴을 천천히 일으킨다. 강타 후 팔에 기대 체중을 받는다.',
 vault:'짧은 폭으로 질주하다 낮게 뜬다. 손을 먼저 짚고 뒷발이 닿은 뒤 한 박자 쉬어 간다.',
 catch2:'팔을 들어 올리기 전 몸이 주저앉는다. 반대로 넘긴 뒤 어깨를 천천히 거둔다.',
 catch3:'발목을 붙든 채 잠깐 숨을 들이켠 뒤 포효한다. 두 번째 바퀴에서 가속하고 몸으로 버틴다.',
 bite:'낮게 버티다 한 번에 덮친다. 턱을 놓은 뒤 양팔에 기대 입으로 숨을 쉰다.',
 bite2:'어깨를 먼저 낮춰 힘을 모은다. 던진 뒤 앞손으로 천천히 몸을 받친다.',
 bite3:'앞손에 더 오래 기댄다. 턱을 열고 뒤로 물러날 때 고개가 먼저 처진다.',
 miss:'한 박자 늦게 제동한다. 빗나간 뒤 두 팔에 기대 헐떡인다.',
 buckle:'팔이 풀리면서 몸을 깊게 낮춘다. 다시 짚은 채 숨을 고른다.',
 haunch:'엉덩이로 주저앉아 턱을 가슴 쪽으로 내린다. 다시 서는 데 시간이 걸린다.',
 fall:'힘이 빠져 앞손 대신 어깨까지 무너진다. 잔뜩 들이쉰 숨을 토해 낸다.',
 down:'바닥에 계속 기댄다. 숨이 가빠지고 고개를 오래 들지 못한다.',
 death:'다리에 힘이 먼저 빠진다. 팔로 잠시 버티다 옆으로 쓰러지고, 짧은 날숨 뒤에 움직임이 멎는다.',
 rise:'한 팔을 먼저 세워 버틴다. 몸을 밀어 올린 뒤에도 고개가 늦게 따라온다.'
};
export const tiredLine=s=>s.end?.tired||notes[s.id];
function effort(g,s){
 const {f,id}=g,n=s.n,at=s.hit??-500;
 const moving=!!stride[id],walk=id==='walk',jump=g.air||(id==='vault'?{a:104,b:136}:null);
 const lock=win(f,at-14,at-4,at+4,at+14);
 const launch=jump?win(f,jump.a-10,jump.a,jump.b,jump.b+10):0;
 const swing=g.claspEnd?win(f,46,58,g.claspEnd,g.claspEnd+9):0;
 const drum=g.drum?win(f,34,49,96,112):0;
 const bite=id==='bite'?win(f,21,35,63,85):id==='bite2'?win(f,17,30,84,96):
    id==='bite3'?win(f,19,30,97,109):id==='miss'?win(f,26,34,46,65):0;
 const hold=win(f,at+6,at+16,at+31,at+53);
 const strain=max(lock,launch,swing,drum,bite,g.action?.load||0);
 // Modulate by whole breaths per loop, with a shallow catch on every
 // second inhale. The hip pushes before the head follows.
 const cycles=walk?4:id==='run'?3:round(n/49);
 const phase=f/(id==='rise'?n-1:n);
 const u=(phase*cycles)%1,raise=-cos(u*2*PI),vent=win(u,.35,.46,.61,.87)*(1-.67*strain);
 const lid=(.23+.24*vent+.15*hold)*(1-strain);
 const sag=(1-.84*strain)*(8.1+3.7*vent+3.5*hold+1.8*sin(4*PI*phase));
 const pace=walk?.26+.28*vent+.18*win(f%50,0,4,11,23):
   moving?.18+.16*vent:.16+.19*vent+.35*hold;
 let delay=pace*(1-max(lock,launch,drum,bite,.9*swing));
 if(g.other&&s.hit!=null&&f>at+23)delay*=1-ramp(f,at+23,at+53);
 if(g.other&&!g.mouth)delay+=.4*win(f,29,38,42,53);
 if(id==='charge'||id==='chain'||id==='vault')delay+=.36*win(f,0,12,17,25);
 if(id==='miss')delay+=.36*win(f,46,52,63,72);
 if(id==='bite3')delay+=.39*win(f,49,54,60,66);
 if(id==='rise')delay+=.47*win(f,24,33,45,59);
 if(id==='down')delay+=.15;
 if(s.end)delay=(delay+.47*win(f,...s.end.drag))*(1-ramp(f,at+2,at+26));
 if(id==='death')delay=(delay+.42*win(f,17,24,32,38))*(1-ramp(f,52,75));
 if(id==='stop')delay+=.37*win(f,48,59,77,89);
 if(g.air)delay+=.37*win(f,g.air.b+3,g.air.b+12,g.air.b+19,g.air.b+28);
 return {raise,vent,lid,sag,strain,delay,lock,drum}
}
export function weary(g,s){
 const {id,f}=g,w=effort(g,s);
 const {sag,raise,lock,drum}=w;
 const scale=stride[id]||1,travel=scale!==1;
 const flight=g.air?(g.hang||0)*air[id]*(id==='meteor'?63:id==='jump'?40:id==='vault'?45:33):0;
 const preload=id==='vault'?1-win(f,94,104,136,146):g.air?1-win(f,g.air.a-6,g.air.a,g.air.b,g.air.b+6):1;
 const settle=drum?1-drum:1-lock;
 // Neither prior sag nor faster panting may translate a loaded jaw, or put
 // a resting chin through the floor. These poses share the same endpoints.
 const fixed=g.id==='bite2'?win(f,21,32,85,105):g.id==='bite3'?win(f,24,32,97,110):
   s.end?ramp(f,s.end.fix-14,s.end.fix):g.id==='death'?ramp(f,31,44):g.id==='down'?1-.8*win(f,98,111,116,128):g.floorPose||0;
 const low=preload*settle*(1-fixed);
 const dip=low*(sag*.57-.84*raise);
 const droop=low*(sag+.94*sin(PI*2*f/(id==='rise'?s.n-1:s.n))-1.5*raise);
 // Once seated the load is carried by the pelvis. Pitch the head
 // and the chest on the next exhale without burying the shorts.
 const hip=low*sag*.33*(id==='haunch'?1-win(f,40,46,78,92):1);
 const x=g.x*scale;
 const hands=g.arms.map(l=>l[2]).map(([px,py],j)=>{
    const reach=g.pads[j][0],sx=px+(1-scale)*((j?61:41)-reach);
    const swing=travel&&!g.air?.hang&&py< -16.36;
    return [sx,py+flight+(swing?min((-py-16.42)*.31,4.5)*ramp(-py,16.5,21):0)]
 });
 const feet=g.legs.map(l=>l[2]).map(([px,py],j)=>[px+(1-scale)*((j?-16:-32)-px),
    py+flight+(travel&&py< -8.38&&!g.air?.hang?min(2.1,(-py-8.4)*.23):0)]);
 const shoulders=g.shoulders.map((p,j)=>add(p,(j?-.17:.12)*dip,flight+dip*(j?.8:1.08)));
 const roots=g.roots.map(p=>add(p,0,flight+hip));
 const head=add(g.head,low*(1.5+.77*raise),flight+droop);
 if(s.end?f>=s.end.fix:id==='death'&&f>=44)return {...g,wear:{...w,vent:0,lid:0,raise:0}};
 const v=loadRig(g,{x,head,hip:add(g.hip,0,hip+flight),feet,hands,roots,shoulders,
   tilt:g.tilt+low*sag*.37,yaw:g.yaw+low*(.157+.087*w.vent),wear:w,
   air:g.air?{...g.air,height:g.air.height-flight}:g.air});
 if(g.mouth&&id!=='bite'){
    const mouth=outlet(faceState(v),0,.8833108314606742);
    v.mouth=mouth;v.other={...g.other,pin:mouth};
    if(g.biting){
      const arm=chain(g.other.chest,mouth,18,17,1,151);
      v.other.arms=[arm,g.other.arms[1]]
    }
    return v
 }
 if(g.other&&!g.mouth)v.other={...g.other,pin:v.pads[0]};
 return g.mouth?catchArm(v):v
}
const variants=new Map();
export function rowsFor(s,tired=false){
 if(!tired)return clips.get(s.id);
 if(!variants.has(s.id)){
   const v=clips.get(s.id).map(g=>weary(g,s));
   variants.set(s.id,v)
 }
 return variants.get(s.id)
}
// Prefix sums avoid frame-rate drift. A skipped exposure does not erase
// a pause, and scrubbing stays in the exposure numbers from the report.
const tables=new Map();
function timing(s){
 if(!tables.has(s.id)){
   const timeline=[0];
   for(const p of rowsFor(s,true))timeline.push(timeline.at(-1)+1+p.wear.delay);
   tables.set(s.id,timeline);
 }
 return tables.get(s.id)
}
export function elapsed(s,f,tired){
 if(!tired)return f;
 const q=timing(s),i=floor(f);
 return i>=s.n?q[s.n]+f-s.n:mix(q[i],q[i+1],f-i)
}
export function advance(s,f,dt,tired){
 if(!tired)return f+dt;
 const q=timing(s),t=elapsed(s,f,true)+dt;
 let i=floor(f);
 while(i<s.n&&q[i+1]<=t)i++;
 return i===s.n?s.n+t-q[i]:i+(t-q[i])/(q[i+1]-q[i])
}
