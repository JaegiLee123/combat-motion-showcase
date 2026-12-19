// Work only within one of the six canonical 96x104 face cels.
// The iris apertures, lids and lips replace pixels; they are never a second face.
export const faces={guard:'평상',read:'탐색',lock:'집중',low:'시선 내리기',blink:'눈 깜박임',half:'풀린 눈',
  wide:'당황',teeth:'악물기',snarl:'기합',puff:'날숨',hurt:'피격',out:'눈 감기',recover:'거친 호흡',
  front:'정면 응시',shut:'정면 눈 감기',grin:'옅은 미소',roar:'포효'};
const ink='#28141a',deep='#51271a',mid='#884027',warm='#af5936',lit='#ec9362';
export function tysonTiles(sheet){
 const cache=new Map();
 return key=>{
  if(cache.has(key))return cache.get(key);
  const tile=Object.assign(document.createElement('canvas'),{width:96,height:104});
  const ctx=tile.getContext('2d');
  const index=({front:1,shut:1,hurt:3,out:4,roar:5})[key]||0;
  ctx.drawImage(sheet,index*96,0,96,104,0,0,96,104);
  const px=(color,x,y,w=1,h=1)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  const rows=(x,y,lines)=>{
   const pal={k:ink,d:deep,s:mid,t:warm,a:lit,h:'#ffca9b',w:'#fff4d3',b:'#cf7d55',r:'#a44838',p:'#e47e67'};
   lines.forEach((line,i)=>[...line].forEach((v,j)=>{if(pal[v])px(pal[v],x+j,y+i)}));
  };
  // All positions are local in the head plate, including the front turn.
  if(['blink','half','low','read','lock','wide','recover'].includes(key)){
    const open=key==='wide',shut=key==='blink',tired=key==='recover'||key==='half';
    px(mid,47,57,13,3);px(warm,47,60,12);px(mid,69,55,7,3);
    if(open){
      rows(46,55,['ttdkkdddddttst','sdkkkddkkkkddd','dksbwwwkkkwhkd','sdbbwhwkkdwsdd','ttbrbssddsdtta','btttaaasssabbb']);
      rows(68,54,['dkkkkkdd','dwkkwwdt','shkkhbta','tssdttaa']);
    }else if(shut||tired){
      rows(46,56,['ttsssssddkkkks','sttbbbbtssddds','sttbbbbbbbbsss',shut?'tttssdkkkkkkds':'ttssdkkkddkkds',shut?'sdkddssssststt':'dkkdssbhkdttta','ttbbbbttttttaa']);
      rows(68,55,['dstttsd','sttbbbtt',shut?'skkkkdd':'dkkdhkd','sstttba']);
      if(tired)rows(48,61,['sbbbbbs','tttssst']);
    }else{
      const iris=key==='read'?51:key==='low'?54:56;
      rows(46,56,['tsssssddkkkdd','ttssddkkkkkkd','sddkkdhwwwhbs','dkdsshwwwwhss','stbbtsdssstta']);
      px(ink,iris,58,3,2);px(deep,iris,60,3);px('#ffdfbe',iris,58);
      rows(69,55,['dkkkdd','skhwhb','sthwbs','ssssta']);px(ink,key==='read'?70:72,56,2,2);
      if(key==='low'){px(mid,49,58,9);px(ink,54,60,3);px(mid,70,56,4)}
      if(key==='lock'){px(ink,53,56,7);px(ink,56,57,5);px(ink,68,55,5);px(deep,61,55,2,3)}
    }
  }
  if(key==='shut'){
    for(const [x,len] of [[34,14],[55,13]]){
      px(mid,x,55,len,4);px(warm,x+1,56,len-3,2);px(ink,x+1,58,len-2);px(deep,x+4,59,len-7);
    }
  }
  if(key==='teeth'||key==='snarl'){
    rows(55,71,['.tttsbbbaaabbtaatsst.','.tsssdddddkkkkddsssd.','ssddkkkkkkkkkkkkkkddt',
      'dkkkshhhhhwwwwwwhdkkt','dkdhhwwwwwwwwwhhskkds','dkdssddhhhhhhhhhskdss',
      'sddksdhhhhhwwhhhskdst','tssddkkkkkkkkkkkdsstt','tttssrrrpppppprssttt.','..ttbbbbbbbbbbbbttt..']);
    if(key==='snarl'){
      px(ink,58,76,16,2);px(deep,58,75,3);px('#ea997b',62,77,8);
      rows(46,56,['ssdddkkkkkkkkd','stttssddkkkkkd','sddkkdhhkkkbsd','dkkdsbhhkkkddd','sssbbssssssttt']);
      px(deep,60,54,2,4);px(deep,64,55,1,3);
    }
  }
  if(key==='puff'||key==='recover'){
    rows(56,71,['.ttssbbbaaaattssss.','.ttttssddddddssssst','stttsdkkkkkkkkddsss','ttssdkkddssddkkddst',
      'tttsdkdkkkkkkdkddst','tsttsdkkkkkkkkddsss','ttttsdkkkkkkkkdssst','tttttsrrppprrrssttt','..bbtttbbbbbbbttaa.']);
    if(key==='recover'){px(ink,63,74,6,5);px('#cf725b',63,79,6);px('#ffc296',40,63,1,3);px('#ffddb3',40,65)}
  }
  if(key==='grin')rows(54,71,['..ttttbbbaaabaabbbstt.','tstttsbttttssstsdddsst','sdtsssdssssddkkkkdttst','tkkddddkkkkkkhhhdssttt','tsdkkkkhhhhhhhddsttbtt','ttsddssdddddsssttbbbt.','..tttsrrrrrrsstbbbbb..']);
  cache.set(key,tile);return tile;
 };
}
