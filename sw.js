"use strict";
// Only cache a public offline notice. Never cache auth, config, participant data or API requests.
const CACHE='kkn67-offline-v11';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.add('./offline.html')).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kkn67-offline-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate'&&new URL(e.request.url).origin===self.location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match('./offline.html')));});
