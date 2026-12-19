import {fill,oval,line} from './coat.js?v=20261219_224021_gemini';
import {PI,TAU,mix,sin,cos,clip} from './move.js?v=20261219_224021_gemini';
export const palettes=[
'592957 df5650 ffbe60 ffe4a1 fff6b6 d25449 893a46 592b40 341f35 da7641 6e2b2f 2a1c2b',
'3375ac 84d3ed f9efc9 fffcf7 fffff5 9abccc 778697 616875 353549 ebd3a1 b68768 595266',
'0c1136 203776 5e86c9 a0cdfb ecfffc 4a60a7 333f79 282b55 161933 554976 29264a 0e1227',
'283157 6b6db3 f39986 ffd898 fff5cd ab6785 6d4f78 453757 241f39 bc644d 693749 312138',
'0e6d85 53c3c5 eae89f fff8cf ffffcf 67bbb1 3a9494 236b79 164053 60c4ba 216784 0a324c',
'8a3835 ef8540 ffd36b ffe588 fff7c3 d88239 9d5135 6e342f 3d2430 e8a436 a54928 341f2e'
].map(row=>row.split(' ').map(x=>'#'+x));
export function rng(i){let a=i|0;return ()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296)}
export function paper(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;const g=el.getContext('2d');g.imageSmoothingEnabled=false;return g}
const stored=new Map(),W=900;
const rect=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
function create(k){
 const p=palettes[k],rand=rng(4170+k*73),sky=paper(550,258),hills=paper(W,238),mid=paper(W,238),ground=paper(W,248),fore=paper(W,248);
 const night=k===2,water=k===4,salt=k===1,canyon=k===3;
 const gradient=(g,y,h,...cols)=>{let a=g.createLinearGradient(0,y,0,y+h);cols.forEach((c,i)=>a.addColorStop(i/(cols.length-1),c));rect(g,a,0,y,g.canvas.width,h)};
 gradient(sky,0,166,p[0],p[1],p[2],p[3]);rect(sky,p[3],0,166,550,94);
 if(night)for(let i=0;i<310;i++)rect(sky,p[4]+(i%8?'7c':'ed'),rand()*550,rand()*108,1,i%33?1:2);
 const light=[289,127,304,83,282,182][k]+80,ly=[78,50,52,87,67,74][k],r=[38,16,27,37,20,29][k];
 let glow=sky.createRadialGradient(light,ly,r*.33,light,ly,r*2.64);glow.addColorStop(0,p[4]+'a6');glow.addColorStop(1,p[4]+'00');
 rect(sky,glow,0,0,540,180);
 for(let i=-r;i<=r;i++){const dx=Math.round(Math.sqrt(r*r-i*i));rect(sky,p[4],light-dx,ly+i,dx*2,1)}
 if(night)for(let i=0;i<12;i++){const t=TAU*rand();oval(sky,'#b6e1ff60',[light+r*.6*cos(t),ly+r*.56*sin(t)],1+rand()*5,2+rand()*4)}
 for(let i=0;i<58;i++){
  const x=rand()*575,y=7+rand()*116,size=rand()*95+9,h=rand()*12+3;
  const shade=(night?p[1]:salt||water?p[4]:p[0])+(night?'89':salt?'aa':'48');
  for(let j=0;j<6;j++){
   let m=rand(),a=h*m*.87;
   rect(sky,shade,x-size*m,y-a,size*(.33+.95*m),a);
  }
  rect(sky,p[3]+'98',x-size*.65,y,size,1);rect(sky,p[4]+'6c',x-size*.8,y+2,size*.37,1);
 }
 function tree(g,x,y,h,shade,light){
  const trunk=(x,y,x1,y1,t)=>fill(g,shade,[[x-t,y],[x1-t*.4,y1],[x1+t*.4,y1],[x+t,y]]);
  let m=x+h*(rand()-.5)*.32;
  trunk(x,y,m,y-h*.56,h*.046);
  for(let j=-2;j<=2;j++){
   let end=x+j*h*.295,cap=y-h*(.99-rand()*.19-Math.abs(j)*.075),fork=m+j*h*.18;
   trunk(m,y-h*.53,fork,cap+h*.11,h*.032);
   trunk(fork,cap+h*.13,end,cap,h*.021);
   trunk(fork,cap+h*.13,end-h*.13,cap+.5,h*.013);
   let l=h*(.21+rand()*.21);
   for(let i=0;i<21;i++){
    let a=rand()*2-1,v=cap+(a*a*.1-.06*rand())*h;
    rect(g,shade,end+a*l-l*.17,v,l*(.39+rand()*.38),h*(.03+.082*rand()));
    if(i%4===0)rect(g,light,end+a*l-l*.18,v,l*.53,1.2);
   }
  }
 }
 for(let pass=0;pass<2;pass++){
  const g=pass?mid:hills,c=p[pass+5],h0=pass?131:113,ampl=salt?7:pass?12:24;
  let y=h0,v=0;
  for(let i=0;i<W;i++){
   v=v*.83+(rand()-.5)*1.13;y+=v+(h0+ampl*(.53*sin(i*.031)+.51*cos(i*.067+k)-.3)-y)*.14;
   rect(g,c,i,y,1,182-y);
  }
  if(!pass&& (night||canyon||k===0))for(let j=0;j<17;j++){
   let x=j*58+rand()*54,h=rand()*(canyon?78:37)+26,w=rand()*64+19;
   fill(g,p[5],[[x-w,135],[x-w*.48,131-h*.53],[x-w*.4,129-h],[x+w*.23,129-h],[x+w*.33,131-h*.55],[x+w,135]]);
   fill(g,p[1]+'ab',[[x-w*.4,129-h],[x-w*.19,129-h],[x-w*.36,120-h*.2],[x-w*.51,130-h*.41]]);
   for(let l=0;l<8;l++)rect(g,p[6]+'46',x+(rand()-.63)*w*.58,131-h,rand()*4,rand()*h*.8);
  }
 }
 for(let i=0;i<950;i++)rect(mid,p[7],rand()*W,140-rand()**2*8,rand()*22,15);
 for(let i=0;i<23;i++)tree(mid,rand()*W,142,rand()**2*(salt?15:30)+4,p[7],p[6]);
 if(!salt&&!canyon)for(let i=0;i<4;i++)tree(mid,112+i*287+rand()*48,147,54+rand()*34,p[8],p[7]);
 if(canyon||night)for(let i=0;i<10;i++){
  let x=i*114,y=129-41*rand();
  fill(mid,p[7],[[x-35,153],[x-16,y+14],[x-4,y],[x+9,y+2],[x+28,153]]);
  fill(mid,p[8],[[x-4,y],[x+9,y+2],[x+28,153],[x-13,153]]);
 }
 gradient(ground,144,92,p[9],water?p[10]:p[9],p[10],p[8]);
 for(let i=0;i<1500;i++){
  let x=rand()*W,y=144+rand()*93;
  rect(ground,(rand()>.5?p[3]:p[10])+(water?'56':'59'),x,y,(water||salt?38:13)*rand()**2+1,1+rand()*(y-143)*.013);
 }
 if(!water)for(let i=0;i<320;i++){
  let x=rand()*W,y=149+rand()*79,s=rand()**4*(y>185?11:3)+.6;rect(ground,p[10]+'a9',x-s*2,y,s*4,s*.5);rect(ground,p[3]+'92',x-s,y-1,s,1);
 }
 for(let i=0;i<500;i++){
  let x=rand()*W,y=143+rand()*3,t=rand()*(water||k===5?20:salt?1:7);
  for(let j=0;j<6;j++){
   let a=(rand()-.41)*t*1.3;fill(ground,j%3?p[8]:p[7],[[x-1,y],[x+a,y-t*rand()],[x+1,y]])
  }
 }
 for(let i=0;i<200;i++){
  let x=rand()*W,y=212+rand()*26;
  let h=(water||k===5?38:salt?8:21)*(.26+rand()*.8);
  for(let j=0;j<10;j++){
   let dx=(rand()-.4)*h;fill(fore,j%4?p[11]:p[8],[[x-4,y+7],[x+dx*.56,y-h*.47],[x+dx,y-h*rand()],[x+3,y+8]])
  }
  if(water&&i%3===0){line(fore,p[11],1,[[x,y],[x+5,y-h-6]]);oval(fore,p[8],[x+5,y-h-7],1.5,5,.15)}
 }
 return {p,sky,hills,mid,ground,fore};
}
function band(g,b,dx,dy){
 const x=Math.floor((dx%W+W)%W);
 for(let i=-1;i<2;i++)g.drawImage(b.canvas,W*i-x,Math.floor(dy))
}
export function terrain(g,k,f,m,z,b){
 if(!stored.has(k))stored.set(k,create(k));
 const {p,sky,hills,mid,ground,fore}=stored.get(k),d=m-190,Y=b-166;
 g.drawImage(sky.canvas,-80-Math.floor(d*.026),Math.min(0,Math.round(Y*.24)-4));
 band(g,hills,d*.08+220,Y*.43);band(g,mid,d*.23+39,Y*.61);
 band(g,ground,d*.64+120,Y*.81);
 if(k===4)for(let i=0;i<61;i++){
  let x=(1337+i*97+f*(.056+.025*(i%7))-m*.31)%400,y=149+Y*.81+(i*27)%65;
  rect(g,p[4]+'91',x,y,2+8*(1+sin(.131*f+i)),1)
 }
 for(let i=0;i<6;i++){
  let x=298+i*6+f*.08-d*.075,y=24+cos(i*1.71)*5+7*sin(i*2)+k*2;
  if(k===2||k===3)continue;
  line(g,p[7],.79,[[x-2,y-sin(.17*f+i)],[x,y+1],[x+2,y-sin(.17*f+i)]])
 }
 return ()=>band(g,fore,1.29*d+80,Math.max(0,Y*.8));
}
export function bluff(g){
 fill(g,'#151832',[[248,10],[258,-12],[272,-19],[268,-38],[277,-45],[388,-45],[421,-21],[501,-18],[501,10]]);
 fill(g,'#313363',[[270,-37],[277,-45],[387,-45],[407,-32],[383,-25],[324,-29],[308,-21],[280,-24]]);
 fill(g,'#464a83',[[270,-37],[277,-45],[389,-45],[392,-42],[354,-40],[300,-41]]);
 for(let i=0;i<9;i++){
  let x=282+i*15;
  fill(g,i%2?'#232647':'#383866',[[x,-37+i%3],[x+8,-40],[x+3,-21],[x-11,-5]])
 }
 line(g,'#909cde',1,[[270,-38],[277,-45],[389,-45]]);
}