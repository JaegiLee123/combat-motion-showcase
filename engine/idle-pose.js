import {dist,fitRest,joint,KNUCKLE,local} from './build.js?v=20261212_181123_codex';
import {adjustRigPose,rigFor} from './body-rig.js?v=20261212_181123_codex';
import {BASE_IDS} from './wardrobe.js?v=20261212_181123_codex';
import {signatureId,TYSON,NGANNOU,OHTANI,SILVERBACK,BAEKDU,DONG_HYUN_KIM,YOON,PEREIRA,PAVLOVICH,JON_JONES,KANG_HODONG,EDDIE_HALL,SHAQ,ASPINALL,OLIVEIRA,LOPES,ATLAS,YUJIRO,MADONGSEOK,BRUCE_LEE,HWANG_INSU,MICHEL_PEREIRA,ADULT_GON,KIM_JONG_UN,TRUMP,ADESANYA,PARK_JUNYONG,CARLOS_PRATES,MICHAEL_MORALES,ILIA_TOPURIA,ISLAM_MAKHACHEV,KHABIB_NURMAGOMEDOV,CONOR_MCGREGOR,CIRYL_GANE,ENGINEAI_T800,UNITREE_H1_2,ENGINEAI_SE01,APOLLO,FIGURE_02,OPTIMUS,DIGIT,WALKER_S2,UNITREE_G1,ONE_X_NEO,AMECA,isHumanoidRobotId} from './signature-looks.js?v=20261212_181123_codex';
import {boxingGuardFrame} from './pose-editor/runtime.js?v=20261212_181123_codex';

export function idleFrameRate(look,defaultRate=60){
 const id=signatureId(look);
 // Prime/asynchronous fighter rhythms so opponents NEVER bounce in robotic sync!
 if(id===DONG_HYUN_KIM)return 47;
 if(id===BAEKDU)return 39;
 if(id===SILVERBACK||id===OHTANI)return 30;
 if(id===PEREIRA)return 46;    // Icy, calm Moai stalking cadence
 if(id===OLIVEIRA)return 50;   // Measured Chute Boxe Muay Thai forward march cadence
 if(id===ASPINALL)return 56;   // Fast light-heavy SSC elastic bounce cadence
 if(id===LOPES)return 57;      // Explosive Entram pocket bounce cadence
 if(id===PAVLOVICH)return 58;  // Heavier, tighter predatory forward pulse
 if(id===JON_JONES||id===SHAQ)return 52;
 if(id===KANG_HODONG||id===EDDIE_HALL)return 48;
 if(id===YUJIRO)return 44;    // Heavy, menacing apex-predator Ogre stalking cadence
 if(id===MADONGSEOK)return 49; // Heavy 108kg boxer-detective stalking rhythm (asynchronous vs dummy/roster!)
 if(id===BRUCE_LEE)return 59;  // Razor-sharp Jeet Kune Do Bai Jong elastic fencing bounce cadence
 if(id===HWANG_INSU)return 51; // ROAD FC Middleweight Champion explosive kickboxing-MMA stalking rhythm (asynchronous!)
 if(id===MICHEL_PEREIRA)return 53; // Demolidor Capoeira-Karate elastic ginga rhythm (prime 53fps -> asynchronous vs Hwang 51 / Dummy 60!)
 if(id===ADULT_GON)return 43;      // Adult Gon eerie chilling stillness & roaring Nen hair wave cadence (prime 43fps!)
 if(id===KIM_JONG_UN)return 41;    // Heavy 135kg proud inspection-stance breathing & slow authoritative nod (prime 41fps!)
 if(id===TRUMP)return 47;          // Tall 190cm rally Accordion-Hands rhythmic executive cadence (prime 47fps -> async vs Kim 41!)
 if(id===ADESANYA)return 53;       // Tall 193cm Stylebender elastic kickboxer shoulder-feint cadence (prime 53fps -> async vs Pereira 46!)
 if(id===PARK_JUNYONG)return 49;   // Compact 183cm Iron Turtle relentless pressure-boxer high-shell cadence (49fps -> async vs Adesanya 53 / Hwang 51!)
 if(id===CARLOS_PRATES)return 55;  // Tall 185cm · 78" reach Muay Thai sniper relaxed long-guard cadence (55fps -> async vs Park 49 / Adesanya 53 / Dummy 60!)
 if(id===MICHAEL_MORALES)return 59; // Explosive 183cm · 79" reach Entram Gym boxing-judo bounce cadence (prime 59fps -> async vs Prates 55 / Dummy 60 / Park 49!)
 if(id===ILIA_TOPURIA)return 51;    // Compact 170cm · 69" El Matador pressurized boxing V-step & micro shoulder-roll cadence (51fps -> async vs Oliveira 50 / Dummy 60 / Morales 59!)
 if(id===ISLAM_MAKHACHEV)return 47; // Calm 178cm · 70.5" Dagestani Combat Sambo predator cadence (prime 47fps -> async vs Topuria 51 / Oliveira 50 / Pereira 46 / Dummy 60!)
 if(id===KHABIB_NURMAGOMEDOV)return 53; // Relentless 178cm · 70" "The Eagle" forward-pressured Dagestani wrestling-overhand cadence (prime 53fps -> async vs Makhachev 47 / Topuria 51 / Oliveira 50 / Dummy 60!)
 if(id===CONOR_MCGREGOR)return 59;      // Elastic 175cm · 74" "The Notorious" bladed karate-boxing spring cadence (prime 59fps -> async vs Khabib 53 / Makhachev 47 / Topuria 51 / Dummy 60!)
 if(id===CIRYL_GANE)return 53;          // "Heavyweight Moving Like a Featherweight" 193cm · 112kg elastic Muay Thai bounce cadence (prime 53fps -> async vs Ngannou 60 / Aspinall 56 / Jones 52 / Pereira 46!)
 if(id===ATLAS)return 53;      // 1kHz ZMP rotary precision cadence
 if(id===ENGINEAI_T800)return 58; // High-torque 450Nm combat mech sharp readiness
 if(id===UNITREE_H1_2)return 47;  // Heavy 360Nm kickboxer cadence
 if(id===ENGINEAI_SE01)return 55; // E2E natural human-gait fluid rhythm
 if(id===APOLLO)return 43;        // Heavy 73kg industrial press steady cadence
 if(id===FIGURE_02)return 51;     // Minimal-drift BMW stealth assembly cadence
 if(id===OPTIMUS)return 49;       // Poised 22-DoF precision servo cadence
 if(id===DIGIT)return 54;         // Nimble avian crane-leg balance cadence
 if(id===WALKER_S2)return 45;     // Dual-battery industrial guard cadence
 if(id===UNITREE_G1)return 61;    // Energetic 132cm CMG ring mini-boxer bounce
 if(id===ONE_X_NEO)return 41;     // Gentle domestic soft-tendon breathing
 if(id===AMECA)return 37;         // Slow theatrical studio conversational poise
 return defaultRate;
}

function loadCurve(phase,start,peak,end){
 const t=Math.max(0,Math.min((phase-start)/(peak-start),(end-phase)/(end-peak)));
 return t*t*(3-2*t);
}

// World-space displacement of a bone's tip when the bone turns about its base.
function turnDelta(base,tip,angle){
 const x=tip[0]-base[0],y=tip[1]-base[1],s=Math.sin(angle),c=Math.cos(angle)-1;
 return [x*c-y*s,x*s+y*c];
}
function waggleBat(p,look,phase){
 if(phase===0||phase===1)return;
 const rest=adjustRigPose(p,rigFor(look)),pivot=rest.hands[0];
 // One loose wrist roll, a smaller check, then a quiet return to ready.
 const degrees=-5.8*loadCurve(phase,0,.18,.43)+3.2*loadCurve(phase,.20,.39,.63)
  -2.5*loadCurve(phase,.46,.63,.85)+.9*loadCurve(phase,.69,.81,.98);
 const angle=p.d*degrees*Math.PI/180;
 const breath=loadCurve(phase,0,.43,1),load=loadCurve(phase,.025,.34,.91);
 const shift=-p.d*.55*load,drop=.70*load,gripLift=.86*breath;
 for(let j=0;j<2;j++){
  // Rotate both edited grips in the same frame as the bat, then solve the
  // elbows against those planted hand positions using the artist's arm lengths.
  const shoulder=rest.shoulders[j],elbow=rest.elbows[j],wrist=rest.hands[j];
  const [wx,wy]=turnDelta(pivot,wrist,angle),[fx,fy]=turnDelta(pivot,rest.fists[j],angle);
  const shoulderLift=(j?.50:.78)*breath;
  const socket=[shoulder[0]+shift,shoulder[1]-shoulderLift],handle=[wrist[0]+shift+wx,wrist[1]-gripLift+wy];
  const bend=joint(socket,handle,shoulder,elbow,wrist,1);
  p.shoulders[j]=[p.shoulders[j][0]+shift,p.shoulders[j][1]-shoulderLift];
  p.elbows[j]=[p.elbows[j][0]+(bend[0]-elbow[0]),p.elbows[j][1]+(bend[1]-elbow[1])];
  p.hands[j]=[p.hands[j][0]+shift+wx,p.hands[j][1]-gripLift+wy];
  p.fists[j]=[p.fists[j][0]+shift+fx,p.fists[j][1]-gripLift+fy];
  p.fistAngles[j]+=degrees;
  p.roots[j]=[p.roots[j][0]+shift,p.roots[j][1]+drop];
  p.knees[j]=[p.knees[j][0]+shift*(j?.72:.27),p.knees[j][1]+drop*.48];
 }
 p.hip=[p.hip[0]+shift,p.hip[1]+drop];p.belt=local(p.hip,p.d,p.pelvis);
 p.ribExpansion=.34*breath;
 const rise=.79*loadCurve(phase,.035,.47,1)-.28*drop;
 p.breathHeadRise=rise;p.head=[p.head[0],p.head[1]-rise];p.chin=[p.chin[0],p.chin[1]-rise];
}

function braceSilverback(p,look,phase){
 const rest=adjustRigPose(p,rigFor(look));
 const nearLoad=loadCurve(phase,0,.32,.84),farLoad=loadCurve(phase,.06,.44,.93);
 const hindLoad=loadCurve(phase,.08,.56,.99),scale=Math.max(.8,Math.min(1.25,p.size.torso));
 const drop=1.85*scale;
 for(let j=0;j<2;j++){
  const wrist=rest.hands[j],elbow=rest.elbows[j],shoulder=rest.shoulders[j];
  // Wind each forearm around its planted glove, keeping the artist's elbow bend.
  const side=Math.sign((wrist[0]-shoulder[0])*(elbow[1]-shoulder[1])-(wrist[1]-shoulder[1])*(elbow[0]-shoulder[0]))||p.d;
  const angle=-side*(j?6.4*farLoad:8.8*nearLoad)*Math.PI/180;
  const [ex,ey]=turnDelta(wrist,elbow,angle),[sx,sy]=turnDelta(elbow,shoulder,-.72*angle);
  p.elbows[j]=[p.elbows[j][0]+ex,p.elbows[j][1]+ey];
  p.shoulders[j]=[p.shoulders[j][0]+ex+sx,p.shoulders[j][1]+ey+sy];

  // Find the loaded knee on the edited leg before easing into the pose.
  // This also keeps a straightened custom knee from snapping on its first cel.
  const root=rest.roots[j],knee=rest.knees[j],ankle=rest.ankles[j];
  const bent=joint([root[0],root[1]+drop],ankle,root,knee,ankle,1);
  p.knees[j]=[p.knees[j][0]+(bent[0]-knee[0])*hindLoad,p.knees[j][1]+(bent[1]-knee[1])*hindLoad];
  p.roots[j]=[p.roots[j][0],p.roots[j][1]+drop*hindLoad];
 }
 p.hip=[p.hip[0],p.hip[1]+drop*hindLoad];
 p.belt=local(p.hip,p.d,p.pelvis);
 p.ribExpansion=loadCurve(phase,0,.40,.92);
 const rise=scale*(1.8*loadCurve(phase,.07,.47,.98)-.6*hindLoad);
 p.breathHeadRise=rise;
 p.head=[p.head[0],p.head[1]-rise];
 p.chin=[p.chin[0],p.chin[1]-rise];
}

