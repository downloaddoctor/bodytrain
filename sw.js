'use strict';
const C = 'bt-v21';
const A = [
  './', './index.html', './css/app.css', './manifest.webmanifest', './icon.svg',
  './js/main.js', './js/state.js', './js/data.js', './js/icons.js', './js/audio.js',
  './js/engine.js', './js/views.js', './js/actions.js', './js/coach.js', './js/backup.js', './js/plan.js', './js/stats.js', './js/extras.js',
  'https://unpkg.com/@tailwindcss/browser@4'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => Promise.all(A.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const c = r.clone();
    caches.open(C).then(x => x.put(e.request, c)).catch(() => null);
    return r;
  }).catch(() => caches.match(e.request)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const drink = !!(e.notification.data && e.notification.data.drink);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    if (cs.length) {
      if (drink) cs[0].postMessage({ type: 'DRINK' });
      return cs[0].focus();
    }
    return self.clients.openWindow(drink ? './?drink=1' : './');
  }));
});
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
