// Paired Tyson drawings and older pose files use the original master-frame numbers.
export const splashFrames=46;
export const poundingTrack='special-19-silverback-pose-pounding';
// Preserve the two passing drawings on each downstroke and spend the extra exposures on weight.
const beats=[
 [354,354],[359,359],[370,381],[372,383],[373,386],[379,414],[381,416],[382,419],
 [387,445],[389,447],[390,450],[397,476],[399,478],[400,481],[401,490],
 [407,510],[408,515],[410,517],[412,521],[425,540]
];
const oldCuts={
 pounding:[308,425],'first-pound':[359,381],'second-pound':[381,400],
 'double-load':[401,408],'double-impact':[407,425]
};
const trackPrefix='special-19-silverback-pose-';
const oldCut=id=>id.startsWith(trackPrefix)&&Object.hasOwn(oldCuts,id.slice(trackPrefix.length))?oldCuts[id.slice(trackPrefix.length)]:undefined;
export const isMountedTrack=id=>Boolean(oldCut(id));

function onClock(frame,from,to){
 if(frame<=beats[0][from])return frame;
 for(let i=1;i<beats.length;i++){
  const a=beats[i-1],b=beats[i];
  if(frame<=b[from])return Math.round(a[to]+(frame-a[from])*(b[to]-a[to])/(b[from]-a[from]));
 }
 return beats.at(-1)[to]+frame-beats.at(-1)[from];
}
export const heavyFrame=f=>onClock(f,0,1);
export const defenseFrame=f=>onClock(f,1,0);

export function mountedFrame(id,frame,version={}){
 const cut=oldCut(id);
 if(!cut||version.poundTiming==='heavy')return frame;
 const prefix=id===poundingTrack&&version.splashFrames!==splashFrames?splashFrames:0;
 return heavyFrame(cut[0]+prefix+frame)-heavyFrame(cut[0]);
}
export function mountedInputCount(id,input,count){
 if(input.poundTiming==='heavy')return count;
 if(id===poundingTrack&&input.splashFrames!==splashFrames)return 72;
 const [start,end]=oldCut(id);
 return end-start+1;
}
export function readMountedDraft(id,track){
 if(track.poundTiming==='heavy')return track;
 const frame=f=>mountedFrame(id,Number(f),track);
 for(const group of ['keys','overrides']){
  const old=track[group];
  if(!old)continue;
  const shifted={};
  for(const [key,cel] of Object.entries(old)){
   const dest=frame(key);
   for(const span of ['localKey','blendSpan'])if(cel[span])cel[span]=cel[span].map(frame);
   shifted[dest]=cel;
   // Keep a painted range continuous. An isolated override still affects a single cel.
   if(group==='overrides'&&old[Number(key)+1]){
    for(let f=dest+1;f<frame(Number(key)+1);f++){
     if(!cel.blendSpan||f<=cel.blendSpan[1])shifted[f]=structuredClone(cel);
    }
   }
  }
  track[group]=shifted;
 }
 if(id===poundingTrack){
  if(track.splashFrames!==splashFrames)track.splitAtMount=true;
  track.splashFrames=splashFrames;
 }
 track.mountedCurve=id.slice(trackPrefix.length);
 track.poundTiming='heavy';
 return track;
}

// Interpolated legacy edits retain their original curve at every mapped cel, even when
// adjacent beats were stretched by different amounts. New tracks use ordinary frame time.
export function mountedCurveEnd(name){
 const [start,end]=oldCuts[name];
 return heavyFrame(end)-heavyFrame(start);
}
function mountedCurveTime(name,local){
 const master=heavyFrame(oldCuts[name][0])+local;
 let old=defenseFrame(master);
 if(heavyFrame(old)>master)old--;
 const left=heavyFrame(old);
 return old+(master-left)/(heavyFrame(old+1)-left);
}
export function mountedCurveFraction(name,f,start,end){
 const left=mountedCurveTime(name,start);
 return (mountedCurveTime(name,f)-left)/(mountedCurveTime(name,end)-left);
}