function breatheInGuard(p,id,phase){
 const tucked=id===TYSON;
 const breath=loadCurve(phase,0,.43,1),settle=loadCurve(phase,.035,.55,1);
 const dip=(tucked?.90:.53)*settle;
 const chestRise=(tucked?.78:1.08)*breath,headRise=(tucked?.66:.91)*loadCurve(phase,.035,.47,1)-dip*.35;
 p.hip=[p.hip[0],p.hip[1]+dip];p.belt=local(p.hip,p.d,p.pelvis);
 p.ribExpansion=breath*(tucked?.40:.50);p.breathHeadRise=headRise;
 p.head=[p.head[0],p.head[1]-headRise];p.chin=[p.chin[0],p.chin[1]-headRise];
 for(const j of [0,1]){
  const reach=p.d*(tucked?.22:j?.72:.26)*breath;
  p.roots[j]=[p.roots[j][0],p.roots[j][1]+dip];
  p.knees[j]=[p.knees[j][0]+p.d*(j?-.22:.22)*settle,p.knees[j][1]+dip*.46];
  p.shoulders[j]=[p.shoulders[j][0],p.shoulders[j][1]-chestRise];
  p.elbows[j]=[p.elbows[j][0]+reach*.5,p.elbows[j][1]-chestRise*.65];
  const lift=headRise*.88+.36*breath;
  p.hands[j]=[p.hands[j][0]+reach,p.hands[j][1]-lift];
  p.fists[j]=[p.fists[j][0]+reach,p.fists[j][1]-lift];
 }
}

// Alex "Poatan" Pereira dedicated signature stance animation (v2):
//   - Tall upright Moai posture with unobstructed icy stone-faced gaze
//   - Hierarchical phase lag: Pelvis (0%) -> Rib/Shoulder (+6%) -> Low lead radar bait (+12%) & Rear cheek check (+16%)
//   - Iconic FULL-LENGTH LOW LEAD LEFT HAND (j=1) doing unmistakable relaxed radar micro-feints (rigid 2-bone IK)
//   - Anchored front ball-of-foot with rhythmic GLORY kickboxing heel lightness (0px foot slide)
function poatanStalkingStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);                                   // 38:62 asymmetric inhale-exhale
 const shiftBack=loadCurve(phase,.10,.44,.88);                            // smooth rear-leg stalking weight coil
 const shLag=loadCurve((phase+.94)%1,.04,.42,.92);                        // +6% hierarchical shoulder/chest follow
 const leadProbe=loadCurve((phase+.88)%1,.04,.28,.76);                    // +12% phase-lagged low lead-hand radar feint
 const rearCheck=loadCurve((phase+.84)%1,.08,.44,.88);                    // +16% phase-lagged rear cheek parry pulse
 const footLight=loadCurve(phase,.18,.44,.72);                            // rhythmic front-heel lightness (ball anchored!)

 const hipDx=-d*1.45*shiftBack, hipDy=.65*shiftBack;
 const chestRise=.95*breath, headRise=.58*shLag-hipDy*.22;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.44*breath;
 p.breathHeadRise=headRise;
 // Laser-locked stoic Moai head — minimal vertical drift, icy deadpan stare!
 p.head=[p.head[0]+hipDx*.32,p.head[1]-headRise];
 p.chin=[p.chin[0]+hipDx*.32,p.chin[1]-headRise];
 p.expression=0; // Icy deadpan stone-faced Moai gaze

 // Rear leg absorbs quiet stalk weight; lead ball stays planted on mat while heel rises lightly
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+d*.75*footLight+hipDx*.42,p.knees[0][1]-1.35*footLight+hipDy*.35];
 p.knees[1]=[p.knees[1][0]+hipDx*.62,p.knees[1][1]+hipDy*.52];
 if(footLight>.02){
  // Pivot strictly around planted ball (u=4) so ball never hovers above mat while heel lifts naturally!
  const heelLift=2.0*footLight;
  const origSole=p.soles[0];
  p.soles[0]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-heelLift*w)];};
  p.ankles[0]=p.soles[0](-1.45,-4.9);
  p.feet[0]=p.soles[0](0,0);
 }

 // Exact rigid 2-bone IK for BOTH arms (0% bone-length stretch, unobstructed face!)
 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Hand (j=0): clean cheek/jaw anchor + subtle parry check (never covers nose/mouth!)
 p.shoulders[0]=[origSh[0][0]+hipDx*.68,origSh[0][1]-chestRise*.85];
 const h0Goal=[origH[0][0]+hipDx*.45+d*1.2*rearCheck,origH[0][1]-chestRise*.60-1.4*rearCheck];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=-26-5.5*rearCheck;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Left Hand (j=1): ICONIC LOW POATAN RADAR BAIT — relaxed low solar-plexus feint wave!
 p.shoulders[1]=[origSh[1][0]+hipDx*.55+d*.75*leadProbe,origSh[1][1]-chestRise*.72];
 const h1Goal=[origH[1][0]+d*5.2*leadProbe,origH[1][1]-2.4*leadProbe+1.05*shiftBack];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=-14-8.5*leadProbe;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
}

// Sergei Pavlovich dedicated signature stance animation (v2):
//   - Wide heavy-planted Russian heavyweight stance (flat anchored front foot — classic calf-kick target!)
//   - Hierarchical phase lag: Heavy hip sink (0%) -> Chest breath (+5%) -> 84" rapid pawing jab (+10%) -> Rear sledge coil (+14%)
//   - Clear unobstructed fierce gaze (rear glove framed beside jaw, never covering mouth/nose)
function pavlovichStalkingStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.40,1);                                   // Heavy 40:60 powerhouse breathing
 const marchSink=loadCurve(phase,.06,.48,.94);                            // Grounded forward heavyweight pressure pulse
 const shLag=loadCurve((phase+.95)%1,.04,.44,.92);                        // +5% hierarchical shoulder/head lag
 const pawSnap=loadCurve((phase+.90)%1,.02,.24,.70);                      // Fast 22% snap out -> slow 78% draw back 84" pawing jab!
 const coilRear=loadCurve((phase+.86)%1,.10,.46,.90);                     // +14% coiled rear sledgehammer tension

 const hipDx=d*1.35*marchSink, hipDy=1.15*marchSink;
 const chestRise=1.15*breath, headRise=.78*shLag-hipDy*.32;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.54*breath;
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+hipDx*.62,p.head[1]-headRise+.30*marchSink];
 p.chin=[p.chin[0]+hipDx*.62,p.chin[1]-headRise+.30*marchSink];

 // Heavy anchored wide knees — both feet stay flat planted on mat!
 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0]+hipDx,p.roots[j][1]+hipDy];
  p.knees[j]=[p.knees[j][0]+hipDx*(j?.45:.62)+d*(j?-.24:.32)*marchSink,p.knees[j][1]+hipDy*.54];
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Hand (j=0): tight jaw/ear boxing guard, unobstructed fierce face!
 p.shoulders[0]=[origSh[0][0]+hipDx*.48-d*.45*coilRear,origSh[0][1]-chestRise*.78];
 const h0Goal=[origH[0][0]+hipDx*.42-d*.95*coilRear,origH[0][1]-chestRise*.65-.95*coilRear];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=-28+4.0*coilRear;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // 84-Inch Lead Left Hand (j=1): unmistakable long high-chest/eye pawing piston probe!
 p.shoulders[1]=[origSh[1][0]+hipDx*.72+d*1.25*pawSnap,origSh[1][1]-chestRise*.70];
 const h1Goal=[origH[1][0]+d*6.0*pawSnap,origH[1][1]-chestRise*.50-1.35*pawSnap];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=-8-6.5*pawSnap;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
}

// Yujiro Hanma ("The Ogre") dedicated signature stance animation (Reference Photos 1 & 3 — Iconic Y-Wing Predator Spread):
//   - Iconic wide-open diagonal upward Y-wing arms spread (~30°..34°) with wide-open clawing hands (`handGrip=0.96`),
//     puffed chest/lats (`ribExpansion`), forward-tilted intimidating predator head & Ogre smirk (0% face occlusion!)
//   - Hierarchical phase lag: Grounded predator root (0%) -> Demon-Back rib swell (+6%) -> Cold head poise (+10%)
//     -> Outstretched Y-wing arm surge (+14% lead / +18% rear)
//   - Exact 2-bone length-preserving IK on BOTH arms (0% bone-length stretch, 0° inverted elbow, 0px foot slide!)
function yujiroOgreStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.40,1);                                   // 40:60 heavy Demon-Back predator inhale-exhale
 const rootSink=loadCurve(phase,.08,.48,.92);                             // Subtle grounded predator coil (both feet flat!)
 const shLag=loadCurve((phase+.94)%1,.04,.44,.92);                        // +6% hierarchical shoulder/chest expansion
 const headLag=loadCurve((phase+.90)%1,.06,.48,.94);                      // +10% arrogant predatory chin tuck poise
 const leadWing=loadCurve((phase+.86)%1,.04,.38,.86);                     // +14% outstretched lead Y-wing claw pulse
 const rearWing=loadCurve((phase+.82)%1,.08,.44,.90);                     // +18% outstretched rear Y-wing claw pulse

 const hipDx=d*.85*rootSink, hipDy=1.15*rootSink;
 const chestRise=1.25*breath, headRise=.55*headLag-hipDy*.22;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.lean=(p.lean||2)+3.2+1.2*rootSink;
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.88+.62*breath; // Massive Photo-1/3 apex-predator chest & lat flare!
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+hipDx*.45+d*.9,p.head[1]-headRise+.45*rootSink];
 p.chin=[p.chin[0]+hipDx*.45+d*.9,p.chin[1]-headRise+.45*rootSink];
 p.angle=(p.angle||0)+4.5; // Menacing tucked-chin predator grin looking straight through opponent
 p.expression=0;

 // Both feet stay 100% anchored flat on mat; muscular knees absorb subtle predator weight shift
 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0]+hipDx,p.roots[j][1]+hipDy];
  p.knees[j]=[p.knees[j][0]+hipDx*(j?.45:.60)+d*(j?-.26:.32)*rootSink,p.knees[j][1]+hipDy*.52];
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Helper: exact 2-bone length-preserving Y-wing arm placement (elbow sits subtly below diagonal line -> heroic ~163° wingspan!)
 const placeWingArm=(j,sh,dirX,angDeg,wingPulse)=>{
  const uLen=dist(origSh[j],origEl[j]), lLen=dist(origEl[j],origH[j]);
  const span=(uLen+lLen)*(.925+.025*wingPulse);
  const rad=angDeg*Math.PI/180;
  const vx=dirX*Math.cos(rad), vy=-Math.sin(rad); // vy < 0 (diagonally UPWARD!)
  const ha=[sh[0]+vx*span, sh[1]+vy*span];
  const along=(uLen*uLen-lLen*lLen+span*span)/(2*span);
  const bend=Math.sqrt(Math.max(0,uLen*uLen-along*along));
  // Perpendicular pointing downward-outward (`py > 0`) keeps elbow naturally under the diagonal line on BOTH sides!
  const px=-dirX*Math.sin(rad)*0+Math.abs(vy)*dirX, py=Math.abs(vx);
  const norm=Math.hypot(px,py)||1;
  const el=[sh[0]+vx*along+(px/norm)*bend, sh[1]+vy*along+(py/norm)*bend];
  p.elbows[j]=el;
  p.hands[j]=ha;
  // Open clawing hand extended crisply outward (subtle predatory arch without drooping wrist!)
  const clawDeg=dirX*d>0 ? (-4-3*wingPulse) : (-176+3*wingPulse);
  p.fistAngles[j]=clawDeg;
  p.fists[j]=local(ha,d,clawDeg)(KNUCKLE*(j?.94:.98)*p.glove,0);
 };

 // Rear Arm (j=0, viewer-left): Flung wide BACK & DIAGONALLY UPWARD (~32° Y-wing + open predator claw!)
 p.shoulders[0]=[origSh[0][0]+hipDx*.45-d*(1.2+.5*rearWing), origSh[0][1]-chestRise*.85];
 placeWingArm(0, p.shoulders[0], -d, 31+3.2*rearWing, rearWing);

 // Lead Arm (j=1, viewer-right): Flung wide FORWARD & DIAGONALLY UPWARD (~31° Y-wing + open predator claw!)
 p.shoulders[1]=[origSh[1][0]+hipDx*.55+d*(1.4+.5*leadWing), origSh[1][1]-chestRise*.80];
 placeWingArm(1, p.shoulders[1], d, 30+3.2*leadWing, leadWing);

 // Wide-open predatory clawing hands on BOTH arms (`handGrip=0.96`) + crisp proportional hand scale!
 p.handGrip=[0.96, 0.96];
 p.partScales={...(p.partScales||{}), 'shoulders/1': 1.08, 'elbows/1': 1.08, 'hands/0': 1.04, 'hands/1': 1.12};
}

