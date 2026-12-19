// Original 60 Hz matchup choreography. Jones controls the line from the left.
// Ngannou has a compact guard, a forward weight shift and the re-shot in V.
import {createPartnerSolver,PAIR_PLANES} from './partner-motion.js?v=20261219_224021_gemini';
import {mirrorRole} from './build.js?v=20261219_224021_gemini';
import {RUSH,rushPair} from './duel-jon-nga-rush.js?v=20261219_224021_gemini';

const vocab={
 show:['feint','앞손 페인트'],dip:['feint','높이 변화'],touch:['control','손목 싸움'],
 probe:['jab','긴 잽'],cross:['straight','뒷손 직선'],swing:['hook','전진 훅'],body:['body','몸통 연타'],
 rise:['upper','어퍼컷'],oblique:['oblique','거리 차단'],push:['teep','밀어차기'],heel:['spinKick','회전 뒤차기'],
 tie:['clinch','맞잡기'],elbow:['elbow','짧은 팔꿈치']
};
const cards=[];
const event=(frame,actor,kind,power,hand=0,hold=2)=>({frame,actor,kind,power,hand,hold});
const trip=(cut)=>({id:'outside-trip',cut,keys:[[0,0],[16,16],[28,23],[44,39],[56,48],[61,48],[76,58],[95,74],[109,81]],
 beats:[event(cut+28,0,'clinch',1),event(cut+56,0,'trip',4,0,5)],labels:['재진입','바깥걸이 · 매트 착지']});
const slam={id:'ground-pound',reverse:true,cut:394,
 keys:[[0,0],[22,24],[34,35],[60,60],[77,74],[82,74],[106,100],[111,100],[134,123],[138,123],[161,149],[168,149],[195,173],[209,185]],
 beats:[event(428,1,'shoot',1),event(471,1,'slam',4,0,5),event(500,1,'pound',2,0,5),event(528,1,'pound',3,1,4),event(555,1,'pound',4,0,7)],
 labels:['은가누의 재진입','들어 메치기','첫 타','두 번째','마지막 파운딩']};
const spin={id:'sig-jones-oblique-elbow',cut:486,keys:[[0,0],[26,26],[35,35],[48,47],[56,54],[65,60],[97,97]],
 beats:[event(512,0,'oblique',3),event(542,0,'elbow',4,1,5)],labels:['발로 진입 차단','돌아오는 팔꿈치']};
function card(id,ko,description,count,marks,end){
 const duel=id.startsWith('duel-');
 const poses=[[0,duel?'존 존스 vs 은가누':'긴 가드']],beats=[];
 for(const [n,[t,,,actor,mode,reply]] of marks.entries()){
  if(!mode)continue;
  const [kind,label]=vocab[mode],miss=['miss','slip'].includes(reply);
  poses.push([t,(duel?(actor?'은가누 · ':'존스 · '):'')+label+({miss:' 빗나감',slip:' 회피',block:' 가드'}[reply]||'')]);
  if(miss||mode==='show'||mode==='dip'||mode==='tie'&&marks[n-1][4]==='tie')continue;
  const power=['touch','tie'].includes(mode)?1:reply==='block'?2:['rise','swing','heel','elbow','cross'].includes(mode)?4:3;
  beats.push(event(t,actor,kind,power,['cross','body','rise'].includes(mode)?1:0,power===4?3:2));
 }
 if(end){
  if(end.cut+end.keys.at(-1)[0]+1!==count)throw Error('Invalid ending '+id);
  beats.push(...end.beats);
  end.beats.forEach((e,n)=>poses.push([e.frame,end.labels[n]]));
 }
 poses.push([count-1,end===slam||end?.id==='outside-trip'?'상위 안정':'거리 회복']);
 const def={id,ko,description,count,ownerId:'jon_jones',ownerKo:'존 존스',tier:6,poses,beats,
  slamFrames:beats.filter(b=>['slam','trip'].includes(b.kind)).map(b=>b.frame)};
 cards.push({def,marks,end,cut:end?.cut??count,beats:beats.map(b=>[b.frame,b.kind,b.power===4?1:.5])});
}

