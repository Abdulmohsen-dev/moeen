// يفتح «معين» من الجهاز فورًا، ثم يجلب النسخة الأحدث في الخلفية للمرة الجاية
const C = "moeen-1", SHELL = ["./", "icon.png", "crops.png", "raghwa.png", "logos.js"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), nav = e.request.mode === "navigate";
  const mine = u.origin === location.origin, asset = /^(fonts\.(googleapis|gstatic)\.com|www\.google\.com|is1-ssl\.mzstatic\.com)$/.test(u.hostname);
  if (e.request.method !== "GET" || !(mine || asset)) return;
  const key = nav ? new URL("./", self.registration.scope).href : e.request;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(key);
    if (hit && asset) return hit;
    const net = fetch(nav ? key : e.request, mine ? { cache: "no-cache" } : undefined).then(r => { if (r.ok || r.type === "opaque") c.put(key, r.clone()); return r; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => 0));
    return hit;
  }));
});
