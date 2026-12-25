// Progresso guardado no navegador. Se o armazenamento falhar, continua valendo só enquanto a página está aberta.
(function (NEXO) {
  'use strict';
  const chave = NEXO.config.chaveProgresso;
  const vazio = () => ({ versao: 1, modulos: {}, ritmo: [], treinos: {}, duelos: [], tema: 'sistema' });
  // Dominado: acertos de primeira e sem dica em 60% dos tipos (6 de 9), com pelo menos 3 tipos em cada um de 2 dias.
  const PARTE_DOS_TIPOS = 0.6, DIAS_PARA_DOMINAR = 2, TIPOS_POR_DIA = 3;
  // Perguntas de "Por que funciona?" só contam depois de acertos em ideias diferentes.
  const CONCEITOS_DIFERENTES = 2;
  // Antes disso, o treino do módulo acontece sem relógio. Só vale o que foi feito em Com calma.
  const ACERTOS_PARA_RELOGIO = 5, TIPOS_PARA_RELOGIO = 3;
  let dados = null, persiste = true;

  function abrir() {
    if (dados) return dados;
    dados = vazio();
    try {
      const lido = JSON.parse(globalThis.localStorage.getItem(chave) || 'null');
      if (lido && lido.versao === 1 && typeof lido.modulos === 'object' && lido.modulos) {
        for (const k of Object.keys(dados)) if (typeof lido[k] === typeof dados[k] && Array.isArray(lido[k]) === Array.isArray(dados[k]) && lido[k] !== null) dados[k] = lido[k];
      }
    } catch (_) { /* dado ilegível ou armazenamento bloqueado: começa do zero */ }
    return dados;
  }
  function salvar() {
    try { globalThis.localStorage.setItem(chave, JSON.stringify(dados)); persiste = true; } catch (_) { persiste = false; }
    return persiste;
  }
  const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function modulo(id) {
    const m = abrir().modulos;
    if (!objeto(m[id])) m[id] = {};
    for (const k of ['tipos', 'partes']) if (!objeto(m[id][k])) m[id][k] = {};
    return m[id];
  }
  const objeto = (v) => !!v && typeof v === 'object' && !Array.isArray(v), numero = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
  const diaValido = (d) => { const p = typeof d === 'string' && /^(\d{4})-(\d\d)-(\d\d)$/.exec(d); return !!p && hoje(new Date(+p[1], p[2] - 1, +p[3])) === d; };
  const listaDeDias = (t) => (objeto(t) && Array.isArray(t.dias) ? [...new Set(t.dias.filter(diaValido))] : []);

  // limpo: acertou de primeira e sem dica. calma: veio de Com calma. conceito: ideia avaliada na pergunta.
  function registrar(id, tipo, { limpo, calma = false, conceito = null }, dia = hoje()) {
    const m = modulo(id), t = objeto(m.tipos[tipo]) ? m.tipos[tipo] : (m.tipos[tipo] = {});
    t.feitos = numero(t.feitos) + 1; t.limpos = numero(t.limpos);
    if (limpo) {
      t.limpos++; if (calma) t.emCalma = numero(t.emCalma) + 1;
      t.dias = [...new Set([...listaDeDias(t), dia])];
      if (conceito) t.conceitos = [...new Set([...(Array.isArray(t.conceitos) ? t.conceitos : []), conceito])];
    }
    salvar();
  }
  function marcarParte(id, parte) { modulo(id).partes[parte] = true; salvar(); }
  function registrarRitmo(lista) {
    const d = abrir();
    d.ritmo = d.ritmo.concat(lista.map(({ tempo, segundos, certa }) => ({ tempo, segundos, certa }))).slice(-200);
    salvar();
  }
  // Devolve a mediana anterior, para a pessoa se comparar só com o próprio ritmo.
  function registrarTreino(id, mediana) {
    const t = abrir().treinos, antes = t[id] && t[id].length ? t[id][t[id].length - 1] : null;
    t[id] = (t[id] || []).concat(mediana).slice(-30); salvar();
    return antes;
  }
  // O que já foi demonstrado, por tipo e por dia. Registros antigos, sem a data de cada tipo, não contam.
  function evidencias(id) {
    const def = NEXO.motor.modulos.get(id), m = abrir().modulos[id], tipos = objeto(m) && objeto(m.tipos) ? m.tipos : {}, porDia = {}, limpos = [];
    for (const t of def ? def.tipos : []) {
      const dias = listaDeDias(tipos[t.id]);
      if (!dias.length || (t.conceitual && acertados(id, t.id).length < CONCEITOS_DIFERENTES)) continue;
      limpos.push(t.id); for (const d of dias) (porDia[d] ||= []).push(t.id);
    }
    return { limpos, porDia };
  }
  // Ideias já acertadas em perguntas conceituais.
  function acertados(id, tipo) { const t = abrir().modulos[id]?.tipos?.[tipo]; return objeto(t) && Array.isArray(t.conceitos) ? [...new Set(t.conceitos.filter((c) => typeof c === 'string'))] : []; }
  function resumo(id) {
    const def = NEXO.motor.modulos.get(id), { limpos, porDia } = evidencias(id);
    return { limpos: limpos.length, precisa: Math.ceil(def.tipos.length * PARTE_DOS_TIPOS), dias: Object.values(porDia).filter((l) => l.length >= TIPOS_POR_DIA).length, precisaDias: DIAS_PARA_DOMINAR, tiposPorDia: TIPOS_POR_DIA };
  }
  function estado(id) {
    const m = abrir().modulos[id];
    if (!objeto(m) || !NEXO.motor.modulos.has(id) || (!Object.keys(m.partes || {}).length && !Object.keys(m.tipos || {}).length)) return 'novo';
    const r = resumo(id); return r.limpos >= r.precisa && r.dias >= r.precisaDias ? 'dominado' : 'estudo';
  }
  function prontoParaRelogio(id) {
    // Só contam os tipos que o módulo declara. Registro desconhecido ou estragado não libera o relógio.
    const def = NEXO.motor.modulos.get(id), m = abrir().modulos[id], tipos = objeto(m) && objeto(m.tipos) ? m.tipos : {};
    const n = (def ? def.tipos : []).map((t) => (Object.hasOwn(tipos, t.id) && objeto(tipos[t.id]) && Number.isInteger(tipos[t.id].emCalma) ? numero(tipos[t.id].emCalma) : 0)).filter(Boolean);
    return n.length >= TIPOS_PARA_RELOGIO && n.reduce((a, b) => a + b, 0) >= ACERTOS_PARA_RELOGIO;
  }
  function guardarDuelo(r) { const d = abrir(); d.duelos = d.duelos.concat(r).slice(-50); salvar(); }
  function tema(novo) { const d = abrir(); if (novo) { d.tema = novo; salvar(); } return d.tema; }
  function apagar() { const t = abrir().tema; dados = vazio(); dados.tema = t; salvar(); }

  NEXO.progresso = { abrir, registrar, marcarParte, registrarRitmo, registrarTreino, estado, resumo, evidencias, acertados, prontoParaRelogio, guardarDuelo, tema, apagar, hoje,
    get persiste() { return persiste; }, reabrir() { dados = null; return abrir(); } };
})(globalThis.NEXO);
