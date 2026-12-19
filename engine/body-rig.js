import {signatureId,SILVERBACK} from './signature-looks.js?v=20261219_224021_gemini';

// Each face has its own entry. Saving one body cannot overwrite another editor's work on a different body.
const keyFor=id=>'cornerwork.signature-rig.v1.'+id;
export const measurements={
 heightCm:{label:'키',min:120,max:240,step:1,unit:'cm'},
 weightKg:{label:'몸무게',min:35,max:250,step:.1,unit:'kg'},
 muscleKg:{label:'근육량',min:1,max:250,step:.1,unit:'kg'}
};
export const sizeGroups=[
 ['몸통',[['trunkWidth','몸통 전체 두께'],['chest','가슴 너비'],['waist','허리 너비'],['hip','골반 너비'],['torso','상체 길이'],['muscle','근육 배율'],['head','머리 크기']]],
 ['팔과 손',[['upperarm','위팔 두께'],['forearm','아래팔 두께'],['arm','팔 길이'],['gloveSize','글러브 전체 크기'],['gloveLength','글러브 길이'],['gloveWidth','글러브 두께']]],
 ['다리',[['thigh','허벅지 두께'],['calf','종아리 두께'],['leg','다리 길이'],['foot','발 크기']]]
];
export const jointLabels={head:'머리',hip:'골반 중심',shoulders:'어깨',elbows:'팔꿈치',hands:'손목',roots:'고관절',knees:'무릎',ankles:'발목',feet:'발바닥'};
export const joints=Object.entries(jointLabels).flatMap(([part,label])=>
 ['head','hip'].includes(part)?[[part,label]]:[0,1].map(side=>[part+side,(side?'뒤쪽 ':'앞쪽 ')+label]));
export const sideSizes=['shoulders','elbows','hands','roots','knees','feet'].flatMap((part,i)=>
 [0,1].map(side=>[part+side+'Scale',(side?'뒤 ':'앞 ')+['위팔','아래팔','글러브','허벅지','종아리','발'][i]]));
