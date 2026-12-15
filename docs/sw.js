const CACHE = 'receiver-v1';
const SHELL = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  switch (req.method){
    case "GET":
      if (req.mode === 'navigate') {
        /* параметры ?title&text&url остаются в адресе страницы и офлайн */
        e.respondWith(fetch(req).catch(() => caches.match('./index.html')));
        return;
      }
      e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
      return;
    case "POST":
      e.respondWith(
        e.request.formData().then((formData) => {
          // formData.get("file") — shared-файл
          return new Response("OK", {status: 200, headers: { "Content-Type": "text/plain; charset=utf-8"}});
        })
      );
      break;
    default:
      return;
  }
});
