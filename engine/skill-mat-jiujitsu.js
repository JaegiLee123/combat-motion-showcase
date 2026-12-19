import {local,MAT_Y,mix,torsoPoint} from './build.js?v=20261219_224021_gemini';
import {phase,placeArm,placeFoot,poleElbow,seated} from './mat-posing.js?v=20261219_224021_gemini';

const at=(point,x,y)=>[point[0]+x,point[1]+y];

function foldedArm(p,j,wrist,side){
  const elbow=poleElbow(p.shoulders[j],wrist,side,p.size.arm);
  elbow[1]=Math.min(elbow[1],MAT_Y-4.3*p.size.upperarm);
  placeArm(p,j,wrist,elbow);
}

// Turn an airborne shoe with its shin. Its ankle and its painted sole use one pivot.
function raisedLeg(p,j,knee,foot,tilt){
  p.knees[j]=knee;
  placeFoot(p,j,foot);
  const sole=p.soles[j],rotate=local(foot,1,tilt);
  p.soles[j]=(x,y)=>{
    const v=sole(x,y);
    return rotate(v[0]-foot[0],v[1]-foot[1]);
  };
  p.ankles[j]=p.soles[j](-1.45,-4.9);
}

function leanSeated(p,dx,dy,turn){
  if(!dx&&!dy&&!turn)return;
  const old=p.hip,hip=at(old,dx,dy);
  const rotate=local(hip,1,turn);
  const lift=v=>rotate(v[0]-old[0],v[1]-old[1]);
  p.hip=hip;
  for(const name of ['head','chin','home'])p[name]=lift(p[name]);
  for(const name of ['shoulders','elbows','hands','fists'])p[name]=p[name].map(lift);
  p.lean+=turn*p.d;p.angle+=turn*p.d;
  p.fistAngles=p.fistAngles.map(a=>a+turn*p.d);
  p.pelvis+=.45*turn*p.d;p.belt=local(hip,p.d,p.pelvis);
  const belt=local(hip,1,.45*turn);
  p.roots=p.roots.map(v=>belt(v[0]-old[0],v[1]-old[1]));
}

function rearSeat(looks,enter,hold,accent,f){
  const front=seated(looks[1],1,[174-4*enter,132],15-16*hold,
    [[21,-19],[32,-8]],[[35,6],[48,5]],[[16,-22],[24,-11]]);
  const back=seated(looks[0],1,[145+4*enter,129-2*hold],8-15*hold,
    [[18,-15],[13,7]],[[28,9],[32,8]],[[22,-18],[18,-26]]);
  const cheek=front.head;
  const elbow=mix(at(back.shoulders[0],18,8),at(cheek,12,11),hold);
  const wrist=mix(at(front.shoulders[0],2,-3),at(cheek,-5,8-accent),hold);
  back.shoulders[0]=mix(back.shoulders[0],torsoPoint(back,4,-21),enter);
  placeArm(back,0,wrist,elbow);
  const backCuff=mix(at(back.head,10,10),at(cheek,-14,-3),hold);
  placeArm(back,1,backCuff,mix(back.elbows[1],at(back.shoulders[1],-8,6),hold));
  foldedArm(front,0,mix(at(front.hip,2,-10),at(elbow,3,9),enter),1);
  foldedArm(front,1,mix(at(front.hip,20,-10),at(wrist,6,6),hold),1);
  raisedLeg(back,0,mix(back.knees[0],at(front.hip,6,-11),enter),
    mix(back.feet[0],at(front.hip,14,1),enter),-19*enter);

  const wind=pulse(f,2,14,17,20),snap=pulse(f,17,20,22,34);
  const check=pulse(f,32,40,41,45),resist=pulse(f,54,62,64,76);
  const release=pulse(f,88,94,97,109);
  const rock=-.74*wind+snap-.55*check+.60*resist-.44*release;
  const answer=-.55*wind+pulse(f,19,23,24,37)-.62*check+.93*resist-.66*release;
  const heel=pulse(f,20,25,27,40)+.88*pulse(f,57,65,68,76)+.6*pulse(f,79,83,84,88);
  // Tilt the already folded arms with their torsos. Re-solving the fold during
  // the recoil can switch the bend side on a short or foreshortened sleeve.
  leanSeated(back,-3.2*rock,-1.4*rock,-12*rock);
  leanSeated(front,-3.7*answer,-1.8*answer,-13*answer);
  if(rock||answer){
    back.knees[0]=at(back.knees[0],-2.5*rock,-1.4*rock);
    placeFoot(back,0,at(back.feet[0],-3.7*answer*enter,-1.8*answer*enter));
  }
  if(heel){
    front.knees[1]=at(front.knees[1],4*heel,-3*heel);
    placeFoot(front,1,at(front.feet[1],8*heel,-1.8*heel));
  }
  return [back,front];
}

