// Earth no. 1 • five selected simulated fights, eight shots. Edit frames are 60 Hz.
// Positions are in ring space, always [Gane, Aspinall]. Never exchange actor IDs.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';
import {PAIR_PLANES} from './partner-motion.js?v=20261219_224021_gemini';

const sat=x=>Math.max(0,Math.min(1,x));
const ramp=(x,a,b)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
const win=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));
const mix=(a,b,t)=>a+(b-a)*t;
const wave=(x,a,b)=>Math.sin(Math.PI*sat((x-a)/(b-a)));
const op=(x,y,deg,len,d)=>[x+d*len*Math.cos(deg*Math.PI/180),y+len*Math.sin(deg*Math.PI/180)];
const front=i=>[[1-i,5],[1-i,26],[1-i,32],[i,5],[i,26],[i,32]];
const wrap=i=>[[i,5],[1-i,5],[1-i,26],[i,26],[1-i,32],[i,32]];
const fight=(track,cues,notes,extra={})=>({track,cues,notes,...extra});
const reels=[
fight([
 [0,106,227],[10,120,215],[19,106,188],[34,88,151],[43,74,164],[55,94,177],[66,86,196],[79,103,181],[85,102,166],
 [96,88,133],[117,62,74],[146,65,80],[184,77,108],[208,82,153],[221,87,171],
 [233,103,164],[236,103,164],[244,130,208],[251,153,211],[254,153,211],[264,138,225],
 [272,132,195],[274,132,195],[279,116,184],[284,105,163],[286,105,163],[296,51,138],[304,56,122],
 [310,52,109],[313,52,109],[320,39,119],[331,70,136],[335,81,152],[348,97,151],[357,99,146],[360,99,146],
 [370,94,186],[387,125,209],[397,135,206],[411,138,185],[427,124,169],[447,96,108],[470,99,115],[536,87,143],
 [561,86,164],[577,108,192],[592,89,157],[608,77,133],[612,77,133],[624,47,152],[636,81,160],
 [641,86,146],[650,51,125],[658,45,91],[664,55,76],[670,87,56],[679,138,41],[685,138,57],
 [698,137,81],[700,137,81],[710,183,98],[720,197,135],[731,191,144],[734,191,144],[746,209,118],
 [757,219,149],[763,214,156],[765,214,156],[775,235,132],[788,212,126],[798,181,132],[800,181,132],[808,160,87],
 [816,136,85],[826,119,77],[845,72,63],[859,81,65],[885,152,73],[896,158,103],[898,158,103],
 [910,130,62],[927,152,67],[939,161,100],[941,161,100],[949,172,96],[958,160,80],[965,140,82],[968,140,82],
 [981,159,49],[998,181,81],[1011,176,115],[1013,176,115],[1021,182,122],[1030,201,145],[1032,201,145],
 [1041,241,162],[1053,225,173],[1058,202,188],[1065,167,222],[1076,136,242],[1089,163,219],[1091,163,219],
 [1100,145,252],[1119,123,237],[1138,139,231],[1149,128,241],[1163,151,229],[1178,147,205],[1181,142,193],
 [1187,146,199],[1193,153,218],[1199,173,222],[1202,173,222],[1211,171,257],[1228,177,259],
 [1242,162,261],[1260,168,261],[1290,138,261],[1317,111,261],[1345,96,261],[1372,102,261],[1399,91,261]
],[
 [34,1,'straight',2,1,'간 · 열린 앞손 밖으로','block'],
 [117,1,'slam',3,0,'아스피날 · 중앙에서 첫 제압'],[145,1,'pound',2,1,'간 · 위에서 오는 손을 밀어낸다','block'],
 [233,0,'straight',2,1,'간 · 탈출 직후 스텝 잽'],[251,0,'body',3,0,'팔 아래로 바꾼 높이'],
 [272,1,'straight',2,1,'아스피날 · 앞손은 가드','block'],[284,1,'straight',4,0,'뒷손이 먼저 도착한다'],
 [310,1,'body',3,1,'아스피날 · 한 칸 더 앞으로'],[357,0,'hook',3,0,'간 · 첫 시도를 버티고 반격'],
 [447,1,'slam',4,0,'아스피날 · 두 번째 착지'],[478,1,'pound',3,0,'간 · 팔을 밀어 공간을 연다'],
 [608,1,'upper',3,0,'아스피날 · 일어나는 간을 따라 위로'],[650,1,'straight',3,0,'간 · 뒷걸음으로 사라진 표적','slip'],
 [665,1,'straight',2,1,'왼손 아래에서 교차','slip'],[698,0,'straight',3,1,'간 · 등 뒤에서 돌아오는 잽'],
 [731,0,'upper',3,0,'간 · 내려가던 어깨가 멈춘 순간'],[763,1,'body',2,1,'아스피날 · 숙이며 아래쪽 가드를 두드린다','block'],
 [798,0,'front',4,0,'간 · 복부를 밀어낸다'],[845,0,'slam',3,0,'이번엔 간이 위에 있다'],
 [896,0,'body',3,1,'간 · 일어나는 상대를 따라간다'],[939,1,'upper',2,1,'아스피날 · 복귀 직후 짧은 어퍼'],
 [965,0,'calf',3,0,'간 · 흐름을 끊는 로킥'],
 [1011,1,'body',2,1,'팔꿈치에 막히는 몸통 공격','block'],[1030,1,'straight',3,0,'아스피날 · 뒷손으로 압박'],
 [1053,0,'hook',3,0,'아스피날 · 낮게 빠져 재진입','slip'],[1089,0,'calf',3,0,'간 · 첫 라운드 마지막 로킥'],
 [1181,1,'hook',3,0,'간 · 어깨 바깥으로 슬립','slip'],[1199,0,'hook',4,0,'2R 0:03 · 돌아온 카운터']
],[[0,'14판 · 가벼운 발과 빠른 손'],[87,'같은 한 걸음에서 높이가 바뀐다'],[254,'반걸음에서 원투'],[388,'반걸음에서 매트로'],[206,'간 · 첫 번째 기상'],[335,'첫 시도는 막힌다'],[410,'다시 들어온 아스피날'],[560,'간 · 두 번째 기상'],[668,'두 발이 반대편으로 넘어간다'],[882,'아스피날 복귀'],[1128,'2라운드 · 첫 교환 확대'],[1061,'두 번째 교차'],[1227,'경기가 멈춘다'],[1310,'간 · 무게가 풀린 어깨']],
 {turns:[[673,1062],[676,1068]],passes:[[665,0],[1053,1]],flash:[284,1199],ko:1199,
 falls:[[1,76,117,156,209,83,0],[1,395,447,497,562,95,1],[0,806,845,853,891,91,2]],
 stuffing:[357,731]}),
fight([
 [0,67,218],[13,99,193],[24,105,165],[26,105,165],[37,62,154],[45,71,161],[55,103,166],[57,103,166],
 [64,117,209],[76,141,197],[79,141,197],[89,151,230],[99,158,218],[110,140,194],[130,111,123],[151,116,128],
 [204,113,146],[246,107,194],[255,121,189],[259,127,187],[269,98,189],[278,90,149],[280,90,149],
 [289,50,153],[298,72,152],[310,92,165],[318,87,179],[325,103,172],[330,109,164],[333,109,164],[341,112,187],
 [355,100,182],[367,97,157],[371,93,148],[378,103,151],[381,103,151],[392,92,219],[402,98,236],
 [413,118,232],[424,108,220],[435,62,218],[449,64,220],[463,104,246],[480,128,241],[491,141,215],[506,125,206],[518,122,183],[534,107,191],
 [552,120,213],[570,132,211],[578,148,205],[589,166,205],[601,153,192],[619,138,158],[627,133,145],[659,72,83],[1014,76,89]
],[
 [24,1,'straight',3,0,'아스피날 · 첫 발부터 가속'],[55,0,'straight',2,1,'간 · 발을 바꾸며 잽'],
 [76,0,'front',3,0,'간 · 가슴까지 밀어낸다'],[130,1,'slam',3,0,'아스피날 · 허리를 감고 첫 제압'],
 [155,1,'pound',2,1,'첫 상위 압박','block'],[182,1,'pound',3,0,'아스피날 · 다른 손으로'],
 [259,1,'hook',2,1,'간 · 일어나며 훅을 막는다','block'],[278,1,'upper',3,0,'아스피날 · 짧은 어퍼로 궤도를 바꾼다'],
 [330,0,'calf',3,0,'2:45 · 간의 낮은 킥'],[367,1,'straight',2,1,'아스피날 · 급한 진입','slip'],
 [378,0,'hook',4,0,'2:48 · 간이 돌려준다'],[518,1,'body',2,1,'간이 몸통 쪽 가드를 닫는다','block'],
 [627,1,'slam',4,0,'2:54 · 다시 들어와 두 다리를 감싼다'],
 [743,1,'pound',3,0,'첫 손 · 간이 고개를 틀어낸다'],[802,1,'pound',3,1,'두 번째 · 간의 팔이 늦어진다'],
 [929,1,'pound',4,0,'3:06 · 마지막 접촉과 중단']
],[[0,'1판 · 첫 돌진'],[243,'간 · 바닥을 밀어 복귀'],[345,'착지 뒤 남는 빈 매트'],[413,'같은 반걸음'],[435,'간이 먼저 사라진다'],[449,'진입 중단 · 오른손을 거둔다'],[491,'새 각도에서 다시 진입'],[575,'펀치와 같은 출발'],[654,'아스피날이 위를 차지한다'],[693,'바닥 공방'],[854,'간 · 한 번 더 몸을 돌린다'],[946,'심판 개입 · 양손 정지'],[998,'아스피날이 손을 뗀다']],
 {falls:[[1,88,130,191,244,111,2],[1,562,627,1020,1080,133,3]],flash:[378,929],stop:929}),
fight([
 [0,158,235],[10,148,204],[21,127,172],[38,101,119],[48,105,127],[78,103,189],[85,94,166],[92,88,144],[97,74,152],
 [106,74,130],[132,48,65],[151,57,72],[181,75,151],[193,102,164],[199,111,166],[207,109,196],
 [214,114,179],[239,97,106],[252,99,115],[280,109,196],[293,129,196],[305,125,177],[314,124,170],[317,124,170],
 [328,137,217],[342,154,208],[351,152,194],[365,143,178],[382,129,143],[429,82,100],[910,81,96]
],[
 [38,1,'slam',2,0,'첫 착지 · 손바닥'],[92,1,'straight',3,0,'일어서는 순간 직선'],
 [132,1,'slam',3,0,'두 번째 · 무릎을 세운다'],[199,0,'calf',2,0,'간 · 다리를 건드린다'],
 [239,1,'slam',3,0,'세 번째 · 발부터 디딘다'],[314,0,'upper',3,0,'간 · 진입을 읽고 반격'],
 [382,1,'slam',4,0,'아스피날 · 네 번째 제압'],[457,1,'pound',3,1,'체중을 옮겨 한 번'],
 [490,1,'pound',2,0,'간이 막아낸다','block'],[524,1,'pound',3,0,'손을 잡기 전 마지막 타격']
],[[0,'17판 · 네 번의 바닥'],[77,'첫 복귀'],[181,'두 번째 복귀'],[279,'세 번째 복귀'],[558,'아스피날 · 밀착으로 전환'],[642,'바닥을 찾는 손'],[686,'3:42 · 탭'],[802,'풀고 떨어진다']],
 {falls:[[1,0,38,46,79,100,1],[1,96,132,146,183,53,3],[1,205,239,246,281,92,2],[1,335,382,925,980,129,4]],flash:[382],tap:686,stuffing:[314]}),
fight([
 [0,68,204],[18,95,202],[26,107,191],[42,116,176],[45,116,176],[56,143,212],[65,160,220],[75,171,225],[78,171,225],
 [90,162,258],[102,142,225],[114,128,194],[127,101,169],[141,69,121],[153,58,119],[165,45,90],[182,40,85],
 [198,41,97],[212,61,124],[221,76,129],[225,76,129],[236,61,153],[248,69,133],[269,48,102],[283,40,84],
 [296,53,110],[302,63,115],[305,63,115],[315,61,137],[327,56,116],[342,49,95],[351,45,90],[361,60,124],
 [373,72,129],[381,65,115],[398,49,90],[414,40,83],[423,50,102],[431,55,103],[441,60,129],
 [454,94,150],[458,94,150],[474,117,180],[481,131,181],[491,121,204],[507,137,193],[521,121,225],
 [537,146,211],[541,146,211],[553,127,203],[565,121,192],[581,105,161],[585,105,161],[596,91,149],[615,69,159],
 [646,80,179],[661,94,176],[676,91,157],[694,83,155],[709,75,134],[711,75,134],[722,37,137],
 [736,61,153],[750,74,132],[752,74,132],[763,61,118],[765,61,118],[778,35,141],[788,44,142],
 [804,70,141],[818,83,135],[820,83,135],[836,102,174],[851,129,196],[862,153,215],[871,164,224],
 [877,169,235],[887,176,246],[895,188,252],[902,199,252],[906,199,252],[923,187,257],[955,167,269],
 [981,155,269],[1019,164,269],[1067,124,269],[1119,96,269]
],[
 [42,0,'straight',2,1,'간 · 긴 앞손','block'],[75,0,'straight',3,0,'간 · 선제 원투'],
 [221,0,'body',3,0,'간 · 떨어지며 몸통'],[302,0,'hook',3,0,'간 · 철망에서 반격'],[431,0,'upper',3,0,'간 · 밀고 나온다'],
 [454,0,'hook',2,1,'간 · 철장을 벗어나는 짧은 훅'],[507,0,'calf',3,0,'낮은 킥 뒤 재출발'],[537,0,'front',3,0,'간 · 이번에는 몸통을 밀어낸다'],
 [581,1,'body',3,0,'아스피날 · 몸통을 한 번 더'],[676,0,'straight',2,1,'아스피날 · 상체를 비킨다','slip'],
 [709,1,'upper',3,0,'아스피날 · 낮아진 어깨에서 반격'],[750,1,'straight',2,1,'아스피날 · 원','block'],[763,1,'straight',4,0,'투 · 간이 철장까지 밀린다'],
 [818,0,'body',3,0,'간 · 멈춘 발에서 몸통 반격'],[871,0,'straight',2,1,'원 · 간의 긴 앞손','block'],[902,0,'straight',4,0,'투 · 3:00 종료']
],[[0,'가상 조건 3판 · 시릴 간의 선제 공격'],[182,'첫 철장 · 두 발은 남는다'],[283,'두 번째 · 버틴 뒤 반격'],[351,'철망을 잡지 않고 방어'],[414,'세 번째 · 같은 위치, 달라진 결과'],[481,'2:06 · 반칙 기록'],[596,'2:27 · 손이 펴진다'],[633,'한쪽 눈을 감고 물러선다'],[1019,'감점과 종료 시점은 별개']],
 {ko:902,flash:[763,902],wall:[182,283,351,414],eye:596}),
fight([
 [0,73,227],[18,113,209],[31,124,193],[46,105,192],[64,86,162],[83,69,132],[96,67,142],
 [113,94,166],[127,112,182],[139,116,166],[158,139,185],[176,155,197],[196,151,198],[208,154,191],
 [218,157,197],[220,157,197],[233,152,239],[252,137,215],[269,111,198],[292,100,205],
 [309,117,194],[321,136,201],[336,141,224],[353,162,237],[365,167,229],[379,158,220],
 [397,151,210],[406,146,205],[418,147,204],[432,151,205],[449,153,201],[472,156,197],[504,156,195],
 [521,157,197],[551,154,197],[576,148,202],[604,132,209],[615,139,216],[627,158,231],[640,167,229],[652,167,229],[959,114,223]
],[[218,0,'elbow',3,0,'간 · 유일한 상단 적중']],
 [[0,'양쪽 가상 조건 · 622판'],[118,'간 · 닿기 전까지 기다린다'],[165,'클린치'],[292,'0:06 · 다시 열린 거리'],[397,'0:09 · 접촉 시점'],[451,'0:09 · 진입이 멈춘다'],[521,'0:09 · 스탠딩 길로틴과 탭'],[653,'같은 기록 확대 · 한 번만 집계'],[713,'다시 보기 · 손끝'],[836,'다시 보기 · 탭']],
 {eye:397,neck:521,flash:[]})
];

