// Mavzu qizib borishi: soatlar bo'yicha yozgan kanallar soni (jami). Bitta qator, ko'rsatkich + izoh.
const box = document.getElementById('growth');
if (box) {
  const H = box.dataset.h.split(','), V = box.dataset.v.split(',').map(Number), unit = box.dataset.unit || '';
  const W = 640, Ht = 230, L = 34, R = 26, T = 14, B = 28;
  const step = Math.max(5, Math.ceil(Math.max(...V) / 4 / 5) * 5), max = step * 4;
  const x = i => L + i * (W - L - R) / Math.max(1, V.length - 1), y = v => T + (1 - v / max) * (Ht - T - B);
  const every = Math.ceil(H.length / 8);
  let g = '';
  for (let t = 0; t <= max; t += step) g += `<line class="g" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text class="t" x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`;
  H.forEach((h, i) => { if (i % every === 0 || i === H.length - 1) g += `<text class="t" x="${x(i)}" y="${Ht - 8}" text-anchor="middle">${h}</text>`; });
  const d = V.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ');
  box.innerHTML = `<svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="${V.join(', ')}">${g}
    <path class="a" d="${d} L${x(V.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z"/><path class="l" d="${d}"/>
    <line class="x" y1="${T}" y2="${y(0)}" visibility="hidden"/><circle class="d" r="4.5" visibility="hidden"/>
    <rect x="${L - 10}" y="0" width="${W - L - R + 20}" height="${Ht}" fill="transparent"/></svg><div class="tip"></div>`;
  const svg = box.querySelector('svg'), tip = box.querySelector('.tip'), cx = svg.querySelector('.x'), cd = svg.querySelector('.d');
  const show = i => {
    const r = svg.getBoundingClientRect();
    cx.setAttribute('x1', x(i)); cx.setAttribute('x2', x(i)); cd.setAttribute('cx', x(i)); cd.setAttribute('cy', y(V[i]));
    cx.setAttribute('visibility', 'visible'); cd.setAttribute('visibility', 'visible');
    tip.innerHTML = `<b>${H[i]}</b> · ${V[i]} ${unit}` + (i ? ` (+${V[i] - V[i - 1]})` : '');
    tip.style.display = 'block';
    tip.style.left = Math.min(r.width - 150, Math.max(0, x(i) * r.width / W - 60)) + 'px'; tip.style.top = '0px';
  };
  svg.addEventListener('mousemove', e => {
    const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) * W / r.width;
    show(Math.max(0, Math.min(V.length - 1, Math.round((px - L) / ((W - L - R) / Math.max(1, V.length - 1))))));
  });
  svg.addEventListener('mouseleave', () => { tip.style.display = 'none'; cx.setAttribute('visibility', 'hidden'); cd.setAttribute('visibility', 'hidden'); });
}
