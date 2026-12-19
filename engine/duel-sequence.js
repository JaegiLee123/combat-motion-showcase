import {chestCount,chestMarks,chestMove} from './pose-editor/chest-timeline.js?v=20261219_224021_gemini';
import {heavyFrame} from './pose-editor/pounding-timeline.js?v=20261219_224021_gemini';

export const fightId='tyson-silverback-fight';
export const tysonSlamWrists={first:474,last:506};
const title='타이슨 vs 실버백 고릴라';
const parts=[
 ['intro',-60,60,'대치'],['approach',0,120,'위빙과 접근'],['jab',120,18,'타이슨 잽'],['pause',138,32,'잽 회수'],
 ['chest',170,chestCount,'포효하며 가슴 네 번 두드리기'],['advance',null,50,'네발로 거리 좁히기'],
 ['catch',251,29,'슬립과 발목 잡기'],['lift',280,27,'한 손으로 들어 올리기'],['slam',307,25,'반대편 슬램'],
 ['pounding',308,heavyFrame(425)-308+1,'스플래시 · 파운딩'],['settle',null,12,'마무리 회수'],['end',426,54,'종료 자세']
];
let length=0;
export const fightSections=parts.map(([name,age,count,label])=>{
 const section={name,age,count,label,start:length};length+=count;return section;
});
const partsByName=Object.fromEntries(fightSections.map(part=>[part.name,part]));
const opening=partsByName.chest.start,pounding=partsByName.pounding.start;
export const gorillaFrontFrom=pounding+30; // F538, on the descent into the splash.
export function gorillaFrontLayers(layers){
 const first=layers.findIndex(([slot])=>slot===0);
 if(first<0||layers.findLastIndex(([slot])=>slot===1)<first)return layers;
 return [...layers.filter(([slot])=>slot===1),...layers.filter(([slot])=>slot===0)];
}
export const endingSupportFrame=pounding+184; // F692 in the shared studio.
// The artist's second glove arrives one exposure before the previous section bookmark.
export const poundContacts=[75,107,139,170,209].map(offset=>pounding+offset);
export const knockoutFrame=poundContacts[4];
export function receiverExpression(f){
 if(f<poundContacts[0])return;
 if(f>=knockoutFrame)return 'unconscious';
 if(f>=poundContacts[3]||poundContacts.slice(0,3).some((hit,i)=>f>=hit&&f<hit+3+i))return 'heavy-lids';
}
const jabContact=partsByName.jab.start+8;
const jabRecoilWeights=[1,.59,.23];
export const jabRecoilWeight=f=>jabRecoilWeights[f-jabContact]??0;
// The artist's contact key is in the gorilla's corner. Expose it through the
// normal published-cel path so a local correction replaces it exactly once.
export function jabFlinchCel(frame){
 const weight=jabRecoilWeight(frame);
 if(!weight)return null;
 return {joints:{'0/move':[-1.36*weight,-.68*weight],'0/head':[-3.06*weight,.34*weight]}};
}
const poses=fightSections.map(p=>[p.start,p.label]).concat(
 chestMarks.filter(([f])=>f>0).map(([f,label])=>[opening+f,label]),
 [[jabContact,'잽 접촉 · 움찔'],[pounding+32,'스플래시 착지']],
 poundContacts.map((frame,i)=>[frame,['첫손 파운딩','반대손 파운딩','반대손 재타','첫손 재타','양손 마무리'][i]])
).sort((a,b)=>a[0]-b[0]);
export const fightMove={id:fightId,ko:title,en:'TYSON VS SILVERBACK',duelLabels:[title,title],start:-60,count:length,poses,hit:-1,hold:0};
export function fightSection(f){return fightSections.findLast(part=>f>=part.start)??fightSections[0];}

// Bookmarks, shortcuts and imported selection frames still reach the same drawing.
export function fightFrameFor(move,f){
 if(move.id==='tyson-guard-roll')return partsByName.approach.start+Math.min(f,119);
 if(move.id===chestMove)return opening+f;
 if(move.pounding)return pounding+move.start+f-308;
 const age=move.start+f;
 // Bookmarks for the old standalone roar now land on the simultaneous roar.
 if(age>=219&&age<=250)return opening+37+Math.round((age-219)*1.6);
 if(age>=332&&age<426)return pounding+(age<359?age:heavyFrame(age))-308;
 const part=fightSections.find(s=>s.age!==null&&s.name!=='pounding'&&age>=s.age&&age<=(s.name==='chest'?218:s.age+s.count-1));
 return part?part.start+(age-part.age)*(part.name==='chest'?3:1):0;
}

export function mergeDuelEdits(edits){
 let out;
 for(const cel of edits){
  if(!cel)continue;
  out??={};
  for(const field of ['joints','angles','scales','flip'])if(cel[field])Object.assign(out[field]??={},cel[field]);
  for(const field of ['layers','fronts','facing'])if(cel[field])out[field]=cel[field];
 }
 return out;
}

// A drag can overlap an autosave in the other window. Apply only fields
// changed by this gesture, even when both artists touched the same frame.
export function mergeFightDraft(before,after,latest){
 if(JSON.stringify(before)===JSON.stringify(after))return latest;
 if(!after||typeof after!=='object'||Array.isArray(after))return after;
 const out={...latest};
 for(const key of new Set([...Object.keys(before??{}),...Object.keys(after)])){
  const value=mergeFightDraft(before?.[key],after[key],latest?.[key]);
  if(value===undefined)delete out[key];else out[key]=value;
 }
 return out;
}