// Ma Dong-seok (마동석 · 괴물형사 마석도) dedicated signature boxing pressure stance:
//   - Wide grounded 108kg heavyweight boxing base (0px foot slide, unobstructed charismatic face!)
//   - Hierarchical phase lag: Heavy pelvis rock (0%) -> Broad trap/shoulder heave (+5%)
//     -> Rear 21-inch granite right fist cocked roll (+11%) -> Casual lead-hand distance probe/beckon (+15%)
//   - Rigid 2-bone IK on BOTH arms (0% bone-length stretch, zero dead hold, asymmetric 40:60 powerhouse breath!)
function maDongSeokStalkingStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.40,1);                                   // 40:60 asymmetric heavyweight breath
 const rockIn=loadCurve(phase,.08,.46,.92);                               // Heavy intimidating forward pressure rock
 const shLag=loadCurve((phase+.95)%1,.05,.44,.92);                        // +5% hierarchical shoulder/chest roll
 const rearRoll=loadCurve((phase+.89)%1,.06,.36,.84);                     // +11% rear granite fist tightening/cocking pulse
 const leadBeckon=loadCurve((phase+.85)%1,.04,.26,.72);                   // +15% casual lead-hand probe ("이리 와봐")

 const hipDx=d*1.30*rockIn, hipDy=1.10*rockIn;
 const chestRise=1.18*breath, headRise=.72*shLag-hipDy*.30;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.58*breath;
 p.breathHeadRise=headRise;
 // Rock-steady intimidating gaze locked onto opponent (minimal bob, 0% hand occlusion!)
 p.head=[p.head[0]+hipDx*.52,p.head[1]-headRise+.24*rockIn];
 p.chin=[p.chin[0]+hipDx*.52,p.chin[1]-headRise+.24*rockIn];
 p.expression=0;

 // Both feet stay 100% planted flat on mat (0px slide), knees absorb heavy forward weight transfer
 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0]+hipDx,p.roots[j][1]+hipDy];
  p.knees[j]=[p.knees[j][0]+hipDx*(j?.44:.60)+d*(j?-.22:.30)*rockIn,p.knees[j][1]+hipDy*.52];
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Hand (j=0): 21-inch granite fist cocked tight at jaw-chest line with subtle heavy shoulder roll
 p.shoulders[0]=[origSh[0][0]+hipDx*.46-d*.60*rearRoll,origSh[0][1]-chestRise*.82];
 const h0Goal=[origH[0][0]+hipDx*.38-d*1.15*rearRoll,origH[0][1]-chestRise*.55-1.10*rearRoll];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=-22+5.0*rearRoll;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.95*p.glove,0);

 // Lead Left Hand (j=1): Heavy relaxed distance probe ("진실의 방" open-to-fist casual beckon!)
 p.shoulders[1]=[origSh[1][0]+hipDx*.68+d*1.10*leadBeckon,origSh[1][1]-chestRise*.72];
 const h1Goal=[origH[1][0]+d*4.8*leadBeckon,origH[1][1]-chestRise*.45-1.50*leadBeckon+.85*rockIn];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=-10-7.0*leadBeckon;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.93*p.glove,0);
 p.handGrip=[0,0.45*leadBeckon];
}

// Hwang In-su (황인수 · ROAD FC 8대 미들급 챔피언 · 원펀맨) dedicated kickboxing-MMA signature stance:
//   - Athletic 182cm/92kg squared kickboxing-MMA orthodox base (0px horizontal foot slide, unobstructed fierce face!)
//   - Hierarchical phase lag: Pelvis bounce/load (0%) -> Shoulder/chest breath (+6%)
//     -> Coiled "One-Punch" rear right glove tension pulse (+11%) -> Lead left range-finder & calf-kick feint (+15%)
//   - Subtle rhythmic rear-heel lightness (max 1.6px lift on strictly anchored ball -> 0px slide, explosive spring readiness!)
//   - Rigid 2-bone IK on BOTH arms (`joint`), asymmetric 40:60 combat breath, zero dead hold!
function hwangInSuStrikerStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.40,1);                                   // 40:60 asymmetric fighter breath
 const spring=loadCurve(phase,.06,.34,.70)+.48*loadCurve(phase,.62,.82,.98); // Heavy ROAD FC kickboxer stalking pulse
 const shLag=loadCurve((phase+.94)%1,.04,.42,.92);                        // +6% hierarchical shoulder/chest lag
 const rearCock=loadCurve((phase+.89)%1,.08,.38,.86);                     // +11% rear right one-punch fist tension roll
 const leadProbe=loadCurve((phase+.84)%1,.04,.22,.64);                    // +16% sharp lead glove distance probe
 const rearHeel=loadCurve(phase,.10,.34,.66);                             // Subtle rear heel spring on anchored ball

 const hipDx=d*1.45*(spring-.38), hipDy=1.15*spring+.38*breath;
 const chestRise=1.12*breath, headRise=.60*shLag-hipDy*.28;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.lean=(p.lean||0)+2.2*(spring-.32);
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.56*breath;
 p.breathHeadRise=headRise;
 // Locked-on predator gaze (0% hand occlusion across face!)
 p.head=[p.head[0]+hipDx*.50,p.head[1]-headRise+.22*spring];
 p.chin=[p.chin[0]+hipDx*.50,p.chin[1]-headRise+.22*spring];
 p.expression=0;

 // Front foot planted flat to fire instant calf-kick / check; rear ball anchored 100% on mat with 1.8px heel bounce!
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+hipDx*.60+d*.42*spring,p.knees[0][1]+hipDy*.52];
 p.knees[1]=[p.knees[1][0]+hipDx*.46+d*.55*rearHeel,p.knees[1][1]+hipDy*.44-1.05*rearHeel];
 if(rearHeel>.02){
  const lift=1.8*rearHeel;
  const origSole=p.soles[1];
  p.soles[1]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[1]=p.soles[1](-1.45,-4.9);
  p.feet[1]=p.soles[1](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Arm (j=0): 4oz MMA glove cocked crisp beside jaw-cheek ready to detonate Overhand/Cross
 p.shoulders[0]=[origSh[0][0]+hipDx*.52-d*.75*rearCock,origSh[0][1]-chestRise*.82];
 const h0Goal=[origH[0][0]+hipDx*.44-d*1.55*rearCock,origH[0][1]-chestRise*.52-1.30*rearCock];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Left Arm (j=1): Crisp kickboxer range-finder probing distance for calf kick & one-two
 p.shoulders[1]=[origSh[1][0]+hipDx*.68+d*1.15*leadProbe,origSh[1][1]-chestRise*.74];
 const h1Goal=[origH[1][0]+d*5.2*leadProbe,origH[1][1]-chestRise*.42-1.65*leadProbe+.60*spring];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0,0.22*leadProbe];
}

// Michel Pereira (미첼 페레이라 · "Demolidor" · UFC 10W · ZFN 05) dedicated Capoeira-Karate ginga signature stance:
//   - Wide athletic 185cm/93kg Capoeira-Karate base with fluid high-low ginga rhythm (0px horizontal foot slide!)
//   - Hierarchical phase lag: Pelvis ginga sway/drop (0%) -> Shoulder/chest roll (+6%)
//     -> Coiled rear 4oz Demolidor right hand (+11%) -> Loose flickering Capoeira lead hand bait (+15%)
//   - Rhythmic rear-heel spring lightness (max 2.0px lift on strictly anchored ball -> explosive flying-knee/superman readiness!)
//   - Rigid 2-bone IK (`joint`) on BOTH arms + forearm-synced wrist angles, 39:61 asymmetric breath, zero dead hold!
function michelPereiraCapoeiraStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.39,1);                                        // 39:61 asymmetric fighter breath
 const ginga=loadCurve(phase,.04,.28,.56)+.62*loadCurve(phase,.52,.76,.98);    // Double-beat Capoeira ginga elastic spring
 const sway=Math.sin(phase*Math.PI*2);                                         // Fluid lateral Capoeira ginga weave
 const shLag=loadCurve((phase+.94)%1,.04,.42,.92);                             // +6% hierarchical chest/shoulder lag
 const rearCock=loadCurve((phase+.89)%1,.08,.38,.86);                          // +11% rear right Demolidor tension pulse
 const leadBait=loadCurve((phase+.84)%1,.03,.22,.64);                          // +16% loose flickering Capoeira lead feint
 const rearHeel=loadCurve(phase,.08,.32,.60)+.50*loadCurve(phase,.56,.78,.96); // Springy rear heel on anchored ball

 const hipDx=d*(1.75*sway+.55*(ginga-.42)), hipDy=1.55*ginga+.35*breath;
 const chestRise=1.10*breath, headRise=.58*shLag-hipDy*.30;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.lean=(p.lean||0)+2.6*sway+1.4*(ginga-.4);
 p.hipYaw=(p.hipYaw||0)+.10*sway;
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.52*breath;
 p.breathHeadRise=headRise;
 // Calm intense showman eyes & full beard 100% unobstructed with fluid Capoeira ginga head weave
 p.head=[p.head[0]+hipDx*.58,p.head[1]-headRise+.32*ginga];
 p.chin=[p.chin[0]+hipDx*.58,p.chin[1]-headRise+.32*ginga];
 p.expression=0;

 // Front foot planted flat to explode into flying knee/teep; rear ball anchored 100% on mat with 2.0px heel bounce!
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+hipDx*.62+d*.55*ginga,p.knees[0][1]+hipDy*.56];
 p.knees[1]=[p.knees[1][0]+hipDx*.48+d*.62*rearHeel,p.knees[1][1]+hipDy*.46-1.15*rearHeel];
 if(rearHeel>.02){
  const lift=2.0*Math.min(1,rearHeel);
  const origSole=p.soles[1];
  p.soles[1]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[1]=p.soles[1](-1.45,-4.9);
  p.feet[1]=p.soles[1](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Arm (j=0): 4oz MMA glove coiled below jaw-cheek ready to fire Flying Knee Follow-up / Superman / Backspin
 p.shoulders[0]=[origSh[0][0]+hipDx*.52-d*.85*rearCock,origSh[0][1]-chestRise*.80+.45*sway];
 const h0Goal=[origH[0][0]+hipDx*.46-d*1.85*rearCock,origH[0][1]-chestRise*.52-1.35*rearCock+.65*ginga];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Left Arm (j=1): Loose Capoeira baiting hand weaving low-to-mid to disrupt opponent's timing
 p.shoulders[1]=[origSh[1][0]+hipDx*.72+d*1.30*leadBait,origSh[1][1]-chestRise*.72-.45*sway];
 const h1Goal=[origH[1][0]+d*(5.8*leadBait+1.10*sway),origH[1][1]-chestRise*.40-2.45*leadBait+1.65*ginga];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0.08*rearCock,0.38*leadBait];
}

