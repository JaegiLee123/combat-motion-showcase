// The Stun Gun. Fight-report landmarks, original 60 Hz choreography against the practice partner.
// Timings are animation drawings, not timestamps from a broadcast.
import {canonicalSpinElbow,movePose} from './skill-backspin.js?v=20261219_224021_gemini';
import {descend} from './skill-grapple.js?v=20261219_224021_gemini';
import {mirrorRole} from './build.js?v=20261219_224021_gemini';

const base={ownerId:'kim_dong_hyun',ownerKo:'김동현',tier:6};
const hit=(frame,kind,hand=0,power=2,hold=3)=>({frame,kind,hand,power,hold});
const slash=windows=>({windows,trails:[[3,'#591425',.14],[1,'#ffb998',.27]]});
function move(id,ko,description,count,beats,poses,options={}){
 return {...base,id,ko,description,count,beats,poses,slamFrames:beats.filter(b=>b.kind==='slam').map(b=>b.frame),...options};
}
export const DHK_DEFS=[
 move('sig-dhk-spin','① 스턴건 · 회전 팔꿈치','존 해서웨이전 3R · 떨어지는 순간에 뒤따라오는 상대를 향해 한 바퀴 돈다.',108,
  [hit(11,'feint',1,1,0),hit(33,'elbow',1,4,5)],[[0,'상대의 전진'],[11,'앞손으로 간격 확인'],[20,'어깨 감기'],[29,'등이 보이는 순간'],[33,'회전 팔꿈치'],[41,'회전 제동'],[74,'거리 회복'],[104,'가드'] ],{afterimage:slash([[28,34]])}),
 move('sig-dhk-left','② 왼손 카운터','에릭 실바전 2R · 상대가 앞으로 들어오는 박자에 뒷손이 먼저 닿는다.',103,
  [hit(36,'straight',0,4,4)],[[0,'거리 탐색'],[17,'상대 진입'],[27,'어깨 접기'],[36,'왼손 교차'],[44,'중심 회수'],[88,'가드']],{afterimage:slash([[33,37]])}),
 move('sig-dhk-rush','③ 전진 왼손과 오른훅','존 해서웨이전 1R · 전진하며 낸 왼손과 오른훅을 한 호흡으로 엮었다.',123,
  [hit(24,'straight',0,2,2),hit(56,'hook',1,4,4)],[[0,'전진 압박'],[15,'전진 스텝'],[24,'왼손'],[37,'높이 변화'],[49,'오른쪽 어깨 후퇴'],[56,'오른훅'],[73,'반동'],[111,'제자리']],{afterimage:slash([[22,25],[53,57]])}),
 move('sig-dhk-break','④ 클린치 이탈 엘보','존 해서웨이전 1R · 붙었던 상체가 벌어지는 순간 짧은 팔꿈치가 따라온다.',105,
  [hit(19,'clinch',1,1,0),hit(44,'elbow',1,4,3)],[[0,'접근'],[19,'상체 밀착'],[31,'균형 싸움'],[39,'공간 열기'],[44,'팔꿈치'],[65,'분리'],[96,'재정렬']],{afterimage:slash([[41,45]])}),
 move('sig-dhk-sprawl','⑤ 태클 방어와 분리','존 해서웨이전 2R · 연달아 들어온 태클을 막고 다시 두 발로 선다.',107,
  [hit(42,'sprawl',0,3),hit(73,'escape')],[[0,'거리 유지'],[22,'상대의 진입'],[42,'무게 싣기'],[57,'버티기'],[73,'분리'],[99,'대치']]),
 move('sig-dhk-drive','⑥ 전진 테이크다운','네이트 디아즈전 1R · 잽을 따라 들어가 크게 넘기고 가드에서 한 번 더 친다.',144,
  [hit(21,'shoot'),hit(42,'lift',0,3),hit(66,'slam',0,4,6),hit(100,'pound',1,4,5)],[[0,'전진'],[21,'레벨 변화'],[42,'들어 올리기'],[57,'낙하'],[66,'매트 접촉'],[82,'상위 고정'],[100,'파운딩'],[131,'균형 유지']]),
 move('sig-dhk-chain','⑦ 첫 시도 뒤 재진입','네이트 디아즈전 2R · 첫 시도가 멈춘 뒤 두 번째 진입과 다리 걸기로 연결한다.',120,
  [hit(21,'shoot'),hit(42,'clinch'),hit(64,'shoot'),hit(85,'trip',0,3)],[[0,'압박'],[21,'첫 진입'],[42,'버티는 상대'],[64,'다시 진입'],[85,'다리 걸기'],[110,'상위 유지']]),
 move('sig-dhk-ride','⑧ 매미킴 · 백 컨트롤','네이트 디아즈전 1R · 상대가 돌아설 때 등에 붙어 잠시 두 다리를 건다.',112,
  [hit(23,'clinch'),hit(45,'roll'),hit(72,'control',0,3)],[[0,'시선 고정'],[23,'밀착'],[45,'등 뒤로 회전'],[72,'두 다리 고정'],[96,'등에 붙어 추적']]),
 move('sig-dhk-seoul','⑨ 서울 · 상위 압박과 연타','도미닉 워터스전 1R · 크루시픽스에서 이어진 연타를 측면 압박과 두 타로 압축했다.',122,
  [hit(31,'trip'),hit(52,'pass'),hit(71,'pound',1,3),hit(88,'pound',0,4)],[[0,'맞잡기'],[31,'넘기기'],[52,'측면으로 이동'],[61,'팔 묶기'],[71,'첫 타'],[88,'두 번째 타'],[108,'압박 유지']]),
 move('sig-dhk-triangle','⑩ 암 트라이앵글','조시 버크먼전 3R · 상위에서 몸을 옆으로 옮긴 뒤 압박으로 끝낸다.',133,
  [hit(19,'control',0,1),hit(45,'pass'),hit(73,'choke',0,3,26)],[[0,'상위 진입'],[19,'한쪽 팔 고정'],[45,'옆으로 돌기'],[73,'암 트라이앵글'],[100,'압박'],[122,'마무리']])
];
const clip=x=>Math.min(1,Math.max(0,x));
const smooth=x=>x*x*(3-2*x);
const ramp=(f,a,b)=>smooth(clip((f-a)/(b-a)));
const bump=(f,a,b,c)=>ramp(f,a,b)*(1-ramp(f,b,c));
function headOffset(p,x,y){
 for(const k of ['head','chin','home','aim'])if(p[k])p[k]=[p[k][0]+x,p[k][1]+y];
}
// Move the ankle and its sole as a single link. The knee absorbs the weight.
function plant(p,j,x,y,weight){
 const sole=p.soles[j],[u,v]=sole(4,2.3);
 const dx=(x-u)*weight,dy=(y-v)*weight;
 for(const k of ['feet','ankles','knees']){
  const scale=k==='knees'?.46:1;
  p[k][j]=[p[k][j][0]+dx*scale,p[k][j][1]+dy*scale];
 }
 p.soles[j]=(a,b)=>{const pt=sole(a,b);return [pt[0]+dx,pt[1]+dy];};
}
function swivel(p,j,rad){
 const [x,y]=p.elbows[j],c=Math.cos(rad),s=Math.sin(rad);
 for(const k of ['hands','fists']){
  const u=p[k][j][0]-x,v=p[k][j][1]-y;
  p[k][j]=[x+c*u-s*v,y+s*u+c*v];
 }
 p.fistAngles[j]+=rad*180/Math.PI;
}
function clock(f,keys){
 for(let i=1;i<keys.length;i++){
  const [b,y]=keys[i], [a,x]=keys[i-1];
  if(f<=b)return Math.round(x+(y-x)*(f-a)/(b-a));
 }
 return keys.at(-1)[1];
}
// Source tracks retain authored layering/hand contact. Retime the travel and the end of
// each hold independently. The impact drawing is always a key, never interpolated away.
export function dhkStudio({liftStepFoot,stepArc}){
 const plans=[
  ['sig-dhk-sprawl','tackle-defense',[[0,0],[42,42],[73,73],[106,106]]],
  ['sig-dhk-drive','fault-line',[[0,0],[21,25],[42,46],[59,61],[66,73],[100,103],[143,146]]],
  ['sig-dhk-chain','reshoot',[[0,0],[21,23],[42,40],[64,59],[85,81],[119,114]]],
  ['sig-dhk-ride','back-take',[[0,0],[23,25],[45,45],[72,67],[111,100]]],
  ['sig-dhk-seoul','ride-pound',[[0,0],[31,34],[52,54],[71,72],[88,92],[121,125]]],
  ['sig-dhk-triangle','arm-triangle',[[0,0],[19,20],[45,42],[73,66],[132,122]]],
 ];
 return Object.fromEntries(plans.map(([id,canonId,keys])=>{
  const def=DHK_DEFS.find(d=>d.id===id),defending=canonId==='tackle-defense';
  return [id,{mode:'single',canonId,mapF:f=>clock(f,keys),reverseRoles:defending,smoothRamps:defending?[[31,37]]:null,
   applyOverlay(scene,f,clean){
    let [a,b]=scene.poses;
    const marks=def.beats.filter(t=>['pound','slam','trip'].includes(t.kind));
    const strike=marks.find(t=>Math.abs(f-t.frame)<6);
    const age=strike?f-strike.frame:99;
    const finish=clean&&age>=0&&age<5,mat=strike&&strike.kind!=='pound';
    if(defending){
     // The athlete is the defending wrestler. Restore the viewer's slots and x axis.
     [a,b]=[mirrorRole(b,160),mirrorRole(a,160)];
     const flip=pt=>[320-pt[0],pt[1]];
     scene={...scene,looks:scene.looks.slice().reverse(),point:flip(scene.point),trail:scene.trail.map(flip),
       order:scene.order?.map(i=>1-i),layers:scene.layers?.map(([i,mask])=>[1-i,mask])};
    }
    // Expose the two short shuffles hidden by the original head-on camera.
    function steps(p,j,...windows){
     return liftStepFoot(p,j,Math.max(...windows.map(([u,v])=>stepArc(f,u,v,5))));
    }
    if(defending){
     a=steps(a,0,[6,22],[29,43],[55,77],[80,97]);
     a=steps(a,1,[11,27],[32,45],[69,85]);
     b=steps(b,0,[28,41]);b=steps(b,1,[11,25],[31,43]);
    }else if(canonId==='fault-line'){
     a=steps(a,0,[0,13],[14,26]);
     a=steps(a,1,[1,10],[14,30]);
     // Keep the back in contact with the mat as the knees and shoulders recoil.
     if(clean&&f>66&&f<80){
      const settle=Math.max(0,132.5-b.hip[1]);
      b=movePose(b,0,settle);
      a=movePose(a,0,settle*.21);
     }
     if(!clean){b=steps(b,0,[21,36]);b=steps(b,1,[18,34]);}
     if(!clean){a=steps(a,0,[41,55],[62,78]);a=steps(a,1,[50,66],[70,89]);}
    }else if(canonId==='reshoot'||canonId==='ride-pound'){
     if(canonId==='reshoot'){
      a=steps(a,0,[0,9],[13,20],[28,39],[44,57]);
      a=steps(a,1,[1,10],[12,25],[37,49]);
      const reset=bump(f,29,44,57),second=bump(f,51,66,81);
      headOffset(a,-4*reset,-4*reset+2*second);
      swivel(a,0,-.24*reset+.50*second);
      swivel(a,1,-.12*reset+.31*second);
     }else{
      a=steps(a,0,[0,9],[9,17]);
      a=steps(a,1,[2,14],[14,25]);
      // Front foot carries the body while the trailing knee moves into the pass.
      if(f>=14&&f<=27)plant(a,0,195,140.1,ramp(f,14,17)*(1-ramp(f,24,27)));
      if(clean){
       for(const mark of marks)if(mark.kind==='pound'){
        const j=mark.hand,reach=bump(f,mark.frame-6,mark.frame,mark.frame+5);
        for(const k of ['hands','fists','elbows','shoulders']){
         const t=k==='elbows'?.65:k==='shoulders'?.32:1;
         a[k][j]=[a[k][j][0]+5*reach*t,a[k][j][1]-reach*t];
        }
        if(reach>0){a.frontArm=j;scene.point=a.fists[j];}
       }
      }
     }
    }else if(canonId==='back-take'&&clean){
     const follow=bump(f,23,46,68),seat=ramp(f,57,71);
     headOffset(a,-6*follow,-5*follow);
     headOffset(b,4*follow,2*follow);
     swivel(a,0,.21*seat);
     swivel(a,1,.26*seat);
    }else if(canonId==='arm-triangle'&&clean){
     const lock=ramp(f,26,51);
     headOffset(a,5*lock,-3*lock);
     headOffset(b,-2*lock,1.6*lock);
     // The exposed hand signals the finish twice, independent of the head hold.
     const tap=bump(f,88,97,104)+bump(f,104,112,121);
     swivel(b,1,-1.02*tap);
    }
    const lock=canonId==='arm-triangle'||canonId==='back-take';
    const pressure=bump(f,def.beats[0].frame-13,def.beats.at(-1).frame,def.count+12);
    a.expression=finish?'fierce':pressure>.33?'stare':0;
    a.roar=finish?.85:0;
    if(lock){a.ribExpansion=.6*pressure*(1-Math.cos(f*.23));a.breathHeadRise=-.6*pressure;}
    if(finish){b.expression='hurt';b.hurt=1;}
    const pt=scene.point||b.head;
    return {...scene,poses:[a,b],response:scene.response??'yield',screenContact:true,
     impactFrame:clean&&age===0&&strike.power>=3?{phase:0,ink:'#180f1a',accent:'#ff4936',rim:'#fff3e7',cx:pt[0],cy:pt[1],rot:mat?0:-.25}:null,
     defenderFlash:finish&&age<2?(age?.16:.38):0,defenderFlashColor:'#fff2d6',
     hitstopJitter:finish&&age>0?(age%2?1:-.8):0,
     defenderSquash:finish&&age===0?{sx:1.1,sy:.9}:null};
   }}];
 }));
}

