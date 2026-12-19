// Original sparring exercises for the two training automata, in 60 Hz drawings.
// A cue gives the two planted positions at an accent, who initiates, and the reply.
// Foot paths are independent of the glove and head paths. Empty cues move the line.
import {createPartnerSolver} from '../partner-motion.js?v=20261219_224021_gemini';
import {MYTHIC_RIG as rig} from '../mythic-skills.js?v=20261219_224021_gemini';

const scores=[
 ['measure','먼 거리의 덫','간격','주황이 길을 막는다. 청록은 두 번 멈춘 뒤 세 번째에 안으로 파고든다.',542,[
  [0,85,217],[33,111,208,1,'show'],[63,125,183,1,'probe','block'],[96,100,184],
  [129,98,155,1,'push','block'],[160,79,164],[187,95,184,0,'show'],
  [218,142,200,0,'probe','miss'],[251,147,201,1,'cross','block'],
  [282,120,211],[322,136,239,0,'dip'],[347,169,226,1,'probe','slip'],
  [372,172,226,0,'body'],[403,186,237,0,'cross','block'],[440,157,252],
  [470,162,222,1,'show'],[495,162,219,0,'rise'],[520,158,242],[541,155,253]
 ]],
 ['breakout','벽을 등지고','탈출','청록이 오른쪽 끝까지 밀어붙인다. 주황은 높이를 낮췄다가 빈틈으로 치고 나온다.',568,[
  [0,64,196],[26,125,181,0,'probe','block'],[57,148,198,0,'cross'],
  [91,165,232],[122,196,248,0,'body','block'],[149,211,264,0,'swing','slip'],
  [182,198,273,1,'show'],[219,207,262,1,'rise'],[248,182,239,1,'push'],
  [281,144,227],[324,111,193,0,'dip'],[353,115,164,0,'body','block'],
  [382,107,161,1,'cross','block'],[413,90,163],[448,94,151,0,'probe','miss'],
  [480,90,148,1,'swing'],[503,48,148],[540,76,172,1,'show'],[567,90,225]
 ]],
 ['blind','빈자리','회피','청록이 두 번 숙여 피한다. 세 번째에는 한 발 물러섰다가 회전 팔꿈치로 돌아온다.',584,[
  [0,104,205],[32,105,173,1,'show'],[58,108,163,1,'swing','slip'],
  [86,105,154,0,'rise','block'],[128,112,200],[166,139,224,0,'show'],
  [191,155,212,0,'probe','miss'],[224,162,222,1,'show'],
  [255,161,215,1,'swing','slip'],[285,165,222,0,'body'],[310,162,246],
  [344,127,240],[379,124,187,1,'dip'],[408,120,175,1,'cross','block'],
  [439,112,188],[468,122,178,1,'swing','miss']
 ],0],
 ['lock','버티는 축','균형','두 기체가 맞물린 채 바닥을 밀어낸다. 밀리던 쪽이 방향을 바꿔 균형을 무너뜨린다.',566,[
  [0,100,242],[39,124,202,1,'show'],[67,119,176,1,'cross','block'],
  [99,105,149,0,'tie'],[130,91,134,1,'tie'],[160,84,127,1,'tie'],
  [196,104,147,0,'tie'],[228,105,179],[262,135,212,0,'show'],
  [292,147,205,0,'body','block'],[321,153,197,1,'tie'],
  [349,132,175,1,'tie'],[380,110,153,1,'tie'],[417,119,173,0,'push'],
  [441,112,195]
 ],3],
 ['floor','두 번째 파도','전환','첫 돌진은 막힌다. 다시 붙을 때는 매트까지 따라가 세 번 내려친 뒤 가드를 올린다.',604,[
  [0,80,208],[42,117,204,0,'dip'],[75,149,193,0,'tie'],[108,167,210,0,'tie'],
  [136,158,212,1,'push'],[170,117,218],[207,114,188,1,'show'],
  [234,107,168,1,'probe','block'],[264,104,157,1,'swing','slip'],
  [295,97,154,0,'body'],[326,121,176,0,'rise','block'],[355,142,214],
  [388,124,205,0,'dip']
 ],9]
];

const contact=([,,,,mode,reply])=>mode&&mode!=='dip'&&mode!=='show'&&reply!=='miss'&&reply!=='slip';
const grade=kind=>({probe:.42,body:.68,cross:.81,swing:.84,push:.72,rise:.88,tie:.33}[kind]||0);
function compile([id,title,group,note,length,marks,finish],i,drills){
 const end=drills[finish],cut=end?length-end.length:length;
 const beats=marks.filter((m,n)=>contact(m)&&(m[4]!=='tie'||marks[n-1][4]!=='tie'))
  .map(([f,,,actor,kind,reply])=>[f,kind==='tie'?'tie':['rise','swing'].includes(kind)?'arc':'line',
   reply==='block'?.36:grade(kind),actor]);
 if(end)beats.push(...end.beats.map(([t,k,v])=>[cut+t,k,v,0]));
 else beats.at(-1)[2]=1;
 return {exchange:true,id,title,group,note,length,i,marks,beats,peak:beats.reduce((a,b)=>a[2]>b[2]?a:b)[0],cut,end};
}
export const exercises=drills=>scores.map((score,i)=>compile(score,i,drills));

export const partnerStudy=createPartnerSolver(rig);
