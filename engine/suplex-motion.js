import {clamp,local,mix,proportions} from './build.js?v=20261219_224021_gemini';
import {exposure,matBody,putArm,stanceKnee} from './mat-contact-motion.js?v=20261219_224021_gemini';
import {detailParts as D} from './fighter-pixels.js?v=20261219_224021_gemini';

const rad=Math.PI/180;
const floor=139;
const ramp=(a,b,f)=>{const t=clamp((f-a)/(b-a),0,1);return t*t*(3-2*t);};
// Stage coordinates: thrower's hip and torso, receiver's hip and torso,
// clasp, receiver's contact with the mat, and the two pairs of foot supports.
const key=(f,a,b,grip=1,touch=0,standA=1,standB=0)=>[f,...a,...b,grip,touch,standA,standB];
// Heavy opening German Suplex: deep deadlift coil (F30-35) -> explosive hip pop -> high hang apex (F44-47) -> 3F WHIP SLAM (F48-50)!
const opening=[
 key(0,[133,103,6],[204,103,-4],0,0,1,1),
 key(5,[135,107,14],[201,104,-8],0,0,1,1),
 key(10,[151,114,30],[195,104,-13],.06,0,.78,1),
 key(14,[164,117,24],[191,102,4],.42,0,1,.88),
 key(19,[170,113,13],[192,103,19],1,0,1,1),
 key(24,[171,113,12],[194,103,22],1,0,1,1),
 key(30,[174,118,16],[195,105,25],1,0,1,1),
 key(34,[175,119,15],[194,104,21],1,0,1,.86),
 key(37,[176,105,-10],[188,83,-6],1,0,1,.12),
 key(41,[177,97,-40],[172,62,-54]),
 key(44,[178,94,-56],[155,56,-84]),
 key(47,[178,95,-68],[144,62,-104]),
 key(49,[176,100,-88],[136,80,-134]),
 key(50,[175,105,-105],[138,99,-153],1,1),
 key(53,[175,105,-105],[138,99,-153],1,1)
];
// A roll carries both hips into the next lift. Angles are unwrapped through
// the turn so interpolation cannot reverse at the upside-down drawing.
// Escalation: Hit 2 (snap=true) has sharper whip & higher lift than Hit 1;
// Hit 3 (high=true, SUPERNOVA!) launches BOTH sky-high with hang-time apex -> nuclear 3F vertical meteor spike!
function nextThrow(start,end,x,high){
 const k=(f,a,b,touch=0,feet=0)=>key(start+Math.round(f*(end-start)),[x+a[0],a[1],a[2]],[x+b[0],b[1],b[2]],1,touch,feet);
 if(high){
  return [
   k(.10,[-3,110,-134],[-32,102,-178],.72,.62),
   k(.24,[-15,118,-202],[-36,111,-238],0,0),
   k(.37,[-24,110,-282],[-13,107,-300],0,0),
   k(.48,[-27,113,-328],[-5,99,-332],0,.68),
   // Deep nuclear squat coil right before launching skyward!
   k(.56,[-28,119,-343],[-7,102,-342],0,1),
   k(.67,[-27,102,-370],[-17,77,-374],0,.92),
   // SKY-HIGH SUPERNOVA APEX + HANG TIME! Both soar airborne toward top of screen!
   k(.78,[-26,74,-406],[-40,42,-426],0,0),
   k(.86,[-25,73,-418],[-55,40,-448],0,0),
   k(.92,[-25,79,-428],[-61,48,-464],0,.28),
   // BLISTERING 2-3F NUCLEAR METEOR SPIKE (strictly fastest final-frame slam of all 3 hits!)
   key(end-2,[x-25,86,-438],[x-64,59,-478],1,0,.62,0),
   key(end-1,[x-25,96,-450],[x-65,75,-494],1,0,.90,0),
   k(1,[-26,105,-467],[-63,99,-516],1,1)
  ];
 }
 return [
  k(.10,[-3,110,-134],[-32,102,-178],.72,.62),
  k(.24,[-15,118,-202],[-36,111,-238],0,0),
  k(.37,[-24,110,-282],[-13,107,-300],0,0),
  k(.48,[-27,113,-328],[-5,98,-332],0,.68),
  k(.56,[-28,118,-344],[-7,100,-343],0,1),
  k(.67,[-27,104,-370],[-17,79,-373],0,1),
  k(.78,[-26,94,-402],[-40,60,-422],0,.86),
  k(.86,[-25,93,-418],[-55,58,-446],0,.90),
  k(.94,[-25,95,-432],[-63,65,-468],0,1),
  // Sharper 2F snap-whip than Hit 1!
  key(end-1,[x-25,99,-446],[x-65,77,-490],1,0,1,0),
  k(1,[-26,105,-466],[-63,99,-515],1,1)
 ];
}
const second=nextThrow(53,84,175,false);
const third=nextThrow(87,126,149,true).map(([f,x,y,a,bx,by,b,...tail])=>[f,x,y,a-360,bx,by,b-360,...tail]);
function recover(f,x,turn){
 const k=(dt,a,b,grip=0,touch=0,sa=1,sb=0)=>key(f+dt,[x+a[0],a[1],a[2]+turn],[x+b[0],b[1],b[2]+turn],grip,touch,sa,sb);
 return [k(6,[1,105,-97],[-38,104,-145],.75,.82),
  k(11,[2,116,-62],[-53,119,-106],.05,.58),
  k(16,[3,118,-28],[-61,122,-84]),k(21,[5,112,-9],[-66,121,-58],0,0,1,.3),
  k(28,[6,103,1],[-67,114,-25],0,0,1,.85),k(35,[6,104,-6],[-66,103,6],0,0,1,1),
  k(42,[6,104,-7],[-66,104,5],0,0,1,1)];
}
const hold=(row,f)=>[f,...row.slice(1)];
const single=opening.concat(recover(50,175,0));
const chain=opening.concat(second,[hold(second.at(-1),87)],third,[hold(third.at(-1),129)],recover(126,123,-720));
const defenceStart=opening.slice(0,4);
const blocked=defenceStart.concat([
 key(19,[166,113,24],[192,111,10],.6,0,1,1),key(24,[163,114,29],[192,114,4],.62,0,1,1),
 key(27,[157,111,10],[195,111,-8],.15,0,1,1),key(31,[151,108,-5],[199,106,-12],0,0,1,1),
 key(39,[149,104,6],[203,104,-5],0,0,1,1)]);
