/* يجعل الموقع يعمل دون إنترنت. يحفظ ملفات الموقع كلها نسخة واحدة، ويعرضها فورًا،
   ثم يسأل عن الجديد بعد فتح الصفحة. فإذا تغير أي ملف حفظ النسخة الجديدة كاملة وأخبر الصفحة.
   لا يحتاج إلى تعديل عند نشر تحديث: قائمة الملفات تُقرأ من index.html وstyle.css. */
const P = 'meerath-', OK = '/__ok', ROOT = new URL('./', self.location).href;
const current = async () => { for (const k of (await caches.keys()).filter((x) => x.startsWith(P)).reverse()) { const c = await caches.open(k); if (await c.match(OK)) return [k, c]; } return []; };
const load = async (u) => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok || r.redirected) throw new Error(u); return r; };
const local = (t, re, base) => [...t.matchAll(re)].map((m) => new URL(m[1], base)).filter((u) => u.href.startsWith(ROOT) && u.href.split('#')[0] !== ROOT).map((u) => u.href.split('#')[0]);

async function refresh() {
  const got = new Map(), add = async (u) => { if (!got.has(u)) { got.set(u, null); got.set(u, await load(u)); } return got.get(u); };
  const html = await (await add(ROOT)).clone().text(), files = [...new Set(local(html, /(?:src|href)="([^"]+)"/g, ROOT))];
  await Promise.all(files.map(add));
  for (const f of files) if (/\.css$/.test(f)) await Promise.all(local(await got.get(f).clone().text(), /url\(["']?([^"')]+)/g, f).map(add)); else if (/\.webmanifest$/.test(f)) await Promise.all(JSON.parse(await got.get(f).clone().text()).icons.map((i) => add(new URL(i.src, f).href)));
  // اسم النسخة بصمة محتواها، فلا تتغير إلا بتغير ملف
  const sums = await Promise.all([...got.keys()].sort().map(async (u) => u + [...new Uint8Array(await crypto.subtle.digest('SHA-256', await got.get(u).clone().arrayBuffer()))].join()));
  const name = P + [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sums.join())))].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
  const [old] = await current(); if (old === name) return;
  const c = await caches.open(name); for (const [u, r] of got) await c.put(u, r); await c.put(OK, new Response('1'));
  for (const k of await caches.keys()) if (k.startsWith(P) && k !== name) await caches.delete(k);
  if (old) for (const w of await self.clients.matchAll()) w.postMessage('new');
}
let busy; const check = () => busy || (busy = refresh().finally(() => { busy = null; }));

self.addEventListener('install', (e) => e.waitUntil(check().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => { if (e.data === 'check') e.waitUntil(check().catch(() => {})); });
self.addEventListener('fetch', (e) => { const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !u.href.startsWith(ROOT) || u.pathname.endsWith('/sw.js')) return;
  const key = u.href.split(/[?#]/)[0].replace(/index\.html$/, '');
  e.respondWith((async () => { const [, c] = await current(); return (c && await c.match(key)) || fetch(q); })()); });
