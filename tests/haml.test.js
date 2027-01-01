// يشغل بـ: node tests/haml.test.js — يقارن حاسبة الحمل بالمسائل المحلولة في المراجع
const H = require('../js/haml.js'), K = require('../js/engine.js'), assert = require('assert');
// الاسم، الورثة، الحامل، ما عرف عنه، القول، الجامعة أو مقدار التركة، ما يعطى كل وارث، الموقوف
const T = [
  ['العروض 18: زوجة أب حامل', { husband: 1, mother: 1, mb: 2 }, 'fw', '', 'saudi', 90, { husband: 27, mother: 9, mb: 18 }, 36],
  ['الرحبية 300: زوجة وأب وأم', { wife: 1, father: 1, mother: 1 }, 'wife', '', 'saudi', 216, { wife: 24, father: 32, mother: 32 }, 128],
  ['الرحبية 302: ومعهم بنت', { wife: 1, father: 1, mother: 1, daughter: 1 }, 'wife', '1', 'saudi', 216, { wife: 24, father: 32, mother: 32, daughter: 39 }, 89],
  ['الرحبية 152: زوجة وحدها', { wife: 1 }, 'wife', '', 'shafii', 8, { wife: 1 }, 7],
  ['الرحبية 154: ابن، عند الشافعية', { wife: 1, son: 1 }, 'wife', '', 'shafii', 8, { wife: 1, son: 0 }, 7],
  ['الرحبية 155: ابن، عند الحنابلة', { wife: 1, son: 1 }, 'wife', '', 'hanbali', 24, { wife: 3, son: 7 }, 14],
  ['الرحبية 155: ابن، عند الحنفية', { wife: 1, son: 1 }, 'wife', '', 'hanafi', 16, { wife: 2, son: 7 }, 7],
  ['الرحبية 154: أخ شقيق', { wife: 1, fb: 1 }, 'wife', '', 'saudi', 8, { wife: 1, fb: 0 }, 7],
  ['الرحبية 155: أب وأم حامل، عند الشافعية', { father: 1, mother: 1 }, 'mother', '', 'shafii', 6, { father: 4, mother: 1 }, 1],
  ['الرحبية 155: أب وأم حامل، عند الحنابلة', { father: 1, mother: 1 }, 'mother', '', 'hanbali', 6, { father: 4, mother: 1 }, 1],
  ['الرحبية 155: أب وأم حامل، عند الحنفية', { father: 1, mother: 1 }, 'mother', '', 'hanafi', 3, { father: 2, mother: 1 }, 0],
  ['الرحبية 155: زوجة وأبوان، عند الحنفية', { wife: 1, father: 1, mother: 1 }, 'wife', '', 'hanafi', 24, { wife: 3, father: 4, mother: 4 }, 13],
  ['الرحبية 152: عم وزوجة أخ لأب', { fu: 1 }, 'bw2', '', 'saudi', 1, { fu: 0 }, 1],
  ['الوجيز 102: حمل محجوب', { wife: 1, father: 1, mother: 1 }, 'mother2', '1', 'saudi', 4, { wife: 1, father: 2, mother: 1 }, 0],
  ['الوجيز 102: زوجة أب وحدها', {}, 'fw', '1', 'saudi', 1, {}, 1],
  ['الوجيز 103: 432 دينارًا', { wife: 1, father: 1, mother: 1, daughter: 1 }, 'sw', '1', 'saudi', 432, { wife: 48, father: 64, mother: 64, daughter: 192 }, 64],
  ['الوجيز 104: 864 دينارًا', { wife: 1, father: 1, mother: 1, daughter: 1 }, 'wife', '1', 'saudi', 864, { wife: 96, father: 128, mother: 128, daughter: 156 }, 356],
  ['الوجيز 105: 2160 دينارًا', { wife: 1, father: 1, mm: 1, daughter: 1 }, 'sw', '1', 'saudi', 2160, { wife: 240, father: 320, mm: 320, daughter: 960 }, 320],
];
for (const [t, h, who, know, m, J, give, held] of T) { const r = H.run({ h, who, know, m }), q = J / r.J, got = Object.fromEntries(Object.entries(r.give).map(([k, v]) => [k, +(v * q).toFixed(6)])); assert.deepEqual([got, +(r.held * q).toFixed(6)], [give, held], t + ' ' + JSON.stringify([got, r.held * q])); }
// قسمة الموقوف بعد الوضع، العروض 23
const R = H.run({ h: { husband: 1, mother: 1, mb: 2 }, who: 'fw', m: 'saudi' });
for (const [id, baby, a] of [['0', 0, [18, 6, 12]], ['m', 0, [18, 6, 12]], ['f', 30, [3, 1, 2]], ['mm', 0, [18, 6, 12]], ['ff', 36, [0, 0, 0]], ['mf', 0, [18, 6, 12]]]) { const b = H.born(R, id); assert.equal(b.baby, baby); assert.deepEqual(b.rows.map((x) => x.more), a, id); }
// مسائل عشوائية: ما يعطى مع الموقوف يساوي الجامعة، وما يوقف يكفي الحمل إن ولد على أحد التقادير المحسوبة
let n = 0; const P = (a) => a[Math.floor(Math.random() * a.length)], KEY = Object.keys(K.HEIRS);
for (let i = 0; i < 20000; i++) { const h = {}, who = P(Object.keys(H.WHO)), sex = who === 'wife' ? 'm' : P(['m', 'f']); for (let j = 0; j < 4; j++) { const k = P(KEY); if (k !== (sex === 'm' ? 'husband' : 'wife')) h[k] = 1 + Math.floor(Math.random() * Math.min(3, K.HEIRS[k].max)); }
  const inp = { h, who, m: P(Object.keys(K.PRESETS)), know: P(['', '', '1', 'm', 'f', 'mm', 'ff', 'mf']) }, r = H.run(inp), s = JSON.stringify(inp); assert(Number.isInteger(r.held) && r.held >= 0, s);
  for (const e of r.E) { const b = H.born(r, e.id), sum = b.baby + b.leftMore + b.rows.reduce((a, x) => a + x.more, 0); assert.equal(sum, b.held, s); assert(b.baby <= b.held && b.rows.every((x) => x.more >= 0), s); } n++; }
console.log(T.length + ' مسألة حمل مطابقة للمراجع، و' + n + ' مسألة عشوائية متزنة');
