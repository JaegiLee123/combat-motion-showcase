import {detailParts as D} from '../fighter-pixels.js?v=20261219_224021_gemini';
import {mirrorRole} from '../build.js?v=20261219_224021_gemini';
import {armbarCel,readArmbarDraft} from '../armbar-motion.js?v=20261219_224021_gemini';
import {armbarEntryCel,upgradeArmbarEntry} from './armbar-entry-track.js?v=20261219_224021_gemini';
import {dempseyCel,upgradeRollDraft} from './dempsey-track.js?v=20261219_224021_gemini';
import {triangleTrack} from './triangle-track.js?v=20261219_224021_gemini';
import {spiralTrack} from './spiral-track.js?v=20261219_224021_gemini';
import {armTriangleTrack,sideKey57} from './arm-triangle-track.js?v=20261219_224021_gemini';
import {backPoseTracks,upgradeBackDraft} from './back-depth.js?v=20261219_224021_gemini';
import {SKILLS} from '../skill-library.js?v=20261219_224021_gemini';
import {boxingGuards,adoptBoxingGuard} from './boxing-guards.js?v=20261219_224021_gemini';
import {isMountedTrack,mountedCurveEnd,mountedCurveFraction,mountedInputCount,poundingTrack,readMountedDraft,splashFrames} from './pounding-timeline.js?v=20261219_224021_gemini';
import {finishedPoundCuts} from '../silverback-pounding-cuts.js?v=20261219_224021_gemini';
import {chestCount,chestSourceCount,chestTiming,chestTrack,retimeChestTrack} from './chest-timeline.js?v=20261219_224021_gemini';
import {chestDrawings} from './chest-drawings.js?v=20261219_224021_gemini';
import {duelDrawings} from './duel-drawings.js?v=20261219_224021_gemini';
import {finishedFight,finishFrom} from './duel-finished-track.js?v=20261219_224021_gemini';
import {withGuardRelease} from './guard-release-drawings.js?v=20261219_224021_gemini';
import {knockoutFrame} from '../duel-sequence.js?v=20261219_224021_gemini';
import {fightId,fightMove,gorillaFrontFrom,gorillaFrontLayers,jabFlinchCel,tysonSlamWrists} from '../duel-sequence.js?v=20261219_224021_gemini';

