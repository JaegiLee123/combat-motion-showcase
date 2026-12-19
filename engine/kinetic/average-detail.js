// Timing and body mechanics for the side-on Kim rig. All units here are
// drawing pixels. The animator's event numbers remain on the original clock.
import {R,clamp,win,ramp,mix,add,length,chain} from './average-math.js?v=20261219_224021_gemini';
const {abs,sin,cos,PI,min,max,atan2,sqrt,hypot}=Math;
const pair=fn=>[fn(0),fn(1)];
export const wrap=v=>(v+1260)%360-180;
const ang=(p,q)=>atan2(q[1]-p[1],q[0]-p[0])/R;
const polar=(p,r,a)=>add(p,r*cos(a*R),r*sin(a*R));
const softer=(a,b,w)=>min(a,b)-Math.max(w-abs(a-b),0)**2/(4*w);
export const softLimit=(x,lo,hi,w)=>-softer(-softer(x,hi,w),-lo,w);
const smooth=(values,loop,k=1,circular=false)=>{
 let v=values;
 for(let j=0;j<k;j++)v=v.map((x,i)=>{
   const get=t=>v[loop?(t+v.length)%v.length:clamp(t,0,v.length-1)];
   const delta=t=>circular?wrap(get(t)-x):get(t)-x;
   return x+(delta(i-2)+4*delta(i-1)+4*delta(i+1)+delta(i+2))/16
 });
 return v
};
const reaches={push:1.25,hold:.84,tug:.55,drag:.78,punch:1.38,hook:1.08,combo:1.12,signal:.8,rally:.9};
const lead={startle:1.2,idle:3.5,signal:3,rally:2.7,stone:3.3,slip:1.5,duck:1.5,guard:1.7,brace:1,
  push:1.5,hold:1.3,drag:2.5,rest:2.7,cheer:2.2,stagger:1,hop:1.6,rise:2,brake:1.5,frontKick:1,roundKick:1};
const impacts={fly:[16,62,69],recoil:[24],fold:[24],fall:[42],down:[30],faceFall:[55],sideFall:[55],
 guard:[34],guardLow:[35],punch:[26],hook:[37],combo:[22,41],kick:[37],frontKick:[39],roundKick:[45],stone:[46,114],hop:[61]};
