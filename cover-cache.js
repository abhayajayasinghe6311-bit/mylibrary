const CACHE='enchanted-cover-images-v1';
const HOSTS=new Set(['covers.openlibrary.org','adalyngraceauthor.com','images.gr-assets.com','i.gr-assets.com','covers.bksh.co','cdn.hachette.com.au','cdn.penguin.co.uk','images.harpercollins.com','mpd-biblio-covers.imgix.net','books.google.com','books.googleusercontent.com','images.penguinrandomhouse.com','res.cloudinary.com']);
function allowed(r){try{let u=new URL(r.url);return r.method==='GET'&&r.destination==='image'&&u.protocol==='https:'&&HOSTS.has(u.hostname)&&(u.hostname!=='books.google.com'||u.pathname==='/books/content')}catch{return false}}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(let k of await caches.keys())if(k.startsWith('enchanted-cover-images-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(!allowed(e.request))return;
let write=Promise.resolve();const response=(async()=>{let c;try{c=await caches.open(CACHE);let hit=await c.match(e.request);if(hit)return hit}catch{}let r=await fetch(e.request);if(c&&(r.ok||r.type==='opaque')){let copy=r.clone();write=(async()=>{try{await c.put(e.request,copy);let keys=await c.keys();for(let k of keys.slice(0,Math.max(0,keys.length-400)))await c.delete(k)}catch{}})()}return r})();e.respondWith(response);e.waitUntil(response.then(()=>write).catch(()=>{}))});
self.addEventListener('message',e=>{if(e.data?.type==='forget-cover'&&typeof e.data.url==='string')e.waitUntil(caches.open(CACHE).then(c=>c.delete(e.data.url)).catch(()=>{}))});
