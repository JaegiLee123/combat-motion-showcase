// Original side-view pixel props. All dimensions are in stylised character space.
export const ink='#101420',navy='#172338',shadow='#283448',slate='#4b6073',edge='#8294a3',silver='#c5d3d7'
const copper='#af5629',wood='#783828',amber='#e59146',tan='#d89550'
export function brush(c){
 const rect=(k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
 const path=(coords)=>{
  c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
 }
 const poly=(k,coords,w=0,b=ink)=>{
  path(coords);c.closePath()
  if(w){c.lineWidth=w;c.strokeStyle=b;c.stroke()}
  c.fillStyle=k;c.fill()
 }
 const line=(k,w,...v)=>{path(v);c.strokeStyle=k;c.lineWidth=w;c.stroke()}
 const ring=(k,x,y,a,b=a)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()}
 const box=(k,x,y,w,h,d=.59)=>{rect(ink,x-d,y-d,w+2*d,h+2*d);rect(k,x,y,w,h)}
 const screw=(x,y,r=.43)=>{ring(ink,x,y,r+.14);ring(edge,x,y,r);ring(shadow,x+.12,y+.1,r*.56)}
 return {rect,box,poly,ring,line,screw}
}
export function magazine(c,p,x,y,angle=0){
 c.save();c.translate(x,y);c.rotate(angle)
 const {box,rect,line,poly}=brush(c)
 if(p.i===0){
  c.rotate(.193);box(slate,-1.16,-5.41,2.3,8.75,.44)
  rect(silver,-.95,-5.25,.61,8.16);rect(navy,.32,-4.87,.49,7.67)
  box(shadow,-1.34,2.76,2.85,.75,.41)
  rect('#ffce78',-.95,-5.75,1.91,.85);rect('#fff3b5',-.82,-5.79,.88,.47)
 }else{
  poly('#242b33',[-2.54,-5,1.9,-5,2.1,-2,2.93,1.1,4.12,3.25,.74,5.26,-1.03,2.99,-2.17,-.62],1.05)
  for(let i=0;i<3;i++){let x=-1.58+i*1.12;line(i===0?edge:slate,.42,x,-4,x+.28,-1.4,x+.86,.86,x+2.74,4-i*.64)}
  line(ink,1.13,.63,5.1,4.35,3.16);line(slate,.39,.57,4.89,4.04,3.02)
 }
 c.restore()
}
export function weapon(c,p){
 const {i,g,K,rack}=p,shot=i===1,ak=i===2,scope=i===3
 const {box,rect,poly,line,ring,screw}=brush(c)
 c.save();c.translate(...p.grip);c.rotate(p.pitch*Math.PI/180)
 c.lineJoin='round';c.lineCap='round'
 const steel=(x,y,w,h,k=shadow)=>{
  box(k,x,y,w,h,.43);rect(edge,x,y,w,.39);rect(ink,x,y+h-.46,w,.44)
 }
 const barrel=(x,w,y=-4.52,h=1.32)=>{steel(x,y,w,h);rect(silver,x+.24,y,w*.65,.28)}
 const knurl=(x,y,n,dx,h)=>{for(let k=0;k<n;k++)line(ink,.41,x+k*dx,y,x-.24+k*dx,y+h)}
 const grip=(x,y)=>{
  poly('#232637',[x-1.8,y,x+1.41,y,x+.25,y+4.66,x-2.2,y+4.42],.86)
  line(slate,.5,x-1.34,y+.43,x-1.82,y+3.9)
  line(ink,.68,x+1,y+1.62,x+3.87,y+1.48,x+4,y-.63)
 }
 if(!i){
  grip(.38,-1.1)
  poly(shadow,[-2.4,-3.16,6.85,-3.13,6.66,-1.39,3.38,-1.55,.65,.37,-1.41,-.51],1.06)
  line(edge,.38,3.8,-1.83,6.33,-1.72)
  barrel(3.74,4.51,-4.55,1.16)
  c.save();c.translate(-1.84*K.slide,0)
  steel(-2.71,-5.36,10.49,2.36,'#2c394d')
  rect(ink,-2.31,-6,.9,.67);rect(ink,6.9,-5.93,.66,.73)
  rect('#fc7742',7,-5.85,.43,.43);rect('#91abb9',-2.61,-5.03,10.1,.3)
  rect('#101827',1.04,-5.2,2.53,1.08);rect(slate,1.47,-5.1,1.85,.5)
  knurl(-2,-4.59,4,.61,1.31);rect('#7a8da3',4.77,-4.07,1.56,.29)
  c.restore();screw(1.41,-2.3,.23)
 }else{
  barrel(5,g.tip-5)
  if(!scope){
   const butt=shot?copper:'#a34620'
   poly(butt,[-12.9,-5.72,-10.69,-5.8,-5.59,-4.72,-2.6,-4.85,-.75,-2.46,-3.52,-1.16,-5.88,-1.17,-12.75,1.02],1.16)
   poly(wood,[-12.7,-2.1,-7.92,-2.91,-3.19,-2.21,-5.64,-1.39,-12.7,.57])
   line(amber,.53,-12.17,-5.19,-9.3,-5,-6.58,-4.19,-4.34,-4.22)
   line(wood,.46,-11.67,-3.62,-7.02,-3.09)
   box(shadow,-13.18,-5.63,.91,6.56,.42)
   rect(slate,-13.17,-4.97,.34,5.43)
  }
  if(ak){
   if(p.magged)magazine(c,p,6.4,4.7)
   grip(-.03,-1.55)
   steel(-2.88,-5.47,13.62,4.25,shadow)
   poly(slate,[-2.66,-5.37,-1.91,-6.58,5.87,-6.58,9.57,-5.78,9.69,-5.02,-2.63,-5.01],.86)
   line(edge,.36,-1.58,-6.07,6,-6.07,8.98,-5.53)
   line(ink,.78,-1.14,-2.27,5.13,-4.09,8.26,-4.03)
   rect(ink,.21,-5.04,5.44,.78);rect(silver,2.9-2.1*K.slide,-5.06,2.6,.43)
   box(ink,8.56,-6.85,1.93,1.73,.23)
   for(let x of [-1.69,.33,5.44,6.7,9.52])screw(x,-2.16,.26)
   steel(11.54,-5.79,10.54,1.1)
   poly(shadow,[20.74,-6.24,22.03,-6.01,23.75,-4.05,21.8,-3.37],.83)
   poly(copper,[10.52,-5.51,17.59,-5.6,18.17,-4.39,18.25,-1.43,10.7,-1.04,9.97,-2.43],.98)
   rect(wood,10.48,-3.52,7.39,.79);line(amber,.49,10.99,-5.02,17.48,-5)
   line(amber,.53,11.55,-2.52,17.11,-2.78)
   for(let x of [12.18,14.17,16.16])rect(ink,x,-4.08,1.13,.79)
   steel(18.26,-5.82,1.2,3.64)
   poly(ink,[25.7,-4.67,26.63,-7.18,27.82,-7.18,28.41,-3.55,25.94,-3.3])
   rect(edge,26.79,-6.8,.46,2.17)
   steel(29,-4.89,2.05,1.76)
  }
  if(shot){
   steel(3.34,-3.22,22.76,1.63)
   steel(-2.56,-5.71,12.45,4.52,navy)
   rect(shadow,-1.86,-4.94,10.46,1.69)
   box(ink,1.29,-4.98,4.58,1.96,.19)
   rect('#8596a1',1.48,-4.94,4.26*(1-rack),1.31)
   rect('#d5e3e1',1.55,-4.56,4.12*(1-rack),.3)
   line(slate,.42,-2.3,-2.15,9.12,-2.15)
   for(let x of [-1.34,.19,7.76])screw(x,-2.25,.29)
   const x=10.78-4.8*rack
   poly(copper,[x,-3.56,x+9.57,-3.66,x+9.29,-.5,x+8.33,.14,x+.78,.31,x-.2,-.59],1)
   rect(wood,x+.26,-.84,8.64,.86);rect(amber,x+.33,-3.34,8.84,.59)
   knurl(x+1,-2.89,10,.8,2.22)
   steel(25.75,-4.63,1.28,3.07);rect(ink,32.4,-5.51,.88,.92);rect('#ff6536',32.56,-5.64,.54,.51)
   line(edge,.37,28,-4.45,33.34,-4.45)
  }
  if(scope){
   const olive='#738050',moss='#424e38',lit='#b1ba86'
   steel(10,-4.84,31,1.66,slate)
   steel(37.61,-5.3,4.59,2.52,navy)
   knurl(38.34,-4.93,4,1.04,1.58)
   poly(olive,[-13,-5.72,-7.73,-5.27,-4.57,-4.48,-3.38,-4.56,-2.52,-3.95,23.9,-3.74,24.38,-1.57,21.39,-.63,6.4,.29,2.6,.36,-1.72,3.36,-4.3,2.53,-4.7,.12,-11.89,.14,-13,1.16],1.03)
   poly(ink,[-9.53,-3.4,-4.33,-2.84,-3.24,-1.67,-4,-.88,-8.31,-1.21])
   poly(moss,[-3.78,-.32,7.35,-.68,23.68,-1.84,21.83,-1.06,7.33,-.31,2.42,-.17,-1.67,3])
   line(lit,.52,10.7,-3.39,23.17,-3.39)
   box(moss,-12.27,-6.4,5.92,2.03,.41)
   box(shadow,-13.54,-5.81,1.27,6.51,.43)
   grip(.4,-1.85)
   box(shadow,5.2,-.43,3.85,3.85);rect(slate,5.65,.3,.46,2.54)
   steel(-2.38,-5.88,15.68,2.56)
   rect(ink,.42,-5.46,6.71,1.17)
   rect(silver,3.07-3.47*rack,-5.31,4.23,.81)
   line(ink,1.2,2.86-3.38*rack,-4.96,1.99-3.38*rack,-2.38-2.52*p.bolt)
   ring(shadow,1.99-3.38*rack,-2.38-2.52*p.bolt,.82)
   for(let x of [6.44,12.52])box(slate,x,-8.87,1.2,2.73,.54)
   steel(3.47,-9.98,12.25,2.37,navy)
   steel(2.03,-10.43,4.11,3.29)
   knurl(2.72,-9.95,4,.8,2.52)
   box(shadow,8.42,-11.8,2.06,1.89,.42);ring(ink,9.43,-8.64,1.77);screw(9.43,-8.64,.91)
   poly(shadow,[13.32,-10.18,16.55,-11.29,20.06,-11.33,20.06,-6.08,16.33,-6.2,13.28,-7.56],.78)
   line(edge,.5,13.77,-9.89,16.71,-10.78,19.22,-10.7)
   rect(ink,19.25,-11.54,1.03,5.58);rect('#59bace',19.68,-10.97,.62,4.01)
   rect('#effef5',19.67,-10.65,.43,1.27)
   for(let x of [11,18.5,20.26,22.32])screw(x,-2,.35)
   line(ink,1.35,20,-.47,26,1.25,29.6,1.25);line(edge,.43,21,-.44,26,1.04)
  }
 }
 c.restore()
}