import {width} from './average-crowd.js?v=20261219_224021_gemini';
const $=id=>document.getElementById(id);
const {abs,atan2,round,PI}=Math;
const hinge=([a,b,c])=>{
 const direction=(u,v)=>atan2(v[1]-u[1],v[0]-u[0]);
 const angle=(direction(b,c)-direction(a,b))*180/PI;
 return round(abs((angle+540)%360-180))+'°'
};
function mini(view,o){
 const {actors,camera}=view,c=$('map').getContext('2d');
 const x=w=>720+720*w/width;
 c.save();c.clearRect(0,0,1440,66);
 if(o.flip){c.translate(1440,0);c.scale(-1,1)}
 c.fillStyle='#57736c';c.fillRect(0,53,1440,2);
 for(const v of actors){
   const head=v.g.head,h=-head[1]*.29,px=x(v.x+head[0]*v.side);
   c.fillStyle=v.g.support.some(Boolean)?'#90cfc0':'#eee5bc';
   c.fillRect(px-2,53-h,5,h);c.fillStyle='#eea75a';c.fillRect(px-3,49-h,7,8)
 }
 c.fillStyle='#fcde91';c.fillRect(x(view.ape?.x||0)-6,8,12,45);
 const half=720/camera.zoom,u=x(camera.center-half),w=x(camera.center+half)-u;
 c.fillStyle='#6fddad2c';c.fillRect(u,1,w,64);
 c.strokeStyle='#a2fbd7';c.lineWidth=3;c.strokeRect(u+1.5,2,w-3,62);c.restore()
}
function details(g,label){
 $('watch').textContent=label;
 const box=$('angles');
 if(!box.childElementCount){
   for(const i of [0,1]){const b=document.createElement('span');b.className='pair'+i;box.append(b)}
 }
 g.legs.forEach((l,j)=>{
   const contact=!g.support[j]?'들림':!g.heels?'접지':g.toe[j]>1?'앞꿈치':g.toe[j]<-1?'뒤꿈치':'발바닥';
   box.children[j].textContent='팔꿈치 '+hinge(g.arms[j])+'　무릎 '+hinge(l)+'　'+contact
 });
 if(!$('coords').parentElement.open)return;
 const rows=[['머리',g.head],['가슴',g.chest],['골반',g.hip]];
 for(let j=0;j<2;j++){
   const [r,k,a]=g.legs[j],[s,e,w]=g.arms[j];
   for(const [name,p] of [['어깨',s],['팔꿈치',e],['손목',w],['고관절',r],['무릎',k],['발목',a],['발끝',g.feet[j]],['뒤꿈치',g.heels?.[j]]]){
     if(p)rows.push([name,p,j])
   }
 }
 const grid=$('coords');
 if(grid.childElementCount!==rows.length){
   grid.replaceChildren();
   for(const [name,p,j] of rows){
     const r=document.createElement('p');
     if(j!=null)r.className='pair'+j;
     r.append(name,document.createElement('code'));grid.append(r)
   }
 }
 rows.forEach(([,p],i)=>grid.children[i].lastElementChild.textContent=p[0].toFixed(1)+', '+p[1].toFixed(1))
}
export function inspect(view,o){
 if(view.actors?.length===100)mini(view,o);
 if(!o.bones)return;
 if(view.focus&&view.actors.length===1)details(view.focus.g,'김평균 · 연동');
 else if(view.actors){
   const d=v=>abs(v.x-view.camera.center);
   const v=view.actors.reduce((a,b)=>d(a)<d(b)?a:b);
   details(v.g,'중앙에 가까운 인물 · '+(v.i+1)+'번')
 }else if(view.p)details(view.p,'김평균 · 상대역');
 else if(Array.isArray(view))details(view[0],'비교 · 01');
 else details(view,'김평균 · 관절')
}
