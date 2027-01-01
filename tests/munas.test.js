// يشغل بـ: node tests/munas.test.js — يقارن حاسبة المناسخات بالمسائل المحلولة في المراجع
const M = require('../js/munas.js'), K = require('../js/engine.js'), assert = require('assert');
// المتوقع: الجامعة (أو مختصرها)، ثم نصيب كل صنف من الأحياء مجموعًا: «رقم المسألة.الصلة»
const T = [
  ['الرحبية 282: تماثل', 'f', { husband: 1, mother: 1, fu: 1 }, [['0.husband.1', { father: 1, mother: 1 }]], 6, { '0.mother': 2, '0.fu': 1, '1.father': 2, '1.mother': 1 }],
  ['الرحبية 283: توافق', 'f', { husband: 1, mother: 1, fu: 1 }, [['0.husband.1', { mother: 1, mb: 2, pb: 1 }]], 12, { '0.mother': 4, '0.fu': 2, '1.mother': 1, '1.mb': 2, '1.pb': 3 }],
  ['الرحبية 284: تباين', 'f', { husband: 1, mother: 1, fu: 1 }, [['0.husband.1', { daughter: 1, fb: 5 }]], 60, { '0.mother': 20, '0.fu': 10, '1.daughter': 15, '1.fb': 15 }],
  ['الرحبية 286: المأمونية', 'm', { father: 1, mother: 1, daughter: 2 }, [['0.daughter.1', {}]], 54, { '0.father': 19, '0.mother': 12, '0.daughter': 23 }, 'shafii'],
  ['الرحبية 288', 'm', { mother: 1, son: 2 }, [['0.son.1', { son: 2, daughter: 1 }]], 72, { '0.mother': 17, '0.son': 30, '1.son': 20, '1.daughter': 5 }],
  ['الرحبية 290: أربعة أموات', 'f', { husband: 1, mother: 1, fu: 1 }, [['0.husband.1', { son: 5 }], ['0.mother.1', { pb: 4 }], ['0.fu.1', { son: 10 }]], 60, { '1.son': 30, '2.pb': 20, '3.son': 10 }],
  ['العروض 13: إخوة أشقاء', 'm', { fb: 4 }, [['0.fb.1', {}], ['0.fb.2', {}]], 2, { '0.fb': 2 }, , 1],
  ['العروض 14: أبناء وأمهم', 'm', { wife: 1, son: 3 }, [['0.son.1', {}], ['0.wife.1', {}]], 2, { '0.son': 2 }, , 1],
  ['العروض 14: تزوج الأخت لأب', 'f', { husband: 1, fs: 1, ps: 1 }, [['0.ps.1', {}, { '0.husband.1': 'husband' }]], 2, { '0.husband': 1, '0.fs': 1 }, , 1],
  ['العروض 17', 'm', { son: 3 }, [['0.son.1', { son: 2 }], ['0.son.2', { son: 3 }]], 18, { '0.son': 6, '1.son': 6, '2.son': 6 }],
  ['العروض 25: انقسام', 'm', { wife: 1, sd: 2, fb: 1 }, [['0.sd.1', { husband: 1, son: 2 }, { '0.wife.1': 'none' }], ['0.sd.2', { husband: 1, son: 2 }]], 24, { '0.wife': 3, '0.fb': 5, '1.husband': 2, '1.son': 6, '2.husband': 2, '2.son': 6 }],
  ['العروض 32: مباينة', 'm', { daughter: 2, fb: 1 }, [['0.daughter.1', { mother: 1 }]], 18, { '0.daughter': 9, '0.fb': 7, '1.mother': 2 }],
  ['العروض 40: موافقة', 'm', { mother: 1, fs: 2, fu: 1 }, [['0.fs.1', {}]], 18, { '0.mother': 5, '0.fs': 9, '0.fu': 4 }],
  ['العروض 43: انقسام', 'm', { wife: 1, fb: 2 }, [['0.fb.1', { daughter: 2 }]], 8, { '0.wife': 2, '0.fb': 4, '1.daughter': 2 }],
  ['العروض 48: ثلاثة أموات', 'm', { daughter: 2, ps: 1 }, [['0.daughter.1', { husband: 1, mother: 1, daughter: 1 }], ['1.daughter.1', { husband: 1 }]], 36, { '0.daughter': 13, '0.ps': 12, '1.husband': 5, '1.mother': 3, '2.husband': 3 }],
  ['العروض 53: اختصار', 'm', { wife: 1, son: 1, daughter: 1 }, [['0.daughter.1', {}]], 9, { '0.wife': 2, '0.son': 7 }, , 1],
  ['الوجيز 133: أبناء وبنتان', 'm', { son: 4, daughter: 2 }, [['0.son.1', {}]], 8, { '0.son': 6, '0.daughter': 2 }, , 1],
  ['الوجيز 133: إخوة وأخوات', 'm', { fb: 2, fs: 3 }, [['0.fb.1', {}]], 5, { '0.fb': 2, '0.fs': 3 }, , 1],
  ['الوجيز 134: 1800 دينار', 'm', { father: 1, mother: 1, son: 1, daughter: 2 }, [['0.son.1', { son: 1, wife: 1 }]], 72, { '0.father': 16, '0.mother': 16, '0.daughter': 24, '1.son': 13, '1.wife': 3 }, , 1],
  ['الوجيز 135: ابن وبنت، وقسمة الكتاب للـ800 فيها خطأ حسابي (200 و200)، والصواب 400 و400', 'm', { son: 1, daughter: 1 }, [['0.son.1', { daughter: 1 }]], 3, { '0.daughter': 2, '1.daughter': 1 }, , 1],
];
for (const [t, sex, h, D, J, want, m, short] of T) {
  const r = M.run({ sex, h, m, deaths: D.map(([who, add, ov]) => ({ who, add, ov })) }), q = short ? r.g : 1, got = {};
  for (const [id, n] of Object.entries(r.S)) if (n) { const k = id.replace(/\.\d+$/, ''); got[k] = (got[k] || 0) + n / q; }
  assert(!r.bad, t); assert.equal(r.sum, r.J, t); assert.equal(r.J / q, J, t + ' الجامعة ' + r.J / q); assert.deepEqual(got, want, t);
}
// قرابات يسهل الخطأ فيها
const chk = (sex, h, who, id, k, ov) => { const r = M.run({ sex, h, deaths: [{ who, ov, add: {} }] }).steps[1].rel[id]; assert.equal(r ? r.k : 'none', k, [sex, who, id].join(' ')); };
chk('m', { father: 1, daughter: 1 }, '0.daughter.1', '0.father.1', 'jad'); chk('f', { father: 1, daughter: 1 }, '0.daughter.1', '0.father.1', 'none');
chk('m', { mother: 1, son: 1 }, '0.son.1', '0.mother.1', 'fm'); chk('f', { mother: 1, son: 1 }, '0.son.1', '0.mother.1', 'mm');
chk('m', { daughter: 1, fb: 1 }, '0.daughter.1', '0.fb.1', 'fu'); chk('f', { daughter: 1, fb: 1 }, '0.daughter.1', '0.fb.1', 'none');
chk('m', { daughter: 1, mb: 1 }, '0.daughter.1', '0.mb.1', 'none'); chk('m', { father: 1, son: 1 }, '0.father.1', '0.son.1', 'ss'); chk('f', { father: 1, son: 1 }, '0.father.1', '0.son.1', 'none');
chk('m', { mother: 1, pb: 1 }, '0.mother.1', '0.pb.1', 'none'); chk('m', { mother: 1, mb: 1 }, '0.mother.1', '0.mb.1', 'son'); chk('m', { fb: 1, ps: 1, fs: 1 }, '0.fb.1', '0.ps.1', 'ps');
chk('m', { wife: 2, son: 2 }, '0.son.1', '0.wife.1', 'mother'); chk('m', { wife: 2, son: 2 }, '0.son.1', '0.wife.2', 'none'); chk('m', { wife: 2, son: 2 }, '0.son.1', '0.wife.2', 'mother', { '0.wife.2': 'mother' });
chk('m', { wife: 1, son: 2 }, '0.son.1', '0.son.2', 'pb', { '0.son.2': 'pb' }); chk('m', { wife: 1, son: 1 }, '0.wife.1', '0.son.1', 'son'); chk('m', { wife: 1, son: 1 }, '0.wife.1', '0.son.1', 'none', { '0.son.1': 'none' });
chk('m', { wife: 1, fn: 1, fu: 1 }, '0.fn.1', '0.fu.1', 'fu'); chk('m', { father: 1, mother: 1, son: 1 }, '0.mother.1', '0.father.1', 'husband');
// مسائل عشوائية: مجموع السهام يساوي الجامعة دائمًا
let n = 0, bad = 0; const R = (a) => a[Math.floor(Math.random() * a.length)], KEY = Object.keys(K.HEIRS);
for (let i = 0; i < 20000; i++) { const sex = R(['m', 'f']), pick = (s, c) => { const h = {}; for (let j = 0; j < c; j++) { const k = R(KEY); if (k !== (s === 'm' ? 'husband' : 'wife')) h[k] = 1 + Math.floor(Math.random() * Math.min(3, K.HEIRS[k].max)); } return h; };
  const inp = { sex, h: pick(sex, 4), m: R(Object.keys(K.PRESETS)), deaths: [] }; let r = M.run(inp); if (r.bad) continue;
  for (let d = 0; d < 3; d++) { const live = Object.keys(r.S).filter((x) => r.S[x]); if (live.length < 2) break; const who = R(live), p = r.F.P[who]; inp.deaths.push({ who, add: {} }); r = M.run(inp); const ok = M.addable(r, r.F.P[who]), a = pick(p.sex, 2); inp.deaths[d].add = Object.fromEntries(Object.entries(a).filter(([k]) => ok.includes(k)));
    const al = r.steps[d + 1].opts, w = R(Object.keys(al).filter((x) => al[x].alt.length)); if (w && Math.random() < .5) inp.deaths[d].ov = { [w]: R(al[w].alt) };
    r = M.run(inp); if (r.bad || r.steps[d + 1].none) { bad++; break; } n++;
    assert.equal(r.sum, r.J, JSON.stringify(inp)); for (const x of Object.values(r.S)) assert(Number.isInteger(x) && x >= 0, JSON.stringify(inp)); } }
console.log(T.length + ' مسألة مناسخات صحيحة (19 كما في المراجع، وواحدة بعد تصحيح حسابها)، و' + n + ' مناسخة عشوائية متزنة');
if (process.argv[2]) console.log('متروك', bad);
