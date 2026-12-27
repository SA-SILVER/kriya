// Keeps a full copy of the app on the device, so it works without internet.
// A new version is downloaded in the background and takes over only when the parent taps "update".
const VERSION = 'hagina-2.1';
const FILES = ['./', './index.html', './backup.js', './manifest.json', './changelog.json', './icon-192.png', './icon-512.png', './audio/guide.mp3', './audio/praise.mp3', './audio/syl1.mp3', './audio/syl2.mp3', './audio/syl3.mp3', './audio/vow.mp3', './audio/words1.mp3', './audio/words2.mp3', './audio/words3.mp3', './audio/intro.mp3', './audio/worlds.mp3', './audio/sent1.mp3', './audio/sent2.mp3', './audio/names.mp3', './audio/signs.mp3', './audio/guide2.mp3', './audio/worlds2.mp3', './audio/letters2.mp3', './audio/signs2.mp3', './audio/quest.mp3', './audio/words4.mp3', './audio/words5.mp3'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))));
self.addEventListener('message', e => { if (e.data === 'skip-waiting') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('hagina-') && k !== VERSION) await caches.delete(k); // other apps share this address
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== 'GET' || url.pathname.endsWith('/version.json')) return; // version.json: always from the server
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, {ignoreSearch: true})).then(r => r || fetch(e.request)));
});
