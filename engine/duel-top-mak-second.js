// 두 번째 발. Bespoke two-body exposure sheets at 60 Hz. Red is always Topuria.
// A mark holds its floor position across the hit. Later keys are weight transfers,
// not root teleports. Format [frame, red pelvis, white pelvis, action?, attention?].
// b suffix catches the blow, x is an authored miss; neither is a clean impact.
import {ringMotion} from './duel-jon-nga-cuts.js?v=20261219_224021_gemini';
const {build,raw,stance,mixPose,leg,fist,win,ramp,wave,mix,wrap,support,follow}=ringMotion;
const tag={j:'straight',r:'straight',o:'hook',h:'hook',u:'upper',a:'upper',v:'body',b:'body',e:'elbow',k:'front',l:'calf',n:'knee',z:'front',d:'slam',p:'pound',q:'pound'};
const sheets=[
['두 번째 발','교차 난타','토푸리아가 잽 아래로 사라진다. 마카체프가 한 번 빠진 자리까지 따라붙는 두 번째 발을 보세요.',[
 [0,64,218],[9,98,200],[16,115,174,'1j2b','마카체프의 앞손'],[19,115,174],[29,127,201],[39,143,196,'0b3','가드 아래 몸통'],[42,143,196],
 [55,170,221,'0h3b','짧게 막은 훅'],[58,170,221],[70,148,212,'1k3','앞발에 끊긴 압박'],[73,148,212],
 [84,98,222],[95,110,194],[102,125,172,'1r3x','잽 아래로 낮아진 토푸리아'],[108,159,158],[116,202,134],
 [124,219,144],[134,187,135,'0v4','반대편에서 몸통'],[137,187,135],[149,167,119,'0a3','아래에서 솟는 뒷손'],[152,167,119],
 [169,140,83,'0l3','거두던 다리를 붙든다'],[172,140,83],[184,164,111,'1o3','빠져나가며 왼손'],[187,164,111],
 [202,223,98],[219,235,125],[229,208,151,'1l3','앞발을 멈춘다'],[232,208,151],[248,228,127],[259,200,141,'0j2','다시 파고든다'],[261,200,141],
 [275,157,106,'0b3','낮은 가슴'],[278,157,106],[291,123,74,'0h4','두 번째 발과 훅'],[294,123,74],
 [309,136,47],[326,106,59,'0r3x','이번에는 마카체프가 비킨다'],[332,80,82],[340,51,136],[351,74,152],
 [362,93,147,'1r4','돌아선 왼손'],[365,93,147],[382,61,111,'1h3b','꼬리를 막고'],[385,61,111],
 [404,88,187],[416,135,188,'0u3','한 박자 빠른 어퍼'],[419,135,188],[431,146,193,'1e3b','어깨로 받은 팔꿈치'],[434,146,193],
 [447,171,222,'0b3','몸을 접는다'],[450,171,222],[464,202,252,'0h4','끝에서 짧은 왼손'],[467,202,252],
 [479,193,280],[491,147,249],[504,103,227]],
 {flash:[134,362,464],pass:[[108,0],[332,1]],turns:[[114,341],[117,338]],probe:[[7,1],[213,1]],steps:[24,91,118,245,319,347,408],load:[31,98,247,405,438]}],
['한 뼘','거리 싸움','왼발을 꺼내려는 순간 토푸리아가 거리를 지운다. 같은 무릎을 두 번 더 보여 준 뒤에야 킥이 닿는다.',[
 [0,82,246],[16,102,214],[31,128,210],[47,138,231],[65,149,215],[73,161,217,'0j2b','발이 내려오기 전 앞손'],[76,161,217],
 [92,190,244,'0b3','걸음이 닿는 곳까지'],[95,190,244],[108,184,234,'1j2','거리부터 되찾는다'],[111,184,234],
 [131,126,243],[148,137,222],[166,102,201],[185,113,172,'1l3','지지할 발을 늦춘다'],[188,113,172],[205,74,167],
 [220,82,202],[239,128,186,'0r3x','어깨가 먼저 비운 자리'],[242,130,193],[256,145,199,'1o3','짧게 받아친다'],[259,145,199],
 [278,102,216],[296,122,207],[317,103,198],[331,101,160,'1k4','기다린 왼발이 복부에'],[334,101,160],[347,49,153],
 [369,72,193],[385,116,176,'0j2b','회수하는 발을 쫓는다'],[388,116,176],[399,144,193,'0v3','길을 자른다'],[402,144,193],
 [416,169,221,'0o3b','머리에서 막힌다'],[419,169,221],[436,140,247],[456,104,233]],
 {probe:[[17,1],[113,0],[208,0],[286,1]],lift:[[42,1],[150,1],[306,1]],pull:[239],feints:[[31,0],[222,0],[290,0]],steps:[64,131,164,226,350,376],load:[61,82,231,375]}],
['남은 왼손','복싱','같은 몸통을 두 번 두드린다. 처음에는 어퍼컷에 물러나고, 다시 들어갈 때는 내린 팔 위로 왼손을 감는다.',[
 [0,52,220],[20,109,203],[31,137,188,'1o3b','손목 바깥으로 날아든 훅'],[34,137,188],[50,160,209,'0v3','첫 몸통'],[53,160,209],
 [67,187,230,'1n3b','안쪽 무릎을 누른다'],[70,187,230],[91,151,217],[106,139,191,'1a4','기다렸던 어퍼컷'],[109,139,191],[121,88,188],
 [141,106,164,'1l3','물러나는 앞발까지'],[144,106,164],[166,71,218],[185,86,200],[201,113,191],[221,108,205],
 [239,147,200,'0b3','이번에도 아래로'],[242,147,200],[255,175,223,'0u3b','손 안에서 멈춘 어퍼'],[258,175,223],
 [277,132,188,'1o3x','허리를 접어 피한다'],[280,132,192],[293,154,206,'0r3','곧장 반대 직선'],[296,154,206],
 [316,186,242],[330,156,256],[347,182,231,'1a3b','기다리던 어퍼를 이번에는 막는다'],[350,182,231],[366,191,242,'0b3','팔꿈치를 내리게 한다'],[369,191,242],
 [382,197,246,'0h4','남은 왼손'],[385,197,246],[403,207,268],[430,199,262],[453,182,254],[480,156,242]],
 {flash:[106,382],feints:[[81,1],[178,1],[207,0],[329,0]],load:[40,227,284,336,357],sit:[[1,382,426,482,260]],steps:[14,120,236,346,447],noise:[[401,'canvas']]}],

['철망의 반동','압박과 레슬링','몸통을 맞은 마카체프가 떨어지지 않는다. 철망을 등진 토푸리아가 한 발을 되찾을 때까지 밀어붙인다.',[
 [0,91,248],[16,126,213],[28,152,210,'1j2b','닫힌 앞손'],[31,152,210],[46,173,222,'0b3','첫 몸통'],[49,173,222],
 [64,159,211,'1h3','돌려 세우는 짧은 오른손'],[67,159,211],[81,108,194],[96,93,146,'1r3b','팔에서 끊긴다'],[99,93,146],
 [119,69,128],[136,33,79],[146,31,78],[163,36,83],[191,59,107],[215,77,125],[233,85,135],[251,84,140],
 [273,88,132],[293,69,111],[303,59,78,'1d4','발이 먼저 뜨고 등이 닿는다'],[319,60,80],
 [342,62,87,'1p3b','첫 손을 받는다'],[370,66,87,'1q3','두 번째는 안으로'],[393,71,95],[413,75,105],[450,89,148],
 [466,100,150,'0u3','일어서자마자 반격'],[469,100,150],[485,126,181,'0r4','철망에서 벗어나는 길'],[488,126,181],[516,108,241]],
 {ties:[[102,242,1,'mesh']],falls:[[1,248,303,385,451,62,1,[139,87,20,5,11,-1,'trip']]],
 flash:[303,485],steps:[17,77,105,192,446],marks:[[141,'등이 철망에 닿는다'],[219,'어깨를 옆으로 끌어낸다'],[283,'안다리'],[408,'손으로 짚고 무릎을 세운다']],
 noise:[[111,'drive'],[140,'mesh-latch'],[173,'body-roll'],[194,'mesh-release'],[408,'palm']]}],
['안쪽 팔','클린치','어깨를 맞대고 한 번씩 안쪽을 빼앗는다. 손을 놓는 순간 나온 무릎을 견디고, 돌면서 짧게 친다.',[
 [0,68,236],[13,98,194],[29,126,184,'0j2b','들어가며 잽'],[32,126,184],[45,153,205,'0o3','머리 옆으로 감는다'],[48,153,205],
 [66,176,237],[79,161,214,'1b3','한 발 덜 빠지고 친다'],[82,161,214],[98,144,201,'0h3b','두 번째 팔을 잡는다'],[101,144,201],
 [115,151,199],[145,179,225],[163,191,236],[186,176,221],[210,135,184],[229,128,175],[249,149,195],[268,162,211],[279,147,200],
 [289,137,180,'1n4','몸통에 접히는 무릎'],[292,137,180],[309,88,168],[322,99,147,'1r3x','빠지는 머리를 놓친다'],[328,130,127],[337,187,105],
 [353,181,132,'0u4','건너편에서 솟는다'],[356,181,132],[371,160,110,'0h3b','가드를 돌린다'],[374,160,110],
 [394,147,56],[413,130,74,'1r3','다시 중앙을 잡는다'],[416,130,74],[437,185,63],[468,237,92]],
 {ties:[[104,273,0,'turn']],pass:[[328,0]],turns:[[335,9000],[338,9000]],flash:[353],load:[15,87],steps:[70,196,241,315,336,430],
 noise:[[122,'palm'],[147,'drive'],[179,'body-roll'],[219,'palm'],[257,'drive']],marks:[[136,'먼 팔을 등 뒤로'],[192,'안쪽으로 손이 돌아온다'],[248,'팔을 풀고 공간을 만든다']]}],
['같은 무릎','킥과 카운터','앞선 두 번은 다리와 몸통이었다. 토푸리아가 체크 훅에 한 발 밀리자 같은 출발에서 궤적이 높아진다.',[
 [0,84,233],[17,113,188],[29,117,174,'1l3','낮게 시작한다'],[32,117,174],[50,73,193],[68,101,178],
 [83,125,181,'0j2','앞손을 맞혀 가로막는다'],[86,125,181],[103,155,207,'0o3b','회전하는 팔에 걸린다'],[106,155,207],[124,138,249],
 [147,163,223,'1k3','같은 무릎에서 몸통'],[150,163,223],[164,99,217],[179,123,208],
 [192,155,209,'0u3','바짝 붙어 아래에서'],[195,155,209],[212,188,239,'0v3','복부 아래'],[215,188,239],
 [233,207,250,'1n3b','다시 들린 무릎을 누른다'],[236,207,250],[254,174,224,'1o4','짧은 훅으로 되받는다'],[257,174,224],
 [271,116,221],[295,103,242],[310,132,221],[331,146,203,'1j2b','올라간 양손'],[334,146,203],[345,146,221],
 [360,147,190,'1z4','앞과 같은 출발, 다른 높이'],[364,147,190],[380,87,194],[398,75,163],[435,77,147],
 [460,95,180],[480,110,213]],
 {flash:[360],feints:[[53,1],[128,0],[280,0]],high:[360],probe:[[9,1],[176,1],[298,1]],downs:[[360,405,478,0]],steps:[69,166,192,267,341,446],noise:[[381,'canvas'],[413,'palm']]}],

['잡히지 않은 발','스프롤','마카체프가 한순간에 거리를 지운다. 토푸리아는 매트를 긁으며 밀리다 끝내 버틴다. 잡힌 발을 빼고 돌아서며 반격한다.',[
 [0,68,227],[19,115,211],[33,133,191,'1j2','먼저 닿은 오른손'],[36,133,191],[51,91,158,'1l3','한 발 늦어진 후퇴'],[54,91,158],
 [70,69,148],[87,101,152,'0o3b','옆을 막는 팔'],[89,101,152],[103,116,171,'1r3b','머리 위에 남긴 손'],[106,116,171],
 [124,136,235],[131,136,241],[139,136,186],[141,136,186],[150,84,144],[164,61,119],[184,64,126],[200,76,133],[217,69,125],[242,92,149],[263,112,162],[278,128,183],
 [297,108,185],[314,109,156,'1j3x','빼내는 머리'],[320,139,136],[330,194,120],[344,201,149,'0a4','다시 서자마자'],[347,201,149],
 [365,164,110,'0b3','빈 곳까지 따라간다'],[368,164,110],[383,148,88,'1k3','다시 거리를 돌린다'],[386,148,88],
 [406,213,112],[424,231,161],[441,218,172,'1n3b','이번엔 무릎'],[444,218,172],[461,237,186,'0h4','돌면서 감는다'],[464,237,186],[483,216,132],[504,229,72]],
 {denial:[110,284],pass:[[320,0]],turns:[[327,9000],[331,9000]],flash:[344,461],probe:[[12,0],[416,1]],steps:[39,59,85,123,239,280,329,398,438],
 noise:[[132,'level-launch'],[139,'level-stop'],[142,'mat-scrape'],[160,'palm'],[203,'palm'],[257,'shoe']],marks:[[130,'한 뼘 더 낮게'],[135,'뒷발이 터진다'],[139,'허리에서 멈춘 어깨'],[148,'발밑을 긁으며 밀린다'],[162,'끝내 버틴다'],[203,'손목을 다시 잡는다'],[237,'누르고 뺀다'],[269,'머리가 빠져나온다']]}],
['뒤집힌 허리싸움','클린치 역전','킥이 돌아가는 순간에 몸이 닿는다. 이번에는 토푸리아가 안쪽에서 허리를 되잡는다. 마카체프의 무릎이 들어올 자리가 생길 때까지.',[
 [0,41,208],[15,84,185],[35,136,195,'1k3','입구에 걸린 앞발'],[38,136,195],[57,93,220],[78,128,218],
 [99,166,218,'0v3','손이 내려간다'],[102,166,218],[115,184,235,'0a3b','이어서 짧은 오른손'],[118,184,235],
 [140,153,236],[156,148,206,'1l3','상대 앞발을 잘라 놓는다'],[159,148,206],[179,157,203],[191,144,190],[216,125,172],[236,132,178],[258,170,214],
 [280,158,214],[301,176,222],[313,205,231],[323,229,241,'0d4','허리에서 크게 뒤집는다'],[340,217,241],
 [359,211,231,'0q3','짧게 한 손'],[384,211,231,'0p3b','막은 팔을 안으로'],[412,212,232],[446,185,243],[465,176,238],
 [481,169,222,'1r4','일어나면서 긴 왼손'],[484,169,222],[499,119,215],[528,78,233]],
 {ties:[[166,277,1,'catch']],falls:[[0,278,323,393,456,233,2,[159,213,18,17,13,1,'second']]],flash:[323,481],feints:[[62,1],[134,1]],
 marks:[[194,'킥과 회수 사이'],[226,'손을 빼내는 토푸리아'],[261,'발을 들여놓는다'],[308,'엉덩이가 돌아선다'],[414,'다리를 넣고 다시 벌린다']],
 steps:[17,87,167,203,251,431,462],noise:[[184,'palm'],[227,'body-roll'],[254,'drive'],[410,'palm']]}],
['세 번째 탈출','그라운드','토푸리아가 두 번 몸을 돌려 무릎을 끼운다. 세 번째에 팔이 고립된다. 마지막까지 남은 손에 주목하세요.',[
 [0,78,240],[15,113,195],[27,137,191,'0b3','깊이 들어온 오른손'],[30,137,191],[44,165,211,'0u3b','앞손을 묶은 어퍼'],[47,165,211],
 [65,132,193,'1r3','얼굴을 들게 한다'],[68,132,193],[82,91,182],[96,113,166,'1j3b','팔이 위에 남는다'],[99,113,166],
 [111,129,181],[132,117,166],[149,106,145],[166,84,102,'1d4','허리가 접혀 매트에 닿는다'],[182,84,105],
 [202,88,110,'1q3b','첫 손은 막는다'],[218,86,109],[242,88,110],[268,92,115],[297,90,110],[321,84,105],[348,84,105],[380,84,105],
 [403,84,105],[430,84,105],[463,84,105],[499,84,122],[540,84,141]],
 {falls:[[1,109,166,572,643,86,3,[223,129,21,10,14,1,'drive']]],ride:true,flash:[166],steps:[17,79,108],probe:[[7,1]],
 noise:[[244,'body-roll'],[312,'canvas'],[349,'palm'],[394,'drive'],[450,'palm'],[462,'palm'],[474,'palm'],[509,'shoe']],
 marks:[[135,'두 손이 다리를 향한다'],[143,'무릎 뒤를 감싼다'],[153,'발이 뜬다'],[228,'한 번은 옆으로'],[273,'어깨를 눌러 붙인다'],[314,'무릎을 다시 넣는다'],[361,'반대편으로 따라간다'],[401,'팔이 갇힌다'],[450,'탭'],[478,'잡았던 손을 풀어 준다']]}],
['마지막 종','마지막 공방','남은 한 번을 두고 두 번이나 자리를 바꾼다. 숨 돌릴 틈 없이 몰아붙이다 종이 울리면, 마지막에 뻗는 건 빈 장갑이다.',[
 [0,60,250],[10,106,221],[23,138,195,'1l3','정면을 막는 발'],[26,138,195],[43,108,169,'1j2b','앞손에 밀린다'],[46,108,169],
 [59,131,179,'0a3','안에서 위로'],[62,131,179],[76,150,202,'0h3b','막힌 훅'],[79,150,202],[91,157,209,'0b3','다시 몸통'],[94,157,209],
 [114,194,251],[130,201,272],[144,185,233,'0o3x','마카체프가 먼저 읽는다'],[150,210,208],[159,234,156],[173,200,149,'1b3','지나치면서 몸통'],[176,200,149],
 [190,216,173,'1n4','따라드는 무릎'],[193,216,173],[205,254,165],[219,236,178,'0j2b','등에서 한 발'],[222,236,178],
 [233,207,156,'0o4','뒷손으로 빈 자리'],[236,207,156],[252,167,108,'0l3','뒤로 물러나는 발'],[255,167,108],[274,155,71],[290,189,129,'1k3','긴 앞발'],[293,189,129],
 [305,233,121],[321,212,143],[337,179,132,'1r3x','토푸리아가 낮게 사라진다'],[343,149,153],[353,99,173],[365,111,161,'0v4','돌아서며 낮게'],[368,111,161],
 [381,135,184,'0u3','두 번째 바로 위'],[384,135,184],[400,172,224,'0r3b','주먹 사이로 끼워 넣은 팔'],[403,172,224],
 [418,159,207,'1o4','마지막으로 휘는 왼손'],[421,159,207],[435,103,207],[450,86,227],[466,104,207],[484,121,194],[504,131,185],[524,131,185],[548,120,202],[576,105,220]],
 {pass:[[150,1],[343,0]],turns:[[161,350],[157,354]],flash:[190,233,365,418],load:[50,133,224,320],steps:[11,35,116,164,205,261,312,358,427,481],salute:true,
 noise:[[435,'desk-bell'],[514,'palm']],marks:[[435,'마지막 종'],[514,'서로의 장갑이 닿는다']]}],

];

