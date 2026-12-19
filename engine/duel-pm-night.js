import {kickPlan,impactBody,impactPose,impactLayers,legContact} from './pm-impact-pose.js?v=20261219_224021_gemini';
// Two hand-blocked routes. The left column always belongs to Prates, even behind Morales.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {PAIR_PLANES} from './partner-motion.js?v=20261219_224021_gemini';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const shape=(f,a,b,c,d)=>smooth(f,a,b)*(1-smooth(f,c,d));
const front=i=>[[1-i,5],[1-i,26],[1-i,32],[i,5],[i,26],[i,32]];
const red='#ff6749', violet='#c999ff';
const open={
 no:1, name:'⑥ 돌아오는 발',text:'앞차기 뒤 낮아진 시선. 프라치스가 다시 무릎을 들자 모랄레스가 한 박자를 쉬고 파고든다.',
 route:[
 [0,100,212],[7,104,190],[16,111,169],[18,111,169],[26,106,185],[34,126,192],[43,135,186],[46,135,186],
 [57,143,240],[63,155,239],[69,166,228],[76,171,228],[78,171,228],[86,167,243],[93,164,241],[99,158,237],
 [104,155,213],[106,155,213],[111,122,199],[120,116,214],[127,130,214],[136,130,214],[141,125,200],
 [145,119,177],[147,119,177],[154,101,173],[162,96,146],[164,96,146],[172,77,144],[178,76,136],
 [184,74,124],[187,74,124],[196,34,114],[203,38,125],[212,57,139],[217,56,124],[222,56,110],
 [229,55,102],[234,49,108],[242,51,116],[248,66,118],[251,66,118],[260,88,157],[266,112,162],
 [273,127,161],[275,127,161],[287,138,210],[295,149,231],[304,150,226],[311,151,209],[313,151,209],
 [320,132,201],[330,128,178],[333,128,178],[342,98,162],[350,111,165],[357,115,166],[360,115,166],
 [369,114,218],[379,109,225],[389,100,212]],
 events:[
 [16,1,'straight',2,1,'탐색 잽','block'],[43,0,'front',3,0,'앞차기로 간격을 연다'],
 [76,0,'calf',3,0,'돌아오는 앞발'],[104,1,'straight',3,1,'회수하는 틈에 잽'],
 [145,1,'straight',2,1,'페인트 뒤 첫 잽','block'],[162,1,'body',3,0,'짧은 보디'],[184,1,'straight',4,0,'두 번째 진입'],
 [222,1,'straight',3,1,'머리를 빼고 기다린다','pull'],[248,0,'straight',4,0,'공백을 가르는 왼손'],
 [273,0,'knee',3,0,'따라붙는 무릎'],[311,1,'straight',2,1,'다시 거리를 재는 잽','block'],
 [330,1,'body',3,0,'낮은 쪽으로 전환'],[357,0,'front',3,0,'앞차기로 분리']],
 marks:[[0,'모랄레스의 앞손'],[126,'프라치스의 킥 페인트'],[231,'반 박자 멈춤'],[384,'다시 앞발로']],
 sounds:[[4,'dash',1,-1],[82,'land',1,1],[130,'turn',1,-1],[141,'dash',2,1],[189,'roar',1,-1],[218,'slip',2,-1],[262,'dash',2,1],[306,'dash',1,-1]],
 flash:[184,248],cam:[[0,156,121],[42,155,108],[67,192,120],[102,193,110],[120,174,119],[140,164,114],[164,127,114],[185,99,104],[198,91,124],[216,91,115],[228,90,107],[248,93,101],[260,121,118],[286,168,122],[307,180,113],[331,154,111],[358,144,105],[376,163,127],[389,156,121]]
};
const run={
 no:3,name:'⑧ 빈자리',text:'두 번의 교차. 먼저 돌아선 선수가 뒤늦게 몸을 돌리는 상대보다 한 발 앞서 움직인다.',
 route:[
 [0,86,206],[9,109,201],[17,141,198],[19,141,198],[28,151,233],[36,157,219],[39,157,219],[46,154,227],
 [53,168,218],[55,168,218],[64,190,248],[73,191,242],[75,191,242],[82,196,264],[87,204,267],
 [92,216,269],[96,224,264],[103,265,222],[110,272,188],[115,266,182],[121,255,189],
 [127,249,198],[130,249,198],[138,282,224],[147,264,219],[149,264,219],[157,263,202],
 [165,257,205],[167,257,205],[174,277,210],[181,274,222],[184,274,222],[192,286,229],
 [198,278,236],[207,267,234],[209,267,234],[218,247,179],[225,235,168],[234,208,154],[237,208,154],
 [246,182,97],[257,163,77],[269,146,66],[279,109,57],[281,109,57],[289,122,44],[295,107,43],
 [303,97,43],[305,97,43],[313,107,38],[318,96,40],[322,87,46],[329,50,90],[335,43,125],
 [342,46,136],[347,55,134],[354,82,134],[357,82,134],[368,94,187],[375,114,198],[383,134,189],
 [385,134,189],[396,158,232],[402,166,228],[411,164,222],[413,164,222],[421,134,196],
 [430,123,171],[432,123,171],[439,104,170],[449,108,153],[451,108,153],[460,122,190],[466,136,204],
 [472,140,192],[474,140,192],[482,153,227],[491,161,210],[494,161,210],[504,111,197],
 [516,95,206],[527,86,206]],
 events:[
 [17,0,'calf',3,0,'앞발의 박자를 끊는다'],[36,1,'straight',2,1,'밀리며 찌른 잽','block'],
 [53,0,'body',3,0,'가드를 내리는 보디'],[73,0,'hook',3,1,'오른훅','block'],
 [96,0,'straight',3,0,'왼손 아래를 지나간다','slip'],[127,1,'hook',4,0,'먼저 돌아선 모랄레스'],
 [147,0,'elbow',3,0,'짧은 엘보','block'],[165,1,'body',3,0,'철망으로 몰아간다'],[181,1,'straight',3,0,'손등을 타고 들어온 오른손','block'],
 [207,0,'knee',3,0,'진입을 끊는 무릎'],[234,0,'straight',4,0,'왼손으로 밀어낸다'],
 [279,0,'front',3,0,'바깥으로 밀어내기','block'],[303,1,'straight',3,1,'빠져나가는 잽'],
 [322,1,'hook',4,0,'훅 바깥으로 낮은 피벗','slip'],[354,0,'front',3,0,'반대편에서 앞차기'],
 [383,0,'straight',4,0,'킥을 따라오는 왼손'],[411,1,'straight',2,1,'잽으로 멈춰 세운다'],
 [430,1,'body',3,0,'몸을 낮추고 보디로'],[449,0,'elbow',3,0,'팔꿈치로 갈라놓는다'],
 [472,0,'hook',3,1,'후속 오른훅','block'],[491,1,'upper',4,0,'짧게 멈춘 뒤 위로']],
 marks:[[0,'첫 번째 압박'],[101,'모랄레스가 앞쪽으로'],[192,'철망 옆 한 발'],[326,'프라치스가 앞쪽으로'],[504,'재정비']],
 sounds:[[8,'dash',2,1],[92,'slip',2,1],[108,'turn',2,-1],[135,'fence',3,1],[191,'fence',2,1],[216,'dash',3,-1],[251,'roar',2,1],[316,'slip',3,-1],[338,'turn',2,1],[377,'dash',3,1],[504,'roar',2,-1]],
 flash:[127,234,383,491],turns:[[111,334],[108,337]],crosses:[[96,1],[322,0]],
 cam:[[0,146,122],[18,162,108],[54,194,112],[80,204,117],[97,212,127],[115,232,114],[127,221,102],[151,228,114],[181,240,112],[197,238,105],[210,224,113],[234,182,111],[253,124,129],[280,95,108],[305,78,112],[321,78,128],[343,81,120],[355,105,107],[369,143,122],[383,161,104],[397,196,123],[417,183,114],[450,131,104],[471,164,112],[491,185,102],[506,164,126],[527,146,122]]
};
function openHand(R,h,p,j,target,w){
 if(!w)return;
 const sh=p.shoulders[j],dst=R.mix(p.fists[j],target,w);
 R.setFistExact(p,h,j,dst,[sh[0]-p.d*(dst[1]-sh[1]),sh[1]+Math.max(9,p.d*(dst[0]-sh[0]))],0);
}
function setup(r){
 const events=r.events.map(([frame,actor,kind,power,hand,label,reply])=>({frame,actor,kind,power,hand,label,reply,
  hold:reply?1:power===4?3:2,dir:(actor?-1:1)*(r.turns&&frame>109&&frame<335?-1:1),sound:reply==='block'?'block':undefined}));
 const passes=(i,f)=>(r.crosses||[]).reduce((v,[x,p])=>v+(i===p?1:-1)*shape(f,x-9,x-1,x+14,x+21),0);
 const kicks=r.kicks=kickPlan(events,r.route,r.no);
 const steps=events.filter(e=>e.kind==='front').map(e=>{
  const x=r.route.find(row=>row[0]===e.frame)[1];
  return [e.frame,x-e.dir*12];
 });
 if(r===open)steps.push([127,118]);
 r.sample=createRushTrack(r.route,events,{
  windIn(b,f){
   const prev=events[events.indexOf(b)-1];if(!prev)return 1;
   const start=Math.floor((prev.frame+b.frame)/2);
   return smooth(f,start,Math.min(start+5,b.frame-3));
  },
  turns:r.turns||[[1200,1300],[1200,1300]],compact:true,delayed:true,tv:true,flash:r.flash,passEase:2.55,
  pivotIndex:f=>f>243?1:0,
  lane:(i,f)=>passes(i,f)*4.25,passing:f=>Math.abs(passes(0,f))>.14,
  layers:f=>Math.abs(passes(0,f))>0?front(passes(0,f)>0?0:1):PAIR_PLANES,
  body(i,f,res,v){
   const breath=Math.sin(f*.143+i)*.67+Math.sin(.273*f)*.37;
   v.rise+=1.2+breath*(i?2.2:.68);
   v.lean+=i?3.5*breath:-1.8;
   v.yaw+=.1*Math.sin(.113*f+i);
   if(r===open){
    const feint=shape(f,117,126,130,139),retreat=shape(f,210,220,226,236);
    v.lean+=feint*(i?6:-13);
    v.rise+=feint*(i?5:-2);
    if(!i){v.lean-=retreat*35;v.head-=retreat*13;v.x-=retreat*4;}
    else {v.lean+=retreat*5;v.rise+=retreat*3}
   }else{
    for(const [at,j]of run.crosses){
     const dive=shape(f,at-8,at-1,at+6,at+14);
     v.rise+=dive*(j===i?-5:-2);v.lean+=dive*(j===i?12:0);v.head-=dive*(j===i?5:0);
    }
    const brace=shape(f,183,191,195,204);
    if(!i){v.rise+=brace*8;v.lean+=brace*16;v.head-=brace*7}
   }
   return impactBody(kicks,i,f,res,v);
  },
  aim(a,p,b,mode){
   if(b.reply==='pull'){a[0]=60;a[1]=64}
   if(b.reply==='slip'){a[0]=b.actor?81:270;a[1]=64}
   if(b.kind==='calf'){a[0]-=b.dir*2;a[1]=132}
  },
  after(R,home,pp,f,res,b,aim,reply){
   for(const [at,x] of steps){
    const t=f-at,w=shape(t,-12,-7,6,12);
    if(!w)continue;
    const p=pp[0],g=R.mix(p.soles[1](4,2.3),[x,140.4],w);
    const step=Math.sin(Math.PI*w);
    g[1]-=step*5;
    R.setSoleClean(p,1,g,step*9);
    p.knees[1]=R.anatomicalBend(p.roots[1],p.ankles[1],...R.legLens(home[0]),p.d);
   }
   if(r===run&&f>328&&f<335){
    const p=pp[0],u=shape(f,328,331,332,335),g=p.soles[0](4,2.3);
    R.setSoleClean(p,0,[g[0],g[1]-u*6],u*11);
    p.knees[0]=R.anatomicalBend(p.roots[0],p.ankles[0],...R.legLens(home[0]),p.d);
   }
   if(r===open){
    const p=pp[0],h=home[0],q=shape(f,117,126,130,139);
    if(q){
     const g=R.mix(p.soles[0](4,2.3),[p.hip[0]+10,p.hip[1]+19],q);
     R.setSoleClean(p,0,g,39*q);
     p.knees[0]=R.anatomicalBend(p.roots[0],p.ankles[0],...R.legLens(h),p.d);
     openHand(R,home[1],pp[1],1,[pp[1].hip[0]-24,91],q);
     openHand(R,h,p,1,[p.hip[0]+26,63],q);
    }
   }
   impactPose(kicks,R,home,pp,f,res,b,reply);
  }
 });
 r.skill={id:'duel-pra-mor-night-0'+r.no,ko:r.name,ownerId:'carlos_prates',ownerKo:'카를로스 프라치스',tier:6,
 description:r.text,count:r.route[r.route.length-1][0]+1,beats:events.filter(e=>!['pull','slip'].includes(e.reply)),
 poses:[...r.marks,...events.map(e=>[e.frame,e.label])].sort((u,v)=>u[0]-v[0]),foley:r.sounds};
 return r.skill;
}
export const NIGHT_STAND=[setup(open),setup(run)];
export function playStand(data,looks,sk,f,res,R){
 const r=sk.id.endsWith('01')?open:run;
 const s=impactLayers(r.sample(R,R.restPair(data,looks),f,res),r.kicks,f);
 const i=Math.max(1,r.cam.findIndex(k=>k[0]>=f)),z=r.cam[i],a=r.cam[i-1];
 const u=smooth(f,a[0],z[0]);
 s.report={center:a[1]+(z[1]-a[1])*u,h:a[2]+(z[2]-a[2])*u};
 const q=s.rush;
 if(q.pmLeg&&q.t>=-2&&q.t<17&&q.reply!=='evade')
  legContact(s,q.t?r.sample(R,R.restPair(data,looks),q.b.frame,res):s);
 q.accent=q.actor?violet:red;
 return s;
}
