// The host voice. On a computer with WebGPU it uses Kokoro, an open AI voice model that runs inside this browser
// (about 330 MB the first time, then cached). Until it is ready, or anywhere it can't run, the built-in system voice speaks.
const HOSTS=[['af_heart','Holly'],['af_bella','Joy'],['am_michael','Nick'],['am_fenrir','Rudy'],['bf_emma','Emma']];
const Voice={on:1,host:'af_heart',status:'',ready:false,onstatus:null};
{try{Voice.on=localStorage.getItem('xmas-voice')=='0'?0:1;const h=localStorage.getItem('xmas-host');if(HOSTS.some(x=>x[0]==h))Voice.host=h}catch(e){}
let tts,ctx,turn=0,src=null,chain=Promise.resolve(),tail=Promise.resolve(),loading=false,pct=-1;const made=new Map();
const status=t=>{Voice.status=t;Voice.onstatus&&Voice.onstatus()};
// spell things out the way a person would say them
const spoken=t=>String(t).replace(/[“”"]/g,'').replace(/…/g,'.').replace(/M\*A\*S\*H/g,'Mash').replace(/\b(\d0)s\b/g,(m,d)=>({60:'sixties',70:'seventies',80:'eighties',90:'nineties'}[d]||m)).replace(/\b2000s\b/g,'two thousands').replace(/\b2010s\b/g,'twenty tens').replace(/\+/g,'plus ').replace(/\s+/g,' ').trim();
const parts=t=>(spoken(t).match(/[^.!?]+[.!?]*/g)||[]).map(x=>x.trim()).filter(x=>/[a-z0-9]/i.test(x)).reduce((a,x)=>{if(a.length&&(a.at(-1).length<14||/\b(Mr|Dr|St|Jr|[A-Z])\.$/.test(a.at(-1))))a[a.length-1]+=' '+x;else a.push(x);return a},[]);
const make=(t,n)=>{const k=Voice.host+t;if(made.has(k))return made.get(k);const p=chain=chain.catch(()=>{}).then(()=>{if(n!=null&&n!=turn){made.delete(k);return null}return tts.generate(t,{voice:Voice.host,speed:1})});made.set(k,p);p.catch(()=>made.delete(k));if(made.size>60)made.delete(made.keys().next().value);return p};
const play=(a,n)=>new Promise(done=>{if(!a||n!=turn)return done();const b=ctx.createBuffer(1,a.audio.length,a.sampling_rate);b.copyToChannel(a.audio,0);src=ctx.createBufferSource();src.buffer=b;const g=ctx.createGain();g.gain.value=1.5;src.connect(g).connect(ctx.destination);src.onended=done;src.start()});
const old=t=>{const s=window.speechSynthesis;if(!s)return;try{const u=new SpeechSynthesisUtterance(spoken(t)),vs=s.getVoices().filter(v=>/^en/i.test(v.lang));const v=vs.find(v=>/natural|premium/i.test(v.name))||vs.find(v=>/enhanced/i.test(v.name))||['Google US English','Samantha','Aaron'].map(n=>vs.find(v=>v.name.startsWith(n))).find(Boolean);if(v)u.voice=v;u.rate=.95;s.speak(u)}catch(e){}};
Voice.stop=()=>{turn++;try{src&&src.stop()}catch(e){}src=null;tail=Promise.resolve();try{speechSynthesis.cancel()}catch(e){}};
Voice.say=(t,add)=>{if(!Voice.on)return;if(!add)Voice.stop();if(!Voice.ready)return old(t);
 ctx=ctx||new(window.AudioContext||webkitAudioContext)();ctx.resume();const n=turn,ps=parts(t),as=ps.map(p=>make(p,n));as.forEach(a=>a.catch(()=>{}));
 tail=tail.then(async()=>{for(let i=0;i<as.length;i++){if(n!=turn)return;let a;try{a=await as[i]}catch(e){if(n==turn)old(ps.slice(i).join(' '));return}await play(a,n);if(n==turn&&i<as.length-1)await new Promise(r=>setTimeout(r,120))}})};
// get a line ready ahead of time so it plays at once
Voice.prep=t=>{if(Voice.on&&Voice.ready)parts(t).forEach(p=>make(p,null).catch(()=>{}))};
Voice.save=()=>{try{localStorage.setItem('xmas-voice',Voice.on);localStorage.setItem('xmas-host',Voice.host)}catch(e){}};
Voice.load=async()=>{if(loading||Voice.ready||!Voice.on||window.PHONE)return;loading=true;try{
 if(!navigator.gpu||!await navigator.gpu.requestAdapter()){status('Using your computer’s voice. Chrome on a laptop gets a better one.');return}
 status('Loading the better voice…');const m=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');
 tts=await m.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'fp32',device:'webgpu',progress_callback:p=>{if(p.status=='progress'&&/onnx/.test(p.file||'')){const n=Math.floor((p.progress||0)/10)*10;if(n!=pct){pct=n;status('Loading the better voice: '+n+'%')}}}});
 await tts.generate('Ready.',{voice:Voice.host});Voice.ready=true;status('')}catch(e){console.warn('voice',e);status('Using your computer’s voice for now.')}finally{loading=false}};
}
