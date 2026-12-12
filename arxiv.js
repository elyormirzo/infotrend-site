// Arxiv: sanani tanlasangiz o'sha kun sahifasi ochiladi.
(function () {
  var i = document.getElementById('aday');
  if (!i) return;
  var days = (i.dataset.days || '').split(' ');
  i.addEventListener('change', function () {
    var v = i.value; if (!v) return;
    if (days.indexOf(v) < 0) {               // ma'lumot yo'q kun: eng yaqin bor kunga
      var best = null, t = Date.parse(v);
      days.forEach(function (d) { if (!best || Math.abs(Date.parse(d) - t) < Math.abs(Date.parse(best) - t)) best = d; });
      v = best;
    }
    location.href = i.dataset.up + 'arxiv/' + v + '.html';
  });
})();
