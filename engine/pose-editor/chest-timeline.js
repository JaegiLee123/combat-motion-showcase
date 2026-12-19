export const chestMove='silverback-pose-chest';
export const chestTrack='special-19-'+chestMove;
export const chestTiming='four-beats-3x';
export const chestSourceCount=49;
export const chestCount=3*chestSourceCount;

// F16–26 already contains two alternating pairs. Each original drawing
// lands on every third studio frame. After F26, retrace the planted rise.
const stamps=Array.from({length:27},(_,f)=>[f*3,f]);
const lowerAt=[81,86,90,94,98,102,106,110,114,118,122,126,130,135,140,146];
lowerAt.forEach((frame,i)=>stamps.push([frame,15-i]));
export const chestMarks=[
 [0,'네발 지지'],[45,'양팔 준비'],[51,'첫 박'],[57,'둘째 박'],
 [66,'셋째 박'],[75,'넷째 박'],[81,'팔 내리기'],[146,'네발 자세 복귀']
];
export function chestSample(frame){
 const i=stamps.findIndex(([f])=>f>=frame);
 if(i<0)return [0,0,0];
 const [end,b]=stamps[i];
 if(frame===end||i===0)return [b,b,0];
 const [start,a]=stamps[i-1];
 return [a,b,(frame-start)/(end-start)];
}
export function retimeChestTrack(track,read){
 if(track.chestTiming===chestTiming)return track;
 const keys={};
 for(const [f,source] of stamps){
  const cel=read(track,source,chestSourceCount);
  keys[f]=structuredClone(cel??{joints:{}});
 }
 return {keys,interpolate:true,chestTiming};
}
