// Objetos manipuláveis de frações, potências e álgebra.
(function (NEXO) {
  'use strict';
  const { h, formula, rico, controle } = NEXO.ui;
  const caixa = (...filhos) => h('div', { class: 'objeto' }, ...filhos);
  const leitura = () => h('p', { class: 'leitura', role: 'status' });
  const seg = (s) => s.map((x, i) => (i % 2 ? formula(x) : x));

  // Duas frações na mesma barra, com cortes ajustáveis: só se contam juntas quando os cortes servem às duas.
  function barras({ a, b, c, d, max, inicial }) {
    const s = h('svg', { viewBox: '0 0 640 150', class: 'barras', role: 'img' }), texto = leitura(), L = 600, X = 20;
    function ver(n) {
      const nos = [];
      [[a, b, 14], [c, d, 84]].forEach(([p, q, y], k) => {
        nos.push(h('rect', { x: X, y, width: L, height: 52, class: 'fundo' }), h('rect', { x: X, y, width: L * p / q, height: 52, class: k ? 'parte dois' : 'parte' }));
        for (let i = 0; i <= n; i++) nos.push(h('path', { d: `M${X + L * i / n} ${y}v52`, class: 'corte' }));
      });
      const x = a * n / b, y = c * n / d, serve = Number.isInteger(x) && Number.isInteger(y);
      s.replaceChildren(...nos); s.setAttribute('aria-label', `Duas barras cortadas em ${n} partes. Uma tem ${a} sobre ${b} pintado e a outra ${c} sobre ${d}.`);
      const so = (k, p, q) => (Number.isInteger(k) ? [`Em ${n} partes, `, `${p}/${q}`, ` ocupa ${k}. `] : [`Em ${n} ${n === 1 ? 'parte' : 'partes'}, `, `${p}/${q}`, ' não termina em um corte. ']);
      texto.replaceChildren(...seg(serve ? [`Com ${n} partes, os dois terminam em um corte: `, `${x}/${n}+${y}/${n}=${x + y}/${n}`, '.'] : so(x, a, b)), ...(serve ? [] : seg(so(y, c, d))));
    }
    ver(inicial);
    return caixa(s, controle('Cortes', { min: 1, max, valor: inicial }, ver), texto);
  }

  // Quantas porções de 1/d cabem em alguns inteiros.
  function porcoes({ inteiros, max, inicial }) {
    const s = h('svg', { viewBox: '0 0 640 110', class: 'barras', role: 'img' }), texto = leitura(), w = (600 - 16 * (inteiros - 1)) / inteiros;
    function ver(d) {
      const nos = []; let n = 0;
      for (let k = 0; k < inteiros; k++) for (let i = 0; i < d; i++) { const x = 20 + k * (w + 16) + i * w / d; n++; nos.push(h('rect', { x, y: 20, width: w / d, height: 64, class: i % 2 ? 'parte dois' : 'parte' }), h('text', { x: x + w / d / 2, y: 59, 'text-anchor': 'middle', class: i % 2 ? 'sobre dois' : 'sobre' }, n)); }
      s.replaceChildren(...nos); s.setAttribute('aria-label', `${inteiros} inteiros com ${n} porções`);
      texto.replaceChildren(...seg(d === 1 ? [`Porções de 1 inteiro: cabem ${n}. `, `${inteiros}:1=${n}`] : ['Porções de ', `1/${d}`, `: cabem ${n}. `, `${inteiros}:(1/${d})=${inteiros}*${d}=${n}`]));
    }
    ver(inicial);
    return caixa(s, controle('Pedaços por inteiro', { min: 1, max, valor: inicial }, ver), texto);
  }

  // Uma lista de contas em ordem, para perceber o padrão de uma para a outra. itens: [[fórmula, texto]]
  function sequencia({ rotulo, itens }) {
    const lista = h('ol', { class: 'sequencia' }), texto = leitura();
    function ver(i) { lista.replaceChildren(...itens.slice(0, i + 1).map(([x], j) => h('li', { class: j === i ? 'agora' : null }, formula(x)))); texto.replaceChildren(...rico(itens[i][1])); }
    ver(0);
    return caixa(lista, controle(rotulo, { min: 1, max: itens.length, valor: 1, mostrar: (v) => `${v}/${itens.length}` }, (v) => ver(v - 1)), texto);
  }

  // Quadrado de lado a + b: os dois retângulos ab são o que falta em a² + b².
  function quadradoDaSoma({ a, b, max }) {
    const s = h('svg', { viewBox: '0 0 640 330', class: 'areas', role: 'img' }), texto = leitura(); let x = a, y = b;
    function ver() {
      const U = 280 / (2 * max), A = x * U, B = y * U, ox = 320 - (A + B) / 2, oy = 34, nos = [];
      const r = (px, py, w, k, c, t) => { nos.push(h('rect', { x: px, y: py, width: w, height: k, class: c })); if (Math.min(w, k) > 17) nos.push(h('text', { x: px + w / 2, y: py + k / 2 + 6, 'text-anchor': 'middle', class: c.includes('quadrado') ? 'sobre' : 'dentro' }, t)); };
      r(ox, oy, A, A, 'quadrado', x * x); r(ox + A, oy, B, A, 'falta', x * y); r(ox, oy + A, A, B, 'falta', x * y); r(ox + A, oy + A, B, B, 'quadrado', y * y);
      nos.push(h('text', { x: ox + A / 2, y: oy - 9, 'text-anchor': 'middle' }, `a = ${x}`), h('text', { x: ox + A + B / 2, y: oy - 9, 'text-anchor': B < 50 ? 'start' : 'middle' }, `b = ${y}`));
      s.replaceChildren(...nos); s.setAttribute('aria-label', `Quadrado de lado ${x + y}, com áreas ${x * x}, ${x * y}, ${x * y} e ${y * y}`);
      texto.replaceChildren(formula(`(${x}+${y})^2=${x * x}+2*${x * y}+${y * y}=${(x + y) ** 2}`), h('span', null, `. Só os quadrados azuis somam ${x * x + y * y}. Faltariam ${2 * x * y}.`));
    }
    ver();
    return caixa(s, controle('Lado a', { min: 1, max, valor: a }, (v) => { x = v; ver(); }), controle('Lado b', { min: 1, max, valor: b }, (v) => { y = v; ver(); }), texto);
  }

  // Retângulo de altura a e base b + c: a área total é a soma das duas partes.
  function distributiva({ a, b, c }) {
    const s = h('svg', { viewBox: '0 0 640 220', class: 'areas', role: 'img' }), texto = leitura(); let x = a, y = b;
    function ver() {
      const U = 34, H = x * 30, ox = 320 - (y + c) * U / 2, oy = 32;
      s.replaceChildren(h('rect', { x: ox, y: oy, width: y * U, height: H, class: 'quadrado' }), h('rect', { x: ox + y * U, y: oy, width: c * U, height: H, class: 'falta' }),
        h('text', { x: ox + y * U / 2, y: oy - 9, 'text-anchor': 'middle' }, y), h('text', { x: ox + (y + c / 2) * U, y: oy - 9, 'text-anchor': 'middle' }, c), h('text', { x: ox - 14, y: oy + H / 2 + 5, 'text-anchor': 'end' }, x),
        h('text', { x: ox + y * U / 2, y: oy + H / 2 + 6, 'text-anchor': 'middle', class: 'sobre' }, x * y), h('text', { x: ox + (y + c / 2) * U, y: oy + H / 2 + 6, 'text-anchor': 'middle', class: 'dentro' }, x * c));
      s.setAttribute('aria-label', `Retângulo de altura ${x} e base ${y} mais ${c}`);
      texto.replaceChildren(formula(`${x}*(${y}+${c})=${x}*${y}+${x}*${c}=${x * (y + c)}`), '. A altura vale para as duas partes.');
    }
    ver();
    return caixa(s, controle('Altura', { min: 1, max: 6, valor: a }, (v) => { x = v; ver(); }), controle('Primeira parte', { min: 1, max: 9, valor: b }, (v) => { y = v; ver(); }), texto);
  }

  // Área e lado de um quadrado: a raiz devolve o lado.
  function ladoDoQuadrado({ inicial }) {
    const s = h('svg', { viewBox: '0 0 640 220', class: 'areas', role: 'img' }), texto = leitura();
    function ver(l) {
      const U = 18, w = l * U, ox = 320 - w / 2, oy = 24, nos = [h('rect', { x: ox, y: oy, width: w, height: w, class: 'falta' })];
      for (let i = 1; i < l; i++) nos.push(h('path', { d: `M${ox + i * U} ${oy}v${w}M${ox} ${oy + i * U}h${w}`, class: 'corte' }));
      nos.push(h('text', { x: 320, y: oy - 8, 'text-anchor': 'middle' }, `lado ${l}`)); s.replaceChildren(...nos); s.setAttribute('aria-label', `Quadrado de lado ${l} e área ${l * l}`);
      texto.replaceChildren(formula(`${l}^2=${l * l}`), ' e ', formula(`raiz(${l * l})=${l}`), '. A raiz pergunta qual é o lado de quem tem essa área.');
    }
    ver(inicial);
    return caixa(s, controle('Lado', { min: 1, max: 10, valor: inicial }, ver), texto);
  }
  Object.assign(NEXO.ui.objetos, { barras, porcoes, sequencia, quadradoDaSoma, distributiva, ladoDoQuadrado });
})(globalThis.NEXO);