// Same base as the approved rush. Choreography on top of the world-space track.
function setRhythm(r){
 r.body=(i,f,res,v)=>{
   const beat=r.events.find(x=>Math.abs(f-x.frame)<11);
   const inPocket=beat?win(f-beat.frame,-11,-4,3,10):0;
   const drift=1-inPocket;
   // White reads from a high, quiet stance. Red closes behind the shoulder,
   // changes level only on his last step and coils on the way back out.
   if(i){
     v.lean-=drift*(8+1.6*Math.cos(.094*f));
     v.rise-=drift*(1.6+1.1*Math.sin(.116*f));
     v.yaw-=.12*drift;
   }else{
     v.lean+=drift*(9+2.6*Math.sin(.18*f));
     v.rise+=drift*(2.6+1.2*Math.cos(.196*f));
     for(const t of r.load||[]){
       const dip=win(f,t-5,t,t+2,t+9);
       v.rise+=5.4*dip;v.lean+=8*dip;v.head-=8*dip;v.yaw-=.28*dip;
     }
   }
   for(const [t,j] of r.lift||[]){
     const w=win(f,t-11,t-2,t+1,t+11);
     v.lean-=w*(i===j?11:4);v.rise+=w*(i===j?-2:3);
   }
   for(const action of r.events){
     if(action.actor!==i||Math.abs(f-action.frame)>=10||action.reply==='slip'||
        !['straight','upper','hook','body'].includes(action.kind))continue;
     const draw=win(f-action.frame,-10,-6,-4,-1)*(action.power===2?.65:1);
     v.lean-=(action.hand===1?14:5)*draw;
     v.yaw-=(action.hand===1?.21:-.14)*draw;
   }
   if(beat&&beat.actor===i&&beat.kind==='front'){
     v.x+=beat.dir*6*win(f-beat.frame,-7,-1,1,9);
   }
   if(beat&&beat.reply==='slip'&&beat.kind==='hook'&&!r.pass&&i!==beat.actor){
     const dip=win(f-beat.frame,-10,-3,2,12);
     v.lean+=29*dip;v.rise+=6*dip;v.head-=8*dip;
     v.x-=4*dip;
   }
   for(const t of r.pull||[]){
     if(beat&&beat.frame===t&&beat.actor!==i){
       const w=win(f,t-9,t-2,t+3,t+10);
       v.lean-=w*(i?45:36);v.rise-=w*(i?11:14);v.x+=(i?9:-9)*w;
     }
   }
   // The two shorter rigs start about a head lower than Jones. Do not
   // add two full duck poses (the rush evasion and the passing lane).
   const cross=(r.pass||[]).find(([t])=>f>=t-15&&f<t+18);
   if(cross){
     const [t,j]=cross,w=win(f,t-15,t-6,t+1,t+15);
     if(i===j){
       v.rise=mix(v.rise,5.4,w);
       v.lean=mix(v.lean,44-12*ramp(f,t,t+6),w);
       v.head=mix(v.head,-11,w);
     }else v.rise=mix(v.rise,.1,w);
   }
   for(const t of r.high||[])if(i===1){
     const w=win(f,t-7,t-1,t+2,t+12);
     v.lean=mix(v.lean,-30,w);v.rise=mix(v.rise,-5.2,w);
     v.yaw+=w*.48; v.x-=w*4;
   }
   v.rise=8.8*Math.tanh((v.rise-2.5)/9.4);
   return v;
 };
 r.perform=(R,h,s,f,res)=>{
   const b=r.events.reduce((a,b)=>Math.abs(a.frame-f)<=Math.abs(b.frame-f)?a:b);

   for(const [i,p] of s.poses.entries()){
     const clear=(1-win(f-b.frame,-15,-8,5,13))*(1-(r.pass||[]).reduce((a,[t])=>a+win(f,t-15,t-7,t+11,t+21),0));
     const floor=(r.falls||[]).some(z=>f>=z[1]&&f<z[4]);
     const down=res==='yield'&&(
         (r.downs||[]).some(([t,,end,who])=>who===i&&f>t+4&&f<end)||
         (r.sit||[]).some(([who,t,,end])=>who===i&&f>t+4&&f<end));
     if(!floor&&!down)standHands(R,h[i],p,i,f,b,clear,res);
   }
   for(const [t,i] of r.probe||[]){
     const w=win(f,t-8,t-1,t+1,t+9),p=s.poses[i],q=s.poses[1-i];
     reach(R,h[i],p,1,[p.head[0]+p.d*36,p.head[1]+5],w);
     reach(R,h[1-i],q,0,[q.head[0]+q.d*14,q.head[1]+2],w*.72);
   }
   for(const [t,i] of r.lift||[]){
     const w=win(f,t-11,t-2,t+2,t+11),p=s.poses[i];
     if(w>0){
       leg(R,h[i],p,0,R.mix(p.soles[0](4,2.3),[p.hip[0]+p.d*16,p.hip[1]+12],w),24*w);
       leg(R,h[i],p,1,[p.soles[1](4,2.3)[0],140.4],3);
       reach(R,h[i],p,1,[p.head[0]+p.d*25,p.head[1]+10],w);
     }
   }
   for(const arg of r.sit||[])if(f>arg[1]+3&&f<arg[3]&&res==='yield')post(R,h,s,f,arg);
   if(b.reply==='slip'&&Math.abs(f-b.frame)<10){
     const t=f-b.frame,p=s.poses[b.actor],j=b.hand,d=p.d;
     const high=win(t,-8,-3,2,8),extension=win(t,-4,0,1,7);
     // The line is fixed in ring space. The elbow folds back before the pivot.
     const point=[p.shoulders[j][0]+d*(15+20*extension),b.actor?82:79];
     fist(R,h[b.actor],p,j,point,high);
   }
   for(const [t,j] of r.pass||[]){
     for(const i of [j,1-j]){
       const p=s.poses[i],idx=r.pass[0][0]===t?0:1,at=r.turns[i][idx],v=f-at;
       const w=win(v,-10,-5,2,8);
       if(!w)continue;
       const dir=(i?-1:1)*(idx?-1:1);
       for(let a=0;a<2;a++){
         const arc=wave(v,a?-8:-3,a?1:6);
         const dx=dir*(a?-10:14)*(1-2*ramp(v,a?-8:-3,a?1:6));
         const target=[p.hip[0]+dx,140.4-arc*9];
         leg(R,h[i],p,a,R.mix(p.soles[a](4,2.3),target,w),11*arc);
       }
     }
   }
   for(const x of r.ties||[])if(f>x[0]&&f<x[1])tie(R,h,s,f,x);
   for(const t of r.high||[])if(Math.abs(f-t)<15)whip(R,h,s,f-t,res);
   if(r.denial&&f>r.denial[0]&&f<r.denial[1]){
     if(f>=160)sprawl(R,h,s,f);
     if(f<176)levelChange(R,h,s,f);
   }
   for(const fall of r.falls||[])if(f>=fall[1]&&f<=fall[4])canvasHands(R,h,s,f,b,res,fall);
   for(const [t,brace,end,i] of r.downs||[])if(f>t+4&&f<end&&res==='yield'){
     const p=s.poses[i],u=win(f,t+5,t+18,brace+4,end-31);
     const touch=[p.hip[0]-p.d*42,136];
     reach(R,h[i],p,0,touch,u);
     reach(R,h[i],p,1,[p.head[0]+p.d*25,p.head[1]-3],u);
     gatherStep(R,h[i],p,ramp(f,brace,end));
   }
   if(r.ride&&f>=109&&f<164)liftEntry(R,h,s,f);
   if(r.salute&&f>438)respect(R,h,s,f);
 };
}

