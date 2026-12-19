const Marks=(()=>{
const {path,box,seed,fade,firm}=SetArt,{line,dot,mix}=Actor;

// Each recoil is drawn as offsets, in set units at 30 Hz. Zero samples settle the shot.
const events=[[14,511,94],[51,566,88],[58,594,66],[73,554,75],[82,0,111],[114,6,121],[125,90,112],[149,533,211],[214,1001,15],[226,1068,105],[252,1260,185],[255,1335,-6]];
const taps=[
 [14,[-5.7,1.9],[-1.4,.6],[-1.4,.6]],[51,[3.2,-1.4],[1.2,-.55]],[58,[5.6,-1.6],[3.1,-.95],[1.05,-.31]],[73,[-6.5,.76],[-1.6,.26]],
 [82,[-8,-1],[-8,-1],[-2.2,-.4],[-2.2,-.4]],[114,[-9,2.1],[-9,2.1],[-3.4,.5],[-3.4,.5]],
 [125,[.4,4.1],[.1,1.1]],[149,[6.8,2.9],[2.1,1.1],[2.1,1.1]],
 [214,[2.5,-1.6]],[226,[4.2,5.5],[.7,1.7]],[252,[2.5,-6.2],[.5,-2.2]],[255,[4.5,-12],[1.2,-4.9],[.7,-1.8]]
];
const dust=[
 [9,284,-6,-1,.35],[14,615,-6,1,.25],[22,301,-6,1,.69],[28,218,-6,1,.29],[39,128,-6,-1,.68],
 [49,239,-6,-1,.42],[52,521,-6,-1,.24],[58,448,-6,-1,.22],[73,654,-6,1,.55],[82,0,111,1,.82,1],[100,542,-6,1,.61],
 [114,0,121,1,1.35,1],[125,3,-6,1,.72],[144,290,-6,-1,.53],[159,909,-6,-1,.73],[162,507,-6,-1,.55],
 [192,554,-6,-1,.67],[199,737,-6,-1,.36],[204,812,-6,-1,.53],[214,995,-6,1,.63],[226,1012,-6,-1,.78],
 [255,1335,-6,1,1.38],[255,1335,-6,-1,1.11],[260,1256,-6,-1,.81],[264,1453,-6,-1,.43]
];
function shake(t){
 for(const [k,...keys]of taps){
   const f=t-k,n=Math.floor(f);
   if(f>=0&&n<keys.length)return mix(keys[n],keys[n+1]||[0,0],f-n)
 }
 return [0,0]
}
function burst(g,t){
 // Contact is carried by the line of action. Only hard surfaces shed fragments.
}
function grit(g,t,front){
 for(const [start,x,y,dir,amount,wall]of dust){
   const m=t-start;
   if(m<0||m>31)continue;
   const r=seed(start*21+24+(dir>0?1:0));
   if(!front&&m<16){
    g.save();g.translate(x,y);g.scale(dir*amount,amount);
    for(let j=0;j<6;j++){
      let u=m/(9+r()*6);if(u>=1)continue;
      const xx=(10+r()*110)*u**.62,yy=wall?(r()-.5)*93*u-42*u*u:(2+r()**2*39)*u;
      g.globalAlpha=(1-u)*.58;
      g.fillStyle=j%2?'#fffff0':'#e6e4d6';g.beginPath();g.ellipse(xx,yy,(6+r()*14)*(1+u),(.3+7*r())*(1+u),wall?.46:0,0,Math.PI*2);g.fill()
    }
    g.restore()
   }
   if(front&&m<5){
    g.save();g.translate(x,y);g.scale(dir*amount,amount);g.globalAlpha=.78*(1-m/5);
    for(let j=0;j<4;j++){
      let w=10+r()*63,top=(wall?(r()-.5)*73:r()**2*22+3),px=m*w/8;
      path(g,j%2?'#fffef4':'#bfc3b9',[px,top*m/12],[w+px,top*(1+m/12)],[px+w*.25,m/12*top+1.7])
    }
    g.restore()
   }
   if((wall||amount>=1)&&m<42){
    for(let j=0;j<(amount>=1?27:14);j++){
     let vx=dir*(.2+r()*7.5)*amount,vy=(wall?-.42+r():.06+r())*9.4*amount;
     let size=(.45+r()**3*3.8)*amount,px=x+vx*m,py=y+vy*m-.33*m*m;
     const down=(vy+Math.sqrt(vy*vy+1.32*(y+6.5)))/.66;
     if(m>down){
       let a=m-down;px=x+vx*(down+Math.min(a,6)*.27);
       py=-5.7+Math.max(0,a*(down*.66-vy)*.28-.38*a*a);
     }
     if(j%2===Number(front)||px<0)continue;
     g.save();g.translate(px,py);g.rotate(j+Math.min(m,down+5)*.37);
     g.globalAlpha=Math.min(1,(31-m)*.09);
     path(g,j%3?'#69747b':'#aeaa95',[-size,-size*.7],[size*1.3,-size*.28],[size*.72,size*.67],[-size*.36,size]);
     path(g,'#ffefd0',[size*.72,size*.67],[-size*.36,size],[-size*.94,-size*.3]);
     g.restore()
    }
   }
 }
}
function ribbon(g,track,t,j,f0,f1,r,color,count=3){
 let n=Math.floor(t);
 if(n<f0||n>f1+2)return;
 const last=Math.min(n,f1),start=Math.max(f0-1,n-count);
 if(last<=start)return;
 const knots=[];
 for(let h=last;h>=start;h--){
  const p=track[h][j],a=knots[knots.length-1];
  if(a&&Math.hypot(a[0]-p[0],a[1]-p[1])<1.8)continue;
  if(knots.length>=2){
   const b=knots[knots.length-2];
   if((b[0]-a[0])*(a[0]-p[0])+(b[1]-a[1])*(a[1]-p[1])<0)break;
  }
  knots.push(p)
 }
 if(knots.length<2)return;
 let source=knots[knots.length-1],tip=knots[0];
 if(Math.hypot(tip[0]-source[0],tip[1]-source[1])<12)return;
 let L=[],R=[];
 for(let i=0;i<knots.length;i++){
   const u=knots[Math.max(0,i-1)],v=knots[Math.min(knots.length-1,i+1)],p=knots[i];
   let dx=v[0]-u[0],dy=v[1]-u[1],s=r*(1-.97*i/(knots.length-1))/(Math.hypot(dx,dy)||1);
   L.push([p[0]-dy*s,p[1]+dx*s]);R.unshift([p[0]+dy*s,p[1]-dx*s])
 }
 const grad=fade(g,source,tip,color+'19',color+'74',color+'c2');
 g.save();g.globalAlpha=1-.36*Math.max(0,n-f1);g.fillStyle=grad;
 g.beginPath();g.moveTo(...L[0]);
 for(let a of [L,R]){
   for(let k=1;k<a.length-1;k++)g.quadraticCurveTo(...a[k],...mix(a[k],a[k+1],.5));
   g.lineTo(...a[a.length-1]);if(a===L)g.lineTo(...R[0]);
 }
 g.closePath();g.fill();g.restore();
}

// Quadratic center, varying half-width and a pointed tail. Each arc belongs to one stroke.

const wash=[
 [14,1,10,11,-5,9,.43,2],[51,0,3,50,22,10,.5,1],[58,0,5,56,-11,6.3,.45,1],[66,0,3,63,28,10,.41,2],
 [73,1,3,70,7,10,.5,2],[114,1,10,113,-37,8.4,.44,2],[125,0,3,122,11,8,.55,2],[149,0,8,148,-21,7.5,.45,2],
 [205,1,10,202,-5,9,.43,2],[214,0,8,211,-6,10,.47,2],[226,0,3,225,-19,7.6,.51,1],[252,0,10,249,46,11,.56,2]
];
const swipes={"5658":["MLLLLQQQQLQQLQQ",[1.0,-7.75,-7.75,-7.25,-116.5,-13.5,-155.25,-18.5,-181.5,-24.0,-186.0,-24.75,-199.5,-32.0,-212.75,-39.0,-215.25,-39.0,-219.75,-39.0,-219.75,-34.5,-219.75,-31.75,-205.75,-24.5,-188.25,-14.75,-181.75,-9.0,-164.5,-4.0,-139.0,3.25,-132.25,4.25,-46.5,10.75,3.5,13.0,3.5,-2.5,3.5,-7.25,1.0,-7.75]],"5750":["MQQQQQQQQQLQQQLQLLL",[-106.5,62.5,-70.75,62.5,-30.25,37.0,6.5,13.75,6.5,0.5,6.5,-8.0,-1.5,-8.0,-4.0,-8.0,-22.25,8.0,-40.5,22.25,-49.0,25.0,-63.5,33.5,-77.5,37.75,-102.75,45.0,-169.0,45.0,-186.75,45.0,-203.5,40.5,-214.25,39.75,-222.0,36.75,-236.5,30.0,-239.5,30.75,-239.5,33.0,-239.5,36.25,-226.25,42.5,-213.5,48.75,-202.25,51.25,-195.0,54.5,-190.5,56.75,-184.0,56.75,-171.0,58.75,-165.25,60.75,-106.5,62.5]],"5762":["MLQQQQQQ",[-23.5,15.5,0.75,7.75,6.75,5.0,6.75,-1.0,6.75,-9.0,-2.75,-9.0,-5.75,-9.0,-49.0,6.0,-79.0,19.75,-91.0,23.0,-82.75,31.25,-74.0,31.25,-66.25,31.25,-23.5,15.5]],"5677":["MQLQQQLLLLQQQQLQ",[-0.5,8.75,8.0,8.75,8.75,-7.5,9.0,-30.75,10.5,-38.0,19.25,-50.75,31.0,-68.0,43.25,-68.0,56.25,-68.0,66.0,-56.25,82.0,-37.0,83.25,-40.0,72.0,-64.25,59.25,-75.5,47.0,-84.5,40.75,-84.5,25.5,-84.5,9.5,-69.75,-1.25,-60.0,-4.25,-53.75,-11.75,-38.25,-11.75,-19.25,-11.25,-4.25,-9.0,8.75,-0.5,8.75]],"5776":["MQLQQQQQ",[5.75,-0.0,5.75,-5.5,-3.75,-12.75,-23.25,-27.25,-46.75,-48.25,-56.25,-51.0,-58.75,-50.0,-58.75,-47.75,-58.75,-44.75,-35.5,-19.5,-34.75,-18.75,-1.25,7.25,5.0,7.25,5.75,-0.0]],"5786":["MQQQQQLQQQ",[-23.25,138.75,-20.75,141.25,-16.25,141.25,3.5,141.25,19.5,93.25,32.5,56.75,32.5,43.5,22.75,-7.0,-0.75,-7.0,-10.0,-7.0,-10.0,0.25,3.0,19.0,15.75,38.75,15.75,57.5,15.75,81.0,2.75,107.5,-10.0,134.0,-23.25,138.75]]};

const contour={
 14:[5776,-1.02,.91,.05],205:[5776,-1.02,.91,.05],
 73:[5658,-.7,.88,-.04],125:[5677,-.64,.72,0],
 214:[5762,1.16,.54,.03],252:[5786,1.04,.88,.16]
};
function washFill(g,key,to,age,color,opacity){
 const [ref,x,y,spin]=contour[key], [commands,points]=swipes[ref];
 g.save();g.translate(...to);g.rotate(spin);g.scale(x*(age?.91:1),y*(age?.97:1));
 g.fillStyle=color;g.globalAlpha=opacity*(age?.88:1);g.beginPath();
 let i=0;
 for(const op of commands){
  if(op==='M')g.moveTo(points[i++],points[i++]);
  else if(op==='L')g.lineTo(points[i++],points[i++]);
  else if(op==='Q')g.quadraticCurveTo(points[i++],points[i++],points[i++],points[i++]);
 }
 g.closePath();g.fill();g.restore();
}

function onArc(g,row,t){
 const [f,n,pt,from,bias,rad,opacity,life]=row,age=Math.floor(t)-f;
 if(age<0||age>=life)return;
 const poses=n?CAST.ink:CAST.red,tail=poses[from][pt],tip=poses[Math.floor(t)][pt];
 if(contour[f])return washFill(g,f,tip,age,n?"#003528":"#fb0808",opacity);
 const dx=tip[0]-tail[0],dy=tip[1]-tail[1],l=Math.hypot(dx,dy)||1;
 const middle=[tail[0]+dx*.54-dy*bias/l,tail[1]+dy*.54+dx*bias/l];
 stroke(g,[f,n,pt,...tail,...middle,rad,opacity,life],t)
}
function stroke(g,tr,t){
 const [k,j,id,sx,sy,hx,hy,w,o,m]=tr,dt=Math.floor(t)-k;
 if(dt<0||dt>=m)return;
 const a=(j?CAST.ink:CAST.red)[Math.floor(t)][id],u0=dt*(k===40?.09:.28);
 const L=[],R=[];
 for(let n=0;n<=44;n++){
   const b=n/44,u=u0+(1-u0)*b,v=1-u;
   const x=v*v*sx+2*u*v*hx+u*u*a[0],y=v*v*sy+2*u*v*hy+u*u*a[1];
   let dx=(hx-sx)*v+(a[0]-hx)*u,dy=(hy-sy)*v+(a[1]-hy)*u;
   const z=w*(.075+.68*Math.sin(Math.PI*b*.78)**.81+.29*b)*(1-dt*.14)/(Math.hypot(dx,dy)||1);
   L.push([x-dy*z,y+dx*z]);R.unshift([x+dy*z,y-dx*z])
 }
 g.save();g.globalAlpha=o*(1-dt*(k===40?.06:.21));
 const col=j?'#003528':'#fc0b0a';
 path(g,col,...L,...R);dot(g,[L[0][0]*.5+R[R.length-1][0]*.5,L[0][1]*.5+R[R.length-1][1]*.5],.074*w,col);
 g.restore()
}
function trails(g,t,redOnly=false,solo=false){
 if(solo){ribbon(g,CAST.study,t,1,55,59,10,'#fc3529');ribbon(g,CAST.study,t,3,56,59,6,'#fc3529');ribbon(g,CAST.study,t,10,79,82,6,'#fc3529');return}
 for(const [a,b,j]of [[18,20,0],[77,80,0],[106,109,1],[145,147,0],[153,154,1],[198,200,0]]){
  const f=Math.floor(t);if(f<a||f>b||redOnly&&j)continue;
  const seq=j?CAST.ink:CAST.red,q=seq[f-2][1],r=seq[f-1][1];
  stroke(g,[f,j,1,...q,r[0],r[1]+(j?6:12),11.6,.415,1],t)
 }
 for(const tr of wash)if(!redOnly||!tr[1])onArc(g,tr,t)
}
function speed(){}
return {burst,grit,trails,speed,shake,events,wash}
})();
