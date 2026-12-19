// The corner and the clock. 320x160, 60 Hz; slots never swap, even on reverse.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';
import {PAIR_PLANES} from './partner-motion.js?v=20261219_224021_gemini';

const sat=x=>Math.max(0,Math.min(1,x));
const ramp=(x,a,b)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
const win=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));
const mix=(a,b,t)=>a+(b-a)*t;
const wave=(x,a,b)=>Math.sin(Math.PI*sat((x-a)/(b-a)));
const front=i=>[[1-i,5],[1-i,26],[1-i,32],[i,5],[i,26],[i,32]];
const wrap=i=>[[i,5],[1-i,5],[1-i,26],[i,26],[1-i,32],[i,32]];
const name=n=>'duel-jon-nga-cut-'+String(n+1).padStart(2,'0');
const make=(title,description,count,track,cues,more={})=>({title,description,count,track,cues,...more});
// Frame, actor, strike, power, limb, key pose, scripted defence, logged second.
// The times identify selected entries, not the length of an animation.
const first=[
 [0,80,188],[8,81,166],[16,95,155],[20,95,155],[29,72,132],[33,64,130],
 [43,71,145],[53,95,148],[56,95,148],[64,65,141],[73,52,108],[76,52,108],
 [86,73,153],[99,102,176],[108,123,182],[110,123,182],[122,90,172],[129,81,144],
 [137,78,130],[140,78,130],[149,54,112],[153,54,112],[163,47,115],
 [173,54,106],[178,48,112],[191,55,144],[204,82,167],[212,115,175],
 [218,136,186],[221,136,186],[230,145,197],[239,160,225],[245,174,225],
 [256,150,232],[268,138,232],[282,155,221],[290,176,226],[296,166,232],
 [306,137,218],[311,131,201],[320,120,169],[323,120,169],[334,97,176],
 [350,121,211],[360,134,230],[373,149,215],[382,134,189],[386,134,189],
 [398,110,162],[401,110,162],[408,86,152],[424,96,161],[434,106,155],[439,106,155]
];
const open69=[
 [0,72,181],[8,95,182],[16,114,171],[19,114,171],[25,91,159],[33,72,128],
 [41,75,125],[43,75,125],[51,65,135],[60,86,151],[68,100,155],[74,102,151],
 [83,93,155],[90,78,133],[96,77,125],[99,77,125],[103,73,132]
];
const op69=[
 [16,0,'straight',2,1,'존스 · 길게 한 번',null,84],
 [41,1,'body',3,0,'은가누 · 왼쪽 몸통',null,91],
 [68,1,'hook',3,1,'은가누 · 앞을 닫는 훅',null,99],
 [96,1,'straight',4,0,'1R 1:46 · 첫 다운',null,106]
];
const clips=[
 make('먼 거리의 주인','전성기 1번 · 첫 라운드의 간격이 다음 라운드에는 사라진다.',652,
 [[0,61,196],[11,79,188],[23,113,175],[25,113,175],[38,94,200],[47,77,163],[57,69,126],[62,69,126],
 [73,90,157],[83,120,182],[91,131,185],[96,131,185],[110,154,204],[112,154,204],[124,125,202],
 [130,115,180],[139,101,157],[141,101,157],[155,79,189],[170,63,166],
 [184,84,154],[187,84,154],[199,103,163],[202,103,163],[222,127,226],[237,155,224],
 [241,155,224],[256,168,251],[268,186,257],[280,190,260],[286,190,260],[298,179,241],[306,160,214],
 [311,160,214],[323,118,190],[337,98,173],[347,113,174],[359,133,189],[367,139,193],
 [379,168,246],[398,114,234],[414,90,205],[431,95,156],[434,95,156],
 [446,74,124],[449,74,124],[461,69,149],[475,78,162],[493,97,181],[500,100,164],
 [512,123,179],[524,140,187],[527,140,187],[549,113,204],[574,113,232],[602,113,246],[652,113,226]],
 [[23,0,'straight',2,1,'존스 · 긴 잽',null,4],[57,1,'upper',3,1,'은가누 · 뒷손을 올린다',null,16],
 [91,0,'body',2,1,'팔 아래로 짧게',null,19],[110,0,'elbow',3,0,'접히며 짧게',null,20],[139,1,'straight',3,0,'빠지던 턱에',null,22],
 [184,0,'front',3,0,'신장보다 먼 거리',null,70],[199,0,'straight',2,1,'뒤따라오는 잽',null,71],
 [237,0,'calf',2,0,'존스 · 다리로 거리를 잰다',null,90],[280,0,'calf',3,0,'앞발을 한 번 더 묶는다',null,107],[306,1,'body',3,0,'뒤를 막는다',null,117],
 [347,0,'upper',2,1,'안으로 주먹을 올린다',null,246],[367,0,'elbow',3,0,'어깨가 따라온다',null,248],
 [431,1,'straight',3,1,'2R · 이번엔 은가누가 먼저',null,305],[446,1,'body',3,0,'반걸음만 따라간다',null,309],
 [497,0,'straight',2,1,'빈자리로 잽','slip'],[524,1,'hook',4,1,'2R 2:10 · 돌아오는 길에서',null,430]],
 {ko:[524,28,1],stop:563,flash:[110,524],notes:[[390,'라운드 전환 · 14 대 5']],feints:[[163,0],[477,1]]}),
 make('철주가 사라진 쪽','거리 연구 · 은가누가 바깥길을 막고 존스가 낮게 빠져나온다.',576,
 [[0,124,232],[16,107,190],[28,98,159],[31,98,159],[46,76,167],[59,87,155],[63,87,155],[81,66,147],[95,73,144],
 [108,69,119],[112,69,119],[127,46,107],[135,45,107],[146,43,94],[149,43,94],[162,34,115],
 [175,36,99],[182,48,86],[188,79,63],[194,126,53],[202,150,62],[212,143,79],[224,144,87],[227,144,87],
 [239,166,88],[252,189,121],[261,185,130],[268,185,130],[282,203,151],[284,203,151],
 [299,248,167],[310,251,192],[320,250,194],[322,250,194],[336,253,184],[351,230,166],[356,230,166],
 [365,221,149],[381,228,164],[392,222,159],[407,212,171],[411,194,190],[416,158,226],[425,132,244],
 [438,156,237],[449,178,230],[452,178,230],[465,187,234],[468,187,234],[477,174,240],
 [490,160,218],[495,160,218],[506,138,213],[522,127,188],[525,127,188],[537,107,200],[556,94,212],[576,121,207]],
 [[28,0,'straight',2,1,'긴 손을 받는다','block'],[59,0,'front',3,0,'중앙으로 밀어낸다'],
 [108,1,'body',3,0,'은가누 · 먼저 밟은 출구'],[146,1,'upper',4,1,'어깨 사이의 빈틈'],
 [180,1,'hook',4,0,'존스가 몸을 낮춰 통과','slip'],[224,0,'straight',3,1,'반대편 앞손'],
 [261,1,'straight',3,1,'철주 옆에서 가드','block'],[282,1,'hook',4,0,'들어올 때 걸리는 왼손'],
 [320,0,'elbow',3,0,'존스 · 어깨를 접고'],[351,0,'calf',3,0,'앞발이 늦는다'],
 [404,0,'straight',2,1,'은가누 · 뻗은 손 바깥','slip'],[449,1,'upper',4,0,'짧은 어퍼컷'],
 [465,0,'elbow',3,0,'팔을 접는 존스','block'],[490,1,'body',3,1,'돌아오며 몸통'],[522,0,'front',3,0,'한 걸음 되찾기']],
 {turns:[[192,420],[195,418]],pass:[[186,0],[412,1]],flash:[282,449],feints:[[79,1],[377,0]],notes:[[186,'왼쪽 철주 탈출'],[412,'은가누가 돌아선다']]}),
 make('펀치 대신 남은 손','밀착 연구 · 첫 진입을 버틴 은가누가 돌아서며 위를 차지한다.',510,
 [[0,54,191],[12,79,181],[25,108,173],[28,108,173],[46,115,196],[56,139,205],[68,147,199],[73,147,199],
 [85,149,210],[97,164,207],[105,166,206],[120,178,216],[136,173,221],[149,162,205],[166,135,191],[178,112,176],
 [186,112,172],[200,133,187],[202,133,187],[217,131,206],[230,153,207],[235,153,207],[249,174,218],[261,180,210],
 [287,154,192],[310,135,147],[383,138,156],[422,128,165],[464,113,187],[483,136,203],[485,136,203],[510,133,241]],
 [[25,0,'calf',3,0,'바깥에서 발을 세운다'],[68,1,'hook',3,0,'들어오는 앞손을 막는다','block'],
 [186,1,'straight',3,1,'분리하는 순간'],[200,1,'upper',4,0,'주먹 하나만큼의 공간'],
 [230,0,'straight',2,1,'존스의 재확인','block'],[310,1,'slam',4,0,'은가누가 위를 잡는다'],
 [358,1,'pound',3,0,'허리에서 손을 뺀다','block'],[483,0,'front',3,0,'다시 선 뒤 거리 회복']],
 {stuff:[[90,164,0],[243,272,1]],falls:[[1,255,310,386,455,137,2]],flash:[310],notes:[[110,'존스 진입 · 은가누가 골반을 뺀다'],[277,'허리를 되잡는다']]}),
 make('손으로 한 번, 발로 한 번','전성기 69번 · 1라운드 두 번의 다운과 서로 다른 기상.',540,
 [...open69,[117,54,123],[139,48,117],[161,51,119],[183,69,135],[201,67,158],[218,87,187],[238,135,211],[252,152,209],[255,152,209],[269,151,232],
 [283,171,235],[293,177,232],[296,177,232],[307,163,216],[310,163,216],[321,133,197],[339,118,177],[365,117,179],[398,125,186],[421,119,201],
 [438,127,191],[451,125,178],[455,125,178],[472,142,200],[476,142,200],[493,139,217],[519,95,234],[540,100,216]],
 [...op69,[252,0,'straight',2,1,'존스가 간격을 되찾는다',null,232],[293,0,'body',3,0,'안으로 들어오는 순간',null,243],
 [307,1,'hook',4,1,'1R 4:04 · 두 번째 다운',null,244],[451,1,'straight',3,0,'은가누가 한 발 쫓는다',null,255],
 [472,0,'straight',2,1,'다시 뻗은 긴 앞손',null,256]],
 {downs:[[96,140,203,0],[307,364,421,1]],flash:[96,307],notes:[[126,'손으로 매트를 받는다'],[224,'경기 시간 이동'],[349,'무릎이 먼저 돌아온다'],[420,'두 발로 선다']]}),
 make('마지막 17초','전성기 69번 · 2라운드에는 풀린 손이 3라운드에는 남는다.',745,
 [[0,97,199],[19,127,195],[27,134,194],[30,134,194],[48,106,160],[53,106,160],[67,114,163],[71,114,163],[84,130,171],
 [105,157,197],[134,200,212],[173,199,212],[223,200,212],[252,187,218],[295,156,224],[312,137,209],[325,156,216],[331,156,216],
 [347,155,250],[374,133,232],[389,127,184],[393,127,184],[407,103,155],[411,103,155],[432,81,149],
 [452,87,162],[471,112,157],[493,129,167],[522,182,196],[553,186,197],[587,186,197],[657,186,197],[693,186,197],[745,152,215]],
 [[27,0,'straight',2,1,'2R · 열린 쪽으로',null,487],[48,1,'hook',3,1,'짧게 맞받는다',null,488],[67,0,'elbow',3,0,'안에서 되돌린다',null,494],
 [134,0,'slam',3,0,'2R 3:49 · 첫 제압',null,529],[178,0,'pound',3,0,'한쪽 어깨를 비운다',null,564],[203,0,'pound',2,1,'방향을 바꾼다',null,566],
 [229,0,'pound',3,0,'손을 거두며 빠진다',null,567],[325,0,'straight',2,1,'다시 앞손',null,585],
 [389,1,'straight',3,0,'3R · 은가누가 밀어낸다',null,759],[407,1,'body',3,1,'몸통으로 후속타',null,768],
 [522,0,'slam',4,0,'3R 3:21 · 같이 매트로',null,801]],
 {falls:[[0,79,134,246,302,212,1],[0,455,522,784,860,197,3]],flash:[522],tap:655,notes:[[270,'밀착이 풀린다'],[358,'3라운드'],[586,'은가누의 빈손'],[655,'3R 3:38 · 탭'],[699,'즉시 분리']]}),
 make('탭이 나오던 시각','타격전 69번 · 두 번을 버틴 뒤에도 이번에는 둘 다 서 있다.',674,
 [[0,105,173],[10,88,139],[14,88,139],[31,53,127],[57,60,137],[96,87,159],[115,127,188],[122,130,181],
 [125,130,181],[149,100,167],[182,104,173],[224,118,211],[253,146,213],[269,167,225],[272,167,225],
 [286,165,239],[298,176,233],[302,176,233],[320,180,233],[324,180,233],[342,150,266],[359,160,249],
 [371,168,239],[374,168,239],[397,166,259],[413,122,237],[431,94,221],[448,109,204],
 [461,128,188],[469,128,188],[484,112,164],[494,101,154],[498,101,154],[507,91,171],[516,121,184],
 [520,121,184],[532,124,190],[550,147,197],[553,147,197],[575,92,183],[599,92,209],[635,92,235],[674,92,222]],
 [[10,1,'straight',4,0,'1:46 첫 다운',null,106],[122,1,'hook',4,1,'4:04 두 번째 다운',null,244],
 [269,0,'front',3,0,'이번에는 선 채로',null,801],[298,0,'straight',2,1,'3R 3:38 · 아직 서 있다',null,818],
 [320,0,'hook',3,0,'옆으로 회전한다',null,821],[371,0,'calf',3,0,'다시 먼 거리',null,851],
 [461,0,'straight',2,1,'4R · 바깥으로 긴 손',null,1109],[494,1,'hook',3,0,'숙여 비운다','slip'],
 [516,0,'straight',3,0,'은가누가 버틴다',null,1132],[550,1,'upper',4,1,'4R 4:03 · 세 번째',null,1143]],
 {downs:[[10,43,100,0],[122,160,221,1]],ko:[550,32,2],stop:593,flash:[550],notes:[[236,'3라운드 · 타격전'],[420,'4라운드']]}),
 make('짚을 틈이 없다','최근 조건 69번 · 같은 첫 충돌 이후 심판의 개입이 먼저다.',252,
 [...open69,[116,50,120],[134,45,129],[149,45,159],[170,45,172],[196,45,211],[228,45,229],[252,45,212]],
 op69,{ko:[96,27,0],stop:129,flash:[96],notes:[[123,'1R 1:46 · 속행 없음'],[151,'심판이 분리한다']]}),
 make('한 번 더 일어선 1번','첫 다운 유예 1번 · 2라운드부터 최종 판정까지의 발췌.',660,
 [[0,102,182],[12,120,174],[15,120,174],[31,89,141],[36,89,141],[55,73,161],[65,78,156],
 [79,96,160],[90,114,161],[94,114,161],[107,76,149],[124,68,146],[153,72,145],[185,88,157],[208,104,181],
 [228,124,191],[249,125,181],[254,125,181],[268,99,154],[272,99,154],[285,114,170],[290,114,170],
 [305,114,186],[319,135,186],[348,162,193],[376,212,224],[397,215,224],[429,186,227],[455,154,218],
 [468,153,224],[472,153,224],[489,164,216],[494,164,216],[510,138,189],[513,138,189],
 [529,116,206],[553,87,194],[557,90,172],[568,98,155],[573,98,155],[598,82,196],[628,70,229],[660,78,246]],
 [[12,1,'straight',3,1,'2R · 은가누의 선제타',null,305],[31,1,'body',3,0,'추가 몸통',null,309],[63,0,'straight',2,1,'잽이 짧다','slip'],
 [90,1,'hook',4,1,'2R 2:10 · 첫 다운 유예',null,430],
 [249,1,'body',3,1,'2라운드 후반',null,581],[268,1,'upper',3,0,'가드 안쪽을 따라 올라간다',null,590],
 [285,0,'elbow',2,1,'존스 · 옆으로 돌려낸다',null,594],[376,0,'slam',3,0,'3R 0:11 · 첫 제압',null,611],
 [468,0,'calf',2,0,'떨어져서 앞발을 묶는다',null,622],[489,1,'body',3,0,'몸으로 압박',null,634],[510,1,'hook',3,1,'접근을 끊는다',null,637],
 [568,1,'straight',3,1,'5라운드 · 끝까지 버틴다',null,1483]],
 {downs:[[90,138,202,0]],falls:[[0,320,376,405,454,224,1]],decision:600,flash:[90,376],notes:[[229,'2라운드 후반'],[317,'3라운드'],[547,'5라운드'],[619,'판정 · 존스']]}),
 make('남은 두 초','첫 다운 유예 240번 · 첫 다운부터 두 번째 충돌까지 120프레임.',405,
 [[0,80,209],[16,128,193],[20,128,193],[32,120,173],[35,120,173],[44,103,180],
 [58,118,176],[61,118,176],[74,121,173],[78,121,173],[88,110,162],[92,110,162],[105,80,161],
 [122,85,144],[125,85,144],[140,92,149],[145,92,149],[162,99,146],[165,99,146],[181,54,136],
 [208,51,139],[223,56,128],[252,66,119],[266,77,124],[282,76,119],[286,76,119],[305,51,131],[325,51,174],[359,51,204],[405,51,219]],
 [[16,0,'front',2,0,'거리 선점',null,17],[32,1,'straight',3,0,'어깨를 따라온다',null,21],
 [58,0,'straight',2,1,'긴 앞손',null,30],[74,0,'elbow',3,0,'바깥으로',null,32],
 [88,1,'hook',3,1,'은가누 · 반격',null,42],[122,0,'straight',2,1,'자리를 바꿔 잽',null,67],
 [140,0,'body',3,0,'마지막 몸통',null,75],[162,1,'hook',4,1,'1:32 · 유예',null,92],
 [282,1,'hook',4,0,'1:34 · 두 번째 충돌',null,94]],
 {downs:[[162,211,303,1]],second:282,stop:312,flash:[162,282],notes:[[211,'일어나는 중'],[261,'아직 발이 서지 않았다']]}),
 make('앞손이 하는 세 가지 일','거리 연구 · 탐색과 밀어내기, 팔을 남겨 붙는 상황의 차이.',489,
 [[0,54,227],[23,84,204],[38,105,182],[41,105,182],[54,99,194],[67,118,195],[74,135,203],[78,135,203],[92,145,213],[107,158,236],
 [124,168,226],[133,168,226],[148,180,244],[156,194,258],[181,211,259],[184,211,259],[193,191,255],
 [203,181,232],[206,181,232],[227,125,192],[235,117,183],[244,128,177],[249,128,177],[257,140,181],
 [276,176,213],[291,189,229],[310,182,222],[328,163,204],[340,154,205],[345,154,205],[360,115,206],[371,109,180],
 [385,102,155],[387,102,155],[405,95,178],[423,112,166],[426,112,166],[440,124,187],[445,124,187],[469,131,230],[489,94,225]],
 [[38,0,'calf',2,0,'낮게 한 번'],[74,0,'front',3,0,'같은 다리로 몸통'],
 [124,0,'straight',2,1,'길게 닿은 손','block'],[181,1,'upper',3,0,'빠져나간 턱','slip'],[203,1,'straight',4,0,'발을 바꿔 파고든다'],
 [244,0,'straight',2,1,'앞손을 붙인다','block'],[340,0,'elbow',3,0,'밀착에서 돌아온 팔꿈치'],
 [385,1,'hook',3,1,'은가누의 짧은 왼손','block'],[423,0,'straight',3,1,'먼저 닿는 잽'],[440,0,'front',3,0,'다시 긴 간격']],
 {stuff:[[254,334,0]],kneeFake:103,flash:[203],notes:[[103,'세 번째에는 내려놓는다'],[272,'앞손에서 팔 싸움으로']]}),
 make('먼저 멈추는 쪽','압박 연구 · 지나친 추격과 멈춰서 받는 반격, 스위치의 빈틈.',536,
 [[0,141,256],[10,139,217],[24,126,196],[28,126,196],[44,106,170],[52,86,137],[55,86,137],
 [72,45,109],[83,46,96],[86,46,96],[97,55,91],[102,74,70],[111,109,40],[120,136,41],
 [140,151,70],[155,150,80],[158,150,80],[174,143,66],[190,161,101],[204,164,111],[208,164,111],
 [221,189,132],[226,189,132],[236,185,104],[254,158,90],[263,152,90],[272,141,89],[276,141,89],
 [287,171,121],[291,171,121],[302,202,125],[324,226,155],[339,238,174],[352,249,183],
 [363,244,175],[367,244,175],[382,223,158],[396,211,164],[399,211,164],[411,190,136],[416,190,136],
 [430,185,118],[452,202,139],[464,216,162],[469,216,162],[486,235,159],[511,241,139],[536,227,136]],
 [[24,0,'calf',3,0,'발을 내밀 때 걸리는 킥'],[52,1,'upper',3,1,'쫓으며 가드 사이로'],[83,1,'hook',4,0,'철주 앞 가드','block'],
 [97,1,'straight',3,1,'지나친 추격','slip'],[155,0,'front',3,0,'존스가 돌아서서 민다'],[204,1,'upper',4,0,'짧은 반격'],[221,0,'knee',3,0,'반격을 복부 앞에서 막는다','block'],
 [272,1,'hook',3,1,'되돌아올 때'],[287,1,'body',4,0,'가드를 올릴 때 몸통으로'],[363,0,'calf',3,0,'발을 바꾸는 순간을 잡는다'],
 [396,0,'elbow',3,0,'이번에는 은가누가 막는다','block'],[411,0,'straight',2,1,'스쳐 지나간다','slip'],
 [464,1,'upper',4,1,'서서 기다린 왼손']],
 {pass:[[102,0]],turns:[[108,900],[113,900]],feints:[[252,1],[432,1]],flash:[204,464],shift:353,notes:[[111,'은가누가 길을 놓친다'],[325,'먼저 멈춘 은가누'],[351,'발을 바꿀 때의 빈틈']]})
];

