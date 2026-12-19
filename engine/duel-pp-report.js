// Authored 60 Hz reconstruction for the verification film. The ring, fighter IDs,
// collision points, arm planes and the three impact passes are shared with ⑥.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';
const KO=1845;
const cues=[
 [21,1,'straight',3,0,'파블로비치 · 첫 오른손을 당겨 피한다','slip'],
 [53,0,'calf',2,0,'첫 킥 · 파블로비치가 앞발을 뺀다','slip'],
 [76,1,'straight',2,1,'페레이라 · 앞손 쳐내기','block'],
 [94,0,'straight',2,1,'잽 밑으로 통과','slip'],
 [119,1,'hook',3,0,'돌아서며 친 훅을 막아낸다','block'],
 [147,0,'calf',3,0,'페레이라 · 체중 실린 앞다리'],
 [184,0,'body',3,1,'페레이라 · 높이 바꾼 잽'],
 [209,1,'hook',3,0,'크게 돌아오는 오른손','slip'],
 [245,0,'calf',3,0,'다가서는 앞발에 한 번 더'],
 [286,0,'body',3,1,'페레이라 · 카프킥에서 보디 잽으로'],
 [312,1,'hook',3,0,'훅 바깥으로 피벗','slip'],
 [345,0,'body',3,1,'페레이라 · 돌아나오며 명치'],
 [367,0,'straight',2,1,'시선을 올리는 앞손','block'],
 [404,0,'calf',3,0,'앞발이 멎는 순간 카프킥'],
 [447,1,'straight',3,0,'파블로비치 · 전진 오른손','block'],
 [471,0,'body',3,1,'페레이라 · 따라오는 몸통을 끊는다'],
 [697,0,'straight',2,1,'페레이라 · 거리 확인','block'],
 [722,1,'straight',3,1,'파블로비치 · 한 발 더 들어간 잽','block'],
 [741,1,'hook',3,0,'바깥으로 빠진 머리','slip'],
 [776,0,'calf',3,0,'페레이라 · 낮은 응수'],
 [807,1,'body',3,1,'파블로비치 · 가드를 끌어낸다'],
 [832,1,'straight',3,0,'두 팔 사이로 들어온 직선','block'],
 [865,0,'straight',2,1,'페레이라의 견제','block'],
 [883,1,'straight',2,1,'파블로비치 · 짧은 왼손','block'],
 [895,1,'straight',4,0,'파블로비치 · 균형을 무너뜨린 오른손'],
 [930,1,'hook',4,1,'물러서는 쪽을 따라잡는 왼손','block'],
 [952,1,'straight',3,0,'파블로비치 · 연속 압박'],
 [980,1,'hook',3,1,'숙여서 보내는 훅','slip'],
 [1004,1,'upper',3,0,'파블로비치 · 가드 아래에서','block'],
 [1024,1,'hook',3,1,'펜스 앞에서 막힌 왼손','block'],
 [1054,0,'straight',2,1,'페레이라 · 밀어내는 앞손','block'],
 [1080,1,'straight',3,0,'파블로비치 · 다시 좁혀 들어간다','block'],
 [1133,1,'hook',3,1,'파블로비치 · 옆으로 탈출을 막는다','block'],
 [1155,1,'body',3,0,'상체를 낮추고 몸통으로'],
 [1182,1,'straight',3,1,'페레이라 · 가드를 모은다','block'],
 [1788,0,'straight',4,0,'페레이라 · 떨어지며 짧은 오른손'],
 [KO,0,'hook',4,1,'페레이라 · 따라 들어오는 왼훅']
];
const events=cues.map(([frame,actor,kind,power,hand,label,reply])=>({
 frame,actor,kind,power,hand,label,reply,hold:reply?1:power===4?4:2,
 dir:(actor?-1:1)*(frame>100&&frame<320?-1:1),sound:reply==='block'?'block':undefined
}));
const notes=[[98,'안쪽으로 교차'],[317,'바깥으로 교차'],[505,'파블로비치 · 레벨 체인지'],
 [527,'페레이라 · 다리를 빼고 어깨 누르기'],[586,'손을 떼고 거리 회복'],[660,'2라운드 · 다시 중앙'],
 [904,'페레이라 · 발이 꼬이며 밀린다'],[1206,'타격에서 클린치로'],[1230,'양팔이 허리에 걸린다'],
 [1294,'펜스 쪽으로 밀어붙인다'],[1359,'페레이라 · 체중을 반대쪽 발로'],[1419,'안쪽 팔싸움'],
 [1498,'가슴을 세우고 호흡 회복'],[1598,'한 팔로 간격을 만든다'],[1664,'어깨를 밀며 손목을 걷는다'],
 [1753,'클린치 해제'],[1874,'매트에 안착'],[1930,'페레이라 · 추가타 없이 물러난다']];
