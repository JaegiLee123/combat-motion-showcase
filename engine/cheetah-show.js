// Original arcade broadcast overlays for the five fictional rematches.
// Deliberately omitted from raw poses, keying, sketch and alternate response studies.
const white='#fffaf0',sun='#ffdf56',mint='#76fbf1',pink='#ff9bc3',ink='#0a1024';
const copy=[
 [[0,62,'종 치면 시작!',sun,'bell'],[68,160,'잠깐, 아직 네 개인데?',mint,'fruit'],[225,326,'종을 쳤는데 왜 내가 울지?',sun,'bell']],
 [[0,66,'분명 VR 복싱이었는데',white,'vr'],[78,153,'여기서 싱글렉을?',pink,'vr'],[157,292,'근데 그걸 왜 막을 줄 알아?',sun,'what']],
 [[0,61,'청기 올려!',mint,'blue'],[63,122,'백기 올려!',white,'white'],[129,199,'청기 내리고…',mint,'blue'],[206,287,'둘 다 올려!',sun,'both'],[293,375,'주먹 말고 깃발이요.',white,'both']],
 [[0,86,'치타급을 증명해 주세요',sun,'speed'],[101,172,'어디 갔어?',mint,'left'],[222,305,'한 번만 더 볼게요',white,'speed'],[320,423,'아니, 또 바뀌었어!',sun,'right']],
 [[0,94,'승부욕 없으시다면서요',white,'rec'],[216,308,'비디오 판독 중',mint,'rec'],[364,429,'표정은 무승부',sun,'draw']]
];
function stamp(g,icon,f,t){
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const bob=Math.round(1.5*Math.sin(t*.16));
 g.save(); g.scale(3.4,3.4);g.translate(0,bob);
 if(icon==='bell'){
  const dip=t<6?3:0;
  r(ink,-13,6,26,6);r('#bf3246',-12,7,24,3);r('#ff674c',-10,7,11,1);
  r(ink,-3,-13+dip,6,7);r(sun,-2,-12+dip,4,2);
  for(const [w,y,h] of [[5,-8,3],[8,-6,3],[10,-3,8],[12,4,2]]){
   r(ink,-w-1,y-1,2*w+2,h+2);r('#f69427',-w,y,2*w,h);
   r(sun,-w,y,Math.floor(w*1.42),h);
  }
  r(white,-6,-4,4,2);r(white,-8,-2,2,4);
  for(const d of [-1,1])for(let j=0;j<3;j++)r(white,d*(10+j*2)-1,-7-j*2-bob,2,2);
 }else if(icon==='fruit'){
  r(ink,-12,-14,24,28);r('#ffedd1',-11,-13,22,26);r('#fff',-10,-12,19,23);
  for(const x of [-5,4])for(const y of [-5,5]){
   r('#037c55',x,y-4,3,2);r('#c92747',x-3,y-2,7,4);r('#f64b4c',x-2,y-1,5,4);
   r(white,x-2,y-1,2,1);
  }
 }else if(icon==='vr'){
  r(ink,-15,-6,30,13);r('#58728b',-13,-8,26,14);r('#e2faff',-12,-8,24,12);
  r('#222841',-10,-6,20,8);r(mint,-8,-4,4,3);r(mint,4,-4,4,3);
  r(ink,-4,4,8,3);r(ink,-2,2,4,2);
 }else if(['blue','white','both'].includes(icon)){
  for(const d of icon==='both'?[-1,1]:[icon==='blue'?-1:1]){
   g.save();g.scale(d,1);g.translate(icon==='both'?1:-7,0);g.rotate(.25+.13*Math.sin(f*.13));
   r(ink,-1,-12,4,26);r('#fff0a4',0,-12,2,25);
   for(let j=0;j<15;j++){
    let y=-11+Math.round(Math.sin(.4*j-f*.18));
    r(ink,j+2,y-1,1,14);r(d<0?'#318fff':white,j+2,y,1,11);
    r(d<0?'#91eeff':'#becbe1',j+2,y+9,1,2);
   }
   g.restore();
  }
 }else if(['left','right','speed'].includes(icon)){
  g.scale(icon==='left'?-1:1,1);
  for(let i=-1;i<=1;i++)for(let y=-8;y<=8;y++)r(i===-1?'#ff8a45':i===1?white:sun,9*i+2-Math.abs(y),y,6,1);
 }else if(icon==='draw'){
  r(ink,-13,-10,26,20);r(sun,-11,-8,22,6);r(sun,-11,2,22,6);
 }else if(icon==='rec'){
  r(ink,-14,-11,28,22);r('#f9faff',-13,-10,26,19);r('#121c33',-11,-8,22,15);
  r('#dae5e8',-7,9,14,2);
  for(let y=-5;y<=5;y++)r(f%36<22?'#ff4467':white,-4,y,10-Math.abs(y)*1.7,1);
 }else{
  for(const [x,y,w,h] of [[-6,-11,12,4],[-9,-8,5,5],[4,-8,5,7],[0,-3,6,5],[-2,1,5,4],[-2,8,5,5]])r(sun,x,y,w,h);
 }
 g.restore();
}
export function cheetahTitles(g,w,h,n,f){
 const cue=copy[n]?.find(([start,end])=>start<=f&&f<=end);
 if(!cue)return;
 const [start,end,text,color,icon]=cue,t=f-start;
 g.save();
 g.setTransform(w/1280,0,0,h/640,0,0);
 const a=1+.08*Math.sin(Math.min(1,t/10)*Math.PI);
 g.translate(640,86-Math.max(0,5-t)*2);g.scale(a,a);
 g.globalAlpha=Math.min(1,(end-f+1)/4);
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.font='1000 51px "Pretendard", "Malgun Gothic", sans-serif';
 let width=g.measureText(text).width;
 const x=56;
 g.save();g.translate(-width*.5-18,0);stamp(g,icon,f,t);g.restore();
 g.strokeStyle=ink;g.lineWidth=14;g.strokeText(text,x,5);g.strokeText(text,x,0);
 g.strokeStyle=color;g.lineWidth=1.7;g.fillStyle=color;g.fillText(text,x,0);g.strokeText(text,x,0);
 g.restore();
}