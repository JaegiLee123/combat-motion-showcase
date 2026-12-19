// Incheon. Fixed identity: red = left at entry, yellow = right at entry.
// Event order is taken from the locked records. Footwork & time compression are staging.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';
import {mirrorRole} from './build.js?v=20261219_224021_gemini';
const cards=[
{"n":1,"id":"duel-hm-intercept","ko":"① 공중에서 끊긴 니","description":"216번 1R 1:14 크로스, 1:17 잽. 1:19에 니가 닿기 전 오른손이 먼저 들어간다.","count":356,"hit":194,"fall":1,"marks":"44:1S 101:1J 194:0C","track":[[0,83,224],[18,105,193],[44,119,176],[56,73,160],[74,80,164],[101,103,163],[117,87,170],[140,91,210],[161,108,237],[178,116,199],[194,123,165],[201,130,188],[236,120,203],[265,100,204],[355,91,204]]},
{"n":2,"id":"duel-hm-rise","ko":"② 첫 판의 첫 도약","description":"1번 1R 0:10 황인수의 잽, 0:16 미첼의 니, 0:19 황인수의 크로스. 0:33 두 번째 니는 빗나간다.","count":310,"hit":127,"marks":"33:0J 127:1N 179:0S 225:1J 273:1X","track":[[0,71,238],[13,107,201],[33,140,200],[43,140,225],[74,115,226],[94,100,239],[111,114,217],[127,130,164],[130,123,161],[148,69,126],[165,77,146],[179,107,163],[187,113,204],[203,137,231],[225,153,214],[242,123,230],[255,121,217],[273,82,146],[290,61,139],[309,76,208]]},
{"n":3,"id":"duel-hm-return","ko":"③ 받아쳐도 다시 전진","description":"1번 1R 4:16 훅과 4:18 밀어차기. 4:24 공중에서 받아친 뒤에도 미첼은 다시 가드를 세운다.","count":362,"hit":179,"marks":"43:0H 91:1F 179:0C 272:0S","track":[[0,94,220],[24,128,201],[43,153,199],[58,150,235],[68,136,225],[91,120,173],[105,48,141],[132,62,160],[149,69,200],[160,78,182],[179,100,143],[183,106,158],[201,105,226],[215,111,240],[234,158,238],[251,171,253],[272,185,242],[289,179,276],[302,154,247],[327,127,203],[343,101,179],[361,86,165]]},
{"n":4,"id":"duel-hm-ladder","ko":"④ 아래에서 위로","description":"1번 2R 0:01 하단을 건드린 뒤 0:07 머리 높이까지 궤도가 바뀐다.","count":155,"hit":94,"marks":"27:1L 94:1K","track":[[0,116,226],[13,129,205],[27,146,201],[42,122,196],[59,114,205],[81,111,186],[94,112,154],[96,106,154],[112,53,146],[130,69,161],[154,83,188]]},
{"n":5,"id":"duel-hm-drive","ko":"⑤ 철망 앞 테이크다운","description":"1번 2R 3:32 성공한 태클. 진입과 매트 도착은 실전 동작을 이용한 재구성.","count":120,"hit":74,"marks":"35:1T 74:1D","track":[[0,90,230],[119,90,230]]},
{"n":6,"id":"duel-hm-flood","ko":"⑥ 판정까지 쌓인 잽","description":"앞손의 긴 간격과 두 번의 빠른 연타. 판정까지 가는 흐름을 압축한 예시.","count":364,"hit":289,"marks":"18:1j 44:1J 64:1S 103:0h 134:1U 162:1J 208:0b 241:1J 264:1j 289:1O 327:1J","track":[[0,91,225],[18,133,193],[31,125,202],[44,128,188],[50,110,182],[64,104,160],[86,46,131],[103,77,126],[120,87,150],[134,92,139],[145,64,142],[162,72,132],[181,44,169],[208,110,170],[219,112,203],[241,137,197],[253,130,212],[264,147,207],[289,113,169],[304,63,161],[327,76,135],[343,47,122],[363,73,192]]},
{"n":7,"id":"duel-hm-hang","ko":"⑦ 무릎인가 주먹인가","description":"무릎을 들었다가 다리를 뒤로 뻗으며 슈퍼맨 펀치로 바꾼다. 공중기 비교용 연출.","count":319,"hit":263,"marks":"24:0j 61:1F 130:1N 194:0h 263:1P","track":[[0,83,215],[24,116,176],[37,122,210],[61,128,178],[83,65,150],[101,74,213],[113,88,193],[130,110,145],[146,51,135],[174,65,157],[194,119,169],[217,139,239],[231,150,280],[247,158,245],[263,154,209],[281,93,165],[295,88,170],[318,90,219]]},
{"n":8,"id":"duel-hm-eleven","ko":"⑧ 열한 초의 결말","description":"856번 1R 0:01 오버핸드에 이어 0:11 니로 끝난 장면. 이 판의 승자는 미첼이다.","count":242,"hit":136,"fall":0,"marks":"30:1O 136:1N","track":[[0,116,241],[15,138,214],[30,139,187],[46,79,150],[71,89,181],[99,116,246],[116,126,230],[136,135,169],[141,111,165],[161,90,169],[183,93,193],[241,93,218]]},
{"n":9,"id":"duel-hm-base","ko":"⑨ 줄어드는 보폭","description":"593번 초반과 중반을 압축했다. 1·2라운드 카프킥이 쌓이고 세 번째 도약은 끊긴다.","count":452,"hit":245,"marks":"25:0L 73:0L 115:1j 157:0L 195:1B 245:0L 281:0j 311:0L 359:0L 410:0L","track":[[0,85,219],[25,128,183],[43,115,224],[73,169,224],[87,168,251],[115,144,204],[128,107,200],[157,131,186],[168,123,217],[195,116,163],[214,63,155],[245,94,149],[261,91,188],[281,130,191],[311,151,206],[328,151,229],[342,170,244],[359,189,244],[374,191,258],[391,166,236],[410,175,230],[425,156,223],[451,123,214]]},
{"n":10,"id":"duel-hm-last","ko":"⑩ 마지막 라운드의 훅","description":"593번 3R 3:14 오버핸드 이후 반 박자를 기다리고 3:18 훅으로 마무리한다.","count":275,"hit":164,"fall":1,"marks":"78:0O 164:0H","track":[[0,85,222],[26,116,195],[45,103,182],[62,112,190],[78,137,184],[83,143,207],[97,130,228],[123,142,226],[139,137,212],[150,121,193],[164,131,177],[170,138,198],[186,134,201],[221,105,199],[274,91,198]]},
{"n":11,"id":"duel-hm-grounded","ko":"⑪ 도약을 껐다","description":"공중기 OFF 비교. 잽과 복부 연타, 거리 회복을 남겨 공중기 없이도 이어지는 흐름을 본다.","count":434,"hit":238,"marks":"22:1j 47:1U 77:0L 109:1b 133:1B 176:1J 199:0f 238:1U 266:1b 286:1J 316:1B 371:0f 396:1F","track":[[0,105,244],[22,145,205],[47,136,193],[62,92,181],[77,128,174],[94,136,220],[109,152,201],[133,131,179],[147,76,171],[176,100,160],[199,122,181],[216,119,207],[238,109,156],[250,69,146],[266,76,136],[286,92,152],[303,76,131],[316,64,111],[329,37,119],[349,51,179],[371,113,162],[396,129,185],[414,78,164],[433,94,207]]},
{"n":12,"id":"duel-hm-volume","ko":"⑫ 한 방에서 연속으로","description":"손 수를 바꾸는 가정. 처음에는 기다리고, 후반에는 잽 뒤에도 끊지 않고 따라간다.","count":415,"hit":380,"marks":"38:1j 92:0O 152:1F 192:0b 218:0J 243:0B 263:0H 306:1f 334:0J 356:0H 380:0U","track":[[0,65,194],[38,110,170],[56,67,159],[76,80,182],[92,106,162],[106,116,215],[128,94,191],[152,97,143],[166,43,132],[192,88,149],[218,110,171],[229,131,204],[243,143,190],[263,157,213],[274,163,264],[306,154,211],[320,128,215],[334,158,218],[344,178,245],[356,187,234],[365,187,262],[380,217,262],[391,199,277],[414,152,252]]},
{"n":13,"id":"duel-hm-exchange","ko":"⑬ 좌우가 두 번 바뀐 난타전","description":"동선 비교용 창작 공방. 잽 아래로 지나 돌려치고 철망에서 다시 중앙을 차지한다.","count":506,"hit":201,"marks":"16:1f 38:0U 66:1F 94:0x 121:1H 147:0U 180:1O 201:1U 220:0F 243:0b 274:1B 291:0l 312:1x 340:0H 365:1F 392:0l 411:1U 444:0F 472:1H","track":[[0,84,232],[16,128,189],[38,155,202],[51,158,242],[66,142,194],[79,85,184],[86,103,175],[90,106,169],[94,117,158],[100,139,117],[106,152,77],[111,151,74],[121,160,114],[135,208,131],[147,184,137],[158,175,95],[180,192,135],[193,241,179],[201,232,187],[209,276,193],[220,239,188],[232,225,128],[243,172,112],[260,141,59],[274,124,77],[291,152,94],[300,137,64],[306,142,73],[312,129,83],[318,94,106],[324,58,135],[331,57,134],[340,82,129],[351,106,192],[365,124,180],[382,68,153],[392,93,154],[411,106,153],[423,56,134],[444,95,151],[454,126,211],[472,109,155],[482,50,142],[505,84,232]]},
{"n":14,"id":"duel-hm-catch","ko":"⑭ 날아든 주먹의 빈틈","description":"슈퍼맨 펀치를 받아친 경우의 비교 장면. 들어오는 쪽의 몸이 먼저 기울어지고 다시 멀어진다.","count":311,"hit":232,"marks":"25:1b 62:0s 111:1P 174:0j 232:0Q 274:1j","track":[[0,121,235],[25,137,185],[42,119,221],[62,167,224],[78,139,245],[96,130,218],[111,127,181],[132,65,146],[154,74,184],[174,121,180],[196,103,211],[212,117,229],[232,130,176],[237,136,207],[251,133,254],[274,144,204],[287,123,194],[310,100,219]]}
];
const techniques={
 J:['jab','잽'],S:['straight','크로스'],B:['body','보디'],H:['hook','훅'],U:['upper','어퍼컷'],F:['front','밀어차기'],
 N:['knee','플라잉 니'],X:['knee','니 회피'],C:['straight','공중 니 카운터'],P:['straight','슈퍼맨 펀치'],Q:['straight','슈퍼맨 카운터'],
 L:['calf','카프킥'],K:['leapKick','하이킥'],O:['hook','오버핸드'],T:['shoot','태클 진입'],D:['slam','매트 도착']
};
const u=x=>Math.min(1,Math.max(0,x));
const ramp=(x,a,b)=>{const t=u((x-a)/(b-a));return t*t*(3-2*t)};
const w=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));
const air=k=>'NXCPQ'.includes(k);
const db=new Map();
export const HM_DEFS=cards.map(c=>{
 const cross=c.n===13,grapple=c.n===5;
 if(c.n===4)for(const stop of c.track)if(stop[0]===96)stop[1]=111;
 const events=c.marks.split(' ').map(s=>{
  const [t,m]=s.split(':'),frame=+t,actor=+m[0],key=m[1],code=key.toUpperCase();
  const [type,name]=techniques[key==='x'?'J':code];
  // Hwang's long stepping lead straight is distinct from the short flick jab in the volume test.
  const kind=type==='jab'&&!actor&&c.n!==12?'straight':type;
  const reply=code==='X'?'slip':code!==key?'block':undefined;
  const power=reply||code==='J'?2:('HUNCKOPQD'.includes(code)?4:3);
  return {frame,actor,kind,code,pass:key==='x',power,hand:code==='J'||key==='x'?1:0,reply,
   dir:(actor?-1:1)*(cross&&frame>100&&frame<320?-1:1),sound:reply==='block'?'block':undefined,
   label:(actor?'미첼':'황인수')+' · '+name+(reply==='block'?' 가드':key==='x'?' 통과':''),hold:reply?1:power===4?3:2};
 });
 const flash=events.filter(b=>b.power===4&&(b.frame===c.hit||cross&&[121,340,472].includes(b.frame))).map(b=>b.frame);
 const sample=createRushTrack(c.track,events,{
  tv:true,cross,wall:false,flash,turns:cross?undefined:[[900,950],[900,950]],
  body(i,f,res,p){
   const phase=f*(i?.188:.11)+i,gas=c.n===9?1-.77*ramp(f,70,380):c.n===10?.32:1;
   p.rise+=i?gas*(1.45*Math.sin(phase)+.5*Math.sin(phase*2.15))+(1-gas)*3:.68*Math.sin(phase);
   p.lean+=i?2.4*Math.cos(phase)+(1-gas)*5:-2+2*Math.sin(phase);
   if(cross){if(i){p.rise-=10*w(f,85,92,99,106)+5*w(f,302,308,314,322);p.lean-=13*w(f,85,92,99,106);}
    else p.lean+=9*w(f,303,308,316,320);}
   if(c.n===10&&i)p.rise+=4*w(f,90,106,113,130);
   for(const b of events){
    const t=f-b.frame,k=b.code;if(t< -30||t>32||b.pass)continue;
    const release=w(t,-7,0,2,10);
    if(c.n===3&&i&&k==='C'&&res==='yield'){
     p.rise+=8*w(t,11,19,22,32);
     p.lean-=12*w(t,6,13,16,28);
    }
    if(air(k)){
     const counter=k==='C'||k==='Q',high=k==='N'||k==='X',punch=k==='P'||k==='Q';
     const amount=high?24.5:punch?9:c.n===1?20:15;
     const lift=Math.max(0,1-((t+1)/15)**2);
     if(i){
      p.rise+=6*w(t,-27,-20,-17,-13)-amount*lift+5*w(t,11,17,18,25);
      p.lean+=10*w(t,-28,-19,-16,-10)+(punch?7:-6)*lift;
      if(high)p.lean+=11*release;
      if(counter&&res==='yield')p.head-=8*w(t,0,3,5,10);
     }else if(high){
      if(k==='X'||res==='evade'){p.lean=-31*w(t,-11,-3,3,12);p.rise-=5*release;}
      else {p.lean+=10*w(t,-15,-4,0,5)-42*w(t,0,4,6,13);p.rise+=4*w(t,-11,-4,0,5);}
     }else if(counter)p.lean+=9*w(t,-17,-9,-5,0);
    }
    if(k==='O'&&b.actor===i)p.lean+=9*release;
    if(k==='K'&&i)p.rise-=5*release;
    if(k==='L'&&i===b.actor)p.lean+=14*release;
   }
   if(i===c.fall)p.lean-=12*w(f-c.hit,0,4,9,14);
   return p;
  },
  after(R,home,poses,f,res,b){
   const t=f-b.frame,k=b.code,h=poses[0],m=poses[1];
   const leg=(i,j,to,weight,angle=8)=>{
    const p=poses[i],a=p.soles[j](4,2.3);
    R.setSoleClean(p,j,R.mix(a,to,weight),angle*weight);
    p.knees[j]=R.anatomicalBend(p.roots[j],p.ankles[j],...R.legLens(home[i]),p.d);
   };
   if(c.n===9&&k==='L'&&t>=-18&&t<0){
    // Load the kicking leg behind the hip before releasing the shin in a single arc.
    const amount=ramp(t,-18,-10)*(1-ramp(t,-3,0)**2);
    const lift=ramp(t,-18,-5);
    leg(0,0,[h.hip[0]-16+3*lift,h.hip[1]+25-4*lift],amount,21);
   }
   if(c.n===12&&k==='J'&&!b.actor&&t>=-4&&t<0){
    const f=h.fists[1],u=(t+4)/4,ext=u**1.85;
    const goal=[h.head[0]+8+ext*34,h.head[1]+9-ext*6];
    R.setFistExact(h,home[0],1,R.mix(f,goal,ramp(t,-4.65,-1)),[h.hip[0]+7,h.hip[1]+13],.05);
    R.syncAllWrists(h,home[0]);
   }
   if(k==='J'&&[6,9,11,12,13].includes(c.n)&&t>1&&t<10){
    const a=poses[b.actor],d=a.d;
    const guard=[a.head[0]+d*18,a.head[1]+6];
    R.setFistExact(a,home[b.actor],1,R.mix(a.fists[1],guard,.8*w(t,1,4,5,10)),[a.hip[0]+d*10,a.hip[1]],.1);
    R.syncAllWrists(a,home[b.actor]);
   }
   if(air(k)&&!b.pass&&Math.abs(t)<24){
    const lift=w(t,-16,-6,5,15),high=k==='N'||k==='X',punch=k==='P'||k==='Q';
    const [x,y]=m.hip;
    if(lift>0){
     const marker=h.head;
     const through=w(t,-7,-.1,1,7),guard=res==='guard';
     const ky=high&&k==='N'?marker[1]+4:y-10;
     const reach=high&&k==='N'&&res!=='evade'?[marker[0]+(guard?16:8),ky]:[x-20,y-10];
     const bend=R.mix([x-12,y+8],reach,through);
     if(k==='C'||k==='Q'){
      // Leave a visible gap to red's chin when the counter wins the race.
      const space=w(t,-13,-5,2,9);
      for(let j=0;j<2;j++){
       const goal=[x-(j?9:k==='Q'?20:1),y-(j?10:k==='Q'?17:6)];
       R.setFistExact(m,home[1],j,R.mix(m.fists[j],goal,space),[x+5,y+6],.05);
      }
      R.syncAllWrists(m,home[1]);
      if(k==='C')bend[0]+=6*space;
     }
     if(!punch){
      leg(1,0,[bend[0]+13,bend[1]+21],lift,41);
      m.knees[0]=R.mix(m.knees[0],bend,lift);
      leg(1,1,[x+24,y+21],lift,39);
     }else{
      const fling=w(t,-10,-1,5,14);
      leg(1,1,[x+10+25*fling,y+26-12*fling],lift,27);
      leg(1,0,[x-10,y+22+10*fling],lift,12);
     }
     if(k==='N'&&res==='guard'){
      for(let j=0;j<2;j++)R.setFistExact(h,home[0],j,R.mix(h.fists[j],[marker[0]+13+j*5,marker[1]+6-j*6],through),[h.hip[0],h.hip[1]],.05);
      R.syncAllWrists(h,home[0]);
     }
    }
   }
   if(c.n===9&&f>330&&Math.abs(t)>10){
    const amt=w(f,371,378,382,392);
    if(amt)leg(1,0,[m.hip[0]-9,127],amt,8);
   }
  }
 });
 db.set(c.id,{sample,c,events});
 const poses=[[0,c.ko],...events.map(b=>[b.frame,b.label])];
 if(c.fall!=null)poses.push([c.hit+38,'매트 도착']);
 return {id:c.id,ko:c.ko,description:c.description,count:c.count,tier:6,ownerId:'hwanginsu',ownerKo:'황인수 · 미첼 페레이라',beats:events.filter(b=>b.reply!=='slip'),poses};
});
export function sampleHM(data,looks,skill,f,res,R,canonical){
 const m=db.get(skill.id);if(!m)return null;
 const {sample,c,events}=m;
 if(c.n===5){
  // The official grapple track owns the shot through mat settlement. No follow-up punches.
  const at=f<=74?f:74+Math.round((f-74)*.32);
  const s=canonical('ground-pound',at,true);
  if(at>30&&at<38){
   const a=canonical('ground-pound',30,true),b=canonical('ground-pound',38,true);
   for(const i of [0,1]){
    for(const k of ['hands','elbows'])s.poses[i][k]=s.poses[i][k].map((_,j)=>R.mix(a.poses[i][k][j],b.poses[i][k][j],ramp(at,30,38)));
    R.syncAllWrists(s.poses[i],a.poses[i]);
   }
  }
  if(at>9&&at<22){
   const hold=s.poses[1],toe=hold.soles[0](4,2.3);
   toe[1]-=5.5*Math.sin(Math.PI*(at-9)/13);
   R.setSoleClean(hold,0,toe,3);
   hold.knees[0]=R.anatomicalBend(hold.roots[0],hold.ankles[0],...R.legLens(R.restPair(data,[looks[1],looks[0]])[1]),hold.d);
  }
  const p=[mirrorRole(s.poses[1],160),mirrorRole(s.poses[0],160)];
  const q=s.point?[320-s.point[0],s.point[1]]:p[0].hip;
  return {poses:p,layers:[[1,5],[0,31],[1,58],[0,32]],point:q,hitVictim:0,response:res,screenContact:true,trail:[]};
 }
 const home=R.restPair(data,looks),s=sample(R,home,f,res),b=s.rush.b;
 if(c.fall!=null&&res==='yield'&&f>=c.hit+6){
  const slot=c.fall,start=c.hit+6;
  const p=buildKoCollapsePose(home[slot],sample(R,home,start-1,res).poses[slot],f,start,start+33,R,
   c.n===10?'KO_06_STANKY_FOLD_LEG':'KO_01_BROKEN_SPRING_SUPINE');
  p.hurt=1;p.expression=f<start+7?'hurt':'unconscious';p.koSettled=f>=start+33;p.koBouncing=f<start+33;
  s.poses[slot]=p;
 }
 // One focus follows the real contact. Pin to the actual limb at impact, not the helper target.
 if(Math.abs(s.rush.t)<=5){
  const contact=sample(R,home,b.frame,res).point.slice();
  s.rush.aim=contact;s.point=contact;
 }
 const mid=(s.poses[0].hip[0]+s.poses[1].hip[0])/2;
 const zoom=c.n===5?140:c.fall!=null?125+16*ramp(f,c.hit+4,c.hit+36):126;
 s.report={center:mid,h:Math.round(zoom+4*Math.cos(f*.036)-5*w(s.rush.t,-8,0,3,13))};
 return s;
}