function post(R,h,s,f,[i,t,brace,end,base]){
 const z=f-t,d=i?-1:1,u=win(f,t+3,t+19,end-23,end),down=ramp(z,4,22);
 const gather=ramp(f,brace-10,brace+23),up=ramp(f,brace+9,end);
 const recoil=wave(z,20,32),back=base-d*7*recoil+d*8*gather;
 const hip=104+26*down-4*recoil-6*gather-17*up;
 const p=stance(R,h[i],back,hip,-19-20*down+55*gather-8*up,-25*(down-up),.25*gather);
 p.expression=z<47?'hurt':'fierce'; p.hurt=(1-gather)*.68;p.matContact=down*(1-up);
 for(let j=0;j<2;j++){
   const toes=base+d*mix(j?12:32,j?-5:24,gather);
   leg(R,h[i],p,j,[toes,140.2-(j?7:11)*wave(z,6,26)-(j?8:3)*wave(f,brace-8,brace+15)],j?16:-11);
   const palm=[base-d*43,136.4],guard=[p.head[0]+d*(j?29:11),p.head[1]+(j?4:10)];
   reach(R,h[i],p,j,j?guard:R.mix(palm,guard,ramp(f,brace+7,end-9)));
 }
 s.poses[i]=mixPose(R,h[i],s.poses[i],p,u);
 recoverPost(R,h[i],s.poses[i]);
 gatherStep(R,h[i],s.poses[i],ramp(f,brace,end));
 const q=s.poses[1-i];q.angle-=13*u;
 reach(R,h[1-i],q,1,[q.head[0]+q.d*28,q.head[1]+12],u);
}

const clips=sheets.map(([title,section,description,keys,extra],i)=>{
 const track=keys.map(([f,x,y])=>[f,x,y]),count=track.at(-1)[0];
 const cues=keys.filter(z=>z[3]).map(([frame,x,y,action,label])=>{
   const [slot,kind,power,response]=action;
   return [frame,+slot,tag[kind],+power,'jhvuq'.includes(kind)?1:0,label,response==='x'?'slip':response==='b'?'block':null];
 });
 const r={title,section,description,track,cues,count,...extra};
 setRhythm(r);build(r,-1);return r;
});
export const SECOND=clips.map((r,i)=>({
 id:'duel-top-mak-second-'+String(i+1).padStart(2,'0'),ko:r.title,ownerId:'ilia_topuria',
 ownerKo:'토푸리아 × 마카체프',duelPair:['ilia_topuria','islam_makhachev'],tier:6,
 count:r.count,description:r.description,section:r.section,
 beats:r.events.filter(b=>b.reply!=='slip'),
 poses:[[0,r.title],...r.events.map(b=>[b.frame,b.label]),...(r.marks||[]),...(r.lift||[]).map(([t])=>[t,'들었다 놓는 앞발'])].sort((a,b)=>a[0]-b[0]),
 foley:[...(r.steps||[]).map(t=>[t,'shoe']),...(r.probe||[]).map(([t])=>[t,'probe']),
   ...r.events.filter(b=>b.reply==='slip').map(b=>[b.frame,'whoosh']),
   ...(r.falls||[]).flatMap(([,start,hit,,,,,entry])=>[[hit-entry[2]-9,'whoosh'],[hit-entry[2],'drive'],[hit,'canvas']]),
   ...(r.noise||[])].sort((a,b)=>a[0]-b[0])
}));

