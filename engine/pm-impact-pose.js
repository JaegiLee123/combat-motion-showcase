// Prates vs Morales · paired keys, in the coordinate system of createRushTrack.
// f is a world drawing, t is signed time from the strike. No playback state.
const unit=x=>Math.max(0,Math.min(1,x));
const ramp=(x,a,b)=>{const u=unit((x-a)/(b-a));return u*u*(3-2*u)};
const W=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
const mix=(a,b,t)=>a+(b-a)*t;
const local=(p,a,x,y)=>[a[0]+p.d*x,a[1]+y];
const spin=(a,b,t)=>a+t*Math.atan2(Math.sin(b-a),Math.cos(b-a));
function curve(t,rows){
 if(t<=rows[0][0])return rows[0].slice(1);
 for(let i=1;i<rows.length;i++)if(t<=rows[i][0]){
  const a=rows[i-1],b=rows[i],u=ramp(t,a[0],b[0]);
  return a.slice(1).map((v,k)=>mix(v,b[k+1],u));
 }
 return rows[rows.length-1].slice(1);
}
export function kickPlan(events,route,chapter){
 // Cache the foot that stays in world space, not an offset from a moving hip.
 return events.filter(b=>b.actor===0&&(b.kind==='calf'||b.kind==='knee')).map(b=>{
  const [,x,z]=route.find(r=>r[0]===b.frame);
  const i=events.indexOf(b),prev=events[i-1],next=events[i+1];
  return {b,x,z,chapter,gap:(z-x)*b.dir,
   on:prev?Math.floor((prev.frame+b.frame)/2)-b.frame+1:-25,
   end:next?Math.floor((next.frame+b.frame)/2)-b.frame:28};
 });
}
const mode=(b,r)=>r==='evade'||b.reply==='pull'?'evade':b.reply==='block'?'guard':r;
const bring=(v,w,lean,rise,yaw,head)=>{
 v.lean=mix(v.lean,lean,w);v.rise=mix(v.rise,rise,w);
 v.yaw=mix(v.yaw,yaw,w);v.head=mix(v.head,head,w);
};
function lowBody(v,i,t,k,r){
 const {b}=k,hard=b.power===4,d=b.dir;
 if(!i){
  const w=W(t,-14,-8,6,13);
  if(!w)return;
  const [lean,y,turn,dx,look]=curve(t,[
   [-14,-3,1,.05,0,1],[-9,9,5,.42,-1,2],[-6,11,6,.94,-2,-2],
   [-4,3,3,.69,-.8,0],[-2,-15,-.6,-.12,2.3,5],
   [0,hard?-29:-23,1.8,-.66,6,9],[2,hard?-33:-26,2.5,-.82,7,12],
   [5,-16,3,-.48,4,7],[9,7,4,.04,0,3],[13,-3,1,.13,0,1]
  ]);
  const drive=W(t,-5,0,2,8),bounce=r==='guard'?W(t,0,3,4,9):0;
  // A clean turn carries the hip through. On a check, or on air, the
  // nearer post catches the rotation instead of chasing the other foot.
  const reach=r==='guard'?4.6:r==='evade'?3.55:hard?11.05:10.3;
  v.x+=(dx+reach*drive-5.5*bounce)*d*w;
  bring(v,w,lean-6*bounce,y+bounce,turn+.24*bounce,look);
 }else if(r==='guard'){
  const check=W(t,-12,-6,5,11),brace=W(t,0,2,3,8);
  bring(v,check,-5-5*brace,-.4+1.5*brace,.39,-3);
 }else if(r==='evade'){
  const pull=W(t,-13,-4,2,12);
  v.x+=d*8.5*pull;
  bring(v,pull,-11,-1.6,-.16,-2);
 }else if(r==='yield'&&t>0){
  // The lower leg loses the line first. Pelvis, sternum and chin are on
  // separate clocks, with a delayed step. Do not pre-flinch at t=0.
  const a=hard?1:.69;
  const slide=W(t,0,4,5,11),catchFoot=W(t,3,8,10,hard?20:16);
  const down=W(t,6,hard?11:9,11,hard?18:15),rebound=W(t,10,13,14,18);
  const ride=W(t,0,2,11,17);
  v.x+=d*a*(4.1*slide-1.6*catchFoot);
  v.rise=mix(v.rise,1+a*(-2.7*slide+9*down-2*rebound),ride);
  v.lean=mix(v.lean,4+a*(-14*slide+33*catchFoot-10*rebound),ride);
  v.head+=a*(12*slide-15*down+4*rebound);v.yaw-=a*(.47*slide+.44*catchFoot);
 }
}
function kneeBody(v,i,t,k,r){
 const {b,gap}=k,d=b.dir,clinch=b.extra==='spear',high=b.extra==='intercept';
 const load=W(t,-14,-8,-5,-1),launch=W(t,-6,0,1,10);
 if(!i){
  const w=W(t,-14,-8,5,12);
  const chase=!high&&!clinch&&gap>31;
  const rushMiss=high&&b.reply==='pull';
  const lead=high?1.7:clinch?0:Math.min(7,Math.max(1,gap-28));
  const follow=W(t,0,2,3,8);
  v.x+=d*(lead*launch-(clinch?3.2:1.8)*load+1.1*follow);
  bring(v,w,6+(clinch?-9:5)*load-(clinch?29:rushMiss?23:high?30:chase?19:25)*launch-5*follow,
   1.5+5.1*load-(high?7:clinch?5.4:chase?2:1.3)*launch-(high?.2:1.5)*follow,
   .1+.46*load-.55*launch-.19*follow,-6*load+6*launch+4*follow);
  return;
 }
 if(r==='guard'){
  const close=W(t,-12,-5,3,12),brace=W(t,0,2,3,7);
  // On the scripted parry the defender has already read the approach.
  // Keep open space between the rising knee and the abdomen.
  if(b.reply==='block'){
   v.x+=d*(11.5*close+1.65*brace);
   bring(v,close,2-6*brace,3.5+1.1*brace,.96,-5+6*brace);
   return;
  }
  v.x+=d*((high||clinch?5.5:3.6)*close+1.4*brace);
  bring(v,close,-6-8*brace,3+2*brace,-.3,-4+6*brace);
  return;
 }
 if(high)return; // The two final branches own the victim's head and KO arc.
 if(clinch){
  const release=r==='evade'?1-ramp(t,-17,-8):1;
  const grip=W(t,-90,-67,0,11)*release;
  const drag=W(t,-17,-2,0,5)*release;
  v.x+=d*(6.2*grip-1.4*drag);
  bring(v,grip,6+12*drag,3.8+4.7*drag,.10-.23*drag,2+10*drag);
 }else if(r==='yield'){
  // The fighter still has momentum on entry. Pass *into* the knee and
  // compress, then come back out. Allow a little more travel in a chase.
  v.x-=d*W(t,-6,0,1,6)*(gap>31?2.45:1.12);
 }
 if(r==='evade'){
  v.x+=d*(clinch?6:3)*W(t,-13,-5,2,10);
  return;
 }
 if(t<=0)return;
 const hit=clinch?1:.77;
 const recoil=W(t,0,3,4,10),sink=W(t,1,5,6,11),out=W(t,4,8,9,15);
 v.x+=d*(4.6*recoil+1.8*out)*hit;
 const w=W(t,0,2,7,13);
 bring(v,w,5+hit*(27*recoil+12*sink-19*out),
  2+hit*(-4*recoil+6*sink+5*out),hit*(.48*recoil-.22*out),
  hit*(-8*recoil+26*sink-9*out));
}
export function impactBody(plan,i,f,res,v){
 for(const k of plan){
  const t=f-k.b.frame;
  if(t< -16&&k.b.extra!=='spear'||t>21)continue;
  if(k.b.extra==='spear'&&t< -90)continue;
  const apply=k.b.kind==='knee'?kneeBody:lowBody;
  apply(v,i,t,k,mode(k.b,res));
 }
 return v;
}