card('duel-jon-nga-range','① 세 번째는 멈추지 않는다','존스의 앞손과 앞발이 두 번 막는다. 은가누는 세 번째에 속도를 바꾼다.',542,[
 [0,86,221],[30,115,194,0,'show'],[59,127,182,0,'probe','block'],[90,111,207],
 [120,110,165,0,'oblique'],[145,108,189],[174,93,175,1,'dip'],[201,100,170,0,'push','miss'],
 [233,91,144,1,'body','block'],[264,83,141,1,'swing','miss'],[294,81,169],[325,97,215],
 [356,128,180,0,'probe','slip'],[382,123,173,1,'body'],[411,106,181,0,'show'],[442,105,198],
 [471,119,173,0,'probe','block'],[498,117,168,1,'swing'],[521,81,163],[541,70,175]
]);
card('duel-jon-nga-wall','② 철망 한 칸','은가누의 압박으로 존스가 철망까지 밀린다. 존스는 큰 훅을 흘리고 거리를 되찾는다.',568,[
 [0,133,264],[34,134,211,1,'dip'],[62,135,188,1,'cross','block'],[92,110,164,1,'body'],
 [121,83,138,1,'swing','block'],[154,58,124,0,'show'],[185,55,107,1,'swing','slip'],
 [215,60,113,0,'cross'],[248,75,158],[277,105,156,0,'push'],[311,128,198],
 [342,153,238,1,'dip'],[373,144,201,1,'cross','miss'],[408,147,202,0,'probe','block'],
 [440,151,235],[473,168,235,0,'show'],[506,172,221,0,'push'],[535,167,255],[567,145,260]
]);
card('duel-jon-nga-turn','③ 한 박자 늦은 회전','두 번은 숙여 피하고 세 번째는 물러난다. 발로 멈춰 세운 뒤 회전 팔꿈치가 돌아온다.',584,[
 [0,92,227],[30,107,185,1,'dip'],[60,97,152,1,'swing','slip'],
 [91,102,154,0,'body','block'],[125,105,199],[161,142,230,0,'show'],
 [192,153,211,0,'probe','miss'],[226,159,217,1,'dip'],
 [253,153,210,1,'swing','slip'],[285,154,209,0,'cross'],[317,151,244],
 [345,119,251],[378,115,183,1,'dip'],[409,106,160,1,'cross','block'],
 [435,89,158],[461,100,162,1,'swing','miss'],[485,122,196]
],spin);
card('duel-jon-nga-trip','④ 먼저 밀린 쪽','은가누가 밀어붙이는 방향이 한 차례 뒤집힌다. 존스가 다시 붙어 바깥걸이로 넘긴다.',566,[
 [0,121,251],[32,132,215,1,'dip'],[62,132,187,1,'cross','block'],
 [96,113,159,1,'tie'],[128,91,137,1,'tie'],[157,77,122,1,'tie'],[191,105,150,0,'tie'],
 [225,109,189],[254,139,213,0,'show'],[286,155,209,0,'cross'],[301,157,232],
 [318,151,197,1,'tie'],[351,125,171,1,'tie'],[378,110,154,0,'tie'],
 [410,119,169,0,'push'],[439,109,195],[455,116,196]
],trip(456));
card('duel-jon-nga-return','⑤ 잡는 쪽이 바뀐다','존스의 첫 시도를 버틴 은가누가 다시 파고들어 들어 메치고 상위에서 세 번 내려친다.',604,[
 [0,81,216],[38,119,204,0,'dip'],[71,150,195,0,'tie'],[105,165,209,0,'tie'],
 [136,155,210,1,'body','block'],[168,114,221],[206,124,204,0,'show'],
 [235,132,187,0,'probe','block'],[265,133,191,0,'cross','slip'],
 [296,115,168,1,'body'],[310,93,168],[326,101,153,1,'rise','block'],[357,103,197],[386,123,199,1,'dip']
],slam);

