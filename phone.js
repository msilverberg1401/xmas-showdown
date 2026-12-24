// The phone screen. It draws whatever the TV sends and sends back taps and text.
if(window.PHONE){
const root=document.getElementById('app'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
document.title='Christmas Eve phone';document.body.classList.add('phone');
const st=document.createElement('style');st.textContent=`
#app.ph{display:flex;flex-direction:column;justify-content:center;gap:18px;min-height:100dvh;text-align:center;font-size:24px;padding:20px max(20px,5vw)}
.ph h1{font-size:clamp(30px,8.6vw,48px)}.ph button{width:100%;min-height:76px;font-size:28px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.ph input{font-size:28px;min-height:76px;text-align:center}.ph form{display:grid;gap:12px;width:100%;margin:0}
.ph .buzz{aspect-ratio:1;width:min(78vw,52vh);margin:auto;border-radius:50%;background:#c42a3f;color:#fff;font:400 clamp(40px,13vw,72px)/1 "Lilita One",Impact,sans-serif;border:10px solid #fff;box-shadow:0 14px 0 #0a3431}
.ph .buzz:active{transform:translateY(10px);box-shadow:0 4px 0 #0a3431}.ph .opts{display:grid;gap:10px}.ph .hot{background:var(--glow);color:var(--ink);border-radius:20px;padding:30px 14px}
.ph .off{background:#fff;color:var(--ink);border-radius:12px;padding:8px}`;document.head.append(st);root.className='ph';
if(window.PHONE=='?'){root.innerHTML='<h1>Enter the room code</h1><p>It’s on the TV</p><form id="cf"><input id="cd" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Room code" style="text-transform:uppercase;letter-spacing:.3em;font-size:36px"><button class="go">Join</button></form><p id="ce" role="status"></p><p><a href="?tv" style="color:#fff">Run the TV from this phone instead</a></p>';
root.querySelector('#cf').onsubmit=e=>{e.preventDefault();const v=root.querySelector('#cd').value.trim().toUpperCase();if(/^[A-Z]{4}$/.test(v))location.href='?r='+v;else root.querySelector('#ce').textContent='The code is four letters.'}}
else{
let id,name='';try{id=localStorage.getItem('xmas-id');name=localStorage.getItem('xmas-name')||''}catch(e){}
if(!id){id=[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('xmas-id',id)}catch(e){}}
let edit='',V={k:'load'},last=0,heard=0,up=0;
const hi=()=>K.send({a:'hi',id,name});
const draw=()=>{const nm=root.querySelector('#nm'),typed=nm?.value,foc=document.activeElement===nm&&nm;const old=root.querySelector('input'),keep=old&&old.dataset.q===String(V.q)&&!old.dataset.sent?old.value:'';
 const head=`<h1>${esc(V.t)}</h1>${V.s?`<p>${esc(V.s)}</p>`:''}`,off=up?'':'<p class="off">Reconnecting…</p>';
 root.innerHTML=off+({
 load:()=>'<h1>Finding the TV…</h1><p>Looking for room '+esc(window.PHONE)+'. Keep the game open on the big screen.</p><p><a href="?" style="color:#fff">Wrong code?</a></p>',
 name:()=>`<h1>Join the game</h1><form id="nf"><input id="nm" maxlength="14" autocomplete="off" aria-label="Your name" placeholder="Your name" value="${esc(name)}"><button class="go">Join</button></form>`,
 wait:()=>V.hot?`<div class="hot">${head}</div>`:head,
 buzz:()=>head+'<button class="buzz" id="bz">Buzz</button>',
 pick:()=>head+`<div class="opts">${V.o.map(o=>`<button data-v="${esc(o[0])}">${esc(o[1])}</button>`).join('')}</div>`,
 role:()=>head+'<button id="peek" class="go">Hold to peek</button><p id="rl" style="min-height:4.5em"></p>',
 num:()=>head+'<form id="af"><input id="an" type="number" inputmode="numeric" step="any" aria-label="Your number"><button class="go">Lock it in</button></form>',
 text:()=>V.a&&edit!==V.q?`<h1>Locked in!</h1><div class="hot"><h1>${esc(V.a)}</h1></div><p>Look up at the TV.</p><button id="ed">Change my answer</button>`:head+'<form id="af"><input id="an" maxlength="60" autocomplete="off" autocorrect="on" enterkeyhint="send" placeholder="Type here" aria-label="Your answer"><button class="go">Send</button></form>'}[V.k]||(()=>''))();
 const m=root.querySelector('#nm');if(m&&typed!=null){m.value=typed;if(foc)m.focus()}
 const n=root.querySelector('#an');if(n){n.dataset.q=String(V.q);n.value=keep}
 const p=root.querySelector('#peek'),r=root.querySelector('#rl');if(p){p.onpointerdown=()=>r.textContent=V.x;p.onpointerup=p.onpointerleave=p.onpointercancel=()=>r.textContent='';p.oncontextmenu=e=>e.preventDefault();p.onkeydown=e=>{if(e.key==' '||e.key=='Enter')r.textContent=V.x};p.onkeyup=()=>r.textContent=''}};
const go=v=>K.send({a:'do',id,v,q:V.q});
root.addEventListener('pointerdown',e=>{if(e.target.id=='bz'){go(1);navigator.vibrate?.(60)}});
root.addEventListener('click',e=>{if(e.target.id=='bz'&&e.detail===0)go(1);if(e.target.id=='ed'){edit=V.q;draw();const n=root.querySelector('#an');n.value=V.a;n.focus();return}const b=e.target.closest('[data-v]');if(b){root.querySelectorAll('[data-v]').forEach(x=>x.disabled=true);go(b.dataset.v);setTimeout(hi,1500)}});
root.addEventListener('submit',e=>{e.preventDefault();if(e.target.id=='nf'){const v=root.querySelector('#nm').value.trim();if(!v)return;name=v;try{localStorage.setItem('xmas-name',v)}catch(x){}V={k:'load'};draw();joined=1;hi();return}
 const n=root.querySelector('#an');if(n.value.trim()){go(n.value.trim());n.dataset.sent=1;n.blur();if(edit===V.q){edit='';if(V.a)draw()}}});
let joined=!!name;
const K=Link(window.PHONE,false,m=>{if(m.who){if(joined)hi();return}if(m.to!==id||m.n<last)return;last=m.n;heard=1;const j=JSON.stringify(m.v);if(j!==JSON.stringify(V)){if(m.v.k=='name')joined=0;const b=m.v.hot;V=m.v;draw();if(b)navigator.vibrate?.([80,60,80])}else root.querySelectorAll('[disabled]').forEach(x=>x.disabled=false)},(l,fresh)=>{const u=l.up;if(!!u!==!!up){up=u;draw()}if(fresh&&joined)hi()});
if(!joined)V={k:'name'};draw();
setInterval(()=>{if(joined&&(V.k=='load'||!heard))hi()},3000);setInterval(()=>joined&&hi(),15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(joined)hi();lock()}});
const lock=()=>navigator.wakeLock?.request('screen').catch(()=>{});root.addEventListener('click',lock,{once:true});
}
}
