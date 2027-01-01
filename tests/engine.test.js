// يشغل بـ: node tests/engine.test.js — يطابق أمثلة العروض والمسائل المشهورة
const { solve } = require('../js/engine.js'); const assert = require('assert'); let n = 0;
// t(الورثة, خيارات, الأصل, بعد العول/الرد, المصح, {وارث: مجموع سهامه})
const t = (i, o, b, tot, m, s) => { const r = solve(i, o); n++; const got = Object.fromEntries(r.heirs.map(h => [h.key, h.allS]));
  const ctx = JSON.stringify({ i, b: r.base, t: r.total, m: r.musahh, got });
  assert.equal(r.base, b, ctx); assert.equal(r.total, tot, ctx); assert.equal(r.musahh, m, ctx);
  for (const k in s) assert.equal(got[k], s[k], k + ctx); };
const Z = { jadBlocks: false };
t({ son: 4 }, {}, 4, 4, 4, { son: 4 });
t({ husband: 1, fu: 1 }, {}, 2, 2, 2, { husband: 1, fu: 1 });
t({ husband: 1, fs: 1 }, {}, 2, 2, 2, { husband: 1, fs: 1 });
t({ husband: 1, daughter: 1, fu: 1 }, {}, 4, 4, 4, { husband: 1, daughter: 2, fu: 1 });
t({ husband: 1, mother: 1, fb: 1 }, {}, 6, 6, 6, { husband: 3, mother: 2, fb: 1 });
t({ wife: 3, father: 1, mother: 1, daughter: 1 }, {}, 24, 24, 24, { wife: 3, mother: 4, daughter: 12, father: 5 });
t({ husband: 1, daughter: 1, sd: 1, fb: 1 }, {}, 12, 12, 12, { husband: 3, daughter: 6, sd: 2, fb: 1 });
// العمريتان، ومع الجد للأم الثلث
t({ husband: 1, father: 1, mother: 1 }, {}, 6, 6, 6, { husband: 3, mother: 1, father: 2 });
t({ wife: 1, father: 1, mother: 1 }, {}, 4, 4, 4, { wife: 1, mother: 1, father: 2 });
t({ husband: 1, jad: 1, mother: 1 }, {}, 6, 6, 6, { mother: 2, jad: 1 });
// العول
t({ husband: 1, mother: 1, fs: 1 }, {}, 6, 8, 8, { husband: 3, mother: 2, fs: 3 });
t({ husband: 1, fs: 2 }, {}, 6, 7, 7, { husband: 3, fs: 4 });
t({ husband: 1, fs: 2, mb: 2 }, {}, 6, 9, 9, { mb: 2 });
t({ husband: 1, mother: 1, fs: 2, mb: 2 }, {}, 6, 10, 10, { mother: 1 });
t({ wife: 1, mother: 1, fs: 2 }, {}, 12, 13, 13, {}); t({ wife: 1, fs: 2, mb: 2 }, {}, 12, 15, 15, {});
t({ wife: 3, mm: 2, mb: 4, fs: 8 }, {}, 12, 17, 17, {}); // أم الأرامل
t({ wife: 1, father: 1, mother: 1, daughter: 2 }, {}, 24, 27, 27, { wife: 3, father: 4, mother: 4, daughter: 16 });
// التصحيح
t({ wife: 1, fb: 2 }, {}, 4, 4, 8, { wife: 2, fb: 6 });
t({ wife: 3, fb: 4 }, {}, 4, 4, 48, { wife: 12, fb: 36 });
t({ wife: 2, mm: 4, fs: 1, ps: 4, mb: 8 }, {}, 12, 17, 34, { wife: 6, mm: 4, fs: 12, ps: 4, mb: 8 });
// الرد
t({ daughter: 3 }, {}, 3, 3, 3, {}) ; t({ mother: 1 }, {}, 3, 1, 1, { mother: 1 });
t({ mother: 1, daughter: 1 }, {}, 6, 4, 4, { mother: 1, daughter: 3 });
t({ wife: 1, mother: 1, mb: 2 }, {}, 4, 4, 4, { wife: 1, mother: 1, mb: 2 });
t({ husband: 1, mother: 1, daughter: 1 }, {}, 4, 16, 16, { husband: 4, mother: 3, daughter: 9 });
t({ wife: 2, fs: 1, ps: 1 }, {}, 4, 16, 16, { wife: 4, fs: 9, ps: 3 });
// الحجب: إخوة محجوبون يحجبون الأم، والقريب المبارك والمشؤوم
t({ father: 1, mother: 1, fb: 2 }, {}, 6, 6, 6, { mother: 1, father: 5, fb: 0 });
t({ daughter: 2, sd: 1, fu: 1 }, {}, 3, 3, 3, { daughter: 2, sd: 0, fu: 1 });
t({ daughter: 2, sd: 1, ss: 1 }, {}, 3, 3, 9, { daughter: 6, sd: 1, ss: 2 });
t({ husband: 1, fs: 1, ps: 1 }, {}, 6, 7, 7, { ps: 1 }); t({ husband: 1, fs: 1, ps: 1, pb: 1 }, {}, 2, 2, 2, { ps: 0, pb: 0 });
t({ daughter: 1, fs: 1, pb: 1 }, {}, 2, 2, 2, { fs: 1, pb: 0 });
t({ daughter: 1, father: 1 }, {}, 6, 6, 6, { daughter: 3, father: 3 });
t({ father: 1, fm: 1 }, {}, 6, 6, 6, { fm: 1 }); t({ father: 1, fm: 1 }, { fmWithFather: false }, 1, 1, 1, { fm: 0 });
// المشركة
t({ husband: 1, mother: 1, mb: 2, fb: 1 }, { tashrik: false }, 6, 6, 6, { mb: 2, fb: 0 });
t({ husband: 1, mother: 1, mb: 2, fb: 1 }, { tashrik: true }, 6, 6, 18, { mb: 4, fb: 2 });
// الجد والإخوة
t({ jad: 1, fs: 1 }, Z, 3, 3, 3, { jad: 2, fs: 1 }); t({ jad: 1, fb: 3 }, Z, 3, 3, 9, { jad: 3, fb: 6 }); t({ jad: 1, fb: 2 }, Z, 3, 3, 3, { jad: 1 });
t({ jad: 1, fb: 1, ps: 1 }, Z, 5, 5, 5, { jad: 2, fb: 3, ps: 0 });
t({ husband: 1, jad: 1, fb: 1 }, Z, 2, 2, 4, { husband: 2, jad: 1, fb: 1 });
t({ husband: 1, jad: 1, fs: 1 }, Z, 2, 2, 6, { husband: 3, jad: 2, fs: 1 });
t({ husband: 1, mother: 1, jad: 1, fs: 1 }, Z, 6, 9, 27, { husband: 9, mother: 6, jad: 8, fs: 4 });
t({ husband: 1, mother: 1, jad: 1, fs: 1 }, {}, 6, 6, 6, { husband: 3, mother: 2, jad: 1, fs: 0 });
t({ husband: 1, mother: 1, jad: 1, fb: 1 }, Z, 6, 6, 6, { jad: 1, fb: 0 });
t({ mother: 1, jad: 1, fs: 1 }, Z, 3, 3, 9, { mother: 3, jad: 4, fs: 2 }); // الخرقاء
t({ mother: 1, jad: 1, fb: 5 }, Z, 18, 18, 18, { mother: 3, jad: 5, fb: 10 });
t({ wife: 1, mother: 1, jad: 1, fb: 7 }, Z, 36, 36, 36, { wife: 9, mother: 6, jad: 7, fb: 14 });
t({ jad: 1, fs: 1, pb: 1 }, Z, 5, 5, 10, { jad: 4, fs: 5, pb: 1 }); // العشرية
t({ jad: 1, fs: 1, ps: 2 }, Z, 5, 5, 20, { jad: 8, fs: 10, ps: 2 }); // العشرينية
t({ mother: 1, jad: 1, fs: 1, pb: 1, ps: 1 }, Z, 6, 6, 54, { mother: 9, jad: 15, fs: 27, pb: 2, ps: 1 }); // مختصرة زيد
t({ mother: 1, jad: 1, fs: 1, pb: 2, ps: 1 }, Z, 18, 18, 90, { mother: 15, jad: 25, fs: 45, pb: 4, ps: 1 }); // تسعينية زيد
// عشوائي: مجموع الأنصبة = الواحد دائمًا، والسهام صحيحة
const K = require('../js/engine.js'); let bad = 0;
for (let i = 0; i < 60000; i++) { const x = {}; for (const k of K.ORDER) if (Math.random() < .25) x[k] = 1 + Math.floor(Math.random() * Math.min(4, K.HEIRS[k].max));
  const names = Object.keys(K.PRESETS), r = solve(x, K.PRESETS[names[i % 5]]); if (r.empty) continue;
  const s = r.heirs.reduce((a, h) => a + h.allS, 0) + r.leftover.n * r.musahh / r.leftover.d;
  if (s !== r.musahh || r.heirs.some(h => h.eachS % 1 || h.eachS < 0 || !h.status || (h.status !== 'blocked') !== (h.eachS > 0))) { if (!bad++) console.log('BAD', JSON.stringify(x), names[i % 5], s, r.musahh, r.heirs.map(h => h.key + h.status + h.eachS).join()); } }
