// العمل دون إنترنت (sw.js)، على الموقع المنشور وعند التجربة المحلية فقط
(function () { var n = navigator.serviceWorker, home = new URL(document.querySelector('[rel=canonical]').href).origin; if (!n || location.origin !== home && location.hostname !== 'localhost') return;
  var bar = document.getElementById('upd'), last = 0, check = function () { if (Date.now() - last > 6e5) { last = Date.now(); n.ready.then(function (r) { if (r.active) r.active.postMessage('check'); }); } };
  n.addEventListener('message', function (e) { if (e.data === 'new') bar.hidden = false; }); bar.querySelector('button').onclick = function () { location.reload(); };
  addEventListener('load', function () { var had = n.controller; n.register('sw.js').then(function () { if (had) check(); }).catch(function () {}); }); document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); }); })();