// Slice only after the acting has been evaluated. A01→02 and A03→04 continue
// through a floor contact: the wrists, weight and camera carry across the cut.
const parts=[
 [0,0,502,'두 번의 진입','14판 · 같은 첫발에서 원투와 태클이 갈린다.'],
 [0,502,1399,'먼저 돌아선 사람','14판 · 두 번 자리가 바뀐다. 끝까지 간의 뒷발을 보세요.'],
 [1,0,685,'로킥과 돌진 사이','1판 · 킥을 거둔 뒤 두 사람은 한 번 더 맞선다.'],
 [1,685,1015,'마지막에 멈춘 손','1판 · 짚고, 비틀고, 막는다. 세 번째 손이 닿고 공방이 멎는다.'],
 [2,0,881,'네 번째 손바닥','17판 · 첫 세 번의 복귀, 끝에서 달라지는 손의 의미.'],
 [3,0,438,'철장에 남은 손','가상 조건 3판 · 세 차례 철장과 한 번의 맨손 방어. 끝에 세 번째의 손을 뺀 비교가 나온다.'],
 [3,438,1120,'한 점과 한 걸음','가상 조건 3판 · 두 번의 반칙 기록 뒤에도 이어지는 반격.'],
 [4,0,960,'같은 9초, 두 시점','양측 가상 조건 622판 · 눈 접촉과 탭은 같은 기록 칸. 순서와 인과는 확정되지 않았다.']
];
const name=i=>'duel-gane-asp-earth-'+String(i+1).padStart(2,'0');
const stamp=(f,actor,kind,power,hand,label,reply,dir)=>({frame:f,actor,kind,power,hand,label,reply,dir,
 hold:reply?1:kind==='slam'?3:power===4?3:2,sound:reply==='block'?'block':kind==='slam'?'slam':undefined});
