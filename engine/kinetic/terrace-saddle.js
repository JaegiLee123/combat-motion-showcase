// Placed after the far arm and before the head and near arm. The saddle
// fans out from the small of the back as the scapula swings forward.
export function saddle(c,g){
 const {hip:[hx,hy],chest:[cx,cy],head:[nx,ny]}=g;
 const bend=Math.min(1,Math.max(0,(g.tilt-9)/52));
 const breath=g.wear?.raise??0;
 const upright=1-bend;
 const rot=g.tilt*Math.PI/180;
 const shoulderTop=[hx-30*Math.cos(rot)+43*Math.sin(rot),hy-30*Math.sin(rot)-43*Math.cos(rot)];
 const waist=[hx-20+3*bend,hy-5-3*bend];
 const nape=[nx-3,Math.min(ny-2,cy-17,shoulderTop[1]-3)];
 const crest=[Math.min(nx-20,hx-14-25*upright),Math.min(cy-28,ny-6,shoulderTop[1]-13)-2.8*bend-1.2*breath];
 const flank=[hx-31-17*upright,hy-26-10*upright];
 const spine=(t,depth=0)=>{
    const a=1-t;
    return [0,1].map(i=>a*a*a*waist[i]+3*t*a*a*flank[i]+3*t*t*a*crest[i]+t*t*t*nape[i]+depth*(i?.28+.69*t:1-t*.64))
 };
 const path=(a,col)=>{
    c.beginPath();
    for(const xy of a)c.lineTo(...xy);
    c.closePath();c.fillStyle=col;c.fill()
 };
 const rim=[];
 for(let n=0;n<=30;n++){
    const t=n/30;
    rim.push(spine(t,(n===6||n===13||n===19)?-1.65:0))
 }
 const shoulder=[cx-4,cy+6],ribs=[hx+4,hy-8];
 path([...rim,shoulder,ribs],'#57505f');
 c.beginPath();for(const p of rim)c.lineTo(...p);
 c.strokeStyle='#251f2c';c.lineWidth=1.85;c.stroke();
 path([spine(.01),spine(.1,7),spine(.23,12),spine(.25,20),ribs,[hx-10,hy-5]],'#393341');
 path([spine(.06,1),spine(.24,1),spine(.52,1),spine(.85,1),spine(.87,7),
    spine(.71,11),spine(.69,18),spine(.59,15),spine(.55,21),spine(.51,17),
    spine(.4,20),spine(.41,16),spine(.26,16),spine(.3,12),spine(.13,10)],'#797480');
 path([spine(.12,2),spine(.26,1),spine(.46,1),spine(.68,1),spine(.72,4),
    spine(.55,11),spine(.56,7),spine(.39,13),spine(.41,9),spine(.19,9),spine(.24,6)],'#938f9c');
 for(const [t,depth,extent] of [[.19,4,5],[.29,6,9],[.44,3,11],[.54,6,7],[.62,4,7],[.72,1,5]]){
   path([spine(t,depth),spine(t+.09,depth-1),spine(t+.11,depth+1),spine(t+.04,depth+2),
     spine(t-.044,depth+extent*.67)],'#b1aab6')
 }
 for(let j=0;j<7;j++){
   const t=.21+.094*j;
   path([spine(t,13),spine(t+.08,9),spine(t+.14,9),spine(t+.042,12),spine(t+.012,14)],
     j%2?'#8e8895':'#605a69')
 }
 // The fore edge disappears into the near deltoid.
 path([spine(.88,5),nape,[cx+5,cy-7],[cx,cy+2],spine(.57,24),spine(.71,13),spine(.69,16)],'#494452')
}
