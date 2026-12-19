import {applyPoseFrame} from './pose-editor/runtime.js?v=20261219_224021_gemini';
import {escapeToStance} from './armbar-escape.js?v=20261219_224021_gemini';

export const ARM_ANCHOR=37;
export const ARM_CYCLE=36;
const ease=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
function valueAt(age,marks){
 const i=marks.findIndex(([f])=>f>=age);
 if(i<0)return marks.at(-1)[1];
 if(!i)return marks[0][1];
 const [a,v]=marks[i-1],[b,w]=marks[i];
 return v+(w-v)*ease((age-a)/(b-a));
}
// A fast accent, two exposed drawings, then a slower, incomplete recoil.
const pull=[[0,0],[4,-.09],[6,1],[8,1],[13,.76],[17,.78],[25,.12],[31,.12],[36,0]];
const recoil=[[0,0],[5,0],[8,1],[11,1],[18,.52],[26,.08],[36,0]];

function stageEdit(scene,joints,angles={}){
 const out=applyPoseFrame(scene,{joints,angles});
 const point=out.poses[1].hands[0];
 return {...out,point,trail:[point,point,point]};
}
export function armbarStrainScene(anchor,age){
 if(!(age>0))return anchor;
 const phase=age%ARM_CYCLE,weight=valueAt(phase,pull),reaction=valueAt(phase,recoil);
 const [red,blue]=anchor.poses;
 const dx=blue.hands[0][0]-blue.shoulders[0][0],dy=blue.hands[0][1]-blue.shoulders[0][1];
 const len=Math.max(1,Math.hypot(dx,dy)),x=8.8*dx/len*weight,y=(6*dy/len-1)*weight;
 const side=Math.sign(dx)||1, j={};
 // The three glove silhouettes travel as a group. Keep each edit relative to
 // this fighter's authored F37 so a different height or layer order still fits.
 for(const id of ['0/hands/0','0/hands/1','1/hands/0'])j[id]=[x,y];
 for(const i of [0,1]){
  j['0/elbows/'+i]=[x*.66,y*.62+weight*1.6];
  j['0/shoulders/'+i]=[side*3.2*weight,weight*.9];
  j['0/knees/'+i]=[side*(i?1:2)*weight,-weight*(i?2.4:.9)];
 }
 j['0/hip']=[side*2.6*weight,-1.6*weight];
 // Hip motion carries the upper body in the editor's joint coordinate system.
 for(const key of Object.keys(j))if(key.startsWith('0/')&&!/hip|knees/.test(key)){
  j[key]=[j[key][0]-j['0/hip'][0],j[key][1]-j['0/hip'][1]];
 }
 j['0/head']=[side*4.2*weight,1.35*weight];
 j['1/elbows/0']=[x*.58,3.7*weight];
 j['1/shoulders/0']=[-side*3.4*reaction,1.6*reaction];
 j['1/shoulders/1']=[-side*1.5*reaction,1.6*reaction];
 j['1/head']=[-side*2.6*reaction,2.7*reaction];
 j['1/elbows/1']=[-side*1.8*reaction,-1.8*reaction];
 j['1/hands/1']=[-side*2.8*reaction,-3.2*reaction];
 const out=stageEdit(anchor,j,{'0/head':-side*3*weight,'1/head':side*8*reaction});
 const grounded=.78*ease(age/6);
 out.poses=out.poses.map(p=>({...p,matContact:Math.max(p.matContact??0,grounded)}));
 out.poses[1].expression=reaction>.48?1:anchor.poses[1].expression;
 return out;
}
export function armbarExitScene(start,looks,age,mode){
 if(!(age>0))return start;
 if(mode==='early'||mode==='escape')return escapeToStance(start,looks,age,mode);
 const side=Math.sign(start.poses[1].hands[0][0]-start.poses[1].shoulders[0][0])||1;
 if(mode==='tap'){
  const tap=valueAt(age,[[0,0],[3,-.35],[6,1],[8,1],[11,-.35],[14,1],[16,1],[20,.3],[26,0]]);
  const relax=ease((age-16)/10);
  const out=stageEdit(start,{'1/hands/1':[side*8*tap,10*tap],'1/elbows/1':[side*3*tap,3*tap],
   '0/hands/0':[-side*3*relax,2*relax],'0/hands/1':[-side*4*relax,3*relax],'1/head':[0,2*relax]});
  out.poses[1]={...out.poses[1],expression:age<20?1:0};
  return out;
 }
 const slip=valueAt(age,[[0,0],[2,.08],[7,1],[12,1]]);
 const loose=stageEdit(start,{
  '1/hands/0':[-side*7*slip,-4*slip],'1/elbows/0':[-side*7*slip,2*slip],
  '0/hands/0':[side*3*slip,-3*slip],'0/hands/1':[side*2*slip,3*slip],
  '0/knees/0':[-side*2*slip,-4*slip],'0/knees/1':[side*2*slip,4*slip],
  '1/head':[-side*2*slip,-2*slip]
 });
 const travel=ease((age-5)/17),other=loose.poses[1].hip,here=loose.poses[0].hip;
 return stageEdit(loose,{'0/hip':[(other[0]-here[0])*.26*travel,-3*travel],
    '0/head':[-side*6*travel,-7*travel],'0/hands/0':[-side*8*travel,3*travel],
    '1/hands/1':[side*4*travel,3*travel]},{'0/hip':-side*13*travel});
}

