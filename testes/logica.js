// Testes de lógica. O avaliador abaixo é independente do motor: lê a fórmula mostrada na tela
// e calcula o valor por conta própria, com frações exatas e x e h sorteados.
try { (function () {
  'use strict';
  const { fr, igual, lerResposta, mostrar, sorteio } = NEXO.num, N = 1000;
  // logica.html?m02 confere só os exercícios do módulo 2. Sem nada, confere todos.
  const so = location.search.slice(1).split(',').filter(Boolean), ALVOS = [...NEXO.motor.modulos.values()].filter((m) => !so.length || so.includes(m.id));
  const linhas = []; let falhas = 0;
  const ok = (cond, nome, extra) => { if (!cond) falhas++; linhas.push((cond ? 'ok    ' : 'FALHOU ') + nome + (extra ? '  ' + extra : '')); };

  function avaliar(txt, vars = {}) {
    let i = 0;
    const F = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } let a = n < 0n ? -n : n, b = d; while (b) [a, b] = [b, a % b]; return [n / (a || 1n), d / (a || 1n)]; };
    const som = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), neg = (a) => [-a[0], a[1]], mul = (a, b) => F(a[0] * b[0], a[1] * b[1]);
    function soma() { let v = termo(); while (txt[i] === '+' || txt[i] === '-') { const o = txt[i++], w = termo(); v = som(v, o === '+' ? w : neg(w)); } return v; }
    function termo() { let v = unario(); while (txt[i] === '*' || txt[i] === ':') { const o = txt[i++], w = unario(); v = o === '*' ? mul(v, w) : div(v, w); } return v; }
    function unario() { if (txt[i] === '-') { i++; return neg(unario()); } let v = pot(); while (txt[i] === '/') { i++; v = div(v, pot()); } return v; }
    function pot() {
      const b = atomo(); if (txt[i] !== '^') return b; i++; let e = atomo(), r = [1n, 1n], base = e[0] < 0n ? div([1n, 1n], b) : b; const n = e[0] < 0n ? -e[0] : e[0];
      if (e[1] !== 1n) base = enesima(base, e[1]); for (let k = 0n; k < n; k++) r = mul(r, base); return r;
    }
    function div(a, b) { if (!b[0]) throw new Error('divisão por zero: ' + txt); return F(a[0] * b[1], a[1] * b[0]); }
    // Raiz exata, por busca: recusa quando o resultado não é uma fração.
    function enesima(v, k) { const um = (n) => { if (n < 0n) { if (k % 2n) return -um(-n); throw new Error('raiz de negativo: ' + txt); } let a = 0n, b = n + 1n; while (b - a > 1n) { const m = (a + b) / 2n; if (m ** k <= n) a = m; else b = m; } if (a ** k !== n) throw new Error('raiz não exata: ' + txt); return a; }; return [um(v[0]), um(v[1])]; }
    function atomo() {
      const f = /^(raiz3|raiz|abs)\(/.exec(txt.slice(i)); if (f) { i += f[1].length; const v = atomo(); return f[1] === 'abs' ? (v[0] < 0n ? neg(v) : v) : enesima(v, f[1] === 'raiz' ? 2n : 3n); }
      if (txt[i] === '(') { i++; const v = soma(); if (txt[i++] !== ')') throw new Error('parêntese: ' + txt); return v; }
      if (/[a-zA-Z]/.test(txt[i] || '')) { const v = vars[txt[i++]]; if (!v) throw new Error('variável: ' + txt); if (typeof v === 'function') { const a = atomo(); return v(a); } return v; }
      const m = /^(\d+)(?:\.(\d+))?/.exec(txt.slice(i)); if (!m) throw new Error('símbolo em ' + i + ': ' + txt); i += m[0].length; return F(BigInt(m[1] + (m[2] || '')), 10n ** BigInt((m[2] || '').length));
    }
    const v = soma(); if (i !== txt.length) throw new Error('sobrou texto: ' + txt); return v;
  }
  // Versão com números decimais, para raízes e expoentes que não dão fração exata.
  function aproximar(txt, vars) {
    let i = 0; const soma = () => { let v = termo(); while ('+-'.includes(txt[i] || '?')) v = txt[i++] === '+' ? v + termo() : v - termo(); return v; };
    const termo = () => { let v = unario(); while ('*:'.includes(txt[i] || '?')) v = txt[i++] === '*' ? v * unario() : v / unario(); return v; };
    const unario = () => { if (txt[i] === '-') { i++; return -unario(); } let v = pot(); while (txt[i] === '/') { i++; v /= pot(); } return v; };
    const pot = () => { const b = atomo(); if (txt[i] !== '^') return b; i++; return Math.pow(b, atomo()); };
    const atomo = () => { const f = /^(raiz3|raiz|abs)\(/.exec(txt.slice(i)); if (f) { i += f[1].length; const v = atomo(); return f[1] === 'abs' ? Math.abs(v) : f[1] === 'raiz' ? Math.sqrt(v) : Math.cbrt(v); } if (txt[i] === '(') { i++; const v = soma(); i++; return v; } if (/[a-zA-Z]/.test(txt[i])) { const c = txt[i++]; if (!(c in vars)) throw new Error('variável: ' + txt); return vars[c]; } const m = /^\d+(\.\d+)?/.exec(txt.slice(i)); i += m[0].length; return Number(m[0]); };
    const v = soma(); if (i !== txt.length || !Number.isFinite(v)) throw new Error('fora do domínio: ' + txt); return v;
  }
  // Duas expressões valem o mesmo em todos os pontos em que as duas existem. Exige pelo menos 3 pontos.
  function equivalentes(a, b, s, cte = {}) {
    const fracionario = Object.values(cte).some((c) => c[1] !== 1n), real = /raiz|\^\(-?\d+\//.test(a + b) || (fracionario && /\^[a-z]/.test(a + b)); let bons = 0;
    for (let k = 0; k < 12; k++) {
      const v = {}; for (const c of 'xhyabqpn') { let n; do n = s.inteiro(1, 97); while (n % 7 === 0); const sinal = real || s.real() < 0.5 ? 1 : -1; v[c] = real ? n / 7 : [BigInt(sinal * n), 7n]; } for (const c in cte) v[c] = real ? Number(cte[c][0]) / Number(cte[c][1]) : cte[c];
      let p, q; try { p = (real ? aproximar : avaliar)(a, v); } catch (e) { if (/divisão|domínio/.test(e.message)) continue; throw e; }
      try { q = (real ? aproximar : avaliar)(b, v); } catch (e) { if (/divisão|domínio/.test(e.message)) continue; throw e; }
      bons++; if (real ? Math.abs(p - q) > 1e-7 * (1 + Math.abs(p)) : !mesmo(p, q)) return false;
    }
    if (bons < 3) throw new Error(`poucos pontos para comparar ${a} e ${b}`); return true;
  }
  // Contas com enunciado: a resposta sai dos dados, por outro caminho.
  const CONFERE = {
    'm01/lucro': ({ R, C, D, F }) => fr(R + D - C - F),
    'm02/custo-medio': ({ F, v, q, T, a, b, F2 }) => { if (T) return fr(T * b - T * a, b); if (F2) { let soma = F2; for (let i = 0; i < q + q; i++) soma += v; return fr(soma, q + q); } let soma = 0; for (let i = 0; i < q; i++) soma += v; return fr(F + soma, q); },
  };
  // Escolhas sem conta dada: devolve o índice da alternativa certa a partir dos valores.
  const ESCOLHE = { 'm02/comparar': (v) => v.indexOf(Math.max(...v)) };
  const mesmo = (a, b) => a[0] === b[0] && a[1] === b[1];
  const doMotor = (f) => [BigInt(f.n), BigInt(f.d)];

  // Toda fórmula escrita entre crases precisa ser válida, e as igualdades numéricas precisam ser verdadeiras.
  function conferirTexto(t) { const ruins = []; String(t).split('`').forEach((x, i, l) => { if (l.length % 2 === 0) ruins.push('crase sem par: ' + t); if (!(i % 2)) return; try { NEXO.expr.ler(x); const p = x.split('='); if (p.length > 1 && !/[a-zA-Z<>]/.test(x.replace(/raiz3?|abs/g, ''))) { const v = p.map((q) => avaliar(q)); if (!v.every((q) => mesmo(q, v[0]))) ruins.push('igualdade falsa: ' + x); } } catch (e) { ruins.push(e.message); } }); return ruins; }
  const textosDe = (o) => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(textosDe) : []);

  // 1. Leitura de respostas
  for (const t of ['1/2', '2/4', '0,5', '0.5', ' 0,50 ', '-1/-2', '.5']) ok(igual(lerResposta(t) || {}, fr(1, 2)), 'lê "' + t + '" como 1/2');
  for (const [t, n] of [['−3', -3], ['-3', -3], ['+3', 3], ['1.500', 1500], ['R$ 1.500,00', 1500], ['6/2', 3]]) ok(igual(lerResposta(t) || {}, fr(n)), 'lê "' + t + '" como ' + n);
  for (const t of ['', 'abc', '1/0', '1/2/3', '3x', '--3', ',']) ok(lerResposta(t) === null, 'recusa "' + t + '"');

  const tentar = (f) => { try { return f(); } catch (e) { return 'exceção: ' + e.message; } };
  // Frações enormes: reduz quando dá; quando não cabe com exatidão, recusa sem lançar exceção.
  for (const [t, n, d] of [['999999999999999/999999999999999', 1, 1], ['0,00000001/0,00000002', 1, 2], ['123456789012345/0,5', 246913578024690, 1]]) { const r = tentar(() => lerResposta(t)); ok(r && r.n === n && r.d === d, 'fração grande ' + t, typeof r === 'string' ? r : ''); }
  for (const t of ['999999999999999/0,000000000000001', '0,000000000000001/999999999999999', '0,00000000000001/99999999999999,9']) { const r = tentar(() => lerResposta(t)); ok(r === null, 'recusa sem exceção ' + t, typeof r === 'string' ? r : ''); }

  // Respostas vazias ou fora do intervalo nunca contam, nem como certas nem como erradas.
  for (const formato of ['numero', 'escolha', 'linha']) {
    const m = NEXO.motor.modulos.get('m01'), tipo = m.tipos.find((x) => x.formato === formato);
    let e, s = 0; do e = NEXO.motor.gerar('m01', tipo.id, 1, ++s); while (formato === 'escolha' && !e.opcoes[0].certa); // a primeira alternativa é a certa: o caso perigoso
    const invalidas = ['', '  ', null, undefined, NaN, [], {}, true, 'abc', ...(formato === 'numero' ? ['1/0'] : [-1, 0.5, '1.5', 99, '99', '-1', '1e0', '0x1'])];
    for (const v of invalidas) { const r = tentar(() => NEXO.motor.corrigir(e, v)); ok(r.valida === false && r.certa === false, `${formato}: resposta ${JSON.stringify(v)} (${typeof v}) não é válida`, typeof r === 'string' ? r : ''); }
    if (formato === 'escolha') ok(NEXO.motor.corrigir(e, 0).certa && NEXO.motor.corrigir(e, '0').certa, 'escolha: 0 e "0" escolhem a primeira');
  }
  for (const [a, b, c, d] of [['m99', 'ordem', 1, 1], ['m01', 'nada', 1, 1]]) ok(String(tentar(() => NEXO.motor.gerar(a, b, c, d))).startsWith('exceção: tipo desconhecido'), `gerar recusa ${a}/${b}`);

  // Relógio do duelo e histórico estragado
  { const p = NEXO.duelo.preparar('m01', NEXO.duelo.NIVEIS[0], 7), certa = (i, tempo) => ({ tempo, resposta: mostrar(p.contas[i].resposta) });
    ok(NEXO.duelo.placar(p, [certa(0, 40), certa(1, 50)]).acertos === 2, 'duelo: jogada exatamente no limite conta');
    ok(NEXO.duelo.placar(p, [certa(0, 40), certa(1, 50.001)]).acertos === 1, 'duelo: jogada depois do limite não conta');
    ok(NEXO.duelo.placar(p, []).acertos === 0, 'duelo: sem jogadas, zero');
    const base = NEXO.duelo.noMeuRitmo([]); ok(base.ritmo === NEXO.duelo.NIVEIS[0].ritmo, 'No meu ritmo: histórico vazio começa como Calouro');
    const ruim = [null, 3, {}, { tempo: 'x', segundos: 5, certa: true }, { tempo: 5, segundos: 0, certa: true }, { tempo: -1, segundos: 5 }, { tempo: NaN, segundos: 5 }, undefined, []];
    const r1 = tentar(() => NEXO.duelo.noMeuRitmo(ruim)); ok(r1.ritmo === base.ritmo, 'No meu ritmo: histórico estragado é ignorado', typeof r1 === 'string' ? r1 : '');
    const bom = Array(10).fill({ tempo: 5, segundos: 5, certa: true }), r2 = tentar(() => NEXO.duelo.noMeuRitmo(bom.concat(ruim))); ok(r2.ritmo === 1, 'No meu ritmo: usa só as entradas boas', typeof r2 === 'string' ? r2 : ''); }

  // 2. Avaliador conferido com valores conhecidos
  for (const [t, n] of [['-3^2', -9n], ['(-3)^2', 9n], ['2+3*4', 14n], ['120-(80-15)', 55n], ['10-4-3', 3n], ['5-(-2)*3', 11n], ['12:3*2', 8n], ['6/2/3', 1n], ['8^(2/3)', 4n], ['4^(-1)*8', 2n], ['raiz(49)+raiz3(-8)', 5n], ['abs(-7)', 7n], ['0.5*6', 3n], ['-6/2', -3n]]) ok(avaliar(t)[0] === n && avaliar(t)[1] === 1n, 'avaliador: ' + t + ' = ' + n);

  // 3. Mil exercícios de cada tipo, divididos entre os três níveis
  for (const m of ALVOS) for (const t of m.tipos) {
    const erros = [], textos = new Set(); let max = 0, diag = 0;
    for (let k = 0; k < N; k++) {
      const nivel = 1 + k % 3, e = NEXO.motor.gerar(m.id, t.id, nivel, 7919 * k + 13), onde = `nível ${nivel}, semente ${e.semente}: `;
      const falha = (x) => erros.push(onde + x);
      try {
        const s = sorteio(k + 1);
        textos.add((e.expr || '') + e.enunciado + (e.linhas || ''));
        if (e.dicas.length !== 3 || e.dicas.some((d) => !d)) falha('não tem 3 dicas');
        if (/undefined|NaN|\[object/.test(JSON.stringify(e))) falha('texto quebrado'); if (e.enunciado.length > 330) falha('enunciado longo');
        for (const f of [e.expr, ...e.passos.map((q) => q.expr), ...(e.linhas || []), ...(e.opcoes || []).map((o) => o.expr)]) if (f) NEXO.expr.ler(f);
        for (const x of textosDe([e.enunciado, e.dicas, e.porque, e.passos.map((q) => q.porque), (e.erros || []).map((q) => [q.titulo, q.porque]), (e.opcoes || []).map((o) => [o.texto, o.titulo, o.porque])])) conferirTexto(x).forEach(falha);
        if (t.conceitual && !e.conceito) falha('pergunta sem conceito');
        if (/−−|--|\+-/.test((e.expr || '') + e.passos.map((q) => q.expr).join(' ') + (e.linhas || []).join(' '))) falha('dois sinais seguidos');
        if (e.formato === 'numero') {
          const conf = CONFERE[`${m.id}/${t.id}`], R = doMotor(e.resposta), eq = e.incognita, cte = eq ? { [eq]: R } : {};
          if (!conf && !e.expr) falha('sem conferência independente');
          const vale = (x) => x.split(/<=|>=|[=<>]/).every((q, i, l) => !i || equivalentes(l[0], q, s, cte));
          if (conf) { const v = conf(e.dados, e); if (!igual(v, e.resposta)) falha(`resposta ${mostrar(e.resposta)}, conferência ${mostrar(v)}`); }
          if (e.expr) { if (eq) { if (!vale(e.expr)) falha('a resposta não satisfaz ' + e.expr); const outro = { [eq]: [R[0] + R[1], R[1]] }, [p, q] = e.expr.split('='); if (equivalentes(p, q, s, outro)) falha('outra resposta também serve em ' + e.expr); } else if (!mesmo(avaliar(e.expr), R)) falha(`resposta ${mostrar(e.resposta)}, conferência ${avaliar(e.expr)}`); }
          if (e.dados) for (const q of Object.values(e.dados)) if (typeof q === 'number' && q && !e.dadosOcultos && !e.enunciado.replace(/\./g, '').includes(String(Math.abs(q)))) falha('enunciado sem o dado ' + q);
          for (const q of e.passos) if (/[=]/.test(q.expr) ? !vale(q.expr) : eq ? false : !mesmo(avaliar(q.expr), R)) falha('etapa muda o valor: ' + q.expr);
          max = Math.max(max, Math.abs(e.resposta.n));
          if (!NEXO.motor.corrigir(e, mostrar(e.resposta)).certa) falha('recusou a resposta certa');
          for (const x of e.erros) { const c = NEXO.motor.corrigir(e, mostrar(x.valor)); if (c.certa || !c.porque) falha('erro típico sem explicação'); }
          if (!e.erros.length) falha('nenhum erro típico'); diag += e.erros.length;
        } else if (e.formato === 'escolha') {
          const certas = e.opcoes.map((o, i) => (o.certa ? i : -1)).filter((i) => i >= 0);
          if (certas.length !== 1) falha('alternativas marcadas como certas: ' + certas.length);
          if (new Set(e.opcoes.map((o) => o.expr || o.texto)).size !== e.opcoes.length) falha('alternativas repetidas');
          if (e.opcoes.some((o) => !o.certa && !(o.titulo && o.porque))) falha('alternativa errada sem explicação');
          // Nenhuma alternativa pode valer o mesmo que outra, mesmo escrita de outro jeito.
          const comExpr = e.opcoes.filter((o) => o.expr); for (let i = 0; i < comExpr.length; i++) for (let j = 0; j < i; j++) if (equivalentes(comExpr[i].expr, comExpr[j].expr, s)) falha(`alternativas de mesmo valor: ${comExpr[i].expr} e ${comExpr[j].expr}`);
          if (e.opcoes.length < 3) falha('menos de 3 alternativas');
          if (!e.expr && !t.conceitual) { // sem conta dada: a certa sai de uma conferência própria
            const escolhe = ESCOLHE[`${m.id}/${t.id}`]; if (!escolhe) falha('escolha sem conferência independente'); else if (escolhe(e.opcoes.map((o) => aproximar(o.expr, {})), e) !== certas[0]) falha('a alternativa certa não confere');
            for (const q of e.passos) { const [p, op, r] = q.expr.split(/([<>=])/), [x, y] = [aproximar(p, {}), aproximar(r, {})]; if (!(op === '>' ? x > y : op === '<' ? x < y : x === y)) falha('comparação falsa: ' + q.expr); }
          }
          if (e.expr) {
            const vale = e.opcoes.map((o) => equivalentes(e.expr, o.expr, s));
            for (const q of e.passos) if (!equivalentes(e.expr, q.expr, s)) falha('etapa muda o valor: ' + q.expr);
            if (vale.filter(Boolean).length !== 1 || !vale[certas[0]]) falha('equivalência das alternativas: ' + vale);
          }
          e.opcoes.forEach((o, i) => { if (NEXO.motor.corrigir(e, i).certa !== !!o.certa) falha('correção da alternativa ' + i); });
        } else {
          const quebra = [];
          for (let i = 1; i < e.linhas.length; i++) if (!equivalentes(e.linhas[i - 1], e.linhas[i], s)) quebra.push(i);
          if (e.certas) { if (e.certas[0] !== e.linhas[0]) falha('a resolução certa parte de outra conta'); for (let i = 1; i < e.certas.length; i++) if (!equivalentes(e.certas[0], e.certas[i], s)) falha('resolução certa com erro em ' + e.certas[i]); }
          if (quebra.length !== 1 || quebra[0] !== e.linhaErrada) falha(`linha errada ${e.linhaErrada}, conferência ${quebra}: ${e.linhas.join(" | ")}`);
        }
      } catch (x) { falha('exceção: ' + x.message); }
    }
    ok(!erros.length, `${m.id}/${t.id}: ${N} exercícios`, erros.length ? `${erros.length} problemas. ${erros.slice(0, 3).join(' | ')}` : `${textos.size} diferentes` + (max ? `, maior resposta ${max}` : ''));
    if (max > 100000) ok(false, `${t.id}: números grandes demais`);
    if (t.conceitual) ok(textos.size === t.total, `${t.id}: todas as ${t.total} perguntas aparecem`);
  }

  // 3a. Módulo 2: cada nível entrega o que promete (docs/niveis-modulo-2.md), com casos de fronteira
  if (ALVOS.some((m) => m.id === 'm02')) {
    const lote = (tipo, nivel, n = 400) => Array.from({ length: n }, (_, k) => NEXO.motor.gerar('m02', tipo, nivel, 15013 * k + 7 * nivel)), dens = (x) => [...x.matchAll(/\/(\d+)/g)].map((q) => +q[1]), val = (x) => { const [n, d] = avaliar(x); return Number(n) / Number(d); };
    const todo = (nome, l, f) => { const r = l.find((e) => !f(e)); ok(!r, 'm02 ' + nome, r ? r.expr || r.enunciado : ''); }, algum = (nome, l, f) => ok(l.some(f), 'm02 ' + nome);
    const S = [1, 2, 3].map((n) => lote('somar', n)), casas = (x) => (x.match(/\.\d+/g) || []).map((q) => q.length - 1);
    todo('somar 1: um denominador é múltiplo do outro e o resultado é positivo', S[0], (e) => { const [b, d] = dens(e.expr); return (b % d === 0 || d % b === 0) && e.resposta.n > 0; });
    todo('somar 2: nenhum denominador é múltiplo do outro', S[1], (e) => { const [b, d] = dens(e.expr); return b % d && d % b; });
    algum('somar 2: há resultado negativo', S[1], (e) => e.resposta.n < 0); algum('somar 2: há resultado maior que 1', S[1], (e) => e.resposta.n > e.resposta.d);
    todo('somar 3: três frações e pelo menos uma subtração', S[2], (e) => dens(e.expr).length === 3 && e.expr.includes('-')); algum('somar 3: há resultado zero', lote('somar', 3, 4000), (e) => e.resposta.n === 0); algum('somar 3: há resultado inteiro', lote('somar', 3, 4000), (e) => e.resposta.d === 1 && e.resposta.n);
    for (const n of [0, 1, 2]) todo(`somar ${n + 1}: erros típicos nunca coincidem com a resposta nem entre si, e incluem "só o denominador mudou"`, S[n], (e) => { const v = [e.resposta, ...e.erros.map((x) => x.valor)].map(mostrar); return new Set(v).size === v.length && e.erros.some((x) => x.titulo === 'Só o denominador mudou'); });
    algum('multiplicar 1: inteiro vezes fração', lote('multiplicar', 1), (e) => /^\d+\*/.test(e.expr)); algum('multiplicar 2: o produto pode aumentar', lote('multiplicar', 2), (e) => /\*/.test(e.expr) && e.resposta.n > 0 && e.resposta.n / e.resposta.d > val(e.expr.split('*')[0])); algum('multiplicar 2: há negativos', lote('multiplicar', 2), (e) => e.resposta.n < 0);
    todo('multiplicar 3: duas operações', lote('multiplicar', 3), (e) => dens(e.expr).length === 3 && e.expr.includes(':') && e.expr.includes('*'));
    todo('menos inteiro 1: tira 1 de uma fração positiva', lote('menos-inteiro', 1), (e) => /^\d+\/\d+-1$/.test(e.expr)); algum('menos inteiro 2: fração negativa', lote('menos-inteiro', 2), (e) => e.expr.startsWith('-')); todo('menos inteiro 3: parêntese com sinal de menos antes', lote('menos-inteiro', 3), (e) => e.expr.includes('-('));
    todo('somar decimais 1: uma casa, sempre com troca entre décimos e inteiros', lote('somar-decimais', 1), (e) => casas(e.expr).every((c) => c === 1) && e.erros.length === 2);
    todo('somar decimais 2: quantidades diferentes de casas', lote('somar-decimais', 2), (e) => new Set([...casas(e.expr), e.expr.includes('.') ? 9 : 0]).size > 2 || /^\d+[+-]/.test(e.expr)); algum('somar decimais 2: décimos zerados, como 0,04', lote('somar-decimais', 2), (e) => /0\.0\d/.test(e.expr)); algum('somar decimais 3: há resultado negativo', lote('somar-decimais', 3), (e) => e.resposta.n < 0);
    for (const n of [2, 3]) todo(`somar decimais ${n}: explica o alinhamento pela direita`, lote('somar-decimais', n), (e) => e.erros.some((x) => x.titulo === 'Os números foram alinhados pela direita'));
    todo('decimais 1: vezes inteiro, ou divisão com casas iguais', lote('decimais', 1), (e) => /^[\d.]+\*\d$/.test(e.expr) || /^\d+(\.\d)?:0\.\d$/.test(e.expr)); algum('decimais 2: divisor com zero depois da vírgula', lote('decimais', 2), (e) => /:0\.0/.test(e.expr)); todo('decimais 3: duas operações', lote('decimais', 3), (e) => /\*.*\+|\(.*-.*\):/.test(e.expr));
    for (const n of [1, 2, 3]) { const l = lote('fracao-decimal', n); algum(`fração e decimal ${n}: ida`, l, (e) => e.expr.includes('/')); algum(`fração e decimal ${n}: volta`, l, (e) => e.expr.includes('.')); todo(`fração e decimal ${n}: decimal finito`, l, (e) => [2, 4, 5, 8, 10, 16, 20, 25, 40, 50].includes(Number(avaliar(e.expr)[1]))); }
    algum('fração e decimal 3: há negativos', lote('fracao-decimal', 3), (e) => e.expr.startsWith('-')); algum('fração e decimal 3: há frações maiores que 1', lote('fracao-decimal', 3), (e) => Math.abs(val(e.expr)) > 1);
    todo('comparar 3: todos negativos', lote('comparar', 3), (e) => e.opcoes.every((o) => o.expr.startsWith('-'))); todo('comparar 1: o maior é o que tem menos algarismos', lote('comparar', 1), (e) => e.opcoes.every((o) => o.certa || o.expr.length > e.opcoes.find((q) => q.certa).expr.length));
    todo('fração de fração 3: as duas leituras do traço dão valores diferentes, e o erro é explicado', lote('fracao-de-fracao', 3), (e) => e.erros.some((x) => x.titulo === 'O traço maior mudou de lugar'));
    for (const n of [1, 2, 3]) { const l = lote('proximo-passo', n); todo(`próximo passo ${n}: só números, sem regra de derivada`, l, (e) => !/[a-z]/.test(e.expr) && !/deriva/i.test(e.enunciado)); todo(`próximo passo ${n}: nenhum denominador zero`, l, (e) => [e.expr, ...e.opcoes.map((o) => o.expr)].every((x) => { avaliar(x); return true; })); }
    { const C = NEXO.motor.modulos.get('m02').calculo, h0 = tentar(() => aproximar(C.etapas[2].expr, { x: 2, h: 0 })); ok(/x ≠ 0 e x \+ h ≠ 0/.test(C.etapas[0].texto) && /h ≠ 0/.test(C.etapas[2].texto) && /h ≠ 0/.test(C.etapas[3].texto), 'm02 ponte: restrições escritas'); ok(String(h0).startsWith('exceção') && [[-2, 2], [0, 1]].every(([x, h]) => String(tentar(() => avaliar(C.etapas[0].expr, { x: [BigInt(x), 1n], h: [BigInt(h), 1n] }))).startsWith('exceção')), 'm02 ponte: fora das restrições a conta não existe');
      ok(equivalentes(C.etapas[0].expr, C.etapas[1].expr, sorteio(3)) && equivalentes(C.etapas[2].expr, C.etapas[3].expr, sorteio(4)) && equivalentes(`(${C.etapas[1].expr})/h`, C.etapas[2].expr, sorteio(5)), 'm02 ponte: etapas conferidas'); }
    for (const [t, n, d] of [['0,04', 1, 25], ['2,50', 5, 2], ['2,5', 5, 2], ['00,5', 1, 2], ['-0,04', -1, 25], ['4/100', 1, 25], ['0,0', 0, 1], ['-0', 0, 1], ['0/7', 0, 1], ['6/6', 1, 1], ['-9/4', -9, 4], ['9/-4', -9, 4]]) ok(igual(lerResposta(t) || {}, fr(n, d)), `m02 lê "${t}" como ${n}/${d}`);
  }
  // Objetos das explicações: em cada cadeia, todas as escritas valem o mesmo.
  for (const m of ALVOS) for (const b of m.entender) if (b.objeto === 'alternar') for (const o of b.dados.opcoes) ok(o.passos.every((x) => equivalentes(o.passos[0], x, sorteio(9))), `${m.id}: cadeia de ${o.expr} vale o mesmo do começo ao fim`);

  // 3b. Marcação das fórmulas e conteúdo fixo de cada módulo
  for (const [t, fala] of [['-3^2', 'menos 3 ao quadrado'], ['(x^2-9)/(x-3)', 'fração: x ao quadrado menos 9, sobre x menos 3, fim da fração'], ['2*x', '2 x'], ['x^(1/2)=raiz(x)', 'x elevado a 1 sobre 2 é igual a raiz quadrada de x'], ['0.5*f(x+h)', '0 vírgula 5 vezes f de x mais h'], ['h->0', 'h tende a 0']]) ok(tentar(() => NEXO.expr.falar(t)) === fala, 'lê em voz alta ' + t, tentar(() => NEXO.expr.falar(t)));
  for (const t of ['', '2+', '(3', '3)', '2**3', 'x^', '3 4', '1.']) ok(String(tentar(() => NEXO.expr.ler(t))).startsWith('exceção'), 'fórmula inválida "' + t + '" é recusada');
  for (const [n, d, x] of [[-3, 4, '-0.75'], [1, 3, '1/3'], [5, 1, '5'], [1, 40, '0.025'], [-7, 2, '-3.5']]) ok(NEXO.num.paraExpr(fr(n, d), true) === x, `decimal ${n}/${d}`, NEXO.num.paraExpr(fr(n, d), true));
  for (const m of NEXO.motor.modulos.values()) {
    const ruins = [], ids = new Set(m.tipos.map((t) => t.id));
    for (const t of textosDe({ a: m.entender, b: m.exemplos, c: m.empresa, d: m.calculo })) ruins.push(...conferirTexto(t));
    for (const x of m.exemplos) {
      if (!x.enunciado || !x.erro || !x.confere || !x.passos.length) ruins.push('exemplo incompleto: ' + x.titulo);
      if (x.expr) for (const q of x.passos) if (!equivalentes(x.expr, q.expr, sorteio(5))) ruins.push(`exemplo "${x.titulo}" muda de valor em ${q.expr}`);
      for (const t of x.tipos) if (!ids.has(t)) ruins.push('exemplo de tipo inexistente: ' + t);
    }
    for (const t of ids) if (!m.exemplos.some((x) => x.tipos.includes(t))) ruins.push('tipo sem exemplo: ' + t);
    for (const t of [...m.empresa.tipos, m.calculo.tipo]) if (!ids.has(t)) ruins.push('tipo inexistente: ' + t);
    ok(!ruins.length, `${m.id}: explicações e exemplos conferidos`, ruins.slice(0, 4).join(' | '));
  }

  // 3c. Domínio, relógio e perguntas conceituais: casos positivos, negativos e de fronteira
  { const P = NEXO.progresso, K = NEXO.config.chaveProgresso, T = NEXO.motor.modulos.get('m01').tipos.map((t) => t.id).filter((t) => t !== 'por-que'), D1 = '2026-01-31', D2 = '2026-02-01', D3 = '2026-02-02';
    const limpa = (dado) => { try { localStorage.removeItem(K); if (dado !== undefined) localStorage.setItem(K, typeof dado === 'string' ? dado : JSON.stringify(dado)); } catch (_) { /* sem armazenamento */ } P.reabrir(); };
    const faz = (tipos, dia, extra = {}) => tipos.forEach((t) => P.registrar('m01', t, { limpo: true, ...extra }, dia));
    const caso = (nome, f, espera) => { limpa(); f(); const e = P.estado('m01'); ok(e === espera, 'domínio: ' + nome, e); };
    caso('nada feito', () => {}, 'novo');
    caso('6 tipos no dia 1 e 1 no dia 2 não bastam', () => { faz(T.slice(0, 6), D1); faz(T.slice(0, 1), D2); }, 'estudo');
    caso('6 tipos no dia 1 e 2 no dia 2 não bastam', () => { faz(T.slice(0, 6), D1); faz(T.slice(0, 2), D2); }, 'estudo');
    caso('3 e 3 tipos diferentes, em dois dias, bastam', () => { faz(T.slice(0, 3), D1); faz(T.slice(3, 6), D2); }, 'dominado');
    caso('6 tipos e revisão de 3 no outro dia bastam', () => { faz(T.slice(0, 6), D1); faz(T.slice(0, 3), D2); }, 'dominado');
    caso('5 tipos em dois dias não bastam', () => { faz(T.slice(0, 5), D1); faz(T.slice(0, 5), D2); }, 'estudo');
    caso('8 tipos em um dia só não bastam', () => faz(T, D1), 'estudo');
    caso('2 tipos por dia em três dias não bastam', () => { faz(T.slice(0, 2), D1); faz(T.slice(2, 4), D2); faz(T.slice(4, 6), D3); }, 'estudo');
    caso('repetir o mesmo tipo três vezes conta como um', () => { faz(T.slice(0, 6), D1); faz([T[0], T[0], T[0]], D2); }, 'estudo');
    caso('acertos com dica não contam', () => { faz(T.slice(0, 6), D1); T.slice(0, 3).forEach((t) => P.registrar('m01', t, { limpo: false }, D2)); }, 'estudo');
    const pq = (c, dia) => P.registrar('m01', 'por-que', { limpo: true, conceito: c }, dia);
    caso('uma só pergunta conceitual, repetida, não fecha o sexto tipo', () => { faz(T.slice(0, 5), D1); faz(T.slice(0, 3), D2); pq('ordem', D1); pq('ordem', D2); }, 'estudo');
    caso('duas perguntas conceituais diferentes fecham o sexto tipo', () => { faz(T.slice(0, 5), D1); faz(T.slice(0, 3), D2); pq('ordem', D1); pq('tirar-divida', D2); }, 'dominado');
    limpa(); faz(T.slice(0, 6), D1); faz(T.slice(0, 3), D2); P.reabrir(); ok(!P.persiste || P.estado('m01') === 'dominado', 'domínio: continua depois de fechar e abrir');
    limpa({ versao: 1, modulos: { m01: { tipos: Object.fromEntries(T.map((t) => [t, { feitos: 4, limpos: 4, calma: 4 }])), partes: { calma: true }, dias: [D1, D2] } } }); ok(P.estado('m01') === 'estudo' && !P.prontoParaRelogio('m01'), 'histórico antigo, sem data por tipo, não dá domínio nem relógio'); faz(T.slice(0, 3), D1); faz(T.slice(3, 6), D2); ok(P.estado('m01') === 'dominado', 'histórico antigo aceita registros novos');
    for (const ruim of [{ m01: 3 }, { m01: { tipos: null, partes: null } }, { m01: { tipos: { ordem: 'x', mental: null, lucro: { limpos: 'a', dias: 'b', emCalma: -3, conceitos: 7 } }, partes: {} } }, { m01: { tipos: Object.fromEntries(T.map((t) => [t, { limpos: 9, dias: ['2026-02-30', '2026-13-01', 'ontem', null, 5] }])), partes: {} } }, { m01: [] }]) {
      limpa({ versao: 1, modulos: ruim }); const r = tentar(() => { const e = P.estado('m01'), q = P.resumo('m01'), c = P.prontoParaRelogio('m01'); faz(['ordem'], D1); return e !== 'dominado' && !c && q.dias === 0 && P.evidencias('m01').limpos.includes('ordem'); }); ok(r === true, 'progresso estragado não quebra nem dá domínio: ' + JSON.stringify(ruim).slice(0, 60), String(r)); }
    const relogio = (nome, lista, espera) => { limpa(); lista.forEach(([t, calma, limpo = true]) => P.registrar('m01', t, { limpo, calma }, D1)); ok(P.prontoParaRelogio('m01') === espera, 'relógio: ' + nome); };
    relogio('5 acertos em 3 tipos liberam', [['ordem', 1], ['ordem', 1], ['mental', 1], ['mental', 1], ['lucro', 1]], true);
    relogio('4 acertos em 4 tipos não liberam', [['ordem', 1], ['mental', 1], ['lucro', 1], ['soma-sinais', 1]], false);
    relogio('5 acertos do mesmo tipo não liberam', Array(5).fill(['ordem', 1]), false);
    relogio('5 acertos em 2 tipos não liberam', [['ordem', 1], ['ordem', 1], ['ordem', 1], ['mental', 1], ['mental', 1]], false);
    relogio('Na empresa não substitui Com calma', [['ordem', 1], ['ordem', 1], ['mental', 1], ['mental', 1], ['lucro', 0], ['lucro', 0]], false);
    // Dado local estranho não libera o relógio
    const cru = (nome, tipos, espera) => { limpa({ versao: 1, modulos: { m01: { tipos, partes: {} } } }); const r = tentar(() => P.prontoParaRelogio('m01')); ok(r === espera, 'relógio: ' + nome, String(r)); }, c = (emCalma) => ({ feitos: 9, limpos: 9, emCalma });
    cru('três tipos desconhecidos não liberam', { inventado: c(5), outro: c(5), mais: c(5) }, false);
    cru('dois tipos válidos e um desconhecido não liberam', { ordem: c(5), mental: c(5), inventado: c(5) }, false);
    cru('os acertos de um tipo desconhecido não somam', { ordem: c(1), mental: c(1), lucro: c(1), inventado: c(9) }, false);
    cru('valores malformados não contam', { ordem: c('9'), mental: c(-3), lucro: c(null), 'soma-sinais': c(1.5), 'produto-sinais': [], 'potencia-sinal': 7, 'achar-erro': c(Infinity) }, false);
    cru('dois válidos e um malformado não liberam', { ordem: c(4), mental: c(4), lucro: c('4') }, false);
    cru('três válidos liberam mesmo com lixo ao lado', { ordem: c(2), mental: c(2), lucro: c(1), inventado: 'x', 'por-que': null }, true);
    cru('nome herdado de objeto não conta', { ordem: c(3), mental: c(3), constructor: c(3), toString: c(3) }, false);
    ok(tentar(() => P.prontoParaRelogio('m99')) === false, 'relógio: módulo inexistente não libera');
    relogio('acertos com dica não liberam', [['ordem', 1], ['ordem', 1], ['mental', 1], ['mental', 1], ['lucro', 1, false]], false);
    ok(P.hoje(new Date(2026, 0, 31, 23, 59)) === D1 && P.hoje(new Date(2026, 1, 1, 0, 0)) === D2, 'a data muda à meia-noite do aparelho');
    limpa(); }

  // 4. Duelo rápido
  const D = NEXO.duelo, jogar = (pt, perfil, s) => pt.contas.map((e) => ({ tempo: Math.max(1.5, e.segundos * perfil.ritmo * (0.7 + 0.6 * s.real())), resposta: s.real() < perfil.acerto ? mostrar(e.resposta) : 'x' }));
  const PERFIS = [['iniciante', { ritmo: 1.4, acerto: 0.72 }], ['intermediário', { ritmo: 0.95, acerto: 0.85 }], ['avançado', { ritmo: 0.62, acerto: 0.96 }]];
  const medias = [];
  for (const nv of D.NIVEIS) {
    const v = PERFIS.map(() => 0); let pontos = 0, congelado = true, esgotou = 0;
    for (let k = 0; k < N; k++) {
      const pt = D.preparar('m01', nv, 104729 + k * 31), maq = D.placar(pt, pt.maquina);
      pontos += maq.acertos; congelado = congelado && Object.isFrozen(pt) && Object.isFrozen(pt.maquina) && Object.isFrozen(pt.maquina[0]);
      if (maq.feitas === pt.contas.length) esgotou++;
      PERFIS.forEach(([, pf], i) => { if (D.resultado(D.placar(pt, jogar(pt, pf, sorteio(k * 17 + i + 1))), maq) === 'vitoria') v[i]++; });
    }
    medias.push({ nv, pontos: pontos / N, v });
    ok(congelado, `duelo ${nv.nome}: jogadas da máquina fixadas antes do início`);
    ok(!esgotou, `duelo ${nv.nome}: há contas suficientes para o tempo`);
    linhas.push(`       ${nv.nome}: máquina faz ${(pontos / N).toFixed(1)} acertos; vitórias em ${N}: ` + PERFIS.map(([n], i) => `${n} ${v[i]}`).join(', '));
  }
  for (let i = 1; i < medias.length; i++) {
    ok(medias[i].pontos > medias[i - 1].pontos, `${medias[i].nv.nome} pontua mais que ${medias[i - 1].nv.nome}`);
    ok(medias[i].v.every((x, j) => x <= medias[i - 1].v[j]) && medias[i].v[1] < medias[i - 1].v[1], `${medias[i].nv.nome} é mais difícil que ${medias[i - 1].nv.nome} para os três perfis`);
  }
  ok(medias[3].v[2] >= 200, 'Professor pode ser vencido por quem joga muito bem', `${medias[3].v[2]} de ${N}`);
  { // mesmas regras: trocar os lados inverte o resultado
    let bate = true;
    for (let k = 0; k < N; k++) { const pt = D.preparar('m01', D.NIVEIS[k % 4], k + 5), a = D.placar(pt, jogar(pt, PERFIS[1][1], sorteio(k + 1))), b = D.placar(pt, pt.maquina), inv = { vitoria: 'derrota', derrota: 'vitoria', empate: 'empate' }; if (inv[D.resultado(a, b)] !== D.resultado(b, a)) bate = false; }
    ok(bate, 'regras iguais: trocar os lados inverte o resultado em 1000 partidas');
  }
  for (const [nome, pf] of PERFIS) { // No meu ritmo equilibra a disputa
    let v = 0, e = 0;
    for (let k = 0; k < N; k++) {
      const s = sorteio(k + 77), hist = Array.from({ length: 40 }, () => ({ tempo: 7 * pf.ritmo * (0.7 + 0.6 * s.real()), segundos: 7, certa: s.real() < pf.acerto }));
      const pt = D.preparar('m01', D.noMeuRitmo(hist), k + 9001), r = D.resultado(D.placar(pt, jogar(pt, pf, s)), D.placar(pt, pt.maquina));
      if (r === 'vitoria') v++; if (r === 'empate') e++;
    }
    const taxa = (v + e / 2) / N; ok(taxa > 0.4 && taxa < 0.6, `No meu ritmo equilibra o perfil ${nome}`, `${v} vitórias, ${e} empates, ${N - v - e} derrotas`);
  }

  for (const m of ALVOS) if (m.id !== 'm01') { // os níveis continuam em ordem com as contas de cada módulo
    const n = 250, v = D.NIVEIS.map((nv) => { let pts = 0, vit = 0; for (let k = 0; k < n; k++) { const pt = D.preparar(m.id, nv, 7001 + k * 13), maq = D.placar(pt, pt.maquina); pts += maq.acertos; if (D.resultado(D.placar(pt, jogar(pt, PERFIS[2][1], sorteio(k + 3))), maq) === 'vitoria') vit++; } return [pts / n, vit]; });
    ok(v.every(([a, w], i) => !i || (a > v[i - 1][0] && w <= v[i - 1][1])) && v[3][1] > n * 0.1, `${m.id}: níveis do duelo em ordem e vencíveis`, v.map(([a, w]) => `${a.toFixed(1)} acertos, ${w} vitórias`).join(' | '));
  }

  linhas.push('', falhas ? `RESULTADO: ${falhas} falha(s)` : 'RESULTADO: tudo passou');
  document.getElementById('saida').textContent = linhas.join('\n');
})(); } catch (e) { document.getElementById('saida').textContent += '\n' + e.stack; }