// Body leads the hand in a reach, but looks before changing direction.
// In a recoil the head keeps its authored snap and the arms have inertia.
export function timing(s,keys){
 const {id,n}=s,loop=!s.rows,run=s.group==='달리기',contact=impacts[id]||[];
 const peak=f=>contact.reduce((v,t)=>max(v,1-ramp(abs(f-t),0,5)),0);
 const plans=keys.map((v,i)=>({...v,gestures:v.gestures.map(a=>a.slice()),gain:loop?1:win(i,0,11,n-12,n-1)}));
 function adjust(read,write,lag,filter){
   const values=keys.map(read),v=smooth(values,loop,filter);
   const value=t=>v[loop?(t+n)%n:clamp(t,0,n-1)];
   for(let f=0;f<n;f++){
     const t=f-lag*(1-.82*peak(f)),i=Math.floor(t);
     write(plans[f],mix(values[f],mix(value(i),value(i+1),t-i),plans[f].gain*(1-.6*peak(f))))
   }
 }
 adjust(v=>v.gaze,(p,v)=>p.gaze=v,loop?.8:-(lead[id]||0),1);
 adjust(v=>v.twist,(p,v)=>p.twist=v,loop?-.6:-.32,1);
 adjust(v=>v.tilt,(p,v)=>p.tilt=v,loop?.35:.14,1);
 for(const j of [0,1]){
   const delay=loop?(j?.5:0):s.prone||s.rest?0:j?(.78+(s.idx%3||0)*.22):.16;
   for(const part of [0,1])adjust(v=>v.gestures[j][part],(p,v)=>p.gestures[j][part]=v,delay+(part?.52:0),1);
 }
 for(const [f,p] of plans.entries()){
   const {gain,gestures}=p;
   const cadence=2*PI*(f/n);
   if(loop){
     // The leading leg is met by the far arm. Keep one wrist lower
     // during passing, and give the head a quieter trajectory.
     const sway=sin(cadence*2-.63);
     p.hip+=run?(id==='run3'?-.32:.4):.72;
     p.gaze+=-.22*(p.tilt-s.lean)+sin(cadence-.9)*(id==='walk2'?3.2:1.1);
     p.twist+=1.5* cos(cadence+.27);
     gestures[0][1]+=1.7+2.4*sway;
     gestures[1][1]+=id==='back'?-20:id==='limp'?13:7.5-2*sway;
     if(id==='walk1'||id==='walk3'){
       const passing=win(f/n,.23,.34,.60,.77);
       gestures[0][1]+=14*passing;
       gestures[1][1]-=(id==='walk1'?12:9)*passing;
       gestures[0][0]+=5*passing;gestures[1][0]-=8*passing
     }
     p.roll=(run?3.8:2.3)*sin(cadence-.48);
   }else{
     const low=1-ramp(abs(p.tilt),35,60);
     // No change at the shared standing, seated or floor drawings.
     p.roll=-.13*p.twist*low*gain;
     if(id==='idle'||id==='rest'||id==='brace'){
       const breath=sin(2*PI*(f-6)/(id==='idle'?109:68));
       p.twist+=2.9*gain*breath;
       p.gaze+=1.65*gain*breath;
     }
     if(['push','tug','rest','stagger','cower','cling','stone'].includes(id)){
       const asym=gain;
       gestures[1][0]-=7.5*asym;
       gestures[1][1]+=4.7*asym;
       gestures[0][0]+=id==='stone'?0:3.4*asym
     }
     if(id==='drag'||id==='stagger'||id==='hold'||id==='rise'||id==='sit'){
       // Separate the gloves in projection without unbinding a contact.
       const spread=gain*(id==='drag'?.62:id==='stagger'?.68:id==='hold'?.66:.84);
       gestures[1][0]+=8.2*spread;gestures[1][1]+=7.6*spread;
       gestures[0][0]-=5.6*spread;gestures[0][1]-=3.1*spread
     }
     if(id==='fly'||id==='recoil'||id==='fold'){
       const t=f-s.event;
       gestures[1][0]+=13*win(t,1,9,18,38);
       gestures[0][1]-=7*win(t,1,8,16,26)
     }
   }
   p.lift=pair(j=>{
     const [arm,bend]=gestures[j];
     return p.gain*(ramp(arm,51,153)*1.92 + .49*ramp(bend,90,124))
   });
   p.reach=pair(j=>(reaches[id]||0)*gain*ramp(gestures[j][0],20,83)*(1-ramp(gestures[j][1],35,104)));
 }
 return plans
}
export function refine(s,frames,span,shoe){
 const loop=!s.rows,{id}=s;
 // Heel release is continuous through toe-off. The position of the
 // supporting ball is an invariant, including while the heel rises.
 const pressure=frames.map(({hip,roots,shoes,tilt,gain},f)=>pair(j=>{
   const foot=shoes[j],a=span[j][0],b=span[j][1];
   const [root,knee,end]=chain(add(roots[j],0,-hip),foot.p,a,b,1,142);
   const dorsum=wrap(ang(knee,end)-90-foot.pitch);
   const low=id==='stone'||id==='cower'||id==='duck'||id==='drag'||id==='kneel';
   const start=loop?29:low?36:46;
   const v=max(0,dorsum-start);
   return gain*(1-ramp(abs(tilt),42,low?72:60))*min(51,v*.86)*ramp(v,0,12)*(1-ramp(foot.h,.4,9));
 }));
 for(let j=0;j<2;j++){
   const rolls=smooth(pressure.map(p=>p[j]),loop,3);
   frames.forEach(({shoes,gain},f)=>{
     const ft=shoes[j];
     if(ft.pitch<0&&ft.planted||!gain||s.rest||s.id==='faceFall')return;
     let flat=1;
     for(let k=-4;k<=4;k++){
       const u=loop?(f+k+frames.length)%frames.length:clamp(f+k,0,frames.length-1);
       if(frames[u].shoes[j].pitch<0&&frames[u].shoes[j].planted)flat=min(flat,ramp(abs(k),0,4))
     }
     const lifted=rolls[f]*flat*gain*(1-ramp(ft.pitch,26,58));
     if(lifted>0)shoes[j]=shoe(j,ft.x,ft.h,min(77,ft.pitch+lifted),ft.planted);
   })
 }
 // Solve both leg workspaces together. Soft bounds prevent popping at
 // straight extension and avoid snapping the ankle inward at a deep bend.
 for(const p of frames){
   let bottom=-Infinity,top=Infinity;
   for(const j of [0,1]){
     const foot=p.shoes[j];if(!foot.planted)continue;
     const [a,b]=span[j],dx=foot.p[0]-p.roots[j][0],base=p.roots[j][1]-foot.p[1];
     const reach=a+b-(s.prone?.06:.1+.34*p.gain),short=a*a+b*b+2*a*b*cos(142*R);
     top=min(top,base+sqrt(max(0,reach**2-dx**2)));
     if(dx*dx<short)bottom=max(bottom,base+sqrt(short-dx*dx)+.04)
   }
   p.lo=bottom;p.hi=top;
   p.height=softLimit(p.hip,bottom,top,(s.prone?.1:1.47)*p.gain+.01)
 }
 // Anticipate each contact instead of hitting a hard leg-length limit
 // on the exact touchdown. Use the same lead time across the loop seam.
 const n=frames.length;
 for(let f=0;f<n;f++){
   const v=frames[f],limit=loop?.23:.45;
   if(s.prone||s.air||s.id==='hop')continue;
   for(let k=-5;k<=5;k++){
     if(!k)continue;
     const other=frames[loop?(f+k+n)%n:f+k];
     if(!other||!Number.isFinite(other.hi))continue;
     v.height=mix(v.height,min(v.height,other.hi+limit*k*k),v.gain)
   }
 }
 // Approach the lowest reachable height before the second heel lands.
 // The outgoing leg can then unload smoothly across double support.
 if(loop&&s.group==='걷기'){
   const y=frames.map(p=>p.height);
   for(let f=0;f<n;f++){
     let floor=y[f];
     for(let t=-7;t<=7;t++)floor=min(floor,y[(f+t+n)%n]+.055*t*t);
     frames[f].height=max(frames[f].lo,floor)
   }
 }
 const smoothH=smooth(frames.map(v=>v.height),loop,2);
 frames.forEach((p,i)=>{
   if(s.air&&i>=s.air[0]&&i<=s.air[1]||s.id==='hop'&&i>=30&&i<=61)return;
   const weight=p.gain*(s.rest?.18:loop?.88:.53);
   p.height=clamp(mix(p.height,smoothH[i],weight),p.lo,p.hi)
 });
}


