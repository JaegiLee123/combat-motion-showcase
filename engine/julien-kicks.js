// Frame keys use the same 60 Hz clock as the exported hit markers.
// Thigh and shin directions are independent. A rising knee must not be
// solved by moving the foot in front of it, even on the frame of contact.
import {track,ramp,add,hinge} from './ohtani-motion.js?v=20261221_092647_codex';
const rad=Math.PI/180;
const band=(f,a,b,c,d)=>ramp(f,a,b)*(1-ramp(f,c,d));
const lerp=(a,b,t)=>a+(b-a)*t;
const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])/rad;
const c=t=>Math.cos(t*rad),s=t=>Math.sin(t*rad);
const step=(pt,size,dir,dz)=>{const r=Math.sqrt(size*size-dz*dz);return add(pt,[r*c(dir),r*s(dir),dz])};

// World pelvis X, compression, spine, chest yaw, chin, shoulder bank.
// The foot displacement is already included in X here.
export const kickBody={
 teep:[
  [7,2,1,12,49,6,3],[14,3,3,15,53,7,3],[20,1,4,11,50,6,1],
  [26,-1,.8,4,32,5,0],[32,-1,-1.3,-5,22,3,-5],[35,-.6,-1,-6,20,2,-6],
  [36,2,-1,-11,23,0,-7],[37,9,-2,-22,37,-4,-8],[38,16,-6.1,-32,50,-7,-10],
  [40,18,-7.35,-34,55,-6,-9],[43,17,-5.4,-32,57,-4,-8],[47,13,-1.2,-22,47,-1,-5],
  [53,8,0,-5,30,5,0],[58,11,1,5,33,7,3],[62,18,3.3,16,42,9,4],
  [66,19,2,12,50,6,2],[73,12,1,5,45,4,-1],[82,4,2,1,38,4,-2],[89,0,0,6,40,2,0]],
 knee:[
  [7,-3,2,6,48,4,2],[14,5,3.6,20,35,6,1],[21,14,5,24,14,9,2],
  [26,15,2.4,19,9,8,-2],[32,14,2.6,18,22,7,3],[36,15,3.8,21,34,9,7],
  [38,18,2.1,19,34,9,6],[39,22,.2,14,30,7,4],[40,30,-2,-3,17,2,0],
  [41,38,-6.6,-27,3,-4,-7],[43,42,-7.1,-31,-5,-4,-9],[46,42,-6.6,-28,-7,-1,-8],
  [50,38,-4.9,-13,4,3,-2],[54,32,0,1,15,5,0],[59,25,1.8,14,26,10,3],
  [64,20,5,21,28,11,4],[68,19,3,17,33,8,3],[78,9,1,6,47,4,1],[89,1,1,4,40,3,-1]]
};
// Lead ball pivots under a rear knee. Rear heel lifts under a lead push.
const footwork={
 teep:track([[0,0,0],[20,0,0],[26,5,0],[35,9,2],[38,23,1.5],[41,25,2],[52,8,0],[61,6,0],[68,0,0],[93,0,0]]),
 knee:track([[0,0,0],[18,0,2],[23,1,21],[31,4,37],[38,9,38],[41,27,28],[44,30,24],[52,16,13],[63,0,18],[70,0,0],[97,0,0]])
};
// The leg folds on the way back, then opens again to accept the landing.
// Angle from +X in screen space: femur, tibia, sole. Fold at knee = S - T.
const chain={
 teep:track([[21,37,103,23],[25,2,108,39],[30,-37,99,35],[35,-42,94,26],
   [36,-41,89,19],[37,-36,44,-28],[38,-22,-6,-80],[39,-21,-9,-82],
   [42,-18,-6,-81],[45,-17,9,-69],[49,-25,59,-9],[53,-18,97,32],
   [56,4,99,34],[61,44,86,12]]),
 knee:track([[24,112,155,66],[32,100,158,95],[36,94,163,109],[38,83,167,116],
   [39,63,162,116],[40,18,139,98],[41,-32,108,72],[43,-35,105,70],
   [46,-30,107,72],[50,-19,119,81],[55,13,144,97],[59,65,164,109],[64,93,165,51]])
};
export function kickState(id,f){
 const knee=id==='knee',leg=+knee,[support,free]=footwork[id](f);
 const lift=knee?band(f,24,32,53,64):band(f,21,29,54,62);
 const turn=knee?band(f,29,41,49,62):band(f,27,38,46,59);
 const front=knee&&f>=34&&f<57;
 const liftPad=knee?band(f,24,32,55,64):band(f,21,26,56,62);
 return {id,knee,leg,lift,turn,front,liftPad,angles:chain[id](f),pitch:knee?[support,free]:[free,support],
    seat:knee?-11.2*turn:1.9*turn,
    belt:(knee?-15:-12)*turn,
    cap:knee?band(f,39,41,49,54):band(f,29,33,48,53)*.6};
}
export function swingLeg(q,roots,knees,shoes,lengths){
 if(!q.lift)return;
 const i=q.leg,w=q.lift,root=roots[i],k=knees[i],foot=shoes[i],old=foot.ankle;
 const [a,b,solePitch]=q.angles;
 const knee=step(root,lengths.thigh,lerp(angle(root,k),a,w),lerp(k[2]-root[2],i?1.1:-1,w));
 const ankle=step(knee,lengths.shin,lerp(angle(k,old),b,w),lerp(old[2]-k[2],i?-1.6:1,w));
 const theta=lerp(foot.pitch,solePitch,w),cos=c(theta),sin=s(theta);
 const scale=1+.075*q.turn;
 const sole=(x,y)=>{
   const u=(x+1.1)*.98*scale,v=(y+4.35)*scale;
   return add(ankle,[u*cos-v*sin,u*sin+v*cos,0]);
 };
 // Ball and toe are different vertices. Do not let a pointed foot
 // pass through the mat while its ball is still above it.
 const tip=Math.max(sole(9.4,.5)[1],sole(9,1.7)[1],sole(7,2.6)[1],sole(3.4,2.9)[1]);
 const raise=Math.max(0,tip+.48+2.2*q.liftPad);
 if(raise>.0001){
   ankle[1]-=raise;
   const x=ankle[0]-root[0],y=ankle[1]-root[1];
   knees[i]=hinge(root,ankle,lengths.thigh,lengths.shin,[y,-x,knee[2]-root[2]]);
 }else knees[i]=knee;
 const toe=sole(5,2.4);
 shoes[i]={ankle,sole,toe,pitch:theta,rise:Math.max(0,-.68-toe[1])};
}
// Hand targets relative to each shoulder. The balancing arm sweeps out,
// then folds back to the cheek. The tie pulls down opposite the knee.
const balance=track([[24,10,3],[30,11,2],[33,17,2],[35,17,11],[36,10,21],[37,-1.5,25],
 [38,-14,23],[40,-23,15],[43,-23,14],[48,-13,22],[51,3,23],[56,16,9],[61,13,-3],[74,9,-2]]);
