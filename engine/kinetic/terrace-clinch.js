// Two different pivots. A jaw throw releases at the peak of the pull.
// The one-leg slam stays attached until the shoulder meets the riverbed.
import {pose} from './average-motion.js?v=20261219_224021_gemini';
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {blend,add,chain,length,ramp,win,drawing,mix} from './average-math.js?v=20261219_224021_gemini';
const {round,min,max,sin,cos,hypot,atan2,PI}=Math,R=PI/180;
const at=(p,h,d,r)=>[(p[0]-h[0])*d*cos(r)-(p[1]-h[1])*sin(r),(p[0]-h[0])*d*sin(r)+(p[1]-h[1])*cos(r)];
const pin=(p,h,q,d,r)=>{const [x,y]=at(q,p.hip,d,r);return [h[0]-x,h[1]-y]};
const held=(i,f,p,xy,d,r,carried=true)=>({
 i,x:xy[0],y:xy[1]-p.hip[1],side:d,roll:r,centre:xy,carried,mode:carried?'cargo':'air',
 g:{...p,id:'lift-'+i,sourceFrame:p.f,f,support:[false,false],expression:carried?'panic':'hurt'}
});
const extend=([a,b,c],dest,w)=>chain(a,blend(c,dest,w),length(a,b),length(b,c),-1,173);
const tip=(v,q)=>{const [x,y]=at(q,v.g.hip,v.side,v.roll);return add(v.centre,x,y)};
export function biteTurn(c,{ape,e,marks,s}){
 const {zero:z,x,y,release,grip,carrier}=c;
 const rows=rowsFor(take('bite2'),true);
 // Keep the jaw loaded for 23 distinct exposures, then follow through.
 const pivot=ape.slice(z,z+12);
 for(let t=12;t<=158;t++){
   const u=round(t<34?36*(t-12)/22:t<71?t+2:t<110?mix(73,117,(t-71)/39):mix(117,251,(t-110)/48));
   const g=rows[u];
   ape[z+t]={i:0,x:x-s*g.x,y,g,side:-1,mode:'jawCast'}
 }
 // Turn on the same planted knuckles as the first approach, now
 // looking towards the point of impact instead of flipping at takeoff.
 for(let t=159;t<=179;t++){
    const q=pivot[max(0,11-(t-159))];
    ape[z+t]={...q,x,y}
 }
 e(z+165,'step',0,x,y,1,.6);
 const mouth=f=>{
    const a=ape[f];return [a.x-s*a.g.mouth[0],a.y+s*a.g.mouth[1]]
 };
 c.hand=mouth;c.pivot='jaw';
 for(const m of marks)if(m.i===carrier&&m.part==='heave'){
   [m.x,m.y]=mouth(m.f);
   if(m.kind==='snatch'){m.kind='hit';m.part='jaw'}
 }
}
// A change of facing swaps the projected near side. Preserve the arc of
// the free limbs in stage coordinates through that change, then solve
// their two bone chains back in the new local frame.
function followThrough(track,lo,hi,foot){
 const source=track[lo],end=track[hi];
 const polar=(v,a,b)=>{
    const q=tip(v,a),p=tip(v,b);
    return [atan2(p[1]-q[1],p[0]-q[0]),length(p,q)]
 };
 const steer=(v,a,b,t)=>{
    const u=a[0]+atan2(sin(b[0]-a[0]),cos(b[0]-a[0]))*t-(v.roll||0);
    const len=mix(a[1],b[1],t);
    return [len*cos(u)*v.side,len*sin(u)]
 };
 for(let f=lo+1;f<hi;f++){
    const v=track[f],g=v.g,t=(f-lo)/(hi-lo);
    const align=(name,j,side)=>{
       const prev=source.g[name][j],next=end.g[name][j];
       const [a,b,c]=g[name][j];
       const path=steer(v,polar(source,prev[0],prev[2]),polar(end,next[0],next[2]),t);
       return chain(a,add(a,...path),length(a,b),length(b,c),side,166)
    };
    g.arms=[align('arms',0,-1),align('arms',1,-1)];
    if(foot){
       const toe=p=>polar(p,p.g.legs[1][2],p.g.feet[1]);
       const free=align('legs',1,1);
       g.legs=[g.legs[0],free];
       g.feet=[g.feet[0],add(free[2],...steer(v,toe(source),toe(end),t))]
    }
 }
}
function land(ctx,i,when,endX,d,y,u=62){
 const {write,N,hold,e}=ctx,stop=when+47;
 write(i,when,stop,(f,q)=>{
   const p=pose('fly',round(mix(u,123,q)));
   return {i,x:endX+d*(p.x-pose('fly',u).x),y,side:d,g:p,mode:'rest'}
 });
 hold(i,stop+1,N-1,y,d);
 e(when,'land',i,endX,y,-d,1.26)
}
function receive(c,ctx,b,point,offset){
 const {write,step,roster,act,e}=ctx,{carrier:i,other:j,y,impact:h}=c;
 const X=point[0]+offset;
 const start=h-26;
 step(j,b,start-1,X,y,-1);
 act(j,start,h-8,X,y,-1,'guard',0,26,'close');
 write(j,h-7,h+44,f=>{
   const u=round(drawing([[h-7,0],[h,16],[h+3,16],[h+7,23],[h+44,62]],f)[0]),g=pose('fly',u);
   return {i:j,x:X-g.x,y,side:-1,g,mode:u>20?'air':'stand'}
 });
 land(ctx,j,h+44,roster[j][h+44].x,-1,y);
 c.contact=[point[0]+12,point[1]+3];c.landOther=h+44;
 e(h,'collision',j,...c.contact,1,2.25,c.kind,{source:i})
}
function mouthCast(c,ctx,a,b){
 const {write,step,roster,g}=ctx,{grip,release,impact,hand,carrier:i,x,y}=c;
 const reach=x-109;
 step(i,a,grip-12,reach,y,1);
 write(i,grip-11,release,f=>{
   const t=f-grip,k=ramp(t,6,22),grab=ramp(t,-9,0),q=hand(f);
   const p=pose('fly',round(drawing([[-11,0],[0,12],[8,16],[16,22],[22,26]],t)[0]));
   const r=drawing([[-11,0],[6,0],[10,10],[15,53],[19,88],[22,109]],t)[0]*R;
   const aim=drawing([[-11,6],[1,14],[8,38],[16,29],[22,58]],t)[0]*R;
   const dest=pin(p,add(q,-32*cos(aim),-32*sin(aim)),p.arms[0][0],1,r);
   const pos=blend([reach+p.x,y+p.hip[1]],dest,ramp(t,5,9));
   // Preserve each print until the pull actually takes the weight.
   if(t<=6)pos[0]=reach+p.x;
   const off=[q[0]-pos[0],q[1]-pos[1]];
   const local=[off[0]*cos(r)+off[1]*sin(r),p.hip[1]-off[0]*sin(r)+off[1]*cos(r)];
   const [front,far]=p.arms;
   const arms=[extend(front,local,grab),extend(far,add(far[0],-24,14),k)];
   const v=held(i,f,{...p,arms},pos,1,r,t>=0);
   v.jaw=true;v.locked=t>=0;
   if(t<0){v.mode='jaw';v.g.support=p.support;v.g.expression='grit'}
   return v
 });
 const initial=roster[i][release],dt=impact-release,[X,Y]=initial.centre;
 write(i,release+1,impact,f=>{
   const t=f-release,u=t/dt,r=R*mix(109,111,u);
   const p=pose('fly',round(mix(26,43,u)));
   const [front,far]=p.arms,w=1-ramp(t,0,11);
   const arms=[extend(front,add(front[0],20,-25),w),extend(far,add(far[0],-24,14),w)];
   const pos=[X+5.26*t,mix(Y,y-97,u)-g*t*(dt-t)/2];
   return held(i,f,{...p,arms},pos,1,r,false)
 });
 const struck=roster[i][impact],h=impact+24;
 const [xx,yy]=struck.centre;
 receive(c,ctx,b,tip(struck,struck.g.head),45);
 write(i,impact+1,h-1,f=>{
   const t=f-impact,k=t/24,p=pose('fly',round(mix(43,62,k)));
   const d=t<6?1:-1;
   const angle=mix(60,40,ramp(t,2,24))-p.tilt*d;
   return held(i,f,p,[xx+1.95*t,mix(yy,y+pose('fly',62).hip[1],k)-g*t*(24-t)/2],d,angle*R,false)
 });
 followThrough(roster[i],impact+1,impact+13,false);
 c.ground=h;land(ctx,i,h,xx+1.95*24,-1,y)
}
function ankleDrive(c,ctx,a,b){
 const {write,step,roster,e}=ctx,{zero:z,grip,impact,release,hand,carrier:i,y}=c;
 c.pivot='ankle';
 const first=pose('frontKick',32),origin=hand(grip)[0]-first.legs[0][2][0]-first.x;
 step(i,a,grip-17,origin,y,1);
 write(i,grip-16,grip-1,f=>{
   const g=pose('frontKick',32+(f-grip)*2);
   return {i,x:origin+g.x,y,side:1,g,mode:'close'}
 });
 write(i,grip,release,f=>{
   const t=f-z,pt=hand(f);
   const angle=drawing([[34,-119],[40,-127],[47,-138],[53,-130],[61,-105],[66,-76],[71,-45],[76,-20],[79,-4],[84,4]],t)[0];
   // Transfer the near silhouette to the far side over the crown.
   const d=t<62?1:-1;
   const u=round(drawing([[34,26],[47,29],[57,32],[62,34],[70,43],[77,55],[84,66]],t)[0]);
   const kick=pose('frontKick',min(35,32+t-34)),fall=pose('fly',u);
   const w=ramp(t,36,46);
   const shift=(a,b)=>blend(a,b,w);
   const bones=(l,k,side)=>chain(shift(l[0],k[0]),shift(l[2],k[2]),length(l[0],l[1]),length(l[1],l[2]),side,158);
   const p={...fall,head:shift(kick.head,fall.head),chest:shift(kick.chest,fall.chest),hip:shift(kick.hip,fall.hip),
      tilt:mix(kick.tilt,fall.tilt,w),gaze:mix(kick.gaze,fall.gaze,w),
      arms:fall.arms.map((l,j)=>bones(kick.arms[j],l,-1)),
      legs:fall.legs.map((l,j)=>bones(kick.legs[j],l,1))};
   // The other knee comes up late, then the leg kicks free behind the sweep.
   const other=p.legs[1],weight=win(t,36,47,71,81);
   const boot=add(other[0],d*(t<62?-29:29),16+6*sin(t*.31));
   p.legs[1]=chain(other[0],blend(other[2],boot,weight),length(other[0],other[1]),length(other[1],other[2]),1,156);
   p.feet=p.legs.map((l,j)=>add(l[2],...shift(
       add(kick.feet[j],-kick.legs[j][2][0],-kick.legs[j][2][1]),
       add(fall.feet[j],-fall.legs[j][2][0],-fall.legs[j][2][1]))));
   const foot=p.legs[0][2],raw=atan2(p.head[1]-foot[1],d*(p.head[0]-foot[0]));
   const r=angle*R-raw;
   const k=win(t,36,45,70,81),flail=sin(.22*t);
   const arms=p.arms.map((l,j)=>extend(l,add(l[0],j?-22:19+6*flail,j?-12-8*flail:-27),k));
   // Compress the projected shoulder and hip separation for the
   // edge-on silhouette, keeping the captured ankle on the palm.
   const across=win(t,54,61,62,70);
   if(across>0){
      const shank=p.legs[0];
      const desired=add(foot,-6.3*cos(r)*across,d*6.3*sin(r)*across);
      const re=chain(shank[0],desired,length(...shank),length(shank[1],foot),1,168);
      p.feet[0]=add(p.feet[0],re[2][0]-foot[0],re[2][1]-foot[1]);
      p.legs[0]=re;
      const narrow=(limb,joint)=>{
        const root=blend(limb[0],joint,.92*across);
        return limb.map(q=>add(q,root[0]-limb[0][0],root[1]-limb[0][1]))
      };
      p.legs[1]=narrow(p.legs[1],p.hip);
      for(let j=0;j<2;j++)arms[j]=narrow(arms[j],p.chest)
   }
   const pos=pin(p,pt,p.legs[0][2],d,r);
   return held(i,f,{...p,arms},pos,d,r)
 });
 followThrough(roster[i],z+51,z+71,true);
 const hit=roster[i][impact],at=tip(hit,hit.g.head);
 receive(c,ctx,b,at,66);
 const base=roster[i][release];c.ground=release+1;
 land(ctx,i,c.ground,base.x+1,-1,y,67);
 e(release,'pound',i,base.x+35,y,1,1.9,'anvil')
}
export function overhead(c,ctx,a,b){
 if(c.kind==='heave')mouthCast(c,ctx,a,b);
 else ankleDrive(c,ctx,a,b)
}

