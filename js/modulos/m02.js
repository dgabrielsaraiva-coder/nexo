// Módulo 2: frações e decimais.
(function (NEXO) {
  'use strict';
  const { mdc, fr, paraExpr, reais } = NEXO.num, { faixa, f, t, sortear, opcoes, conceitual, acharErro } = NEXO.comum;
  const mmc = (a, b) => a * b / mdc(a, b);
  // Fração própria e irredutível, com denominador até M.
  const propria = (s, M) => sortear(() => [s.inteiro(1, M - 1), s.inteiro(2, M)], ([a, b]) => a < b && mdc(a, b) === 1);

  const somar = {
    id: 'somar', nome: 'Somar e subtrair frações', formato: 'numero', rapido: true, segundos: 14,
    gerar(s, nivel) {
      const M = faixa(nivel, 6, 8, 12), [[a, b], [c, d]] = sortear(() => [propria(s, M), propria(s, M)], ([[a, b], [c, d]]) => b !== d && mmc(b, d) <= faixa(nivel, 12, 24, 40) && a * d !== c * b);
      const k = s.real() < 0.5 ? 1 : -1, op = k > 0 ? '+' : '-', m = mmc(b, d), x = a * m / b, y = c * m / d;
      return {
        enunciado: 'Quanto dá? Responda em fração.', expr: `${a}/${b}${op}${c}/${d}`, resposta: fr(x + k * y, m),
        erros: [
          ...(b + k * d !== 0 ? [{ valor: fr(a + k * c, b + k * d), titulo: `Os denominadores foram ${k > 0 ? 'somados' : 'subtraídos'}`, porque: `O denominador diz o tamanho do pedaço. Pedaços de \`1/${b}\` e de \`1/${d}\` têm tamanhos diferentes. Primeiro escreva os dois com pedaços iguais.` }] : []),
          { valor: fr(a + k * c, m), titulo: 'Só o denominador mudou', porque: `Ao trocar os pedaços por outros menores, a quantidade deles aumenta. \`${a}/${b}\` vira \`${x}/${m}\`, e não \`${a}/${m}\`.` },
        ],
        dicas: ['Só dá para juntar pedaços do mesmo tamanho.', `Procure um número que seja múltiplo de ${b} e de ${d}.`, `Use ${m} como denominador: \`${a}/${b}=${x}/${m}\` e \`${c}/${d}=${y}/${m}\`.`],
        passos: [{ expr: `${x}/${m}${op}${y}/${m}`, porque: `Os dois passam a ser contados em pedaços de \`1/${m}\`.` }, { expr: f(x + k * y, m), porque: 'Com pedaços iguais, basta juntar as quantidades e simplificar, se der.' }],
      };
    },
  };

  const multiplicar = {
    id: 'multiplicar', nome: 'Multiplicar e dividir frações', formato: 'numero', rapido: true, segundos: 12,
    gerar(s, nivel) {
      const M = faixa(nivel, 5, 7, 9), [a, b] = propria(s, M), [c, d] = propria(s, M), div = s.real() < 0.5;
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
        dicas: div ? ['Pense: quantas vezes a segunda fração cabe na primeira?', 'Dividir por uma fração é multiplicar pelo inverso dela.', `O inverso de \`${c}/${d}\` é \`${d}/${c}\`.`] : [`O ponto pode ser lido como "de": \`${a}/${b}\` de \`${c}/${d}\`.`, 'Aqui não é preciso denominador comum.', 'Multiplique os de cima entre si e os de baixo entre si.'],
        passos: [...(div ? [{ expr: `${a}/${b}*${d}/${c}`, porque: 'Dividir por uma fração é multiplicar pelo inverso dela.' }] : []), { expr: div ? `(${a}*${d})/(${b}*${c})` : `(${a}*${c})/(${b}*${d})`, porque: 'Numerador com numerador, denominador com denominador.' }, { expr: paraExpr(r), porque: 'Calcule e simplifique, se der.' }],
      };
    },
  };

  const menosUm = {
    id: 'menos-inteiro', nome: 'Fração e número inteiro', formato: 'numero', rapido: true, segundos: 8,
    gerar(s, nivel) {
      const M = faixa(nivel, 5, 7, 9), b = s.inteiro(2, M), a = sortear(() => s.inteiro(nivel === 1 ? 1 : -M, M), (v) => v !== 0 && mdc(v, b) === 1), n = nivel === 1 ? 1 : s.inteiro(1, 3);
      return {
        enunciado: 'Quanto dá? Responda em fração.', expr: `${a}/${b}-${n}`, resposta: fr(a - n * b, b),
        erros: [{ valor: fr(a - n, b), titulo: 'O inteiro entrou direto no numerador', porque: `O ${n} vale \`${n * b}/${b}\`, porque cada inteiro tem ${b} pedaços de \`1/${b}\`.` }, { valor: fr(n * b - a, b), titulo: 'A ordem da subtração se inverteu', porque: `Você está tirando ${n} de \`${a}/${b}\`. O resultado fica abaixo de zero quando se tira mais do que havia.` }],
        dicas: ['Escreva o inteiro como fração, com o mesmo denominador.', `Em 1 inteiro há ${b} pedaços de \`1/${b}\`.`, `Troque ${n} por \`${n * b}/${b}\`.`],
        passos: [{ expr: `${a}/${b}-${n * b}/${b}`, porque: `${n} ${n === 1 ? 'inteiro tem' : 'inteiros têm'} ${n * b} pedaços de \`1/${b}\`.` }, { expr: f(a - n * b, b), porque: 'Agora subtraia os numeradores.' }],
      };
    },
  };

  const decimais = {
    id: 'decimais', nome: 'Contas com decimais', formato: 'numero', rapido: true, segundos: 9,
    gerar(s, nivel) {
      const div = s.real() < 0.4, dec = (v, c) => paraExpr(fr(v, 10 ** c), true), ca = faixa(nivel, 1, 1, 2);
      if (div) {
        const q = s.inteiro(2, faixa(nivel, 9, 15, 25)), b = s.inteiro(2, 9), a = q * b;
        return {
          enunciado: 'Quanto dá?', expr: `${dec(a, ca)}:${dec(b, ca)}`, resposta: q,
          erros: [{ valor: fr(q, 10 ** ca), titulo: 'A vírgula ficou no resultado', porque: `Os dois números foram divididos por ${10 ** ca}. Como a mudança é igual nos dois, ela não altera quantas vezes um cabe no outro.` }],
          dicas: [`Pergunte: quantas vezes ${t(dec(b, ca))} cabe em ${t(dec(a, ca))}?`, 'Multiplicar os dois números pelo mesmo valor não muda a divisão.', `A conta é a mesma que ${a} ÷ ${b}.`],
          passos: [{ expr: `${a}:${b}`, porque: `Os dois foram multiplicados por ${10 ** ca}, e a divisão continua igual.` }, { expr: String(q), porque: `${b} cabe ${q} vezes em ${a}.` }],
        };
      }
      const a = sortear(() => s.inteiro(2, faixa(nivel, 9, 15, 25)), (v) => v % 10), b = s.inteiro(2, 9), r = fr(a * b, 10 ** (ca + 1));
      return {
        enunciado: 'Quanto dá? Responda com vírgula ou em fração.', expr: `${dec(a, ca)}*${dec(b, 1)}`, resposta: r, decimal: true,
        erros: [{ valor: fr(a * b, 10 ** ca), titulo: 'Faltou uma casa depois da vírgula', porque: `${t(dec(b, 1))} são ${b} décimos. Tomar só ${b} décimos de um número dá menos que o próprio número.` }, { valor: fr(a * b, 10 ** (ca + 2)), titulo: 'Sobrou uma casa depois da vírgula', porque: 'Conte as casas decimais dos dois fatores. O resultado tem a soma delas.' }],
        dicas: ['Primeiro ignore as vírgulas e multiplique.', `${a}·${b} = ${a * b}.`, `Agora devolva ${ca + 1} casas depois da vírgula.`],
        passos: [{ expr: `(${a}*${b})/${10 ** (ca + 1)}`, porque: 'Cada casa decimal é uma divisão por 10.' }, { expr: paraExpr(r, true), porque: 'Divida deslocando a vírgula.' }],
      };
    },
  };

  const equivalente = {
    id: 'equivalente', nome: 'A mesma quantidade, outra escrita', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const [a, b] = sortear(() => propria(s, faixa(nivel, 5, 7, 9)), ([a, b]) => a > 1 || b > 2), k = s.inteiro(2, faixa(nivel, 4, 6, 9)), ida = nivel === 1 || s.real() < 0.5;
      const x = ida ? a : a * k, y = ida ? b : b * k;
      return {
        enunciado: 'Qual destas frações vale o mesmo?', expr: `${x}/${y}`,
        opcoes: opcoes(ida ? `${a * k}/${b * k}` : `${a}/${b}`, [
          [ida ? `${a + k}/${b + k}` : `${a * k - k}/${b * k - k}`, ida ? 'O mesmo número foi somado em cima e embaixo' : 'O mesmo número foi subtraído em cima e embaixo', 'Somar ou subtrair muda a proporção. Só multiplicar ou dividir os dois pelo mesmo número mantém o valor.'],
          [ida ? `${a * k}/${b}` : `${a}/${b * k}`, 'Só um dos números mudou', 'Se os pedaços ficam menores, é preciso ter mais deles. Os dois números precisam mudar juntos.'],
          [`${y}/${x}`, 'A fração foi invertida', 'Trocar os lugares muda o valor. Uma é menor que 1 e a outra é maior.'],
        ]),
        dicas: ['Imagine a mesma barra cortada em mais ou em menos pedaços.', 'Multiplicar ou dividir em cima e embaixo pelo mesmo número não altera o valor.', `Procure o número que leva ${x} e ${y} ao novo par.`],
        passos: [{ expr: ida ? `(${a}*${k})/(${b}*${k})` : `(${a * k}:${k})/(${b * k}:${k})`, porque: 'A mudança em cima compensa a mudança embaixo.' }],
      };
    },
  };

  const composta = {
    id: 'fracao-de-fracao', nome: 'Fração dentro de fração', formato: 'numero', rapido: false,
    gerar(s, nivel) {
      const [a, b] = propria(s, faixa(nivel, 5, 7, 9)), c = s.inteiro(2, faixa(nivel, 5, 7, 9)), emCima = nivel < 3 ? s.real() < 0.5 : false, d = nivel === 3 ? sortear(() => s.inteiro(2, 9), (v) => v !== c) : 1;
      if (emCima) return {
        enunciado: 'Escreva como uma fração simples.', expr: `(${a}/${b})/${c}`, resposta: fr(a, b * c),
        erros: [{ valor: fr(a * c, b), titulo: `O ${c} foi para o numerador`, porque: `Dividir \`${a}/${b}\` por ${c} deixa o valor menor. Por isso o ${c} se junta ao denominador.` }],
        dicas: ['O traço maior é a última divisão a ser feita.', `Você tem \`${a}/${b}\` e vai repartir por ${c}.`, `Repartir por ${c} é multiplicar por \`1/${c}\`.`],
        passos: [{ expr: `${a}/${b}*1/${c}`, porque: `Dividir por ${c} é multiplicar por \`1/${c}\`.` }, { expr: f(a, b * c), porque: 'Multiplique e simplifique, se der.' }],
      };
      const num = d === 1 ? String(c) : `${c}/${d}`, r = fr(c * b, d * a);
      return {
        enunciado: 'Escreva como uma fração simples ou um inteiro.', expr: `(${num})/(${a}/${b})`, resposta: r,
        erros: [{ valor: fr(c * a, d * b), titulo: 'O divisor não foi invertido', porque: `Dividir por \`${a}/${b}\` é multiplicar por \`${b}/${a}\`.` }, { valor: fr(c, d * a * b), titulo: 'O traço maior mudou de lugar', porque: `\`${num}\` está sendo dividido por toda a fração \`${a}/${b}\`, e não por ${a} e depois por ${b}.` }],
        dicas: ['O traço maior é a última divisão a ser feita.', `Leia assim: \`${num}\` dividido por \`${a}/${b}\`.`, `Multiplique pelo inverso, \`${b}/${a}\`.`],
        passos: [{ expr: `${num}*${b}/${a}`, porque: 'Dividir por uma fração é multiplicar pelo inverso dela.' }, { expr: paraExpr(r), porque: 'Multiplique e simplifique, se der.' }],
      };
    },
  };

  const passo = {
    id: 'proximo-passo', nome: 'Só o próximo passo: frações da derivada', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const k = s.inteiro(2, 9);
      if (nivel === 1) { // expoente depois de derivar
        const [a, b] = sortear(() => [s.inteiro(1, 7), s.inteiro(2, 5)], ([a, b]) => mdc(a, b) === 1);
        return { enunciado: `A regra da potência manda tirar 1 do expoente. Aqui o expoente é \`${a}/${b}\`. Qual é o novo expoente?`, expr: `${a}/${b}-1`, calculo: true,
          opcoes: opcoes(f(a - b, b), [[`${a - 1}/${b}`, 'O 1 saiu direto do numerador', `Em 1 inteiro há ${b} pedaços de \`1/${b}\`. Tire ${b} do numerador, e não 1.`], [f(b - a, b), 'A ordem da subtração se inverteu', `É o 1 que sai de \`${a}/${b}\`, e não o contrário.`], [`${a}/${b - 1}`, 'O 1 saiu do denominador', 'O denominador diz o tamanho dos pedaços. Tirar 1 do valor não muda esse tamanho.']].filter(([x]) => !/\/1$|^0\//.test(x))),
          dicas: ['Escreva 1 como fração.', `\`1=${b}/${b}\`.`, `Calcule \`(${a}-${b})/${b}\`.`], passos: [{ expr: `${a}/${b}-${b}/${b}`, porque: 'O mesmo denominador permite subtrair.' }, { expr: f(a - b, b), porque: 'Subtraia os numeradores.' }] };
      }
      if (nivel === 2) return {
        enunciado: `Na derivada de \`${k}/x\`, falta juntar as duas frações do numerador. Qual é o próximo passo?`, expr: `${k}/(x+h)-${k}/x`, calculo: true,
        opcoes: opcoes(`(${k}*x-${k}*(x+h))/(x*(x+h))`, [
          [`(${k}-${k})/(x+h-x)`, 'Os denominadores foram subtraídos', 'Os pedaços têm tamanhos diferentes. É preciso um denominador comum antes de subtrair.'],
          [`(${k}*(x+h)-${k}*x)/(x*(x+h))`, 'Os numeradores trocaram de lugar', `A primeira fração tem x + h embaixo. Para chegar a x(x + h), ela é multiplicada por x, e não por x + h.`],
          [`(${k}-${k})/(x*(x+h))`, 'Só o denominador mudou', 'Quando o denominador é multiplicado, o numerador da mesma fração também precisa ser.']]),
        dicas: ['As frações têm denominadores diferentes.', 'Um denominador comum é o produto x(x + h).', 'Multiplique cada numerador pelo que faltava no denominador dele.'],
        passos: [{ expr: `(${k}*x)/(x*(x+h))-(${k}*(x+h))/(x*(x+h))`, porque: 'Cada fração recebe o fator que faltava, em cima e embaixo.' }, { expr: `(${k}*x-${k}*(x+h))/(x*(x+h))`, porque: 'Com o mesmo denominador, junte os numeradores.' }],
      };
      return {
        enunciado: `Na derivada de \`${k}/x\`, falta dividir por h. Qual é o próximo passo?`, expr: `((-${k}*h)/(x*(x+h)))/h`, calculo: true,
        opcoes: opcoes(`(-${k})/(x*(x+h))`, [
          [`(-${k}*h^2)/(x*(x+h))`, 'O h foi multiplicado em cima', 'Dividir por h é multiplicar por `1/h`. O h vai para baixo e se cancela com o de cima.'],
          [`(-${k})/(x*(x+1))`, 'O h foi cancelado dentro da soma', 'O h de x + h é uma parcela, e não um fator. Só se cancela o que multiplica tudo.'],
          [`${k}/(x*(x+h))`, 'O sinal se perdeu', 'O menos do numerador não foi cancelado com nada. Ele continua.']]),
        dicas: ['Dividir por h é multiplicar por `1/h`.', 'O h aparece como fator em cima e embaixo.', 'Cancele só o h que multiplica todo o numerador.'],
        passos: [{ expr: `(-${k}*h)/(x*(x+h)*h)`, porque: 'O h que divide se junta ao denominador.' }, { expr: `(-${k})/(x*(x+h))`, porque: 'O fator h se cancela, porque h é diferente de zero.' }],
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
        titulo: 'O inteiro multiplicou em cima e embaixo', porque: `Multiplicar os dois por ${n} não muda a fração. Ter ${n} vezes mais pedaços do mesmo tamanho muda só o numerador.` }),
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
      const r = fr(F + v * q, q);
      return { enunciado: `Para produzir ${q} unidades, a empresa gasta ${reais(F)} fixos e mais ${reais(v)} por unidade. Qual é o custo médio de cada unidade?`, dados: { F, v, q }, unidade: 'R$', resposta: r, decimal: true,
        erros: [{ valor: F + v, titulo: 'O custo fixo não foi repartido', porque: `Os ${reais(F)} são do lote inteiro. Cada unidade carrega \`${F}/${q}\`.` }, { valor: fr(F, q), titulo: 'Faltou o custo por unidade', porque: `\`${F}/${q}\` é só a parte fixa. Cada unidade também custa ${reais(v)}.` }, { valor: F + v * q, titulo: 'Esse é o custo total', porque: `O custo médio reparte o total pelas ${q} unidades.` }],
        dicas: ['Custo médio é o custo total dividido pela quantidade.', `O custo total é ${reais(F)} mais ${q} vezes ${reais(v)}.`, `Divida ${reais(F + v * q)} por ${q}.`],
        passos: [{ expr: `(${F}+${v}*${q})/${q}`, porque: 'Total repartido por todas as unidades.' }, { expr: `${F}/${q}+${v}`, porque: 'A parte fixa se dilui. A parte por unidade continua igual.' }, { expr: paraExpr(r, true), porque: 'Custo médio de cada unidade.' }] };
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
    tipos: [somar, multiplicar, menosUm, decimais, equivalente, composta, passo, erro, custoMedio, porque],
    entender: [
      { titulo: 'Só se juntam pedaços iguais', texto: 'O denominador diz em quantas partes o inteiro foi cortado. O numerador diz quantas partes você tem. Meio e um terço não se somam direto, porque os pedaços têm tamanhos diferentes. É preciso cortar as duas barras do mesmo jeito.',
        objeto: 'barras', dados: { a: 1, b: 2, c: 1, d: 3, max: 12, inicial: 1 }, experimente: 'Mude o número de cortes até as duas partes pintadas terminarem exatamente em um corte.', regra: '`1/2+1/3=3/6+2/6`' },
      { titulo: 'Dividir é perguntar quantas vezes cabe', texto: 'Três pizzas divididas em porções de meia pizza dão mais que três porções. Quanto menor a porção, mais porções cabem. Por isso, dividir por `1/4` é o mesmo que multiplicar por 4.',
        objeto: 'porcoes', dados: { inteiros: 3, max: 6, inicial: 2 }, experimente: 'Diminua a porção e acompanhe a quantidade de porções.', regra: '`3:(1/4)=3*4`' },
      { titulo: 'Por que não se divide por zero', texto: 'Dividir 6 por um número é procurar quem, multiplicado por ele, dá 6. Veja o que acontece quando o divisor vai encolhendo.',
        objeto: 'sequencia', dados: { rotulo: 'Divisor', itens: [['6:3=2', 'Porque 2·3 = 6.'], ['6:1=6', 'Porque 6·1 = 6.'], ['6:0.5=12', 'Porque 12·0,5 = 6.'], ['6:0.1=60', 'O divisor encolhe e o resultado cresce.'], ['6:0.001=6000', 'Cresce sem parar.'], ['6:0', 'Nenhum número multiplicado por 0 dá 6. A conta não tem resultado.']] }, experimente: 'Vá até o fim e tente encontrar um número que, vezes zero, dê 6.' },
      { titulo: 'Decimal é uma fração escrita de outro jeito', texto: '0,3 são 3 décimos e 0,2 são 2 décimos. Um décimo de um décimo é um centésimo. Por isso 0,3·0,2 dá 6 centésimos, e não 6 décimos.',
        objeto: 'alternar', dados: { opcoes: [
          { expr: '0.3*0.2', passos: ['0.3*0.2', '3/10*2/10', '6/100', '0.06'], texto: 'Décimos vezes décimos são centésimos: duas casas depois da vírgula.' },
          { expr: '0.3+0.2', passos: ['0.3+0.2', '3/10+2/10', '5/10', '0.5'], texto: 'Na soma, os pedaços já são iguais. O tamanho deles não muda.' }] }, experimente: 'Compare a multiplicação com a soma. Em qual delas o tamanho do pedaço muda?' },
    ],
    exemplos: [
      { tipos: ['somar', 'equivalente'], titulo: 'Somar com denominadores diferentes', enunciado: 'Quanto dá esta soma?', expr: '3/4+1/6',
        passos: [{ expr: '9/12+2/12', porque: '12 é múltiplo de 4 e de 6. Cada quarto vira 3 pedaços, e cada sexto vira 2.' }, { expr: '11/12', porque: 'Agora os pedaços são iguais, então basta contar.' }],
        erro: 'somar em cima e embaixo e chegar a `4/10`, que é menor que `3/4`. Uma soma de positivos não pode diminuir.', confere: 'estime. `3/4` é 0,75, e `1/6` é cerca de 0,17. A soma fica perto de 0,92, que combina com `11/12`.' },
      { tipos: ['multiplicar', 'fracao-de-fracao'], titulo: 'Dividir por uma fração', enunciado: 'Quanto dá esta divisão?', expr: '(2/3)/(4/5)',
        passos: [{ expr: '2/3*5/4', porque: 'Dividir por `4/5` é multiplicar pelo inverso, `5/4`.' }, { expr: '10/12', porque: 'Numerador com numerador, denominador com denominador.' }, { expr: '5/6', porque: 'Divida os dois por 2 para simplificar.' }],
        erro: 'inverter a primeira fração. Ela é a quantidade que está sendo repartida.', confere: 'multiplique de volta. `5/6*4/5=2/3`.' },
      { tipos: ['menos-inteiro', 'proximo-passo'], titulo: 'Tirar 1 de uma fração', enunciado: 'Quanto dá esta conta?', expr: '2/5-1',
        passos: [{ expr: '2/5-5/5', porque: 'Um inteiro tem 5 pedaços de `1/5`.' }, { expr: '-3/5', porque: 'Faltam 3 pedaços: tirou-se mais do que havia.' }],
        erro: 'tirar 1 do numerador e responder `1/5`.', confere: 'some 1 de volta. `-3/5+1=2/5`.' },
      { tipos: ['decimais'], titulo: 'Multiplicar decimais', enunciado: 'Quanto dá este produto?', expr: '1.2*0.4',
        passos: [{ expr: '12/10*4/10', porque: 'Cada número tem uma casa, ou seja, são décimos.' }, { expr: '48/100', porque: 'Décimos vezes décimos são centésimos.' }, { expr: '0.48', porque: 'Duas casas depois da vírgula.' }],
        erro: 'responder 4,8, que é maior que 1,2. Tomar 0,4 de um número precisa dar menos que ele.', confere: 'estime. Metade de 1,2 é 0,6, e 0,4 é um pouco menos que a metade.' },
      { tipos: ['custo-medio', 'achar-erro', 'por-que'], titulo: 'Repartir um custo fixo', enunciado: 'Um lote de 40 unidades tem R$ 100 de custo fixo e R$ 3 por unidade. Qual é o custo médio?', expr: '(100+3*40)/40',
        passos: [{ expr: '100/40+3', porque: 'Os dois custos são repartidos por 40. Os R$ 3 já eram de cada unidade.' }, { expr: '2.5+3', porque: 'Cada unidade carrega R$ 2,50 do custo fixo.' }, { expr: '5.5', porque: 'Custo médio de R$ 5,50.' }],
        erro: 'somar 100 + 3 e concluir que cada unidade custa R$ 103. O custo fixo é do lote inteiro.', confere: 'multiplique de volta. 40 · 5,50 = 220, e 100 + 120 = 220.' },
    ],
    empresa: { texto: 'O custo fixo é do lote inteiro. Quanto mais unidades, menor a parte dele em cada uma. O custo por unidade não se dilui.', tipos: ['custo-medio'] },
    calculo: { titulo: 'Derivar uma fração', expr: '((-3*h)/(x*(x+h)))/h', texto: 'Este é o meio do caminho na derivada de `3/x`. Não há nada de novo aqui, só uma fração dentro de outra. Dividir por h é multiplicar por `1/h`, e o fator h se cancela. Também é preciso saber que `1/2-1=-1/2` para derivar uma raiz.', tipo: 'proximo-passo', nivel: 2 },
  });
})(globalThis.NEXO);