const compile=r=>{
 r.events=r.cues.map(([f,i,k,p,h,l,v])=>stamp(f,i,k,p,h,l,v,(i?-1:1)*(r.turns&&f>r.turns[i][0]&&f<r.turns[i][1]?-1:1)));
 r.tips=r.events.filter(b=>!['slam','pound'].includes(b.kind));
 const pass=(i,f)=> (r.passes||[]).reduce((v,[t,j])=>v+(i===j?1:-1)*win(f,t-10,t-2,t+9,t+17),0);
 r.sampler=createRushTrack(r.track,r.tips,{
  turns:r.turns||[[9999,10099],[9999,10099]],tv:true,compact:true,delayed:true,flash:[],
  lane:(i,f)=>pass(i,f)*4.4,passing:f=>Math.abs(pass(0,f))>.22,pivotIndex:f=>f>880?1:0,
  layers:f=>Math.abs(pass(0,f))>.001?front(pass(0,f)>0?0:1):PAIR_PLANES,
  body(i,f,res,v){
   const swagger=i?.9:1.9;
   const bounce=.62*Math.sin(f*(i?.23:.19))+.38*Math.sin(f*.32);
   v.rise+=1.9+swagger*bounce;
   v.yaw+=.095*Math.sin(.125*f+i);
   if(!i){v.lean-=2.4+3.1*Math.sin(f*.07);v.head+=3.2;}
   for(const t of r.stuffing||[]){
    const sink=win(f,t-24,t-12,t-6,t+6);
    v.rise+=sink*(i?10:4);v.lean+=sink*(i?24:7);v.head-=sink*8;
   }
   for(const [t,j] of r.passes||[]){
    const dive=win(f,t-7,t-1,t+6,t+12);
    if(i===j){v.rise+=dive*9;v.lean+=dive*10;v.head-=dive*6;}
    else v.rise-=dive*3;
   }
   if(r.neck){
    const fake=win(f,23,29,30,41)+win(f,67,78,81,89)+win(f,310,319,322,332);
    const lock=win(f,134,157,204,221);
    v.lean+=fake*(i?9:-7)+lock*(i?3:6);
    v.rise+=fake*5+lock*(i?4:6);
   }
   if(r.eye){
    const t=f-r.eye,recoil=win(t,0,5,11,28);
    if(i){v.lean+=win(t,-10,0,2,14)*12;}
    else {v.lean-=17*recoil;v.head-=13*recoil;}
   }
   return v;
  },
  aim(a,p,b,reply){
   if(b.kind==='calf'){a[0]=p.hip[0]-b.dir*17;a[1]=133.6;}
   if(b.reply==='slip')a[1]=67;
  },
  after(R,h,ps,f,res,b){
   const t=f-b.frame;
   for(const [i,p] of ps.entries()){
    const face=p.d,base=h[i],on=1-Math.min(1,Math.abs(p.turnAngle||0));
    const free=1-win(t,-13,-8,6,11);
    // An open lead and pendulum weight vs a tucked rear hand and short doubles.
    if(!i){
     const u=.5+.5*Math.sin(.108*f+.6);
     fist(R,base,p,1,[p.head[0]+face*(21+8*u),p.head[1]+9+4*Math.cos(f*.157)],free*on);
     fist(R,base,p,0,[p.head[0]+face*9,p.head[1]+14+3*u],free*on);
     p.grip=.24*free;
    }else {
     fist(R,base,p,0,[p.head[0]+face*11,p.head[1]+10+1.3*Math.sin(f*.2)],free*on);
    }
    if(b.reply==='slip'&&b.actor===i){
      const w=win(t,-6,-3,1,5);
      fist(R,base,p,b.hand,[p.fists[b.hand][0],66],w);
    }
    if(r.ko&&!i&&res==='yield'){
     const release=ramp(f,r.ko+16,r.ko+45),exhale=wave(f,r.ko+45,r.ko+145);
     fist(R,base,p,0,[p.hip[0]+12+exhale*7,p.hip[1]+7-8*exhale],release);
     fist(R,base,p,1,[p.hip[0]+24,p.hip[1]-2+6*Math.cos(f*.093)],release);
     p.angle-=8*release*Math.sin((f-r.ko)*.029);
    }
   }
  }
 });
};
reels.forEach(compile);
// Shot blocking, all timing is relative to the *same* logged mat event.
// Waiting hip, set hip, frames in the bind, rise, fall time, twist, skid.
// The fourth drive follows the same first step but never floats at the apex.
const drives={
 117:[114,197,17,10,10, 1,6],
 447:[142,219,19,5,9,-1,8],
 130:[153,230,18,14,11,-1,6],
 627:[171,247,15,8,9,1,9],
  38:[148,228,15,4,8,-1,5],
 132:[80,158,15,8,9,1,4],
 239:[118,196,14,11,10,-1,5],
 382:[162,246,18,15,10,1,8],
 518:[62,124,15,6,9,-1,5]
};
function shoot(R,h,s,fall,f){
 const [,go,hit,,,cx,k]=fall;
 const [base,set,bind,rise,fallF,side,travel]=drives[hit];
 const t=f-hit,b=t+bind,run=hit===518?8:10;
 const t0=go-hit,sw=hit===518;
 const phase=sat((b+run)/run);
 const plant=ramp(b,-run-4,-run);
 const firing=phase*phase*(1.66-.66*phase);
 const shove=win(b,-run,-1,2,bind+3);
 const catchUp=ramp(b,-3,1),turn=sat((t+fallF)/fallF);
 const air=win(b,0,bind-fallF+2,bind-fallF+2,bind+2);
 const u=turn*turn,v=turn*(.4+.6*turn);
 const slam=win(t,-3,0,0,5),sink=win(t,-1,1,1.5,6);
 const runout=1-(1-sat((t+1)/5))**2;
 const shock=win(b,-2,0,1,5),brake=ramp(t,-2,3);
 const step=win(b,-run-1,-run*.45,-run*.45,-1);
 const thrust=sat((b+.45)/(bind+.45));
 const a=s.poses[1],g=s.poses[0];
 const finalX=cx+travel;
 const slide=1.14*thrust-.14*thrust*thrust;
 const gx=base-(base-finalX)*slide-travel*runout-2.6*shock;
 const gy=104+3*shock-rise*air*(1-u)+24*u+2.1*sink;
 const tilt=-(k===1?72:82);
 const gp=stance(R,h[0],gx,gy,-3+7*plant*(1-catchUp)+3*shock-27*thrust+(tilt+27)*v+3*air,
  -53*v+side*air*14,side*(.21*air-.12*shock));
 // The penetration step peaks just before contact. Pelvis follows shoulders.
 const ax=mix(set+2*plant,base+31,firing)-(base-finalX)*slide-12*thrust-travel*runout-9*brake;
 const ay=103+5*plant+10*shove-5*air+11*v+9*sink;
 const lean=7+6*plant+38*shove+4*shock-7*air+24*v+7*sink;
 const ap=stance(R,h[1],ax,ay,lean,5+side*14*shove+5*u,.31*side*shove);
 ap.angle-=12*shove;ap.grip=.94;gp.grip=.46;
 gp.angle+=tilt*v*.20-6*shock+9*slam;
 const w=ramp(t,t0,Math.min(-bind-run+1,t0+11));
 const over=win(t,-fallF-2,-2,0,7);
 const close=ramp(b,-run+2,-1);
 const step2=wave(b,-2,Math.max(3,bind-8));
 for(let n=0;n<2;n++){
  const lead=n===0,near=(side===1)===lead;
  const stanceX=base+(lead?17:-14);
  const free=near?win(b,0,5,bind-4,bind+6):win(b,3,9,bind,bind+8);
  const cast=near?37:22;
  const heel=mix(stanceX,gx+(lead?18:-8)+cast*over*.55,free);
  const foot=[mix(heel,gx+(lead?36:20),v),140.4-(near?26:14)*free-5*over];
  leg(R,h[0],gp,n,foot,(lead?-29:19)*over);
  // Hold the push-off foot on the canvas until weight transfers to the lead leg.
  const toe=mix(set+(lead?-15:14),base+(lead?13:50),lead?ramp(b,-run,-1):ramp(b,-4,4));
  const follow=ramp(b,lead?1:3,lead?bind-2:bind+2);
  const post=mix(toe,ax+(lead?12:25),follow);
  leg(R,h[1],ap,n,[post,140.4-(lead?6*step+7*step2:7*wave(b,-4,3)+7*over*ramp(b,bind-6,bind-3))],lead?12+21*follow:6+30*close);
  const hand=[gx+(lead?8:-1),gy+(lead?7:3)];
  const wrapAt=R.mix(hand,[gx-(lead?4:19),lead?133:119],u);
  fist(R,h[1],ap,n,R.mix([ap.head[0]-(lead?11:20),ap.head[1]+(lead?11:7)],wrapAt,close));
  const arm=[ap.shoulders[n][0]+(lead?10:4),ap.shoulders[n][1]+(lead?5:1)];
  const brace=R.mix(arm,near?[gx-20,129]:[gp.head[0]+12,gp.head[1]-18],v);
  fist(R,h[0],gp,n,R.mix([gp.head[0]+(lead?12:22),gp.head[1]+10],brace,ramp(b,-5,1)));
 }
 const pa=mixPose(R,h[1],a,ap,w),pg=mixPose(R,h[0],g,gp,w);
 if(b>-run+2)pa.expression='fierce';
 if(shock>.56||t>=-1){pg.expression='hurt';pg.hurt=Math.max(shock,sink);}
 pg.matContact=ramp(t,-1,0);
 s.poses=[pg,pa];
 if(close>.35)s.layers=v>.69?[[1,5],[0,5],[0,26],[1,10],[1,16],[0,32],[1,32]]:b<bind-5?[[1,5],[0,5],[0,26],[0,32],[1,26],[1,32]]:wrap(1);
 return true;
}

