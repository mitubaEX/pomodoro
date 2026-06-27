// Service Worker for Pomodoro PWA.
//
// 検証手順 (iOS 安定性回帰防止):
// - iOS Safari でホーム画面に追加 → アプリを完全終了 → 再起動して開けること
// - DevTools / Web Inspector で start_url のレスポンスが 200 (リダイレクトなし) であること
// - Application > Cache Storage の名前が下の CACHE と一致し、古い世代は activate で消えること
//
// 設計メモ:
// - HTML / navigation は network-first。古い index.html による白画面を防ぐ。
// - 静的アセット (manifest / icons) のみキャッシュ可。install 時は cache.addAll を使わず、
//   個別 fetch → cleanResponse → cache.put にして redirected response を保存させない。
// - Service Worker から redirected: true の Response を返すと iOS で
//   "response served by service worker has redirections" になり PWA が起動不能になる。

const CACHE = 'pomodoro-v3';
const ASSETS = [
  './manifest.webmanifest',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
];

async function cleanResponse(res) {
  if (!res) return res;
  if (!res.redirected && res.type !== 'opaqueredirect') return res;
  const body = await res.blob();
  return new Response(body, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
  });
}

async function fetchAndCache(cache, url) {
  const res = await fetch(url, { redirect: 'follow', cache: 'no-cache' });
  if (!res || !res.ok) return;
  const clean = await cleanResponse(res);
  await cache.put(url, clean);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(ASSETS.map((url) => fetchAndCache(cache, url).catch(() => {})));
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Navigation (HTML) は network-first。失敗時のみ cached index.html へフォールバック。
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req, { redirect: 'follow', cache: 'no-cache' });
        const clean = await cleanResponse(res);
        if (clean && clean.ok) {
          const cache = await caches.open(CACHE);
          cache.put('./index.html', clean.clone()).catch(() => {});
        }
        return clean;
      } catch (_) {
        const cache = await caches.open(CACHE);
        const cached = await cache.match('./index.html');
        return cached || Response.error();
      }
    })());
    return;
  }

  // 静的アセットは cache-first。新規取得時のみ cleanResponse を通して保存。
  event.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    try {
      const res = await fetch(req, { redirect: 'follow' });
      const clean = await cleanResponse(res);
      if (clean && clean.ok && (req.url.startsWith(self.location.origin))) {
        const cache = await caches.open(CACHE);
        cache.put(req, clean.clone()).catch(() => {});
      }
      return clean;
    } catch (_) {
      return Response.error();
    }
  })());
});
