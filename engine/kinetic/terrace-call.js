// Original synthetic call. A breathy irregular glottal source drives three
// moving vocal-tract resonances. The animator's jaw is the volume envelope.
export function bellow(frames,hz){
 const {sin,cos,PI,tanh,exp,min,max,floor}=Math,T=2*PI;
 const n=frames.length*hz/60,output=new Float32Array(n);
 let seed=928003,p=0,b=0,slow=0,drift=0,air=0,low=0,prev=0;
 const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1};
 function cavity(bw){
    const r=exp(-PI*bw/hz);let y=0,z=0,k=0,a=0,c=0;
    return (x,f)=>{
       if((k++&15)===0){a=2*r*cos(T*f/hz);c=2*(1-r)*sin(T*f/hz)}
       const next=a*y-r*r*z+c*x;z=y;y=next;return next
    }
 }
 const throat=cavity(113),mouth=cavity(156),snarl=cavity(270),chest=cavity(70);
 for(let i=0;i<n;i++){
    const t=i/hz,u=t*60,j=floor(u),a=frames[j],w=a+(u-j)*((frames[j+1]||0)-a);
    if(!w&&i<hz*.20)continue;
    const hiss=noise();
    slow+=.003*(hiss-slow);
    drift+=.0009*(noise()-drift);
    air+=.26*(hiss-air);
    const rough=sin(t*113+1.4*sin(42*t))+.67*sin(192*t+11*slow);
    const pitch=55+56*w+14*sin(4.4*t-1)+15*exp(-42*(t-1.02)**2)+4*rough+136*slow+225*drift;
    p+=T*max(31,pitch)/hz;b+=T*(pitch*.493+1.85*rough+3.5*sin(t*14))/hz;
    const stutter=.63+.24*sin(b)+.09*sin(51*t+32*slow);
    const fold=sin(p+.32*sin(b)+.16*rough);
    const pulse=tanh((fold-.40+.25*sin(b))*5.5);
    const edge=pulse-prev;prev=pulse;
    const turbulent=(air*1.09+.2*hiss)*(.55+.6*stutter+.24*fold);
    const drive=(edge*8.5+pulse*.51)*stutter+turbulent;
    const larynx=throat(drive,271+156*w+24*rough);
    const tract=mouth(drive,642+262*w+18*sin(t*18));
    const grit=snarl(drive,1255+155*w);
    const bass=chest(pulse+.7*sin(b)+.35*turbulent,117+35*w);
    const signal=1.51*larynx+1.27*tract+.68*grit+.24*bass+.19*air+.15*fold;
    low+=.61*(signal-low);
    output[i]=tanh(1.33*low)*w**.73*min(1,(n-i)/1700)
 }
 return output
}
