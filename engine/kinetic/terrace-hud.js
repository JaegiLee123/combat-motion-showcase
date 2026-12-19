// Pixel HUD. Draw once in screen coordinates after restoring the lens.
// A seek reads the same time series as uninterrupted playback.
import {stats} from './terrace-effort.js?v=20261219_224021_gemini';
// Use the same approved bag face sheet as the character on the field.
const heads=new Image();
heads.src=new URL('../art/kr-avg-male-heads.png',import.meta.url).href;
export const countReady=heads.decode();
const alphabet={
 '0':'0e11131519110e','1':'040c040404040e','2':'1e01010e10101f','3':'1e01010e01011e',
 '4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808',
 '8':'0e11110e11110e','9':'0e11110f01010e','/':'01010204081010',
 H:'1111111f111111',P:'1e11111e101010',S:'0f10100e01011e',T:'1f040404040404',
 '%':'19190204081313',I:'0e04040404040e',M:'111b1515111111'
};
const beast=['......KKKKK......','....KKDDDDDKK....','...KDGLLLLLGDK...','..KDGGAAGAGGGDK..',
 '.KDGAAADDAAAAGDK.','.KDAAKKKKKKKAADK.','KKDAKWWKKKWWKADKK','KAKAKKKDDDKKKKDKK',
 'KDKAALGAGAGLAAKDK','.KKALLKKLKKLLAKK.','..KAGGGGGGGGGAK..','..KLGKKKKKKKGLK..',
 '..KAGKWWWWWKGAK..','...KAGGGGGGGAK...','....KKDDDDDKK....','......KKKKK......'];
