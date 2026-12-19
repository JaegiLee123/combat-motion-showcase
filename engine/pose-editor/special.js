import {rigFor,adjustRigPose} from '../body-rig.js?v=20261219_224021_gemini';
import {signatureId} from '../signature-looks.js?v=20261219_224021_gemini';
import {applyPoseFrame,savedEdit} from './runtime.js?v=20261219_224021_gemini';

export const specialTrackId=(face,move)=>face?'special-'+face+'-'+move:move;
export function splitTrackId(id){
 const m=/^special-(16|17|18|19)-(.+)$/.exec(id);
 return m?{face:Number(m[1]),move:m[2]}:{face:0,move:id};
}
export function fitStudioBodies(scene){
 const poses=scene.poses.map((p,i)=>{
  const rig=rigFor(scene.looks[i]);
  return rig?adjustRigPose(p,rig):p;
 });
 return poses.every((p,i)=>p===scene.poses[i])?scene:{...scene,poses};
}
// Independent stance loops are authored facing right. The second corner
// uses the same keys in its own facing, including glove angles and depth.
export function oppositeEdit(edit){
 const out={};
 for(const channel of ['joints','angles','scales']){
  if(!edit[channel])continue;
  out[channel]=Object.fromEntries(Object.entries(edit[channel]).map(([key,value])=>[
   (1-Number(key[0]))+key.slice(1),channel==='joints'?[-value[0],value[1]]:channel==='angles'?-value:value]));
 }
 if(edit.flip)out.flip=Object.fromEntries(Object.entries(edit.flip).map(([i,v])=>[1-Number(i),v]));
 if(edit.fronts)out.fronts=[edit.fronts[1],edit.fronts[0]];
 if(edit.facing)out.facing=[-edit.facing[1],-edit.facing[0]];
 if(edit.layers)out.layers=edit.layers.map(([i,part])=>[1-i,part]);
 return out;
}
export function applySpecialMotion(scene,move,frame,count,performer=0,secondFrame=frame){
 const owner=scene.looks[performer];
 const primary=signatureId(owner)&&savedEdit(specialTrackId(owner.face,move),frame,count);
 const other=scene.looks[1];
 const secondary=move==='idle'&&signatureId(other)&&savedEdit(specialTrackId(other.face,move),secondFrame,count);
 if(!primary&&!secondary)return scene.looks.some(look=>signatureId(look))?fitStudioBodies(scene):scene;
 const base=fitStudioBodies(scene),shot=applyPoseFrame(base,primary);
 if(!secondary)return shot;
 const blue=applyPoseFrame(base,oppositeEdit(secondary));
 return primary?{...shot,poses:[shot.poses[0],blue.poses[1]]}:blue;
}
