import {mix} from './build.js?v=20261219_224021_gemini';
import {phase,placeArm,placeFoot,poleElbow,seated} from './mat-posing.js?v=20261219_224021_gemini';

// Positions are drawn on the 320px stage. Knee and shoe heights have their
// own tracks: a moving hip cannot accidentally pick a supporting foot up.
function figure(look,d,mid,[x,y,tilt],knees,shoes,hands,contact=0) {
  const hip=[mid+x,y];
  const legs=points=>points.map(([forward,height])=>[d*forward,height-y]);
  const arms=hands.map(([forward,dy])=>[d*forward,dy]);
  const p=seated(look,d,hip,tilt,legs(knees),legs(shoes),arms);
  p.matContact=contact;
  p.knees=knees.map(([forward,height])=>[p.hip[0]+d*forward*p.size.leg,height]);
  for(let j=0;j<2;j++){
    placeFoot(p,j,[p.hip[0]+d*shoes[j][0]*p.size.leg,shoes[j][1]]);
    placeArm(p,j,p.hands[j],poleElbow(p.shoulders[j],p.hands[j],d,p.size.arm));
  }
  return p;
}

const readyKnees=[[10,121],[-5,123]],readySoles=[[14,137],[-15,138]];
const guardHands=[[16,-23],[10,-28]];
function ready(look,d,mid,x,y=103,tilt=6){
  return figure(look,d,mid,[x,y,tilt],readyKnees,readySoles,guardHands);
}

function contact(p,j,point){
  placeArm(p,j,point,poleElbow(p.shoulders[j],point,p.d,p.size.arm));
}

// One mark is shared by the cuffs. The far red glove closes one drawing
// later; the silhouettes remain staggered while the red shoes leave the mat.
function meet(poses,point,second=true){
  const [red,blue]=poses;
  contact(blue,0,point);
  contact(red,0,[blue.hands[0][0]+3,blue.hands[0][1]+1]);
  if(second)contact(red,1,[blue.hands[0][0]+6,blue.hands[0][1]-5]);
  return poses;
}

function counterCel(looks,mid,mark){
  const [r,b]=looks;
  if(mark==='ready')return [ready(r,-1,mid,36),ready(b,1,mid,-36)];
  if(mark==='load')return [ready(r,-1,mid,32,103,5),
    figure(b,1,mid,[-31,104,-3],readyKnees,readySoles,[[4,-20],[12,-28]])];
  if(mark==='punch'){
    const blue=figure(b,1,mid,[-23,103,13],[[13,121],[-4,124]],[[17,137],[-19,138]],[[30,-22],[12,-26]]);
    contact(blue,0,[mid+9,80]);
    const red=figure(r,-1,mid,[29,103,-9],readyKnees,readySoles,[[6,-27],[2,-23]]);
    return [red,blue];
  }
  if(mark==='catch')return meet([ready(r,-1,mid,23,104,3),
    figure(b,1,mid,[-21,103,14],readyKnees,[[17,137],[-23,138]],[[29,-23],[11,-27]])],[mid+7,80],false);
  if(mark==='spring')return meet([
    figure(r,-1,mid,[19,109,12],[[14,120],[-2,126]],[[18,137],[-11,138]],guardHands),
    figure(b,1,mid,[-19,103,12],[[12,120],[-4,123]],[[15,137],[-21,138]],guardHands)
  ],[mid+4,81]);
  if(mark==='air')return meet([
    figure(r,-1,mid,[11,82,-29],[[20,86],[0,91]],[[29,101],[-20,94]],guardHands),
    figure(b,1,mid,[-18,102,7],[[12,121],[-6,123]],[[14,137],[-22,138]],guardHands)
  ],[mid,77]);
  if(mark==='hang')return meet([
    figure(r,-1,mid,[11,97,-42],[[17,88],[9,77]],[[26,99],[21,84]],guardHands),
    figure(b,1,mid,[-16,107,15],[[12,124],[-9,129]],[[16,137],[-24,138]],guardHands)
  ],[mid+3,82]);
  if(mark==='land')return meet([
    figure(r,-1,mid,[15,119,-51],[[18,102],[11,90]],[[28,107],[24,96]],guardHands,.24),
    figure(b,1,mid,[-19,116,19],[[13,136],[-5,128]],[[-7,137],[-27,137]],guardHands,.38)
  ],[mid+5,91]);
  if(mark==='recoil')return meet([
    figure(r,-1,mid,[16,123,-46],[[17,104],[11,92]],[[26,108],[24,96]],guardHands,.44),
    figure(b,1,mid,[-21,114,7],[[15,136],[-6,131]],[[-7,137],[-28,136]],guardHands,.56)
  ],[mid+3,90]);
  if(mark==='slip')return [
    figure(r,-1,mid,[19,106,15],[[15,120],[-4,125]],[[18,137],[-13,138]],[[32,-13],[20,-18]]),
    figure(b,1,mid,[-24,103,-13],[[10,119],[-6,124]],[[15,137],[-16,138]],[[6,-11],[4,-23]])];
  return [ready(r,-1,mid,31,104,4),ready(b,1,mid,-30,103,2)];
}

const approach=[[0,'ready'],[6,'load'],[12,'punch'],[16,'catch'],[18,'catch']];
const success=[...approach,[22,'spring'],[29,'air'],[35,'hang'],[42,'land'],[46,'recoil'],[59,'target']];
const blocked=[...approach,[25,'slip'],[43,'reset'],[59,'target']];

export function armbarRejected(looks,mid,ground,f=Infinity){
  const answer=phase(f,0,7)*(1-phase(f,8,23));
  if(!ground){
    if(!answer)return counterCel(looks,mid,'reset');
    return [ready(looks[0],-1,mid,31+1.8*answer,104+answer,4-3*answer),
      ready(looks[1],1,mid,-30-answer,103,2+4*answer)];
  }
  const close=1-phase(f,5,23);
  return [
    figure(looks[0],-1,mid,[27-11*close,129-5*answer,-27+18*close],[[14,113],[-7,125]],[[28,136],[-17,138]],[[17+7*answer,-20],[10,-26]],.82),
    figure(looks[1],1,mid,[-24+8*close,119-2*answer,5-10*answer],[[11,136],[-4,130]],[[-11,137],[-25,136]],[[10+7*close,-14-8*answer],[7,-24]],.78)
  ];
}

export function armbarApproach(looks,frame,target,blockedAttempt,blend){
  if(frame>=59)return target;
  const mid=(target.poses[0].hip[0]+target.poses[1].hip[0])/2;
  const marks=blockedAttempt?blocked:success;
  const index=Math.max(1,marks.findIndex(([f])=>frame<=f));
  const [start,from]=marks[index-1],[end,to]=marks[index];
  const pair=name=>name==='target'?target.poses:counterCel(looks,mid,name);
  const a=pair(from),weight=phase(frame,start,end);
  let poses=a;
  if(from!==to&&weight>0){
    const b=pair(to);
    poses=weight===1?b:a.map((p,i)=>blend(p,b[i],weight,[weight,weight],p.d));
  }
  if(!blockedAttempt&&frame>=41&&frame<=45)poses[1].expression=1;
  if(frame>=16&&frame<=19)poses[1].expression='startle';
  const point=mix(poses[0].hands[0],poses[1].hands[0],.5);
  return {...target,poses,point,trail:[point,point,point]};
}
