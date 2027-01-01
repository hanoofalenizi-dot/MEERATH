/* حساب مسائل الحمل: مسألة لكل تقدير، ثم الجامعة، ويعطى كل وارث أقل أنصبائه ويوقف الباقي.
   input: { h: الورثة, m: القول, who: من الحامل, know: ما عُرف عن الحمل } */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.Haml = factory(root.Faraid);
})(this, function (K) {
  const { solve, PRESETS, lcm } = K;
  // m وf: صلة المولود ذكرًا وأنثى. ومن لا f له فأنثاه من ذوي الأرحام. وw: الحامل نفسها وارثة
  const WHO = {
    wife: { m: 'son', f: 'daughter', w: 'wife' }, mother: { m: 'fb', f: 'fs', w: 'mother' }, mother2: { m: 'mb', f: 'ms', w: 'mother' },
    fw: { m: 'pb', f: 'ps' }, sw: { m: 'ss', f: 'sd' }, bw: { m: 'fn' }, bw2: { m: 'pn' }, uw: { m: 'fc' }, uw2: { m: 'pc' }, gw: { m: 'pu' },
  };
  const BORN = { 0: ['ميت', 0, 0], m: ['ذكر', 1, 0], f: ['أنثى', 0, 1], mm: ['ذكران', 2, 0], ff: ['أنثيان', 0, 2], mf: ['ذكر وأنثى', 1, 1] };
  const plan = (know, m) => know === '1' || !know && m === 'hanafi' ? ['0', 'm', 'f'] : know ? ['0', know] : ['0', 'm', 'f', 'mm', 'ff', 'mf'];

  function one(h, W, id, opt) {
    const [t, x, y] = BORN[id], c = { ...h }, add = { [W.m]: x }; if (W.f) add[W.f] = y;
    for (const k in add) if (add[k]) c[k] = (c[k] || 0) + add[k];
    const r = solve(c, opt), D = r.empty ? 1 : r.musahh, S = {}, mate = new Set(); let baby = 0;
    for (const z of r.heirs) { const e = z.allS / z.n; if (h[z.key]) S[z.key] = e * h[z.key]; if (add[z.key]) baby += e * add[z.key]; }
    if (baby) for (const w of r.rows) if (w.members.some((k) => add[k])) w.members.forEach((k) => k !== 'jad' && mate.add(k));
    return { id, t, r, D, S, baby, mate, left: r.empty ? D : r.leftover.n * D / r.leftover.d };
  }
  function run({ h, m, who, know }) {
    const opt = PRESETS[m] || PRESETS.saudi, W = WHO[who]; h = { ...h }; if (W.w && !h[W.w]) h[W.w] = 1;
    const E = plan(know, m).map((id) => one(h, W, id, opt)), J = E.reduce((a, e) => lcm(a, e.D), 1), free = m === 'shafii' && !know;
    // عند الشافعية لا ضابط لعدد الحمل، فمن يشاركه في نصيبه لا يعطى شيئًا حتى الوضع
    const keys = K.ORDER.filter((k) => h[k]), zero = keys.filter((k) => free && E.some((e) => e.mate.has(k)));
    const low = (f) => Math.min(...E.map((e) => f(e) * J / e.D)), give = Object.fromEntries(keys.map((k) => [k, zero.includes(k) ? 0 : low((e) => e.S[k] || 0)])), left = low((e) => e.left);
    const given = keys.reduce((a, k) => a + give[k], 0) + left;
    return { h, W, E, J, give, left, keys, zero, held: J - given, opt };
  }
  // بعد الوضع: ما لكل وارث من الموقوف. والسالب يرده إلى الحمل
  function born(R, id) {
    const e = one(R.h, R.W, id, R.opt), J = lcm(R.J, e.D), a = J / R.J, b = J / e.D;
    return { J, held: R.held * a, baby: e.baby * b, left: e.left * b, leftMore: e.left * b - R.left * a, rows: R.keys.map((k) => ({ key: k, had: R.give[k] * a, all: (e.S[k] || 0) * b, more: (e.S[k] || 0) * b - R.give[k] * a })) };
  }
  return { run, born, WHO, BORN };
});