// Apply a small angular fairing to the *free* parts of a chain. Rebuild
// with fixed radii and a signed bend instead of averaging joint positions.
export function articulate(s,frames,span){
 const loop=!s.rows;
 const passes=s.id==='roundKick'?3:2;
 for(const j of [0,1])for(const arms of [false,true]){
   const [a,b]=span[j+(arms?2:0)],part=arms?'arms':'legs';
   const prox=[],bend=[];
   for(const g of frames){
     const [p,k,q]=g[part][j];
     prox.push(ang(p,k));bend.push(wrap(ang(k,q)-ang(p,k)))
   }
   const first=smooth(prox,loop,arms?1:passes,true);
   const folds=smooth(bend,loop,arms&&['cling','faceFall','kneel'].includes(s.id)?4:passes);
   frames.forEach((p,i)=>{
     const ft=p.shoes[j],old=p[part][j];
     if(!arms&&ft.planted)return;
     let w=p.gain*(arms?.69:1);
     if(!arms){
        const at=d=>frames[(i+d+frames.length)%frames.length].shoes[j].planted;
        if(at(-1)||at(1))w*=.11;
        else if(at(-2)||at(2))w*=.49
     }
     if(arms){
       if((s.id==='crawl'||s.id==='kneel')&&!j){
         w*=s.id==='crawl'?1-max(win(i,12,18,33,40),win(i,58,64,84,93)):1-win(i,11,18,21,26)
       }
       if(['rest','cling'].includes(s.id))w*=1-p.grip;
       if(s.id==='cling'&&i>96)w=ramp(i,96,99);
       if(s.id==='kneel'&&i>22)w=ramp(i,22,25);
       if(s.id==='stone'&&!j)w*=1-win(i,38,44,50,56);
       if(s.event)w*=.42+.58*ramp(abs(i-s.event),0,5);
       if(s.id==='faceFall'&&!j)w=mix(w,.98,win(i,42,50,59,65))
     }
     if(!w)return;
     const u=prox[i],du=wrap(first[i]-u),db=folds[i]-bend[i];
     // Reduce weight only as far as the floor requires.
     for(let tries=0;tries<7;tries++){
       const alpha=u+w*du;
       const k=polar(old[0],a,alpha),q=polar(k,b,alpha+bend[i]+db*w);
       const height=arms?-5.4:ft.p[1]+ft.h;
       if(q[1]<=height&&k[1]<=max(arms?-4.15:-3.95,old[1][1]+.005)){
          p[part][j]=[old[0],k,q];break
       }
       w*=.52
     }
   })
 }
}