// Hand, foot and hip choice depends on which exit is available.
function build(r,n){
 const direction=(f,i)=>((r.turns&&f>r.turns[i][0]&&f<r.turns[i][1])?-1:1)*(i?-1:1);
 r.events=r.cues.map(([frame,actor,kind,power,hand,label,reply,second])=>({
  frame,actor,kind,power,hand,label,reply,second,dir:direction(frame,actor),hold:reply?1:power===4?3:2,
  sound:reply==='block'?'block':kind==='slam'?'slam':undefined}));
 const cross=f=>(r.pass||[]).reduce((v,[x,j])=>v+(j?-1:1)*win(f,x-13,x-3,x+9,x+20),0);
 const lead=n===1||n===10;
 r.sampler=createRushTrack(r.track,r.events.filter(e=>!['slam','pound'].includes(e.kind)),{
   tv:true,delayed:true,compact:false,flash:[],turns:r.turns||[[2000,9000],[2000,9000]],
   lane:(i,f)=>(i?-1:1)*cross(f)*4.7,passing:f=>Math.abs(cross(f))>.3,pivotIndex:f=>f>294?1:0,
   layers:f=>Math.abs(cross(f))>.001?front(cross(f)>0?0:1):PAIR_PLANES,
   body(i,f,res,v){
    const cadence=wave(f%42,0,42);
    const tired=n===5?ramp(f,240,490):n===7?ramp(f,296,557):0;
    const weight=i?1.3:.65;
    v.rise+=weight+(i?.76:1.57)*Math.sin(f*(i?.104:.151))+tired*(2+cadence*2);
    v.lean+=(i?1.7:-1.35)+tired*3.5+Math.sin(.086*f+i)*(i?1.1:2.1);
    v.yaw+=.089*Math.cos(f*.113+i);
    for(const [t,j] of r.feints||[]){
     const w=win(f,t-10,t-2,t+1,t+9);
     v.lean+=w*(j===i?8:-5);v.rise+=w*(i===j?4:-1);v.yaw+=w*.24;
    }
    for(const [x,j] of r.pass||[]){
     const lower=win(f,x-13,x-5,x+3,x+13);
     v.lean+=lower*(i===j?17:-6);v.rise+=lower*(i===j?12:-2);v.head-=lower*8;
    }
    const beat=r.events.find(b=>!['slam','pound'].includes(b.kind)&&b.actor===i&&b.power>=3&&f>=b.frame-14&&f<b.frame);
    if(beat){
     const anticipate=win(f-beat.frame,-14,-9,-7,-1);
     if(i){
      v.rise+=3.8*anticipate;v.lean-=8*anticipate;v.yaw-=.19*anticipate;
     }else{
      v.rise+=1.7*anticipate;v.lean-=3.5*anticipate;v.yaw+=.11*anticipate;
     }
    }

    if(r.shift&&i){const sw=win(f,328,344,358,374);v.yaw+=sw*.51;v.lean-=sw*6;}
    return r.body?r.body(i,f,res,v):v;
   },
   aim(pt,p,b){if(b.kind==='calf')pt[1]=133;if(b.reply==='slip')pt[1]=66;},
   after(R,h,ps,f,res,b){
    for(const [i,p] of ps.entries()){
     const u=.5+.5*Math.sin(.121*f),free=(1-win(f-b.frame,-14,-8,6,13))*(1-Math.abs(cross(f)));
     const d=p.d;
     if(!i){
      const L=lead?5:0;
      fist(R,h[i],p,1,[p.head[0]+d*(23+8*u+L),p.head[1]+9-3*u],free);
      fist(R,h[i],p,0,[p.head[0]+d*9,p.head[1]+12+3*u],free);
      p.grip=.68*free;
     }else{
      fist(R,h[i],p,1,[p.head[0]+d*(16+u*4),p.head[1]+7+u*3],free);
      fist(R,h[i],p,0,[p.head[0]+d*8,p.head[1]+12+u*4],free);
     }
     if(i===b.actor&&b.reply==='slip')fist(R,h[i],p,b.hand,[p.fists[b.hand][0],66],win(f-b.frame,-5,-2,1,6));
    }
   }
 });
}
clips.forEach(build);
// All four landings use their original event time. Contents are in ring space.
// [attacker's set point, opponent, frame of contact relative to the floor,
//  height gained, length of rotation, direction around the vertical axis].
const transfers={
 310:[222,179,16,15,10,1], // counter: the blue shorts change direction first
 134:[121,177,23,4,10,-1], // one planted foot, the other gets collected
 522:[91,162,21,11,11,1],  // long entry, second surge after the brief stall
 376:[124,188,18,6,9,-1]   // running return to the mat
};