// Bruce Lee dedicated Jeet Kune Do (절권도) Bai Jong signature stance animation:
//   - Bladed wide elastic fencing stance with asymmetric double-beat spring bounce (0px horizontal foot slide!)
//   - Iconic raised bouncing REAR HEEL (ball anchored strictly on MAT_Y, rhythmic fencing lightness!)
//   - Hierarchical phase lag: Pelvis bounce (0%) -> Chest/Shoulder (+6%) -> Extended Lead JKD Probe (+11%) -> Centerline Rear Coil (+16%)
//   - Extended high lead hand (j=1) doing razor-fast twitch micro-feints; rear hand (j=0) tucked at solar plexus keeping face 100% unobstructed!
function bruceLeeJkdStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);                                        // 38:62 asymmetric martial-arts breathing
 const bounce=loadCurve(phase,0,.22,.50)+.62*loadCurve(phase,.48,.68,.96);     // Asymmetric double-pulse fencing bounce
 const shLag=loadCurve((phase+.94)%1,.04,.40,.92);                             // +6% hierarchical chest/shoulder lag
 const leadDart=loadCurve((phase+.89)%1,.02,.18,.60);                          // +11% phase-lagged lightning JKD lead-hand feint dart
 const rearCoil=loadCurve((phase+.84)%1,.10,.44,.88);                          // +16% phase-lagged centerline rear coil
 const rearHeelLift=loadCurve(phase,.04,.26,.52)+.60*loadCurve(phase,.50,.72,.96);

 const hipDx=d*.85*(bounce-.45), hipDy=-1.35*bounce+.55*breath;
 const chestRise=.90*breath, headRise=.52*shLag-hipDy*.30;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.48*breath;
 p.breathHeadRise=headRise;
 // Laser-locked hawk focus head with minimal vertical wobble
 p.head=[p.head[0]+hipDx*.45,p.head[1]-headRise+hipDy*.35];
 p.chin=[p.chin[0]+hipDx*.45,p.chin[1]-headRise+hipDy*.35];

 // Springy bladed knees; front foot planted light, REAR heel rhythmically bouncing on anchored ball (u=4 -> 0px slide!)
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+hipDx*.55+d*.45*bounce,p.knees[0][1]+hipDy*.45];
 p.knees[1]=[p.knees[1][0]+hipDx*.45+d*.80*rearHeelLift,p.knees[1][1]-1.25*rearHeelLift+hipDy*.35];
 if(rearHeelLift>.02){
  const lift=2.5*rearHeelLift;
  const origSole=p.soles[1];
  p.soles[1]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[1]=p.soles[1](-1.45,-4.9);
  p.feet[1]=p.soles[1](0,0);
 }

 // Exact rigid 2-bone IK for BOTH arms (0% bone-length stretch, unobstructed intense face!)
 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Hand (j=0): compact solar-plexus centerline trap guard (0% face occlusion!)
 p.shoulders[0]=[origSh[0][0]+hipDx*.58-d*.35*rearCoil,origSh[0][1]-chestRise*.78+hipDy*.55];
 const h0Goal=[origH[0][0]+hipDx*.50+d*1.4*rearCoil,origH[0][1]-chestRise*.55-1.1*rearCoil+hipDy*.45];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=-24-5.0*rearCoil;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Hand (j=1): ICONIC HIGH EXTENDED JEET KUNE DO FENCING PROBE — crisp twitchy intercept feint!
 p.shoulders[1]=[origSh[1][0]+hipDx*.68+d*1.10*leadDart,origSh[1][1]-chestRise*.65+hipDy*.55];
 const h1Goal=[origH[1][0]+d*5.6*leadDart,origH[1][1]-chestRise*.45-2.0*leadDart+hipDy*.42];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=-10-8.0*leadDart;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 // Agile half-open Jeet Kune Do intercepting lead hand + tight rear trap hand
 p.handGrip=[0.18, 0.62+0.24*leadDart];
}

// Adult Gon Freecss (곤육맨 · HxH Ep. 131 / Bandai 43cm & Ichiban Kuji 1m) Signature Stance:
//   - Eerie dead-still predator posture: towering 192cm upright frame, head slightly lowered staring down with lifeless black eyes
//   - Both fists lowered & tightly clenched at waist/thigh height (ZERO boxing-guard recycling, 100% face & cropped green tank top visible!)
//   - Seamless cyclic multi-harmonic wave phase driving the sky-piercing undulating black-emerald hair pillar off the top of the screen!
function gonAdultStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);                   // 38:62 heavy ominous breathing
 const shLag=loadCurve((phase+.92)%1,.04,.44,.94);        // +8% hierarchical clavicle/trapezius rise
 const fistPulse=loadCurve((phase+.82)%1,.08,.42,.86);    // +18% restrained clenched-fist Nen tremor
 const hipDy=.42*breath;
 const chestRise=.92*breath;
 const headRise=.44*shLag-hipDy*.22;

 p.hip=[p.hip[0],p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.52*breath;
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+d*.35*shLag,p.head[1]-headRise];
 p.chin=[p.chin[0]+d*.35*shLag,p.chin[1]-headRise];
 // Cold, haunting slightly bowed head stare — dead hollow eyes locked straight ahead
 p.angle=(p.angle||0)+4.5+1.4*shLag;
 p.expression=0;
 // Seamless 2-cycle loopable sky-piercing hair wave + ominous ambient Nen surge!
 p.hairWavePhase=phase*Math.PI*4;
 p.hairWhip=-0.06*Math.sin(phase*Math.PI*2);
 p.gonHairLen=1.08+0.04*breath;
 p.gonNenSurge=0.34+0.18*breath;

 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0],p.roots[j][1]+hipDy];
  p.knees[j]=[p.knees[j][0]+d*(j?-.12:.14)*breath,p.knees[j][1]+hipDy*.48];
 }

 // Exact rigid 2-bone IK on BOTH lowered clenched fists (zero inverted elbows, zero bone stretch!)
 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Fist (j=0): lowered menacingly by hip/thigh, subtly tightening with dark Nen tension
 p.shoulders[0]=[origSh[0][0]-d*.25*shLag,origSh[0][1]-chestRise*.85];
 const h0Goal=[origH[0][0]-d*.55*fistPulse,origH[0][1]-chestRise*.35-1.15*fistPulse];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=72-4.5*fistPulse;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.90*p.glove,0);

 // Lead Left Fist (j=1): lowered relaxed-predator fist forward of hip (zero face occlusion!)
 p.shoulders[1]=[origSh[1][0]+d*.30*shLag,origSh[1][1]-chestRise*.78];
 const h1Goal=[origH[1][0]+d*.85*fistPulse,origH[1][1]-chestRise*.30-1.05*fistPulse];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=66-5.5*fistPulse;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.90*p.glove,0);
 p.handGrip=[0.0, 0.0]; // Tightly clenched bare fists!
}

// Kim Jong-un ("현장지도 뒷짐 & 배 내밀기" Inspection Stance · 41fps):
//   - Proud 135kg barrel belly breathing (`ribExpansion` swell) + slow authoritative head nod
//   - Rear right arm arrogantly tucked behind lower back (뒷짐) + lead left open palm calmly gesturing forward ("어디 보자...")
//   - 100% rigid 2-bone IK -> ZERO inverted elbows, ZERO foot slide, ZERO face occlusion!
function kimInspectionStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);
 const nod=loadCurve((phase+.90)%1,.08,.44,.88);
 const gest=loadCurve((phase+.80)%1,.10,.42,.86);
 const hipDy=.55*breath;
 const chestRise=.95*breath;
 const headRise=.48*nod-hipDy*.22;

 p.hip=[p.hip[0]+d*.45*breath,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.82*breath;
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+d*.30*breath,p.head[1]-headRise];
 p.chin=[p.chin[0]+d*.30*breath,p.chin[1]-headRise];
 p.angle=(p.angle||0)-2.5+3.8*nod; // Slight haughty chin-up inspection nod!
 p.expression=0;

 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0]+d*.45*breath,p.roots[j][1]+hipDy];
  p.knees[j]=[p.knees[j][0]+d*(j?-.12:.16)*breath,p.knees[j][1]+hipDy*.48];
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Arm (j=0): tucked behind lower back ("뒷짐") — naturally bent backward elbow, zero inversion!
 p.shoulders[0]=[origSh[0][0]+d*.30*breath,origSh[0][1]-chestRise*.80];
 const h0Goal=[origH[0][0]+d*.25*breath,origH[0][1]-chestRise*.35-.65*gest];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=15;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.88*p.glove,0);

 // Lead Arm (j=1): commanding low open-palm inspection gesture subtly bobbing ("거기 똑바로 하라우")
 p.shoulders[1]=[origSh[1][0]+d*.45*breath,origSh[1][1]-chestRise*.72];
 const h1Goal=[origH[1][0]+d*1.8*gest,origH[1][1]-chestRise*.40-2.2*gest];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=-8-6*gest;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.88*p.glove,0);
 p.handGrip=[0.05, 0.18]; // Rear hand relaxed at hip/back, lead hand sleek inspection gesture!
}