card('sig-jones-measure','앞손 싸움과 긴 잽','앞손이 한 번 만나고, 상대가 손을 거둔 틈으로 긴 잽이 따라간다.',116,[
 [0,97,206],[26,124,180,0,'touch'],[44,107,191,0,'show'],[78,137,190,0,'probe'],[98,119,209],[115,112,203]
]);
card('sig-jones-level','레벨 체인지와 카운터','낮은 진입을 보여 주고 상대의 큰 궤적 아래로 빠진 뒤 몸을 일으킨다.',122,[
 [0,93,209],[23,110,184,0,'dip'],[53,106,160,1,'swing','slip'],[82,119,174,0,'cross'],[100,126,206],[121,109,205]
]);
card('sig-jones-teep','앞손 페인트와 복부 앞차기','가드를 위로 끌어올린 뒤 긴 앞발로 간격을 다시 연다.',115,[
 [0,102,215],[27,119,184,0,'show'],[61,133,182,0,'push'],[89,130,225],[114,116,211]
]);
card('sig-jones-heel','회전 뒤차기','진입 중 등을 보이는 순간을 지나 뒤꿈치가 몸통 높이로 뻗는다.',138,[
 [0,94,201],[32,126,193,0,'show'],[73,140,195,0,'heel'],[89,151,218],[111,136,226],[137,116,215]
]);
card('sig-jones-frame','클린치 이탈 팔꿈치','밀착 뒤 벌어진 좁은 공간으로 접힌 팔이 지나간다.',123,[
 [0,92,195],[25,127,171,0,'tie'],[47,145,190,0,'tie'],[74,151,193,0,'elbow'],[91,142,227],[122,111,212]
]);
card('sig-jones-fence','철망 탈출과 반대 압박','두 번 밀렸다가 맞잡은 상태로 진행 방향을 바꿔 상대를 뒤로 밀어낸다.',173,[
 [0,115,198],[26,92,138,1,'tie'],[52,66,112,1,'tie'],[78,85,130,0,'tie'],[109,124,168,0,'tie'],
 [135,141,193,0,'push'],[157,148,231],[172,129,222]
]);
card('sig-jones-trip','바깥걸이와 상위 전환','앞손에 가드가 올라오면 낮게 다시 들어가 함께 매트로 내려간다.',175,[
 [0,99,211],[29,134,187,0,'probe'],[43,125,209],[54,116,197,0,'dip'],[64,116,196]
],trip(65));

export const JONES_DEFS=[...cards.map(x=>x.def),RUSH];
const tracks=new Map(cards.map(c=>[c.def.id,c]));
function timeOf(keys,f){
 const i=keys.findIndex(([t])=>t>=f);
 if(i<1)return i===0?0:keys.at(-1)[1];
 const [l,a]=keys[i-1],[r,b]=keys[i];
 return Math.round(a+(b-a)*(f-l)/(r-l));
}