export const CROWN=clips.map((r,i)=>({
 id:name(i),ko:'B'+String(i+1).padStart(2,'0')+'  '+r.title,ownerId:'jon_jones',ownerKo:'존 존스 × 은가누',tier:6,
 description:r.description,count:r.count,
 foley:[
   ...r.events.filter(b=>b.reply==='slip').map(b=>[b.frame,'whoosh']),
   ...(r.falls||[]).flatMap(([i,go,at])=>[[at-transfers[at][2]-8,'whoosh'],[at-transfers[at][2],'drive'],[at,'canvas']]),
   ...(r.downs||[]).map(([t])=>[t+20,'canvas']),
   ...(r.ko?[[r.ko[0]+r.ko[1],'canvas']]:[]),
   ...(r.second?[[r.second+24,'canvas']]:[]),
   ...(r.tap?[655,667,679].map(f=>[f,'palm']):[]),
   ...(i===1?[[153,'mesh-latch'],[167,'mesh-release']]:[]),
   ...(i===2?[[109,'drive'],[133,'body-roll']]:[]),
   ...(i===9?[[277,'palm'],[298,'body-roll']]:[]),
   ...(i===10?[[250,'shoe'],[351,'shoe'],[438,'shoe']]:[]),
   ...(r.decision?[[r.decision-8,'desk-bell']]:[]),
 ].sort((a,b)=>a[0]-b[0]),
 beats:r.events.filter(b=>b.reply!=='slip'),
 poses:[[0,r.title],...r.events.map(b=>[b.frame,b.label]),...(r.notes||[])].sort((a,b)=>a[0]-b[0])
}));

