// Campus em perspectiva isométrica. Cada módulo é um prédio que ganha acabamento conforme o estado.
(function (NEXO) {
  'use strict';
  const { h } = NEXO.ui;
  const K = Math.cos(Math.PI / 6), U = 35, OX = 400, OY = 60;
  const LUGAR = { 1: [1, 10.5], 2: [5.5, 10.5], 3: [10, 10.5], 4: [14, 10.5], 5: [1, 6.6], 6: [5.5, 6.6], 7: [9.8, 6.6], 8: [14, 6.4], 9: [1.2, 3], 10: [5.6, 2.6], 11: [9.8, 2.8], 12: [13.8, 2.6] };
  const ARVORES = [[.5, 8.5], [4.2, 9.9], [4.1, 12.6], [8.5, 8.6], [8.6, 12.9], [12.8, 8.5], [12.9, 12.8], [17.4, 8.5], [4.1, 4.9], [8.5, 4.8], [12.7, 4.9], [17.5, 12.9], [17.4, 4.8], [9.4, 8.6], [13.6, 4.8], [5, 8.5]];
  const p = (x, y, z = 0) => [OX + (x - y) * K * U, OY + (x + y) * .5 * U - z * U];
  const d = (pts) => 'M' + pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L');
  const face = (pts, c) => h('path', { d: d(pts) + 'z', class: c });

  function predio(n, x, y) {
    const g = [], add = (...l) => g.push(...l);
    const cx = (a, b, w, e, alt, z = 0) => { a += x; b += y; add(face([p(a, b, z + alt), p(a + w, b, z + alt), p(a + w, b + e, z + alt), p(a, b + e, z + alt)], 'topo'), face([p(a, b + e, z + alt), p(a + w, b + e, z + alt), p(a + w, b + e, z), p(a, b + e, z)], 'esq'), face([p(a + w, b, z + alt), p(a + w, b + e, z + alt), p(a + w, b + e, z), p(a + w, b, z)], 'dir')); };
    const jan = (a, b, w, e, alt, z, nx, ny, nz) => {
      a += x; b += y;
      for (let i = 0; i < nz; i++) {
        const m = z + alt * (i + .28) / nz, t = z + alt * (i + .78) / nz;
        for (let j = 0; j < nx; j++) { const u = a + w * (j + .12) / nx, v = a + w * (j + .88) / nx; add(face([p(u, b + e, t), p(v, b + e, t), p(v, b + e, m), p(u, b + e, m)], 'vidro')); }
        for (let j = 0; j < ny; j++) { const u = b + e * (j + .12) / ny, v = b + e * (j + .88) / ny; add(face([p(a + w, u, t), p(a + w, v, t), p(a + w, v, m), p(a + w, u, m)], 'vidro')); }
      }
    };
    const pil = (a, b, w, e, alt, nn, m) => { for (let i = 0; i < nn; i++) cx(a + (w - .12) * i / (nn - 1), b + e - .12, .12, .12, alt); for (let i = 0; i < m; i++) cx(a + w - .12, b + (e - .12) * i / (m - 1), .12, .12, alt); };
    ({
      1() { cx(.2, .2, 1.7, 1.1, .6); pil(0, 0, 2.5, 1.8, .75, 5, 4); cx(-.1, -.1, 2.7, 2, .16, .75); },
      2() { cx(-.2, -.2, 2.9, 2.3, .14); cx(.3, .3, 1.9, 1.3, .5, .14); pil(0, 0, 2.5, 1.9, .6, 5, 4); cx(0, 0, 2.5, 1.9, 1.35, .62); jan(0, 0, 2.5, 1.9, 1.35, .62, 9, 7, 3); cx(.8, .6, .8, .6, .2, 1.97); },
      3() { cx(0, 0, 2.5, 1.8, .3); for (let i = 0; i < 5; i++) { const a = x + .5 * i; add(face([p(a, y + 1.8, .3), p(a + .25, y + 1.8, .95), p(a + .25, y, .95), p(a, y, .3)], 'esq'), face([p(a + .5, y + 1.8, .3), p(a + .25, y + 1.8, .95), p(a + .25, y, .95), p(a + .5, y, .3)], 'topo')); } },
      4() { cx(0, 0, 2.6, 1.8, .9); jan(0, 0, 2.6, 1.8, .9, 0, 4, 3, 1); for (let i = 0; i < 4; i++) { const a = x + .65 * i; add(face([p(a, y + 1.8, .9), p(a, y + 1.8, 1.35), p(a + .65, y + 1.8, .9)], 'esq'), face([p(a, y + 1.8, 1.35), p(a, y, 1.35), p(a + .65, y, .9), p(a + .65, y + 1.8, .9)], 'topo')); } },
      5() { cx(0, 0, 1.5, 1.6, 1.7); jan(0, 0, 1.5, 1.6, 1.7, 0, 3, 4, 4); cx(1.5, .3, 1, 1.1, .6); },
      6() { cx(0, 0, 2.7, 1.6, 1); jan(0, 0, 2.7, 1.6, 1, 0, 8, 4, 2); cx(.3, .4, .4, .4, .5, 1); cx(1, .4, .4, .4, .5, 1); },
      7() { cx(0, 0, 1.6, 1.7, 1.2); jan(0, 0, 1.6, 1.7, 1.2, 0, 4, 4, 2); cx(1.6, .4, 1, .8, .55); cx(2.05, .1, .22, .22, 2.1); },
      8() { cx(0, 0, 2.7, 2, .3); cx(.3, .25, 2.1, 1.5, .3, .3); cx(.6, .5, 1.5, 1, .3, .6); cx(.9, .75, .9, .5, .2, .9); },
      9() { [[.4, 1], [.75, 2], [1.45, 4], [2.8, 8]].forEach(([alt, z], i) => { cx(.6 * i, 0, .6, 1.3, alt); jan(.6 * i, 0, .6, 1.3, alt, 0, 2, i === 3 ? 3 : 0, z); }); },
      10() {
        cx(0, 0, 2, 2, .55); const [a, b] = p(x + 1, y + 1, .55), r = .85 * U * 1.2;
        add(h('path', { class: 'esq', d: `M${a - r} ${b}A${r} ${r * .577} 0 0 0 ${a + r} ${b}A${r} ${r} 0 0 0 ${a - r} ${b}z` }), h('path', { class: 'risco', d: `M${a} ${b - r}Q${a + r * .7} ${b - r * .4} ${a + r * .35} ${b + r * .52}M${a} ${b - r}Q${a - r * .2} ${b - r * .4} ${a - r * .1} ${b + r * .57}` }));
      },
      11() { cx(0, 0, .6, .6, 2.4); pil(.9, .2, 2.2, 1.2, .8, 5, 2); cx(.9, .2, 2.2, 1.2, .1, .8); },
      12() { for (let i = 0; i < 8; i++) cx(.36 * i, 0, .36, 1, .45 + .06 * i * i); },
    })[n]();
    return g;
  }

  // estados: {1: 'novo'|'estudo'|'dominado', ...}; atual: número em destaque; abrir(n): clique no prédio disponível.
  function campus(estados, atual, abrir) {
    const s = h('svg', { viewBox: '-34 40 988 590', class: 'campus', 'aria-hidden': 'true', focusable: 'false' });
    let grade = '';
    for (let i = 0; i <= 18; i++) grade += d([p(i, 0), p(i, 14)]);
    for (let i = 0; i <= 14; i++) grade += d([p(0, i), p(18, i)]);
    s.append(h('path', { d: grade, class: 'grade' }));
    for (const a of [9.35, 5.45]) s.append(face([p(0, a - .3), p(18, a - .3), p(18, a + .3), p(0, a + .3)], 'rua'));
    for (const a of [4.6, 9, 13.2]) s.append(face([p(a - .2, 0), p(a + .2, 0), p(a + .2, 14), p(a - .2, 14)], 'rua'));
    const itens = Object.entries(LUGAR).map(([n, [x, y]]) => ({ n: Number(n), x, y })).concat(ARVORES.map(([x, y]) => ({ n: 0, x, y }))).sort((a, b) => a.x + a.y - b.x - b.y);
    for (const { n, x, y } of itens) {
      if (!n) {
        const [a, b] = p(x, y), r = U * .34;
        s.append(h('path', { d: `M${a} ${b}V${b - r * 1.6}`, class: 'tronco' }), h('circle', { cx: a, cy: b - r * 2.1, r, class: 'copa' }));
        continue;
      }
      s.append(h('g', { class: `predio ${estados[n] || 'novo'}${abrir && estados[n] ? ' aberto' : ''}`, onclick: estados[n] ? () => abrir(n) : null }, predio(n, x, y)));
    }
    for (const [n, [x, y]] of Object.entries(LUGAR)) {
      const [a, b] = p(x + 1.9, y + 2.5);
      s.append(h('g', { class: Number(n) === atual ? 'pino atual' : 'pino' }, h('circle', { cx: a, cy: b, r: 12.5 }), h('text', { x: a, y: b + 5, 'text-anchor': 'middle' }, n === '12' ? '∫' : n)));
    }
    return s;
  }
  NEXO.ui.campus = campus;
})(globalThis.NEXO);
