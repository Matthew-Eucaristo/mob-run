const CACHE = 'mobrun-v37';
const PRECACHE = [
  './',
  './index.html',
  './game3d.js',
  './display.js',
  './rush.webp',
  './boss.webp',
  './ui.css',
  './panels.css',
  './hud.css',
  './scenery.js',
  './scorecard.js',
  './icons.js',
  './fonts/LilitaOne.woff2',
  './fonts/Nunito.woff2',
  './classic.html',
  './game.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './vendor/three.module.min.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('mobrun-') && key !== CACHE).map((key) => caches.delete(key))
  )).then(() => self.clients.claim()));
});

function isShell(url) {
  if (url.origin !== self.location.origin) return false;
  const path = url.pathname;
  if (path.includes('/vendor/')) return false;
  return path.endsWith('.css') || path.endsWith('.js') || path.endsWith('.html') || path.endsWith('.webmanifest') || path.endsWith('/');
}

async function matchLoose(req) {
  return (await caches.match(req)) || caches.match(req, { ignoreSearch: true });
}

function networkFirst(req) {
  return new Promise((resolve) => {
    let done = false;
    const timer = setTimeout(async () => {
      if (done) return;
      const hit = await matchLoose(req);
      if (hit) { done = true; resolve(hit); }
    }, 1200);
    fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
      }
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(res);
    }).catch(async () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      const hit = await matchLoose(req);
      resolve(hit || Response.error());
    });
  });
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true }));
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok) cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith(isShell(url) ? networkFirst(event.request) : cacheFirst(event.request));
});
