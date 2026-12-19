// EP06 • 60 Hz exposure sheets. Stage space belongs to the actors, never the camera.
// Rows: frame, human pelvis, machine pelvis. Keys are explicit load, contact and release.
import {createRushTrack} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';
import {buildKoCollapsePose} from './ko-poses.js?v=20261219_224021_gemini';
import {mirrorRole} from './build.js?v=20261219_224021_gemini';
import {canonicalSpinElbow} from './skill-backspin.js?v=20261219_224021_gemini';
import {PAIR_PLANES} from './partner-motion.js?v=20261219_224021_gemini';
const cards=[
 {key:'neo',bot:'one_x_neo',title:'① 네오 · 접히는 손바닥',
 story:'두 번 짚어 보는 손바닥을 걷어 내고, 물러서는 네오를 한 걸음 더 따라간다.',
 path:[[0,78,228],[17,98,219],[29,104,197],[42,106,157],[45,106,157],[58,89,178],[69,96,172],[85,110,171],[100,117,173],[103,117,173],[113,99,186],[128,115,185],[138,121,174],[141,121,174],[153,132,206],[165,148,219],[176,158,214],[179,158,214],[190,160,236],[197,164,232],[204,177,228],[208,177,228],[216,162,234],[237,141,229],[260,153,226],[285,144,226],[320,125,226]],
 cues:[[42,1,'straight',2,1,'손바닥을 펴 가늠한다','block'],[100,1,'body',2,0,'몸통을 밀어낸다','block'],[138,0,'body',3,0,'몸을 접어 안으로'],[176,1,'straight',2,0,'팔을 다시 뻗는다','block'],[204,0,'hook',4,0,'가드 바깥의 짧은 훅']],
 flash:[204],ko:[204,1,'KO_06_STANKY_FOLD_LEG'],test:138},
 {key:'g1',bot:'unitree_g1',title:'② G1 · 발밑 사각',
 story:'앞발로 거리를 재고 두드린다. 큰 훅 아래로 빠진 G1이 돌아서 파고들자 은가누가 깊게 앉는다.',
 path:[[0,83,231],[12,103,200],[19,113,167],[21,113,167],[31,97,164],[40,98,150],[42,98,150],[51,77,162],[59,85,168],[68,114,155],[74,147,121],[81,175,95],[88,177,98],[98,168,116],[101,168,116],[110,201,134],[117,204,140],[126,187,137],[128,187,137],[140,203,136],[148,209,140],[157,191,142],[159,191,142],[169,203,125],[176,195,124],[185,169,124],[189,169,124],[200,175,105],[216,187,102],[234,198,102],[270,171,102]],
 cues:[[19,1,'body',2,0,'복부에 첫 잽','block'],[40,1,'body',3,0,'짧은 두 번째 잽'],[68,0,'hook',3,0,'훅 밑으로 통과','slip'],[98,1,'body',3,0,'반대쪽에서 옆구리'],[126,0,'body',2,0,'낮은 앞손','block'],[157,1,'body',2,0,'마지막 진입','block'],[185,0,'upper',4,0,'무릎을 펴며 어퍼컷']],
 cross:[72],flash:[185],ko:[185,1],test:98},
 {key:'opt',bot:'optimus',title:'③ 옵티머스 · 직선의 끝',
 story:'일정한 간격의 잽 두 번. 세 번째 잽이 나올 자리를 먼저 밟고 훅을 꽂는다.',
 path:[[0,79,232],[14,104,194],[22,115,178],[25,115,178],[36,96,172],[48,101,165],[51,101,165],[65,80,167],[75,86,166],[86,102,156],[89,102,156],[101,124,189],[114,138,207],[124,154,207],[128,154,207],[139,155,234],[160,133,234],[190,145,234],[222,113,233]],
 cues:[[22,1,'straight',2,0,'일정한 간격','block'],[48,1,'straight',3,0,'두 번째 직선','block'],[86,0,'straight',3,0,'긴 앞손으로 가드 걷기'],[124,0,'hook',4,0,'잽 길이 안쪽의 훅']],
 flash:[124],ko:[124,1,'KO_04_SIDE_CRUMPLE_SLEEP'],test:86},
 {key:'fig',bot:'figure_02',title:'④ 피규어 02 · 되돌아오는 충격',
 story:'철판을 한 차례 시험한다. 오른손이 가슴판을 만나 튕겨 나간다. 반대 손으로 감싼 채 밀려난다.',
 path:[[0,73,234],[15,93,219],[28,117,177],[31,117,177],[45,103,183],[59,115,192],[72,136,190],[75,136,190],[85,140,211],[99,158,213],[102,158,213],[115,121,214],[131,114,204],[147,129,197],[155,143,196],[158,143,196],[171,111,197],[182,98,192],[201,88,181],[223,82,170],[241,81,165],[264,74,162],[301,83,154],[332,76,151],[365,83,158],[400,72,163],[436,66,152],[485,78,160]],
 cues:[[28,1,'straight',3,0,'전완으로 받아낸다','block'],[72,0,'straight',3,0,'왼손으로 거리 확인'],[99,1,'hook',3,0,'가드 위로 미는 훅','block'],[155,0,'body',4,0,'흉부 충돌과 손목 반동']],
 steel:155,flash:[155],test:72},
 {key:'ap',bot:'apollo',title:'⑤ 아폴로 · 밀어붙이는 프레임',
 story:'양팔로 공간을 좁힌다. 뒷발이 철망 가까이 밀렸을 때 은가누가 자세를 낮춰 방향을 돌린다.',
 path:[[0,85,245],[12,106,215],[23,118,177],[25,118,177],[38,92,170],[47,90,152],[50,90,152],[60,60,137],[69,54,127],[79,55,108],[82,55,108],[93,42,119],[101,51,134],[111,81,135],[114,81,135],[128,85,178],[145,109,189],[156,128,180],[159,128,180],[176,121,223],[199,99,215]],
 cues:[[23,1,'straight',3,0,'첫 걸음으로 가드를 민다','block'],[47,1,'straight',3,0,'두 번째 밀기'],[79,1,'body',3,0,'흉부 압박','block'],[111,0,'body',4,0,'낮은 역습'],[156,0,'hook',4,0,'회전하며 공간 회복']],
 flash:[156],test:111},
 {key:'h12',bot:'unitree_h1_2',title:'⑥ H1-2 · 축발과 두 높이',
 story:'하단을 건드리고, 가드가 낮아진 쪽으로 회전한다. 은가누의 전진을 긴 발로 끊는다.',
 path:[[0,68,235],[12,99,207],[22,123,183],[25,123,183],[37,103,179],[48,120,173],[51,120,173],[63,93,184],[73,110,189],[83,134,189],[86,134,189],[97,135,222],[109,143,211],[118,147,203],[122,147,203],[133,111,203],[145,116,203],[157,144,203],[161,144,203],[172,97,203],[186,82,183],[204,91,163],[227,74,185]],
 cues:[[22,1,'straight',3,0,'전진을 앞손으로 끊는다','block'],[48,1,'calf',3,0,'발목을 건드린다'],[83,0,'straight',4,0,'긴 오른손으로 재진입'],[118,1,'front',3,0,'배를 밀어낸다','block'],[157,1,'leapKick',4,0,'낮췄던 발이 위로 솟는다']],
 flash:[157],test:83},
 {key:'t8',bot:'engineai_t800',title:'⑦ T800 · 회전 뒤 빈틈',
 story:'가드를 높이고 공간을 건너간다. 엇갈린 뒤 두 번째 회전에서 팔꿈치가 가드를 끌고 발이 따라온다.',
 path:[[0,73,237],[10,93,200],[22,116,178],[25,116,178],[34,106,169],[43,110,163],[46,110,163],[56,87,187],[65,97,184],[75,125,180],[77,125,180],[88,127,211],[98,144,214],[109,161,204],[116,199,159],[121,225,138],[131,228,141],[142,204,151],[144,204,151],[154,245,169],[164,245,173],[173,223,170],[176,223,170],[188,208,135],[196,204,124],[207,180,137],[214,144,174],[221,114,209],[230,110,205],[240,129,184],[243,129,184],[253,113,195],[261,124,189],[270,137,173],[273,137,173],[282,114,173],[288,114,173],[294,118,173],[299,118,173],[314,89,173],[326,88,194],[350,88,201],[374,88,184],[414,88,196]],
 cues:[[22,1,'straight',3,0,'높은 가드','block'],[43,1,'front',3,0,'첫 발로 거리 벌리기','block'],[75,0,'hook',3,0,'턱 옆으로 큰 훅'],[109,1,'straight',3,0,'고개를 숙여 안쪽 통과','slip'],[142,1,'hook',4,0,'돌아서는 어깨를 추격'],[173,0,'straight',3,0,'다시 밀어낸다'],[207,0,'hook',3,0,'회전 바깥으로 이동','slip'],[240,0,'straight',3,0,'왼손을 밀어 넣는다','block'],[270,1,'elbow',3,0,'회전 팔꿈치로 가드 열기','block'],[294,1,'leapKick',4,0,'벌어진 틈으로 회전 발차기']],
 cross:[113,212],flash:[142,294],ko:[294,0],test:75,spin:270},

 {key:'atlas',bot:'atlas',title:'⑧ 아틀라스 · 움직이지 않는 가슴판',
 story:'좌우를 두 번 바꾸며 거리를 지운다. 은가누의 뒷손이 꽂혀도 아틀라스의 발은 움직이지 않는다.',
 path:[[0,74,239],[12,108,206],[25,123,183],[27,123,183],[39,95,171],[53,109,165],[56,109,165],[68,116,207],[77,126,210],[89,148,201],[92,148,201],[104,102,192],[119,128,172],[126,168,133],[133,205,117],[141,204,134],[152,187,134],[154,187,134],[166,179,97],[180,153,102],[182,153,102],[194,188,115],[207,174,116],[210,174,116],[222,176,91],[233,155,85],[244,128,85],[251,89,117],[260,55,144],[268,62,142],[282,90,144],[284,90,144],[296,59,136],[312,80,136],[315,80,136],[328,84,176],[342,103,184],[355,130,184],[358,130,184],[370,85,184],[383,77,185],[403,86,175],[428,77,156],[455,74,153],[470,85,162],[488,83,144],[491,83,144],[505,62,144],[526,66,141],[545,79,140],[547,79,140],[565,69,144],[579,97,153],[596,109,162],[612,112,161],[623,134,164]],
 cues:[[25,1,'front',3,0,'발바닥으로 밀어낸다','block'],[53,0,'upper',3,0,'턱 밑에서 들어 올린다'],[89,1,'hook',3,0,'발을 바꾸며 훅'],[119,1,'straight',3,1,'직선 밑을 파고든다','slip'],[152,0,'hook',4,0,'반대편에서 왼쪽 훅'],[180,1,'knee',3,0,'접근한 무릎으로 몸통 압박'],[207,0,'body',3,0,'배 앞에 가드 묶기','block'],[244,0,'hook',3,0,'바깥으로 돌아나간다','slip'],[282,1,'body',3,0,'파고들며 옆구리'],[312,0,'upper',3,0,'가슴을 열도록 가드를 든다','block'],[355,0,'body',4,0,'가슴판과 주먹이 부딪힌다'],[488,1,'front',3,0,'수비한 팔 위로 앞차기','block'],[545,1,'body',3,0,'가드 아래로 찌른다','block'],[596,1,'straight',3,0,'몸을 낮추고 등 뒤로','slip']],
 steel:355,cross:[123,248],flash:[152,355],test:53},
 {key:'boxing',bot:'atlas',title:'⑧ A · 손만 쓰면',
 story:'은가누가 거리 싸움을 고집한 별도 가정. 두 차례 공방을 바꿔도 팔이 긴 아틀라스가 빈자리를 먼저 차지한다.',
 path:[[0,71,225],[13,91,177],[23,113,166],[25,113,166],[38,114,203],[50,134,204],[62,152,206],[65,152,206],[76,126,201],[89,133,186],[91,133,186],[105,99,176],[119,117,171],[122,117,171],[136,110,194],[151,125,183],[154,125,183],[167,95,173],[173,99,178],[184,125,166],[191,168,131],[198,202,118],[209,205,126],[221,182,129],[224,182,129],[241,227,141],[253,233,159],[265,211,159],[267,211,159],[280,217,119],[294,198,144],[296,198,144],[309,237,162],[323,219,164],[326,219,164],[342,247,172],[357,222,163],[359,222,163],[371,202,117],[388,182,138],[395,146,179],[402,105,207],[414,104,193],[425,122,176],[428,122,176],[440,81,155],[455,97,151],[458,97,151],[471,91,186],[487,101,158],[490,101,158],[505,67,145],[524,79,135],[527,79,135],[539,61,153],[555,87,140],[557,87,140],[571,106,185],[588,121,174],[591,121,174],[604,91,163],[623,110,164],[626,110,164],[639,119,211],[657,127,190],[660,127,190],[674,94,178],[687,94,148],[690,94,148],[706,55,137],[733,66,159],[768,84,200]],
 cues:[[23,0,'straight',3,0,'왼손으로 거리 확인'],[62,0,'straight',3,0,'반 박자 늦게 잽','block'],[89,1,'upper',3,0,'숙인 턱 아래로 반격'],[119,0,'straight',3,0,'긴 앞손으로 명치','block'],[151,1,'upper',3,0,'빈틈에 어퍼컷'],[184,0,'hook',3,0,'안쪽 회피','slip'],[221,1,'hook',4,0,'다른 쪽에서 추격'],[265,0,'straight',3,0,'앞손으로 길을 막는다'],[294,1,'upper',3,0,'발을 따라가며 어퍼컷'],[323,1,'hook',3,0,'갈비뼈 바깥쪽으로 훅','block'],[357,0,'straight',3,0,'길게 밀어낸다'],[388,1,'hook',3,0,'다시 반대편으로','slip'],[425,1,'upper',4,0,'추격하며 턱 아래로'],[455,0,'straight',3,0,'뒤로 빼며 다시 직선'],[487,1,'upper',3,0,'아래에서 파고드는 팔'],[524,0,'straight',3,0,'왼손으로 막아 세운다','block'],[555,0,'straight',3,0,'앞손으로 한 발 더'],[588,1,'hook',3,0,'어깨를 감아 돌린다'],[623,0,'hook',3,0,'맞받아치는 훅'],[657,1,'hook',3,0,'바깥에서 누르는 훅','block'],[687,1,'hook',4,0,'중심이 무너진다']],
 cross:[188,392],flash:[221,425,687],test:89},
 {key:'future',bot:'atlas',title:'⑧ B · 태클을 막는다면',
 story:'미래를 가정한 대결. 두 발을 빼고 어깨를 눌러 진입을 끊은 다음, 일어나는 은가누를 따라간다.',
 path:[[0,69,236],[12,93,175],[22,112,167],[25,112,167],[34,72,148],[47,82,136],[50,82,136],[62,55,137],[72,80,135],[75,80,135],[89,91,181],[101,108,161],[104,108,161],[119,72,151],[134,97,141],[141,131,99],[149,170,81],[158,179,103],[170,157,103],[173,157,103],[188,199,120],[200,213,140],[211,193,139],[214,193,139],[227,183,96],[243,165,110],[246,165,110],[260,209,121],[277,185,143],[284,148,169],[291,109,205],[303,118,194],[316,137,191],[319,137,191],[334,100,179],[350,111,165],[353,111,165],[365,104,194],[383,117,178],[393,137,180],[400,148,188],[420,161,202],[437,166,207],[451,146,193],[470,124,186],[483,127,181],[485,127,181],[501,87,165],[516,93,147],[519,93,147],[531,77,147],[547,98,151],[551,98,151],[569,77,159],[590,72,164],[624,72,191],[659,72,213]],
 cues:[[22,1,'straight',3,0,'선제 진입'],[47,1,'front',3,0,'발로 거리를 강제한다','block'],[72,0,'hook',4,0,'가드 바깥으로'],[101,1,'front',3,0,'밀어내듯 앞차기'],[134,0,'hook',3,0,'피벗으로 빠진다','slip'],[170,1,'hook',4,0,'후방 추격'],[211,0,'straight',3,0,'숨을 돌린다'],[243,1,'front',3,0,'가드를 발로 밀어낸다','block'],[277,1,'straight',3,0,'바깥을 돈다','slip'],[316,1,'knee',3,0,'돌아선 쪽에서 무릎'],[350,0,'hook',3,0,'바깥에서 시야 차단','block'],[483,1,'upper',4,0,'일어나는 순간의 반격'],[516,1,'body',3,0,'회수하는 팔 아래로'],[547,1,'hook',4,0,'흔들린 발을 따라간다']],
 cross:[138,281],flash:[170,547],ko:[547,0,'KO_01_BROKEN_SPRING_SUPINE'],test:22}
];