// Donald Trump ("어코드언 손짓" Rally Executive Stance · 47fps):
//   - Tall 190cm broad-shouldered navy suit & extra-long bright red tie unobstructed
//   - Signature rhythmic horizontal "Accordion Hands" breathing swell (hands glide apart & together cleanly in front of suit!)
//   - Smug pursed-lip executive nod, 100% rigid 2-bone IK -> ZERO inverted elbows, ZERO foot slide, ZERO face occlusion!
function trumpAccordionStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);
 const accord=loadCurve((phase+.92)%1,.08,.48,.92); // Signature horizontal Accordion Hands expansion wave!
 const nod=loadCurve((phase+.82)%1,.10,.44,.86);
 const hipDy=.48*breath;
 const chestRise=.90*breath;
 const headRise=.46*nod-hipDy*.22;

 p.hip=[p.hip[0]+d*.35*breath,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.62*breath;
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+d*.28*accord,p.head[1]-headRise];
 p.chin=[p.chin[0]+d*.28*accord,p.chin[1]-headRise];
 p.angle=(p.angle||0)+1.5+3.2*nod;
 p.expression=0;

 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0]+d*.35*breath,p.roots[j][1]+hipDy];
  p.knees[j]=[p.knees[j][0]+d*(j?-.12:.16)*breath,p.knees[j][1]+hipDy*.48];
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Hand (j=0): pulls outward-back cleanly in sync with Accordion expansion (zero chin overlap!)
 p.shoulders[0]=[origSh[0][0]+d*.25*breath,origSh[0][1]-chestRise*.78];
 const h0Goal=[origH[0][0]-d*3.4*accord,origH[0][1]-chestRise*.35-.6*accord];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=-12;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.88*p.glove,0);

 // Lead Hand (j=1): glides outward-forward in classic "It's HUGE!" Accordion rhythm!
 p.shoulders[1]=[origSh[1][0]+d*.40*breath,origSh[1][1]-chestRise*.72];
 const h1Goal=[origH[1][0]+d*3.8*accord,origH[1][1]-chestRise*.35-1.2*accord];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=-8-4*accord;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.88*p.glove,0);
 p.handGrip=[0.20, 0.22];
}

// Israel Adesanya ("The Last Stylebender" Sniper Switch Stance · 53fps):
//   - Tall 193cm · 84kg · 80" reach bladed kickboxer stance (unobstructed cold sniper smirk + BROKEN NATIVE/Naruto tattoos!)
//   - Signature rhythmic shoulder-twitch & low lead-hand probing feint ("freezing" opponent!) + coiled counter right by jaw
//   - Hierarchical phase lag (Pelvis 0% -> Shoulder feint +6% -> Probing 80" lead glove +13%), 100% rigid 2-bone IK, 0px foot slide!
function adesanyaStylebenderStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);
 const feint=loadCurve((phase+.92)%1,.06,.30,.68);   // Crisp Stylebender shoulder/hip feint twitch!
 const probe=loadCurve((phase+.86)%1,.04,.28,.72);   // Low 80" lead glove probing & pawing forward!
 const rearCoil=loadCurve((phase+.82)%1,.12,.48,.90);
 const hipDx=d*1.35*feint, hipDy=.95*feint;
 const chestRise=.95*breath, headRise=.52*breath-hipDy*.24;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.lean=(p.lean||4)+2.4*feint;
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.48*breath;
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+hipDx*.42,p.head[1]-headRise+.2*feint];
 p.chin=[p.chin[0]+hipDx*.42,p.chin[1]-headRise+.2*feint];
 p.expression=0;

 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0]+hipDx,p.roots[j][1]+hipDy];
  p.knees[j]=[p.knees[j][0]+hipDx*(j?.45:.62)+d*(j?-.22:.32)*feint,p.knees[j][1]+hipDy*.52];
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Hand (j=0): poised sniper counter hovering cleanly at jaw-cheek line (0% face occlusion!)
 p.shoulders[0]=[origSh[0][0]+hipDx*.48-d*.55*rearCoil,origSh[0][1]-chestRise*.80];
 const h0Goal=[origH[0][0]+hipDx*.35-d*1.2*rearCoil,origH[0][1]-chestRise*.52-.9*rearCoil];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=-20+5*rearCoil;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Left Hand (j=1): iconic long 80" low-relaxed probing hand flicking forward in Stylebender feint!
 p.shoulders[1]=[origSh[1][0]+hipDx*.68+d*1.2*feint,origSh[1][1]-chestRise*.72];
 const h1Goal=[origH[1][0]+d*5.6*probe,origH[1][1]-chestRise*.40-2.0*probe+.8*feint];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=-8-8*probe;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
}

// Jun Yong Park ("The Iron Turtle" / 박준용 · 183cm · 84kg · UFC 10W) dedicated High-Shell Pressure Stance:
//   - Compact tanky orthodox pressure base ("거북이처럼 목 숨긴다") with 0px foot slide & unobstructed gritty gaze!
//   - Hierarchical phase lag: Relentless forward pressure bob (0%) -> Shoulder turtle-carapace hunch (+5%)
//     -> Tight rear right counter glove pulse (+10%) -> Snappy probing boxing lead guard (+14%)
//   - Rigid 2-bone IK on BOTH arms (`joint`), asymmetric 40:60 stamina breath, zero dead hold!
function parkIronTurtleStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.40,1);
 const pressRock=loadCurve(phase,.06,.44,.90);
 const shHunch=loadCurve((phase+.95)%1,.05,.46,.92);
 const rearPulse=loadCurve((phase+.90)%1,.08,.38,.86);
 const leadBob=loadCurve((phase+.86)%1,.05,.30,.76);

 const hipDx=d*1.15*pressRock, hipDy=1.15*pressRock+.30*breath;
 const chestRise=.95*breath, headRise=.48*shHunch-hipDy*.32;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.54*breath;
 p.breathHeadRise=headRise;
 // Chin tucked solidly behind Iron Turtle guard (0% face occlusion!)
 p.head=[p.head[0]+hipDx*.55,p.head[1]-headRise+.28*pressRock];
 p.chin=[p.chin[0]+hipDx*.55,p.chin[1]-headRise+.28*pressRock];
 p.expression=0;

 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0]+hipDx,p.roots[j][1]+hipDy];
  p.knees[j]=[p.knees[j][0]+hipDx*(j?.45:.60)+d*(j?-.20:.30)*pressRock,p.knees[j][1]+hipDy*.54];
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Glove (j=0): Tight Iron-Turtle cheek/jaw shell ready to rip overhand right
 p.shoulders[0]=[origSh[0][0]+hipDx*.52-d*.40*rearPulse,origSh[0][1]-chestRise*.76-.35*shHunch];
 const h0Goal=[origH[0][0]+hipDx*.45-d*.95*rearPulse,origH[0][1]-chestRise*.48-1.15*rearPulse];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=-26+4.0*rearPulse;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Left Glove (j=1): Compact high-shell pressure jab guard bobbing tightly forward
 p.shoulders[1]=[origSh[1][0]+hipDx*.66+d*.80*leadBob,origSh[1][1]-chestRise*.72-.30*shHunch];
 const h1Goal=[origH[1][0]+d*3.4*leadBob,origH[1][1]-chestRise*.40-1.30*leadBob+.65*pressRock];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=-16-5.5*leadBob;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
}

// Carlos Prates ("The Nightmare" · 185cm · 78" reach · Fighting Nerds) Signature Muay Thai Long-Guard Sniper Stance:
//   - Tall upright ultra-relaxed Thailand-trained Muay Thai rhythm (40:60 breath, subtle lead-foot rhythmic spring tap on anchored ball — 0px horizontal slide!)
//   - Hierarchical phase lag: Pelvis sway (0%) -> Shoulders/Chest (+7%) -> Long 78" Lead Thai Framing Probe (+11%) -> Coiled Sniper Rear Hand (+15%)
//   - Long probing lead hand (j=1) gently framing out front to blind guard & measure sniper range; rear hand (j=0) coiled cleanly below chin (0% face/mustache occlusion!)
function carlosPratesMuayThaiStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.40,1);                                       // 40:60 calm sniper breathing
 const thaiTap=loadCurve(phase,.06,.26,.54)+.52*loadCurve(phase,.54,.72,.94); // Authentic subtle Thai double-beat weight shift
 const shLag=loadCurve((phase+.93)%1,.04,.42,.92);                            // +7% hierarchical shoulder lag
 const leadProbe=loadCurve((phase+.89)%1,.04,.24,.72);                        // +11% long-guard 78" Thai hand frame probe
 const rearCock=loadCurve((phase+.85)%1,.10,.46,.90);                         // +15% coiled rear sniper left hand

 const hipDx=d*.92*(thaiTap-.46), hipDy=-.72*thaiTap+.52*breath;
 const chestRise=.92*breath, headRise=.46*shLag-hipDy*.22;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.44*breath;
 p.breathHeadRise=headRise;
 // Calm icy deadpan sniper head lock (minimal wobble!)
 p.head=[p.head[0]+hipDx*.35,p.head[1]-headRise+hipDy*.25];
 p.chin=[p.chin[0]+hipDx*.35,p.chin[1]-headRise+hipDy*.25];

 // Upright Muay Thai base: rear foot anchored solidly, front heel lifts rhythmically on anchored ball (u=4 -> 0px slide!)
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+hipDx*.50+d*.65*thaiTap,p.knees[0][1]-1.10*thaiTap+hipDy*.35];
 p.knees[1]=[p.knees[1][0]+hipDx*.45-d*.20*thaiTap,p.knees[1][1]+hipDy*.45];
 if(thaiTap>.02){
  const lift=1.8*thaiTap;
  const origSole=p.soles[0];
  p.soles[0]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[0]=p.soles[0](-1.45,-4.9);
  p.feet[0]=p.soles[0](0,0);
 }

 // Exact rigid 2-bone IK for both arms (0% bone-length stretch, 0% inverted elbow, 0% face occlusion!)
 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Sniper Hand (j=0): poised below chin, subtly coiling back ready to fire the Nightmare straight/hook!
 p.shoulders[0]=[origSh[0][0]+hipDx*.55-d*.40*rearCock,origSh[0][1]-chestRise*.78+hipDy*.45];
 const h0Goal=[origH[0][0]+hipDx*.45-d*1.45*rearCock,origH[0][1]-chestRise*.52-.85*rearCock+hipDy*.40];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead 78" Long-Guard Hand (j=1): relaxed half-open Thai hand measuring range out front!
 p.shoulders[1]=[origSh[1][0]+hipDx*.68+d*1.25*leadProbe,origSh[1][1]-chestRise*.68+hipDy*.42];
 const h1Goal=[origH[1][0]+d*5.2*leadProbe,origH[1][1]-chestRise*.40-1.6*leadProbe+hipDy*.36];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0.12*rearCock, 0.54+0.22*leadProbe];
}

