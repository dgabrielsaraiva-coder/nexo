// Tela inicial, ajustes e navegação por endereço (#/...).
(function (NEXO) {
  'use strict';
  const { h, logo, selo, NOMES_ESTADO, voltar, botao, campus, modulo, duelo } = NEXO.ui, P = NEXO.progresso;
  const BASE = [[1, 'Cálculo mental e sinais', 'Cantina'], [2, 'Frações e decimais', 'Restaurante'], [3, 'Potências e raízes', 'Laboratórios'], [4, 'Álgebra', 'Biblioteca'], [5, 'Porcentagem', 'Empresa Júnior'], [6, 'Equações', 'Bloco B'], [7, 'Funções', 'Quadra'], [8, 'Afim e quadrática', 'Campo de futebol'], [9, 'Exponencial e log', 'Academia'], [10, 'Trigonometria', 'Piscina'], [11, 'Taxa de variação', 'Parque Acadêmico']];
  const idDe = (n) => 'm' + String(n).padStart(2, '0');
  const pronto = (n) => NEXO.motor.modulos.has(idDe(n));
  let sair = [], raiz = null, primeira = true;

  const modos = (i) => h('nav', { class: 'modos', 'aria-label': 'Modos' }, [['Individual', '#/'], ['Multiplayer', '#/multiplayer']].map(([t, u], j) => h('a', { href: u, 'aria-current': i === j ? 'page' : null }, t)));

  function inicio() {
    const estados = {}; for (const [n] of BASE) if (pronto(n)) estados[n] = P.estado(idDe(n));
    const dom = Object.values(estados).filter((e) => e === 'dominado').length;
    const atual = (BASE.find(([n]) => pronto(n) && estados[n] !== 'dominado') || BASE[0])[0], nome = BASE[atual - 1][1];
    const linha = ([n, t, lugar]) => h('li', null, pronto(n)
      ? h('a', { href: '#/' + idDe(n), class: n === atual ? 'atual' : null, 'aria-label': `Módulo ${n}: ${t}, ${NOMES_ESTADO[estados[n]]}${n === atual ? ', módulo sugerido agora' : ''}` }, selo(estados[n]), h('b', null, n), h('span', null, t), h('small', null, lugar))
      : h('div', { class: 'fechado' }, h('b', null, n), h('span', null, t), h('small', null, 'Em preparação')));
    return h('div', { class: 'inicio' },
      h('header', { class: 'marca' }, h('h1', { tabindex: -1 }, logo()), h('p', null, NEXO.config.subtitulo), modos(0)),
      h('div', { class: 'mapa' }, h('div', { class: 'indicador' }, h('strong', null, 'Pronto para Cálculo 1'), h('p', null, h('span', null, `${dom} de ${BASE.length}`), ' pré-requisitos')),
        h('nav', { class: 'principal', 'aria-label': 'Principal' }, h('a', { href: '#/duelo' }, 'Desafiar a máquina'), h('a', { href: '#/ajustes' }, 'Ajustes')), campus(estados, atual, (n) => { location.hash = '#/' + idDe(n); }),
        h('p', { class: 'legenda' }, 'Cada lugar do campus sai do traço e ganha cor e gente quando você domina o módulo.')),
      h('main', { class: 'lista-modulos' }, h('ul', { 'aria-label': 'Módulos da base' }, BASE.map(linha), h('li', null, h('div', { class: 'fechado' }, h('b', { class: 'integral', 'aria-hidden': 'true' }, '∫'), h('span', null, 'Cálculo 1'), h('small', null, 'Em preparação')))),
        h('div', { class: 'seguir' }, h('a', { class: 'btn sec', href: '#/duelo' }, 'Desafio'), h('a', { class: 'btn', href: '#/' + idDe(atual) }, `${estados[atual] === 'novo' ? 'Começar' : 'Continuar'} em ${nome}`))));
  }
  function multiplayer() {
    return h('div', { class: 'pagina' }, h('header', { class: 'topo' }, voltar('#/', 'Campus'), modos(1), h('span')), h('main', { class: 'miolo estreito' }, h('h1', { tabindex: -1 }, 'Multiplayer em preparação'),
      h('p', null, 'Salas com código, duelos entre estudantes, desafios cooperativos e torneios chegam depois do modo individual.'), h('p', null, 'Enquanto isso, dá para disputar com a máquina.'), h('div', { class: 'acoes' }, h('a', { class: 'btn', href: '#/duelo' }, 'Desafiar a máquina'))));
  }
  function aplicarTema() { const t = P.tema(); if (t === 'sistema') delete document.documentElement.dataset.tema; else document.documentElement.dataset.tema = t; }
  function ajustes() {
    const recado = h('p', { role: 'status' }), zona = h('div', { class: 'acoes' });
    const pedir = () => zona.replaceChildren(h('p', null, 'Isso apaga tudo o que você fez neste navegador e não pode ser desfeito.'), botao('Apagar mesmo assim', () => { P.apagar(); recado.textContent = 'Progresso apagado.'; normal(); }), botao('Cancelar', normal, { sec: true }));
    function normal() { zona.replaceChildren(botao('Apagar meu progresso', pedir, { sec: true })); }
    normal();
    return h('div', { class: 'pagina' }, h('header', { class: 'topo' }, voltar('#/', 'Campus'), h('span', null, 'Ajustes'), h('span')), h('main', { class: 'miolo estreito' }, h('h1', { tabindex: -1 }, 'Ajustes'),
      h('fieldset', null, h('legend', null, 'Tema'), [['sistema', 'Igual ao do aparelho'], ['claro', 'Claro'], ['escuro', 'Escuro']].map(([v, t]) => h('label', { class: 'radio' }, h('input', { type: 'radio', name: 'tema', value: v, checked: P.tema() === v, onchange: () => { P.tema(v); aplicarTema(); } }), t))),
      h('h2', null, 'Seu progresso'), h('p', null, P.persiste ? 'Fica guardado só neste navegador. Nada é enviado.' : 'Este navegador não permite guardar dados. O progresso vale até você fechar a página.'), zona, recado));
  }

  function rota() {
    const [a, b] = location.hash.replace(/^#\/?/, '').split('/'), m = NEXO.motor.modulos.get(a);
    if (a === 'duelo') return duelo.escolha(b);
    if (a === 'multiplayer') return multiplayer();
    if (a === 'ajustes') return ajustes();
    if (m && !b) return modulo.pagina(m);
    if (m && b === 'entender') return modulo.entender(m);
    if (m && b === 'treino') return modulo.treino(m);
    if (m && ['calma', 'desafio', 'empresa', 'calculo'].includes(b)) return modulo.sequencia(m, b);
    return inicio();
  }
  function limpar() { sair.splice(0).forEach((f) => f()); NEXO.app.atual = null; }
  function trocar(no) { limpar(); raiz.replaceChildren(no); globalThis.scrollTo(0, 0); titulo(); }
  function titulo() { const t = raiz.querySelector('h1'), n = NEXO.config.nome; document.title = t && t.textContent && location.hash.length > 2 ? `${t.textContent} | ${n}` : `${n} ${NEXO.config.subtitulo}`; }
  function abrir() {
    limpar(); depois = []; const no = rota(); raiz.replaceChildren(no); globalThis.scrollTo(0, 0);
    const t = raiz.querySelector('h1'); if (t && !primeira) t.focus({ preventScroll: true });
    primeira = false; depois.splice(0).forEach((f) => f()); titulo();
  }
  let depois = [];
  NEXO.app = { abrir, trocar, aoSair: (f) => sair.push(f), depois: (f) => depois.push(f), atual: null };
  document.addEventListener('DOMContentLoaded', () => { raiz = document.getElementById('app'); P.abrir(); aplicarTema(); globalThis.addEventListener('hashchange', abrir); abrir(); });
})(globalThis.NEXO);
