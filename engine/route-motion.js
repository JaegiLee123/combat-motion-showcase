// Per-contact staging on the authored 60 Hz timeline. Entries are in beat order.
const ink = {
 'switch-cross':[0,.65], 'level-feint':[0,.53], 'dart-hook':[0,.72],
 'kick-cross':[.47,.66], 'switchblade':[.40,.77], afterimage:[0,.43,.59,.82],
 'orbital-drop':[0,.60,.86],
 'inside-low':[.54], 'double-kick':[.40,.68], 'side-stop':[0,.71],
 'dutch-combo':[.41,.53,.72], 'question-kick':[0,.70], 'wheel-kick':[0,.79],
 'comet-heel':[.44,.84], redline:[.38,.48,.64,.88],
 teep:[.63], 'cut-elbow':[.58], 'check-return':[0,.68], 'knee-pair':[.49,.72],
 'cross-elbow':[.51,.68], 'turning-elbow':[0,.76], 'thunder-knee':[0,.91],
 'eight-limbs':[.42,.48,.61,.92]
};
// Project the turn from one continuous phase. The first half exposes the
// shoulder, back, and reversed side before speed builds into contact.
export function routeTurn(beat,frame,departure) {
 const {start,pivot}=beat.turn,hit=beat.frame;
 const unit=v=>Math.max(0,Math.min(1,v));
 if(departure){
  const t=unit((frame-start)/(hit-start)),arc=t*(1.12-.12*t);
  const follow=arc-.085*Math.sin(Math.PI*arc);
  const turn=(from,phase)=>from+(-2*Math.PI-from)*phase;
  return {load:0,progress:t,hip:turn(departure.hipYaw,arc),
   chest:turn(departure.chestYaw,follow),head:turn(departure.turnAngle,arc+.052*Math.sin(Math.PI*arc))};
 }
 const ease=t=>t*t*(3-2*t);
 const gather=ease(unit((frame-start)/(pivot-start)));
 const t=unit((frame-pivot)/(hit-pivot));
 const turn=.14*t+.86*t*t;
 const load=gather*(1-ease(unit(t/.48)));
 const angle=2*Math.PI*turn;
 return {load,progress:t,hip:angle-.43*load,chest:angle-.72*load,head:angle-.35*load};
}
export function stageRouteBeats(id, beats) {
 const accents=ink[id];
 if(!accents)return;
 beats.forEach((b,i)=>{
  b.routeInk=accents[i];
  if(!b.routeInk)return;
  b.releaseFrames=['jumpKnee','leapKick','spinKick','backfist','axe'].includes(b.kind)?3:2;
  b.coilFrames=Math.min(b.frame-b.start-b.releaseFrames,Math.round(5+7*b.routeInk));
 });
}

