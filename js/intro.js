// شاشة الشعار: مرة واحدة في كل زيارة، وعلى الرئيسية فقط، وأسرع لمن بدأ الدروس
(function () { var h = location.hash, c = 'intro'; if (h && h !== '#home') return;
  try { if (sessionStorage.getItem('meerath.intro')) return; sessionStorage.setItem('meerath.intro', 1); if ((localStorage.getItem('meerath.done') || '[]').length > 2) c += ' quick'; } catch (e) {}
  document.documentElement.className = c; })();
