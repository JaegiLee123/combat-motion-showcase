// The character card is already drawn at 240x342. Attach its profile in
// local portrait coordinates. All expressions use the same ear and chin pivot.
export const faces={guard:'기본',read:'거리 재기',lock:'집중',hurt:'충격',out:'눈 감기',snarl:'기합',
  low:'아래 보기',blink:'눈 깜박임',wide:'놀람',teeth:'악물기',puff:'짧은 날숨',wind:'거친 호흡',
  recoil:'찡그림',half:'흐린 시선',grin:'옅은 미소',resolve:'재집중'};
// Native 96 x 104 face space. Preserve both brows, the nasal bridge and
// socket shadows from the card. The distant eye is narrower and darker.
// Each pose replaces both apertures on the same scan lines, including
// under the lower lids, so no iris from the card survives a blink.
const palette=[
 {D:'#35212a',i:'#492729',p:'#211a23',g:'#af8d71',W:'#f1cca4',w:'#cd9e7d',
  a:'#e4925a',b:'#c77548',r:'#a65c3a',s:'#763d2d',l:'#553233',h:'#f2a368',H:'#ffbf80'},
 {D:'#33202a',i:'#44262a',p:'#1e1822',g:'#a7886b',W:'#eac49c',w:'#cfa385',
  a:'#c3774c',b:'#ac603d',r:'#8e4f36',s:'#69382e',l:'#482a2a',h:'#d18051',H:'#df925d'}
];
// Left-to-right screen coordinates. The catchlights travel with the irises.
const eyes={
 guard:[['rslDDDDllss','slwWWigpwsr','aaHWwipirba','ahhaabbbaaa'],
        ['slllDDD','lwWigpl','swWipis','rbbrrrs']],
 read: [['rslDDDDDlls','slwWwigpwlr','aahWwipiwba','ahhaabbbaaa'],
        ['slllDDD','lwWigpl','rwWipis','rbbrrrs']],
 focus:[['rrslllDDDll','rsllligpils','aahWwipirba','ahhaabbbaaa'],
        ['ssllllD','llligpl','rwWipis','rbbrrrs']],
 low:  [['rrssrrsslll','brslDDDDDls','ahhwWigpwra','ahhaaiirbaa'],
        ['srrssll','sllDDDD','rwWigps','rbbriir']],
 wide: [['rsDDDDDDlls','swWWwigpwls','awWWWipiWrb','ahhwriirbaa'],
        ['sllDDDD','lwWigpl','swWipiw','rbbsssr']],
 half: [['rrrssssllll','rbrssllllss','aarwwipilrb','ahhaaarrbaa'],
        ['srrssll','rssllll','brwipis','rrbrrrs']],
 shut: [['rrrssssllls','braaabbbrrs','arlDlllllsr','ahhrrssrbaa'],
        ['ssrrssl','rbbaarr','slDllll','rbrrssr']],
 tight:[['rrrssllllll','srrrbbbrsll','brsllDDllrb','aasrbbrraaa'],
        ['srrssll','srrrbrs','rlDDlls','bsrsrra']],
 smile:[['rrsssslllls','rsllligplls','ahhWwipirba','ahhaabbbaaa'],
        ['ssrrsll','slDlppl','rwbiirs','rbbrrrs']]
};
function lids(c,cell,key){
 const style=({lock:'focus',snarl:'focus',teeth:'focus',resolve:'focus',
  out:'shut',blink:'shut',hurt:'tight',recoil:'tight',wind:'half',puff:'guard',grin:'smile'})[key]||key;
 const maps=eyes[style]||eyes.guard;
 c.save();c.resetTransform();
 // Lift the existing eyebrows together at surprise. No duplicate arcs.
 if(key==='out'){c.drawImage(cell,44,39,29,7,44,38,29,7);c.fillStyle='#eeb383';c.fillRect(44,51,1,2)}
 if(style==='wide')c.drawImage(cell,44,39,29,7,44,38,29,7);
 maps.forEach((rows,i)=>{
   const x0=i?65:48;
   rows.forEach((row,y)=>{
     for(let x=0;x<row.length;x++){
       c.fillStyle=palette[i][row[x]];c.fillRect(x0+x,46+y,1,1);
     }
   });
 });
 if(style==='focus'||style==='tight'){
   c.fillStyle='#44232a';c.fillRect(57,45,3,1);c.fillRect(66,45,2,1);
   c.fillStyle='#a65a38';c.fillRect(60,43,1,2);c.fillRect(64,43,1,2);
 }
 if(key==='resolve'){c.fillStyle='#d5a77f';c.fillRect(54,47,1,1);c.fillRect(69,47,1,1)}
 if(style==='shut'||style==='tight'){
   c.fillStyle='#ffbc80';c.fillRect(50,50,3,1);
   c.fillStyle='#ad613f';c.fillRect(67,50,3,1);
 }
 c.restore();
}
const cache=new WeakMap();
export function julienTiles(src){
 if(cache.has(src))return cache.get(src);
 const tiles=new Map();
 function tile(v){
   const key=typeof v==='number'?Object.keys(faces)[v]:v;
   if(tiles.has(key))return tiles.get(key);
   const cell=Object.assign(document.createElement('canvas'),{width:96,height:104});
   const c=cell.getContext('2d');c.imageSmoothingEnabled=false;
   c.save();c.translate(46,11);c.scale(.573,.573);c.translate(-104,-3);
   c.beginPath();
   for(const p of [[52,0],[156,0],[156,79],[150,87],[147,99],[144,114],[140,122],[136,128],[131,130],[119,130],[108,124],[96,119],[89,114],[83,109],[81,105],[81,93],[73,90],[63,89],[52,80]])c.lineTo(...p);
   c.closePath();c.clip();c.drawImage(src,0,0);
   const ink='#321c23',brown='#643023',lid='#a96039',white='#fff0d3';
   function line(color,w,...pts){
     c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round';c.beginPath();
     for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
     c.stroke();
   }
   const has=(...a)=>a.includes(key);
   lids(c,cell,key);
   if(has('grin','hurt','wind','snarl','puff','teeth','recoil','half','resolve')){
     c.translate(7,1);line('#cb7747',6,110,103,127,102,135,103);
     const dy=key==='grin'?-7:0;
     if(has('puff','wind','half')){
       line(brown,6,119,103,130,103);line(ink,key==='wind'?7:4,120,104,129,104);
       line('#f2a36b',2,121,109,129,109);
     }else{
       const open=has('snarl','hurt'),grit=has('teeth','recoil');
       line(brown,3,108,104+dy,116,101,130,100,135,102);
       if(key==='grin'){
         line(ink,2.7,108,98,116,103,126,103,133,101);
         line('#e8a56e',1.6,111,104,122,106,129,105);
       }else line(ink,open?8:grit?5:2,110,104+dy,122,102,134,103);
       if(open||grit)line(white,open?3:2,113,open?101:103,126,open?100:102,132,open?101:103);
       if(open){line('#a84b3e',2,116,106,128,106);line(lid,2,111,108,123,110,131,109)}
     }
   }
   if(has('wind','hurt','half')){line('#ffe8c2',1.7,86,59,84,67);line('#fff8eb',2,84,66,84,69)}
   c.restore();tiles.set(key,cell);return cell;
 }
 cache.set(src,tile);return tile;
}
