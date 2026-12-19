// Local space in native rush-rig pixels. +x forward, +y down, +z toward viewer.
// Keep the measured left and right links. Project ONLY after solving the grips.
import {S,lengths,soleWidth,pose} from './average-motion.js?v=20261219_224021_gemini';
import {R,mix,clamp,ramp,win} from './average-math.js?v=20261219_224021_gemini';
import {profile} from './bat-book.js?v=20261219_224021_gemini';
const {cos,sin,hypot,sqrt,min,max,abs}=Math;
// Foreshortening is staged, the equipment metadata stays in centimetres.
// Give the barrel a readable silhouette even through the camera-facing arc.
export const reachAccent=1.15;
export const span=profile.propCm*78/profile.heightCm*reachAccent;
export function arc(az,el){
 const u=clamp((abs(az)-39)/117),weight=u*u*(3-2*u);
 const a=R*(el-weight*(180+2*min(0,el))*clamp((54-el)/39));
 const depth=.445*sin(az*R)*cos(el*R),w=sqrt(1-depth*depth);
 return [cos(a)*w,sin(a)*w,depth]
}
export const plus=(a,b)=>a.map((x,k)=>x+b[k]),sub=(a,b)=>a.map((x,k)=>x-b[k]),
 times=(a,w)=>a.map(x=>x*w),norm=a=>hypot(...a),unit=a=>times(a,1/(norm(a)||1)),
 between=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u)),xy=([x,y])=>[x,y],
 dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0),along=(p,v,d)=>plus(p,times(v,d));
