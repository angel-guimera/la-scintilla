// Serveix el vídeo xifrat a trossos: el desxifra al vol i respon peticions de rang, com un servidor normal.
let K=null,F=null;const MEM=new Map();
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{e.waitUntil((async()=>{const c=await caches.open('scintilla-k');await c.put('k',new Response(JSON.stringify(e.data)));await posa(e.data);e.ports[0]?.postMessage('ok')})())});
async function posa(d){K=await crypto.subtle.importKey('raw',new Uint8Array(d.k),'AES-GCM',false,['decrypt']);F=d.f}
async function clau(){if(!K){const r=await (await caches.open('scintilla-k')).match('k');if(r)await posa(await r.json())}return !!K}
async function tros(f,i){const n=f.id+'/'+String(i).padStart(4,'0');if(MEM.has(n)){const p=MEM.get(n);MEM.delete(n);MEM.set(n,p);return p}
 const p=(async()=>{const r=await fetch('m/'+n+'.bin');if(!r.ok)throw new Error(r.status);const b=new Uint8Array(await r.arrayBuffer());return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:new TextEncoder().encode(n)},K,b.subarray(12)))})();
 MEM.set(n,p);p.catch(()=>MEM.delete(n));while(MEM.size>8)MEM.delete(MEM.keys().next().value);return p}
self.addEventListener('fetch',e=>{const m=new URL(e.request.url).pathname.match(/\/veure\/([a-z0-9]+)\.mp4$/);if(m)e.respondWith(serveix(m[1],e.request))});
async function serveix(id,rq){try{if(!await clau())return new Response('',{status:403});const f=F[id];if(!f)return new Response('',{status:404});
 const g=/bytes=(\d*)-(\d*)/.exec(rq.headers.get('range')||''),H={'Content-Type':f.tipus,'Accept-Ranges':'bytes','Cache-Control':'no-store'};
 let a=0,b=f.mida-1;if(g){if(g[1]===''){a=Math.max(0,f.mida-+g[2])}else{a=+g[1];if(g[2]!=='')b=Math.min(b,+g[2])}if(a>b)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+f.mida}})}
 const i0=Math.floor(a/f.t),i1=Math.floor(b/f.t);let i=i0;
 const body=new ReadableStream({async pull(c){try{if(i>i1){c.close();return}const d=await tros(f,i),s=i*f.t;if(i<i1)tros(f,i+1).catch(()=>{});c.enqueue(d.slice(Math.max(0,a-s),Math.min(d.length,b+1-s)));i++}catch(x){c.error(x)}}},{highWaterMark:1});
 H['Content-Length']=String(b-a+1);if(g)H['Content-Range']=`bytes ${a}-${b}/${f.mida}`;return new Response(body,{status:g?206:200,headers:H})}catch(x){return new Response('',{status:500})}}
