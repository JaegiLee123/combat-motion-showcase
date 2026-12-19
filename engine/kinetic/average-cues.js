// One exposure sheet per pairing, in Silverback's 60 Hz source time.
// The animal looks right. Positive actor x points right on the same deck.
// Cue times refer to the obstacle, so a reaction's anticipation can
// start before it. No actor gets a separate depth or perspective scale.
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {sheets} from './silver-index.js?v=20261219_224021_gemini';
import {pose,takeById} from './average-motion.js?v=20261219_224021_gemini';
import {response,cueStart} from './average-reactions.js?v=20261219_224021_gemini';
import {chain,blend,win,clamp,length,add} from './average-math.js?v=20261219_224021_gemini';
const {abs,min,max,floor,round,hypot}=Math;
export const encounters=[];
const a=(move,x,cue=0,side=-1)=>({move,x,cue,side});
const beat=(at,kind='ground',part='palm',who=0)=>({at,kind,part,who});
const earth=(at,part='palm')=>beat(at,'ground',part);
function make(id,source,section,name,line,cast,beats=[],focus){
 const ape=take(source);
 const cue=focus??beats[0]?.at??ape.keys[2];
 const keys=[...new Set([0,...ape.keys, ...beats.map(b=>b.at),cue,ape.n-1])].sort((x,y)=>x-y);
 encounters.push({id:'vs-'+id,source,section,name,line,cast,beats,ape,n:ape.n,
   group:'실버백 연동',encounter:true,keys,thumb:cue,entry:'ready',exit:'cut'})
}
const strikes={
 swipe:['휘두르기',42,'whip','block','giveWay',150,173,150,'가슴이 뒤로 꺾이고 뒷발이 두 번에 걸쳐 균형을 잡는다.','가까운 팔을 세운 채 뒤로 한 발 밀린다.','몸을 뒤로 빼며 발을 바꾼다. 손끝이 빈자리를 지난다.'],
 rake:['되감아 치기',39,'crumple','shell','tuckBack',156,184,156,'어깨가 아래로 끌려가고 무릎이 접힌다. 한 손을 뻗고 주저하며 일어난다.','상체를 웅크려 양 장갑 사이로 얼굴을 숨긴다.','짧게 물러선 뒤 팔이 지나갈 때 한 번 더 낮춘다.'],
 ram:['어깨 밀치기',40,'seated','prop','springBack',144,152,144,'앞으로 기울던 몸이 밀려 주저앉는다. 엉덩이와 뒤꿈치가 순서대로 닿는다.','두 팔이 먼저 접히고 뒷발이 크게 물러난다.','한 발씩 땅을 밀고 뒤로 뛴다. 착지한 뒤 무릎으로 남은 무게를 받는다.'],
 scoop:['걷어올리기',44,'lifted','catchLow','pullIn',141,162,141,'두 발이 뜬 뒤 골반부터 떨어진다. 등에 남은 반동이 가라앉는다.','낮은 팔로 받아내고 상체가 늦게 젖혀진다.','양손을 가슴으로 당기고 허리를 뒤로 뺀다. 위로 솟은 손이 앞을 지나간다.']
};
for(const [key,[label,h,hit,guard,dodge,x,y,z,desc,block,miss]] of Object.entries(strikes)){
 const part=key==='ram'?'shoulder':key==='rake'?'far':'palm';
 const extra=key==='ram'?[beat(h+29,'seat','hip')]:key==='scoop'?[beat(h+47,'seat','hip'),beat(h+56,'seat','chest')]:[];
 make(key,key,'피격',label+' · 피격',desc,[a(hit,x,h)],[beat(h,'hit',part),...extra],h+6);
 make(key+'-guard',key,'가드',label+' · 가드',block,[a(guard,y,h)],[beat(h,'guard',part)]);
 make(key+'-miss',key,'회피',label+' · 회피',miss,[a(dodge,z,h)],[beat(h,'miss',part)])
}
// The world-space runs never reset to an idle mid-stride.
make('walk','walk','추격','서로 다가서기','발볼로 걷는 김평균과 너클을 짚는 실버백 사이가 천천히 좁아진다.',[a('walk2',383,0)],[],162);
make('run','run','추격','전력으로 도망치기','같은 지면에서 발구름과 네발 질주를 나란히 추적한다.',[a('run2',224,0,1)],[],89);
make('charge','charge','추격','돌진에 쫓겨 달아나기','짧은 보폭으로 앞서가다 뒤에서 빠르게 거리가 좁혀진다.',[a('run1',262,0,1)],[],106);
make('stop','stop','추격','동시에 급제동','실버백이 두 손으로 멈추는 순간 김평균도 두 발로 속도를 죽인다.',[a('brake',426,8,1)],[],47);
make('idle','idle','위협','먼저 손을 들어 제지','들숨을 지켜보다 팔을 들고 손짓을 두 차례 보낸다.',[a('signal',180,41)],[],87);
make('beat','beat','위협','가슴 소리에 귀 막기','첫 소리에 어깨가 솟고 두 손을 귀 쪽으로 올린다. 한쪽씩 손을 내린다.',[a('shieldEars',164,54)],[],82);
make('bluff','bluff','위협','달려들자 발 빼기','포효하기 전 앞손이 튀어나오면 체중을 뒤로 뺀다.',[a('peek',187,26)],[],49);
make('slam','slam','착지','땅이 울릴 때 웅크리기','두 주먹이 땅에 닿은 뒤 어깨를 움츠리고 한 걸음 밀린다.',[a('wind',191,53)],[earth(53)],60);
make('jump','jump','착지','위를 보다가 움찔','시선이 먼저 올라가고 뒷발이 내려올 때 팔이 머리를 덮는다.',[a('watchSky',176,49)],[earth(63,'foot')],49);
make('leap','leap','착지','도약 거리에서 물러서기','공중에서 두 팔이 뻗을 때 발을 빼고 앞손이 착지하자 잠시 멈춘다.',[a('giveWay',327,63)],[earth(64)],54);
make('meteor','meteor','착지','점프 강타에 몸 감싸기','팔을 들어 흙먼지를 가리고 뒤늦게 옆구리를 웅크린다.',[a('shieldSide',300,71)],[earth(71)],73);
make('chain','chain','추격','돌진 끝에 비틀거리기','긴 돌진을 보고 다가가다 멈춘다. 양손이 떨어지고 두 걸음 뒤로 밀린다.',[a('recoil',528,161)],[earth(183)],188);
make('vault','vault','추격','도약을 피해 질주','달려오던 실버백이 뛰어오르자 팔을 휘저으며 달아난다.',[a('run3',403,0,1)],[earth(136)],119);
make('brace','brace','맞대응','뻗은 팔이 막히는 순간','김평균이 앞으로 디디고 실버백의 먼 팔에 막혀 손을 회수한다.',[a('punch',152,13)],[beat(39,'parry','far')]);
make('recoil','recoil','맞대응','손을 뻗자 뒤로 휘청','김평균의 손이 닿자 실버백이 물러난다. 손이 먼저 돌아오고 고개가 따라간다.',[a('reachOut',126,17)],[beat(17,'counter','cheek')]);
make('buckle','buckle','맞대응','앞팔이 접히자 놀라서 후퇴','손이 스친 뒤 실버백의 앞팔이 풀린다. 김평균은 두 팔을 세운 채 발을 뺀다.',[a('fend',120,16)],[beat(16,'counter','cheek')]);
make('haunch','haunch','맞대응','주저앉은 상대 앞 급정지','두 손이 들리자 멈춘다. 실버백이 다시 서자 밟고 있던 자리에서 빠진다.',[a('rushStop',224,52)],[earth(46,'seat')],56);
make('rest','rest','위협','둘 다 숨 고르기','김평균은 무릎 위에 손을 짚고, 실버백은 양팔에 하중을 옮겨 거칠게 숨을 뱉는다.',[a('rest',180,8)],[],83);
make('fall','fall','회복','앞으로 쓰러져 발 피하기','앞손을 헛짚자 양발을 당기고 팔꿈치를 접어 거리를 확보한다.',[a('pullIn',175,48)],[earth(52,'body')],56);
make('down','down','회복','엎드린 상대 살피기','몸을 숙여 가슴의 움직임을 살핀다. 고개가 다시 움직이면 뒤쪽에 신호한다.',[a('checkFall',218,54)],[],81);
make('rise','rise','회복','다시 일어나자 손 거두기','일어서기 전 한 발을 내밀었다가 어깨가 들리면서 손과 발을 거둔다.',[a('peek',193,42)],[],68);
make('death','death','결말','마지막 날숨 뒤 경계 풀기','실버백의 어깨가 바닥에 닿은 뒤에도 잠시 기다린다. 마지막에 겨우 두 팔을 내린다.',[a('sag',198,34)],[earth(49,'body')],93);
make('skid','skid','결말','미끄러진 몸 앞에서 뛰어 피하기','갑자기 다가온 몸을 피해 뒤로 뛰고 흙이 가라앉은 자리에 선다.',[a('springBack',252,43)],[earth(42,'body')],44);
make('backfall','backfall','결말','두 번의 낙하에 멈칫','뒤로 주저앉고 이어 등이 떨어진다. 달려들던 김평균도 멈추며 손을 내린다.',[a('freeze',159,38)],[earth(38,'seat'),earth(61,'body')],62);
make('twist','twist','결말','어깨가 먼저 닿자 두 팔 펼치기','비껴 떨어지는 몸을 보고 뒤에 있는 사람들을 멈춰 세운다.',[a('flagBack',180,42)],[earth(48,'body'),earth(62,'seat')],53);
make('bracefall','bracefall','결말','버티던 팔이 접혀 가까이 확인','앞손이 접히는 순간을 지켜보다 조심스럽게 허리를 숙이고 주위를 확인한다.',[a('checkFall',208,76)],[earth(22),earth(70,'body')],88);
make('spent','spent','결말','안도하다 다리에 힘 풀리기','앞손에 기대던 실버백이 주저앉는다. 김평균의 어깨도 천천히 처진다.',[a('sag',161,95)],[earth(66,'seat'),earth(112,'seat')],127);


