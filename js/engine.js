/* محرك قسمة المواريث: يحسب الفروض والتعصيب والحجب والعول والرد والتصحيح */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Faraid = factory();
})(this, function () {
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const F = (n, d = 1) => { const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
  const add = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
  const sub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
  const mul = (a, b) => F(a.n * b.n, a.d * b.d);
  const div = (a, b) => F(a.n * b.d, a.d * b.n);
  const cmp = (a, b) => a.n * b.d - b.n * a.d;
  const ZERO = F(0), ONE = F(1);

  // one: المفرد، two: المثنى، many: الجمع، w: وزن الرأس، max: أقصى عدد في الحاسبة
  const HEIRS = {
    husband: { one: 'زوج', max: 1, sex: 'm' },
    wife: { one: 'زوجة', two: 'زوجتان', many: 'زوجات', max: 4, sex: 'f' },
    father: { one: 'أب', max: 1, sex: 'm' },
    mother: { one: 'أم', max: 1, sex: 'f' },
    jad: { one: 'جد', max: 1, sex: 'm' },
    mm: { one: 'أم الأم', two: 'جدتان', many: 'جدات', max: 1, sex: 'f' },
    fm: { one: 'أم الأب', max: 1, sex: 'f' },
    son: { one: 'ابن', two: 'ابنان', many: 'أبناء', max: 12, sex: 'm' },
    daughter: { one: 'بنت', two: 'بنتان', many: 'بنات', max: 12, sex: 'f' },
    ss: { one: 'ابن ابن', two: 'ابنا ابن', many: 'أبناء ابن', max: 12, sex: 'm' },
    sd: { one: 'بنت ابن', two: 'بنتا ابن', many: 'بنات ابن', max: 12, sex: 'f' },
    fb: { one: 'أخ شقيق', two: 'أخوان شقيقان', many: 'إخوة أشقاء', max: 12, sex: 'm' },
    fs: { one: 'أخت شقيقة', two: 'أختان شقيقتان', many: 'أخوات شقيقات', max: 12, sex: 'f' },
    pb: { one: 'أخ لأب', two: 'أخوان لأب', many: 'إخوة لأب', max: 12, sex: 'm' },
    ps: { one: 'أخت لأب', two: 'أختان لأب', many: 'أخوات لأب', max: 12, sex: 'f' },
    mb: { one: 'أخ لأم', two: 'أخوان لأم', many: 'إخوة لأم', max: 12, sex: 'm' },
    ms: { one: 'أخت لأم', two: 'أختان لأم', many: 'أخوات لأم', max: 12, sex: 'f' },
    fn: { one: 'ابن أخ شقيق', two: 'ابنا أخ شقيق', many: 'أبناء أخ شقيق', max: 12, sex: 'm' },
    pn: { one: 'ابن أخ لأب', two: 'ابنا أخ لأب', many: 'أبناء أخ لأب', max: 12, sex: 'm' },
    fu: { one: 'عم شقيق', two: 'عمان شقيقان', many: 'أعمام أشقاء', max: 12, sex: 'm' },
    pu: { one: 'عم لأب', two: 'عمان لأب', many: 'أعمام لأب', max: 12, sex: 'm' },
    fc: { one: 'ابن عم شقيق', two: 'ابنا عم شقيق', many: 'أبناء عم شقيق', max: 12, sex: 'm' },
    pc: { one: 'ابن عم لأب', two: 'ابنا عم لأب', many: 'أبناء عم لأب', max: 12, sex: 'm' },
  };
  const ORDER = Object.keys(HEIRS);
  const label = (k, n) => {
    const h = HEIRS[k];
    if (n === 1 || !h.many) return h.one;
    if (n === 2) return h.two;
    if (n <= 10) return n + ' ' + h.many;
    return n + ' ' + h.one;
  };

  const PRESETS = {
    saudi: { name: 'المعمول به في النظام السعودي', jadBlocks: true, tashrik: false, radd: true, fmWithFather: true },
    hanafi: { name: 'الحنفية', jadBlocks: true, tashrik: false, radd: true, fmWithFather: false },
    hanbali: { name: 'الحنابلة', jadBlocks: false, tashrik: false, radd: true, fmWithFather: true },
    shafii: { name: 'الشافعية', jadBlocks: false, tashrik: true, radd: true, fmWithFather: false },
    maliki: { name: 'المالكية', jadBlocks: false, tashrik: true, radd: false, fmWithFather: false },
  };

  const NAMES = { '1/2': 'النصف', '1/4': 'الربع', '1/8': 'الثمن', '2/3': 'الثلثان', '1/3': 'الثلث', '1/6': 'السدس' };
  const fname = (f) => NAMES[f.n + '/' + f.d] || f.n + '/' + f.d;

  function solve(input, options) {
    const opt = Object.assign({}, PRESETS.saudi, options || {});
    const c = {};
    for (const k of ORDER) c[k] = Math.max(0, Math.floor(Number(input[k]) || 0));
    if (c.husband) c.wife = 0;
    const has = (k) => c[k] > 0;
    const info = {}; // key -> {status, code, reason, by, frac}
    const groups = []; // {members:[{key,n,w}], share, kind, code}
    const notes = [];
    const block = (k, by, reason) => { if (has(k) && !info[k]) info[k] = { status: 'blocked', code: 'blocked', by, reason }; };
    const live = (k) => has(k) && !(info[k] && info[k].status === 'blocked');

    const maleDesc = has('son') || has('ss');
    const femDesc = has('daughter') || has('sd');
    const desc = maleDesc || femDesc;
    const sibCount = c.fb + c.fs + c.pb + c.ps + c.mb + c.ms;
    const the = (k) => 'ال' + HEIRS[k].one; // للأسماء المفردة غير المضافة

    /* ---------- الحجب ---------- */
    if (has('father')) block('jad', 'father', 'الجد يدلي بالأب، ومن أدلى بواسطة حجبته.');
    if (has('mother')) { block('mm', 'mother', 'الأم تحجب الجدات كلهن.'); block('fm', 'mother', 'الأم تحجب الجدات كلهن.'); }
    if (has('father') && !opt.fmWithFather) block('fm', 'father', 'أم الأب تدلي بالأب، فيحجبها عند الجمهور.');
    if (has('son')) { block('ss', 'son', 'الابن أقرب درجة من ابن الابن.'); block('sd', 'son', 'الابن يحجب كل من دونه من الفروع.'); }
    if (c.daughter >= 2 && !has('ss')) block('sd', 'daughter', 'استكملت البنات الثلثين، وليس مع بنت الابن من يعصبها.');
    for (const k of ['mb', 'ms']) {
      const by = ['son', 'daughter', 'ss', 'sd', 'father', 'jad'].find(has);
      if (by) block(k, by, 'ولد الأم يسقط بالفرع الوارث وبالأصل الوارث الذكر.');
    }
    const upper = ['son', 'ss', 'father'].find(has);
    const sibs = ['fb', 'fs', 'pb', 'ps'];
    for (const k of sibs) {
      if (upper) block(k, upper, upper === 'father' ? 'الإخوة يدلون بالأب فيحجبهم.' : 'الفرع الوارث الذكر يحجب الإخوة والأخوات.');
      else if (has('jad') && opt.jadBlocks) block(k, 'jad', 'الجد بمنزلة الأب في حجب الإخوة، على هذا القول.');
    }
    const jadShares = live('jad') && sibs.some(live) && !opt.jadBlocks; // باب الجد والإخوة
    const fsMaa = live('fs') && !has('fb') && femDesc && !jadShares; // الشقيقة عصبة مع الغير
    if (!jadShares) {
      if (live('fb')) { block('pb', 'fb', 'الشقيق أقوى قرابة من الأخ لأب.'); block('ps', 'fb', 'الشقيق يحجب الأخت لأب.'); }
      if (fsMaa) for (const k of ['pb', 'ps']) block(k, 'fs', 'الشقيقة صارت عصبة مع الغير، فنزلت منزلة الشقيق.');
      if (c.fs >= 2 && live('fs') && !has('pb')) block('ps', 'fs', 'استكملت الشقيقات الثلثين، وليس مع الأخت لأب من يعصبها.');
    }
    const psMaa = live('ps') && !has('pb') && femDesc && !jadShares;
    // سلسلة العصبة بالنفس من الحواشي
    const chain = ['fb', 'pb', 'fn', 'pn', 'fu', 'pu', 'fc', 'pc'];
    for (const k of ['fn', 'pn', 'fu', 'pu', 'fc', 'pc']) {
      if (!has(k)) continue;
      const up = ['son', 'ss', 'father', 'jad'].find(has);
      if (up) { block(k, up, 'جهة الفروع والأصول الذكور مقدمة على الحواشي البعيدة.'); continue; }
      const before = chain.slice(0, chain.indexOf(k)).find(live);
      if (before) { block(k, before, 'يقدم بالجهة ثم الدرجة ثم القوة، و«' + HEIRS[before].one + '» مقدم عليه.'); continue; }
      if (fsMaa) { block(k, 'fs', 'الشقيقة عصبة مع الغير، فتحجب من يحجبه الشقيق.'); continue; }
      if (psMaa) block(k, 'ps', 'الأخت لأب عصبة مع الغير، فتحجب من يحجبه الأخ لأب.');
    }

    /* ---------- الفروض ---------- */
    const fard = (keys, share, reason, code) => {
      const members = keys.map((k) => ({ key: k, n: c[k], w: 1 }));
      const g = { members, share, kind: 'fard', code: code || share.n + '/' + share.d };
      groups.push(g);
      for (const k of keys) info[k] = { status: 'fard', code: g.code, frac: share, reason };
      return g;
    };
    if (has('husband')) fard(['husband'], desc ? F(1, 4) : F(1, 2), desc ? 'لوجود الفرع الوارث.' : 'لعدم الفرع الوارث.');
    if (has('wife')) fard(['wife'], desc ? F(1, 8) : F(1, 4), (desc ? 'لوجود الفرع الوارث' : 'لعدم الفرع الوارث') + (c.wife > 1 ? '، ويشتركن فيه.' : '.'));
    let rest = null; // {members, code}
    if (has('father')) {
      if (maleDesc) fard(['father'], F(1, 6), 'لوجود الفرع الوارث الذكر.');
      else if (femDesc) { fard(['father'], F(1, 6), 'السدس فرضًا لوجود الفرع الوارث الأنثى، ثم الباقي تعصيبًا.', '1/6+'); info.father.status = 'both'; }
    }
    if (live('jad') && !jadShares) {
      if (maleDesc) fard(['jad'], F(1, 6), 'لوجود الفرع الوارث الذكر وعدم الأب.');
      else if (femDesc) { fard(['jad'], F(1, 6), 'السدس فرضًا لوجود الفرع الوارث الأنثى، ثم الباقي تعصيبًا.', '1/6+'); info.jad.status = 'both'; }
    }
    if (has('mother')) {
      const spouse = has('husband') ? F(1, 2) : has('wife') ? F(1, 4) : null;
      if (desc) fard(['mother'], F(1, 6), 'لوجود الفرع الوارث.');
      else if (sibCount >= 2) fard(['mother'], F(1, 6), 'لوجود جمع من الإخوة (اثنين فأكثر)، ولو كانوا محجوبين.');
      else if (has('father') && spouse) {
        fard(['mother'], mul(F(1, 3), sub(ONE, spouse)), 'ثلث الباقي بعد فرض ' + (has('husband') ? 'الزوج' : 'الزوجة') + '، لأنها إحدى العمريتين.', 'r/3');
        notes.push({ t: 'العمرية', d: 'اجتمع أحد الزوجين مع الأبوين، فللأم ثلث الباقي حتى لا تأخذ مثل الأب أو أكثر منه.' });
      } else fard(['mother'], F(1, 3), 'لعدم الفرع الوارث، وعدم الجمع من الإخوة، وليست المسألة عمرية.');
    }
    const gms = ['mm', 'fm'].filter(live);
    if (gms.length) fard(gms, F(1, 6), gms.length > 1 || c.mm > 1 ? 'لعدم الأم، ويشتركن في السدس.' : 'لعدم الأم.');
    if (has('daughter') && !has('son')) fard(['daughter'], c.daughter === 1 ? F(1, 2) : F(2, 3), c.daughter === 1 ? 'لانفرادها وعدم المعصب.' : 'لتعددهن وعدم المعصب.');
    if (live('sd') && !has('ss')) {
      if (!has('daughter')) fard(['sd'], c.sd === 1 ? F(1, 2) : F(2, 3), c.sd === 1 ? 'لانفرادها وعدم المعصب والفرع الأعلى منها.' : 'لتعددهن وعدم المعصب والفرع الأعلى منهن.');
      else fard(['sd'], F(1, 6), 'تكملة الثلثين مع البنت صاحبة النصف.');
    }
    const mat = ['mb', 'ms'].filter(live);
    if (mat.length) {
      const n = c.mb + c.ms;
      fard(mat, n === 1 ? F(1, 6) : F(1, 3), n === 1 ? 'لانفراده وعدم الفرع الوارث والأصل الوارث الذكر.' : 'لتعددهم، وهم فيه سواء: الذكر كالأنثى.');
    }
    const asaba = (keys, code, reasons) => {
      const mixed = keys.length > 1;
      const members = keys.map((k) => ({ key: k, n: c[k], w: mixed && HEIRS[k].sex === 'm' ? 2 : 1 }));
      rest = { members, kind: 'asaba', code };
      for (const k of keys) info[k] = { status: 'asaba', code, reason: reasons };
    };
    const shareMix = 'عصبة بالغير: للذكر مثل حظ الأنثيين.';

    if (jadShares) jadWithSiblings();
    else {
      if (live('fs') && !has('fb') && !fsMaa) fard(['fs'], c.fs === 1 ? F(1, 2) : F(2, 3), c.fs === 1 ? 'لانفرادها، وعدم المعصب والفرع الوارث والأصل الوارث الذكر.' : 'لتعددهن، وعدم المعصب والفرع الوارث والأصل الوارث الذكر.');
      if (live('ps') && !has('pb') && !psMaa) {
        if (!has('fs')) fard(['ps'], c.ps === 1 ? F(1, 2) : F(2, 3), c.ps === 1 ? 'لانفرادها، وعدم الأشقاء والمعصب والفرع والأصل الوارث الذكر.' : 'لتعددهن، وعدم الأشقاء والمعصب والفرع والأصل الوارث الذكر.');
        else fard(['ps'], F(1, 6), 'تكملة الثلثين مع الشقيقة صاحبة النصف.');
      }
      // العصبة بالترتيب
      if (has('son')) asaba(has('daughter') ? ['son', 'daughter'] : ['son'], has('daughter') ? 'ghayr' : 'nafs', has('daughter') ? shareMix : 'عصبة بالنفس، وجهة البنوة أقوى الجهات.');
      else if (live('ss')) asaba(has('sd') ? ['ss', 'sd'] : ['ss'], has('sd') ? 'ghayr' : 'nafs', has('sd') ? shareMix : 'عصبة بالنفس لعدم الابن.');
      else if (has('father')) { if (!femDesc) asaba(['father'], 'nafs', 'عصبة بالنفس لعدم الفرع الوارث.'); else rest = { members: [{ key: 'father', n: 1, w: 1 }], kind: 'asaba', code: 'nafs', extra: true }; }
      else if (live('jad')) { if (!femDesc) asaba(['jad'], 'nafs', 'عصبة بالنفس لعدم الأب والفرع الوارث.'); else rest = { members: [{ key: 'jad', n: 1, w: 1 }], kind: 'asaba', code: 'nafs', extra: true }; }
      else if (live('fb')) asaba(has('fs') ? ['fb', 'fs'] : ['fb'], has('fs') ? 'ghayr' : 'nafs', has('fs') ? shareMix : 'عصبة بالنفس من جهة الأخوة.');
      else if (fsMaa) asaba(['fs'], 'maa', 'عصبة مع الغير: الأخوات مع البنات عصبات.');
      else if (live('pb')) asaba(live('ps') ? ['pb', 'ps'] : ['pb'], live('ps') ? 'ghayr' : 'nafs', live('ps') ? shareMix : 'عصبة بالنفس من جهة الأخوة.');
      else if (psMaa) asaba(['ps'], 'maa', 'عصبة مع الغير: الأخوات مع البنات عصبات.');
      else { const k = ['fn', 'pn', 'fu', 'pu', 'fc', 'pc'].find(live); if (k) asaba([k], 'nafs', 'عصبة بالنفس، وهو أولى رجل ذكر في المسألة.'); }
    }

    const fixedSum = () => groups.reduce((s, g) => add(s, g.share), ZERO);

    /* ---------- المشركة ---------- */
    if (!jadShares && has('husband') && (has('mother') || gms.length) && mat.length && c.mb + c.ms >= 2 && live('fb') && cmp(fixedSum(), ONE) === 0) {
      if (opt.tashrik) {
        const g = groups.find((x) => x.members.some((m) => m.key === 'mb' || m.key === 'ms'));
        const extra = ['fb', 'fs'].filter(live);
        g.members.push(...extra.map((k) => ({ key: k, n: c[k], w: 1 })));
        for (const k of extra) info[k] = { status: 'fard', code: '1/3', frac: F(1, 3), reason: 'المشركة: يشاركون الإخوة لأم في الثلث بالسوية.' };
        rest = null;
        notes.push({ t: 'المشركة', d: 'استغرقت الفروض المال، فشُرِّك الأشقاء مع الإخوة لأم في الثلث (المالكية والشافعية).' });
      } else notes.push({ t: 'المشركة', d: 'استغرقت الفروض المال فسقط الأشقاء (الحنفية والحنابلة). وعند المالكية والشافعية يشاركون الإخوة لأم في الثلث.' });
    }

    /* ---------- الجد والإخوة على قول زيد ---------- */
    function jadWithSiblings() {
      const S = sibs.filter(live);
      const full = ['fb', 'fs'].filter(live), pat = ['pb', 'ps'].filter(live);
      const fixed = groups.reduce((s, g) => add(s, g.share), ZERO);
      const R = sub(ONE, fixed);
      const noFixed = groups.length === 0;
      const heads = 2 + 2 * (c.fb + c.pb) + c.fs + c.ps;
      const only = (keys) => ORDER.every((k) => !has(k) || keys.includes(k));
      // الأكدرية
      if (has('husband') && has('mother') && c.fs + c.ps === 1 && only(['husband', 'mother', 'jad', 'fs', 'ps'])) {
        const s = has('fs') ? 'fs' : 'ps';
        groups.push({ members: [{ key: 'jad', n: 1, w: 2 }, { key: s, n: 1, w: 1 }], share: F(2, 3), kind: 'fard', code: 'akd', parts: [F(1, 6), F(1, 2)] });
        info.jad = { status: 'fard', code: '1/6', frac: F(1, 6), reason: 'يفرض له السدس، ثم يضم إلى نصف الأخت ويقتسمان للذكر مثل حظ الأنثيين.' };
        info[s] = { status: 'fard', code: '1/2', frac: F(1, 2), reason: 'الأكدرية: فرض لها النصف ثم قاسمت الجد.' };
        notes.push({ t: 'الأكدرية', d: 'المسألة الوحيدة التي يفرض فيها للأخت مع الجد: تعول إلى 9، ثم تصح من 27.' });
        return;
      }
      if (!noFixed && cmp(R, F(1, 6)) <= 0) {
        fard(['jad'], F(1, 6), 'لم يبق بعد الفروض أكثر من السدس، فلا ينقص الجد عنه.');
        for (const k of S) info[k] = { status: 'blocked', code: 'blocked', by: 'jad', reason: 'لم يبق لهم شيء بعد الفروض وسدس الجد.' };
        return;
      }
      const muq = mul(R, F(2, heads));
      const cand = [{ f: muq, c: 'muq', t: 'المقاسمة' }];
      if (noFixed) cand.push({ f: F(1, 3), c: '1/3', t: 'ثلث المال' });
      else cand.push({ f: mul(R, F(1, 3)), c: 'r/3', t: 'ثلث الباقي' }, { f: F(1, 6), c: '1/6', t: 'سدس المال' });
      let best = cand[0];
      for (const x of cand) if (cmp(x.f, best.f) > 0) best = x;
      const eq = cand.filter((x) => cmp(x.f, best.f) === 0).map((x) => x.t);
      notes.push({ t: 'الأحظ للجد', d: cand.map((x) => x.t + ' = ' + x.f.n + '/' + x.f.d).join('، ') + '. ' + (eq.length > 1 ? 'واستوى له: ' + eq.join(' و') + '.' : 'فالأحظ له ' + best.t + '.'), eq });
      const mix = full.length && pat.length;
      if (mix) notes.push({ t: 'المعادّة', d: 'يعد الأشقاء الإخوة لأب على الجد في المقاسمة، ثم يرجعون عليهم فيأخذون ما بأيديهم، إلا الشقيقة الواحدة فلها إلى تمام النصف.' });
      const why = 'الجد مع الإخوة على قول زيد رضي الله عنه.';
      const jadInfo = { status: best.c === 'muq' ? 'asaba' : 'fard', code: best.c, frac: best.c === 'muq' ? null : best.f, reason: 'أعطي الأحظ له، وهو ' + best.t + '.' };
      info.jad = jadInfo;
      const left = sub(R, best.f);
      const per = {}; // نصيب الفرد
      const spread = (keys, amount) => {
        const h = keys.reduce((s, k) => s + c[k] * (HEIRS[k].sex === 'm' ? 2 : 1), 0);
        for (const k of keys) per[k] = mul(amount, F(HEIRS[k].sex === 'm' ? 2 : 1, h));
      };
      let inherit = S;
      if (mix) {
        if (has('fb') || c.fs >= 2) { spread(full, left); inherit = full; }
        else {
          const take = cmp(left, F(1, 2)) > 0 ? F(1, 2) : left;
          per.fs = take;
          const over = sub(left, take);
          if (over.n > 0) spread(pat, over); else inherit = full;
        }
      } else spread(S, left);
      for (const k of S) info[k] = inherit.includes(k)
        ? { status: 'asaba', code: 'jadsib', reason: why + (mix && k === 'fs' && !has('fb') && c.fs === 1 ? ' وللشقيقة إلى تمام النصف بعد نصيب الجد.' : ' ولهم ما بقي بعد الجد.') }
        : { status: 'blocked', code: 'blocked', by: full[0], reason: 'عُدّوا على الجد ثم رجع الأشقاء فأخذوا ما بأيديهم.' };
      if (best.c === 'muq') {
        per.jad = best.f;
        rest = { kind: 'asaba', code: 'muq', members: ['jad', ...inherit].map((k) => ({ key: k, n: c[k], w: HEIRS[k].sex === 'm' ? 2 : 1 })), per };
      } else {
        groups.push({ members: [{ key: 'jad', n: 1, w: 1 }], share: best.f, kind: 'fard', code: best.c });
        rest = { kind: 'asaba', code: 'jadsib', members: inherit.map((k) => ({ key: k, n: c[k], w: HEIRS[k].sex === 'm' && inherit.length > 1 ? 2 : 1 })), per };
      }
    }

    /* ---------- التأصيل والعول والرد ---------- */
    const present = ORDER.filter(has);
    if (!present.length) return { empty: true, heirs: [], notes, opt };
    let base = 1;
    for (const g of groups) base = lcm(base, g.parts ? g.parts.reduce((a, p) => lcm(a, p.d), 1) : g.share.d);
    const headsOf = (ms) => { const G = ms.reduce((a, m) => gcd(a, m.w), 0); return ms.reduce((s, m) => s + (m.n * m.w) / G, 0); };
    const sum = fixedSum();
    let type = 'adil', total = base, leftover = ZERO, raddInfo = null;
    const shares = groups.slice();
    const C = cmp(sum, ONE);
    if (rest && !groups.length) {
      base = total = rest.per ? 2 + 2 * (c.fb + c.pb) + c.fs + c.ps : headsOf(rest.members);
      if (rest.per && !(c.fs + c.ps)) base = total = base / 2;
      shares.push(Object.assign(rest, { share: ONE })); type = 'asaba';
    } else if (C > 0) {
      type = 'awl'; total = (sum.n * base) / sum.d;
      if (rest) dropRest();
    } else if (C === 0) { if (rest) dropRest(); }
    else if (rest) { shares.push(Object.assign(rest, { share: sub(ONE, sum) })); type = 'naqis'; }
    else {
      const spouse = groups.find((g) => g.members[0].key === 'husband' || g.members[0].key === 'wife');
      const others = groups.filter((g) => g !== spouse);
      if (opt.radd && others.length) {
        type = 'radd';
        const os = others.reduce((s, g) => add(s, g.share), ZERO);
        let rb = others.reduce((a, g) => lcm(a, g.share.d), 1);
        let rt = (os.n * rb) / os.d;
        if (others.length === 1) { rb = rt = headsOf(others[0].members); }
        raddInfo = { spouse, rb, rt, single: others.length === 1 };
        const pool = spouse ? sub(ONE, spouse.share) : ONE;
        for (const g of others) g.final = div(mul(pool, g.share), os);
        if (spouse) {
          spouse.final = spouse.share;
          // إذا تعددت الزوجات صُححت مسألة الزوجية أولًا، ثم نُظر بين باقيها ومسألة الرد
          const z0 = spouse.share.d, k = raddInfo.single ? 1 : spouse.members[0].n, z = z0 * k, rem = z - k;
          total = raddInfo.single ? z : (z * rt) / gcd(rem, rt);
          Object.assign(raddInfo, { z0, k, z, rem }); base = z0;
        } else { total = rt; }
      } else { type = 'baqi'; leftover = sub(ONE, sum); }
    }
    function dropRest() {
      for (const m of rest.members) {
        if (rest.extra) { info[m.key].reason = 'له السدس فرضًا، ولم يبق شيء يأخذه تعصيبًا.'; continue; }
        info[m.key] = { status: 'blocked', code: 'empty', by: null, reason: 'عاصب، ولم تُبق الفروض شيئًا فسقط.' };
      }
      rest = null;
    }
    // نصيب كل مجموعة النهائي
    for (const g of shares) {
      if (!g.final) g.final = type === 'awl' ? div(g.share, sum) : g.share;
      const h = headsOf(g.members), G = g.members.reduce((a, m) => gcd(a, m.w), 0);
      g.heads = h;
      for (const m of g.members) m.each = g.per ? g.per[m.key] : mul(g.final, F(m.w / G, h));
    }
    // دمج الفرض والتعصيب للأب أو الجد
    let den = 1;
    const eachOf = {};
    for (const g of shares) for (const m of g.members) eachOf[m.key] = add(eachOf[m.key] || ZERO, m.each);
    for (const k in eachOf) den = lcm(den, F(eachOf[k].n, eachOf[k].d).d);
    den = lcm(den, leftover.d);
    const musahh = lcm(total, den);
    const juz = musahh / total;

    // صفوف الجدول
    const rows = [];
    const used = new Set();
    for (const g of shares) {
      if (g === rest && g.extra) continue;
      const at = mul(g.final, F(total));
      let siham = at;
      if (g.members[0].key in eachOf && rest && rest.extra && rest.members[0].key === g.members[0].key) siham = add(at, mul(rest.final, F(total)));
      rows.push({ group: g, siham, members: g.members.map((m) => m.key) });
      g.members.forEach((m) => used.add(m.key));
    }
    rows.sort((a, b) => Math.min(...a.members.map((k) => ORDER.indexOf(k))) - Math.min(...b.members.map((k) => ORDER.indexOf(k))));
    const heirs = present.map((k) => {
      const e = eachOf[k] || ZERO;
      return Object.assign({ key: k, n: c[k], label: label(k, c[k]), each: e, all: mul(e, F(c[k])), eachS: (e.n * musahh) / e.d, allS: (e.n * musahh * c[k]) / e.d }, info[k]);
    });
    if (type === 'awl' && base === 24) notes.push({ t: 'عول الأربعة والعشرين', d: 'لا تعول إلا مرة واحدة إلى 27، وتسمى البخيلة، ومن صورها المنبرية.' });
    return { heirs, rows, base, total, musahh, juz, type, leftover, notes, radd: raddInfo, opt, sum };
  }

  const nisba = (a, b) => {
    const g = gcd(a, b);
    if (a === b) return { t: 'مماثلة', r: a, g };
    if (g === Math.min(a, b)) return { t: 'مداخلة', r: Math.max(a, b), g };
    if (g > 1) return { t: 'موافقة', r: lcm(a, b), g };
    return { t: 'مباينة', r: a * b, g };
  };
  return { solve, HEIRS, ORDER, PRESETS, label, F, add, mul, sub, gcd, lcm, fname, nisba };
});