export const EARTH=parts.map(([id,start,end,title,desc],i)=>{
 const r=reels[id],inside=f=>f>=start&&f<end;
 const notes=[...r.notes,...r.events.map(b=>[b.frame,b.label])].filter(([f])=>inside(f)).map(([f,s])=>[f-start,s]);
 if(i===5)notes.push([438,'같은 세 번째 진입 · 손을 놓은 가정'],[518,'비교 · 매트에 닿는다']);
 if(!notes.some(([f])=>!f))notes.push([0,title]);
 const beats=r.events.filter(b=>inside(b.frame)&&b.reply!=='slip').map(b=>({...b,frame:b.frame-start}));
 if(i===5)beats.push(stamp(518,1,'slam',3,0,'비교 영상의 착지',null,-1));
 return {id:name(i),ko:'A0'+(i+1)+'  '+title,ownerId:'ciryl_gane',ownerKo:'시릴 간 × 톰 아스피날',tier:6,
  description:desc,count:i===5?587:end-start,beats,
  foley:beats.filter(b=>b.kind==='slam'&&b.actor===1).flatMap(b=>{
    const entry=b.frame-drives[b.frame+start][2];
    return [[entry-7,'whoosh'],[entry,'drive'],[b.frame,'canvas']];
  }).concat(i===5?[182,283,414].flatMap(t=>[[t-7,'mesh-latch'],[t,'drive'],[t+10,'mesh-release']]):[],
    (i===4?[686,699,712]:i===7?[521,533,545]:[]).map(f=>[f,'palm'])),
  poses:notes.sort((a,b)=>a[0]-b[0])};

});

// Constrain authentic limb lengths at every intermediate pose. The forearm and
// the knuckle share a single axis even when a hand is bearing weight on the mat.
function fist(R,h,p,j,goal,w=1){
 if(w<=0)return;
 const target=R.mix(p.fists[j],goal,w),s=p.shoulders[j],d=p.d;
 const dx=target[0]-s[0],dy=target[1]-s[1];
 const L=R.dist(h.shoulders[j],h.elbows[j]),M=R.dist(h.elbows[j],h.hands[j]),K=R.dist(h.hands[j],h.fists[j]);
 const v=Math.max(Math.abs(L-M-K)+.15,Math.min(L+M+K-.08,Math.hypot(dx,dy)));
 const a=Math.atan2(dy,d*dx),b=Math.acos(Math.max(-1,Math.min(1,(L*L+v*v-(M+K)**2)/(2*L*v))));
 const e=p.elbows[j]=op(...s,(a+b)/R.rad,L,d);
 const q=op(...s,a/R.rad,v,d);
 p.hands[j]=R.mix(e,q,M/(M+K));p.fists[j]=q;
 p.fistAngles[j]=Math.atan2(q[1]-e[1],(q[0]-e[0])*d)/R.rad;
}
function leg(R,h,p,j,ball,pitch){
 R.setSoleClean(p,j,ball,pitch);
 const r=p.roots[j],a=p.ankles[j],d=p.d,[t,s]=R.legLens(h);
 const len=R.dist(r,a);
 if(len>t+s-.02){
   const v=R.mix(r,a,(t+s-.02)/len);
   R.setSoleClean(p,j,[ball[0]+v[0]-a[0],ball[1]+v[1]-a[1]],pitch);
 }
 p.knees[j]=R.anatomicalBend(r,p.ankles[j],t,s,d);
}
function stance(R,h,x,y,lean,tilt,yaw=0,d=h.d){
 const p=R.rigBody(h,[x,y],lean,{pelvisDelta:tilt,headDelta:-lean*.34,yaw,flipD:d!==h.d});
 p.frontArm=p.frontLeg=0;p.grip=.52;p.drive=0;
 return p;
}
function mixPose(R,h,a,b,w){
 if(w<=0)return a;if(w>=1)return b;
 const lean=mix(a.lean,b.lean,w)-h.lean;
 const p=stance(R,h,...R.mix(a.hip,b.hip,w),lean,mix(a.pelvis,b.pelvis,w)-h.pelvis,mix(a.hipYaw||0,b.hipYaw||0,w),a.d);
 p.angle=mix(a.angle,b.angle,w);p.grip=mix(a.grip,b.grip,w);
 for(let j=0;j<2;j++){
  const angle=q=>{const u=q.soles[j](0,0),v=q.soles[j](5,0);return Math.atan2(v[1]-u[1],p.d*(v[0]-u[0]))/R.rad;};
  const ball=R.mix(a.soles[j](4,2.3),b.soles[j](4,2.3),w);
  leg(R,h,p,j,ball,mix(angle(a),angle(b),w));
  fist(R,h,p,j,R.mix(a.fists[j],b.fists[j],w));
 }
 return p;
}