// A fresh calculation at a seek and sequential playback use identical histories.
const cache=new Map();
function bindLens(r,frames,captionSafe){
 const get=(f)=>frames[Math.max(0,Math.min(frames.length-1,f))];
 const focus=frames.map(s=>s.report.center);
 const ease=(f,k)=>focus[Math.min(focus.length-1,Math.max(0,f+k))];
 for(const [f,s] of frames.entries()){
   const q=s.rush,{b,t,actor,reply}=q;
   const strong=b.power===4,hit=reply==='yield';
   // The operator follows the feet late. Settle on the point of impact, then recoil.
   const drag=.18*ease(f,-7)+.32*ease(f,-3)+.34*ease(f,0)+.16*ease(f,3);
   const impulse=hit?win(t,-.25,.8,1.6,9):0;
   s.report.center=drag+q.dir*(strong?4:1.5)*impulse;
   s.report.h=Math.round(s.report.h-5-3.5*Math.sin(f*.031)+4*impulse);
   if(r.ride)s.report.h-=Math.round(10*win(f,375,424,479,535));
   if(r.salute)s.report.h+=Math.round(19*ramp(f,440,576));
   if(r.denial&&f>=115&&f<199){
     const t=f-139,pan=win(f,115,128,172,199),focus=win(f,129,139,141,146);
     const recoil=t>=0&&t<12?Math.exp(-.28*t)*Math.sin(1.25*t):0;
     // Let the pair cross the frame. The fence and the scuffs retain a
     // stationary reference until the dolly catches the end of the skid.
     const w=128-15*focus-26*ramp(f,146,173);
     const lens=23+9*focus-23*ramp(f,146,169)-6*recoil;
     s.report.h=Math.round(mix(s.report.h,captionSafe?Math.max(139,w):w,pan));
     s.report.center=mix(s.report.center,(captionSafe?Math.max(139,w):w)+lens,pan);
     s.report.y=Math.round(-2.4*recoil);
     const mark=f=>get(f).poses[0].soles[1](4,2.3);
     const left=get(139).poses[0].hip;
     q.drive={t,dir:-1,weight:.68,aim:[left[0]+9,left[1]+4],reply:'yield',
       skid:Array.from({length:22},(_,k)=>mark(141+k)),start:get(131).poses[1].soles[1](4,2.3)};
   }
   // The canvas stays under the loaded shoulder, knee and heel, even
   // through the impact cut. Offsets belong to the shot, never the hip.
   const grounded=r.falls?.find(z=>f>=z[2]-4&&f<z[4]);
   if(grounded){
     const [i,,at,up,out]=grounded;
     const w=win(f,at-4,at,up,up+(out-up)*.74);
     const hitMat=b.kind==='pound'&&reply==='yield';
     s.poses[i].matPad=w*(r.ride?1-ramp(f,476,500):1);
     s.poses[1-i].matPad=w;
     if(q.ground)q.tip=[s.poses[1-i].hip[0]+q.dir*9,139.5];
     if(b.kind==='pound')q.onCanvas=true;
     if(!captionSafe){
       const coil=hitMat?win(t,-14,-4,-2,3):0;
       s.report.h=Math.round(mix(s.report.h,Math.max(92,s.report.h-7-3*coil),w));
       if(hitMat)s.report.y=Math.round(2.2*impulse);
     }
   }
   for(const p of s.poses)if(p.matPad==null&&p.matContact&&p.hip[1]>125){
     p.matPad=ramp(p.hip[1],125,132)*p.matContact;
   }
   s.second=true;s.ga.cage=!!r.ties?.some(x=>x[3]==='mesh');
   q.accent=actor?'#8be6ff':'#ff603e';
   if(s.impactFrame)s.impactFrame={...s.impactFrame,accent:q.accent};
   // Re-read the limb after ankle support and elbow follow-through have settled.
   if(!q.ground){
     const p=s.poses[actor];
     q.tip=q.kick?(b.kind==='knee'?p.knees[0]:p.soles[0](4,2.3)):b.kind==='elbow'?p.elbows[b.hand]:p.fists[b.hand];
   }
 }
 for(const s of frames){
   const q=s.rush;
   q.aim=s.point=get(q.b.frame).rush.tip;
   if(s.impactFrame){s.impactFrame.cx=q.aim[0];s.impactFrame.cy=q.aim[1];}
 }
}
export function playSecond(data,looks,sk,F,res,R){
 const r=clips[Number(sk.id.slice(-2))-1],f=Math.max(0,Math.min(r.count-1,Math.round(F)));
 const key=[sk.id,res,...looks.flatMap(v=>[v.face,v.height,v.weight,v.base,v.muscle]),!!sk.captionSafe].join(':');
 let frames=cache.get(key);
 if(!frames){
   const h=R.restPair(data,looks);
   frames=Array.from({length:r.count},(_,k)=>raw(r,h,sk,k,res,R));
   for(let i=0;i<2;i++)for(let j=0;j<2;j++)support(R,h[i],frames,i,j);
   for(const fall of r.falls||[]){
     for(let f=fall[2]-5;f<Math.min(fall[4],frames.length);f++){
       matPair(R,h,frames[f],f,fall);
       if(r.ride&&f>213)lastEscape(R,h,frames[f],f);
     }
   }
   if(r.ride)carrySteps(R,h,frames);
   plantSteps(R,h,r,frames,res);
   for(let i=0;i<2;i++)for(let j=0;j<2;j++)follow(R,h[i],frames,i,j);
   for(const [start,end] of r.ties||[]){
     transfer(R,h,frames,0,start,end);
     transfer(R,h,frames,1,start,end);
   }
   if(r.denial){
     transfer(R,h,frames,0,110,125);
     transfer(R,h,frames,1,110,125);
     for(let f=121;f<176;f++){
       const s=frames[f],u=win(f,121,125,164,176);
       for(const [i,p] of s.poses.entries())for(let j=0;j<2;j++){
         const [ball,pitch]=s.press.feet[i][j];
         const heel=p.soles[j](0,0),toe=p.soles[j](5,0);
         const a=Math.atan2(toe[1]-heel[1],p.d*(toe[0]-heel[0]))/R.rad;
         leg(R,h[i],p,j,R.mix(p.soles[j](4,2.3),ball,u),mix(a,pitch,u));
       }
       delete s.press;
     }
     transfer(R,h,frames,0,176,r.denial[1]);
     transfer(R,h,frames,1,214,r.denial[1]);
   }
   bindLens(r,frames,sk.captionSafe);
   cache.set(key,frames);if(cache.size>4)cache.delete(cache.keys().next().value);
 }
 const s=frames[f];
 return {...s,poses:s.poses.map(p=>({...p}))};
}


// Inside position changes on the downbeat. Arm depth stays fixed while the
// hands circle UNDER the opponent's arms, not through their head planes.
function tie(R,h,s,f,[start,end,owner,mode]){
 const n=(f-start)/(end-start),W=win(f,start,start+14,end-14,end);
 const pummel=win(n,.22,.39,.51,.67),drag=win(n,.53,.74,.83,1);
 const mesh=mode==='mesh',clasp=mode==='catch';
 const grip=win(n,.02,.17,.72,.96),effort=Math.sin(n*13);
 const ps=s.poses.map((q,i)=>{
   const d=q.d,leads=i===owner,reach=leads?1-pummel:pummel;
   const low=(leads?1:0)-pummel*(leads?1:-1);
   const x=q.hip[0]+d*(1+grip*2.8+(mesh?0:3*drag));
   const y=112+(i?0:3)+4*low+(leads?2:-1)*effort+2*drag;
   const p=stance(R,h[i],x,y,8+low*13+effort*3-5*drag,7+low*8,(leads?1:-1)*(.19-.43*pummel+.12*drag),d);
   p.grip=.84;p.expression=reach>.6?'fierce':'stare';p.angle-=8*low;
   for(let j=0;j<2;j++){
     const step=wave(n,j?.29:.09,j?.51:.26)+wave(n,j?.75:.61,j?.95:.79);
     const foot=x+d*(j?-11-5*reach:16+2*low);
     leg(R,h[i],p,j,[foot,140.4-7*step],j?5+14*reach:3);
   }
   return p;
 });
 for(const [i,p] of ps.entries()){
   const q=ps[1-i],d=p.d,leads=i===owner;
   const switchHand=leads?pummel:1-pummel;
   const cross=wave(n,.21,.41)+wave(n,.52,.75);
   const under=[q.hip[0]+d*2,q.hip[1]+(clasp?5:1)-2*drag];
   const collar=[q.shoulders[0][0]-d*4,q.shoulders[0][1]-2];
   // Thread the hidden hand below the other elbow, then re-grip. The
   // visible forearm slides along the upper arm instead of mirroring it.
   const far=R.mix(under,collar,switchHand);
   far[1]+=10*cross;far[0]+=d*2*cross;
   const near=R.mix([q.shoulders[1][0]+d*3,q.shoulders[1][1]+4],
      [q.hip[0]-d*13,q.hip[1]+3],switchHand);
   near[0]-=d*7*cross;near[1]-=3*cross;
   reach(R,h[i],p,1,far,1,60);reach(R,h[i],p,0,near,1,52);
   p.handGrip=[.86-.31*cross,.93-.4*cross];
   s.poses[i]=mixPose(R,h[i],s.poses[i],p,W);
 }
 s.layers=wrap(owner);
}
function whip(R,h,s,t,res){
 const [q,p]=s.poses,d=p.d,snap=win(t,-4,0,2,8),up=win(t,-11,-5,4,13);
 const coil=[p.hip[0]+d*19,p.hip[1]+10],face=[q.head[0]-d*8,q.head[1]+3];
 const target=res==='evade'?[p.hip[0]+d*23,84]:face;
 const foot=R.mix(R.mix(p.soles[0](4,2.3),coil,up),target,snap);
 leg(R,h[1],p,0,foot,-15*up-37*snap);
 leg(R,h[1],p,1,[mix(p.soles[1](4,2.3)[0],p.hip[0]-d*7,up),140.4],11*up);
 fist(R,h[1],p,0,[p.head[0]+d*13,p.head[1]+6],up);
 fist(R,h[1],p,1,[p.hip[0]-d*15,p.hip[1]],up);
 if(res==='guard')fist(R,h[0],q,0,p.soles[0](4,2.3),up);
 if(res==='yield'){
   // The low parry bites on the first half of the chamber.
   for(let j=0;j<2;j++)fist(R,h[0],q,j,[q.head[0]+(j?21:11),q.head[1]+(j?17:21)],up);
 }
}

