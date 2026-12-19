// Joint-space additions for the single ground plane. The revolving arm
// turns about the loaded pelvis. Only its projection shortens on the way past.
import {length,blend,add,clamp,mix,win,ramp,drawing,chain,R} from './average-math.js?v=20261219_224021_gemini';
import {compile} from './average-motion.js?v=20261219_224021_gemini';
import {stand} from './average-keys.js?v=20261219_224021_gemini';
const {PI,sin,cos,abs,atan2}=Math;
export const tackle=compile({
 id:'level-change',n:65,faces:[[10,37,'grit'],[38,50,'panic']],
 rows:[[0,...stand],[6,1,26,17,6,12,87,14,76,4],
 [12,4,20,37,12,-27,65,-5,77,-5],[17,9,18,50,17,-36,76,12,58,-12],
 [21,18,20,55,25,-14,83,45,38,9],[25,30,21,61,21,42,78,51,46,25],
 [28,34,21,60,18,57,72,48,73,30],[32,35,18,65,28,43,85,34,89,22],
 [39,35,22,43,9,31,91,32,77,16],[48,32,24,17,7,29,97,23,81,8],
 [56,32,27,12,5,20,78,8,69,3],[64,32,...stand.slice(1)]],
 steps:[[1,3,15,9,6,17],[0,12,24,40,8,24],[1,18,32,24,8,25]]
});
export function aim(g,j,point,w,id){
 const arms=g.arms.slice(),[a,b,h]=arms[j];
 arms[j]=chain(a,blend(h,point,w),length(a,b),length(b,h),-1,174);
 return {...g,arms,id:id+'-'+g.id}
}
export function spinPose(base,f){
 // Two loaded poses, one fast pivot. Sustain each crossing just long
 // enough for the two close bodies to register as separate contacts.
 const a=PI*drawing([[302,0],[304,0],[306,.035],[307,.195],[308,.49],[309,.79],[310,.995],[311,1],[312,1.027],[313,1.19],[314,1.52],[315,1.85],[316,2],[318,2]],Math.max(302,f))[0];
 const coil=win(f,276,293,298,304),land=win(f,318,324,328,352);
 const drive=win(f,298,304,317,324),cross=sin(a)**2;
 const load=coil*14+land*13-drive*(2+cross*6);
 const hip=add(base.hip,-coil*12+land*15+sin(a*2)*5,load*.74);
 // Sweep forwards, face the lens, pass the far side and show the silver saddle.
 const ext=win(f,297,304,318,327),lift=win(f,283,301,320,343);
 const dir=cos(a)>=0?1:-1,front=sin(a),ac=abs(cos(a));
 const armAngle=a-.84*win(f,286,297,298,304)+.73*win(f,318,324,326,339);
 const rear=front<-.57&&lift>.85;
 const roll=lift*front,gate=win(f,299,304,318,324);
 const chest=[mix(base.chest[0],3+24*ac,lift)-22*coil+13*land,mix(base.chest[1],-79+3*sin(2*a),lift)+load];
 const head=[mix(base.head[0],3+22*ac,lift)-18*coil+19*land,mix(base.head[1],-104+3*sin(2*a),lift)+load+5*coil+9*land];
 const arms=[],pads=[],wrists=[],shoulders=[];
 for(let j=0;j<2;j++){
   const [u,e,q]=base.arms[j],l=length(u,e),r=length(e,q);
   const b=armAngle-(j?1.9:0),s=front*dir*(j?1:-1);
   const sh=blend(u,add(chest,(j?-11:12)*ac+s*18,j?2:-3),lift);
   const draw=blend(q,[j?2:-43,j?-21:-55],coil);
   const h=blend(draw,[sh[0]+dir*cos(b)*(j?46:74),sh[1]+(j?32:8)+10*sin(b)+cross*11],ext);
   // Orthographic turn at a fixed radius. Elbow leads the wrist by a few degrees.
   const limb=chain(sh,h,l,r,-1,145);
   if(gate){
     const v=blend(sh,h,.53);
     const bend=blend(limb[1],add(v,dir*(j?-6:6)*sin(b),j?17:8),gate*(j?.58:1));
     limb[1]=bend;limb[2]=h
   }
   const theta=atan2(limb[2][1]-limb[1][1],limb[2][0]-limb[1][0]);
   const end=blend(base.pads[j],[limb[2][0]+13*cos(theta),limb[2][1]+13*sin(theta)],lift);
   shoulders.push(sh);arms.push(limb);pads.push(end);wrists.push(mix(base.wrists[j],theta/R,lift))
 }
 // The planted ball stays put through both exchanges of the leading leg.
 const legs=base.legs.map(([p,q,h],j)=>{
   const foot=blend(h,[(j?14:-14)*dir+(j?3:-3)*ac,h[1]-(j?cross*9:0)],lift);
   const root=blend(p,[hip[0]+(j?6:-6),hip[1]-(j?4:7)],lift);
   return chain(root,foot,length(p,q),length(q,h),1,147)
 });
 const feet=legs.map(leg=>leg[2]);
 return {dir,g:{...base,id:'spin',f:f-272,spin:a,rear,turn:abs(roll),yaw:lift*.04,
   tilt:mix(base.tilt,14+22*ac,lift)+land*21-coil*18,hip,chest,head,shoulders,arms,pads,wrists,legs,feet}}
}
// The backing hand follows a separate print during the first half of the clinch.
export function perch(v,d,off,j){
 const c=v.g.chest;
 return [v.x+d*(off*c[0]-37-(j?1:0)),v.y+off*c[1]-(j?10:20)]
}

