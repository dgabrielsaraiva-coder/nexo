// Peças comuns da interface: criação de elementos, fórmulas, teclado numérico e o personagem.
(function (NEXO) {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const DE_SVG = new Set(['svg', 'g', 'path', 'circle', 'rect', 'line', 'text', 'polyline']);

  function h(tag, attrs, ...filhos) {
    const e = DE_SVG.has(tag) ? document.createElementNS(SVG, tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const f of filhos.flat(Infinity)) if (f !== null && f !== undefined && f !== false) e.append(f);
    return e;
  }

  const milhar = (n) => { const [a, b] = n.split('.'); return a.replace(/\B(?=(\d{3})+$)/g, '.') + (b ? ',' + b : ''); };
  const { ler, semGrupo } = NEXO.expr, falar = NEXO.expr.falar;
  // Desenha a fórmula na tela, com leitura por extenso para leitor de tela.
  function formula(expr, classe = '') {
    const arvore = ler(expr);
    return h('span', { class: 'formula ' + classe, role: 'img', 'aria-label': falar(arvore) }, desenhar(arvore, true));
  }
  const sinal = (t, largo) => h('span', { class: largo ? 'op largo' : 'op' }, t);
  const TELA = { '+': '+', '-': '−', '=': '=', '<': '<', '>': '>', '<=': '≤', '>=': '≥', '->': '→' };
  const inicio = (n) => (n.t === 'potencia' ? inicio(n.a) : n);
  // 2*x vira 2x, mas 2*3 e x*x ficam com o ponto.
  const semPonto = (a, b) => ['letra', 'funcao', 'raiz', 'raiz3'].includes(inicio(b).t) && !(inicio(a).t === 'letra' && inicio(a).v === inicio(b).v);
  function desenhar(n, quebra) { // quebra: a linha pode ser dividida antes de um sinal
    const d = (x) => desenhar(x, false), raiz = (x, indice) => h('span', { class: 'raiz' }, indice ? h('sup', { class: 'indice' }, indice) : null, '√', h('span', { class: 'radicando' }, d(x)));
    switch (n.t) {
      case 'numero': return milhar(n.v);
      case 'letra': return h('i', null, n.v);
      case 'funcao': return [h('i', null, n.v), '(', d(n.a), ')'];
      case 'grupo': return ['(', desenhar(n.a, quebra), ')'];
      case 'menos': return ['−', d(n.a)];
      case 'potencia': return [d(n.a), h('sup', null, d(semGrupo(n.b)))];
      case 'fracao': return h('span', { class: 'frac' }, h('span', null, d(semGrupo(n.a))), h('span', null, d(semGrupo(n.b))));
      case 'raiz': return raiz(n.a);
      case 'raiz3': return raiz(n.a, '3');
      case 'abs': return ['|', d(n.a), '|'];
      default: return n.nos.map((x, i) => {
        if (!i) return desenhar(x, quebra);
        const s = n.sinais[i - 1], q = quebra ? h('wbr') : null;
        if (s === '*') return semPonto(n.nos[i - 1], x) ? d(x) : [sinal('·'), q, d(x)];
        if (s === ':') return [sinal('÷', true), q, d(x)];
        return [q, sinal(TELA[s], true), desenhar(x, quebra)];
      });
    }
  }
  // Texto comum com fórmulas entre crases: rico('some `1/2` e `x^2`').
  const rico = (t) => String(t).split('`').map((x, i) => (i % 2 ? formula(x) : x.replace(/R\$ /g, 'R$\u00a0')));

  const toque = () => globalThis.matchMedia('(pointer: coarse)').matches;
  // Campo de resposta com teclado próprio em telas de toque, porque alguns celulares escondem o sinal de menos.
  function campoResposta(enviar, rotulo = 'Sua resposta') {
    const campo = h('input', { type: 'text', id: 'resposta', class: 'campo', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', inputmode: toque() ? 'none' : 'text', 'aria-describedby': 'aviso' });
    const forma = h('form', { class: 'resposta', novalidate: true, onsubmit: (ev) => { ev.preventDefault(); enviar(campo.value); } }, h('label', { for: 'resposta' }, rotulo), campo);
    const por = (t) => () => {
      const a = campo.selectionStart ?? campo.value.length, b = campo.selectionEnd ?? a, v = campo.value;
      if (campo.disabled) return;
      if (t === '⌫') { const i = a === b ? Math.max(0, a - 1) : a; campo.value = v.slice(0, i) + v.slice(b); campo.setSelectionRange(i, i); }
      else { campo.value = v.slice(0, a) + t + v.slice(b); campo.setSelectionRange(a + 1, a + 1); }
    };
    const nomes = { '−': 'menos', '⌫': 'apagar', ',': 'vírgula', '/': 'barra de fração' };
    const teclado = h('div', { class: 'teclado', role: 'group', 'aria-label': 'Teclado numérico' },
      ['1', '2', '3', '−', '4', '5', '6', ',', '7', '8', '9', '/', '0', '⌫'].map((t) => h('button', { type: 'button', class: t === '0' || t === '⌫' ? 'tecla dupla' : 'tecla', 'aria-label': nomes[t] || null, onpointerdown: (ev) => ev.preventDefault(), onclick: por(t) }, t)));
    return { forma, campo, teclado };
  }

  const ICONES = { certo: 'M4 10.5l4 4 8-9', erro: 'M5 5l10 10M15 5L5 15' };
  const icone = (n) => h('svg', { viewBox: '0 0 20 20', width: 20, height: 20, 'aria-hidden': 'true', class: 'icone' }, h('path', { d: ICONES[n], fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));

  // Estado por forma, e não só por cor: vazio, meio cheio, cheio com visto.
  const NOMES_ESTADO = { novo: 'não iniciado', estudo: 'em estudo', dominado: 'dominado' };
  function selo(estado) {
    return h('svg', { viewBox: '0 0 18 18', width: 18, height: 18, role: 'img', 'aria-label': NOMES_ESTADO[estado], class: 'selo' },
      h('circle', { cx: 9, cy: 9, r: 7.5, fill: estado === 'dominado' ? 'currentColor' : 'none', stroke: 'currentColor', 'stroke-width': 2 }),
      estado === 'estudo' && h('path', { d: 'M9 1.5a7.5 7.5 0 0 1 0 15z', fill: 'currentColor' }),
      estado === 'dominado' && h('path', { d: 'M5.4 9.3l2.5 2.5 4.8-5.2', fill: 'none', class: 'visto', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  }

  function logo() {
    const traco = (d, c) => h('path', { d, fill: 'none', class: c, 'stroke-width': 8.5 });
    return h('svg', { viewBox: '0 0 190 60', class: 'logo', role: 'img', 'aria-label': NEXO.config.nome },
      h('text', { x: 0, y: 52 }, 'NE'), traco('M92 52C112 52 112 9 134 9', 'curva-a'), traco('M92 9C112 9 112 52 134 52', 'curva-b'), h('text', { x: 140, y: 52 }, 'O'));
  }

  // Noves, a calculadora de manivela. humor: neutro, pensando, contente, surpreso.
  function noves(humor = 'neutro') {
    const s = h('svg', { viewBox: '-62 -132 140 140', class: 'noves', role: 'img', 'aria-label': `${NEXO.config.maquina}, ${{ neutro: 'à espera', pensando: 'calculando', contente: 'contente', surpreso: 'com cara de surpresa' }[humor]}` });
    const p = (d, c, w) => s.append(h('path', { d, class: c, 'stroke-width': w || null, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    const c = (x, y, r, k) => s.append(h('circle', { cx: x, cy: y, r, class: k }));
    p('M44 -58h20v-26', 'n-linha', 7); c(64, -90, 9, 'n-acento');
    s.append(h('rect', { x: -24, y: -126, width: 48, height: 40, rx: 2, class: 'n-papel' }), h('text', { x: 0, y: -103, 'text-anchor': 'middle', class: 'n-texto' }, humor === 'pensando' ? '…' : '9 + 9'));
    p('M-42 -92h84q8 0 9 8l7 76q1 8-8 8h-100q-9 0-8-8l7-76q1-8 9-8z', 'n-corpo'); p('M20 -92h22q8 0 9 8l7 76q1 8-8 8h-24z', 'n-lado');
    s.append(h('rect', { x: -34, y: -80, width: 68, height: 34, rx: 8, class: 'n-visor' }));
    const olho = humor === 'surpreso' ? 11.5 : 10, dy = humor === 'pensando' ? -3 : 1;
    c(-15, -63, olho, 'n-olho'); c(15, -63, olho, 'n-olho'); c(-13, -63 + dy, 4.6, 'n-visor'); c(17, -63 + dy, 4.6, 'n-visor');
    p({ neutro: 'M-12 -34h24', pensando: 'M-8 -33h16', contente: 'M-13 -37q13 13 26 0', surpreso: 'M-5 -34a5 5 0 1 0 10 0a5 5 0 1 0 -10 0' }[humor], 'n-boca', 4);
    for (let i = 0; i < 4; i++) c(-30 + 20 * i, -15, 6, i === 3 ? 'n-acento' : 'n-tecla');
    return s;
  }

  function botao(texto, acao, { sec = false, ...attrs } = {}) {
    return h('button', { type: 'button', class: sec ? 'btn sec' : 'btn', onclick: acao, ...attrs }, texto);
  }
  const voltar = (para, texto) => h('a', { class: 'voltar', href: para }, h('span', { 'aria-hidden': 'true' }, '← '), texto);
  const semente = () => (globalThis.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now()) >>> 0;
  const segundos = (v) => v.toFixed(1).replace('.', ',') + ' s';

  NEXO.ui = { h, formula, rico, falar, campoResposta, icone, selo, NOMES_ESTADO, logo, noves, botao, voltar, semente, segundos, toque };
})(globalThis.NEXO);
