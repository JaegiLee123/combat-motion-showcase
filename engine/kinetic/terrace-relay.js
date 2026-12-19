// Re-time the original catch3 wheel and the weary sprint on one clock.
// +x is the chase direction. At the turn the hand stays in world space.
import {take} from './silver-motion.js?v=20261219_224021_gemini';
import {rowsFor} from './silver-wear.js?v=20261219_224021_gemini';
import {loadRig} from './silver-weight.js?v=20261219_224021_gemini';
import {blend,clamp,win,mix,add,drawing,ramp,chain,length} from './average-math.js?v=20261219_224021_gemini';
const {sin,cos,PI,atan2,round,max,min,abs}=Math;
const rad=PI/180,cache=id=>rowsFor(take(id),true);
const wheel=cache('catch3'),run=cache('run'),walk=cache('walk');
const at=(keys,f)=>drawing(keys,clamp(f,keys[0][0],keys.at(-1)[0]))[0];
const travel=t=>at([[52,0],[64,17],[80,66],[123,204],[141,246],[154,256]],t);
const turn=t=>at([[34,-98],[40,-108],[48,-151],[54,-193],[59,-200],[66,-153],[72,-93],
  [82,-7],[92,89],[102,177],[112,267],[120,342],[130,451],[137,555],[142,637]],t);