// Closing the gap by dropping the shoulder should move the hand along the
// other fighter's body, not drive the wrist inside its own upper arm.
function reach(R,h,p,j,goal,w=1,flex=50){
 if(w<=0)return;
 const [x,y]=p.shoulders[j],u=p.d*(goal[0]-x),v=goal[1]-y;
 const len=Math.hypot(u,v),up=R.dist(h.shoulders[j],h.elbows[j]);
 const fore=R.dist(h.elbows[j],h.hands[j])+R.dist(h.hands[j],h.fists[j]);
 const space=Math.sqrt(up*up+fore*fore-2*up*fore*Math.cos(flex*R.rad));
 const pad=Math.max(0,space+1-len);
 const lifted=u+pad*ramp(u,-6,0);
 const angle=Math.atan2(v,lifted),dist=Math.max(space,len);
 fist(R,h,p,j,[x+p.d*dist*Math.cos(angle),y+dist*Math.sin(angle)],w);
}
// Lock the shin on the mat. Match the toe from the ankle so the knee stays
// above the canvas for the whole transfer. The toe leaves only on recovery.
function kneeSet(R,h,p,j,u){
 const [x,y]=p.roots[j],d=p.d,[L,M]=R.legLens(h);
 const ball=p.soles[j](4,2.3),pitch=40;
 const k=Math.min(y+L-.15,134.5);
 const kx=x+d*Math.sqrt(Math.max(0,L*L-(k-y)**2));
 R.setSoleClean(p,j,[0,140.4],pitch);
 const [dx,ay]=p.ankles[j];
 const pivot=kx-d*Math.sqrt(Math.max(0,M*M-(ay-k)**2))-dx;
 leg(R,h,p,j,R.mix(ball,[pivot,140.4],u),mix(13,pitch,u));
}
function sprawl(R,h,s,f){
 const w=win(f,110,128,263,284),shot=win(f,112,133,218,267);
 const drop=win(f,127,155,175,202),pressure=win(f,171,192,206,235);
 const brace=win(f,138,160,181,197),peel=win(f,183,201,215,244);
 const pull=win(f,200,216,223,247),circle=ramp(f,217,267);
 const rise=ramp(f,223,259);
 const x=s.poses[0].hip[0],gap=48+11*drop+7*pressure+2*pull-4*rise;
 const a=stance(R,h[0],x,112+3*shot-3.6*drop+1.7*pressure,9+16*shot+16*drop+8*pressure-7*pull,8+7*shot,-.18+.37*circle);
 const b=stance(R,h[1],x+gap,112+7*shot+1.6*drop+1.1*pressure-3*pull,12+24*shot+18*drop+9*pressure-9*pull,9+11*shot,.17-.34*circle);
 a.angle-=4*shot;b.angle-=18*shot;b.expression='fierce';a.expression='stare';
 const fold=win(f,129,148,193,213);
 for(let j=0;j<2;j++){
   const lift=wave(f,177+j*13,190+j*13)+wave(f,222+j*15,237+j*15);
   const foot=x+(j?-12:15)-(j?4:19)*drop-10*pressure+4*pull;
   leg(R,h[0],a,j,[foot,140.4-lift*(j?5.4:7)],j?9+17*drop:3+17*pressure);
   leg(R,h[1],b,j,[x+gap+(j?12+13*shot:-12),140.4-6*wave(f,j?139:120,j?155:136)-7*wave(f,216+j*12,229+j*12)],j?9+21*shot:13);
   if(!j&&fold){kneeSet(R,h[1],b,0,fold);b.matContact=fold;}
 }
 // Separate the visible post and the far grip. Let the post take weight
 // at a fixed point for 24 drawings before red peels it off the mat.
 const near=R.mix([x+26,a.hip[1]+10],[x+25+5*pull,a.hip[1]+10],peel);
 const fore=R.mix(near,[a.shoulders[0][0]+25,a.shoulders[0][1]+18],circle);
 const hand=R.mix(fore,[100,136.4],brace);
 hand[1]-=3*wave(f,138,158)+4*wave(f,181,197);
 reach(R,h[1],b,0,hand);
 reach(R,h[1],b,1,R.mix([x+6+4*drop,a.hip[1]+6+4*drop],[x+19,a.hip[1]-25],circle));
 const pin=R.mix([b.shoulders[0][0]-10,b.shoulders[0][1]+11+14*drop+6*pressure],
                 [b.fists[0][0]-1,b.fists[0][1]-4],peel);
 reach(R,h[0],a,0,pin);
 reach(R,h[0],a,1,[b.shoulders[0][0]-4,b.shoulders[0][1]-4+2*drop+3*pull]);
 a.handGrip=[.52+.38*peel,.83];b.handGrip=[.62+.38*brace,.8];
 s.poses=[mixPose(R,h[0],s.poses[0],a,w),mixPose(R,h[1],s.poses[1],b,w)];
 s.layers=shotPlanes;
}
// Three distinct changes of base in the long exchange. The bottom fighter
// bridges around one shoulder and a planted heel. The rider walks one knee
// at a time, losing the low post only after the final tap.
function lastEscape(R,h,s,f){
 const [lower,top]=s.poses;
 const roll=win(f,216,235,244,272),bridge=win(f,282,306,318,339),walk=win(f,324,351,357,379);
 const push=win(f,357,390,397,412),pin=win(f,373,409,467,496),free=ramp(f,475,528);
 const tap=[450,462,474].reduce((q,n)=>q+win(f,n-8,n,n+1,n+5),0);
 const weight=ramp(f,213,233),base=86;
 const x=base+6*roll-4*bridge+5*walk;
 const hipY=131.25-3.1*roll-6.8*bridge-1.7*push+1.3*free;
 const a=stance(R,h[0],x,hipY,-77-12*roll-22*bridge-5*push+25*free,
   -58+23*bridge+19*free,.22*roll-.22*walk);
 a.angle-=13+4*pin-9*free;a.expression=pin>.25?'hurt':'fierce';a.handGrip=[.96,.5];
 a.matContact=1;
 restSkull(R,a,(1-free)*(.78+.1*bridge-.1*push));
 const toNear=win(f,214,237,259,282),across=win(f,324,347,358,381);
 const shift=11*toNear+10*across-4*pin;
 const lift=wave(f,215,236)+wave(f,257,281)+wave(f,325,347)+wave(f,357,380);
 const b=mounted(R,h[1],88+shift,20+8*roll+5*walk+6*push,26-6*roll+13*bridge+15*pin,8+8*pin,.19*walk-.21*pin,-1);
 b.grip=.9;
 // Ordinary stepping is reserved for the disengagement, after the knees lift.
 const rebase=ramp(f,477,509),back=ramp(f,496,530);
 const stand=stance(R,h[1],95+19*rebase+21*back,119-9*rebase-4*back,
    35-9*rebase-24*back,12-9*rebase,0,-1);
 const exit=ramp(f,476,501);
 const a0=ramp(f,491,510),a1=ramp(f,478,491),a2=ramp(f,510,531);
 leg(R,h[1],stand,0,[102+21*a0,139.9-8*wave(f,491,510)],26-20*a0);
 leg(R,h[1],stand,1,[115+17*a1+19*a2,139.9-8*wave(f,478,491)-8*wave(f,510,531)],26-15*a1);
 if(lift>0)leg(R,h[1],b,0,[103+shift,139.5-9*lift],33-21*lift);
 leg(R,h[1],b,1,[118+8*win(f,236,256,281,300)+6*win(f,346,357,380,394),
   139.5-7*(wave(f,236,256)+wave(f,281,300)+wave(f,346,357)+wave(f,380,394))],30);
 for(let j=0;j<2;j++){
   const flex=win(f,259,283,336,354);
   const legStep=j?roll:walk;
   leg(R,h[0],a,j,[base+(j?17:30)-(j?3:10)*flex-8*free,
     139.5-(j?21:16)*legStep-5*(wave(f,259,283)+wave(f,336,354))],4+24*roll-14*walk);
   const hand=[a.head[0]+(j?1:23),a.head[1]+(j?-12:5)];
   const brace=[a.hip[0]+(j?-21:-6),j?112:135.3];
   const drop=[stand.head[0]-(j?23:8),stand.head[1]+(j?13:7)];
   const open=R.mix(brace,hand,pin);
   reach(R,h[1],b,j,open);
   reach(R,h[1],stand,j,R.mix(open,drop,free));
   const frame=j?[b.shoulders[1][0]+6,b.shoulders[1][1]-9]:[a.head[0]-9,a.head[1]-15];
   // Two rebounds, then the last tap becomes the post for the sit-up.
   // Do not float the hand by the cheek while the shoulder rises.
   const out=j?[a.head[0]+24,a.head[1]-27]:[a.head[0]-21+2*tap,113+23.6*tap];
   const post=j?[x+14,101]:[base-48,136.6];
   reach(R,h[0],a,j,R.mix(R.mix(frame,out,win(f,352,409,478,522)),post,j?free:ramp(f,468,474)));
   armOnCanvas(R,h[0],a,j);
 }
 const mountedPose=matBlend(R,h[1],b,stand,exit);
 mountedPose.handGrip=[.42+.5*pin,.54+.39*pin];
 s.poses=[matBlend(R,h[0],lower,a,weight),matBlend(R,h[1],top,mountedPose,weight)];
 s.layers=[[1,1],[0,5],[0,26],[1,4],[1,10],[1,16],[1,32],[0,32]];
}
function respect(R,h,s,f){
 const w=ramp(f,438,477),nod=wave(f,473,505)+wave(f,519,544);
 const touch=win(f,487,513,518,544);
 const meet=[(s.poses[0].hip[0]+s.poses[1].hip[0])/2,96];
 for(const [i,p] of s.poses.entries()){
   p.expression='stare';p.angle+=nod*11;
   for(let j=0;j<2;j++){
     const rest=[p.hip[0]+p.d*(j?22:5),p.hip[1]+(j?-6:4)-2*Math.sin(f*.13+j)];
     const target=j===1-i?R.mix(rest,[meet[0]-p.d*3.7,meet[1]],touch):
       R.mix(rest,[p.hip[0]+p.d*(j?14:2),p.hip[1]+8],win(f,477,492,539,559));
     reach(R,h[i],p,j,target,w);
   }
 }
}