// Michael Morales ("Spider-Man / La Araña" · 183cm · 79" reach · 19-0 · Entram Gym) Signature Boxing-Judo Bounce Stance:
//   - Wide athletic explosive base with elastic double-beat rear-heel lightness (ball anchored 100% on mat -> 0px horizontal slide!)
//   - Hierarchical phase lag: Pelvis elastic bounce (0%) -> Broad shoulders/chest (+6%) -> Freakish 79" Lead Sniper Probe (+11%) -> Coiled Nuclear Rear Right (+15%)
//   - Strict rigid 2-bone IK (`joint`) on both arms, 38:62 asymmetric fighter breath, zero dead hold, 0% face occlusion!
function michaelMoralesSpiderStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);                                        // 38:62 asymmetric explosive fighter breath
 const spring=loadCurve(phase,.04,.26,.54)+.58*loadCurve(phase,.52,.74,.96);   // Elastic Entram Gym double-beat bounce
 const shLag=loadCurve((phase+.94)%1,.04,.40,.90);                             // +6% hierarchical shoulder/chest lag
 const leadProbe=loadCurve((phase+.89)%1,.03,.22,.68);                         // +11% freakish 79" lead range-finder probe
 const rearCock=loadCurve((phase+.85)%1,.08,.44,.88);                          // +15% coiled nuclear rear right cannon

 const hipDx=d*1.10*(spring-.46), hipDy=1.20*spring+.38*breath;
 const chestRise=.98*breath, headRise=.50*shLag-hipDy*.26;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.50*breath;
 p.breathHeadRise=headRise;
 // Calm predator deadpan eyes locked on target (minimal vertical head jitter)
 p.head=[p.head[0]+hipDx*.48,p.head[1]-headRise+hipDy*.28];
 p.chin=[p.chin[0]+hipDx*.48,p.chin[1]-headRise+hipDy*.28];
 p.expression=0;

 // Front foot planted solidly for Judo/wrestling sprawl & rifle cross; rear heel springs lightly on anchored ball (u=4 -> 0px slide!)
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+hipDx*.58+d*.40*spring,p.knees[0][1]+hipDy*.52];
 p.knees[1]=[p.knees[1][0]+hipDx*.48+d*.72*spring,p.knees[1][1]+hipDy*.40-1.15*spring];
 if(spring>.02){
  const lift=1.9*Math.min(1,spring);
  const origSole=p.soles[1];
  p.soles[1]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[1]=p.soles[1](-1.45,-4.9);
  p.feet[1]=p.soles[1](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Arm (j=0): 4oz glove coiled tight below jaw-cheek ready to unleash UFC 322 Rifle Cross / Uppercut!
 p.shoulders[0]=[origSh[0][0]+hipDx*.54-d*.62*rearCock,origSh[0][1]-chestRise*.80+hipDy*.40];
 const h0Goal=[origH[0][0]+hipDx*.45-d*1.65*rearCock,origH[0][1]-chestRise*.52-1.10*rearCock+hipDy*.35];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Left Arm (j=1): Freakish 79" (201cm) sniper jab range-finder snapping forward rhythmically!
 p.shoulders[1]=[origSh[1][0]+hipDx*.70+d*1.35*leadProbe,origSh[1][1]-chestRise*.72+hipDy*.38];
 const h1Goal=[origH[1][0]+d*5.6*leadProbe,origH[1][1]-chestRise*.40-1.75*leadProbe+hipDy*.32];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0.06*rearCock, 0.24*leadProbe];
}

// Ilia "El Matador" Topuria (170cm · 70.3kg · 69" reach · 2-Division UFC Champ) Signature Pressurized Pocket-Boxing Stance:
//   - Compact low-gravity boxing base with razor-sharp subtle Tyson-inspired head-slip & shoulder-roll micro cadence (zero exaggerated sway!)
//   - Hierarchical phase lag: Pelvis coiled load (0%) -> Chest/Shoulder compact roll (+6%) -> Active Lead Hook/Jab Probe (+10%) -> Nuclear Rear Right Load (+15%)
//   - Rear heel lifts lightly on anchored ball (u=4 -> 0px horizontal slide!), strict rigid 2-bone IK (`joint`), 0% face/beard/chest-tattoo occlusion!
function iliaTopuriaMatadorStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);                                        // 38:62 asymmetric boxer breath
 const stalk=loadCurve(phase,.06,.30,.62)+.46*loadCurve(phase,.58,.78,.96);    // Compact Matador forward stalk micro-pulse
 const shRoll=loadCurve((phase+.94)%1,.05,.42,.90);                            // +6% subtle boxing shoulder-roll lag
 const leadSnap=loadCurve((phase+.90)%1,.04,.24,.66);                          // +10% tight lead hook/jab readiness twitch
 const rearLoad=loadCurve((phase+.85)%1,.10,.46,.90);                          // +15% coiled nuclear rear right hand

 const hipDx=d*1.05*(stalk-.44), hipDy=1.12*stalk+.36*breath;
 const chestRise=.88*breath, headRise=.42*shRoll-hipDy*.28;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.48*breath;
 p.breathHeadRise=headRise;
 // Subtle tight boxer head-slip micro-coil (cold eyes locked on target, zero wobble!)
 p.head=[p.head[0]+hipDx*.56+d*.42*(shRoll-.45),p.head[1]-headRise+hipDy*.32];
 p.chin=[p.chin[0]+hipDx*.56+d*.42*(shRoll-.45),p.chin[1]-headRise+hipDy*.32];
 p.expression=0;

 // Front foot rooted for explosive V-step entry; rear heel stays light on anchored ball (u=4 -> 0px slide!)
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+hipDx*.56+d*.38*stalk,p.knees[0][1]+hipDy*.50];
 p.knees[1]=[p.knees[1][0]+hipDx*.46+d*.64*stalk,p.knees[1][1]+hipDy*.40-1.02*stalk];
 if(stalk>.02){
  const lift=1.65*Math.min(1,stalk);
  const origSole=p.soles[1];
  p.soles[1]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[1]=p.soles[1](-1.45,-4.9);
  p.feet[1]=p.soles[1](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Hand (j=0): 4oz glove tucked tight below cheek, subtly coiling back ready to fire the Volkanovski/Oliveira right bomb!
 p.shoulders[0]=[origSh[0][0]+hipDx*.54-d*.56*rearLoad,origSh[0][1]-chestRise*.76+hipDy*.40];
 const h0Goal=[origH[0][0]+hipDx*.46-d*1.40*rearLoad,origH[0][1]-chestRise*.48-1.05*rearLoad+hipDy*.34];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Left Hand (j=1): Compact active boxing guard ready for snapping jab or UFC 308 Holloway left hook!
 p.shoulders[1]=[origSh[1][0]+hipDx*.66+d*1.05*leadSnap,origSh[1][1]-chestRise*.68+hipDy*.38];
 const h1Goal=[origH[1][0]+d*3.4*leadSnap,origH[1][1]-chestRise*.42-1.30*leadSnap+hipDy*.32];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0.04*rearLoad, 0.14*leadSnap];
}

// Islam Makhachev (이슬람 마카체프 · 178cm · 84kg · 70.5" reach · UFC P4P #1 · 2-Div Champion) Signature Combat Sambo Stance:
//   - Calm, ice-cold Dagestani hybrid wrestling-striking posture: planted Sambo base with subtle level-change coil readiness (zero flashy hop!)
//   - Hierarchical phase lag: Pelvis low-coil breath (0%) -> Shoulder/lat composure (+7%) -> Probing collar-tie / headkick-feint lead hand (+11%) -> Coiled counter rear hand (+16%)
//   - Rear heel lifts lightly on anchored ball (u=4 -> 0px slide!), strict rigid 2-bone IK (`joint`), 0% chinstrap-beard/face occlusion!
function islamMakhachevSamboStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.40,1);                                        // 40:60 calm Dagestani deep breath
 const samboCoil=loadCurve(phase,.08,.36,.72)+.38*loadCurve(phase,.64,.82,.98);// Heavy grounded wrestling-striking level readiness
 const shLag=loadCurve((phase+.93)%1,.06,.44,.92);                             // +7% stoic lat/shoulder phase lag
 const leadFeel=loadCurve((phase+.89)%1,.05,.26,.68);                          // +11% probing lead hand (collar-tie / check-hook / headkick read)
 const rearReady=loadCurve((phase+.84)%1,.12,.48,.90);                         // +16% coiled rear cross / underhook hand

 const hipDx=d*0.92*(samboCoil-.42), hipDy=1.28*samboCoil+.36*breath;
 const chestRise=.90*breath, headRise=.38*shLag-hipDy*.26;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.50*breath;
 p.breathHeadRise=headRise;
 // Stone-cold locked-on Dagestani deadpan stare (0% wobble, 0% beard occlusion!)
 p.head=[p.head[0]+hipDx*.46,p.head[1]-headRise+hipDy*.28];
 p.chin=[p.chin[0]+hipDx*.46,p.chin[1]-headRise+hipDy*.28];
 p.expression=0;

 // Front foot grounded flat for instant shot/check; rear ball anchored 100% on mat with subtle 1.4px Sambo drive readiness!
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+hipDx*.54+d*.42*samboCoil,p.knees[0][1]+hipDy*.52];
 p.knees[1]=[p.knees[1][0]+hipDx*.44+d*.56*samboCoil,p.knees[1][1]+hipDy*.42-.88*samboCoil];
 if(samboCoil>.02){
  const lift=1.40*Math.min(1,samboCoil);
  const origSole=p.soles[1];
  p.soles[1]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[1]=p.soles[1](-1.45,-4.9);
  p.feet[1]=p.soles[1](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Hand (j=0): 4oz glove coiled calmly below jaw-cheek ready for counter cross or immediate underhook
 p.shoulders[0]=[origSh[0][0]+hipDx*.50-d*.48*rearReady,origSh[0][1]-chestRise*.78+hipDy*.40];
 const h0Goal=[origH[0][0]+hipDx*.42-d*1.15*rearReady,origH[0][1]-chestRise*.48-.90*rearReady+hipDy*.34];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Hand (j=1): Measured Sambo-boxing probe (lightly open-to-clenched grip ready to snap collar-tie, check-hook, or disguise headkick!)
 p.shoulders[1]=[origSh[1][0]+hipDx*.64+d*.96*leadFeel,origSh[1][1]-chestRise*.70+hipDy*.38];
 const h1Goal=[origH[1][0]+d*3.8*leadFeel,origH[1][1]-chestRise*.40-1.10*leadFeel+hipDy*.32];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0.08*rearReady, 0.24*leadFeel];
}

