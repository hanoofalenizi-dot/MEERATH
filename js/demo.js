// نسخة عرض التصميم فقط: تفتح الرئيسية ودرسين، ويُحذف هذا الملف عند التعميم
(function () {
  try { if (localStorage.getItem('meerath.done') === '["irth","mawani","tarika"]') localStorage.removeItem('meerath.done'); } catch (e) {}
  var t = document.createElement('div'), h; t.id = 'demo'; t.setAttribute('role', 'status'); document.body.appendChild(t);
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href]'); if (!a || /^#(home|irth|furud|main)$/.test(a.getAttribute('href'))) return; e.preventDefault();
    t.textContent = 'يفتح في هذا العرض: الرئيسية، والدرس الأول، ودرس الفروض.'; t.className = 'on'; clearTimeout(h); h = setTimeout(function () { t.className = ''; }, 2600); }, true);
})();
