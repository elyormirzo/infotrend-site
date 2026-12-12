// Kichik chiziq: so'nggi 6 soatda mavzuni yozgan kanallar soni (jami). Bitta qator, rangi CSS'dan.
document.querySelectorAll('[data-spark]').forEach(el => {
  const v = el.dataset.spark.split(',').map(Number), W = 92, H = 28, max = Math.max(...v) || 1;
  const p = v.map((y, i) => [i * (W - 6) / (v.length - 1) + 3, H - 4 - y / max * (H - 8)]);
  const d = p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  const e = p[p.length - 1];
  el.insertAdjacentHTML('beforeend', `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="${v.join(' → ')}">
    <path class="a" d="${d} L${e[0]} ${H} L3 ${H} Z"/><path class="l" d="${d}"/><circle class="d" cx="${e[0]}" cy="${e[1]}" r="3"/></svg>`);
});
