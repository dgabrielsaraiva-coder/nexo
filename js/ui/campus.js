// Campus em perspectiva isométrica. Cada módulo é um lugar que sai do traço e ganha cor quando é dominado.
(function (NEXO) {
  'use strict';
  const { h } = NEXO.ui, { U, p, caminho, cx, poe, pintar, comeca, LUGARES } = NEXO.planta, { GENTE, MOB, ARV, semear, banco, lixeiras } = NEXO.gente;
  const BASE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const POSTES = [[8.9, 14], [11.5, 14], [14.9, 15], [18.2, 14], [17.4, 15.8], [2.6, 7.2], [2.6, 12], [10.3, 17.6], [10.3, 20.8], [4.4, 9.5], [16.1, 17.6]];
  const CAMINHOS = [[2.9, 5.4, .5, 8.2], [2.9, 9.7, 3.1, .45], [8.3, 13, .5, 1.1], [7.4, 14.1, 9.1, .5], [13.7, 10.7, .5, 3.4], [16.5, 14.1, 4.1, .5], [16.3, 14.6, .5, 10.8], [10.6, 14.6, .5, 10.8], [18.8, 12.6, .4, 1.5], [4.9, 17.2, .6, 2]];
  const PINOS = { 12: [16.7, 2.3, 3.5], 3: [3.3, 4.4, 2.35], 2: [13.2, 5.9, 1.6], 1: [17.5, 5.1, 2.4], 6: [8.6, 11.4, 2.2], 7: [22.5, 6.2, 3.1], 9: [19, 11.4, 2.6], 5: [24, 10.8, 1.9], 10: [23.5, 14.6, 1.1], 4: [5.4, 15, 3.3], 11: [5.6, 22, 2.2], 8: [17.6, 25.9, 0] };

  const mancha = (pts, cor) => poe(`<path d="${caminho(pts)}z" style="fill:var(${cor})"/>`);
  const retangulo = (x, y, w, e, cor) => mancha([p(x, y), p(x + w, y), p(x + w, y + e), p(x, y + e)], cor);
  const roda = (x, y, r, cor) => mancha([...Array(32)].map((_, i) => p(x + r * Math.cos(i * Math.PI / 16), y + r * Math.sin(i * Math.PI / 16))), cor);

  function chao() {
    retangulo(-1.6, 0, 28.2, 26, '--chao'); retangulo(-1.6, 0, 1.5, 26, '--rua'); retangulo(-.1, 6.3, 15.6, .9, '--rua'); retangulo(14.7, 2.8, .8, 4.4, '--rua');
    for (const c of CAMINHOS) retangulo(...c, '--caminho');
    for (const [x, y] of [[16.5, 14.35], [3.15, 9.9]]) { roda(x, y, 1.15, '--caminho'); roda(x, y, .6, '--chao'); }
  }
  function arvore(x, y) {
    const [a, b] = p(x, y), r = U * .36;
    poe(`<path d="M${a} ${b}V${b - r * 1.5}" stroke="#7a6248" stroke-width="2.4"/><circle cx="${a}" cy="${b - r * 2}" r="${r}" style="fill:var(--copa)"/><circle cx="${a - r * .3}" cy="${b - r * 2.25}" r="${r * .5}" fill="#fff" opacity=".18"/>`);
  }
  function poste(x, y) {
    const [a, b] = p(x, y);
    poe(`<g class="poste"><ellipse cx="${a}" cy="${b}" rx="38" ry="22" fill="url(#luz)"/><path d="M${a} ${b}v-24" stroke="#9fb0d0" stroke-width="1.6"/><circle cx="${a}" cy="${b - 25}" r="3.4" fill="#ffe6a8"/></g>`);
  }
  function carro(i) {
    const x = .05, y = 10 + i * 1.05;
    pintar('cheio'); cx(x, y, .85, .45, .2, .06, 'carro' + i % 3); cx(x + .2, y + .04, .45, .37, .16, .26, 'parabrisa');
  }
  // Quem está atrás é pintado primeiro. a vem antes de b se termina antes de b começar em um dos dois eixos.
  function emOrdem(itens) {
    const antes = ({ r: a }, { r: b }) => a[0] + a[2] <= b[0] + .01 || a[1] + a[3] <= b[1] + .01, fila = [...itens], ordem = [];
    while (fila.length) { const k = fila.findIndex((b, i) => fila.every((a, j) => i === j || !(antes(a, b) && !antes(b, a)))); ordem.push(fila.splice(Math.max(0, k), 1)[0]); }
    return ordem;
  }

  // estados: {1: 'novo'|'estudo'|'dominado', ...}; atual: número em destaque; abrir(n): clique no lugar disponível.
  function campus(estados, atual, abrir) {
    const saida = comeca(), dominado = (n) => estados[n] === 'dominado', vida = Object.keys(LUGARES).some(dominado), completo = BASE.every(dominado);
    chao();
    const itens = Object.entries(LUGARES).map(([n, o]) => ({ r: o.r, d() {
      poe(`<g class="predio ${estados[n] || 'novo'}${abrir && estados[n] ? ' aberto' : ''}" data-n="${n}">`);
      pintar(dominado(n) ? 'cheio' : estados[n] === 'estudo' || Number(n) === atual ? 'atual' : 'traco'); o.d(); poe('</g>');
    } }));
    for (const [x, y] of ARV) itens.push({ r: [x - .2, y - .2, .4, .4], d: () => arvore(x, y) });
    if (vida) for (const [x, y] of POSTES) itens.push({ r: [x - .05, y - .05, .1, .1], d: () => poste(x, y) });
    if (completo) for (let i = 0; i < 7; i++) itens.push({ r: [.05, 10 + i * 1.05, .95, .5], d: () => carro(i) });
    for (const g of GENTE) if (dominado(g.m)) itens.push({ r: g.r, d() { semear(g.s); poe(`<g class="gente${g.extra ? ' extra' : ''}">`); g.d(); poe('</g>'); } });
    for (const [t, x, y, eixo] of MOB) {
      const c = t === 'b' ? 1.25 : 1.4, l = t === 'b' ? .36 : .3;
      itens.push({ r: eixo === 'x' ? [x, y, c, l] : [x, y, l, c], d() { pintar(vida ? 'cheio' : 'traco'); (t === 'b' ? banco : lixeiras)(x, y, eixo); } });
    }
    emOrdem(itens).forEach((i) => i.d());
    for (const [n, q] of Object.entries(PINOS)) {
      const [a, b] = p(...q);
      poe(`<g class="pino${dominado(n) ? ' feito' : ''}${Number(n) === atual ? ' atual' : ''}" transform="translate(${a.toFixed(1)} ${b.toFixed(1)})"><circle r="21"/><text text-anchor="middle" dy=".35em">${n === '12' ? '∫' : n}</text></g>`);
    }
    const s = h('svg', { viewBox: '-724 -30 1420 836', class: `campus${completo ? ' completo' : vida ? ' vida' : ''}`, 'aria-hidden': 'true', focusable: 'false', onclick: (ev) => { const e = ev.target.closest('.aberto'); if (e) abrir(Number(e.dataset.n)); } });
    s.innerHTML = '<defs><radialGradient id="luz"><stop offset="0" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>' + saida.join('');
    return s;
  }
  NEXO.ui.campus = campus;
})(globalThis.NEXO);
