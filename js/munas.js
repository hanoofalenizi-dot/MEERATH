/* حساب المناسخات: يبني شجرة قرابة، فيستنتج صلة كل حي بمن مات بعد الأول، ثم يستخرج الجامعة.
   input: { sex, h: ورثة الأول, m: القول, deaths: [{ who: معرف الميت, ov: { معرف: صلة مصححة }, add: { صلة: عدد } }] }
   معرف الوارث: رقم المسألة التي دخل فيها، ثم صلته، ثم ترتيبه، مثل 0.son.2 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.Munas = factory(root.Faraid);
})(this, function (K) {
  const { solve, HEIRS, PRESETS, label, gcd } = K;
  const KEYS = ['husband', 'wife', ...Object.keys(HEIRS).filter((k) => k !== 'husband' && k !== 'wife')];
  const SIB = { m: { full: 'fb', f: 'pb', m: 'mb' }, f: { full: 'fs', f: 'ps', m: 'ms' } };

  function family() {
    const P = {}; let g = 0;
    const ghost = (sex) => { const p = { id: 'g' + ++g, sex, ghost: true, sp: [], fix: {} }; P[p.id] = p; return p; };
    const up = (d, side) => d[side] || (d[side] = ghost(side === 'father' ? 'm' : 'f'));
    const real = (p, id, key) => { if (!p.ghost && p.key) return null; delete P[p.id]; p.id = id; p.key = key; p.ghost = false; P[id] = p; return p; };
    const wed = (a, b) => { if (!a.sp.includes(b)) { a.sp.push(b); b.sp.push(a); } };
    const part = (a, b) => { a.sp = a.sp.filter((x) => x !== b); b.sp = b.sp.filter((x) => x !== a); };
    const memo = (d, k, make) => (d.memo = d.memo || {})[k] || (d.memo[k] = make());
    // الطرف الآخر من والدي أولاد d: زوجه المذكور، وإلا فمجهول واحد لهم جميعًا
    const other = (d) => d.sp.find((x) => !x.ghost) || memo(d, 'sp', () => ghost(d.sex === 'm' ? 'f' : 'm'));
    const kid = (p, d, fixed) => { const own = d.sex === 'm' ? 'father' : 'mother'; p[own] = d; p.fix[own] = true; p[own === 'father' ? 'mother' : 'father'] = other(d); if (fixed) p.fix.father = p.fix.mother = true; return p; };
    const bro = (p, d, t) => { if (t !== 'm') p.father = up(d, 'father'); if (t !== 'f') p.mother = up(d, 'mother');
      if (t === 'f') p.mother = memo(d, 'pm', () => ghost('f')); if (t === 'm') p.father = memo(d, 'mf', () => ghost('m'));
      p.fix = { father: t !== 'm', mother: t !== 'f' }; return p; };
    const attach = (d, key, id) => {
      const sex = HEIRS[key].sex, neu = () => real({ id: 'x', sex, sp: [], fix: {} }, id, key), f = () => up(d, 'father'), m = () => up(d, 'mother');
      const wedReal = (a, b) => { if (a && b && !a.ghost && !b.ghost) wed(a, b); };
      switch (key) {
        case 'husband': case 'wife': { const p = neu(); wed(p, d); return p; }
        case 'father': { const p = real(f(), id, key); if (p) wedReal(p, d.mother); return p; }
        case 'mother': { const p = real(m(), id, key); if (p) wedReal(p, d.father); return p; }
        case 'jad': { const p = real(up(f(), 'father'), id, key); if (p) wedReal(p, f().mother); return p; }
        case 'fm': { const p = real(up(f(), 'mother'), id, key); if (p) wedReal(p, f().father); return p; }
        case 'mm': return real(up(m(), 'mother'), id, key);
        case 'son': case 'daughter': return kid(neu(), d);
        case 'ss': case 'sd': { const p = neu(), s = memo(d, 'son', () => kid(ghost('m'), d)); p.father = s; p.mother = other(s); return p; }
        case 'fb': case 'fs': return bro(neu(), d);
        case 'pb': case 'ps': return bro(neu(), d, 'f');
        case 'mb': case 'ms': return bro(neu(), d, 'm');
        case 'fn': case 'pn': { const p = neu(), s = memo(d, key, () => bro(ghost('m'), d, key === 'pn' ? 'f' : 0)); p.father = s; p.mother = other(s); return p; }
        case 'fu': case 'pu': return bro(neu(), f(), key === 'pu' ? 'f' : 0);
        default: { const p = neu(), s = memo(d, key, () => bro(ghost('m'), f(), key === 'pc' ? 'f' : 0)); p.father = s; p.mother = other(s); return p; }
      }
    };
    return { P, ghost, attach, wed, part };
  }

  const sib = (a, b) => { const f = a.father && a.father === b.father, m = a.mother && a.mother === b.mother; return a === b ? '' : f && m ? 'full' : f ? 'f' : m ? 'm' : ''; };
  // صلة x بالميت d: { k: صلته كما في الحاسبة, r: بعد الدرجة (0 الأقرب) } أو null إذا كان لا يرث منه بفرض ولا تعصيب
  function rel(x, d) {
    if (x.sp.includes(d)) return { k: x.sex === 'm' ? 'husband' : 'wife', r: 0 };
    if (d.father === x) return { k: 'father', r: 0 };
    if (d.mother === x) return { k: 'mother', r: 0 };
    if (x.father === d || x.mother === d) return { k: x.sex === 'm' ? 'son' : 'daughter', r: 0 };
    for (let f = d.father && d.father.father, n = 0; f; f = f.father, n++) if (f === x) return { k: 'jad', r: n };
    for (let p = d, a = 0; p && a < 3; p = p.father, a++) for (let m = p.mother, b = 0; m; m = m.mother, b++) if (m === x) return { k: a ? 'fm' : 'mm', r: a + b - 1 };
    for (let p = x.father, n = 0; p && p.sex === 'm'; p = p.father, n++) if (p.father === d || p.mother === d) return { k: x.sex === 'm' ? 'ss' : 'sd', r: n };
    const s = sib(x, d); if (s) return { k: SIB[x.sex][s], r: 0 };
    if (x.sex !== 'm') return null;
    for (let p = x.father, n = 0; p; p = p.father, n++) { const t = sib(p, d); if (t === 'full' || t === 'f') return { k: t === 'f' ? 'pn' : 'fn', r: n }; }
    for (let a = d.father, j = 0; a; a = a.father, j++) for (let p = x, n = 0; p; p = p.father, n++) { const t = sib(p, a); if (t === 'full' || t === 'f') return { k: n ? (t === 'f' ? 'pc' : 'fc') : (t === 'f' ? 'pu' : 'fu'), r: j * 100 + (n ? n - 1 : 0), j, n }; }
    return null;
  }
  const relName = (r) => { if (!r) return ''; const L = label(r.k, 1);
    if (!r.r) return L; if (r.k === 'jad') return 'جد'; if (r.k === 'mm' || r.k === 'fm') return 'جدة';
    if (r.j) return (r.n ? 'ابن ' : '') + 'عم الأب ' + (/^p/.test(r.k) ? 'لأب' : 'الشقيق');
    return (r.k === 'sd' ? 'بنت ابن ' : 'ابن ') + (r.k === 'sd' ? 'ابن' : L); };

  // صلات أخرى ممكنة غير المستنتجة: كل واحدة بالتعديل الذي تحدثه في الشجرة
  function options(F, x, d) {
    const cur = rel(x, d), out = [], put = (r, go) => out.push({ k: r || 'none', go });
    const s = sib(x, d);
    if (s === 'full') { if (!x.fix.mother && x.fix.father) put(SIB[x.sex].f, () => { x.mother = F.ghost('f'); }); if (!x.fix.father && x.fix.mother) put(SIB[x.sex].m, () => { x.father = F.ghost('m'); }); }
    for (const [side, sex] of [['mother', 'f'], ['father', 'm']]) {
      if (x.sex === sex && !d.fix[side]) { const o = d[side === 'mother' ? 'father' : 'mother']; if (d[side] === x) { if (x.key !== side) put(null, () => { d[side] = F.ghost(sex); }); } else if (o && o.sp.includes(x)) put(side, () => { d[side] = x; }); }
      if (d.sex === sex && !x.fix[side]) { const o = x[side === 'mother' ? 'father' : 'mother']; if (x[side] === d) { if (o && o.sp.includes(d)) put(null, () => { x[side] = F.ghost(sex); }); } else if (o && o.sp.includes(d)) put(x.sex === 'm' ? 'son' : 'daughter', () => { x[side] = d; }); }
    }
    // الجدة أو الجد من جهة والد مجهول: قد لا تكون الزوجة أم الابن الذي مات قبل
    for (const u of [d.father, d.mother]) if (u && u.ghost) for (const [side, sex] of [['mother', 'f'], ['father', 'm']]) if (x.sex === sex && !u.fix[side]) { const o = u[side === 'mother' ? 'father' : 'mother'];
      if (u[side] === x) put(null, () => { u[side] = F.ghost(sex); }); else if (o && o.sp.includes(x)) put(sex === 'm' ? 'jad' : u === d.father ? 'fm' : 'mm', () => { u[side] = x; }); }
    // ولدا ابن أو ابنا أخ: قد يكونان من أبوين مختلفين
    if (s === 'full' && x.father.ghost && /^(ss|sd|[fp][nc])$/.test(x.key) && /^(ss|sd|[fp][nc])$/.test(d.key)) put(x.sex === 'm' ? 'fc' : null, () => { const f = F.ghost('m'), o = x.father; f.father = o.father; f.mother = o.mother; f.fix = { ...o.fix }; x.father = f; x.mother = F.ghost('f'); });
    const pf = x.father; // ابن ابن أو ابن أخ: قد يكون ابنًا للميت نفسه
    if (pf && pf.ghost && d.sex === 'm' && ['full', 'f'].includes(sib(pf, d)) && ['ss', 'sd', 'fn', 'pn', 'fc', 'pc'].includes(x.key)) put(x.sex === 'm' ? 'son' : 'daughter', () => { x.father = d; });
    if (x.sp.includes(d) && ['father', 'mother', 'jad', 'fm'].includes(x.key)) put(null, () => F.part(x, d));
    // تزوج بعد وفاة الأول من أقارب زوجه
    if (!cur && x.sex !== d.sex) { const far = /^(f|p|m)[bs]$|^[fp][nuc]$/, sp = /^(husband|wife)$/, free = (w) => w.sex === 'm' || !w.sp.some((h) => !h.ghost && !h.dead); if ((sp.test(x.key) && far.test(d.key) || sp.test(d.key) && far.test(x.key)) && free(x) && free(d)) put(x.sex === 'm' ? 'husband' : 'wife', () => F.wed(x, d)); }
    return { cur, out };
  }

  // يحول صلات الأحياء إلى مدخلات المحرك، ويسقط البعيد بالقريب
  function engine(list, opt) {
    const c = {}, who = {}, far = []; let bad = false;
    const put = (k, a) => { if (a.length) { c[k] = (c[k] || 0) + a.length; who[k] = [...(who[k] || []), ...a]; } }, L = list.filter((x) => x.r), of = (...k) => L.filter((x) => k.includes(x.r.k));
    const near = (A) => { const n = Math.min(...A.map((x) => x.r.r)); far.push(...A.filter((x) => x.r.r > n)); return A.filter((x) => x.r.r === n); };
    for (const k of ['husband', 'wife', 'father', 'mother', 'son', 'daughter', 'fb', 'fs', 'pb', 'ps', 'mb', 'ms']) put(k, of(k));
    put('jad', near(of('jad')));
    let G = of('mm', 'fm'); if (G.length > 1) { const m = G.filter((x) => x.r.k === 'mm'), f = G.filter((x) => x.r.k === 'fm'), keep = !opt.fmWithFather && !opt.jadBlocks;
      if (keep && m.length && f.length && near(m.slice())[0].r.r > Math.min(...f.map((x) => x.r.r))) { G = [...near(m), ...near(f)]; } else G = near(G); }
    put('mm', G.filter((x) => x.r.k === 'mm').slice(0, 1)); put('fm', G.filter((x) => x.r.k === 'fm').slice(0, 1)); far.push(...G.filter((x) => x.r.k === 'mm').slice(1), ...G.filter((x) => x.r.k === 'fm').slice(1));
    // الفروع النازلة: كل ذكر يحجب من تحته
    const D = of('ss', 'sd'), top = Math.min(...D.filter((x) => x.r.k === 'ss').map((x) => x.r.r), 99), U = D.filter((x) => x.r.r <= top); far.push(...D.filter((x) => x.r.r > top));
    if (!c.son && new Set(U.map((x) => x.r.r)).size > 1) bad = true;
    put('ss', U.filter((x) => x.r.k === 'ss')); put('sd', U.filter((x) => x.r.k === 'sd'));
    for (const A of [['fn', 'pn'], ['fu', 'pu', 'fc', 'pc']]) { const N = A[2] ? (() => { const a = of(...A), rk = (x) => x.r.j * 1000 + x.r.n; if (!a.length) return a; const n = Math.min(...a.map(rk)); far.push(...a.filter((x) => rk(x) > n)); return a.filter((x) => rk(x) === n); })() : of(...A).length ? near(of(...A)) : []; for (const k of A) put(k, N.filter((x) => x.r.k === k)); }
    return { c, who, far, bad };
  }

  function part(F, d, list, opt) {
    const e = engine(list, opt), r = solve(e.c, opt), each = {}, info = {};
    for (const h of r.heirs) for (const x of e.who[h.key]) { each[x.p.id] = h.allS / h.n; info[x.p.id] = h; }
    for (const x of e.far) { each[x.p.id] = 0; info[x.p.id] = { status: 'blocked', code: 'blocked', key: x.r.k, reason: 'حجبه من هو أقرب منه.' }; }
    return { r, each, info, m: r.musahh, left: r.leftover && r.leftover.n ? r.leftover.n * r.musahh / r.leftover.d : 0, bad: e.bad };
  }

  function run(input) {
    const opt = PRESETS[input.m] || PRESETS.saudi, F = family(), me = { id: 'D', sex: input.sex, sp: [], fix: {}, dead: 1, key: 'me' }; F.P.D = me;
    const add = (d, h, n) => KEYS.flatMap((k) => Array.from({ length: Math.min(h[k] || 0, HEIRS[k].max) }, (_, i) => F.attach(d, k, `${n}.${k}.${i + 1}`))).filter(Boolean);
    const all = add(me, input.h, 0).map((p) => ({ p, r: rel(p, me) })), A = part(F, me, all, opt);
    const people = all.map((x) => x.p), from = Object.fromEntries(people.map((p) => [p.id, 0]));
    let J = A.m, S = { ...A.each }, left = A.left; const steps = [{ d: me, m: A.m, r: A.r, info: A.info, each: A.each, rel: Object.fromEntries(all.map((x) => [x.p.id, x.r])), S: { ...S }, J, left }];
    const out = { F, people, from, steps, bad: A.bad || A.r.empty, opt };
    (input.deaths || []).forEach((D, i) => {
      const d = F.P[D.who]; if (!d || d.dead || !S[D.who]) { out.bad = true; return; }
      const n = i + 1, live = () => people.filter((p) => !p.dead && p !== d); d.dead = n + 1;
      const look = () => Object.fromEntries(live().map((p) => { const o = options(F, p, d); return [p.id, { cur: o.cur, alt: o.out.map((z) => z.k) }]; })), opts0 = look();
      for (const [id, k] of Object.entries(D.ov || {})) { const x = F.P[id]; if (!x || x.dead) continue; const o = options(F, x, d).out.find((z) => z.k === k); if (o) o.go(); }
      const opts = look();
      for (const p of add(d, D.add || {}, n)) if (!people.includes(p)) { people.push(p); from[p.id] = n; }
      const L = live().map((p) => ({ p, r: rel(p, d) })), B = part(F, d, L, opt), s = S[D.who], st = { d, opts, opts0, rel: Object.fromEntries(L.map((x) => [x.p.id, x.r])), ...B, s };
      if (B.r.empty || B.bad) { st.none = B.r.empty; out.bad = out.bad || B.bad; steps.push({ ...st, S: { ...S }, J, left, f1: 1, f2: 1 }); return; }
      const g = gcd(s, B.m), f1 = B.m / g, f2 = s / g; J *= f1; left = left * f1 + B.left * f2;
      const T = {}; for (const p of live()) T[p.id] = (S[p.id] || 0) * f1 + (B.each[p.id] || 0) * f2; S = T;
      steps[steps.length - 1].next = f1; steps.push({ ...st, g, f1, f2, J, S: { ...S }, left });
    });
    const v = Object.values(S).filter(Boolean); out.J = J; out.S = S; out.left = left; out.g = v.concat(left || []).reduce((a, x) => gcd(a, x), J); out.sum = v.reduce((a, x) => a + x, 0) + left;
    return out;
  }
  // من يجوز إضافته من ورثة الميت: لا يعاد من كان يلزم ذكره في مسألة سابقة
  function addable(res, d) {
    const dead = (p) => p && p.dead, no = new Set();
    const gone = (side) => { const p = d[side]; return p && (!p.ghost || (d.fix[side] && ['fb', 'fs', 'pb', 'ps', 'mb', 'ms'].includes(d.key) && res.from[d.id] === 0 && !(d.key[0] === 'p' && side === 'mother') && !(d.key[0] === 'm' && side === 'father'))); };
    if (gone('father')) no.add('father'); if (gone('mother')) no.add('mother');
    if (dead(d.father)) for (const k of ['fb', 'fs', 'pb', 'ps', 'jad', 'fm']) no.add(k);
    if (dead(d.mother)) for (const k of ['fb', 'fs', 'mb', 'ms', 'mm']) no.add(k);
    if (d.father && d.father.father && !d.father.father.ghost) no.add('jad'); if (d.father && d.father.mother && !d.father.mother.ghost) no.add('fm'); if (d.mother && d.mother.mother && !d.mother.mother.ghost) no.add('mm');
    if (d.sex === 'm') no.add('husband'); else { no.add('wife'); if (d.sp.some((p) => !p.ghost && !p.dead)) no.add('husband'); }
    return KEYS.filter((k) => !no.has(k));
  }
  return { run, rel, relName, addable };
});