// From the glove touch to the wrist tie. The standing defender visibly puts
// his hips behind his shoulders. The frames at the two exits are not mirrored.
function shoulderBattle(R,h,s,f,[a,b,side]){
 const deep=a===90,reverse=a===243,pummel=a===254;
 const w=win(f,a,a+(deep?8:11),b-9,b),t=f-a;
 const [j,n]=s.poses;
 const pulse=deep?win(t,3,12,19,33):win(t,2,10,13,25);
 const stop=deep?win(t,15,20,29,51):0;
 const repulse=deep?win(t,31,43,45,64):reverse?win(t,4,10,18,26):0;
 const trap=pummel?win(t,12,22,39,60):0;
 const peel=pummel?win(t,29,43,49,68):0;
 const fold=pummel?win(t,53,62,70,80):0;
 const x=(j.hip[0]+n.hip[0])*.5+6*pulse-9*repulse+8*trap-7*peel;
 const pa=stance(R,h[0],x-24+3*trap-7*stop,102+(deep?16:4)*pulse+13*stop-6*pulse*stop+5*fold,
  6+(deep?27:7)*pulse+39*stop-19*pulse*stop+7*trap-16*fold,6+8*peel,.28*trap-.24*fold);
 const pb=stance(R,h[1],x+25+13*stop-5*fold+5*repulse,105+6*pulse+2*stop+6*peel,
  4+26*stop+10*repulse-8*trap+12*peel+5*fold,-6+12*stop,-.25*peel+.24*repulse);
 for(let k=0;k<2;k++){
  const hop=wave(t,k?14:2,k?24:11),hop2=wave(t,k?34:44,k?47:54);
  leg(R,h[0],pa,k,[pa.hip[0]+(k?-19-9*stop:15+4*pulse),140.4-6*(hop+hop2)],k?13+14*pulse:2);
  leg(R,h[1],pb,k,[pb.hip[0]+(k?18+15*stop:-15+10*stop),140.4-6*wave(t,k?8:16,k?19:28)-6*hop2],k?15+18*stop:4+8*pulse);
  const elbow=[pb.shoulders[k][0]-10,pb.shoulders[k][1]+(k?-5:13)];
  const left=k?[pb.head[0]-11+3*trap,pb.head[1]+9+8*trap+10*peel]:elbow;
  const hook=[pb.hip[0]-6,pb.hip[1]+(k?3:-4)];
  fist(R,h[0],pa,k,deep?R.mix(elbow,hook,Math.max(pulse,stop)):pummel?R.mix(left,[pb.shoulders[0][0]-15,pb.shoulders[0][1]+(k?5:11)],fold):hook);
  const mount=[pa.shoulders[k][0]+(k?6:2),pa.shoulders[k][1]+(k?9:0)];
  const post=k?[pa.head[0]+11,pa.head[1]-9]:[pa.shoulders[0][0]+10,pa.shoulders[0][1]-8];
  const pry=k?[pa.fists[1][0]-1,pa.fists[1][1]-4]:[pa.shoulders[0][0]+3,pa.shoulders[0][1]+10];
  fist(R,h[1],pb,k,deep?R.mix(mount,post,stop):pummel?R.mix(mount,pry,Math.max(trap,peel)):mount);
 }
 const A=mixPose(R,h[0],j,pa,w),B=mixPose(R,h[1],n,pb,w);
 if(pulse>.45||fold>.3)A.expression='fierce';
 if(stop>.3||repulse>.35||peel>.5)B.expression='fierce';
 s.poses=[A,B];
 if(w>.14)s.layers=deep&&t<44?[[1,5],[0,5],[1,26],[1,32],[0,26],[0,32]]:wrap((stop>.33||repulse>.4||peel>.49)?1:side);
}
// Re-use the same plant for the initial threat and the last burst. Resolve
// who takes a step first before the arms move, even with the effects hidden.
function punctuation(R,h,s,r,f){
 const [j,n]=s.poses;
 if(r===clips[1]){
  const pressure=win(f,147,155,161,175);
  if(pressure>0){
   const p=stance(R,h[0],39-4*pressure,106+6*pressure,-11+23*ramp(f,155,167),-6,.21);
   for(let k=0;k<2;k++){
    leg(R,h[0],p,k,[k?24:59,140.4-6*wave(f,k?159:149,k?169:160)],k?0:11);
    fist(R,h[0],p,k,k?[n.head[0]-14,n.head[1]+9]:[p.head[0]+11,p.head[1]+11]);
   }
   s.poses[0]=mixPose(R,h[0],j,p,pressure*.85);
   s.rail=pressure;
  }
 }
 if(r===clips[10]){
  const bait=win(f,229,250,253,267);
  const wait=win(f,414,425,438,452);
  const stop=win(f,244,250,253,257)+win(f,428,434,437,444);
  if(Math.max(bait,wait)>0){
   const d=n.d,w=Math.max(bait,wait);
   const p=stance(R,h[1],n.hip[0]+d*(5*bait-5*wait),103+5*stop,2+10*bait-6*wait,2,.2*stop,d);
   for(let k=0;k<2;k++){
    leg(R,h[1],p,k,[p.hip[0]+d*(k?-19:17),140.4-(k?0:6*stop)],k?12:7);
    fist(R,h[1],p,k,[p.head[0]+d*(k?19+9*bait:9),p.head[1]+(k?9:12)-2*stop]);
   }
   s.poses[1]=mixPose(R,h[1],n,p,w);
   fist(R,h[0],j,1,[j.head[0]+j.d*(23+9*wait-8*bait),j.head[1]+11],w);
  }
 }
 if(r===clips[9]){
   const hold=win(f,244,248,256,264);
   fist(R,h[0],j,1,[n.shoulders[1][0]-5,n.shoulders[1][1]-5],hold);
 }
}

