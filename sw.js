// Без интернета: сначала сеть, нет сети - сохранённая копия. Прогноз с чужого сайта не трогаем, его помнит js/pogoda.js
const KESH = 'sad-10';
const YADRO = ['./', 'teplica/', 'komnatnye/', 'semena/', 'teplica/semena/', 'css/style.css', 'js/app.js', 'js/cifry.js', 'js/kalendar.js', 'js/komnatnye.js', 'js/luna.js', 'js/mesta.js', 'js/pogoda.js', 'js/razmetka.js', 'js/semena.js', 'js/shema.js', 'js/sroki.js', 'js/stranica.js', 'js/uchastok.js',
  'dannye/moskva.json', 'shrifty/onest-cyrillic-wght-normal.woff2', 'shrifty/onest-latin-wght-normal.woff2', 'manifest.webmanifest', 'ikonki/ikonka.svg'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(KESH).then((k) => k.addAll(YADRO.map((u) => new Request(u, { cache: 'no-cache' })))));
});
self.addEventListener('activate', (e) =>
  e.waitUntil(caches.keys().then((K) => Promise.all(K.filter((k) => k !== KESH).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const z = e.request;
  if (z.method !== 'GET' || new URL(z.url).origin !== location.origin) return;
  e.respondWith(
    fetch(z, { cache: 'no-cache' })
      .then((o) => {
        if (o.ok) { const kopiya = o.clone(); caches.open(KESH).then((k) => k.put(z, kopiya)); }
        return o;
      })
      // страницу ещё не открывали: уводим на главную, а не отдаём её по чужому адресу - там не сойдутся пути к стилям
      .catch(async () => (await caches.match(z, { ignoreSearch: true })) ?? (z.mode === 'navigate' ? Response.redirect(self.registration.scope) : Response.error())));
});
