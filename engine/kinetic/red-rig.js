/* Analytic FK. Input rows are (pelvis x,y; ten absolute angles; spinal bow; toe bearings).
   No frame has a local scale, limb scale, or camera zoom. */
((root)=>{
'use strict';
const radians=Math.PI/180, INK='#ff141c', W=1960,H=1034,G=850;
const seg=[62.4,168,93.6,93.6,93.6,93.6,147.2,147.2,147.2,147.2],from=[0,1,1,3,1,5,2,7,2,9];
const deg=(p,a,l)=>[p[0]+l*Math.cos(a*radians),p[1]+l*Math.sin(a*radians)];
const delta=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function joints(f){
 const v=[[0,0]];
 for(let k=0;k<10;k++)v.push(deg(v[from[k]],f[k+2],seg[k]));
 const x=f[0]-v[2][0],y=f[1]-v[2][1];
 for(const pt of v){pt[0]+=x;pt[1]+=y;}
 v.push(deg(v[8],f[13],20.8),deg(v[10],f[14],20.8));
 return v;
}
const mix=(a,b,u)=>[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])];
function dot(g,p,r,c){g.beginPath();g.arc(p[0],p[1],r,0,Math.PI*2);g.fillStyle=c;g.fill();}
function line(g,a,b,w,c){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
}
function ink(g,a,b,w,bow,c){
 const m=mix(a,b,.48);
 g.beginPath();g.moveTo(...a);
 g.quadraticCurveTo(m[0]-(b[1]-a[1])*bow,m[1]+(b[0]-a[0])*bow,...b);
 g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function figure(g,f,p=joints(f),col=INK){
 g.lineJoin='round';g.lineCap='round';
 for(let j=0;j<2;j++){
  let k=7+j*2;
  const t=Math.sin((f[k+2]-f[k+1])*radians);
  ink(g,p[2],p[k],52.8,t*-.045,col);
  ink(g,p[k],p[k+1],51.7,t*.035,col);
  // Round endpoints. Toe vectors stay available for the direction of a kick.
 }
 // The visible contour bends within the stroke. Its endpoints lie on the rigid rig.
 ink(g,p[1],p[2],56.1,Math.max(-.147,Math.min(.147,f[12]*.24)),col);
 line(g,p[0],p[1],52.8,col);
 for(let j=0;j<2;j++){
  let k=3+j*2;
  const t=Math.sin((f[k+2]-f[k+1])*radians);
  ink(g,p[1],p[k],48.4,-.071*t,col);
  ink(g,p[k],p[k+1],47.3,.045*t,col);
  dot(g,p[k+1],24.2,col);
 }
 dot(g,p[0],75,col);
}
function skeleton(g,f,p){
 g.save();g.lineCap='round';g.lineJoin='round';
 for(let k=0;k<10;k++)line(g,p[from[k]],p[k+1],7.4,'#302c32');
 
 for(const q of p.slice(0,11)){dot(g,q,12,'#202330');dot(g,q,6.8,'#f9fbfc');}
 g.restore();
}
function sweep(g,c,i,p){
 if(i<1||!['D','K','A','R'].includes(c.type))return;
 if(Math.abs(c.hit-i)>7&&c.type!=='R')return;
 const a=joints(c.f[i-1]);
 const b=joints(c.f[Math.max(0,i-2)]);
 const set=c.type==='K'?[8,10]:c.type==='A'?[4,6]:[4,6,0];
 set.sort((x,y)=>delta(a[y],p[y])-delta(a[x],p[x]));
 const v=set[0],speed=delta(a[v],p[v]);
 if(speed<100)return;
 const tip=p[v],old=a[v],before=b[v];
 if((tip[0]-old[0])*(old[0]-before[0])+(tip[1]-old[1])*(old[1]-before[1])< -2500)return;
 const wide=v===0?52:23;
 let start=mix(before,old,.35);
 if(delta(start,tip)>629)start=mix(tip,start,629/delta(start,tip));
 const dx=tip[0]-start[0],dy=tip[1]-start[1],l=Math.hypot(dx,dy)||1;
 const t=[-dy/l,dx/l],r=wide*(.65+.35*Math.min(1,speed/270));
 const off=(q,u)=>[q[0]+u*t[0],q[1]+u*t[1]];
 const ctrl=off(mix(mix(start,tip,.48),old,.47),c.type==='R'?15:-13);
 g.beginPath();g.moveTo(...start);
 g.quadraticCurveTo(...off(ctrl,-r*1.3),...off(tip,-r*.8));g.lineTo(...off(tip,r*.8));
 g.quadraticCurveTo(...off(ctrl,r*1.3),...start);g.closePath();
 const grad=g.createLinearGradient(...start,...tip);
 grad.addColorStop(0,'rgba(255,25,30,.07)');grad.addColorStop(.62,'rgba(255,18,26,.36)');grad.addColorStop(1,'rgba(255,18,26,.55)');
 g.fillStyle=grad;g.fill();
}
function render(g,c,i,opt={}){
 const w=g.canvas.width,h=g.canvas.height,z=Math.min(w/W,h/H);
 g.save();g.fillStyle='#f7f8f5';g.fillRect(0,0,w,h);
 g.translate(w*.5,h*.5);g.scale(z,z);g.translate(0,G-H/2);
 const f=c.f[i],p=joints(f);
 g.fillStyle='#ebede9';g.fillRect(-1400,1,2800,500);
 line(g,[-1400,0],[1400,0],2.7,'#62696b');
 for(let x=-1100;x<=1100;x+=50)line(g,[x,2],[x,x%200?13:23],2,'#b9bfbe');
 if(opt.rig){
    for(let y=100;y<=900;y+=100){
        g.setLineDash([8,10]);line(g,[-1100,-y],[1100,-y],1.9,'#cbd2d0');g.setLineDash([]);
        g.fillStyle='#697573';g.font='22px monospace';g.fillText(y,-1131,-y+7);
    }
 }
 const x=p[2][0];
 const alt=Math.max(0,-Math.max(...p.map(a=>a[1]))-24);
 const k=Math.max(.14,1-alt/290);
 g.fillStyle='rgba(24,31,36,'+(.068*k)+')';g.beginPath();g.ellipse(x,6,204*k+12,9,0,0,Math.PI*2);g.fill();
 if(opt.onion){
    g.save();for(let d=3;d>0;d--){if(i>=d){g.globalAlpha=.24/d;figure(g,c.f[i-d],undefined,'#2f5671');}}g.restore();
 }
 if(opt.trail)sweep(g,c,i,p);
 figure(g,f,p);if(opt.rig)skeleton(g,f,p);
 g.restore();
}
function mini(g,c,i,col=INK){
 const w=g.canvas.width,h=g.canvas.height;
 g.clearRect(0,0,w,h);
 let f=c.f[i],p=joints(f),z=Math.min(w/1010,h/946);
 const x=p.map(q=>q[0]),y=p.map(q=>q[1]);
 g.save();g.translate(w*.5,h*.5);g.scale(z,z);
 g.translate(-(Math.max(...x)+Math.min(...x))*.5,-(Math.max(...y)+Math.min(...y)-39)*.5);
 figure(g,f,p,col);g.restore();
}
root.RedRig={render,mini,joints,figure,seg,from,W,H,G};
})(window);