// Roll a free foot around its solved ankle. Keep the instep following
// the calf during the heel recovery. Never move either toe pivot on load.
export function pointToes(s,frames){
 const loop=!s.rows;
 for(const j of [0,1]){
   const rolls=frames.map(p=>{
     const ft=p.shoes[j],leg=p.legs[j];
     const delta=wrap(ang(leg[1],leg[2])-90-ft.pitch);
     const slack=s.prone?59:loop?35:45;
     return ft.planted?0:(delta-softLimit(delta,-slack,slack,9))*(s.prone?.74:1)
   });
   const aim=smooth(rolls,loop,2);
   const n=frames.length;
   frames.forEach((p,i)=>{
     const ft=p.shoes[j];
     if(ft.planted)return;
     let angle=ft.pitch,freedom=1;
     for(let k=-3;k<=3;k++){
       const row=frames[loop?(i+k+n)%n:i+k];
       if(row?.shoes[j].planted)freedom=min(freedom,ramp(abs(k),0,3))
     }
     const change=aim[i]*freedom*p.gain;
     for(let j0=0;j0<8;j0++){
       const a=angle+change*2**(-j0);
       const edge=(a<0?ft.heel:ft.ball)*sin(R*a)+7.75*cos(R*a);
       if(p.legs[j][2][1]+edge<0){ft.pitch=a;break}
     }
   });
   // Keep the free toes moving through the ankle arc. Restrict each
   // adjustment by the whole footprint, including a change of pivot.
   const raw=frames.map(p=>p.shoes[j].pitch);
   let pitch=raw;
   for(let pass=0;pass<12;pass++)pitch=frames.map((p,f)=>{
     const ft=p.shoes[j],angle=pitch[f];
     if(ft.planted||!p.gain)return angle;
     const delta=t=>pitch[loop?(f+t+n)%n:clamp(f+t,0,n-1)]-angle;
     const step=.092*(4*(delta(1)+delta(-1))-delta(2)-delta(-2))+.058*(raw[f]-angle);
     for(let w=1;w>.01;w*=.5){
       const a=angle+step*w;
       const edge=(a<0?ft.heel:ft.ball)*sin(R*a)+7.75*cos(R*a);
       if(p.legs[j][2][1]+edge<=0)return a
     }
     return angle
   });
   frames.forEach((p,f)=>p.shoes[j].pitch=pitch[f])
 }
}

// Solve the short interval before landing and after lift against both
// neighbouring poses. Penalise abrupt changes in angular speed; the
// supporting foot, take length and ballistic root are immutable.
export function settle(s,frames,span){
 const n=frames.length;
 for(const j of [0,1]){
   const [a,b]=span[j],angleAt=v=>[ang(v[0],v[1]),wrap(ang(v[1],v[2])-ang(v[0],v[1]))];
   const ref=frames.map(p=>angleAt(p.legs[j]));
   let current=ref;
   const reach=t=>s.rows?clamp(t,0,n-1):(t+n)%n;
   for(let pass=0;pass<(s.rows?14:30);pass++){
     current=frames.map((v,f)=>{
       const ft=v.shoes[j],prev=current[f];
       if(ft.planted||s.prone)return prev;
       const vals=prev.map((x,k)=>{
         const delta=t=>wrap(current[reach(f+t)][k]-x);
         return x+.094*(4*(delta(1)+delta(-1))-delta(2)-delta(-2))+.035*wrap(ref[f][k]-x)
       });
       const old=v.legs[j],hinge=clamp(vals[1],6,142),k=polar(old[0],a,vals[0]),q=polar(k,b,vals[0]+hinge);
       const cap=ft.p[1]+ft.h-.015;
       const candidate=q[1]>cap?chain(old[0],[q[0],cap],a,b,1,142):[old[0],k,q];
       if(candidate[1][1]>max(-3.94,old[1][1]+.001)||candidate[2][1]>cap+.01)return prev;
       v.legs[j]=candidate;return angleAt(candidate)
     })
   }
   if(s.id==='fly'){
     // The torso stops first on the initial landing. Free ankles follow
     // their world-space paths briefly before the smaller second bounce.
     const ys=smooth(frames.map(p=>p.legs[j][2][1]),false,2);
     frames.forEach((v,f)=>{
       const w=win(f,55,60,65,70)*(j?.48:.91);
       if(!w)return;
       const ft=v.shoes[j],old=v.legs[j];
       const y=min(ft.p[1]+ft.h-.015,mix(old[2][1],ys[f],w));
       const leg=chain(old[0],[old[2][0],y],a,b,1,142);
       if(leg[1][1]<-4&&leg[2][1]<=ft.p[1]+ft.h)v.legs[j]=leg
     })
   }
 }
}