function wrestle(R,h,s,r,f,res,fall){
 const [i,go,hit,up,out,c,k]=fall,j=1-i,d=s.poses[i].d;
 if(i===1&&f<hit+10){
   const blend=1-ramp(f,hit+3,hit+10);
   shoot(R,h,s,fall,f);
   if(f<=hit+3)return;
   const normal={poses:s.poses.slice(),layers:s.layers};
   settle(R,h,normal,r,f,res,fall);
   s.poses=s.poses.map((p,i)=>mixPose(R,h[i],normal.poses[i],p,blend));
   if(blend>.3)s.poses[0].expression='hurt';
   if(blend<.5)s.layers=normal.layers;
   return;
 }
 settle(R,h,s,r,f,res,fall);
}
function settle(R,h,s,r,f,res,fall){
 const [i,go,hit,up,out,c,k]=fall,j=1-i,d=s.poses[i].d;
 const a=s.poses[i],v=s.poses[j],air=hit-go,dt=f-hit,span=out-up;
 const leanIn=ramp(f,go,go+air*.43),drop=ramp(f,hit-air*.41,hit);
 const clamp=win(f,go+.24*air,go+.51*air,up,up+span*.35);
 const land=ramp(f,hit-air*.53,hit),load=win(f,go,go+.34*air,go+.46*air,hit);
 const drive=ramp(f,go+air*.2,hit);
 const stand=ramp(f,up+span*.22,out),sit=ramp(f,up,up+span*.72);
 const W=win(f,go,go+air*.48,up+span*.4,out);
 const recoil=win(dt,-.1,2,2.6,8);
 const roll=wave(f,go+.34*air,hit),speed=k===2?1.3:k===1?.48:1;
 const twist=Math.sin(f*.14+k);
 const bridge=(r.stop?win(f,745,769,778,804)+win(f,817,851,864,899):r.tap?win(f,395,423,436,454)+win(f,548,580,598,626):0);
 const freed=r.stop?ramp(f,934,997):r.tap?ramp(f,714,807):0;
 const pin=r.tap?win(f,533,608,715,796):0;
 const shots=r.events.filter(b=>b.kind==='pound'&&b.frame>hit&&b.frame<up);
 const blow=shots.reduce((p,b)=>!p||Math.abs(b.frame-f)<Math.abs(p.frame-f)?b:p,null);
 const t=blow?f-blow.frame:500,mode=blow?.reply==='block'&&res!=='evade'?'guard':res;
 const coil=win(t,-16,-10,-5,0),snap=win(t,-5,0,2,10),reel=win(t,0,2,5,13);
 const lunge=wave(f,hit-air*.8,hit-air*.12);
 const x=c-d*(1-drive)*(k===3?26:33)-d*stand*(k===2?6:10)+d*land*(twist*1.8-bridge*3);
 const y=104+21*drop-roll*speed*15+recoil*3+3*land-bridge*5-21*stand;
 const pitch=-4-((k===1?72:82)+twist*1.3)*drop+sit*44+stand*34-4*reel*(mode==='yield');
 const bottom=stance(R,h[j],x,y,pitch,-(52+8*(k%2))*drop*(1-stand),.26*roll-.19*bridge,-d);
 bottom.angle+=pitch*.23+10*reel;
 bottom.matContact=land*(1-sit);
 const ax=x-d*(45-35*land+1.7*twist*land+17*sit+freed*31+3*bridge);
 const ay=105+9*load+1.1*twist+10*drop+5*recoil-(mode==='guard'?13:8)*coil+4*snap+pin*4-9*freed;
 const ang=11+load*21+land*(12+3.5*twist+20*snap-35*coil+14*pin)-freed*30-17*sit;
 const top=stance(R,h[i],ax,ay,ang,6+10*lunge+5*land,.13*twist-.25*snap,d);
 top.angle-=9*load;top.grip=.76;
 if(snap>.2||pin>.64)top.expression='fierce';
 if(reel>.23&&mode==='yield'){bottom.expression='hurt';bottom.hurt=reel;}
 const rock=wave(f,hit-air*.47,hit);
 for(let n=0;n<2;n++){
  const step=win(f,go+air*(n?.26:.51),go+air*(n?.4:.7),hit-4,hit+1);
  const foot=[x-d*mix(n?-12:20,(n?20:36)-bridge*4,drop)-d*(n?4:11)*rock,140.5-(n?23:13)*rock*speed-1.7*drop*(1-stand)];
  foot[0]=mix(foot[0],x-d*(n?-11:21),n?stand:sit);
  foot[1]-=(n?5:6)*wave(f,up+n*span*.50,up+span*(n?.96:.50));
  leg(R,h[j],bottom,n,foot,(n?17:-10)*rock-(n?6:28)*drop*(1-sit));
  const tx=mix(n?-17:18,n?-26:-12,land)+freed*(n?7:24);
  leg(R,h[i],top,n,[ax+d*tx,140.4-step*(n?8:5)-land*(n?2:1)],n?12+26*land:3+21*land*(1-freed));
  const grab=[bottom.hip[0]+d*(n?2:-8),bottom.hip[1]+(n?7:4)];
  let palm=R.mix(grab,[x+d*(n?19:4),n?119:135],land);
  if(pin)palm=R.mix(palm,[bottom.head[0]-d*(n?6:12),bottom.head[1]+(n?-10:6)],pin);
  const guard=mode==='guard',strike=[bottom.head[0]-d*(guard?13:6),bottom.head[1]-(guard?15:6)];
  const brace=[top.shoulders[n][0]-d*(guard?17:6),top.shoulders[n][1]-(guard?38:31)];
  if(blow&&blow.hand===n){
    palm=R.mix(palm,brace,coil);
    palm=R.mix(palm,mode==='evade'?[strike[0]+d*9,strike[1]+5]:strike,snap);
  }
  palm=R.mix(palm,[ax+d*(n?19:5),ay+1],freed);
  fist(R,h[i],top,n,palm);
  let shield=[top.shoulders[n][0]-d*5,top.shoulders[n][1]-4];
  shield=R.mix(shield,[bottom.head[0]-d*(n?16:6),bottom.head[1]-(n?15:18)],land);
  if(blow)shield=R.mix(shield,guard?[strike[0]+d*2,strike[1]+4]:[bottom.head[0]-d*(n?24:15),bottom.head[1]+(n?-21:10)],win(t,-13,-4,5,17));
  const post=win(f,up-6,up+.16*span,up+.46*span,out);
  if(n===k%2)shield=R.mix(shield,[x+d*(k===2?24:30),135],post);
  if(r.tap&&!n){
   const tap=[686,699,712].reduce((w,z)=>w+win(f,z-7,z,z+1,z+6),0);
   const tapPose=win(f,573,641,729,788);
   shield=R.mix(shield,[bottom.head[0]+d*13,120+tap*15],tapPose);
   bottom.handGrip=[.96,.4];
  }
  if(r.stop||r.tap)shield=R.mix(shield,[x+d*(n?-3:19),134],freed);
  fist(R,h[j],bottom,n,shield);
 }
 if(r.stop&&f>925)top.handGrip=[.7,.8];
 s.poses[i]=mixPose(R,h[i],a,top,W);s.poses[j]=mixPose(R,h[j],v,bottom,W);
 if(W>.1)s.layers=wrap(i);
 if(W>.55&&land>.6)s.layers=[[i,5],[j,5],[j,26],[i,10],[i,16],[j,32],[i,32]];
}

