// نسخة عرض التصميم فقط: تفتح الرئيسية ودرس الفروض، ويُحذف هذا الملف عند التعميم
(function () {
  try { if (!localStorage.getItem('meerath.done')) localStorage.setItem('meerath.done', JSON.stringify(['irth', 'mawani', 'tarika'])); } catch (e) {}
  var t = document.createElement('div'), h; t.id = 'demo'; t.setAttribute('role', 'status'); document.body.appendChild(t);
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (!a || /^#(home|furud|main)$/.test(a.getAttribute('href'))) return; e.preventDefault();
    t.textContent = 'هذا العرض للرئيسية ودرس الفروض فقط.'; t.className = 'on'; clearTimeout(h); h = setTimeout(function () { t.className = ''; }, 2600); }, true);
})();