// A saved key is a delta against one authored cel, in the 320 × 160 stage.
// Tracks are separate storage entries so editing another move never replaces it.
const prefix='cornerwork.pose-track.v1.';
const combinedFight='special-16-'+fightId;
const cache=new Map();
const jointName=/^[01]\/(?:move|hip|head|(?:shoulders|elbows|hands|roots|knees|feet)\/[01])$/;
const angleName=/^[01]\/(?:hip|pelvis|head|(?:hands|feet)\/[01])$/;
const scaleName=/^[01]\/(?:head|hip|(?:shoulders|elbows|hands|roots|knees|feet)\/[01])$/;
const blank=()=>({keys:{},interpolate:false});
const sideEntry='arm-triangle-entry';
const sideTrack=id=>id==='arm-triangle'||id===sideEntry;
const diskKey=id=>prefix+id+(id===sideEntry?'.planted':'');
const storeId=id=>id==='tackle'?'ground-pound':id;
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const finite=value=>Number.isFinite(value)&&Math.abs(value)<=10000;
const copy=value=>JSON.parse(JSON.stringify(value));
const emptyPoint=[0,0];
export const layerLabels={
 1:'뒷다리',2:'앞다리',4:'뒤팔',8:'몸통',16:'머리',32:'앞팔',64:'뒤 전완과 글러브',
 [D.farThigh]:'뒤 허벅지',[D.nearThigh]:'앞 허벅지',[D.farShin]:'뒤 정강이·발',[D.nearShin]:'앞 정강이·발',
 [D.farUpperArm]:'뒤 위팔',[D.nearUpperArm]:'앞 위팔',[D.farForearm]:'뒤 아래팔',[D.nearForearm]:'앞 아래팔',
 [D.farGlove]:'뒤 글러브',[D.nearGlove]:'앞 글러브',[D.torsoOnly]:'몸통·바지',
 [D.trunk]:'몸통',[D.shorts]:'바지',
 [D.shinOverShorts]:'앞 정강이·발',[D.farForearmInFront]:'뒤 아래팔'
};
const split={
 1:[D.farThigh,D.farShin],2:[D.nearThigh,D.nearShin],4:[D.farUpperArm,D.farForearm,D.farGlove],
 8:[D.trunk,D.shorts],[D.torsoOnly]:[D.trunk,D.shorts],16:[16],32:[D.nearUpperArm,D.nearForearm,D.nearGlove],64:[D.farForearmInFront,D.farGlove]
};
const normalBit=bit=>bit===D.farForearmInFront?D.farForearm:bit===D.shinOverShorts?D.nearShin:bit;
const requiredParts=[1,2,4,8,16,32].flatMap(bit=>split[bit]);
const knownMask=Object.keys(layerLabels).reduce((mask,bit)=>mask|Number(bit),0);
const coverage=mask=>{
 let coverage=0;
 for(const key of Object.keys(layerLabels).map(Number)){
  if(mask&key)for(const bit of split[key]??[key])coverage|=normalBit(bit);
 }
 return coverage;
};
function validateCels(rows,count,overlay){
 if(!isRecord(rows))throw Error('프레임 목록을 읽을 수 없습니다.');
 const result={};
 for(const [key,edit] of Object.entries(rows)){
  const f=Number(key);
  if(!Number.isSafeInteger(f)||f<0||f>=count||String(f)!==key||!isRecord(edit))throw Error('프레임 번호 또는 자세가 올바르지 않습니다.');
  const cel={joints:{}};
  if(!overlay&&edit.sampled===true)cel.sampled=true;
  if(overlay&&edit.blend!==undefined){
   if(typeof edit.blend!=='boolean')throw Error('구간 연결 설정을 읽을 수 없습니다.');
   cel.blend=edit.blend;
  }
  const spanName=overlay?'blendSpan':'localKey';
  if(edit[spanName]!==undefined){
   const range=edit[spanName];
   if(!Array.isArray(range)||range.length!==2||(overlay&&cel.blend!==true))throw Error('편집점 연결 구간을 읽을 수 없습니다.');
   checkFrameSpan(range[0],range[1],count);
   if(f<range[0]||f>range[1])throw Error('편집점이 연결 구간을 벗어났습니다.');
   cel[spanName]=range.slice();
  }
  if(edit.joints!==undefined&&!isRecord(edit.joints))throw Error('관절 목록을 읽을 수 없습니다.');
  for(const [name,offset] of Object.entries(edit.joints??{})){
   if(!jointName.test(name)||!Array.isArray(offset)||offset.length!==2||!offset.every(finite))throw Error('관절 좌표를 읽을 수 없습니다.');
   cel.joints[name]=offset.slice();
  }
  if(overlay&&!Object.keys(cel.joints).length)delete cel.joints;
  if(edit.scales!==undefined){
   if(!isRecord(edit.scales))throw Error('부위 크기 목록을 읽을 수 없습니다.');
   cel.scales={};
   for(const [name,n] of Object.entries(edit.scales)){
    if(!scaleName.test(name)||!Number.isFinite(n)||n<.25||n>3)throw Error('부위 크기는 25~300%로 입력하세요.');
    cel.scales[name]=n;
   }
  }
  if(edit.flip!==undefined){
   if(!isRecord(edit.flip))throw Error('좌우 반전 값을 읽을 수 없습니다.');
   cel.flip={};
   for(const [who,on] of Object.entries(edit.flip)){
    if(!/^[01]$/.test(who)||typeof on!=='boolean')throw Error('좌우 반전 값이 올바르지 않습니다.');
    cel.flip[who]=on;
   }
  }
  if(edit.angles!==undefined){
   if(!isRecord(edit.angles))throw Error('각도 목록을 읽을 수 없습니다.');
   cel.angles={};
   for(const [name,degrees] of Object.entries(edit.angles)){
    if(!angleName.test(name)||!finite(degrees))throw Error('관절 각도를 읽을 수 없습니다.');
    cel.angles[name]=degrees;
   }
  }
  if(edit.layers!==undefined){
   if(!Array.isArray(edit.layers)||!edit.layers.length||edit.layers.length>64)throw Error('겹침 순서를 읽을 수 없습니다.');
   const seen=[0,0];
   cel.layers=edit.layers.map(entry=>{
    if(!Array.isArray(entry)||entry.length!==2)throw Error('잘못된 레이어가 있습니다.');
    const [who,mask]=entry;
    if((who!==0&&who!==1)||!Number.isInteger(mask)||mask<1||mask>knownMask||(seen[who]&mask))throw Error('겹치거나 잘못된 레이어가 있습니다.');
    seen[who]|=mask;
    return [who,mask];
   });
   if(seen.some(mask=>(mask&(8|D.torsoOnly))&&(mask&(D.trunk|D.shorts))))throw Error('몸통과 바지 레이어가 중복됩니다.');
   if(seen.some(mask=>requiredParts.some(part=>!(coverage(mask)&part))))throw Error('두 선수의 몸 파트를 모두 포함해야 합니다.');
  }
  if(edit.fronts!==undefined){
   if(!Array.isArray(edit.fronts)||edit.fronts.length!==2||!edit.fronts.every(pair=>
    Array.isArray(pair)&&pair.length===2&&pair.every(v=>v===null||v===0||v===1)))throw Error('팔다리의 앞뒤 값이 올바르지 않습니다.');
   cel.fronts=edit.fronts.map(pair=>pair.slice());
  }
  if(edit.facing!==undefined){
   if(!Array.isArray(edit.facing)||edit.facing.length!==2||!edit.facing.every(d=>d===1||d===-1))throw Error('선수 방향이 올바르지 않습니다.');
   cel.facing=edit.facing.slice();
  }
  if(!overlay||Object.keys(cel).length)result[key]=cel;
 }
 return result;
}
export function validateTrack(track,count=Infinity){
 if(!isRecord(track)||!isRecord(track.keys)||typeof track.interpolate!=='boolean')throw Error('키 프레임 형식이 올바르지 않습니다.');
 const result={keys:validateCels(track.keys,count,false),interpolate:track.interpolate};
 if(track.finishFrom===finishFrom)result.finishFrom=finishFrom;
 if(track.slamWristBasis==='forearm')result.slamWristBasis='forearm';
 if(track.knockoutAt===knockoutFrame)result.knockoutAt=knockoutFrame;
 if(track.gorillaFrontFrom===gorillaFrontFrom)result.gorillaFrontFrom=gorillaFrontFrom;
 if(track.chestTiming===chestTiming)result.chestTiming=chestTiming;
 if(track.splashFrames===splashFrames)result.splashFrames=splashFrames;
 if(track.poundTiming==='heavy')result.poundTiming='heavy';
 if(typeof track.mountedCurve==='string'&&isMountedTrack('special-19-silverback-pose-'+track.mountedCurve))result.mountedCurve=track.mountedCurve;
 if(track.splitAtMount===true)result.splitAtMount=true;
 if(Number.isInteger(track.guardSourceFrame)&&track.guardSourceFrame>=0&&track.guardSourceFrame<97)result.guardSourceFrame=track.guardSourceFrame;
 if(track.dempseySteps==='six')result.dempseySteps='six';
 if(track.showtimeRevision===3)result.showtimeRevision=3;
 if(track.stageFacing==='right')result.stageFacing='right';
 if(track.armTriangleLegs==='planted')result.armTriangleLegs='planted';
 if(track.armbarPose==='kneeling')result.armbarPose='kneeling';
 if(track.sideReference===57)result.sideReference=57;
 if(track.overrides!==undefined){
  const overrides=validateCels(track.overrides,count,true);
  if(Object.keys(overrides).length)result.overrides=overrides;
 }
 return result;
}
// An older arm-triangle draft uses stage-left coordinates. Mirror its offsets
// once on read/import, keeping the artist's channels over the new studio cels.
const armTriangleLegs=['0/feet/0','0/feet/1','0/knees/0','0/knees/1'];
function rebaseSideLegs(cel,reference){
 for(const n of armTriangleLegs){
  if(cel.joints?.[n]&&reference?.joints?.[n])cel.joints[n]=cel.joints[n].map((v,i)=>v-reference.joints[n][i]);
  if(cel.angles?.[n]!=null)cel.angles[n]-=reference?.angles?.[n]??0;
 }
 return cel;
}
function previousSideCel(f){
 const old=sampleKeys(armTriangleTrack,f,SKILLS['arm-triangle'].count);
 return rebaseSideLegs(copy(old),old);
}
// The raised glove and the forward red sleeve arrive before the close-up.
function sideCel(f){
 if(f<=30)return previousSideCel(f);
 if(f>=57)return sideKey57;
 const start=previousSideCel(f),out={joints:{}};
 const t=(f-30)/27,w=t*t*(3-2*t);
 for(const channel of ['joints','angles','scales']){
  const neutral=channel==='joints'?emptyPoint:channel==='angles'?0:1;
  for(const n of new Set([...Object.keys(start[channel]??{}),...Object.keys(sideKey57[channel]??{})])){
   const a=start[channel]?.[n]??neutral,b=sideKey57[channel]?.[n]??neutral;
   (out[channel]??={})[n]=Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*w):a+(b-a)*w;
  }
 }
 if(f>=48)out.layers=sideKey57.layers;
 return out;
}
function upgradeSideKeys(track){
 if(track.sideReference===57)return track;
 for(const [frame,key] of Object.entries(track.keys)){
  const f=Number(frame);
  if(f<=30||f===57)continue;
  const prev=previousSideCel(f),next=sideCel(f);
  // Old studio points stored full snapshots. Carry the artist's difference
  // from the old drawing, including a deliberately different depth order.
  for(const c of ['joints','angles','scales']){
   const zero=c==='joints'?emptyPoint:c==='scales'?1:0;
   for(const n of new Set([...Object.keys(prev[c]??{}),...Object.keys(next[c]??{}),...Object.keys(key[c]??{})])){
    const old=prev[c]?.[n]??zero,now=next[c]?.[n]??zero,v=key[c]?.[n]??zero;
    (key[c]??={})[n]=Array.isArray(v)?v.map((x,i)=>now[i]+x-old[i]):now+v-old;
   }
  }
  if(!key.layers&&next.layers)key.layers=copy(next.layers);
 }
 track.sideReference=57;return track;
}
function updateLandingDepth(track){
 if(track.gorillaFrontFrom===gorillaFrontFrom)return track;
 for(const rows of [track.keys,track.overrides??{}]){
  for(const [frame,cel] of Object.entries(rows)){
   if(Number(frame)>=gorillaFrontFrom&&cel.layers)cel.layers=gorillaFrontLayers(cel.layers);
  }
 }
 // A depth key before the landing may also be held across it. Correct only
 // those later exposures, without adding pose keys or changing interpolation.
 for(let f=gorillaFrontFrom;f<fightMove.count;f++){
  const prev=editAt(track,f,fightMove.count)?.layers;
  if(!prev)continue;
  const layers=gorillaFrontLayers(prev);
  if(layers!==prev){
   const overrides=track.overrides??={};
   (overrides[f]??={}).layers=layers;
  }
 }
 track.gorillaFrontFrom=gorillaFrontFrom;
 return track;
}
function adoptFightFinish(track){
 if(track.finishFrom===finishFrom)return track;
 const count=fightMove.count;
 const updated={...track,finishFrom,keys:{...track.keys},overrides:{...track.overrides}};
 // Preserve interpolation in sparse older drafts even when its next key was in the old ending.
 for(let f=0;f<finishFrom;f++){
  if(track.keys[f]||!(track.overrides?.[f]?.blend??track.interpolate))continue;
  const before=keyEditAt(track,f,count,combinedFight),after=keyEditAt(updated,f,count,combinedFight);
  if(JSON.stringify(before)!==JSON.stringify(after))updated.keys[f]={...copy(before??{joints:{}}),sampled:true};
 }
 for(let f=finishFrom;f<count;f++){
  const layers=editAt(track,f,count,combinedFight)?.layers;
  updated.keys[f]=copy(finishedFight.keys[f]);
  delete updated.overrides[f];
  if(layers&&JSON.stringify(layers)!==JSON.stringify(updated.keys[f].layers))updated.overrides[f]={layers:gorillaFrontLayers(layers)};
 }
 if(!Object.keys(updated.overrides).length)delete updated.overrides;
 return updated;
}
function adoptSlamWrists(track){
 if(track.slamWristBasis==='forearm')return track;
 const {first,last}=tysonSlamWrists,names=['1/hands/0','1/hands/1'];
 const next={...track,slamWristBasis:'forearm',keys:{...track.keys},overrides:{...track.overrides}};
 for(const rows of [next.keys,next.overrides])for(let f=first;f<=last;f++){
  const cel=rows[f];
  if(!names.some(name=>Object.hasOwn(cel?.angles??{},name)))continue;
  const angles={...cel.angles};
  for(const name of names)delete angles[name];
  rows[f]={...cel,angles};
  if(!Object.keys(angles).length)delete rows[f].angles;
  if(rows===next.overrides&&!Object.keys(rows[f]).length)delete rows[f];
 }
 // Sparse drafts can interpolate across either cut. Pin only the channels
 // where changing an old key would alter a drawing outside the correction.
 for(let f=0;f<fightMove.count;f++){
  const inside=f>=first&&f<=last;
  if(!inside&&(track.keys[f]||!(track.overrides?.[f]?.blend??track.interpolate)))continue;
  const wanted=inside?null:editAt(track,f,fightMove.count,combinedFight)?.angles;
  const actual=editAt(next,f,fightMove.count,combinedFight)?.angles;
  for(const name of names){
   const angle=wanted?.[name]??0;
   if(angle===(actual?.[name]??0))continue;
   const row=next.overrides[f];
   next.overrides[f]={...row,angles:{...row?.angles,[name]:angle}};
  }
 }
 if(!Object.keys(next.overrides).length)delete next.overrides;
 return next;
}
export function readPoseTrack(id,input,count=SKILLS[id]?.count){
 if(id===combinedFight){
  const track=adoptFightFinish(updateLandingDepth(validateTrack(input,count??fightMove.count)));
  return adoptSlamWrists(withGuardRelease(track,editAt,fightMove.count,id));
 }
 if(id===chestTrack)return retimeChestTrack(validateTrack(input,input?.chestTiming===chestTiming?chestCount:chestSourceCount),editAt);
 if(isMountedTrack(id))return readMountedDraft(id,validateTrack(input,mountedInputCount(id,input,count)));
 const track=upgradeBackDraft(id,validateTrack(input,count));
 if(boxingGuards[id])return adoptBoxingGuard(track,boxingGuards[id],editAt,count??97);
 if(id==='dempsey-roll')return upgradeRollDraft(track);
 if(id==='showtime-kick'&&track.showtimeRevision!==3)return {...blank(),showtimeRevision:3};
 if(id==='armbar-entry')return upgradeArmbarEntry(track);
 if(id==='armbar')return readArmbarDraft(track);
 if(!sideTrack(id))return track;
 if(track.armTriangleLegs==='planted')return id===sideEntry?track:upgradeSideKeys(track);
 if(id===sideEntry){
  // The old attacker's hip and legs were corrected against a reversed shoe rig.
  // Leave upper-body, depth, timing and the original on-disk draft intact.
  for(const rows of [track.keys,track.overrides??{}])for(const [f,cel] of Object.entries(rows)){
   for(const channel of ['joints','angles','scales'])if(cel[channel]){
    for(const n of Object.keys(cel[channel]))if(/^0\/(hip|pelvis|roots\/[01]|knees\/[01]|feet\/[01])$/.test(n))delete cel[channel][n];
    if((channel!=='joints'||rows===track.overrides)&&!Object.keys(cel[channel]).length)delete cel[channel];
   }
   if(rows===track.overrides&&!Object.keys(cel).length)delete rows[f];
  }
  if(track.overrides&&!Object.keys(track.overrides).length)delete track.overrides;
  track.armTriangleLegs='planted';
  return track;
 }
 if(track.stageFacing!=='right')orientSideTrack(track,count);
 for(const rows of [track.keys,track.overrides??{}]){
  for(const [f,cel] of Object.entries(rows))rebaseSideLegs(cel,sampleKeys(armTriangleTrack,Number(f),count));
 }
 track.armTriangleLegs='planted';
 return upgradeSideKeys(track);
}
function orientSideTrack(track,count){
 for(const cel of [...Object.values(track.keys),...Object.values(track.overrides??{})]){
  for(const p of Object.values(cel.joints??{}))p[0]=-p[0];
  if(cel.angles)for(const name of Object.keys(cel.angles))cel.angles[name]=-cel.angles[name];
  if(cel.facing)cel.facing=cel.facing.map(d=>-d);
 }
 const frames=Object.keys(track.keys);
 if(frames.length){
  if(track.interpolate)frames.push(...Object.keys(armTriangleTrack.keys));
  const keys={};
  for(const f of new Set(frames.map(Number))){
   const base=sampleKeys(armTriangleTrack,f,count),draft=sampleKeys(track,f,count);
   keys[f]={...base,...draft,joints:{...base?.joints,...draft?.joints},angles:{...base?.angles,...draft?.angles}};
  }
  track.keys=keys;
 }
 track.stageFacing='right';
}
function cachedTrack(id){
 id=storeId(id);
 if(!cache.has(id)){
  let track=id===chestTrack?retimeChestTrack(chestDrawings,editAt):finishedPoundCuts[id]??null;
  if(!track&&duelDrawings[id])track=readPoseTrack(id,duelDrawings[id]);
  try{
   const stored=globalThis.localStorage?.getItem(diskKey(id))??(id===sideEntry?globalThis.localStorage?.getItem(prefix+id):null);
   if(stored)track=readPoseTrack(id,JSON.parse(stored));
  }catch{/* An unavailable or incompatible local draft cannot stop game playback. */}
  if(!track&&id===combinedFight)track=adoptSlamWrists(withGuardRelease(finishedFight,editAt,fightMove.count,id));
  cache.set(id,track);
 }
 return cache.get(id);
}
export const getTrack=id=>copy(cachedTrack(id)??(id==='armbar'?{...blank(),armbarPose:'kneeling'}:sideTrack(id)?{...blank(),armTriangleLegs:'planted'}:blank()));
export function saveTrack(id,track,count){
 id=storeId(id);
 const valid=id===combinedFight?readPoseTrack(id,track,count):upgradeBackDraft(id,validateTrack(track,count));
 if(id===chestTrack)valid.chestTiming=chestTiming;
 if(id===poundingTrack)valid.splashFrames=splashFrames;
 if(isMountedTrack(id))valid.poundTiming='heavy';
 if(boxingGuards[id])valid.guardSourceFrame??=boxingGuards[id].frame;
 if(id==='dempsey-roll')valid.dempseySteps='six';
 if(id==='showtime-kick')valid.showtimeRevision=3;
 if(id==='armbar')valid.armbarPose='kneeling';
 if(id==='arm-triangle'){valid.stageFacing='right';valid.sideReference=57;}
 if(sideTrack(id))valid.armTriangleLegs='planted';
 if(id!==combinedFight&&id!==chestTrack&&!finishedPoundCuts[id]&&!duelDrawings[id]&&!Object.keys(valid.keys).length&&!valid.overrides&&!valid.interpolate&&!(id===sideEntry&&localStorage.getItem(prefix+id))){
  localStorage.removeItem(diskKey(id));
  cache.set(id,null);
 }else{
  localStorage.setItem(diskKey(id),JSON.stringify(valid));
  cache.set(id,valid);
 }
 return copy(valid);
}
globalThis.addEventListener?.('storage',event=>{
 if(event.key===null)cache.clear();
 else if(event.key.startsWith(prefix))cache.delete(event.key===diskKey(sideEntry)?sideEntry:event.key.slice(prefix.length));
});
const published=new Map([
 ['special-16-'+fightId,jabFlinchCel],
 ...Object.entries(boxingGuards).map(([id,guard])=>[id,()=>guard.cel]),
 ['dempsey-roll',dempseyCel],
 ['spiral-pass',f=>editAt(spiralTrack,f,SKILLS['spiral-pass'].count)],
 ['armbar-entry',armbarEntryCel],
 ['armbar',armbarCel],
 ['arm-triangle',sideCel],
 ['triangle-choke',f=>sampleKeys(triangleTrack,f,SKILLS['triangle-choke'].count)],
 ...Object.entries(backPoseTracks).map(([id,track])=>[id,f=>sampleKeys(track,f,SKILLS[id].count)])
]);
export const publishedCel=(id,f)=>published.get(id)?.(f)??null;
export function boxingGuardFrame(face){
 const id='special-'+face+'-idle';
 return cachedTrack(id)?.guardSourceFrame??boxingGuards[id].frame;
}
export function keyEditAt(track,f,count,id){
 const zero=boxingGuards[id]&&track?.keys[0];
 return sampleKeys(track,f,count,zero&&!zero.localKey?()=>zero:published.get(id));
}
function checkFrameSpan(start,end,count=Infinity){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||end>=count)throw Error('프레임 범위를 확인하세요.');
}
// Sample every missing key before inserting any of them. These snapshots
// retain the current drawing without changing the curve outside the range.
export function addRangeKeys(track,start,end,count,id){
 checkFrameSpan(start,end,count);
 const added={};
 for(let f=start;f<=end;f++)if(!Object.hasOwn(track.keys,f)){
  added[f]={...copy(keyEditAt(track,f,count,id)??{joints:{}}),sampled:true};
 }
 Object.assign(track.keys,added);
 return Object.keys(added).length;
}
export function setRangeBlend(track,start,end,value,count){
 checkFrameSpan(start,end,count);
 if(value!==null&&typeof value!=='boolean')throw Error('구간 연결 설정을 확인하세요.');
 for(let f=start;f<=end;f++){
  const support=track.keys[f]?.localKey;
  if(support&&value!==false)track.keys[f].localKey=[Math.min(support[0],start),Math.max(support[1],end)];
  if(value!==null){
   const overrides=track.overrides??={};
   const row=overrides[f]??={};
   row.blend=value;
   if(value)row.blendSpan=[start,end];else delete row.blendSpan;
  }
  else if(track.overrides?.[f]){
   delete track.overrides[f].blend;
   delete track.overrides[f].blendSpan;
   if(!Object.keys(track.overrides[f]).length)delete track.overrides[f];
  }
 }
 if(track.overrides&&!Object.keys(track.overrides).length)delete track.overrides;
}
export function editAt(track,f,count,id){
 const cel=keyEditAt(track,f,count,id),row=track?.overrides?.[f];
 if(!row)return cel;
 const {blend,blendSpan,...patch}=row;
 if(!Object.keys(patch).length)return cel;
 const out={joints:{},...cel,...patch};
 for(const name of ['joints','angles','scales','flip']){
  if(patch[name])out[name]={...cel?.[name],...patch[name]};
 }
 return out;
}
function sampleKeys(track,f,count,baseCel){
 if(!track)return baseCel?.(f)??null;
 const keys=track.keys;
 if(Object.hasOwn(keys,f)){
  const key=keys[f];
  if(!key.sampled&&!key.localKey)return key;
  const {sampled,localKey,...cel}=key;
  return cel;
 }
 const localBlend=track.overrides?.[f]?.blend;
 if(!(localBlend??track.interpolate))return baseCel?.(f)??null;
 // Each exposure remembers its own interpolation bounds. Cutting a later
 // portion of an existing span must not re-time the curve on the other side.
 let [low,high]=track.overrides?.[f]?.blendSpan??[0,count-1];
 if(track.finishFrom===finishFrom){
  if(f<finishFrom)high=Math.min(high,finishFrom-1);else low=Math.max(low,finishFrom);
 }
 if(track.mountedCurve&&!track.overrides?.[f]?.blendSpan){
  const end=mountedCurveEnd(track.mountedCurve);
  if(f<=end)high=Math.min(high,end);else low=Math.max(low,end+1);
 }
 if(track.splitAtMount&&!track.overrides?.[f]?.blendSpan){
  if(f<splashFrames)high=Math.min(high,splashFrames-1);else low=Math.max(low,splashFrames);
 }
 const armEntry=baseCel===armbarEntryCel;
 if(armEntry){if(f<=37)high=Math.min(high,37);else low=Math.max(low,38);}
 const frames=Object.keys(keys).map(Number).filter(k=>k>=low&&k<=high&&(armEntry||!keys[k].sampled)&&
  (!keys[k].localKey||(keys[k].localKey[0]<=f&&f<=keys[k].localKey[1])));
 if(!frames.length)return baseCel?.(f)??null;
 // Integer object keys already enumerate in ascending order. The two
 // unkeyed ends return to the original drawing.
 const next=frames.find(frame=>frame>f);
 const previous=next===undefined?frames.at(-1):frames[frames.indexOf(next)-1];
 const start=previous??low,end=next??high;
 if(end<=start)return null;
 const t=track.mountedCurve?mountedCurveFraction(track.mountedCurve,f,start,end):(f-start)/(end-start);
 const a=keys[previous]??baseCel?.(start),b=keys[next]??baseCel?.(end),out={joints:{}};
 if((armEntry&&f<=37)||baseCel===dempseyCel||baseCel===sideCel){
  // Interpolate changes relative to each published drawing so a sparse
  // editor key keeps the original weight transfer between its neighbours.
  if((previous===undefined||a.sampled)&&(next===undefined||b.sampled))return baseCel(f);
  const left=baseCel(start),right=baseCel(end),cel=copy(baseCel(f));
  for(const channel of ['joints','angles','scales']){
   const fallback=channel==='joints'?emptyPoint:channel==='scales'?1:0;
   const names=new Set([left,right,a,b].flatMap(c=>Object.keys(c?.[channel]??{})));
   for(const n of names){
    const v=cel[channel]?.[n]??fallback;
    const l=left[channel]?.[n]??fallback,r=right[channel]?.[n]??fallback;
    const x=a?.[channel]?.[n]??fallback,y=b?.[channel]?.[n]??fallback;
    if(Array.isArray(v)?x[0]===l[0]&&x[1]===l[1]&&y[0]===r[0]&&y[1]===r[1]:x===l&&y===r)continue;
    const adjust=(v,l,r,x,y)=>v+(x-l)*(1-t)+(y-r)*t;
    (cel[channel]??={})[n]=Array.isArray(v)?v.map((c,i)=>adjust(c,l[i],r[i],x[i],y[i])):adjust(v,l,r,x,y);
   }
  }
  for(const prop of ['flip','layers','fronts','facing'])if(a?.[prop]&&JSON.stringify(a[prop])!==JSON.stringify(left[prop]))cel[prop]=a[prop];
  return cel;
 }
 for(const name of new Set([...Object.keys(a?.joints??{}),...Object.keys(b?.joints??{})])){
  const p=a?.joints?.[name]??emptyPoint,q=b?.joints?.[name]??emptyPoint;
  out.joints[name]=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
 }
 for(const name of new Set([...Object.keys(a?.angles??{}),...Object.keys(b?.angles??{})])){
  const from=a?.angles?.[name]??0,to=b?.angles?.[name]??0;
  (out.angles??={})[name]=from+(to-from)*t;
 }
 for(const name of new Set([...Object.keys(a?.scales??{}),...Object.keys(b?.scales??{})])){
  const from=a?.scales?.[name]??1,to=b?.scales?.[name]??1;
  (out.scales??={})[name]=from+(to-from)*t;
 }
 if(a?.flip&&f<count-1)out.flip=a.flip;
 if(a?.layers&&f<count-1)out.layers=a.layers;
 if(a?.fronts&&f<count-1)out.fronts=a.fronts;
 if(a?.facing&&f<count-1)out.facing=a.facing;
 return out;
}
// Drafts and published cels share the original coordinate system. A saved key
// replaces the published cel so previously saved positions never apply twice.
export const savedEdit=(id,f,count,defaultTrack=null)=>editAt(cachedTrack(id)??defaultTrack,f,count,id);
export function expandLayers(scene){
 const passes=scene.layers??(scene.order??[1,0]).map(who=>[who,63]);
 const result=[];
 for(const [who,mask] of passes){
  const p=scene.poses[who],front=p.frontLeg??0;
  const first=p.farArmBehindLegs?[4,1]:[1,4];
  const sequence=[...first,2,8,D.torsoOnly,D.trunk,D.shorts,16,64,32,D.farThigh,D.farShin,D.nearThigh,D.nearShin,
   D.farUpperArm,D.farForearm,D.nearUpperArm,D.nearForearm,D.shinOverShorts,D.farForearmInFront,D.farGlove,D.nearGlove];
  for(const bit of sequence)if(mask&bit){
   const units=bit===8&&(p.shinOverShorts||(p.frontLeg!=null&&p.feet[front][1]<p.hip[1]-4&&p.knees[front][1]<p.hip[1]))
    ?[D.trunk,D.shorts,D.shinOverShorts]:split[bit]??[bit];
   for(const unit of units){
    // A special authored overlay repaints the same glove or shin later. Keep
    // only its final exposure, so sending it backward cannot leave a ghost.
    const prior=result.findIndex(([slot,other])=>slot===who&&normalBit(other)===normalBit(unit));
    if(prior!==-1)result.splice(prior,1);
    result.push([who,unit]);
   }
  }
 }
 return result;
}
const add=(p,v)=>[p[0]+v[0],p[1]+v[1]];
const sub=(p,v)=>[p[0]-v[0],p[1]-v[1]];
const radians=Math.PI/180;
function rotated(point,origin,degrees){
 if(!degrees)return point;
 const [x,y]=sub(point,origin),c=Math.cos(degrees*radians),s=Math.sin(degrees*radians);
 return [origin[0]+x*c-y*s,origin[1]+x*s+y*c];
}
const along=(start,end,from,scale)=>[from[0]+(end[0]-start[0])*scale,from[1]+(end[1]-start[1])*scale];
function scaledPose(base,who,scales){
 if(!scales)return base;
 const partScales={...base.partScales},prefix=who+'/';
 let changed=false;
 for(const [path,factor] of Object.entries(scales)){
  if(!path.startsWith(prefix))continue;
  const joint=path.slice(prefix.length);
  if((partScales[joint]??1)!==factor){partScales[joint]=factor;changed=true;}
 }
 if(!changed)return base;
 const amount=key=>(partScales[key]??1)/(base.partScales?.[key]??1);
 const torso=amount('hip'),head=amount('head');
 const root=pt=>along(base.hip,pt,base.hip,torso);
 const p={...base,partScales,size:{...base.size},head:root(base.head),home:root(base.home)};
 for(const name of ['chest','waist','hip','torso'])p.size[name]*=torso;
 p.size.head*=head;
 p.chin=along(base.head,base.chin,p.head,head);
 p.shoulders=base.shoulders.map(root);
 p.roots=base.roots.map(root);
 // Carry the attached segments to the new endpoint without resizing them.
 const chain=(parent,child,channel)=>base[child].map((point,j)=>
  along(base[parent][j],point,p[parent][j],amount(channel+'/'+j)));
 p.elbows=chain('shoulders','elbows','shoulders');
 p.hands=chain('elbows','hands','elbows');
 p.fists=chain('hands','fists','hands');
 p.knees=chain('roots','knees','roots');
 p.ankles=chain('knees','ankles','knees');
 p.feet=chain('ankles','feet','feet');
 p.soles=base.soles.map((sole,j)=>(x,y)=>along(base.ankles[j],sole(x,y),p.ankles[j],amount('feet/'+j)));
 return p;
}
function editedPose(base,who,edit){
 const prefix=who+'/',joints=edit.joints??{},angles=edit.angles??{};
 if(edit.facing&&base.d!==edit.facing[who])base=mirrorRole(base,base.hip[0]);
 if(!edit.fronts&&!Object.keys(joints).some(k=>k.startsWith(prefix))&&!Object.keys(angles).some(k=>k.startsWith(prefix)))return base;
 const offset=name=>joints[prefix+name]??emptyPoint;
 const degrees=name=>angles[prefix+name]??0;
 const shift=offset('move'),torsoShift=add(shift,offset('hip')),tilt=degrees('hip');
 const carry=v=>add(rotated(v,base.hip,tilt),torsoShift);
 const p={...base,hip:carry(base.hip),head:add(carry(base.head),offset('head'))};
 if(edit.fronts)[p.frontArm,p.frontLeg]=edit.fronts[who];
 p.angle=base.angle+(tilt+degrees('head'))*p.d;
 p.lean=base.lean+tilt*p.d;
 const beltTilt=tilt+degrees('pelvis');
 p.pelvis=base.pelvis+beltTilt*p.d;
 const carryBelt=v=>add(rotated(v,base.hip,beltTilt),torsoShift);
 p.belt=(x,y)=>carryBelt(base.belt(x,y));
 p.chin=add(rotated(carry(base.chin),carry(base.head),degrees('head')),offset('head'));
 p.home=carry(base.home);
 p.roots=base.roots.map((v,j)=>add(carryBelt(v),offset('roots/'+j)));
 for(const key of ['shoulders','elbows','hands'])p[key]=base[key].map((v,j)=>add(carry(v),offset(key+'/'+j)));
 for(let j=0;j<2;j++){
  const dx=p.hands[j][0]-p.shoulders[j][0],dy=p.hands[j][1]-p.shoulders[j][1],sp=Math.hypot(dx,dy);
  if(sp<9.0){
   const pad=3.2*(1-sp/9.0)**2;
   const ux=sp>.05?dx/sp:p.d*.92,uy=sp>.05?dy/sp:.38;
   p.hands[j]=[p.hands[j][0]+ux*pad,p.hands[j][1]+uy*pad];
  }
 }
 for(const key of ['feet','knees'])p[key]=base[key].map((v,j)=>add(add(v,shift),offset(key+'/'+j)));
 p.fistAngles=base.fistAngles.slice();
 p.fists=base.fists.map((v,j)=>{
  const direction=(e,h)=>Math.atan2(h[1]-e[1],h[0]-e[0])/radians;
  const before=direction(base.elbows[j],base.hands[j]),after=direction(p.elbows[j],p.hands[j]);
  const turn=((after-before+540)%360)-180+degrees('hands/'+j);
  p.fistAngles[j]+=turn*p.d;
  return add(rotated(v,base.hands[j],turn),sub(p.hands[j],base.hands[j]));
 });
 const footPoint=(v,j)=>add(rotated(v,base.feet[j],degrees('feet/'+j)),sub(p.feet[j],base.feet[j]));
 p.soles=base.soles.map((sole,j)=>(x,y)=>footPoint(sole(x,y),j));
 p.ankles=base.ankles.map(footPoint);
 if(base.floorContacts)p.floorContacts=base.floorContacts.map(([x,width])=>[x+shift[0],width]);
 return p;
}
export function applyPoseFrame(scene,edit){
 if(!edit)return scene;
 const poses=scene.poses.map((base,i)=>{
  const p=editedPose(scaledPose(base,i,edit.scales),i,edit);
  if(!edit.flip?.[i])return p;
  const mirror=mirrorRole(p,p.hip[0]);
  if(p.floorContacts)mirror.floorContacts=p.floorContacts.map(([x,width])=>[2*p.hip[0]-x,width]);
  return {...mirror,mirrored:!p.mirrored};
 });
 const layers=scene.triangleDepth&&edit.layers?triangleDraftLayers(poses,edit.layers):edit.layers??scene.layers;
 return {...scene,poses,layers};
}