// Each accent has a wind-up, a short exposure and a longer settle. Zero
// between accents gives the studio's held drawings their original geometry.
function pulse(f,start,peak,leave,end){
  return phase(f,start,peak)*(1-phase(f,leave,end));
}

export function backTakeSeat(looks,f){
  // Only the ending of the turn samples this pose. The rear knee lands
  // first and the blue outside foot draws a longer arc into the seated hold.
  const travel=pulse(f,48,56,58,62)-.82*pulse(f,58,61,62,67);
  const catchBack=-.68*pulse(f,68,73,74,77)+.73*pulse(f,74,77,79,92);
  const catchFront=-.46*pulse(f,69,74,75,79)+.84*pulse(f,75,80,81,94);
  const step=pulse(f,50,58,59,66)+.83*pulse(f,77,83,84,94);
  const red=travel+catchBack,blue=.64*travel+.54*catchBack+.83*catchFront;
  const a=seated(looks[0],1,[209,130],8,
    [[17,-9],[25,-4]],[[32,6],[36,0]],[[23,-26],[20,-20]]);
  const b=seated(looks[1],1,[232,132],16,
    [[14,-16],[21,-6]],[[34,6],[43,5]],[[1,-22],[12,-26]]);
  leanSeated(a,3.6*red,-2.3*red,15*red);
  leanSeated(b,4*blue,-2*blue,13*blue);
  a.knees[1]=at(a.knees[1],1.8*red,-red);
  b.knees[1]=at(b.knees[1],4*step,-2*step);
  if(step)placeFoot(b,1,at(b.feet[1],8.5*step,-3*step));
  a.hands=[at(b.shoulders[0],2,-3),at(b.shoulders[1],1,-6)];
  b.hands=[at(a.hands[0],4,1),at(a.hands[1],3+2*step,-2-3*step)];
  return [a,b];
}

function liftedGuard(looks,enter,hold,accent,f){
  const turn=-.68*pulse(f,2,15,19,22)+pulse(f,19,22,24,38)
    -.76*pulse(f,39,51,54,56)+.70*pulse(f,69,77,79,94);
  const post=pulse(f,21,25,27,39)+.64*pulse(f,52,54,54,56)
    +.78*pulse(f,73,80,82,99);
  const rock=-.85*pulse(f,3,16,19,22)+pulse(f,19,23,25,38)
    +.58*pulse(f,76,82,85,102);
  const upperHip=[204+2*enter,120+5*hold],lean=26+26*enter+9*hold;
  function upperBody(t,brace){
    const slide=5*t,lift=2.8*t;
    return seated(looks[1],-1,at(upperHip,slide,lift),lean+14*t,
      [[-17-5*t,10-lift],[4+4*brace,12-lift]],
      [[4-slide,13-lift],[26-slide+11*brace,13-lift-2*brace]],[[-26,-16],[-15,-23]]);
  }
  const upper=upperBody(turn,post);
  // The far red glove follows its original arc during the edited hold,
  // while the blue shoulders and the overlapping legs can move around it.
  const rearEar=turn||post?upperBody(0,0).head:upper.head;
  const lower=seated(looks[0],1,[160+4*enter+3*rock,134-2*hold-3.2*rock],-44-39*hold+11*rock,
    [[6,-23],[15,-17]],[[25,-16],[30,-7]],[[15,-17],[6,-26]]);
  const ear=upper.head;
  const farKnee=at(ear,-1,-12-accent);
  const nearKnee=at(upper.shoulders[0],2,6);
  raisedLeg(lower,1,mix(lower.knees[1],farKnee,enter),
    mix(lower.feet[1],at(ear,13,-6),hold),-12*hold);
  raisedLeg(lower,0,mix(lower.knees[0],nearKnee,enter),
    mix(lower.feet[0],at(farKnee,4,4),hold),-36*hold);
  foldedArm(upper,0,at(mix(at(upper.hip,-19,6),at(lower.hip,5,-2),hold),-6*post,-1.5*post),1);
  foldedArm(upper,1,mix(at(upper.head,-11,1),at(lower.knees[0],4,4),hold),-1);
  foldedArm(lower,0,mix(at(lower.head,14,10),at(upper.hands[0],-9,-2),hold),1);
  foldedArm(lower,1,mix(at(lower.head,8,-4),at(rearEar,-14+7*rock,8-6*rock),enter),-1);
  return [lower,upper];
}

