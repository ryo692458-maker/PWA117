const CACHE_NAME = 'kaix-uh-v10.5-ex';
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// インストール時にキャッシュを保存
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
  // 新しいバージョンがあれば即座に待機状態をスキップ
  self.skipWaiting();
});

// アクティベート時に古いバージョンのキャッシュを完全消去
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  // 即座に新しいService Workerに制御を移す
  self.clients.claim();
});

// ネットワークファースト戦略（常に最新を取りに行き、ダメならキャッシュを使う）
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // ネットワーク通信が成功したら、最新データをキャッシュに上書き保存して返す
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        // 電波がない（オフライン）時やエラー時はキャッシュから返す
        return caches.match(event.request);
      })
  );
});
