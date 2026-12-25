// Retire previous subdirectory installations without touching game saves.
self.oninstall = event => event.waitUntil(self.skipWaiting());
self.onactivate = event => event.waitUntil((async () => {
  const scope = self.registration.scope;
  const prefix = 'pixi:' + new URL(scope).pathname + ':';
  await self.clients.claim();
  await self.registration.unregister();
  for (const key of await caches.keys()) if (key.startsWith(prefix)) await caches.delete(key);
  for (const client of await self.clients.matchAll({type:'window'})) {
    if (client.url.startsWith(scope)) await client.navigate(new URL('../',scope).href);
  }
})());
