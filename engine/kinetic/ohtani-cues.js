// Optional actor-only playlists for EP13. No video, captions, arena or opponent.
// At 60 fps F62 is the nearest frame to 1.03 s and F1519 to 25.31 s.
export const takes13={
 win:{name:'진입 차단 후 결과 확인',count:267,parts:[
  [0,'intercept',121],[121,'confirm',146]
 ]},
 mutual:{name:'5028번의 시간차',count:1568,parts:[
  [0,'rally',204],[204,'winded',1229,8],[1433,'collapse',135]
 ]},
 next:{name:'다음 상대 대치',count:558,parts:[
  [0,'confirm',146],[146,'read',102],[248,'challenge',194],[442,'idle',116]
 ]}
};
// A caller may scrub in either direction. Breath repeats span the actual delay,
// without stretching the 60 Hz motion of the hands or the fall.
export function timing13(clips,paint,meta){
 const lookup=new Map(clips.map(s=>[s.id,s]));
 function select(id,f){
  const take=takes13[id];
  if(!take)throw new RangeError('Unknown actor take '+id);
  const frame=Math.max(0,Math.min(take.count-1,Math.floor(f)));
  const [start,k,span,loops]=take.parts.filter(([n])=>frame>=n).at(-1);
  const clip=lookup.get(k),delta=frame-start;
  const local=loops?Math.floor(delta*loops*clip.count/span)%clip.count:delta;
  return {clip,local,frame};
 }
 function render(c,id,f,options={}){
  const {clip,local,frame}=select(id,f);
  const pose=paint(c,clip,local,options);
  return {id:clip.id,local,frame,pose,meta:meta(clip,local,!!options.flip,options.face)};
 }
 return {takes:takes13,select,render};
}