// Eleven 100-on-1 setups. The closest actors are directed individually.
// Remaining actors stay on this same X axis. Signal delay is based on
// distance along the line and each extra's deterministic timing.
function line(id,key,name,text,cast,beats,focus){
 make(id,key,'100인',name,text,cast,beats,focus);
 encounters.at(-1).lineup=true
}
line('wave','swipe','밀려오는 첫 사람','첫 사람이 밀려온다. 그 뒤는 뒷발을 빼고 반대편에서는 손을 든다.',
 [a('whip',150,42),a('giveWay',287,71),a('signal',-138,8,1)],[beat(42,'hit','palm')],56);
line('lowLine','rake','앞사람이 꺾일 때','앞에서 몸이 접히면 다음 사람은 몸을 낮추고 뒤편은 움직임을 멈춘다.',
 [a('crumple',156,39),a('shieldSide',275,54),a('rushStop',-199,47,1)],[beat(39,'hit','far')],60);
line('caught','ram','밀려난 뒤 주저앉기','첫 사람이 주저앉는 사이 다음 사람이 뒤로 뛴다. 건너편은 급히 손짓한다.',
 [a('seated',144,40),a('springBack',277,70),a('flagBack',-126,45,1)],[beat(40,'hit','shoulder'),beat(69,'seat','hip')],67);
