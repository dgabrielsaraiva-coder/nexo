// Objetos manipuláveis de frações e de sequências de contas.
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

  // Fração na reta: passa de 1, chega a zero e fica negativa.
  function retaFracao({ a, b }) {
    const s = h('svg', { viewBox: '0 0 640 120', class: 'reta', role: 'img' }), texto = leitura(), X = (v) => 320 + v * 74; let n = a, d = b;
    function ver() {
      const nos = [h('path', { d: 'M12 74H628', class: 'eixo' })], v = n / d, i = Math.floor(Math.abs(n) / d), r = Math.abs(n) % d, inteiro = r === 0;
      for (let k = -4 * d; k <= 4 * d; k++) nos.push(h('path', { d: `M${X(k / d)} ${k % d ? 69 : 62}v${k % d ? 10 : 24}`, class: 'eixo' }));
      for (let k = -4; k <= 4; k++) nos.push(h('text', { x: X(k), y: 110, 'text-anchor': 'middle', class: k ? null : 'zero' }, String(k).replace('-', '−')));
      if (n) nos.push(h('path', { d: `M${X(0)} 40H${X(v)}M${X(v) - 9 * Math.sign(n)} 32L${X(v)} 40L${X(v) - 9 * Math.sign(n)} 48`, class: 'seta' }));
      nos.push(h('circle', { cx: X(v), cy: 74, r: 9, class: 'ponto' })); s.replaceChildren(...nos); s.setAttribute('aria-label', `Reta de menos 4 a 4, cada inteiro com ${d} partes iguais. A fração ${n} sobre ${d} está marcada.`);
      const sinal = n < 0 ? '-' : '', misto = i && !inteiro ? `=${n < 0 ? `-(${i}+${r}/${d})` : `${i}+${r}/${d}`}` : inteiro ? `=${sinal}${i}` : '';
      texto.replaceChildren(formula(`${n}/${d}${misto}`), n === 0 ? '. Nenhum pedaço.' : `. ${Math.abs(n)} ${Math.abs(n) === 1 ? 'pedaço' : 'pedaços'} para a ${n < 0 ? 'esquerda, porque o número é negativo' : 'direita'}${i && !inteiro ? ', passando de um inteiro' : ''}.`);
    }
    ver();
    return caixa(s, controle('Pedaços', { min: -8, max: 8, valor: a }, (v) => { n = v; ver(); }), controle('Partes por inteiro', { min: 2, max: 6, valor: b }, (v) => { d = v; ver(); }), texto);
  }

  // Uma lista de contas em ordem, para perceber o padrão de uma para a outra. itens: [[fórmula, texto]]
  function sequencia({ rotulo, itens }) {
    const lista = h('ol', { class: 'sequencia' }), texto = leitura();
    function ver(i) { lista.replaceChildren(...itens.slice(0, i + 1).map(([x], j) => h('li', { class: j === i ? 'agora' : null }, formula(x)))); texto.replaceChildren(...rico(itens[i][1])); }
    ver(0);
    return caixa(lista, controle(rotulo, { min: 1, max: itens.length, valor: 1, mostrar: (v) => `${v}/${itens.length}` }, (v) => ver(v - 1)), texto);
  }

  Object.assign(NEXO.ui.objetos, { barras, porcoes, retaFracao, sequencia });
})(globalThis.NEXO);