export const PP_DEFS=[{
 id:'duel-pp-report',ownerId:'pereira',ownerKo:'페레이라 vs 파블로비치',
 ko:'페레이라 vs 파블로비치 · 경기 재연',tier:6,count:2130,
 description:'거리 싸움과 태클 방어, 오른손과 펜스 압박, 클린치 이탈과 왼훅. 경기 경과를 압축한 게임 연출.',
 beats:events.filter(e=>e.reply!=='slip'),
 poses:[[0,'거리 싸움'],...[...notes,...events.map(e=>[e.frame,e.label])].sort(([a],[b])=>a-b)]
}];
// Plant locations in world space. The two turns intentionally reuse the approved
// crossing windows so the pivot foot, draw planes and facing resolve together.
const path=[
 [0,81,218],[10,106,192],[21,102,160],[25,88,163],[38,108,192],[47,123,181],[53,130,182],[56,130,182],
 [65,109,206],[76,108,171],[78,108,171],[86,103,175],[90,106,169],[94,117,158],
 [100,139,117],[106,152,77],[111,151,74],[119,151,99],[121,151,99],[132,182,105],
 [147,179,127],[150,179,127],[159,175,99],[173,161,87],[184,141,88],[187,141,88],
 [196,138,67],[209,147,96],[219,190,108],[229,205,122],[245,191,138],[248,191,138],
 [258,192,110],[268,180,106],[275,166,103],[286,149,96],[289,149,96],[300,137,64],
 [306,142,73],[312,129,83],[318,94,106],[324,58,135],[331,57,134],
 [345,88,141],[348,88,141],[357,102,173],[367,115,178],[370,115,178],[383,122,217],
 [396,138,205],[404,149,201],[407,149,201],[421,141,224],[431,139,221],[447,132,190],
 [449,132,190],[460,105,178],[471,126,177],[473,126,177],[488,124,212],[499,132,206],
 [508,134,191],[516,129,165],[524,111,144],[535,93,127],[545,90,125],[559,104,140],
 [575,109,148],[586,107,151],[597,97,166],[615,102,204],[632,114,201],[648,108,218],
 [660,116,225],[678,137,219],[697,156,219],[700,156,219],[710,154,232],[722,151,214],
 [724,151,214],[732,128,199],[741,121,171],[752,97,181],[766,118,185],[776,130,182],
 [779,130,182],[792,121,201],[807,122,174],[810,122,174],[819,103,173],[832,99,156],
 [834,99,156],[849,90,184],[865,120,184],[867,120,184],[875,131,209],[883,132,193],
 [885,132,193],[890,131,194],[895,129,184],[899,129,184],[908,84,160],[917,71,150],
 [930,67,119],[932,67,119],[941,58,126],[952,55,109],[954,55,109],[964,34,101],
 [980,35,85],[992,45,110],[1004,43,91],[1006,43,91],[1013,37,93],[1024,34,85],
 [1027,34,85],[1041,35,110],[1054,58,120],[1056,58,120],[1065,65,140],[1080,58,113],
 [1082,58,113],[1096,42,122],[1110,46,129],[1121,62,130],[1133,63,115],[1136,63,115],
 [1145,54,117],[1155,50,101],[1157,50,101],[1169,37,109],[1182,41,103],[1184,41,103],
 [1197,48,117],[1208,52,104],[1219,48,83],[1230,41,72],[1249,35,67],[1268,48,78],
 [1280,45,78],[1294,32,64],[1306,34,65],[1325,51,82],[1349,64,97],[1362,58,89],
 [1383,46,78],[1397,51,82],[1419,71,103],[1433,78,108],[1457,67,99],[1474,64,95],
 [1498,79,113],[1523,96,127],[1546,99,131],[1560,89,123],[1577,92,124],[1598,113,147],
 [1614,119,151],[1635,112,143],[1658,128,161],[1676,138,173],[1695,133,166],
 [1717,127,161],[1739,128,165],[1753,122,164],[1768,113,178],[1779,119,189],
 [1788,135,187],[1792,135,187],[1801,140,211],[1815,152,218],[1827,145,219],
 [1837,140,209],[KO,150,199],[1849,150,199],[1860,122,206],[1881,111,209],
 [1903,123,209],[1930,117,209],[1968,89,209],[1996,86,209],[2024,95,209],
 [2060,93,209],[2098,80,209],[2129,74,209]
];
const ramp=(f,a,b)=>{const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t)};
const pulse=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const blend=(a,b,w)=>a+(b-a)*w;
function pressure(f){
 const dive=pulse(f,497,516,563,595),lock=pulse(f,1198,1221,1720,1766);
 const low=pulse(f,1200,1216,1255,1283)+pulse(f,1345,1368,1382,1416);
 const push=pulse(f,1258,1294,1300,1332)+pulse(f,1432,1458,1462,1500)+pulse(f,1538,1560,1566,1593);
 const recover=ramp(f,1400,1510),peel=pulse(f,1580,1650,1735,1762);
 return {dive,lock,low,push,recover,peel};
}
function body(i,f,response,p){
 const {dive,lock,low,push,recover,peel}=pressure(f);
 if(!i){
  const pull=pulse(f,12,19,24,33);
  p.lean-=pull*48;p.rise-=pull*11;p.x-=pull*4;
  const duck=pulse(f,200,206,213,221)+pulse(f,731,738,745,752)+pulse(f,971,977,984,993);
  p.rise+=duck*6;p.lean+=duck*13;
 }
 const feint=pulse(f,29,35,37,45)+pulse(f,218,226,230,237)+pulse(f,376,383,386,394)+pulse(f,676,683,685,693);
 const breath=Math.sin(f*.088+i*.8);
 p.lean+=(i?-5:10)*feint;
 p.rise+=(i?1:5)*feint;
 if(!i&&response==='yield'){
  const stagger=pulse(f,899,906,911,931);
  p.lean+=stagger*(-18+12*ramp(f,906,914));p.rise+=stagger*10;
  p.head-=stagger*11;
 }
 if(dive){
  p.lean=blend(p.lean,i?30:9,dive);
  p.rise=blend(p.rise,i?17:5,dive);
  p.head+=dive*(i?-16:15);
 }
 if(lock){
  const braced=i?7+21*low+6*push:-7+6*low-4*push+3*recover;
  p.lean=blend(p.lean,braced+2.8*breath-peel*(i?12:3),lock);
  p.rise=blend(p.rise,(i?6+13*low:6-6*recover)+push*4+breath*1.45,lock);
  p.head+=lock*(i?-9:7);
  p.yaw=blend(p.yaw,(i?1:-1)*(.27+.15*breath-.4*peel),lock);
 }
 if(!i&&f>KO&&response==='yield'){
  p.lean-=8*ramp(f,KO+10,KO+40);
  p.head+=17*pulse(f,KO+8,KO+30,1980,2060);
 }
 return p;
}
function after(R,home,poses,f,response){
 const {dive,lock,low,push,recover,peel}=pressure(f);
 const twist=pulse(f,1312,1343,1361,1380)+pulse(f,1400,1429,1446,1487)+pulse(f,1504,1538,1548,1571);
 const post=pulse(f,8,12,14,19)+pulse(f,159,167,170,177)+pulse(f,589,606,614,630)+pulse(f,1101,1114,1118,1128);
 const exit=response==='yield'?ramp(f,1877,1930):0;
 for(const [i,p] of poses.entries()){
  const v=poses[1-i],d=p.d,h=home[i],u=i?-1:1;
  for(let j=0;j<2;j++){
   let aim=p.fists[j],w=0;
   if(dive||lock){
    const shoulder=v.shoulders[j],hip=v.hip;
    const under=i?[hip[0]-3+j*6,hip[1]-6-j*4]:[shoulder[0]+(j?4:-1),shoulder[1]-5+j*6];
    const trap=i?[hip[0]+(j?-2:3),hip[1]-10-j*6+push*3]:[shoulder[0]-4,shoulder[1]+(j?4:-4)];
    const pummel=i?[shoulder[0]+2,shoulder[1]+6]:[hip[0]+1,hip[1]-8];
    const hold=R.mix(trap,pummel,j?twist:twist*.38);
    const opening=i?[p.head[0]-14,p.head[1]+(j?5:12)]:[shoulder[0]-6,shoulder[1]-(j?7:0)];
    aim=dive?under:R.mix(R.mix(hold,under,low),opening,peel*(i&&j?.96:i?.48:1));
    w=dive||lock;
    if(i&&j)w*=1-ramp(f,1690,1731);
    if(!i&&!j)w*=1-ramp(f,1724,1754);
    p.grip=.08+.68*w;
   }else if(!i&&post&&j){
    aim=[p.head[0]+d*34,p.head[1]+2];w=post;
   }else if(!i&&exit){
    aim=[p.hip[0]+(j?15:4)+4*Math.sin(f*.085+j),p.hip[1]-6+j*5];w=exit;
   }
   if(w){
    const sh=p.shoulders[j],to=R.mix(p.fists[j],aim,w);
    const pole=[sh[0]-u*(j?9:4),sh[1]+23];
    R.setFistExact(p,h,j,to,pole,.052);
   }
  }
  if(dive||lock||post||exit)R.syncAllWrists(p,h);
  if((dive||lock)&&!i){
   const foot=dive*13+lock*(4+4*push);
   const [a,b]=R.legLens(h);
   const heel=p.soles[1](4,2.3);
   R.setSoleClean(p,1,[heel[0]-foot,heel[1]],0);
   p.knees[1]=R.anatomicalBend(p.roots[1],p.ankles[1],a,b,d);
  }
 }
}
const sample=createRushTrack(path,events,{cross:true,wall:false,flash:[895,KO],body,after});
export function samplePP(data,looks,skill,local,response,R){
 const f=local,home=R.restPair(data,looks);
 const scene=sample(R,home,f,response);
 if(f>=KO+5&&response==='yield'){
  const start=sample(R,home,KO+5,response).poses[1];
  scene.poses[1]=buildKoCollapsePose(home[1],start,f,KO+5,1874,R);
 }
 const [a,b]=scene.poses;
 const wide=ramp(f,1852,1904),close=pulse(f,1195,1230,1727,1770),shock=pulse(f,868,891,895,925)+pulse(f,1818,1840,1845,1865);
 scene.report={center:(a.hip[0]+b.hip[0])*.5+wide*12,
   // 16:9 film keeps the lower 288px for the original subtitle layer.
   h:skill.captionSafe?Math.round(140-6*close-4*shock+7*wide+2*Math.cos(f*.037)):
    Math.round(125-10*close-9*shock+13*wide+4*Math.cos(f*.037)),timeline:f};
 scene.src=local;
 return scene;
}