// Blend rotations on the shortest arc instead of blending two almost
// coincident hand targets and letting the elbow swing around the ear.
function arm(R,h,p,j,upper,fore,w){
 if(w<=0)return;
 const a=p.shoulders[j],e=p.elbows[j],g=p.fists[j],d=p.d;
 const u=spin(Math.atan2(e[1]-a[1],(e[0]-a[0])*d),upper*R.rad,w);
 const v=spin(Math.atan2(g[1]-e[1],(g[0]-e[0])*d),fore*R.rad,w);
 const l=R.dist(h.shoulders[j],h.elbows[j]),m=R.dist(h.elbows[j],h.hands[j]),n=R.dist(h.hands[j],h.fists[j]);
 const joint=p.elbows[j]=local(p,a,l*Math.cos(u),l*Math.sin(u));
 p.hands[j]=local(p,joint,m*Math.cos(v),m*Math.sin(v));
 p.fists[j]=local(p,joint,(m+n)*Math.cos(v),(m+n)*Math.sin(v));
 p.fistAngles[j]=v/R.rad;
}
function reach(R,h,p,j,g,w,side=1){
 if(w<=0)return;
 const sh=p.shoulders[j],len=R.dist(h.shoulders[j],h.elbows[j]);
 const fore=R.dist(h.elbows[j],h.hands[j])+R.dist(h.hands[j],h.fists[j]);
 const r=Math.max(Math.abs(len-fore)+1,Math.min(len+fore-.25,R.dist(g,sh)));
 const a=Math.atan2(g[1]-sh[1],p.d*(g[0]-sh[0]));
 const u=a+side*Math.acos((len*len+r*r-fore*fore)/(2*r*len));
 const v=Math.atan2(r*Math.sin(a)-len*Math.sin(u),r*Math.cos(a)-len*Math.cos(u));
 arm(R,h,p,j,u/R.rad,v/R.rad,w);
}
function foot(R,h,p,j,ball,pitch,w){
 if(w<=0)return;
 const a=p.soles[j](0,0),b=p.soles[j](4,0);
 const old=Math.atan2(b[1]-a[1],p.d*(b[0]-a[0]))/R.rad;
 R.setSoleClean(p,j,R.mix(p.soles[j](4,2.3),ball,w),mix(old,pitch,w));
 p.knees[j]=R.anatomicalBend(p.roots[j],p.ankles[j],...R.legLens(h),p.d);
}
function lock(R,h,p,j,x,pitch,w){
 if(w<=0)return;
 const swing=Math.sin(Math.PI*w);
 // Compensate for the position blend in foot(), including the last step.
 foot(R,h,p,j,[x,140.4-5.7*swing/w],pitch+8*swing,w);
}
function angleLeg(R,h,p,u,v,pitch,w){
 const [a,b]=R.legLens(h),r=p.roots[0];
 const k=local(p,r,a*Math.cos(u*R.rad),a*Math.sin(u*R.rad));
 const ankle=local(p,k,b*Math.cos(v*R.rad),b*Math.sin(v*R.rad));
 const [x,y]=R.tilt([5.45*p.size.foot,7.2],pitch);
 const ball=local(p,ankle,x,y);
 // Draw an actual airborne transition before pulling the ankle back.
 ball[1]=Math.min(ball[1],132.6)-4*Math.sin(Math.PI*w);
 foot(R,h,p,0,ball,pitch,w);
}
function collar(R,H,p,m,t,grip,answer){
 const [h,z]=H;
 const pull=W(t,-17,-2,0,6);
 const press=W(t,-82,-65,-6,2);
 // The far hand stays over the back of the crown. The arm nearest the viewer
 // stays bent under its own glove. Never change the near arm to make a catch.
 const tie=answer==='evade'?grip*(1-ramp(t,-14,-9)):grip;
 reach(R,h,p,1,local(m,m.head,-10+2*pull,-11+2*pull),tie,-1);
 arm(R,h,p,0,102-46*press+18*pull,-49+22*press-7*pull,grip);
 arm(R,z,m,1,45+26*pull,-25-16*pull,tie);
 arm(R,z,m,0,103+12*pull,-62-9*pull,grip);
 if(grip>.6&&t<0){p.expression='fierce';m.expression='fierce'}
}
function rising(R,H,pp,k,t,r,w){
 const [p,m]=pp,[h,z]=H,{b}=k;
 const hard=b.extra==='spear',high=b.extra==='intercept',miss=r==='evade',block=r==='guard';
 const chase=!high&&!hard&&k.gap>31;
 const bluff=high&&b.reply==='pull';
 const fold=bluff?-34:high?-43:hard?-29:chase?-25:-21;
 const crest=block?fold+13:miss?fold-6:fold-5;
 const [u,v,pitch]=curve(t,[
  [-13,49,96,9],[-9,49,122,38],[-6,43,136,54],[-4,30,143,64],
  [-3,24,141,69],[-2,18,137,73],[-1,high||hard?1:8,130,77],
  [0,fold,bluff?103:high?108:hard?119:124,75],[2,crest,high?105:118,75],
  [4,block?-2:fold+4,122,74],[7,12,135,55],[10,38,122,38],[14,48,92,10]
 ]);
 const lift=W(t,bluff?-9:-13,bluff?-4:-7,7,14)*w;
 const tucked=bluff?W(t,-4,0,3,8):0;
 if(bluff)lock(R,h,p,0,k.x+3,4,W(t,-15,-13,-9,-4)*w);
 angleLeg(R,h,p,u,v+19*tucked,pitch-36*tucked,lift);
 if(lift>.5)p.shinOverShorts=true;
 const post=W(t,-15,-9,6,14)*w,pivot=W(t,-5,0,3,9);
 lock(R,h,p,1,k.x-b.dir*(bluff?3:high?4:hard?5:Math.max(2,6-Math.max(0,k.gap-29))),9*pivot,post);
 const [a,c,aa,cc]=curve(t,[
  [-14,92,-55,63,-44],[-9,90,-58,46,-30],[-5,98,-59,30,-21],
  [-2,112,-56,34,-30],[1,132,-53,60,-53],[5,123,-50,72,-42],
  [9,97,-55,64,-46],[14,87,-52,70,-40]
 ]);
 const wArm=W(t,-15,-8,5,13)*w;
 arm(R,h,p,0,a-(chase?16*pivot:0),c-(chase?4*pivot:0),wArm);
 const postArm=!high&&!hard?W(t,-7,0,2,7):0;
 arm(R,h,p,1,mix(aa,85,postArm),mix(cc,-42,postArm),wArm);
 if(hard)collar(R,H,p,m,t,W(t,-89,-70,0,9),r);
 if(block){
  if(b.reply==='block'){
   // Set the forearm three drawings before the knee arrives. The rear
   // hand stays at cheek level and both feet carry the brief recoil.
   const square=W(t,-12,-5,3,10)*w,blockPush=W(t,0,1,2,6);
   const clamp=W(t,-7,-3,3,8);
   arm(R,z,m,0,mix(95,39,clamp)-2*blockPush,mix(-56,-7,clamp)-3*blockPush,square);
   arm(R,z,m,1,51,-74,square);
   arm(R,h,p,1,90,-58,square);
   lock(R,z,m,0,k.z-8*b.dir,0,W(t,-14,-13,8,13)*w);
   lock(R,z,m,1,k.z+20*b.dir,4*blockPush,W(t,-10,-9,2,8)*w);
   if(square>.65){m.hurt=0;m.expression='fierce'}
   return;
  }
  const shield=W(t,-12,-6,3,10)*w;
  // Expose the braced forearm over the knee, with the far hand by the jaw.
  const hold=W(t,-2,0,1,5);
  const pad=R.mix(local(m,m.hip,20,-13),local(p,p.knees[0],-8,-2.1),hold);
  reach(R,z,m,0,pad,shield);
  arm(R,z,m,1,113,-79,shield);
  arm(R,h,p,1,64,-63,shield);
  if(shield>.7){m.hurt=0;m.expression='fierce'}
 }else if(!high){
  const arrive=W(t,-14,-9,3,11)*w;
  const buckle=miss?0:W(t,0,4,6,12);
  if(miss){
   const recover=W(t,-11,-6,4,10)*w;
   arm(R,z,m,0,100,-63,recover);arm(R,z,m,1,84,-64,recover);
  }else if(!hard){
   arm(R,z,m,0,106+19*buckle,-63+33*buckle,arrive);
   arm(R,z,m,1,44+32*buckle,-29+8*buckle,arrive);
  }else{
   arm(R,z,m,0,126,-29,buckle);
   arm(R,z,m,1,92,-13,buckle);
  }
  if(!miss){
   const up=W(t,0,3,4,10);
   const rock=W(t,0,5,6,11);
   foot(R,z,m,0,local(m,m.hip,18-9*rock,140.4-m.hip[1]-up*(hard?13:9)),18*up,up*w);
   if(t>0&&t<9){m.hurt=.9;m.expression='hurt'}
  }
 }else if(t<9&&b.reply!=='pull'){
  const prep=W(t,-15,-9,0,9)*w;
  const flung=W(t,0,5,6,11);
  arm(R,z,m,0,130+15*flung,38+39*flung,prep);
  arm(R,z,m,1,72,-55+34*flung,prep);
  if(!miss){
   // Extend the push-off leg behind the crouch. The rear calf must stay
   // visible when the near hand drops, even before the KO recoil starts.
   const [x,y,a]=curve(t,[[-8,222,140.4,4],[-7,222,140.4,6],
    [-6,218,135,9],[-5,213,140.4,11],[-3,213,140.4,15],[0,213,140.4,21],
    [2,210,136,15],[3,206,132,12],[4,208,136,5],[5,214,140.4,0]]);
   foot(R,z,m,1,[x,y],a,W(t,-8,-6,4,5)*w);
  }
 }
 if(bluff){
  // One planted feint. Both feet keep their purchase right through the
  // high point of the knee. Only the front heel turns as the hips retreat.
  const [x,y,a,X,Y,A]=curve(t,[
   [-13,201,140.4,0,229,140.4,0],[-11,196,135,9,229,140.4,0],
   [-9,190,135,5,229,140.4,4],[-8,188,140.4,0,229,140.4,7],
   [-7,188,140.4,0,225,135.5,6],
   [-6,188,140.4,0,221,140.4,4],[-3,188,140.4,1,221,140.4,5],
   [0,188,140.4,7,221,140.4,0],[3,188,140.4,8,221,140.4,0],
   [5,196,135,8,221,140.4,4],[6,200,140.4,2,221,140.4,5],
   [7,200,140.4,0,226,135,6],[8,200,140.4,0,231,137,4],
   [9,200,140.4,0,231,140.4,0]
  ]);
  const base=W(t,-13,-10,8,10)*w;
  foot(R,z,m,0,[x,y],a,base);foot(R,z,m,1,[X,Y],A,base);
 }
 if(wArm>.75&&t<5)p.expression='fierce';
}
// Run-in drawings. A normal shuffle would try to cover two steps at once
// when a cross-over or a rush ends at a long planted kick. Transfer weight
// from the front toe to the stepping foot before the kicking knee opens.
function runningStep(R,h,p,k,t,reply){
 const {x,chapter:n}=k,d=p.d;
 if(n===1&&k.b.kind==='knee'&&t>=-14&&t< -7){
  const [rx,y,a]=curve(t,[[-14,-54,137,2],[-13,-50,140.4,5],[-12,-44,136,10],
   [-11,-34,130,18],[-10,-22,130,15],[-9,-11,136,8],[-8,-2,140.4,0]]);
  foot(R,h,p,1,[x+rx*d,y],a,W(t,-14,-13,-9,-7));
 }else if(k.b.kind==='calf'&&(n===3||n===10&&k.b.frame===436)&&t< -6){
  const long=n===3;
  const [rx,y,a]=curve(t,[[-17,long?-67:-63,140.4,0],[-16,long?-67:-63,140.4,9],
   [-15,long?-67:-62,140.4,18],[-14,long?-61:-57,135,20],
   [-13,long?-53:-49,130,25],[-12,long?-43:-39,129,21],
   [-11,-30,131,16],[-10,-20,134,11],[-9,-11,138,6],[-8,-6,140.4,0]]);
  const fx=x-d*(long?29:21);
  const step=reply==='yield'?3.5*ramp(t,-13,-8):0;
  foot(R,h,p,1,[x+(rx+step)*d,y],a,W(t,-17,-16,-8,-6));
  foot(R,h,p,0,[fx,140.4],12*ramp(t,-14,-11),W(t,-17,-15,-12,-8));
 }
}
function chopped(R,H,pp,k,t,r,w){
 const {b,x,z}=k,[p,m]=pp,[h,q]=H,d=b.dir,hard=b.power===4;
 const miss=r==='evade',checked=r==='guard',hit=r==='yield';
 const swing=W(t,-13,-7,7,14)*w;
 const drive=W(t,-5,0,2,9);
 lock(R,h,p,1,x-(hit?2.5:6)*d,9*drive,W(t,-14,-9,6,14)*w);
 // heel follows the thigh out of the chamber; the last two drawings eat
 // most of the remaining air gap. Reverse from the far side of the contact.
 const [u,v,sole]=curve(t,[
  [-14,21,83,3],[-9,25,111,23],[-6,9,133,44],[-4,-8,126,47],
  [-3,-15,116,39],hit?[-2,-13,106,35]:[-2,-17,102,26],
  hit?[-1,3,94,36]:[-1,-11,80,10],[0,28,34,-5],
  [2,30,36,-3],[4,7,78,12],[7,-5,111,33],[11,17,95,19],[14,29,73,2]
 ]);
 const reflect=checked?W(t,0,2,4,8):0;
 angleLeg(R,h,p,u-25*reflect,v+49*reflect,sole+31*reflect,swing);
 const contact=W(t,-1,0,checked?0:2,checked?2:5);
 const carry=W(t,0,2,3,6)*(checked?.28:miss?1.4:1);
 if(contact){
  // Unfold exactly to the reachable arc. Power comes from the hips,
  // never from making the lower leg longer in the contact drawing.
  const angle=(checked?32:hit?15:hard?23:20)+6*carry,[ex,ey]=R.tilt([5.45*p.size.foot,7.2],angle);
  // Aim the *centre* of the bare foot at the lower shin. With a pointed
  // ankle the ball is several pixels farther down. Both must clear the mat.
  const [thigh,shin]=R.legLens(h),dy=(checked?135.8:hit?134.75:135.45)+.65*carry-p.roots[0][1]-ey;
  const dx=Math.sqrt(Math.max(0,(thigh+shin-.04)**2-dy**2));
  const ball=local(p,p.roots[0],dx+ex,dy+ey);
  foot(R,h,p,0,ball,angle,w*contact);
 }
 const [a,c,A,C]=curve(t,[
  [-14,97,-56,68,-41],[-9,88,-55,48,-36],[-5,74,-42,29,-27],
  [-3,96,-15,25,-25],[-1,115,49,38,-34],[1,133,102,66,-53],
  [3,142,114,75,-59],[5,136,82,75,-56],[8,111,13,69,-45],
  [11,90,-46,53,-31],[14,92,-54,68,-42]
 ]);
 const g=k.end<12&&t>0?1-ramp(t,3,k.end+1):W(t,-14,-8,8,14)*w;
 arm(R,h,p,0,a,c,g);arm(R,h,p,1,A,C,g);
 if(g>.75&&t<5)p.expression='fierce';
 if(checked){
  const up=W(t,-12,-6,5,11)*w;
  const tap=W(t,0,2,3,6);
  angleLeg(R,q,m,.6+4*tap,104+8*tap,31+10*tap-8*W(t,-10,-6,-4,0),up);
  lock(R,q,m,1,z+10*d,3*up,up);
  arm(R,q,m,0,116,-54,up);arm(R,q,m,1,75,-52,up);
  if(up>.65){m.hurt=0;m.expression='fierce'}
 }else if(miss){
  const up=W(t,-13,-5,3,12)*w;
  const turn=W(t,-7,-2,0,6);
  angleLeg(R,q,m,-9-4*turn,114+10*turn,30+15*turn,up);
  lock(R,q,m,1,z+d*13,2*up,up);
  arm(R,q,m,0,98,-58,up);
  arm(R,q,m,1,48,-31,up);
 }else if(hit&&t>=0){
  const stay=W(t,-1,0,6,hard?13:11)*w;
  const skid=W(t,0,4,6,hard?16:12),tip=W(t,0,3,4,10);
  // Brace the far foot while the near foot is displaced. Release it only
  // once the new step has started. Keep the load off the knee until contact.
  lock(R,q,m,1,z+10*d,6*tip,stay);
  // On the return crossing, fold against the arriving leg. Keep the
  // defender's centre of mass on its original line until the foot gives.
  const fold=hard||k.chapter===10&&d<0;
  const [u,v,tilt]=curve(t,[
   [0,34,77,0],[1,34,111,24],[2,30,124,32],[4,hard?32:27,hard?151:148,hard?54:50],
   [6,fold?38:25,fold?162:158,fold?70:61],[8,fold?30:25,fold?139:114,38],
   [11,21,hard?125:90,21],[14,28,92,7],[17,34,79,0]
  ]);
  angleLeg(R,q,m,u,v,tilt,W(t,0,2,hard?9:6,hard?15:11)*w);
  const reach=W(t,1,5,hard?9:7,hard?17:13)*w;
  arm(R,q,m,0,119+15*tip,52*skid-13+17*tip,reach);
  arm(R,q,m,1,hard?36:63,hard?-21:-32,reach);
  if(t>0&&t<(hard?12:8)){m.hurt=.94;m.expression='hurt'}
 }
}
export function impactPose(plan,R,H,pp,f,res,b,reply){
 const tie=plan.find(o=>o.b.extra==='spear');
 if(tie&&f>=tie.b.frame-89&&f<tie.b.frame-15){
  const t=f-tie.b.frame;
  collar(R,H,pp[0],pp[1],t,W(t,-89,-70,0,9),mode(tie.b,res));
  return;
 }
 const k=plan.find(o=>o.b===b);
 if(!k)return;
 const t=f-b.frame;
 // If the director cuts directly to the next beat, hand off without an IK
 // branch change. The near shoulder remains the same shoulder for the shot.
 const w=W(t,k.on-1,Math.min(-4,k.on+4),Math.max(3,k.end-4),k.end+1);

 if(t< -17||t>18)return;
 (b.kind==='knee'?rising:chopped)(R,H,pp,k,t,reply,w);
 if(t< -6)runningStep(R,H[0],pp[0],k,t,reply);
 if(k.chapter===9&&t>8&&b.kind==='knee'){
  // Match the head start of the backpedal. Release each trailing toe
  // before the moving pelvis would pull the shin past its full length.
  const [p,m]=pp,[h,z]=H;
  const [x,y,a]=curve(t,[[9,76,135,1],[11,79,138,5],[12,81,140.4,14],
   [13,85,135,16],[14,90,134,14],[16,96,137,4],[17,96,140.4,0]]);
  foot(R,h,p,1,[x,y],a,W(t,9,11,15,17));
  if(reply==='yield'){
   const [fx,fy,angle]=curve(t,[[9,122,138,1],[10,125,140.4,4],[11,125,140.4,13],
    [12,130,136,13],[13,136,134,12],[14,143,136,9],[15,149,139,4],[17,150,140.4,0]]);
   foot(R,z,m,0,[fx,fy],angle,W(t,9,10,15,17));
  }
 }
}

