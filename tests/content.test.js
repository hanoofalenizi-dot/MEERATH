// يشغل بـ: node tests/content.test.js [ملف quran.json] — يفحص الأمثلة والآيات وبنية الدروس
const K = require('../js/engine.js'), fs = require('fs'), path = require('path'), assert = require('assert');
const src = ['lessons', 'lessons-more', 'trees'].map((f) => fs.readFileSync(path.join(__dirname, '../js/' + f + '.js'), 'utf8')).join('\n');
const { LESSONS, HEIR_TREES, FARD_TREES, pick, V } = new Function('module', src + '\nreturn { LESSONS, HEIR_TREES, FARD_TREES, pick, V };')(undefined);
const strip = (s) => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[ٱأإآا]/g, '').replace(/[ىئي]/g, 'ي').replace(/ؤ/g, 'و').replace(/ء/g, '').replace(/\s+/g, ' ').trim();
LESSONS.forEach((l, i) => assert(!i || l.stage >= LESSONS[i - 1].stage, 'ترتيب المراحل: ' + l.id));
let cases = 0, ay = 0; const Q = process.argv[2] && strip(require(require('path').resolve(process.argv[2])).flatMap((s) => s.verses.map((v) => v.text)).join(' '));
for (const l of LESSONS) { for (const q of l.quiz) assert(q[1][q[2]] && q[3], q[0]);
  for (const b of l.body) { if (b.case) { const r = K.solve(b.case, b.opt); cases++; assert.equal(r.heirs.reduce((a, h) => a + h.allS, 0), r.musahh); }
    if (b.jadwal) b.jadwal.cols.forEach((c, i) => assert(Math.abs(b.jadwal.rows.reduce((a, r) => a + (+r[i + 2] || 0), 0) - c.v) < 1e-9, l.id + ' ' + b.jadwal.cap + ' ' + c.l));
    if (b.munas) { const m = b.munas, g = K.gcd(m.d, m.m2), J = m.m1 * m.m2 / g; assert.equal(m.rows.reduce((a, r) => a + (r[3] ? 0 : r[1] * m.m2 / g + r[2] * m.d / g), 0), J); } } 
  for (const m of JSON.stringify(l).matchAll(/﴿([^﴾]+)﴾|"ayah":"([^"]+)"/g)) { ay++; if (Q) assert(Q.includes(strip(m[1] || m[2])), m[0]); } }
// كل حال في مشجرات الورثة يطابق ما يحسبه المحرك في مثاله
const KEY = { gm: 'mm', mat: 'mb', rest: 'fn' }; let st = 0;
for (const h of HEIR_TREES) for (const s of h.states) { st++; const r = K.solve(s.x, s.o), k = h.id === 'rest' ? (s.k === 'b' ? 'fu' : 'fn') : KEY[h.id] || h.id, me = r.heirs.find((x) => x.key === k);
  assert(me, h.t + s.s); const want = { النصف: '1/2', الربع: '1/4', الثمن: '1/8', الثلثان: '2/3', الثلث: '1/3', السدس: '1/6', 'السدس فقط': '1/6', 'السدس والباقي': '1/6+', 'ثلث الباقي': 'r/3', 'السدس تكملة الثلثين': '1/6', 'مشارك في الثلث': '1/3' }[s.s];
  if (want) assert.equal(me.code, want, h.t + s.s); else assert.equal(me.status, s.k === 'b' ? 'blocked' : 'asaba', h.t + ' ' + s.s + ' ' + me.status); }
for (const f of FARD_TREES) for (const o of f.own) { const { h, st } = pick(...o); assert(st, f.t + o); const t = o[2] || h.t, c = st.c[0];
  if (/واحد[ةً]?/.test(c) && /^أن [يت]كون /.test(c)) assert(/واحد/.test(t) && !/أكثر/.test(t), `${f.t}: ${t} يخالف شرط «${c}»`);
  if (/اثنتين|اثنين/.test(c) && /^أن /.test(c)) assert(/فأكثر/.test(t), `${f.t}: ${t} يخالف شرط «${c}»`); }
for (const h of HEIR_TREES) assert(!/فأكثر/.test(h.t), h.t);
if (Q) for (const k in V) { ay++; assert(Q.includes(strip(V[k].t)), k); }
console.log(st + ' حالًا من أحوال الورثة مطابقة للمحرك');
console.log(LESSONS.length + ' درسًا، ' + cases + ' مسألة، ' + ay + ' آية' + (Q ? ' مطابقة للمصحف' : ''));