// The far shoulder is already closer to the opponent. Aim its glove past
// the other one in ring space. Keep the near hand on the cheek or over the
// ribs and let it trail the head a few drawings when the shoulders settle.
function standHands(R,h,p,i,f,b,clear,res){
 const {d,head:[x,y]}=p,t=f-b.frame,actor=i===b.actor;
 const legKick=['knee','front','calf'].includes(b.kind);
 const guarding=!actor&&b.reply!=='slip'&&res!=='evade'&&(b.reply==='block'||res==='guard');
 const force=win(t,-8,-2,2,10);
 const breath=Math.sin((f-4)*(i?.093:.128)+i);
 const probe=Math.sin(f*(i?.146:.18)+.5);
 const forward=clear*(i?3.8:2.3)*probe;
 const rear=[x+d*(i?12+breath:11+1.3*breath),y+(i?6:4)+2*breath];
 const lead=[x+d*((i?29:24)+forward),y+(i?10:11)+1.9*probe-2*breath];
 if(clear>0)p.grip=(i?.57:.18)*clear;
 for(let j=0;j<2;j++){
   const sh=p.shoulders[j],held=j?lead:rear;
   const attack=actor&&!legKick&&b.hand===j;
   const catchHand=guarding&&j===1;
   // Preserve the impact endpoint of the striking hand and the receiving
   // glove. The other forearm should never arrive on the very same pixel.
   if(attack){
     // Wind the shoulder back, then accelerate from the ribs. The elbow
     // leads the glove into the pocket. On an uppercut the hand starts
     // below the belt line in projection and describes a rising arc.
     if(t>=0&&t<=4)continue;
     if(b.reply==='slip'||t>4){
       reach(R,h,p,j,held,1-win(t,-10,-4,4,11));
       continue;
     }
     const upper=b.kind==='upper',hook=b.kind==='hook',low=b.kind==='body';
     const rotate=win(t,-12,-7,-4,-1);
     const fold=win(t,-14,-6,-3,0);
     const power=b.power===2?.89:1;
     const across=upper?11:hook?8:low?10:11;
     const depth=upper?19:hook?14:low?15:12;
     const coil=[sh[0]+d*(j?2:across),sh[1]+depth+(j?4:0)];
     const to=R.mix(held,coil,fold*power);
     to[1]+=Math.sin(rotate*Math.PI)*(upper?2:hook?-2:-1);
     const sweep=R.mix(to,p.fists[j],t===-2?.08:t===-1?.45:0);
     if(t===-2||t===-1)sweep[1]+=(upper?3:hook?-3:0);
     reach(R,h,p,j,sweep,1,45);
   }else if(catchHand){
     if(b.kind==='body'&&t>0){
       const shield=[sh[0]+d*(i?15:14),sh[1]+6];
       reach(R,h,p,j,R.mix(shield,lead,ramp(t,2,10)),1,46);
     }else reach(R,h,p,j,lead,1-win(t,-8,-2,3,10),51);
   }else{
     let to=held;
     if(actor&&legKick){
       const sweep=[p.hip[0]-d*(i?10:6),p.hip[1]+3];
       to=R.mix(held,j?[x+d*23,y+5]:sweep,force);
     }else if(actor){
       const tight=b.reply==='block'||res==='guard'||b.kind==='hook'&&!b.hand;
       const counter=j?[x+d*(tight?18:19),y+(tight?18:3)]:[x+d*12,y+(tight?13:6)];
       to=R.mix(held,counter,force);
     }else if(guarding){
       const shell=b.kind==='knee'||b.kind==='body'||b.kind==='front'?[x+d*11,y+3]:[x+d*12,y+14];
       to=R.mix(held,shell,force);
     }else if(b.reply!=='slip'&&res!=='evade'){
       const rib=b.kind==='body'||b.kind==='front'||b.kind==='knee';
       const recoil=win(t,-2,1,3,10);
       const open=[sh[0]+d*(j?18:14),sh[1]+(rib?(j?2:-10):(j?10:17))];
       to=R.mix(held,open,recoil);
     }
     reach(R,h,p,j,to,1,49);
   }
 }
}

// Keep the trailing foot in front of its hip while the knee carries weight.
// Draw it back only as the other foot takes over and the pelvis comes up.
function gatherStep(R,h,p,t){
 const w=win(t,0,.19,.53,.9);
 if(w<=0)return;
 const ball=p.soles[1](4,2.3);
 const place=[p.hip[0]+p.d*10,140.4-4*wave(t,.4,.75)];
 leg(R,h,p,1,R.mix(ball,place,w),11+7*w);
}

// Weight transfer from the standing clinch to a posted hand. The upper
// arm on the floor side shields the head, the other frames the chest.
// Hold the actual striking/catching hand through the contact and release.
function canvasHands(R,h,s,f,b,res,[i,go,hit,up,out]){
 let a=s.poses[i];const v=s.poses[1-i],d=a.d;
 const w=win(f,go,go+16,up+(out-up)*.65,out);
 const fall=ramp(f,hit-22,hit),seated=ramp(f,up,up+(out-up)*.7);
 const post=win(f,up-4,up+(out-up)*.23,up+(out-up)*.49,out);
 const t=f-b.frame,beat=b.kind==='pound'?win(t,-17,-13,7,15):0;
 const guard=(b.reply==='block'||res==='guard')&&res!=='evade';
 // On a short downward strike raise the striking shoulder. Keep the original
 // contact, the hip's line over the planted knee and both toe positions.
 if(beat){
   const impact=win(t,-7,-1,4,12);
   const lift=impact*(b.hand&&guard?1:.45);
   const q=stance(R,h[i],a.hip[0],a.hip[1]-5*lift,a.lean-h[i].lean-23*lift,
       a.pelvis-h[i].pelvis,a.hipYaw||0,d);
   q.angle=a.angle+11*lift;q.expression=a.expression;q.grip=a.grip;
   for(let j=0;j<2;j++){
     const tail=a.soles[j](0,0),toe=a.soles[j](5,0);
     leg(R,h[i],q,j,a.soles[j](4,2.3),Math.atan2(toe[1]-tail[1],d*(toe[0]-tail[0]))/R.rad);
     reach(R,h[i],q,j,a.fists[j],1,43);
   }
   s.poses[i]=a=q;
 }
 for(let n=0;n<2;n++){
   const grab=[v.hip[0]+d*(n?5:-8),v.hip[1]+(n?4:-11)];
   const brace=n?[v.head[0]-d*4,v.head[1]-9]:[v.hip[0]+d*4,135.4];
   const upHand=[a.head[0]+d*(n?28:12),a.head[1]+(n?14:6)];
   const palm=R.mix(R.mix(grab,brace,fall),upHand,seated);
   reach(R,h[i],a,n,palm,w*(n===b.hand?1-beat:1),54);
   const grip=n?[a.hip[0]-d*5,a.hip[1]+1]:[a.shoulders[1][0]-d*5,a.shoulders[1][1]+2];
   const cover=n?[v.head[0]-d*27,v.head[1]-25]:[v.head[0]+d*6,v.head[1]-19];
   const shield=R.mix(grip,cover,fall);
   const leave=n?[v.head[0]-d*28,v.head[1]+1]:[v.head[0]-d*10,v.head[1]+7];
   let goal=R.mix(shield,leave,seated);
   if(!n)goal=R.mix(goal,[v.hip[0]+d*44,136.2],post);
   reach(R,h[1-i],v,n,goal,w*(guard&&n===0?1-beat:1),54);
 }
 if(!beat){
   recoverPost(R,h[i],a);recoverPost(R,h[1-i],v);
 }
 a.handGrip=[.93-.82*(b.hand===0?beat:0),.8-.7*(b.hand===1?beat:0)];
 v.handGrip=[.45+.55*post,.72];
}

// While the palm passes the hip, the blended pose can put the wrist
// directly inside a moving shoulder. Maintain the bend on that transfer.
function recoverPost(R,h,p){
 for(let j=0;j<2;j++)reach(R,h,p,j,p.fists[j],1,45);
}

// Through a tie the two shuffles are coupled. One foot stays at the
// ring-space point picked at mid-stance until the other accepts weight.
// Never apply this to the planted knee, a strike, a throw or a knockdown.
function transfer(R,h,frames,i,start,end){
 const pose=f=>frames[f].poses[i],ball=(f,j)=>pose(f).soles[j](4,2.3);
 const first=pose(start).d*(pose(start+10).hip[0]-pose(start).hip[0])>0?0:1;
 const count=Math.max(2,Math.round((end-start)/10));
 const key=k=>Math.round(mix(start,end,Math.min(k,count)/count));
 for(const j of [first,1-first]){
   let x=ball(start,j)[0];
   for(let k=0;k<count;k++){
     const a=key(k),b=key(k+1),step=(k%2===0)===(j===first);
     const next=step?ball(key(k+1.5),j)[0]:x;
     for(let f=a;f<b;f++){
       const p=pose(f),u=ramp(f,a,b),w=win(f,start,start+5,end-5,end);
       const v=step?Math.sin(u*Math.PI)*Math.min(1,Math.abs(next-x)/8):0;
       const goal=[mix(x,next,u),140.4-(j?5.1:6.2)*v];
       const heel=p.soles[j](0,0),toe=p.soles[j](5,0);
       const pitch=Math.atan2(toe[1]-heel[1],p.d*(toe[0]-heel[0]))/R.rad;
       leg(R,h[i],p,j,R.mix(ball(f,j),goal,w),pitch+v*5*w);
     }
     x=next;
   }
 }
}

// The far glove rolls over the thigh while the near arm scoops the shin.
// Keep this order from the reach through the release. Each limb draws once.
const shotPlanes=[[0,5],[1,1],[0,26],[1,4],[1,10],[0,32],[1,16],[1,32]];

