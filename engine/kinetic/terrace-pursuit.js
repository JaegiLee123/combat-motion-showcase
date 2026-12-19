import {river,reinforce} from './terrace-river.js?v=20261219_224021_gemini';
import {biteTurn,overhead} from './terrace-clinch.js?v=20261219_224021_gemini';
import {chase,tiredPursuit} from './terrace-relay.js?v=20261219_224021_gemini';
import {pose} from './average-motion.js?v=20261219_224021_gemini';
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {follow} from './terrace-follow.js?v=20261219_224021_gemini';
import {clamp,mix,add,win,blend,chain,length,ramp,drawing} from './average-math.js?v=20261219_224021_gemini';
import {config} from './terrace-energy.js?v=20261219_224021_gemini';
const {PI,abs,min,max,sin,cos,hypot,round,atan2}=Math;
const cues=[
 // First column is a boundary in the original river crossing.
 [2411,'어깨 너머',1,-1,'sweep',73,78,1.47,5.5],
 [2630,'정면 투척',1,1,'pitch',88,61,1.33,6.7],
 [3110,'손목 물고 넘기기',-1,1,'heave',86,56,1.12,5.3],
 [3701,'회전 질주',-1,1,'vault',166,142,1.98,7.4],
 [4070,'발목 잡아 내려찍기',-1,1,'anvil',79,84,1.38,6.2]
];
const idle=rowsFor(take('idle'),false),resting=rowsFor(take('rest'),false);
const frame=(i,x,y,side,g,mode='stand')=>({i,x,y,side,g,mode});
const ease=(t,a,b)=>ramp(t,a,b);
const rad=PI/180;
const stop=(t,a,b)=>1-(1-clamp((t-a)/(b-a)))**2;
const local=(p,h,side,angle)=>[(p[0]-h[0])*side*cos(angle)-(p[1]-h[1])*sin(angle),
   (p[0]-h[0])*side*sin(angle)+(p[1]-h[1])*cos(angle)];