// Upper-body details stay attached to the same rig as the centre of mass.
function tieUp(R,h,s,r,f,alt=false){
 const [g,a]=s.poses;
 if(r.wall){
  for(const z of r.wall){
   const t=f-z,w=win(t,-22,-6,7,z===414?15:19)*(alt?1-ramp(f,403,410):1);if(w<=0)continue;
   const lock=z!==351&&!alt,high=z===283;
   const reach=win(t,-21,-10,8,16),grip=lock?win(t,-11,-7,6,10):0;
   const strain=win(t,-7,1,6,11);
   const spring=t>9?Math.sin((t-9)*1.07)*Math.exp(-(t-9)*.29)*4.1:0;
   const pull=lock?4.8*strain+spring:0;
   const hard=win(t,-11,-1,2,11);
   const y=high?65:z===182?77:89;
   const palm=[21.5+pull,y+.8*strain];
   const g0=stance(R,h[0],(lock?(z===414?49.6:46):55)-5.2*hard+2.8*strain,103+8*hard-4.5*strain,
      -2-12*hard+15*strain+(lock?0:18),-7+8*strain,.34*strain);
   const defender=mixPose(R,h[0],g,g0,w);
   const ax=defender.hip[0]+(lock?31:37)-5*hard+6*ramp(t,1,11);
   const q=stance(R,h[1],ax,108+9*hard-6*strain,22+30*hard-8*strain,8,.32);
   for(let j=0;j<2;j++){
    leg(R,h[1],q,j,[ax+(j?32:-10),140.4-(j?4*wave(t,-8,0):7*wave(t,-16,-5))],j?32:8);
    fist(R,h[1],q,j,[defender.hip[0]+(j?2:7),defender.hip[1]+(j?4:9)]);
    leg(R,h[0],g0,j,[(lock?44:53)+(j?-13:18),140.4-(j?0:6*wave(t,-3,8))],j?-3:12);
   }
   const other=mixPose(R,h[1],a,q,w);
   const main=mixPose(R,h[0],g,g0,w);
   fist(R,h[0],main,1,[other.shoulders[0][0]-7,other.shoulders[0][1]-3],w);
   fist(R,h[0],main,0,lock?palm:[other.head[0]+8,other.head[1]-12],reach);
   main.handGrip=[lock?grip:0,.55*w];
   if(strain>.45){main.expression='fierce';other.expression='fierce'}
   s.poses=[main,other];s.layers=lock?wrap(1):[[1,5],[0,5],[0,26],[0,32],[1,26],[1,32]];
   s.hold={z,t,reach,grip,strain,pull,x:17+pull,y,lock};
  }

  const t=f-481,w=win(t,-14,-6,3,16);
  if(w>0){
   const duck=win(t,-11,-3,2,10);
   const q=stance(R,h[1],a.hip[0]+4,a.hip[1]+5,24,3,.75);
   for(let j=0;j<2;j++){
    leg(R,h[1],q,j,a.soles[j](4,2.3),0);
    fist(R,h[1],q,j,[q.head[0]-(j?20:10),q.head[1]+8]);
   }
   s.poses[1]=mixPose(R,h[1],a,q,duck);
   const far=s.poses[1].head;
   fist(R,h[0],g,1,[far[0]+7,far[1]-4],win(t,-6,0,1,8));
  }
 }
 if(r.neck){
  const lock=win(f,133,153,197,222);
  if(lock){
   fist(R,h[0],g,1,[a.head[0]-7,a.head[1]+7],lock);
   fist(R,h[1],a,0,[g.shoulders[1][0]+5,g.shoulders[1][1]+7],lock);
   fist(R,h[1],a,1,[g.shoulders[1][0]-2,g.shoulders[1][1]-3],lock);
  }
  const drive=win(f,415,445,546,598),down=win(f,422,451,537,578);
  if(drive){
   const p=stance(R,h[0],g.hip[0]-4,g.hip[1]+7+3*down,33+7*down,9,-.15);
   const q=stance(R,h[1],a.hip[0]+1,a.hip[1]-1+down*2,-4+down*4,0,.16);
   for(let j=0;j<2;j++){
    leg(R,h[0],p,j,[p.hip[0]+(j?-20:22),140.4],j?22:0);
    leg(R,h[1],q,j,[q.hip[0]+(j?12:-17),140.4],j?7:0);
    const tap=[521,533,545].reduce((x,y)=>x+win(f,y-5,y,y+1,y+6),0);
    fist(R,h[0],p,j,j?[q.hip[0],q.hip[1]+6]:[q.hip[0]-7-19*(1-tap)*down,q.hip[1]+8+13*(1-tap)*down]);
    fist(R,h[1],q,j,[p.head[0]+(j?5:0),p.head[1]+(j?6:9)]);
   }
   p.handGrip=[.96,.84];p.expression='hurt';q.expression='fierce';
   s.poses=[mixPose(R,h[0],g,p,drive),mixPose(R,h[1],a,q,drive)];
   s.layers=[[1,5],[0,5],[0,26],[1,26],[1,32],[0,32]];
  }
 }
 if(r.eye){
  const t=f-r.eye,open=win(t,-17,-7,2,9),react=win(t,1,6,15,33);
  if(open>0){
   const extend=win(t,-10,0,1,10);
   a.handGrip=[.08,open];
   fist(R,h[1],a,1,[g.head[0]+17,g.head[1]-1],extend);
   fist(R,h[0],g,1,[g.hip[0]+25,g.hip[1]-5],open);
   fist(R,h[0],g,0,[g.hip[0]+8,g.hip[1]-13],open);
   s.finger={level:open,hand:a.fists[1],eye:[g.head[0]+6,g.head[1]-2],t};
   s.layers=front(1);
  }
  if(react>0){
   g.expression='hurt';g.hurt=react;
   fist(R,h[0],g,0,[g.head[0]+8,g.head[1]],react);
  }
 }
}
function stepRead(R,h,s,r,f){
 const z=r===reels[0]?(f<322?254:388):r===reels[1]?413:-1000;
 const t=f-z;
 if(t< -5||t>17)return;
 const heel=wave(t,0,10),toe=ramp(t,0,10),wait=ramp(t,3,12);
 const x=(z===254?211:z===388?209:232)-toe*12;
 const p=stance(R,h[1],x,103+2*wait+heel*1.85,3+5*wait,3,.085*wait);
 leg(R,h[1],p,0,[x-15-5*toe,140.4-5*heel],heel*13);
 leg(R,h[1],p,1,[x+11+12*toe,140.4],7*toe);
 fist(R,h[1],p,0,[x-15,p.head[1]+11]);
 fist(R,h[1],p,1,[x-23-3*wait,p.head[1]+9-2*heel]);
 s.poses[1]=mixPose(R,h[1],s.poses[1],p,win(t,-5,0,11,17));
}
function sample(R,h,r,f,res,alt){
 let s=r.sampler(R,h,alt?Math.min(414,f-72):f,res);
 const fall=alt?[1,477,518,596,650,57,3]:r.falls?.find(el=>f>=el[1]&&f<el[3]+(el[4]-el[3]));
 if(fall)wrestle(R,h,s,r,f,res,fall);
 if(!alt&&(r.neck||r.wall))tieUp(R,h,s,r,f);
 if(alt&&f<=482)tieUp(R,h,s,r,Math.min(414,f-72),true);
 stepRead(R,h,s,r,f);
 if(r===reels[1]&&f>424&&f<491){
   const brake=win(f,424,432,442,465),p=s.poses[1],g=s.poses[0];
   fist(R,h[1],p,1,[p.head[0]-32,p.head[1]+6],brake);
   fist(R,h[1],p,0,[p.head[0]-9,p.head[1]+11],brake);
   fist(R,h[0],g,1,[g.head[0]+33,g.head[1]+3],win(f,429,447,455,471));
 }
 if(r.neck&&f<134){
   const a=s.poses[1],g=s.poses[0],peek=win(f,12,28,32,42)+win(f,96,115,119,132);
   fist(R,h[0],g,1,[g.head[0]+34,g.head[1]+1],peek);
   fist(R,h[1],a,1,[a.head[0]-30,a.head[1]+5],win(f,52,76,83,93));
 }
 if(r.ko&&f>=r.ko+4&&res==='yield'){
  const t=r.ko+4;
  const pose=r.sampler(R,h,t,res).poses[1];
  s.poses[1]=buildKoCollapsePose(h[1],pose,f,t,t+(r.ko===902?23:30),R,r.ko===902?'KO_04_SIDE_CRUMPLE_SLEEP':'KO_01_BROKEN_SPRING_SUPINE');
 }
 return s;
}
function rawEarth(data,looks,sk,F,res,R){
 const n=Number(sk.id.slice(-2))-1,[index,start]=parts[n],r=reels[index],h=R.restPair(data,looks);
 const alt=n===5&&F>=438,replay=n===7&&F>=653;
 const f=replay?(F<=713?Math.round(397+(F-713)*.56):F<836?Math.round(397+(F-713)*124/123):Math.round(521+(F-836)*.54)):F+start;
 const s=sample(R,h,r,f,res,alt);
 const b=alt?sk.beats.at(-1):r.events.reduce((a,b)=>Math.abs(a.frame-f)<=Math.abs(b.frame-f)?a:b);
 const t=f-b.frame,{actor,dir,kind,power}=b;
 const reply=replay||b.reply==='slip'?'evade':res==='evade'?'evade':b.reply==='block'?'guard':res;
 const ground=kind==='slam',kick=['front','calf','knee'].includes(kind);
 const get=ps=>ground?[ps[1-actor].hip[0]-dir*3,135]:kick?ps[actor].soles[0](4,2.3):kind==='elbow'?ps[actor].elbows[b.hand]:ps[actor].fists[b.hand];
 const tip=get(s.poses);
 const aim=t&&Math.abs(t)<=10?get(sample(R,h,r,b.frame,res,alt).poses):tip;
 const accent=actor?'#ff9843':'#5ae7ff',strong=reply==='yield'&&!t&&r.flash?.includes(f);
 const [g,a]=s.poses;
 const down=r.falls?.reduce((y,[,go,hit,up,out])=>Math.max(y,win(f,go,hit+5,up,out)),0)||0;
 const camera=win(t,-12,0,1,13);

 const detail=r.eye?win(f,r.eye-33,r.eye-5,r.eye+8,r.eye+30):0;
 const middle=(g.hip[0]+a.hip[0])*.35+(g.head[0]+a.head[0])*.15;
 const hit=reply==='yield'&&kind!=='slam';
 const follow=hit?dir*win(t,0,3,3,12)*3:0;
 const edge=s.hold?.reach||0;
 const focus=r.wall&&(f<433||alt)?mix(middle,77,win(f,117,155,522,548)):middle+follow;
 const fire=ground&&actor===1?win(t,-37,-29,-20,-7):0;
 const wide=fire*6-14*edge-(ground?10*win(t,-7,0,2,10):0)
   -(hit?win(t,-7,0,1,10)*(power===4?8:power===3?3:0):0)+win(t,0,2,3,10)*(ground?6:2);

 s.report={center:focus,
  h:Math.round((sk.captionSafe?139:123)-13*down-7*camera-11*detail+wide+(r.turns?10*(wave(f,639,698)+wave(f,1038,1087)):0)-(replay?14:0)),timeline:F};
 s.ga={n,f,alt,replay,hold:s.hold,impact:ground&&actor===1?t:null,cage:r.wall&&f<438,stop:r.stop?ramp(f,r.stop+5,r.stop+24):0};
 s.point=aim;s.trail=[];s.src=F;s.hitVictim=1-actor;s.screenContact=true;s.response=reply;
 s.rush={actor,b:{...b,frame:b.frame-start},t,dir,accent,aim,tip,weight:power===4?1:power===3?.77:.54,reply,kick,ground};
 s.impactFrame=strong?{phase:0,mode:'bw_invert',ink:'#0d1721',accent,rim:'#fff',cx:tip[0],cy:tip[1],dir}:null;
 return s;
}
// The mesh and the fingertips are drawn on opposite sides of the same moving node.
function wire(c,a,b,col,w){
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
export function earthFence(c,ga){
 if(!ga.cage&&!ga.alt)return;
 const H=ga.hold;
 c.save();c.beginPath();c.rect(0,28,31,115);c.clip();
 c.fillStyle='#07112491';c.fillRect(0,28,30,111);
 c.lineCap='round';
 const point=(i,j)=>{
  const x=17+i*6,y=77+j*6;
  const flex=H?Math.exp(-(((y-H.y)/19)**2+((x-17)/11)**2)):0;
  return [x+flex*(H?.pull||0),y+flex*(H?.strain||0)*.8];
 };
 for(let dir of [-1,1])for(let i=-2;i<=2;i++)for(let j=-9;j<11;j++){
   if((i+j)%2)continue;
   const a=point(i,j),b=point(i+dir,j+1);
   wire(c,a,b,'#101626',1.92);wire(c,a,b,dir===1?'#93a6bf':'#5b7189',.84);
   wire(c,a,[a[0]+.5,a[1]+.7],'#b9c9d8',.88);
 }
 c.fillStyle='#0c101e';c.fillRect(0,28,8,112);
 c.fillStyle='#334151';c.fillRect(4,28,3,112);c.fillStyle='#8596ad';c.fillRect(7,28,1,112);
 for(const y of [32,131]){c.fillStyle='#070c17';c.fillRect(0,y,9,6);c.fillStyle='#334050';c.fillRect(1,y+1,6,1)}
 c.restore();
}
function drawGrip(c,H,p){
 if(!H.lock||H.reach<.28)return;
 const [hx,hy]=p.fists[0],grip=H.grip,x=H.x,y=H.y+.8*H.strain;
 const skin=(a,b,col='#e09259',w=1.65)=>{
   wire(c,a,b,'#381e20',w+1.16);wire(c,a,b,col,w);
 };
 c.save();c.lineCap='round';c.lineJoin='round';
 const open=ramp(H.reach,.28,.87);
 const px=mix(hx-3,x+1.4,grip),py=mix(hy,y,grip);
 // Leather back, fingerless hem and four separately curled fingertips.
 c.fillStyle='#101626';c.beginPath();c.ellipse(hx,hy,6.3,5.7,-.32,0,Math.PI*2);c.fill();
 wire(c,[hx+1,hy-4],[hx+4,hy-1],'#58647b',1.65);
 for(let k=0;k<4;k++){
   const dy=(k-1.5)*2.27,root=[hx-2,hy+dy],knuckle=[px-open*(2.5+1.2*grip),py+dy*(1.6-grip*.66)];
   const tip=[knuckle[0]-open*(2.7-k*.24)+grip*6,knuckle[1]+grip*1.4];
   skin(root,knuckle,'#ffa970',1.7);skin(knuckle,tip,'#d37747',1.38);
   wire(c,[knuckle[0]-.1,knuckle[1]-.41],[knuckle[0]+1,knuckle[1]-.48],'#ffd098',.7);
 }
 if(grip>.03){
   c.globalAlpha=grip;
   for(let i of [-1,1]){
    const a=[x-4,y+4*i],b=[x+.35,y-i*.35];
    wire(c,a,b,'#111928',1.9);wire(c,a,b,'#adc3d3',.8)
   }
   c.globalAlpha=1;
 }
 skin([hx+1,hy-3.5],[px-.55*open,py-4.5+grip*2.4],'#f0a260',2.06);
 c.restore();
}
// A brief simultaneous close shot comes from the actual cage pixels, never a replay.
export function earthMacro(c,stage,out,ga,mirror){
 const H=ga.hold;if(!H.lock||H.z===283)return;
 const u=win(H.t,-18,-13,10,15);if(u<=.01)return;
 const W=out.width,S=W/320;
 c.save();c.scale(S,S);if(mirror){c.translate(320,0);c.scale(-1,1)}
 c.beginPath();c.moveTo(328-84*u,10);c.lineTo(320,10);c.lineTo(320,97);c.lineTo(328-98*u,97);c.closePath();c.clip();
 c.imageSmoothingEnabled=false;
 c.drawImage(stage,12,(H.y-17)*2,72,70,226,10,94,87);
 wire(c,[328-84*u,10],[328-98*u,97],'#0c1326',5);
 wire(c,[328-84*u,10],[328-98*u,97],'#f4bd65',2);
 c.restore()
}
export function earthFX(c,s){
 const {ga,rush}=s,t=ga.impact;
 if(t===null||t<0||t>14||s.response!=='yield'||s.impactFrame)return;
 const x=s.poses[0].hip[0]-12;
 c.save();
 c.globalAlpha=(1-t/15)**2*.83;
 for(const d of [-1,1])for(let k=0;k<8;k++){
   const u=1-Math.exp(-(t+.8)/(3.6+k*.27)),drift=d*(20+u*(k*6+14)),y=139-((k*7)%11)*Math.sin(u*Math.PI);
   wire(c,[x+drift,y],[x+drift+d*(2+(k%3)*3)*(1-u),y-1],'#f7fbff',1+(k%3)*.32);
 }
 c.restore();
}

export function earthDetail(c,scene){
 const {finger:u,ga}=scene;
 if(ga.hold)drawGrip(c,ga.hold,scene.poses[0]);
 if(u){
  c.save();c.lineCap='round';
  const [x,y]=u.hand;
  for(let k=0;k<4;k++){
   const reach=(k===0?11:10-1.4*k)*u.level;
   const yy=y+(k-1.5)*1.6;
   c.beginPath();c.moveTo(x-2,yy);c.lineTo(x-reach,yy+(k-1)*1.4*u.level);
   c.strokeStyle='#512d2b';c.lineWidth=2;c.stroke();
   c.strokeStyle=k<2?'#ffd3a4':'#dc8b6b';c.lineWidth=1;c.stroke();
  }
  c.restore();
 }
 if(ga.stop){
  // Foreground referee's black sleeve and open stoppage glove enter at the break.
  const [g,a]=scene.poses,w=ga.stop;
  const x=mix(329,(g.head[0]+a.head[0])*.5+22,w),y=73+34*w;
  c.save();c.translate(x,y);c.scale(.71,.71);c.rotate(-.26);
  const fill=(col,...points)=>{c.fillStyle=col;c.beginPath();points.forEach(([u,v],k)=>k?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fill()};
  fill('#060b12',[80,2],[112,-22],[139,-28],[156,-22],[196,-32],[252,-15],[250,168],[158,154],[137,97],[114,36],[90,24]);
  fill('#1c2635',[102,-6],[132,-25],[157,-18],[201,-28],[235,-12],[188,-8],[143,-8],[124,16]);
  fill('#212933',[116,13],[132,7],[154,35],[180,39],[165,43],[130,28]);
  fill('#10151c',[126,-19],[123,-34],[135,-54],[134,-76],[122,-92],[111,-93],[109,-106],[100,-110],[105,-126],[102,-141],[118,-161],[144,-161],[164,-138],[160,-114],[154,-93],[161,-70],[194,-31],[163,-17]);
  c.fillStyle='#080d14';c.beginPath();c.moveTo(9,-7);c.lineTo(59,-12);c.lineTo(96,0);c.lineTo(161,-30);c.lineTo(218,-23);c.lineTo(230,32);c.lineTo(80,21);c.lineTo(10,7);c.fill();
  c.fillStyle='#ad7159';c.beginPath();c.moveTo(8,-6);c.lineTo(58,-11);c.lineTo(65,13);c.lineTo(8,6);c.fill();c.fillStyle='#e1a882';c.fillRect(12,-6,44,6);c.fillStyle='#283546';c.fillRect(62,-7,5,20);
  c.fillStyle='#101521';c.fillRect(-7,-10,14,16);
  for(let i=0;i<4;i++){c.fillRect(-19+i%2*3,-9+i*4,14,3);c.fillStyle='#243142';c.fillRect(-16,-9+i*4,10,1);c.fillStyle='#101521';}
  c.fillRect(-5,-15,4,9);c.restore();
 }
}

// Fit stretches of planted toes in world coordinates. When the centre travels
// past its support polygon the trailing foot has to leave the ground, swing and
// land before it can carry weight again. Re-solve the ankle from the new sole.
function support(R,h,arr,i,j){
 const pos=arr.map(s=>s.poses[i]);
 const balls=pos.map(p=>p.soles[j](4,2.3));
 const step=(a,b)=>{
  if(b-a<3)return;
  const dx=balls[b][0]-balls[a][0];
  const dist=Math.abs(dx);
  if(dist<4.5)return;
  const steps=Math.ceil(dist/26);
  const footFirst=(dx*pos[a].d>0)===(j===0);
  for(let k=a;k<=b;k++){
   const u=(k-a)/(b-a),q=Math.min(steps-1e-6,u*steps);
   const x=Math.floor(q),phase=ramp(q-x,footFirst?0:.4,footFirst?.6:1);
   const sweep=Math.sin(phase*Math.PI),p=pos[k],base=balls[k];
   const stride=balls[a][0]+dx*(x+phase)/steps;
   const travel=Math.min(8.6,2+dist/steps*.33);
   const pitch=Math.atan2(p.soles[j](6,0)[1]-p.feet[j][1],p.d*(p.soles[j](6,0)[0]-p.feet[j][0]))/R.rad;
   leg(R,h,p,j,[stride,base[1]-sweep*travel],pitch+11*sweep);
  }
 };
 let start=-1,sign=0;
 for(let f=0;f<=pos.length;f++){
  const p=pos[f];
  if(!p||p.matContact>.35||balls[f][1]<138||p.expression==='unconscious'){
   if(start!==-1)step(start,f-1);
   start=-1;sign=0;continue;
  }
  if(start===-1){start=f;continue;}
  const move=balls[f][0]-balls[f-1][0],dir=Math.sign(move);
  if(Math.abs(move)>.45&&sign&&dir!==sign||f-start>=14){
   step(start,f-1);start=f-1;
  }
  if(Math.abs(move)>.45)sign=dir;
 }
}
// A target crossing its own shoulder can turn an otherwise valid IK solution by
// nearly half a circle. Ease those branch changes using the two real segments,
// pinning the actual contact frames. No shortening of the drawn forearm.
function follow(R,h,track,i,j){
 const pp=track.map(s=>s.poses[i]);
 const length=(a,b)=>R.dist(h[a][j],h[b][j]);
 const len=[length('shoulders','elbows'),length('elbows','hands')];
 const phase=pp.map(p=>[p.shoulders[j],p.elbows[j],p.hands[j]].slice(1).map((pt,k)=>{
  const start=(k?p.elbows:p.shoulders)[j];
  return Math.atan2(pt[1]-start[1],pt[0]-start[0])/R.rad;
 }));
 const pins=track.map(s=>Math.abs(s.rush.t)<1||s.finger?.level>.95||i===0&&j===0&&s.ga.hold?.reach>.75);
 const mask=new Array(pp.length).fill(0);
 for(let f=1;f<pp.length;f++){
  const a=pp[f-1],p=pp[f];
  if(a.d!==p.d||p.expression==='unconscious')continue;
  const fast=R.dist(a.hands[j],p.hands[j])>13||R.dist(a.elbows[j],p.elbows[j])>14;
  if(!fast)continue;
  if(track[f].rush.reply!=='evade'&&track[f].rush.t>=-2&&track[f].rush.t<=1&&track[f].rush.actor===i&&track[f].rush.b.hand===j)continue;
  for(let k=Math.max(1,f-4);k<=Math.min(pp.length-2,f+3);k++)mask[k]=1;
 }
 for(let l=0;l<5;l++){
  const old=phase.map(q=>q.slice());
  for(let f=1;f<pp.length-1;f++)if(mask[f]&&!pins[f]){
   for(let k=0;k<2;k++){
    const a=old[f][k];
    phase[f][k]=a+.27*(R.wrap180(old[f-1][k]-a)+R.wrap180(old[f+1][k]-a));
   }
  }
 }
 for(let f=0;f<pp.length;f++)if(mask[f]&&!pins[f]){
  const p=pp[f];
  p.elbows[j]=op(...p.shoulders[j],phase[f][0],len[0],1);
  p.hands[j]=op(...p.elbows[j],phase[f][1],len[1],1);
  R.syncAllWrists(p,h);
 }
}
const banks=new Map();
export function playEarth(data,looks,sk,F,res,R){
 const key=[sk.id,res,...looks.flatMap(x=>[x.face,x.height,x.weight,x.muscle,x.base]),!!sk.captionSafe].join(':');
 let frames=banks.get(key);
 if(!frames){
  const h=R.restPair(data,looks);
  frames=Array.from({length:sk.count},(_,k)=>rawEarth(data,looks,sk,k,res,R));
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   support(R,h[i],frames,i,j);
   follow(R,h[i],frames,i,j);
  }
  // Aspinall posts the rear foot as the near knee clears Gane's shorts.
  if(sk.id===name(1))for(let f=372;f<=389;f++){
   const p=frames[f].poses[1],w=win(f,372,376,386,389);
   const anchor=R.mix(p.soles[1](4,2.3),[78,140],w);
   leg(R,h[1],p,1,anchor,7*w);
  }
  banks.set(key,frames);
  if(banks.size>4)banks.delete(banks.keys().next().value);
 }
 const s=frames[Math.max(0,Math.min(sk.count-1,Math.round(F)))];
 return {...s,poses:s.poses.map(p=>({...p}))};
}