const pair=fn=>[fn(0),fn(1)],project=p=>times(xy(p),S);
function lateral(a,width,roll=0){
 const x=width*sin(a*R);
 return [x*cos(roll*R),x*sin(roll*R),-width*cos(a*R)]
}
const axis=a=>[sin(R*a),-cos(R*a),0];
export function heading(az,el){
 return [cos(R*az)*cos(R*el),sin(R*el),sin(R*az)*cos(R*el)]
}
// The stock rig stores projected near/far arm lengths. Use one longer pair
// of true 3D links for both arms, plus the centre-of-palm offset. Only
// projection changes apparent length. Head, trunk and legs stay untouched.
export const batLengths=[...lengths.slice(0,2),[14.1,11.35],[14.1,11.35]];
const palm=3.45,chainLengths=batLengths.map(([a,b],i)=>[a,b+(i>1?palm:0)]);
function extent(i){
 const [a,b]=chainLengths[i];
 return [sqrt(a*a+b*b+2*a*b*cos(R*146)),(a+b)*(i<2?.9996:.9598)]
}
function inside(p,target,i){
 const d=sub(target,p),[lo,hi]=extent(i);
 return along(p,unit(d),clamp(norm(d),lo,hi))
}
export function ik(p,q,i,pole){
 const [a,b]=chainLengths[i],v=sub(q,p),l=norm(v),u=unit(v);
 const foot=(l*l+a*a-b*b)/(2*l),up=sqrt(max(0,a*a-foot*foot));
 const r=unit(along(pole,u,-dot(pole,u)));
 return [p,along(along(p,u,foot),r,up),q]
}
export function boot(j,x,lift=0,pitch=0){
 const w=soleWidth(j),pivot=(pitch<0?-2.25:8.45)*w,u=pitch*R;
 const ankle=[x+pivot-pivot*cos(u)+7.75*sin(u),-lift-pivot*sin(u)-7.75*cos(u),j?-2:2];
 return {x,lift,pitch,ankle}
}
export function body(x,h,lean,look,turn,hips,shoes,expr='grit'){
 h+=clamp((h-21)/8)*1.85;
 const pelvis=lean*.68,roots=pair(j=>plus([0,1,0],lateral(hips,j?2.5:-2.5,pelvis)));
 // Only shorten the stance by lowering the pelvis. Neither shoe slips to
 // compensate for unreachable targets. Use the ball or heel for the pivot.
 for(const j of [0,1]){
  const [dx,y,dz]=sub(shoes[j].ankle,roots[j]),rad=extent(j)[1];
  h=min(h,sqrt(max(0,rad*rad-(dx-x)**2-dz*dz))-y);
 }
 const hip=[x,-h,0],legs=pair(j=>ik(plus(hip,roots[j]),shoes[j].ankle,j,[1,.05,j?-.14:.14]));
 return upper(hip,legs,shoes.map(s=>s.pitch),lean,look,turn,pelvis,expr)
}
function upper(hip,legs,toe,lean,look,turn,pelvis,expr){
 const chest=along(hip,axis(lean),23.4),head=along(along(chest,axis(lean),6.6),axis(look),7.15);
 // The clavicles share the shirt's upper rib frame. The axis is perpendicular
 // to the actual spine, including lean. Never attach shoulders to grip targets.
 const sternum=along(hip,axis(lean),20.6);
 // The near arm now leads and carries the lower grip.
 const shoulderAngle=-turn*.72;
 const shoulders=pair(j=>plus(sternum,lateral(shoulderAngle,j?5.55:-5.55,lean)));
 return {hip,chest,head,legs,sternum,shoulders,lean,look,turn,pelvis,expr,toe}
}
export function stride(id,f,turn=41+5*sin(f*.18)){
 const p=pose(id,f),v=a=>[(p.x+a[0])/S,a[1]/S,0];
 const legs=p.legs.map((chain,j)=>chain.map(a=>[...xy(v(a)),j?-2:2]));
 return upper(v(p.hip),legs,p.toe,p.tilt,p.gaze,turn,p.pelvis,p.expression)
}
export function actor(r,hands,poles=[[-1.18,1.65,.79],[.48,1.7,-.91]],holding=false){
 r.arms=pair(j=>ik(r.shoulders[j],inside(r.shoulders[j],hands[j],2+j),2+j,poles[j]));
 // Resolve crowded elbows on their individual shoulder-to-grip circles.
 // This keeps the two hands fixed on the bat and both arm lengths exact.
 if(holding){
  for(let i=0;i<10;i++){
   const gap=sub(r.arms[0][1],r.arms[1][1]),d=norm(gap);
   if(d>7.7)break;
   const away=unit(plus(gap,[-3,5,1]));
   r.arms=r.arms.map(([a,e,h],j)=>{
    const outward=along(sub(e,a),away,(j?-1:1)*.86*(7.8-d));
    return ik(a,h,j+2,outward)
   })
  }
 }
 r.wrists=r.arms.map(([,elbow,grip])=>along(grip,unit(sub(elbow,grip)),palm));
 return r
}
export function tool(mid,vector,offset=9.1){
 return {mid,v:vector,offset,butt:along(mid,vector,-offset),tip:along(mid,vector,span-offset)}
}
export function carry(r,control,options={}){
 const {choke=0,release=0,loose=0}=options;
 const [x,y,z,az,el]=control,v=options.vector||arc(az,el);
 const delta=options.sep??4.3;
 // Keep the leading hand at the knob, the rear hand above it. Extending
 // the grip, rather than only pushing the elbows outward, opens both arms.
 const loaded=clamp(x/9);
 // Swing round the chest on the camera side. Passing through the centre
 // would collapse the elbow plane as the wrists pass the shoulder line.
 let center=plus(r.chest,options.solved?[x,y,z]:[x*1.21+3*loaded,y+.5,sqrt(.37*z*z+195*clamp(1-(x/18)**2)**2)]);
 // Both wrist targets live on the same rigid shaft. Alternating projections
 // onto the two reach shells move the object as one, never lengthen a limb.
 for(let i=0;i<14;i++)for(const j of [0,1]){
  if((j===1&&release>=1)||loose>=1)continue;
  const p=along(center,v,j?delta:-delta);
  center=plus(center,sub(inside(r.shoulders[j],p,j+2),p))
 }
 const grasp=pair(j=>along(center,v,j?delta:-delta));
 const free=options.free||[[-6,-2,10],[10,-1,-8]];
 const hands=pair(j=>between(grasp[j],plus(r.chest,free[j]),max(j?release:0,loose)));
 const load=clamp((9-x)/21);
 const poles=[[-.75+1.94*load,1.88,.42+.25*load],[1.24-2.4*load,2.15+.65*load,-1.54]];
 actor(r,hands,options.poles||poles,true);
 r.grasp=grasp;r.attached=[loose===0,loose===0&&release===0];
 r.bat=tool(center,v,8.45+choke);return r
}
// Use the same frame of the official seated fall, then the supine recovery.
export function fall(f){
 const p=f<97?pose('fall',f):pose('down',f-97),w=([x,y])=>[(x+p.x)/S,y/S,0];
 // Respect the original shoulder line and arm directions. Reconstruct the
 // two sides separately so neither wrist can pass through the actor.
 const [front,rear]=p.arms.map(l=>w(l[0]));
 const middle=between(front,rear,.5);
 const center=along(middle,unit(sub(w(p.hip),middle)),2.15);
 const axis=unit(sub(front,rear));
 const half=3.95-2.65*ramp(-p.tilt,55,85),depth=sqrt(5.55**2-half**2);
 // One hand stays above the bent knee during the first contact. Both
 // absorb the second landing before the elbows and then the wrists settle.
 const brace=win(f,26,40,45,66),lift=win(f,28,42,49,62);
 const guard=win(f,44,58,117,127),flinch=win(f,112,128,133,151);
 const arms=p.arms.map((chain,j)=>{
  const [a,b,c]=chain.map(w),sgn=j?-1:1;
  const shoulder=along(center,axis,sgn*half);
  shoulder[2]=sgn*depth;
  const link=(start,delta,length,z,rotate,relax=0)=>{
   const angle=Math.atan2(delta[1],delta[0])+rotate*R;
   const dz=sgn*z-start[2],reach=sqrt(length**2-dz**2);
   const floor=-4.8-start[1];
   const dy=min(floor,reach,mix(reach*sin(angle),floor,relax));
   const dx=Math.sign(cos(angle))*sqrt(max(0,reach**2-dy**2));
   return plus(start,[dx,dy,dz])
  };
  const [upper,lower]=chainLengths[2+j];
  const elbow=link(shoulder,sub(b,a),upper,j?9:9.5,
   j?-35*brace-16*guard-12*flinch:6*brace+7*flinch,j?ramp(f,134,151):ramp(f,134,153));
  return [shoulder,elbow,link(elbow,sub(c,b),lower,j?5:6.5,
   j?-36*lift-47*guard-28*flinch:3*brace+10*flinch,j?ramp(f,135,153):ramp(f,139,157))]
 });
 const wrists=arms.map(([,e,g])=>along(g,unit(sub(e,g)),palm));
 return {hip:w(p.hip),chest:w(p.chest),head:w(p.head),legs:p.legs.map(l=>l.map(w)),arms,wrists,
  lean:p.tilt,pelvis:p.pelvis,toe:p.toe,expr:p.expression,turn:0,look:p.gaze,grounded:true}
}
export function projectKim(r){
 const base=[r.hip[0],0,0],local=p=>project(sub(p,base));
 return {partner:true,bareHands:true,trunk:r.trunk??(r.grounded?1:23.4/18.45),id:'bat',f:0,hip:local(r.hip),head:local(r.head),chest:local(r.chest),
  arms:r.arms.map((l,j)=>[local(l[0]),local(l[1]),local(r.wrists?.[j]||l[2])]),legs:r.legs.map(l=>l.map(local)),toe:r.toe,
  tilt:r.lean,pelvis:r.pelvis,gaze:r.look,expression:r.expr,batTwist:r.turn}
}
