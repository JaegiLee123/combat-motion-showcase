// Authored game actions, not additional measured gait trials. Coordinates
// in the footprint sheets are WORLD ankle x, clearance and sole rotation.
// The two feet are exposed separately. The trailing leg has to finish
// coming under the body even after the first knuckles have arrested it.
import {drawing,curve,clamp,win,ramp,mix} from './silver-motion.js?v=20261219_224021_gemini';
const landings={
 jump:{
   release:35,land:63,up:40,start:53,end:51,coil:22,load:36,press:69,sink:34,
   near:[[35,-31,0,0],[36,-31,5,5],[41,-37,27,30],[47,-45,43,48],[53,-43,47,37],
         [58,-35,29,13],[62,-31,6,1],[63,-31,0,0]],
   far: [[34,-3,0,0],[35,-3,4,2],[41,-3,33,27],[50,6,56,35],[55,8,45,25],
         [61,0,21,6],[64,-3,4,0],[65,-3,0,0]]
 },
 leap:{
   release:32,land:64,up:33,start:47,end:55,coil:17,load:37,press:73,sink:37,
   near:[[32,-31,0,0],[33,-31,4,3],[37,-22,20,27],[46,13,44,54],[52,44,51,57],
         [57,76,43,43],[64,123,29,34],[70,166,14,19],[74,184,4,0],[75,185,0,0]],
   far: [[30,-3,0,0],[32,0,6,6],[38,24,33,26],[46,61,52,39],[52,95,49,45],
         [59,137,35,29],[65,181,19,14],[70,210,7,2],[71,213,4,0],[72,213,0,0]]
 },
 meteor:{
   release:36,land:71,up:63,start:53,end:52,coil:21,load:35,press:78,sink:37,
   near:[[36,-31,0,0],[37,-31,7,5],[43,-21,41,35],[50,3,65,59],[56,23,76,67],
         [62,38,66,46],[69,62,30,34],[74,82,17,21],[78,102,7,3],[79,104,4,1],[80,104,0,0]],
   far: [[35,-3,0,0],[36,-3,5,2],[42,7,42,32],[50,34,78,49],[55,55,85,46],
         [62,81,63,41],[69,105,27,18],[73,120,14,7],[76,132,5,0],[77,132,0,0]]
 }
};
export function flight(id,f,tilt){
 const s=landings[id];if(!s)return;
 const {release:a,land:b,start,end,coil,load,press,sink,up}=s;
 const u=clamp((f-a)/(b-a)),hang=4*u*(1-u);
 // Continue the derivatives of the arc on either side of flight. The
 // downward impulse is accepted over a few frames by flexing the limbs.
 const v0=(end-start+4*up)/(b-a),v1=(end-start-4*up)/(b-a);
 const height=f<a?curve(f,[[0,47.5],[coil,load],[a-6,start-v0*2.25,.68],[a,start,v0]]):
   f<=b?mix(start,end,u)+up*hang:
   curve(f,[[b,end,Math.max(v1,3*(sink-end)/(press-b))],[press,sink],[press+8,sink+5],
      [press+13,sink+4],[press+32,47.5]]);
 const feet=[s.near,s.far].map(keys=>drawing(keys,Math.max(keys[0][0],f)));
 const strain=win(f,a-13,a-3,b-6,b+2);
 const brace=win(f,b-5,b+2,press,press+10);
 return {a,b,hang,height,tilt,feet,strain,brace};
}
