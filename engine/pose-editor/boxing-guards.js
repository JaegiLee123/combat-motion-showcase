// Studio-space deltas measured against the two reference drawings, with the
// planted feet and the pelvis registering the screenshot to the 320 × 160 mat.
export const boxingGuards={
 'special-16-idle':{frame:77,cel:{joints:{'0/head':[-1.30,2.80],'0/elbows/0':[19.10,3.30],'0/hands/0':[19.10,5.03]}}},
 'special-17-idle':{frame:73,cel:{joints:{'0/head':[-.48,.08],'0/elbows/0':[5.01,1.52],'0/hands/0':[10.37,.77],'0/hands/1':[4.78,.09]}}}
};

// Find the actual saved drawing even if the artist stopped on another frame.
// Match wrist and elbow offsets, then carry over the entire cel (including depth
// and glove rotation). Unrelated drawings remain at their own timeline positions.
export function adoptBoxingGuard(track,guard,editAt,count){
 if(track.guardSourceFrame!==undefined)return track;
 const frames=new Set([...Object.keys(track.keys),...Object.keys(track.overrides??{})].map(Number));
 const landmarks=Object.entries(guard.cel.joints).filter(([key])=>key!=='0/head');
 let match=null,best=Infinity;
 for(const f of frames){
  const cel=editAt(track,f,count);
  if(!cel?.joints)continue;
  const error=Math.max(...landmarks.map(([key,[x,y]])=>{
   const [u,v]=cel.joints[key]??[0,0];return Math.hypot(x-u,y-v);
  }));
  if(error>2||error>best)continue;
  if(match&&error===best&&Math.abs(f-guard.frame)>=Math.abs(match.frame-guard.frame))continue;
  match={frame:f,cel};best=error;
 }
 track.guardSourceFrame=match?.frame??guard.frame;
 if(match){
  track.keys[0]=structuredClone(match.cel);
  if(match.frame)delete track.keys[match.frame];
  // The resolved drawing already includes these frame-specific overrides.
  if(track.overrides){
   for(const f of new Set([match.frame,0])){
    const row=track.overrides[f];
    if(row?.blend===undefined)delete track.overrides[f];
    else track.overrides[f]=row.blendSpan?{blend:row.blend,blendSpan:row.blendSpan}:{blend:row.blend};
   }
   if(!Object.keys(track.overrides).length)delete track.overrides;
  }
 }
 return track;
}
