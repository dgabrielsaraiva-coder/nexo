// Lê a marcação das fórmulas e devolve uma árvore, que a tela desenha e lê em voz alta.
// Aceita + - * : / ^ ( ) = < > <= >= -> raiz(…) raiz3(…) abs(…), letras, f(x) e decimais com ponto (0.5).
// A barra liga só os dois vizinhos: a*b/c é a vezes a fração b/c.
(function (NEXO) {
  'use strict';
  const RELACAO = ['=', '<', '>', '<=', '>=', '->'];
  function ler(texto) {
    const ps = texto.match(/raiz3?(?=\()|abs(?=\()|<=|>=|->|\d+(?:\.\d+)?|\S/g) || []; let i = 0;
    const erro = () => { throw new Error(`fórmula inválida perto de "${ps.slice(i, i + 3).join('')}": ${texto}`); };
    const espera = (x) => { if (ps[i++] !== x) { i--; erro(); } };
    const cadeia = (parte, ops) => { const nos = [parte()], sinais = []; while (ops.includes(ps[i])) { sinais.push(ps[i++]); nos.push(parte()); } return sinais.length ? { t: 'cadeia', nos, sinais } : nos[0]; };
    const relacao = () => cadeia(soma, RELACAO), soma = () => cadeia(termo, ['+', '-']), termo = () => cadeia(fator, ['*', ':']);
    const fator = () => { if (ps[i] === '-') { i++; return { t: 'menos', a: fator() }; } return quociente(); };
    const quociente = () => { let a = potencia(); while (ps[i] === '/') { i++; a = { t: 'fracao', a, b: potencia() }; } return a; };
    const potencia = () => { const a = atomo(); if (ps[i] !== '^') return a; i++; return { t: 'potencia', a, b: atomo() }; };
    const dentro = () => { espera('('); const a = soma(); espera(')'); return a; };
    function atomo() {
      const p = ps[i];
      if (p === '(') return { t: 'grupo', a: dentro() };
      if (p === 'raiz' || p === 'raiz3' || p === 'abs') { i++; return { t: p, a: dentro() }; }
      if (/^\d/.test(p || '')) { i++; return { t: 'numero', v: p }; }
      if (/^[a-zA-Z]$/.test(p || '')) { i++; return ps[i] === '(' ? { t: 'funcao', v: p, a: dentro() } : { t: 'letra', v: p }; }
      return erro();
    }
    const a = relacao(); if (i < ps.length) erro(); return a;
  }

  const FALA = { '+': 'mais', '-': 'menos', '*': 'vezes', ':': 'dividido por', '=': 'é igual a', '<': 'é menor que', '>': 'é maior que', '<=': 'é menor ou igual a', '>=': 'é maior ou igual a', '->': 'tende a' };
  function falar(n) {
    const f = falar, simples = (x) => ['numero', 'letra'].includes(x.t) || (x.t === 'grupo' && simples(x.a));
    switch (n.t) {
      case 'numero': return n.v.replace('.', ' vírgula ');
      case 'letra': return n.v;
      case 'funcao': return `${n.v} de ${f(n.a)}`;
      case 'grupo': return `abre parênteses ${f(n.a)} fecha parênteses`;
      case 'menos': return `menos ${f(n.a)}`;
      case 'potencia': return f(n.a) + (n.b.v === '2' ? ' ao quadrado' : n.b.v === '3' ? ' ao cubo' : ` elevado a ${f(semGrupo(n.b))}`);
      case 'fracao': return simples(n.a) && simples(n.b) ? `${f(semGrupo(n.a))} sobre ${f(semGrupo(n.b))}` : `fração: ${f(semGrupo(n.a))}, sobre ${f(semGrupo(n.b))}, fim da fração`;
      case 'raiz': return `raiz quadrada de ${f(n.a)}`;
      case 'raiz3': return `raiz cúbica de ${f(n.a)}`;
      case 'abs': return `módulo de ${f(n.a)}`;
      default: return n.nos.map((x, i) => (i ? (n.sinais[i - 1] === '*' && x.t === 'letra' ? ' ' : ` ${FALA[n.sinais[i - 1]]} `) : '') + f(x)).join('');
    }
  }
  const semGrupo = (n) => (n.t === 'grupo' ? n.a : n);
  NEXO.expr = { ler, falar: (t) => falar(typeof t === 'string' ? ler(t) : t), semGrupo };
})(globalThis.NEXO);
