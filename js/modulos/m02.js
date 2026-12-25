// Módulo 2: frações e decimais. O que muda em cada nível está em docs/niveis-modulo-2.md.
(function (NEXO) {
  'use strict';
  const { mdc, fr, igual, paraExpr, reais } = NEXO.num, { faixa, f, t, sortear, opcoes, opcoesDeValor, conceitual, acharErro } = NEXO.comum;
  const mmc = (a, b) => a * b / mdc(a, b), dec = (v, casas) => paraExpr(fr(v, 10 ** casas), true);
  // Fração própria e irredutível, com denominador até M.
  const propria = (s, M) => sortear(() => [s.inteiro(1, M - 1), s.inteiro(2, M)], ([a, b]) => a < b && mdc(a, b) === 1);

  const somar = {
    id: 'somar', nome: 'Somar e subtrair frações', formato: 'numero', rapido: true, rapidoAte: 2, segundos: 14,
    gerar(s, nivel) {
      const total = (q, g) => q.reduce((v, x) => v + x.k * g(x), 0), comum = (q) => q.map((x) => x.b).reduce(mmc);
      // Nível 1: um denominador é múltiplo do outro. Nível 2: nenhum é, e o resultado pode ser negativo ou passar de 1. Nível 3: três frações.
      const ts = sortear(() => Array.from({ length: nivel === 3 ? 3 : 2 }, (_, i) => { const [a, b] = nivel === 3 ? sortear(() => [s.inteiro(1, 7), s.um([2, 3, 4, 6, 8, 12])], ([a, b]) => a < b && mdc(a, b) === 1) : propria(s, faixa(nivel, 8, 8)); return { k: i && s.real() < 0.5 ? -1 : 1, a, b }; }), (q) => {
        const m = comum(q), [x, y] = q, r = total(q, (z) => z.a * m / z.b);
        const soma = total(q, (z) => z.a); if (!soma || soma === r || total(q, (z) => z.b) === m || new Set(q.map((z) => z.b)).size !== q.length || m > faixa(nivel, 8, 24, 24)) return false;
        const multiplo = x.b % y.b === 0 || y.b % x.b === 0;
        return nivel === 1 ? multiplo && r > 0 : nivel === 2 ? !multiplo && r !== 0 : q.some((z) => z.k < 0);
      });
      const m = comum(ts), n = ts.map((x) => x.a * m / x.b), r = total(ts, (x) => x.a * m / x.b), db = total(ts, (x) => x.b), so = ts.every((x) => x.k > 0), escrita = (g) => ts.map((x, i) => (i ? (x.k > 0 ? '+' : '-') : '') + g(x, i)).join(''), [p] = ts;
      return {
        enunciado: 'Quanto dá? Responda em fração.', expr: escrita((x) => `${x.a}/${x.b}`), resposta: fr(r, m),
        erros: [
          ...(db !== 0 ? [{ valor: fr(total(ts, (x) => x.a), db), titulo: so ? 'Os denominadores foram somados' : 'Os denominadores entraram na conta', porque: `O denominador diz o tamanho do pedaço. Pedaços de \`1/${ts[0].b}\` e de \`1/${ts[1].b}\` têm tamanhos diferentes. Primeiro escreva todos com pedaços iguais.` }] : []),
          { valor: fr(total(ts, (x) => x.a), m), titulo: 'Só o denominador mudou', porque: `Ao trocar os pedaços por outros menores, a quantidade deles aumenta. \`${ts[m === p.b ? 1 : 0].a}/${ts[m === p.b ? 1 : 0].b}\` vira \`${n[m === p.b ? 1 : 0]}/${m}\`, e não \`${ts[m === p.b ? 1 : 0].a}/${m}\`.` },
          ...(nivel === 3 && ts[1].k < 0 ? [{ valor: fr(n[0] - n[1] - ts[2].k * n[2], m), titulo: 'O menos valeu para as duas últimas', porque: 'Sem parênteses, cada sinal vale só para a fração que vem logo depois dele.' }] : []),
        ],
        dicas: ['Só dá para juntar pedaços do mesmo tamanho.', `Procure um número que seja múltiplo de ${ts.map((x) => x.b).join(', ').replace(/, (\d+)$/, ' e de $1')}.`, `Use ${m} como denominador: ${ts.map((x, i) => (x.b === m ? null : `\`${x.a}/${x.b}=${n[i]}/${m}\``)).filter(Boolean).join(' e ')}.`],
        passos: [{ expr: escrita((x, i) => `${n[i]}/${m}`), porque: `Todos passam a ser contados em pedaços de \`1/${m}\`.` }, { expr: f(r, m), porque: 'Com pedaços iguais, basta juntar as quantidades e simplificar, se der.' }],
      };
    },
  };

  const multiplicar = {
    id: 'multiplicar', nome: 'Multiplicar e dividir frações', formato: 'numero', rapido: true, rapidoAte: 2, segundos: 12,
    gerar(s, nivel) {
      if (nivel === 1 && s.real() < 0.4) { // inteiro vezes fração
        const [a, b] = propria(s, 7), n = s.inteiro(2, 6);
        return { enunciado: 'Quanto dá? Responda em fração.', expr: `${n}*${a}/${b}`, resposta: fr(n * a, b),
          erros: [{ valor: fr(a, b), titulo: 'O inteiro multiplicou em cima e embaixo', porque: `Assim a fração continua valendo \`${a}/${b}\`. São ${n} grupos com ${a} ${a === 1 ? 'pedaço' : 'pedaços'} de \`1/${b}\`: a quantidade muda, o tamanho do pedaço não.` }, { valor: fr(a, n * b), titulo: 'O inteiro foi para o denominador', porque: `Isso dividiria por ${n}. Aqui a quantidade aumenta ${n} vezes.` }],
          dicas: [`São ${n} grupos de \`${a}/${b}\`.`, `Quantos pedaços de \`1/${b}\` há ao todo?`, `Multiplique ${n} por ${a} e mantenha o ${b}.`], passos: [{ expr: `(${n}*${a})/${b}`, porque: `${n} grupos de ${a} pedaços do mesmo tamanho.` }, { expr: f(n * a, b), porque: 'Calcule e simplifique, se der.' }] };
      }
      // Nível 2: frações maiores que 1 e negativas. Nível 3: duas operações, da esquerda para a direita.
      const qualquer = () => sortear(() => [s.inteiro(1, 9), s.inteiro(2, 9)], ([a, b]) => mdc(a, b) === 1);
      const [a0, b] = nivel === 1 ? propria(s, 5) : qualquer(), [c, d] = nivel === 1 ? propria(s, 5) : sortear(qualquer, ([c, d]) => nivel === 3 || mdc(a0 * c, b * d) > 1 || mdc(a0 * d, b * c) > 1), a = nivel > 1 && s.real() < 0.3 ? -a0 : a0, div = nivel === 3 ? true : s.real() < 0.5;
      if (nivel === 3) {
        const [g, k] = sortear(() => propria(s, 6), ([g, k]) => g * g !== k * k), antes = s.real() < 0.5, r = antes ? fr(a * c * k, b * d * g) : fr(a * d * g, b * c * k); // a/b*c/d:g/k ou a/b:c/d*g/k
        const x = antes ? [c, d] : [d, c], y = antes ? [k, g] : [g, k];
        return { enunciado: 'Quanto dá? Responda em fração.', expr: antes ? `${a}/${b}*${c}/${d}:${g}/${k}` : `${a}/${b}:${c}/${d}*${g}/${k}`, resposta: r,
          erros: [{ valor: fr(a * c * g, b * d * k), titulo: 'A divisão virou multiplicação direta', porque: `Só o divisor é invertido, e aqui ele é \`${antes ? `${g}/${k}` : `${c}/${d}`}\`.` }, { valor: antes ? fr(a * d * k, b * c * g) : fr(a * d * k, b * c * g), titulo: antes ? 'As duas últimas frações foram invertidas' : 'A última fração também foi invertida', porque: `O sinal de divisão vale para a fração que vem logo depois dele. A outra está multiplicando e continua como está.` }],
          dicas: ['Faça uma operação de cada vez, da esquerda para a direita.', 'Que fração vem logo depois do sinal de divisão?', `Troque essa divisão pela multiplicação por \`${antes ? `${k}/${g}` : `${d}/${c}`}\`.`],
          passos: [{ expr: `${a}/${b}*${x[0]}/${x[1]}*${y[0]}/${y[1]}`, porque: 'Só a fração depois do sinal de divisão é invertida.' }, { expr: `(${a}*${x[0]}*${y[0]})/(${b}*${x[1]}*${y[1]})`, porque: 'Agora são só multiplicações.' }, { expr: paraExpr(r), porque: 'Calcule e simplifique, se der.' }] };
      }
      const r = div ? fr(a * d, b * c) : fr(a * c, b * d);
      return {
        enunciado: 'Quanto dá? Responda em fração.', expr: `${a}/${b}${div ? ':' : '*'}${c}/${d}`, resposta: r,
        erros: div ? [
          { valor: fr(a * c, b * d), titulo: 'A divisão virou multiplicação direta', porque: `Dividir por \`${c}/${d}\` é perguntar quantas vezes ele cabe. Isso equivale a multiplicar pelo inverso, \`${d}/${c}\`.` },
          { valor: fr(b * c, a * d), titulo: 'A fração invertida foi a primeira', porque: 'Só o divisor é invertido. A primeira fração é a quantidade que está sendo repartida e continua como está.' },
        ] : [
          { valor: fr(a * d, b * c), titulo: 'A segunda fração foi invertida', porque: 'Só se inverte na divisão. Na multiplicação, numerador vai com numerador e denominador com denominador.' },
          { valor: fr(a * c, b + d), titulo: 'Os denominadores foram somados', porque: `Cada pedaço de \`1/${b}\` foi repartido em ${d}. Por isso os pedaços ficam de \`1/${b * d}\`.` },
        ],
        dicas: div ? ['Pense: quantas vezes a segunda fração cabe na primeira?', 'Dividir por uma fração é multiplicar pelo inverso dela.', `O inverso de \`${c}/${d}\` é \`${d}/${c}\`.`] : [`Multiplicar por \`${c}/${d}\` muda a escala: o tamanho ${c < d ? 'diminui, porque o fator é menor que 1' : 'aumenta, porque o fator é maior que 1'}.`, 'Aqui não é preciso denominador comum.', 'Multiplique os de cima entre si e os de baixo entre si.'],
        passos: [...(div ? [{ expr: `${a}/${b}*${d}/${c}`, porque: 'Dividir por uma fração é multiplicar pelo inverso dela.' }] : []), { expr: div ? `(${a}*${d})/(${b}*${c})` : `(${a}*${c})/(${b}*${d})`, porque: 'Numerador com numerador, denominador com denominador.' }, { expr: paraExpr(r), porque: 'Calcule e simplifique, se der.' }],
      };
    },
  };

  const menosUm = {
    id: 'menos-inteiro', nome: 'Fração e número inteiro', formato: 'numero', rapido: true, rapidoAte: 2, segundos: 8,
    gerar(s, nivel) {
      const b = s.inteiro(2, faixa(nivel, 5, 7, 8)), a = sortear(() => s.inteiro(nivel === 2 ? -9 : 1, nivel === 1 ? b : 9), (v) => v !== 0 && mdc(v, b) === 1), n = nivel === 1 ? 1 : s.inteiro(1, 4), enunciado = 'Quanto dá? Responda em fração.', tem = (k) => `${k} ${k === 1 ? 'inteiro tem' : 'inteiros têm'} ${k * b} pedaços de \`1/${b}\`.`;
      if (nivel === 3) {
        const k = s.inteiro(1, 3), r = fr((n + k) * b - a, b);
        return { enunciado, expr: `${n}-(${a}/${b}-${k})`, resposta: r,
          erros: [{ valor: fr((n - k) * b - a, b), titulo: 'O menos valeu só para a fração', porque: `Tirar \`${a}/${b}-${k}\` é tirar a fração e devolver ${k}. O sinal dos dois termos do parêntese troca.` }, { valor: fr(n + k - a, b), titulo: 'Os inteiros entraram direto no numerador', porque: `Cada inteiro vale \`${b}/${b}\`. Os ${n + k} inteiros são ${(n + k) * b} pedaços.` }],
          dicas: ['Comece tirando o parêntese.', `Menos um menos vira mais: o ${k} passa a ser somado.`, `Escreva os inteiros como pedaços de \`1/${b}\`.`],
          passos: [{ expr: `${n}-${a}/${b}+${k}`, porque: 'O menos troca o sinal de cada termo do parêntese.' }, { expr: `${(n + k) * b}/${b}-${a}/${b}`, porque: tem(n + k) }, { expr: paraExpr(r), porque: 'Agora subtraia os numeradores.' }] };
      }
      if (nivel === 2 && a > 0 && s.real() < 0.5) return { enunciado, expr: `${n}-${a}/${b}`, resposta: fr(n * b - a, b),
        erros: [{ valor: fr(n - a, b), titulo: 'O inteiro entrou direto no numerador', porque: `O ${n} vale \`${n * b}/${b}\`, porque cada inteiro tem ${b} pedaços de \`1/${b}\`.` }, { valor: fr(a - n * b, b), titulo: 'A ordem da subtração se inverteu', porque: `É a fração que sai do ${n}.` }],
        dicas: ['Escreva o inteiro como fração, com o mesmo denominador.', `Em 1 inteiro há ${b} pedaços de \`1/${b}\`.`, `Troque ${n} por \`${n * b}/${b}\`.`], passos: [{ expr: `${n * b}/${b}-${a}/${b}`, porque: tem(n) }, { expr: f(n * b - a, b), porque: 'Agora subtraia os numeradores.' }] };
      return {
        enunciado, expr: `${a}/${b}-${n}`, resposta: fr(a - n * b, b),
        erros: [{ valor: fr(a - n, b), titulo: 'O inteiro entrou direto no numerador', porque: `O ${n} vale \`${n * b}/${b}\`, porque cada inteiro tem ${b} pedaços de \`1/${b}\`.` }, { valor: fr(n * b - a, b), titulo: 'A ordem da subtração se inverteu', porque: `Você está tirando ${n} de \`${a}/${b}\`. O resultado fica abaixo de zero quando se tira mais do que havia.` }],
        dicas: ['Escreva o inteiro como fração, com o mesmo denominador.', `Em 1 inteiro há ${b} pedaços de \`1/${b}\`.`, `Troque ${n} por \`${n * b}/${b}\`.`],
        passos: [{ expr: `${a}/${b}-${n * b}/${b}`, porque: tem(n) }, { expr: f(a - n * b, b), porque: 'Agora subtraia os numeradores.' }],
      };
    },
  };

  const somarDecimais = {
    id: 'somar-decimais', nome: 'Somar e subtrair decimais', formato: 'numero', rapido: true, rapidoAte: 2, segundos: 9,
    gerar(s, nivel) {
      const enunciado = 'Quanto dá? Responda com vírgula ou em fração.', alinhar = 'Alinhe as vírgulas: décimos com décimos, centésimos com centésimos.';
      if (nivel === 1) { // uma casa em cada número, com passagem de dez décimos
        const mais = s.real() < 0.5, [a, b] = sortear(() => [s.inteiro(11, 69), s.inteiro(3, 49)], ([a, b]) => a % 10 && b % 10 && (mais ? a % 10 + b % 10 > 10 : a % 10 < b % 10 && b % 10 - a % 10 !== 5 && a > b)), r = fr(mais ? a + b : a - b, 10), i = Math.floor(a / 10), j = Math.floor(b / 10), u = a % 10, v = b % 10;
        return { enunciado, expr: `${dec(a, 1)}${mais ? '+' : '-'}${dec(b, 1)}`, resposta: r, decimal: true,
          erros: mais ? [{ valor: fr((i + j) * 100 + u + v, 100), titulo: 'As partes depois da vírgula viraram um número à parte', porque: `${u} décimos mais ${v} décimos são ${u + v} décimos. Dez deles formam 1 inteiro, que passa para a esquerda da vírgula.` }, { valor: fr((i + j) * 10 + (u + v) % 10, 10), titulo: 'Faltou levar 1 inteiro', porque: `${u + v} décimos são 1 inteiro e ${u + v - 10} décimos.` }]
            : [{ valor: fr((i - j) * 10 + v - u, 10), titulo: 'Os décimos foram subtraídos ao contrário', porque: `De ${u} décimos não dá para tirar ${v}. Troque 1 inteiro por 10 décimos antes.` }, { valor: fr((i - j) * 10 + 10 + u - v, 10), titulo: 'Faltou descontar o inteiro trocado', porque: '1 inteiro virou 10 décimos, então há 1 inteiro a menos.' }],
          dicas: ['Conte tudo em décimos.', `${t(dec(a, 1))} são ${a} décimos, e ${t(dec(b, 1))} são ${b} décimos.`, 'Junte os décimos e devolva a vírgula.'], passos: [{ expr: `${a}/10${mais ? '+' : '-'}${b}/10`, porque: 'Os dois números contados em décimos.' }, { expr: paraExpr(r, true), porque: 'Pedaços iguais: basta juntar as quantidades.' }] };
      }
      // Nível 2: quantidades diferentes de casas. Nível 3: três números, com resultado que pode ser negativo.
      const a = sortear(() => s.inteiro(11, 99), (v) => v % 10), b = sortear(() => s.inteiro(2, 99), (v) => v % 10), k = s.real() < 0.5 ? 1 : -1;
      if (nivel === 2) { const trocar = s.real() < 0.3, x = trocar ? s.inteiro(1, 9) * 10 : a, r = fr(x * 10 + k * b, 100);
        return { enunciado, expr: `${dec(x, 1)}${k > 0 ? '+' : '-'}${dec(b, 2)}`, resposta: r, decimal: true,
          erros: [{ valor: fr(x + k * b, 100), titulo: 'Os números foram alinhados pela direita', porque: `${t(dec(x, 1))} tem ${x * 10} centésimos, e não ${x}. ${alinhar}` }, { valor: fr(x + k * b, 10), titulo: 'Centésimos foram contados como décimos', porque: `Em ${t(dec(b, 2))}, há ${b} centésimos, e não ${b} décimos.` }],
          dicas: [alinhar, `Complete com zero: ${t(dec(x, 1))} é o mesmo que ${t((x / 10).toFixed(2))}.`, `São ${x * 10} centésimos ${k > 0 ? 'mais' : 'menos'} ${b} centésimos.`], passos: [{ expr: `${x * 10}/100${k > 0 ? '+' : '-'}${b}/100`, porque: 'Os dois contados em centésimos.' }, { expr: paraExpr(r, true), porque: 'Junte e devolva as duas casas.' }] };
      }
      if (a === b) return somarDecimais.gerar(s, nivel);
      const c = sortear(() => s.inteiro(11, 99), (v) => v % 10), r = fr(a * 10 - b * 10 + c, 100); // a (décimos) − b (décimos) + c (centésimos)
      return { enunciado, expr: `${dec(a, 1)}-${dec(b, 1)}+${dec(c, 2)}`, resposta: r, decimal: true,
        erros: [{ valor: fr(a * 10 - b * 10 - c, 100), titulo: 'O último número também foi subtraído', porque: `O menos vale só para ${t(dec(b, 1))}. Depois dele, ${t(dec(c, 2))} é somado.` }, { valor: fr(a - b + c, 100), titulo: 'Os números foram alinhados pela direita', porque: `${t(dec(a, 1))} tem ${a * 10} centésimos, e não ${a}. ${alinhar}` }],
        dicas: ['Faça da esquerda para a direita.', alinhar, `Em centésimos: ${a * 10} − ${b * 10} + ${c}.`], passos: [{ expr: `${a * 10}/100-${b * 10}/100+${c}/100`, porque: 'Todos contados em centésimos.' }, { expr: paraExpr(r, true), porque: 'Junte e devolva as duas casas.' }] };
    },
  };

  const decimais = {
    id: 'decimais', nome: 'Multiplicar e dividir decimais', formato: 'numero', rapido: true, rapidoAte: 2, segundos: 9,
    gerar(s, nivel) {
      const semZero = (min, max) => sortear(() => s.inteiro(min, max), (v) => v % 10), div = s.real() < 0.45, comVirgula = 'Quanto dá? Responda com vírgula ou em fração.';
      if (nivel === 3 && div) { // diferença dividida por um decimal
        const q = s.inteiro(3, 12), z = s.inteiro(2, 9), y = semZero(3, 29), x = q * z + y;
        return { enunciado: 'Quanto dá?', expr: `(${dec(x, 1)}-${dec(y, 1)}):${dec(z, 1)}`, resposta: q,
          erros: [{ valor: fr(q, 10), titulo: 'A vírgula ficou no resultado', porque: `São ${q * z} décimos repartidos em grupos de ${z} décimos. Contar grupos dá ${q}, sem vírgula.` }, { valor: fr(x * z - y * 10, 10 * z), titulo: 'A divisão veio antes do parêntese', porque: 'O parêntese pede a subtração primeiro. A divisão vale para o resultado dela.' }],
          dicas: ['Comece pelo parêntese.', `${t(dec(x, 1))} − ${t(dec(y, 1))} = ${t(dec(q * z, 1))}.`, `Quantas vezes ${t(dec(z, 1))} cabe em ${t(dec(q * z, 1))}?`], passos: [{ expr: `${dec(q * z, 1)}:${dec(z, 1)}`, porque: 'Primeiro o parêntese.' }, { expr: `${q * z}:${z}`, porque: 'Os dois foram multiplicados por 10, e a divisão continua igual.' }, { expr: String(q), porque: `${z} cabe ${q} vezes em ${q * z}.` }] };
      }
      if (nivel === 3) { // produto mais um decimal com outra quantidade de casas
        const a = semZero(2, 15), b = s.inteiro(2, 9), c = semZero(3, 29), r = fr(a * b + c * 10, 100);
        return { enunciado: comVirgula, expr: `${dec(a, 1)}*${dec(b, 1)}+${dec(c, 1)}`, resposta: r, decimal: true,
          erros: [{ valor: fr(a * (b + c), 100), titulo: 'A soma foi feita antes', porque: 'Sem parênteses, a multiplicação vem primeiro.' }, { valor: fr(a * b + c, 10), titulo: 'Faltou uma casa no produto', porque: `Décimos vezes décimos são centésimos: ${t(dec(a, 1))}·${t(dec(b, 1))} = ${t(dec(a * b, 2))}.` }, { valor: fr(a * b + c, 100), titulo: 'Os números foram alinhados pela direita', porque: `${t(dec(c, 1))} tem ${c * 10} centésimos, e não ${c}.` }],
          dicas: ['Que operação vem primeiro?', `${a}·${b} = ${a * b}, e o produto tem duas casas.`, `Some ${t(dec(a * b, 2))} e ${t(dec(c, 1))}, com as vírgulas alinhadas.`], passos: [{ expr: `${dec(a * b, 2)}+${dec(c, 1)}`, porque: 'Primeiro o produto: décimos vezes décimos são centésimos.' }, { expr: paraExpr(r, true), porque: 'Agora a soma, com as vírgulas alinhadas.' }] };
      }
      if (div) { // nível 1: a mesma quantidade de casas. Nível 2: quantidades diferentes.
        const q0 = s.inteiro(2, 9), b = s.inteiro(2, 9), k = nivel === 1 ? 1 : 10, q = q0 * k, x = q0 * b, c = nivel === 1 ? 1 : 2;
        return { enunciado: 'Quanto dá?', expr: `${dec(x, 1)}:${dec(b, c)}`, resposta: q,
          erros: [{ valor: fr(q, 10), titulo: nivel === 1 ? 'A vírgula ficou no resultado' : 'Os dois números não foram mudados do mesmo jeito', porque: nivel === 1 ? `São ${x} décimos repartidos em grupos de ${b} décimos. Contar grupos dá ${q}, sem vírgula.` : `Para tirar as vírgulas, multiplique os dois por 100: ficam ${x * 10} e ${b}.` }, { valor: fr(q, 100), titulo: 'A vírgula foi para o lado errado', porque: `O divisor é menor que 1. Então ele cabe mais vezes, e o resultado é maior que ${t(dec(x, 1))}.` }],
          dicas: [`Pergunte: quantas vezes ${t(dec(b, c))} cabe em ${t(dec(x, 1))}?`, 'Multiplicar os dois números pelo mesmo valor não muda a divisão.', `A conta é a mesma que ${x * k} ÷ ${b}.`],
          passos: [{ expr: `${x * k}:${b}`, porque: `Os dois foram multiplicados por ${10 ** c}, e a divisão continua igual.` }, { expr: String(q), porque: `${b} cabe ${q} vezes em ${x * k}.` }] };
      }
      // Nível 1: decimal vezes inteiro. Nível 2: decimal vezes decimal.
      const a = semZero(2, faixa(nivel, 9, 25)), b = s.inteiro(2, 9), c = nivel, r = fr(a * b, 10 ** c), escreve = nivel === 1 ? String(b) : dec(b, 1);
      return { enunciado: comVirgula, expr: `${dec(a, 1)}*${escreve}`, resposta: r, decimal: true,
        erros: [{ valor: fr(a * b, 10 ** (c - 1)), titulo: 'Faltou uma casa depois da vírgula', porque: nivel === 1 ? `São ${b} grupos de ${a} décimos: ${a * b} décimos, e não ${a * b} inteiros.` : `${t(escreve)} são ${b} décimos. Tomar só ${b} décimos de um número positivo dá menos que o próprio número.` }, { valor: fr(a * b, 10 ** (c + 1)), titulo: 'Sobrou uma casa depois da vírgula', porque: 'Conte as casas decimais dos dois fatores. O produto tem a soma delas, antes de cortar zeros no fim.' }],
        dicas: ['Primeiro ignore as vírgulas e multiplique.', `${a}·${b} = ${a * b}.`, `Agora devolva ${c === 1 ? 'uma casa' : 'duas casas'} depois da vírgula.`],
        passos: [{ expr: `(${a}*${b})/${10 ** c}`, porque: 'Cada casa decimal é uma divisão por 10.' }, { expr: paraExpr(r, true), porque: 'Divida deslocando a vírgula.' }] };
    },
  };

  const converter = {
    id: 'fracao-decimal', nome: 'De fração para decimal e de volta', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const b = s.um(faixa(nivel, [2, 4, 5, 10], [4, 8, 20, 25], [8, 16, 40, 50])), a = sortear(() => s.inteiro(1, nivel === 3 ? 2 * b : b - 1), (v) => mdc(v, b) === 1), k = nivel === 3 && s.real() < 0.5 ? -1 : 1, v = fr(k * a, b);
      let c = 1; while (10 ** c % b) c++; const n = a * 10 ** c / b, menos = k < 0 ? '-' : '', d = dec(k * n, c);
      if (s.real() < 0.5) return { enunciado: 'Qual destes decimais vale o mesmo?', expr: `${menos}${a}/${b}`,
        opcoes: opcoesDeValor(v, d, [[fr(k * (a * 10 ** String(b).length + b), 10 ** String(b).length), `${menos}${a}.${b}`, 'O traço virou vírgula', 'O traço da fração é uma divisão. O denominador não é a parte depois da vírgula.'], [fr(k * n, 10 ** (c + 1)), dec(k * n, c + 1), 'A vírgula andou uma casa a mais', `Multiplique de volta por ${b}: o resultado deveria ser ${t(k * a)}.`], [fr(k * n, 10 ** (c - 1)), dec(k * n, c - 1), 'A vírgula andou uma casa a menos', `Compare com 1: \`${a}/${b}\` é ${a < b ? 'menor' : 'maior'} que 1, e o decimal precisa ter esse tamanho.`]]),
        dicas: ['O traço da fração é uma divisão.', `Procure um denominador 10, 100 ou 1000 que seja múltiplo de ${b}.`, `Multiplique em cima e embaixo por ${10 ** c / b}.`], passos: [{ expr: `${menos}${n}/${10 ** c}`, porque: `Em cima e embaixo, multiplique por ${10 ** c / b}.` }, { expr: d, porque: `Dividir por ${10 ** c} desloca a vírgula ${c} ${c === 1 ? 'casa' : 'casas'}.` }] };
      const g = String(n).length > 1 && n % 10 ? [[fr(k * Math.floor(n / 10), n % 10), `${menos}${Math.floor(n / 10)}/${n % 10}`, 'Os algarismos foram separados pelo traço', 'Os algarismos depois da vírgula contam pedaços de 10, 100 ou 1000.']] : [];
      return { enunciado: 'Qual destas frações vale o mesmo?', expr: d,
        opcoes: opcoesDeValor(v, `${menos}${a}/${b}`, [[fr(k * n, 10 ** (c - 1)), `${menos}${n}/${10 ** (c - 1)}`.replace(/\/1$/, ''), 'Faltou um zero no denominador', `Há ${c} ${c === 1 ? 'casa' : 'casas'} depois da vírgula. O denominador é ${10 ** c}.`], [fr(k * n, 10 ** (c + 1)), `${menos}${n}/${10 ** (c + 1)}`, 'Sobrou um zero no denominador', `Há ${c} ${c === 1 ? 'casa' : 'casas'} depois da vírgula. O denominador é ${10 ** c}.`], ...g, [fr(k * b, a), `${menos}${b}/${a}`, 'A fração foi invertida', 'Trocar os lugares muda o valor. Compare o tamanho das duas com 1.']].slice(0, 4)),
        dicas: ['Leia o decimal em voz alta: décimos, centésimos ou milésimos?', `São ${n} pedaços de \`1/${10 ** c}\`.`, `Simplifique \`${n}/${10 ** c}\`.`], passos: [{ expr: `${menos}${n}/${10 ** c}`, porque: `${c === 1 ? 'Uma casa: décimos' : c === 2 ? 'Duas casas: centésimos' : c === 3 ? 'Três casas: milésimos' : 'Quatro casas: décimos de milésimo'}.` }, { expr: `${menos}${a}/${b}`, porque: 'Divida em cima e embaixo pelo mesmo número.' }] };
    },
  };

  const comparar = {
    id: 'comparar', nome: 'Comparar frações e decimais', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const enunciado = 'Qual destes números é o maior?';
      if (nivel === 2) { // mesmo numerador e um decimal, com valores próximos
        const [n, b, c] = sortear(() => [s.inteiro(1, 5), s.inteiro(2, 8), s.inteiro(3, 12)], ([n, b, c]) => c > b && n < b && mdc(n, b) === 1 && mdc(n, c) === 1 && n * 10 > b && !igual(fr(Math.ceil(n * 10 / b) - 1, 10), fr(n, c))), y = Math.ceil(n * 10 / b) - 1;
        return { enunciado, dados: { n, b, c, y }, dadosOcultos: true, opcoes: opcoesDeValor(fr(n, b), `${n}/${b}`, [[fr(n, c), `${n}/${c}`, 'Denominador maior não quer dizer número maior', `As duas têm ${n} ${n === 1 ? 'pedaço' : 'pedaços'}. Cortar em ${c} deixa cada pedaço menor do que cortar em ${b}.`], [fr(y, 10), dec(y, 1), 'O decimal parecia maior', `Escreva \`${n}/${b}\` como divisão: ${n} ÷ ${b} passa de ${t(dec(y, 1))}.`]]),
          dicas: ['Compare duas a duas.', 'Com o mesmo numerador, olhe o tamanho dos pedaços.', `Para comparar com ${t(dec(y, 1))}, multiplique por ${b}: ${t(dec(y, 1))}·${b} = ${t(dec(y * b, 1))}, que é menor que ${n}.`], passos: [{ expr: `${n}/${b}>${n}/${c}`, porque: 'A mesma quantidade de pedaços, e os primeiros são maiores.' }, { expr: `${n}/${b}>${dec(y, 1)}`, porque: `${t(dec(y, 1))}·${b} = ${t(dec(y * b, 1))}, que não chega a ${n}.` }] };
      }
      // Nível 1: positivos com quantidades diferentes de casas. Nível 3: os mesmos números, negativos.
      const d = s.inteiro(3, 9), u = (d - 1) * 10 + s.inteiro(1, 9), w = (d - 2) * 100 + sortear(() => s.inteiro(11, 99), (v) => v % 10), A = dec(d, 1), B = dec(u, 2), C = dec(w, 3);
      if (nivel === 1) return { enunciado, dados: { d, u, w }, dadosOcultos: true, opcoes: opcoesDeValor(fr(d, 10), A, [[fr(u, 100), B, 'Mais algarismos não quer dizer número maior', `${u} é maior que ${d}, mas aqui são ${u} centésimos contra ${d * 10} centésimos.`], [fr(w, 1000), C, 'Mais casas não quer dizer número maior', `São ${w} milésimos contra ${d * 100} milésimos.`]]),
        dicas: ['Compare primeiro os décimos.', 'Complete com zeros até todos terem três casas.', `Fica: ${d * 100}, ${u * 10} e ${w} milésimos.`], passos: [{ expr: `${d * 100}/1000>${u * 10}/1000`, porque: 'Todos em milésimos: agora os pedaços são iguais.' }, { expr: `${u * 10}/1000>${w}/1000`, porque: 'Basta comparar as quantidades.' }] };
      return { enunciado, dados: { d, u, w }, dadosOcultos: true, opcoes: opcoesDeValor(fr(-w, 1000), '-' + C, [[fr(-d, 10), '-' + A, 'O maior sem o sinal é o menor com ele', `Na reta, −${t(A)} fica mais à esquerda. Quem deve menos está em situação melhor.`], [fr(-u, 100), '-' + B, 'Este fica no meio', `Em milésimos: −${u * 10} é menor que −${w}.`]]),
        dicas: ['Todos são negativos. Imagine a posição de cada um na reta.', 'O maior é o que está mais perto de zero.', `Em milésimos: −${d * 100}, −${u * 10} e −${w}.`], passos: [{ expr: `-${C}>-${B}`, porque: 'Entre negativos, o mais perto de zero é o maior.' }, { expr: `-${B}>-${A}`, porque: 'O mais longe de zero é o menor.' }] };
    },
  };

  const equivalente = {
    id: 'equivalente', nome: 'A mesma quantidade, outra escrita', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      // Nível 1: ampliar. Nível 2: simplificar. Nível 3: de uma fração não simplificada para outra.
      const [a, b] = sortear(() => propria(s, faixa(nivel, 5, 7, 7)), ([a, b]) => a > 1 || b > 2), j = nivel === 1 ? 1 : s.inteiro(2, faixa(nivel, 4, 6, 5)), k = nivel === 2 ? 1 : sortear(() => s.inteiro(2, 6), (v) => v !== j), x = a * j, y = b * j, X = a * k, Y = b * k, d = k - j;
      return {
        enunciado: 'Qual destas frações vale o mesmo?', expr: `${x}/${y}`,
        opcoes: opcoesDeValor(fr(a, b), `${X}/${Y}`, [
          [fr(x + d, y + d), `${x + d}/${y + d}`, d > 0 ? 'O mesmo número foi somado em cima e embaixo' : 'O mesmo número foi subtraído em cima e embaixo', `O que se mantém é a razão: para cada ${a} em cima, ${b} embaixo. Somar ou subtrair muda essa razão. Multiplicar ou dividir os dois pelo mesmo número a mantém.`],
          [fr(X, y), `${X}/${y}`, 'Só o numerador mudou', 'Mudou a quantidade de pedaços, mas não o tamanho deles. Os dois números precisam mudar juntos.'],
          [fr(y, x), `${y}/${x}`, 'A fração foi invertida', 'Trocar os lugares muda o valor. Uma é menor que 1 e a outra é maior.'],
        ]),
        dicas: ['Imagine a mesma barra cortada em mais ou em menos pedaços.', 'Multiplicar ou dividir em cima e embaixo pelo mesmo número não altera o valor.', nivel === 3 ? `Simplifique primeiro: \`${x}/${y}=${a}/${b}\`.` : `Procure o número que leva ${x} e ${y} ao novo par.`],
        passos: [...(j > 1 ? [{ expr: `(${x}:${j})/(${y}:${j})`, porque: `Dividir os dois por ${j} mantém a razão.` }] : []), ...(k > 1 ? [{ expr: `(${a}*${k})/(${b}*${k})`, porque: `Multiplicar os dois por ${k} mantém a razão.` }] : [])],
      };
    },
  };

  const composta = {
    id: 'fracao-de-fracao', nome: 'Fração dentro de fração', formato: 'numero', rapido: false,
    gerar(s, nivel) {
      // Nível 1: fração dividida por inteiro. Nível 2: inteiro dividido por fração. Nível 3: fração dividida por fração.
      const [a, b] = sortear(() => propria(s, faixa(nivel, 5, 7, 9)), ([a]) => nivel === 1 || a > 1), c = s.inteiro(2, faixa(nivel, 5, 7, 9));
      if (nivel === 1) return {
        enunciado: 'Escreva como uma fração simples.', expr: `(${a}/${b})/${c}`, resposta: fr(a, b * c),
        erros: [{ valor: fr(a * c, b), titulo: 'O traço maior mudou de lugar', porque: `Esse é o valor de \`${a}/(${b}/${c})\`. Aqui é \`${a}/${b}\` inteiro que está sendo repartido por ${c}, e o resultado fica menor.` }, { valor: fr(a, b), titulo: `O ${c} dividiu em cima e embaixo`, porque: `Dividir os dois por ${c} não muda a fração. Repartir por ${c} deixa o valor ${c} vezes menor.` }],
        dicas: [`O traço maior separa o que é dividido do divisor: \`(${a}/${b}):${c}\`.`, `Você tem \`${a}/${b}\` e vai repartir por ${c}.`, `Repartir por ${c} é multiplicar por \`1/${c}\`.`],
        passos: [{ expr: `(${a}/${b}):${c}`, porque: 'Os parênteses mostram o que está acima do traço maior.' }, { expr: `${a}/${b}*1/${c}`, porque: `Dividir por ${c} é multiplicar por \`1/${c}\`.` }, { expr: f(a, b * c), porque: 'Multiplique e simplifique, se der.' }],
      };
      const d = nivel === 3 ? sortear(() => s.inteiro(2, 9), (v) => mdc(v, c) === 1) : 1, num = d === 1 ? String(c) : `${c}/${d}`, grupo = d === 1 ? num : `(${num})`, r = fr(c * b, d * a);
      return {
        enunciado: 'Escreva como uma fração simples ou um inteiro.', expr: `${grupo}/(${a}/${b})`, resposta: r,
        erros: [{ valor: fr(c * a, d * b), titulo: 'O divisor não foi invertido', porque: `Dividir por \`${a}/${b}\` é multiplicar por \`${b}/${a}\`.` }, { valor: fr(c, d * a * b), titulo: 'O traço maior mudou de lugar', porque: `Esse é o valor de \`(${grupo}/${a})/${b}\`. Aqui o divisor é a fração \`${a}/${b}\` inteira.` }],
        dicas: [`O traço maior separa o que é dividido do divisor: \`${grupo}:(${a}/${b})\`.`, `O divisor é tudo o que está abaixo dele: \`${a}/${b}\`.`, `Multiplique pelo inverso, \`${b}/${a}\`.`],
        passos: [{ expr: `${grupo}:(${a}/${b})`, porque: 'Os parênteses mostram qual é o divisor.' }, { expr: `${num}*${b}/${a}`, porque: 'Dividir por uma fração é multiplicar pelo inverso dela.' }, { expr: paraExpr(r), porque: 'Multiplique e simplifique, se der.' }],
      };
    },
  };

  // Contas de frações que voltam em Cálculo 1, com números no lugar das letras. Não pede regra de derivada.
  const passo = {
    id: 'proximo-passo', nome: 'Só o próximo passo: frações para Cálculo 1', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const k = s.inteiro(2, 9);
      if (nivel === 1) {
        const [a, b] = sortear(() => [s.inteiro(1, 7), s.inteiro(2, 5)], ([a, b]) => mdc(a, b) === 1);
        return { enunciado: `Em Cálculo 1, você vai tirar 1 de expoentes como \`${a}/${b}\`. Por enquanto, treine só a conta. Quanto dá?`, expr: `${a}/${b}-1`, calculo: true,
          opcoes: opcoesDeValor(fr(a - b, b), f(a - b, b), [[fr(a - 1, b), `${a - 1}/${b}`, 'O 1 saiu direto do numerador', `Em 1 inteiro há ${b} pedaços de \`1/${b}\`. Tire ${b} do numerador, e não 1.`], [fr(b - a, b), f(b - a, b), 'A ordem da subtração se inverteu', `É o 1 que sai de \`${a}/${b}\`, e não o contrário.`], [fr(a, b - 1), `${a}/${b - 1}`, 'O 1 saiu do denominador', 'O denominador diz o tamanho dos pedaços. Tirar 1 do valor não muda esse tamanho.']]).map((o) => ({ ...o, expr: o.expr.replace(/\/1$/, '').replace(/^0\/\d+$/, '0') })),
          dicas: ['Escreva 1 como fração.', `\`1=${b}/${b}\`.`, `Calcule \`(${a}-${b})/${b}\`.`], passos: [{ expr: `${a}/${b}-${b}/${b}`, porque: 'O mesmo denominador permite subtrair.' }, { expr: f(a - b, b), porque: 'Subtraia os numeradores.' }] };
      }
      const x = s.inteiro(2, 6), h = s.inteiro(nivel === 2 ? 1 : 2, 4), y = x + h, m = x * y;
      if (nivel === 2) return {
        enunciado: `A expressão \`${k}/x\` vale \`${k}/${x}\` em x = ${x} e \`${k}/${y}\` em x = ${y}. Para saber quanto ela mudou, qual é o próximo passo?`, expr: `${k}/${y}-${k}/${x}`, calculo: true,
        opcoes: opcoesDeValor(fr(-k * h, m), `(${k * x}-${k * y})/${m}`, [
          [fr(k * h, m), `(${k * y}-${k * x})/${m}`, 'Os numeradores trocaram de lugar', `Para o ${y} virar ${m}, ele é multiplicado por ${x}. O numerador da primeira fração também: ${k}·${x} = ${k * x}.`],
          [fr(-k * h, x + y), `(${k * x}-${k * y})/${x + y}`, 'Os denominadores foram somados', `Um denominador comum precisa ser múltiplo de ${y} e de ${x}. O produto ${m} serve.`],
          [fr(0), `(${k}-${k})/${m}`, 'Só o denominador mudou', 'Quando o denominador é multiplicado, o numerador da mesma fração também precisa ser.']]),
        dicas: ['As frações têm denominadores diferentes.', `Um denominador comum é ${y}·${x} = ${m}.`, 'Multiplique cada numerador pelo que faltava no denominador dele.'],
        passos: [{ expr: `(${k}*${x})/(${y}*${x})-(${k}*${y})/(${x}*${y})`, porque: 'Cada fração recebe o fator que faltava, em cima e embaixo.' }, { expr: `(${k * x}-${k * y})/${m}`, porque: 'Com o mesmo denominador, junte os numeradores.' }],
      };
      return {
        enunciado: `De x = ${x} a x = ${y}, a expressão \`${k}/x\` mudou \`-${k * h}/${m}\`. Como x andou ${h}, a mudança média é essa fração dividida por ${h}. Qual é o próximo passo?`, expr: `(-${k * h}/${m})/${h}`, calculo: true,
        opcoes: opcoesDeValor(fr(-k, m), `-${k}/${m}`, [
          [fr(-k * h * h, m), `-${k * h * h}/${m}`, `O ${h} multiplicou em cima`, `Dividir por ${h} é multiplicar por \`1/${h}\`. O valor fica mais perto de zero.`],
          [fr(k, m), `${k}/${m}`, 'O sinal se perdeu', `O ${h} é positivo. Dividir por ele não muda o sinal.`],
          [fr(-k * h, m + h), `-${k * h}/${m + h}`, `O ${h} foi somado ao denominador`, `O divisor multiplica o denominador: ${m}·${h}. Ele não é somado.`]]),
        dicas: [`Dividir por ${h} é multiplicar por \`1/${h}\`.`, `Escreva ${k * h} como ${k}·${h}.`, `O fator ${h} aparece em cima e embaixo, e é diferente de zero.`],
        passos: [{ expr: `-(${k}*${h})/(${m}*${h})`, porque: `O ${h} que divide se junta ao denominador.` }, { expr: `-${k}/${m}`, porque: `O fator ${h} é diferente de zero e pode ser cancelado.` }],
      };
    },
  };

  const erro = acharErro((s, nivel) => {
    const [[a, b], [c, d]] = sortear(() => [propria(s, 7), propria(s, 7)], ([[, b], [, d]]) => mdc(b, d) === 1), n = s.inteiro(2, 5), x = a * d, y = c * b, m = b * d;
    const casos = [
      () => ({ linhas: [`${a}/${b}+${c}/${d}+${n}`, `${a + c}/${b + d}+${n}`, f(a + c + n * (b + d), b + d)], linhaErrada: 1, certas: [`${a}/${b}+${c}/${d}+${n}`, `${x}/${m}+${y}/${m}+${n}`, `${x + y}/${m}+${n}`, f(x + y + n * m, m)],
        titulo: 'Os denominadores foram somados', porque: `Pedaços de \`1/${b}\` e \`1/${d}\` têm tamanhos diferentes. O denominador comum é ${m}.` }),
      () => ({ linhas: [`${a}/${b}:${c}/${d}`, `${b}/${a}*${c}/${d}`, `(${b}*${c})/(${a}*${d})`, f(b * c, a * d)], linhaErrada: 1, certas: [`${a}/${b}:${c}/${d}`, `${a}/${b}*${d}/${c}`, `(${a}*${d})/(${b}*${c})`, f(a * d, b * c)],
        titulo: 'A fração invertida foi a primeira', porque: `Só o divisor é invertido: \`${a}/${b}*${d}/${c}\`.` }),
      () => ({ linhas: [`${n}*(${a}/${b}+${c}/${d})`, `${n}*(${x}/${m}+${y}/${m})`, `${n}*${x + y}/${m}`, `${n * (x + y)}/${n * m}`], linhaErrada: 3, certas: [`${n}*(${a}/${b}+${c}/${d})`, `${n}*(${x}/${m}+${y}/${m})`, `${n}*${x + y}/${m}`, f(n * (x + y), m)],
        titulo: `O ${n} entrou também no denominador`, porque: `A linha anterior vale \`${n * (x + y)}/${m}\`: o ${n} de fora multiplica só o numerador, porque são ${n} vezes mais pedaços do mesmo tamanho. Colocá-lo também embaixo divide esse valor por ${n}.` }),
      () => ({ linhas: [`${a}/${b}-${n}+${c}/${d}`, `${x}/${m}-${n}+${y}/${m}`, `${x + y}/${m}-${n}`, f(x + y - n, m)], linhaErrada: 3, certas: [`${a}/${b}-${n}+${c}/${d}`, `${x}/${m}-${n}+${y}/${m}`, `${x + y}/${m}-${n}`, f(x + y - n * m, m)],
        titulo: 'O inteiro saiu direto do numerador', porque: `${n} vale \`${n * m}/${m}\`. É esse número de pedaços que precisa sair.` }),
    ];
    return (nivel === 1 ? casos.slice(0, 2) : casos).filter((k) => { const e = k(); return e.linhas.length > 2; });
  });

  const custoMedio = {
    id: 'custo-medio', nome: 'Custo médio e rateio', formato: 'numero', rapido: false,
    gerar(s, nivel) {
      const q = s.um(faixa(nivel, [10, 20, 50], [20, 40, 50], [40, 80, 125])), v = s.inteiro(2, 12), u = sortear(() => s.inteiro(5, 80), (k) => q * k % 10 === 0 && (nivel === 1) === (k % 10 === 0)), F = q * u / 10;
      if (nivel === 3 && s.real() < 0.5) {
        const [a, b] = sortear(() => [s.inteiro(1, 4), s.inteiro(3, 8)], ([a, b]) => a < b - 1 && mdc(a, b) === 1), T = b * s.inteiro(12, 60) * 10;
        return { enunciado: `Duas áreas dividem um aluguel de ${reais(T)}. A primeira ocupa \`${a}/${b}\` do espaço e paga na mesma proporção. Quanto paga a segunda?`, dados: { T, a, b }, unidade: 'R$', resposta: T * (b - a) / b,
          erros: [{ valor: T * a / b, titulo: 'Essa é a parte da primeira área', porque: `A segunda ocupa o que falta para 1 inteiro: \`1-${a}/${b}=${b - a}/${b}\`.` }, { valor: fr(T, b), titulo: 'Só um pedaço foi contado', porque: `${reais(T / b)} é o valor de \`1/${b}\`. A segunda área ocupa ${b - a} desses pedaços.` }],
          dicas: ['Que fração do espaço fica com a segunda área?', `\`1-${a}/${b}=${b - a}/${b}\`.`, `Calcule \`${b - a}/${b}\` de ${reais(T)}.`], passos: [{ expr: `${T}*(1-${a}/${b})`, porque: 'A segunda paga o que a primeira não ocupa.' }, { expr: `${T}*${b - a}/${b}`, porque: 'O inteiro menos a parte da primeira.' }, { expr: String(T * (b - a) / b), porque: `Reparta em ${b} partes e tome ${b - a}.` }] };
      }
      if (nivel === 3) {
        const F2 = q * s.inteiro(2, 30), r2 = fr(F2 + 2 * q * v, 2 * q); // a produção dobra: só a parte fixa se dilui
        return { enunciado: `Um lote de ${q} unidades tem ${reais(F2)} de custo fixo e mais ${reais(v)} por unidade. Se a produção dobrar, com o mesmo custo fixo, qual será o custo médio de cada unidade?`, dados: { F2, v, q }, unidade: 'R$ por unidade', resposta: r2, decimal: true,
          erros: [{ valor: fr(F2 + q * v, 2 * q), titulo: 'O custo por unidade também caiu pela metade', porque: `Só a parte fixa se dilui. Cada unidade continua custando ${reais(v)} além dela.` }, { valor: fr(F2 + q * v, q), titulo: 'Esse é o custo médio antes de dobrar', porque: `Agora são ${2 * q} unidades para repartir os ${reais(F2)}.` }, { valor: F2 + 2 * q * v, titulo: 'Esse é o custo total', porque: `Falta repartir pelas ${2 * q} unidades. A resposta é em reais por unidade.` }],
          dicas: ['O que muda quando a produção dobra, e o que não muda?', `A parte fixa passa a ser repartida por ${2 * q}.`, `Some \`${F2}/${2 * q}\` e ${v}. O resultado fica acima de ${reais(v)} e abaixo do custo médio anterior.`],
          passos: [{ expr: `(${F2}+${v}*${2 * q})/${2 * q}`, porque: 'Custo total em reais, repartido por unidade.' }, { expr: `${F2}/${2 * q}+${v}`, porque: 'A parte fixa cai pela metade. A outra continua igual.' }, { expr: paraExpr(r2, true), porque: 'Custo médio, em reais por unidade.' }] };
      }
      const r = fr(F + v * q, q);
      return { enunciado: `Para produzir ${q} unidades, a empresa gasta ${reais(F)} fixos e mais ${reais(v)} por unidade. Qual é o custo médio de cada unidade?`, dados: { F, v, q }, unidade: 'R$ por unidade', resposta: r, decimal: true,
        erros: [{ valor: F + v, titulo: 'O custo fixo não foi repartido', porque: `Os ${reais(F)} são do lote inteiro, e os ${reais(v)} são de cada unidade. Não dá para somar os dois antes de repartir: cada unidade carrega \`${F}/${q}\` do custo fixo.` }, { valor: fr(F, q), titulo: 'Faltou o custo por unidade', porque: `\`${F}/${q}\` é só a parte fixa. Cada unidade também custa ${reais(v)}.` }, { valor: F + v * q, titulo: 'Esse é o custo total', porque: `Ele está em reais. O custo médio é em reais por unidade, então falta dividir pelas ${q} unidades.` }],
        dicas: [`Custo médio é o custo total dividido pela quantidade. Ele fica acima de ${reais(v)}.`, `O custo total é ${reais(F)} mais ${q} vezes ${reais(v)}.`, `Divida ${reais(F + v * q)} por ${q}.`],
        passos: [{ expr: `(${F}+${v}*${q})/${q}`, porque: 'Total repartido por todas as unidades.' }, { expr: `${F}/${q}+${v}`, porque: 'A parte fixa se dilui. A parte por unidade continua igual.' }, { expr: paraExpr(r, true), porque: 'Custo médio, em reais por unidade.' }] };
    },
  };

  const porque = conceitual([
    { conceito: 'denominador-comum', enunciado: 'Por que é preciso denominador comum para somar `1/2` e `1/3`?', certa: 'Porque meios e terços são pedaços de tamanhos diferentes, e só se contam juntos pedaços iguais.', erradas: [['Porque o denominador da resposta precisa ser o maior dos dois.', 'O maior nem sempre serve', 'Em `1/2+1/3`, o resultado é `5/6`. O 3 não serve, porque meio não é um número inteiro de terços.'], ['Porque frações só podem ser operadas quando têm o mesmo denominador.', 'Na multiplicação isso não é preciso', '`1/2*1/3=1/6` sai direto. A exigência vem de juntar pedaços, que é o que a soma faz.']] },
    { conceito: 'dividir-inverso', enunciado: 'Por que dividir por `1/4` é o mesmo que multiplicar por 4?', certa: 'Porque em cada inteiro cabem 4 pedaços de `1/4`. Em 3 inteiros, cabem 3·4.', erradas: [['Porque toda divisão pode trocar os dois números de lugar.', 'Trocar os dois muda o valor', '6 ÷ 2 é 3, mas 2 ÷ 6 é `1/3`. Só o divisor é invertido, e a operação vira multiplicação.'], ['Porque dividir sempre deixa o número maior.', 'Só quando o divisor é menor que 1', '8 ÷ 2 = 4 é menor que 8. O que decide é quantas vezes o divisor cabe.']] },
    { conceito: 'divisao-por-zero', enunciado: 'Por que não se divide por zero?', certa: 'Porque nenhum número multiplicado por 0 dá 5. E, em 0 ÷ 0, qualquer número serviria, então não há uma resposta.', erradas: [['Porque o resultado seria um número grande demais para escrever.', 'Não existe um número, nem grande', 'Os valores crescem sem limite quando o divisor se aproxima de zero, mas em zero não há número que satisfaça a divisão.'], ['Porque o resultado é sempre zero.', 'Zero não resolve a conta', 'Se 5 ÷ 0 fosse 0, então 0·0 deveria dar 5. Zero dividido por 5 é que dá zero.']] },
    { conceito: 'produto-menor', enunciado: 'Por que 0,5·0,4 é menor que 0,4?', certa: 'Porque 0,5·0,4 é a metade de 0,4. Multiplicar por um número positivo menor que 1 é tomar só uma parte.', erradas: [['Porque números com vírgula ficam menores em qualquer conta.', 'Depende da conta', '0,4 ÷ 0,5 = 0,8, que é maior que 0,4. O que importa é o tamanho do fator, e não a vírgula.'], ['Porque, na multiplicação, as casas decimais são ignoradas.', 'As casas contam', '5·4 = 20, e as duas casas devolvidas levam a 0,20. Sem elas, o resultado seria outro.']] },
    { conceito: 'equivalencia', enunciado: 'Por que `2/3` e `8/12` valem o mesmo?', certa: 'Porque cada terço foi cortado em 4: há 4 vezes mais pedaços, e cada um é 4 vezes menor.', erradas: [['Porque a diferença entre 3 e 2 combina com a diferença entre 12 e 8.', 'A diferença não decide', '3 − 2 = 1 e 12 − 8 = 4. O que se mantém é a razão entre os números.'], ['Porque frações com números maiores são sempre iguais às menores.', 'Nem sempre', '`7/12` também tem números maiores e não vale `2/3`. É preciso multiplicar os dois pelo mesmo número.']] },
  ]);

  NEXO.motor.registrar({
    id: 'm02', numero: 2, nome: 'Frações e decimais', lugar: 'Restaurante', trilha: 'base', exige: ['m01'],
    tipos: [equivalente, somar, menosUm, multiplicar, composta, converter, comparar, somarDecimais, decimais, passo, erro, custoMedio, porque],
    entender: [
      { titulo: 'Só se juntam pedaços iguais', texto: 'O denominador diz em quantas partes de mesmo tamanho o inteiro foi cortado. O numerador diz quantas dessas partes você tem. Meio e um terço não se somam direto, porque os pedaços têm tamanhos diferentes. É preciso cortar as duas barras do mesmo jeito.',
        objeto: 'barras', dados: { a: 1, b: 2, c: 1, d: 3, max: 12, inicial: 1 }, experimente: 'Mude o número de cortes até as duas partes pintadas terminarem exatamente em um corte.', regra: '`1/2+1/3=3/6+2/6`' },
      { titulo: 'Frações maiores que 1 e abaixo de zero', texto: 'Uma fração é um número e tem lugar na reta. Quando há mais pedaços do que cabem em um inteiro, ela passa de 1. Quando é negativa, conta os mesmos pedaços para o outro lado do zero.',
        objeto: 'retaFracao', dados: { a: 5, b: 4 }, experimente: 'Leve os pedaços de 5 até −5. Em que momentos a fração vale um inteiro exato?', regra: '`5/4=1+1/4` e `-5/4=-(1+1/4)`' },
      { titulo: 'Multiplicar é mudar a escala', texto: 'Multiplicar por uma fração estica ou encolhe um número. Fator menor que 1 encolhe, fator maior que 1 estica. "Metade de 8" é só um caso: o de um fator menor que 1.',
        objeto: 'alternar', dados: { opcoes: [
          { expr: '8*1/2', passos: ['8*1/2', '8/2', '4'], texto: 'O fator é menor que 1: o resultado é menor que 8.' },
          { expr: '8*5/4', passos: ['8*5/4', '40/4', '10'], texto: 'O fator passa de 1: o resultado é maior que 8.' },
          { expr: '1/2*1/3', passos: ['1/2*1/3', '1/6'], texto: 'Cada terço foi cortado ao meio. Os pedaços ficam de um sexto.' }] }, experimente: 'Antes de tocar em cada conta, diga se o resultado será maior ou menor que o primeiro número.' },
      { titulo: 'Dividir é perguntar quantas vezes cabe', texto: 'Três pizzas divididas em porções de meia pizza dão mais que três porções. Quanto menor a porção, mais porções cabem. Por isso, dividir por `1/4` é o mesmo que multiplicar por 4.',
        objeto: 'porcoes', dados: { inteiros: 3, max: 6, inicial: 2 }, experimente: 'Diminua a porção e acompanhe a quantidade de porções.', regra: '`3:(1/4)=3*4`' },
      { titulo: 'Por que não se divide por zero', texto: 'Dividir 6 por um número é procurar quem, multiplicado por ele, dá 6. Veja o que acontece quando o divisor vai encolhendo.',
        objeto: 'sequencia', dados: { rotulo: 'Divisor', itens: [['6:3=2', 'Porque 2·3 = 6.'], ['6:1=6', 'Porque 6·1 = 6.'], ['6:0.5=12', 'Porque 12·0,5 = 6.'], ['6:0.1=60', 'O divisor encolhe e o resultado cresce.'], ['6:0.001=6000', 'Cresce sem parar.'], ['6:0', 'Nenhum número multiplicado por 0 dá 6. A conta não tem resultado.']] }, experimente: 'Vá até o fim e tente encontrar um número que, vezes zero, dê 6.' },
      { titulo: 'Qual é o traço maior?', texto: 'Em uma fração dentro de outra, o traço maior separa o que está sendo dividido do divisor. É como se houvesse parênteses acima e abaixo dele. Mudar esse traço de lugar muda a conta.',
        objeto: 'alternar', dados: { opcoes: [
          { expr: '(1/2)/4', passos: ['(1/2)/4', '(1/2):4', '1/2*1/4', '1/8'], texto: 'Meia pizza repartida por 4 pessoas: cada uma fica com um oitavo.' },
          { expr: '1/(2/4)', passos: ['1/(2/4)', '1:(2/4)', '1*4/2', '2'], texto: 'Quantas vezes dois quartos cabem em uma pizza inteira? Duas vezes.' }] }, experimente: 'Os números são os mesmos. O que muda entre as duas contas?' },
      { titulo: 'Decimal é uma fração escrita de outro jeito', texto: '0,3 são 3 décimos e 0,2 são 2 décimos. Um décimo de um décimo é um centésimo. Por isso 0,3·0,2 dá 6 centésimos, e não 6 décimos. Algumas frações, como `1/3`, não terminam na forma decimal: 0,333… Neste módulo, elas ficam como fração.',
        objeto: 'alternar', dados: { opcoes: [
          { expr: '0.3*0.2', passos: ['0.3*0.2', '3/10*2/10', '6/100', '0.06'], texto: 'Décimos vezes décimos são centésimos: duas casas depois da vírgula.' },
          { expr: '0.3+0.2', passos: ['0.3+0.2', '3/10+2/10', '5/10', '0.5'], texto: 'Na soma, os pedaços já são iguais. O tamanho deles não muda.' },
          { expr: '0.3+0.02', passos: ['0.3+0.02', '30/100+2/100', '32/100', '0.32'], texto: 'Décimos e centésimos têm tamanhos diferentes. Conte tudo em centésimos: é isso que alinhar as vírgulas faz.' },
          { expr: '3/8', passos: ['3/8', '375/1000', '0.375'], texto: 'Com denominador 10, 100 ou 1000, a fração vira decimal direto.' }] }, experimente: 'Compare a multiplicação com a soma. Em qual delas o tamanho do pedaço muda?' },
    ],
    exemplos: [
      { tipos: ['equivalente'], titulo: 'A mesma fração com outros números', enunciado: 'Como escrever esta fração com números menores?', expr: '18/24',
        passos: [{ expr: '(18:6)/(24:6)', porque: '6 divide os dois números. A razão entre eles se mantém.' }, { expr: '3/4', porque: 'Para cada 3 em cima, 4 embaixo.' }],
        erro: 'subtrair o mesmo número dos dois. `(18-6)/(24-6)=2/3`, que é outra quantidade.', confere: 'multiplique de volta. 3·6 = 18 e 4·6 = 24.' },
      { tipos: ['somar', 'por-que'], titulo: 'Somar com denominadores diferentes', enunciado: 'Quanto dá esta soma?', expr: '3/4+1/6',
        passos: [{ expr: '9/12+2/12', porque: '12 é múltiplo de 4 e de 6. Cada quarto vira 3 pedaços, e cada sexto vira 2.' }, { expr: '11/12', porque: 'Agora os pedaços são iguais, então basta contar.' }],
        erro: 'somar em cima e embaixo e chegar a `4/10`, que é menor que `3/4`. Uma soma de positivos não pode diminuir.', confere: 'estime. `3/4` é 0,75, e `1/6` é cerca de 0,17. A soma fica perto de 0,92, que combina com `11/12`.' },
      { tipos: ['multiplicar'], titulo: 'Dividir por uma fração', enunciado: 'Quanto dá esta divisão?', expr: '2/3:4/5',
        passos: [{ expr: '2/3*5/4', porque: 'Dividir por `4/5` é multiplicar pelo inverso, `5/4`.' }, { expr: '10/12', porque: 'Numerador com numerador, denominador com denominador.' }, { expr: '5/6', porque: 'Divida os dois por 2 para simplificar.' }],
        erro: 'inverter a primeira fração. Ela é a quantidade que está sendo repartida.', confere: 'multiplique de volta. `5/6*4/5=2/3`.' },
      { tipos: ['fracao-de-fracao'], titulo: 'Encontrar o traço maior', enunciado: 'Escreva como uma fração simples.', expr: '(3/4)/2',
        passos: [{ expr: '(3/4):2', porque: 'O traço maior está abaixo de `3/4`. Então `3/4` é dividido por 2.' }, { expr: '3/4*1/2', porque: 'Repartir por 2 é tomar a metade.' }, { expr: '3/8', porque: 'Numerador com numerador, denominador com denominador.' }],
        erro: 'ler como 3 dividido por `4/2`. Com o traço maior abaixo do 3, `3/(4/2)=3/2`, que é outra conta.', confere: 'estime. A metade de `3/4` precisa ser menor que `3/4`.' },
      { tipos: ['fracao-decimal'], titulo: 'Passar uma fração para decimal', enunciado: 'Como escrever esta fração com vírgula?', expr: '3/8',
        passos: [{ expr: '375/1000', porque: '8·125 = 1000. Multiplique em cima e embaixo por 125.' }, { expr: '0.375', porque: 'Milésimos ocupam três casas.' }],
        erro: 'trocar o traço por vírgula e escrever 3,8. A fração é menor que 1, e 3,8 não é.', confere: 'multiplique de volta. 0,375·8 = 3.' },
      { tipos: ['comparar'], titulo: 'Comparar números com casas diferentes', enunciado: 'Qual é maior: 0,6 ou 0,58? E entre −0,6 e −0,58?',
        passos: [{ expr: '0.6=60/100', porque: 'Conte os dois em centésimos.' }, { expr: '60/100>58/100', porque: 'Com pedaços iguais, basta comparar as quantidades: 0,6 é maior que 0,58.' }, { expr: '-0.58>-0.6', porque: 'Com o sinal negativo, a ordem se inverte: −0,58 está mais perto de zero.' }],
        erro: 'achar que 0,58 é maior porque 58 é maior que 6. São 58 centésimos contra 6 décimos.', confere: 'marque os números na reta. O maior fica sempre à direita.' },
      { tipos: ['somar-decimais'], titulo: 'Alinhar as vírgulas', enunciado: 'Quanto dá esta conta?', expr: '2.5+0.04-1.3',
        passos: [{ expr: '250/100+4/100-130/100', porque: '2,5 é 2,50, ou 250 centésimos. 1,3 é 1,30.' }, { expr: '124/100', porque: 'Agora todos os pedaços são centésimos.' }, { expr: '1.24', porque: 'Devolva as duas casas.' }],
        erro: 'alinhar pela direita e somar 5 décimos com 4 centésimos como se fossem iguais.', confere: 'estime. 2,5 − 1,3 é 1,2, e 0,04 muda pouco.' },
      { tipos: ['proximo-passo'], titulo: 'Dividir uma diferença de frações', enunciado: 'A expressão `6/x` vale `6/5` em x = 5 e `6/2` em x = 2. Quanto ela mudou por unidade, de 2 a 5?', expr: '(6/5-6/2)/3',
        passos: [{ expr: '((12-30)/10)/3', porque: 'Denominador comum 10. Cada numerador recebe o fator que faltava.' }, { expr: '(-18/10)/3', porque: '12 − 30 = −18.' }, { expr: '-6/10', porque: 'Escreva 18 como 6·3. O fator 3 é diferente de zero e se cancela.' }],
        erro: 'dividir por 3 em cima e embaixo. Isso não muda a fração.', confere: 'com decimais. 1,2 − 3 = −1,8, e −1,8 ÷ 3 = −0,6.' },
      { tipos: ['achar-erro'], titulo: 'Procurar a primeira linha errada', enunciado: 'Alguém escreveu `2*(1/2+1/3)`, depois `2*5/6` e então `10/12`. Compare cada linha com a anterior.', expr: '2*(1/2+1/3)',
        passos: [{ expr: '2*5/6', porque: 'Esta linha está certa: `1/2+1/3=5/6`.' }, { expr: '(2*5)/6', porque: 'O erro está em `10/12`. O 2 multiplica só o numerador: são 2 vezes mais pedaços do mesmo tamanho.' }, { expr: '5/3', porque: 'Simplifique `10/6`.' }],
        erro: 'olhar só o resultado final. O que interessa é a primeira linha que não vale o mesmo que a de cima.', confere: 'compare os tamanhos. `10/12` é igual a `5/6`, então o 2 não teve efeito.' },
      { tipos: ['menos-inteiro'], titulo: 'Tirar 1 de uma fração', enunciado: 'Quanto dá esta conta?', expr: '2/5-1',
        passos: [{ expr: '2/5-5/5', porque: 'Um inteiro tem 5 pedaços de `1/5`.' }, { expr: '-3/5', porque: 'Faltam 3 pedaços: tirou-se mais do que havia.' }],
        erro: 'tirar 1 do numerador e responder `1/5`.', confere: 'some 1 de volta. `-3/5+1=2/5`.' },
      { tipos: ['decimais'], titulo: 'Multiplicar decimais', enunciado: 'Quanto dá este produto?', expr: '1.2*0.4',
        passos: [{ expr: '12/10*4/10', porque: 'Cada número tem uma casa, ou seja, são décimos.' }, { expr: '48/100', porque: 'Décimos vezes décimos são centésimos.' }, { expr: '0.48', porque: 'Duas casas depois da vírgula.' }],
        erro: 'responder 4,8, que é maior que 1,2. Tomar 0,4 de um número precisa dar menos que ele.', confere: 'estime. Metade de 1,2 é 0,6, e 0,4 é um pouco menos que a metade.' },
      { tipos: ['custo-medio'], titulo: 'Repartir um custo fixo', enunciado: 'Um lote de 40 unidades tem R$ 100 de custo fixo e R$ 3 por unidade. Qual é o custo médio?', expr: '(100+3*40)/40',
        passos: [{ expr: '100/40+3', porque: 'Os dois custos são repartidos por 40. Os R$ 3 já eram de cada unidade.' }, { expr: '2.5+3', porque: 'Cada unidade carrega R$ 2,50 do custo fixo.' }, { expr: '5.5', porque: 'Custo médio de R$ 5,50.' }],
        erro: 'somar 100 + 3 e concluir que cada unidade custa R$ 103. O custo fixo é do lote inteiro.', confere: 'multiplique de volta. 40 · 5,50 = 220, e 100 + 120 = 220.' },
    ],
    empresa: { texto: 'O custo fixo é do lote inteiro. Quanto mais unidades, menor a parte dele em cada uma. O custo por unidade não se dilui.', tipos: ['custo-medio'] },
    calculo: { titulo: 'Frações que voltam em Cálculo 1', texto: 'Você ainda não precisa saber derivar. Em Cálculo 1, é comum medir quanto uma expressão muda e dividir pela distância percorrida. Com `3/x`, isso vira só conta de frações. As divisões existem quando x, x + h e h são diferentes de zero.',
      etapas: [{ expr: '3/(x+h)-3/x', texto: 'Quanto `3/x` mudou quando x andou h. Exige x ≠ 0 e x + h ≠ 0.' }, { expr: '(-3*h)/(x*(x+h))', texto: 'A mesma diferença com denominador comum.' }, { expr: '((-3*h)/(x*(x+h)))/h', texto: 'A mudança dividida pela distância h, com h ≠ 0.' }, { expr: '(-3)/(x*(x+h))', texto: 'O fator h está em cima e embaixo. Como h ≠ 0, ele pode ser cancelado.' }],
      fim: 'A manipulação com letras vem no módulo de Álgebra. No treino daqui, os mesmos passos aparecem com números.', tipo: 'proximo-passo', nivel: 2 },
  });
})(globalThis.NEXO);
