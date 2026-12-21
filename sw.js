const CACHE_NAME = 'insectarium-iphone-v37';
const APP_SHELL = [
  './', './index.html', './styles.css?v=34', './manifest.webmanifest',
  './src/app.js', './src/piano-roll.js', './src/piano-roll-ui.js', './src/piano-roll-scheduler.js', './src/i18n.js', './src/quick-help.js', './src/djeridung.js', './src/djeridung-ui.js', './src/palette.js', './manual.html', './src/audio.js', './src/granular-layer.js', './src/core.js', './src/music-theory.js', './src/presets.js', './src/storage.js', './src/recorder-worklet.js', './src/mic-capture.js', './src/mic-recorder-worklet.js', './src/rhythm-studies.js',
  './src/mixer-fx.js', './src/mixer-fx-audio.js', './src/mixer-fx-ui.js', './src/mixer-source-registry.js', './src/limiter-core.js', './src/limiter-worklet.js', './src/peak-meter.js',
  './src/drums.js', './src/drum-editor.js', './src/drum-kit.js', './src/drum-audio.js', './src/bioacoustics.js', './src/bioacoustic-audio.js', './src/sound-banks.js',
  './icon-180.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response && response.ok && response.type === 'basic') {
      const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  }).catch(() => caches.match('./index.html'))));
});
