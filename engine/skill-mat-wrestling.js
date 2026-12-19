import {local,mix} from './build.js?v=20261219_224021_gemini';
import {phase} from './mat-posing.js?v=20261219_224021_gemini';
import {exposure,matBody,plus,putArm,tuckMatHead} from './mat-contact-motion.js?v=20261219_224021_gemini';
import {armTrianglePair} from './arm-triangle-motion.js?v=20261219_224021_gemini';
import {footExposure} from './mat-contact-exposures.js?v=20261219_224021_gemini';

function matHead(p,roll){
 // In the side view the occiput is the mat contact, even when the face
 // continues rotating after the hip has stopped.
 const radius=p.size.head*17;
 p.head[1]-=roll*Math.max(0,p.head[1]+radius-140);
 p.chin=local(p.head,p.d,p.angle)(13*p.size.head,5*p.size.head);
}

const darceRed=[
 [0,142,117,32,12],[7,141,118,31,11],[13,139,119,27,9],[18,144,116,37,15],
 [20,147,116,41,16],[26,147,116,41,16],[32,146,114,40,14],[36,145,116,43,19],
 [39,143,118,45,22],[42,142,123,53,26],[45,144,129,56,26],[46,144,132,52,24],
 [49,144,132,46,18],[53,144,132,50,18],[59,144,132,48,17],[64,144,132,43,14],
 [67,144,132,48,18],[68,144,132,54,22],[71,144,132,50,19],[84,144,132,48,18],
 [95,144,132,49,18],[103,144,132,44,14],[113,148,126,38,13],[119,149,124,35,12],[126,149,124,35,12]
];
const darceBlue=[
 [0,204,120,38,16],[19,204,120,38,16],[20,204,120,38,16],[23,204,120,32,10],
 [29,204,120,42,18],[32,204,120,43,19],[38,212,113,36,17],[41,219,112,39,20],
 [43,223,114,43,23],[46,225,123,55,30],[48,226,130,63,37],[49,226,133,65,38],
 [52,226,133,63,34],[58,226,133,63,29],[68,226,133,63,29],[70,226,133,67,36],
 [74,226,133,64,30],[84,226,133,63,29],[96,226,133,63,29],[105,226,133,61,25],
 [113,226,133,57,24],[120,226,133,55,23],[126,226,133,55,23]
];
// Silhouette drawings at the brace, turn, edge-on crossing, two landings,
// contact and recovery. Cuff offsets follow the blue head, elbow offsets
// the corresponding shoulder. The hands travel on opposite sides of the band.
const darceCuffs=[
 // f, red wrist x/y, red elbow x/y, blue wrist x/y, blue elbow x/y
 [0,-16,16,3,17, 6,15,4,15],[13,-17,19,-1,18, 8,16,3,16],
 [20,-7,14,6,18, 6,15,2,17],[26,-8,14,6,18, 7,16,3,16],
 [32,-12,20,5,20, 4,18,0,15],[38,-14,25,6,19, -1,19,-2,15],
 [42,-12,28,10,20, -4,22,-4,15],[46,-9,17,8,16, 3,17,-2,14],
 [49,-6,12,6,11, 7,14,1,10],[53,-5,12,5,12, 9,14,2,12],
 [63,-10,14,1,14, 11,15,3,13],[67,-8,13,3,12, 11,15,3,13],
 [68,-3,10,9,10, 11,15,3,13],[70,-5,12,7,12, 13,12,4,12],
 [74,-6,13,5,13, 11,14,3,13],[85,-6,13,5,13, 10,15,4,13],
 [96,-6,13,5,13, 10,15,4,13],[113,-12,17,3,15, 8,18,3,16],
 [126,-12,18,2,16, 8,18,3,16]
];
const nearBlueShoe=[
 [0,226,139,0],[26,226,139,0],[31,222,138,10],[35,214,135,47],
 [39,199,131,78],[42,185,130,108],[46,192,134,84],[49,207,138,48],
 [53,221,138,17],[62,247,139,0],[103,247,139,0],[113,252,139,0],[126,252,139,0]
];
function darce(looks,f){
 const [rx,ry,rt,rf]=exposure(darceRed,f),[bx,by,bt,bf]=exposure(darceBlue,f);
 const roll=phase(f,26,53),lag=phase(f,31,52),open=phase(f,96,118);
 const [ra,rp]=footExposure('darce-choke','RB',f),[ba,bp]=footExposure('darce-choke','BB',f);
 // Red arrives on his side first. Blue is still high on the turn drawing,
 // then drops into the rear plane of the same low silhouette.
 const side=phase(f,32,46),land=phase(f,37,49),release=phase(f,103,120);
 const folded=side*(1-.42*release),lower=land*(1-.32*release);
 const a=matBody(looks[0],1,[rx+5*side,ry],rt+29*folded,rf+47*folded,
  [[162,135],[rx-12+35*roll,128-12*Math.sin(Math.PI*roll)]],
  [[143,139,180,0],[123+38*roll,139-16*Math.sin(Math.PI*roll),180-ra,rp]],.88);
 const recover=phase(f,99,113),kneeX=207+28*phase(f,52,66)+7*recover;
 const fore=exposure(nearBlueShoe,f);
 const b=matBody(looks[1],-1,[bx-6*land,by],bt+13*lower,bf+17*lower,
  [[kneeX,135-16*phase(f,52,68)+5*recover-2*Math.sin(phase(f,52,113)*Math.PI)],[bx+11+6*lower,128-11*Math.sin(Math.PI*lag)-8*lower]],
  [[...fore,0],
   [237+18*lag,139-15*Math.sin(Math.PI*lag),ba,bp]],.93);
 tuckMatHead(a,.85*folded);matHead(a,side);matHead(b,land);
 a.chestYaw=.91*Math.sin(Math.PI*roll);b.chestYaw=.77*Math.sin(Math.PI*lag);
 a.chestYaw+=.58*folded;b.chestYaw-=.30*lower;
 a.turnAngle=.48*Math.sin(Math.PI*roll)+.97*folded;b.turnAngle=-.52*Math.sin(Math.PI*lag)-.32*lower;
 const join=phase(f,8,20)*(1-.38*open),shock=phase(f,68,70)*(1-phase(f,70,74));
 const [wx,wy,ex,ey,bwx,bwy,bex,bey]=exposure(darceCuffs,f);
 const redCuff=plus(b.head,wx-10*folded,wy-8*folded),home=plus(a.shoulders[0],15,10);
 putArm(a,0,mix(home,redCuff,.56+.44*join),plus(a.shoulders[0],ex+3*folded,ey-7*folded));
 putArm(a,1,mix(plus(a.shoulders[1],15,6),plus(b.head,-12+4*folded,10-9*folded+9*Math.sin(Math.PI*roll)),join),
  plus(a.shoulders[1],5,13));
 putArm(b,0,plus(b.head,bwx+shock-21*lower,bwy-shock-6*lower),plus(b.shoulders[0],bex+3*lower,bey-5*lower));
 putArm(b,1,plus(b.hip,-10+3*open,2),plus(b.hip,1,4));
 a.grip=.5+.33*join;b.grip=.6;
 return [a,b];
}
export function wrestlingSubmission(looks,skill,f,blend){
 return skill.id==='arm-triangle'?armTrianglePair(looks,skill,f,blend):darce(looks,f);
}