export function kickGuard(q,f,front,from,pole){
 const W=(a,b,c,d)=>band(f,a,b,c,d);
 if(q.knee){
   const reach=W(4,20,35,43),drive=W(35,42,47,62),reset=W(49,59,65,81);
   from(front?[26,-14,-1]:[28,-3,3],reach);
   from(front?[21,-3,-2]:[7,2.5,6],drive);
   from(front?[23,-7,0]:[11,-5,5],reset);
   const grip=reach+(1-reach)*drive;
   return {pole:front?[.2-.92*grip,1,-.28]:[-.68-.84*grip,1,.28+grip*.52],grip};
 }
 const set=W(5,18,28,36), brace=W(18,30,35,40),thrust=W(34,39,43,58);
 from(front?[26,-6,-2]:[5,3,3],set);
 from(front?[19,-7,-2]:[11,-3,3],brace);
 if(front)from([24,-4,-3],thrust);
 else{
   const [dx,dy]=balance(f),v=W(22,30,56,64);
   from([dx,dy,4],v);
   const a=Math.atan2(dy,dx);
   pole=[lerp(pole[0],-Math.sin(a),v),lerp(pole[1],Math.cos(a),v),.34];
 }
 from(front?[19,-7,0]:[8,2,2],W(50,59,65,81));
 return {pole,grip:0};
}
