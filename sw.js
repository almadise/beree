/* Lecture hors ligne : noyau mis en cache à l'installation, puis chaque page lue. VERSION change à chaque construction. */
var VERSION = 'beree-20261021203519';
var CORE = ["a-propos.html", "credits.html", "hors-ligne.html", "index.html", "mentions-legales.html", "parcours/index.html", "pensees.html", "recherche.html", "manifest.webmanifest", "assets/apercu.js", "assets/chapitre.js", "assets/lecture.js", "assets/pensee.js", "assets/plan.js", "assets/recherche-globale.js", "assets/recherche.js", "assets/style.css", "assets/favicon.svg", "assets/pensees.json", "assets/recherche-index.json"];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () { /* page absente : ignorée */ }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (cles) {
    return Promise.all(cles.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(function (res) {
      var copie = res.clone();
      caches.open(VERSION).then(function (c) { c.put(r, copie); });
      return res;
    }).catch(function () {
      return caches.match(r).then(function (m) { return m || caches.match('hors-ligne.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(r).then(function (m) {
    return m || fetch(r).then(function (res) {
      if (res.ok) { var copie = res.clone(); caches.open(VERSION).then(function (c) { c.put(r, copie); }); }
      return res;
    });
  }));
});