const ramp=(t,a,b)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const catalog=new Map();
export const MACHINE_DEFS=cards.map(c=>{
 const id='duel-nga-m-'+c.key,[a=9000,z=9900]=c.cross||[], pass=i=>i===0?a:z;
 const reverse=f=>f>a&&f<z;
 const events=c.cues.map(([frame,actor,kind,power,hand,label,reply])=>({
   frame,actor,kind,power,hand,label,reply,dir:(actor?-1:1)*(reverse(frame)?-1:1),
   hold:reply?1:power===4?3:2,sound:reply==='block'?'block':undefined
 }));
 const dive=f=>c.key==='future'?pulse(f,375,396,433,467):0;
 const protect=f=>c.steel?pulse(f,c.steel+4,c.steel+21,c.key==='fig'?476:449,c.key==='fig'?502:479):0;
 const sample=createRushTrack(c.path,events,{
  delayed:true,compact:true,flash:c.flash,turns:[[a+6,z+4],[a+4,z+6]],
  pivotIndex:f=>f<(a+z)/2?0:1,
  passing:f=>Math.abs(f-a)<10||Math.abs(f-z)<10,
  lane:(i,f)=>(i?1:-1)*4.4*(pulse(f,a-13,a-3,a+8,a+16)-pulse(f,z-13,z-3,z+3,z+9)),
  layers:f=>{
   const under=f>=a-13&&f<a+16?1:f>=z-14&&f<z+16?0:null;
   return under==null?PAIR_PLANES:[[1-under,5],[1-under,26],[1-under,32],[under,5],[under,26],[under,32]];
  },
  aim(q,p,b,reply){
   if(c.key==='neo'&&b.frame===42){q[0]=p.head[0]+15;q[1]=p.head[1]+12}
   if(b.reply==='slip'){q[0]=p.hip[0]-b.dir*4;q[1]=c.key==='g1'?76:65}
   if(b.frame===c.steel&&reply==='yield'){q[0]=p.hip[0]-b.dir*10;q[1]=p.hip[1]-19}
   if(b.kind==='upper'&&c.key==='g1')q[1]-=3;
  },
  body(i,f,res,p){
   const h=c.steel,shut=protect(f),v=dive(f),brace=pulse(f,402,420,441,457);
   const beat=c.key==='g1'?.27:c.key==='neo'?.092:c.key==='fig'?.075:.143;
   p.rise+=(i?1.6:.82)*Math.sin((i?beat:.118)*f+.8);
   p.lean+=i?1.7*Math.cos(f*beat):4+2.4*Math.sin(.098*f);
   if(c.key==='g1'&&!i){
    p.rise+=8+8*pulse(f,164,176,181,186);p.lean+=6;
   }
   if(c.key==='neo'){
    const reach=pulse(f,12,32,42,56)+pulse(f,72,96,99,111);
    if(i){p.lean+=9*reach;p.rise-=3*reach}
    else{p.lean-=9*reach;p.rise+=6*pulse(f,117,128,135,142)}
   }
   if(c.key==='ap'&&i)p.lean+=7*pulse(f,9,20,81,109);
   if(!i&&c.key==='atlas')p.rise+=12*pulse(f,584,596,614,629);
   if(h&&res==='yield'&&f>h){
    const spring=pulse(f,h,h+5,h+8,h+24);
    if(i){
     const locked=pulse(f,h,h+1,h+10,h+18);
     p.lean+=locked*(4-p.lean);p.rise*=1-locked;p.head*=1-locked;
    }else{
     p.lean+=-26*spring+shut*(13+4*Math.sin(.1*f));p.rise+=shut*7;
     p.head+=shut*16;
    }
   }
   if(v){
    p.lean+=v*((i?17:34)-p.lean)+brace*6;
    p.rise+=v*((i?5:15)-p.rise)+3*brace;
    p.yaw+=v*(i?-.22:.31);p.head+=v*(i?15:-20);
   }
   if(c.ko&&i!==c.ko[1]&&f>c.ko[0]+7){
    const down=pulse(f,c.ko[0]+8,c.ko[0]+30,c.ko[0]+81,c.ko[0]+108);
    p.head+=18*down;p.lean+=down*7;
   }
   return p;
  },
  after(R,home,poses,f,res,b){
   const [man,bot]=poses,hold=res==='yield'?protect(f):0;
   const move=(i,j,to,w,low=18)=>{
    if(!w)return;
    const p=poses[i],s=p.shoulders[j],el=p.elbows[j],hand=p.hands[j];
    R.setFistExact(p,home[i],j,R.mix(p.fists[j],to,w),[s[0]-p.d*6,s[1]+low],.052);
    p.elbows[j]=R.mix(el,p.elbows[j],w);p.hands[j]=R.mix(hand,p.hands[j],w);
    R.syncAllWrists(p,home[i]);
   };
   if(c.key==='neo'&&b.actor===1)bot.grip=.97;
   if(hold){
    const angle=Math.sin(f*.17);
    move(0,0,[man.hip[0]+20,man.hip[1]-16+angle],hold);
    move(0,1,[man.hip[0]+16,man.hip[1]-11+angle],hold);
    if(hold>.25){man.hurt=.82;man.expression='hurt'}
   }
   if(c.steel&&b.frame===c.steel&&res==='yield'){
    bot.hurt=0;bot.expression=0;
    for(let j=0;j<2;j++)move(1,j,[bot.hip[0]-(j?12:3),bot.hip[1]+(j?5:9)],pulse(f,c.steel-13,c.steel-3,c.steel+5,c.steel+17));
   }
   if(c.spin&&f>=c.spin-20&&f<=c.spin+8){
    const t=f-c.spin;
    const orig=canonicalSpinElbow(home[1],f,{startX:home[1].hip[0]-195,travel:26,startF:c.spin-20,hitF:c.spin,turnFrames:11,hold:2,endF:c.spin+10,target:[man.head[0]+(res==='evade'?-13:16),man.head[1]+2],hand:1,clean:false,guard:true});
    const w=pulse(t,-20,-13,2,8);
    if(w>0){
     for(const k of ['hip','head','chin'])if(orig[k]&&bot[k])bot[k]=R.mix(bot[k],orig[k],w);
     for(const k of ['shoulders','elbows','hands','fists','roots','knees','ankles','feet'])
      for(let j=0;j<2;j++)bot[k][j]=R.mix(bot[k][j],orig[k][j],w);
     for(const k of ['turnAngle','hipYaw','chestYaw','angle','lean','pelvis']){let v=orig[k]||0;if(t>=0&&['hipYaw','chestYaw','turnAngle'].includes(k))v=Math.atan2(Math.sin(v),Math.cos(v));bot[k]=(bot[k]||0)*(1-w)+v*w;}
     for(const k of ['belt','sole0','sole1'])if(typeof orig[k]==='function'&&typeof bot[k]==='function'){
      const old=bot[k];bot[k]=(...a)=>R.mix(old(...a),orig[k](...a),w);
     }
     bot.soles=bot.soles.map((fn,j)=>(...a)=>R.mix(fn(...a),orig.soles[j](...a),w));
     bot.frontArm=orig.frontArm;bot.frontLeg=orig.frontLeg;
    }
   }
   if(c.key==='t8'&&f>=217&&f<=224){
    const heel=bot.soles[1](4,2.3),lens=R.legLens(home[1]);R.setSoleClean(bot,1,[heel[0],heel[1]-5*pulse(f,217,220,221,224)],0);bot.knees[1]=R.anatomicalBend(bot.roots[1],bot.ankles[1],...lens,bot.d);
   }
   const v=dive(f);
   if(v){
    const peel=ramp(f,427,454);
    for(let j=0;j<2;j++){
     move(0,j,[bot.hip[0]-8+j*5-12*peel,bot.hip[1]+4+j*5],v);
     move(1,j,[man.head[0]+(j?-9:4),man.head[1]+(j?8:0)],v);
    }
    const [l,r]=R.legLens(home[1]),heel=bot.soles[1](4,2.3);
    R.setSoleClean(bot,1,[heel[0]+v*16,heel[1]-5*pulse(f,380,385,386,391)-4*pulse(f,438,444,445,450)],0);
    bot.knees[1]=R.anatomicalBend(bot.roots[1],bot.ankles[1],l,r,bot.d);
   }
  }
 });
 catalog.set(id,{c,sample});
 return {id,duelPair:['ngannou',c.bot],ko:c.title,ownerId:'ngannou',ownerKo:'은가누',tier:6,description:c.story,
  count:c.path.at(-1)[0]+1,beats:events.filter(b=>b.reply!=='slip'),
  poses:[[0,c.title],...events.map(b=>[b.frame,b.label]),...(c.ko?[[c.ko[0]+36,'매트에 착지']]:[])]};
});
export function sampleMachine(data,looks,skill,f,res,R){
 const {c,sample}=catalog.get(skill.id),home=R.restPair(data,looks),s=sample(R,home,f,res);
 const {b,t}=s.rush;
 if(c.ko&&res==='yield'&&f>=c.ko[0]+6){
  const [hit,i,kind]=c.ko,at=hit+6,start=sample(R,home,at-1,res).poses[i];
  const swapped=start.d!==home[i].d;
  const fallen=buildKoCollapsePose(home[i],swapped?mirrorRole(start,160):start,f,at,at+30,R,kind);
  fallen.hurt=1;fallen.expression=f<at+6?'hurt':'unconscious';
  fallen.koSettled=f>=at+30;fallen.koBouncing=!fallen.koSettled;
  s.poses[i]=swapped?mirrorRole(fallen,160):fallen;
 }
 if(b.frame===c.spin){s.rush.b={...b,hand:1};s.point=s.rush.tip=s.poses[1].elbows[1]}
 if(Math.abs(t)<=5){const hit=sample(R,home,b.frame,res);s.rush.aim=(b.frame===c.spin?hit.poses[1].elbows[1]:hit.point).slice();s.point=s.rush.aim}
 const mid=(s.poses[0].hip[0]+s.poses[1].hip[0])/2;
 s.report={center:mid,h:Math.round((skill.captionSafe?135:124)+3*Math.sin(f*.04)-5*pulse(t,-9,0,3,14)+(c.ko?11*ramp(f,c.ko[0]+6,c.ko[0]+30):0))};
 return s;
}
export const MACHINE_CARDS=cards;