// Khabib "The Eagle" Nurmagomedov (하빕 누르마고메도프 · 178cm · 80kg · 70" reach · 29-0 Undefeated UFC LW GOAT) Signature Eagle Press Stance:
//   - Relentless forward-pressuring Dagestani Eagle stance: heavier forward hip-drop level-change feint rhythm + coiled UFC 229 overhand right hand!
//   - Hierarchical phase lag: Heavy hip level-dip (0%) -> Broad barrel-chest & shoulder coil (+6%) -> Stalking collar-tie lead paw (+12%) -> Coiled overhand rear right (+17%)
//   - Strict rigid 2-bone IK (`joint`), 0px foot slide, 0% bushy chinstrap beard occlusion!
function khabibEaglePressStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);                                        // 38:62 deep pressured breathing
 const eagleDip=loadCurve(phase,.06,.34,.68)+.42*loadCurve(phase,.62,.80,.96); // Relentless micro level-change wrestling threat!
 const shLag=loadCurve((phase+.94)%1,.05,.42,.90);                             // +6% heavy barrel-chest trap lag
 const leadPaw=loadCurve((phase+.88)%1,.04,.25,.66);                           // +12% stalking lead hand measuring cage & shot distance
 const rearBomb=loadCurve((phase+.83)%1,.14,.48,.88);                          // +17% coiled UFC 229 overhand right readiness

 const hipDx=d*1.18*(eagleDip-.40), hipDy=1.55*eagleDip+.38*breath;
 const chestRise=.95*breath, headRise=.34*shLag-hipDy*.28;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.54*breath;
 p.breathHeadRise=headRise;
 // Unflinching, piercing "The Eagle" forward pressure stare (0% wobble, 0% bushy-beard occlusion!)
 p.head=[p.head[0]+hipDx*.50,p.head[1]-headRise+hipDy*.30];
 p.chin=[p.chin[0]+hipDx*.50,p.chin[1]-headRise+hipDy*.30];
 p.expression=0;

 // Front foot planted heavy; rear ball anchored 100% on mat with 1.65px explosive level-change drive readiness!
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+hipDx*.56+d*.50*eagleDip,p.knees[0][1]+hipDy*.54];
 p.knees[1]=[p.knees[1][0]+hipDx*.46+d*.62*eagleDip,p.knees[1][1]+hipDy*.44-.95*eagleDip];
 if(eagleDip>.02){
  const lift=1.65*Math.min(1,eagleDip);
  const origSole=p.soles[1];
  p.soles[1]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[1]=p.soles[1](-1.45,-4.9);
  p.feet[1]=p.soles[1](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Right Hand (j=0): 4oz glove coiled tight below cheek ready to launch the UFC 229 overhand right or shoot underhook!
 p.shoulders[0]=[origSh[0][0]+hipDx*.52-d*.58*rearBomb,origSh[0][1]-chestRise*.76+hipDy*.42];
 const h0Goal=[origH[0][0]+hipDx*.44-d*1.35*rearBomb,origH[0][1]-chestRise*.46-1.00*rearBomb+hipDy*.36];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead Left Hand (j=1): Heavy stalking paw measuring distance for level-change shot or collar-tie!
 p.shoulders[1]=[origSh[1][0]+hipDx*.66+d*1.12*leadPaw,origSh[1][1]-chestRise*.68+hipDy*.40];
 const h1Goal=[origH[1][0]+d*4.1*leadPaw,origH[1][1]-chestRise*.38-1.15*leadPaw+hipDy*.34];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0.10*rearBomb, 0.28*leadPaw];
}

// Conor "The Notorious" McGregor dedicated signature stance animation (UFC 175cm · 74" Reach · Bladed Karate-Boxing Spring):
//   - Wide athletic karate-boxing bounce: elastic front-rear weight rock (`hipDx`), light springing lead heel (ball pinned, 0px foot slide!)
//   - Hierarchical phase lag: Pelvis bounce (0%) -> Rib/Chest breath (+6%) -> Long 74" fencing lead range-finder probe (+10%) -> Coiled Celtic Cross chamber (+15%)
//   - Proud upright Mystic Mac chin poise: 0% ginger-beard or Gorilla-chest-tattoo occlusion!
function conorMcgregorKarateStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);                                   // 38:62 crisp striker breath
 const bounce=loadCurve(phase,.04,.40,.92);                               // elastic bladed karate spring-rock
 const shLag=loadCurve((phase+.94)%1,.04,.42,.92);                        // +6% hierarchical torso lag
 const leadProbe=loadCurve((phase+.90)%1,.02,.24,.72);                    // +10% 74" fencing hand-trap range probe
 const celticCoil=loadCurve((phase+.85)%1,.10,.46,.90);                   // +15% coiled rear Celtic Cross trigger
 const frontHeel=loadCurve(phase,.16,.44,.74);                            // light karate lead-heel bounce (ball pinned!)

 const hipDx=d*(1.25*bounce-.55*celticCoil), hipDy=.85*bounce;
 const chestRise=.92*breath, headRise=.52*shLag-hipDy*.20;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.40*breath;
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+hipDx*.38,p.head[1]-headRise];
 p.chin=[p.chin[0]+hipDx*.38,p.chin[1]-headRise];
 p.expression=0; // Calm, razor-sharp Mystic Mac focus (ZERO manic grin!)

 // Wide bladed legs: lead ball pinned on mat with light karate heel spring, rear leg coiled to explode forward
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+d*.70*frontHeel+hipDx*.46,p.knees[0][1]-1.15*frontHeel+hipDy*.40];
 p.knees[1]=[p.knees[1][0]+hipDx*.62-d*.25*celticCoil,p.knees[1][1]+hipDy*.52];
 if(frontHeel>.02){
  const lift=1.8*frontHeel;
  const origSole=p.soles[0];
  p.soles[0]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[0]=p.soles[0](-1.45,-4.9);
  p.feet[0]=p.soles[0](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Hand (j=0): Coiled low-cheek Celtic Cross chamber (0% gorilla-chest or beard occlusion!)
 p.shoulders[0]=[origSh[0][0]+hipDx*.46-d*.62*celticCoil,origSh[0][1]-chestRise*.78+hipDy*.30];
 const h0Goal=[origH[0][0]+hipDx*.38-d*1.45*celticCoil,origH[0][1]-chestRise*.44-.85*celticCoil+hipDy*.28];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead 74" Hand (j=1): Iconic outstretched fencing hand-trap probe (open-fingered range measurement!)
 p.shoulders[1]=[origSh[1][0]+hipDx*.64+d*1.15*leadProbe,origSh[1][1]-chestRise*.70+hipDy*.28];
 const h1Goal=[origH[1][0]+d*4.8*leadProbe,origH[1][1]-chestRise*.36-1.45*leadProbe+hipDy*.24];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0.08*celticCoil, 0.34+0.18*leadProbe];
}

// Ciryl "Bon Gamin" Gane dedicated signature stance animation (193cm · 112kg · 81" Reach · UFC Interim HW Champ · 13-0 Muay Thai):
//   - "Heavyweight Moving Like a Featherweight": crisp light lead-heel elastic Muay Thai bounce (ball pinned to mat, 0px foot slide!)
//   - Hierarchical phase lag: Elastic hip glide (0%) -> Calm Muay Thai chest breath (+6%) -> 81" probing lead jab hand (+10%) -> Coiled sniper rear right (+15%)
//   - Calm, composed Bon Gamin posture: 0% Tribal-Sun center-chest tattoo or face occlusion!
function cirylGaneBonGaminStance(p,phase){
 const d=p.d;
 const breath=loadCurve(phase,0,.38,1);                                   // 38:62 calm composed striker breath
 const bounce=loadCurve(phase,.04,.38,.90);                               // featherweight-light elastic bounce pulse
 const shLag=loadCurve((phase+.94)%1,.04,.42,.92);                        // +6% hierarchical torso lag
 const leadFeint=loadCurve((phase+.90)%1,.02,.24,.72);                    // +10% 81" Muay Thai jab/feint radar probe
 const rearCoil=loadCurve((phase+.85)%1,.10,.46,.90);                     // +15% coiled rear sniper cross readiness
 const frontHeel=loadCurve(phase,.14,.42,.74);                            // signature light lead-heel Muay Thai spring (ball anchored!)

 const hipDx=d*(1.28*bounce-.48*rearCoil), hipDy=.82*bounce;
 const chestRise=.94*breath, headRise=.50*shLag-hipDy*.22;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=.42*breath;
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+hipDx*.36,p.head[1]-headRise];
 p.chin=[p.chin[0]+hipDx*.36,p.chin[1]-headRise];
 p.expression=0; // Calm, razor-focused Bon Gamin composure (ZERO manic grin!)

 // Elastic 193cm Muay Thai legs: lead ball pinned on mat with light featherweight heel spring, rear base spring-loaded
 p.roots[0]=[p.roots[0][0]+hipDx,p.roots[0][1]+hipDy];
 p.roots[1]=[p.roots[1][0]+hipDx,p.roots[1][1]+hipDy];
 p.knees[0]=[p.knees[0][0]+d*.75*frontHeel+hipDx*.46,p.knees[0][1]-1.25*frontHeel+hipDy*.38];
 p.knees[1]=[p.knees[1][0]+hipDx*.62-d*.24*rearCoil,p.knees[1][1]+hipDy*.50];
 if(frontHeel>.02){
  const lift=1.9*frontHeel;
  const origSole=p.soles[0];
  p.soles[0]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-lift*w)];};
  p.ankles[0]=p.soles[0](-1.45,-4.9);
  p.feet[0]=p.soles[0](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 // Rear Hand (j=0): Coiled low-cheek Muay Thai sniper guard (0% Tribal-Sun chest or face occlusion!)
 p.shoulders[0]=[origSh[0][0]+hipDx*.46-d*.56*rearCoil,origSh[0][1]-chestRise*.78+hipDy*.28];
 const h0Goal=[origH[0][0]+hipDx*.38-d*1.35*rearCoil,origH[0][1]-chestRise*.44-.80*rearCoil+hipDy*.26];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 const fa0=Math.atan2(p.hands[0][1]-p.elbows[0][1],(p.hands[0][0]-p.elbows[0][0])*d)*180/Math.PI;
 p.fistAngles[0]=fa0;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 // Lead 81" Hand (j=1): Iconic relaxed probing Muay Thai jab/parry feint
 p.shoulders[1]=[origSh[1][0]+hipDx*.66+d*1.20*leadFeint,origSh[1][1]-chestRise*.70+hipDy*.26];
 const h1Goal=[origH[1][0]+d*5.0*leadFeint,origH[1][1]-chestRise*.36-1.50*leadFeint+hipDy*.24];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 const fa1=Math.atan2(p.hands[1][1]-p.elbows[1][1],(p.hands[1][0]-p.elbows[1][0])*d)*180/Math.PI;
 p.fistAngles[1]=fa1;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);
 p.handGrip=[0.06*rearCoil, 0.24+0.16*leadFeint];
}

