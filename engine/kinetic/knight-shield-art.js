// Riveted, shallowly ridged heater. Keep the rim, face, paint and rivets
// in one local frame, including foreshortening as the knight opens a line.
import {local} from '../build.js?v=20261221_092647_codex';
import {brush,steel as s,brass as g,cloth, ramp} from './knight-ink.js?v=20261221_092647_codex';

const enamel=ramp('121527 15223c 203756 2b4b70 41668a 6c90ac');
const linen=ramp('463e3c 8f836a c1b493 e2d8bb f8efce');
export function drawShield(L,p){
  const b=p.shield;
  const world=local(b.center,1,b.angle);
  const map=(x,y)=>world(x*b.scale,y);
  const {plate,fill,line,stud,dot}=brush(L,null,0,map);
  // Rim thickness remains visible edge-on. Leather grip and central stave.
  const thick=5+4*(1-b.scale);
  const back=brush(L,null,0,(x,y)=>world(x*b.scale-thick,y+1));
  back.plate(s[1],-37,-46,0,-51,35,-46,37,-12,31,15,16,38,0,54,-18,39,-32,18,-37,-6);
  back.fill(g[1],-35,-43,-20,-43,-20,27,-31,13,-35,-6);
  back.line(s[5],-35,-42,-35,-6,-31,12,-22,26,-12,37);
  for(const v of [-34,-11,10])back.line(s[3],-37,v,-14,v-2);
  plate(s[3],-37,-47,-20,-48,0,-51,22,-48,37,-47,37,-9,34,8,27,24,16,40,0,55,-16,40,-27,24,-34,8,-37,-9);
  fill(s[5],-35,-45,0,-49,35,-45,35,-8,31,9,23,25,13,39,0,52,-15,37,-26,21,-32,6,-35,-9);
  fill(s[2],0,-46,35,-45,34,-9,32,8,22,27,0,51);
  line(s[8],-35,-44,-3,-49,14,-47,34,-45);
  line(s[7],35,-44,35,-10,32,7,26,19);
  line(s[7],-36,-39,-35,-10,-32,5,-26,20,-18,32);
  line(s[1],-34,-42,-2,-46,32,-42,32,-8,29,8,22,22,11,38,0,48,-13,35,-24,20,-30,5,-33,-8,-34,-42);
  fill(enamel[2],-31,-40,0,-44,30,-40,29,-7,25,10,15,27,0,45,-14,29,-24,11,-29,-5);
  fill(enamel[3],-29,-38,-2,-41,0,43,-14,27,-23,11,-28,-6);
  fill(enamel[1],4,-40,28,-37,27,-2,20,17,8,31,3,34);
  fill(enamel[4],-27,-38,-7,-40,-22,-22,-26,-13);
  // Heraldry: double ivory chevron over a muted red chief.
  fill(cloth[2],-30,-40,0,-44,30,-40,30,-29,0,-32,-30,-29);
  fill(cloth[3],-29,-39,0,-43,0,-31,-29,-30);
  line(g[4],-29,-29,0,-32,29,-29);line(g[1],-28,-27,0,-30,28,-27);
  fill(linen[2],-29,-1,0,-21,29,-1,26,10,0,-8,-25,11);
  fill(linen[3],-29,-1,-2,-20,-2,-8,-25,10);
  line(linen[4],-27,-1,-2,-19,18,-6);line(enamel[0],-24,11,0,-6,25,11);
  fill(linen[2],-21,17,0,2,21,17,17,24,0,12,-17,24);
  fill(linen[3],-21,17,0,2,-1,12,-17,24);
  line(linen[4],-20,16,0,3,15,13);
  // Spine with a brass diamond and recessed steel cap. Small asymmetrical wear.
  line(enamel[0],2,-42,2,41);line(enamel[4],-2,-41,-2,40);
  fill(g[2],-2,-40,1,-42,1,40,0,44,-2,39);line(g[5],-1,-35,-1,-20);line(g[4],0,7,0,33);
  plate(g[2],-11,-12,0,-24,11,-12,0,1);
  fill(g[4],-10,-12,0,-22,8,-13,-1,-6);
  fill(s[1],-7,-12,0,-19,7,-12,0,-4);
  fill(s[5],-5,-12,-1,-17,5,-12,-1,-7);
  line(s[8],-4,-12,0,-16,2,-14);dot(s[7],0,-12);
  for(const [x,y] of [[-30,-41],[0,-46],[30,-41],[-33,-15],[32,-15],[-26,15],[26,15],[0,45]])stud(x,y,s);
  line(enamel[1],-21,-11,-17,-19);line(enamel[5],-22,-13,-19,-19);
  line(s[1],19,20,25,10);line(s[6],18,19,22,13);
  line(s[2],30,-34,36,-38);line(s[7],31,-32,36,-36);
}
