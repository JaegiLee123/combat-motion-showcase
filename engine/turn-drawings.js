// Alternate cel for the brief back-facing quarter of a spin. The crown is sampled from the
// equipped hair tile so braids, a bun, a fade and bleached tips retain their silhouettes.
function fill(ctx,color,points){
 ctx.fillStyle=color;
 const lo=Math.ceil(Math.min(...points.map(p=>p[1]))),hi=Math.floor(Math.max(...points.map(p=>p[1])));
 for(let y=lo;y<=hi;y++){
  const xs=[];
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const a=points[i],b=points[j];if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));
  }
  xs.sort((a,b)=>a-b);
  for(let j=0;j+1<xs.length;j+=2)ctx.fillRect(Math.round(xs[j]),y,Math.max(1,Math.round(xs[j+1])-Math.round(xs[j])),1);
 }
}
export function drawRearHead(ctx,atlas,who,look){
 const h=look.hair,blond=h===1,long=[9,10,11,12,14,15].includes(h),clipped=[0,2,3,8,13].includes(h);
 const ink=blond?'#3a3440':'#282533',shade=blond?'#665b60':'#3d3540',mid=blond?'#a39792':h===4||h===14||h===15?'#674a48':'#57464a';
 const skin=who?'#aa7257':'#e39a6b',neck=who?'#815348':'#ae694e';
 const jaw=look.shape===1?2:look.shape===2?-2:0;
 fill(ctx,'#352b35',[[21,47],[30,29],[57,26],[71,36],[77,51],[73,65],[67+jaw,76],[58,82],[44,84],[33-jaw,79],[24,68]]);
 fill(ctx,neck,[[23,48],[60,34],[73,49],[70,65],[64+jaw,75],[54,80],[45,81],[33-jaw,77],[24,65]]);
 fill(ctx,skin,[[24,51],[31,53],[32,61],[29,68],[25,66],[22,59]]);
 fill(ctx,skin,[[66,64],[70,59],[69,67],[63,74],[55,77],[57,71]]);
 const nape=long?74:clipped?63:68;
 fill(ctx,ink,[[20,37],[30,26],[60,25],[73,36],[75,51],[71,61],[65,nape],[59,nape-1],[54,nape+3],[46,nape+1],[41,nape+3],[33,nape-3],[26,60],[21,53]]);
 fill(ctx,shade,[[22,39],[33,28],[58,29],[71,37],[72,50],[65,60],[58,nape-3],[46,nape-2],[35,nape-5],[28,55]]);
 fill(ctx,mid,[[27,40],[35,31],[62,30],[69,40],[65,50],[58,51],[49,56],[38,52],[30,52]]);
 // Contour strokes follow the nape; avoid a flat disk when the fighter turns away.
 if(![9,10,11].includes(h)){
  const strokes=blond
   ?[[29,47,5],[35,49,7],[43,48,8],[52,48,7],[61,46,6],[32,55,4],[41,56,5],[54,55,4]]
   :[[27,46,4],[35,49,5],[43,46,6],[52,48,5],[62,45,4],[39,55,3],[55,53,4]];
  for(const [x,y,len] of strokes){
   const side=x<46?-1:1,endX=x-side*3;
   fill(ctx,blond?'#b9aba0':mid,[[x,y],[x+3,y-1],[endX+2,y+len-1],[endX,y+len]]);
   ctx.fillStyle=shade;ctx.fillRect(endX-1,y+len,2,1);
  }
 }
 ctx.drawImage(atlas,h*96,0,96,49,0,0,96,49);
 if([9,10,11].includes(h))for(let j=0;j<4;j++){
  const x=32+j*8;fill(ctx,ink,[[x,43],[x+3,43],[x+4,55],[x+1,65],[x-1,64],[x+1,54]]);
 }
 if(look.gear===1){
  fill(ctx,'#352b35',[[20,41],[43,43],[73,39],[74,44],[44,49],[21,47]]);
  fill(ctx,who?'#41899a':'#c64746',[[21,42],[44,44],[73,40],[74,43],[44,47],[21,46]]);
  fill(ctx,who?'#76bcb9':'#f38062',[[40,46],[45,45],[50,48],[46,52],[41,50]]);
  fill(ctx,who?'#397889':'#a93942',[[44,49],[48,49],[50,55],[57,59],[50,59],[46,55]]);
 }
}
// Native palette indices and local torso coordinates are shared with the front-facing cel.
export const backPlanes=[
 [2,3,[-10,-21,-6,-26,1,-28,7,-25,11,-21,11,-15,7,-5,8,0,2,6,-7,3,-10,-4,-12,-13,-13,-17]],
 [0,4,[-11,-20,-6,-24,-1,-25,1,-21,-3,-18,-7,-13,-10,-15]],
 [0,4,[2,-22,6,-24,10,-20,9,-15,6,-13,3,-17]],
 [0,5,[-10,-20,-6,-23,-3,-23,-4,-21,-8,-18]],
 [0,4,[-7,-14,-3,-17,-1,-15,-2,-10,-1,-5,-4,-2,-7,-3]],
 [0,4,[2,-16,6,-13,5,-8,2,-4,0,-6,1,-10]],
 [1,2,[-1,-21,0,-18,-1,-14]],
 [1,3,[-1,-10,0,-7,0,-4]]
];

export const frontTurnPlanes=[
 [2,3,[-12,-20,-8,-25,-3,-26,0,-24,4,-26,9,-24,12,-19,10,-12,7,-5,7,1,2,5,-5,4,-8,0,-8,-7,-11,-12]],
 [0,4,[-10,-20,-7,-24,-2,-23,0,-20,-1,-15,-5,-14,-9,-16]],
 [0,5,[-8,-21,-6,-23,-3,-22,-5,-20,-8,-19]],
 [0,4,[1,-20,4,-23,8,-23,10,-20,9,-16,5,-14,2,-15]],
 [0,4,[-6,-12,-2,-13,-1,-11,-1,-6,-4,-7,-6,-9]],
 [0,4,[2,-12,6,-13,6,-10,3,-7,1,-6]],
 [1,2,[-1,-18,0,-16,0,-14]],
 [1,3,[-3,-3,0,-2,3,-4]]
];
