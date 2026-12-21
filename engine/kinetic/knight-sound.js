// No network/audio dependencies. Enable only on an explicit gesture.
import {blocks,strikes,boardHits,boardStops} from './knight-score.js?v=20261221_092647_codex';
export function foley(){
  let ctx,out,noise,enabled=false;
  function toggle(){
    if(!ctx){
      ctx=new AudioContext();
      const limiter=ctx.createDynamicsCompressor();
      limiter.connect(ctx.destination);out=ctx.createGain();out.connect(limiter);
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const a=noise.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    }
    enabled=!enabled;
    out.gain.setTargetAtTime(enabled?.29:0,ctx.currentTime,.006);
    if(enabled)ctx.resume();
    return enabled;
  }
  function tone(a,b,v,d,attack,air=false){
    const t=ctx.currentTime,g=ctx.createGain(),osc=air?ctx.createBufferSource():ctx.createOscillator();
    const filter=air?ctx.createBiquadFilter():osc;
    if(air){osc.buffer=noise;filter.type='bandpass';filter.Q.value=1.1;osc.connect(filter)}
    filter.frequency.setValueAtTime(a,t);filter.frequency.exponentialRampToValueAtTime(b,t+d);
    g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+d);
    filter.connect(g);g.connect(out);osc.start(t);osc.stop(t+d+.02);
  }
  function play(s,prev,f,reply){
    if(!enabled)return;
    const crosses=k=>prev<f?prev<k&&f>=k:prev<k||f>=k;
    for(const {frame,kind} of s.events){
      if(kind==='ram'&&crosses(frame-9))tone(210,1700,.85,.155,.07,true);
      if(crosses(frame-8)&&kind!=='ground')tone(480,4100,.51,.24,.085,true);
      if(!crosses(frame)||kind==='avoid'||(strikes.has(kind)&&reply==='evade'))continue;
      const metal=blocks.has(kind)||kind==='chest'||reply==='guard';
      const hard=kind==='ground'||kind==='heavy'||kind==='ram'||kind==='pick';
      if(s.kit==='halberd'){
        if(kind==='hook'||kind==='drag'){
          tone(1650,450,.32,.23,.015,true);tone(970,579,.11,.23,.007);
        }else if(kind==='heavy'||kind==='pick'||kind==='bar')tone(110,41,.64,.36,.004);
        if(kind!=='chest')tone(2050,1982,.09,.31,.003);
      }
      if(boardHits.has(kind)||boardStops.has(kind)){
        tone(244,63,.47,.13,.002,true);
        tone(787,765,.19,.24,.003);
        tone(1399,1380,.1,.2,.003);
        if(kind==='ram')tone(84,32,.83,.42,.007);
      }
      tone(hard?129:186,hard?36:65,.86,hard?.32:.17,.004);
      tone(metal?7400:2400,210,.67,.16,.002,true);
      if(metal)for(const n of [1270,1972,3150,5264])tone(n,n*.99,.14,.46,.002);
      else tone(305,78,.45,.19,.008,true);
    }
  }
  return {toggle,play};
}
