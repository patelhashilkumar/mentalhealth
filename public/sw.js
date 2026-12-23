// Keeps the helplines available offline, and shows notifications.
const CACHE = 'mindwell-1';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request('/offline.html', { cache: 'reload' }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/offline.html')));
});

self.addEventListener('push', e => {
  let n = {};
  try { n = e.data.json(); } catch { /* shown in general terms below */ }
  e.waitUntil(self.registration.showNotification(n.title || 'Someone could use you today', {
    body: n.body || 'Tap to see how you can help.', tag: n.tag, renotify: Boolean(n.tag), requireInteraction: Boolean(n.urgent), data: { url: n.url || '/' },
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.location.origin);
  if (url.origin !== self.location.origin) return;
  e.waitUntil(self.clients.openWindow(url.href));
});
