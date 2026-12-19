// Three throws share the same planted approach. Each subsequent pose is a
// function of exposure, so stepping backwards never inherits a stale grip.
import {add,blend,chain,curve,drawing,clamp,mix,ramp,win,R} from './silver-motion.js?v=20261219_224021_gemini';
import {ray,loadRig} from './silver-weight.js?v=20261219_224021_gemini';
import {partnerPose} from './silver-catch.js?v=20261219_224021_gemini';
const {cos,sin,PI,max,round}=Math;
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/R;
function held(pin,angles,sign=1){
 const [leg,span,spine,neck,free,reach,near,front,far,back,toe,heel]=angles;
 const hip=ray(pin,leg,span),chest=ray(hip,spine,30),head=ray(chest,neck,13);
 const arms=[[near,front],[far,back]].map(([a,r])=>chain(chest,ray(chest,a,r),18,17,sign,151));
 return partnerPose(pin,pin,ray(hip,free,reach),hip,chest,head,arms,[toe,heel],sign);
}
const shoulderRoll=[
 // Hand path in world space. First it sweeps above the crown, then past
 // the rear hip. Keep the hand locked during the first rebound.
 [60,72,-152,-19],[64,0,-169,-66],[68,-55,-154,-110],
 [73,-83,-114,-150],[78,-83,-66,-201],[81,-78,-46,-221],
 [84,-72,-12.439892733,-237],[89,-72,-12.439892733,-237],
 [95,-65,-31,-254],[103,-31,-38,-277],[111,14,-27,-293],
 [120,44.0795,-4.03344,-293],[132,44.0795,-4.03344,-293]
];
const arc2=[
 // Pinned leg, torso, gaze, swinging leg, the two arms, toe angles.
 [60,79,45.65,75,70,-43,34,-16,33,147,34,-37,23],
 [65,30,45.8,47,56,-102,36,-52,34,116,33,-77,-32],
 [70,-27,45.98,-10,3,-169,45.98,-85,34.98,49,34.98,-119,-89],
 [74,-69,45.2,-51,-38,-209,38,-108,33,16,33,-174,-153],
 [78,-112,45,-99,-87,-251,35,-121,32,-43,32,-220,-193],
 [81,-148,44,-126,-111,-300,34,-104,28,-88,33,-316,-294],
 [84,-187,42.3,-180,-155,-429,27,-85,24,-137,34,-419,-481]
];
function backwards(f,a){
 const lead=win(f,59,73,87,121),slam=win(f,72,84,90,110);
 const v=a[78],u=ramp(f,94,122),r=a[180+round(54*ramp(f,122,149))];
 const x=mix(v.x-7*lead-4*slam,r.x,u),rock=sin(PI*clamp((f-89)/22));
 const tilt=mix(v.tilt-9.6*lead+6*slam,r.tilt,u);
 const move=(k,dx,dy)=>blend(add(v[k],dx,dy),r[k],u);
 const hip=move('hip',0,10*slam-2*rock);
 const [world,y,ang]=drawing(shoulderRoll,f);
 const roll=mix(ang,r.wrists[0]-360,ramp(f,110,120));
 const wrist=ray([world-x,y],roll,-13);
 const extend=ramp(f,110,120);
 const shoulders=[blend(add(v.shoulders[0],-31*lead-7*slam,11*slam-6*rock),r.shoulders[0],u),
   blend(add(v.shoulders[1],-8*lead,11*slam),r.shoulders[1],u)];
 const free=blend(add(v.hands[1],17*lead,-27*lead+26*slam),r.hands[1],u);
 const g=loadRig(v,{x,hip,tilt,f,shoulders,turn:clamp(.94*lead+.09*rock),
   yaw:mix(v.yaw-.19*lead+.61*slam,r.yaw,u),
   head:move('head',-6*lead+3*rock,13*slam+2*rock),
   roots:v.roots.map((p,j)=>blend(add(p,8*lead,10*slam),r.roots[j],u)),
   feet:[[-31-x,-8],[-3-x,-8]],grip:[1-ramp(f,89,95),0],
   hands:[blend(wrist,r.hands[0],extend),free],
   wrists:[roll,mix(v.wrists[1]-41*lead+54*slam,r.wrists[1],u)]});
 if(f<84)g.other=held(g.pads[0],drawing(arc2,f),f<=70?1:-1);
 return g
}
// Wind the wrist on a smaller orbit than the passenger. The ankle leads
// the hips, then the chest and hands follow. Accelerate on the second lap.
function orbit(f){
 const a=curve(f,[[89,79],[103,270,10],[137,630,12.9],[160,990,7]]);
 const theta=(a+17)*R;
 const pad=[8+53*cos(theta)+45*max(0,sin(theta))**2,-148+11*sin(theta)];
 return {a,theta,pad}
}
function wheel(f,rows){
 const v=rows[78],t=clamp((f-160)/47),u=ramp(t,.18,1);
 const rest=rows[181+round(53*ramp(f,207,242))];
 const {a,theta,pad}=orbit(f),yell=win(f,77,83,91,100);
 const swing=win(f,85,101,160,174),brake=win(f,157,171,178,201);
 const x=mix(v.x+4*yell-6*cos(theta)*swing+13*brake,rest.x,u);
 const hip=blend(add(v.hip,0,5*brake+2.3*sin(theta)*swing-3*yell),rest.hip,u);
 const upper=win(f,83,103,160,183);
 const tilt=mix(v.tilt+7*cos(theta)*swing+20*brake,rest.tilt,u);
 const head=blend(add(v.head,-7*yell+8*cos(theta)*swing+24*brake,1.8*sin(theta)*swing+9*brake-5*yell),rest.head,u);
 const shoulders=v.shoulders.map((p,j)=>blend(add(p,
    (j?6:-12)*upper+16*cos(theta)*swing+9*brake,(j?4:1)*sin(theta)*swing+(j?-3:2)*yell+10*brake),rest.shoulders[j],u));
 const aim=blend(v.pads[0],pad,ramp(f,89,101));
 // Keep the throwing arm moving after separation. Do not steer an
 // airborne partner with it or rewind the orbit on the follow-through.
 const [px,py]=drawing([[160,...orbit(160).pad],[165,85,-109],[171,101,-56],[177,85,-24],[186,55,-31],[199,44,-4.03344]],f);
 const p=f<=160?aim:[px,py];
 const fore=angle(shoulders[0],p);
 const rot=mix(mix(v.wrists[0],fore+12,ramp(f,86,100)),67,ramp(f,177,197));
 const wrist=blend(ray(p,rot,-13),add(rest.hands[0],-x,0),ramp(f,184,199));
 const far=blend(add(v.hands[1],12*yell-19*cos(theta)*swing+22*brake,
    -17*yell-15*sin(theta)*swing+23*brake),add(rest.hands[1],-x,0),u);
 const g=loadRig(v,{f,x,hip,head,tilt,shoulders,yell,
   turn:clamp(.58*yell+swing*(.36-.32*cos(theta))+.19*brake),
   yaw:mix(v.yaw-.24*yell+.13*sin(theta)*swing+.48*brake,rest.yaw,u),
   roots:v.roots.map((p,j)=>blend(add(p,0,hip[1]-v.hip[1]),rest.roots[j],u)),
   feet:[[-31-x,-8],[-3-x,-8]],grip:[1-ramp(f,159,163),0],
   hands:[wrist,far],wrists:[rot,mix(v.wrists[1]-35*yell+16*swing*sin(theta),67,u)]});
 if(f<=160){
   const q=ramp(f,89,109),theta=a*R;
   const path=[a,mix(45.65,45.8,q),a-4-3*q,a-9-5*q,
     a-122-21*q+12*q*sin(theta),34+6*q,
     a-95+q*(52+13*cos(theta)),33+q,a+68-19*q,34,-37+(a-79),23+(a-79)];
   g.other=held(g.pads[0],path);g.spin=a
 }
 return g
}
// The hip travels freely in world space. The wrist is no longer a parent.
function thrown(g,release,f){
 const t=clamp((f-160)/24),p=release.other;
 const origin=add(p.hip,release.x,0),hip=[origin[0]+253*t-g.x,mix(origin[1],-7,t)-232*t*(1-t)];
 const [leg,span,spine,neck,free,reach,near,front,far,back,toe,heel]=drawing([
  [160,-90,45.8,-97,-104,-245,40,-133,34,-41,34,154,214],
  [165,-61,45.5,-81,-95,-219,43,-119,34,-22,34,184,235],
  [174,-24,43,-39,-55,-168,40,-107,34,12,34,221,271],
  [180,2,41,-16,-33,-122,33,-99,28,-3,34,239,288],
  [184,7.39,42.35,0,-25,-111,27,-95,24,-43,34,239,301]
 ],f);
 const base=ray(hip,leg,-span);
 const other=held(base,[leg,span,spine,neck,free,reach,near,front,far,back,toe,heel]);
 other.pin=g.pads[0];return other
}
// Reuse the original partner's grounded recoil, post and get-up. Translate
// the WORLD footprint, including the hand post, and reflect the entire
// chain on the reverse side (never just the head or the leading leg).
export function landed(g,at,dir,src){
 const map=([x,y])=>[at+dir*(x+src.x-110.02675709745753)-g.x,y];
 const o=src.other,p={...o,pin:g.pads[0]};
 for(const k of ['chest','head','hip','base'])p[k]=map(o[k]);
 for(const k of ['arms','legs'])p[k]=o[k].map(l=>l.map(map));
 p.feet=o.feet.map(map);
 if(o.plant)p.plant={...o.plant,point:map(o.plant.point),sign:o.plant.sign*dir};
 return p
}
// Reset in the rear lane: alternating fixed stances with one airborne beat
// per step. The returning athlete crosses BEHIND the ape and plants both feet.
export function returnRun(g,start,end,t,side){
 const dir=-side,u=clamp(t/68),gate=win(u,0,.19,.8,1);
 const dist=(end.hip[0]-start.hip[0]);
 const travel=r=>curve(r,[[0,0],[.19,.119,1.23],[.81,.881,1.23],[1,1]]);
 const x=r=>start.hip[0]+dist*travel(clamp(r));
 const phase=PI*(t-8)/10;
 const pivot=side===-1?win(t,27,32,33,39):0;
 const pivotX=x(33/68);
 const lift=-4.86-Math.sqrt(max(0,45.98**2-(pivotX-x(u))**2));
 const h=mix(mix(start.hip[1],end.hip[1],u)+(4+3.8*cos(phase*2))*gate,lift,pivot);
 const hip=[x(u),h],sign=side===-1&&t<33?-1:1;
 const tilt=mix(side*-10,-10,u)+dir*gate*(23-14*pivot);
 const chest=ray(hip,tilt-90,30),head=ray(chest,mix(-5*side,-5,u)+dir*gate*13-90,13);
 const feet=[],arms=[],toe=[];
 for(let j=0;j<2;j++){
   const anchors=[[0,...start.legs[j][2]]];
   for(let k=0;k<3;k++){
     const land=9+j*10+k*20;
     if(land>54)break;
     const xx=x((land+4)/68);
     anchors.push([land,xx,-4.86],[land+7,xx,-4.86]);
   }
   anchors.push([j?66:61,...end.legs[j][2]]);
   let i=1;
   while(i<anchors.length-1&&t>anchors[i][0])i++;
   const [l,X,Y]=anchors[i-1],[r,A,B]=anchors[i],v=clamp((t-l)/(r-l));
   feet.push([mix(X,A,ramp(v,.05,.95)),mix(Y,B,v)-(X===A?0:(j&&l===0?7:18))*sin(PI*v)]);
   if(j&&pivot)feet[j]=blend(feet[j],[pivotX,-4.86],pivot);
   const dirArm=(j?-1:1)*sin(phase);
   const left=(j?202:170),first=side===1?left:180-left;
   const stroke=90+side*dirArm*61;
   const a=mix(mix(first,left,ramp(t,27,39)),stroke,gate);
   const target=ray(chest,a,mix(mix(j?32:25,24+4*dirArm,gate),34.98,pivot));
   arms.push(chain(chest,target,18,17,sign,151));
   toe.push(mix(side===1?(j?180:172):j?0:8,j?180:172,ramp(t,27,39))-dir*gate*18);
 }
 return partnerPose(g.pads[0],...feet,hip,chest,head,arms,toe,sign)
}
export function throwClip(id,rows,n,original){
 const spin=id==='catch3',hit=spin?184:84,side=spin?1:-1;
 const seq=[];
 let landing=-72;
 for(let f=0;f<n;f++){
   let g;
   if(spin?f<=78:f<=60){
     const at=spin||f<45?f:curve(f,[[45,45,1],[56,73,2.8],[60,78,0]]);
     g=Number.isInteger(at)?{...rows[at]}:original('catch',at);
   }else g=spin?wheel(f,rows):backwards(f,rows);
   const age=f-hit;
   if(spin&&f>160&&age<=0){
     g.other=thrown(g,seq[160],f);
     if(age===0)landing=g.other.hip[0]+g.x-42;
   }
   if(age>=0){
     const index=round(curve(age,[[0,102,1],[5,107,1],[28,148,1.4],[64,196,1.4],[88,234,1]]));
     g.other=landed(g,landing,side,rows[index]);
     if(age>88){
       const start=landed(g,landing,side,rows[234]),end=landed(g,110.02675709745753,1,rows[234]);
       g.other=age>=156?end:returnRun(g,start,end,age-88,side);
     }
   }
   if(age>8){
     const hands=g.hands.map((p,j)=>g.support[j]?[39+j*31-g.x,-16]:p);
     const wrists=g.wrists.map((v,j)=>g.support[j]?67:v);
     g=loadRig(g,{hands,wrists});
   }
   seq.push({...g,id,f,claspEnd:spin?160:89,release:spin?160:89,landing:hit,
     foreground:spin&&f>88&&f<161});
 }
 return seq
}
