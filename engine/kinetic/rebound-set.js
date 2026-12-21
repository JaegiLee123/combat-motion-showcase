/* Gate 07 / dry dock, morning */
const SetArt=(()=>{
const {line,dot}=Actor;
const seed=i=>{let t=(Math.imul(i|0,1664525)+1013904223)>>>0;return ()=>((t=Math.imul(t,1664525)+1013904223>>>0)/4294967296)};
function path(g,c,...ps){g.fillStyle=c;g.beginPath();g.moveTo(...ps[0]);for(let i=1;i<ps.length;i++)g.lineTo(...ps[i]);g.closePath();g.fill()}
function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function fade(g,a,b,...cs){let grad=g.createLinearGradient(...a,...b);cs.forEach((c,i)=>grad.addColorStop(i/(cs.length-1),c));return grad}
function writing(g,str,x,y,h,col,ratio=1,align='left'){
 g.save();g.translate(x,y);g.scale(ratio,-1);g.fillStyle=col;g.font='900 '+h+'px Arial';g.textAlign=align;g.fillText(str,0,0);g.restore()
}
function firm(g,u,v,width,c){line(g,u,v,width,c,0,'butt')}
function skyline(g,cx,cy,t){
 g.save();g.translate(cx*.59,cy*.28);
 box(g,-800,-400,2600,1300,fade(g,[0,-29],[0,390],'#ccd1ce','#eeeee8','#f2f2ec','#d1d9d6'));
 const wash='#a9b3ae6b';
 for(let x=-450;x<=1400;x+=296){
  box(g,x,4,1,147,'#c8ceca');box(g,x+1,4,.65,147,'#ffffffbf');
  box(g,x+12,18,272,.55,'#bec7c3');
  for(let z of [0,1])for(let j=0;j<4;j++)dot(g,[x+6+z*284,27+j*37],.65,wash);
  for(let h of [150,152,167,170,223,227,262,272,370,372])box(g,x,h,296,.75,'#acb6b3');
  box(g,x,153,296,13,fade(g,[0,152],[0,165],'#d6dcd8','#e6eae5'));
  box(g,x,170,296,50,fade(g,[0,168],[0,220],'#a6b7b3','#dce4e3','#f7faf7'));
  for(let j=0;j<4;j++){
   box(g,x+j*74,170,3,53,'#98a8a7');box(g,x+j*74+3,170,1.25,53,'#fefff7');
   path(g,'#ffffff5c',[x+j*74+10,170],[x+j*74+32,170],[x+j*74+59,220],[x+j*74+44,220])
  }
  box(g,x,221,296,6,'#919d9d');box(g,x,227,296,3,'#fefef0');box(g,x,231,296,7,'#abb6b7');
  line(g,[x+65,236],[x+132,270],2.8,'#a2adaa');
  line(g,[x+132,270],[x+227,236],2.8,'#a2adaa');
  for(let h of [254,258,262])box(g,x,h,296,1,'#98a4a5');
  box(g,x,274,296,66,fade(g,[0,274],[0,342],'#bac8c6','#dee5e0'));
  box(g,x+5,274,5,66,'#94a19e');
  for(let i=0;i<7;i++)box(g,x+45*i,274,.95,66,'#99a9a4')
 }
 for(let x of [-160,34,515,923]){
   g.save();g.translate(x,82);
   for(let r of [72,65,61,17,13,4]){
    g.strokeStyle=r>60?'#bdc6c3':'#c8ceca';g.lineWidth=r===65?1.5:.64;g.beginPath();g.arc(0,0,r,0,7);g.stroke()
   }
   for(let i=0;i<8;i++){
    g.rotate(Math.PI/4);g.beginPath();g.moveTo(1,17);g.quadraticCurveTo(7,43,-4,60);g.lineTo(18,57);g.quadraticCurveTo(32,42,9,15);g.closePath();g.fillStyle='#bfcbc839';g.fill();g.stroke()
   }
   g.restore()
 }
 box(g,-800,-50,2600,58,'#c1cac7');box(g,-800,7,2600,2,'#f3f3e7');
 for(let j=0;j<=4;j++)box(g,-800,-19+j*5,2600,.95,'#dbe1dc');
 g.restore()
}
function concrete(g,x,y,t){
 const deep='#425155',c='#858f8c',pale='#fffef3';
 box(g,-650,-460,3000,454,fade(g,[0,-110],[0,-6.6],'#97a5a4','#c4ccc7','#e2e4da'));
 for(let yy of [-13,-34,-74,-145,-274]){box(g,-600,yy,2900,.68,c);box(g,-600,yy+.73,2900,.51,pale)}
 for(let xx=-420;xx<2190;xx+=102){
  firm(g,[xx,-6],[xx+(xx-x)*.71,-294],.69,c);
  for(let u of [7,95]){
   let a=xx+u;box(g,a,-19,3.2,2,'#919c99');box(g,a,-18,3.2,.55,pale);
   box(g,a+(a-x)*.11,-60,5,3.1,'#8e9996')
  }
 }
 for(let i=0;i<11;i++){
  let xx=i*204+38;
  path(g,'#d9b459',[xx,-27],[xx+42,-27],[xx+46,-22],[xx+4,-22]);
  for(let j=0;j<6;j++)path(g,'#485650',[xx+7*j,-27],[xx+7*j+3,-27],[xx+7*j+7,-22],[xx+7*j+4,-22]);
  writing(g,String(i+1).padStart(2,'0'),xx+110,-30,10,c,1.45)
 }
 box(g,-660,-7.2,3300,1.15,deep);box(g,-660,-5.9,3300,.68,pale);
 box(g,-620,-6,620,800,fade(g,[-136,0],[0,0],'#96a4a5','#cdd3d0','#e6e8df'));
 box(g,-10,-6,10,764,'#abaeaa');box(g,-6,-6,5.6,760,'#f9f8ec');box(g,-1,-6,1,760,deep);
 box(g,-78,-6,1,765,c);box(g,-76,-6,1,765,pale);
 box(g,-94,-6,7,765,deep);
 for(let h=-6;h<=666;h+=176){
  box(g,-117,h,112,.82,deep);box(g,-117,h+.8,111,.81,pale);
  for(let X of [-17,-70])for(let Y of [h+8,h+168]){
   dot(g,[X,Y],2,c);dot(g,[X,Y],1.1,pale);dot(g,[X,Y-.3],.9,deep)
  }
  box(g,-62,h+115,41,1,c);writing(g,'07',-64,h+120,31,'#86938f',1.23);
  writing(g,'FLOODGATE',-62,h+107,5,deep,1.15);
  box(g,-72,h+19,4,34,'#dfad46')
 }
 box(g,-750,382,3400,41,'#9facaa');box(g,-750,383,3400,6,deep)
}
function damage(g,t,f,x,y,dir,size){
 if(t<f)return;
 g.save();g.translate(x,y);g.rotate(dir);g.scale(size,size);
 const random=seed(450+f);
 for(let i=0;i<8;i++){
  const a=(i+.35)*Math.PI/8;
  let u=[0,0],L=(i%2?9:17)+random()*14;
  for(let j=1;j<=5;j++){
   let v=[Math.cos(a)*L*j/5+(random()-.5)*6,Math.sin(a)*L*j/5+random()*3];
   line(g,u,v,(6-j)*.23,'#495150');line(g,[u[0]+.5,u[1]+.7],[v[0]+.45,v[1]+.78],.37,'#fffdee');
   if(j===3)line(g,v,[v[0]+8*(.5-random()),v[1]+7*random()],.5,'#626961');
   u=v
  }
 }
 g.restore()
}
function cracks(g,t){
 damage(g,t,82,-.6,111,Math.PI/2,.79);damage(g,t,114,-.68,121,Math.PI/2,1.57);damage(g,t,255,1335,-7,Math.PI,1.8)
}
return {skyline,concrete,cracks,fade,path,box,firm,seed,writing}
})();