line('scatter','scoop','공중에 뜬 사람 피하기','옆 사람이 뒤로 물러서며 떨어질 자리가 생긴다. 바닥에 닿을 때 양쪽 반응이 갈린다.',
 [a('lifted',141,44),a('springBack',309,80),a('startle',-129,32,1)],[beat(44,'hit','palm'),beat(91,'seat','hip'),beat(100,'seat','chest')],68);
line('standfast','swipe','가드 뒤의 두 번째 사람','가까운 사람이 팔로 밀림을 버티고 뒤의 사람이 반대쪽을 향해 신호한다.',
 [a('block',173,42),a('rally',315,0,1),a('peek',-153,28,1)],[beat(42,'guard','palm')],44);
line('drumLine','beat','가슴 소리에 멈춘 양쪽','한쪽은 귀를 막고 다른 쪽은 멈추라는 손짓을 보낸다. 뒤쪽은 뒤늦게 움직인다.',
 [a('shieldEars',168,54),a('startle',278,48),a('flagBack',-137,59,1),a('freeze',-258,68,1)],[],74);
line('bluffLine','bluff','동시에 다가오다 흩어지기','정면은 거리를 벌리고 반대편은 진입을 멈춘다. 실버백이 물러나자 한 사람이 먼저 살핀다.',
 [a('giveWay',187,43),a('freeze',360,47),a('rushStop',-183,47,1)],[],47);
line('tremor','slam','양쪽으로 번지는 바닥 진동','양쪽 맨 앞의 반응이 다르다. 서로 다른 박자로 몸을 낮추고 얼굴을 감싼다.',
 [a('wind',191,53),a('cower',354,33),a('shieldSide',-135,57,1),a('startle',-282,49,1)],[earth(53)],66);
line('landing','meteor','도약이 갈라놓은 대열','착지할 자리를 보고 앞사람부터 뛰어 물러선다. 뒤편은 시선을 들어 따라간다.',
 [a('springBack',269,67),a('shieldEars',465,69),a('watchSky',-121,52,1)],[earth(71)],66);
line('getUp','rise','다가왔다가 다시 멈춤','한 사람이 먼저 숙인다. 고개가 들리자 다른 쪽이 먼저 신호하고 거리를 벌린다.',
 [a('peek',191,43),a('signal',323,3),a('flagBack',-124,42,1)],[],68);