const sizeKeys=new Set([...sizeGroups.flatMap(([,fields])=>fields),...sideSizes,['batLength']].map(([key])=>key));
const offsetKeys=new Set(joints.flatMap(([id])=>[id+'X',id+'Y']));
// The artist's exported body-editor rig, in the same local coordinates as saved rigs.
const silverbackOriginal=Object.freeze({
 heightCm:200,weightKg:220,muscleKg:75.5,
 gloveSize:1.41,thigh:1.16,calf:1.2,leg:1.05,foot:1.43,
 headX:-7.75,headY:2.25,hipX:3.25,hipY:-4.5,
 shoulders0X:-8.75,shoulders0Y:3.75,
 elbows0X:-9,elbows0Y:12.25,elbows1X:-5.75,elbows1Y:12,
 hands0X:3.5,hands0Y:1.25,hands1X:-2,hands1Y:5,
 roots0X:-22.25,roots0Y:-10.5,roots1X:-7.5,roots1Y:-8.5,
 knees0X:-.75,knees0Y:2.5,knees1X:.75,knees1Y:2,
 ankles0X:3,ankles0Y:-.25,ankles1X:-.25,ankles1Y:1.75,
 feet0X:1.25,feet0Y:.25,feet1X:-1.5,feet1Y:2.5
});
const unedited=Object.freeze({});
export const defaultRig=id=>id===SILVERBACK?silverbackOriginal:unedited;
const cache=new Map();
export function validateRig(value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('체형 설정 형식을 확인해 주세요.');
 const result={};
 for(const [key,n] of Object.entries(value)){
  const metric=Object.hasOwn(measurements,key)?measurements[key]:key==='muscleFrameKg'?measurements.weightKg:null;
  if(metric){
   if(!Number.isFinite(n)||n<metric.min||n>metric.max)throw Error('신체 수치가 범위를 벗어났습니다.');
   result[key]=metric.step===1?Math.round(n):Math.round(n*10)/10;
   continue;
  }
  const size=sizeKeys.has(key);
  if((!size&&!offsetKeys.has(key))||!Number.isFinite(n)||n<(size ? .25 : -40)||n>(size?3:40))throw Error('부위 값이 범위를 벗어났습니다.');
  if(n!==(size?1:0))result[key]=Math.round(n*100)/100;
 }
 if(Object.keys(measurements).some(k=>k in result)||'muscleFrameKg' in result){
  if(!Object.keys(measurements).every(k=>k in result)||result.muscleKg>result.weightKg)throw Error('키·몸무게·근육량을 확인해 주세요.');
 }
 return result;
}
export function readRig(id){
 if(!cache.has(id)){
  let raw;
  try{raw=globalThis.localStorage?.getItem(keyFor(id));}catch{/* Storage may be disabled. */}
  cache.set(id,raw==null?defaultRig(id):validateRig(JSON.parse(raw)));
 }
 return cache.get(id);
}
export function saveRig(id,value){
 const next=validateRig(value);
 globalThis.localStorage.setItem(keyFor(id),JSON.stringify(next));
 cache.set(id,next);
}
globalThis.addEventListener?.('storage',e=>{
 for(const id of [1,2,3,4])if(!e.key||e.key===keyFor(id)){
  cache.delete(id);globalThis.dispatchEvent(new CustomEvent('body-rig-change',{detail:id}));
 }
});
export function rigFor(look){
 const id=signatureId(look);
 return id?(look.bodyDraft??readRig(id)):null;
}
export function jointAt(pose,key){
 const side=key.match(/[01]$/);
 return side?pose[key.slice(0,-1)][Number(side[0])]:pose[key];
}
// Offsets follow the body's local axes when the actor turns or goes to the mat.
export function jointAxes(p,key){
 const lower=/^(hip|roots|knees|ankles|feet)/.test(key);
 const angle=(lower?p.pelvis:p.lean)*Math.PI/180;
 return [p.d*Math.cos(angle),Math.sin(angle),-p.d*Math.sin(angle),Math.cos(angle)];
}
function translateFrame(frame,dx,dy){
 return (x,y)=>{const pt=frame(x,y);return [pt[0]+dx,pt[1]+dy];};
}
const movedJoints=new WeakMap();
export function adjustRigPose(p,rig){
 if(p.appliedBodyRig===rig)return p;
 let moved=movedJoints.get(rig);
 if(!moved){moved=joints.filter(([key])=>rig[key+'X']||rig[key+'Y']);movedJoints.set(rig,moved);}
 let out=p;
 for(const [key] of moved){
  const x=rig[key+'X'],y=rig[key+'Y'];
  if(out===p)out={...p};
  const [a,b,c,d]=jointAxes(p,key);
  const dx=a*(x||0)+c*(y||0),dy=b*(x||0)+d*(y||0);
  const source=jointAt(p,key),pos=[source[0]+dx,source[1]+dy];
  if(key==='head'||key==='hip'){
   out[key]=pos;
   if(key==='head'&&p.chin)out.chin=[p.chin[0]+dx,p.chin[1]+dy];
   if(key==='hip')out.belt=translateFrame(p.belt,dx,dy);
  }else{
   const group=key.slice(0,-1),side=Number(key.slice(-1));
   if(out[group]===p[group])out[group]=[...p[group]];
   out[group][side]=pos;
   if(group==='hands'&&p.fists){
    if(out.fists===p.fists)out.fists=p.fists.slice();
    out.fists[side]=[p.fists[side][0]+dx,p.fists[side][1]+dy];
   }
   if(group==='feet'){
    if(out.soles===p.soles)out.soles=[...p.soles];
    out.soles[side]=translateFrame(p.soles[side],dx,dy);
   }
  }
 }
 if(out!==p)out.appliedBodyRig=rig;
 return out;
}

