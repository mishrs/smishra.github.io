// Retire only the old shell. Leave personal charts and backups intact.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('songbook-shell-'))await caches.delete(name);
 await self.registration.unregister();
})()));