// Módulo 3: potências e raízes.
(function (NEXO) {
  'use strict';
  const { mdc, fr, paraExpr, reais } = NEXO.num, { p, faixa, f, sortear, opcoes, conceitual, acharErro } = NEXO.comum;
  const e = (n, d = 1) => { const x = f(n, d); return /^\d+$/.test(x) ? x : `(${x})`; }; // expoente pronto para vir depois de ^
  const bases = ['x', 'a', 'b'];

  const mesmaBase = {
    id: 'mesma-base', nome: 'Juntar potências de mesma base', formato: 'numero', rapido: true, segundos: 8,
    gerar(s, nivel) {
      const x = s.um(bases), caso = s.um(faixa(nivel, ['vezes'], ['vezes', 'dividir', 'elevar'], ['vezes', 'dividir', 'elevar', 'fracao'])), a = s.inteiro(2, faixa(nivel, 6, 8, 9)), b = sortear(() => s.inteiro(2, faixa(nivel, 6, 8, 9)), (v) => v !== a && a * v !== a + v);
      const comum = { enunciado: 'Qual é o valor de n?', incognita: 'n' };
      if (caso === 'vezes') return { ...comum, expr: `${x}^${a}*${x}^${b}=${x}^n`, resposta: a + b,
        erros: [{ valor: a * b, titulo: 'Os expoentes foram multiplicados', porque: `São ${a} fatores ${x} seguidos de mais ${b} fatores ${x}. Ao todo, ${a} + ${b} fatores.` }],
        dicas: ['Escreva as potências por extenso, como multiplicações.', `Na primeira há ${a} fatores ${x}. Quantos há na segunda?`, 'Conte todos os fatores juntos.'],
        passos: [{ expr: `${x}^${a}*${x}^${b}=${x}^(${a}+${b})`, porque: 'O expoente conta fatores. Ao multiplicar, os fatores se juntam.' }] };
      if (caso === 'dividir') return { ...comum, expr: `${x}^${a}/${x}^${b}=${x}^n`, resposta: a - b,
        erros: [{ valor: b - a, titulo: 'A ordem da subtração se inverteu', porque: `Os ${b} fatores de baixo cancelam fatores de cima. Sobra ${a} − ${b}. Um expoente negativo indica que sobrou embaixo.` }, { valor: a + b, titulo: 'Os expoentes foram somados', porque: 'Na divisão, os fatores de baixo cancelam os de cima. Por isso o expoente diminui.' }, { valor: fr(a, b), titulo: 'Os expoentes foram divididos', porque: 'A divisão é entre as potências. Nos expoentes, ela aparece como subtração.' }],
        dicas: ['Escreva os fatores em cima e embaixo.', 'Cada fator de baixo cancela um de cima.', `Calcule ${a} − ${b}.`],
        passos: [{ expr: `${x}^${a}/${x}^${b}=${x}^(${a}-${b})`, porque: 'Cada fator cancelado tira 1 do expoente.' }] };
      if (caso === 'elevar') return { ...comum, expr: `(${x}^${a})^${b}=${x}^n`, resposta: a * b,
        erros: [{ valor: a + b, titulo: 'Os expoentes foram somados', porque: `Aqui ${x}${sup(a)} se repete ${b} vezes. São ${b} grupos de ${a} fatores.` }, { valor: a ** b, titulo: 'O expoente foi elevado ao outro', porque: `São ${b} grupos com ${a} fatores em cada um: ${a}·${b}.` }],
        dicas: [`O expoente de fora repete ${x}${sup(a)}.`, `Escreva ${x}${sup(a)} ${b} vezes, uma ao lado da outra.`, `São ${b} grupos de ${a} fatores.`],
        passos: [{ expr: `(${x}^${a})^${b}=${x}^(${a}*${b})`, porque: 'Grupos iguais de fatores: multiplique.' }] };
      const k = s.inteiro(1, 3), [m, d] = sortear(() => [s.inteiro(1, 5), s.inteiro(2, 4)], ([m, d]) => mdc(m, d) === 1 && m * k !== m + k * d);
      return { ...comum, expr: `${x}^${e(m, d)}*${x}${k === 1 ? '' : '^' + k}=${x}^n`, resposta: fr(m + k * d, d),
        erros: [{ valor: fr(m * k, d), titulo: k === 1 ? `O ${x} sozinho foi ignorado` : 'Os expoentes foram multiplicados', porque: k === 1 ? `${x} sozinho é ${x}¹. Ele acrescenta 1 ao expoente.` : 'Na multiplicação de mesma base, os expoentes se somam, também quando são frações.' }],
        dicas: ['A regra é a mesma dos expoentes inteiros.', k === 1 ? `${x} sozinho tem expoente 1.` : 'Some os expoentes.', `Calcule \`${m}/${d}+${k}\`.`],
        passos: [{ expr: `${x}^${e(m, d)}*${x}${k === 1 ? '' : '^' + k}=${x}^(${m}/${d}+${k})`, porque: 'Multiplicar potências de mesma base soma os expoentes.' }] };
    },
  };
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = (n) => String(n).replace(/\d/g, (d) => SUP[d]).replace('-', '⁻');

  const negativo = {
    id: 'expoente-negativo', nome: 'Expoente zero e negativo', formato: 'numero', rapido: true, segundos: 8,
    gerar(s, nivel) {
      const zero = nivel > 1 && s.real() < 0.2, b = s.inteiro(2, faixa(nivel, 5, 6, 10)), n = zero ? 0 : s.inteiro(1, b > 5 ? 2 : 3), frac = nivel === 3 && !zero && s.real() < 0.5;
      if (zero) { const k = s.inteiro(2, 9); return { enunciado: 'Quanto dá?', expr: `${k}*${b}^0`, resposta: k, erros: [{ valor: 0, titulo: 'O expoente zero não zera a potência', porque: `De ${b}² para ${b}¹ e para ${b}⁰, cada passo divide por ${b}. O passo depois de ${b} é 1.` }, { valor: k * b, titulo: 'O expoente zero foi ignorado', porque: `${b}⁰ vale 1, e não ${b}.` }],
        dicas: [`Veja a sequência ${b}³, ${b}², ${b}¹ e ${b}⁰.`, `A cada passo, o valor é dividido por ${b}.`, `${b} ÷ ${b} = 1.`], passos: [{ expr: `${k}*1`, porque: `${b}⁰ = 1, porque ${b} é diferente de zero.` }, { expr: String(k), porque: 'Multiplicar por 1 não altera.' }] }; }
      if (frac) { const c = sortear(() => s.inteiro(2, 6), (v) => v !== b && mdc(v, b) === 1); return { enunciado: 'Quanto dá?', expr: `(${b}/${c})^(-${n})`, resposta: fr(c ** n, b ** n), erros: [{ valor: fr(b ** n, c ** n), titulo: 'O sinal do expoente foi ignorado', porque: 'O expoente negativo pede o inverso da fração.' }, { valor: fr(-(b ** n), c ** n), titulo: 'O sinal foi para o resultado', porque: 'O expoente negativo inverte a fração. Ele não deixa o número negativo.' }],
        dicas: ['Expoente negativo pede o inverso.', `O inverso de \`${b}/${c}\` é \`${c}/${b}\`.`, `Eleve \`${c}/${b}\` a ${n}.`], passos: [{ expr: `(${c}/${b})^${n}`, porque: 'O sinal negativo do expoente inverte a fração.' }, { expr: f(c ** n, b ** n), porque: 'O expoente vale para cima e para baixo.' }] }; }
      return { enunciado: 'Quanto dá? Responda em fração.', expr: `${b}^(-${n})`, resposta: fr(1, b ** n),
        erros: [{ valor: -(b ** n), titulo: 'O sinal foi para o resultado', porque: `Expoente negativo indica divisão, e não número negativo. Depois de ${b}⁰ = 1, a sequência continua dividindo por ${b}.` }, { valor: -b * n, titulo: 'A base foi multiplicada pelo expoente', porque: `O expoente conta quantas vezes ${b} divide o 1, e não um fator a mais.` }],
        dicas: [`Continue a sequência ${b}², ${b}¹, ${b}⁰.`, `A cada passo, divida por ${b}.`, `${b}⁻¹ é \`1/${b}\`.`],
        passos: [{ expr: `1/${b}^${n}`, porque: `São ${n} ${n === 1 ? 'divisão' : 'divisões'} por ${b} a partir de 1.` }, ...(n > 1 ? [{ expr: `1/${b ** n}`, porque: 'Calcule a potência de baixo.' }] : [])] };
    },
  };

  const fracionario = {
    id: 'expoente-fracao', nome: 'Raízes e expoentes fracionários', formato: 'numero', rapido: true, segundos: 10,
    gerar(s, nivel) {
      const d = s.um([2, 2, 3]), r = d === 2 ? s.inteiro(3, faixa(nivel, 10, 10, 12)) : s.inteiro(2, faixa(nivel, 4, 5, 5)), A = r ** d, raiz = d === 2 ? 'raiz' : 'raiz3';
      const m = nivel === 1 ? 1 : sortear(() => s.inteiro(1, 4), (v) => mdc(v, d) === 1 && r ** v <= 1000), neg = nivel === 3 && s.real() < 0.5, v = r ** m;
      if (m === 1 && !neg && s.real() < 0.5) return { enunciado: 'Quanto dá?', expr: `${raiz}(${A})`, resposta: r, erros: [{ valor: fr(A, d), titulo: `O número foi dividido por ${d}`, porque: `A raiz pergunta que número, multiplicado por ele mesmo${d === 3 ? ' três vezes' : ''}, dá ${A}. Não é uma divisão.` }], dicas: [`Procure um número que, elevado a ${d}, dê ${A}.`, `Teste ${r - 1}: ${(r - 1) ** d}.`, `Agora teste ${r}.`], passos: [{ expr: `${raiz}(${r}^${d})`, porque: `${A} é ${r} elevado a ${d}.` }, { expr: String(r), porque: 'A raiz desfaz a potência.' }] };
      return {
        enunciado: 'Quanto dá?', expr: `${A}^(${neg ? '-' : ''}${m}/${d})`, resposta: neg ? fr(1, v) : v,
        erros: [{ valor: fr((neg ? -1 : 1) * A * m, d), titulo: 'A base foi multiplicada pelo expoente', porque: `\`1/${d}\` no expoente pede a raiz ${d === 2 ? 'quadrada' : 'cúbica'}: o número que, elevado a ${d}, dá ${A}.` }, ...(neg ? [{ valor: v, titulo: 'O sinal do expoente foi ignorado', porque: 'O expoente negativo pede o inverso do resultado.' }, { valor: -v, titulo: 'O sinal foi para o resultado', porque: 'Expoente negativo inverte. Ele não troca o sinal.' }] : m > 1 ? [{ valor: r, titulo: `Faltou elevar a ${m}`, porque: `A raiz dá ${r}. O numerador ${m} ainda pede ${r} elevado a ${m}.` }] : [])],
        dicas: [`O denominador ${d} indica a raiz ${d === 2 ? 'quadrada' : 'cúbica'}.`, `A raiz ${d === 2 ? 'quadrada' : 'cúbica'} de ${A} é ${r}.`, m > 1 ? `Agora eleve ${r} a ${m}.${neg ? ' Depois tome o inverso.' : ''}` : neg ? 'Agora tome o inverso.' : 'Esse já é o resultado.'],
        passos: [{ expr: `(${r}^${d})^(${neg ? '-' : ''}${m}/${d})`, porque: `Escreva ${A} como potência de ${r}.` }, { expr: `${r}^${e(neg ? -m : m)}`, porque: `Os expoentes se multiplicam, e o ${d} se cancela.` }, { expr: neg ? `1/${v}` : String(v), porque: 'Calcule a potência.' }],
      };
    },
  };

  const raizSoma = {
    id: 'raiz-soma', nome: 'Raiz de soma e de produto', formato: 'numero', rapido: false,
    gerar(s, nivel) {
      const trios = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
      if (s.real() < 0.6) {
        const [a, b, c] = s.um(trios.slice(0, faixa(nivel, 2, 4, 5))), k = nivel === 3 ? s.inteiro(2, 9) : 0;
        return { enunciado: 'Quanto dá?', expr: `raiz(${a * a}+${b * b})${k ? `+${k}` : ''}`, resposta: c + k,
          erros: [{ valor: a + b + k, titulo: 'A raiz foi repartida na soma', porque: `${a} + ${b} = ${a + b}, e ${a + b}² = ${(a + b) ** 2}, que não é ${c * c}. A raiz não se reparte em somas.` }],
          dicas: ['A raiz vale para tudo o que está debaixo dela.', 'Some primeiro, tire a raiz depois.', `Procure a raiz de ${c * c}.`], passos: [{ expr: `raiz(${c * c})${k ? `+${k}` : ''}`, porque: 'A barra da raiz funciona como um parêntese: some antes.' }, { expr: String(c + k), porque: `${c}² = ${c * c}.` }] };
      }
      const a = s.inteiro(2, faixa(nivel, 5, 7, 9)), b = sortear(() => s.inteiro(2, faixa(nivel, 5, 7, 9)), (v) => v !== a);
      return { enunciado: 'Quanto dá?', expr: `raiz(${a * a}*${b * b})`, resposta: a * b, erros: [{ valor: a + b, titulo: 'As raízes foram somadas', porque: `Entre os números há multiplicação. (${a}·${b})² = ${a * a}·${b * b}.` }],
        dicas: ['No produto, a raiz pode ser repartida.', `Tire a raiz de ${a * a} e a de ${b * b}.`, `Multiplique ${a} por ${b}.`], passos: [{ expr: `raiz(${a * a})*raiz(${b * b})`, porque: 'A raiz de um produto é o produto das raízes, com números positivos.' }, { expr: String(a * b), porque: 'Multiplique os dois lados.' }] };
    },
  };

  const reescrever = {
    id: 'reescrever', nome: 'Reescrever antes de derivar', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const n = s.inteiro(2, 6), k = s.inteiro(2, 9), c = sortear(() => s.inteiro(2, 7), (v) => mdc(v, k) === 1), comum = { enunciado: 'Qual destas escritas tem o mesmo valor? Considere x positivo.', calculo: true };
      const casos = [
        () => ({ ...comum, expr: `1/x^${n}`, opcoes: opcoes(`x^(-${n})`, [[`-x^${n}`, 'O sinal foi para o lugar errado', 'Expoente negativo é diferente de número negativo. Ele indica que a potência está embaixo.'], [`x^(1/${n})`, 'Isso é uma raiz', `\`x^(1/${n})\` é a raiz de índice ${n}. Dividir por x${sup(n)} pede expoente negativo.`]]),
          dicas: [`Quantos fatores x estão embaixo?`, 'Fatores embaixo contam como expoente negativo.', `São ${n} fatores embaixo.`], passos: [{ expr: `x^0/x^${n}`, porque: 'Escreva 1 como x⁰.' }, { expr: `x^(-${n})`, porque: `Subtraia os expoentes: 0 − ${n}.` }] }),
        () => { const cub = s.real() < 0.4, d = cub ? 3 : 2, R = cub ? 'raiz3' : 'raiz'; return { ...comum, expr: `${R}(x)`, opcoes: opcoes(`x^(1/${d})`, [[`x^(-${d})`, 'Isso é uma divisão', `\`x^(-${d})\` vale \`1/x^${d}\`. A raiz pede expoente fracionário.`], [`x/${d}`, `Raiz não é divisão por ${d}`, `A raiz procura o número que, elevado a ${d}, dá x.`]]),
          dicas: [`Que expoente n faz \`(x^n)^${d}\` virar x?`, `É preciso ter n·${d} = 1.`, `Então n é \`1/${d}\`.`], passos: [{ expr: `x^(1/${d})`, porque: `Elevado a ${d}, dá x: \`1/${d}*${d}=1\`.` }] }; },
        () => ({ ...comum, expr: `${k}/(${c}*x^${n})`, opcoes: opcoes(`(${k}/${c})*x^(-${n})`, [[`${k * c}*x^(-${n})`, `O ${c} subiu sem virar divisão`, `O ${c} está embaixo e não tem expoente para trocar. Ele continua dividindo: \`${k}/${c}\`.`], [`(${k}/${c})*x^${n}`, 'O expoente não mudou de sinal', 'O x está embaixo. Ao subir, o expoente troca de sinal.'], [`${k}*(${c}*x)^(-${n})`, `O expoente alcançou o ${c}`, `Em ${c}x${sup(n)}, só o x está elevado a ${n}.`]]),
          dicas: ['Separe os números das letras.', `\`${k}/(${c}*x^${n})\` é \`${k}/${c}\` vezes \`1/x^${n}\`.`, 'Só a potência de x troca o sinal do expoente.'], passos: [{ expr: `${k}/${c}*1/x^${n}`, porque: 'Separe a parte numérica.' }, { expr: `(${k}/${c})*x^(-${n})`, porque: 'Só o x sobe, com o sinal do expoente trocado.' }] }),
        () => ({ ...comum, expr: `${k}/raiz(x)`, opcoes: opcoes(`${k}*x^(-1/2)`, [[`${k}*x^(1/2)`, 'A raiz subiu sem trocar o sinal', 'A raiz está embaixo. O expoente é negativo.'], [`${k}*x^(-2)`, 'A raiz virou quadrado', 'A raiz quadrada é o expoente `1/2`. O expoente 2 é a operação contrária.'], [`(${k}*x)^(-1/2)`, `O expoente alcançou o ${k}`, `O ${k} está em cima e fora da raiz.`]]),
          dicas: ['Troque a raiz por um expoente.', 'A raiz de x é `x^(1/2)`.', 'Ela está embaixo, então o expoente fica negativo.'], passos: [{ expr: `${k}/x^(1/2)`, porque: 'A raiz quadrada é o expoente `1/2`.' }, { expr: `${k}*x^(-1/2)`, porque: 'Ao subir, o expoente troca de sinal.' }] }),
      ];
      return s.um(faixa(nivel, casos.slice(0, 2), casos.slice(0, 3), casos.slice(2)))();
    },
  };

  const alcance = {
    id: 'potencia-de-produto', nome: 'Potência de um grupo', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const a = s.inteiro(2, 5), n = s.inteiro(2, 3), m = s.inteiro(2, 4), comum = { enunciado: 'Qual destas escritas tem o mesmo valor?' };
      if (nivel === 1) return { ...comum, expr: `(${a}*x)^${n}`, opcoes: opcoes(`${a ** n}*x^${n}`, [[`${a}*x^${n}`, `O expoente não chegou ao ${a}`, `O grupo inteiro se repete ${n} vezes. O ${a} também.`], [`${a * n}*x^${n}`, 'O expoente virou multiplicação', `${a} elevado a ${n} é ${a ** n}.`]]), dicas: ['Escreva o grupo por extenso.', `Quantas vezes o ${a} aparece?`, `Calcule ${a}${sup(n)}.`], passos: [{ expr: `${a}^${n}*x^${n}`, porque: 'O expoente vale para cada fator do grupo.' }, { expr: `${a ** n}*x^${n}`, porque: `${a}${sup(n)} = ${a ** n}.` }] };
      const q = nivel === 3, base = q ? `(x^${m}/${a})` : `(${a}*x^${m})`, cheio = q ? `x^${m * n}/${a ** n}` : `${a ** n}*x^${m * n}`;
      return { ...comum, expr: `${base}^${n}`, opcoes: opcoes(cheio, [[q ? `x^${m + n}/${a ** n}` : `${a ** n}*x^${m + n}`, 'Os expoentes foram somados', `x${sup(m)} se repete ${n} vezes. São ${n} grupos de ${m} fatores.`], [q ? `x^${m * n}/${a}` : `${a}*x^${m * n}`, `O expoente não chegou ao ${a}`, `O ${a} faz parte do grupo e também se repete.`], [q ? `x^${m * n}/${a * n}` : `${a * n}*x^${m * n}`, 'O expoente virou multiplicação', `${a}${sup(n)} = ${a ** n}.`]]),
        dicas: [q ? 'O expoente vale para cima e para baixo.' : 'O expoente vale para os dois fatores.', `Quantos fatores x existem em ${n} grupos de x${sup(m)}?`, `${a}${sup(n)} = ${a ** n}.`], passos: [{ expr: q ? `(x^${m})^${n}/${a}^${n}` : `${a}^${n}*(x^${m})^${n}`, porque: 'Cada parte do grupo recebe o expoente.' }, { expr: cheio, porque: 'Potência de potência multiplica os expoentes.' }] };
    },
  };

  const passo = {
    id: 'proximo-passo', nome: 'Só o próximo passo: depois de derivar', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const n = s.inteiro(2, 5), k = s.inteiro(2, 6);
      if (nivel === 1) return { enunciado: `A derivada de \`${k}/x^${n}\` já foi calculada. Falta escrever sem expoente negativo.`, expr: `-${k * n}*x^(-${n + 1})`, calculo: true, opcoes: opcoes(`-${k * n}/x^${n + 1}`, [[`${k * n}*x^${n + 1}`, 'O sinal do expoente foi para a frente', 'O expoente negativo leva a potência para baixo. O menos da frente não muda.'], [`${k * n}/x^${n + 1}`, 'O menos da frente se perdeu', 'Mudar a potência de lugar não altera o sinal do coeficiente.'], [`-1/(${k * n}*x^${n + 1})`, 'O número desceu junto', `O expoente negativo é só do x. O ${k * n} continua em cima.`]]), dicas: ['Quem tem o expoente negativo?', 'Só o x muda de lugar.', `\`x^(-${n + 1})\` é \`1/x^${n + 1}\`.`], passos: [{ expr: `-${k * n}*1/x^${n + 1}`, porque: 'Expoente negativo: a potência vai para baixo.' }, { expr: `-${k * n}/x^${n + 1}`, porque: 'Junte em uma fração.' }] };
      if (nivel === 2) return { enunciado: 'A derivada da raiz de x já foi calculada. Falta escrever com raiz.', expr: `${k === 2 ? '' : k + '*'}(1/2)*x^(-1/2)`, calculo: true, opcoes: opcoes(k === 2 ? '1/(2*raiz(x))' : `${k}/(2*raiz(x))`, [[k === 2 ? '2/raiz(x)' : `${2 * k}/raiz(x)`, 'O 2 subiu', 'O 2 divide. Ele fica embaixo, ao lado da raiz.'], [k === 2 ? 'raiz(x)/2' : `${k}*raiz(x)/2`, 'O sinal do expoente foi ignorado', 'Com expoente negativo, a raiz fica embaixo.'], [k === 2 ? '1/(2*x^2)' : `${k}/(2*x^2)`, 'O expoente `1/2` virou quadrado', 'O expoente `1/2` é a raiz quadrada, e não o quadrado.']]), dicas: ['Separe o número da potência.', '`x^(-1/2)` é `1/x^(1/2)`.', '`x^(1/2)` é a raiz de x.'], passos: [{ expr: `${k === 2 ? '1' : k}/2*1/x^(1/2)`, porque: 'O expoente negativo leva a potência para baixo.' }, { expr: k === 2 ? '1/(2*raiz(x))' : `${k}/(2*raiz(x))`, porque: 'O expoente `1/2` é a raiz quadrada.' }] };
      return { enunciado: 'Antes de derivar, escreva como uma única potência de x.', expr: `x^${n}*raiz(x)`, calculo: true, opcoes: opcoes(`x^(${2 * n + 1}/2)`, [[`x^(${n}/2)`, 'Os expoentes foram multiplicados', `A raiz é \`x^(1/2)\`. No produto, some: \`${n}+1/2\`.`], [`x^(${n + 1}/2)`, 'A soma juntou só os numeradores', `${n} vale \`${2 * n}/2\`. Somando \`1/2\`, dá \`${2 * n + 1}/2\`.`], [`x^${n + 2}`, 'A raiz virou quadrado', 'A raiz de x é `x^(1/2)`, e não x².']]), dicas: ['Escreva a raiz como potência.', `Some os expoentes: ${n} e \`1/2\`.`, `\`${n}=${2 * n}/2\`.`], passos: [{ expr: `x^${n}*x^(1/2)`, porque: 'A raiz quadrada é o expoente `1/2`.' }, { expr: `x^(${2 * n + 1}/2)`, porque: `\`${n}+1/2=${2 * n + 1}/2\`.` }] };
    },
  };

  const erro = acharErro((s, nivel) => {
    const a = s.inteiro(2, 5), m = s.inteiro(2, 4), n = sortear(() => s.inteiro(2, 4), (v) => v !== m), k = s.inteiro(2, 5), [u, v, w] = s.um([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
    const casos = [
      () => ({ linhas: [`x^${m}*x^${n}*x`, `x^${m * n}*x`, `x^${m * n + 1}`], linhaErrada: 1, certas: [`x^${m}*x^${n}*x`, `x^${m + n}*x`, `x^${m + n + 1}`], titulo: 'Os expoentes foram multiplicados', porque: `São ${m} fatores seguidos de mais ${n}: some e obtenha ${m + n}.` }),
      () => ({ linhas: [`(${a}*x)^2*x^${m}`, `${a}*x^2*x^${m}`, `${a}*x^${m + 2}`], linhaErrada: 1, certas: [`(${a}*x)^2*x^${m}`, `${a * a}*x^2*x^${m}`, `${a * a}*x^${m + 2}`], titulo: `O expoente não chegou ao ${a}`, porque: `O ${a} está dentro dos parênteses. Ao quadrado, ele vira ${a * a}.` }),
      () => ({ linhas: [`${k}*x^${m}/x^${m + n}`, `${k}*x^(${m}-${m + n})`, `${k}*x^(-${n})`, `1/(${k}*x^${n})`], linhaErrada: 3, certas: [`${k}*x^${m}/x^${m + n}`, `${k}*x^(${m}-${m + n})`, `${k}*x^(-${n})`, `${k}/x^${n}`], titulo: `O ${k} desceu junto`, porque: `O expoente negativo é só do x. O ${k} continua em cima.` }),
      () => ({ linhas: [`raiz(${u * u}+${v * v})+${k}`, `${u}+${v}+${k}`, String(u + v + k)], linhaErrada: 1, certas: [`raiz(${u * u}+${v * v})+${k}`, `raiz(${w * w})+${k}`, String(w + k)], titulo: 'A raiz foi repartida na soma', porque: `Some antes: a raiz de ${w * w} é ${w}, e não ${u + v}.` }),
    ];
    return nivel === 1 ? [casos[0], casos[3]] : casos;
  });

  const crescimento = {
    id: 'crescimento', nome: 'Crescimento composto', formato: 'numero', rapido: false,
    gerar(s, nivel) {
      const [i, div] = s.um(faixa(nivel, [[100, 1], [50, 2]], [[50, 2], [10, 10], [20, 5]], [[10, 10], [20, 5], [25, 4]])), n = nivel === 1 ? s.inteiro(2, 3) : nivel === 2 ? 2 : 3, V = div ** n * s.inteiro(2, 9) * (div < 3 ? 100 : div === 10 ? s.um(n === 3 ? [1] : [1, 10]) : 10);
      const fator = fr(100 + i, 100), r = V * (fator.n ** n) / (fator.d ** n), quem = s.um(['O faturamento de uma loja', 'A receita de um aplicativo', 'A venda mensal de uma empresa júnior']);
      return { enunciado: `${quem} é de ${reais(V)} e cresce ${i}% ao mês, sempre sobre o mês anterior. Qual será o valor depois de ${n} meses?`, dados: { V, i, n }, unidade: 'R$', resposta: r,
        erros: [{ valor: V + V * i * n / 100, titulo: 'O aumento foi sempre sobre o valor inicial', porque: `No segundo mês, os ${i}% incidem sobre um valor que já cresceu. O fator se repete: \`${paraExpr(fator, true)}^${n}\`.` }, { valor: V * (fator.n ** (n - 1)) / (fator.d ** (n - 1)), titulo: 'Faltou um mês', porque: `São ${n} meses, então o fator aparece ${n} vezes.` }, { valor: V + V * i / 100, titulo: 'Só o primeiro mês foi contado', porque: `Esse é o valor depois de 1 mês. Repita o aumento até completar ${n}.` }],
        dicas: [`Aumentar ${i}% é multiplicar por \`${paraExpr(fator, true)}\`.`, `Esse fator se repete ${n} vezes.`, `Calcule ${V} vezes \`${paraExpr(fator, true)}^${n}\`.`],
        passos: [{ expr: `${V}*${paraExpr(fator, true)}^${n}`, porque: 'Um mesmo fator repetido é uma potência.' }, { expr: `${V}*${paraExpr(fr(fator.n ** n, fator.d ** n), true)}`, porque: 'Calcule a potência primeiro.' }, { expr: paraExpr(fr(r), true), porque: 'Valor ao fim do período.' }] };
    },
  };

  const porque = conceitual([
    { conceito: 'expoente-zero', enunciado: 'Por que a⁰ = 1, quando a é diferente de zero?', certa: 'Porque a³ ÷ a³ é 1 e também é `a^(3-3)`. Para a regra continuar valendo, a⁰ precisa ser 1.', erradas: [['Porque multiplicar zero vezes dá zero, e depois se soma 1.', 'Nada é somado', 'A sequência a³, a², a¹ é dividida por a em cada passo. O próximo é a ÷ a = 1.'], ['Porque qualquer número elevado a qualquer expoente pequeno dá 1.', 'Só com expoente zero', 'Por exemplo, `4^(1/2)=2`. É a divisão de um número por ele mesmo que dá 1.']] },
    { conceito: 'expoente-negativo', enunciado: 'Por que `2^(-3)` é `1/8`, e não −8?', certa: 'Porque diminuir 1 no expoente é dividir por 2. Depois de 2⁰ = 1, vêm `1/2`, `1/4` e `1/8`.', erradas: [['Porque o sinal negativo sempre troca o número pelo oposto.', 'O oposto seria −8', 'O expoente conta multiplicações ou divisões por 2. Nenhuma delas torna o resultado negativo.'], ['Porque potências nunca podem passar de 1.', 'Podem, sim', '2³ = 8 passa de 1. O sinal negativo no expoente é que leva a divisões.']] },
    { conceito: 'expoente-fracao', enunciado: 'Por que `9^(1/2)` é 3?', certa: 'Porque `9^(1/2)*9^(1/2)=9^1`. O número que, vezes ele mesmo, dá 9 é 3.', erradas: [['Porque `1/2` de 9 é 4,5, que se arredonda.', 'Isso é metade, e não potência', 'O expoente `1/2` não multiplica a base. Ele pede o número que, ao quadrado, dá 9.'], ['Porque 9 tem um algarismo só.', 'Isso não tem relação', '`100^(1/2)=10` funciona pelo mesmo motivo: 10·10 = 100.']] },
    { conceito: 'soma-de-expoentes', enunciado: 'Por que `x^2*x^3` é `x^5`, e não `x^6`?', certa: 'Porque são 2 fatores x seguidos de mais 3 fatores x, e o expoente conta quantos fatores há.', erradas: [['Porque na multiplicação os números sempre se somam.', 'Isso não é geral', '2·3 = 6 é um produto comum. A soma aparece porque os expoentes contam fatores.'], ['Porque o resultado precisa ser o menor possível.', 'O tamanho não decide', 'Conte os fatores: (x·x)·(x·x·x). São cinco.']] },
    { conceito: 'raiz-de-soma', enunciado: 'Por que `raiz(9+16)` não é 3 + 4?', certa: 'Porque (3 + 4)² é 49, e não 25. A raiz procura o número cujo quadrado é a soma inteira.', erradas: [['Porque só se tira raiz de números pares.', '9 e 25 são ímpares e têm raiz', '`raiz(25)=5`. O problema é repartir a raiz em uma soma.'], ['Porque a raiz deve ser calculada da direita para a esquerda.', 'A direção não importa', 'O que importa é somar antes: a barra da raiz funciona como um parêntese.']] },
  ]);

  NEXO.motor.registrar({
    id: 'm03', numero: 3, nome: 'Potências e raízes', lugar: 'Laboratórios', trilha: 'base', exige: ['m01', 'm02'],
    tipos: [mesmaBase, negativo, fracionario, raizSoma, reescrever, alcance, passo, erro, crescimento, porque],
    entender: [
      { titulo: 'O expoente conta fatores', texto: 'x³ é um jeito curto de escrever x·x·x. Quando duas potências da mesma base se multiplicam, os fatores ficam lado a lado, e basta contar todos.',
        objeto: 'alternar', dados: { opcoes: [
          { expr: 'x^2*x^3', passos: ['x^2*x^3', '(x*x)*(x*x*x)', 'x^5'], texto: 'Dois fatores e mais três: a contagem é uma soma.' },
          { expr: '(x^2)^3', passos: ['(x^2)^3', '(x*x)*(x*x)*(x*x)', 'x^6'], texto: 'Três grupos de dois fatores: a contagem é uma multiplicação.' },
          { expr: 'x^5/x^2', passos: ['x^5/x^2', '(x*x*x*x*x)/(x*x)', 'x^3'], texto: 'Dois fatores de baixo cancelam dois de cima: a contagem é uma subtração.' }] }, experimente: 'Compare as três contas e conte os fatores em cada uma.', regra: '`a^m*a^n=a^(m+n)`, `(a^m)^n=a^(m*n)` e, com a diferente de zero, `a^m/a^n=a^(m-n)`' },
      { titulo: 'De onde vêm o expoente zero e os negativos', texto: 'De 2³ para 2², o valor é dividido por 2. De 2² para 2¹, também. Se o padrão continuar, o que vem depois?',
        objeto: 'sequencia', dados: { rotulo: 'Passo', itens: [['2^3=8', 'Três fatores 2.'], ['2^2=4', 'Um fator a menos: metade de 8.'], ['2^1=2', 'Metade de 4.'], ['2^0=1', 'Metade de 2. Por isso 2⁰ é 1, e não 0.'], ['2^(-1)=1/2', 'Metade de 1. O expoente passou para o lado negativo, mas o valor continua positivo.'], ['2^(-2)=1/4', 'Metade de `1/2`. Expoente negativo conta divisões.']] }, experimente: 'Antes de avançar cada passo, diga qual será o próximo valor.', regra: '`a^0=1` e `a^(-n)=1/a^n`, sempre com a diferente de zero' },
      { titulo: 'A raiz devolve o lado do quadrado', texto: 'Elevar ao quadrado transforma um lado em área. A raiz quadrada faz o caminho de volta. Ela também é um expoente: se `x^n*x^n=x`, então n + n = 1, e n é `1/2`.',
        objeto: 'ladoDoQuadrado', dados: { inicial: 4 }, experimente: 'Mude o lado e veja a área. Depois pense ao contrário: que lado tem área 49?', regra: '`raiz(x)=x^(1/2)`, com x maior ou igual a zero' },
      { titulo: 'A raiz não se reparte em somas', texto: 'A barra da raiz funciona como um parêntese: primeiro se calcula o que está embaixo. Em produtos, dá para repartir. Em somas, não.',
        objeto: 'alternar', dados: { opcoes: [
          { expr: 'raiz(9+16)', passos: ['raiz(9+16)', 'raiz(25)', '5'], texto: 'Somando as raízes, daria 3 + 4 = 7. Mas 7² é 49, e não 25.' },
          { expr: 'raiz(9*16)', passos: ['raiz(9*16)', 'raiz(144)', '12'], texto: 'Aqui as raízes podem ser separadas: 3·4 também dá 12.' }] }, experimente: 'Confira os dois resultados elevando ao quadrado.' },
    ],
    exemplos: [
      { tipos: ['mesma-base', 'potencia-de-produto'], titulo: 'Juntar potências', enunciado: 'Como simplificar esta expressão?', expr: '(2*x^3)^2*x',
        passos: [{ expr: '4*x^6*x', porque: 'O grupo inteiro se repete duas vezes: 2² = 4, e dois grupos de 3 fatores são 6.' }, { expr: '4*x^7', porque: 'x sozinho é x¹. Some 6 + 1.' }],
        erro: 'deixar o 2 sem elevar, ou somar 3 + 2 no lugar de multiplicar.', confere: 'troque x por 1 e por 2. Com x = 2, a conta inicial dá 16²·2 = 512, e 4·2⁷ também dá 512.' },
      { tipos: ['expoente-negativo'], titulo: 'Expoente negativo', enunciado: 'Quanto vale esta potência?', expr: '5^(-2)',
        passos: [{ expr: '1/5^2', porque: 'O sinal negativo indica duas divisões por 5 a partir de 1.' }, { expr: '1/25', porque: '5² = 25.' }],
        erro: 'responder −25. O sinal é do expoente, e não do resultado.', confere: 'multiplique pela potência positiva. `5^(-2)*5^2=5^0`, que é 1.' },
      { tipos: ['expoente-fracao', 'raiz-soma'], titulo: 'Expoente fracionário', enunciado: 'Quanto vale esta potência?', expr: '27^(2/3)',
        passos: [{ expr: '(3^3)^(2/3)', porque: '27 é 3³, e o denominador 3 pede a raiz cúbica.' }, { expr: '3^2', porque: 'Multiplique os expoentes. O 3 se cancela.' }, { expr: '9', porque: 'O numerador 2 pede o quadrado.' }],
        erro: 'calcular `2/3` de 27, que é 18. O expoente não multiplica a base.', confere: 'eleve de volta. 9³ = 729, e 27² também é 729.' },
      { tipos: ['reescrever', 'proximo-passo', 'achar-erro'], titulo: 'Reescrever uma fração', enunciado: 'Escreva com expoente negativo, como se faz antes de derivar.', expr: '3/(4*x^2)',
        passos: [{ expr: '3/4*1/x^2', porque: 'Separe o número da potência.' }, { expr: '(3/4)*x^(-2)', porque: 'Só o x tem expoente. Ele sobe com o sinal trocado, e o 4 continua dividindo.' }],
        erro: 'escrever `12*x^(-2)`, levando o 4 para cima.', confere: 'troque x por 2. Nas duas escritas, o valor é `3/16`.' },
      { tipos: ['crescimento', 'por-que'], titulo: 'Crescer duas vezes', enunciado: 'Uma venda de R$ 200 cresce 10% ao mês. Quanto será depois de 2 meses?', expr: '200*1.1^2',
        passos: [{ expr: '200*1.21', porque: '1,1·1,1 = 1,21. O segundo aumento incide sobre o valor que já cresceu.' }, { expr: '242', porque: 'Depois de 2 meses, R$ 242.' }],
        erro: 'somar 20% e responder R$ 240. Faltariam os 10% sobre os R$ 20 do primeiro mês.', confere: 'faça mês a mês. 200 + 20 = 220, e 220 + 22 = 242.' },
    ],
    empresa: { texto: 'Quando um valor cresce sempre sobre o mês anterior, o mesmo fator se repete. Um fator repetido é uma potência.', tipos: ['crescimento'] },
    calculo: { titulo: 'Reescrever antes de derivar', expr: '3/(4*x^2)=(3/4)*x^(-2)', texto: 'A regra de derivar potências só enxerga x elevado a um número. Por isso, frações e raízes precisam virar potências antes: `1/x^3=x^(-3)` e `raiz(x)=x^(1/2)`. Quem erra essa escrita erra a derivada, mesmo sabendo a regra.', tipo: 'reescrever', nivel: 2 },
  });
})(globalThis.NEXO);
