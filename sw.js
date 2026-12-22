/* بابا برجر — service worker: تخزين هيكل الموقع والصور عشان يفتح بسرعة وبدون نت. */
var V = "papa-v1";
var SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/app.css?v=1",
  "assets/app.js?v=1",
  "brand/papa-logo.svg",
  "icons/icon-192.png",
  "icons/icon-512.png"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return c.addAll(SHELL).catch(function () {});
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone();
      caches.open(V).then(function (c) { c.put("index.html", copy); });
      return r;
    }).catch(function () { return caches.match("index.html"); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (r) {
      if (r && r.status === 200 && r.type === "basic") {
        var copy = r.clone();
        caches.open(V).then(function (c) { c.put(req, copy); });
      }
      return r;
    }).catch(function () { return hit; });
  }));
});