// Bespoke Humanoid Robot Signature Stance Engine (All 12 Robots: S/A/B/C/D Tiers)
// Strictly preserves: 0px foot slide, rigid 2-bone IK (0% inverted elbow, 0% bone stretch),
// hierarchical phase lag (Pelvis 0% -> Torso +6% -> Lead Sensor/Hand +12%), and 0% visor occlusion!
function robotSignatureStance(p,id,phase){
 const d=p.d;
 const isAgile=id===ENGINEAI_T800||id===ENGINEAI_SE01||id===UNITREE_G1;
 const isKickReady=id===UNITREE_H1_2||id===DIGIT;
 const isDomestic=id===ONE_X_NEO||id===AMECA;
 const isPrecision=id===ATLAS||id===FIGURE_02||id===OPTIMUS||id===WALKER_S2||id===APOLLO;

 const breath=loadCurve(phase,0,isPrecision?.36:.40,1);
 const sink=loadCurve(phase,.06,.46,.92);
 const shLag=loadCurve((phase+.94)%1,.04,.44,.92);
 const leadWave=loadCurve((phase+.88)%1,.04,.28,.76);
 const rearWave=loadCurve((phase+.82)%1,.10,.48,.90);
 const heelLiftCurve=isKickReady?loadCurve(phase,.18,.44,.72):0;

 const hipDx=d*(isAgile?1.45:isKickReady?-.85:isDomestic?.35:.55)*sink;
 const hipDy=(id===UNITREE_G1?1.35:id===ENGINEAI_T800?1.15:isDomestic?.42:.62)*sink;
 const chestRise=(isDomestic?.75:isPrecision?.48:.92)*breath;
 const headRise=(isPrecision?.28:isDomestic?.55:.48)*shLag-hipDy*.22;

 p.hip=[p.hip[0]+hipDx,p.hip[1]+hipDy];
 p.belt=local(p.hip,d,p.pelvis);
 p.ribExpansion=(isDomestic?.38:isPrecision?.18:.32)*breath;
 p.breathHeadRise=headRise;
 p.head=[p.head[0]+hipDx*(isPrecision?.20:.45),p.head[1]-headRise];
 p.chin=[p.chin[0]+hipDx*(isPrecision?.20:.45),p.chin[1]-headRise];

 for(const j of [0,1]){
  p.roots[j]=[p.roots[j][0]+hipDx,p.roots[j][1]+hipDy];
  const kLift=(j===0&&heelLiftCurve>.02)?-1.25*heelLiftCurve:0;
  p.knees[j]=[p.knees[j][0]+hipDx*(j?.45:.60)+d*(j?-.22:.30)*sink,p.knees[j][1]+hipDy*.52+kLift];
 }
 if(heelLiftCurve>.02){
  const heelLift=1.8*heelLiftCurve;
  const origSole=p.soles[0];
  p.soles[0]=(u,v)=>{const pt=origSole(u,v); const w=Math.max(0,Math.min(1,(4-u)/7)); return [pt[0],Math.min(141,pt[1]-heelLift*w)];};
  p.ankles[0]=p.soles[0](-1.45,-4.9);
  p.feet[0]=p.soles[0](0,0);
 }

 const origSh=p.shoulders.map(v=>v.slice()), origEl=p.elbows.map(v=>v.slice()), origH=p.hands.map(v=>v.slice());
 const rearPull=id===ENGINEAI_T800?1.6:id===UNITREE_G1?1.35:isDomestic?.65:.95;
 p.shoulders[0]=[origSh[0][0]+hipDx*.55-d*.35*rearWave,origSh[0][1]-chestRise*.80];
 const h0Goal=[origH[0][0]+hipDx*.45-d*rearPull*rearWave,origH[0][1]-chestRise*.55-(isAgile?1.35:.75)*rearWave];
 p.elbows[0]=joint(p.shoulders[0],h0Goal,origSh[0],origEl[0],origH[0],1);
 p.hands[0]=h0Goal;
 p.fistAngles[0]=(isDomestic?-10:-22)+4.5*rearWave;
 p.fists[0]=local(p.hands[0],d,p.fistAngles[0])(KNUCKLE*.94*p.glove,0);

 const leadExt=id===ENGINEAI_SE01?5.4:id===OPTIMUS?4.2:id===ENGINEAI_T800?4.6:id===UNITREE_G1?4.4:id===AMECA?3.6:id===ONE_X_NEO?2.4:3.2;
 const leadVert=id===AMECA?-2.6:id===UNITREE_G1?-2.2:id===ENGINEAI_SE01?-1.6:-1.1;
 p.shoulders[1]=[origSh[1][0]+hipDx*.62+d*.75*leadWave,origSh[1][1]-chestRise*.72];
 const h1Goal=[origH[1][0]+d*leadExt*leadWave,origH[1][1]+leadVert*leadWave+hipDy*.35];
 p.elbows[1]=joint(p.shoulders[1],h1Goal,origSh[1],origEl[1],origH[1],1);
 p.hands[1]=h1Goal;
 p.fistAngles[1]=(isDomestic?-6:-14)-6.5*leadWave;
 p.fists[1]=local(p.hands[1],d,p.fistAngles[1])(KNUCKLE*.92*p.glove,0);

 if(id===ONE_X_NEO)p.handGrip=[0.52, 0.64+0.14*leadWave];
 else if(id===AMECA)p.handGrip=[0.42, 0.58+0.22*leadWave];
 else if(id===OPTIMUS)p.handGrip=[0.18, 0.34+0.36*leadWave];
 else if(id===APOLLO)p.handGrip=[0.30, 0.44+0.18*leadWave];
 else if(id===DIGIT)p.handGrip=[0.22, 0.38+0.14*leadWave];
}

// The rear glove protects the cheek. Only the lead hand measures range.
// Cycle at unequal frequencies so that the two fighters never bounce in sync.
function heavyweightGuard(p,t,long){
 const d=p.d,w=t*Math.PI*2;
 const reach=.5-.5*Math.cos(2*w+.85*Math.sin(w));
 const sway=Math.sin(w+(long?.55:1.2)*Math.sin(2*w));
 const dx=d*(long?1.15:2.5)*sway,dy=long?-.8+.65*reach:1.8+1.2*Math.sin(3*w);
 p.angle+=sway*(long?1.7:-3.3);
 p.lean+=(long?-2:3.5)+1.9*sway;
 p.ribExpansion=reach*.65;
 for(const k of ['head','chin','home']){p[k][0]+=dx;p[k][1]+=dy}
 p.handGrip=long?[.91,.42+.26*reach]:[.98,.96];
 for(const j of [0,1]){
  const sh=p.shoulders[j],el=p.elbows[j],wrist=p.hands[j];
  const origin=[sh[0]+dx*.75,sh[1]+dy*.8];
  const tx=long&&j?25+9*reach:j?14+2*sway:8+.9*sway;
  const target=[p.head[0]+d*tx,p.head[1]+(long&&j?8-6*reach:5-2*reach)];
  const limit=dist(sh,el)+dist(el,wrist)-.75;
  const mag=Math.min(1,limit/Math.max(.01,dist(origin,target)));
  const hand=target.map((v,i)=>origin[i]+(v-origin[i])*mag);
  const elbow=joint(origin,hand,sh,el,wrist,1);
  const angle=Math.atan2(hand[1]-elbow[1],d*(hand[0]-elbow[0]))*180/Math.PI;
  p.fistAngles[j]=angle;p.shoulders[j]=origin;p.elbows[j]=elbow;p.hands[j]=hand;
  p.fists[j]=local(hand,d,angle)(dist(wrist,p.fists[j]),0);
 }
}

export function idlePose(data,frame,look,who){
 const track=data.clips.idle[BASE_IDS[look.base]],last=track.length-1;
 const f=Math.min(last,Math.max(0,Math.floor(frame)));
 const id=signatureId(look),boxing=id===TYSON||id===NGANNOU;
 const isRobot=isHumanoidRobotId(id);
 const customStalk=id===DONG_HYUN_KIM||id===BAEKDU||id===PEREIRA||id===PAVLOVICH||id===YUJIRO||id===MADONGSEOK||id===BRUCE_LEE||id===HWANG_INSU||id===MICHEL_PEREIRA||id===ADULT_GON||id===KIM_JONG_UN||id===TRUMP||id===ADESANYA||id===PARK_JUNYONG||id===CARLOS_PRATES||id===MICHAEL_MORALES||id===ILIA_TOPURIA||id===ISLAM_MAKHACHEV||id===KHABIB_NURMAGOMEDOV||id===CONOR_MCGREGOR||id===CIRYL_GANE||isRobot;
 const guardBreath=!customStalk&&(boxing||id===YOON||id>=JON_JONES);
 const reference=boxing?Math.min(last,boxingGuardFrame(look.face)):(id===SILVERBACK||id===OHTANI||customStalk||guardBreath)?0:f;
 const p=fitRest(track[reference][who],look,who);
 p.finish();
 if(last>0&&id===SILVERBACK)braceSilverback(p,look,f/last);
 if(last>0&&id===DONG_HYUN_KIM){
  // Uneven southpaw range checks. The rear hand stays at the cheek and the soles stay planted.
  const t=2*Math.PI*f/last, load=.5-.5*Math.cos(t+.25*Math.sin(t));
  const probe=2.7*Math.sin(2*t-.6)+1.9*Math.sin(3*t-.9), tilt=1.4*Math.sin(t-.18);
  p.hip[1]+=1.35*load; p.lean+=1.9*tilt; p.pelvis-=1.7*tilt;
  p.ribExpansion=.8*load; p.angle-=2.4*tilt;
  for(const key of ['head','home','chin']){p[key][0]+=p.d*tilt; p[key][1]+=1.65*load;}
  for(const j of [0,1]){
   const dx=p.d*(tilt+(j?probe:.5*Math.sin(2*t))),dy=1.45*load+(j?2.25*Math.cos(2*t-.7):-.7*Math.sin(t));
   p.shoulders[j][0]+=dx*.28; p.shoulders[j][1]+=load;
   p.elbows[j][0]+=dx*.6; p.elbows[j][1]+=dy*.65;
   for(const k of ['hands','fists']){p[k][j][0]+=dx;p[k][j][1]+=dy;}
  }
 }
 if(last>0&&id===BAEKDU){
  const t=2*Math.PI*f/last, h=.5-.5*Math.cos(t);
  p.tailPhase=t;
  p.ribExpansion=.72*h;
  p.angle-=1.6*h;
  p.breathHeadRise=-1.05*h;
  for(let j=0;j<2;j++){
   const paw=(j?1.9:1.1)*Math.sin(t+j*.5);
   p.shoulders[j][1]-=.8*h;
   p.elbows[j][1]-=.5*h+.45*paw;
   p.hands[j][1]-=paw;p.fists[j][1]-=paw;
  }
 }
 if(last>0&&(id===JON_JONES||id===NGANNOU))heavyweightGuard(p,f/last,id===JON_JONES);
 else if(last>0&&guardBreath)breatheInGuard(p,id,f/last);
 if(last>0&&id===OHTANI)waggleBat(p,look,f/last);
 if(last>0&&id===PEREIRA)poatanStalkingStance(p,f/last);
 if(last>0&&id===PAVLOVICH)pavlovichStalkingStance(p,f/last);
 if(last>0&&id===YUJIRO)yujiroOgreStance(p,f/last);
 if(last>0&&id===MADONGSEOK)maDongSeokStalkingStance(p,f/last);
 if(last>0&&id===BRUCE_LEE)bruceLeeJkdStance(p,f/last);
 if(last>0&&id===HWANG_INSU)hwangInSuStrikerStance(p,f/last);
 if(last>0&&id===MICHEL_PEREIRA)michelPereiraCapoeiraStance(p,f/last);
 if(last>0&&id===ADULT_GON)gonAdultStance(p,f/last);
 if(last>0&&id===KIM_JONG_UN)kimInspectionStance(p,f/last);
 if(last>0&&id===TRUMP)trumpAccordionStance(p,f/last);
 if(last>0&&id===ADESANYA)adesanyaStylebenderStance(p,f/last);
 if(last>0&&id===PARK_JUNYONG)parkIronTurtleStance(p,f/last);
 if(last>0&&id===CARLOS_PRATES)carlosPratesMuayThaiStance(p,f/last);
 if(last>0&&id===MICHAEL_MORALES)michaelMoralesSpiderStance(p,f/last);
 if(last>0&&id===ILIA_TOPURIA)iliaTopuriaMatadorStance(p,f/last);
 if(last>0&&id===ISLAM_MAKHACHEV)islamMakhachevSamboStance(p,f/last);
 if(last>0&&id===KHABIB_NURMAGOMEDOV)khabibEaglePressStance(p,f/last);
 if(last>0&&id===CONOR_MCGREGOR)conorMcgregorKarateStance(p,f/last);
 if(last>0&&id===CIRYL_GANE)cirylGaneBonGaminStance(p,f/last);
 if(last>0&&isRobot)robotSignatureStance(p,id,f/last);
 return p;
}