// Chapter 07. One world-space impulse. The carrier commits while the defender
// is still on the mark. Only after the halt do the two masses travel together.
function levelChange(R,h,s,f){
 const w=win(f,110,121,160,176),set=ramp(f,111,124),load=ramp(f,125,131);
 // Measured spacings accelerate into the collision. No easing out in air.
 const travel=[0,1.5,4.5,8.5,14.5,22.5,32.5,44,55];
 const release=travel[Math.max(0,Math.min(8,f-131))]/55,leanIn=ramp(f,129,137);
 const meet=ramp(f,138,141),sink=wave(f,141,157);
 const carry=Math.max(0,Math.min(1,(f-141)/21));
 const skid=1-(1-carry)**2.26,replant=ramp(f,151,162);
 const lock=ramp(f,141,149),palm=ramp(f,149,160);
 const x=116+20*set-74*skid;
 const gap=55+44*set+6*load-55*release+5*lock+4*palm;
 const mx=x+gap;
 const redY=109+2*set-2*meet+2.5*lock-.4*sink;
 const whiteY=108+2*set+7.2*load+4.6*release+2.4*sink-replant;
 const a=stance(R,h[0],x,redY,8+6*set-5*load+38*meet+2*lock-8*replant,
    8+9*meet+5*lock-7*replant,.04-.26*meet);
 const b=stance(R,h[1],mx,whiteY,10-8*set+25*load+22*leanIn+11*ramp(f,137,140)+2*sink-6*replant,
    7+8*load+8*release-3*replant,.03-.18*load+.34*release);
 a.angle-=5*load+8*meet;b.angle-=16*load+10*release-8*replant;
 a.expression=meet>.1?'fierce':'stare';b.expression=load>.2?'fierce':'stare';
 // A transfer, a scissor in flight, a braking toe and finally a full base.
 const fold=ramp(f,137,142),snatch=win(f,139,144,150,161);
 const rearSpan=14+3*lock-replant;
 const redFoot=x+18-7*meet-15*ramp(f,149,159);
 const back=mix(mix(mx+14,250,ramp(f,120,125)),mx+30-5*replant,ramp(f,135,137));
 const redToe=140.4;
 leg(R,h[0],a,0,[redFoot,140.4-7*snatch],3-16*snatch);
 leg(R,h[0],a,1,[x-rearSpan,redToe],6+18*meet+8*sink);
 const travelFoot=mix(mix(mx-16,219,set),185,ramp(f,132,137));
 leg(R,h[1],b,0,[travelFoot,140.4-10*wave(f,130,137)],5+8*release);
 leg(R,h[1],b,1,[back,140.4-6*wave(f,135,143)-5*wave(f,144,157)],8+23*leanIn);
 if(fold){kneeSet(R,h[1],b,0,fold);b.matContact=fold;}
 const open=ramp(f,127,132),wrapLeg=ramp(f,138,142);
 // On the way in the arms lead the head. The far glove takes the thigh,
 // the near glove travels below the jaw and cups the back of the knee.
 // Project both rays along each chain's actual reach before closing.
 const extend=(j,dy)=>armRay(R,h[1],b,j,dy);
 const gather=ramp(f,138,140);
 const knee=a.knees[0];
 const outside=[knee[0]-4+1.5*wrapLeg,knee[1]+6+2*wrapLeg];
 const hook=R.mix(extend(0,21.4+2*release),outside,gather);
 const thigh=R.mix(a.hip,knee,.38);
 const cup=R.mix(extend(1,.4),[thigh[0]-2+7*palm,thigh[1]-2+8*palm],gather);
 const arm=R.mix(hook,[100,136.4],palm);
 const close=[b.head[0]-9,b.head[1]+8+6*load];
 const probe=[b.head[0]-26,b.head[1]+11+4*load];
 reach(R,h[1],b,0,R.mix(close,arm,open));
 reach(R,h[1],b,1,R.mix(probe,cup,open));
 const cover=ramp(f,136,140);
 const low=[b.shoulders[0][0]-8,b.shoulders[0][1]+14+7*lock];
 reach(R,h[0],a,0,R.mix([a.head[0]+11,a.head[1]+5],low,cover));
 reach(R,h[0],a,1,R.mix([a.head[0]+25,a.head[1]+10],
   [b.shoulders[0][0]-4,b.shoulders[0][1]-3],cover));
 a.handGrip=[.4+.44*meet,.76];b.handGrip=[.38+.58*open-.83*gather+.87*palm,.5+.46*open-.86*gather+.55*palm];
 s.poses=[mixPose(R,h[0],s.poses[0],a,w),mixPose(R,h[1],s.poses[1],b,w)];
 s.layers=shotPlanes;
 s.press={feet:s.poses.map(p=>p.soles.map(fn=>{
   const base=fn(0,0),toe=fn(5,0);
   return [fn(4,2.3),Math.atan2(toe[1]-base[1],p.d*(toe[0]-base[0]))/R.rad];
 }))};
}

// Both shots use the same open reach. In 09 the opponent never manages
// to plant again, so both arms keep the leg until the turn into the mat.
function armRay(R,h,p,j,dy){
 const radius=R.dist(h.shoulders[j],h.elbows[j])+R.dist(h.elbows[j],h.hands[j])+
   R.dist(h.hands[j],h.fists[j])-.16;
 const sh=p.shoulders[j];
 return [sh[0]+p.d*Math.sqrt(Math.max(0,radius*radius-dy*dy)),sh[1]+dy];
}
function liftEntry(R,h,s,f){
 const [red,white]=s.poses;
 const w=win(f,109,115,155,164),reachOut=ramp(f,129,135),grip=ramp(f,140,143);
 const close=ramp(f,141,147),pull=ramp(f,146,153),finish=ramp(f,153,162);
 for(let j=0;j<2;j++){
   const ready=[white.head[0]-(j?28:12),white.head[1]+(j?10:5)];
   const extend=armRay(R,h[1],white,j,j?10:24);
   const gripPoint=j?[red.hip[0]-4,red.hip[1]+2]:[red.knees[0][0]-3,red.knees[0][1]+5];
   const wrap=j?[red.hip[0]-6,red.hip[1]-7]:[red.knees[0][0]-6,red.knees[0][1]+2];
   const cup=R.mix(gripPoint,wrap,pull);
   const goal=R.mix(R.mix(ready,extend,reachOut),cup,grip);
   reach(R,h[1],white,j,goal,w,51);
   const guard=[red.head[0]+(j?23:12),red.head[1]+(j?8:2)];
   const frame=j?[white.shoulders[0][0]-6,white.shoulders[0][1]+1]:
     [white.shoulders[1][0]-2,white.shoulders[1][1]-9-8*pull];
   reach(R,h[0],red,j,R.mix(guard,frame,close),w*(1-finish),50);
 }
 const hold=.45+.52*reachOut-.86*grip+.6*finish;
 white.handGrip=[hold,hold];white.expression=f>=130?'fierce':'stare';
 if(f>=130&&f<=161)s.layers=shotPlanes;
}

// Shot 09 rolls from a driving rear toe to a lead step outside the lifted
// leg, then under the moving pelvis. Only the carried athlete leaves the mat.
function carrySteps(R,h,frames){
 const place=(p,i,j,x,y,a,u)=>{
   const heel=p.soles[j](0,0),toe=p.soles[j](5,0);
   const pitch=Math.atan2(toe[1]-heel[1],p.d*(toe[0]-heel[0]))/R.rad;
   leg(R,h[i],p,j,R.mix(p.soles[j](4,2.3),[x,y],u),mix(pitch,a,u));
 };
 for(let f=110;f<=169;f++){
   const [red,white]=frames[f].poses;
   const planted=win(f,110,122,143,149);
   for(const j of [0,1])place(red,0,j,j?117:144,140.4,j?6:0,planted);
   const w=win(f,125,131,164,169);
   const front=207-51*ramp(f,132,141)-14*ramp(f,146,151)-24*ramp(f,157,162);
   const rear=233-62*ramp(f,137,146)-23*ramp(f,151,157)-17*ramp(f,162,168);
   const lead=wave(f,132,141)+wave(f,146,151)+wave(f,157,162);
   const push=wave(f,137,146)+wave(f,151,157)+wave(f,162,168);
   place(white,1,0,front,140.4-7*lead,4+12*lead+17*ramp(f,147,156),win(f,125,131,162,166));
   place(white,1,1,rear,140.4-7*push,14+17*push+13*ramp(f,142,151),w);
 }
}
// The mat is at y=141. Measure support at the drawn outline, not at the
// skeleton centre. In a bridge the pelvis rises around the planted scapula.
const seatY=131.6, kneeY=135.6;
function matBlend(R,H,p,q,w){
 const out=mixPose(R,H,p,q,w);
 if(w>0){
   out.matContact=mix(p.matContact||0,q.matContact||0,w);
   if(w>.45){
     out.handGrip=q.handGrip;
     out.expression=q.expression;out.hurt=q.hurt;
   }
 }
 return out;
}
function shinPlant(R,H,p,j,kx,ky=kneeY,pitch=33){
 const [,length]=R.legLens(H);
 R.setSoleClean(p,j,[0,139.5],pitch);
 const [offset,y]=p.ankles[j];
 const x=kx-p.d*Math.sqrt(Math.max(0,length*length-(ky-y)**2))-offset;
 leg(R,H,p,j,[x,139.5],pitch);
}
// Locate the pelvis on the arc described by a planted knee. Drive the blow
// with rib rotation. Raising a glove cannot lift either shin or the defender.
function mounted(R,H,kx,theta,lean,tilt,yaw,d){
 const [L]=R.legLens(H);
 const rest=stance(R,H,0,0,lean,tilt,yaw,d),root=rest.roots[0];
 const x=kx-root[0]-d*L*Math.sin(theta*R.rad),y=kneeY-root[1]-L*Math.cos(theta*R.rad);
 const a=stance(R,H,x,y,lean,tilt,yaw,d);
 shinPlant(R,H,a,0,kx);
 leg(R,H,a,1,[kx-d*30.5,139.5],30);
 a.matContact=1;
 return a;
}
function matPair(R,h,s,f,[i,go,hit,up,out,c,kind]){
 const j=1-i,d=i?-1:1,age=f-hit,span=out-up;
 const w=win(f,hit-5,hit,up+span*.22,up+span*.72);
 if(!w)return;
 const rail=kind===1;
 const {b,reply}=s.rush;
 const t=b.kind==='pound'?f-b.frame:100;
 const load=win(t,-12,-6,-4,0),whip=win(t,-4,0,2,11);
 const path=win(t,-12,-6,0,12),near=b.hand===0;
 const block=reply==='guard',miss=reply==='evade';
 const dodge=miss?win(t,-9,-1,4,13):0;
 const recoil=win(t,0,2,3,10)*(miss?0:block?.36:1);
 const fold=win(f,hit-1,hit+2,hit+3,hit+10);
 const slip=ramp(age,0,8),release=ramp(f,up-2,up+span*.48);
 const breathe=Math.sin((age+kind*9)*.108);
 const edge=c-d*(rail?1.6:3.7)*(1-slip);
 const x=edge+d*(.75*recoil-1.9*release-3*dodge);
 const curl=rail?.8:1.1;
 const v=stance(R,h[j],x,seatY+.2*fold-.12*breathe+.55*dodge,
   -77+curl-1.3*recoil+5.5*dodge+19*release+.7*breathe,
   -59+4*release, .08+.14*dodge,-d);
 v.angle-=14+5*recoil-3*breathe-8*release;
 v.matContact=1;
 restSkull(R,v,(1-release)*(1-dodge)*(.81+.19*fold-.26*guardLift(t,block)));
 v.expression=recoil>.4||fold>.25?'hurt':'fierce';v.hurt=Math.max(fold*.58,recoil);
 // A braced heel and a flexing outside leg. The hooked foot arrives late.
 const catchLeg=win(age,-4,-1,0,10);
 leg(R,h[j],v,0,[c-d*(32-13*release),139-5*catchLeg-4*wave(f,up,up+span*.4)],-11+14*release);
 leg(R,h[j],v,1,[c-d*(16-12*release),139.8-10*catchLeg-2.3*recoil],5);
 const kx=c-d*(rail?1:2);
 const a=mounted(R,h[i],kx,23+2*breathe-15*load-6*whip+5*fold+6*release,
   21+2*breathe-(near?29:block?12:35)*load+(near?14:15)*whip+8*fold-9*release,
   8+3*whip,.08-.21*whip+.15*load,d);
 a.angle+=6*load-8*whip;a.expression=whip>.15?'fierce':'stare';a.grip=.64;
 const drive=win(t,-4,0,1,10);
 const guard=win(t,-12,-4,4,12);
 const line=[edge+d*(rail?26:28),124];
 const target=block?[line[0]-d*11,112]:miss?[c+d*7,135.5]:[v.head[0]-d*6,v.head[1]-6];
 for(let n=0;n<2;n++){
   const cover=n?[v.head[0]-d*24,v.head[1]-23]:[v.head[0]+d*3,v.head[1]-18];
   const check=n?[a.shoulders[0][0]+d*(miss?1:8),a.shoulders[0][1]+(miss?1:6)]:
       block?[target[0]+d*2,target[1]+5]:miss?[v.head[0]+d*4,v.head[1]-17]:[v.head[0]-d*20,v.head[1]-12];
   const support=n?[v.head[0]-d*12,105]:[c+d*45,136.2];
   const hand=R.mix(R.mix(cover,check,guard),support,ramp(f,up-3,up+span*.18));
   reach(R,h[j],v,n,hand,1,48);
   armOnCanvas(R,h[j],v,n);
 }
 for(let n=0;n<2;n++){
   const brace=n?[v.shoulders[1][0]-d*12,v.shoulders[1][1]-9]:[c+d*3,135.8];
   const sh=a.shoulders[n],active=b.hand===n;
   const draw=n?[sh[0]+d*(block?-36:10),sh[1]-38]:[sh[0]-d*11,sh[1]-39];
   const switched=R.mix(draw,block?[v.fists[0][0]-d*2,v.fists[0][1]-6]:target,drive);
   switched[0]+=d*9*wave(t,-5,0);
   const glove=R.mix(brace,switched,active?path:0);
   reach(R,h[i],a,n,glove,1,46);
 }
 a.handGrip=[.92-(near?.81:0)*path,.78-(near?0:.66)*path];v.handGrip=[.55+.41*release,.67];
 s.poses[i]=matBlend(R,h[i],s.poses[i],a,w);
 s.poses[j]=matBlend(R,h[j],s.poses[j],v,w);
 if(w<1){
   recoverPost(R,h[i],s.poses[i]);recoverPost(R,h[j],s.poses[j]);
 }
 if(f>up){
   const p=s.poses[i],q=p.shoulders[1];
   reach(R,h[i],p,1,[q[0]+d*14,q[1]+5],win(f,up,up+span*.2,up+span*.53,up+span*.75));
 }
 // Show the lower fighter's near elbow in front of the high guard. The far
 // striking forearm used to be completely hidden behind the other torso.
 if(age>=-3)s.layers=[[i,1],[j,5],[j,26],[i,4],[i,10],[i,16],[i,32],[j,32]];
}

