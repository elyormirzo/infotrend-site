// Infotrend: tungi rejim, lotin/kirill, bo'limlar, xarita, havolani nusxalash.
(function () {
  var root = document.documentElement, store = window.localStorage || { getItem: function () {}, setItem: function () {} };

  // --- Kunduzgi / tungi rejim
  var tb = document.getElementById('theme-btn');
  if (tb) tb.addEventListener('click', function () {
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { store.setItem('theme', root.dataset.theme); } catch (e) {}
  });

  // --- Lotin / kirill: sahifa kirillda yasaladi, tugma bosilsa matn lotinga o'giriladi
  var M = {'а':'a','б':'b','в':'v','г':'g','д':'d','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o',
    'п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ч':'ch','ш':'sh','ъ':'’','ь':'','э':'e','ў':'o‘','қ':'q',
    'ғ':'g‘','ҳ':'h','ы':'i','щ':'sh','ц':'s'};
  var V = 'аеёиоуэюяўАЕЁИОУЭЮЯЎ';
  function word(w) {
    var r = '';
    for (var i = 0; i < w.length; i++) {
      var c = w[i], lc = c.toLowerCase(), up = c !== lc, t;
      var prev = i ? w[i - 1] : '';
      if (lc === 'е') t = (!prev || V.indexOf(prev) >= 0 || prev === 'ъ' || prev === 'ь') ? 'ye' : 'e';
      else if (lc === 'ё') t = 'yo'; else if (lc === 'ю') t = 'yu'; else if (lc === 'я') t = 'ya';
      else if (lc === 'ц') t = (!prev || V.indexOf(prev) >= 0) ? 'ts' : 's';
      else t = M[lc]; if (t === undefined) t = c;
      if (up && t) {
        var allUp = w.length > 1 && w === w.toUpperCase();
        t = allUp ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1);
      }
      r += t;
    }
    return r;
  }
  function toLat(s) { return s.replace(/[Ѐ-ӿ]+/g, word); }
  window.infotrendToLatin = toLat;
  var orig = new Map();
  function apply(lat) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { var p = n.parentNode.nodeName; return p === 'SCRIPT' || p === 'STYLE' ? 2 : 1; } });
    var n;
    while ((n = w.nextNode())) {
      if (lat) { if (!orig.has(n)) orig.set(n, n.nodeValue); n.nodeValue = toLat(orig.get(n)); }
      else if (orig.has(n)) n.nodeValue = orig.get(n);
    }
    document.querySelectorAll('[placeholder]').forEach(function (el) {
      if (!el.dataset.ph) el.dataset.ph = el.placeholder; el.placeholder = lat ? toLat(el.dataset.ph) : el.dataset.ph; });
    var sb = document.getElementById('script-btn'); if (sb) sb.textContent = lat ? 'Кирилл' : 'Lotin';
    root.dataset.script = lat ? 'lat' : 'cyr';
  }
  window.infotrendApplyScript = function () { if (root.dataset.script === 'lat') apply(true); };
  var sb = document.getElementById('script-btn');
  if (sb) sb.addEventListener('click', function () {
    var lat = root.dataset.script !== 'lat'; apply(lat);
    try { store.setItem('script', lat ? 'lat' : 'cyr'); } catch (e) {}
  });
  try { if (store.getItem('script') === 'lat') apply(true); } catch (e) {}

  // --- Bo'limlar bo'yicha saralash
  var chips = document.querySelector('.chips');
  if (chips) chips.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    chips.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
    var c = b.dataset.cat;
    document.querySelectorAll('article[data-cat]').forEach(function (a) { a.hidden = !!c && a.dataset.cat !== c; });
    document.querySelectorAll('.sechead').forEach(function (h) { if (!h.closest('.mapbox')) h.hidden = !!c; });
  });

  // --- Xarita: viloyat bosilsa, o'sha yerdagi mavzular
  var data = document.getElementById('regdata'), panel = document.getElementById('regpanel');
  if (data && panel) {
    var R = JSON.parse(data.textContent);
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
    var show = function (k) {
      var r = R[k]; if (!r) return;
      document.querySelectorAll('.rg,.bub,.reglist li').forEach(function (el) { el.classList.toggle('sel', el.dataset.k === k); });
      var map = document.querySelector('.uzmap'); if (map) map.classList.add('picked');
      var lis = r.s.map(function (x) {
        var t = esc(x[1]); return '<li>' + (x[0] ? '<a href="' + esc(x[0]) + '">' + t + '</a>' : '<span class="t">' + t + '</span>') + '<em>' + x[2] + '</em></li>'; }).join('');
      panel.innerHTML = '<div class="rph"><b>' + esc(r.n) + '</b><small>' + r.s.length + (r.s.length ? ' мавзу' : '') + '</small></div>' +
        (lis ? '<ol>' + lis + '</ol>' : '<p class="empty">Сўнгги 24 соатда мавзу йўқ</p>');
      if (window.infotrendApplyScript) window.infotrendApplyScript();
      if (root.dataset.script === 'lat') apply(true);
    };
    document.querySelectorAll('.rg,.bub,.reglist li').forEach(function (el) {
      el.addEventListener('click', function () { show(el.dataset.k); });
    });
    var first = document.querySelector('.reglist li[data-k]'); if (first) show(first.dataset.k);
  }

  // --- Havolani nusxalash
  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.url) : Promise.reject()).then(function () {
        b.textContent = '✓'; setTimeout(function () { b.textContent = t; }, 1500); }, function () { prompt('', b.dataset.url); });
    });
  });
})();

// --- Bugungi tashriflar (GoatCounter, kukisiz): sozlangan bo'lsa ko'rsatiladi
(function () {
  var els = document.querySelectorAll('[data-gc]');
  if (!els.length || !window.fetch) return;
  var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
  var day = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  fetch(els[0].getAttribute('data-gc') + '/counter/TOTAL.json?start=' + day)
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j) return;
      var n = j.count_unique || j.count;
      if (n === undefined || n === null) return;
      for (var i = 0; i < els.length; i++) {
        var b = els[i].querySelector('b');
        if (b) b.textContent = String(n);
        els[i].hidden = false;
      }
    })
    .catch(function () {});
})();

// --- Yuguruvchi qator: mavzular ekranga sig'sa, ikkinchi nusxa kerak emas (bir xil mavzular ikki marta ko'rinmasin)
(function () {
  var t = document.querySelector('.ticker');
  if (!t) return;
  var track = t.querySelector('.track'), seq = t.querySelector('.seq');
  if (!track || !seq) return;
  function fit() { t.classList.toggle('static', seq.scrollWidth <= track.clientWidth); }
  fit();
  window.addEventListener('resize', fit);
})();
