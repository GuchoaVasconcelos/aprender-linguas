const CACHE = 'pepin-v5';
const ARQUIVOS = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'src/app.js', 'src/conta.js', 'src/fala.js', 'src/indexar.js', 'src/lojas.js', 'src/match.js', 'src/review.js', 'src/store.js', 'src/telas-inicio.js', 'src/telas-pratica.js', 'src/ui.js',
  'data/conteudo.json',
  'assets/aprender.svg', 'assets/conversas.svg', 'assets/entrar.svg', 'assets/fases-cel.svg', 'assets/festa.svg', 'assets/gravando.svg', 'assets/hero-pc.svg', 'assets/hero.svg', 'assets/icone.svg', 'assets/inicio.svg', 'assets/jardim.svg', 'assets/lojas.svg', 'assets/nada.svg', 'assets/padaria.svg', 'assets/pc-aprender.svg', 'assets/pc-inicio.svg', 'assets/pc-situacao.svg', 'assets/perfil.svg', 'assets/revisao-tras.svg', 'assets/revisao.svg', 'assets/sem-internet.svg', 'assets/sem-microfone.svg', 'assets/semana.svg', 'assets/sementes.svg', 'assets/fontes/fraunces-latin-700-normal.woff2', 'assets/fontes/fraunces-latin-800-normal.woff2', 'assets/fontes/nunito-latin-600-normal.woff2', 'assets/fontes/nunito-latin-700-normal.woff2', 'assets/fontes/nunito-latin-800-normal.woff2', 'assets/fontes/nunito-latin-900-normal.woff2'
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