// Roll along the upper arm's real radius when the elbow touches the mat.
// Both forearm and glove rotate about that contact instead of stretching.
function armOnCanvas(R,H,p,n){
 const e=p.elbows[n],q=p.shoulders[n],to=p.fists[n],floor=135.6;
 if(e[1]<=floor)return;
 const l=R.dist(H.shoulders[n],H.elbows[n]),m=R.dist(H.elbows[n],H.hands[n]),k=R.dist(H.hands[n],H.fists[n]);
 const tangent=Math.sqrt(Math.max(0,l*l-(floor-q[1])**2));
 const x=q[0]+Math.sign(e[0]-q[0])*tangent;
 const a=Math.atan2(to[1]-floor,to[0]-x);
 const ray=r=>[x+Math.cos(a)*r,floor+Math.sin(a)*r];
 p.elbows[n]=[x,floor];p.hands[n]=ray(m);p.fists[n]=ray(m+k);
 p.fistAngles[n]=Math.atan2(Math.sin(a),p.d*Math.cos(a))/R.rad;
}

// Rotate about the base of the neck. The nape settles into the mat before
// the chin rolls forward again to recover guard. Keep the segment rigid.
function restSkull(R,p,w){
 if(w<=0)return;
 const l=21*p.size.torso,angle=p.lean*R.rad;
 const x=p.hip[0]+p.d*l*Math.sin(angle),y=p.hip[1]-l*Math.cos(angle);
 const r=R.dist(p.head,[x,y]);
 const a=Math.atan2(p.head[1]-y,-p.d*(p.head[0]-x));
 const goal=Math.asin(Math.max(-1,Math.min(1,(128.8-y)/r)));
 const turn=Math.min(.60,Math.max(0,goal-a))*w;
 const next=[x-p.d*Math.cos(a+turn)*r,y+Math.sin(a+turn)*r];
 p.chin=[p.chin[0]+next[0]-p.head[0],p.chin[1]+next[1]-p.head[1]];
 p.head=next;
}
const guardLift=(t,block)=>block?win(t,-10,-5,1,9):0;

function footAt(R,H,p,j,x,y,pitch,w){
 if(w<=0)return;
 const start=p.soles[j](0,0),tip=p.soles[j](5,0);
 const angle=Math.atan2(tip[1]-start[1],p.d*(tip[0]-start[0]))/R.rad;
 leg(R,H,p,j,R.mix(p.soles[j](4,2.3),[x,y],w),mix(angle,pitch,w));
}
function sitLoad(R,H,p,f,at,brace,base){
 const w=win(f,at-6,at+2,brace+1,brace+21),d=p.d;
 if(!w)return p;
 const drop=win(f,at-1,at+2,at+3,at+11);
 const fold=ramp(f,brace-8,brace+13);
 const hip=base-d*1.8*wave(f,at-4,at+19)+d*2*fold;
 const body=stance(R,H,hip,132.9+.45*drop-.4*fold,p.lean-H.lean,p.pelvis-H.pelvis,p.hipYaw||0,d);
 body.matContact=1;body.angle=p.angle;body.hurt=p.hurt;body.expression=p.expression;
 body.handGrip=[1,.5];
 for(const n of [0,1]){
   const step=n?wave(f,brace-7,brace+12):wave(f,at+8,brace-3);
   const side=n?16-11*fold:32-4*ramp(f,at+8,brace-3);
   const bounce=(n?4:7)*win(f,at-6,at-1,at+1,at+9);
   leg(R,H,body,n,[base+d*side,139.5-6*step-bounce],n?9:-9+4*fold);
   reach(R,H,body,n,n?p.fists[1]:[base-d*42,136.4],1,46);
 }
 return matBlend(R,H,p,body,w);
}
function plantSteps(R,h,r,frames,res){
 if(res==='yield'){
   for(const [i,t,brace,,x] of r.sit||[])for(let f=t+13;f<=brace+21;f++){
     const pair=frames[f].poses;
     pair[i]=sitLoad(R,h[i],pair[i],f,t+19,brace,x);
   }
   for(const [t,brace,,i] of r.downs||[])for(let f=t+15;f<=brace+21;f++){
     const pair=frames[f].poses;
     pair[i]=sitLoad(R,h[i],pair[i],f,t+21,brace,70);
   }
 }
 // Stop the walking solver from treating a long kick chamber as a running
 // stride. Catch on the rear ball, rotate the heel, then push off again.
 for(const b of r.events){
   if(!['calf','knee','front'].includes(b.kind))continue;
   const i=b.actor,H=h[i],at=b.frame,foot=frames[at].poses[i];
   const cap=b.kind==='knee'?8:10;
   const x=foot.hip[0]-foot.d*cap;
   for(let t=-11;t<=12;t++){
     const p=frames[at+t].poses[i];
     const w=win(t,-11,-6,6,12);
     const arc=wave(t,-11,-5)+wave(t,6,12);
     footAt(R,H,p,1,x,140.25,6+11*wave(t,-7,7),w);
     liftToe(R,H,p,1,arc);
   }
 }
 // A knee feint has the same fixed pivot as the kick it threatens.
 for(const [t,i] of r.lift||[]){
   const pivot=frames[t].poses[i],x=pivot.hip[0]-pivot.d*10;
   for(let f=t-13;f<=t+14;f++){
     const p=frames[f].poses[i];
     footAt(R,h[i],p,1,x,140.2,8,win(f,t-13,t-7,t+8,t+14));
     liftToe(R,h[i],p,1,wave(f,t-13,t-7)+wave(f,t+8,t+14));
   }
 }
 // Release a post only when the opposite heel can accept the hips.
 if(res==='yield'&&r.sit)holdHeel(R,h,frames,1,0,455,458,465,470,236);
 if(res==='yield'&&r.downs)holdHeel(R,h,frames,0,1,456,460,471,476,73);
 // The thrower walks through the turn and transfers from the rear toe
 // to the front foot, then to the grounded knee. Only the opponent flies.
 for(const [i,,at,,,base,k] of r.falls||[]){
   if(k===3)continue;
   if(k===1){
     holdHeel(R,h,frames,0,1,420,425,435,441,68);
     holdHeel(R,h,frames,1,1,436,441,448,454,154);
   }else{
     holdHeel(R,h,frames,1,1,420,428,436,444,235);
     holdHeel(R,h,frames,1,0,431,435,446,451,216);
   }
   for(let t=-24;t<-1;t++){
     const p=frames[at+t].poses[i],rail=k===1;
     const rear=rail?125:168,front=rail?98:194;
     footAt(R,h[i],p,1,rear,140.2,23,win(t,-24,-17,-11,-6));
     footAt(R,h[i],p,0,front,140.2,10+13*ramp(t,-9,-2),win(t,-17,-12,-4,0));
   }
 }
}

function liftToe(R,H,p,j,phase){
 if(phase<=0)return;
 const [x,y]=p.soles[j](4,2.3);
 if(y>140.2-5*phase)leg(R,H,p,j,[x,140.2-5*phase],8+10*phase);
}
function holdHeel(R,h,frames,i,j,start,from,to,end,x){
 for(let f=start;f<=end;f++){
   const p=frames[f].poses[i],w=win(f,start,from,to,end);
   footAt(R,h[i],p,j,x,140.3,8,w);
   if(Math.abs(x-p.soles[j](4,2.3)[0])>3)liftToe(R,h[i],p,j,wave(f,start,from)+wave(f,to,end));
 }
}