line('silence','spent','움직임이 잦아들 때','한쪽은 숨을 고르고 맞은편은 마지막 움직임을 확인한다. 멀수록 늦게 팔이 내려간다.',
 [a('sag',163,87),a('rest',278,32),a('checkFall',-196,99,1)],[earth(66,'seat'),earth(112,'seat')],130);
const phases=new Map();
function actorAt(v,f){
 const {move,cue,x,side}=v,s=takeById(move);
 const t=f-cue;
 let p;
 if(s){
   const cyclic=!s.rows;
   p=pose(move,cyclic?t:clamp(t,0,s.n-1))
 }else{
   const r=response(move);p=r[clamp(t-cueStart(move),0,r.length-1)]
 }
 return {x:x+side*p.x,y:0,z:1,side,g:p}
}
function extras(s){
 if(!phases.has(s)){
   const plans=[];
   for(const side of [1,-1]){
     const leads=s.cast.filter(v=>Math.sign(v.x)===-side);
     const edge=max(...leads.map(v=>abs(v.x)+(v.move==='springBack'?62:30)));
     for(let col=0;col<50;col++){
       const i=col+(side===1?0:50);
       if(col<leads.length){plans.push({i,lead:s.cast.indexOf(leads[col])});continue}
       const seed=((i*73+31+col*col*3)%103),offset=col-leads.length;
       const quiet=s.source==='spent'||s.source==='rise';
       const move=(quiet?['idle','rest','sag','freeze','idle']:['startle','duck','brace','guardLow','cower','slip','shieldEars','freeze'])[(i*5+seed)% (quiet?5:8)];
       const delay=(s.beats[0]?.at??s.thumb)+round(col*1.16)+seed%11;
       const start=move==='idle'?-seed:delay-({duck:20,startle:9,brace:18,guardLow:22,cower:18,rest:16}[move]||0);
       const action=a(move,-side*(edge+111+offset*102),start,side);
       plans.push({i,action,lead:-1})
     }
   }
   phases.set(s,plans)
 }
 return phases.get(s)
}
export function beatPoint(b,g,cast){
 const j=b.part==='far'?1:0;
 if(b.kind==='seat'){
   const v=cast[b.who];
   return [v.x+v.side*v.g[b.part][0],0]
 }
 if(b.kind==='ground'){
   if(b.part==='seat')return [g.x,0];
   if(b.part==='body')return [g.x+g.chest[0],0];
   if(b.part==='foot')return [g.x+g.feet[0][0],0];
   return [g.x+(g.pads[0][0]+g.pads[1][0])/2,0]
 }
 if(b.part==='shoulder')return add(g.shoulders[0],g.x+9,0);
 if(b.part==='cheek')return add(g.head,g.x+28,8);
 return add(g.pads[j],g.x+3,0)
}
// The protected hand is solved to a point in world space on the receiving
// side. The opposite palm and both foot tracks keep their own timing.
export function bind(v,mark,w,key){
 const p=v.g,[u,e,q]=p.arms[0],d=length(u,e),r=length(e,q);
 const target=[(mark[0]-v.x)*v.side-(key==='counter'?12:10),mark[1]];
 const l=chain(u,blend(q,target,w),d,r,-1,147);
 return {...v,g:{...p,id:'bound-'+key+'-'+p.id+'-'+mark.map(n=>n.toFixed(4)).join('-'),arms:[l,p.arms[1]]}}
}
export function sample(s,f,tired=false){
 if(s.relay)return s.sample(f);
 const r=rowsFor(s.ape,tired),g=r[f],cast=s.cast.map(v=>actorAt(v,f));
 const effects=s.beats.map(b=>{
   const contact=beatPoint(b,r[b.at],s.cast.map(v=>actorAt(v,b.at)));
   const t=f-b.at;
   if(['guard','counter','parry'].includes(b.kind)&&t>=-9&&t<=10){
     const w=win(t,-9,0,b.kind==='guard'?2:1,10);
     cast[b.who]=bind(cast[b.who],contact,w,b.kind)
   }
   return {...b,contact,t}
 });
 const actors=s.lineup?extras(s).map(({i,lead,action})=>({i,...(lead>=0?cast[lead]:actorAt(action,f))})):
   cast.map((v,i)=>({i,...v}));
 return {g,cast,actors,effects,ape:{x:g.x,y:0,side:1}}
}
export const pairedIds=new Set([...encounters.map(v=>v.source),...sheets.filter(s=>rowsFor(s)[0].other).map(s=>s.id)]);