// A seated knockdown is animated independently of the KO solver.
// The posting hand stays pinned until the supporting knee comes back under the hips.
function rise(R,h,s,f,[t,post,end,kind],r){
 const original=s.poses[0],d=original.d,H=h[0],l=f-t;
 const fall=sat((l-3)/17)**1.7,curl=ramp(f,post-7,post+(end-post)*.42);
 const stand=ramp(f,post+(end-post)*.37,end),free=ramp(f,post+(end-post)*.31,post+(end-post)*.75);
 const wt=win(f,t+3,t+16,end-19,end);
 const x0=kind===0? (t===96?51:t===10?55:70) : t===307?121:t===122?100:60;
 const x=x0-5*wave(l,8,33)+7*curl+7*stand;
 const y=103+26*fall-6*curl-18*stand+3*win(l,19,21,22,27)-2*wave(l,22,35);
 const lean=mix(-29,kind?-26:-46,fall)+(kind?44:64)*curl-15*stand;
 const q=stance(R,H,x,y,lean,-32*(fall-stand),.22*(kind?1:-1)*(fall-free));
 q.angle+=10*wave(l,16,32)-6*wave(l,4,17);q.matContact=fall*(1-stand);
 q.expression=l<35?'hurt':'fierce';q.hurt=.61*(1-free);
 for(let k=0;k<2;k++){
  const fold=ramp(f,post-12+(k?8:0),post+(end-post)*(k?.49:.28));
  const bx=x0+mix(k?(kind?6:15):33,k?-6:30,fold);
  const ty=140.3-(k?9:0)*Math.sin(Math.PI*fold)-wave(l,5,25)*(k?9:14);
  leg(R,H,q,k,[bx,ty],(k?20:-20)*(1-fold)+4*fold);
  const brace=[kind?x0+3:x0-27,135.5];
  const guard=[q.head[0]+(k?20:9),q.head[1]+(k?5:13)];
  const aim=k===kind?R.mix(brace,guard,free):[q.head[0]+19+8*curl,q.head[1]+9-7*curl];
  fist(R,H,q,k,aim);q.grip=.78*(1-free);
 }
 s.poses[0]=mixPose(R,H,original,q,wt);
 const a=s.poses[1],watch=win(l,6,19,post-t+6,end-t-2);
 a.angle-=watch*13;
 if(watch>.1){a.expression='fierce';fist(R,h[1],a,1,[a.head[0]-20,a.head[1]+14],watch);}
}
// Local choreography adapted from the approved mat poses. The other bout's
// shot timings, drives and cue indices are independent of this one.
const op=(x,y,deg,len,d)=>[x+d*len*Math.cos(deg*Math.PI/180),y+len*Math.sin(deg*Math.PI/180)];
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
 const coil=win(t,-14,-7,-5,0),snap=win(t,-5,0,1,10),reel=win(t,0,2,5,12);
 const lunge=wave(f,hit-air*.8,hit-air*.12);
 const x=c-d*(1-drive)*(k===3?26:33)-d*stand*(k===2?6:10)+d*land*(twist*1.8-bridge*3);
 const y=104+21*drop-roll*speed*15+recoil*3+3*land-bridge*5-21*stand;
 const pitch=-4-((k===1?72:82)+twist*1.3)*drop+sit*44+stand*34-4*reel*(mode==='yield');
 const bottom=stance(R,h[j],x,y,pitch,-(52+8*(k%2))*drop*(1-stand),.26*roll-.19*bridge,-d);
 bottom.angle+=pitch*.23+6*reel;
 bottom.matContact=land*(1-sit);
 const ax=x-d*(45-35*land+1.7*twist*land+17*sit+freed*31+3*bridge);
 const rockBase=wave(f,hit-air*.43,hit);
 const ay=106+10*load+6*rockBase+1.1*twist+10*drop+5*recoil-(mode==='guard'?13:8)*coil+4*snap+pin*4-9*freed;
 const ang=11+load*21+land*(12+3.5*twist+16*snap-(blow?.hand===1?41:46)*coil+14*pin)-freed*30-17*sit;
 const top=stance(R,h[i],ax,ay,ang,6+10*lunge+5*land,.13*twist-.25*snap,d);
 top.angle-=9*load;top.grip=.76;
 if(snap>.14)top.expression='fierce';
 if(reel>.23&&mode==='yield'){bottom.expression='hurt';bottom.hurt=reel;}
 const rock=wave(f,hit-air*.42,hit);
 for(let n=0;n<2;n++){
  const step=win(f,go+air*(n?.26:.51),go+air*(n?.4:.7),hit-4,hit+1);
  const foot=[x-d*mix(n?-12:20,(n?20:36)-bridge*4,drop)-d*(n?4:11)*rock,140.5-(n?23:13)*rock*speed-1.7*drop*(1-stand)];
  foot[0]=mix(foot[0],x-d*(n?-11:21),n?stand:sit);
  foot[1]-=(n?5:6)*wave(f,up+n*span*.50,up+span*(n?.96:.50));
  leg(R,h[j],bottom,n,foot,(n?17:-10)*rock-(n?6:28)*drop*(1-sit));
  const tx=mix(n?-17:18,n?-26:-12,land)+freed*(n?7:24);
  leg(R,h[i],top,n,[ax+d*tx,140.4-step*(n?6:0)-land*(n?2:0)],n?12+26*land:3+21*land*(1-freed));
  const grab=[bottom.hip[0]+d*(n?2:-8),bottom.hip[1]+(n?7:4)];
  let palm=R.mix(grab,[x+d*(n?19:4),n?119:135],land);
  if(pin)palm=R.mix(palm,[bottom.head[0]-d*(n?6:12),bottom.head[1]+(n?-10:6)],pin);
  const guard=mode==='guard',strike=[bottom.head[0]-d*(guard?13:6),bottom.head[1]-(guard?15:6)];
  const brace=[top.shoulders[n][0]-d*(guard?17:n?20:19),top.shoulders[n][1]-(guard?38:n?35:31)];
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
 const pins=track.map(s=>Math.abs(s.rush.t)<1||s.finger?.level>.95);
 const mask=new Array(pp.length).fill(0);
 for(let f=1;f<pp.length;f++){
  const a=pp[f-1],p=pp[f];
  if(a.d!==p.d||p.expression==='unconscious')continue;
  const fast=R.dist(a.hands[j],p.hands[j])>13||R.dist(a.elbows[j],p.elbows[j])>14;
  if(!fast)continue;
  if(track[f].rush.reply!=='evade'&&track[f].rush.t>=-2&&track[f].rush.t<=1&&track[f].rush.actor===i&&track[f].rush.b.hand===j)continue;
  for(let k=Math.max(1,f-4);k<=Math.min(pp.length-2,f+3);k++)mask[k]=1;
 }
 for(let l=0;l<(track.some(s=>s.rush.b.kind==='pound'&&s.rush.b.actor===0)?10:5);l++){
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
// All four landings use their original event time. Contents are in ring space.
// [attacker's set point, opponent, frame of contact relative to the floor,
//  height gained, length of rotation, direction around the vertical axis].
function transfer(R,h,s,f,[i,go,hit,up,out,home,k,entry]){
 const j=1-i,d=i?-1:1,t=f-hit;
 const [set,base,lead,rise,span,spin]=entry??transfers[hit],b=t+lead;
 const counter=i===1,trip=entry?entry[6]==='trip':hit===134,repeat=entry?entry[6]==='second':hit===522;
 const pre=hit-go-lead,load=ramp(b,-pre,-13),launch=sat((b+12)/12);
 const surge=launch**2*(1.78-.78*launch);
 const carried=sat(b/lead),drop=sat((t+span)/span);
 const turn=drop*(.3+.7*drop),swing=wave(b,0,lead+2);
 const strike=win(b,-4,0,1,6),pressure=win(b,-12,-1,5,lead+3);
 const wind=win(b,-20,-13,-12,-4);
 const roll=win(b,1,lead-span+2,lead-span+2,lead+3);
 const duck=win(b,-9,-1,1,8),sink=win(t,-.3,1.4,1.5,6);
 const glide=sat((t+1)/5),runout=glide*(2-glide);
 const leadIn=counter?5:trip?9:repeat?13:7;
 const hold=repeat?win(b,1,5,7,16):0;
 const L=(home-base)*d-6;
 const u=counter?carried**1.36:trip?.56*carried+.44*carried*carried:carried;
 const x=base+d*(L*u+6*runout+2.4*strike-3.6*hold);
 const y=104+2*strike-rise*roll*(1-drop*drop)+24*drop*drop+2*sink;
 const lean=trip?22:counter?30:19;
 const theta=-(k===1?73:83);
 const tilt=-5-lean*carried+(theta+5+lean)*turn+8*wind+6*strike;
 const lower=stance(R,h[j],x,y,tilt,18*spin*swing-54*turn,.26*spin*swing);
 lower.angle+=.21*tilt+5*sink;lower.grip=.45;
 const gap=counter?31:trip?39:36;
 const ax=mix(set-d*wind*leadIn*.6,base-d*gap,surge)+d*(L*u+(gap-15)*carried+6*runout+5*ramp(t,-2,2)-3*hold-7*swing*(1-turn));
 const ay=103+4*wind+(counter?13:trip?4:10)*duck+4*pressure-4*roll+12*turn+9*sink;
 const angle=6+4*load+(counter?29:trip?12:23)*pressure+8*duck+23*turn+9*sink+7*hold;
 const upper=stance(R,h[i],ax,ay,angle,7+9*spin*swing,.31*spin*swing);
 upper.angle-=11*duck;upper.grip=.97;
 const approach=win(b,-14,-5,lead-5,lead);
 const w=ramp(f,go,Math.min(go+14,hit-lead-11));
 for(let z=0;z<2;z++){
  const front=z===0,hook=trip?front:!front;
  const fold=ramp(b,hook?0:4,hook?6:lead-3);
  const sweep=win(b,hook?0:3,hook?7:lead-3,lead-2,lead+8);
  const toe=mix(base+d*(front?-15:13),x-d*(front?19:5),fold);
  const kick=mix(toe,x-d*(front?36:20),turn);
  leg(R,h[j],lower,z,[kick,140.4-sweep*(hook?23:11)-3*swing],(hook?-23:16)*sweep);
  const launchToe=set+d*(front?16:-15);
  const step=ramp(b,front?-13:-5,front?-2:3);
  const target=base-d*(front?13:gap+19);
  const planted=mix(launchToe,target,step);
  const moving=ramp(b,front?1:4,front?lead-2:lead+3);
  const post=mix(planted,ax-d*(front?12:26),moving);
  const arc=(front?wave(b,-13,-2):wave(b,-5,3))*7;
  const float=front?wave(b,2,lead-4)*7:win(t,-6,-2,0,6)*6;
  const snag=front&&trip?win(b,-1,6,10,lead-2):0;
  leg(R,h[i],upper,z,[post+d*snag*14,140.4-arc-float-snag*4],front?7+20*moving:9+23*pressure);
  const grab=[x-d*(front?7:-2),y+(counter?6:front?3:-9)];
  const meter=front?[upper.head[0]+d*12,upper.head[1]+11]:[lower.shoulders[1][0]-d*7,lower.shoulders[1][1]];
  const palm=R.mix(grab,[x+d*(front?4:19),front?133:119],turn);
  fist(R,h[i],upper,z,R.mix(meter,palm,ramp(b,counter?-10:front?-6:0,front?-1:6)));
  const brace=[upper.shoulders[z][0]-d*(z?5:12),upper.shoulders[z][1]+(z?-3:3)];
  const fallTo=hook?[x+d*19,130]:[lower.head[0]-d*14,lower.head[1]-15];
  const defence=R.mix([lower.head[0]-d*(z?21:12),lower.head[1]+11],brace,approach);
  fist(R,h[j],lower,z,R.mix(defence,fallTo,turn));
 }
 const A=mixPose(R,h[i],s.poses[i],upper,w),B=mixPose(R,h[j],s.poses[j],lower,w);
 if(b>=-9)A.expression='fierce';
 if(t>=-2||strike>.68){B.expression='hurt';B.hurt=Math.max(strike,sink);}
 B.matContact=ramp(t,-1,0);
 s.poses[i]=A;s.poses[j]=B;
 if(b>=-6)s.layers=t< -4?[[i,5],[j,5],[j,26],[j,32],[i,26],[i,32]]:[[i,5],[j,5],[j,26],[i,10],[i,16],[j,32],[i,32]];
}
function driveToFloor(R,h,s,r,f,res,fall){
 const age=f-fall[2];
 if(age>=10)return wrestle(R,h,s,r,f,res,fall);
 const rest={poses:s.poses.slice(),layers:s.layers};
 transfer(R,h,s,f,fall);
 if(age<=3)return;
 wrestle(R,h,rest,r,f,res,fall);
 const end=ramp(age,3,10);
 s.poses=s.poses.map((p,i)=>mixPose(R,h[i],p,rest.poses[i],end));
 s.layers=rest.layers;
}


function ground(R,h,s,r,f,res,fall){
 driveToFloor(R,h,s,r,f,res,fall);
 const [i,go,hit,up,out,c,k]=fall;
 if(i!==0||!r.tap||hit!==522||f<531)return;
 const [p,q]=s.poses,t=r.tap;
 const clamp=win(f,539,595,t+1,t+40),rock=wave(f,542,586);
 const beat=[t,t+12,t+24].reduce((a,x)=>a+win(f,x-7,x,x+1,x+7),0);
 const show=win(f,t-71,t-35,t+27,t+53),release=ramp(f,t+3,t+66);
 const A=R.shiftPose(p,-23*release+3*rock,5*clamp-11*release);
 const B=R.shiftPose(q,0,-5*rock);
 for(let j=0;j<2;j++){
   leg(R,h[0],A,j,[p.hip[0]-(j?27:10)+release*(j?-16:4),140.4-5*wave(f,t+9+j*17,t+26+j*17)-6*wave(f,t+44+j*16,t+60+j*16)],j?26:6);
   const anchor=[B.head[0]-(j?8:13),B.head[1]+(j?-9:6)];
   fist(R,h[0],A,j,R.mix(R.mix(A.fists[j],anchor,clamp),[A.hip[0]+(j?19:5),A.hip[1]+1],release));
   if(!j)fist(R,h[1],B,j,[B.head[0]+14,116+beat*19],show);
   else fist(R,h[1],B,j,[A.head[0]+7,A.head[1]+11],clamp);
 }
 B.handGrip=[.97,.3];B.expression=clamp>.2?'hurt':'fierce';
 s.poses=[A,B];
 s.layers=[[0,5],[1,5],[1,26],[0,10],[0,16],[1,32],[0,32]];
}
function sample(R,h,r,f,res){
 const s=r.sampler(R,h,f,res);
 punctuation(R,h,s,r,f);
 for(const st of r.stuff||[])if(f>=st[0]&&f<st[1])shoulderBattle(R,h,s,f,st);
 for(const z of r.falls||[])if(f>=z[1]&&f<z[4])ground(R,h,s,r,f,res,z);
 if(r.kneeFake&&f>=87&&f<117){
   const p=s.poses[0],w=win(f,87,98,103,117);
   leg(R,h[0],p,0,R.mix(p.soles[0](4,2.3),[p.hip[0]+14,116],w),17*w);
   const back=p.soles[1](4,2.3);
   leg(R,h[0],p,1,R.mix(back,[back[0],140.4],w),3);
   const q=s.poses[1];fist(R,h[1],q,1,[q.head[0]-11,q.head[1]-4],w);
 }
 if(r.shift&&f>=329&&f<371){
  const p=s.poses[1];for(let j=0;j<2;j++){
   const w=win(f,329+7*j,342+7*j,352+5*j,367+4*j);
   leg(R,h[1],p,j,R.mix(p.soles[j](4,2.3),[p.hip[0]+(j?-14:12),140.4-8*Math.sin(w*Math.PI)],w),4*w);
  }
 }
 if(res==='yield'){
  for(const d of r.downs||[])if(f>d[0]+3&&f<d[2])rise(R,h,s,f,d,r);
  if(r.second&&f>=262&&f<=286){
   const p=s.poses[1],q=s.poses[0],w=win(f,268,282,283,286);
   fist(R,h[1],p,0,[q.head[0]+6,q.head[1]+3],w);
  }
  const end=r.ko||[r.second||Infinity,24,1];
  const [t,span,which]=end;
  if(f>=t+4){
   const start=r.sampler(R,h,t+4,res);
   if(r.second)rise(R,h,start,t+4,r.downs[0],r);
   const presets=['KO_04_SIDE_CRUMPLE_SLEEP','KO_01_BROKEN_SPRING_SUPINE','KO_06_STANKY_FOLD_LEG'];
   s.poses[0]=buildKoCollapsePose(h[0],start.poses[0],f,t+4,t+4+span,R,presets[which]);
   const p=s.poses[1],w=ramp(f,t+17,t+53);
   for(let j=0;j<2;j++)fist(R,h[1],p,j,[p.hip[0]-(j?17:7),p.hip[1]+4*Math.sin(f*.09+j)],w);
   p.angle-=14*w;
  }
  if(r.decision){
   const w=ramp(f,r.decision-8,r.decision+37);
   for(const [i,p] of s.poses.entries())for(let j=0;j<2;j++){
    fist(R,h[i],p,j,i?[p.hip[0]-(j?13:6),p.hip[1]-5]:[p.head[0]+(j?20:-14),p.head[1]-(j?29:24)],w);
   }
  }
 }
 return s;
}
function raw(r,h,sk,f,res,R){
 const s=sample(R,h,r,f,res);
 r.perform?.(R,h,s,f,res);
 const b=r.events.reduce((a,b)=>Math.abs(a.frame-f)<=Math.abs(b.frame-f)?a:b);
 const {actor,dir,kind,power}=b,t=f-b.frame;
 const reply=b.reply==='slip'||res==='evade'?'evade':b.reply==='block'?'guard':res;
 const floor=kind==='slam',kick=['front','calf','knee'].includes(kind);
 const get=ps=>floor?[ps[1-actor].hip[0]-dir*3,135]:kind==='knee'?ps[actor].knees[0]:kick?ps[actor].soles[0](4,2.3):kind==='elbow'?ps[actor].elbows[b.hand]:ps[actor].fists[b.hand];
 const tip=get(s.poses),aim=t&&Math.abs(t)<=10?get(sample(R,h,r,b.frame,res).poses):tip;
 const accent=actor?'#ff9f49':'#7ae9ff';
 const [j,n]=s.poses;
 const down=Math.max(0,...(r.falls||[]).map(([i,a,b,c,d])=>win(f,a,b,c,d)),...(r.downs||[]).map(([a,b,c])=>win(f,a,a+25,b,c)));
 const actual=reply==='yield',hard=power===4&&actual;
 const start=r.falls?.find(z=>z[2]===b.frame);
 const transition=!!(start&&floor);
 const open=win(t,-12,-1,1,13);
 const close=hard?win(t,-7,0,2,13):0;
 const out=(r.ko||r.second)?ramp(f,(r.ko?.[0]||r.second)+4,(r.ko?.[0]||r.second)+34):0;
 const meter=transition?win(t,-40,-32,-23,-9):0;
 const pressure=(r.stuff||[]).reduce((v,[a,b])=>v+win(f,a,a+15,b-14,b),0);
 const arc=(r.pass||[]).reduce((v,[at])=>v+wave(f,at-24,at+18),0);
 const center=(j.hip[0]+n.hip[0])*.32+(j.head[0]+n.head[0])*.18+
   dir*win(t,-4,3,4,14)*(actual?(floor?6:hard?4:1.5):0);
 const space=Math.max(0,Math.abs(j.hip[0]-n.hip[0])-123)*.33;
 const view=124+space-8*open-8*close-12*down+12*out+8*arc+7*meter-10*pressure
  -(r.tap?13*win(f,574,635,684,715):0)-(r.shift?8*win(f,414,433,439,450):0);
 s.report={center,h:Math.round(sk.captionSafe?Math.max(view,139):view),timeline:f};
 const cage=s.rail>0||!!(r.pass&&f<161&&j.hip[0]<85);
 s.ga={cage,impact:floor?t:null,
  palm:r.tap&&f>=592&&f<=707?{open:win(f,592,633,684,707),tap:[655,667,679].reduce((v,z)=>v+win(f,z-7,z,z+1,z+7),0)}:null,hold:s.rail&&{x:17,y:77,lock:false,strain:s.rail,pull:4*s.rail,t:f-155},
  stop:actual&&r.stop?win(f,r.stop,r.stop+16,r.stop+33,r.stop+58):0};

 s.point=aim;s.src=f;s.screenContact=true;s.hitVictim=1-actor;s.trail=[];s.response=reply;
 s.rush={actor,b,t,dir,accent,aim,tip,weight:power===4?1:power===3?.77:.54,reply,kick,ground:floor};
 s.impactFrame=reply==='yield'&&!t&&r.flash?.includes(f)?{phase:0,mode:'bw_invert',ink:'#0d1721',accent,rim:'#fff',cx:tip[0],cy:tip[1],dir}:null;
 return s;
}
const cache=new Map();
export function playCrown(data,looks,sk,F,res,R){
 const n=Number(sk.id.slice(-2))-1,r=clips[n];
 // Both trials share the first knockdown. Keep foot support independent
 // of the two different recoveries beyond the contact frame.
 if(n===6&&Math.round(F)<=96){
  return playCrown(data,looks,{...sk,...CROWN[3]},F,res,R);
 }
 const key=[sk.id,res,...looks.flatMap(x=>[x.face,x.height,x.weight,x.muscle,x.base]),!!sk.captionSafe].join(':');
 let bank=cache.get(key);
 if(!bank){
  const h=R.restPair(data,looks);
  bank=Array.from({length:r.count},(_,k)=>raw(r,h,sk,k,res,R));
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   support(R,h[i],bank,i,j);follow(R,h[i],bank,i,j);
  }
  cache.set(key,bank);
  if(cache.size>3)cache.delete(cache.keys().next().value);
 }
 const s=bank[Math.min(r.count-1,Math.max(0,Math.round(F)))];
 return {...s,poses:s.poses.map(p=>({...p}))};
}

// Palm and mat are always the actual wrist and the original canvas.
export function crownPalm(c,scene,fx){
 const x=scene.ga?.palm;
 if(!x)return;
 const p=scene.poses[1],cuff=p.fists[0],u=x.open;
 const line=(a,b,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
 c.save();c.lineCap='round';
 for(let k=0;k<4;k++){
   const a=[cuff[0]+2,cuff[1]-1.4+1.32*k],b=[a[0]+u*(6.3-k*.42),a[1]+(k-1.25)*u*.58+1.4*x.tap];
   line(a,b,2.1,'#291922');line(a,b,1.14,k===0?'#f4ba86':'#ae674c');
 }
 line([cuff[0]+.1,cuff[1]-2],[cuff[0]+4*u,cuff[1]-4],2.1,'#412632');
 line([cuff[0]+.1,cuff[1]-2],[cuff[0]+4*u,cuff[1]-4],1.2,'#d58864');
 if(fx&&x.tap>.75){
   c.globalAlpha=(x.tap-.75)*3.5;
   for(let k=0;k<3;k++){
    line([cuff[0]+11,138-2*k],[cuff[0]+13+3*k,138-4*k],1,'#fff3bf');
   }
 }
 c.restore();
}
export function crownDetail(c,stage,out,scene,mirror){
 const {open}=scene.ga.palm;
 const u=ramp(open,.5,1);if(u<=0)return;
 const x=scene.poses[1].fists[0][0];
 c.save();c.scale(out.width/320,out.width/320);
 if(mirror){c.translate(320,0);c.scale(-1,1);}
 c.beginPath();c.moveTo(0,64);c.lineTo(89*u,64);
 c.lineTo(76*u,135);c.lineTo(0,135);c.closePath();c.clip();
 c.imageSmoothingEnabled=false;
 c.drawImage(stage,(x-24)*2,210,102,82,0,64,89,71);
 c.strokeStyle='#091123';c.lineWidth=5;c.stroke();
 c.strokeStyle='#86d0e8';c.lineWidth=1.55;c.stroke();c.restore();
}

// Shared contact solver and foot plants for the heavyweight reels.
export const ringMotion={build,raw,support,follow,leg,fist,stance,mixPose,win,ramp,wave,mix,wrap};
