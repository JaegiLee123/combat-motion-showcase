import {applyPoseFrame,expandLayers} from './runtime.js?v=20261219_224021_gemini';

const rad=Math.PI/180;
const shorter=degrees=>((degrees+180)%360+360)%360-180;
const groups={shoulders:['shoulders','elbows','hands'],elbows:['elbows','hands'],hands:['hands'],
 roots:['roots','knees','feet'],knees:['knees','feet'],feet:['feet']};
const parts=/^(?:head|hip|(?:shoulders|elbows|hands|roots|knees|feet)\/[01])$/;
const checkActor=who=>{if(who!==0&&who!==1)throw Error('선수를 선택하세요.');};
function checkPart(who,joint){
 checkActor(who);
 if(!parts.test(joint))throw Error('머리, 몸통 또는 팔다리를 선택하세요.');
}
function checkRange(start,end){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start)throw Error('시작과 끝 프레임을 확인하세요.');
}
function row(track,f){
 const rows=track.overrides??={};
 return rows[f]??={};
}
function paths(joint){
 const [stem,side]=joint.split('/');
 return side===undefined?[stem]:groups[stem].map(name=>name+'/'+side);
}
function point(p,path){
 const [stem,j]=path.split('/');
 return j===undefined?p[stem]:p[stem][j];
}
function bearing(p,a,b){
 return Math.atan2(b[1]-a[1],p.d*(b[0]-a[0]))/rad;
}
function orientation(p,path){
 const [stem,j]=path.split('/');
 if(stem==='head')return p.angle;
 if(stem==='hands')return p.fistAngles[j];
 if(stem==='feet')return bearing(p,p.soles[j](0,0),p.soles[j](5,0));
 return null;
}
function parentFrame(p,joint){
 const [stem,j]=joint.split('/');
 let origin=p.hip,angle=p.lean;
 if(stem==='elbows')origin=p.shoulders[j];
 if(stem==='hands'){origin=p.elbows[j];angle=bearing(p,p.shoulders[j],origin);}
 if(stem==='roots'||stem==='knees')angle=p.pelvis;
 if(stem==='knees')origin=p.roots[j];
 if(stem==='feet'){origin=p.knees[j];angle=bearing(p,p.roots[j],origin);}
 const c=Math.cos(angle*rad),s=Math.sin(angle*rad);
 return {
  angle,
  pack(pt){const x=(pt[0]-origin[0])*p.d,y=pt[1]-origin[1];return [c*x+s*y,-s*x+c*y];},
  unpack([x,y]){return [origin[0]+p.d*(c*x-s*y),origin[1]+s*x+c*y];}
 };
}

export function applyDepthRange(track,start,end,scene){
 checkRange(start,end);
 const layers=expandLayers(scene),fronts=scene.poses.map(p=>[p.frontArm??null,p.frontLeg??null]);
 for(let f=start;f<=end;f++)Object.assign(row(track,f),{layers,fronts});
}
export function setSizeRange(track,start,end,who,joint,factor){
 checkRange(start,end);checkPart(who,joint);
 if(!Number.isFinite(factor)||factor<.25||factor>3)throw Error('부위 크기는 25~300%로 입력하세요.');
 for(let f=start;f<=end;f++)(row(track,f).scales??={})[who+'/'+joint]=factor;
}
export function setFlipRange(track,start,end,who,flipped){
 checkRange(start,end);checkActor(who);
 if(typeof flipped!=='boolean')throw Error('좌우 반전 값을 확인하세요.');
 for(let f=start;f<=end;f++)(row(track,f).flip??={})[who]=flipped;
}
export function overrideChannel(track,f,section,key,value){
 const values=track.overrides?.[f]?.[section];
 if(!values||!Object.hasOwn(values,key))return false;
 values[key]=value;
 return true;
}
export function clearRange(track,start,end,channel,who,joint){
 checkRange(start,end);
 if(!track.overrides)return;
 if(channel==='size'||channel==='part')checkPart(who,joint);
 for(let f=start;f<=end;f++){
  const cel=track.overrides[f];
  if(!cel)continue;
  if(channel==='all'){delete track.overrides[f];continue;}
  if(channel==='depth'){delete cel.layers;delete cel.fronts;}
  if(channel==='flip'&&cel.flip)delete cel.flip[who];
  if(channel==='size'&&cel.scales)delete cel.scales[who+'/'+joint];
  if(channel==='part'){
   const names=paths(joint);
   if(joint==='hip')names.push('pelvis');
   for(const section of ['joints','angles','scales']){
    if(cel[section])for(const name of names)delete cel[section][who+'/'+name];
   }
  }
  for(const section of ['joints','angles','scales','flip'])if(cel[section]&&!Object.keys(cel[section]).length)delete cel[section];
  if(!Object.keys(cel).length)delete track.overrides[f];
 }
 if(!Object.keys(track.overrides).length)delete track.overrides;
}

export function copyPart(scene,who,joint){
 checkPart(who,joint);
 const p=scene.poses[who],basis=parentFrame(p,joint);
 const members=paths(joint).map(path=>{
  const angle=orientation(p,path);
  return {point:basis.pack(point(p,path)),size:p.partScales?.[path]??1,
   angle:angle===null?null:shorter(angle-basis.angle)};
 });
 return {joint,members,lean:p.lean,pelvis:p.pelvis};
}

// Store only the requested channels. Evaluating every destination against its
// own parent keeps the rest of its original motion and its key interpolation.
export function pastePartRange(track,start,end,who,joint,part,rawAt,editAtFrame){
 checkRange(start,end);checkPart(who,joint);
 if(!part||part.joint.split('/')[0]!==joint.split('/')[0])throw Error('복사한 부위와 같은 종류를 선택하세요.');
 const names=paths(joint),updates=[];
 for(let f=start;f<=end;f++){
  const raw=rawAt(f),edit=structuredClone(editAtFrame(f)??{joints:{}}),patch={};
  function write(section,path,value){
   const key=who+'/'+path;
   (edit[section]??={})[key]=value;
   (patch[section]??={})[key]=value;
  }
  names.forEach((name,i)=>write('scales',name,part.members[i].size));
  const read=()=>applyPoseFrame(raw,edit).poses[who];
  let p=read();
  const basis=parentFrame(p,joint),reflect=p.mirrored?-1:1;
  const turn=(name,delta)=>write('angles',name,(edit.angles?.[who+'/'+name]??0)+shorter(delta)*p.d*reflect);
  if(joint==='hip'){
   turn('hip',part.lean-p.lean);
   p=read();turn('pelvis',part.pelvis-p.pelvis);
  }else{
   names.forEach((name,i)=>{
    const want=basis.unpack(part.members[i].point),current=point(p,name),offset=edit.joints?.[who+'/'+name]??[0,0];
    write('joints',name,[offset[0]+(want[0]-current[0])*reflect,offset[1]+want[1]-current[1]]);
   });
   p=read();
   names.forEach((name,i)=>{
    const angle=part.members[i].angle;
    if(angle!==null)turn(name,basis.angle+angle-orientation(p,name));
   });
  }
  updates.push(patch);
 }
 updates.forEach((patch,i)=>{
  const target=row(track,start+i);
  for(const [name,values] of Object.entries(patch))Object.assign(target[name]??={},values);
 });
}
