import {brush,angle,steel,blade,dark,brass as g,cloth as c} from './knight-ink.js?v=20261221_092647_codex';
import {halberd} from './knight-halberd-art.js?v=20261221_092647_codex';
import {drawShield} from './knight-shield-art.js?v=20261221_092647_codex';
import {helmet} from './knight-helm.js?v=20261221_092647_codex';
import {local,dist} from '../build.js?v=20261221_092647_codex';

// Sabatons remain in the ground frame. The heel and articulated toes never
// inherit the angle of the greave. The back foot is turned slightly outward.
function boot(L,ankle,i,s){
  const {plate,fill,line,stud}=brush(L,ankle,0,(x,y)=>[ankle[0]+(i?x:x*.83-1),ankle[1]+y]);
  plate(s[2],-10,-7,6,-8,10,-3,19,1,27,2,31,6,31,8,25,10,8,10,3,9,-2,10,-11,10,-12,4);
  fill(s[0],-11,7,-4,6,5,8,26,7,31,6,30,9,5,10,-11,9);
  fill(s[4],-10,-2,5,-5,14,0,25,2,28,5,15,6,8,6,-9,5);
  fill(s[2],-10,2,0,1,7,5,0,6,-10,5);
  for(let j=0;j<4;j++){
    const x=3+5*j,y=-4+Math.min(j*2,6);
    fill(s[5],x,y,x+4,y+1,x+6,5,x+2,5);
    line(s[1],x,y,x+2,5);line(s[7],x+2,y,x+4,y+1);
  }
  fill(s[6],21,1,27,2,30,5,25,5);line(s[8],22,2,26,2);
  line(s[3],-10,7,1,7,4,8,21,8,29,7);
  stud(-7,3,s);
}
function leg(L,p,i){
  const s=i?dark:steel;
  const hip=p.roots[i],knee=p.knees[i],foot=p.ankles[i];
  boot(L,foot,i,s);
  {
    const {plate,fill,line,stud}=brush(L,hip,angle(hip,knee)-90);
    plate(s[2],-14,-3,11,-3,14,9,10,37,6,43,-9,41,-14,17);
    fill(s[4],-12,8,11,7,9,30,3,40,-6,36,-9,25);
    fill(s[6],-7,18,8,14,7,30,2,36,-2,33);
    fill(s[7],-4,22,5,18,2,31,-1,33);
    line(s[8],3,20,2,27);line(s[5],-11,19,-8,33);
    line(s[1],-11,24,-6,27,-4,32);line(s[3],9,23,6,35);
    line(s[2],-10,32,1,37,9,33);line(s[6],-9,31,0,35,8,32);stud(-7,30,s);
  }
  {
    const {plate,fill,line,stud}=brush(L,knee,angle(knee,foot)-90);
    plate(s[2],-10,0,10,-2,10,16,6,31,8,39,2,43,-8,41,-9,33,-12,19);
    fill(s[4],-10,9,8,8,8,17,4,29,6,37,-2,41,-7,35,-9,24);
    fill(s[6],-6,10,5,9,4,19,2,30,5,37,-1,39,-3,27,-7,17);
    fill(s[7],-3,13,4,11,1,26,-1,34,-2,26);
    line(s[8],2,12,0,23);line(s[6],0,30,2,36);
    line(s[3],7,11,4,27,6,35);line(s[5],-11,12,-10,22,-8,29);
    line(s[1],-10,10,1,15,10,10);line(s[6],-8,12,1,16,8,13);
    line(s[1],-8,35,-4,38,2,40,6,37);line(s[7],-5,36,1,38);
    stud(-6,33,s);
  }
  {
    const {plate,fill,line,stud}=brush(L,knee,i?7:-12);
    // Wing and cop overlap both moving segments.
    plate(s[2],-12,-8,-5,-11,6,-11,12,-7,14,1,8,9,-1,12,-12,7,-16,0);
    fill(s[4],-11,-7,1,-9,9,-7,12,-2,10,4,1,9,-9,5);
    fill(s[6],-7,-6,5,-9,11,-4,10,0,3,6,-4,3);
    fill(s[7],-2,-7,5,-8,10,-4,4,0,-3,1);line(s[8],-3,-5,4,-7,8,-5);
    line(s[2],-5,2,2,6,10,1);line(s[7],-4,4,1,7,8,4);
    plate(s[3],-14,-10,-9,-8,-5,-2,-6,5,-9,9,-16,4,-18,-4);
    fill(s[5],-14,-8,-10,-6,-7,-2,-10,4,-15,1);
    line(s[7],-16,-5,-14,-8,-10,-6);stud(-12,-2);
  }
}
function tasset(L,p,i){
  const s=i?dark:steel;
  const {plate,fill,line,stud}=brush(L,p.roots[i],angle(p.roots[i],p.knees[i])-90);
  plate(s[2],-14,-7,10,-6,13,2,14,14,12,19,3,25,-13,21,-17,14);
  fill(s[4],-10,-4,10,0,12,14,10,19,3,22,-10,19);
  fill(s[6],-4,-2,7,0,9,15,3,22,-2,19);
  for(let j=0;j<3;j++){
    const y=j*6;
    line(s[1],-14,y,-7,y+3,3,y+5,12,y+1);
    line(s[6],-14,y-1,-6,y+2,3,y+4,11,y);
    line(s[8],-3,y+2,3,y+3);stud(-11,y+4,s);
  }
  line(s[1],-14,17,-9,20,2,23,11,19);line(s[6],-12,17,2,21,9,18);stud(9,14,s);
}
function harness(L,p){
  const {plate,fill,line,mail,stud}=brush(L,p.hip,p.lean);
  plate(steel[1],-22,-14,19,-13,26,-2,24,12,9,17,-15,15,-26,7);
  mail(-19,-1,38,13);
  const [a,b,curl]=p.hem;
  fill(c[1],-9,1,6,3,9+a,20,-3+curl,25,-9+b,19);
  fill(c[3],-6,5,1,7,-2+curl,21,-7+b,18);
  line(c[4],-6,6,-6,14);line(g[3],-8+b,19,-3+curl,23,7+a,19);
  tasset(L,p,1);tasset(L,p,0);
  const s=steel;
  plate(s[2],-24,-14,22,-14,26,-1,21,4,3,8,-19,5,-26,0);
  for(let j=0;j<2;j++){
    const y=-10+6*j;
    fill(s[4],-22,y-1,16,y-1,22,y-4,24,y+3,7,y+6,-16,y+4,-23,y+1);
    fill(s[6],-9,y,10,y+1,13,y+5,3,y+6,-8,y+4);
    line(s[1],-23,y+1,-13,y+5,6,y+7,23,y+3);
    line(s[7],-12,y+4,4,y+6,16,y+4);
    stud(-18,y+1,s);
  }
  plate(g[1],-23,-13,-9,-10,9,-9,21,-12,22,-6,7,-2,-11,-4,-23,-7);
  line(g[2],-23,-12,-9,-9,9,-8,21,-11);
  for(let j=0;j<4;j++)stud(-19+j*6,-9+Math.min(j,2));
  plate(g[3],5,-10,14,-11,16,-5,14,-2,5,-2,3,-7);
  fill(g[1],7,-8,13,-9,13,-5,7,-4);line(g[5],6,-9,13,-10,14,-7);line(g[4],11,-7,15,-7);
  // Fluted breastplate with a separate rising upper shell.
  const bone=local(p.hip,1,p.lean);
  const panel=brush(L,null,0,(x,y)=>{
    const rise=Math.min(1,Math.max(0,(-y-12)/30)),twist=(p.turn||0)*rise;
    return bone(x+twist*(.24-.009*x),y-1.45*p.lung+twist*.08);
  });
  panel.plate(s[2],-22,-49,-11,-57,11,-57,24,-50,29,-39,30,-32,24,-20,22,-12,10,-8,-11,-10,-22,-15,-21,-23,-27,-35);
  panel.fill(s[4],-16,-49,-3,-53,13,-53,24,-47,28,-36,26,-28,19,-17,7,-12,-8,-15,-17,-26);
  panel.fill(s[6],-8,-48,6,-52,18,-48,25,-43,27,-34,18,-25,8,-22,-3,-26,-9,-33);
  panel.fill(s[7],-4,-41,8,-49,19,-46,25,-39,23,-34,11,-28,3,-30);
  panel.fill(s[8],4,-40,11,-46,19,-43,22,-39,12,-35,7,-35);
  panel.fill(s[5],11,-48,16,-46,19,-34,15,-15,12,-11,14,-35);
  panel.line(s[8],12,-45,16,-37,13,-24,10,-13);
  panel.line(s[3],16,-43,18,-36,16,-23,12,-13);
  for(let i=0;i<3;i++){
    const y=-17-i*5;
    panel.line(s[2],-18,y,-5,y+2,5,y-4,11,y-13);
    panel.line(s[6],-13,y+2,-5,y+3,4,y-2,9,y-9);
    panel.line(s[3],18,y-9,22,y-3,27,y-7);
    panel.line(s[7],18,y-8,22,y-2,26,y-5);
  }
  panel.line(s[1],-21,-16,-10,-12,8,-10,21,-13);
  panel.line(g[3],-19,-17,-10,-13,9,-11,20,-14);
  panel.line(g[5],2,-13,9,-12);
  // Cloth collar and laminated gorget bridge the chin and shoulder sockets.
  panel.plate(s[1],-17,-46,-14,-64,15,-65,25,-53,23,-43,13,-38,-4,-41);
  panel.mail(-10,-60,28,12);
  panel.fill(c[2],-18,-54,-8,-51,16,-50,21,-53,22,-47,12,-44,-6,-47);
  panel.line(c[4],-14,-52,-4,-49,9,-48);
  panel.plate(s[4],-17,-53,-3,-47,13,-45,25,-51,26,-46,18,-40,12,-37,-5,-41,-16,-47);
  panel.fill(s[6],-7,-47,12,-43,24,-49,21,-44,13,-39);
  panel.line(s[8],3,-44,13,-42,20,-46);
  panel.stud(-7,-46);panel.stud(21,-45);
}
function pauldron(L,p,i,s){
  const {plate,fill,line,stud}=brush(L,p.shoulders[i],i?9:-12+p.brace*4);
  // Overlapping lames underneath a raised shoulder cap.
  for(let j=2;j>=1;--j){
    const y=-3+6*j;
    plate(s[2],-16,y-7,13,y-7,15,y+3,8,y+8,-4,y+10,-16,y+4);
    fill(s[4],-15,y-2,13,y,11,y+5,2,y+7,-10,y+5);
    fill(s[6],2,y,12,y-1,12,y+4,5,y+6);
    line(s[6],-14,y+3,-5,y+7,7,y+6,13,y+3);line(s[8],2,y+6,8,y+5);
    stud(-11,y+1,s);
  }
  plate(s[2],-18,2,-16,-7,-11,-13,-4,-16,6,-16,14,-10,17,-1,16,6,7,10,-5,11,-16,7);
  fill(s[4],-16,1,-15,-6,-9,-12,-3,-14,6,-14,13,-8,15,-1,13,4,5,7,-9,4);
  fill(s[6],-12,-4,-9,-10,-2,-14,6,-13,12,-8,14,0,8,4,0,3,-6,0);
  fill(s[7],-6,-7,-2,-13,6,-12,12,-6,12,-2,6,-2,-3,-4);
  fill(s[8],-4,-9,0,-13,6,-11,10,-7,8,-6,2,-8,-1,-6);
  line(s[7],-16,0,-14,-6,-10,-10);
  line(s[5],-15,0,-11,-3,-8,-6);
  line(s[3],-16,3,-7,2,0,-1);line(s[5],-14,4,-6,4,1,1);
  line(s[1],-15,6,-6,9,6,8,15,4);
  line(s[6],-14,5,-5,8,5,7,15,3);line(s[8],4,7,10,5);
  stud(11,1);stud(-11,2);
}
function arm(L,p,i){
  const s=i?dark:steel;
  const shoulder=p.shoulders[i],elbow=p.elbows[i],hand=p.hands[i];
  {
    const axis=local(shoulder,1,angle(shoulder,elbow)-90);
    const {plate,fill,line,mail}=brush(L,null,0,(x,y)=>axis(x,y*dist(shoulder,elbow)/36));
    plate(s[2],-11,5,9,3,11,29,6,37,-7,35,-10,24);
    fill(s[4],-7,12,7,11,8,24,1,30,-7,27);
    fill(s[6],2,16,8,13,8,26,3,28);
    line(s[8],6,15,6,23);line(s[5],-8,17,-7,24);
    line(s[0],-9,23,0,26,10,24);line(s[6],-8,22,0,25,9,23);mail(-6,28,14,5);
  }
  pauldron(L,p,i,s);
  {
    const size=i?28:40;
    const axis=local(elbow,1,angle(elbow,hand));
    const {plate,fill,line,stud}=brush(L,null,0,(x,y)=>axis(x*dist(elbow,hand)/size,y));
    const w=size-8;
    plate(s[2],-1,-8,10,-11,w,-7,size,-5,size,5,w,7,12,10,0,9);
    fill(s[4],3,-6,12,-10,w,-6,w,3,13,7,3,5);
    fill(s[6],6,-6,14,-9,w,-6,w,0,12,-1,4,2);
    fill(s[7],10,-6,14,-8,w,-5,w-4,-3,11,-4);
    line(s[8],11,-6,14,-7,w-6,-6);line(s[3],7,4,18,2,w,3);
    line(s[5],6,7,13,8,w-3,6);
    line(s[1],w-7,-7,w-4,0,w-5,7);line(s[6],w-5,-6,w-3,-1,w-4,6);
    plate(s[3],w-4,-10,w+4,-8,w+6,7,w-3,10,w-1,0);
    fill(s[6],w-3,-9,w+3,-7,w+4,0,w+1,0);
    line(s[8],w-2,-8,w+2,-7);line(s[5],w+1,2,w+1,7);
    stud(w+2,4);
  }
  {
    const {plate,fill,line,stud}=brush(L,elbow,-8+p.lung*4);
    plate(s[2],-13,-3,-9,-10,0,-12,8,-8,11,-2,8,8,-2,12,-10,8);
    fill(s[4],-11,-4,-8,-9,1,-10,7,-6,8,1,3,6,-9,4);
    fill(s[6],-8,-6,-2,-10,5,-7,7,-2,0,1,-7,-1);
    line(s[8],-5,-6,-2,-8,3,-7);line(s[7],-7,6,-3,8,5,5);
    line(s[1],-11,2,-6,5,2,4,9,-1);stud(-6,-1);
  }
}
function gauntlet(L,p,i){
  const s=i?dark:steel;
  const hand=p.hands[i],wrist=p.wrists?.[i]||p.elbows[i];
  // Dorsal metacarpal plate and flared cuff run into the vambrace.
  // Rotation of the hilt is absorbed by the thumb and four smaller lames.
  {
    const {plate,fill,line,stud}=brush(L,hand,angle(wrist,hand));
    plate(s[2],-12,-6,-6,-9,3,-10,9,-6,10,2,6,8,0,10,-9,7,-12,5);
    fill(s[5],-10,-4,-5,-8,3,-8,8,-5,6,0,0,4,-8,2);
    fill(s[6],-8,-5,-4,-8,4,-8,7,-5,-1,-2,-7,-1);
    line(s[8],-6,-6,-2,-7,4,-7);
    line(s[3],-8,3,-2,6,4,5);
    line(s[1],-10,-6,-8,1,-9,6);line(s[6],-12,-5,-10,1,-11,5);
    stud(-7,3,s);
  }
  const {fill,line}=brush(L,hand,p.blade.pitch);
  // The wrapped fingers occupy a strip across the shaft, not a second
  // block with an outline that swivels independently of the arm.
  fill(s[2],-7,-2,-2,-4,7,-3,8,4,4,8,-5,7,-8,4);
  for(let j=0;j<4;j++){
    const x=-7+4*j,y=Math.abs(1-j);
    fill(s[4],x,y-2,x+2,y-2,x+3,3,x+1,6,x,5);
    line(s[1],x-1,y-2,x-1,4);line(s[7],x,y-1,x+2,y-1);
    line(s[3],x,4,x+2,3);
  }
  if(i){
    fill(s[4],-7,-2,-4,-5,4,-4,6,-1,0,2,-4,2);
    line(s[7],-7,-3,-3,-5,2,-4);line(s[1],-6,1,0,3,6,-1);
  }else{
    fill(s[5],1,-7,5,-6,8,-3,7,1,4,-1);
    line(s[8],2,-6,5,-5,7,-3);line(s[2],1,-5,3,-2,7,1);
  }
}
function sword(L,p){
  const s=blade;
  const axis=local(p.blade.guard,1,p.blade.pitch);
  const {plate,fill,line,dot}=brush(L,null,0,(x,y)=>axis(
    x*(p.blade.projection??1)*(p.shield?(x<0?27/44:90/111):1),
    Math.abs(y)>6?y*(p.blade.quillons??1):y));
  // Straight double edge, central ridge and fuller. A short reflection moves
  // with incidence, never along a separate trajectory outside the blade.
  plate(s[3],-3,-4,7,-5,66,-3,92,-2,111,0,92,2,66,3,7,5,-3,4);
  fill(s[6],0,-4,8,-5,68,-3,98,-1,110,0,0,0);
  fill(s[7],5,-3,8,-4,58,-3,73,-2,14,-2);
  line(s[8],3,-4,8,-5,66,-3,93,-2,110,0);
  line(s[5],5,4,10,5,69,3,94,2,110,0);
  line(s[8],4,0,108,0);line(s[4],6,1,60,1);
  line(s[2],5,2,30,2,42,1);line(s[5],6,-2,31,-2,44,-1);
  const u=27+20*p.lung+14*p.brace;
  fill(s[8],u,-3,u+8,-3,u+3,-1,u-4,-1);
  line(s[7],u+7,1,u+2,2);
  plate(g[0],-42,-3,-2,-4,0,4,-42,4);
  for(let i=-41;i<-3;i+=3)line(g[2],i,-3,i+2,3);
  plate(s[2],-46,-4,-41,-6,-38,-4,-37,2,-40,6,-46,5,-49,1);
  fill(s[6],-47,-2,-44,-5,-41,-4,-39,0,-42,3,-47,1);
  line(s[8],-46,-3,-42,-4);line(g[4],-40,-4,-39,4);
  // Quillons slope toward the tip; counter-shaded steel with brass collar.
  plate(s[2],-4,-4,-2,-16,1,-20,5,-20,3,-12,2,-5,5,0,2,5,4,14,6,20,2,20,-1,16,-4,5,-5,1);
  fill(s[5],-3,-4,-1,-16,2,-19,4,-19,1,-11,0,-4,-1,4,2,15,4,19,1,17);
  line(s[8],-2,-6,0,-15,2,-18);line(s[7],0,4,3,15,4,17);
  line(g[4],0,-18,4,-17);line(g[4],2,18,5,17);
  fill(g[2],-5,-3,0,-6,4,-3,5,2,0,6,-4,3);
  fill(g[4],-4,-3,0,-5,4,-2,2,1,0,3);
  line(g[5],-3,-3,0,-5,3,-3);
  fill(g[0],-2,-1,0,-3,2,0,0,3);dot(g[5],0,-1);
}

export function drawKnight(L,p,{open=false,part='all'}={}){
  if(part==='all'||part==='legs'){
    leg(L,p,1);leg(L,p,0);
  }
  if(part==='all'||part==='far')arm(L,p,1);
  if(p.shield&&(part==='all'||part==='hands'))gauntlet(L,p,1);
  if(part==='all'||part==='body')harness(L,p);
  if(part==='all'&&p.blade.behind)sword(L,p);
  if(part==='all'||part==='head')helmet(L,p,open);
  // Fixed side view. The shield always covers the visor. The viewer sees
  // the right gauntlet and sword over the board even when facing left.
  if(p.shield&&(part==='all'||part==='shield'))drawShield(L,p);
  if(part==='all'||part==='near')arm(L,p,0);
  if((part==='all'&&!p.blade.behind)||part==='blade'){
    if(p.pole)halberd(L,p);else sword(L,p);
  }
  if(part==='all'||part==='hands'){
    if(!p.shield)gauntlet(L,p,1);
    gauntlet(L,p,0);
  }
}