export function sampleJones(data,looks,skill,f,beat,response,R,canonical){
 if(skill.id===RUSH.id)return rushPair(R,R.restPair(data,looks),f,response);
 const card=tracks.get(skill.id);
 if(!card)return null;
 const duel=skill.id.startsWith('duel-');
 const clip=response==='yield'?card:{...card,marks:card.marks.map(k=>{
  if(!k[4]||['tie','dip','touch','show'].includes(k[4])||k[5])return k;
  return [...k.slice(0,5),response==='guard'?'block':'miss'];
 })};
 const ending=(end,age)=>{
  const t=timeOf(end.keys,age);
  const s=canonical(end.id,t,end.reverse);
  if(end.id==='outside-trip'&&t<34){
   const a=s.poses[0],base=R.restPair(data,looks)[0];
   // The outside trip starts on a pinned lead sole and ends on the opposite support.
   if(t<=10){
    const x=t<=8?147:147+(t-8)*(a.soles[0](4,2.3)[0]-147)/2;
    R.setSoleClean(a,0,[x,t<=8?140.4:a.soles[0](4,2.3)[1]],0);
    a.knees[0]=R.anatomicalBend(a.roots[0],a.ankles[0],...R.legLens(base),a.d);
   }
   for(const [j,start,stop] of [[1,0,9],[1,14,21],[0,24,30]]){
    if(t<=start||t>=stop)continue;
    const u=(t-start)/(stop-start),ball=a.soles[j](4,2.3);
    ball[1]-=5*Math.sin(Math.PI*u);
    R.setSoleClean(a,j,ball,3);
    a.knees[j]=R.anatomicalBend(a.roots[j],a.ankles[j],...R.legLens(base),a.d);
   }
  }
  if(end.id==='outside-trip'&&t>36){
   // The knee nearest the lens folds over the rider's thigh. Keep the
   // connected calf visible from the far side as the torso rolls to the mat.
   const b=s.poses[1],u=R.ease(R.phase(t,36,49));
   const foot=b.soles[0](4,2.3);
   R.setSoleClean(b,0,R.mix(foot,[b.hip[0]-24,b.hip[1]-21],u),-40*u);
   b.knees[0]=R.anatomicalBend(b.roots[0],b.ankles[0],...R.legLens(b),b.d);
  }
  if(end===slam){
   if(t>9&&t<24){
     const p=s.poses[1],sole=p.soles[0](4,2.3);
     sole[1]-=4*Math.sin(Math.PI*(t-9)/15);
     R.setSoleClean(p,0,sole,0);
     p.knees[0]=R.anatomicalBend(p.roots[0],p.ankles[0],...R.legLens(p),p.d);
   }
   if(t>=35&&t<=73){
    const [p,b]=s.poses, u=R.ease(R.phase(t,35,44))*(1-R.ease(R.phase(t,65,73)));
    const far=[b.hip[0]+9,b.hip[1]+15];
    R.setFistExact(p,p,1,R.mix(p.fists[1],far,u),[p.shoulders[1][0]+3,p.shoulders[1][1]+19],.04);
   }
   for(const [a,b] of [[30,38],[77,86]]){
    if(t<=a||t>=b)continue;
    const lo=canonical(end.id,a,true),hi=canonical(end.id,b,true);
    const u=R.ease((t-a)/(b-a));
    for(const i of [0,1]){
     const q=s.poses[i];
     for(const k of ['hands','elbows'])q[k]=q[k].map((v,j)=>R.mix(lo.poses[i][k][j],hi.poses[i][k][j],u));
     R.syncAllWrists(q,lo.poses[i]);
    }
   }
  }
  // At a lift, keep the lifting arm behind the ribs until mat contact.
  const planes=end===slam?(t<75?[[0,5],[1,31],[0,10],[1,32],[0,48]]:[[0,1],[1,31],[0,14],[1,32],[0,48]]):
   end===spin?PAIR_PLANES:
   [[0,5],[1,5],[0,10],[1,58],[0,48]];
  if(!end.reverse)return {poses:s.poses,point:s.point||s.poses[1].hip,layers:planes,hitVictim:1};
  const poses=[mirrorRole(s.poses[1],160),mirrorRole(s.poses[0],160)];
  const point=s.point?[320-s.point[0],s.point[1]]:poses[0].head;
  return {poses,point,layers:planes.map(([i,m])=>[1-i,m]),hitVictim:0};
 };
 const sample=createPartnerSolver(R)(data,looks,ending,['range',duel?'pressure':null]);
 const scene=sample(clip,f);
 const age=f-beat.frame,actor=beat.actor||0,hit=beat.power>=3&&response==='yield';
 const point=scene.point;
 const accent=actor?'#ff8340':'#78deff';
 const impactFrame=hit&&age>=0&&age<2&&beat.power===4?
  {phase:age,mode:age?'ink_void':'bw_invert',ink:'#12152b',rim:'#fff5d7',accent,cx:point[0],cy:point[1],dir:actor?-1:1}:null;
 return {...scene,response,trail:[],impactFrame,screenContact:true,
  hitVictim:1-actor,hitstopJitter:hit&&age>=2&&age<=4?(age%2?-.55:.55):0};
}
