// Telas de um módulo: página do módulo, explicação, exercícios sem pressa e treino rápido.
(function (NEXO) {
  'use strict';
  const { h, formula, rico, campoResposta, icone, selo, NOMES_ESTADO, botao, voltar, semente, segundos, objetos } = NEXO.ui;
  const P = NEXO.progresso, M = NEXO.motor;
  const PARTES = {
    entender: { nome: 'Entender', sobre: 'O porquê de cada regra, com objetos para mexer.' },
    calma: { nome: 'Com calma', sobre: 'Um exercício de cada tipo, sem relógio e com dicas.' },
    desafio: { nome: 'Desafio', sobre: 'Seis exercícios do nível mais alto.' },
    empresa: { nome: 'Na empresa', sobre: 'Receita, custo e prejuízo na conta de verdade.' },
    treino: { nome: 'Treino rápido', sobre: 'Contas curtas por 3 minutos.' },
  };
  const h1 = (t) => h('h1', { tabindex: -1 }, t);
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const topo = (m, parte, contador) => h('header', { class: 'topo' }, voltar(`#/${m.id}`, 'Módulo ' + m.numero), h('span', null, parte), contador || h('span'));

  function pagina(m) {
    const est = P.estado(m.id), r = P.resumo(m.id), feitas = P.abrir().modulos[m.id]?.partes || {}, C = m.calculo;
    const situacao = est === 'dominado' ? 'Você acertou de primeira e sem dica em vários tipos, em dias diferentes.'
      : `Para dominar: acertar de primeira e sem dica ${r.precisa} dos ${m.tipos.length} tipos de exercício, em ${r.precisaDias} dias, com pelo menos ${r.tiposPorDia} tipos em cada dia. Até agora: ${plural(r.limpos, 'tipo', 'tipos')} e ${plural(r.dias, 'dia completo', 'dias completos')}.`;
    return h('div', { class: 'pagina' },
      h('header', { class: 'topo' }, voltar('#/', 'Campus'), h('span', null, m.lugar), h('span')),
      h('main', { class: 'miolo' },
        h('p', { class: 'sobretitulo' }, `Módulo ${m.numero}`), h1(m.nome),
        h('p', { class: 'situacao' }, selo(est), h('strong', null, NOMES_ESTADO[est][0].toUpperCase() + NOMES_ESTADO[est].slice(1))), h('p', { class: 'apoio' }, situacao),
        h('ul', { class: 'partes' }, Object.entries(PARTES).map(([id, p]) => h('li', null, h('a', { href: `#/${m.id}/${id}` }, h('strong', null, p.nome), h('span', null, p.sobre), h('small', null, feitas[id] ? 'Já feito' : ''))))),
        h('section', { class: 'ponte', 'aria-labelledby': 'ponte' }, h('h2', { id: 'ponte' }, 'Onde isso aparece em Cálculo 1'), h('h3', null, C.titulo), C.expr ? h('p', { class: 'grande' }, formula(C.expr)) : null, h('p', null, rico(C.texto)),
          C.etapas ? h('ol', { class: 'etapas' }, C.etapas.map((x) => h('li', null, formula(x.expr), h('span', null, rico(x.texto))))) : null, C.fim ? h('p', null, rico(C.fim)) : null,
          h('a', { class: 'btn sec', href: `#/${m.id}/calculo` }, 'Treinar esse passo'))));
  }

  function entender(m) {
    return h('div', { class: 'pagina' }, topo(m, PARTES.entender.nome), h('main', { class: 'miolo' }, h1('Por que essas regras funcionam'),
      m.entender.map((b, i) => h('section', { class: 'bloco', 'aria-labelledby': 'b' + i }, h('h2', { id: 'b' + i }, rico(b.titulo)), h('p', null, rico(b.texto)), objetos[b.objeto](b.dados), h('p', { class: 'experimente' }, h('strong', null, 'Experimente: '), rico(b.experimente)),
        b.regra ? h('p', { class: 'regra' }, h('strong', null, 'Em símbolos: '), rico(b.regra)) : null)),
      botao('Praticar com calma', () => { P.marcarParte(m.id, 'entender'); location.hash = `#/${m.id}/calma`; })));
  }

  const resultado = (e) => formula((e.incognita ? e.incognita + '=' : '') + NEXO.num.paraExpr(e.resposta, e.decimal));
  const passos = (e) => e.passos.length ? h('ol', { class: 'passos' }, e.passos.map((p) => h('li', null, formula(p.expr), h('span', null, rico(p.porque))))) : null;
  const conta = (e) => e.expr ? h('p', { class: 'conta' }, formula(e.expr)) : null;

  // Um exercício sem pressa. fim({limpo}) é chamado quando a pessoa segue adiante.
  function exercicio(e, fim) {
    let tentativas = 0, dicas = 0, encerrado = false, entrada = null;
    const aviso = h('div', { id: 'aviso', 'aria-live': 'polite' }), listaDicas = h('div', { class: 'dicas', 'aria-live': 'polite' }), area = h('div', { class: 'area' });
    const btDica = botao('Dica 1 de 3', () => {
      listaDicas.append(h('p', null, h('strong', null, `Dica ${++dicas}: `), rico(e.dicas[dicas - 1])));
      if (dicas >= e.dicas.length) btDica.disabled = true; else btDica.textContent = `Dica ${dicas + 1} de ${e.dicas.length}`;
    }, { sec: true });
    const acoes = h('div', { class: 'acoes' }, btDica);

    function encerrar(certa) {
      encerrado = true; btDica.disabled = true;
      const explica = e.formato === 'linha' ? h('p', null, h('strong', null, e.titulo + '. '), rico(e.porque)) : passos(e);
      const seguir = botao('Continuar', () => fim({ limpo: certa && tentativas === 1 && dicas === 0, certa }));
      aviso.replaceChildren(h('section', { class: certa ? 'retorno certo' : 'retorno' }, h('h2', null, certa ? icone('certo') : null, certa ? 'Certo' : 'Resolução'), explica));
      acoes.replaceChildren(seguir); seguir.focus();
    }
    function errar(titulo, porque) {
      const ver = tentativas >= 2 && botao('Ver a resolução', () => encerrar(false), { sec: true });
      aviso.replaceChildren(h('section', { class: 'retorno errado' }, h('h2', null, icone('erro'), titulo || 'Ainda não'), h('p', null, rico(porque || 'Esse valor não veio de um erro comum. Refaça passo a passo ou peça uma dica.')), ver));
    }
    function responder(v, i) {
      if (encerrado) return;
      const c = M.corrigir(e, v);
      if (!c.valida) { aviso.replaceChildren(h('p', { class: 'invalido' }, 'Digite um número, como −12, 0,5 ou 1/2.')); return; }
      tentativas++;
      if (c.certa) {
        if (entrada) { entrada.campo.disabled = true; entrada.campo.classList.add('certo'); entrada.teclado.remove(); }
        else { const b = area.querySelector(`[data-i="${i}"]`); b.classList.add('certo'); b.append(h('small', null, icone('certo'), 'Certa')); area.querySelectorAll('button').forEach((x) => { x.disabled = true; }); }
        return encerrar(true);
      }
      if (e.formato === 'linha') errar('O primeiro erro não está aí', i < e.linhaErrada ? 'Essa linha ainda vale o mesmo que a de cima.' : 'Essa linha já parte de um valor errado. Procure mais acima.');
      else errar(c.titulo, c.porque);
      if (entrada) entrada.campo.select();
      else { const b = area.querySelector(`[data-i="${i}"]`); b.disabled = true; b.classList.add('errado'); b.append(h('small', null, icone('erro'), 'Sua resposta')); }
    }

    if (e.formato === 'numero') {
      entrada = campoResposta(responder, e.unidade ? `Resultado, em ${e.unidade}` : 'Sua resposta');
      entrada.forma.append(h('button', { type: 'submit', class: 'btn' }, 'Conferir'));
      area.append(entrada.forma, entrada.teclado);
    } else {
      const itens = e.formato === 'escolha' ? e.opcoes.map((o) => (o.expr ? formula(o.expr) : h('span', null, rico(o.texto)))) : e.linhas.map((l) => formula(l));
      area.append(h(e.formato === 'linha' ? 'ol' : 'ul', { class: 'opcoes ' + e.formato }, itens.map((t, i) => h('li', null,
        e.formato === 'linha' && i === 0 ? h('p', { class: 'linha-dada' }, t, h('small', null, 'Conta dada')) : h('button', { type: 'button', class: 'opcao', 'data-i': i, onclick: () => responder(i, i) }, h('span', { class: 'rotulo' }, t))))));
    }
    const no = h('div', { class: 'exercicio' }, h('h1', { tabindex: -1, class: 'enunciado' }, rico(e.enunciado)), conta(e), area, aviso, listaDicas, acoes);
    no.focar = () => (entrada && !NEXO.ui.toque() ? entrada.campo : no.querySelector('h1')).focus({ preventScroll: true });
    return no;
  }

  const nivelDe = (id, tipo, teto) => { const n = P.abrir().modulos[id]?.tipos[tipo]?.limpos || 0; return Math.min(teto, n >= 6 ? 3 : n >= 2 ? 2 : 1); };
  function montar(m, parte) {
    const s = NEXO.num.sorteio(semente());
    if (parte === 'calma') return m.tipos.map((t) => ({ tipo: t.id, nivel: nivelDe(m.id, t.id, 2) }));
    if (parte === 'desafio') return s.embaralhar(m.tipos.filter((t) => !t.conceitual)).slice(0, 6).map((t) => ({ tipo: t.id, nivel: 3 }));
    if (parte === 'empresa') return [1, 1, 2, 2, 3].map((nivel, i) => ({ tipo: m.empresa.tipos[i % m.empresa.tipos.length], nivel }));
    return [2, 2, 3].map((nivel) => ({ tipo: m.calculo.tipo, nivel }));
  }

  // Em perguntas conceituais, dá preferência às ideias que a pessoa ainda não acertou.
  function novoExercicio(m, tipo, nivel) {
    const feitos = P.acertados(m.id, tipo); let e = M.gerar(m.id, tipo, nivel, semente());
    for (let k = 0; k < 40 && e.conceito && feitos.includes(e.conceito); k++) e = M.gerar(m.id, tipo, nivel, semente());
    return e;
  }
  const exemplo = (x) => h('div', { class: 'corpo-exemplo' }, h('p', null, rico(x.enunciado)), x.expr ? h('p', { class: 'conta' }, formula(x.expr)) : null, passos(x),
    h('p', { class: 'cuidado' }, h('strong', null, 'Erro provável: '), rico(x.erro)), h('p', null, h('strong', null, 'Para conferir: '), rico(x.confere)));
  // O exemplo resolvido de um tipo aparece antes da primeira tentativa da pessoa, em qualquer parte do módulo.
  const exemploDe = (m, tipo) => m.exemplos.find((q) => q.tipos.includes(tipo)), marcaDe = (x) => 'exemplo:' + x.tipos[0];
  const falta = (m, tipo) => { const x = exemploDe(m, tipo); return x && !P.abrir().modulos[m.id]?.partes?.[marcaDe(x)] ? x : null; };
  function mostrarExemplo(m, x, corpo, seguir, volta = ' Você pode voltar a este exemplo durante o exercício.') {
    NEXO.app.atual = null; const t = h1(rico(x.titulo));
    corpo.replaceChildren(h('p', { class: 'sobretitulo' }, 'Exemplo resolvido'), t, h('div', { class: 'exemplo visto', 'data-tipos': x.tipos.join(' ') }, exemplo(x)),
      h('p', null, 'Agora é a sua vez, com outros números.' + volta), h('div', { class: 'acoes' }, botao('Agora é a minha vez', () => { P.marcarParte(m.id, marcaDe(x)); seguir(); })));
    globalThis.scrollTo(0, 0); t.focus({ preventScroll: true });
  }
  function rever(m, tipo) { const x = exemploDe(m, tipo); return x ? h('details', { class: 'exemplo' }, h('summary', null, 'Rever o exemplo resolvido'), exemplo(x)) : null; }

  function sequencia(m, parte) {
    const nome = parte === 'calculo' ? 'Ponte para Cálculo 1' : PARTES[parte].nome;
    const fila = montar(m, parte), feitos = [], contador = h('span', { class: 'contador' }), corpo = h('main', { class: 'miolo estreito' });
    let i = 0, revisoes = 0;
    function mostrar() {
      if (i >= fila.length) return final();
      const { tipo, nivel } = fila[i], novo = falta(m, tipo);
      contador.textContent = `${i + 1} de ${fila.length}`;
      if (novo) return mostrarExemplo(m, novo, corpo, mostrar);
      const e = novoExercicio(m, tipo, nivel);
      NEXO.app.atual = e;
      const no = exercicio(e, ({ limpo, certa }) => {
        P.registrar(m.id, tipo, { limpo, calma: parte === 'calma', conceito: e.conceito }); feitos.push({ tipo, limpo });
        // O que travou volta no fim, com outros números.
        if (!certa && parte !== 'desafio' && revisoes < 3) { revisoes++; fila.push({ tipo, nivel, volta: true }); }
        i++; mostrar();
      });
      corpo.replaceChildren(...[i === 0 && parte === 'empresa' ? h('p', { class: 'contexto' }, rico(m.empresa.texto)) : null, fila[i].volta ? h('p', { class: 'contexto' }, 'Este tipo travou antes. Aqui está de novo, com outros números.') : null, no, rever(m, tipo)].filter(Boolean));
      globalThis.scrollTo(0, 0); no.focar();
    }
    function final() {
      if (parte !== 'calculo') P.marcarParte(m.id, parte);
      contador.textContent = '';
      const limpos = feitos.filter((f) => f.limpo).length, travou = [...new Set(feitos.filter((f) => !f.limpo).map((f) => f.tipo))].map((id) => m.tipos.find((t) => t.id === id).nome);
      const prox = { calma: 'treino', empresa: 'desafio', desafio: 'treino' }[parte];
      const t = h1('Fim da etapa');
      corpo.replaceChildren(t, h('p', { class: 'placar-final' }, h('strong', null, `${limpos} de ${feitos.length}`), ' de primeira e sem dica'),
        travou.length ? h('section', null, h('h2', null, 'Vale revisar'), h('ul', { class: 'lista' }, travou.map((x) => h('li', null, x)))) : h('p', null, 'Nenhum tipo travou nesta etapa.'),
        h('div', { class: 'acoes' }, h('a', { class: 'btn', href: prox ? `#/${m.id}/${prox}` : `#/${m.id}` }, prox ? `Ir para ${PARTES[prox].nome}` : 'Voltar ao módulo'), botao('Repetir com outros números', () => NEXO.app.abrir(), { sec: true })));
      globalThis.scrollTo(0, 0); t.focus();
    }
    NEXO.app.depois(mostrar);
    return h('div', { class: 'pagina' }, topo(m, nome, contador), corpo);
  }

  // As contas mais demoradas, com um caminho mais curto e o motivo.
  function caminhos(lista, titulo) {
    return h('section', { class: 'caminhos' }, h('h2', null, titulo), h('ul', null, lista.map(({ e, tempo, dada, pulada }) => h('li', null,
      h('p', { class: 'cabeca' }, formula(e.expr), e.incognita ? ', ' : ' = ', resultado(e), tempo ? h('small', null, segundos(tempo)) : null, dada ? h('small', null, `Você respondeu ${dada}`) : pulada ? h('small', null, 'Você pulou') : null),
      h('p', null, 'Caminho: ', formula(e.passos[0].expr), '. ', rico(e.passos[0].porque))))));
  }

  function treino(m) {
    const relogio = P.prontoParaRelogio(m.id), TOTAL = 180, CONTAS = 15, corpo = h('main', { class: 'miolo estreito' }), marcador = h('span', { class: 'contador' });
    const s = NEXO.num.sorteio(semente()), tipos = m.tipos.filter((t) => t.rapido), feitas = [];
    let usado = 0, inicio = 0, correndo = false, atual = null, relogioId = 0;
    const agora = () => usado + (correndo ? (performance.now() - inicio) / 1000 : 0);
    const mostrarTempo = () => { const f = Math.max(0, Math.ceil(TOTAL - agora())); marcador.textContent = relogio ? `${Math.floor(f / 60)}:${String(f % 60).padStart(2, '0')}` : `${Math.min(CONTAS, feitas.length + 1)} de ${CONTAS}`; };
    const parar = () => { if (correndo) { usado = agora(); correndo = false; mostrarTempo(); } };

    function comecar() {
      relogioId = setInterval(() => { mostrarTempo(); if (relogio && agora() >= TOTAL) final(); }, 250);
      NEXO.app.aoSair(() => clearInterval(relogioId)); proxima();
    }
    function proxima(recado) {
      if ((relogio && agora() >= TOTAL) || (!relogio && feitas.length >= CONTAS)) return final();
      const t = s.um(tipos), novo = falta(m, t.id);
      if (novo) return mostrarExemplo(m, novo, corpo, () => fazer(t), relogio ? ' O relógio está parado.' : ''); // o relógio está parado aqui
      fazer(t, recado);
    }
    function fazer(t, recado) {
      const e = M.gerar(m.id, t.id, nivelDe(m.id, t.id, t.rapidoAte || 3), semente());
      NEXO.app.atual = e; atual = e; const antes = agora();
      const aviso = h('div', { id: 'aviso', 'aria-live': 'polite' }, recado || null), ent = campoResposta((v) => {
        const c = M.corrigir(e, v);
        if (!c.valida) { aviso.replaceChildren(h('p', { class: 'invalido' }, 'Digite um número.')); return; }
        parar(); const tempo = usado - antes;
        feitas.push({ e, tempo, segundos: e.segundos, certa: c.certa, dada: v.trim().replace(/-/g, '−') });
        P.registrar(m.id, t.id, { limpo: c.certa });
        if (c.certa) return proxima(h('p', { class: 'curto certo' }, icone('certo'), 'Certa'));
        const seguir = botao('Continuar', () => proxima());
        ent.campo.disabled = true; ent.teclado.remove();
        aviso.replaceChildren(h('section', { class: 'retorno errado' }, h('h2', null, icone('erro'), c.titulo || 'Não foi dessa vez'), h('p', null, rico(c.porque || e.passos[0].porque)), h('p', null, 'Resultado: ', resultado(e)), relogio ? h('p', { class: 'ajuda' }, 'O relógio está parado.') : null), seguir);
        seguir.focus();
      });
      ent.forma.append(h('button', { type: 'submit', class: 'btn' }, 'Responder'));
      corpo.replaceChildren(h('div', { class: 'exercicio rapido' }, h('h1', { tabindex: -1, class: 'enunciado' }, rico(e.enunciado)), conta(e), ent.forma, ent.teclado, aviso, h('div', { class: 'acoes' }, botao('Encerrar treino', final, { sec: true }))));
      inicio = performance.now(); correndo = true; mostrarTempo(); ent.campo.focus({ preventScroll: true });
    }
    function final() {
      parar(); clearInterval(relogioId); marcador.textContent = ''; NEXO.app.atual = null;
      const certas = feitas.filter((f) => f.certa), t = h1('Fim do treino'), nos = [t];
      if (!feitas.length) nos.push(h('p', null, 'Você encerrou antes de responder. Nada foi registrado.'));
      else {
        P.marcarParte(m.id, 'treino'); P.registrarRitmo(feitas);
        nos.push(h('p', { class: 'placar-final' }, h('strong', null, `${certas.length} de ${feitas.length}`), ' certas'));
        if (relogio && certas.length >= 5) {
          const ts = certas.map((f) => f.tempo).sort((a, b) => a - b), med = ts[Math.floor(ts.length / 2)], antes = P.registrarTreino(m.id, med);
          nos.push(h('p', null, `Seu tempo típico por conta: ${segundos(med)}.` + (antes ? ` No treino anterior: ${segundos(antes)}.` : '')));
        }
        const erradas = feitas.filter((f) => !f.certa).slice(0, 3);
        if (erradas.length) nos.push(caminhos(erradas.map(({ e, dada }) => ({ e, dada })), 'Contas para rever'));
        if (relogio && certas.length) nos.push(caminhos(certas.slice().sort((a, b) => b.tempo / b.segundos - a.tempo / a.segundos).slice(0, 3).map(({ e, tempo }) => ({ e, tempo })), 'Onde você mais demorou'));
      }
      nos.push(h('div', { class: 'acoes' }, h('a', { class: 'btn', href: `#/duelo/${m.id}` }, 'Desafiar a máquina'), botao('Treinar de novo', () => NEXO.app.abrir(), { sec: true }), h('a', { class: 'btn sec', href: `#/${m.id}` }, 'Voltar ao módulo')));
      corpo.replaceChildren(...nos); globalThis.scrollTo(0, 0); t.focus();
    }
    corpo.append(h1('Treino rápido'), h('p', null, relogio ? 'Responda o que conseguir em 3 minutos. O relógio para enquanto você lê uma explicação.' : `São ${CONTAS} contas, sem relógio. O tempo só entra depois de 5 acertos de primeira e sem dica em "Com calma", em pelo menos 3 tipos de exercício.`), h('div', { class: 'acoes' }, botao('Começar', comecar), relogio ? null : h('a', { class: 'btn sec', href: `#/${m.id}/calma` }, 'Fazer "Com calma" antes')));
    return h('div', { class: 'pagina' }, topo(m, PARTES.treino.nome, marcador), corpo);
  }
  NEXO.ui.modulo = { pagina, entender, sequencia, treino, caminhos, PARTES };
})(globalThis.NEXO);
