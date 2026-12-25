// Objetos manipuláveis das explicações. Funcionam por arraste, toque, clique e teclado.
(function (NEXO) {
  'use strict';
  const { h, formula } = NEXO.ui;
  const par = (n) => (n < 0 ? `(${n})` : String(n));

  function reta(min, max, passo, rotulo) {
    const L = 640, X = (v) => 24 + (v - min) * (L - 48) / (max - min);
    const s = h('svg', { viewBox: `0 0 ${L} 120`, class: 'reta', role: 'group', 'aria-label': rotulo });
    s.append(h('path', { d: `M12 80H${L - 12}`, class: 'eixo' }));
    for (let v = min; v <= max; v += passo) s.append(h('path', { d: `M${X(v)} 74v12`, class: 'eixo' }), h('text', { x: X(v), y: 106, 'text-anchor': 'middle', class: v === 0 ? 'zero' : null }, String(v).replace('-', '−')));
    return { s, X, V: (x) => min + (x - 24) * (max - min) / (L - 48), L };
  }

  // Controle deslizante com rótulo e valor: funciona por arraste, toque e teclado.
  function controle(rotulo, { min, max, passo = 1, valor, mostrar = (v) => String(v).replace('-', '−').replace('.', ',') }, aoMudar) {
    const saida = h('output', null, mostrar(valor)), campo = h('input', { type: 'range', min, max, step: passo, value: valor, 'aria-label': rotulo, 'aria-valuetext': mostrar(valor), oninput() { const v = Number(campo.value); saida.textContent = mostrar(v); campo.setAttribute('aria-valuetext', mostrar(v)); aoMudar(v); } });
    return h('label', { class: 'controle' }, h('span', null, rotulo), campo, saida);
  }

  // Unidades positivas e negativas em duas fileiras: cada par vale zero, e sobra o que não formou par.
  function pares({ positivos, negativos }) {
    let a = positivos, b = negativos; const s = h('svg', { viewBox: '0 0 640 150', class: 'pares', role: 'img' }), texto = h('p', { class: 'leitura', role: 'status' });
    function ver() {
      const n = Math.min(a, b), nos = [];
      for (let i = 0; i < Math.max(a, b); i++) {
        const x = 50 + i * 60;
        if (i < n) nos.push(h('rect', { x: x - 24, y: 8, width: 48, height: 128, rx: 10, class: 'caixa' }));
        if (i < a) nos.push(h('circle', { cx: x, cy: 40, r: 19, class: i < n ? 'mais anulado' : 'mais' }), h('text', { x, y: 47, 'text-anchor': 'middle', class: i < n ? null : 'cheio' }, '+1'));
        if (i < b) nos.push(h('circle', { cx: x, cy: 104, r: 19, class: i < n ? 'menos anulado' : 'menos' }), h('text', { x, y: 111, 'text-anchor': 'middle' }, '−1'));
      }
      s.replaceChildren(...nos); s.setAttribute('aria-label', `${a} unidades positivas, ${b} negativas, ${n} pares que valem zero`);
      texto.replaceChildren(formula(`${a}+${par(-b)}`), ' = ', formula(String(a - b)), `. ${n === 1 ? 'Um par vale zero' : `${n} pares valem zero`}${a === b ? ' e não sobra nada.' : `, e ${Math.abs(a - b) === 1 ? 'sobra 1 unidade' : `sobram ${Math.abs(a - b)} unidades`} do lado ${a > b ? 'positivo' : 'negativo'}.`}`);
    }
    ver();
    return h('div', { class: 'objeto' }, s, controle('Entradas', { min: 0, max: 10, valor: a }, (v) => { a = v; ver(); }), controle('Dívidas', { min: 0, max: 10, valor: b }, (v) => { b = v; ver(); }), texto);
  }

  // Fichas de ganho e dívida: tirar uma dívida faz o saldo subir.
  function fichas({ valores }) {
    const r = reta(-15, 15, 5, 'Reta do saldo'), dentro = valores.map(() => true);
    const ponto = h('circle', { cx: 0, cy: 80, r: 11, class: 'ponto' }), seta = h('path', { class: 'seta' });
    const texto = h('p', { class: 'leitura', role: 'status' }), saldo = () => valores.reduce((s, v, i) => s + (dentro[i] ? v : 0), 0);
    r.s.append(seta, ponto);
    const por = (v) => ponto.style.setProperty('transform', `translateX(${r.X(v)}px)`);
    const botoes = valores.map((v, i) => h('button', { type: 'button', class: v < 0 ? 'ficha divida' : 'ficha ganho', 'aria-pressed': 'true', onclick() {
      const antes = saldo(); dentro[i] = !dentro[i]; const agora = saldo();
      botoes[i].setAttribute('aria-pressed', String(dentro[i]));
      por(agora);
      const a = r.X(antes), b = r.X(agora), k = b > a ? -1 : 1;
      seta.setAttribute('d', `M${a} 62C${a} 24 ${b} 24 ${b} 60M${b + 8 * k - 1} 50L${b} 61L${b - 5 * k} 48`);
      texto.replaceChildren(h('span', null, `${dentro[i] ? 'Entrou' : 'Saiu'} ${v < 0 ? 'uma dívida' : 'um ganho'} de ${Math.abs(v)}: `), formula(`${antes}${dentro[i] ? '+' : '-'}${par(v)}`), h('span', null, ' = '), formula(String(agora)), h('span', null, agora > antes ? '. O saldo subiu.' : '. O saldo desceu.'));
    } }, h('small', null, v < 0 ? 'dívida' : 'ganho'), h('strong', null, v < 0 ? '−' + -v : '+' + v)));
    por(saldo()); texto.append('Saldo: ', formula(String(saldo())), '. Toque em uma ficha para tirar ou devolver.');
    return h('div', { class: 'objeto' }, h('div', { class: 'fichas' }, botoes), r.s, texto);
  }

  // Fator que se arrasta: ao passar de zero, a seta muda de lado.
  function fator({ base, min, max, inicial }) {
    const M = Math.max(Math.abs(min), Math.abs(max)) * Math.abs(base), r = reta(-M, M, Math.abs(base), `Reta com o resultado de um fator vezes ${base}`);
    let k = inicial;
    const seta = h('path', { class: 'seta grossa' }), fixa = h('path', { class: 'seta fina', d: `M${r.X(0)} 58H${r.X(base)}` });
    const alca = h('circle', { cx: 0, cy: 80, r: 14, class: 'ponto alca', role: 'slider', tabindex: 0, 'aria-label': `Fator que multiplica ${base}`, 'aria-valuemin': min, 'aria-valuemax': max });
    const texto = h('p', { class: 'leitura', role: 'status' });
    r.s.classList.add('arrasta');
    const mudar = (v) => {
      k = Math.min(max, Math.max(min, v)); const a = r.X(0), b = r.X(k * base), t = k * base < 0 ? 1 : -1;
      alca.style.setProperty('transform', `translateX(${b}px)`);
      seta.setAttribute('d', k ? `M${a} 80H${b}M${b + 24 * t} 70L${b + 14 * t} 80L${b + 24 * t} 90` : '');
      alca.setAttribute('aria-valuenow', k); alca.setAttribute('aria-valuetext', `${k} vezes ${base} é igual a ${k * base}`);
      texto.replaceChildren(formula(`${k}*${par(base)}`), ' = ', formula(String(k * base)), k === 0 ? '. Zero grupos.' : k > 0 ? '. Fator positivo: o lado não muda.' : base < 0 ? '. Dois negativos: o lado se inverte duas vezes.' : '. Fator negativo: mesma distância, lado oposto.');
    };
    const daTela = (ev) => { const c = r.s.getBoundingClientRect(); return Math.round(r.V((ev.clientX - c.left) * r.L / c.width) / base); };
    let arrastando = false;
    r.s.addEventListener('pointerdown', (ev) => { arrastando = true; try { r.s.setPointerCapture(ev.pointerId); } catch (_) { /* ponteiro já solto */ } mudar(daTela(ev)); alca.focus({ preventScroll: true }); });
    r.s.addEventListener('pointermove', (ev) => { if (arrastando) mudar(daTela(ev)); });
    for (const t of ['pointerup', 'pointercancel']) r.s.addEventListener(t, () => { arrastando = false; });
    alca.addEventListener('keydown', (ev) => {
      const v = { ArrowRight: k + 1, ArrowUp: k + 1, ArrowLeft: k - 1, ArrowDown: k - 1, Home: min, End: max }[ev.key];
      if (v !== undefined) { ev.preventDefault(); mudar(v); }
    });
    r.s.append(fixa, h('text', { x: r.X(base / 2), y: 46, 'text-anchor': 'middle' }, String(base).replace('-', '−')), seta, alca); mudar(k);
    return h('div', { class: 'objeto' }, r.s, texto, h('p', { class: 'ajuda' }, 'Arraste o ponto ou use as setas do teclado.'));
  }

  // Duas versões da mesma escrita, lado a lado, com troca por botões.
  function alternar({ opcoes }) {
    const area = h('div', { class: 'comparar', role: 'status' });
    const bs = opcoes.map((o, i) => h('button', { type: 'button', class: 'opcao-curta', onclick: () => ver(i) }, formula(o.expr)));
    function ver(i) {
      bs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      const o = opcoes[i];
      area.replaceChildren(h('p', { class: 'cadeia' }, o.passos.flatMap((x, j) => [j ? ' = ' : '', formula(x)])), h('p', null, NEXO.ui.rico(o.texto)));
    }
    ver(0);
    return h('div', { class: 'objeto' }, h('div', { class: 'par', role: 'group', 'aria-label': 'Escolha a escrita' }, bs), area);
  }

  // Bolinhas soltas e agrupadas: a multiplicação aparece como soma resumida.
  function grupos({ soltas, grupos: n, tamanho }) {
    const s = h('svg', { viewBox: '0 0 640 130', class: 'grupos', role: 'img', 'aria-label': `${soltas} bolinhas soltas e ${n} grupos de ${tamanho}` });
    for (let i = 0; i < soltas; i++) s.append(h('circle', { cx: 40 + i * 32, cy: 65, r: 11, class: 'solta' }));
    const x0 = 40 + soltas * 32 + 34;
    s.append(h('text', { x: x0 - 26, y: 72, 'text-anchor': 'middle', class: 'mais' }, '+'));
    const w = Math.min(150, (630 - x0) / n);
    for (let g = 0; g < n; g++) {
      s.append(h('rect', { x: x0 + g * w, y: 22, width: w - 12, height: 86, rx: 8, class: 'caixa' }));
      const col = Math.ceil(tamanho / 2);
      for (let i = 0; i < tamanho; i++) s.append(h('circle', { cx: x0 + g * w + (w - 12) / 2 + ((i % col) - (col - 1) / 2) * 32, cy: 48 + Math.floor(i / col) * 34, r: 11, class: 'dentro' }));
    }
    return h('div', { class: 'objeto' }, s, h('p', { class: 'leitura' }, formula(`${soltas}+${n}*${tamanho}`), ' = ', formula(`${soltas}+${Array(n).fill(tamanho).join('+')}`), ' = ', formula(String(soltas + n * tamanho))));
  }
  Object.assign(NEXO.ui, { controle }); NEXO.ui.objetos = { fichas, pares, fator, alternar, grupos };
})(globalThis.NEXO);
