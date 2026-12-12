// Baekdu. Native 60 Hz pose sampler. A traveling aerial arc and a separate grounded exchange.
// All travel is measured from the feet, using the defender's original muzzle line for a miss.
const beat=(frame,hand,power,hold)=>({frame,kind:hand?'straight':'hook',hand,power,hold});
const owner={ownerId:'baekdu',ownerKo:'시베리아호랑이 백두',tier:6,slamFrames:[]};
export const BAEKDU_DEFS=[
  {...owner,id:'sig-baekdu-pounce',ko:'[백두] 산등성이를 넘는 도약',count:108,
   description:'몸을 낮춰 시야에서 사라진 백두가 단숨에 솟구친다. 앞발이 내려올 때 실버백은 버틸 수 있을까?  ·  창작 야수 대결',
   beats:[beat(34,0,4,4)],
   poses:[[0,'응시'],[9,'몸을 접는다'],[16,'뒷발이 떠오른다'],[25,'꼬리로 균형 잡기'],[32,'하강'],[34,'앞발이 닿는 순간'],[40,'착지'],[53,'간격 회복'],[98,'다시 응시']],
   afterimage:{windows:[[28,35]],trails:[[3,'#b74916',.14],[1,'#ffbf56',.30]]}},
  {...owner,id:'sig-baekdu-ripple',ko:'[백두] 엇박 두 번 · 파도갈기',count:124,
   description:'먼 앞발로 짧게 거리를 지운다. 잠깐 시선을 낮춘 뒤 반대 어깨가 올라오며 큰 호가 완성된다.',
   beats:[beat(24,1,2,1),beat(57,0,4,4)],
   poses:[[0,'낮은 대치'],[12,'앞발 들기'],[24,'짧은 견제'],[34,'시선 낮추기'],[46,'반대 어깨로 이동'],[57,'반달 궤적'],[67,'뒤늦게 따라오는 꼬리'],[112,'간격 회복']],
   afterimage:{windows:[[22,25],[54,58]],trails:[[2,'#e47518',.22],[1,'#ffe3a2',.24]]}}
];
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
const ramp=(f,a,b)=>smooth(sat((f-a)/(b-a)));
const arch=(f,start,end)=>{const t=sat((f-start)/(end-start));return 4*t*(1-t)};
const bump=(f,l,m,r)=>ramp(f,l,m)*(1-ramp(f,m,r));

