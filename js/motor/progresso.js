// Progresso guardado no navegador. Se o armazenamento falhar, continua valendo só enquanto a página está aberta.
(function (NEXO) {
  'use strict';
  const chave = NEXO.config.chaveProgresso;
  const vazio = () => ({ versao: 1, modulos: {}, ritmo: [], treinos: {}, duelos: [], tema: 'sistema' });
  // Critério de "dominado": acertos de primeira, sem dica, em vários tipos e em mais de um dia.
  const TIPOS_PARA_DOMINAR = 0.6, DIAS_PARA_DOMINAR = 2;
  // Antes disso, o treino do módulo acontece sem relógio.
  const ACERTOS_PARA_RELOGIO = 5;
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
    if (!m[id]) m[id] = { tipos: {}, partes: {}, dias: [] };
    return m[id];
  }

  // limpo: acertou de primeira e sem dica. calma: veio da parte sem pressa.
  function registrar(id, tipo, { limpo, calma = false }, dia = hoje()) {
    const m = modulo(id), t = m.tipos[tipo] || (m.tipos[tipo] = { feitos: 0, limpos: 0, calma: 0 });
    t.feitos++;
    if (limpo) { t.limpos++; if (calma) t.calma++; if (!m.dias.includes(dia)) m.dias.push(dia); }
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
  function estado(id) {
    const m = abrir().modulos[id], def = NEXO.motor.modulos.get(id);
    if (!m || !def || (!Object.keys(m.partes).length && !Object.keys(m.tipos).length)) return 'novo';
    const limpos = Object.values(m.tipos).filter((t) => t.limpos > 0).length;
    return limpos >= Math.ceil(def.tipos.length * TIPOS_PARA_DOMINAR) && m.dias.length >= DIAS_PARA_DOMINAR ? 'dominado' : 'estudo';
  }
  const resumo = (id) => {
    const m = abrir().modulos[id], def = NEXO.motor.modulos.get(id);
    return { limpos: m ? Object.values(m.tipos).filter((t) => t.limpos > 0).length : 0, precisa: Math.ceil(def.tipos.length * TIPOS_PARA_DOMINAR), dias: m ? m.dias.length : 0, precisaDias: DIAS_PARA_DOMINAR };
  };
  const prontoParaRelogio = (id) => {
    const m = abrir().modulos[id];
    return !!m && Object.values(m.tipos).reduce((s, t) => s + t.calma, 0) >= ACERTOS_PARA_RELOGIO;
  };
  function guardarDuelo(r) { const d = abrir(); d.duelos = d.duelos.concat(r).slice(-50); salvar(); }
  function tema(novo) { const d = abrir(); if (novo) { d.tema = novo; salvar(); } return d.tema; }
  function apagar() { const t = abrir().tema; dados = vazio(); dados.tema = t; salvar(); }

  NEXO.progresso = { abrir, registrar, marcarParte, registrarRitmo, registrarTreino, estado, resumo, prontoParaRelogio, guardarDuelo, tema, apagar, hoje,
    get persiste() { return persiste; }, reabrir() { dados = null; return abrir(); } };
})(globalThis.NEXO);
