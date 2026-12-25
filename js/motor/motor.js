// Motor único: registra módulos, gera exercícios e corrige respostas. Não conhece a interface.
//
// Exercício:
//   formato 'numero'  -> resposta (fração), erros [{valor, titulo, porque}]
//   formato 'escolha' -> opcoes [{texto|expr, certa, titulo, porque}]
//   formato 'linha'   -> linhas [expr], linhaErrada (índice), titulo, porque
//   perguntas conceituais: conceito, o identificador da ideia avaliada
//   tipo rápido com rapidoAte: nível máximo no treino e no duelo, para contas de uma etapa só
//   comuns: enunciado, expr, dicas (3), passos [{expr, porque}], rapido, segundos, dados
// As fórmulas (expr) seguem a marcação de js/motor/expr.js. Nos textos, fórmulas vão entre crases.
(function (NEXO) {
  'use strict';
  const { fr, igual, lerResposta, sorteio } = NEXO.num;
  const modulos = new Map();

  function registrar(m) {
    if (modulos.has(m.id)) throw new Error('módulo repetido: ' + m.id);
    modulos.set(m.id, m);
  }

  function gerar(idModulo, idTipo, nivel, semente) {
    const m = modulos.get(idModulo), t = m && m.tipos.find((x) => x.id === idTipo);
    if (!t) throw new Error('tipo desconhecido: ' + idModulo + '/' + idTipo);
    const s = sorteio(semente), e = t.gerar(s, nivel);
    e.modulo = idModulo; e.tipo = idTipo; e.nivel = nivel; e.semente = semente;
    e.formato = t.formato; e.rapido = !!t.rapido; e.segundos = t.segundos || null;
    if (e.formato === 'numero') {
      e.resposta = typeof e.resposta === 'number' ? fr(e.resposta) : e.resposta;
      // Um "erro típico" que coincide com a resposta certa, ou com outro erro, não ensina nada.
      const vistos = [e.resposta];
      e.erros = (e.erros || []).map((x) => ({ ...x, valor: typeof x.valor === 'number' ? fr(x.valor) : x.valor }))
        .filter((x) => !vistos.some((v) => igual(v, x.valor)) && vistos.push(x.valor));
    }
    if (e.formato === 'escolha') e.opcoes = s.embaralhar(e.opcoes);
    return e;
  }

  // Só um índice explícito vale: 0 e "0" sim; vazio, nulo, espaços e "1.5" não.
  const lerIndice = (r) => (Number.isInteger(r) ? r : typeof r === 'string' && /^\d+$/.test(r) ? Number(r) : -1);

  // Devolve {valida, certa, titulo, porque}. valida=false: não foi possível ler; não conta como erro.
  function corrigir(e, resposta) {
    if (e.formato === 'numero') {
      const v = lerResposta(resposta);
      if (!v) return { valida: false, certa: false };
      if (igual(v, e.resposta)) return { valida: true, certa: true };
      const x = e.erros.find((y) => igual(y.valor, v));
      return { valida: true, certa: false, titulo: x ? x.titulo : null, porque: x ? x.porque : null };
    }
    const i = lerIndice(resposta);
    if (e.formato === 'escolha') {
      const o = e.opcoes[i];
      if (!o) return { valida: false, certa: false };
      return { valida: true, certa: !!o.certa, titulo: o.titulo || null, porque: o.porque || null };
    }
    if (i < 0 || i >= e.linhas.length) return { valida: false, certa: false };
    return { valida: true, certa: i === e.linhaErrada, titulo: e.titulo, porque: e.porque };
  }

  NEXO.motor = { registrar, gerar, corrigir, modulos };
})(globalThis.NEXO);
