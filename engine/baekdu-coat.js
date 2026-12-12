// Fur is painted in local bone space before the limb's outline is composited.
export function tigerBands(skin, map, pal, narrow=false) {
  const paint=(p,c)=>skin.inkShape(0,p,map,c,pal);
  const m=narrow?0.78:1;
  paint([.05,-7,.23,-7,.44,-.9,.32,-1.3,.40,2*m,.20,-1],pal[0]);
  paint([.32,7,.46,1.8,.66,-.55,.58,1.9,.62,1.7,.52,7],pal[0]);
  paint([.57,-7,.72,-7,.8,-1.5,.75,-1.8,.84,.54,.66,-1.6],pal[0]);
}
export function tigerChest(layer,map,pal,pack,back) {
  const paint=(pts,c)=>layer.inkShape(0,pts,map,c,pal);
  if (!back) {
    paint([-6,-24,8,-24,6,-17,8,-17,5,-12,6,-10,3,-5,1,-4,-3,-9,-2,-12,-6,-17,-4,-17],pack('d79e70'));
    paint([-3,-24,8,-24,5,-17,6,-17,3,-12,3,-9,1,-8,-1,-13,-4,-15,-2,-15],pack('fff0ce'));
    paint([-1,-17,1,-16,5,-17,2,-15],pack('aa694a'));
  }
  for(const d of [-1,1])for(const [y,w] of [[-21,5],[-16,3],[-11,4],[-7,3]])
    paint([d*14,y-2,d*w,y+1,d*7,y+1.3,d*(w+1),y+3,d*14,y+1],pal[0]);
}
// 22 connected tapered sections. A traveling wave carries the landing down to the tip.
export function tigerTail(skin,layer,p,pal) {
  skin.clear();
  const t=p.tailPhase??((p.hairWavePhase||0)*.45), fly=p.tailFlight||0, kick=p.tailSnap||0;
  let x=p.hip[0]-5*p.d, y=p.hip[1]-1;
  const s=Math.min(1,Math.max(.1,(137-y)/22));
  let edge;
  for(let i=0;i<=22;i++){
    const u=i/22, angle=.78-2.65*u*u+.45*Math.sin(t-4*u)+1.05*fly*(u-.6)-kick*.75*Math.cos(4*u);
    const dx=-p.d*Math.cos(angle)*2.37, dy=2.37*Math.sin(angle)*(angle>0?s:1);
    const w=3.65-1.75*u-(i===22?1.2:0), nx=p.d*Math.sin(angle)*w, ny=Math.cos(angle)*w;
    const next=[[x+nx,y+ny],[x-nx,y-ny],[x-nx*.47,y-ny*.47]];
    if(edge){
      const draw=(a,b,c)=>skin.shape(0,[...edge[a],...next[a],...next[b],...edge[b]],(a,b)=>[a,b],c,pal[0]);
      const ring=(i%4<2 || i>=20);
      draw(0,1,ring?pal[0]:pal[3]);draw(1,2,ring?pal[1]:pal[5]);
    }
    edge=next; x+=dx; y+=dy;
  }
  skin.join(layer,pal[0]);
}
export function tigerPaw(layer,at,accent,pal,pack,near) {
  const map=(u,v)=>at(u*(accent?.length??1),v*(accent?.width??1));
  const draw=(pts,c,mode=0)=>layer.shape(mode,pts,map,c,pal[0]);
  draw([-3,-3,1,-5,5,-5,8,-3,9,1,7,4,2,5,-2,3],pal[near?3:2],2);
  draw([-2,-2,2,-4,5,-4,7,-2,6,1,2,3,0,1],pal[near?5:4]);
  draw([-2,-3,1,-4,2,1,0,-1],pal[0]);
  draw([2,-4,5,-4,6,-2,5,0,3,0],pal[6]);
  for(const k of [-2.6,0,2.6]){
    const x=k===0?8:7;
    draw([x-3,k-1,x,k-1,x+1,k,x,k+1.2,x-2,k+1],pack(near?'ffebc0':'dcac7b'));
    draw([x-2,k+1,x+1,k+1],pal[1],1);
  }
}
