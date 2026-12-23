const CACHE = 'pepin-v2';
const ARQUIVOS = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'src/app.js', 'src/store.js', 'src/fala.js', 'src/match.js', 'src/review.js', 'src/views.js',
  'data/conteudo.json', 'assets/hero.svg', 'assets/hero-pc.svg', 'assets/conversas.svg', 'assets/perfil.svg', 'assets/icone.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((chaves) => Promise.all(chaves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copia));
        return r;
      })
      .catch(() => caches.match(e.request))
  );
});
