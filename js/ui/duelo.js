// Tela do Duelo rápido. As regras e as jogadas da máquina vêm prontas de js/motor/duelo.js.
(function (NEXO) {
  'use strict';
  const { h, formula, campoResposta, icone, noves, botao, voltar, semente } = NEXO.ui;
  const D = NEXO.duelo, P = NEXO.progresso, NOME = NEXO.config.maquina; let MOD = 'm01';
  const SOBRE = { calouro: 'Calcula devagar e erra com frequência.', veterano: 'Ritmo de quem já praticou.', monitor: 'Rápido e com poucos erros.', professor: 'Muito rápido e quase sem erros.', 'meu-ritmo': 'Ajustado às suas últimas contas.' };

  // Acertos ao longo do tempo, em degraus. Linha cheia: você. Linha tracejada: máquina.
  function grafico() {
    const L = 640, A = 300, X = (t) => 40 + t * (L - 130) / D.DURACAO, max = { v: 10 };
    const s = h('svg', { viewBox: `0 0 ${L} ${A}`, class: 'grafico', role: 'img' }), Y = (v) => A - 34 - v * (A - 54) / max.v;
    s.atualizar = (t, eu, ela) => {
      const topo = Math.max(eu.length, ela.length); while (topo > max.v) max.v += 5;
      const nos = [];
      for (let v = 0; v <= max.v; v += 5) nos.push(h('path', { d: `M40 ${Y(v)}H${X(D.DURACAO)}`, class: 'grade' }), h('text', { x: 30, y: Y(v) + 5, 'text-anchor': 'end' }, v));
      for (const q of [0, 30, 60, 90]) nos.push(h('text', { x: X(q), y: A - 8, 'text-anchor': 'middle' }, q + ' s'));
      const linha = (ts, c) => { let k = `M${X(0)} ${Y(0)}`; ts.forEach((q, i) => { k += `H${X(q).toFixed(1)}V${Y(i + 1).toFixed(1)}`; }); return [h('path', { d: k + `H${X(t).toFixed(1)}`, class: c }), h('circle', { cx: X(t), cy: Y(ts.length), r: 6, class: c + ' fim' })]; };
      nos.push(...linha(ela, 'linha-ela'), ...linha(eu, 'linha-eu'));
      const juntos = Math.abs(Y(eu.length) - Y(ela.length)) < 20, sobe = eu.length >= ela.length ? -1 : 1;
      nos.push(h('text', { x: X(t) + 13, y: Y(eu.length) + 5 + (juntos ? 10 * sobe : 0), class: 'nome' }, 'Você'), h('text', { x: X(t) + 13, y: Y(ela.length) + 5 - (juntos ? 10 * sobe : 0), class: 'nome' }, NOME));
      s.setAttribute('aria-label', `Acertos: você ${eu.length}, ${NOME} ${ela.length}`); s.replaceChildren(...nos);
    };
    return s;
  }

  function escolha(id) {
    const doDuelo = [...NEXO.motor.modulos.values()].filter((m) => m.tipos.some((t) => t.rapido)); if (doDuelo.some((m) => m.id === id)) MOD = id;
    const contas = h('label', { class: 'escolha-contas' }, h('span', null, 'Contas do módulo'), h('select', { onchange: (ev) => { location.hash = '#/duelo/' + ev.target.value; } }, doDuelo.map((m) => h('option', { value: m.id, selected: m.id === MOD }, `${m.numero}. ${m.nome}`))));
    const op = [...D.NIVEIS, D.noMeuRitmo(P.abrir().ritmo)];
    return h('div', { class: 'pagina' }, h('header', { class: 'topo' }, voltar('#/', 'Campus'), h('span', null, 'Duelo rápido'), h('span')), h('main', { class: 'miolo' },
      h('div', { class: 'abertura' }, noves('neutro'), h('div', null, h('h1', { tabindex: -1 }, `Duelo rápido contra ${NOME}`), h('p', null, `Os dois recebem as mesmas contas, na mesma ordem, por ${D.DURACAO} segundos. Cada acerto vale 1 ponto. O que ${NOME} vai responder é decidido antes de começar.`))),
      P.prontoParaRelogio(MOD) ? null : h('p', { class: 'contexto' }, 'Aqui há relógio. Se esse conteúdo ainda confunde, passe antes por ', h('a', { href: `#/${MOD}/calma` }, 'Com calma'), '.'),
      contas, h('h2', null, 'Escolha o adversário'), h('ul', { class: 'niveis' }, op.map((n) => h('li', null, h('button', { type: 'button', 'data-nivel': n.id, onclick: () => partida(n) }, h('strong', null, n.nome), h('span', null, SOBRE[n.id])))))));
  }

  function partida(nivel) {
    const jogo = D.preparar(MOD, nivel, semente()), jogadas = [], tempos = [];
    const raiz = h('div', { class: 'pagina duelo' }), lado = h('div', { class: 'mesa' }), g = grafico(), relogio = h('span', { class: 'relogio', role: 'timer' }), fala = h('p', { class: 'fala' });
    const rosto = h('div', { class: 'rosto' }, noves('neutro'));
    let t0 = 0, id = 0, ultimo = 0, humor = 'neutro', acabou = false, daMaquina = 0;
    const maqTempos = []; let soma = 0;
    jogo.maquina.forEach((j, i) => { soma += j.tempo; if (soma <= jogo.duracao && NEXO.motor.corrigir(jogo.contas[i], j.resposta).certa) maqTempos.push(soma); });
    const agora = () => (performance.now() - t0) / 1000;
    const reagir = (novo, frase) => { if (novo !== humor) { humor = novo; rosto.replaceChildren(noves(novo)); } if (frase) fala.textContent = frase; };

    raiz.append(h('header', { class: 'topo' }, botao('Desistir', () => NEXO.app.abrir(), { sec: true, class: 'btn sec curto-btn' }), h('span', null, `Duelo rápido, ${nivel.nome}`), relogio),
      h('main', { class: 'arena' }, h('section', { class: 'placar', 'aria-label': 'Placar' }, nivel.ajustado ? h('p', { class: 'contexto' }, `No meu ritmo: ${NOME} foi ajustado às suas contas anteriores.`) : null, g, h('div', { class: 'torcida' }, rosto, fala)), lado));
    NEXO.app.trocar(raiz);
    g.atualizar(0, [], []); fala.textContent = 'Boa partida.'; relogio.textContent = '1:30';

    // Contagem curta para os dois começarem juntos.
    let c = 3; const cont = h('p', { class: 'contagem', role: 'status' }, String(c)); lado.replaceChildren(h('h1', { tabindex: -1, class: 'enunciado' }, 'Prepare-se'), cont); lado.querySelector('h1').focus();
    const pre = setInterval(() => { c--; if (c > 0) cont.textContent = String(c); else { clearInterval(pre); iniciar(); } }, 700);
    NEXO.app.aoSair(() => { clearInterval(pre); clearInterval(id); acabou = true; });

    function iniciar() { t0 = performance.now(); id = setInterval(passo, 200); pergunta(); }
    function passo() {
      const t = agora(), f = Math.max(0, Math.ceil(jogo.duracao - t)); relogio.textContent = `${Math.floor(f / 60)}:${String(f % 60).padStart(2, '0')}`;
      if (t >= jogo.duracao) return final();
      const n = maqTempos.filter((x) => x <= t).length;
      if (n > daMaquina) { daMaquina = n; if (n % 4 === 0) reagir(n > tempos.length ? 'contente' : 'pensando', n > tempos.length ? 'Peguei o jeito dessas.' : 'Estou tentando alcançar.'); }
      g.atualizar(t, tempos, maqTempos.slice(0, n));
    }
    function pergunta(recado) {
      const e = jogo.contas[jogadas.length]; NEXO.app.atual = e;
      const aviso = h('div', { id: 'aviso', 'aria-live': 'polite' }, recado || null);
      const jogar = (v) => {
        if (acabou) return;
        const c = NEXO.motor.corrigir(e, v);
        if (v !== null && !c.valida) { aviso.replaceChildren(h('p', { class: 'invalido' }, 'Digite um número.')); return; }
        const t = agora(); if (t >= jogo.duracao) return final();
        jogadas.push({ tempo: t - ultimo, resposta: v === null ? '' : v }); ultimo = t;
        if (c.certa) { tempos.push(t); if (tempos.length % 4 === 0) reagir(tempos.length > daMaquina ? 'surpreso' : 'pensando', tempos.length > daMaquina ? 'Você está à frente.' : 'Boa. Continue assim.'); }
        pergunta(h('p', { class: c.certa ? 'curto certo' : 'curto errado' }, icone(c.certa ? 'certo' : 'erro'), c.certa ? 'Certa' : v === null ? 'Pulada' : 'Errada'));
      };
      const ent = campoResposta(jogar); ent.forma.append(h('button', { type: 'submit', class: 'btn' }, 'Responder'));
      lado.replaceChildren(h('h1', { tabindex: -1, class: 'enunciado' }, `Conta ${jogadas.length + 1}`), h('p', { class: 'conta' }, formula(e.expr)), ent.forma, ent.teclado, h('div', { class: 'rodape-mesa' }, aviso, botao('Pular', () => jogar(null), { sec: true, class: 'btn sec curto-btn' })));
      ent.campo.focus({ preventScroll: true });
    }
    function final() {
      if (acabou) return; acabou = true; clearInterval(id); NEXO.app.atual = null;
      const eu = D.placar(jogo, jogadas), ela = D.placar(jogo, jogo.maquina), r = D.resultado(eu, ela), m = NEXO.motor.modulos.get(MOD);
      P.registrarRitmo(eu.detalhe.map((x, i) => ({ tempo: x.tempo, segundos: jogo.contas[i].segundos, certa: x.certa })));
      eu.detalhe.forEach((x) => P.registrar(MOD, x.tipo, { limpo: x.certa }));
      P.guardarDuelo({ dia: P.hoje(), nivel: nivel.id, eu: eu.acertos, ela: ela.acertos });
      const nomes = { vitoria: 'Você venceu', derrota: `${NOME} venceu`, empate: 'Empate' }, falas = { vitoria: 'Parabéns. Quero revanche.', derrota: 'Foi uma boa disputa. As contas que escaparam estão aqui embaixo.', empate: 'Ninguém cedeu. Vamos desempatar?' };
      const tipos = m.tipos.filter((t) => t.rapido).map((t) => { const l = eu.detalhe.filter((x) => x.tipo === t.id); return { t, n: l.length, ok: l.filter((x) => x.certa).length }; }).filter((x) => x.n);
      const perdidas = jogadas.map((j, i) => ({ e: jogo.contas[i], tempo: j.tempo, dada: j.resposta.trim().replace(/-/g, '−'), certa: eu.detalhe[i]?.certa }));
      const erradas = perdidas.filter((x) => !x.certa).slice(0, 3).map((x) => ({ e: x.e, dada: x.dada, pulada: !x.dada })), lentas = perdidas.filter((x) => x.certa).map(({ e, tempo }) => ({ e, tempo })).sort((a, b) => b.tempo / b.e.segundos - a.tempo / a.e.segundos).slice(0, 2);
      const t = h('h1', { tabindex: -1 }, nomes[r]); g.atualizar(jogo.duracao, tempos, maqTempos);
      raiz.replaceChildren(h('header', { class: 'topo' }, voltar('#/', 'Campus'), h('span', null, `Duelo rápido, ${nivel.nome}`), h('span')), h('main', { class: 'miolo' },
        h('div', { class: 'abertura' }, noves(r === 'vitoria' ? 'surpreso' : 'contente'), h('div', null, t, h('p', { class: 'placar-final' }, 'Você ', h('strong', null, `${eu.acertos} × ${ela.acertos}`), ` ${NOME}`), h('p', null, falas[r]))), g,
        tipos.length ? h('section', null, h('h2', null, 'Onde você ganhou e perdeu pontos'), h('table', { class: 'tabela' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Tipo de conta'), h('th', { scope: 'col' }, 'Certas'), h('th', { scope: 'col' }, 'Perdidas'))), h('tbody', null, tipos.map((x) => h('tr', null, h('th', { scope: 'row' }, x.t.nome), h('td', null, x.ok), h('td', null, x.n - x.ok)))))) : h('p', null, 'Você não respondeu nenhuma conta desta vez.'),
        erradas.length ? NEXO.ui.modulo.caminhos(erradas, 'Contas que escaparam') : null, lentas.length ? NEXO.ui.modulo.caminhos(lentas, 'Onde dá para ganhar tempo') : null,
        h('div', { class: 'acoes' }, botao('Jogar de novo', () => partida(nivel)), botao('Trocar adversário', () => NEXO.app.abrir(), { sec: true }), h('a', { class: 'btn sec', href: `#/${MOD}` }, `Rever o módulo ${m.numero}`))));
      globalThis.scrollTo(0, 0); t.focus();
    }
  }
  NEXO.ui.duelo = { escolha };
})(globalThis.NEXO);
