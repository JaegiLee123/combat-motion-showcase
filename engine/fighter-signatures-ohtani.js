import {sample,phaseFor,suits,ramp,batPoint} from './ohtani-motion.js?v=20261219_224021_gemini';

const labels={
  barrel:['양손 배럴 풀스윙','앞발을 짧게 모았다가 디디고, 골반을 먼저 연 뒤 배트를 반대 어깨까지 감습니다.'],
  short:['인사이드 퀵턴','짧은 디딤에서 손을 몸 안쪽에 붙인 채 빠르게 돌고 회수합니다.'],
  lift:['낮은 공 걷어 올리기','무릎과 골반을 낮추고 배럴을 손 아래로 떨어뜨린 뒤 높게 마무리합니다.'],
  drive:['투수 와인드업 드라이브','배트를 내려놓고 투구의 균형과 앞발 제동을 직선 공격으로 옮긴 게임 동작입니다.']
};
export const ohtaniSkills=Object.entries(suits).map(([id,{style,hit,count}])=>{
 const pitch=style==='drive',[ko,description]=labels[style];
 return {id,ownerId:'ohtani',ownerKo:'오타니 쇼헤이',ko:'[오타니] '+ko,description,count,tier:6,
   beats:[{kind:pitch?'straight':'hook',frame:hit,power:4,hand:0,hold:3}],
   poses:[[0,pitch?'세트 포지션':'두 손 그립'],[Math.round((hit-12)*.64),pitch?'와인드업':'뒷다리 로드'],
    [hit-10,'앞발 착지'],[hit-6,'골반 회전'],[hit-3,pitch?'팔 가속':'배럴 가속'],
    [hit,pitch?'직선 드라이브':'임팩트'],[hit+12,'팔로스루'],[count-17,'회수'],[count-1,'준비 자세']],
   afterimage:{windows:[[hit-6,hit+7]],trails:[[6,'#2364c6',.23],[3,'#34d5ff',.30],[1,'#dcf6ff',.34]]},
   slamFrames:[]};
});

function receiver(R,base,clip,reply,t,point){
 const pitch=clip.style==='drive',blocked=reply==='guard',miss=reply==='evade',clean=reply==='yield';
 const start=-clip.hit+2, end=clip.count-1-clip.hit;
 // Brace before the bat arrives. Recoil starts after contact, never in anticipation.
 const step=(blocked?21:pitch?13:clip.style==='short'?12:9)+point[0]-base.hip[0];
 const enter=step*ramp(t,start,-10), away=miss?32*ramp(t,-13,-2):0;
 const push=miss?0:blocked?10:clip.style==='short'?20:29;
 const returnAt=end-21, retract=ramp(t,returnAt,end-2);
 const snap=1-(1-ramp(t,0,13))**3;
 const travel=(enter+away+push*snap)*(1-retract);
 const hit=ramp(t,-.01,2)*(1-ramp(t,6,26));
 const fold=clean?hit:0,cover=blocked?ramp(t,-12,-3)*(1-ramp(t,9,24)):0;
 const dodge=miss?ramp(t,-13,-3)*(1-ramp(t,12,returnAt)):0;
 const bob=2*Math.sin(Math.PI*ramp(t,start,-9));
 const hip=[base.hip[0]+travel,base.hip[1]+bob+(clip.style==='lift'?2:4)*fold+2.5*cover+1.5*dodge];
 const b=R.rigBody(base,hip,-20*fold-9*dodge+cover*(3-9*hit),{headDelta:-13*fold-5*dodge});
 for(let i=0;i<2;i++){
   const home=base.soles[i](4,2.3)[0];
   const arrive=ramp(t,start+6*i,-16+6*i);
   const slip=miss?ramp(t,-14+4*(1-i),-7+4*(1-i)):0;
   const kick=ramp(t,.2+5*(1-i),9+5*(1-i));
   const back=ramp(t,returnAt+7*i,end-7+7*i);
   const h=3.6*Math.sin(Math.PI*arrive)+3.8*Math.sin(Math.PI*slip)+
     (miss?0:(blocked?2.5:5)*Math.sin(Math.PI*kick))+3.8*Math.sin(Math.PI*back);
   const X=home+(step*arrive+32*slip+push*kick)*(1-back);
   R.applyWalkLeg(b,base,i,{x:X,y:140.4-h,pitch:h*1.7,grounded:h<.45});
 }
 const open=(pitch||clip.style==='short')&&clean?ramp(t,-12,-3)*(1-ramp(t,2,13)):0;
 R.guardArms(b,base,1+dodge*4-14*open,3+cover+2*open);
 if(blocked&&cover>0){
   const fist=[point[0]+(pitch?-.85:-2.2)+travel-step,point[1]-1];
   const palm=R.mix(b.fists[0],fist,cover);
   R.setFistExact(b,base,0,palm,[b.shoulders[0][0]-8,b.shoulders[0][1]+14]);
   b.expression=hit>.15?'grit':'stare';
 }else if(clean&&t>=0&&t<25){
   const reach=ramp(t,-.5,3)*(1-ramp(t,8,25));
   for(let i=0;i<2;i++){
     const sh=b.shoulders[i];
     R.setArmFlush(b,base,i,R.mix(b.hands[i],[sh[0]+(i?13:-6),sh[1]+(i?1:7)],reach),[sh[0]+(i?8:-3),sh[1]+15]);
   }
   if(t<15){b.hurt=1;b.expression='hurt';}
 }else if(miss&&t>-9&&t<13)b.expression='startle';
 return b;
}

export function playOhtani(data,looks,skill,f,reply,R){
 const clip=suits[skill.id];
 if(!clip)return null;
 const [base,b0]=R.restPair(data,looks);
 const phase=phaseFor(clip,f),t=f-clip.hit;
 const heightBias=clip.style==='lift'?0:R.clamp((91-b0.shoulders[1][1])*1.24,-5,13);
 const cfg={style:clip.style,reply,heightBias};
 const at=v=>sample(base,v,cfg);
 const a=at(phase),touch=at(0);
 const aim=touch.batHidden?[touch.fists[0][0]+3.4,touch.fists[0][1]]:batPoint(touch,34);
 const b=receiver(R,b0,clip,reply,t,aim);
 const hit=reply==='yield'&&t>=0&&t<2;
 return {poses:[a,b],response:reply,point:aim,order:[1,0],layers:[[1,63],[0,63]],
   ohtani:{t,phase,style:clip.style,at,aim,reply},
   contact:t===0&&reply!=='evade'?{attacker:0,defender:1,frame:clip.hit,point:aim,response:reply}:null,
   defenderFlash:hit?(t?.16:.32):0};
}
