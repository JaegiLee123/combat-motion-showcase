import {dist,KNUCKLE,local,mix,proportions} from './build.js?v=20261219_224021_gemini';
import {phase,placeArm,poleElbow,seated} from './mat-posing.js?v=20261219_224021_gemini';
import {contactLayers} from './mat-contact-exposures.js?v=20261219_224021_gemini';

const rad=Math.PI/180;
// Stage-space shoe marks. Fit the torso to its hip without letting the costume's
// leg scale move a planted knee or sole. All knee marks retain their drawn bend.
export function matFigure(look,d,hip,lean,face,knees,feet,hands,contact){
 const size=proportions(look),k=(size.leg-1)*Math.abs(Math.cos(lean*.48*Math.PI/180));
 const rigHip=[hip[0],(hip[1]+Math.max(...feet.map(q=>q[1]))*k)/(1+k)];
 const rel=a=>a.map(q=>[q[0]-rigHip[0],q[1]-rigHip[1]]);
 const p=seated(look,d,rigHip,lean,rel(knees),rel(feet),hands);
 p.angle=face;p.chin=local(p.head,d,face)(13*p.size.head,5*p.size.head);
 p.knees=knees;p.matContact=contact;
 for(const j of [0,1]){
  const shoulder=p.shoulders[j],goal=p.hands[j];
  const cuff=mix(shoulder,goal,Math.min(1,33*p.size.arm/Math.max(.01,dist(shoulder,goal))));
  placeArm(p,j,cuff,poleElbow(shoulder,cuff,p.d*(j?-1:1),p.size.arm));
 }
 return p;
}

