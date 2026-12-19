import {retarget} from './silver-retarget.js?v=20261219_224021_gemini';
import {mt} from './silver-mt.js?v=20261219_224021_gemini';
import {sheets} from './silver-index.js?v=20261219_224021_gemini';
const {hypot,cos,sin,sqrt,max,min,PI,abs,atan2,acos}=Math;
export const R=PI/180,clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t,
 add=([x,y],u,v)=>[x+u,y+v],blend=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)],
 length=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]),ease=u=>clamp(u)**2*(3-2*clamp(u)),
 ramp=(t,a,b)=>ease((t-a)/(b-a)),win=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const mod=(n,k)=>((n%k)+k)%k;
export function curve(f,keys){
 let i=1;while(i<keys.length&&f>keys[i][0])i++;
 if(i===keys.length)return keys[i-1][1];
 const [a,v,s=0]=keys[i-1],[b,w,t=0]=keys[i],h=b-a,u=clamp((f-a)/h);
 return mix(v,w,ease(u))+h*u*(1-u)*(s*(1-u)-t*u);
}
// An explicit side fixes the bending half-plane even as a limb passes the vertical.
export function chain(p,q,a,b,sign,limit=137){
 const x=q[0]-p[0],y=q[1]-p[1],n=clamp(hypot(x,y),sqrt(a*a+b*b+2*a*b*cos(limit*R)),a+b-.012);
 const r=atan2(y,x),bend=acos(clamp((n*n+a*a-b*b)/(2*n*a),-1,1));
 return [p,add(p,a*cos(r-sign*bend),a*sin(r-sign*bend)),add(p,n*cos(r),n*sin(r))];
}
const upper=34,fore=29,thigh=33,shin=28,ground=-8,handY=-16;
const contact=(a,b)=>abs(a-b)<.35;
function finish(g){
 const {hip,shoulders,hands,feet}=g;
 // Leave room for the full inked elbow and padded knee, not just the joint origin.
 // Move the pectoral girdle and pelvis before the final solve. Never clip the cel.
 if(!g.raw){
   for(let j=0;j<2;j++){
     const clear=(root,target,a,b,sign,margin)=>{
       const start=root[1];
       for(let i=0;i<10;i++){
         const mid=chain(root,target,a,b,sign,sign<0?134:132)[1];
         const sink=mid[1]+margin;
         if(sink<=.05)break;
         root[1]-=min(2,sink);
       }
       return start-root[1]
     };
     clear(shoulders[j],hands[j],upper,fore,-1,14);
     clear(g.roots[j],feet[j],thigh,shin,1,15);
   }
   hip[1]=min(hip[1],(g.roots[0][1]+g.roots[1][1])/2+2.5)
 }
 g.arms=hands.map((p,j)=>chain(shoulders[j],p,upper,fore,-1,134));
 g.legs=feet.map((p,j)=>chain(g.roots[j],p,thigh,shin,1,132));
 g.chest=blend(...shoulders,.5);
 const [x,y]=g.chest;
 g.tilt=atan2(x-hip[0],hip[1]-y)/R;
 const tip=[x+12*sin(g.tilt*R)-4*cos(g.tilt*R),y-12*cos(g.tilt*R)-4*sin(g.tilt*R)];
 g.head=g.ear?blend(tip,g.ear,.52):add(tip,0,g.nod||0);
 g.wrists=g.arms.map(([,e,p],j)=>{
   const v=atan2(p[1]-e[1],p[0]-e[0])/R;
   const normal=clamp(v,-122,126);
   return g.pitch?.[j]??mix(86,normal,clamp((-p[1]-16)/29));
 });
 g.pads=g.arms.map((a,j)=>add(a[2],13*cos(g.wrists[j]*R),13*sin(g.wrists[j]*R)));
 g.support=[...g.arms.map(a=>contact(a[2][1],handY)),...g.legs.map(a=>contact(a[2][1],ground))];
 return g
}
// Align the five measured trials without erasing individual differences. The beam
// allows a swinging hand to dip below its upper surface. The flat set does not.
function sample(trial,u){
 const a=mt[trial],f=clamp(u)*(a.length-1),i=Math.floor(f);
 const row=a[i].map((v,k)=>mix(v,a[min(i+1,a.length-1)][k],f-i));
 return Array.from({length:19},(_,k)=>[.09*row[2*k],-.09*row[2*k+1]]);
}
const raw=Array.from({length:100},(_,i)=>sample(0,i/100).map((_,k)=>{
 const p=mt.map((_,j)=>sample(j,i/100)[k]);return [0,1].map(c=>p.reduce((s,a)=>s+a[c],0)/5);
}));
function rawTrial(t,n){
 const poses=n<0?raw[mod(t,100)]:sample(n,mod(t,100)/100);
 const pos=blend(poses[3],poses[11],.5);
 return poses.map(a=>add(a,-pos[0],0));
}
export function walk(f,trial=-1){
 const m=rawTrial(f,trial),u=mod(f,100),x=.9*f;
 const hip=[0,(m[3][1]+m[11][1])*.5-1.3],feet=[],hands=[],roots=[],shoulders=[],pitch=[],toe=[];
 for(let j=0;j<2;j++){
   const k=j?0:8; // near, then far
   const t=mod(u-j*50,100),h=clamp((t-67)/33),s=mod(t+52,100),b=clamp((s-65)/35);
   // The arc is driven by observed reach; pin the knuckle while bearing weight.
   const r=sin(PI*h),v=sin(PI*b),handX=103-.9*t+90*ramp(h,.04,.97);
   const angle=mix(68,109,ramp(t,0,68))-41*ramp(h,0,1)+18*r;
   const wx=handX-13*cos(angle*R),wy=handY-6.9*r;
   hands.push([mix(wx,m[k+6][0],.25*r),wy]);pitch.push(angle);
   const ax=28-.9*s+90*ramp(b,.02,.99),heel=sin(PI*clamp((s-52)/33));
   feet.push([mix(ax,m[k+1][0],v*.46),ground-4.9*v-2.1*heel]);
   toe.push(6*heel+6*v);
   const rx=m[k+3][0],ry=m[k+3][1];
   const flex=(a,b,c)=>acos(clamp(((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/(length(a,b)*length(b,c)),-1,1))/R;
   const knee=clamp(flex(m[k+3],m[k+2],m[k+1]),4,28.2);
   const kLen=thigh**2+shin**2+2*thigh*shin*cos(knee*R);
   const maxY=feet[j][1]-sqrt(max(0,kLen-(rx-feet[j][0])**2));
   roots.push([rx,maxY]);
   const sx=m[k+4][0],dx=hands[j][0]-sx;
   const bend=clamp(flex(m[k+4],m[k+5],m[k+6]),3,34.1);
   const target=sqrt(max(0,upper**2+fore**2+2*upper*fore*cos(bend*R)-dx*dx));
   shoulders.push([sx,wy-target]);
 }
 const ear=blend(m[16],m[17],.5),slope=atan2(m[18][1]-ear[1],m[18][0]-ear[0]);
 return finish({x,hip,hands,feet,roots,shoulders,pitch,toe,ear,raw:m,face:f%171===89?'blink':'watch',
   yaw:clamp(slope-.9,-.16,.14),rock:sin(f*.051),turn:0});
}
// Short asymmetrical bounds. The landing point is fixed in world coordinates
// throughout stance. Swing starts with the previous pad and ends at the next pad.
// On the authored rig the leading wrist used to cover both hind feet
// at weight transfer. Stage the two lanes at their *world* anchors so
// braking and acceleration keep the same footprint as the steady run.
const padCenter=(j,front)=>front?(j?57:61):(j?-24:-23);
function gallop(f,id){
 const run=id==='run',stop=id==='stop',restart=id==='restart',v=4.85;
 // Rejoin the incoming stride at its first supporting knuckle, with
 // matching speed and footprints. 22 is the first near-hand plant.
 const exit=63-padCenter(0,true)+(49-22-5.5)*v;
 const at=t=>run?t*v:restart?curve(t,[[-20,0],[10,0],[20,-5],[37,exit-12*v,v],[90,exit+41*v,v]]):stop?curve(t,[[-32,-v*32,v],[20,20*v,v],[45,157,0],[60,151],[95,151]]):
   curve(t,[[-20,0],[10,0],[20,-5],[42,56,4.9],[88,289,5.1],[112,355],[125,351]]);
 const t=f+(run||stop?0:-17),x=at(f);
 const amt=run?1:stop?1-ramp(f,27,47):win(f,15,33,94,112);
 const brake=run?0:stop?win(f,25,46,48,76):win(f,89,110,116,128);
 const load=run||stop?0:win(f,3,19,21,35);
 const phase=t*PI/16,bob=cos(phase-.55),hip=[0,-60-amt*(7*bob+2)+8*load+5*brake];
 const hands=[],feet=[],roots=[],shoulders=[],toe=[];
 for(let j=0;j<2;j++){
   const z=j?1:-1;
   let angle=0;
   const pin=(front)=>{
      const offset=front?(j?0:5):(j?15:20),duration=front?11:12;
      const age=mod(t-offset,32),start=f-age;
      const planted=front?63.5+z*16.5:z*14;
      const anchor=frame=>{
        const mid=frame+duration/2;
        const reach=at(mid)+padCenter(j,front);
        if(run||restart&&frame>=32)return reach;
        // Do not interpolate a starting footprint toward the end of the
        // runway. The far knuckle and foot take the load during the coil.
        if(!stop&&mid<46){
          if(frame===22&&front)return 63;
          if(frame===37&&!front)return reach;
          return planted;
        }
        const final=(stop?151:351)+planted;
        const braking=stop?ramp(mid,24,42):ramp(mid,95,112);
        const target=mix(reach,final,braking);
        return braking>0&&abs(target-final)<4?final:target;
      };
      const pre=anchor(start),next=anchor(start+32);
      const liftOff=!run&&!stop&&start+32===22?10:
                    !run&&!stop&&start+32===37?24:start+duration;
      const v=clamp((f-liftOff)/(start+32-liftOff));
      const swing=sin(PI*v),extent=sqrt(clamp(abs(next-pre)/105));
      const shift=front?ramp(v,.055,.956):ramp(v,.105,.965);
      let height=(front?23:24)*swing*(.86+.18*sin(v*PI*2))*extent;
      if(front){
        // Clear the other mitt on withdrawal, then unfurl the near hand
        // over the supporting one. Never alter a loaded hand's position.
        height+=extent*(j?7*win(v,.03,.27,.38,.65):5*win(v,.41,.65,.72,.95));
      }else{
        // The heel rises first, then the toes uncurl before the next plant.
        angle=height*(2.04-1.87*ramp(v,.3,.86));
      }
      return [mix(pre,next,shift)-x,(front?handY:ground)-height];
   };
   const p=pin(true),q=pin(false);
   const sx=55+z*7+amt*(5*sin(phase-j*.8))-7*load+7*brake,sy=-72+8*amt*bob+10*load+14*brake;
   const dx=p[0]-sx;
   const upperBound=p[1]-sqrt(max(0,62.8**2-dx**2));
   const rx=z*7+amt*2*cos(phase),ry=hip[1]+z*2;
   const ankleY=q[1]-sqrt(max(0,60.95**2-(q[0]-rx)**2));
   roots.push([rx,max(ry,ankleY)]);shoulders.push([sx,max(sy,upperBound)]);
   feet.push(q);hands.push(p);toe.push(angle);
 }
 const g=finish({x,hip,feet,hands,roots,shoulders,toe,rock:bob*amt,
  face:load>.5?'grit':brake>.45?'strain':'watch',nod:amt*2*sin(phase-.9),yaw:.08*amt*sin(phase)+brake*.15});
 // A lifted wrist can shorten the virtual support arm. Keep the rib cage
 // on its weight-transfer arc instead of snapping the skull along with it.
 const reach=(shoulders[0][0]+shoulders[1][0])/2;
 g.tilt=atan2(reach,hip[1]+72-8*amt*bob-10*load-14*brake)/R;
 return g;
}
import {keys} from './silver-keys.js?v=20261219_224021_gemini';
import {flight} from './silver-air.js?v=20261219_224021_gemini';
import {pursuit} from './silver-face.js?v=20261219_224021_gemini';
import {action,ramStep} from './silver-strike.js?v=20261219_224021_gemini';
import {response} from './silver-response.js?v=20261219_224021_gemini';
// Monotone tangents keep holds dead still and preserve the drawn extremes.
export function drawing(seq,t){
 let i=0;while(i<seq.length-1&&seq[i+1][0]<t)i++;
 let a=seq[i],b=seq[i+1];if(!b)return a.slice(1);
 return a.slice(1).map((v,k)=>{
   const slope=(p,q)=>p&&q?(q[k+1]-p[k+1])/(q[0]-p[0]):0;
   const tangent=(s,t)=>s*t<=0?0:2*s*t/(s+t);
   const s=slope(a,b);
   return curve(t,[[a[0],v,tangent(slope(seq[i-1],a),s)],[b[0],b[k+1],tangent(s,slope(b,seq[i+2]))]]);
 });
}
function drawn(f,id){
 const seq=keys[id];
 let [x,h,tilt,nx,ny,fx,fy,yaw,gape]=drawing(seq,f);
 const rock=id==='idle'?.88*sin(4*PI*f/228)+.25*sin(6*PI*f/228):
   id==='rest'?(1.9*sin(6*PI*f/200)+.62*sin(10*PI*f/200))*(1-ramp(f,138,197)):
   sin(f*.057)*(id==='catch'?1-ramp(f,208,231):1);
 const air=flight(id,f,tilt),hang=air?.hang||0;
 if(air&&f>=air.a&&f<=air.b){
   const {a,b}=air;
   // Constant horizontal velocity in free flight, without a camera-space
   // shift in the absolute landing marks of either hand.
   const rawX=x;x=mix(drawing(seq,a)[0],drawing(seq,b)[0],(f-a)/(b-a));
   nx+=x-rawX;fx+=x-rawX;
 }
 const turn=id==='idle'?win(f,50,83,105,137):0;
 const hip=[0,-h],shoulders=[],feet=[],hands=[[nx-x,-ny],[fx-x,-fy]],roots=[],toe=[],pitch=[],grip=[];
 const blow=action(id,f,tilt),reaction=response(id,f,tilt,gape);
 const slam=id==='slam'?{phase:f,tilt,high:win(f,21,34,46,53),press:win(f,48,53,61,74)}:null;
 for(let j=0;j<2;j++){
  const z=j?1:-1;
  const up=1-clamp((tilt-10)/65);
  const pivot=[55*sin(tilt*R)+z*(7+6*up),-h-55*cos(tilt*R)+1.6*z+rock*.81];
  if(id==='catch'&&!j)pivot[0]+=12*win(f,43,67,99,111);
  let p=hands[j];
  if(p[1]>=handY-.01 && !air&&!blow&&!slam&&!reaction){
   // Pick a palm up when replacing it. A moving support must never skate.
   const prev=drawing(seq,max(0,f-1)),next=drawing(seq,f+1);
   const speed=abs(next[3+j*2]-prev[3+j*2])/2;
   p[1]-=min(7,6*speed);
  }
  // One hand stays on the ground as the other rises. A held wrist
  // cannot start lifting just because the next exposure is in flight.
  if(id==='beat'&&(f<=(j?21:17)||f>=(j?122:124)))p[1]=handY;
  // Scapula glide during weight acceptance. Avoid thrusting a dislocated
  // shoulder down when a hand is lifting: choose the attainable wrist instead.
  const down=ramp(p[1],-38,handY);
  const dx=p[0]-pivot[0],dy=p[1]-pivot[1],len=hypot(dx,dy);
  const extend=max(0,len-62.5);
  pivot[0]+=dx/max(1,len)*min(extend,8);
  pivot[1]+=dy/max(1,len)*min(extend,9);
  if(down>.01){
    const bound=p[1]-sqrt(max(0,62.95**2-(p[0]-pivot[0])**2));
    pivot[1]=mix(pivot[1],max(pivot[1],bound),down);
  }
  shoulders.push(pivot);
  let footX=z*14-x,footY=ground,rot=0;
  function moveFeet(dx,a,b){
    const u=clamp((f-a)/(b-a)),swing=sin(u*PI);
    // Lift before the leg swings. An advancing heel settles toe-up,
    // while a retreating foot reaches back with its outside edge.
    const front=dx>0,high=id==='recoil'?(j?10:14):front?13:10;
    footX+=dx*ramp(u,.085,.955);
    footY-=high*swing*(1+.12*sin(u*2*PI));
    rot+=swing*(front?24-34*ramp(u,.18,.79):19-14*ramp(u,.58,.93));
  }
  if(id==='recoil')moveFeet(-32,j?49:25,j?68:41);
  if(id==='ram'){
    const [travel,clearance,roll]=ramStep(f,j);
    footX+=travel;footY-=clearance;rot=roll;
  }
  if(id==='bluff'){
    const stride=j?29:32;
    moveFeet(stride,j?26:38,j?37:50);
    moveFeet(-stride,j?86:68,j?101:82);
  }
  if(air){
   const [world,clearance,angle]=air.feet[j];
   footX=world+17-x;footY=ground-clearance;rot=angle;
  }
  const off=7*z;
  const minHeight=footY-sqrt(max(0,60.95**2-(footX-off)**2));
  roots.push([off,min(-h+10,max(-h+.8*z,minHeight))]);
  feet.push([footX,footY]);toe.push(rot);
  const grab=id==='catch'&&!j?win(f,22,27,107,116):0;
  grip.push(grab);
  const temp=chain(pivot,p,upper,fore,-1,134);
  const a=atan2(temp[2][1]-temp[1][1],temp[2][0]-temp[1][0])/R;
  let angle=mix(clamp(a,-115,120),82,down);
  if(id==='catch'&&!j)angle=mix(angle,48,win(f,14,25,110,124));
  pitch.push(angle);
 }
 const damp=air?1-ramp(f,air.b+30,air.b+53):id==='catch'?1-ramp(f,211,232):1;
 const nod=.8*rock*(slam?1-ramp(f,91,102):reaction?1-ramp(f,82,110):damp)+2*sin(yaw*R);
 const face=id==='catch'?'watch':id==='rest'&&f<165?'pant':gape>.68?'roar':gape>.19?'strain':id==='recoil'&&f>24&&f<43?'grit':
   [69,128,129].includes(f)?'blink':'watch';
 return finish({x,hip,feet,hands,roots,shoulders,toe,pitch,grip,turn,yaw:yaw*R,rock,nod,face,air,hang,slam,response:reaction,action:blow});
}
import {carried} from './silver-catch.js?v=20261219_224021_gemini';
// Use the actual solved world contact twice. Approaching the athlete must
// never draw him in, and the floor must not move as the hand withdraws.
const gripOrigin=f=>{
 const g=retarget(drawn(f,'catch'),'catch',f);
 return add(g.pads[0],g.x,0);
};
const pinRef={start:gripOrigin(27),end:gripOrigin(107)};
export function partner(g,f){return carried(g,f,pinRef)}
export function pose(id,f,trial=-1){
 if(clips.has(id)&&[...groundIds,...jawIds,'vault','catch2','catch3','bite'].includes(id))return clips.get(id)[f];
 let g;
 if(id==='walk')g=walk(f,trial);
 else if(id==='stop'&&f>=81){
   // End the brake in place, look forward, then take a new driving
   // step. A repeating preview must not jump from four anchors to a sprint.
   g=gallop(f-81,'restart');g.x+=151;
 }
 else if(['charge','run','stop'].includes(id))g=gallop(f,id);
 else if(id==='chain'){
  if(f<130){
    g=gallop(f,'charge');
    const end=drawn(0,'slam'),w=1-win(f,0,11,114,130),spine=g.tilt;
    // The planted targets already converge to the next pose. Mixing
    // them again in local coordinates drags the planted knuckles backwards.
    g.hip=blend(g.hip,end.hip,w);
    for(const k of ['shoulders','roots'])g[k]=g[k].map((a,j)=>blend(a,end[k][j],w));
    finish(g);g.tilt=mix(spine,end.tilt,w);
  }
  else {g=drawn(f-130,'slam');g.x+=351}
 }else g=drawn(f,id);
 if(id==='stop'||id==='charge')g.pursuit=pursuit(id,f);
 g=id==='stop'&&f>=81?retarget(g,'charge',f-81):retarget(g,id,f);
 if(id==='catch'){
   g.other=partner(g,f);
   // The eyes go first, then the chin settles over the grip. As the
   // ankle passes the brow the chin follows with a smaller delayed arc.
   g.yaw+=R*(6.2*win(f,9,22,41,59)-3.5*win(f,61,71,81,91)+
      4.3*win(f,91,102,107,125)+3.5*win(f,129,148,158,180));
 }
 g.id=id;g.f=f;g.d=1;g.roar=g.face==='roar'?1:0;
 return g
}
// A repeating gait has a preceding stride, even when its local frame is zero.
// Return last lap's pose in this lap's coordinates for echoes and footprints.
export const lapDistance=rows=>['chain','recoil','charge','leap','meteor','vault'].includes(rows[0].id)?rows.at(-1).x-rows[0].x:
 rows[0].id==='stop'?rows.at(-1).x-rows[0].x+rows[1].x-rows[0].x:
 ['walk','run'].includes(rows[0].id)?rows.length*(rows[1].x-rows[0].x):0;
export function rowAt(rows,k){
 if(k>=0)return rows[k];
 const distance=lapDistance(rows);
 if(!distance||k< -rows.length)return;
 const p=rows[k+rows.length];
 return {...p,x:p.x-distance};
}
export const take=id=>sheets.find(s=>s.id===id);
import {vault,loadRig} from './silver-weight.js?v=20261219_224021_gemini';
import {throwClip} from './silver-throws.js?v=20261219_224021_gemini';
import {bite} from './silver-bite.js?v=20261219_224021_gemini';
import {groundIds,groundClip} from './silver-ground.js?v=20261219_224021_gemini';
import {jawIds,jawClip} from './silver-jaws.js?v=20261219_224021_gemini';
export const clips=new Map();
for(const {id,n} of sheets){
 const rows=groundIds.includes(id)?groundClip(id,n,clips.get('catch')[0]):
   jawIds.includes(id)?jawClip(id,n,clips.get('catch')):
   id==='catch2'||id==='catch3'?throwClip(id,clips.get('catch'),n,pose):
   Array.from({length:n},(_,f)=>id==='vault'?vault(f,clips.get('charge'),clips.get('leap')):
      id==='bite'?bite(f,clips.get('bluff')[f]):pose(id,f));
 if(id==='vault'){
   // Distribute the large retraction of the rear heel over the preceding
   // load. The sliding hip socket must not pop when the planted leg extends.
   const heights=rows.map(g=>g.roots.map(p=>p[1]-g.hip[1]));
   for(let f=0;f<104;f++){
     const g=rows[f];
     const roots=g.roots.map((p,j)=>{
       let offset=heights[f][j];
       for(let i=Math.max(0,f-9);i<=Math.min(f+9,104);i++)
          offset=Math.max(offset,heights[i][j]-1.83*Math.abs(f-i));
       return [p[0],g.hip[1]+offset]
     });
     rows[f]=loadRig(g,{roots});
   }
 }
 clips.set(id,rows);
}
