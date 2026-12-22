// v6: busca a versão nova primeiro (rede); só usa a cópia guardada se estiver sem internet
const C='fin-v9';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='fin-libs').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 // checagem de versão: direto na rede, sem cair na cópia guardada
 if(new URL(e.request.url).searchParams.has('ver'))return;
 // bibliotecas com versão fixa (leitor de comprovante): guarda e usa sem internet
 if(e.request.url.startsWith('https://cdn.jsdelivr.net/')){e.respondWith(caches.open('fin-libs').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok||res.type==='opaque')c.put(e.request,res.clone());return res}))));return}
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{if(res.ok||res.type==='opaque'){const cl=res.clone();caches.open(C).then(c=>c.put(e.request,cl))}return res}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