// Interpolate a row of stage coordinates. A repeated station is a true hold;
// on a through-stroke use one tangent on both sides of the exposure.
export function exposure(keys,f){
 let i=keys.findIndex(k=>k[0]>=f);
 if(i<=0)return (i<0?keys.at(-1):keys[0]).slice(1);
 const a=keys[i-1],b=keys[i],l=keys[i-2]??a,r=keys[i+1]??b;
 const span=b[0]-a[0],t=(f-a[0])/span,e=t*t*(3-2*t);
 const tangent=(u,v)=>u*v>0?2*u*v/(u+v):0;
 return a.slice(1).map((value,j)=>{
  const k=j+1,s=(b[k]-value)/span;
  const first=l===a?0:tangent((value-l[k])/(a[0]-l[0]),s);
  const last=r===b?0:tangent(s,(r[k]-b[k])/(r[0]-b[0]));
  return value+e*(b[k]-value)+span*t*(1-t)*(first*(1-t)-last*t);
 });
}
export const plus=(p,x,y)=>[p[0]+x,p[1]+y];
// Shorten the projected neck as it turns into the camera plane. Both
// shoulder sockets and the floor remain fixed while the jaw follows the head.
export function tuckMatHead(p,amount){
 const neck=mix(p.shoulders[0],p.shoulders[1],.5);
 p.head=mix(p.head,neck,amount);
 p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
}
export function putArm(p,j,wrist,hint){
 placeArm(p,j,wrist,hint??poleElbow(p.shoulders[j],wrist,p.d*(j?-1:1),p.size.arm));
}
// Anchor the actual tip, and project the shoe around it. The rig's screen
// facing can change in another exposure without changing the ankle or sole.
function shoe(p,j,[x,y,yaw,pitch]){
 const scale=p.size.foot*(j?.93:1),c=Math.cos(yaw*rad),s=Math.sin(yaw*rad);
 const cp=Math.cos(pitch*rad),sp=Math.sin(pitch*rad);
 const sole=(u,v)=>{
  const along=(u-9)*scale,height=v-1;
  return [x+c*(along*cp-height*sp)+.24*s*height,y+along*sp+height*cp];
 };
 p.soles[j]=sole;p.feet[j]=sole(0,0);p.ankles[j]=sole(-1.45,-4.9);
}
export function matBody(look,d,hip,lean,face,knees,shoes,contact){
 const origins=shoes.map(([x,y,yaw])=>[x-9*Math.cos(yaw*rad),y-1]);
 const p=matFigure(look,d,hip,lean,face,knees,origins,[[13*d,-17],[9*d,-23]],contact);
 for(let j=0;j<2;j++)shoe(p,j,shoes[j]);
 p.frontArm=0;p.frontLeg=0;
 return p;
}
const armApproach=[
 [[0,-19,103,5,2],[5,-20,104,4,1],[11,-17,108,14,6],[13,-12,107,18,7],[15,-5,106,24,9],[16,-2,106,26,10],[17,-2,106,26,10],[20,1,108,26,8],[25,0,111,29,10],[33,-1,121,36,13],[40,-2,125,39,14],[42,-1,126,40,14],[48,0,124,35,11],[59,0,123,31,10]],
 [[0,10,103,3,2],[16,10,103,3,2],[17,10,103,0,-1],[19,10,103,-7,-7],[21,11,104,-8,-9],[29,12,104,0,1],[35,11,105,4,2],[38,10,106,10,6],[41,6,112,26,15],[44,2,120,42,23],[47,0,128,57,28],[48,0,130,61,31],[49,0,133,63,33],[54,0,133,62,32],[59,0,133,62,32]]
];
const darceApproach=[
 [[0,-17,103,5,2],[7,-17,103,5,2],[10,-14,107,11,4],[12,-7,106,18,7],[14,-1,106,23,10],[19,3,109,31,13],[25,3,111,28,9],[32,2,117,38,15],[38,0,121,42,16],[39,0,123,43,17],[42,0,121,40,14],[53,0,118,36,13],[59,0,118,36,13]],
 [[0,1,102,3,1],[14,1,102,3,1],[17,1,102,-4,-5],[20,1,104,-9,-8],[27,2,104,-3,-3],[34,8,106,8,3],[42,6,108,17,8],[44,4,112,26,12],[47,1,119,40,18],[48,0,122,45,20],[52,0,120,42,18],[59,0,120,40,17]]
];
// Project a standing leg from the actual hip socket to the drawn ankle.
export function stanceKnee(root,ankle,d,size){
 const dx=ankle[0]-root[0],dy=ankle[1]-root[1],span=Math.hypot(dx,dy)||1;
 const bend=Math.sqrt(Math.max(0,(17.5*size)**2-(span*.5)**2));
 return [(root[0]+ankle[0])/2+d*bend*dy/span,(root[1]+ankle[1])/2-d*bend*dx/span];
}
// Carry the kneecap over the ankle when its screen side changes. A straight
// blend between opposite shin vectors would make the calf disappear midway.
export function arcKnee(ankle,from,fromAnkle,to,toAnkle,t){
 const bearing=(k,a)=>Math.atan2(k[0]-a[0],a[1]-k[1]);
 const a=bearing(from,fromAnkle),angle=a+(bearing(to,toAnkle)-a)*t;
 const length=dist(from,fromAnkle)*(1-t)+dist(to,toAnkle)*t;
 return plus(ankle,Math.sin(angle)*length,-Math.cos(angle)*length);
}
function entryShoe(i,j,f,g,leg,pin){
 const [endX,floor]=pin,stanceX=g+(i?10:-19);
 const step=i?(j?phase(f,39,49):phase(f,27,40)):(j?phase(f,17,30):phase(f,7,16));
 const from=stanceX+(i?(j?10:-23):(j?-11:20))*leg;
 const yaw=i?180*(1-phase(f,j?39:33,j?49:46)):0;
 const lift=Math.sin(Math.PI*step);
 return [from+(endX-from)*step,floor-(i?5:3.5)*lift,yaw,(j?7:4)*lift];
}
function hangingKnee(p,hip,ankle,j,d){
 const root=plus(hip,j?-3:3,0);
 const dy=ankle[1]-root[1],dx=ankle[0]-root[0],len=Math.hypot(dx,dy)||1;
 const rise=Math.sqrt(Math.max(3,(18*p.size.leg)**2-(len*.5)**2));
 return [(root[0]+ankle[0])/2+d*rise*dy/len,(root[1]+ankle[1])/2-d*rise*dx/len];
}
export function contactEntry(looks,skill,f,target,blend){
 if(f>=59)return target;
 const arm=skill.id==='arm-triangle',id=skill.id+'-entry',touch=arm?16:14;
 const poses=target.poses.map((goal,i)=>{
  const g=goal.hip,rows=(arm?armApproach:darceApproach)[i];
  const [dx,rawY,tilt,face]=exposure(rows,f),end=rows.at(-1);
  const d=i?-1:1,turn=arm&&i?phase(f,37,51):0;
  const dir=turn>.5?1:d,sign=dir*d;
  // Keep the contact readable when the lead knee drops: carry the chest
  // over the planted foot while the partner still stands on both soles.
  const press=i?0:(arm?9:13)*phase(f,touch-1,touch+5)*(1-phase(f,arm?40:42,57));
  const hip=[g[0]+dx+press,rawY+(g[1]-end[2])*phase(f,i?38:28,i?(arm?49:48):42)];
  const pins=goal.soles.map(s=>s(9,1));
  const travel=phase(f,arm?11:7,touch),back=phase(f,arm?35:31,arm?47:48);
  const specs=pins.map(([gx,gy],j)=>{
   if(arm)return entryShoe(i,j,f,g[0],goal.size.leg,[gx,gy]);
   if(i===0){
    const x=j?gx:gx-13*(1-travel);
    const yaw=180*phase(f,j?18:31,j?48:47);
    return [x,j?gy:gy-5*Math.sin(Math.PI*travel),yaw,(j?9*phase(f,5,touch):0)*(1-phase(f,38,53))];
   }
   const twist=phase(f,j?32:42,52);
   return [gx,gy,(j?180:30)*(1-twist),j?9*back:0];
  });
  const pose=matBody(looks[i],dir,hip,tilt*sign,face*sign,goal.knees,specs,
   i?.95*phase(f,arm?38:42,arm?50:49):.86*phase(f,arm?21:23,arm?42:39));
  if(turn>0&&turn<1){
   const side=d*(1-2*turn)-dir;
   const adjust=(point,offset)=>plus(point,side*offset*Math.cos(tilt*rad),side*d*offset*Math.sin(tilt*rad));
   pose.head=adjust(pose.head,1.5);pose.chin=local(pose.head,dir,pose.angle)(13*pose.size.head,5*pose.size.head);
   pose.shoulders=pose.shoulders.map((v,j)=>adjust(v,(j?6:-5)*pose.size.chest));
  }
  pose.knees=pose.ankles.map((a,j)=>{
   const free=arm?stanceKnee(pose.roots[j],a,d*(1-2*turn),pose.size.leg*(j?.84:1)):hangingKnee(pose,hip,a,j,d);
   const u=i?phase(f,arm?38:42,arm?49:48):phase(f,arm?26:25,arm?42:39);
   return arm?arcKnee(a,free,a,goal.knees[j],goal.ankles[j],u):mix(free,goal.knees[j],u);
  });
  if(arm)pose.footDepth=specs.map(q=>Math.abs(Math.sin(q[2]*rad)));
  const settle=phase(f,i?(arm?49:48):44,59);
  const p=settle?blend(pose,goal,settle):pose;
  // A planted tip is a world anchor, including during the handoff to main.
  if(settle>0)for(let j=0;j<2;j++){
   const fixed=pins[j],sole=p.soles[j],tip=sole(9,1),delta=plus(fixed,-tip[0],-tip[1]);
   p.soles[j]=(x,y)=>plus(sole(x,y),delta[0],delta[1]);
   p.feet[j]=p.soles[j](0,0);p.ankles[j]=p.soles[j](-1.45,-4.9);
  }
  return p;
 });
 const [a,b]=poses;
 // Separate silhouettes before the first contact. The blue shoulder responds
 // on the following drawing while its two shoes still carry the standing pose.
 const follow=phase(f,touch,touch+4),close=phase(f,touch-8,touch);
 const brace=follow*(1-phase(f,arm?37:40,54));
 const blueGlove=plus(b.shoulders[0],-16-6*brace-(arm?0:10*Math.max(0,1-a.size.arm)),2+10*brace);
 for(const [i,p] of poses.entries())for(const j of [0,1]){
  const g=target.poses[i],dir=i?-1:1,root=p.shoulders[j];
  const ready=plus(root,(j?(i?2:10):13)*dir,j?-12:-6);
  const gap=23-10.5*phase(f,touch-1,touch);
  const point=i?(j?ready:blueGlove):j?ready:mix(ready,plus(blueGlove,-gap,0),close);
  const tug=arm&&!j?phase(f,touch+1,touch+5)*(1-phase(f,28,41)):0;
  const cuff=tug?plus(point,(i?-3:2)*tug,(i?5:6)*tug):point;
  const capped=mix(root,cuff,Math.min(1,(34+3*close)*p.size.arm/Math.max(.01,dist(root,cuff))));
  const elbow=plus(mix(root,capped,.45),-dir*3,11);
  const t=phase(f,i?(arm?37:42):(arm?42:44),58);
  putArm(p,j,mix(capped,g.hands[j],t),mix(elbow,g.elbows[j],t));
  // A cuff can turn independently of the forearm during a foreshortened
  // handoff. Interpolate its world bearing across the profile swap.
  const guardAngle=(i?Math.PI:0)+(i?1:-1)*(j?.95:.36);
  const endAngle=Math.atan2(g.fists[j][1]-g.hands[j][1],g.fists[j][0]-g.hands[j][0]);
  const angle=guardAngle+t*Math.atan2(Math.sin(endAngle-guardAngle),Math.cos(endAngle-guardAngle));
  p.fistAngles[j]=Math.atan2(Math.sin(angle),p.d*Math.cos(angle))/rad;
  p.fists[j]=local(p.hands[j],p.d,p.fistAngles[j])(KNUCKLE*(j?.90:p.glove),0);
 }
 const point=a.hands[0],land=arm?[42,49]:[39,48];
 return {...target,poses,point,trail:[point,point,point],layers:contactLayers(id,f),
  entryGrip:arm&&f>=touch&&f<touch+4?{age:f-touch,point:mix(a.fists[0],b.fists[0],.5)}:null,
  landingMarks:land.map((at,i)=>({f:at-60,x:(i&&arm?b.hip:poses[i].knees[0])[0],landing:true}))};
}

