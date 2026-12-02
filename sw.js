/* sugarbit Service Worker
   画像やアイコンを差し替えたときは VERSION を上げてください（古いキャッシュが消えます） */
const VERSION = 'v2';
const CACHE = `sugarbit-${VERSION}`;

/* 最初にキャッシュしておくファイル（オフラインでもページが開くように） */
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.ico',
  './favicon.svg',
  './apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './img/jacket-1000.jpg'
];

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const AUDIO_EXT = /\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('sugarbit-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* 音源はキャッシュしない（シーク時のRangeリクエストに対応するため、常にネットワークから） */
  if (req.headers.has('range') || AUDIO_EXT.test(url.pathname)) return;

  /* ページ本体：ネットワーク優先（更新をすぐ反映）、オフライン時はキャッシュ */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  /* 同じサイトの画像など・Google Fonts：キャッシュを先に返し、裏で更新 */
  if (url.origin === self.location.origin || FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(
      caches.open(CACHE).then(cache =>
        cache.match(req).then(cached => {
          const network = fetch(req)
            .then(res => {
              if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || network;
        })
      )
    );
  }
});