const evade=opening.slice(0,3).concat([
 key(14,[163,116,33],[201,111,-18],0,0,.85,.7),key(20,[175,118,43],[218,106,-11],0,0,1,.48),
 key(25,[178,115,34],[226,110,-6],0,0,1,1),key(34,[173,107,12],[225,105,-9],0,0,1,1),
 key(43,[171,104,6],[227,104,-4],0,0,1,1)]);

// Stage one arm on either side of the opponent's waistband. A visible glove,
// the receiver's shorts, and the far hand occupy three different depth planes.
const grippedLayers=[[0,1|2|4|8],[1,1|2|4|8],[0,16],[0,D.nearUpperArm],[1,16],[0,D.nearForearm],[0,D.nearGlove],[1,32]];
const releasedLayers=[[1,63],[0,63]];
function actor(look,hip,angle,facing,plant,feet,legFold,armLift,cleanStand=false){
 const size=proportions(look),at=local(hip,1,angle);
 const pins=feet.map((x,j)=>[x,floor-j,facing<0?180:0,0]);
 const p=matBody(look,1,hip,0,0,[hip,hip],pins,0);
 p.hip=hip;p.lean=angle;
 // Prevent shorts bowtie twist on upright lunges (F08-F16 & recovery) while keeping full spin rotation during suplex!
 const normAng=(((angle%360)+540)%360)-180;
 const upright=cleanStand&&plant>.65&&Math.abs(normAng)<42?ramp(42,12,Math.abs(normAng)):0;
 const pelvis=angle+(normAng*.28-normAng)*upright;
 p.pelvis=pelvis;
 const beltAt=local(hip,1,pelvis);
 p.belt=beltAt;p.head=at(1.5*facing,-34*size.torso);
 p.shoulders=[at(-5*size.chest*facing,-20*size.torso),at(6*size.chest*facing,-20*size.torso)];
 p.roots=[beltAt(2.8*size.hip*facing,1),beltAt(-3.6*size.hip*facing,1)];
 const yaw=Math.acos(clamp(facing,-1,1));p.turnAngle=yaw;p.chestYaw=yaw;
 // Keep the head aligned after each whole turn.
 p.angle=angle+8*Math.sin(-angle*rad);
 p.chin=local(p.head,1,p.angle)(13*size.head*facing,5*size.head);
 for(let j=0;j<2;j++){
  const side=j?-1:1,hipRoot=p.roots[j],leg=size.leg*(j?.88:1);
  const joint=(origin,length,degrees)=>local(origin,1,angle)(Math.sin(degrees*rad)*length*facing,Math.cos(degrees*rad)*length);
  const knee=joint(hipRoot,17*leg,side*22+legFold*(j?21:49));
  const ankle=joint(knee,17*leg,(j?-25:-10)-legFold*(j?55:66));
  // Point airborne toes cleanly along the shin (natural plantarflexion +26°..+32° instead of stiff standing right angle!)
  const shinDeg=(j?-25:-10)-legFold*(j?55:66);
  const airPitch=angle+(-shinDeg+(j?22:28))*facing;
  const toe=local(ankle,1,airPitch),shoe=size.foot*(j?.93:1);
  const air=(u,v)=>toe((u+1.45)*shoe*facing,v+4.9);
  const pin=p.soles[j],floorLift=Math.max(0,...[-4,4,9].map(u=>air(u,1.5)[1]-floor));
  const sole=(u,v)=>{const [x,y]=air(u,v);return mix([x,y-floorLift],pin(u,v),plant);};
  const support=stanceKnee(hipRoot,pin(-1.45,-4.9),facing,leg);
  p.knees[j]=mix([knee[0],Math.min(135,knee[1]-floorLift*.5)],support,plant);
  p.soles[j]=sole;p.feet[j]=sole(0,0);p.ankles[j]=sole(-1.45,-4.9);
  const elbow=at((j?12:18)*size.arm*facing,(-10-armLift*8)*size.arm);
  const cuff=at((j?12:15)*size.arm*facing,(-24-armLift*13)*size.arm);
  putArm(p,j,cuff,elbow);
 }
 return p;
}
const headEdge=p=>{
 const at=local(p.head,1,p.angle),s=p.size.head;
 const points=[[-11,-19],[-4,-22],[5,-21],[13,-14],[-15,-9],[12,4]].map(([x,y])=>at(x*s,y*s));
 return points.reduce((lowest,pt)=>pt[1]>lowest[1]?pt:lowest);
};
const declamp=(a,b,t)=>a+(b-a)*t;

