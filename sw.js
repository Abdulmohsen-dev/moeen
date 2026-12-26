// يفتح «معين» من الجهاز فورًا. الصفحة ترسل رقم نسختها، وإذا فيه أحدث نحفظها ونخبرها تفتحها
const C = "moeen-2", SHELL = ["./", "icon.png", "crops.png", "raghwa.png", "twin.png", "aldrees.png", "logos.js"];
const HOME = new URL("./", self.registration.scope).href;
const fill = c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })));
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(fill)); });
self.addEventListener("activate", e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(x => x !== C);
  await Promise.all(old.map(x => caches.delete(x)));
  await self.clients.claim();
  // نسخة قديمة مفتوحة الحين: نفتح الجديدة مكانها
  if (old.length) for (const w of await self.clients.matchAll({ type: "window" })) w.navigate(HOME + "?u=" + C).catch(() => 0);
})()));
self.addEventListener("message", e => e.waitUntil((async () => {
  const r = await fetch(HOME, { cache: "no-cache" });
  const v = r.ok && /<html[^>]* data-v="(\d+)"/.exec(await r.text());
  if (!v || !e.data || Number(v[1]) <= Number(e.data.v)) return;
  await fill(await caches.open(C));
  e.source.postMessage("new");
})().catch(() => 0)));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), nav = e.request.mode === "navigate";
  const mine = u.origin === location.origin, asset = /^(fonts\.(googleapis|gstatic)\.com|www\.google\.com|is1-ssl\.mzstatic\.com)$/.test(u.hostname);
  if (e.request.method !== "GET" || !(mine || asset)) return;
  const key = nav ? HOME : e.request;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(key);
    if (hit && asset) return hit;
    const net = fetch(nav ? key : e.request, mine ? { cache: "no-cache" } : undefined).then(r => { if (r.ok || r.type === "opaque") c.put(key, r.clone()); return r; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => 0));
    return hit;
  }));
});
