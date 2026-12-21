// A still backdrop: all equipment, pose changes and shadows stay on separate layers.
export function battlements(canvas){
  const b=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  let seed=777;
  const rnd=n=>((seed=seed*16807%2147483647)%n);
  function box(color,x,y,a,bh){b.fillStyle=color;b.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(bh))}
  const sky=b.createLinearGradient(0,0,0,183);
  for(const [u,color] of [[0,'#1c293f'],[.31,'#475878'],[.56,'#937d8b'],[.74,'#dfa182'],[1,'#f1b78b']])sky.addColorStop(u,color);
  box(sky,0,0,w,h);
  for(let i=0;i<124;i++){
    const x=rnd(w),y=rnd(75);
    box(i%6?'#aecce342':'#f1e4c9a0',x,y,1,1);
  }
  for(let n=0;n<28;n++){
    let x=rnd(w+100)-100,y=57+rnd(85),l=16+rnd(87);
    for(let j=0;j<8;j++){
      box('#38446125',x,y,l,1+rnd(3));x+=rnd(10)-3;l-=rnd(5);y+=1;
      if(j===7) box('#ffd29e3a',x+3,y,l*.73,1);
    }
  }
  for(let i=0;i<3;i++){
    const shade=['#726579','#53526c','#383f5c'][i];let m=0;
    for(let x=0;x<w;x++){
      if(x%2===0)m=.88*m+rnd(5)-2;
      const k=x+47*i;
      const v=128+i*21+Math.sin(k*.046)*10+Math.sin(k*.113)*4+Math.cos(k*.031)*7+m;
      box(shade,x,v,1,200-v);
      if(i===0&&x%3===1)box('#c09996',x-1,v+1,2,1);
    }
  }
  function tower(x,y,r,light,roof=false){
    const face=light?'#47455e':'#2b354f',shade=light?'#3a3c55':'#202b44';
    box(face,x-r,y,r*2,194-y);box(shade,x-r,y,r*.8,194-y);
    box(shade,x-r-2,y,r*2+4,7);
    for(let j=-r-2;j<=r;j+=6)box(shade,x+j,y-4,4,5);
    if(roof){
      const top=y-r*2-8;
      for(let j=0;j<r*2+8;j++){
        const span=Math.floor(j*.48);
        box(shade,x-span,top+j,2*span+1,1);
        if(j>r)box(face,x,top+j,span*.62,1);
      }
      box(shade,x,top-12,1,14);
      box('#70374d',x+1,top-11,8,4);box('#643249',x+9,top-10,6,4);
      box('#643249',x+14,top-10,3,1);
    }
    for(let v=y+14;v<177;v+=16){
      box(shade,x-r,v+7,r*2,2);
      for(let j=-r+3;j<r;j+=6)box(rnd(7)?shade:'#e4a06e',x+j,v,2,4);
    }
  }
  tower(68,119,7,true,true);tower(46,105,9,true,true);
  tower(91,151,5,true);tower(363,126,9,true,true);tower(399,91,12,true,true);
  tower(382,121,8,true);tower(421,117,10,false);
  tower(7,86,15,false,true);tower(27,124,10,false);
  for(let j=0;j<62;j++){
    const x=rnd(w),y=165+rnd(22);
    box('#2c344f',x,y,10+rnd(10),195-y);box('#a77c64',x+3,y+4,1,2);
  }
  const haze=b.createLinearGradient(0,101,0,188);
  haze.addColorStop(0,'#e4ad9600');haze.addColorStop(1,'#b7a9bd46');box(haze,0,101,w,87);
  // Stepped low wall, bevels and courses of jointed flagstones.
  box('#1d263e',0,185,w,24);
  for(let x=-12;x<w;x+=41){
    box('#252e43',x,178,28,12);box('#687087',x,177,28,1);
    box('#3b455c',x+2,179,25,5);box('#1a2236',x-1,187,32,2);
    box('#333d56',x+1,191,39,6);box('#4c5269',x,190,40,1);
    box('#2c364b',x+14,199,40,6);
  }
  box('#535c6f',0,207,w,1);box('#11192c',0,208,w,2);
  for(const [y,bh,len] of [[210,5,43],[216,8,56],[225,11,68],[237,14,87]]){
    box('#172033',0,y,w,bh+1);
    for(let x=-rnd(len);x<w;x+=len){
      box(['#394459','#354258','#354058'][rnd(3)],x,y,len-1,bh);
      box('#556072',x+1,y,len-3,1);
      for(let i=0;i<9;i++)box(rnd(2)?'#3e4a60':'#2f3b52',x+rnd(len-5),y+1+rnd(bh-1),1+rnd(4),1);
    }
  }
  const edge=b.createLinearGradient(0,0,w,0);
  for(const [k,col] of [[0,'#07102287'],[.19,'#06102710'],[.69,'#0610270e'],[1,'#08122b8f']])edge.addColorStop(k,col);
  box(edge,0,0,w,h);
}

// Only the nearest flagstones track a step. Repeat an integer number of
// stones over one stride so that the floor wraps in phase with the feet.
export function stones(stage,w,h,y,offset,period){
  let bottom=h;
  for(const [dy,nominal] of [[15,96],[3,76],[-7,63],[-13,50]]){
    const v=y+Math.round(dy*h/248),tile=period?period/Math.max(1,Math.round(period/nominal)):nominal;
    stage.fillStyle='#182236';stage.fillRect(0,v,w,bottom-v);
    for(let i=-2;i<w/tile+3;i++){
      const start=(i+dy*.07)*tile-offset%tile;
      const x=Math.round(start),span=Math.round(start+tile)-x-1;
      stage.fillStyle=dy<0?'#333e56':'#303c53';stage.fillRect(x,v,span,bottom-v-1);
      stage.fillStyle='#526079';stage.fillRect(x+1,v,span-3,1);
      stage.fillStyle='#414e65';stage.fillRect(x+Math.round(span*.35),v+2,5,1);
    }
    bottom=v;
  }
  const shade=stage.createLinearGradient(0,0,w,0);
  for(const [a,b] of [[0,'#07102287'],[.3,'#0610270a'],[.7,'#0610270a'],[1,'#08122b8f']])shade.addColorStop(a,b);
  stage.fillStyle=shade;stage.fillRect(0,bottom,w,h-bottom);
}