// Old triangle drafts placed a whole leg over a combined body. Move only
// that fighter's cloth. Explicit split layers always respect the artist's order.
function triangleDraftLayers(poses,layers){
 let result=layers;
 for(const who of [0,1]){
  if(result.some(([slot,mask])=>slot===who&&(mask&D.shorts)))continue;
  const body=result.findIndex(([slot,mask])=>slot===who&&(mask&(8|D.torsoOnly)));
  const thigh=result.findLastIndex(([slot,mask])=>slot===who&&(mask&(1|2|D.farThigh|D.nearThigh)));
  if(body<0||thigh<=body)continue;
  result=result.flatMap((row,index)=>{
   if(index!==body&&index!==thigh)return [row];
   const units=expandLayers({poses,layers:[row]});
   if(index===body)return units.filter(([,bit])=>bit!==D.shorts);
   const hem=units.findLastIndex(([,bit])=>bit===D.farThigh||bit===D.nearThigh);
   units.splice(hem+1,0,[who,D.shorts]);
   return units;
  });
 }
 return result;
}

// Express a copied pose in the destination cel's own coordinates. Merely
// copying the deltas would move its original, different pose by the same amount.
export function poseDifference(base,target){
 const out={joints:{},angles:{}},eps=.00001;
 const angle=(key,n)=>{if(Math.abs(n)>eps)out.angles[key]=n;};
 const point=(key,p,q)=>{const d=sub(q,p);if(Math.hypot(...d)>eps)out.joints[key]=d;};
 for(const [i,p] of target.poses.entries()){
  for(const joint of new Set([...Object.keys(base.poses[i].partScales??{}),...Object.keys(p.partScales??{})])){
   const factor=p.partScales?.[joint]??1;
   if((base.poses[i].partScales?.[joint]??1)!==factor)(out.scales??={})[i+'/'+joint]=factor;
  }
  if(!!p.mirrored!==!!base.poses[i].mirrored)(out.flip??={})[i]=true;
 }
 // Solve against the unreflected target, then restore its final display flip.
 const flips=out.flip;
 if(flips){
  target={...target,poses:target.poses.map((p,i)=>flips[i]?mirrorRole(p,p.hip[0]):p)};
  delete out.flip;
 }
 if(base.poses.some((p,i)=>p.d!==target.poses[i].d))out.facing=target.poses.map(p=>p.d);
 const oriented=applyPoseFrame(base,out);
 for(let i=0;i<2;i++){
  const a=oriented.poses[i],b=target.poses[i],key=i+'/';
  const lean=(b.lean-a.lean)*a.d,belt=(b.pelvis-a.pelvis)*a.d;
  angle(key+'hip',lean);angle(key+'pelvis',belt-lean);
  point(key+'hip',a.hip,b.hip);
  angle(key+'head',(b.angle-a.angle)*a.d-lean);
 }
 const carry=applyPoseFrame(base,out);
 for(let i=0;i<2;i++){
  const a=carry.poses[i],b=target.poses[i],key=i+'/';
  point(key+'head',a.head,b.head);
  for(const limb of ['roots','shoulders','elbows','hands','knees','feet']){
   for(let j=0;j<2;j++)point(key+limb+'/'+j,a[limb][j],b[limb][j]);
  }
 }
 const aligned=applyPoseFrame(base,out);
 const bearing=sole=>{const a=sole(0,0),b=sole(6,0);return Math.atan2(b[1]-a[1],b[0]-a[0])/radians;};
 const shortest=d=>((d+540)%360+360)%360-180;
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const a=aligned.poses[i],b=target.poses[i];
  angle(i+'/hands/'+j,shortest((b.fistAngles[j]-a.fistAngles[j])*a.d));
  angle(i+'/feet/'+j,shortest(bearing(b.soles[j])-bearing(a.soles[j])));
 }
 const fronts=s=>s.poses.map(p=>[p.frontArm??null,p.frontLeg??null]);
 if(JSON.stringify(fronts(base))!==JSON.stringify(fronts(target)))out.fronts=fronts(target);
 const layers=s=>s.layers??(s.order??[1,0]).map(who=>[who,63]);
 if(JSON.stringify(layers(base))!==JSON.stringify(layers(target)))out.layers=layers(target).map(row=>row.slice());
 if(flips)out.flip=flips;
 return out;
}
