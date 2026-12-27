// Service worker: guarda uma cópia completa do app no celular para funcionar sem internet.
// Cada versão (número em versao.js) é baixada inteira antes de entrar no lugar da antiga.
// Seus registros NÃO ficam aqui: ficam no localStorage, que este arquivo nem consegue acessar.
importScripts('versao.js');
const CACHE = 'dario-mandarim-v' + self.VERSAO;
const ARQUIVOS = [
  './', 'index.html', 'style.css', 'manifest.webmanifest', 'versao.js', 'curso.js', 'gravacoes.js', 'cenas.js', 'nuvem.js', 'videos.js', 'pinyin.js', 'dados.js', 'fsrs.js', 'sync.js', 'som.js', 'aula.js', 'voz.js', 'cards.js', 'historia.js', 'hoje.js', 'semana.js', 'app.js',
  'icone-192.png', 'icone-512.png', 'icone-maskable-512.png',
  'sons.bin',
];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' })));
  })());
});
// O app pede a troca quando você toca em "Atualizar"
self.addEventListener('message', (e) => { if (e.data === 'trocar') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('dario-mandarim-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.match(url.origin + url.pathname, { cacheName: CACHE }).then((r) => r || fetch(e.request)));
});