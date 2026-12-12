// Qidiruv: search.json dagi mavzular (lotin va kirill yozuvida izlanadi).
// Natijani ochsangiz: qaysi kanal qachon nima yozgani (sp/<id>.json).
(function () {
  var q = document.getElementById('q'), list = document.getElementById('results'), info = document.getElementById('qinfo');
  if (!q) return;
  var DATA = [];
  var norm = function (s) {
    s = (window.infotrendToLatin ? window.infotrendToLatin(s) : s).toLowerCase();
    return s.replace(/[‘’ʻʼ`´']/g, '').replace(/\s+/g, ' ').trim();
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var SHOW = 8;
  function mats(rows, page) {
    var h = rows.map(function (m, i) {
      var u = m[0], name = m[1] || '@' + u, letter = (name.replace(/[^\p{L}\p{N}]/gu, '')[0] || '?').toUpperCase();
      var av = m[2] ? '<img class="av" src="c/' + esc(u.toLowerCase()) + '.jpg" alt="" loading="lazy">' : '<span class="av">' + esc(letter) + '</span>';
      var go = m[5] ? '<a class="go" href="' + esc(m[5]) + '" target="_blank" rel="noopener" title="Телеграмда очиш">↗</a>' : '';
      var txt = m[5] ? '<a href="' + esc(m[5]) + '" target="_blank" rel="noopener">' + esc(m[4]) + '</a>' : esc(m[4]);
      return '<li' + (i >= SHOW ? ' class="more" hidden' : '') + '><div class="mh"><a class="ch" href="https://t.me/' + esc(u) +
        '" target="_blank" rel="noopener">' + av + '<span class="nm"><b>' + esc(name) + '</b>' +
        (m[1] ? '<small>@' + esc(u) + '</small>' : '') + '</span></a><time>' + esc(m[3]) + '</time>' + go + '</div><p>' + txt + '</p></li>';
    }).join('');
    var more = rows.length > SHOW ? '<button class="mbtn mall">Яна ' + (rows.length - SHOW) + ' та канал ▾</button>' : '';
    return '<ol class="mats">' + h + '</ol><div class="mfoot">' + more +
      (page ? '<a class="lnk" href="' + esc(page) + '">Мавзу саҳифаси →</a>' : '') + '</div>';
  }
  function toggle(btn) {
    var li = btn.closest('li'), box = li.querySelector('.matbox');
    if (box) { box.remove(); btn.classList.remove('on'); return; }
    box = document.createElement('div'); box.className = 'matbox'; box.innerHTML = '<p class="meta">…</p>';
    li.appendChild(box); btn.classList.add('on');
    fetch('sp/' + btn.dataset.id + '.json').then(function (r) { return r.json(); }).then(function (rows) {
      box.innerHTML = mats(rows, btn.dataset.page);
      if (window.infotrendApplyScript) window.infotrendApplyScript();
    }).catch(function () { box.innerHTML = '<p class="meta">Маълумот топилмади</p>'; });
  }
  function run() {
    var v = norm(q.value), words = v.split(' ').filter(Boolean);
    if (!words.length) { list.innerHTML = ''; info.textContent = DATA.length ? DATA.length + ' / ' + DATA.length : ''; return; }
    var hits = DATA.filter(function (r) { return words.every(function (w) { return r[1].indexOf(w) >= 0; }); }).slice(0, 80);
    info.textContent = hits.length + ' / ' + DATA.length;
    list.innerHTML = hits.map(function (r) {
      var t = esc(r[0]), u = r[4], ext = /^https?:/.test(u), page = /^s\//.test(u) ? u : '';
      return '<li>' + (u ? '<a class="rt" href="' + esc(u) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>' : t) +
        '<span>' + r[2] + ' · ' + r[3] + ' канал' +
        (r[5] ? ' · <button class="mbtn" data-id="' + r[5] + '" data-page="' + esc(page) + '">Қайси каналлар нима ёзди ▾</button>' : '') +
        '</span></li>';
    }).join('');
    if (hits.length === 1) { var b = list.querySelector('.mbtn'); if (b) toggle(b); }
    if (window.infotrendApplyScript) window.infotrendApplyScript();
    try { history.replaceState(null, '', '#q=' + encodeURIComponent(q.value)); } catch (e) {}
  }
  list.addEventListener('click', function (e) {
    var all = e.target.closest('.mall');
    if (all) { e.preventDefault(); all.closest('.matbox').querySelectorAll('li.more').forEach(function (x) { x.hidden = false; }); all.remove(); return; }
    var b = e.target.closest('.mbtn'); if (b) { e.preventDefault(); toggle(b); }
  });
  fetch('search.json').then(function (r) { return r.json(); }).then(function (d) {
    DATA = d.map(function (r) { return [r[0], norm(r[1]), r[2], r[3], r[4], r[5]]; });
    var m = location.hash.match(/q=([^&]*)/); if (m) q.value = decodeURIComponent(m[1]);
    run();
  });
  q.addEventListener('input', run);
  q.focus();
})();