assert.equal(bad, 0); console.log(n + ' مسألة مطابقة، و60000 مسألة عشوائية متزنة');

// الرد مع زوجات: تصحح مسألة الزوجية أولًا (عرض الرد، الشريحة 21)
{ const S = require('../js/engine.js').solve; let n = 0;
  const r = S({ wife: 2, fs: 1, ps: 1 }); require('assert').deepEqual([r.radd.z0, r.radd.z, r.radd.rem, r.radd.rt, r.total, r.musahh], [4, 8, 6, 4, 16, 16]);
  for (const wife of [1, 2, 3, 4]) for (const a of [{ daughter: 1 }, { daughter: 3 }, { fs: 1 }, { ps: 2 }, {}]) for (const b of [{ mother: 1 }, { mb: 1 }, { mb: 2 }, { mb: 5 }, {}]) { const q = S({ wife, ...a, ...b }); if (q.type !== 'radd' || q.radd.single) continue; n++;
    require('assert')(q.musahh % q.total === 0 && q.total % q.radd.z === 0 && q.total * q.radd.rem / q.radd.z % q.radd.rt === 0, JSON.stringify({ wife, ...a, ...b }));
    require('assert').equal(q.heirs.reduce((x, h) => x + h.allS, 0), q.musahh); }
  console.log(n + ' مسألة رد مع الزوجات صحيحة'); }
