// v12 (ícone preto e prata): busca a versão nova primeiro (rede), mas só espera 0,8 s. Com sinal ruim abre a cópia guardada na hora; a rede continua atrás e troca a cópia para a próxima vez
const C='fin-v12',ESPERA=800;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'].map(u=>new Request(u,{cache:'no-cache'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=='fin-libs').map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 // checagem de versão: direto na rede, sem cair na cópia guardada
 if(new URL(e.request.url).searchParams.has('ver'))return;
 // bibliotecas com versão fixa (leitor de comprovante): guarda e usa sem internet
 if(e.request.url.startsWith('https://cdn.jsdelivr.net/')){e.respondWith(caches.open('fin-libs').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok||res.type==='opaque')c.put(e.request,res.clone());return res}))));return}
 const copia=()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):undefined));
 const vale=r=>r.ok||r.type==='opaque'||r.type==='opaqueredirect';
 const rede=fetch(e.request,{cache:'no-cache'}).then(res=>{if(!(res.ok||res.type==='opaque'))return res;const cl=res.clone();return caches.open(C).then(c=>c.put(e.request,cl)).then(()=>res,()=>res)});
 e.waitUntil(rede.catch(()=>{}));
 e.respondWith(new Promise((ok,no)=>{const t=setTimeout(()=>copia().then(r=>r&&ok(r)),ESPERA);
  // servidor com defeito (erro 500, 404): a cópia guardada vale mais do que a página de erro
  rede.then(r=>{clearTimeout(t);vale(r)?ok(r):copia().then(c=>ok(c||r),()=>ok(r))},er=>{clearTimeout(t);copia().then(r=>r?ok(r):no(er),no)})}))});