// Choose the elbow side before solving, so a broad arc never flips the elbow at the vertical.
function paw(R,p,base,j,pt) {
  const s=p.shoulders[j], dx=pt[0]-s[0], dy=pt[1]-s[1];
  R.setFistExact(p,base,j,pt,[s[0]-p.d*dy,s[1]+p.d*dx]);
  const e=p.elbows[j], w=p.hands[j], u=w[0]-s[0], v=w[1]-s[1];
  if(((e[0]-s[0])*v-(e[1]-s[1])*u)*p.d>0){
    const k=((e[0]-s[0])*u+(e[1]-s[1])*v)/(u*u+v*v||1);
    p.elbows[j]=[2*(s[0]+u*k)-e[0],2*(s[1]+v*k)-e[1]];
    R.syncAllWrists(p,base);
  }
}
function feet(R,p,base,j,offset,steps,f) {
  const home=base.soles[j](4,2.3)[0]+offset;
  const st=R.walkFoot(home,steps.map(([a,b,dx,y])=>[a,b,home+dx,y]),f);
  // Short-legged guards shuffle close to the mat; lift only after the support changes.
  if(base.lean>35 && st.y<140.4){
    st.y=140.4-(140.4-st.y)*.43;
    st.pitch=0;
    st.grounded=st.y>=139.7;
  }
  R.applyWalkLeg(p,base,j,st,6);
}
export function sampleBaekdu(data,looks,sk,f,bt,response,R){
  const [a0,b0]=R.restPair(data,looks), d=a0.d;
  const leap=sk.id==='sig-baekdu-pounce', H=leap?34:57;
  const clean=response==='yield',block=response==='guard',miss=response==='evade';
  const h=f-H, near=0;
  const ax=a0.hip[0]-d*(leap?22:10), bx=b0.hip[0]+d*(leap?9:3);
  const first=leap?0:bump(f,24,28,53), recoil=bump(h,0,4,25);
  const stagger=clean?(first*.47+recoil):block ? .19*(first+recoil):0;
  const avoid=miss?Math.max(bump(h,-12,-1,20),leap?0:bump(f,15,23,39)):0;
  const brace=block?Math.max(bump(h,-16,-4,19),leap?0:bump(f,9,19,41)):0;
  const small=leap?0:(clean?7:block?4:0);
  const stepBack=clean?20:block?11:0;
  const bxShift=small*(ramp(f,26,35)-ramp(h,31,44))+stepBack*(ramp(h,2,12)-ramp(h,30,46));
  const knuckleStance=b0.lean>35;
  const heightOffset=knuckleStance?-4:0;
  const read=1.6*Math.sin(4*Math.PI*f/(sk.count-1))*(1-ramp(h,-10,-4)+ramp(h,14,30));
  const b=R.rigBody(b0,[bx+d*bxShift,b0.hip[1]+heightOffset+read-1.7*stagger+2*brace-1.6*avoid],
    -29*stagger-30*avoid-4*brace+read*.55,{headDelta:-18*stagger+17*avoid});
  for(let j=0;j<2;j++){
    // Widen the knuckle walker's base; its native feet are crossed for the all-fours rest pose.
    const delay=j?0:8;
    const footOffset=knuckleStance?bx+d*(j?6:-14)-b0.soles[j](4,2.3)[0]:bx-b0.hip[0];
    feet(R,b,b0,j,footOffset,[
      ...(!small?[]:[[24+delay,34+delay,d*small,10]]),
      ...(!stepBack?[]:[[H+delay,H+10+delay,d*(small+stepBack),11],[H+26+(8-delay),H+42+(8-delay),0,10]])
    ],f);
    const resting=knuckleStance
      ? R.plus(b.shoulders[j],b.d*(j?20:7),Math.min(133-b.shoulders[j][1],j?31:37))
      : R.plus(b.shoulders[j],b.d*(j?19:11),j?-2:3);
    const lifted=R.plus(b.head,b.d*(j?12:19),j?11:4);
    const free=R.plus(resting,b.d*(stagger*(j?12:23)+avoid*8),-stagger*(j?14:34)-12*avoid);
    paw(R,b,b0,j,R.mix(free,lifted,brace));
  }
  b.expression=clean&&stagger>.18?1:avoid>.58?'startle':0;
  const hitLine=(j,shift)=>[bx+(b0.head[0]-b0.hip[0])+d*(shift-11*b0.size.head),b0.head[1]+heightOffset+(j?6:4)];
  const aim=hitLine(0,small), shortAim=hitLine(1,0);
  const gap=aim[1]-a0.hip[1]+22+(leap?8:0);
  const range=R.clamp(Math.sqrt(Math.max(100,42**2-gap**2))+10,38,51);
  const travel=(aim[0]-ax)*d-range, check=(shortAim[0]-ax)*d-54;
  const crouch=leap?bump(f,0,11,17):bump(f,0,10,19)+bump(f,27,38,54);
  const flight=leap?arch(f,15,40):0;
  const press=bump(h,-6,1,14), coil=bump(h,-21,-7,-1);
  const tap=leap?0:bump(f,18,25,34);
  const back=leap?0:bump(f,6,17,23);
  const forward=leap?
    travel*(.85*sat((f-15)/19)+.15*ramp(f,12,34)-.47*ramp(h,22,36)-.53*ramp(h,39,57))
      -5*crouch+4*bump(h,0,6,20):
    check*ramp(f,7,24)+(travel-check)*ramp(f,38,57)-travel*(.51*ramp(h,21,36)+.49*ramp(h,37,56))
      -5*crouch+4*bump(h,0,4,16);
  const lean=14*crouch-32*coil+8*press+8*tap-19*back+6*flight+1.3*Math.sin(2*Math.PI*f/(sk.count-1));
  const lift=leap?19*flight:0;
  const hipY=a0.hip[1]+8*crouch-lift+5*bump(h,5,10,20)+1.8*tap;
  const a=R.rigBody(a0,[ax+d*forward,hipY],lean,{headDelta:-lean*.76-7*crouch,pelvisDelta:lean*.21});
  a.shoulders[0][0]+=d*12*ramp(h,-4,0)*(1-ramp(h,1,11));
  a.shoulders[1][0]-=d*8*press;
  a.tailPhase=4*Math.PI*f/(sk.count-1);
  a.tailFlight=flight;
  a.tailSnap=bump(h,0,8,28)-.4*coil+.56*bump(f,19,24,31);
  a.expression=h>=-2&&h<5?'fierce':(coil>.24||back>.4||crouch>.6)?'fierce':0;
  a.roar=h>=-2&&h<5?1:0;
  for(let j=0;j<2;j++){
    const home=a0.soles[j](4,2.3)[0]+ax-a0.hip[0];
    if(leap&&f>=12&&f<=44){
      const end=j?44:40, start=j?16:12, u=sat((f-start)/(end-start));
      const arc=4*u*(1-u);
      const tuck=bump(h,-15,-9,-2);
      const delta=travel*(.60*u+.40*smooth(u))+(j?-8:1)*arc+(j?14:-7)*tuck;
      const st={x:home+d*delta,y:140.4-(j?26:17)*arc-lift*.51,pitch:j?19:5,grounded:u===0||u===1};
      if(st.grounded)st.pitch=0;
      R.applyWalkLeg(a,a0,j,st,j?20:4);
    }else {
      const v=j?0:9;
      feet(R,a,a0,j,ax-a0.hip[0],[
        ...(leap?[[14,40,d*travel,18]]:[[j?19:5,j?31:19,d*check,10],[j?49:36,j?62:49,d*travel,10]]),
        [H+18+v,H+28+v,d*travel*.5,11],[H+37+v,H+48+v,0,11]
      ],f);
    }
  }
  // The near paw arcs over the brow, the far one skims low first. Hold the target in
  // world space for evasion: no homing onto a moving face. Contact and FX use ONE point.
  for(let j=0;j<2;j++){
    const sh=a.shoulders[j],attack=j===near||!leap;
    const rest=R.plus(sh,d*(j?23:17),j?7:9);
    const low=R.plus(rest,d*(crouch*7-(j?10*press:6*tap)),9*crouch+3*flight-10*(j?press:tap));
    if(!attack){paw(R,a,a0,j,low);continue}
    const t=j?f-24:h;
    const charge=ramp(t,-18,-6);
    const fromAngle=Math.atan2(low[1]-sh[1],d*(low[0]-sh[0]));
    const toAngle=j?-2.02:leap?-2.47:-2.73;
    const angle=fromAngle+(toAngle-fromAngle)*charge;
    const radius=R.dist(sh,low)*(1-charge)+(j?18:leap?32:23)*charge;
    const primed=R.plus(sh,d*radius*Math.cos(angle),radius*Math.sin(angle));
    const goal=block&&brace>.8?b.fists[0]:j?shortAim:aim;
    const extent=sat((t+4)/4);
    const drive=extent**3;
    const end=R.plus(goal,0,(j?5:10)*ramp(t,0,7));
    let pt=R.mix(primed,end,drive);
    pt[1]-=Math.sin(drive*Math.PI)*(j?5:leap?13:-20);
    pt=R.mix(pt,low,ramp(t,2,j?11:16));
    paw(R,a,a0,j,pt);
    if(t>=-1&&t<=1){
      a.impactGlove={hand:j,width:t===0?1.38:1.13,length:t===0?1.13:1.05};
    }
  }
  const hand=bt.hand,age=f-bt.frame,point=a.fists[hand].slice();
  const accent=bt.frame===H;
  const arcSide=accent&&!leap?1:-1;
  const trail=age>=-2&&age<2?[R.plus(a.shoulders[hand],-d*9,arcSide*15),R.plus(a.shoulders[hand],d*19,arcSide*26),point]:[];
  const impactFrame=accent&&clean&&age===1?{phase:0,ink:'#111623',accent:'#ff9d29',rim:'#fff4d3',cx:point[0],cy:point[1],rot:-.28}:null;
  const framing=(leap?-.07*flight:0)+.135*bump(h,-5,1,16);
  const sweep=accent && age>=-1 && age<=1 ? {side:arcSide,age} : null;
  return {screenContact:true,framing,sweep,poses:[a,b],point,contactMark:point,trail,impactFrame,response,order:[1,0],layers:[[1,63],[0,63]],
    defenderFlash:clean&&age===0?(accent ? .52 : .29):0,defenderFlashColor:'#ffedbf',
    hitstopJitter:clean&&accent&&age>=2&&age<=4?(age%2?-.8:.6):0};
}
