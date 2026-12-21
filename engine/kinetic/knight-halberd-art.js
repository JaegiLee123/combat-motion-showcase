// An ash haft runs through a steel socket. The hook, blade and spike are
// one rotating head. The haft remains round when the edge turns toward us.
import {brush,steel as s,blade as b,brass as g,cloth as red,ramp} from './knight-ink.js?v=20261221_092647_codex';
const wood=ramp('271925 452728 70412d 985933 b87c48 e0af71');
export function halberd(L,p){
  const {butt,axis:[u,v],side:[a,c]}=p.pole;
  const k=p.blade.projection;
  const shaft=(x,y)=>[butt[0]+u*x-v/k*y,butt[1]+v*x+u/k*y];
  const face=(x,y)=>[butt[0]+u*x+a*y,butt[1]+v*x+c*y];
  const stick=brush(L,null,0,shaft);
  const {plate,fill,line,stud,dot}=stick;
  plate(wood[2],1,-4,187,-4,187,4,1,4);
  fill(wood[3],5,-3,181,-3,181,1,5,1);
  line(wood[5],7,-2,161,-2);line(wood[1],9,3,170,3);
  for(let i=0;i<6;i++)line(wood[4],12+i*23,0,23+i*23,0);
  // Iron shoe and leather wraps with a directional seam.
  plate(s[2],0,0,3,-5,15,-5,15,5,3,5);
  fill(s[5],3,-3,13,-3,13,0,2,0);
  line(s[8],5,-3,13,-3);line(g[4],12,-4,12,4);
  for(const [start,end] of [[17,49],[89,118]]){
    fill(wood[1],start,-4,end,-4,end,4,start,4);
    for(let i=start+1;i<end-1;i+=5){
      line(wood[3],i,-3,i+3,3);line(wood[4],i+1,-3,i+3,0);
    }
    for(const x of [start,end]){
      line(s[0],x+2,-4,x+2,4);line(g[3],x,-4,x,4);dot(g[5],x,-2);
    }
  }
  plate(s[3],132,0,146,-4,188,-5,188,5,146,4);
  fill(s[5],140,0,149,-3,182,-3,182,0);line(s[7],148,-3,171,-3);
  for(const x of [146,155,164])stud(x,0,s);
  fill(red[2],125,-4,137,-4,137,4,125,4);line(red[5],126,-3,136,-3);
  for(const x of [125,130,135])line(red[1],x,-3,x+3,3);
  const h=brush(L,null,0,face);
  // Rake a narrow reflection across the cheek when the head swings past
  // the front leg. Keep it on the steel even when combat FX are disabled.
  const tilt=Math.abs(p.blade.pitch-104);
  const glint=tilt<16?2:tilt<32?1:0;
  // A second, dark bevel separates moving steel from the polished thigh
  // plates when the haft is inverted across the foreground.
  if(p.blade.pitch>80){
    h.fill(s[0],163,3,175,16,165,28,184,33,196,32,212,26,205,9,204,3);
    h.fill(s[0],171,-1,180,-14,169,-27,189,-24,205,-5);
    if(glint){
      h.fill(s[0],165,3,170,16,162,29,184,34,198,33,214,27,205,4);
      h.fill(s[0],170,1,178,-13,167,-28,190,-26,206,-4);
    }
  }
  // The backswept beak opens a negative space between the point and shaft.
  h.plate(b[3],174,-2,182,-10,183,-15,174,-23,188,-21,196,-13,203,-4);
  h.fill(b[5+glint],179,-21,187,-19,196,-10,192,-6,185,-9,185,-15);
  h.fill(b[7],176,-22,188,-21,198,-10,188,-17);
  h.line(b[8],176,-22,188,-20,196,-12);
  h.line(b[1],183,-16,186,-11,183,-6);
  // Asymmetrical axe: hollow heel, full belly and long upper horn.
  h.plate(b[2],165,3,202,3,201,11,208,25,196,29,186,29,175,28,169,26,175,18,174,12);
  h.fill(b[4+glint],168,4,200,4,198,12,203,22,196,24,184,24,175,22,178,17,176,11);
  h.fill(b[5+glint],180,5,198,5,195,12,193,20,181,21,183,15);
  h.fill(b[6+glint],193,6,198,5,198,12,202,21,196,22);
  h.fill(b[3],171,5,179,6,181,15,178,20,177,11);
  h.line(b[1],174,21,184,24,197,24,205,21);
  h.fill(b[7],170,25,176,22,186,25,197,25,205,22,207,24,198,27,186,28,176,27);
  h.line(b[8],171,25,183,28,195,28,206,24);
  if(p.blade.pitch>80)h.line(b[8],171,24,182,26,195,26,206,23);
  h.line(b[6],199,5,201,14,206,22);h.line(b[8],203,18,207,24);
  h.plate(s[1],184,13,188,9,192,13,188,18);
  h.fill(g[3],185,13,188,10,191,13,188,16);h.line(g[5],186,13,188,11);
  if(Math.abs(u*c-v*a)<.15)h.line(b[8],169,26,186,29,208,25);
  // Thick spine, riveted socket, and the polished four-facet spike.
  plate(s[2],168,-6,202,-6,206,-3,206,3,202,6,168,6);
  fill(s[5],169,-5,201,-5,203,-2,169,-1);
  line(s[8],169,-4,198,-4);line(s[1],170,3,199,3);
  for(const x of [168,200]){
    fill(g[2],x,-6,x+4,-6,x+4,6,x,6);line(g[4],x+1,-5,x+1,5);dot(g[5],x+1,-3);
  }
  for(const x of [177,187,195])stud(x,0,g);
  plate(b[4],204,-3,211,-6,238,0,211,6,204,3);
  fill(b[7],205,-2,211,-5,236,0,205,0);
  fill(b[3],205,1,232,1,211,4,205,2);
  line(b[8],207,-3,211,-5,236,0);line(b[6],212,4,231,1);
  line(b[1],206,0,225,0);dot(b[8],236,0);
  if(glint)line(b[7],206,2,214,3,231,1);
}
