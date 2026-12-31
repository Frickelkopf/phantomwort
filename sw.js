// Offline-Speicher: Netz zuerst, damit Updates ankommen, sonst aus dem Speicher.
const V='phantomwort-068ae861',F=["./", "index.html", "worte.js", "qr.js", "netz.js", "spiel.js", "manifest.webmanifest", "limelight.woff2", "zilla-500.woff2", "zilla-700.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "blau.webp", "karte-b.webp", "karte-bq.webp", "karte-n.webp", "karte-nq.webp", "karte-p.webp", "karte-pq.webp", "karte-r.webp", "karte-rq.webp", "karte-x.webp", "karte-xq.webp", "leder-b.jpg", "leder-g.jpg", "leder-r.jpg", "lupe.webp", "oese.webp", "phantom.webp", "rot.webp", "spur.webp", "taste-breit.webp", "taste-dunkel.webp", "taste.webp", "titel.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('phantomwort-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const alt=()=>caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('./'):undefined)));
  e.respondWith(Promise.race([fetch(e.request),new Promise((_,n)=>setTimeout(n,3000))]).catch(()=>alt().then(r=>r||fetch(e.request))));
});
