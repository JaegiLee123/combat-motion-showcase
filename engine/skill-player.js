import {goldHit,goldWake,pickBeat,beatPoint} from './lee-light.js?v=20261221_092647_codex';
import {drawPixelView} from './face-sampling.js?v=20261221_092647_codex';
import {sampleHM} from './duel-hm-flight.js?v=20261221_092647_codex';
import {rigFor} from './body-rig.js?v=20261221_092647_codex';
import {fitStudioBodies,applySpecialMotion} from './pose-editor/special.js?v=20261221_092647_codex';
import {BASE_IDS} from './wardrobe.js?v=20261221_092647_codex';
import {clamp,dist,KNUCKLE,local,MAT_Y,mirrorRole,mix} from './build.js?v=20261221_092647_codex';
import {backRide,chokeHoldFrame,currentBeat,entryTrackId,SKILLS} from './skill-library.js?v=20261221_092647_codex';
import {guardBridge,guardArrivalOffset,lowBackTake,facingGoal,hipExposure,hipBreak,recoverGuard,standUp} from './guard-motion.js?v=20261221_092647_codex';
import {guardRoutes,hipEscape,hipDemoShot} from './skill-library.js?v=20261221_092647_codex';
import {sideMove,sideStand,sideBridge,armbarFromSide} from './side-pass.js?v=20261221_092647_codex';
import {sideTiming} from './skill-library.js?v=20261221_092647_codex';
import {armTriangleTap,armTriangleBreak,armTriangleHold} from './arm-triangle-motion.js?v=20261221_092647_codex';
import {backRideScene} from './back-ride.js?v=20261221_092647_codex';
import {descend,matEntryScene,sampleGrapple} from './skill-grapple.js?v=20261221_092647_codex';
import {armbarCel} from './armbar-motion.js?v=20261221_092647_codex';
import {rearEntry,rearHold,rearExit} from './rear-entry.js?v=20261221_092647_codex';
import {triangleCrossing,triangleEntry,triangleExit,triangleHold} from './triangle-motion.js?v=20261221_092647_codex';
import {ARM_ANCHOR,armbarStrainScene,armbarExitScene} from './armbar-strain.js?v=20261221_092647_codex';
import {jiujitsuSubmission} from './skill-mat-jiujitsu.js?v=20261221_092647_codex';
import {plantRollDefender,sampleStrike} from './skill-strikes.js?v=20261221_092647_codex';
import {drawRollSweat,drawSkillFX,skillCamera} from './skill-impact.js?v=20261221_092647_codex';
import {applyPoseFrame,publishedCel,savedEdit} from './pose-editor/runtime.js?v=20261221_092647_codex';
import {spiralAfter,spiralExposure,spiralPass} from './spiral-motion.js?v=20261221_092647_codex';
import {backDepthFor} from './pose-editor/back-depth.js?v=20261221_092647_codex';
import {arrivalOffset,boutShift,fenceShift} from './arena-position.js?v=20261221_092647_codex';
import {CAGE_EDGE,movePose} from './skill-backspin.js?v=20261221_092647_codex';
import {detailParts,fighterParts,farForearmOverlay} from './fighter-pixels.js?v=20261221_092647_codex';
import {drawDhkMyth} from './dhk-myth-fx.js?v=20261221_092647_codex';
import {cheetahTitles} from './cheetah-show.js?v=20261221_092647_codex';
import {sampleCheetah} from './fighter-signatures-cheetah.js?v=20261221_092647_codex';
import {sampleJones} from './duel-jones-ngannou.js?v=20261221_092647_codex';
import {crownPalm,crownDetail} from './duel-jon-nga-cuts.js?v=20261221_092647_codex';
import {earthFence,earthDetail,earthFX,earthMacro} from './duel-gane-asp-earth.js?v=20261221_092647_codex';
import {nightArena,nightImpact,nightWind} from './pm-ink.js?v=20261221_092647_codex';
import {contactLens,contactEdge,contactBack,contactFront} from './pm-contact.js?v=20261221_092647_codex';
import {nightCinema} from './pm-cinema.js?v=20261221_092647_codex';
import {ohtaniBack,ohtaniBoost,ohtaniFront} from './ohtani-fx.js?v=20261221_092647_codex';
import {rushBack,rushFront,rushDrawing,rushWarp,rushCamera,rushPost} from './rush-impact.js?v=20261221_092647_codex';
import {isMythicCustom,sampleMythic,MYTHIC_RIG} from './mythic-skills.js?v=20261221_092647_codex';

// The lower wrestler can lay an arm across the upper wrestler's torso.
import {dhkStudio} from './fighter-signatures-dhk.js?v=20261221_092647_codex';
// Keep the upper wrestler's head and near arm together in front of that tie.
const {farLeg,nearLeg,farArm,body,head,nearArm}=fighterParts;
const rivalCore=farLeg|nearLeg|farArm|body|head;
const tieDepth=[[0,farLeg|farArm],[1,rivalCore],[0,nearLeg|body],[1,nearArm],[0,head|nearArm]];
const matDepth=[[0,farLeg],[1,rivalCore],[0,nearLeg|farArm|body],[1,nearArm],[0,head|nearArm]];
// The far shoulder recedes behind the partner, but its cuff meets the near glove in front.
const frontHoldDepth=[[0,rivalCore],[1,rivalCore|nearArm],[0,farForearmOverlay|nearArm]];
const sideHoldDepth=[[1,farLeg|nearLeg|farArm|body],[0,farLeg|nearLeg|farArm|body],[1,head],[0,head],[1,nearArm],[0,nearArm]];
const backRideDepth=[[0,farLeg|nearLeg|farArm|body|head],[1,rivalCore],[0,nearArm],[1,nearArm]];
// In the seated holds the near shin or the opponent's sleeve crosses the foreground.
const matSkillLayers={
 'triangle-choke':triangleCrossing,
 armbar:[[1,farLeg|nearLeg|farArm|body],[0,farLeg|farArm|body|head],[1,head|nearArm],[0,nearLeg|nearArm]],
 'mat-strikes':matDepth
};

export function drawCage(ctx){
 ctx.save();
 for(const mirrored of [false,true]){
  ctx.save();if(mirrored){ctx.translate(320,0);ctx.scale(-1,1);}
  const x=320-CAGE_EDGE;
  ctx.fillStyle='#354044';ctx.beginPath();ctx.moveTo(x,141);ctx.lineTo(x+23,103);
  ctx.lineTo(x+23,57);ctx.lineTo(x,79);ctx.closePath();ctx.clip();
  ctx.fillStyle='#293a4080';ctx.fillRect(x,55,25,90);
  ctx.lineWidth=.7;ctx.strokeStyle='#708083';ctx.beginPath();
  for(let y=13;y<178;y+=6){ctx.moveTo(x,y);ctx.lineTo(x+26,y-40);ctx.moveTo(x,y);ctx.lineTo(x+26,y+7);}
  ctx.stroke();ctx.restore();
  ctx.save();if(mirrored){ctx.translate(320,0);ctx.scale(-1,1);}
  ctx.fillStyle='#283438';ctx.fillRect(x-2,77,4,64);ctx.fillStyle='#596768';ctx.fillRect(x-1,79,1,60);
  ctx.restore();
 }
 ctx.strokeStyle='#a9ac825c';ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(145,145);ctx.lineTo(159,140);ctx.lineTo(175,145);ctx.lineTo(160,150);ctx.closePath();ctx.stroke();
 ctx.restore();
}

// The contact marker stays on the opponent. Only the ink stretches across it on these two drawings.
export function impactDrawing(p,hand,amount){
 const shoulder=p.shoulders[hand],extend=pt=>[
  pt[0]+(pt[0]-shoulder[0])*amount,pt[1]+(pt[1]-shoulder[1])*amount
 ];
 const drawing={...p};
 for(const key of ['elbows','hands','fists']){
  drawing[key]=p[key].slice();
  drawing[key][hand]=extend(p[key][hand]);
 }
 return drawing;
}
// Pull the passing and contact drawings toward the chamber in shoulder space.
// The final editor offsets stay on top so a one-dot wrist drag still moves one dot.
function rollChamber(chamber,edit,j){
 const offset=name=>edit?.joints?.['0/'+name+'/'+j]??[0,0];
 const shoulder=offset('shoulders'),a=-(edit?.angles?.['0/hip']??0)*Math.PI/180;
 const c=Math.cos(a),s=Math.sin(a),rest={};
 for(const key of ['elbows','hands']){
  const off=offset(key);
  const x=chamber[key][j][0]-chamber.shoulders[j][0]+shoulder[0]-off[0];
  const y=chamber[key][j][1]-chamber.shoulders[j][1]+shoulder[1]-off[1];
  rest[key]=[x*c-y*s,x*s+y*c];
 }
 return rest;
}
function compactRollArm(p,j,rest){
 const q={...p},shoulder=p.shoulders[j];
 for(const key of ['elbows','hands']){
  const at=rest[key];
  q[key]=p[key].slice();
  q[key][j]=mix(p[key][j],[shoulder[0]+at[0],shoulder[1]+at[1]],.30);
 }
 q.fists=p.fists.slice();
 q.fists[j]=p.fists[j].map((v,i)=>v+(q.hands[j][i]-p.hands[j][i]));
 return q;
}
export function jabDrawing(p,age){
 if(age!==0&&age!==1)return p;
 // Restrained Sakuga smear (~32% tighter than legacy 0.74 to avoid rubber-arm look)
 const stretch=age===0?.50:.16,drawing=impactDrawing(p,0,stretch);
 drawing.glove=p.glove*(1+.26*stretch);
 drawing.fists[0]=local(drawing.hands[0],p.d,p.fistAngles[0])(KNUCKLE*drawing.glove,0);
 return drawing;
}
function kickImpactDrawing(p,j,contact,reach,calf){
 const knee=p.knees[j],ankle=p.ankles[j],sole=p.soles[j];
 const floorGap=MAT_Y-Math.max(sole(-5,1.7)[1],sole(4,2.3)[1],sole(9,1)[1]);
 const dy=calf?Math.min(.22*reach,Math.max(0,floorGap)):-.12*reach;
 const extend=([x,y])=>[x+p.d*reach,y+dy];
 const tip=extend(ankle);
 // The thigh kick opens sideways. The calf kick finishes lower, with the
 // entire sole traveling with the ankle and the shin crossing the contact mark.
 const span=dist(contact,knee)/Math.max(.001,dist(contact,tip));
 const bent=[contact[0]+(contact[0]-tip[0])*span,contact[1]+(contact[1]-tip[1])*span];
 const drawing={...p,knees:[...p.knees],ankles:[...p.ankles],feet:[...p.feet],soles:[...p.soles]};
 drawing.knees[j]=bent;drawing.ankles[j]=tip;
 drawing.feet[j]=extend(p.feet[j]);drawing.soles[j]=(x,y)=>extend(sole(x,y));
 return drawing;
}
function kneeImpactDrawing(p,scene,age){
 const j=scene.beat.hand,tip=scene.point,from=scene.trail[0];
 const dx=tip[0]-from[0],dy=tip[1]-from[1],span=Math.hypot(dx,dy);
 if(span<1)return p;
 // Controlled impact accent (~32% tighter than legacy .72/.90 to keep leg proportions credible)
 const thigh=dist(p.roots[j],p.knees[j]);
 const reach=thigh*(scene.ring.response==='tackle'?.49:.61)*(age===0?1:.30);
 const offset=pt=>[pt[0]+dx*reach/span,pt[1]+dy*reach/span];
 const sole=p.soles[j];
 const drawing={...p,knees:[...p.knees],ankles:[...p.ankles],feet:[...p.feet],soles:[...p.soles]};
 drawing.knees[j]=offset(p.knees[j]);drawing.ankles[j]=offset(p.ankles[j]);
 drawing.feet[j]=offset(p.feet[j]);drawing.soles[j]=(x,y)=>offset(sole(x,y));
 return drawing;
}
// Two authored impact exposures. Size the extension from the projected limb,
// so a tall opponent or a foreshortened rear arm cannot shrink the accent.
function routeDrawing(p,scene,b,age){
 const j=b.hand,k=b.kind,pass=scene.trail[0];
 const leg=['low','calf','front','side','round','high','spinKick','axe','leapKick','jumpKnee','knee'].includes(k);
 const knee=k==='knee'||k==='jumpKnee',elbow=k==='elbow',straight=k==='straight'||k==='body';
 const root=(leg?p.roots:p.shoulders)[j],joint=(leg?p.knees:p.elbows)[j],end=(leg?p.ankles:p.hands)[j];
 const scale=leg?p.size.leg:p.size.arm;
 const length=Math.max((leg?34:29)*scale,dist(root,joint)+dist(joint,end));
 let vx=scene.point[0]-pass[0],vy=scene.point[1]-pass[1];
 if(straight){vx=scene.point[0]-root[0];vy=scene.point[1]-root[1];}
 else if(b.elbowArc){vx=1;vy=b.elbowArc.accent;}
 else if(k==='axe'){vx=.26;vy=.965;}
 else if(k==='front'||k==='side'){vx=1;vy=-.12;}
 else {vx=Math.max(6,vx);vy=clamp(vy,-vx*(knee?1.35:.75),vx*.66);}
 const span=Math.max(.001,Math.hypot(vx,vy));
 const weight=age===0?1:.32;
 // Restrained route Sakuga extension (~35% tighter than legacy 0.78+0.69*ink, preventing 2.3x rubber legs on dutch-combo/inside-low/teep/wheel-kick!)
 const baseExt=(.44+.36*b.routeInk)*(elbow?.80:knee?.84:leg?.76:.88);
 const extension=b.impactStretch!=null?b.impactStretch*.72:baseExt;
 const distance=length*extension*weight;
 const dx=distance*vx/span;
 let dy=distance*vy/span;
 if(leg)dy=Math.min(dy,Math.max(0,MAT_Y-1-Math.max(...[-4,4,9].map(x=>p.soles[j](x,1.7)[1]))));
 const move=(v,w)=>[v[0]+dx*w,v[1]+dy*w],drawing={...p};
 const set=(key,pt)=>{drawing[key]=p[key].slice();drawing[key][j]=pt;};
 if(leg){
  set('knees',move(joint,knee?1:.46));set('ankles',move(end,1));set('feet',move(p.feet[j],1));
  drawing.soles=p.soles.slice();drawing.soles[j]=(x,y)=>move(p.soles[j](x,y),1);
 }else if(b.elbowArc){
  // The bone leads the smear and the folded glove stays on its cheekward side.
  const lift=(5-4*b.elbowArc.accent)*scale*weight;
  const fold=v=>[v[0]+dx*.49,v[1]+dy*.49-lift];
  set('elbows',move(joint,1));set('hands',fold(end));set('fists',fold(p.fists[j]));
 }else{
  const fist=move(p.fists[j],1);
  const angle=straight?Math.atan2(fist[1]-root[1],fist[0]-root[0]):p.fistAngles[j]*Math.PI/180;
  const gloveGain=b.impactStretch==null?(elbow?.12:.44):b.impactStretch*.42;
  const gloveLength=1+gloveGain*weight,tip=dist(p.hands[j],p.fists[j])*gloveLength;
  const wrist=[fist[0]-Math.cos(angle)*tip,fist[1]-Math.sin(angle)*tip];
  const middle=straight?mix(root,wrist,.49):move(joint,elbow?1:.37);
  set('elbows',middle);set('hands',wrist);set('fists',fist);set('fistAngles',angle*180/Math.PI);
  drawing.impactGlove={hand:j,length:gloveLength,width:1+(b.impactStretch==null?.22:gloveGain)*weight};
 }
 return drawing;
}
function routeRecoil(p,b,age){
 const weight=age===0?.74:age===1?1:Math.max(0,1-(age-1)/(b.hold+5))**1.5;
 const low=b.kind==='low'||b.kind==='calf',body=['knee','body','round','front','side'].includes(b.kind);
 const force=weight*(.58+.40*b.routeInk);
 const slash=b.elbowArc?.accent??0;
 const hip=[p.hip[0]+(low?2.5:body?8:3.3)*force,p.hip[1]+(low?4:body?2.2:1+3.2*slash)*force];
 const turn=(low?-3:body?-8:16)*force,theta=turn*Math.PI/180,cs=Math.cos(theta),sn=Math.sin(theta);
 const pivot=v=>{const x=v[0]-p.hip[0],y=v[1]-p.hip[1];return [hip[0]+x*cs-y*sn,hip[1]+x*sn+y*cs];};
 const drawing={...p,hip,head:pivot(p.head),chin:pivot(p.chin),lean:p.lean+turn*p.d,
  pelvis:p.pelvis+turn*p.d*.24,angle:p.angle+turn*p.d};
 for(const key of ['shoulders','elbows','hands','fists'])drawing[key]=p[key].map(pivot);
 drawing.fistAngles=p.fistAngles.map(a=>a+turn*p.d);
 drawing.belt=local(hip,p.d,drawing.pelvis);drawing.roots=p.roots.map(pt=>[pt[0]+hip[0]-p.hip[0],pt[1]+hip[1]-p.hip[1]]);
 drawing.knees=p.knees.map((pt,i)=>[pt[0]+(low&&!i?6:1.3)*force,pt[1]+(low&&!i?2.8:1)*force]);
 return drawing;
}
function matSupport(p){
 const soles=p.soles.map(fn=>[fn(-2,1),fn(4,2.3),fn(8,1)].reduce((deep,v)=>v[1]>deep[1]?v:deep));
 return soles[0][1]>soles[1][1]?soles[0]:soles[1];
}
// Separate contact shadows for each loaded joint, including a posted palm.
// Distance from the actual surface controls opacity through a bridge.
function matPads(ctx,p){
 const grain=([x,y],r,floor,span)=>{
  const w=clamp(1-(floor-y)/span,0,1)*p.matPad;
  if(w<=0)return;
  const center=Math.round(x);
  ctx.fillStyle='#25313b';ctx.globalAlpha=.26*w;
  ctx.fillRect(center-r-1,MAT_Y-1,2*r+2,3);
  ctx.globalAlpha=.44*w;
  ctx.fillRect(center-r,MAT_Y-1,2*r,2);
  ctx.globalAlpha=.29*w;
  ctx.fillRect(center-r+2,MAT_Y-2,2*r-4,1);
 };
 grain(p.hip,10,131,6);
 grain(p.head,7,128,6);
 for(const j of [1,0]){
  grain(p.shoulders[j],8,134,5);
  grain(p.elbows[j],5,135,3);
  grain(p.fists[j],4,136,3);
  grain(p.knees[j],6,135,4);
  grain(p.soles[j](4,2.3),5,140,4);
 }
 ctx.globalAlpha=1;
}
export function drawPoseShadows(ctx,poses,sketch=false){
 for(const p of poses){
  const contact=p.matContact||0;
  const center=p.hip[0]+(p.head[0]-p.hip[0])*.36*contact;
  const air=clamp((MAT_Y-matSupport(p)[1]-2)/21,0,1)*(1-contact);
  const width=(19*p.size.hip+Math.abs(p.hip[0]-p.head[0])*.35*contact)*(1-.33*air);
  const weight=sketch?0:p.matPad||0;
  ctx.globalAlpha=(1-.42*air)*(1-.58*weight);
  ctx.fillStyle=sketch?'#b1a38d':'#53615a';
  for(let y=-2;y<=2;y++){
   const w=Math.round(width*(1-.21*Math.abs(y)));
   ctx.fillRect(Math.round(center)-w,MAT_Y+y,w*2,1);
  }
  ctx.globalAlpha=1;
  if(weight>0)matPads(ctx,p);
  for(const foot of p.feet){
   const lift=Math.max(0,MAT_Y-3-foot[1]);
   if(lift>10)continue;
   ctx.globalAlpha=(1-lift/10)*.72;ctx.fillStyle=sketch?'#918572':'#384640';
   ctx.fillRect(Math.round(foot[0])-4,MAT_Y,9,1);
  }
  ctx.globalAlpha=1;
 }
}