// Stage the shoulder behind the head and show just the gripping glove on
// the crown. A successful guard belongs in front of the oncoming knee.
const tiePlanes=[[0,1],[1,5],[1,10],[0,4],[1,16],[0,1024],[0,26],[1,32],[0,32]];
const blockPlanes=[[0,5],[1,5],[1,26],[0,26],[1,32],[0,32]];
const checkPlanes=[[0,5],[1,5],[0,2],[1,26],[0,24],[1,32],[0,32]];
export function impactLayers(s,plan,f){
 if(s.rush.b.kind==='knee'||s.rush.b.kind==='calf')s.rush.pmLeg=true;
 const tie=plan.find(o=>o.b.extra==='spear');
 if(tie&&f>=tie.b.frame-79&&f<=tie.b.frame+4){
  s.layers=s.rush.reply==='evade'&&f>=tie.b.frame-11?blockPlanes:tiePlanes;
 }else if(s.rush.b.kind==='knee'&&s.rush.reply==='guard'&&Math.abs(s.rush.t)<=13){
  s.layers=blockPlanes;
 }else if(s.rush.b.kind==='calf'&&s.rush.reply==='guard'&&Math.abs(s.rush.t)<=11){
  s.layers=checkPlanes;
 }
 return s;
}

// Keep the foot for trail playback. Put the flash inside both painted
// shins, halfway from the calf to its projection on the striking shin.
function calfContact(p,m){
 const a=p.ankles[0],b=p.knees[0],dx=b[0]-a[0],dy=b[1]-a[1];
 const [x,y]=m.ankles[0].map((v,i)=>(m.knees[0][i]+v)*.5);
 const u=unit(((x-a[0])*dx+(y-a[1])*dy)/Math.max(1,dx*dx+dy*dy));
 return [(x+a[0]+u*dx)*.5,(y+a[1]+u*dy)*.5];
}
export function legContact(s,pose){
 const q=s.rush;
 if(!q.pmLeg||q.reply==='evade')return;
 const [p,m]=pose.poses,low=q.b.kind==='calf';
 q.aim=pose.rush.tip;
 s.point=q.contact=!low?p.knees[0]:q.reply==='guard'?p.ankles[0]:calfContact(p,m);
}