function armbar(looks,enter,hold,accent,f){
  const draw=-.64*pulse(f,3,14,18,20)+.78*pulse(f,18,20,22,34)
    -.72*pulse(f,33,37,38,40)+.72*pulse(f,38,40,42,52)
    -pulse(f,52,62,66,68)-.72*pulse(f,73,81,83,86)
    +.85*pulse(f,83,86,88,104);
  const drag=.58*pulse(f,19,24,26,37)+.72*pulse(f,39,45,46,54)
    +pulse(f,54,63,65,68)+pulse(f,76,85,88,109);
  // The pelvis starts the motion. One heel holds its mark and the other
  // sweeps along the mat a few drawings later.
  const slide=3.2*draw;
  const floor=seated(looks[1],1,[140+2*enter+slide,118+2*drag],2-7*enter+8*draw,
    [[4,16],[-7,12]],[[-22,18],[-32,16]],[[12,-18],[-21,-5]]);
  // The support knee stays on the mat through each recoil. The second
  // shin trails in profile so both soles remain separate from the gloves.
  const k=floor.size.leg;
  floor.knees=[[floor.hip[0]-slide+10*k,MAT_Y-4.6*floor.size.thigh],
    [floor.hip[0]-5*k,MAT_Y-7.1*floor.size.thigh]];
  placeFoot(floor,0,[floor.hip[0]-13*k+1.8*drag,MAT_Y-3]);
  placeFoot(floor,1,[floor.hip[0]-slide-29*k,MAT_Y-5]);
  const seat=seated(looks[0],-1,[173-2*enter+3.8*draw,130+hold-1.8*draw],
    -12-40*hold-2*accent-13*draw,
    [[-17,-7],[-7,-21]],[[-28,7],[-16,-4]],[[-15,-14],[-10,-24]]);
  const shoulder=floor.shoulders[0],scale=floor.size.arm;
  const wrist=at(shoulder,(24+8*hold+6*draw)*scale,(-3+5*hold-accent+draw)*scale);
  const elbow=at(mix(shoulder,wrist,.50),0,(7-6*hold)*scale);
  placeArm(floor,0,wrist,elbow);
  foldedArm(floor,1,at(floor.hip,-13-3*drag,-1-4*drag),1);
  floor.hurt=Number((f>=21&&f<=26)||(f>=41&&f<=46)||(f>=68&&f<=72)||(f>=86&&f<=90));

  // Leave the glove and a diagonal strip of forearm visible between the legs.
  const leg=seat.size.leg;
  raisedLeg(seat,1,mix(seat.knees[1],at(elbow,3*leg,-12*leg),enter),
    mix(seat.feet[1],at(elbow,-8*leg,-leg),enter),33*enter);
  raisedLeg(seat,0,mix(seat.knees[0],at(elbow,3*leg,8*leg),enter),
    mix(seat.feet[0],at(elbow,-11*leg,17*leg),enter),5*enter);
  foldedArm(seat,1,mix(at(seat.shoulders[1],-9,9),at(wrist,9,1),enter),-1);
  foldedArm(seat,0,mix(at(seat.head,-11,11),at(wrist,5,8),enter),1);
  return [seat,floor];
}

export function jiujitsuSubmission(looks,skill,f,withAccents=true){
  const first=skill.beats[0],last=skill.beats.at(-1);
  const end=last.frame+last.hold,release=1-phase(f,end,skill.count-1);
  const enter=phase(f,1,first.frame+4)*release;
  const hold=phase(f,first.frame,last.frame)*release;
  const accent=phase(f,last.frame,end)*release;
  switch(skill.id){
    case 'rear-naked-choke': return rearSeat(looks,enter,hold,accent,withAccents?f:-1);
    case 'triangle-choke': return liftedGuard(looks,enter,hold,accent,withAccents?f:-1);
    case 'armbar': return armbar(looks,.88+.12*enter,.42+.58*hold,accent,withAccents?f:-1);
  }
}

