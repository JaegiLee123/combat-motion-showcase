// Guard, recoil and a short display advance use the same original animal.
// No opponent is contacted. Each shoulder accepts load on its own exposure.
import {R,mix,ramp,win,clamp} from './silver-motion.js?v=20261219_224021_gemini';
const {atan2,round,max}=Math;
const shut=(f,k)=>win(f,k-3,k,k+1,k+5);
export function response(id,f,tilt,gape){
 if(id==='bluff'){
   const raise=win(f,17,30,34,41),snub=win(f,35,41,43,50),
     beat=win(f,45,51,54,61),back=win(f,66,76,84,101);
   const rumble=win(f,28,44,62,80),after=win(f,90,97,100,110);
   const turn=.55*win(f,2,13,17,25)+.36*win(f,77,90,97,116);
   const chest=1.56*win(f,3,23,32,56)+.87*win(f,51,59,61,77)+.72*win(f,78,90,95,116)-.72;
   const breath={swell:chest,expel:.45*rumble+.64*after,oral:gape*.96+.18*after,power:1.14,flare:rumble};
   return {id,f,tilt,turn,breath,open:gape,eye:round(-1.2*win(f,3,7,18,26)+win(f,69,77,85,95)),
     blink:max(.55*win(f,17,25,29,32),.55*snub,shut(f,86)),
     head:[4.3*rumble-1.9*back,2.9*snub+1.8*beat-2.5*rumble],
     shifts:[[-3*raise+7*beat-5*back,2*beat],[8*raise+4.7*snub-2*beat,-4*raise+3*snub]],
     rolls:[8*beat+10*back,-5*raise+8*back]};
 }
 if(id==='brace'){
   const shield=win(f,17,32,61,79),give=win(f,37,41,44,56),
     follow=win(f,39,45,48,63),parry=win(f,50,60,63,73);
   const pressure=win(f,32,41,48,68),vent=win(f,38,42,46,54),pant=win(f,61,72,76,92);
   const breath={swell:1.32*win(f,4,24,35,47)+.92*win(f,47,59,63,81)+.5*win(f,84,96,98,109)-.58,
     expel:vent+.49*pant,oral:.31*vent+.19*pant,power:.85,flare:pressure};
   return {id,f,tilt,turn:.23*shield+.22*give-.1*parry,breath,open:0,
     eye:round(win(f,10,15,19,26)-1.26*win(f,42,49,58,66)),
     blink:max(.5*pressure,shut(f,41),shut(f,88)),
     head:[-2.5*shield-1.8*give,3.6*shield+2.6*follow],
     shifts:[[1.5*shield-4*follow,-3.1*shield+2*follow],[5*shield-7.7*give+5*parry,-3*shield+2.5*give]],
     rolls:[-4*shield+8*follow,7*shield-7*parry]};
 }
 if(id==='recoil'){
   const snap=win(f,18,24,27,40),spread=win(f,19,31,36,55),wind=win(f,26,39,46,63);
   const brake=win(f,48,54,57,68),low=win(f,59,65,70,81);
   const gasp=win(f,19,23,27,37),letGo=win(f,48,56,63,73),air=win(f,77,86,92,112);
   const breath={swell:.7*win(f,0,12,15,26)+1.57*win(f,28,40,44,58)+1.15*win(f,61,76,79,101)-.69,
      expel:gasp+.74*letGo+.67*air,oral:gape+.25*letGo+.21*air,power:.98,flare:gasp+.55*letGo};
   return {id,f,tilt,turn:.67*win(f,18,25,28,47)+.31*win(f,68,85,91,111),breath,open:0,
     eye:round(-1.75*win(f,21,26,38,45)+1.32*win(f,44,49,72,80)),blink:max(shut(f,22),.49*spread,shut(f,56),shut(f,96)),
     head:[-6.3*snap+2.4*brake,-2.6*snap+1.6*brake+1.1*low],
     shifts:[[-4*snap+5*wind+3*brake,2*spread+2*brake],[7.7*spread-3*brake,-5*spread+2.1*low]],
     rolls:[-11*spread+5*wind,8*spread+7*wind]};
 }
}
export function present(g,j,s,p){
 const {id,f,shifts}=g.response;
 s[0]+=shifts[j][0];s[1]+=shifts[j][1];
 if(id==='brace'){
   const guard=win(f,19,32,61,77);
   p[0]+=(j?8:13)*guard;p[1]+=(j?2:11)*guard;
 }
 // The anchor is a world coordinate. Lock only within the final fraction
 // of the landing, never drag one palm through another to reset a pose.
 const away=id==='bluff'&&f>=(j?32:46)&&f<=(j?93:77);
 const pin=(j?70:39)+(away?47:id==='recoil'&&f>=40?-32:0);
 const w=1-ramp(-p[1],16.36,20.5);
 p[0]=mix(p[0],pin-g.x,w);
 if(w===1)p[1]=-16;
}
export function rollHand(r,j,[,elbow,p]){
 const fore=atan2(p[1]-elbow[1],p[0]-elbow[0])/R;
 const curl=r.id==='brace'?5:r.id==='bluff'?14:10;
 return mix(67,clamp(fore+curl+r.rolls[j],-112,117),ramp(-p[1],16.36,49));
}
