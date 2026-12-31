const CACHE = 'lines-v344';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
  "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/lines/LineSegments2.js",
  "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/lines/LineSegmentsGeometry.js",
  "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/lines/LineMaterial.js"
];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// only clear old Lines caches: other apps share this domain
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('lines-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const save = res => { if (res.ok && !new URL(req.url).searchParams.has('place')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
  const cached = () => caches.open(CACHE).then(c => c.match(req, {ignoreSearch: true}));
  if (new URL(req.url).origin === location.origin)   // own files: newest first, cache when offline
    e.respondWith(fetch(req).then(save).catch(cached));
  else if (req.url.startsWith('https://cdn.jsdelivr.net/npm/three@0.160.0/'))                 // pinned library: cache first
    e.respondWith(cached().then(hit => hit || fetch(req).then(save)));
});