// Elbow pole stays on one side of the shoulder-to-glove line even through the recovery.
function hand(R,p,rest,j,to){
 const s=p.shoulders[j],dx=to[0]-s[0],dy=to[1]-s[1];
 R.setFistExact(p,rest,j,to,[s[0]-p.d*dy,s[1]+p.d*dx],.06);
 const e=p.elbows[j],w=p.hands[j],x=w[0]-s[0],y=w[1]-s[1];
 if(((e[0]-s[0])*y-(e[1]-s[1])*x)*p.d>0){
  const t=((e[0]-s[0])*x+(e[1]-s[1])*y)/(x*x+y*y||1);
  p.elbows[j]=[2*(s[0]+t*x)-e[0],2*(s[1]+t*y)-e[1]];
  R.syncAllWrists(p,rest);
 }
}
function walk(R,p,base,f,steps){
 for(let j=0;j<2;j++){
  const home=base.soles[j](4,2.3)[0];
  const st=R.walkFoot(home,steps.map(([t,n,x])=>[t+(j?6:0),n+(j?6:0),home+x,10]),f);
  st.y=140.4-(140.4-st.y)*.55;st.pitch*=.45;
  R.applyWalkLeg(p,base,j,st,7);
 }
}
function elbowSafe(R,p){
 for(let j=0;j<2;j++){
  const s=p.shoulders[j],e=p.elbows[j],w=p.hands[j];
  const u=e[0]-s[0],v=e[1]-s[1],dx=w[0]-e[0],dy=w[1]-e[1];
  if((u*dy-v*dx)*p.d<=0)continue;
  const k=(u*dx+v*dy)/(u*u+v*v||1);
  p.hands[j]=[e[0]+2*k*u-dx,e[1]+2*k*v-dy];
 }
}
export function sampleDhk(data,looks,sk,f,beat,response,R){
 const spin=sk.id==='sig-dhk-spin',counter=sk.id==='sig-dhk-left',rush=sk.id==='sig-dhk-rush';
 const close=sk.id==='sig-dhk-break';
 const [a0,b0]=R.restPair(data,looks),H=sk.beats.at(-1).frame,t=f-H;
 const clean=response==='yield',miss=response==='evade',block=response==='guard';
 const hurt=bump(t,0,4,27),tap=rush?bump(f,24,28,43):0;
 // Pull away from the straight, reset the feet, then roll under the hook.
 const pull=miss&&(counter||rush)?ramp(f,rush?16:28,rush?23:35)*(1-ramp(f,rush?27:40,rush?37:53)):0;
 const roll=miss&&rush?ramp(t,-10,-1)*(1-ramp(t,9,19)):0;
 const exit=miss&&rush?ramp(t,1,8)*(1-ramp(t,16,28)):0;
 const slip=miss&&!rush&&!counter?bump(t,-14,-1,25):0;
 const shield=block?Math.max(bump(t,-15,-2,20),rush?bump(f,9,23,43):0):0;
 const flinch=(clean?1:block?.23:0)*(hurt+tap*.42);
 const under=close?bump(f,1,22,48):0;
 const entry=spin?12:counter?17:close?16:0;
 const check=clean&&rush?7:0;
 const retreat=clean?25:block?10:0;
 const bx=-entry*ramp(f,1,18)*(1-ramp(t,2,17))+check*ramp(f,26,35)*(1-ramp(t,32,50))
   +retreat*(ramp(t,2,13)-ramp(t,31,50))+13*slip+14*pull+18*exit;
 const read=Math.sin(f*.129)*.85;
 const b=R.rigBody(b0,[b0.hip[0]+bx,b0.hip[1]+read+2*under-2*flinch+shield*2+23*roll+2*pull],-30*flinch-19*slip-22*pull+15*roll-19*exit+6*under-3*shield+read,{headDelta:-17*flinch-2*shield-11*roll+9*pull});
 const steps=entry?[[0,14,-entry]]:[];
 if(check)steps.push([23,32,check]);
 if(miss&&rush)steps.push([15,21,14],[26,33,0],[H,H+6,18],[H+15,H+24,0]);
 else if(miss&&counter)steps.push([26,32,14-entry],[40,51,0]);
 else if(miss)steps.push([H-15,H-4,13],[H+6,H+22,0]);
 else steps.push([H,H+14,retreat+check],[H+29,H+47,0]);
 walk(R,b,b0,f,steps);
 // The incoming jab commits before Kim turns the corner. Withdraw it
 // before the counter, so the other glove cannot follow his slipping head.
 const chase=counter?bump(f,18,28,35):spin?bump(f,13,23,30):0;
 for(let j=0;j<2;j++){
  const clear=clean?Math.max(bump(t,-10,0,13),rush?bump(f,15,24,36):0):0;
  const guard=R.plus(b.head,(j?-15:-8)+4*clear,(j?9:6)+(j?12:10)*clear);
  const open=R.plus(guard,-(j?22:0)*chase+flinch*(j?6:15),-7*chase*Number(j)-flinch*(j?16:25));
  if(j&&chase){
   b.shoulders[j][0]-=6*chase;
   open[0]-=(spin?2:7)*chase;
   open[1]=R.lerp(open[1],a0.head[1]+2,chase);
  }
  hand(R,b,b0,j,R.mix(open,R.plus(b.head,j?-12:-17,j?-4:5),shield));
 }
 b.expression=flinch>.27?'hurt':slip+pull+roll>.33?'stare':shield>.3?'stare':0;
 b.hurt=clean&&flinch>.18?1:0;

 const gap=b0.hip[0]-a0.hip[0],reach=spin?35:counter?51:close?36:53;
 const dx=gap-entry+check-reach;
 const aim=R.plus(b0.head,-entry+check-10*b0.size.head,4);
 const pointOnGuard=block?R.plus(b0.head,-entry+check-17,4):aim;
 let a;
 if(spin){
  const travel=dx;
  const spinTime=t>=-9&&t<0 ? H+(-9+6.3*Math.pow((t+9)/8,1.65)) : f;
  const opt={startF:5,hitF:H,turnFrames:14,travel,hold:3,endF:55,target:pointOnGuard,hand:1,leanPeak:16.8,clean,guard:block};
  a=canonicalSpinElbow(a0,spinTime,opt);
  // The lower body completes the pivot ahead of the upper-body snap.
  if(t>=-9&&t<0){
   const lower=canonicalSpinElbow(a0,spinTime+.48*(f-spinTime),opt);
   for(const key of ['feet','soles','ankles','knees','roots','belt','hipYaw','frontLeg','footDepth'])a[key]=lower[key];
  }
  const duck=ramp(f,14,22)*(1-ramp(f,25,32));
  if(duck){
   const feet=a.soles.map(s=>s(4,2.3));
   a=movePose(a,-13*duck,7*duck);
   headOffset(a,-4*duck,duck);
   for(let j=0;j<2;j++){
    plant(a,j,...feet[j],1);
    a.knees[j]=R.anatomicalBend(a.roots[j],a.ankles[j],...R.legLens(a0),a.d);
   }
  }
  // Take up the entry in two steps so the pivot never opens into a split.
  if(f>=5&&f<=35){
   walk(R,a,a0,f,[[5,14,11],[22,29,travel]]);
  }
  const sweepBack=bump(t,-12,-6,-1);
  a.shoulders[1][0]-=3.6*sweepBack;
  a.elbows[1][0]-=8.5*sweepBack;
  a.hands[1][0]-=8.5*sweepBack;
  const load=bump(f,0,10,18);
  if(f<19){
   const wrist=R.plus(a.shoulders[1],21+13*load,-3-3*load);
   hand(R,a,a0,1,wrist);
  }
  if(t>=17){
   const x=travel*(1-ramp(t,28,53)),r=R.rigBody(a0,[a0.hip[0]+x,a0.hip[1]+3*bump(t,18,26,42)],-6*bump(t,15,25,43));
   walk(R,r,a0,f,[[0,17,travel],[H+24,H+43,travel*.48],[H+43,H+57,0]]);
   a=descend(a,r,ramp(t,17,28));
  }
  const finish=bump(t,-3,0,14);
  a.shoulders[1][0]-=5*finish;
  a.hands[0][0]-=8*finish;
  a.hands[0][1]+=9*finish;
  elbowSafe(R,a);R.syncAllWrists(a,a0);
 }else{
  const s=rush?bump(f,6,24,36):0,coil=bump(t,-23,-7,-1),fire=bump(t,-5,1,14);
  const open=close?ramp(f,0,20):ramp(f,3,H-3);
  const walkIn=close?dx*open+6*under:rush?(gap-54)*ramp(f,1,23)+(dx-(gap-54))*ramp(f,32,54):dx*open;
  const pullHead=counter?bump(f,19,28,35):0;
  const x=-5*pullHead+walkIn*(1-ramp(t,24,51))-(close?13:4)*coil+(close?1:5)*fire;
  const lean=(close?-38:-24)*coil+16*fire+9*under+12*s-17*bump(f,1,12,23)*Number(rush);
  const sit=(close?10:6)*bump(t,-25,-9,4)+4*bump(t,0,8,23)+2*under+4*pullHead;
  a=R.rigBody(a0,[a0.hip[0]+x,a0.hip[1]+sit+read*.7],lean,{pelvisDelta:.13*lean-5*bump(t,-10,-4,1),headDelta:-.67*lean});
  const strides=rush?[[0,18,gap-54],[32,50,dx]]:[[1,close?16:26,dx]];
  walk(R,a,a0,f,[...strides,[H+19,H+34,dx*.45],[H+35,H+49,0]]);
  for(let j=0;j<2;j++){
   const drive0=j===0&&rush?24:((counter?0:1)===j?H:null);
   const age=f-drive0,drive=drive0===null?0:bump(age,-6,0,14);
   a.shoulders[j][0]+=drive*(j?6:14);
   if(miss&&!close)a.shoulders[j][1]-=drive*(j?5:3);
   const sh=a.shoulders[j],rest=R.plus(sh,j?21:12,j?-3:-6);
   const tuck=close&&!j?bump(t,-12,0,13):0;
   const grip=R.plus(rest,6*under+3*Math.sin(f*.15+j)-12*tuck,under*(j?-5:3)+2*read+7*tuck);
   if(drive0===null){hand(R,a,a0,j,grip);continue;}
   const wind=ramp(age,-18,-6),extend=clip((age+4)/4)**3;
   const theta=Math.atan2(grip[1]-sh[1],grip[0]-sh[0])*(1-wind)+(j?-2.49:-2.95)*wind;
   const rad=R.dist(sh,grip)*(1-wind)+(j?20:22)*wind;
   // The glove loads beside the cheek instead of circling over the crown.
   const back=R.plus(sh,rad*Math.cos(theta),Math.max(close?-22:-13,rad*Math.sin(theta)));
   const target=drive0===24?R.plus(pointOnGuard,-check,0):pointOnGuard;
   const full=R.plus(target,miss&&!close?(j?11:6):0,(miss&&!close?1:4)*ramp(age,0,6));
   const fist=R.mix(back,full,extend);
   fist[1]-=(close?10:miss?2:j?5:3)*Math.sin(extend*Math.PI);
   hand(R,a,a0,j,R.mix(fist,grip,ramp(age,2,miss&&!close?10:15)));
   if(close){
    const fold=ramp(t,-17,-10)*(1-ramp(t,4,17));
    const swing=clip((t+4)/4)**2.7;
    const windUp=bump(t,-18,-7,-1);
    sh[0]-=9*windUp+10*drive;
    sh[1]-=4*drive;
    const theta=-3.58+(Math.atan2(full[1]-sh[1],full[0]-sh[0])+3.58)*swing;
    const reach=(1-swing)*15+swing*Math.min(18.8,R.dist(sh,full));
    const elbow=R.plus(sh,Math.cos(theta)*reach,Math.sin(theta)*reach);
    const phi=theta-1.92-.83*swing;
    a.elbows[j]=R.mix(a.elbows[j],elbow,fold);
    a.hands[j]=R.mix(a.hands[j],R.plus(elbow,Math.cos(phi)*14,Math.sin(phi)*14),fold);
    R.syncAllWrists(a,a0);
   }
   if(Math.abs(age)<=1&&!close&&!miss)a.impactGlove={hand:j,width:age===0?1.22:1.08,length:age===0?1.18:1.05};
  }
 }
 if(close||spin){
  const flare=bump(t,-4,0,12);
  headOffset(a,-7*flare,-3*flare);
  if(close&&t>=-12&&t<=12)a.frontArm=1;
 }else if(rush&&t>=-12&&t<=10)a.frontArm=1;
 a.expression=t>=-2&&t<=5?'fierce':t>=-18&&t<12?'stare':0;
 a.roar=t>=-2&&t<=4?.9:0;
 const marker=beat.kind==='elbow'?a.elbows[beat.hand]:a.fists[beat.hand],age=f-beat.frame;
 const impact=beat.kind!=='feint'&&beat.kind!=='clinch';
 const accent=beat.frame===H;
 const trail=!miss&&impact&&age>=-2&&age<=1?[R.plus(a.shoulders[beat.hand],-10,spin?14:-11),R.plus(marker,-20,spin?-14:-6),marker]:[];
 const contact=impact&&clean&&age>=0&&age<5;
 const hit=contact&&age===0;
 return {poses:[a,b],point:marker,contactMark:marker,screenContact:true,trail,response,order:[1,0],layers:close&&f>=11&&f<=30?[[0,4],[1,63],[0,59]]:[[1,63],[0,63]],
  framing:.115*bump(t,-7,1,20)-.025*bump(t,-26,-13,-4),
  sweep:!miss&&impact&&age>=-1&&age<=1?{side:spin?-1:1,age}:null,
  impactFrame:hit&&accent?{phase:0,ink:'#151427',accent:'#ff3827',rim:'#fff6d6',cx:marker[0],cy:marker[1],rot:spin?-.32:.2}:null,
  defenderFlash:hit?(accent?.47:.27):contact&&age===1?.16:0,defenderFlashColor:'#fff1d5',
  defenderSquash:hit&&accent?{sx:1.10,sy:.9}:null,hitstopJitter:contact&&age>0?(age%2?1.05:-.86):0};
}