export function assemble(src,rest){
 const {size:s,gravity:g,stones,footwork}=src,people=50;
 let extra=0;
 const clashes=cues.map(([at,title,src,dst,kind,contact,release,lift,speed],id)=>{
   const delay=rest.has(id)?config.restFrames:0;
   const start=at+extra,bid=start+12,retry=bid+delay,zero=start+delay;
   extra+=180+delay;
   return {id,at,title,src,dst,kind,delay,bid,retry,start,zero,end:zero+179,
     grip:zero+34,impact:zero+contact,release:zero+release,lift,speed,
     carrier:21+2*id,other:22+2*id}
 });
 const extraRiver=720,bridge=4209;
 const stamp=f=>f+(f>=bridge?extraRiver:0)+clashes.reduce((sum,c)=>sum+(f>=c.at?180+c.delay:0),0);
 const sourceTime=f=>{
    let shift=0;
    for(const c of clashes){
       if(f<c.start)break;
       if(f<=c.end)return c.at-1;
       shift+=180+c.delay
    }
    return f-shift<bridge?f-shift:Math.max(bridge-1,f-shift-extraRiver)
 };
 const N=src.N+extra+extraRiver,time=Array.from({length:N},(_,f)=>sourceTime(f));
 const roster=src.roster.map(track=>time.map(f=>track[f])),ape=roster[0];
 const signal=src.signal.map(f=>stamp(f)),marks=src.marks.map(m=>({...m,f:stamp(m.f)}));
 const e=(f,kind,i,x,y,side=1,level=1,part='',more={})=>marks.push({f,kind,i,x,y,side,level,part,...more});
 const chapters=src.chapters.map(([f,title])=>[stamp(f===2410?2411:f),title]);
 for(let i=21;i<=people;i++){roster.push(Array(N));signal.push(Infinity)}
 const write=(i,a,b,fn)=>{for(let f=a;f<=b;f++)roster[i][f]=fn(f,(f-a)/max(1,b-a))};
 const run=(...args)=>footwork({roster,write,e},...args);
 const step=(i,a,b,x,y,d)=>run(i,a,b,roster[i][a-1].x,x,y,d);
 const act=(i,a,b,x,y,d,id,l,h,mode='stand')=>{
    const start=pose(id,l).x;
    write(i,a,b,(f,k)=>{
      const p=pose(id,round(mix(l,h,k)));
      return frame(i,x+d*(p.x-start),y,d,p,mode)
    })
 };
 const hold=(i,a,b,y,d)=>{
    const x=roster[i][a-1].x;
    write(i,a,b,(f,k)=>frame(i,x,y,d,pose('fallen1',round(80*k)),'rest'))
 };
 // Let the incoming fighter finish his independent flight in real time.
 const airborne=clashes[2];
 for(let j=0;j<=41;j++)roster[16][airborne.start+j]=src.roster[16][3110+j];
 for(let f=airborne.start+42;f<stamp(3152);f++)roster[16][f]=src.roster[16][3152];
 for(const m of marks)if(m.i===16&&m.f===stamp(3126))m.f=airborne.start+16;
 const journey={...src.journey,
   catchAt:stamp(src.journey.catchAt),release:stamp(src.journey.release),
   jumps:src.journey.jumps.map(([i,a,b])=>[i,stamp(a),stamp(b)]),
   cable:f=>src.journey.cable(sourceTime(f))};
 const dispatch={marks,step,run,act,hold,write,ape,roster,s,g,e,signal,N};
 for(const c of clashes){
    c.x=ape[c.start-1].x;c.y=ape[c.start-1].y;
    chapters.push([c.start,c.delay?['','첫 탈진','','거목 아래 반격','마지막 포위'][c.id]:c.title]);
    if(c.delay)chapters.push([c.retry-4,c.title]);
    for(const t of new Set([c.bid,c.retry]))e(t,'strain',0,c.x,c.y,c.src,1,c.kind,{lift:c.lift,speed:c.speed});
    animateApe(c,dispatch);
    if(c.kind==='heave')biteTurn(c,dispatch);
    if(c.kind==='vault'){
       for(let j=marks.length-1;j>=0;j--){
          const m=marks[j];
          if(m.f>c.end&&m.f<=c.end+180&&m.kind==='step'&&m.i===0)marks.splice(j,1)
       }
       tiredPursuit(c,dispatch);
       chapters.push([c.end+1,'숨 고르며 걷기']);
       chapters.find(r=>r[1]==='폭포 추격')[0]=c.end+78;
       chapters.push([c.zero+138,'회전 투척'])
    }
 }
 const riverStart=stamp(bridge)-extraRiver;
 river({...dispatch,chapters,marks,stamp},riverStart);
 const lens=follow(ape);
 for(const c of clashes)fight(c,{...dispatch,lens});
 reinforce({...dispatch,lens,marks,stamp},riverStart);
 for(let i=21;i<=people;i++)for(let f=0;f<N;f++)if(!roster[i][f])throw Error('exposure '+i+' @ '+f);
 for(let k=marks.length-1;k>=0;k--){
    const m=marks[k];
    if(m.kind==='step'&&m.i>20&&m.f<signal[m.i])marks.splice(k,1)
 }
 marks.sort((a,b)=>a.f-b.f);
 chapters.sort((a,b)=>a[0]-b[0]);
 return {N,size:s,people,roster,marks,journey,signal,lens,chapters,clashes,stamp,sourceTime,stones}
}
// Five different centre-of-mass paths. The palm is solved before the
// held fighter so even a short reach does not stretch either arm.
function animateApe(c,{ape,e,s}){
 const {start,zero,end,bid,retry,x,y,src,dst,kind,grip,impact,release}=c;
 const reverse=src!==dst,flip=kind==='sweep'?58:kind==='vault'?48:kind==='anvil'?61:53;
 const path={
   sweep:[[34,88,-51],[43,67,-91],[53,40,-138],[58,0,-150],[66,-61,-126],[73,-99,-78],[78,-94,-65]],
   pitch:[[34,87,-51],[38,73,-60],[45,33,-96],[51,5,-129],[53,10,-131],[56,38,-117],[59,83,-106],[61,99,-109]],
   heave:[[34,-81,-69],[52,-38,-103],[56,-17,-120]],
   vault:[[34,-89,-51],[43,-56,-100],[48,0,-145],[55,42,-153],[63,94,-117]],
   anvil:[[34,-84,-57],[39,-79,-64],[47,-57,-108],[56,-24,-143],[61,0,-149],[66,32,-137],[71,72,-109],[75,91,-85],[79,99,-59],[84,86,-34]]
 }[kind];
 const signAt=t=>t<(src===-1?6:-99)?1:t<(reverse?flip:200)?src:dst;
 for(let f=start;f<=end;f++){
   const weak=c.delay&&f>=bid&&f<retry;
   const t=f<bid?f-start:weak?12:f-zero;
   const age=f-bid,d=signAt(t)*(t>134&&dst===-1?-1:1);
   const k=win(t,6,32,release-zero,release-zero+28);
   const effort=weak?win(age,0,14,c.delay-22,c.delay):0;
   const breath=effort*sin(age*.215);
   const flinch=weak?max(...[36,80,123].map(a=>win(age,a,a+3,a+4,a+12))):0;
   const thrust=kind==='anvil'?win(t,56,79,90,126):0;
   const lean=win(t,9,30,36,48)+(kind==='anvil'?1.32*win(t,68,84,90,109):0)+.58*win(t,release-zero,release-zero+9,release-zero+15,release-zero+37);
   const lift=win(t,35,53,60,release-zero+6);
   const pivot=max(src===-1?win(t,1,5,6,11):0,dst===-1?win(t,129,134,135,141):0);
   const front=max(pivot,reverse?win(t,flip-5,flip-1,flip+1,flip+5):0);
   const v=weak?resting[round(199*age/c.delay)]:idle[t];
   const X=x+thrust*48;
   const reach=weak?win(age,43,64,67,91):0;
   const crouch=11*lean-4*lift+effort*9-reach*5;
   const hip=add(v.hip,0,crouch*.75);
   const chest=add(v.chest,-8*lift+6*lean-13*front-7*flinch, crouch-17*lift+8*effort+3*breath);
   const head=add(v.head,-5*lift+9*lean-15*front-13*flinch,crouch-18*lift+14*effort+6*breath-6*flinch);
   const [tx,ty]=drawing(path,min(release-zero,max(34,t)));
   const target=[tx*d/s,ty/s];
   const arms=[],pads=[],wrists=[],shoulders=[],legs=[],feet=[];
   for(let j=0;j<2;j++){
     const [a,b,q]=v.arms[j],sh=blend(a,add(chest,j?-9:11,j?2:-2),max(k,effort,win(t,8,21,41,84)));
     const sling=kind==='pitch'&&!weak;
     const follow=sling?win(t,61,67,68,85):0;
     const armSweep=sling&&j?win(t,55,61,65,78):0;
     const hand=add(target,(j?-12:0)+17*follow-9*armSweep,(j?8:0)+59*follow+20*armSweep);
     // A tired reach stalls halfway. Both knuckles return to the riverbed.
     const aim=blend(j?q:add(q,reach*19,-reach*24),add(hand,-10,0),k);
     const arm=chain(sh,aim,length(a,b),length(b,q),-1,155);
     const end=blend(add(v.pads[j],arm[2][0]-q[0],arm[2][1]-q[1]),add(arm[2],10,0),k);
     arms.push(arm);shoulders.push(sh);wrists.push(mix(v.wrists[j],0,k));pads.push(end);
     const [r,n,l]=v.legs[j],root=add(r,0,crouch*.75);
     const leg=chain(root,l,length(r,n),length(n,l),1,155);
     legs.push(leg);feet.push(leg[2])
   }
   if(pivot){
      head[0]*=1-pivot;chest[0]*=1-pivot;
      for(let a=0;a<2;a++){
        const pt=[(a?1:-1)*d*39,-4];
        const root=blend(v.arms[a][0],add(chest,(a?1:-1)*d*15,-1),pivot);
        const tip=blend(v.arms[a][2],add(pt,0,-11),pivot);
        const [h,k,u]=v.arms[a];
        arms[a]=chain(root,tip,length(h,k),length(k,u),-1,160);
        shoulders[a]=root;pads[a]=blend(v.pads[a],pt,pivot);
      }
   }
   const g={...v,id:weak?'rest':'hoist',f:weak?v.f:t,hip,chest,head,arms,pads,wrists,shoulders,legs,feet,
     tilt:v.tilt+lean*14-lift*18+effort*9,turn:front,rear:kind==='vault'&&front>.4,action:weak?null:{t:f-impact,load:k}};
   if(kind==='vault'&&t>12&&!weak){
      ape[f]=chase(c,g,t,s);
      if([63,79,95,111,127,143,159].includes(t))e(f,'step',0,ape[f].x+9,y,1,.92)
   }else ape[f]={...frame(0,X,y,d,g,weak?'winded':'hoist'),weak:!!weak,breath,planted:!thrust}
 }
 const hand=f=>{
    const a=ape[f];return [a.x+a.side*s*a.g.pads[0][0],a.y+s*a.g.pads[0][1]]
 };
 c.hand=hand;
 e(grip,'snatch',c.carrier,...hand(grip),src,.88,kind);
 e(release,'cast',c.carrier,...hand(release),dst,1.1,kind);
 e(zero+43,'step',0,x,y,src,.84);
 e(impact+5,'step',0,ape[impact].x,y,dst,.94);
 if(c.delay){
    e(bid,'breath',0,x,y,src,.8,'',{duration:c.delay});
    e(bid+64,'whiff',0,x+src*65,y-38,src,config.weakPower);
    e(retry,'ready',0,x,y,src,.84)
 }
}


