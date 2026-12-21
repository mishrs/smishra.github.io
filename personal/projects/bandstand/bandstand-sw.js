// Retire only the legacy Bandstand worker and its own offline shell.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await caches.delete('bandstand-shell-v1');
  await self.registration.unregister();
})()));