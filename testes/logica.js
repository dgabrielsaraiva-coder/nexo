// Testes de lógica. O avaliador abaixo é independente do motor: lê a fórmula mostrada na tela
// e calcula o valor por conta própria, com frações exatas e x e h sorteados.
(function () {
  'use strict';
  const { fr, igual, lerResposta, mostrar, sorteio } = NEXO.num, N = 1000;
  const linhas = []; let falhas = 0;
  const ok = (cond, nome, extra) => { if (!cond) falhas++; linhas.push((cond ? 'ok    ' : 'FALHOU ') + nome + (extra ? '  ' + extra : '')); };

  function avaliar(txt, vars = {}) {
    let i = 0;
    const F = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } let a = n < 0n ? -n : n, b = d; while (b) [a, b] = [b, a % b]; return [n / (a || 1n), d / (a || 1n)]; };
    const som = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), neg = (a) => [-a[0], a[1]], mul = (a, b) => F(a[0] * b[0], a[1] * b[1]);
    function soma() { let v = termo(); while (txt[i] === '+' || txt[i] === '-') { const o = txt[i++], w = termo(); v = som(v, o === '+' ? w : neg(w)); } return v; }
    function termo() { let v = unario(); while (txt[i] === '*') { i++; v = mul(v, unario()); } return v; }
    function unario() { if (txt[i] === '-') { i++; return neg(unario()); } return pot(); }
    function pot() { const b = atomo(); if (txt[i] !== '^') return b; i++; const e = atomo(); let r = [1n, 1n]; for (let k = 0n; k < e[0]; k++) r = mul(r, b); return r; }
    function atomo() {
      if (txt[i] === '(') { i++; const v = soma(); if (txt[i++] !== ')') throw new Error('parêntese: ' + txt); return v; }
      if (/[a-z]/.test(txt[i] || '')) { const v = vars[txt[i++]]; if (!v) throw new Error('variável: ' + txt); return v; }
      const m = /^\d+/.exec(txt.slice(i)); if (!m) throw new Error('símbolo em ' + i + ': ' + txt); i += m[0].length; return [BigInt(m[0]), 1n];
    }
    const v = soma(); if (i !== txt.length) throw new Error('sobrou texto: ' + txt); return v;
  }
  const mesmo = (a, b) => a[0] === b[0] && a[1] === b[1];
  const doMotor = (f) => [BigInt(f.n), BigInt(f.d)];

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
  for (const [t, n] of [['-3^2', -9n], ['(-3)^2', 9n], ['2+3*4', 14n], ['120-(80-15)', 55n], ['10-4-3', 3n], ['5-(-2)*3', 11n]]) ok(avaliar(t)[0] === n, 'avaliador: ' + t + ' = ' + n);

  // 3. Mil exercícios de cada tipo, divididos entre os três níveis
  for (const m of NEXO.motor.modulos.values()) for (const t of m.tipos) {
    const erros = [], textos = new Set(); let max = 0, diag = 0;
    for (let k = 0; k < N; k++) {
      const nivel = 1 + k % 3, e = NEXO.motor.gerar(m.id, t.id, nivel, 7919 * k + 13), onde = `nível ${nivel}, semente ${e.semente}: `;
      const falha = (x) => erros.push(onde + x);
      try {
        const s = sorteio(k + 1), pontos = [0, 1, 2].map(() => ({ x: [BigInt(s.inteiro(-97, 97)), 7n], h: [BigInt(s.inteiro(1, 97)), 11n] }));
        textos.add((e.expr || '') + e.enunciado + (e.linhas || ''));
        if (e.dicas.length !== 3 || e.dicas.some((d) => !d)) falha('não tem 3 dicas');
        if (/undefined|NaN|\[object/.test(JSON.stringify(e))) falha('texto quebrado');
        if (/−−|--|\+-/.test((e.expr || '') + e.passos.map((q) => q.expr).join(' ') + (e.linhas || []).join(' '))) falha('dois sinais seguidos');
        if (e.formato === 'numero') {
          const v = e.dados && 'R' in e.dados ? [BigInt(e.dados.R) + BigInt(e.dados.D) - BigInt(e.dados.C) - BigInt(e.dados.F), 1n] : avaliar(e.expr);
          if (e.dados && 'R' in e.dados) for (const q of [e.dados.R, e.dados.C, e.dados.D]) if (!e.enunciado.includes(mostrar(fr(q)))) falha('enunciado sem o dado ' + q);
          if (!mesmo(v, doMotor(e.resposta))) falha(`resposta ${mostrar(e.resposta)}, conferência ${v}`);
          for (const q of e.passos) if (!mesmo(avaliar(q.expr), v)) falha('etapa muda o valor: ' + q.expr);
          max = Math.max(max, Math.abs(e.resposta.n));
          if (!NEXO.motor.corrigir(e, mostrar(e.resposta)).certa) falha('recusou a resposta certa');
          for (const x of e.erros) { const c = NEXO.motor.corrigir(e, mostrar(x.valor)); if (c.certa || !c.porque) falha('erro típico sem explicação'); }
          if (!e.erros.length) falha('nenhum erro típico'); diag += e.erros.length;
        } else if (e.formato === 'escolha') {
          const certas = e.opcoes.map((o, i) => (o.certa ? i : -1)).filter((i) => i >= 0);
          if (certas.length !== 1) falha('alternativas marcadas como certas: ' + certas.length);
          if (new Set(e.opcoes.map((o) => o.expr || o.texto)).size !== e.opcoes.length) falha('alternativas repetidas');
          if (e.opcoes.some((o) => !o.certa && !(o.titulo && o.porque))) falha('alternativa errada sem explicação');
          if (e.expr) {
            const vale = e.opcoes.map((o) => pontos.every((pt) => mesmo(avaliar(o.expr, pt), avaliar(e.expr, pt))));
            if (vale.filter(Boolean).length !== 1 || !vale[certas[0]]) falha('equivalência das alternativas: ' + vale);
          }
          e.opcoes.forEach((o, i) => { if (NEXO.motor.corrigir(e, i).certa !== !!o.certa) falha('correção da alternativa ' + i); });
        } else {
          const v = e.linhas.map((l) => avaliar(l)), quebra = [];
          for (let i = 1; i < v.length; i++) if (!mesmo(v[i], v[i - 1])) quebra.push(i);
          if (quebra.length !== 1 || quebra[0] !== e.linhaErrada) falha(`linha errada ${e.linhaErrada}, conferência ${quebra}`);
        }
      } catch (x) { falha('exceção: ' + x.message); }
    }
    ok(!erros.length, `${m.id}/${t.id}: ${N} exercícios`, erros.length ? `${erros.length} problemas. ${erros.slice(0, 3).join(' | ')}` : `${textos.size} diferentes` + (max ? `, maior resposta ${max}` : ''));
    if (max > 10000) ok(false, `${t.id}: números grandes demais`);
    if (t.conceitual) ok(textos.size === t.total, `${t.id}: todas as ${t.total} perguntas aparecem`);
  }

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

  linhas.push('', falhas ? `RESULTADO: ${falhas} falha(s)` : 'RESULTADO: tudo passou');
  document.getElementById('saida').textContent = linhas.join('\n');
})();
