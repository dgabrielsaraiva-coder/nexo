// Peças usadas por vários módulos: sorteio de números, alternativas, perguntas conceituais e resoluções com erro.
(function (NEXO) {
  'use strict';
  const { fr, igual, paraExpr } = NEXO.num;
  const p = (n) => (n < 0 ? '(' + n + ')' : String(n)); // negativo no meio da conta vai entre parênteses
  const naoZero = (s, a, b) => { let v; do v = s.inteiro(a, b); while (v === 0); return v; };
  const faixa = (nivel, a, b, c) => [a, b, c][nivel - 1];
  // Parcela com sinal: mais(-3) = "-3", mais(3) = "+3", mais(-3, '*x') = "-3*x", mais(1, '*x') = "+x"
  const mais = (n, resto = '') => { const a = Math.abs(n), t = resto.startsWith('*') && a === 1 ? resto.slice(1) : a + resto; return n === 0 ? '' : (n < 0 ? '-' : '+') + t; };
  const inicio = (n, resto = '') => mais(n, resto).replace(/^\+/, '');
  // O mesmo número escrito em texto comum, com o sinal de menos tipográfico.
  const t = (n) => String(n).replace('-', '−').replace('.', ',');
  const f = (n, d) => paraExpr(fr(n, d));
  // Primeiro sorteio que atende à condição.
  const sortear = (gerar, serve) => { for (let i = 0; i < 500; i++) { const v = gerar(); if (serve(v)) return v; } throw new Error('sorteio sem solução'); };

  // erradas: [expr ou texto, título, porquê]. Uma alternativa igual a outra não entra.
  function opcoes(certa, erradas, campo = 'expr') {
    const vistas = new Set([certa]);
    return [{ [campo]: certa, certa: true }, ...erradas.filter(([x]) => x && !vistas.has(x) && vistas.add(x)).map(([x, titulo, porque]) => ({ [campo]: x, titulo, porque }))];
  }
  // O mesmo para alternativas numéricas: [valor, expr, título, porquê]. Sai a que valer o mesmo que a certa ou que outra errada.
  function opcoesDeValor(valor, certa, erradas) {
    const vistos = [valor];
    return opcoes(certa, erradas.filter(([v]) => !vistos.some((x) => igual(x, v)) && vistos.push(v)).map(([, ...o]) => o));
  }
  // perguntas: { conceito, enunciado, certa, erradas: [[texto, título, porquê]] }
  const conceitual = (perguntas) => ({
    id: 'por-que', nome: 'Por que funciona?', formato: 'escolha', rapido: false, conceitual: true, total: perguntas.length,
    gerar(s) {
      const q = s.um(perguntas);
      return { conceito: q.conceito, enunciado: q.enunciado, opcoes: opcoes(q.certa, q.erradas, 'texto'),
        dicas: ['Teste cada frase com um exemplo pequeno.', 'Desconfie de regras que só dizem "sempre".', 'Procure a frase que explica o motivo, e não a que descreve o resultado.'], passos: [] };
    },
  });
  // casos(s, nivel): lista de funções que devolvem { certas, linhas, linhaErrada, titulo, porque }.
  // certas é a mesma conta resolvida sem erro, usada também no Duelo de raciocínio.
  const acharErro = (casos) => ({
    id: 'achar-erro', nome: 'Encontre o erro', formato: 'linha', rapido: false,
    gerar(s, nivel) {
      return { ...s.um(casos(s, nivel))(), enunciado: 'Uma destas passagens tem um erro. Em que linha ele aparece pela primeira vez?', passos: [],
        dicas: ['Compare cada linha com a anterior: as duas precisam dizer a mesma coisa.', 'Não procure só o resultado final. O erro vem antes dele.', 'Refaça a passagem da primeira para a segunda linha por sua conta e depois siga para a próxima.'] };
    },
  });
  NEXO.comum = { p, naoZero, faixa, mais, inicio, t, f, sortear, opcoes, opcoesDeValor, conceitual, acharErro };
})(globalThis.NEXO);