function drawLanding(ctx,marks,f){
 for(const mark of marks){
  const dt=f-mark.f;if(dt<0||dt>7)continue;
  const x=Math.round(mark.x),power=mark.landing?1:.65;
  ctx.save();ctx.globalAlpha=(1-dt/9)*power;
  for(const sign of [-1,1])for(let i=0;i<3;i++){
   const age=dt-i;if(age<0)continue;
   const dx=Math.round((3+i*2+age*(1.7-i*.3))*power);
   const dy=Math.round((1+age*(.8-i*.14)-age*age*.075)*power);
   ctx.fillStyle=i?'#c1b792':'#88937f';ctx.fillRect(x+sign*dx,MAT_Y-1-dy,i?2:3,1);
  }
  ctx.restore();
 }
}
const tones={signature:'#38bdf8',common:'#f7c181',boxing:'#fa875a',wrestling:'#c8c59c',freestyle:'#a9cfe7',jiujitsu:'#8ed8be',kickboxing:'#baa3ee',muaythai:'#ff9861'};
const rapid=new Set(['dash','stepBack','backfist','spinKick','leapKick','jumpKnee','axe']);
function arenaAccent(ctx,skill,scene){
 const {beat,f,point}=scene,dt=f-beat.frame,finisher=beat===skill.beats.at(-1)&&skill.tier===4;
 const positional=['control','pass','roll','sweep','clinch','lift','sprawl','escape'].includes(beat.kind);
 if(skill.id==='knee-slide'&&beat.kind==='pass'&&dt>=0&&dt<2){
  ctx.save();
  ctx.globalAlpha=dt===0?.34:.14;
  ctx.fillStyle='#102428';
  ctx.fillRect(0,0,320,160);
  ctx.restore();
  return;
 }
 if(isMythicCustom(skill.id)){
  const [x,y]=point;
  ctx.save();
  if(skill.id==='phantom-cross'&&beat.kind==='straight'&&dt>=-1&&dt<7){
   const alpha=dt<0?.35:dt<=1?.74:[.74,.68,.40,.22,.12,.06,.02][dt];
   ctx.globalAlpha=alpha;ctx.fillStyle=dt<=1?'#09070e':'#1c0a12';ctx.fillRect(0,0,320,160);
   if(dt>=0&&dt<4){
    // Razor anime Issen flash-cleave across the arena right at delayed detonation!
    const f1=1-dt/4,ry=Math.round(y);
    ctx.globalAlpha=.94*f1;ctx.fillStyle=dt===0?'#ffffff':'#ff4d5a';
    ctx.beginPath();ctx.moveTo(x-92*f1,ry);ctx.lineTo(x,ry-(dt<2?2.4:1.2));ctx.lineTo(x+125*f1,ry);ctx.lineTo(x,ry+(dt<2?2.4:1.2));ctx.closePath();ctx.fill();
   }
  }else if(skill.id==='titan-powerbomb'&&beat.kind==='slam'&&dt>=0&&dt<9){
   const fade=1-dt/9;
   ctx.globalAlpha=dt===0?.52:.24*fade;ctx.fillStyle='#24130c';ctx.fillRect(0,0,320,160);
   if(dt===0){
    const g=ctx.createRadialGradient(x,138,4,x,138,105);
    g.addColorStop(0,'rgba(255,232,168,0.58)');g.addColorStop(.5,'rgba(235,112,48,0.22)');g.addColorStop(1,'rgba(36,19,12,0)');
    ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(0,0,320,160);
   }
  }else if(skill.id==='showtime-kick'&&beat.kind==='leapKick'&&dt>=0&&dt<6){
   ctx.globalAlpha=[.46,.26,.16,.10,.05,.02][dt];ctx.fillStyle='#0c1828';ctx.fillRect(0,0,320,160);
  }else if(skill.id==='ouroboros-chain'&&(f>=40&&f<=96)){
   const deep=f>=74&&f<=94?.48:f>=42&&f<=56?.30:.18;
   const pulseV=1+.12*Math.sin(f*.45);
   const vig=ctx.createRadialGradient(x,y,28,x,y,150);
   vig.addColorStop(0,'rgba(4,20,16,0)');vig.addColorStop(.62,`rgba(5,22,18,${(deep*.45*pulseV).toFixed(2)})`);
   vig.addColorStop(1,`rgba(3,14,12,${(deep*pulseV).toFixed(2)})`);
   ctx.fillStyle=vig;ctx.fillRect(0,0,320,160);
   if(f>=61&&f<=65){ctx.globalAlpha=.24*(1-(f-61)/5);ctx.fillStyle='#3ef2b2';ctx.fillRect(0,0,320,160);}
  }else if(skill.id==='eclipse-wheel'&&beat.kind==='spinKick'&&dt>=0&&dt<9){
   const fade=1-dt/9;
   ctx.globalAlpha=dt===0?.68:.32*fade;ctx.fillStyle='#0a071a';ctx.fillRect(0,0,320,160);
   if(dt<5){
    // True Black-Sun Solar Eclipse disk behind the impact (dark ink core + blazing silver-gold corona rim!)
    const ef=1-dt/5,r=14+dt*4.5;
    ctx.globalAlpha=.88*ef;
    const g=ctx.createRadialGradient(x,y,r*.75,x,y,r*2.4);
    g.addColorStop(0,'rgba(8,5,20,0.94)');g.addColorStop(.38,'rgba(255,248,220,0.92)');
    g.addColorStop(.62,'rgba(155,123,238,0.42)');g.addColorStop(1,'rgba(8,5,20,0)');
    ctx.fillStyle=g;ctx.fillRect(0,0,320,160);
   }
  }else if(skill.id==='asura-plum'&&((beat.kind==='knee'&&dt>=0&&dt<4)||(beat.kind==='elbow'&&dt>=0&&dt<7))){
   const k2=beat.kind==='knee'&&beat.frame>=45;
   ctx.globalAlpha=beat.kind==='knee'?(k2?[.58,.30,.14,.05]:[.44,.22,.10,.03])[dt]:(dt===0?.56:.24*(1-dt/7));
   ctx.fillStyle=k2&&dt===0?'#1e050a':'#260a0f';ctx.fillRect(0,0,320,160);
  }
  if(scene.impactFrame){
   // Crisp Sakuga Impact Frames — supports both standard 2-Frame blackout AND opt-in 4-Phase Yutaka Nakamura / Saitama Serious Punch modes!
   const im=scene.impactFrame,cx=im.cx??x,cy=im.cy??y,mode=im.mode;
   // Pure integer-snapped Bresenham pixel line helper (100% 16-bit native pixel art at 4x zoom — ZERO vector anti-aliasing!)
   const pixRay=(x0,y0,x1,y1,col,w=1)=>{
    ctx.fillStyle=col;
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
    for(let i=0;i<=steps;i++){
     const px=Math.round(x0+(x1-x0)*i/steps),py=Math.round(y0+(y1-y0)*i/steps);
     ctx.fillRect(px,py,w,w);
    }
   };
   const pixWedge=(x0,y0,x1,y1,halfW,col)=>{
    ctx.fillStyle=col;
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
    const dx=x1-x0,dy=y1-y0,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
    for(let i=0;i<=steps;i++){
     const t=i/steps,px=x0+dx*t,py=y0+dy*t,hw=Math.round(halfW*t);
     for(let s=-hw;s<=hw;s++){
      ctx.fillRect(Math.round(px+nx*s),Math.round(py+ny*s),1,1);
     }
    }
   };
   if(mode==='ink_void'){
    // Phase 0 (F37): Solid 100% jet-black void + crisp integer pixel-pure radial speed rays (ZERO AA blur at 4x!)
    ctx.globalAlpha=1;ctx.fillStyle=im.ink||'#040409';ctx.fillRect(0,0,320,160);
    const fg=ctx.createRadialGradient(cx,cy,4,cx,cy,66);
    if(im.accent==='#38bdf8'){
     fg.addColorStop(0,'rgba(240,250,255,0.62)');fg.addColorStop(.38,'rgba(56,189,248,0.30)');fg.addColorStop(.72,'rgba(12,74,110,0.14)');fg.addColorStop(1,'rgba(0,0,0,0)');
    }else{
     fg.addColorStop(0,'rgba(255,252,224,0.58)');fg.addColorStop(.38,'rgba(249,115,22,0.26)');fg.addColorStop(.72,'rgba(127,29,29,0.10)');fg.addColorStop(1,'rgba(0,0,0,0)');
    }
    ctx.fillStyle=fg;ctx.fillRect(0,0,320,160);
    for(let k=0;k<28;k++){
     const jitter=((k*37)%11-5)*.022;
     const a=(k/28)*Math.PI*2+(im.rot||0)+jitter;
     const r0=32+((k*17)%5)*8,r1=150+((k*29)%5)*18;
     const col=im.dual?(k%5===0?'#facc15':k%2===0?(im.accentL||'#38bdf8'):(im.accentR||'#f43f5e')):(k%5===0?'#facc15':k%3===0?(im.accent||'#f97316'):'#ffffff');
     pixRay(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1,col,k%4===0?2:1);
    }
   }else if(mode==='bw_invert'){
    // Phase 1 (STRICTLY 1F!): 100% opaque stark white manga paper (0% cage ghost!) + 1-bit pixel-pure calligraphic rays!
    ctx.globalAlpha=1;ctx.fillStyle='#f4f6fa';ctx.fillRect(0,0,320,160);
    const colL=im.accentL||'#0284c7',colR=im.accentR||'#e11d48';
    const colSingle=im.accent==='#38bdf8'?'#0284c7':(im.accent==='#10b981'||im.accent==='#059669')?'#059669':'#dc2626';
    for(let k=0;k<30;k++){
     const jitter=((k*43)%13-6)*.019;
     const a=(k/30)*Math.PI*2+(im.rot||0)+jitter;
     const r0=22+((k*19)%5)*7,r1=160+((k*31)%6)*18;
     const bx=cx+Math.cos(a)*r0,by=cy+Math.sin(a)*r0;
     const ex=cx+Math.cos(a)*r1,ey=cy+Math.sin(a)*r1;
     const col=im.dual?(k%6===0?colL:k%6===3?colR:'#05050a'):(k%7===0?colSingle:'#05050a');
     if(k%4===0)pixWedge(bx,by,ex,ey,2,col);
     else pixRay(bx,by,ex,ey,col,1);
    }
    // Blistering horizontal 1-bit pixel calligraphic impact spikes (dual opposing V-spikes on mutual clash, directional on finisher!)
    if(im.dual){
     for(const [dy0,dy1,hw] of [[-11,-42,2],[11,42,2],[-4,-20,1],[4,20,1],[0,0,2]]){
      pixWedge(cx+5,cy+dy0,324,cy+dy1,hw,'#05050a');
      pixWedge(cx-5,cy+dy0,-4,cy+dy1,hw,'#05050a');
     }
     // Vertical space-tear seam through exact clash center!
     pixWedge(cx,cy-4,cx,0,2,colL);
     pixWedge(cx,cy+4,cx,160,2,colR);
    }else if(im.dir===-1){
     for(const [dy0,dy1,hw] of [[-12,-44,2],[12,44,2],[-4,-22,1],[4,22,1],[0,0,2]]){
      pixWedge(cx-6,cy+dy0,-4,cy+dy1,hw,'#05050a');
     }
    }else{
     for(const [dy0,dy1,hw] of [[-12,-44,2],[12,44,2],[-4,-22,1],[4,22,1],[0,0,2]]){
      pixWedge(cx+6,cy+dy0,324,cy+dy1,hw,'#05050a');
     }
    }
   }else if(mode==='cyan_void'){
    // Phase 2 (Opt-in Electric Cyan Void): Solid deep navy void + pixel-pure horizontal cyan/gold atmosphere-splitting streaks!
    ctx.globalAlpha=1;ctx.fillStyle=im.ink||'#041224';ctx.fillRect(0,0,320,160);
    const bgG=ctx.createLinearGradient(cx,cy,320,cy);
    bgG.addColorStop(0,'rgba(240,253,255,0.88)');bgG.addColorStop(.28,'rgba(56,189,248,0.52)');bgG.addColorStop(.68,'rgba(2,132,199,0.28)');bgG.addColorStop(1,'rgba(8,47,73,0.06)');
    ctx.fillStyle=bgG;
    ctx.beginPath();ctx.moveTo(cx,cy-5);ctx.lineTo(324,cy-42);ctx.lineTo(324,cy+42);ctx.lineTo(cx,cy+5);ctx.closePath();ctx.fill();
    for(let k=0;k<22;k++){
     const spread=(k-10.5)*4.2;
     const col=k%4===0?'#ffffff':k%3===0?'#facc15':'#38bdf8';
     pixRay(cx+4,cy+spread*.16,324,cy+spread*1.04,col,k%4===0?2:1);
    }
   }else if(mode==='crimson_void'){
    // Phase 2 (F39): Solid deep crimson void + pixel-pure horizontal atmosphere-splitting streaks!
    ctx.globalAlpha=1;ctx.fillStyle=im.ink||'#150308';ctx.fillRect(0,0,320,160);
    const bgG=ctx.createLinearGradient(cx,cy,320,cy);
    bgG.addColorStop(0,'rgba(255,251,235,0.85)');bgG.addColorStop(.28,'rgba(250,204,21,0.48)');bgG.addColorStop(.68,'rgba(234,88,12,0.25)');bgG.addColorStop(1,'rgba(127,29,29,0.06)');
    ctx.fillStyle=bgG;
    ctx.beginPath();ctx.moveTo(cx,cy-5);ctx.lineTo(324,cy-42);ctx.lineTo(324,cy+42);ctx.lineTo(cx,cy+5);ctx.closePath();ctx.fill();
    for(let k=0;k<22;k++){
     const spread=(k-10.5)*4.2;
     const col=k%3===0?'#fffbeb':k%2?'#facc15':'#ef4444';
     pixRay(cx+4,cy+spread*.16,324,cy+spread*1.04,col,k%4===0?2:1);
    }
   }else if(mode==='snap_back'){
    // Phase 3 (F40): Full-Color Reality Snap-Back + Dramatic Focus Vignette!
    const vig=ctx.createRadialGradient(cx,cy,34,cx,cy,170);
    vig.addColorStop(0,'rgba(255,250,230,0.08)');vig.addColorStop(.58,'rgba(12,6,14,0.24)');vig.addColorStop(1,'rgba(4,3,8,0.68)');
    ctx.globalAlpha=1;ctx.fillStyle=vig;ctx.fillRect(0,0,320,160);
    ctx.globalAlpha=.68;ctx.strokeStyle=im.rim||'#ffffff';ctx.lineWidth=1;
    for(const [a0,a1] of [[-2.45,-1.55],[-.45,.35],[1.15,2.05]]){
     ctx.beginPath();
     for(let i=0;i<=6;i++){
      const ang=a0+(a1-a0)*i/6,px=cx+Math.cos(ang)*46,py=cy+Math.sin(ang)*32;
      if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
     }
     ctx.stroke();
    }
   }else if(im.phase===0){
    ctx.globalAlpha=.84;ctx.fillStyle=im.ink||'#070710';ctx.fillRect(0,0,320,160);
    const fg=ctx.createRadialGradient(cx,cy,6,cx,cy,54);
    fg.addColorStop(0,im.glow||'rgba(255,255,255,0.26)');fg.addColorStop(.55,im.glow2||'rgba(120,210,255,0.10)');fg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.globalAlpha=1;ctx.fillStyle=fg;ctx.fillRect(0,0,320,160);
    // Irregular staggered thin 1px speed-streaks (organic hand-drawn anime timing, never uniform ruler triangles!)
    ctx.globalAlpha=.86;
    for(let k=0;k<18;k++){
     const jitter=((k*37)%11-5)*.024;
     const a=(k/18)*Math.PI*2+(im.rot||0)+jitter;
     const r0=46+((k*17)%5)*9,r1=135+((k*29)%5)*14;
     ctx.strokeStyle=k%4===0?(im.accent||'#ffffff'):(im.rim||'#ffffff');
     ctx.lineWidth=k%5===0?1.4:.85;
     ctx.beginPath();
     ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);
     ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);
     ctx.stroke();
    }
   }else{
    // Frame 2: crisp accent flash + dark vignette + 3 thin broken outer wind-arcs (NO closed sterile ellipse!)
    ctx.globalAlpha=.24;ctx.fillStyle=im.accent||'#62d9ff';ctx.fillRect(0,0,320,160);
    const vig=ctx.createRadialGradient(cx,cy,32,cx,cy,165);
    vig.addColorStop(0,'rgba(255,255,255,0.10)');vig.addColorStop(.62,'rgba(8,8,18,0.22)');vig.addColorStop(1,'rgba(4,4,10,0.62)');
    ctx.globalAlpha=1;ctx.fillStyle=vig;ctx.fillRect(0,0,320,160);
    ctx.globalAlpha=.62;ctx.strokeStyle=im.rim||'#ffffff';ctx.lineWidth=1;
    for(const [a0,a1] of [[-2.4,-1.5],[-.5,.3],[1.1,2.0]]){
     ctx.beginPath();
     for(let i=0;i<=6;i++){
      const ang=a0+(a1-a0)*i/6,px=cx+Math.cos(ang)*44,py=cy+Math.sin(ang)*30;
      if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
     }
     ctx.stroke();
    }
   }
  }
  ctx.restore();
  return;
 }
 if(beat.kind==='suplex'&&dt>=-2&&dt<=12){
  const hitIdx=skill.beats.indexOf(beat),myth=skill.tier===6,finalHit=hitIdx===skill.beats.length-1;
  const [x,y]=point;
  ctx.save();
  if(dt<0){
   if(myth&&finalHit){
    const pre=(dt+3)/3;
    ctx.globalAlpha=.14*pre;ctx.fillStyle='#120a24';ctx.fillRect(0,0,320,160);
   }
   ctx.restore();return;
  }
  const fade=1-clamp(dt/(finalHit?11:7),0,1);
  // Escalating cosmic contrast pop: Hit 1 indigo -> Hit 2 deep violet -> Hit 3 SUPERNOVA cosmos + white-gold core flash!
  if(dt===0){
   ctx.globalAlpha=finalHit?.58:hitIdx===1?.44:.32;
   ctx.fillStyle=finalHit?'#0e071c':'#1a122e';
   ctx.fillRect(0,0,320,160);
   if(finalHit){
    const rad=ctx.createRadialGradient(x,y,2,x,y,95);
    rad.addColorStop(0,'rgba(255,248,214,0.68)');
    rad.addColorStop(.38,'rgba(122,226,245,0.28)');
    rad.addColorStop(1,'rgba(14,7,28,0)');
    ctx.globalAlpha=1;ctx.fillStyle=rad;ctx.fillRect(0,0,320,160);
   }
  }else{
   ctx.globalAlpha=fade*(finalHit?.36:hitIdx===1?.24:.14);
   ctx.fillStyle=finalHit?'#180d30':'#1f1733';
   ctx.fillRect(0,0,320,160);
  }
  // Radial supernova speed rays focusing straight onto the crater point!
  if(dt<(finalHit?6:4)){
   const rays=finalHit?32:hitIdx===1?22:14;
   const rFade=1-dt/(finalHit?6:4);
   ctx.globalAlpha=rFade*(finalHit?.85:.62);
   for(let i=0;i<rays;i++){
    const ang=(i/rays)*Math.PI*2+(hitIdx*.21)+(dt*.03);
    const r0=26+(i%3)*10+dt*8,r1=r0+22+(i%4)*14+(finalHit?18:0);
    const col=i%3===0?'#fff4cf':i%3===1?'#7ae2f5':'#b58cf5';
    ctx.fillStyle=col;
    ctx.beginPath();
    const nx=-Math.sin(ang)*(finalHit?1.8:1.2)*rFade,ny=Math.cos(ang)*(finalHit?1.8:1.2)*rFade;
    ctx.moveTo(x+Math.cos(ang)*r0,y+Math.sin(ang)*r0);
    ctx.lineTo(x+Math.cos(ang)*r1+nx,y+Math.sin(ang)*r1+ny);
    ctx.lineTo(x+Math.cos(ang)*r1-nx,y+Math.sin(ang)*r1-ny);
    ctx.closePath();ctx.fill();
   }
  }
  ctx.restore();
  return;
 }
 if(beat.power<3||dt< -4||dt>beat.hold+10)return;
 const fade=dt<0?(dt+4)/4:1-clamp((dt-2)/(beat.hold+8),0,1);
 ctx.save();ctx.globalAlpha=fade*(positional?.14:finisher?.48:.18);ctx.fillStyle=finisher?'#201628':'#232029';ctx.fillRect(0,0,320,160);
 const kneeFlash=skill.id==='knee-strike'&&dt>=0&&dt<2;
 if(kneeFlash){
  ctx.globalAlpha=dt===0?.52:.16;ctx.fillStyle='#241b32';ctx.fillRect(0,0,320,160);
 }
 if((finisher||kneeFlash)&&dt>=0&&!positional){
  const [x,y]=(skill.id==='rope-break'||skill.id==='midnight-bell')&&scene.contactMark?scene.contactMark:point;
  ctx.globalAlpha=kneeFlash?(dt===0?.82:.24):fade*.68;ctx.fillStyle=tones[skill.base];
  for(let i=0;i<24;i++){
   const dx=(i%2?321:-1)-x,dy=((i>>1)*16-16)-y;
   const q=.42+((i*7)%11)*.023+.16*(1-fade);
   const len=.08+(i%5)*.025;
   const ax=Math.round(x+dx*q),ay=Math.round(y+dy*q);
   const bx=Math.round(x+dx*(q+len)),by=Math.round(y+dy*(q+len));
   ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by-1);ctx.lineTo(bx+Math.sign(dx)*3,by+1);ctx.fill();
  }
 }
 ctx.restore();
}
export function createSkillPlayer(data,wardrobe,bg,drawActor){
 const stage=document.createElement('canvas');stage.width=640;stage.height=320;
 const ctx=stage.getContext('2d');
 const ghost=stage.cloneNode(),ink=ghost.getContext('2d'),lenses=new Map();
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const apron=document.createElement('canvas');apron.width=1280;apron.height=320;
 const apronCtx=apron.getContext('2d');apronCtx.imageSmoothingEnabled=false;
 // The camera can see past a cage post. Continue the yard outside the playable mat.
 const bw=bg.naturalWidth||bg.width||320,bh=bg.naturalHeight||bg.height||160;
 for(const offset of [320,960]){
  apronCtx.save();apronCtx.translate(offset,0);apronCtx.scale(-1,1);
  apronCtx.drawImage(bg,offset===320?0:bw/2,0,bw/2,bh,offset===320?0:-320,0,320,320);apronCtx.restore();
 }
 function authoredFrame(skill,rawFrame,rawLooks=wardrobe.choices,lead=0,ring,carryEntry=true){
  if(rawFrame<0&&skill.entryFrames){
   const f=Math.max(-skill.entryFrames,Math.floor(rawFrame));
   const first=authoredFrame(skill,0,rawLooks,lead,ring,false);
   // The revised main track depends on F37. Keep its old staging reference
   // fixed so editing main F0 cannot feed back into the entry anchor.
   const targetEdit=skill.id==='armbar'?(ring?.response==='guard'?null:armbarCel(0)):drawingEdit(skill,0,ring);
   const target=applyPoseFrame(first,['triangle-choke','rear-naked-choke'].includes(skill.id)?drawingEdit(skill,0):targetEdit);
   const entry=matEntryScene(data,first.looks,skill,f,target,ring);
   return {...entry,looks:first.looks,lead,f,beat:first.beat};
  }
  const f=clamp(Math.floor(rawFrame),0,skill.count-1),beat=currentBeat(skill,f);
  const looks=[rawLooks[lead],rawLooks[1-lead]],performer=skill.role==='defender'?1:0;
  if(skill.base!=='common'&&skill.base!=='signature')looks[performer]={...looks[performer],base:BASE_IDS.indexOf(skill.base)};
  const sample=skill.motion==='grapple'?sampleGrapple:sampleStrike;
  const spiral=skill.id==='spiral-pass';
  const hip=skill.id==='hip-escape';
  const time=spiral?spiralExposure(f):hip?hipExposure(f):f;
  const partner=sampleHM(data,looks,skill,f,ring?.response??'yield',MYTHIC_RIG,
   (id,t,swap)=>frame(SKILLS[id],t,swap?[looks[1],looks[0]]:looks,0,{response:ring?.response??'yield'}))??sampleCheetah(data,looks,skill,f,ring?.response??'yield',MYTHIC_RIG)??sampleJones(data,looks,skill,f,beat,ring?.response??'yield',MYTHIC_RIG,
   (id,t,swap)=>frame(SKILLS[id],t,swap?[looks[1],looks[0]]:looks,0,{response:ring?.response??'yield'}));
  let scene=partner??(isMythicCustom(skill.id)?sampleMythic(data,looks,skill,time,beat,ring):sample(data,looks,skill,time,beat,ring));
  // The artist's release is timed from the clean contact drawing. Keep that
  // arm rhythm on a miss or block; the response solver supplies the actual endpoint.
  if(skill.id==='dempsey-roll'&&scene.response!=='yield'){
   const clean=sample(data,looks,skill,time,beat,{...ring,missedFrames:[],response:'yield'});
   scene={...scene,poses:[clean.poses[0],scene.poses[1]]};
  }
  if(skill.id==='dempsey-roll'&&beat!==skill.beats[0]&&Math.abs(f-beat.frame)<=1){
   const load=beat.frame-2;
   const base=sample(data,looks,skill,load,beat,{...ring,response:'yield',missedFrames:[]});
   const chamber=applyPoseFrame(base,publishedCel(skill.id,load)).poses[0];
   const rest=rollChamber(chamber,publishedCel(skill.id,f),beat.hand),arm=scene.poses[0];
   scene={...scene,rollArm:arm,rollChamber:rest,poses:[compactRollArm(arm,beat.hand,rest),scene.poses[1]]};
  }
  if(hip&&f>24&&f<56){
   const rival=sample(data,looks,skill,hipExposure(f,true),beat,ring);
   const plantX=214;
   scene=hipBreak(scene,rival,f,plantX);
  }
  if(spiral){
   scene=spiralPass(scene,f);
   // In the exported range the front shoe moved 21 px on the very last exposure.
   // Carry that base displacement towards F127 without changing the editable key.
   if(f>101&&f<127){
    const a=publishedCel(skill.id,126),b=publishedCel(skill.id,127),shoe='1/feet/0';
    const t=(f-101)/25,w=t*t*(3-2*t);
    scene=applyPoseFrame(scene,{joints:{[shoe]:b.joints[shoe].map((n,i)=>(n-a.joints[shoe][i])*w)},
     angles:{[shoe]:(b.angles[shoe]-a.angles[shoe])*w}});
   }
  }
  const depth=scene.wrestlingDepth;
  let layers=backDepthFor(skill.id,f)??matSkillLayers[skill.id]??({frontHold:frontHoldDepth,backRide:backRideDepth,tie:tieDepth,mat:matDepth})[depth];
  if(layers&&scene.order?.[1]===1&&depth!=='backRide')layers=layers.map(([who,mask])=>[1-who,mask]);
  if(carryEntry&&skill.id==='arm-triangle'&&f<9){
   const end=savedEdit(entryTrackId(skill.id),skill.entryFrames-1,skill.entryFrames);
   const joints={};
   for(const [name,v] of Object.entries(end?.joints??{}))if(/^[01]\/(hands|elbows)\/[01]$/.test(name)){
    const t=f/9,weight=1-t*t*(3-2*t);
    joints[name]=v.map(n=>n*weight);
   }
   if(Object.keys(joints).length)scene=applyPoseFrame(scene,{joints});
  }
  return {...scene,layers:scene.layers??layers,looks,lead,f,beat,triangleDepth:skill.id==='triangle-choke'};
 }
 // Old main-track keys are expressed relative to the published F72 drawing.
 // Undo that coordinate transform before the editor (or a saved key) adds it.
 function mainEditBase(scene,f){
  const edit=armbarCel(f),undo={joints:{},angles:{}};
  for(const [key,degrees] of Object.entries(edit.angles))undo.angles[key]=-degrees;
  for(const [key,[x,y]] of Object.entries(edit.joints)){
   const [who,part]=key.split('/');
   let angle=0;
   if(!['move','hip','knees','feet'].includes(part)){
    angle=-(edit.angles[who+'/hip']??0);
    if(part==='roots')angle-=edit.angles[who+'/pelvis']??0;
   }
   const a=angle*Math.PI/180;
   undo.joints[key]=[-x*Math.cos(a)+y*Math.sin(a),-x*Math.sin(a)-y*Math.cos(a)];
  }
  return applyPoseFrame(scene,undo);
 }
 function authoredKeyPose(skill,f,looks,lead){
  return specialDrawing(skill,applyPoseFrame(authoredFrame(skill,f,looks,lead),drawingEdit(skill,f)));
 }
 function baseFrame(skill,f,looks=wardrobe.choices,lead=0,ring){
  if(ring?.duckArrival&&f>=0&&f<15){
   const duck=SKILLS.ducking,source=frame(duck,duck.count-1,looks,lead);
   const draw=skill.id==='dempsey-roll'?baseFrame:frame;
   const goal=draw(skill,f,looks,lead,{...ring,duckArrival:false}),t=f/15,w=t*t*(3-2*t);
   const start=skill.id==='dempsey-roll'?fenceShift(source.poses,ring.rollStart??0):0;
   return {...goal,poses:source.poses.map((p,i)=>descend(movePose(p,start),goal.poses[i],w))};
  }
  if(sideMove(skill.id)&&f>=0){
   const at=skill.beats[0].frame,denied=ring?.response==='guard'&&f>=at;
   const mode=denied?'block':ring?.sideEnd;
   if(mode){
    const start=denied?at:skill.id==='knee-slide'?sideTiming.kneeCheck:skill.hit;
    const age=denied?f-at:ring.sideAge,anchor=frame(skill,start,looks,lead);
    if(mode==='tap')return armTriangleTap(anchor,f,age);
    if(mode==='link'){
     const next=SKILLS[ring.sideNext],nf=Math.max(0,age-sideTiming.bridge);
     const target=frame(next,nf,looks,lead);
     const goal=skill.id==='knee-slide'?facingGoal(target,next.id):target;
     const link=skill.id==='arm-triangle'&&next.id==='armbar'?armbarFromSide:sideBridge;
     return {...link(anchor,goal,age,0,descend),f};
    }
    const ready=frame(SKILLS['guard-pull'],0,looks,lead);
    return {...sideStand(anchor,ready,age,descend,denied,skill.id==='arm-triangle'?armTriangleBreak:undefined),f,beat:anchor.beat,response:denied?'guard':'yield'};
   }
   if(skill.id==='arm-triangle'&&ring?.sideHold>=0)
    return {...armTriangleHold(frame(skill,skill.hit,looks,lead),ring.sideHold),f};
  }
  if(skill.id==='hip-escape'&&ring?.hipDemo){
   const shot=hipDemoShot(ring.hipDemo,f);
   return {...frame(SKILLS[shot.id],shot.f,looks,lead,shot.ring),f};
  }
  if(skill.id==='hip-escape'&&ring?.hipExit==='stand'&&f>hipEscape.branch){
   const open=frame(skill,hipEscape.branch,looks,lead),guard=SKILLS['guard-pull'];
   return {...standUp(open,frame(guard,0,looks,lead),f-hipEscape.branch,descend),f};
  }
  if(skill.id==='guard-pull'&&ring?.hipGuard){
   const hip=SKILLS['hip-escape'],open=frame(hip,hipEscape.branch,looks,lead);
   const closed=frame(skill,skill.count-1,looks,lead);
   return recoverGuard(open,closed,f,ring.response==='guard',descend);
  }
  if(skill.id==='guard-pull'&&ring?.guardNext&&f>=skill.count){
   const last=skill.count-1,next=ring.guardNext;
   const age=Math.floor(f)-last,span=guardRoutes[next].frames;
   if(next!=='stand'&&age>=span){
    const nf=age-span,scene=frame(SKILLS[next],nf,looks,lead,arrivalRing(ring,nf));
    return {...facingGoal(scene,next),f};
   }
   const start=frame(skill,last,looks,lead);
   const target=next==='stand'?frame(skill,0,looks,lead):frame(SKILLS[next],0,looks,lead,arrivalRing(ring,0));
   return guardBridge(start,target,next,age,descend);
  }
  if(ring?.response==='guard'&&skill.id==='hip-escape'&&f>=skill.beats[0].frame){
   const at=skill.beats[0].frame,from=frame(skill,at,looks,lead),guard=SKILLS['guard-pull'];
   const goal=ring.guardArrival?frame(guard,guard.count-1,looks,lead):frame(skill,0,looks,lead);
   const t=clamp((f-at-2)/20,0,1),weight=t*t*(3-2*t);
   return {...from,f,poses:from.poses.map((p,i)=>descend(p,goal.poses[i],weight)),layers:t<.52?from.layers:goal.layers};
  }
  if(skill.id==='back-take'&&ring?.guardArrival&&(f<45||ring.backDenied)){
   const edited=at=>frame(skill,at,looks,lead);
   return {...lowBackTake(edited(39),edited(45),frame(SKILLS['guard-pull'],SKILLS['guard-pull'].count-1,looks,lead),f,ring.backDenied,descend),beat:currentBeat(skill,f)};
  }
  if(skill.id==='back-take'&&ring?.backDenied&&f>=25){
   const t=clamp((f-28)/24,0,1),at=Math.round(25*(1-t*t*(3-2*t)));
   return {...authoredKeyPose(skill,at,looks,lead),f,response:'guard'};
  }
  if(ring?.backRide){
   const edited=(id,at)=>authoredKeyPose(SKILLS[id],at,looks,lead);
   const anchor=edited('back-take',backRide.anchor);
   const scene=backRideScene(anchor,ring.backRide,()=>edited('rear-naked-choke',SKILLS['rear-naked-choke'].hit),descend);
   return {...scene,f:backRide.anchor+ring.backRide.age};
  }
  if(skill.id==='spiral-pass'&&f>127&&ring?.mountOutcome){
   const anchor=authoredKeyPose(skill,127,looks,lead);
   return spiralAfter(anchor,Math.floor(f),ring.mountOutcome,descend);
  }
  if(skill.id==='spiral-pass'&&ring?.spiralBlocked&&f>=20){
   const t=clamp((f-23)/19,0,1),rollback=Math.round(20*(1-t*t*(3-2*t)));
   return {...authoredKeyPose(skill,rollback,looks,lead),f,response:'guard'};
  }
  if(skill.id==='rear-naked-choke'&&f>=0&&(ring?.rearAge>=0||ring?.response==='guard')){
   const blocked=ring.response==='guard',at=blocked?0:skill.hit;
   const anchor=authoredKeyPose(skill,at,looks,lead);
   const pose=blocked?rearEntry(anchor,59,ring.rearGround,true,descend):
    ring.rearRelease>=0?rearExit(anchor,ring.rearRelease,ring.rearOutcome,descend):rearHold(anchor,ring.rearAge);
   return {...pose,f};
  }
  if(skill.id==='triangle-choke'&&f>=0&&(ring?.triangleRelease>=0||ring?.response==='guard')){
   const block=ring.response==='guard',at=block?0:skill.hit;
   const anchor=authoredKeyPose(skill,at,looks,lead);
   if(block)return {...triangleEntry(anchor,59,ring.triangleGround,true,descend),f};
   const next=ring.triangleOutcome==='followup'?SKILLS[ring.triangleNext??'spiral-pass']:null;
   const nextFrame=Math.max(0,Math.min((next?.count??1)-1,ring.triangleRelease-26));
   const goal=next&&authoredKeyPose(next,nextFrame,looks,lead);
   return {...triangleExit(anchor,ring.triangleRelease,ring.triangleOutcome,goal,descend,applyPoseFrame),f};
  }
  if(skill.id==='triangle-choke'&&f>=0&&ring?.triangleAge>=0)f=chokeHoldFrame(skill.beats.at(-1),ring.triangleAge);
  if(skill.id!=='armbar')return authoredFrame(skill,f,looks,lead,ring);
  f=clamp(Math.floor(f),-skill.entryFrames,skill.count-1);
  const anchorF=ARM_ANCHOR-skill.entryFrames;
  if(ring?.response==='guard'){
   if(f<-48&&!ring.armbarGround)return authoredFrame(skill,f,looks,lead);
   if(!ring.armbarGround&&f>=-48&&f<=-44){
    const contact=authoredKeyPose(skill,-48,looks,lead);
    const goal=authoredFrame(skill,-44,looks,lead,ring);
    const t=(f+48)/4, weight=t*t*(3-2*t);
    const poses=contact.poses.map((p,i)=>descend(p,goal.poses[i],weight));
    return {...goal,f,poses,layers:t<.5?contact.layers:goal.layers};
   }
   return authoredFrame(skill,f,looks,lead,ring);
  }
  if(f<=anchorF&&!(ring?.armbarRelease>=0))return authoredFrame(skill,f,looks,lead,ring);
  const rawAnchor=authoredFrame(skill,anchorF,looks,lead);
  const authoredAnchor=applyPoseFrame(rawAnchor,drawingEdit(skill,anchorF));
  const anchor=ring?.armbarRelease>=0?specialDrawing(skill,authoredAnchor):authoredAnchor;
  const age=ring?.armbarAge??f-anchorF;
  const release=ring?.armbarRelease;
  let scene=armbarStrainScene(anchor,release>=0?Math.max(0,age-release):age);
  if(release>=0){
   scene=armbarExitScene(scene,anchor.looks,release,ring.armbarOutcome??'escape');
   if(ring.armbarOutcome==='followup'&&release>6){
    const next=SKILLS[ring.armbarFollowup??'knee-slide'];
    if(next&&next.id!=='armbar'){
     const nf=Math.min(next.count-1,Math.max(0,release-22));
     const goal=authoredKeyPose(next,nf,looks,lead);
     const flip=ring.armbarFlipNext??(Math.sign(goal.poses[0].hip[0]-goal.poses[1].hip[0])!==Math.sign(scene.poses[0].hip[0]-scene.poses[1].hip[0]));
     const first=nf?authoredKeyPose(next,0,looks,lead):goal;
     const startX=(first.poses[0].hip[0]+first.poses[1].hip[0])/2;
     const mark=(anchor.poses[0].hip[0]+anchor.poses[1].hip[0])/2;
     const offset=mark-(flip?320-startX:startX);
     const poses=goal.poses.map(p=>movePose(flip?mirrorRole(p,160):p,offset));
     let t=Math.min(1,(release-6)/16);t=t*t*(3-2*t);
     scene={...scene,poses:scene.poses.map((p,i)=>descend(p,poses[i],t)),layers:t<.55?scene.layers:goal.layers};
    }
   }
  }
  else if(f>=0)scene=mainEditBase(scene,f);
  return {...scene,f,beat:currentBeat(skill,Math.max(0,f))};
 }
 function arrivalRing(ring,age){
  return {response:'yield',armbarGround:true,triangleGround:true,rearGround:true,spiralGround:true,
   hipExit:ring.guardNext==='hip-escape'?'stand':undefined,armbarAge:age,...ring.guardEntryRing,guardArrival:true};
 }
 function usesMotionKeys(skill,f,ring){
  if(ring?.duckArrival&&f>=0&&f<15)return false;
  if(sideMove(skill.id)&&f>=0&&(ring?.sideEnd||ring?.sideHold>=0||ring?.response==='guard'&&f>=skill.beats[0].frame))return false;
  if(skill.id==='hip-escape'&&(ring?.hipDemo||ring?.hipExit==='stand'&&f>hipEscape.branch)||skill.id==='guard-pull'&&ring?.hipGuard)return false;
  if(skill.id==='guard-pull'&&ring?.guardNext&&f>=skill.count)return false;
  if(skill.id==='back-take'&&ring?.guardArrival&&(f<45||ring.backDenied))return false;
  if(skill.id==='back-take'&&ring?.backDenied&&f>=25)return false;
  if(ring?.response==='guard'&&skill.id==='hip-escape'&&f>=skill.beats[0].frame)return false;
  if(ring?.backRide)return false;
  if(skill.id==='spiral-pass'&&(f>127&&ring?.mountOutcome||f>=20&&ring?.spiralBlocked))return false;
  if(skill.id==='rear-naked-choke'&&f>=0&&(ring?.rearAge>=0||ring?.response==='guard'))return false;
  if(skill.id==='triangle-choke'&&f>=0&&(ring?.triangleRelease>=0||ring?.response==='guard'))return false;
  if(skill.id==='armbar'&&(ring?.armbarRelease>=0||ring?.response==='guard'&&(f>=-48||ring.armbarGround)))return false;
  return true;
 }
 function drawingEdit(skill,f,ring){
  if(!usesMotionKeys(skill,f,ring))return null;
  return f<0?savedEdit(entryTrackId(skill.id),skill.entryFrames+f,skill.entryFrames):savedEdit(skill.id,f,skill.count);
 }
 function finishDrawing(skill,raw,edit,ring){
  let scene=applyPoseFrame(raw,edit);
  if(raw.fenceFooting)scene={...scene,poses:[scene.poses[0],plantRollDefender(scene.poses[1],raw.fenceFooting)]};
  if(skill.id==='dempsey-roll'&&raw.response!=='yield'){
   const age=raw.f-raw.beat.frame;
   if(age===-1||age===0){
    const j=raw.beat.hand,p=scene.poses[0],weight=age===0?1:.55;
    const target=raw.response==='guard'&&age===0?scene.poses[1].fists[0]:raw.point;
    const dx=(target[0]-p.fists[j][0])*weight,dy=(target[1]-p.fists[j][1])*weight;
    const adjusted={...p};
    for(const key of ['hands','elbows','fists']){
     const k=key==='elbows'?.52:1;
     adjusted[key]=p[key].map((v,i)=>i===j?[v[0]+dx*k,v[1]+dy*k]:v);
    }
    scene={...scene,poses:[adjusted,scene.poses[1]],point:adjusted.fists[j]};
   }
  }
  if(skill.id==='triangle-choke'&&raw.f>=0&&ring?.triangleAge>=0&&!(ring.triangleRelease>=0)&&ring.response!=='guard'){
   scene=triangleHold(scene,ring.triangleAge,applyPoseFrame);
  }
  const dx=(ring?.armbarLinkOffset??0)+(ring?.guardArrival?guardArrivalOffset(skill.id):0);
  if(!dx)return scene;
  const move=([x,y])=>[x+dx,y];
  return {...scene,poses:scene.poses.map(p=>{
   const shifted=movePose(p,dx);
   if(p.floorContacts)shifted.floorContacts=p.floorContacts.map(([x,w])=>[x+dx,w]);
   return shifted;
  }),point:move(scene.point),trail:scene.trail.map(move)};
 }
 function specialDrawing(skill,scene,ring){
  if(!usesMotionKeys(skill,scene.f,ring))return scene;
  const entry=scene.f<0;
  const count=entry?skill.entryFrames:skill.count,at=entry?count+scene.f:scene.f;
  if(at<0||at>=count)return scene;
  return applySpecialMotion(scene,entry?entryTrackId(skill.id):skill.id,at,count,skill.role==='defender'?1:0);
 }
 function frame(skill,f,looks,lead,ring){
  const del=resolveStudioDelegate(skill,f,looks,lead,ring);
  if(del)return del.scene;
  const raw=baseFrame(skill,f,looks,lead,ring);
  return specialDrawing(skill,finishDrawing(skill,raw,drawingEdit(skill,raw.f,ring),ring),ring);
 }
 // Canonical Make-Weight studio-key delegation for signature grapple/karate masters.
 // Preserves 100% of artist-authored drawingEdit keys, armbarCel, armbarStrainScene, 4-layer 3D sandwiches,
 // real turnBackspin trails, and lensFor close-up zooms while overlaying fighter-specific Grit/Roar & 4-tier juice!
 function liftStepFoot(p,j,dy){
  if(!p||dy<=0.01)return p;
  const nk=p.knees.slice(),na=p.ankles.slice(),nf=p.feet.slice(),ns=p.soles.slice();
  nk[j]=[nk[j][0],nk[j][1]-dy*.48];
  na[j]=[na[j][0],na[j][1]-dy];
  nf[j]=[nf[j][0],nf[j][1]-dy];
  const baseSole=ns[j];
  ns[j]=(u,v)=>{const pt=baseSole(u,v);return [pt[0],pt[1]-dy];};
  return {...p,knees:nk,ankles:na,feet:nf,soles:ns};
 }
 function clampArmMax(p,ref,j,maxR=1.95){
  if(!p||!ref)return p;
  const uMax=Math.max(4,dist(ref.shoulders[j],ref.elbows[j]))*maxR;
  const fMax=Math.max(4,dist(ref.elbows[j],ref.hands[j]))*maxR;
  const sh=p.shoulders[j],el0=p.elbows[j],ha0=p.hands[j],fi0=p.fists[j];
  let el=el0,ha=ha0,changed=false;
  const uLen=dist(sh,el);
  if(uLen>uMax){const k=uMax/uLen;el=[sh[0]+(el[0]-sh[0])*k,sh[1]+(el[1]-sh[1])*k];changed=true;}
  const fLen=dist(el,ha);
  if(fLen>fMax){const k=fMax/fLen;ha=[el[0]+(ha[0]-el[0])*k,el[1]+(ha[1]-el[1])*k];changed=true;}
  if(!changed)return p;
  const ne=p.elbows.slice(),nh=p.hands.slice(),nf=p.fists.slice();
  ne[j]=el;nh[j]=ha;nf[j]=[fi0[0]+(ha[0]-ha0[0]),fi0[1]+(ha[1]-ha0[1])];
  return {...p,elbows:ne,hands:nh,fists:nf};
 }
 function clampLegMax(p,ref,j,maxR=2.12){
  if(!p||!ref)return p;
  const tMax=Math.max(4,dist(ref.roots[j],ref.knees[j]))*maxR;
  const sMax=Math.max(4,dist(ref.knees[j],ref.ankles[j]))*maxR;
  const rt=p.roots[j],kn0=p.knees[j],an0=p.ankles[j],ft0=p.feet[j];
  let kn=kn0,an=an0,changed=false;
  const tLen=dist(rt,kn);
  if(tLen>tMax){const k=tMax/tLen;kn=[rt[0]+(kn[0]-rt[0])*k,rt[1]+(kn[1]-rt[1])*k];changed=true;}
  const sLen=dist(kn,an);
  if(sLen>sMax){const k=sMax/sLen;an=[kn[0]+(an[0]-kn[0])*k,kn[1]+(an[1]-kn[1])*k];changed=true;}
  if(!changed)return p;
  const dx=an[0]-an0[0],dy=an[1]-an0[1];
  const nk=p.knees.slice(),na=p.ankles.slice(),nf=p.feet.slice(),ns=p.soles.slice();
  nk[j]=kn;na[j]=an;nf[j]=[ft0[0]+dx,ft0[1]+dy];
  const baseSole=ns[j];ns[j]=(u,v)=>{const pt=baseSole(u,v);return [pt[0]+dx,pt[1]+dy];};
  return {...p,knees:nk,ankles:na,feet:nf,soles:ns};
 }
 function fixSpinElbow(p,j){
  if(!p)return p;
  const d=p.d||1,sh=p.shoulders[j],el=p.elbows[j],ha=p.hands[j];
  const ux=el[0]-sh[0],uy=el[1]-sh[1],fx=ha[0]-el[0],fy=ha[1]-el[1];
  const ul=Math.hypot(ux,uy),fl=Math.hypot(fx,fy);
  if(ul<2||fl<2)return p;
  const sinB=((ux*fy-uy*fx)/(ul*fl))*d;
  if(sinB<=0.04)return p;
  const vx=ha[0]-sh[0],vy=ha[1]-sh[1],v2=vx*vx+vy*vy;
  if(v2<1)return p;
  // Reflect elbow across shoulder->hand chord onto the natural downward anatomical bend side
  const proj=(ux*vx+uy*vy)/v2,px=sh[0]+vx*proj,py=sh[1]+vy*proj;
  const ne=p.elbows.slice();
  ne[j]=[2*px-el[0],2*py-el[1]];
  return {...p,elbows:ne};
 }
 const stepArc=(f,a,b,h)=>f>=a&&f<=b?h*Math.sin(Math.PI*(f-a)/Math.max(1,b-a)):0;
 const bellW=(f,a,p,b)=>{if(f<=a||f>=b)return 0;const t=f<=p?(f-a)/Math.max(1,p-a):(b-f)/Math.max(1,b-p);return t*t*(3-2*t);};
 // Rotate an entire kicking leg rigidly around hip root (preserves exact thigh/shin bone lengths, 0% G3 stretch!)
 function rotateLegAroundRoot(p,j,deg){
  if(!p||Math.abs(deg)<0.01)return p;
  const d=p.d||1,rad=deg*d*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
  const rt=p.roots[j];
  const rot=pt=>[rt[0]+(pt[0]-rt[0])*c-(pt[1]-rt[1])*s,rt[1]+(pt[0]-rt[0])*s+(pt[1]-rt[1])*c];
  const nk=p.knees.slice(),na=p.ankles.slice(),nf=p.feet.slice(),ns=p.soles.slice();
  nk[j]=rot(p.knees[j]);na[j]=rot(p.ankles[j]);nf[j]=rot(p.feet[j]);
  const origSole=p.soles[j];ns[j]=(u,v)=>rot(origSole(u,v));
  return {...p,knees:nk,ankles:na,feet:nf,soles:ns};
 }
 // Plant a bowed tiptoe supporting foot flat & solid onto the mat (eliminates ballet tiptoe crescent!)
 function flattenSupportFoot(p,j,w){
  if(!p||w<=0.01)return p;
  const d=p.d||1,nk=p.knees.slice(),na=p.ankles.slice(),nf=p.feet.slice(),ns=p.soles.slice();
  const fx=p.feet[j][0],flatSole=local([fx,140.2],d,0);
  const origSole=p.soles[j];
  ns[j]=(u,v)=>{const a=origSole(u,v),b=flatSole(u,v);return [a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w];};
  na[j]=ns[j](-1.45,-4.9);nf[j]=ns[j](0,0);
  // Shift bowed supporting knee slightly forward into a sturdy upright athletic base
  nk[j]=[p.knees[j][0]+d*4.5*w,p.knees[j][1]+1.2*w];
  return {...p,knees:nk,ankles:na,feet:nf,soles:ns};
 }
 // Fold an extended Muay Thai knee strike acutely so KNEECAP leads & shin/heel tucks tightly underneath thigh!
 function foldMuayThaiKnee(p,j,goalKnee,w){
  if(!p||w<=0.01)return p;
  const d=p.d||1,rt=p.roots[j];
  const tLen=Math.max(12,dist(rt,p.knees[j])),sLen=Math.max(12,dist(p.knees[j],p.ankles[j]));
  // Clamp goalKnee to exact thigh bone length around root (0% G3 bone stretch!)
  const gx=goalKnee[0]-rt[0],gy=goalKnee[1]-rt[1],gDist=Math.hypot(gx,gy)||1;
  const targetK=[rt[0]+gx*(tLen/gDist),rt[1]+gy*(tLen/gDist)];
  const kPt=mix(p.knees[j],targetK,w);
  // Acute Muay Thai knee fold (~145° bend): shin/ankle tucked cleanly downward-back underneath thigh toward hip!
  const targetA=[kPt[0]-d*sLen*0.44,kPt[1]+sLen*0.898];
  const aPt=mix(p.ankles[j],targetA,w);
  // Re-normalize shin length after blend so G3 bone length stays rock-solid
  const sx=aPt[0]-kPt[0],sy=aPt[1]-kPt[1],sd=Math.hypot(sx,sy)||1;
  const aFinal=[kPt[0]+sx*(sLen/sd),kPt[1]+sy*(sLen/sd)];
  // Point bare foot cleanly backward-down along tucked shin (never pokes forward past kneecap!)
  const footDeg=125;
  const targetSole=local([aFinal[0]-d*2.5,aFinal[1]+4.2],d,footDeg);
  const origSole=p.soles[j];
  const nk=p.knees.slice(),na=p.ankles.slice(),nf=p.feet.slice(),ns=p.soles.slice();
  nk[j]=kPt;na[j]=aFinal;
  ns[j]=(u,v)=>{const a=origSole(u,v),b=targetSole(u,v);return [a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w];};
  nf[j]=ns[j](0,0);
  return {...p,knees:nk,ankles:na,feet:nf,soles:ns,kneeDrive:Math.max(p.kneeDrive||0,w),shinOverShorts:w>0.25?true:p.shinOverShorts};
 }
 const Dp=detailParts;
 const ARMBAR_CLEAR_LAYERS=[
  [1,farLeg|nearLeg|farArm|body],
  [0,farLeg|farArm|Dp.trunk|head|Dp.nearThigh],
  [0,Dp.shorts],
  [1,head],
  [0,Dp.nearShin],
  [1,nearArm],
  [0,nearArm]
 ];
 const RNC_CLEAR_LAYERS=[
  [0,farLeg|farArm|Dp.trunk|head|Dp.nearThigh],
  [0,Dp.shorts],
  [1,farLeg|nearLeg|farArm|body|head|nearArm],
  [0,Dp.nearShin|nearArm]
 ];
 const STUDIO_DELEGATES={
  ...dhkStudio({liftStepFoot,stepArc}),
  'sig-khabib-ufc205-armbar-lock':{
   mode:'single',canonId:'armbar',yieldOnly:true,needsRest:true,
   mapF:(f)=>Math.max(-60,Math.min(87,f-60)),
   applyOverlay:(sc,f,clean,restPoses)=>{
    let [a,b]=sc.poses;
    // Staggered foot step lift during mat-drop entry (0% M1 moonwalk, 0px change to ground lock F41..147!)
    b=liftStepFoot(b,0,Math.max(stepArc(f,24,33,5.2),stepArc(f,32,41,5.2)));
    // Keep trapped/outstretched arm within anatomical limits (tighter on entry F16..19, full straight extension on mat lock F36..147!)
    if(restPoses?.[1])b=clampArmMax(b,restPoses[1],0,f<36?1.95:2.08);
    // Slightly elevate defender's grimacing face during mat lock so pain expression reads clearly beside Khabib's shin!
    if(clean&&f>=36){
     const fw=clamp((f-36)/12,0,1),fy=-3.2*fw,fx=-1.4*fw;
     b={...b,head:[b.head[0]+fx,b.head[1]+fy],chin:[b.chin[0]+fx,b.chin[1]+fy]};
    }
    // UFC 205/254 progressive hip-bridge crank (F82..147) + frantic defender 2-beat tap-out (F118..144)!
    if(clean&&f>=82){
     const br=clamp((f-82)/28,0,1),arch=br*br*(3-2*br);
     const d0=a.d||-1; // Khabib faces left (-1) on mat armbar; arching back shifts upper body right (+x) & bridges hip up (-y)
     const hx=2.8*arch,hy=-2.6*arch;
     const pullX=3.6*arch,pullY=1.2*arch;
     a={...a,
      hip:[a.hip[0]+hx*.4,a.hip[1]+hy],
      head:[a.head[0]+pullX,a.head[1]+pullY],
      chin:[a.chin[0]+pullX,a.chin[1]+pullY],
      shoulders:a.shoulders.map(v=>[v[0]+pullX*.7,v[1]+pullY*.5]),
      elbows:a.elbows.map(v=>[v[0]+pullX*.8,v[1]+pullY*.4]),
      hands:a.hands.map(v=>[v[0]+pullX*.85,v[1]+pullY*.3]),
      fists:a.fists.map(v=>[v[0]+pullX*.85,v[1]+pullY*.3]),
      lean:(a.lean||0)-10*d0*arch,
      angle:(a.angle||0)-8*d0*arch
     };
     // Keep opponent's grimacing face unoccluded & free hand visibly tapping twice (F118..144)
     const tap1=f>=118&&f<=130?Math.sin(Math.PI*(f-118)/12):0;
     const tap2=f>=131&&f<=144?Math.sin(Math.PI*(f-131)/13):0;
     const tap=Math.max(tap1,tap2);
     const nh=b.hands.slice(),nf=b.fists.slice(),ne=b.elbows.slice();
     if(tap>0.01){
      const tdx=5.5*tap,tdy=-7.5*tap;
      nh[1]=[nh[1][0]+tdx,nh[1][1]+tdy];
      nf[1]=[nf[1][0]+tdx,nf[1][1]+tdy];
      ne[1]=[ne[1][0]+tdx*.45,ne[1][1]+tdy*.45];
     }
     b={...b,
      head:[b.head[0]-1.0*arch,b.head[1]-1.6*arch],
      chin:[b.chin[0]-1.0*arch,b.chin[1]-1.6*arch],
      hands:nh,fists:nf,elbows:ne
     };
    }
    if(f>=106&&f<=123){a.expression='fierce';a.roar=1;}
    else if(f>=10){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&((f>=40&&f<=52)||f>=88);
    b.hurt=hurt?1:0;
    b.expression=hurt?'hurt':(f>=10?'fierce':0);
    b.roar=0;
    const pt=f>=80?[b.elbows[0][0],b.elbows[0][1]]:sc.point;
    const peak=clean&&(f===110||f===111),slam=clean&&(f===42||f===43);
    const impactFrame=peak?{phase:f-110,ink:'#0f172a',accent:f===110?'#f5c23b':'#f8fafc',rim:'#ffffff',cx:pt[0],cy:pt[1],rot:-.22}:
     slam?{phase:f-42,ink:'#0f172a',accent:'#f5c23b',rim:'#ffffff',cx:b.hip[0],cy:MAT_Y-6,rot:0}:null;
    const defenderFlash=clean?((f===110||f===42)?.42:(f===111||f===43)?.20:0):0;
    const hitstopJitter=clean&&((f>=110&&f<=115)||(f>=42&&f<=45))?(f%2?2.1:-1.8):0;
    const defenderSquash=clean&&f===42?{sx:1.12,sy:.88}:null;
    const layers=f>=34?ARMBAR_CLEAR_LAYERS:sc.layers;
    return {...sc,poses:[a,b],point:pt,layers,impactFrame,defenderFlash,defenderFlashColor:'#ffffff',hitstopJitter,defenderSquash};
   }
  },
  'sig-khabib-ufc229-neck-crank':{
   mode:'single',canonId:'rear-naked-choke',yieldOnly:true,needsRest:true,
   mapF:(f)=>Math.max(-60,Math.min(82,f-60)),
   applyOverlay:(sc,f,clean,restPoses)=>{
    let [a,b]=sc.poses;
    // Staggered walking step lifts during standing back-take entry (0% M1/M2 moonwalk, 0px change to seated RNC F44..153!)
    a=liftStepFoot(a,0,Math.max(stepArc(f,1,13,4.2),stepArc(f,14,26,4.2)));
    b=liftStepFoot(b,1,Math.max(stepArc(f,1,10,4.6),stepArc(f,9,18,4.6)));
    b=liftStepFoot(b,0,Math.max(stepArc(f,2,11,4.6),stepArc(f,12,22,4.4),stepArc(f,23,33,4.2),stepArc(f,34,43,4.2)));
    // Fix height-sensitive 2-bone IK sign-flip ("chicken wing" elbow shooting up across faces on F102..152 vs shorter opponents!)
    if(f>=60)a=fixSpinElbow(a,0);
    // Keep seated opponent legs within anatomical limits across shorter fighters (170cm Topuria / 175cm Conor -> 0% G3!)
    if(restPoses?.[1]){b=clampLegMax(b,restPoses[1],0,2.12);b=clampLegMax(b,restPoses[1],1,2.12);}
    // Seat Khabib's hips firmly down onto floor shadow & route choking forearm cleanly HORIZONTALLY under defender's chin IN FRONT OF defender's chest/shoulder!
    if(clean&&f>=76){
     const gw=clamp((f-88)/16,0,1),dy=Math.max(0,130.6-a.hip[1])*gw;
     if(dy>0.1)a=movePose(a,0,dy);
     const cw0=clamp((f-76)/24,0,1),cw=cw0*cw0*(3-2*cw0);
     // Textbook horizontal RNC blade: upper arm forward-down to under-jaw -> forearm+white wrist tape+glove crossing FULL front of throat!
     const sh0=a.shoulders[0];
     const goalEl=[Math.min(sh0[0]+18.5,b.head[0]-3.5),b.head[1]+15.5];
     const goalHa=[b.head[0]+5.5,b.head[1]+12.8];
     const ne0=mix(a.elbows[0],goalEl,cw),nh0=mix(a.hands[0],goalHa,cw);
     const ang0=Math.atan2(nh0[1]-ne0[1],nh0[0]-ne0[0])*180/Math.PI;
     const tipLen=Math.max(6,dist(a.hands[0],a.fists[0]));
     const rad0=ang0*Math.PI/180;
     const nf0=[nh0[0]+Math.cos(rad0)*tipLen,nh0[1]+Math.sin(rad0)*tipLen];
     const aEl=a.elbows.slice(),aHa=a.hands.slice(),aFi=a.fists.slice(),aFa=a.fistAngles.slice();
     aEl[0]=ne0;aHa[0]=nh0;aFi[0]=nf0;aFa[0]=ang0;
     a={...a,elbows:aEl,hands:aHa,fists:aFi,fistAngles:aFa};
     if(restPoses?.[0])a=clampArmMax(a,restPoses[0],0,1.98);
     // Lower defender's foreground arm BELOW the throat line (clawing up at Khabib's wrist/tapping F118..136 -> slumping onto thigh F138+!)
     const slump=clamp((f-136)/10,0,1);
     const tap1=f>=118&&f<=127?Math.sin(Math.PI*(f-118)/9):0;
     const tap2=f>=128&&f<=136?Math.sin(Math.PI*(f-128)/8):0;
     const tap=Math.max(tap1,tap2);
     const defGoalEl=mix([b.hip[0]+6.0,b.hip[1]-1.5],[b.hip[0]+8.5,b.hip[1]+3.5],slump);
     const defGoalHa=mix([a.hands[0][0]+2.0-2.5*tap,a.hands[0][1]+7.0-4.5*tap],[b.hip[0]+18.0,b.hip[1]+4.5],slump);
     const bEl=b.elbows.slice(),bHa=b.hands.slice(),bFi=b.fists.slice();
     const oldBh=b.hands[0];
     bEl[0]=mix(b.elbows[0],defGoalEl,cw);
     bHa[0]=mix(oldBh,defGoalHa,cw);
     bFi[0]=[b.fists[0][0]+(bHa[0][0]-oldBh[0]),b.fists[0][1]+(bHa[0][1]-oldBh[1])];
     b={...b,elbows:bEl,hands:bHa,fists:bFi};
     if(restPoses?.[1])b=clampArmMax(b,restPoses[1],0,1.98);
    }
    if(f>=106&&f<=124){a.expression='fierce';a.roar=1;}
    else if(f>=12){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&((f>=46&&f<=58)||f>=96);
    b.hurt=hurt?1:0;
    b.expression=clean&&f>=138?'unconscious':(hurt?'hurt':(f>=14?'fierce':0));
    b.roar=0;
    const pt=f>=96?[b.head[0]+2,b.head[1]+12]:sc.point;
    const peak=clean&&(f===110||f===111);
    const impactFrame=peak?{phase:f-110,ink:'#0f172a',accent:'#f5c23b',rim:'#f8fafc',glow:'rgba(245,194,59,0.22)',glow2:'rgba(255,255,255,0.08)',cx:pt[0],cy:pt[1],rot:-.14}:null;
    const defenderFlash=clean?(f===110?.28:f===111?.14:0):0;
    const hitstopJitter=clean&&f>=109&&f<=115?(f%2?1.8:-1.5):0;
    const layers=clean&&f>=82?RNC_CLEAR_LAYERS:sc.layers;
    return {...sc,poses:[a,b],point:pt,layers,impactFrame,defenderFlash,defenderFlashColor:'#ffffff',hitstopJitter,defenderSquash:null};
   }
  },
  'sig-khabib-ufc160-trujillo-suplex':{
   mode:'single',canonId:'meteor-suplex',yieldOnly:true,
   mapF:(f)=>Math.max(0,Math.min((SKILLS['meteor-suplex']?.count??96)-1,f)),
   applyOverlay:(sc,f,clean)=>{
    let [a,b]=sc.poses;
    // Crisp staggered approach & reset step lifts for true 180° sky-bridge German suplex (0% M1/M2 moonwalk!)
    a=liftStepFoot(a,0,Math.max(stepArc(f,2,14,4.0),stepArc(f,16,28,3.8),stepArc(f,62,76,4.4),stepArc(f,78,94,4.2)));
    a=liftStepFoot(a,1,Math.max(stepArc(f,8,20,3.8),stepArc(f,70,84,4.4),stepArc(f,85,95,4.2)));
    b=liftStepFoot(b,0,Math.max(stepArc(f,1,15,4.4),stepArc(f,17,34,4.4)));
    b=liftStepFoot(b,1,Math.max(stepArc(f,9,22,4.4),stepArc(f,23,35,4.4)));
    if(f>=41&&f<=53){a.expression='fierce';a.roar=1;}
    else if(f>=10&&f<=82){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&f>=38&&f<=80;
    b.hurt=hurt?1:0;
    b.expression=hurt?'hurt':(f>=16&&f<=80?'fierce':0);
    b.roar=0;
    const pt=f>=48&&f<=56?[b.head[0],Math.min(MAT_Y-4,b.head[1])]:sc.point;
    const isSlam=clean&&(f===50||f===51);
    const impactFrame=isSlam?{phase:f-50,ink:'#0f172a',accent:f===50?'#f5c23b':'#f8fafc',rim:'#ffffff',cx:pt[0],cy:pt[1],rot:0}:null;
    const defenderFlash=clean?(f===50?.44:f===51?.20:0):0;
    const hitstopJitter=clean&&f>=50&&f<=54?(f%2?2.4:-2.0):0;
    const defenderSquash=clean&&f===50?{sx:1.14,sy:.86}:null;
    return {...sc,poses:[a,b],point:pt,impactFrame,defenderFlash,defenderFlashColor:'#ffffff',hitstopJitter,defenderSquash};
   }
  },
  'sig-khabib-smesh-handcuff-gnp':{
   mode:'single',canonId:'ground-pound',yieldOnly:true,
   mapF:(f)=>Math.max(0,Math.min((SKILLS['ground-pound']?.count??186)-1,f)),
   smoothRamps:[[31,37],[81,87]],
   applyOverlay:(sc,f,clean)=>{
    let [a,b]=sc.poses;
    // Staggered shoot-entry steps (0% M1 moonwalk, 0px change to lift F60, slam F74, and high-posture SMESH F98..185!)
    a=liftStepFoot(a,0,Math.max(stepArc(f,1,15,4.0),stepArc(f,16,28,4.0),stepArc(f,28,39,4.8)));
    a=liftStepFoot(a,1,Math.max(stepArc(f,8,21,4.0),stepArc(f,22,36,4.2)));
    if((f>=71&&f<=77)||(f>=98&&f<=103)||(f>=146&&f<=154)){a.expression='fierce';a.roar=1;}
    else if(f>=12&&f<=172){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&((f>=74&&f<=86)||(f>=100&&f<=112)||(f>=123&&f<=134)||f>=149);
    b.hurt=hurt?1:0;
    // Active defensive GnP guard stays in 'hurt' (matching Make-Weight ground-pound; never triggers flat-KO pose check G8!)
    b.expression=hurt?'hurt':(f>=16?'fierce':0);
    b.roar=0;
    const isSlam=clean&&(f===74||f===75),isP3=clean&&(f===149||f===150);
    const isP12=clean&&(f===100||f===123);
    const pt=sc.point;
    const impactFrame=(isSlam||isP3)?{phase:(f===75||f===150)?1:0,ink:'#0f172a',accent:'#f5c23b',rim:'#ffffff',cx:pt[0],cy:pt[1],rot:isSlam?0:.14}:null;
    const defenderFlash=clean?((f===74||f===149)?.44:(f===75||f===150)?.20:isP12?.38:0):0;
    const hitstopJitter=clean&&((f>=75&&f<=78)||(f>=100&&f<=103)||(f>=123&&f<=126)||(f>=149&&f<=154))?(f%2?2.4:-2.0):0;
    const defenderSquash=clean&&(f===74||f===149)?{sx:1.12,sy:.88}:null;
    return {...sc,poses:[a,b],point:pt,impactFrame,defenderFlash,defenderFlashColor:'#ffffff',hitstopJitter,defenderSquash};
   }
  },
  'sig-mcgregor-teep-spinning-backkick':{
   mode:'karate-pair',
   // 100% genuine Make-Weight open-range karate `teep` (F0..42, hit@27) smoothly bridged into `wheel-kick` (F43..125 -> wk F18..100, 180° spine turn@77, hit@89)!
   applyOverlay:(sc,f,clean)=>{
    let [a,b]=sc.poses;
    // Crisp staggered karate bounce/pivot step lifts (0% M1/M2 moonwalk on teep->wheel-kick bridge & spin setup!)
    a=liftStepFoot(a,0,Math.max(stepArc(f,41,49,4.2),stepArc(f,56,68,4.0),stepArc(f,95,108,3.8)));
    a=liftStepFoot(a,1,Math.max(stepArc(f,11,20,4.2),stepArc(f,33,42,4.2),stepArc(f,41,51,4.6),stepArc(f,49,56,4.0)));
    const guardResp=sc.response==='guard',evadeResp=sc.response==='evade';
    b=liftStepFoot(b,1,Math.max(guardResp?stepArc(f,22,36,4.0):0,stepArc(f,38,49,4.2)));
    b=liftStepFoot(b,0,Math.max(evadeResp?Math.max(stepArc(f,2,16,4.4),stepArc(f,24,38,4.4),stepArc(f,38,51,4.4)):0,stepArc(f,49,56,4.0)));
    // Keep far guard elbow anatomically tucked downward during pre-spin crouch (F64..73 before chestYaw turns > 0.30 -> 0 inverted elbows!)
    if(f>=64&&f<=74)a=fixSpinElbow(a,1);
    if(f>=83&&f<=97){a.expression='fierce';a.roar=1;}
    else if(f>=14&&f<=108){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&((f>=27&&f<=38)||(f>=89&&f<=106));
    b.hurt=hurt?1:0;
    b.expression=hurt?'hurt':0;
    b.roar=0;
    const pt=sc.point;
    const isClimax=clean&&(f===89||f===90);
    const impactFrame=isClimax?{phase:f-89,ink:'#062815',accent:'#10b981',rim:'#fde047',cx:pt[0],cy:pt[1],rot:-.16}:null;
    const defenderFlash=clean?(f===89?.48:f===90?.24:f===27?.36:0):0;
    const hitstopJitter=clean&&((f>=89&&f<=94)||f===27)?(f%2?2.4:-2.1):0;
    const defenderSquash=clean&&f===89?{sx:.85,sy:1.15}:null;
    return {...sc,poses:[a,b],point:pt,impactFrame,defenderFlash,defenderFlashColor:'#ecfdf5',hitstopJitter,defenderSquash};
   }
  },
  'sig-gane-ufc256-jds-elbow':{
   mode:'single',canonId:'cross-elbow',useDrawPoses:true,needsRest:true,
   mapF:(f)=>Math.max(0,Math.min((SKILLS['cross-elbow']?.count??78)-1,f)),
   applyOverlay:(sc,f,clean,restPoses)=>{
    let [a,b]=sc.poses;
    if(sc.response==='evade'){
     b=liftStepFoot(b,0,stepArc(f,1,13,4.2));
     b=liftStepFoot(b,1,Math.max(stepArc(f,10,24,4.2),stepArc(f,54,70,4.2)));
    }
    if(f>=40&&f<=51){a.expression='fierce';a.roar=1;}
    else if(f>=10&&f<=62){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&((f>=23&&f<=34)||(f>=44&&f<=62));
    b.hurt=hurt?1:0;
    b.expression=hurt?'hurt':0;
    b.roar=0;
    const pt=sc.point;
    const isClimax=clean&&(f===44||f===45);
    const impactFrame=isClimax?{phase:f-44,ink:'#26060d',accent:'#b91c3b',rim:'#f5c23b',cx:pt[0],cy:pt[1],rot:-.14}:null;
    const defenderFlash=clean?(f===44?.46:f===45?.22:f===23?.34:0):0;
    const hitstopJitter=clean&&((f>=44&&f<=48)||f===23)?(f%2?2.3:-2.0):0;
    const defenderSquash=clean&&f===44?{sx:.86,sy:1.14}:null;
    return {...sc,poses:[a,b],point:pt,impactFrame,defenderFlash,defenderFlashColor:'#fffbeb',hitstopJitter,defenderSquash};
   }
  },
  'sig-gane-bon-gamin-redline':{
   mode:'single',canonId:'redline',useDrawPoses:true,needsRest:true,
   smoothRamps:[[42,50]],
   mapF:(f)=>Math.max(0,Math.min((SKILLS.redline?.count??134)-1,f)),
   applyOverlay:(sc,f,clean,restPoses)=>{
    let [a,b]=sc.poses;
    if(sc.response==='guard'){
     b=liftStepFoot(b,1,Math.max(stepArc(f,6,19,4.0),stepArc(f,22,36,4.0),stepArc(f,62,76,4.0),stepArc(f,94,112,4.0)));
    }
    // 1. True Mid-Body Roundhouse Tier on F39 (lower leg j=1 by +24° to liver/rib height -> Low F21 / Body F39 / High F61 / Flying F89!)
    const midW=bellW(f,33,39,45);
    if(midW>0.01)a=rotateLegAroundRoot(a,1,24*midW);
    // 2. Plant supporting left foot solidly flat on mat during F21 Low Kick & F61 High Kick (zero ballet tiptoe arch!)
    const supW=Math.max(bellW(f,16,21,27),bellW(f,55,61,68));
    if(supW>0.01)a=flattenSupportFoot(a,1,supW);
    // 3. Lower lead guard glove slightly at flying-kick apex F86..93 so Ciryl's roaring face reads 100% unobstructed!
    const roarW=bellW(f,85,89,94);
    if(roarW>0.01){
     const nh=a.hands.slice(),nf=a.fists.slice(),ne=a.elbows.slice();
     nh[0]=[nh[0][0],nh[0][1]+6.0*roarW];nf[0]=[nf[0][0],nf[0][1]+6.0*roarW];ne[0]=[ne[0][0],ne[0][1]+3.5*roarW];
     a={...a,hands:nh,fists:nf,elbows:ne};
    }
    // War-Cry Roar strictly on airborne leap & flying-kick impact F86..99 (14F/134F=10.4%); F84 crouch stays locked in closed-mouth Grit!
    if(f>=86&&f<=99){a.expression='fierce';a.roar=1;}
    else if(f>=12&&f<=114){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&((f>=21&&f<=31)||(f>=39&&f<=51)||(f>=61&&f<=75)||(f>=89&&f<=112));
    b.hurt=hurt?1:0;
    b.expression=hurt?'hurt':0;
    b.roar=0;
    // Align burst dead-center onto kicking foot at F39 (body) & F89 (flying jaw impact)!
    const pt=(f>=86&&f<=94)?a.feet[1].slice():(f>=37&&f<=42)?a.feet[1].slice():sc.point;
    const isClimax=clean&&(f===89||f===90);
    const impactFrame=isClimax?{phase:f-89,ink:'#26060d',accent:'#b91c3b',rim:'#f5c23b',cx:pt[0],cy:pt[1],rot:-.18}:null;
    const defenderFlash=clean?(f===89?.48:f===90?.24:(f===21||f===39||f===61)?.34:0):0;
    const hitstopJitter=clean&&((f>=89&&f<=94)||f===39||f===61)?(f%2?2.4:-2.1):0;
    const defenderSquash=clean&&(f===89||f===61)?{sx:.85,sy:1.15}:null;
    return {...sc,poses:[a,b],point:pt,contactMark:pt,impactFrame,defenderFlash,defenderFlashColor:'#fffbeb',hitstopJitter,defenderSquash};
   }
  },
  'sig-gane-ufcparis-spivac-8limbs':{
   mode:'single',canonId:'eight-limbs',useDrawPoses:true,needsRest:true,
   mapF:(f)=>Math.max(0,Math.min((SKILLS['eight-limbs']?.count??132)-1,f)),
   applyOverlay:(sc,f,clean,restPoses)=>{
    let [a,b]=sc.poses;
    const d=a.d||1;
    // 1. Acute Muay Thai Clinch Spear Knee on F57 (j=0): drive kneecap flush into defender's ribs/solar-plexus, heel tucked tight!
    const k1W=bellW(f,51,57,64);
    if(k1W>0.01){
     a=foldMuayThaiKnee(a,0,[b.hip[0]-d*8,b.hip[1]-20],k1W);
     a=flattenSupportFoot(a,1,k1W);
    }
    // 2. Acute Muay Thai Flying Jump Spear Knee on F86 (j=1): drive kneecap straight into defender's chin/chest, shin tucked tight underneath!
    const k2W=bellW(f,81,86,94);
    if(k2W>0.01){
     a=foldMuayThaiKnee(a,1,[b.head[0]-d*11,b.head[1]+6],k2W);
    }
    // 3. Clean post-combo Muay Thai step-back separation (F104..131) so Gane's lead glove clears Ngannou's face at reset!
    if(f>=104){
     const sepT=clamp((f-104)/16,0,1),sepW=sepT*sepT*(3-2*sepT);
     a=movePose(a,-d*14*sepW,0);
     a=liftStepFoot(a,1,stepArc(f,104,114,3.8));
     a=liftStepFoot(a,0,stepArc(f,110,120,3.8));
    }
    // War-Cry Roar strictly on Flying Jump Knee takeoff/impact F83..96 (14F/132F=10.6%)!
    if(f>=83&&f<=96){a.expression='fierce';a.roar=1;}
    else if(f>=12&&f<=112){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&((f>=20&&f<=30)||(f>=38&&f<=49)||(f>=57&&f<=71)||(f>=86&&f<=110));
    b.hurt=hurt?1:0;
    b.expression=hurt?'hurt':0;
    b.roar=0;
    // Anchor FX burst DEAD-CENTER on the forward-most kneecap during both knee strikes!
    const pt=(f>=84&&f<=92)?a.knees[1].slice():(f>=55&&f<=61)?a.knees[0].slice():sc.point;
    const isClimax=clean&&(f===86||f===87);
    const impactFrame=isClimax?{phase:f-86,ink:'#26060d',accent:'#b91c3b',rim:'#f5c23b',cx:pt[0],cy:pt[1],rot:-.16}:null;
    const defenderFlash=clean?(f===86?.48:f===87?.24:(f===20||f===38||f===57)?.34:0):0;
    const hitstopJitter=clean&&((f>=86&&f<=91)||f===38||f===57)?(f%2?2.4:-2.1):0;
    const defenderSquash=clean&&(f===86||f===57)?{sx:.86,sy:1.14}:null;
    return {...sc,poses:[a,b],point:pt,contactMark:pt,impactFrame,defenderFlash,defenderFlashColor:'#fffbeb',hitstopJitter,defenderSquash};
   }
  },
  'sig-gane-ufc-mayes-heelhook':{
   mode:'single',canonId:'abyss-heelhook',yieldOnly:true,useDrawPoses:true,needsRest:true,
   smoothRamps:[[6,11],[21,30]],
   mapF:(f)=>Math.max(0,Math.min((SKILLS['abyss-heelhook']?.count??118)-1,f)),
   applyOverlay:(sc,f,clean,restPoses)=>{
    let [a,b]=sc.poses;
    const d=a.d||1;
    // Active rolling Imanari dive (F11..23) is a tumbling somersault, not a seated mount (prevents T3 mount-rewind false positive!)
    if(f>=11&&f<=23)a={...a,matContact:0.35};
    // Crisp Textbook BJJ Technical Standup (F95..107): rear hand posted flat on canvas, hips lifted, front foot planted, lead hand framing!
    const stW=bellW(f,95,101,108);
    if(clean&&stW>0.01){
     const sh0=a.shoulders[0],postGoal=[a.hip[0]-d*16,138.0];
     const aEl=a.elbows.slice(),aHa=a.hands.slice(),aFi=a.fists.slice();
     const midEl=[sh0[0]+(postGoal[0]-sh0[0])*0.48-d*2.5,sh0[1]+(postGoal[1]-sh0[1])*0.52];
     aEl[0]=mix(a.elbows[0],midEl,stW);
     aHa[0]=mix(a.hands[0],postGoal,stW);
     aFi[0]=[aHa[0][0]-d*2,aHa[0][1]+2];
     // Lead protective Muay Thai frame arm raised cleanly toward opponent during standup!
     const frameGoal=[a.head[0]+d*15,a.head[1]+6];
     const frameEl=[a.shoulders[1][0]+d*6,a.shoulders[1][1]+10];
     aEl[1]=mix(a.elbows[1],frameEl,stW);
     aHa[1]=mix(a.hands[1],frameGoal,stW);
     aFi[1]=[aHa[1][0]+d*4,aHa[1][1]-1];
     a={...a,elbows:aEl,hands:aHa,fists:aFi};
     if(restPoses?.[0]){a=clampArmMax(a,restPoses[0],0,1.98);a=clampArmMax(a,restPoses[0],1,1.98);}
    }
    if(f>=70&&f<=87){a.expression='fierce';a.roar=1;}
    else if(f>=14&&f<=102){a.expression='fierce';a.roar=0;}
    else{a.expression=0;a.roar=0;}
    const hurt=clean&&((f>=44&&f<=56)||(f>=72&&f<=96));
    b.hurt=hurt?1:0;
    b.expression=hurt?'hurt':(f>=14&&f<=96?'fierce':0);
    b.roar=0;
    const pt=sc.point;
    const isTrip=clean&&(f===44||f===45),isLock=clean&&(f===74||f===75);
    const impactFrame=(isTrip||isLock)?{phase:(f===45||f===75)?1:0,ink:'#26060d',accent:'#b91c3b',rim:'#f5c23b',cx:pt[0],cy:pt[1],rot:isTrip?0:-.12}:null;
    const defenderFlash=clean?((f===44||f===74)?.42:(f===45||f===75)?.20:0):0;
    const hitstopJitter=clean&&((f>=44&&f<=47)||(f>=74&&f<=79))?(f%2?2.2:-1.9):0;
    const defenderSquash=clean&&f===44?{sx:1.12,sy:.88}:null;
    return {...sc,poses:[a,b],point:pt,impactFrame,defenderFlash,defenderFlashColor:'#fffbeb',hitstopJitter,defenderSquash};
   }
  }
 };
 function resolveStudioDelegate(skill,rawFrame,sourceLooks,lead,ring){
  const cfg=STUDIO_DELEGATES[skill.id];
  if(!cfg)return null;
  if(cfg.reverseRoles)lead=1-lead;
  if(cfg.yieldOnly&&ring?.response&&ring.response!=='yield')return null;
  const f=clamp(Math.floor(rawFrame),0,skill.count-1);
  const evalCanon=(sk,cf,withDrawPoses=false)=>{
   const r=baseFrame(sk,cf,sourceLooks,lead,ring);
   const e=drawingEdit(sk,r.f,ring);
   const base=withDrawPoses?{...r,poses:drawingPoses(sk,r,sourceLooks,lead,ring)}:r;
   return specialDrawing(sk,finishDrawing(sk,base,e,ring),ring);
  };
  if(cfg.mode==='karate-pair'){
   const skA=SKILLS.teep,skB=SKILLS['wheel-kick'];
   let canonSkill,sc;
   if(f<=42){
    canonSkill=skA;sc=evalCanon(skA,f,true);
   }else if(f<50){
    // Smooth 8-frame karate bounce reset from teep landing (F42) into wheel-kick pivot prep (F25)
    canonSkill=skB;
    const scA=evalCanon(skA,42,true),scB=evalCanon(skB,25,true);
    const t=(f-42)/8,w=t*t*(3-2*t);
    sc={...scB,poses:scA.poses.map((p,i)=>descend(p,scB.poses[i],w)),trail:[]};
   }else{
    canonSkill=skB;sc=evalCanon(skB,Math.min(skB.count-1,f-25),true);
   }
   const clean=!sc.response||sc.response==='yield';
   const cloned={...sc,poses:sc.poses.map(p=>({...p}))};
   const overlaid=cfg.applyOverlay(cloned,f,clean);
   return {canonSkill,scene:{...overlaid,f:sc.f,sigF:f,beat:currentBeat(skill,f)},lensSkill:skB,allowJuice:true};
  }
  const canonSkill=SKILLS[cfg.canonId];
  if(!canonSkill)return null;
  const cf=cfg.mapF(f,ring?.response||'yield');
  const useDP=Boolean(cfg.useDrawPoses);
  let baseSc=evalCanon(canonSkill,cf,useDP);
  // Smooth micro-ramp across rare 1-frame canonical pose cuts (e.g. ground-pound shoot F34/35 & rise F84)
  if(cfg.smoothRamps){
   for(const [aF,bF] of cfg.smoothRamps){
    if(f>aF&&f<bF){
     const scA=evalCanon(canonSkill,cfg.mapF(aF,'yield'),useDP);
     const scB=evalCanon(canonSkill,cfg.mapF(bF,'yield'),useDP);
     const t=(f-aF)/(bF-aF),w=t*t*(3-2*t);
     baseSc={...baseSc,poses:scA.poses.map((p,i)=>{
      const q=scB.poses[i];
      const pa=Math.abs((p.lean||0)-(q.lean||0))>180?{...p,lean:(p.lean||0)-Math.round(((p.lean||0)-(q.lean||0))/360)*360}:p;
      return descend(pa,q,w);
     })};
     break;
    }
   }
  }
  const clean=!baseSc.response||baseSc.response==='yield';
  const cloned={...baseSc,poses:baseSc.poses.map(p=>({...p}))};
  // Smooth 1-frame elbow flip in rear-naked-choke (F102) without touching the iconic F110 high-arched wrap!
  if(cfg.smoothElbow){
   const [aF,bF,j]=cfg.smoothElbow;
   if(f>aF&&f<bF){
    const scA=evalCanon(canonSkill,cfg.mapF(aF,'yield'),false);
    const scB=evalCanon(canonSkill,cfg.mapF(bF,'yield'),false);
    const t=(f-aF)/(bF-aF),w=t*t*(3-2*t);
    const ne=cloned.poses[0].elbows.slice();
    ne[j]=mix(scA.poses[0].elbows[j],scB.poses[0].elbows[j],w);
    cloned.poses[0]={...cloned.poses[0],elbows:ne};
   }
  }
  const restPoses=cfg.needsRest?evalCanon(canonSkill,cfg.mapF(0,'yield'),false).poses:null;
  const overlaid=cfg.applyOverlay(cloned,f,clean,restPoses);
  return {canonSkill,scene:{...overlaid,f:baseSc.f,sigF:f,beat:currentBeat(skill,f)},lensSkill:canonSkill,allowJuice:true};
 }
 function editorFrame(skill,f,looks=wardrobe.choices,lead=0,ring,inherit=false){
  const raw=baseFrame(skill,f,looks,lead,ring);
  const art={...raw,poses:drawingPoses(skill,raw,looks,lead,ring),layers:raw.layers??(raw.order??[1,0]).map(who=>[who,63])};
  return inherit?fitStudioBodies(finishDrawing(skill,art,drawingEdit(skill,raw.f,ring),ring)):art;
 }
 // Fix the mat in the shot. Reframing around the fists on every drawing makes planted feet appear to skate.
 function lensFor(skill,lead,looks,sourceLooks){
  const id=skill.id+'/'+lead,key=looks.map(p=>{
   const rig=rigFor(p);
   return [p.base,p.height,p.weight,p.muscle,rig?p.face:'',rig?JSON.stringify(rig):''].join('/');
  }).join('|');
  if(lenses.get(id)?.key===key)return lenses.get(id);
  const ground=skill.motion==='grapple',points=new Set([0,skill.count-1]);
  for(const b of skill.beats){points.add(b.frame);if(ground||['axe','leapKick','jumpKnee'].includes(b.kind)){points.add(Math.max(0,b.frame-6));points.add(Math.max(0,b.frame-5));}}
  const zoomBeat=skill.groundZoom?{frame:skill.groundZoom.start,sampleFrom:skill.groundZoom.sampleFrom}:null;
  const drop=zoomBeat||(ground?skill.beats.find(b=>['slam','trip','sweep','pass','control','roll'].includes(b.kind)):null);
  const closeSampleFrom=zoomBeat?(zoomBeat.sampleFrom??zoomBeat.frame+5):(drop?drop.frame+5:Infinity);
  if(drop)for(let f=drop.frame;f<skill.count;f+=5)points.add(f);
  if(['splash','suplex'].includes(skill.beats[0].kind))for(const [f] of skill.poses)points.add(f);
  let highest=160,closeTop=160,closeLeft=320,closeRight=0,left=320,right=0,last,entryTop;
  // Frame studio-authored holds around their reference poses. A
  // reaching heel on one exposure should not zoom the entire sequence out.
  const studioHold=skill.id==='triangle-choke'||skill.id==='armbar'||skill.id==='rear-naked-choke';
  for(const f of [...points].sort((a,b)=>a-b)){
   const poses=studioHold&&skill.id!=='armbar'
    ?applyPoseFrame({poses:jiujitsuSubmission(looks,skill,f,false)},savedEdit(skill.id,f,skill.count)).poses
    :frame(skill,f,sourceLooks,lead).poses;
   let top=160;for(const p of poses){
    top=Math.min(top,p.head[1]-30*p.size.head,...p.hands.map(v=>v[1]-8),...p.feet.map(v=>v[1]-5));
    for(const q of [p.head,...p.feet,...p.hands]){
     left=Math.min(q[0]-16,left);right=Math.max(q[0]+16,right);
     if(drop&&f>=closeSampleFrom){closeLeft=Math.min(closeLeft,q[0]-16);closeRight=Math.max(closeRight,q[0]+16);}
    }
   }
   if(f===0)entryTop=top;
   if(drop&&f>=closeSampleFrom)closeTop=Math.min(closeTop,top);
   highest=Math.min(highest,top);last={poses,top};
  }

  const close=drop&&(zoomBeat||last.poses.some(p=>p.matContact>.4||p.hip[1]>MAT_Y-19));
  let wide=clamp(Math.ceil(Math.max(121,MAT_Y+10-highest,(right-left)/2+4)),96,160);
  const branch=['ground-pound','tackle-defense'].includes(skill.id);
  const entryWide=branch?clamp(Math.max(137,MAT_Y+11-entryTop),137,160):wide;
  const marks=[];
  for(const beat of skill.beats.filter(b=>skill.id!=='knee-strike'&&['jumpKnee','leapKick','axe'].includes(b.kind))){
   let lastTouch,airAt=-1,peak=0,origin;
   for(let f=beat.start;f<=beat.end;f++){
    const touch=matSupport(frame(skill,f,sourceLooks,lead).poses[0]),lift=MAT_Y-touch[1];
    if(lift>3){
     if(airAt<0){airAt=f;origin=lastTouch||touch;peak=lift;}else peak=Math.max(peak,lift);
    }else if(airAt>=0){
     if(peak>5&&f-airAt>=3){marks.push({f:airAt-1,x:origin[0]},{f,x:touch[0],landing:true});}
     airAt=-1;
    }
    lastTouch=touch;
   }
  }
  const lens={key,wide,entryWide,marks,middle:branch?160:clamp((left+right)/2,152,169),
   followStart:close?Math.max(28,drop.frame-34):Infinity,
   groundStart:close?drop.frame+3:Infinity,
   closeH:clamp(Math.max(MAT_Y+16-closeTop,(closeRight-closeLeft)/2+3),89,wide),closeX:close?(closeLeft+closeRight)/2:160};
  lenses.set(id,lens);return lens;
 }
 // Keep two past shoulder/head drawings in world space. Fade into the belt
 // so the planted boots never sprout a second pair of feet.
 function drawDodgeEchoes(skill,scene,sourceLooks,lead,ring){
  const h=skill.beats[0].frame,f=scene.f,weave=skill.id==='weave-counter';
  const roll=skill.id==='dempsey-roll',duck=skill.id==='ducking';
  const end=roll?skill.hit+13:weave?h+16:duck?h+12:h+7;
  if(f<(roll?5:duck?h-10:h-7)||f>end)return;
  const fadeStart=roll?skill.hit+4:duck?h+6:weave?h+10:h+1;
  const fade=1-clamp((f-fadeStart)/(weave?6:7),0,1);
  // Sliding exposures follow the entire U, including the ascending side.
  // The slip instead holds two exposures on the line of the incoming jab.
  const exposures=roll?[[12,Infinity,'#5154ae',.46],[7,Infinity,'#627ed3',.57],[3,Infinity,'#afdbef',.66]]:
   duck?[[9,h-6,'#40538b',.46],[5,h-3,'#639bc3',.58],[2,Infinity,'#c7edf0',.65]]:weave?[[8,Infinity,'#617db7',.45],[4,Infinity,'#a8dff4',.60]]:
   [[5,h-8,'#449eab',.42],[2,h-5,'#9df4e5',.62]];
  for(const [delay,exposure,color,opacity] of exposures){
   const past=frame(skill,Math.max(0,Math.min(f-delay,exposure)),sourceLooks,lead,ring),pose=past.poses[0];

   const alpha=opacity*fade*clamp((dist(pose.head,scene.poses[0].head)-1.5)/9,0,1);
   if(alpha<=.01)continue;
   ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);
   ink.imageSmoothingEnabled=false;drawActor(ink,lead,past.looks[0],pose);
   ink.globalCompositeOperation='source-atop';ink.globalAlpha=.73;ink.fillStyle=color;ink.fillRect(0,0,320,160);
   ink.globalAlpha=1;ink.globalCompositeOperation='destination-in';
   const mask=ink.createLinearGradient(0,pose.head[1]+5,0,pose.hip[1]-1);
   mask.addColorStop(0,'#fff');mask.addColorStop(1,'transparent');ink.fillStyle=mask;ink.fillRect(0,0,320,160);ink.restore();
   ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(ghost,0,0,320,160);ctx.restore();
  }

 }
 function drawingPoses(skill,scene,sourceLooks,lead,ring){
  const {f,beat,poses}=scene;
  const age=f-beat.frame,drawings=poses.slice();
  const spinning=skill.id==='spinning-backfist',knee=skill.id==='knee-strike';
  const pivotSwing=skill.id==='check-hook'&&beat.kind==='hook';
  const rushFinish=skill.id==='rope-break'&&beat.kind==='hook';
  const bell=skill.id==='midnight-bell',bellFinish=bell&&beat.kind==='upper';
  for(const i of scene.order||[1,0]){
   let drawing=poses[i];
   if(i===0&&skill.id==='dempsey-roll'&&scene.response==='yield'&&age>=0&&age<2){
    const ink=impactDrawing(scene.rollArm??drawing,beat.hand,(beat.power===4?.32:.24)*(age===0?1:.27));
    drawing=scene.rollChamber?compactRollArm(ink,beat.hand,scene.rollChamber):ink;
    const scale=age===0?(beat.power===4?1.32:1.22):1.07;
    drawing.impactGlove={hand:beat.hand,length:scale,width:scale};
   }
   if(i===1&&beat.incoming==='jab')drawing=jabDrawing(drawing,age);
   if(beat.routeInk&&scene.response==='yield'&&age>=0){
    if(i===0&&age<2)drawing=routeDrawing(drawing,scene,beat,age);
    if(i===1&&skill.id!=='comet-heel'&&age<beat.hold+6)drawing=routeRecoil(drawing,beat,age);
   }
   if(i===0&&(skill.id==='ground-pound'||skill.id==='mat-strikes'||skill.base==='wrestling')&&beat.kind==='pound'&&age>=0&&age<2){
    const j=beat.hand,spanY=poses[0].fists[j][1]-poses[0].shoulders[j][1];
    const room=Math.max(0,MAT_Y-5-poses[0].fists[j][1]);
    const peak=Math.min(beat.power>=4?.48:.36,room/Math.max(1,spanY));
    drawing=impactDrawing(drawing,j,peak*(age===0?1:.32));
   }
   if(i===0&&skill.id==='rope-break'&&beat.kind!=='stepBack'&&scene.response==='yield'&&age>=0&&age<2){
    const weight=age===0?1:.27;
    if(beat.kind==='hook'){
     // Keep the hook bent. Send its ink past contact along the last part of its arc.
     const last=scene.trail.at(-2),dx=scene.point[0]-last[0],dy=scene.point[1]-last[1];
     const gain=10.5*drawing.size.arm*weight/Math.max(.1,Math.hypot(dx,dy));
     drawing={...drawing};
     for(const key of ['elbows','hands','fists']){
      const [near,far]=drawing[key],w=key==='elbows'?.46:1;
      drawing[key]=[[near[0]+dx*gain*w,near[1]+dy*gain*w],far];
     }
    }else drawing=impactDrawing(drawing,beat.hand,(beat.kind==='body'?.44:.34)*weight);
   }
   if(i===0&&skill.id==='double-jab'&&scene.response==='yield'&&age>=0&&age<2){
    const peak=beat===skill.beats[0] ? .36 : .54;
    drawing=impactDrawing(drawing,0,peak*(age===0?1:.30));
   }
   if(i===0&&bell&&beat.kind!=='upper'&&scene.response==='yield'&&age>=0&&age<2){
    const gain=beat.kind==='straight'?.34:beat.kind==='hook'?.44:.50;
    drawing=impactDrawing(drawing,beat.hand,gain*(age===0?1:.28));
   }
   if(i===0&&(skill.id==='shovel-hook'||skill.id==='double-level'||bellFinish)&&scene.response==='yield'&&age>=0&&age<2){
    const weight=age===0?1:.29;
    if(beat.kind==='body'||beat.kind==='hook'){
     const high=beat.kind==='hook',limit=high?3:2;
     drawing=impactDrawing(drawing,0,(high?.56:.40)*weight);
     // Carry the smear across the ribs or cheek even when the actors differ in height.
     for(const key of ['elbows','hands','fists']){
      const y=poses[i][key][0][1];
      drawing[key][0][1]=y+clamp(drawing[key][0][1]-y,-limit,limit)*weight;
     }
    }else{
     // Carry the wrist and its glove up the incoming arc while the elbow
     // trails behind. Scaling from the shoulder would stretch sideways.
     const lift=(bellFinish?22:15)*drawing.size.arm*weight,shift=(pt,t)=>[pt[0]+.28*lift*t,pt[1]-lift*t];
     drawing={...drawing,elbows:[drawing.elbows[0],shift(drawing.elbows[1],.34)],
      hands:[drawing.hands[0],shift(drawing.hands[1],1)],fists:[drawing.fists[0],shift(drawing.fists[1],1)]};
    }
   }
   if(i===0&&pivotSwing&&scene.response==='yield'&&age>=0&&age<2){
    // Accentuate the knuckles without stretching either arm segment through hitstop.
    drawing={...drawing,glove:drawing.glove*(age===0?1.24:1.08)};
   }
   const bodyAccent=skill.id==='body-shot'&&scene.response==='yield';
   if(i===0&&age>=0&&age<2&&(bodyAccent||skill.id==='one-two'||(spinning&&scene.response==='yield'))){
    const stretch=(bodyAccent ? .14 : spinning ? .12 : beat.hand===1 ? .24 : .17)*(age===0 ? 1 : .43);
    drawing=impactDrawing(drawing,beat.hand,stretch);
   }
   if(beat.kind==='suplex'&&scene.response==='yield'&&age>=0&&age<3){
    const hitIdx=skill.beats.indexOf(beat),finalHit=hitIdx===skill.beats.length-1;
    const amp=(finalHit?2.6:hitIdx===1?1.9:1.3)*(1-age*.32);
    const jx=(age%2===0?1:-1)*amp,jy=age===0?amp*.7:-amp*.35;
    if(i===1){
     const shift=pt=>[pt[0]+jx,Math.min(MAT_Y,pt[1]+jy)];
     drawing={...drawing,
      hip:shift(drawing.hip),head:shift(drawing.head),chin:shift(drawing.chin),
      shoulders:drawing.shoulders.map(shift),elbows:drawing.elbows.map(shift),
      hands:drawing.hands.map(shift),fists:drawing.fists.map(shift),
      roots:drawing.roots.map(shift),knees:drawing.knees.map(shift),
      ankles:drawing.ankles.map(shift),feet:drawing.feet.map(shift),
      soles:drawing.soles.map(fn=>(x,y)=>shift(fn(x,y))),
      belt:local(shift(drawing.hip),drawing.d,drawing.pelvis),
      squash:(drawing.squash??0)+(finalHit?.13:hitIdx===1?.09:.06)*(1-age*.35),
      expression:1
     };
    }else if(i===0){
     drawing={...drawing,squash:(drawing.squash??0)+(finalHit?.08:.04)*(1-age*.35)};
    }
   }
   if(skill.id==='knee-slide'&&(!scene.response||scene.response==='yield')&&age>=0&&age<2){
    const w=age===0?1:.36,pass=beat.kind==='pass',d=drawing.d;
    if(i===0){
     const dx=(pass?8.8:5.4)*w*d,dy=(pass?2.8:1.8)*w;
     drawing={...drawing,
      knees:[[drawing.knees[0][0]+dx,Math.min(MAT_Y-2.2,drawing.knees[0][1]+dy)],drawing.knees[1]],
      kneeDrive:Math.max(drawing.kneeDrive??0,(pass?1:.82)*w),
      squash:(drawing.squash??0)+(pass?.10:.06)*w,
      partScales:{...(drawing.partScales||{}),'knees/0':1+(pass?.24:.14)*w}
     };
    }else if(i===1){
     // Defender impact slam & rebound on BOTH Beat 0 (F26 wedge crash) and Beat 1 (F54 mat slam)!
     const slam=pass?(age===0?3.8:-1.5):(age===0?1.8:-.6);
     const recoilX=(pass?2.2:3.0)*w*d*-1;
     drawing={...drawing,
      head:[drawing.head[0]+recoilX,Math.min(MAT_Y-4,drawing.head[1]+slam)],
      squash:(drawing.squash??0)+(pass?.10:.06)*w,
      expression:1
     };
    }
   }
   if(i===0&&knee&&scene.response==='yield'&&age>=0&&age<2)drawing=kneeImpactDrawing(drawing,scene,age);
   if(i===0&&beat.kickTiming&&scene.response==='yield'&&age>=-1&&age<=1){
    const j=beat.hand,calf=beat.kind==='calf';
    const length=dist(drawing.roots[j],drawing.knees[j])+dist(drawing.knees[j],drawing.ankles[j]);
    // ~38% tighter than legacy 0.68/0.74 so low-kick & calf-kick keep crisp shin impact without 1.85x rubber overshoot past defender's back!
    const peak=(calf?.42:.45)*length;
    let reach=peak;
    if(age===-1){
     // A high passing shin can overlap the mark horizontally while daylight
     // still separates them. A low passing shin needs space in front of the mark.
     const impact=baseFrame(skill,beat.frame,sourceLooks,lead,ring).point,ankle=drawing.ankles[j];
     const clearance=3.5*drawing.size.leg;
     const above=!calf && Math.max(scene.point[1],ankle[1])<impact[1]-clearance;
     const remaining=(impact[0]-ankle[0])*drawing.d-2*drawing.size.leg;
     reach=above?.44*peak:clamp(remaining,0,.44*peak);
    }else if(age===1)reach=.36*peak;
    if(reach>0)drawing=kickImpactDrawing(drawing,j,scene.point,reach,calf);
   }
   drawings[i]=drawing;
  }
  // Universal Combat Expression Choreographer (ALL 12 signature fighters!):
  // Ensures attacker roars on committed power shots/finishes/submissions, defender grimaces on clean hits,
  // braces fiercely on guard blocks, fades to unconscious on deep chokes, and stays composed on evades.
  if(drawings.length>=2&&beat&&!scene.rush){
   const k=beat.kind,hold=beat.hold||2,resp=scene.response||'yield';
   const passiveKinds=new Set(['stepBack','slip','feint','dash','pivot','escape','check','parry']);
   const powerKinds=new Set(['hook','upper','backfist','elbow','jumpKnee','spinKick','axe','leapKick','slam','suplex','splash','pound','throw','lift','choke','lock']);
   const isLastBeat=beat===skill.beats.at(-1);
   const atk=drawings[0],def=drawings[1];
   if(atk&&atk.expression==null&&!atk.hurt&&!passiveKinds.has(k)){
    const isSub=k==='choke'||k==='lock';
    const commit=(beat.power||2)>=3||isLastBeat||powerKinds.has(k);
    const roarEnd=isSub?Math.max(24,hold):Math.max(6,hold+5);
    if(commit&&age>=-2&&age<=roarEnd){
     drawings[0]={...atk,expression:'fierce'};
    }
   }
   if(def&&def.expression==null&&!passiveKinds.has(k)){
    const isSub=k==='choke'||k==='lock';
    const nonDamage=new Set(['clinch','control','pass','roll','sweep','sprawl']);
    if(resp==='yield'){
     if(k==='choke'&&age>=18&&Math.abs(def.lean||0)>=70){
      drawings[1]={...def,expression:'unconscious'};
     }else if(isSub&&age>=0){
      drawings[1]={...def,expression:'hurt'};
     }else if(def.hurt||(!nonDamage.has(k)&&age>=0&&age<=Math.max(10,hold+8))){
      drawings[1]={...def,expression:'hurt'};
     }
    }else if(resp==='guard'&&age>=-1&&age<=Math.max(6,hold+5)){
     drawings[1]={...def,expression:'fierce'};
    }
   }
  }
  return drawings;
 }
 function render(out,skill,rawFrame,{fx=true,sketch=false,lead=0,demoBase=-1,baseWho=0,ring,flipStage=false,arena=0,world=false,arrival,stageBg=null,chromaKey=false}={}){
  if(skill.id==='ducking'&&ring?.duckNext&&rawFrame>=skill.count)
   return render(out,SKILLS[ring.duckNext],rawFrame-skill.count,{fx,sketch,lead,demoBase,baseWho,flipStage,arena,world,stageBg,chromaKey,ring:{duckArrival:true,rollStart:ring.rollStart}});
  if(skill.id==='rear-naked-choke'&&ring?.backRide)skill=SKILLS['back-take'];
  if(skill.id==='hip-escape'&&ring?.hipDemo){
   const shot=hipDemoShot(ring.hipDemo,rawFrame);
   return render(out,SKILLS[shot.id],shot.f,{fx,sketch,lead,demoBase,baseWho,flipStage,arena,world,stageBg,chromaKey,ring:shot.ring});
  }
  if(sideMove(skill.id)&&ring?.sideEnd==='link'&&ring.sideAge>=sideTiming.bridge){
   return render(out,SKILLS[ring.sideNext],ring.sideAge-sideTiming.bridge,
    {fx,sketch,lead,demoBase,baseWho,arena,world,stageBg,chromaKey,flipStage:!!flipStage!==(skill.id==='knee-slide'&&ring.sideNext==='armbar')});
  }
  let nextView,guardViewWeight;
  if(sideMove(skill.id)&&ring?.sideEnd==='link'){
   const sampler={width:640,height:320,getContext:()=>({drawImage(src,x,y,w,h){
    nextView={x:(x-(src.width===1280?320:0))/2,y:y/2,h:h/2};
   }})};
   render(sampler,SKILLS[ring.sideNext],0,{fx:false,sketch,lead,demoBase,baseWho,arena,world,flipStage:!!flipStage!==(skill.id==='knee-slide'&&ring.sideNext==='armbar')});
   guardViewWeight=clamp(ring.sideAge/sideTiming.bridge,0,1);
  }
  if(skill.id==='guard-pull'&&ring?.hipGuard){
   const hip=SKILLS['hip-escape'],denied=ring.response==='guard';
   const opts={fx,sketch,lead,demoBase,baseWho,flipStage,arena,world,stageBg,chromaKey};
   const source={...opts,ring:{guardArrival:ring.hipFromGuard}};
   if(rawFrame<=0||rawFrame>=hipEscape.guardEnd&&denied)return render(out,hip,hipEscape.branch,source);
   if(rawFrame>=hipEscape.guardEnd)return render(out,skill,skill.count-1,opts);
   // Hold the previous mat framing during the reach, then reveal the recovered guard.
   const sampleView=(move,at,options)=>{
    let view;
    render({width:640,height:320,getContext:()=>({drawImage(src,x,y,w,h){
     view={x:(x-(src.width===1280?320:0))/2,y:y/2,h:h/2};
    }})},move,at,options);
    return view;
   };
   const a=sampleView(hip,hipEscape.branch,source),b=denied?a:sampleView(skill,skill.count-1,opts);
   const t=clamp((rawFrame-8)/(hipEscape.guardEnd-8),0,1),u=t*t*(3-2*t);
   nextView={x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,h:a.h+(b.h-a.h)*u};
   guardViewWeight=1;
  }
  const guardNext=skill.id==='guard-pull'&&rawFrame>=skill.count&&ring?.guardNext;
  if(guardNext&&guardNext!=='stand'){
   const target=SKILLS[guardNext],end=skill.count-1+guardRoutes[guardNext].frames;
   const opts={fx,sketch,lead,demoBase,baseWho,arena,world,stageBg,chromaKey,flipStage:flipStage!==(guardNext==='armbar'),ring:arrivalRing(ring,Math.max(0,rawFrame-end))};
   if(rawFrame>=end)return render(out,target,rawFrame-end,opts);
   guardViewWeight=clamp((rawFrame-(end-14))/14,0,1);
   if(guardViewWeight>0){
    const probe={width:640,height:320,getContext:()=>({drawImage(src,x,y,w,h){
     nextView={x:(x-(src.width===1280?320:0))/2,y:y/2,h:h/2};
    }})};
    render(probe,target,0,opts);
   }
  }
  if(skill.id==='triangle-choke'&&ring?.triangleOutcome==='followup'&&ring.triangleRelease>=26){
   const next=SKILLS[ring.triangleNext??'spiral-pass'];
   if(next&&next.id!==skill.id)return render(out,next,ring.triangleRelease-26,{fx,sketch,lead,demoBase,baseWho,flipStage,arena,world,stageBg,chromaKey});
  }
  if(skill.id==='triangle-choke'&&ring?.triangleOutcome==='followup'&&ring.triangleRelease>8&&ring.triangleRelease<26){
   const next=SKILLS[ring.triangleNext??'spiral-pass'];
   if(next&&next.id!==skill.id){
    const sampler={width:640,height:320,getContext:()=>({drawImage(source,x,y,w,h){
     nextView={x:(x-(source.width===1280?320:0))/2,y:y/2,h:h/2};
    }})};
    render(sampler,next,0,{fx,sketch,lead,demoBase,baseWho,flipStage,arena,world});
   }
  }
  let sourceLooks=wardrobe.choices;
  if(skill.base==='common'&&BASE_IDS[demoBase]){
   sourceLooks=sourceLooks.map((look,i)=>i===baseWho?{...look,base:demoBase}:look);
  }
  const del=resolveStudioDelegate(skill,rawFrame,sourceLooks,lead,ring);
  const activeSkill=del?del.canonSkill:skill;
  const raw=del?null:baseFrame(skill,rawFrame,sourceLooks,lead,ring);
  const edit=del?null:drawingEdit(skill,raw.f,ring);
  const scene=del?del.scene:specialDrawing(skill,finishDrawing(skill,raw,edit,ring),ring),{f,beat,poses}=scene;
  const dodge=activeSkill.id==='slip-cross'||activeSkill.id==='weave-counter';
  const bell=activeSkill.id==='midnight-bell';
  const route=activeSkill.beats[0].routeInk!==undefined;
  const quietHold=del?false:(sideMove(activeSkill.id)&&(ring?.sideEnd||ring?.response==='guard')||!!ring?.backRide||activeSkill.id==='armbar'||activeSkill.id==='triangle-choke'&&(ring?.triangleAge>=0||ring?.triangleRelease>=0||ring?.response==='guard')
   ||activeSkill.id==='rear-naked-choke'&&(ring?.rearAge>=0||ring?.response==='guard'));
  const effects=(del?true:f>=0)&&fx&&!sketch&&!quietHold&&!((dodge||bell||route||activeSkill.id==='ducking'||activeSkill.id==='dempsey-roll'||activeSkill.base==='wrestling'||activeSkill.base==='jiujitsu'||activeSkill.id==='scramble-rise')&&reducedMotion.matches);
  const rush=scene.rush;
  const lab=skill.rushFX??{boost:true,warp:true,impact:true};
  const rushFX=rush&&effects&&!reducedMotion.matches&&!chromaKey;
  const ohtaniFX=scene.ohtani&&effects&&!reducedMotion.matches&&!chromaKey;
  const showImpact=scene.ohtani?ohtaniFX&&lab.impact:!rush||rushFX&&lab.impact;
  if(rush&&!showImpact)scene.impactFrame=null;
  const lens=lensFor(del?del.lensSkill:skill,lead,scene.looks,sourceLooks);
  const hitEffects=effects&&(!scene.response||scene.response==='yield')&&(!scene.ohtani||showImpact);
  ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
  const activeBg=stageBg||bg;
  if(chromaKey){ctx.fillStyle='#00ff00';ctx.fillRect(0,0,320,160);}
  else if(sketch){ctx.fillStyle='#dfcdb6';ctx.fillRect(0,0,320,160);ctx.fillStyle='#b6a791';ctx.fillRect(0,MAT_Y,320,1);}
  else if(activeBg){ctx.drawImage(activeBg,0,0,320,160);}
  const fromKick=ring?.settled?null:ring?.fromKick;
  const previousView=fromKick?.viewport;
  const tailFrame=fromKick?fromKick.frame+f:0;
  const tail=effects&&fromKick&&tailFrame<=fromKick.skill.hit+22
   ?frame(fromKick.skill,tailFrame,sourceLooks,lead,{response:fromKick.response}):null;
  const cameraBlend=previousView?clamp(f/8,0,1):1;
  const roll=skill.id==='dempsey-roll';
  // Octagon cage is already handcrafted into octagon_ufc335.png (skip wireframe drawCage overlap!)
  ctx.save();
  const mirrored=Boolean(lead)!==flipStage;
  if(mirrored){ctx.translate(320,0);ctx.scale(-1,1);}
  const shift=roll?0:(world?boutShift:fenceShift)(poses,mirrored?-arena:arena);
  if(shift)ctx.translate(shift,0);
  const offsets=arrival&&poses.map((p,i)=>{
   const canonical=p.hip[0]+shift,physical=mirrored?320-canonical:canonical;
   return (mirrored?-1:1)*arrivalOffset(physical,arrival.x[i?1-lead:lead],rawFrame,arrival.contact);
  });
  if(!chromaKey){
   if(effects&&scene.nuclearPreDarken>0){
    const [fx0,fy0]=scene.nuclearFist??scene.point;
    const vg=ctx.createRadialGradient(fx0,fy0,10,fx0,fy0,175);
    vg.addColorStop(0,`rgba(18,7,4,${(scene.nuclearPreDarken*.14).toFixed(3)})`);
    vg.addColorStop(.52,`rgba(7,5,14,${(scene.nuclearPreDarken*.56).toFixed(3)})`);
    vg.addColorStop(1,`rgba(3,3,8,${Math.min(.88,scene.nuclearPreDarken*1.12).toFixed(3)})`);
    ctx.save();ctx.fillStyle=vg;ctx.fillRect(0,0,320,160);ctx.restore();
   }
   if(tail&&tail.response==='yield')arenaAccent(ctx,fromKick.skill,tail);
   if(rush){
    if(scene.night&&!sketch&&!chromaKey)nightArena(ctx,scene,rushFX&&lab.impact);
    if(!sketch&&scene.ga)earthFence(ctx,scene.ga);
    if(!sketch&&!scene.report&&scene.cheetah==null)rushPost(ctx,f);
    if(scene.second&&rushFX&&lab.impact&&!sketch&&!scene.impactFrame&&f>=5){
     // Re-draw only the sprinter, from actual retained joints. No trail
     // behind a planted fighter, past a direction change, or across the tap.
     const mid=frame(skill,f-2,sourceLooks,lead,ring),past=frame(skill,f-5,sourceLooks,lead,ring);
     for(const [slot,now] of poses.entries()){
      if(rush.drive && (slot===0||rush.drive.t>0))continue;
      const dx=now.hip[0]-mid.poses[slot].hip[0];
      if(Math.abs(dx)<8||dx*(mid.poses[slot].hip[0]-past.poses[slot].hip[0])<=0||now.matContact)continue;
      for(const [echo,opacity] of [[past,.18],[mid,.33]]){
       if(echo.poses[slot].d!==now.d)continue;
       ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
       drawActor(ink,slot?1-lead:lead,echo.looks[slot],echo.poses[slot]);
       ink.globalCompositeOperation='source-atop';ink.globalAlpha=.72;
       ink.fillStyle=slot?'#73ddff':'#ff5432';ink.fillRect(0,0,320,160);ink.restore();
       ctx.save();ctx.globalAlpha=opacity*Math.min(1,(Math.abs(dx)-8)/6);ctx.drawImage(ghost,0,0,320,160);ctx.restore();
      }
     }
    }
    if(rushFX&&lab.impact)rushBack(ctx,scene,at=>frame(skill,at,sourceLooks,lead,ring));
    if(scene.night&&rushFX&&lab.impact&&!sketch){
     if(rush.pmLeg)contactBack(ctx,scene);
     nightWind(ctx,scene,at=>frame(skill,at,sourceLooks,lead,ring));
    }
   }else if(hitEffects||(effects&&scene.impactFrame?.mode))arenaAccent(ctx,skill,scene);
   if(!(effects&&scene.impactFrame?.mode==='bw_invert'))drawPoseShadows(ctx,offsets?poses.map((p,i)=>movePose(p,offsets[i])):poses,sketch);
  }
  if(effects&&!sketch&&!chromaKey&&!reducedMotion.matches&&scene.dhkArt)drawDhkMyth(ctx,poses,scene.dhkArt,f);
  if(effects||(f<0&&scene.landingMarks&&fx&&!sketch&&!reducedMotion.matches))drawLanding(ctx,scene.landingMarks??lens.marks,f);
  const spinning=skill.id==='spinning-backfist',knee=skill.id==='knee-strike';
  const pivotSwing=(skill.id==='check-hook'||skill.id==='poatan-seuk-ppak'||skill.id==='poatan-calf-hook')&&beat.kind==='hook';
  const rushFinish=skill.id==='rope-break'&&beat.kind==='hook';
  const bellFinish=(bell||skill.id==='pavlovich-sledge-blitz')&&beat.kind==='upper';
  const shortEcho=spinning||knee||pivotSwing||rushFinish||bellFinish||skill.id==='dempsey-roll'||skill.id==='pavlovich-piston-cross';
  const tackleShot=skill.id==='ground-pound'&&beat.kind==='shoot'&&f===beat.frame;
  const suppressEcho=skill.id.startsWith('sig-bruce-')||rush||scene.impactFrame?.mode==='bw_invert';
  if(effects&&!roll&&!suppressEcho&&(tackleShot||((rapid.has(beat.kind)||rushFinish||bellFinish)&&f>=beat.frame-(shortEcho?2:7)&&f<=beat.frame+(shortEcho?0:2)))){
   const echo=frame(skill,Math.max(beat.start,f-(shortEcho||tackleShot?1:5)),sourceLooks,lead,ring);
   ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
   drawActor(ink,lead,echo.looks[0],echo.poses[0]);
   ink.globalCompositeOperation='source-atop';ink.globalAlpha=.73;ink.fillStyle=tones[skill.base];ink.fillRect(0,0,320,160);ink.globalAlpha=1;ink.globalCompositeOperation='source-over';
   ctx.globalAlpha=tackleShot?.42:knee?.38:skill.tier>=3?.34:.24;ctx.drawImage(ghost,0,0,320,160);ctx.globalAlpha=1;
  }
  if(effects&&(beat.kind==='splash'||beat.kind==='suplex')){
   const first=skill.beats[0],failed=scene.response!=='yield';
   const takeoffs=[33,71,98],leg=skill.beats.indexOf(beat);
   const airborne=f>=takeoffs[leg]&&f<=beat.frame+2&&(!failed||f<=first.frame+2)&&poses[0].feet.every(q=>q[1]<132);
   const throwing=beat.kind==='suplex';
   if(throwing?(!failed&&f>=beat.frame-(leg===2?10:6)&&f<=beat.frame+1):airborne){
    const myth=skill.tier===6;
    const trails=throwing&&myth
     ?(leg===2?[[6,'#3a257c',.20],[4,'#8b52de',.30],[2,'#6de6f7',.40],[1,'#ffe9a6',.48]]
      :leg===1?[[5,'#483696',.22],[3,'#8e64dc',.32],[1,'#84ecfa',.42]]
      :[[4,'#4a3e94',.20],[2,'#7fd4ec',.34]])
     :(myth?[[9,'#483f98',.19],[6,'#9569d7',.30],[3,'#b8e7ff',.40]]:[[4,'#99493f',.19],[2,'#f6ae60',.30]]);
    for(const [delay,color,alpha] of trails){
     const echo=frame(skill,Math.max(0,f-delay),sourceLooks,lead,ring);
     ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
     if(throwing)drawActor(ink,1-lead,echo.looks[1],echo.poses[1]);
     drawActor(ink,lead,echo.looks[0],echo.poses[0]);
     ink.globalCompositeOperation='source-in';ink.fillStyle=color;ink.fillRect(0,0,320,160);ink.restore();
     ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(ghost,0,0,320,160);ctx.restore();
    }
   }
  }
  if(effects&&(dodge||roll||skill.id==='ducking'))drawDodgeEchoes(skill,scene,sourceLooks,lead,ring);
  if(hitEffects&&isMythicCustom(skill.id)){
   const spec=skill.id==='phantom-cross'&&f>=26&&f<=34?[[4,'#4d1422',.18],[3,'#a82438',.26],[2,'#e63946',.34],[1,'#ffd6cf',.46]]
    :skill.id==='showtime-kick'&&f>=23&&f<=48?[[4,'#2d62a8',.16],[2,'#46d9f0',.26],[1,'#ff8ce0',.36]]
    :skill.id==='eclipse-wheel'&&f>=35&&f<=58?[[4,'#452d8a',.20],[2,'#a47ef2',.32],[1,'#e6e0ff',.44]]
    :skill.id==='ouroboros-chain'&&((f>=16&&f<=35)||(f>=58&&f<=74))?[[3,'#1a6b58',.22],[1,'#6ff2c4',.38]]
    :skill.id==='asura-plum'&&((f>=29&&f<=34)||(f>=45&&f<=50)||(f>=64&&f<=75))?[[3,'#7a2220',.22],[1,'#ffb24d',.38]]
    :skill.id==='titan-powerbomb'&&f>=55&&f<=65?[[3,'#6b351e',.20],[1,'#ffbd59',.36]]
    :skill.id==='chronos-liver'&&((f>=30&&f<=36)||(f>=62&&f<=71))?[[4,'#14285c',.20],[2,'#3b82f6',.32],[1,'#e0f4ff',.46]]
    :skill.id==='valkyrie-thunder'&&f>=36&&f<=61?[[5,'#1e3a8a',.18],[3,'#38bdf8',.28],[2,'#fde047',.38],[1,'#ffffff',.48]]
    :skill.id==='mirage-knee'&&((f>=24&&f<=42)||(f>=52&&f<=62))?[[4,'#365314',.20],[2,'#a3e635',.32],[1,'#fef08a',.46]]
    :skill.id==='garuda-cartwheel'&&((f>=18&&f<=36)||(f>=50&&f<=62))?[[4,'#115e59',.20],[2,'#2dd4bf',.32],[1,'#fde68a',.46]]
    :skill.id==='iron-wolf-smash'&&((f>=38&&f<=50)||(f>=94&&f<=103))?[[3,'#1e3a5f',.22],[1,'#bae6fd',.40]]
    :skill.id==='abyss-heelhook'&&((f>=12&&f<=26)||(f>=34&&f<=46))?[[4,'#31105c',.20],[2,'#a855f7',.32],[1,'#e0f2fe',.44]]
    :skill.id==='typhoon-gazelle'&&((f>=30&&f<=37)||(f>=58&&f<=66))?[[4,'#7f1d1d',.18],[2,'#f43f5e',.30],[1,'#fef08a',.44]]
    :skill.id==='colossus-german'&&((f>=34&&f<=49)||(f>=73&&f<=82))?[[3,'#78350f',.20],[1,'#fde68a',.38]]
    :skill.id==='phantom-tornado'&&((f>=30&&f<=41)||(f>=53&&f<=67))?[[4,'#31105c',.18],[2,'#22d3ee',.30],[1,'#e9d5ff',.44]]
    :skill.id==='leviathan-crucifix'&&(f>=14&&f<=38)?[[3,'#134e4a',.20],[1,'#5eead4',.36]]
    :skill.id==='tempest-question'&&(f>=53&&f<=62)?[[4,'#1e3a8a',.18],[2,'#38bdf8',.30],[1,'#fde047',.44]]
    :skill.id==='indra-tiger-knee'&&((f>=33&&f<=39)||(f>=50&&f<=63))?[[4,'#7c2d12',.18],[2,'#f97316',.30],[1,'#fef08a',.44]]
    :skill.afterimage?.windows?.some(([a,b])=>f>=a&&f<=b)?skill.afterimage.trails:null;
   if(spec){
    const both=skill.id==='titan-powerbomb'||skill.id==='ouroboros-chain'||(skill.id==='iron-wolf-smash'&&f<=50)||skill.id==='colossus-german'||Boolean(skill.afterimage?.both);
    for(const [delay,color,alpha] of spec){
     const echo=frame(skill,Math.max(0,f-delay),sourceLooks,lead,ring);
     ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
     if(both)drawActor(ink,1-lead,echo.looks[1],echo.poses[1]);
     drawActor(ink,lead,echo.looks[0],echo.poses[0]);
     ink.globalCompositeOperation='source-atop';ink.globalAlpha=.73;ink.fillStyle=color;ink.fillRect(0,0,320,160);ink.restore();
     ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(ghost,0,0,320,160);ctx.restore();
    }
   }
  }
  if(effects&&!suppressEcho&&scene.customAfterimages?.length){
   // Opt-in per-fighter colored flash-step afterimages (e.g. Stickman Overdrive: Slot 0 Cyan vs Slot 1 Crimson-Gold!)
   for(const {slot,delay,color,alpha} of scene.customAfterimages){
    const echo=frame(skill,Math.max(0,f-delay),sourceLooks,lead,ring);
    if(!echo?.poses?.[slot])continue;
    ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
    drawActor(ink,slot===0?lead:1-lead,echo.looks[slot],echo.poses[slot]);
    ink.globalCompositeOperation='source-atop';ink.globalAlpha=.76;ink.fillStyle=color;ink.fillRect(0,0,320,160);ink.restore();
    ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(ghost,0,0,320,160);ctx.restore();
   }
  }
  if(effects&&skill.id==='knee-slide'&&(!scene.response||scene.response==='yield')){
   const dt=f-beat.frame;
   if((beat.kind==='pass'&&dt>=-2&&dt<=0)||(beat.kind==='control'&&dt>=-1&&dt<=0)){
    const delays=beat.kind==='pass'?[[2,'#2f8e82',.28],[1,'#8ed8be',.42]]:[[1,'#52b8a3',.32]];
    for(const [delay,color,alpha] of delays){
     const echo=frame(skill,Math.max(0,f-delay),sourceLooks,lead,ring);
     ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
     drawActor(ink,lead,echo.looks[0],echo.poses[0]);
     ink.globalCompositeOperation='source-in';ink.fillStyle=color;ink.fillRect(0,0,320,160);ink.restore();
     ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(ghost,0,0,320,160);ctx.restore();
    }
   }
  }
  const fxFrame=del?(scene.sigF??f):f;
  const gilt=effects&&!chromaKey&&!reducedMotion.matches&&skill.id.startsWith('sig-bruce-');
  const goldCue=gilt&&pickBeat(skill.beats,fxFrame);
  const leeAt=k=>k===fxFrame?poses[0]:frame(skill,k,sourceLooks,lead,ring).poses[0];
  if(tail)drawSkillFX(ctx,'back',fromKick.skill,tail.beat,tail.f,tail);
  if(scene.ohtani){
   if(ohtaniFX&&lab.impact)ohtaniBack(ctx,scene.ohtani);
  }else if(gilt){
   if(goldCue&&fxFrame<=goldCue.frame+2)goldWake(ctx,leeAt,goldCue,fxFrame,lab.boost&&(ring?.response||scene.response)!=='evade',lab.impact);
  }else if(effects&&!rush)drawSkillFX(ctx,'back',skill,beat,fxFrame,scene);
  if(f<0&&scene.entryImpact&&fx&&!sketch&&!reducedMotion.matches){
   drawSkillFX(ctx,'back',skill,{kind:'entrySlam',frame:scene.entryImpact.frame,power:2},f,{...scene,point:scene.entryImpact.point});
  }
  const visible={left:320,right:0,top:160,bottom:0};
  const age=fxFrame-beat.frame;
  // Squash both drawings about the same patch of mat. Their grip and the
  // grounded edge stay together during the two exposed collision drawings.
  let squash=0;
  if(skill.id==='ground-pound'&&beat.kind==='slam')squash=age===0?.36:age===1?.13:0;
  if(skill.id==='titan-powerbomb'&&beat.kind==='slam'&&hitEffects&&age>=0&&age<3)squash=[.25,.12,.04][age];
  if(skill.id==='asura-plum'&&beat.kind==='elbow'&&hitEffects&&age>=0&&age<2)squash=[.11,.04][age];
  if(skill.id==='ouroboros-chain'&&hitEffects&&f>=38&&f<=39)squash=f===38?.12:.05;
  if(skill.id==='iron-wolf-smash'&&hitEffects&&((beat.kind==='slam'&&age>=0&&age<3)||(beat.kind==='pound'&&beat.frame>=95&&age>=0&&age<3)))squash=[.20,.09,.03][age];
  if(skill.id==='valkyrie-thunder'&&beat.kind==='axe'&&hitEffects&&age>=0&&age<3)squash=[.17,.08,.02][age];
  if(skill.id==='abyss-heelhook'&&beat.kind==='trip'&&hitEffects&&age>=0&&age<3)squash=[.15,.07,.02][age];
  if(skill.id==='mirage-knee'&&hitEffects&&f>=23&&f<=24)squash=f===23?.09:.03;
  if(skill.id==='colossus-german'&&beat.kind==='slam'&&hitEffects&&age>=0&&age<3)squash=beat.frame>=70?[.24,.11,.04][age]:[.19,.08,.03][age];
  if(skill.id==='leviathan-crucifix'&&beat.kind==='trip'&&hitEffects&&age>=0&&age<3)squash=[.14,.06,.02][age];
  if(skill.id==='indra-tiger-knee'&&beat.kind==='elbow'&&beat.frame>=55&&hitEffects&&age>=0&&age<3)squash=[.16,.07,.02][age];
  if(skill.slamFrames?.length&&hitEffects){
   for(const sf of skill.slamFrames){
    const dt=fxFrame-sf;
    if(dt>=0&&dt<3)squash=Math.max(squash,[.19,.08,.03][dt]);
   }
  }
  if(skill.id==='knee-slide'&&hitEffects&&age>=0&&age<2){
   squash=beat.kind==='pass'?(age===0?.11:.04):(age===0?.045:0);
  }
  if(beat.kind==='suplex'&&hitEffects&&age>=0&&age<3){
   const hitIdx=skill.beats.indexOf(beat),finalHit=hitIdx===skill.beats.length-1;
   const curve=finalHit?[.27,.16,.07]:hitIdx===1?[.19,.11,.05]:[.14,.08,.03];
   squash=curve[age];
  }else if(beat.kind==='splash'&&hitEffects&&age>=0&&age<3)squash=[.12,.075,.035][age]*(beat.power/4);
  const spread=1+squash*.51;
  if(squash){
   ctx.save();ctx.translate(scene.point[0],MAT_Y);ctx.scale(spread,1-squash);ctx.translate(-scene.point[0],-MAT_Y);
  }
  let drawings=del?scene.poses:specialDrawing(skill,finishDrawing(skill,{...raw,poses:drawingPoses(skill,raw,sourceLooks,lead,ring)},edit,ring),ring).poses;
  if(rushFX&&lab.boost)drawings=rushDrawing(drawings,rush);
  if(ohtaniFX&&lab.boost)drawings=ohtaniBoost(drawings,scene.ohtani);
  if(offsets)drawings=drawings.map((p,i)=>movePose(p,offsets[i]));
  if(rushFX&&lab.impact&&rush.pmLeg&&!sketch){
   contactEdge(ctx,ink,ghost,scene,i=>drawActor(ink,i===0?lead:1-lead,scene.looks[i],drawings[i]),[0,1]);
  }
  // Wave 2 Sakuga: 1px pure-white rim-silhouette glow behind active striker + Sakurai hitstop micro-jitter on active victim!
  // Supports bidirectional 2-way duel scenes via `scene.hitVictim` (1 = B hit [default], 0 = A hit, 'both' = simultaneous clash!).
  const vSlot=scene.hitVictim??1;
  const imMode=effects?scene.impactFrame?.mode:null;
  if(effects&&scene.impactFrame){
   const im=scene.impactFrame;
   if(im.phase===0||imMode==='crimson_void'||imMode==='cyan_void'){
    const rimSlots=vSlot==='both'?[0,1]:[1-vSlot];
    ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
    for(const rs of rimSlots)drawActor(ink,rs===0?lead:1-lead,scene.looks[rs],drawings[rs]);
    ink.globalCompositeOperation='source-in';ink.fillStyle=im.rim||'#ffffff';ink.fillRect(0,0,320,160);ink.restore();
    ctx.save();ctx.globalAlpha=(imMode==='crimson_void'||imMode==='cyan_void')?.95:.88;
    ctx.drawImage(ghost,1.4,0,320,160);ctx.drawImage(ghost,-1.2,-0.8,320,160);
    if(imMode==='ink_void'){
     ink.save();ink.setTransform(2,0,0,2,0,0);ink.globalCompositeOperation='source-in';ink.fillStyle=im.accent||'#f97316';ink.fillRect(0,0,320,160);ink.restore();
     ctx.globalAlpha=.72;ctx.drawImage(ghost,-1.8,0.8,320,160);
    }
    ctx.restore();
   }
   const jx=rush?0:im.phase===0?2.0:imMode==='bw_invert'?-1.8:(imMode==='crimson_void'||imMode==='cyan_void')?1.5:-1.2;
   const jy=rush?0:im.phase===0?-1.0:imMode==='bw_invert'?.9:(imMode==='crimson_void'||imMode==='cyan_void')?-.7:.7;
   if(vSlot==='both')drawings=[movePose(drawings[0],-jx,jy),movePose(drawings[1],jx,jy)];
   else if(vSlot===0)drawings=[movePose(drawings[0],-jx,jy),drawings[1]];
   else drawings=[drawings[0],movePose(drawings[1],jx,jy)];
  }else if(effects&&scene.hitstopJitter){
   // Sustained Sakurai hitstop micro-vibration during extended dramatic impact dwell (F+2..F+4)!
   const jt=scene.hitstopJitter;
   if(vSlot==='both')drawings=[movePose(drawings[0],-jt,jt*-.45),movePose(drawings[1],jt,jt*-.45)];
   else if(vSlot===0)drawings=[movePose(drawings[0],-jt,jt*-.45),drawings[1]];
   else drawings=[drawings[0],movePose(drawings[1],jt,jt*-.45)];
  }
  // Pure-Animation Game Juice: 1F directional hit-compression squash + crisp 2F Neo-Geo hit-flash pulse on active victim!
  const dSq=scene.defenderSquash;
  const sigStrikeHit=hitEffects&&(skill.id.startsWith('sig-')||skill.id.startsWith('duel-'))&&beat&&beat.power>=3&&!['feint','slip','clinch','control','choke','lock'].includes(beat.kind);
  const autoFlash=sigStrikeHit?(age===0?.52:age===1?.24:0):0;
  const dFlash=effects&&showImpact?Math.max(scene.defenderFlash||0,autoFlash):0;
  const drawSlot=(slot,parts)=>{
   if(drawings[slot]&&drawings[slot].hairWavePhase==null)drawings[slot].hairWavePhase=Math.max(0,f)*0.24;
   const isVictim=(vSlot==='both')||(slot===vSlot);
   const whoId=slot===0?lead:1-lead;
   // ★ Opt-in Yutaka Nakamura 1-Frame Negative Impact Silhouette (`bw_invert`: pure jet-black ink fighters on white manga paper!)
   if(imMode==='bw_invert'&&drawings[slot]){
    const b=drawings[slot],px=b.hip[0],py=Math.min(MAT_Y,b.hip[1]+16);
    ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
    if(isVictim&&dSq){ink.translate(px,py);ink.scale(dSq.sx,dSq.sy);ink.translate(-px,-py);}
    drawActor(ink,whoId,scene.looks[slot],drawings[slot],undefined,visible,parts);
    if(scene.impactFrame?.dual){
     ink.globalCompositeOperation='source-in';ink.fillStyle=slot===0?(scene.impactFrame.accentL||'#0284c7'):(scene.impactFrame.accentR||'#e11d48');ink.fillRect(0,0,320,160);
     ctx.save();ctx.globalAlpha=.92;ctx.drawImage(ghost,slot===0?-1.5:1.5,0,320,160);ctx.restore();
    }else if(!isVictim){
     const ac=scene.impactFrame?.accent;
     ink.globalCompositeOperation='source-in';ink.fillStyle=ac==='#38bdf8'?'#0284c7':(ac==='#10b981'||ac==='#059669')?'#059669':'#ef4444';ink.fillRect(0,0,320,160);
     ctx.save();ctx.globalAlpha=.92;ctx.drawImage(ghost,scene.impactFrame?.dir===-1?-1.5:1.5,0,320,160);ctx.restore();
    }
    ink.globalCompositeOperation='source-in';ink.fillStyle='#05050a';ink.fillRect(0,0,320,160);ink.restore();
    ctx.save();ctx.globalAlpha=1;ctx.drawImage(ghost,0,0,320,160);ctx.restore();
    return;
   }
   if(isVictim&&drawings[slot]){
    const b=drawings[slot],px=b.hip[0],py=Math.min(MAT_Y,b.hip[1]+16);
    if(dSq){
     ctx.save();ctx.translate(px,py);ctx.scale(dSq.sx,dSq.sy);ctx.translate(-px,-py);
     drawActor(ctx,whoId,scene.looks[slot],drawings[slot],undefined,visible,parts);
     ctx.restore();
    }else{
     drawActor(ctx,whoId,scene.looks[slot],drawings[slot],undefined,visible,parts);
    }
    if(dFlash>0.02&&(parts===undefined||parts===63)){
     ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
     if(dSq){ink.translate(px,py);ink.scale(dSq.sx,dSq.sy);ink.translate(-px,-py);}
     drawActor(ink,whoId,scene.looks[slot],drawings[slot]);
     ink.globalCompositeOperation='source-in';
     ink.fillStyle=scene.defenderFlashColor||'#fff8dc';
     ink.fillRect(0,0,320,160);ink.restore();
     ctx.save();ctx.globalAlpha=dFlash;ctx.drawImage(ghost,0,0,320,160);ctx.restore();
    }
    return;
   }
   drawActor(ctx,whoId,scene.looks[slot],drawings[slot],undefined,visible,parts);
   if((imMode==='crimson_void'||imMode==='cyan_void')&&!isVictim&&drawings[slot]&&(parts===undefined||parts===63)){
    ink.save();ink.setTransform(2,0,0,2,0,0);ink.clearRect(0,0,320,160);ink.imageSmoothingEnabled=false;
    drawActor(ink,whoId,scene.looks[slot],drawings[slot]);
    ink.globalCompositeOperation='source-in';ink.fillStyle=imMode==='cyan_void'?'#041830':'#1c040a';ink.fillRect(0,0,320,160);ink.restore();
    ctx.save();ctx.globalAlpha=.50;ctx.drawImage(ghost,0,0,320,160);ctx.restore();
   }
  };
  if(scene.layers){
   for(const [slot,parts] of scene.layers)drawSlot(slot,parts);
  }else{
   for(const i of scene.order||[1,0])drawSlot(i,undefined);
  }
  if(squash){
   ctx.restore();
   for(const side of ['left','right'])visible[side]=scene.point[0]+(visible[side]-scene.point[0])*spread;
   for(const side of ['top','bottom'])visible[side]=MAT_Y+(visible[side]-MAT_Y)*(1-squash);
  }
  if(tail)drawSkillFX(ctx,'front',fromKick.skill,tail.beat,tail.f,tail);
  if(fx&&!sketch&&!reducedMotion.matches&&scene.entryGrip){
   const {point:[x,y],age}=scene.entryGrip,r=4+age*2;
   ctx.save();ctx.globalAlpha=1-age*.22;ctx.fillStyle='#e9d6a4';
   for(const side of [-1,1])ctx.fillRect(Math.round(x+side*r),Math.round(y-3-age),2,1);
   ctx.fillRect(Math.round(x+1),Math.round(y-r),1,2);ctx.restore();
  }
  if(effects&&scene.sweep&&!reducedMotion.matches){
   // A tight tapered arc stops at the planted paw. Only its last quarter remains on contact.
   const {side,age}=scene.sweep, [x,y]=scene.point, d=poses[0].d;
   ctx.save();
   ctx.globalAlpha=age<0?.82:age===0?.54:.17;
   for(let j=0;j<3;j++){
    const reach=(age===0?33:age<0?17:19)-j*4;
    ctx.fillStyle=['#ffc74a','#fff5d3','#ff8427'][j];
    for(let k=1;k<=reach;k++){
     const t=k/reach, px=x-d*(k+3), py=y+side*(j*3.4+2+(1-Math.cos(1.59*t))*(age===0?24:13));
     const thick=1+Math.round(Math.sin(Math.PI*t)*(j===1?1.8:1));
     ctx.fillRect(Math.round(px),Math.round(py),1.5,thick);
    }
   }
   ctx.restore();
  }
  if(rush){
   if(scene.ga){
     earthDetail(ctx,scene);
     if(scene.ga.palm&&!sketch)crownPalm(ctx,scene,rushFX&&lab.impact);
     if(scene.ga.impact!=null&&!scene.second&&rushFX&&lab.impact&&!sketch)earthFX(ctx,scene);
   }
   if(rushFX&&lab.impact&&rush.pmLeg&&!sketch&&rush.t>=-6&&rush.t<=0)
    nightWind(ctx,scene,at=>frame(skill,at,sourceLooks,lead,ring),true);
   if(rushFX&&lab.warp)rushWarp(ctx,ink,scene);
   if(rushFX&&lab.impact){
    if(rush.pmLeg&&!scene.impactFrame&&!sketch)contactFront(ctx,scene);
    else{
     rushFront(ctx,scene);
     if(scene.night&&!sketch)nightImpact(ctx,scene);
    }
   }
  }else if(scene.ohtani){
   if(ohtaniFX&&lab.warp){
    // Warp samples the actual canvas, even for a mirrored blue corner or a fence shift.
    const [x,y]=scene.ohtani.aim,stageX=x+shift;
    const aim=[mirrored?320-stageX:stageX,y];
    ctx.save();ctx.setTransform(2,0,0,2,0,0);
    rushWarp(ctx,ink,{rush:{t:scene.ohtani.t,reply:scene.ohtani.reply,aim,dir:mirrored?-1:1,weight:.54}});
    ctx.restore();
   }
   if(ohtaniFX&&lab.impact)ohtaniFront(ctx,scene.ohtani);
  }else if(gilt){
   if(goldCue&&fxFrame>=goldCue.frame){
    const t=fxFrame-goldCue.frame,pt=beatPoint(leeAt(goldCue.frame),goldCue);
    const reply=ring?.response||scene.response||'yield';
    if(lab.warp&&t<5&&reply==='yield'){
     const x=pt[0]+shift;
     ctx.save();ctx.setTransform(2,0,0,2,0,0);
     rushWarp(ctx,ink,{rush:{t,reply,aim:[mirrored?320-x:x,pt[1]],dir:mirrored?-1:1,weight:goldCue.power>=4?.7:.43}});
     ctx.restore();
    }
    if(lab.impact)goldHit(ctx,pt,goldCue,t,reply,poses[0].d,lab.boost);
   }
  }else if(effects)drawSkillFX(ctx,'front',skill,beat,fxFrame,scene);
  if(f<0&&scene.entryImpact&&fx&&!sketch&&!reducedMotion.matches){
   drawSkillFX(ctx,'front',skill,{kind:'entrySlam',frame:scene.entryImpact.frame,power:2},f,{...scene,point:scene.entryImpact.point});
  }
  if(effects&&skill.id==='dempsey-roll'){
   for(const hit of skill.beats){
    const age=f-hit.frame;
    if(age<0||age>21)continue;
    const contact=frame(skill,hit.frame,sourceLooks,lead,ring);
    if(contact.response==='yield')drawRollSweat(ctx,contact.point,hit,age,hit===skill.beats.at(-1));
   }
  }
  if(scene.releaseTrail&&fx&&!sketch&&!reducedMotion.matches){
   const [from,to]=scene.releaseTrail;
   ctx.strokeStyle='#ffedc7';ctx.lineWidth=.8;
   ctx.beginPath();
   for(const [a,b,dy] of [[.17,.58,-2],[.42,.70,1]]){
    const tail=mix(from,to,a),tip=mix(from,to,b);
    ctx.moveTo(Math.round(tail[0]),Math.round(tail[1]+dy));
    ctx.lineTo(Math.round(tip[0]),Math.round(tip[1]+dy));
   }
   ctx.stroke();
  }
  ctx.restore();
  const entryCam=f<0&&scene.entryImpact&&fx&&!sketch&&!reducedMotion.matches?skillCamera(skill,{kind:'entrySlam',frame:scene.entryImpact.frame,power:2},f):null;
  const camera=hitEffects&&!rush?skillCamera(skill,beat,fxFrame):(entryCam??{zoom:0,dx:0,dy:0});
  const lensFrame=ring?.guardArrival?Math.max(skill.hit+40,f):skill.id==='triangle-choke'&&ring?.triangleAge>=0&&!(ring.triangleRelease>=0)?skill.hit:f;
  let push=clamp((lensFrame-lens.groundStart)/33,0,1);push=push*push*(3-2*push);
  const enter=clamp((lensFrame-28)/34,0,1),establish=lens.entryWide+(lens.wide-lens.entryWide)*enter*enter*(3-2*enter);
  let baseH=establish+(lens.closeH-establish)*push;
  const sideShot=sideMove(skill.id),settle=clamp((lensFrame-21)/34,0,1);
  const sidePan=settle*settle*(3-2*settle);
  if(effects&&scene.framing&&!reducedMotion.matches)baseH/=1+scene.framing;
  if(sideShot)baseH+=(Math.min(baseH,81)-baseH)*sidePan;
  // Keep the authored camera until a painted extremity or the equipped hair
  // would cross the frame. Shift the crop before reducing the impact zoom.
  if(effects&&!reducedMotion.matches&&scene.dhkArt?.style==='cicada'&&scene.dhkArt.clean){
   const span=clamp((f-24)/12,0,1)*clamp((120-f)/10,0,1);
   visible.top=Math.min(visible.top,poses[0].shoulders[0][1]-54*span);
   visible.bottom=Math.max(visible.bottom,146*span);
  }
  const left=clamp(Math.floor(visible.left),0,320),right=clamp(Math.ceil(visible.right),0,320);
  const top=clamp(Math.floor(visible.top)-4,0,160),bottom=clamp(Math.ceil(visible.bottom),0,160);
  let h=clamp(Math.max(Math.round(baseH/(1+camera.zoom*.28)),bottom-top,Math.ceil((right-left)/2)),78,160),w=h*2;
  let follow=clamp((lensFrame-lens.followStart)/34,0,1);follow=follow*follow*(3-2*follow);
  const middle=lens.middle+(lens.closeX-lens.middle)*follow+(ring?.guardArrival?guardArrivalOffset(skill.id):0);
  let x=clamp(Math.round(middle-w/2+camera.dx),Math.max(0,right-w),Math.min(left,320-w));
  if(sideShot){
   const center=163+(skill.id==='arm-triangle'?33:21)*sidePan;
   x=clamp(Math.round(center-w/2+camera.dx),Math.max(0,right-w),Math.min(left,320-w));
  }
  if(roll)x=clamp(Math.round((poses[0].hip[0]+poses[1].hip[0]-w)/2+camera.dx),0,320-w);
  else if(scene.ring)x=clamp(Math.round((poses[0].hip[0]+poses[1].hip[0]-w)/2+camera.dx),right-w,left);
  else if(skill.id==='uppercut'||route)x=clamp(Math.round((poses[0].hip[0]+poses[1].hip[0]-w)/2+camera.dx),Math.max(0,right-w),Math.min(left,320-w));
  if(mirrored)x=320-w-x;
  let y=clamp(Math.round(MAT_Y+10-h+camera.dy),Math.max(0,bottom-h),Math.min(top,160-h));
  if(sideMove(skill.id)&&(ring?.sideEnd==='escape'||ring?.response==='guard')){
   const age=ring.sideEnd==='escape'?ring.sideAge:f-skill.beats[0].frame;
   if(age>5){
    const wide=Math.max(h,110),center=(poses[0].hip[0]+poses[1].hip[0])/2;
    nextView={h:wide,x:clamp((mirrored?320-center:center)-wide,0,320-2*wide),y:150-wide};
    guardViewWeight=clamp((age-5)/24,0,1);
   }
  }
  if(ring?.duckArrival&&f>=0&&f<15){
   const duck=SKILLS.ducking,anchor=frame(duck,duck.count-1,sourceLooks,lead);
   const view=lensFor(duck,lead,anchor.looks,sourceLooks),wide=view.wide;
   const startX=Math.round((mirrored?320-view.middle:view.middle)-wide),t=f/15,weight=t*t*(3-2*t);
   x=Math.round(startX+(x-startX)*weight);y=Math.round((MAT_Y+10-wide)*(1-weight)+y*weight);
   h=Math.round(wide+(h-wide)*weight);w=2*h;
  }
  if(nextView){
   const t=guardViewWeight??(ring.triangleRelease-8)/18,weight=t*t*(3-2*t);
   x=Math.round(x+(nextView.x-x)*weight);y=Math.round(y+(nextView.y-y)*weight);
   h=Math.round(h+(nextView.h-h)*weight);w=2*h;
  }
  if(previousView&&cameraBlend<1){
   const a=cameraBlend*cameraBlend*(3-2*cameraBlend);
   x=Math.round(previousView.x+(x-previousView.x)*a);
   y=Math.round(previousView.y+(y-previousView.y)*a);
   h=Math.round(previousView.h+(h-previousView.h)*a);w=2*h;
  }
  if(shift)x=clamp(Math.round(x+(mirrored?-shift:shift)),0,320-w);
  if(rush){
   const shot=scene.report?(showImpact?(rush.pmLeg&&!sketch?contactLens(scene,scene.report):scene.report):{center:160,h:160}):scene.cheetah!=null?{center:(poses[0].hip[0]+poses[1].hip[0])*.5,
     h:showImpact?126-Math.round(6*Math.sin(f*.038)):160}:rushCamera(f,showImpact);
   h=clamp(Math.max(shot.h,bottom-top+3,Math.ceil((right-left+6)*.5)),90,160);w=h*2;
   x=clamp(Math.round(shot.center-h),Math.max(0,right-w),Math.min(left,320-w));
   if(mirrored)x=320-w-x;
   y=clamp(151-h+(shot.y||0),Math.max(0,bottom-h),Math.min(top,160-h));
  }
  const dst=out.getContext('2d');dst.imageSmoothingEnabled=false;
  if(scene.ring){
   if(chromaKey){apronCtx.fillStyle='#00ff00';apronCtx.fillRect(0,0,1280,320);}
   apronCtx.drawImage(stage,320,0);
   drawPixelView(dst,apron,320+x*2,y*2,w*2,h*2,out.width,out.height);
   return {...scene.ring,remaining:Math.max(0,scene.ring.room-(poses[1].hip[0]-scene.ring.defenderX)),
    focus:x+w/2,positions:poses.map(p=>mirrored?320-p.hip[0]:p.hip[0])};
  }
  drawPixelView(dst,stage,x*2,y*2,w*2,h*2,out.width,out.height);
  if(scene.night&&rushFX&&lab.impact&&!sketch)nightCinema(dst,scene,wardrobe,drawActor,at=>frame(skill,at,sourceLooks,lead,ring),lead);
  if(scene.ga?.palm&&showImpact&&!sketch&&!chromaKey)crownDetail(dst,stage,out,scene,mirrored);
  if(scene.ga?.hold&&showImpact&&!sketch&&!chromaKey)earthMacro(dst,stage,out,scene.ga,mirrored);
  if(scene.cheetah!=null&&scene.cheetah<7&&rushFX&&lab.impact&&!scene.impactFrame&&(ring?.response??'yield')==='yield')cheetahTitles(dst,out.width,out.height,scene.cheetah,f);
  if(scene.screenContact && scene.point){
   // Same camera, translation and reflection as the stage draw above. Overlay uses 320x160 design units.
   const cx=scene.point[0]+shift;
   return {response:scene.response,viewport:{x,y,h},contact:[((mirrored?320-cx:cx)-x)*160/h,(scene.point[1]-y)*160/h]};
  }
  if(scene.response)return {response:scene.outcome??scene.response,viewport:{x,y,h}};
 }
 return {frame,editorFrame,render};
}