// Unbound extras approach from the actual screen edges. Their first
// eight exposures belong to recognition and a weight shift, never a queue.
function fight(c,ctx){
 const {write,step,run,act,hold,roster,e,ape,g,signal,lens,N}=ctx;
 const {src,dst,x,y,carrier:i,other:j,start,zero,bid,retry,grip,impact,release,end,kind,hand}=c;
 
 const arriving=(who,side,at)=>{
   const d=-side,origin=lens[at].x+side*331.5;
   const begin=at-22;
   const off=side>0?max(lens[at].x,lens[begin].x)+402:min(lens[at].x,lens[begin].x)-402;
   const before={...frame(who,off,y,d,pose('idle',0),'reserve'),hidden:true};
   roster[who].fill(before,0,begin);
   
   write(who,at,at+7,(f,a)=>frame(who,origin+d*pose('startle',round(a*9)).x,y,d,
      {...pose('startle',round(a*9)),expression:'startle'},'spot'));
   run(who,begin,at-1,off,origin,y,d);
   for(let f=begin;f<at;f++){
      const v=roster[who][f],p=v.g;
      v.mode='unaware';
      v.g={...p,id:'walk-in-'+who,head:[p.head[0]-(who===27?6:4),p.head[1]]}
   }
   signal[who]=at;
   e(at+8,'step',who,origin,y,d,.42);
   return at+8
 };
 const punch=(who,from,h,side,style='hook')=>{
   const leg=style==='frontKick',p=leg?39:style==='hook'?37:26;
   const d=-side,base=x+side*(side===ape[h].side?(leg?112:style==='punch'?117:112):leg?65:style==='punch'?74:89);
   const a=h-15;
   step(who,from,a-1,base,y,d);
   act(who,a,h,base,y,d,style,0,p,'close');
   act(who,h+1,h+14,roster[who][h].x,y,d,style,p,leg?82:style==='hook'?71:67,'close');
   const v=roster[who][h],q=leg?v.g.feet[0]:v.g.arms[0][2];
   e(h,'counter',who,v.x+d*(q[0]+(leg?0:11)),v.y+q[1],d,1.12,leg?'foot':'back',{move:style,limb:0,weakHit:true});
   return h+15
 };
 let a=arriving(i,src,start-54),b=arriving(j,dst,start-24);
 const carousel=kind==='vault',pitch=kind==='pitch';
 const custom=kind==='anvil'||kind==='heave';
 const s0=hand(grip),catchX=s0[0]-(carousel?pose('fly',0).legs[0][2][0]:0);
 if(c.delay){
   a=punch(i,a,bid+36,src);
   b=punch(j,b,bid+80,dst,'frontKick');
   a=punch(i,a,bid+123,src,'punch');
 }
 if(custom)overhead(c,ctx,a,b);
 else{
 step(i,a,grip-1,catchX,y,-src);
 // Rotate the whole articulated body about the actual hip, while the
 // separate airborne and landing poses continue to change underneath.
 // Free extremities trail the pivot. The ankle caught in the fist is
 // never moved by the secondary action, even at peak angular speed.
 const recoil=(p,f)=>{
   const k=win(f,grip+3,grip+16,release+3,impact-2);
   if(!k||(!carousel&&!pitch))return p;
   const pulse=carousel?sin((ape[min(f,release)].g.theta||0)*rad-.66):sin((f-grip)*.16);
   const reach=([a,b,d],tip,s)=>chain(a,blend(d,tip,k),length(a,b),length(b,d),s,156);
   const arms=p.arms.map((l,j)=>{
     const direction=(carousel?j?-32+29*pulse:-134+31*pulse:j?-95+54*pulse:-165+18*pulse)*rad;
     const len=j?32:35;
     return reach(l,add(l[0],len*cos(direction),len*sin(direction)),-1)
   });
   const back=p.legs[1];
   const trail=reach(back,add(back[0],-21-11*pulse,22+9*pulse),1);
   const heel=add(p.feet[1],trail[2][0]-back[2][0],trail[2][1]-back[2][1]);
   return {...p,id:'travel-'+i,f,sourceFrame:p.f,arms,legs:[p.legs[0],trail],feet:[p.feet[0],heel],gaze:p.gaze+9*pulse*k}
 };
 const rolled=(f,p,hx,hy,roll,mode)=>{
    p=recoil(p,f);
    const v=frame(i,hx,hy-p.hip[1],-src,{...p,support:[false,false],expression:'panic'},mode);
    v.roll=roll*rad;v.carried=f<=release;v.centre=[hx,hy];
    return v
 };
 const airborne=impact>release;
 
 const roll=f=>{
   const vals={
     sweep:[[grip,0],[zero+46,43],[zero+58,2],[impact,-89],[release,-104]],
     pitch:[[grip,0],[zero+40,-14],[zero+51,-65],[zero+54,-55],[release,4],[release+7,32],[impact,62]],
     vault:[[grip,0],[zero+48,-14],[release,58],[impact,108]],
   }[kind];
   return drawing(vals,clamp(f,grip,vals.at(-1)[0]))[0]
 };
 const liftPose=f=>pose('fly',round(mix(16,34,ease(f,grip,release))));
 const atAngle=f=>drawing([[grip,0],[grip+8,16],[grip+16,22],[zero+64,26],
   [zero+81,32],[zero+91,26],[zero+103,24],[zero+115,28],[zero+130,25],[release,29]],f)[0];
 write(i,grip,release,f=>{
   const h=hand(f);
   if(carousel){
      const g=ape[f].g;
      
      // The ankle is the pivot, not the waist. The bent knee, separate
      // trailing boot, elbows and a bracing arm lag the rotation.
      const a=pose('fly',round(atAngle(f)));
      const ankle=a.legs[0][2];
      const zeroAngle=atan2(a.head[1]-ankle[1],a.head[0]-ankle[0])/rad;
      const angle=(g.theta-zeroAngle)*ramp(f,grip,grip+6);
      const [dx,dy]=local(ankle,a.hip,1,angle*rad);
      return rolled(f,a,h[0]-dx,h[1]-dy,angle,'cargo')
   }
   const p=liftPose(f);
   return rolled(f,p,...h,roll(f),'cargo')
 });
 const finalHold=roster[i][release];
 const [rx,ry]=finalHold.centre;
 if(airborne){
   const dt=impact-release,dy=y-(pitch?85:84)-ry;
   const v=pitch?4.79:6.9;
   write(i,release+1,impact,f=>{
     const t=f-release,hy=ry+dy*t/dt-g*t*(dt-t)/2;
     const a=carousel?mix(finalHold.roll/rad,903,(t/dt)**.88):roll(f);
     return rolled(f,pose('fly',round((finalHold.g.sourceFrame??finalHold.g.f)+(45-(finalHold.g.sourceFrame??finalHold.g.f))*t/dt)),rx+v*dst*t,hy,a,'air')
   })
 }
 // The arm keeps hold through the sweep. For a throw the free path ends
 // at contact and momentum splits between two independent landings.
 const departure=max(release,impact),hit=roster[i][impact],anchor=roster[i][departure];
 const [ax,ay]=anchor.centre;
 const dt=airborne?(carousel?27:26):round(Math.sqrt(2*(y-13-ay)/g))+1;
 const ground=departure+dt;
 const distance=airborne?68:42;
 const landing=pose('fly',62);
 write(i,departure+1,ground-1,(f,k)=>{
   const q=(f-departure)/dt,hy=mix(ay,y+landing.hip[1],q)-g*(f-departure)*(ground-f)/2;
   const u=round(mix(anchor.g.sourceFrame??anchor.g.f,62,q)),p=pose('fly',u);
   return rolled(f,p,ax+distance*dst*q,hy,mix(anchor.roll/rad,carousel?1080:0,ease(q,.015,.94)),'air')
 });
 const settle=(who,h,last,origin,d)=>{
   const pivot=pose('fly',62).x;
   write(who,h,last,(f,t)=>{
      const p=pose('fly',round(mix(62,123,t)));
      return frame(who,origin+d*(p.x-pivot),y,d,p,'rest')
   });
   hold(who,last+1,N-1,y,d);
   e(h,'land',who,origin,y,-d,1.28)
 };
 settle(i,ground,ground+47,ax+dst*distance,-src);
 const limb=hit.g.head;
 const point=local(limb,hit.g.hip,-src,hit.roll);
 const contact=[hit.x+point[0],hit.centre[1]+point[1]];
 const gap={sweep:56,pitch:71,vault:65}[kind];
 const contactX=contact[0]+dst*gap;
 step(j,b,impact-8,contactX,y,-dst);
 // Second fighter gets a separate recoil, takeoff and floor contact.
 const h=impact;
 write(j,h-7,h+44,(f,t)=>{
    const u=round(drawing([[h-7,0],[h,16],[h+2,16],[h+6,23],[h+44,62]],f)[0]);
    const p=pose('fly',u);
    return frame(j,contactX-dst*p.x,y,-dst,p,u>20?'air':'stand')
 });
 settle(j,h+44,h+95,roster[j][h+44].x,-dst);
 contact[0]+=dst*({sweep:16,pitch:37,vault:25}[kind]);
 contact[1]+=({sweep:16,pitch:-16,vault:-8}[kind]);
 c.contact=contact;c.ground=ground;c.landOther=h+44;
 e(impact,'collision',j,...contact,dst,2.16,kind,{source:i});
 // Two fighters who survived a shoulder rush get up while the ape
 // is winded, attack and are knocked down by the descending pair.
 if(kind==='pitch'||kind==='vault'){
   const n=kind==='pitch'?13:18;
   const at=roster[n][start-1];
   roster[n].fill(undefined,start);
   act(n,start,start+46,at.x,y,-1,'rise',0,119,'seat');
   const next=punch(n,start+47,bid+102,1,n===18?'punch':'hook');
   const trip=release+(carousel?15:7);
   const lane=roster[i][trip].x+(carousel?84:97);
   const backstep=zero+(carousel?132:29);
   step(n,next,backstep,lane,y,-1);
   act(n,backstep+1,trip-8,lane,y,-1,'guard',0,110);
   write(n,trip-7,trip+44,f=>{
     const u=round(drawing([[trip-7,0],[trip,16],[trip+2,16],[trip+6,23],[trip+44,62]],f)[0]);
     const p=pose('fly',u);
     return frame(n,lane-p.x,y,-1,p,u>20?'air':'stand')
   });
   settle(n,trip+44,trip+96,roster[n][trip+44].x,-1);
   e(trip,'collision',n,lane-24,y-(carousel?116:100),1,1.1,'chain',{source:i})
 }
 }
 if(kind==='anvil'){
    const stopX=roster[20][end+1].x;
    roster[20].fill(undefined,start,end+1);
    let turn=start;
    if(c.delay)turn=punch(20,turn,bid+56,1,'punch');
    step(20,turn,zero+11,x+312,y,-1);
    act(20,zero+12,zero+57,x+312,y,-1,'duck',0,82);
    step(20,zero+58,impact-6,x+321,y,-1);
    act(20,impact-5,impact+33,x+321,y,-1,'slip',0,62);
    step(20,impact+34,end,stopX,y,-1)
 }
}

