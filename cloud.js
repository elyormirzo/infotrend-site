// So'z buluti (tipografik kollaj): so'zlar har xil o'lcham, yo'nalish va shaklda bir-biriga zich joylashadi.
(function () {
  var box = document.querySelector('.cloud');
  if (!box) return;
  var words = Array.prototype.slice.call(box.querySelectorAll('a'));
  if (!words.length) return;

  function layout() {
    box.classList.remove('flat');  // o'lchash uchun so'zlar absolyut joylashuvda bo'lsin
    var W = box.clientWidth, H = W < 520 ? Math.round(W * 1.05) : Math.max(260, Math.round(W * 0.45));
    box.style.height = H + 'px';
    var max = Math.max.apply(null, words.map(function (a) { return +a.dataset.w; })) || 1;
    var big = Math.round(W * (W < 520 ? 0.17 : 0.11)), small = W < 520 ? 12 : 14;
    var placed = [], pad = 1;
    var hit = function (r) {
      if (r.x < 0 || r.y < 0 || r.x + r.w > W || r.y + r.h > H) return true;
      for (var i = 0; i < placed.length; i++) {
        var p = placed[i];
        if (r.x < p.x + p.w && r.x + r.w > p.x && r.y < p.y + p.h && r.y + r.h > p.y) return true;
      }
      return false;
    };
    var ratio = W / H, cx = W / 2, cy = H / 2;
    words.forEach(function (a, i) {
      var k = Math.sqrt(+a.dataset.w / max);
      var size = small + (big - small) * k;
      var upper = i % 4 === 1 || i % 7 === 3;          // ba'zilari BOSH HARFLARDA
      var rot = i > 0 && (i % 5 === 2 || i % 5 === 4 || i % 7 === 0);  // ~40% tik
      a.className = 'c' + (i === 0 ? 1 : (i * 7) % 5) + (upper ? ' up' : '');
      a.style.fontWeight = k > .55 ? 800 : k > .3 ? 700 : (i % 2 ? 600 : 500);
      a.style.transform = ''; a.hidden = false;
      for (var tries = 0; tries < 6; tries++, size *= 0.85) {
        a.style.fontSize = Math.round(size) + 'px';
        var tw = a.offsetWidth, th = a.offsetHeight * 0.82;
        var bw = rot ? th : tw, bh = rot ? tw : th, ok = null;
        for (var t = 0; t < 2600; t++) {
          var ang = t * 0.3, rad = 1.6 * Math.sqrt(t) * 3;
          var x = cx + rad * Math.cos(ang) * Math.sqrt(ratio) - bw / 2;
          var y = cy + rad * Math.sin(ang) / Math.sqrt(ratio) - bh / 2;
          var r = { x: x - pad, y: y - pad, w: bw + 2 * pad, h: bh + 2 * pad };
          if (!hit(r)) { ok = r; break; }
        }
        if (ok) {
          placed.push(ok);
          var left = ok.x + pad + bw / 2 - tw / 2, top = ok.y + pad + bh / 2 - a.offsetHeight / 2;
          a.style.left = Math.round(left) + 'px'; a.style.top = Math.round(top) + 'px';
          if (rot) a.style.transform = 'rotate(-90deg)';
          return;
        }
      }
      a.hidden = true;
    });
    box.classList.add('ready');
  }

  var go = function () { try { layout(); } catch (e) { box.classList.add('flat', 'ready'); } };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(go, 150); });
  var sb = document.getElementById('script-btn');
  if (sb) sb.addEventListener('click', function () { setTimeout(go, 30); });  // lotin/kirill: so'z uzunligi o'zgaradi
})();
