// Duelo rápido: a mesma sequência de contas e o mesmo relógio para os dois lados.
// Cada lado avança no próprio ritmo. Acerto vale 1, erro vale 0, e vence quem acertar mais.
(function (NEXO) {
  'use strict';
  const DURACAO = 90;
  // ritmo: multiplica o tempo previsto de cada conta. acerto: chance de acertar cada uma.
  const NIVEIS = [
    { id: 'calouro', nome: 'Calouro', dificuldade: 1, ritmo: 1.45, acerto: 0.70 },
    { id: 'veterano', nome: 'Veterano', dificuldade: 2, ritmo: 1.10, acerto: 0.80 },
    { id: 'monitor', nome: 'Monitor', dificuldade: 2, ritmo: 0.82, acerto: 0.88 },
    { id: 'professor', nome: 'Professor', dificuldade: 3, ritmo: 0.64, acerto: 0.94 },
  ];
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

  // "No meu ritmo": usa só partidas já encerradas. historico: [{tempo, segundos, certa}].
  function noMeuRitmo(historico) {
    const h = historico.filter((x) => x && x.tempo > 0 && x.segundos > 0 && Number.isFinite(x.tempo / x.segundos)).slice(-40);
    if (h.length < 8) return { ...NIVEIS[0], id: 'meu-ritmo', nome: 'No meu ritmo', ajustado: true };
    const razoes = h.map((x) => x.tempo / x.segundos).sort((a, b) => a - b), n = h.length;
    const mediana = n % 2 ? razoes[(n - 1) / 2] : (razoes[n / 2 - 1] + razoes[n / 2]) / 2;
    return { id: 'meu-ritmo', nome: 'No meu ritmo', ajustado: true, dificuldade: mediana > 1.2 ? 1 : mediana > 0.75 ? 2 : 3,
      ritmo: limitar(mediana, 0.5, 2.5), acerto: limitar(h.filter((x) => x.certa).length / n, 0.5, 0.96) };
  }

  // Tudo o que a máquina vai fazer fica decidido aqui, antes do início. O objeto é congelado.
  function preparar(idModulo, nivel, semente) {
    const s = NEXO.num.sorteio(semente), tipos = NEXO.motor.modulos.get(idModulo).tipos.filter((t) => t.rapido);
    const contas = [], maquina = [];
    for (let i = 0; i < 80; i++) {
      const t = s.um(tipos), e = NEXO.motor.gerar(idModulo, t.id, Math.min(nivel.dificuldade, t.rapidoAte || 3), s.inteiro(1, 2 ** 31));
      contas.push(e);
      const tempo = Math.max(1.5, e.segundos * nivel.ritmo * (0.7 + 0.6 * s.real())), certa = s.real() < nivel.acerto;
      const errada = e.erros.length ? s.um(e.erros).valor : NEXO.num.fr(e.resposta.n + e.resposta.d, e.resposta.d);
      maquina.push(Object.freeze({ tempo, resposta: NEXO.num.mostrar(certa ? e.resposta : errada) }));
    }
    return Object.freeze({ nivel: Object.freeze({ ...nivel }), duracao: DURACAO, contas: Object.freeze(contas), maquina: Object.freeze(maquina) });
  }

  // Mesma função para os dois lados. jogadas: [{tempo, resposta}] na ordem das contas.
  function placar(partida, jogadas, ate = partida.duracao) {
    let relogio = 0, acertos = 0, feitas = 0;
    const detalhe = [];
    for (let i = 0; i < jogadas.length && i < partida.contas.length; i++) {
      relogio += jogadas[i].tempo;
      if (relogio > ate) break;
      const certa = NEXO.motor.corrigir(partida.contas[i], jogadas[i].resposta).certa;
      feitas++; if (certa) acertos++;
      detalhe.push({ tipo: partida.contas[i].tipo, certa, tempo: jogadas[i].tempo });
    }
    return { acertos, feitas, detalhe };
  }
  const resultado = (a, b) => (a.acertos > b.acertos ? 'vitoria' : a.acertos < b.acertos ? 'derrota' : 'empate');

  NEXO.duelo = { NIVEIS, DURACAO, noMeuRitmo, preparar, placar, resultado };
})(globalThis.NEXO);