export function chase(c,g0,t,s){
 const x=travel(t),spin=turn(t),phi=(spin+17)*rad;
 // Keep real catch exposures in the lean, call, whirling and brake.
 const f=round(at([[12,1],[34,27],[52,54],[62,79],[72,103],[112,137],[142,160],[152,170],[179,214]],t));
 const source=wheel[f],d=t<61?-1:1;
 const rotate=win(t,54,60,61,69),wheelK=win(t,57,69,142,156);
 const lung=win(t,12,25,157,177),step=win(t,48,65,141,160);
 const u=clamp((t-52)/102);
 const frame=run[round(127*u)];
 const rise=step*(1.9*sin(2*PI*(t-63)/16)+.36*(frame.hip[1]+50));
 const riseY=rise+win(t,142,153,155,171)*6;
 const hip=blend(g0.hip,add(source.hip,0,riseY),lung);
 const facing=1-rotate;
 const adjust=(pt,off)=>[pt[0]*facing+off*rotate*d,pt[1]+riseY];
 const head=blend(g0.head,adjust(source.head,0),lung);
 const k=win(t,32,47,141,163);
 const chest=blend(g0.chest,adjust(source.chest,0),lung);
 const swing0=drawing([[12,-45,-4],[23,-65,-14],[34,-89,-13],[38,-93,-17],[44,-99,-37],
    [50,-101,-77],[55,-91,-110],[59,-77,-127],[64,-46,-144],[70,8,-154],[72,36,-152]],t);
 const over=[23+52*cos(phi),-143+11*sin(phi)+rise*.5];
 const launch=drawing([[142,23+52*cos(654*rad),-143+11*sin(654*rad)],
   [146,89,-125],[150,114,-76],[155,95,-29],[161,69,-8],[179,44,-4]],max(142,t));
 const pin=t<72?blend(swing0,over,ramp(t,64,72)):t<=142?over:launch;
 const hands=[],wrists=[],shoulders=[],roots=[],feet=[];
 for(let j=0;j<2;j++){
    const sign=j?1:-1;
    const shoulder=blend(g0.shoulders[j],add(chest,(j?-11:11)*facing+sign*rotate*d*14,sign*3),lung);
    shoulders.push(shoulder);
    const space=[pin[0]*d/s,pin[1]/s];
    const roll=atan2(space[1]-shoulder[1],space[0]-shoulder[0]);
    const arm=j?blend(adjust(source.arms[j][2],-34),add(shoulder,20+18*sin(.2*t),36+11*cos(.2*t)),step):
        add(space,-13*cos(roll),-13*sin(roll));
    const strength=j?lung:win(t,12,30,155,174);
    hands.push(blend(g0.arms[j][2],arm,strength));
    wrists.push(mix(g0.wrists[j],j?source.wrists[j]:roll/rad,strength));
    // Alternate stances about a fixed world footprint. The heel clears
    // before the next print. The running clip supplies the knee lift.
    const phase=(t-55+j*16),period=32,slot=Math.floor(phase/period);
    const age=phase-slot*period,plant=t-age;
    const heel=k=>travel(k+8)-9;
    const swing=ramp(age,16,32);
    const dx=(mix(heel(plant),heel(plant+period),swing)-x)/s;
    const lift=age<=16?0:sin(PI*(age-16)/16)**1.32*(13+min(6,max(0,-frame.feet[j][1]-8)*.42));
    const stepK=win(t,49,63,144,161);
    const foot=blend(blend(g0.legs[j][2],source.feet[j],lung),[dx,-8-lift],stepK);
    const root=blend(g0.legs[j][0],add(hip,j?4:-6,j?-4:0),lung);
    if(rotate){foot[0]=mix(foot[0],sign*12*d,rotate);root[0]=mix(root[0],sign*5*d,rotate)}
    feet.push(foot);roots.push(root)
 }
 const base=loadRig(source,{f,hip,head,roots,feet,shoulders,hands,wrists,
   turn:max(rotate,source.turn||0),tilt:mix(g0.tilt,source.tilt+step*8,lung),
   other:null,bare:true,foreground:false,grip:[win(t,28,34,141,145),0],
   orbiting:wheelK,theta:spin,carryPhase:t,runFrame:frame.f});
 return {i:0,x:c.x+x,y:c.y,side:d,g:base,mode:'windmill'}
}
export function tiredPursuit(c,ctx){
 const {ape,s,e}=ctx,{end,y}=c;
 const a=end+1,last=a+179;
 const start=ape[end],finish=ape[last+1].x;
 const walkN=77,lead=walk[100].x*s;
 const reach=finish-start.x-lead;
 const stepRun=reach/(s*3.783);
 const lastWalk=walk[100],firstRun=run[0];
 const base=ape[last+1].g;
 for(let f=a;f<=last;f++){
   const n=f-a,slow=n<walkN;
   const t=slow?n/(walkN-1):(n-walkN)/(179-walkN);
   const u=slow?100*t:stepRun*t;
   const src=slow?walk[round(u)]:run[round(u)];
   const X=start.x+(slow?lead*t:lead+reach*t);
   const from=n<12?start.g:n<walkN?null:n<walkN+10?lastWalk:f>=last-8?base:null;
   const w=n<12?ramp(n,0,12):n<walkN?1:n<walkN+10?ramp(n,walkN,walkN+10):1-ramp(f,last-8,last);
   let g=src;
   if(from){
     const v=(x,l)=>blend(from[x][l],src[x][l],w);
     g=loadRig(src,{hip:blend(from.hip,src.hip,w),head:blend(from.head,src.head,w),tilt:mix(from.tilt,src.tilt,w),
        hands:[0,1].map(j=>blend(from.arms[j][2],src.arms[j][2],w)),wrists:[0,1].map(j=>mix(from.wrists[j],src.wrists[j],w)),
        toe:[0,1].map(j=>mix(from.toe[j],src.toe[j],w)),feet:[0,1].map(j=>v('feet',j)),shoulders:[0,1].map(j=>v('shoulders',j)),roots:[0,1].map(j=>v('roots',j))})
   }
   ape[f]={i:0,x:X,y,side:1,g,mode:slow?'wearyWalk':'drive'};
   for(let j=0;j<4;j++)if(g.support[j]&&!ape[f-1].g.support[j]){
      const q=j<2?g.pads[j]:g.feet[j-2];
      e(f,'step',0,X+s*q[0],y,1,slow?.54:.75)
   }
 }
}

