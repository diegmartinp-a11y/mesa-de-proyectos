// Mesa de proyectos · página para anotar desde el celular. Este archivo hace que la página abra sin señal: guarda en el teléfono
// la página y lo poco que usa (su letra, su icono). No guarda apuntes: esos viven en el almacén de la página, en el teléfono.
// «__HUELLA__» cambia con cada versión de la página: al publicar una nueva, el teléfono la baja y suelta la anterior.
var CACHE = "mesa-anotar-e2faa38ea1";
var ARCHIVOS = ["./", "manifest.webmanifest", "icono-192.png", "Urbanist-400.ttf", "Urbanist-600.ttf"];

self.addEventListener("install", function (ev) {
  ev.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(ARCHIVOS.map(function (u) { return new Request(u, { cache: "reload" }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(caches.keys().then(function (nombres) {
    return Promise.all(nombres.filter(function (n) { return n.indexOf("mesa-anotar-") === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (ev) {
  var pide = ev.request;
  if (pide.method !== "GET" || new URL(pide.url).origin !== self.location.origin) return;
  ev.respondWith(caches.match(pide, { ignoreSearch: true }).then(function (guardado) {
    if (guardado) return guardado;
    return fetch(pide).catch(function () {
      if (pide.mode === "navigate") return caches.match("./");   // sin señal, cualquier entrada lleva a la página
      return Response.error();
    });
  }));
});
