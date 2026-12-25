// Original thinking music for the trivia clock, played by the browser itself. Eight bars, eight notes a bar, on a loop.
const Music=(()=>{
let on=1,ctx,out,next,playing=0;try{on=localStorage.getItem('xmas-music')=='0'?0:1}catch(e){}
const TUNE=[67,0,71,74,0,71,69,0, 72,0,69,64,0,67,0,0, 66,0,69,74,0,72,69,0, 71,0,0,67,0,62,0,0, 64,67,0,71,0,69,67,0, 66,0,62,66,0,69,0,0, 72,71,0,69,0,66,69,0, 67,0,0,79,0,74,0,0];
const ROOT=[43,45,50,43,40,50,45,43],E=.27;
const hz=n=>440*2**((n-69)/12);
const note=(n,t,len,type,vol)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(n);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.02)};
const loop=t=>{if(!playing)return;const id=playing;TUNE.forEach((n,i)=>{const s=t+(i+(i%2?.16:0))*E;if(n){note(n,s,.42,'triangle',.3);note(n+12,s,.16,'sine',.09)}if(i%2==0)note(98,s,.035,'square',.018)});
 ROOT.forEach((r,b)=>{note(r,t+b*8*E,.6,'triangle',.34);note(r+7,t+(b*8+4)*E,.5,'triangle',.26)});
 next=setTimeout(()=>id==playing&&loop(t+64*E),(t+64*E-ctx.currentTime-.4)*1000)};
const stop=()=>{if(!playing)return;playing=0;clearTimeout(next);const o=out;try{o.gain.setTargetAtTime(0,ctx.currentTime,.12);setTimeout(()=>o.disconnect(),900)}catch(e){}};
const start=()=>{if(!on||playing)return;try{ctx=ctx||new(window.AudioContext||webkitAudioContext)();ctx.resume();out=ctx.createGain();out.gain.setValueAtTime(0,ctx.currentTime);out.gain.linearRampToValueAtTime(.55,ctx.currentTime+.6);out.connect(ctx.destination);playing=Date.now();loop(ctx.currentTime+.08)}catch(e){}};
return{start,stop,get on(){return on},get playing(){return !!playing},toggle(go){on^=1;try{localStorage.setItem('xmas-music',on)}catch(e){}on?go&&start():stop()}}})();