const tones={K:'#10121e',O:'#f69a34',A:'#85503d',Y:'#ffd55c',W:'#fff4ce',D:'#383849',G:'#726879',L:'#b6afba'};
const white='#fff6d7',gold='#ffca52',ink='#081621',grey='#8ca7b1';
function block(c,x,y,w,h,color,cut=2){
 c.fillStyle=color;c.fillRect(x+cut,y,w-cut*2,h);c.fillRect(x,y+cut,w,h-cut*2);
 if(cut>=3)c.fillRect(x+1,y+1,w-2,h-2)
}
function sprite(c,tile,x,y,s,ape=false){
 for(let j=0;j<tile.length;j++)for(let i=0;i<tile[j].length;i++){
   const k=tile[j][i];if(k==='.'){continue}
   c.fillStyle=ape&&k==='A'?'#524956':tones[k];
   c.fillRect(x+i*s,y+j*s,s,s)
 }
}
function glyphs(c,str,x,y,s,ink){
 c.fillStyle=ink;
 for(const ch of String(str)){
   const v=alphabet[ch];
   for(let j=0;j<7;j++){
     const row=parseInt(v.substr(j*2,2),16);
     for(let i=0;i<5;i++)if(row&(16>>i))c.fillRect(x+s*i,y+s*j,s,s)
   }
   x+=s*6
 }
}
function panel(c,x,y,w,h,color){
 block(c,x+1,y+2,w,h,'#0308106b',4);
 block(c,x,y,w,h,'#0a1520',4);
 block(c,x+1,y+1,w-2,h-2,'#647683',3);
 block(c,x+2,y+2,w-4,h-4,'#102130',3);
 c.fillStyle='#1b2d3b';c.fillRect(x+3,y+3,w-6,10);
 c.fillStyle=color;c.fillRect(x+5,y,w*.27|0,1);c.fillRect(x+3,y+1,6,1);
 c.fillStyle='#07121c';c.fillRect(x+4,y+h-3,w-8,1)
}
function meter(c,x,y,name,value,trail,palette,limit=100){
 const [hi,main,lo]=palette;
 glyphs(c,name,x,y+1,1,hi);
 const start=x+14,bg='#344753';
 const width=60,cap=Math.round(width*limit/100);
 block(c,start,y,width+2,9,ink,1);
 const n=Math.round(width*value/100),m=Math.min(cap,Math.round(width*trail/100));
 c.fillStyle=bg;c.fillRect(start+1,y+1,cap,7);
 if(limit<100){
   c.fillStyle='#211f2c';c.fillRect(start+1+cap,y+1,width-cap,7);
   c.fillStyle='#795358';
   for(let k=cap;k<width;k++)for(let row=0;row<7;row++){
     if((k+row)%5<2)c.fillRect(start+1+k,y+1+row,1,1)
   }
   c.fillStyle='#ffc479';c.fillRect(start+1+cap,y-1,1,11)
 }
 c.fillStyle=white;c.fillRect(start+1,y+1,m,7);
 c.fillStyle=lo;c.fillRect(start+1,y+1,n,7);
 c.fillStyle=main;c.fillRect(start+1,y+1,n,5);
 c.fillStyle=hi;c.fillRect(start+1,y+1,n,1);
 c.fillStyle='#08141d9c';
 for(let j=6;j<width;j+=6)c.fillRect(start+j,y+1,1,7);
 const label=Math.round(value).toString(),maxLabel='/'+Math.round(limit);
 glyphs(c,label,x+117-6*(label.length+maxLabel.length),y+1,1,white);
 glyphs(c,maxLabel,x+117-6*maxLabel.length,y+1,1,limit<100?'#ffd09c':'#a1b7c8')
}
// Rebuild the beat from the count history, including on a paused seek.
// Only the departing glyph breaks into flecks. Its replacement is legible
// on the very frame the actor loses the ability to fight.
const lastChange=stats.map((t,i)=>i?t.active-stats[i-1].active:0);
let latest=-100;
const onset=lastChange.map((delta,i)=>delta?latest=i:latest);
export function countState(f){
 const hit=onset[f],age=f-hit,v=stats[f].active;
 const lost=lastChange[hit]<0,hot=age<17;
 return {v,hit,age,lost,hot,face:!v?4:!hot?0:lost?(age<6?4:age<12?3:5):age<9?6:0}
}
function count(c,f){
 const {v,hit,age,lost,hot,face}=countState(f);
 const spring=hot?Math.sin(Math.PI*Math.min(1,age/11)):0;
 const flash=hot?Math.max(0,1-age/12):0;
 const color=lost?'#ff603b':'#63f9d2';
 const value=String(v),tint=age<3?'#fffbd6':age<10?color:gold;
 const bump=hot&&age<5?[-1,1,1,0,-1][age]:0;
 c.save();c.translate(0,bump);
 block(c,1,2,88,34,'#050b13a3',4);
 block(c,0,0,88,34,'#05070b',4);
 block(c,1,1,86,32,flash>0?color:'#49515a',3);
 block(c,2,2,84,30,'#08090c',2);
 if(flash){
    c.save();c.globalAlpha=.36*flash;
    block(c,2,2,84,30,lost?'#ed3e16':'#29c99e');c.restore()
 }
 c.fillStyle=hot?color:'#ffb338';c.fillRect(5,0,16,1);c.fillRect(77,33,6,1);
 // Neutral, pinched, cross-eyed and revived cels are all native tiles.
 const tile=face*96;
 c.save();c.translate(17,17+Math.round(2*spring));
 c.rotate(lost?-.13*spring:.11*spring);
 c.drawImage(heads,tile+20,22,56,66,-14,-16,28,33);
 c.restore();
 const size=(value.length>2?2.75:3.5)+(hot&&age<4?.25:0);
 const W=(6*value.length-1)*size;
 const cx=57,cy=17;
 c.save();c.translate(cx,cy);
 c.scale(1-.07*spring,1+.095*spring);
 const x=-W/2,y=-size*3.5-1;
 glyphs(c,value,x,y+1.75,size,lost&&hot?'#8c1d17':'#894419');
 glyphs(c,value,x,y,size,tint);
 c.save();c.beginPath();c.rect(-24,y,48,2);c.clip();
 glyphs(c,value,x,y,size,white);c.restore();
 c.restore();
 if(hot&&lost){
   const prior=String(stats[hit-1].active);
   const digit=alphabet[prior.at(-1)],u=age/17;
   c.save();c.globalAlpha=1-u;
   // A short red lift followed by disintegrating pixels above the rim.
   if(age<7){
      c.beginPath();c.rect(34,-7,49,7);c.clip();
      glyphs(c,prior,57-(6*prior.length-1)*1.5,1-age*2.65,3,'#fe6142');
   }
   c.restore();
   for(let j=0;j<7;j++){
     const row=parseInt(digit.slice(j*2,j*2+2),16);
     for(let i=0;i<5;i++)if(row&(16>>i)){
       const k=(j*5+i+hit)%11;
       if(age<2||k%3===0||age>10+k)continue;
       const px=(prior.length<2?49:60)+i*4+(k-4)*u*6,py=-1+j*.28-(21+k*1.85)*u+24*u*u;
       c.fillStyle=k%2?'#ff673c':'#ffdf7c';
       c.fillRect(Math.round(px),Math.round(py),age<9?2:1,age<6?3:1)
     }
   }
 }
 c.restore()
}
export function hud(c,f){
 const t=stats[f],prev=stats[Math.max(0,f-18)];
 c.save();c.setTransform(c.canvas.width/480,0,0,c.canvas.height/270,0,0);
 c.imageSmoothingEnabled=false;
 c.translate(7,231);
 count(c,f);
 c.translate(310,0);
 if(t.weak){
   panel(c,2,-23,151,21,'#ff7049');
   const glow= Math.floor(f/9)%2?'#ffd47d':'#ff9f64';
   c.fillStyle=glow;c.fillRect(8,-18,3,7);c.fillRect(8,-10,3,2);
   c.save();c.scale(1/3,1/3);c.font='900 26px "Malgun Gothic", sans-serif';
   c.fillStyle='#ffe1ad';c.fillText('탈진',36,-29);
   c.fillStyle=f-t.shock<8?'#fff4b8':'#ff906e';c.fillText('피해 ×'+t.multiplier,104,-29);
   c.fillStyle='#7ef4cc';c.fillText('회복 ↑',238,-29);
   c.font='900 25px monospace';c.fillText((t.restLeft/60).toFixed(1)+'s',366,-29);c.restore()
 }
 panel(c,0,0,156,33,f-t.shock<8?'#fff2dd':'#80e7da');
 block(c,122,3,31,27,'#273140',2);
 sprite(c,beast,120,1,2,true);
 block(c,126,22,22,9,'#10121e',1);glyphs(c,'SIM',128,23,1,white);
 if(t.weak&&f-t.shock<13){
   const k=f-t.shock;
   c.save();c.globalAlpha=Math.min(1,(13-k)/6);
   const x=-27,y=-8-Math.round(k*.8);
   block(c,x,y,26,15,'#351322');c.fillStyle='#ff7049';c.fillRect(x+2,y,22,1);
   for(let i=-3;i<=3;i++){c.fillStyle='#ffc775';c.fillRect(x+7+i,y+7+i,2,2);c.fillRect(x+7+i,y+7-i,2,2)}
   glyphs(c,'3',x+13,y+1,1.8,'#fff4d9');c.restore()
 }
 meter(c,5,6,'HP',t.hp,prev.hp,['#ffc49f','#fa6961','#b83e59']);
 meter(c,5,18,'ST',t.st,prev.st,['#a4ffde','#37d7b7','#148993'],t.maxST);
 c.restore()
}