function buildCore(looks,skill,f,response){
 const failed=response!=='yield',multiple=skill.beats.length>1;
 const track=failed?(response==='evade'?evade:blocked):multiple?chain:single;
 const [ax,ay,aa,bx,by,ba,grip,touch,sa,sb]=exposure(track,f);
 const last=skill.beats.at(-1).frame,finish=ramp(last+12,last+28,f);
 const af=failed?1:1-2*finish;
 const bf=failed?-1+Math.sin(ramp(8,30,f)*Math.PI)*.7:-1+2*ramp(8,19,f);
 const stride=ramp(4,13,f),rollX=failed?0:multiple?28*ramp(54,69,f)+26*ramp(88,108,f):0;
 const aFeet=[declamp(147,185,stride)-rollX,declamp(122,165,ramp(9,20,f))-rollX];
 if(failed)for(let j=0;j<2;j++)aFeet[j]+=(response==='evade'?3:-14)*ramp(25,37,f);
 const aLeg=proportions(looks[0]).leg,bLeg=proportions(looks[1]).leg;
 const arc=grip*clamp(-Math.sin(aa*rad),0,1);
 // Subtle bridge-power boost on slam impact for heavier arch silhouette
 const hitMatch=skill.beats.find(h=>f>=h.frame&&f<=h.frame+3);
 const hitIdx=hitMatch?skill.beats.indexOf(hitMatch):-1;
 const redHip=[ax+13*arc,ay+(ay-floor)*(aLeg-1)*sa];
 const red=(hip)=>actor(looks[0],hip,aa,af,sa,aFeet,.66,.12,true);
 let a=red(redHip);
 const rollLift=(1-sa)*Math.min(0,136-headEdge(a)[1]);
 if(rollLift)a=red([redHip[0],redHip[1]+rollLift]);
 const targetFeet=failed?[bx-17,bx+18]:[declamp(186,bx+16,finish),declamp(216,bx-15,finish)];
 const bHip=[bx,by+(by-floor)*(bLeg-1)*sb+rollLift];
 // Dynamic leg-whiplash snap right on mat slam (keeps feet safely >25px above head!)
 const whipFold=hitMatch&&!failed?(f===hitMatch.frame?.18:f===hitMatch.frame+1?.11:0):0;
 const fold=failed?.24:clamp(.19+.53*grip*(1+Math.cos(ba*rad))*.5+whipFold,0,.74);
 const blue=(hip)=>actor(looks[1],hip,ba,bf,sb,targetFeet,fold,grip*.48,false);
 let b=blue(bHip);
 const edge=headEdge(b);
 const inverted=Math.cos(ba*rad)<0;
 const settle=inverted?Math.min(0,floor-edge[1])*(1-touch)+(floor-edge[1])*touch:0;
 if(settle)b=blue([bHip[0],bHip[1]+settle]);
 if(!failed&&grip>.2){
  const swing=clamp((-Math.sin(ba*rad)+.22)*1.3,0,1)*grip;
  const at=local(b.hip,1,ba),reach=b.size.arm;
  putArm(b,0,mix(b.hands[0],at(27*reach,-17*b.size.torso),swing),
   mix(b.elbows[0],at(13*reach,-9*b.size.torso),swing));
 }
 if(grip>0){
  const belt=local(b.hip,1,b.pelvis);
  const marks=[0,1].map(j=>belt((j?-5:5)*b.size.waist,-5*b.size.torso));
  // Fit the upper body to both cuff marks before solving the elbows. The
  // receiver's mat contact and the thrower's planted soles stay in place.
  const shift=[0,0],reach=39*a.size.arm;
  for(let pass=0;pass<2;pass++)for(const [j,mark] of marks.entries()){
   const dx=mark[0]-a.shoulders[j][0]-shift[0],dy=mark[1]-a.shoulders[j][1]-shift[1];
   const span=Math.hypot(dx,dy);
   if(span>reach){shift[0]+=dx*(1-reach/span);shift[1]+=dy*(1-reach/span);}
  }
  if(shift[0]||shift[1])a=red([a.hip[0]+shift[0]*grip,a.hip[1]+shift[1]*grip]);
  for(const [j,mark] of marks.entries()){
   const goal=mix(a.hands[j],mark,grip);
   putArm(a,j,goal);
  }
 }
 // Expressive pain/shock grimace on receiver during airborne plunges & slams; roar on thrower during lifts & Supernova!
 if(!failed){
  const hurting=(f>=38&&f<=55)||(multiple&&((f>=76&&f<=89)||(f>=114&&f<=142)))||(!multiple&&f>=38&&f<=62);
  if(hurting)b.expression=1;
  const roaring=(f>=36&&f<=45)||(multiple&&((f>=72&&f<=81)||(f>=113&&f<=128)));
  if(roaring)a.roar=1;
  if(hitMatch&&f===hitMatch.frame){
   a.squash=(a.squash??0)+.04+.02*hitIdx;
   b.squash=(b.squash??0)+.08+.03*hitIdx;
  }
 }
 const point=headEdge(b);
 return {a,b,point,grip,touch};
}

export function suplexScene(looks,skill,f,beat,ring){
 const response=ring?.response??'yield';
 const core=buildCore(looks,skill,f,response);
 // Build 5-sample trajectory trail along receiver's plunging head crown for meteor/supernova arc ribbons!
 const trail=[];
 for(const dt of [-4,-3,-2,-1,0]){
  const tf=clamp(f+dt,0,skill.count-1);
  trail.push(tf===f?core.point:buildCore(looks,skill,tf,response).point);
 }
 return {poses:[core.a,core.b],point:core.point,trail,response,order:[1,0],
  layers:core.grip>.24?grippedLayers:releasedLayers,
  landingMarks:[],grip:core.grip,matImpact:core.touch};
}
