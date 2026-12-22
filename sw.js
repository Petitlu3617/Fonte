/* Ferro V1 arrêtée : ce service worker nettoie les caches de la V1 puis se retire.
   Le site partage son adresse avec la V2 : ne jamais toucher aux caches « ferro-v2-cache-… ». */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(/^(ferro|fonte)-/.test(k)&&!k.startsWith('ferro-v2-cache-'))await caches.delete(k);
  await self.registration.unregister();
})()));
