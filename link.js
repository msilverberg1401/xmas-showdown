// Carries small encrypted messages between the TV and the phones through two free public MQTT relays.
// Messages are scrambled with a key made from the room code. That keeps casual eyes out; it is party-game privacy, not a vault.
const params=new URLSearchParams(location.search);
// a code in the link joins that room; a phone with no code gets the room code screen; anything else is the TV
window.PHONE=/^[A-Z]{4}$/i.test(params.get('r')||'')?params.get('r').toUpperCase():!params.has('tv')&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600?'?':null;
const RELAYS=location.hostname=='localhost'?['ws://localhost:8899']:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
function Link(room,host,onMsg,onStatus){
 if(!room){try{room=localStorage.getItem('xmas-room')}catch(e){}
  if(!room||!/^[A-Z]{4}$/.test(room)){const a='ABCDEFGHJKMNPQRSTUVWXYZ';room=[...crypto.getRandomValues(new Uint32Array(4))].map(b=>a[b%23]).join('');try{localStorage.setItem('xmas-room',room)}catch(e){}}}
 const L={code:room,status:'Connecting…',up:0},enc=new TextEncoder(),seen=new Set(),queue=[],cs=[];let key,base,seq=Date.now();
 const setup=(async()=>{const h=await crypto.subtle.digest('SHA-256',enc.encode('xmas-key-'+room));key=await crypto.subtle.importKey('raw',h,'AES-GCM',false,['encrypt','decrypt']);
  const t=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('xmas-room-'+room)));base='xmas-showdown/'+[...t.slice(0,12)].map(b=>b.toString(16).padStart(2,'0')).join('')})();
 const out=()=>base+(host?'/tv':'/ph'),inn=()=>base+(host?'/ph':'/tv');
 L.send=o=>{o={...o,n:++seq,u:Math.random().toString(36).slice(2)};
  setup.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o)))),b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);
   cs.forEach(x=>x.connected&&x.publish(out(),b,{qos:0}))}).catch(()=>{})};
 const got=async b=>{try{b=new Uint8Array(b);const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))));if(seen.has(o.u))return;seen.add(o.u);if(seen.size>3000)seen.clear();onMsg(o)}catch(e){}};
 const stat=()=>{L.up=cs.filter(c=>c.connected).length;L.status=L.up?'Ready for phones':'Connecting…';onStatus&&onStatus(L)};
 setup.then(()=>{if(!window.mqtt){L.status='Phones can’t connect right now. Refresh to try again.';onStatus&&onStatus(L);return}
  RELAYS.forEach(u=>{const c=mqtt.connect(u,{reconnectPeriod:2000,connectTimeout:8000,keepalive:20});cs.push(c);
   c.on('connect',()=>c.subscribe(inn(),()=>{stat();if(host)L.send({who:1});else onStatus&&onStatus(L,true)}));c.on('close',stat);c.on('error',()=>{});c.on('message',(_,b)=>got(b))})})
  .catch(()=>{L.status='Phones need a secure (https) page.';onStatus&&onStatus(L)});
 return L}
