// Service worker: necessário para notificações no Android e para instalar como app.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (url) return self.clients.openWindow(url);
    if (all.length) return all[0].focus();
    return self.clients.openWindow('./');
  })());
});
