// Módulo 4: álgebra. Distributiva, produtos notáveis, fatoração, frações algébricas e racionalização.
(function (NEXO) {
  'use strict';
  const { mdc, fr, reais } = NEXO.num, { naoZero, faixa, mais, t, f, sortear, opcoes, conceitual, acharErro } = NEXO.comum;
  const x2 = (a, b, c) => `${a === 1 ? '' : a === -1 ? '-' : a + '*'}x^2${mais(b, '*x')}${mais(c)}`;
  const soma = (a) => `(x${mais(a)})`;

  const distributiva = {
    id: 'distributiva', nome: 'Tirar parênteses e juntar termos', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const a = s.inteiro(2, 6), b = naoZero(s, -7, 7), c = s.inteiro(2, 5), d = naoZero(s, -7, 7);
      if (nivel === 1) return { enunciado: 'Qual destas expressões vale o mesmo?', expr: `${a}*(x${mais(b)})`, opcoes: opcoes(`${a}*x${mais(a * b)}`, [[`${a}*x${mais(b)}`, 'O fator multiplicou só o primeiro termo', `São ${a} grupos inteiros de x ${b < 0 ? '−' : '+'} ${Math.abs(b)}. O ${t(b)} também se repete ${a} vezes.`], [`${a}*x${mais(a + b)}`, 'O segundo termo foi somado', `O ${a} multiplica cada termo do parêntese.`], [`${a}*x${mais(-a * b)}`, 'O sinal do segundo termo mudou', `O ${a} é positivo, então não altera os sinais.`]]),
        dicas: [`Imagine ${a} grupos iguais ao parêntese.`, 'O que aparece em cada grupo?', `Multiplique ${a} por x e ${a} por ${t(b)}.`], passos: [{ expr: `${a}*x${mais(a * b)}`, porque: 'O fator vale para todas as parcelas do parêntese.' }] };
      const k = nivel === 3 ? s.inteiro(2, 4) : 1, C = c * k, D = d * k, X = a - C, R = a * b - D, de = (u, v) => `${mais(u, '*x')}${mais(v)}`.replace(/^\+/, '') || '0', certo = de(X, R);
      return { enunciado: 'Qual destas expressões vale o mesmo?', expr: `${a}*(x${mais(b)})-${k === 1 ? '' : k + '*'}(${c}*x${mais(d)})`,
        opcoes: opcoes(certo, [[de(X, a * b + D), 'O menos valeu só para o primeiro termo', 'O menos troca o sinal de cada parcela do segundo parêntese.'], [de(X, b - D), 'O primeiro fator não chegou ao segundo termo', `O ${a} multiplica x e também ${t(b)}.`], [de(a + C, R), 'O sinal do termo com x se perdeu', 'O segundo parêntese inteiro está sendo subtraído, inclusive a parte com x.']]),
        dicas: ['Abra um parêntese de cada vez.', 'O menos vale para tudo o que está no segundo parêntese.', 'Junte os termos com x e, depois, os números.'],
        passos: [{ expr: `${a}*x${mais(a * b)}${mais(-C, '*x')}${mais(-D)}`, porque: 'Cada fator multiplica todas as parcelas do seu parêntese.' }, { expr: certo, porque: 'Junte x com x e número com número.' }] };
    },
  };

  const quadrado = {
    id: 'quadrado', nome: 'Quadrado da soma e da diferença', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const a = naoZero(s, nivel === 1 ? 1 : -9, 9), k = nivel === 3 ? s.inteiro(2, 4) : 1, base = `(${k === 1 ? '' : k + '*'}x${mais(a)})`;
      return { enunciado: 'Qual destas expressões vale o mesmo?', expr: `${base}^2`, opcoes: opcoes(x2(k * k, 2 * k * a, a * a), [
        [x2(k * k, 0, a * a), 'Faltou o termo do meio', `No quadrado de lado ${k === 1 ? '' : k}x ${a < 0 ? '−' : '+'} ${Math.abs(a)}, há dois retângulos além dos dois quadrados. Cada um vale ${t(k * a) === '1' ? '' : t(k * a)}x.`],
        [x2(k * k, k * a, a * a), 'O termo do meio entrou uma vez só', 'São dois retângulos iguais: um ao lado e outro abaixo.'],
        [a < 0 ? x2(k * k, 2 * k * a, -a * a) : x2(k, 2 * k * a, a * a), a < 0 ? 'O último sinal está trocado' : `O ${k} não foi elevado ao quadrado`, a < 0 ? `(${t(a)})·(${t(a)}) é positivo.` : `O grupo inteiro está ao quadrado. ${k}x vezes ${k}x é ${k * k}x².`]]),
        dicas: ['Escreva como o grupo vezes ele mesmo.', 'Cada termo do primeiro multiplica cada termo do segundo. São quatro produtos.', 'Dois desses produtos são iguais. Some os dois.'],
        passos: [{ expr: `${base}*${base}`, porque: 'Quadrado é um número vezes ele mesmo.' }, { expr: `${k * k === 1 ? '' : k * k + '*'}x^2${mais(k * a, '*x')}${mais(k * a, '*x')}${mais(a * a)}`, porque: 'São quatro produtos, e os dois do meio são iguais.' }, { expr: x2(k * k, 2 * k * a, a * a), porque: 'Junte os dois do meio.' }] };
    },
  };

  const coeficiente = {
    id: 'coeficiente', nome: 'O termo que falta', formato: 'numero', rapido: true, segundos: 9,
    gerar(s, nivel) {
      if (nivel === 1 ? s.real() < 0.5 : s.real() < 0.35) { // termo do meio de um quadrado
        const a = nivel === 1 ? s.inteiro(3, 9) : naoZero(s, -12, 12);
        return { enunciado: 'Qual é o valor de n?', expr: `${soma(a)}^2=x^2+n*x+${a * a}`, incognita: 'n', resposta: 2 * a, erros: [{ valor: a, titulo: 'O termo do meio aparece duas vezes', porque: `São dois retângulos de área ${t(a)}x. Somados, dão ${t(2 * a)}x.` }, { valor: a * a, titulo: 'Esse é o último termo', porque: `${a * a} é a área do quadrado menor. O termo com x vem dos dois retângulos.` }],
          dicas: ['Pense no quadrado dividido em quatro partes.', 'Os dois retângulos têm a mesma área.', `Cada um vale ${t(a)}x.`], passos: [{ expr: `${soma(a)}^2=x^2${mais(a, '*x')}${mais(a, '*x')}+${a * a}`, porque: 'Os dois retângulos têm a mesma área.' }] };
      }
      const M = faixa(nivel, 6, 8, 9), [a, b] = sortear(() => [naoZero(s, nivel === 1 ? 1 : -M, M), naoZero(s, nivel === 1 ? 1 : -M, M)], ([a, b]) => a !== b && a + b !== a * b && a + b !== 0), ultimo = nivel === 3 && s.real() < 0.5;
      return ultimo ? { enunciado: 'Qual é o valor de n?', expr: `${soma(a)}*${soma(b)}=x^2${mais(a + b, '*x')}+n`, incognita: 'n', resposta: a * b, erros: [{ valor: a + b, titulo: 'Os números foram somados', porque: 'O termo sem x vem do produto dos dois números. A soma aparece junto do x.' }, { valor: -a * b, titulo: 'O sinal está trocado', porque: 'Use a regra de sinais do produto: sinais iguais dão positivo, sinais diferentes dão negativo.' }],
        dicas: ['De que produto sai um termo sem x?', 'Só o produto dos dois números não tem x.', `Calcule ${t(a)} vezes ${b < 0 ? `(${t(b)})` : b}.`], passos: [{ expr: `${soma(a)}*${soma(b)}=x^2${mais(a, '*x')}${mais(b, '*x')}${mais(a * b)}`, porque: 'O termo sem x é o produto dos dois números.' }] }
        : { enunciado: 'Qual é o valor de n?', expr: `${soma(a)}*${soma(b)}=x^2+n*x${mais(a * b)}`, incognita: 'n', resposta: a + b, erros: [{ valor: a * b, titulo: 'Os números foram multiplicados', porque: `O produto ${t(a * b)} já aparece no fim. O termo com x junta ${t(a)}x e ${t(b)}x.` }, { valor: a - b, titulo: 'Os números foram subtraídos', porque: `Os dois termos com x são somados, cada um com o seu sinal: ${t(a)}x e ${t(b)}x.` }],
          dicas: ['Que produtos geram um termo com x?', `x vezes ${t(b)} e ${t(a)} vezes x.`, 'Some os dois, com os sinais.'], passos: [{ expr: `${soma(a)}*${soma(b)}=x^2${mais(a, '*x')}${mais(b, '*x')}${mais(a * b)}`, porque: 'Dois produtos têm x. Some os dois.' }] };
    },
  };

  const mental = {
    id: 'produto-rapido', nome: 'Produtos notáveis de cabeça', formato: 'numero', rapido: true, segundos: 11,
    gerar(s, nivel) {
      const d = 10 * s.inteiro(faixa(nivel, 1, 2, 3), faixa(nivel, 3, 6, 9)), u = s.inteiro(1, faixa(nivel, 2, 3, 4));
      if (s.real() < 0.5) return { enunciado: 'Quanto dá?', expr: `${d - u}*${d + u}`, resposta: d * d - u * u, erros: [{ valor: d * d + u * u, titulo: 'O quadrado menor foi somado', porque: `(${d} − ${u})(${d} + ${u}) = ${d}² − ${u}². Um dos fatores é menor que ${d}, e isso pesa mais.` }, { valor: d * d, titulo: 'Faltou tirar o quadrado menor', porque: `O que se perde de um lado não volta por inteiro do outro. Faltam ${u}² = ${u * u}.` }],
        dicas: [`Os dois números estão à mesma distância de ${d}.`, `São ${d} − ${u} e ${d} + ${u}.`, `O produto é ${d}² − ${u}².`], passos: [{ expr: `${d}^2-${u}^2`, porque: 'Soma vezes diferença: os termos do meio se cancelam.' }, { expr: String(d * d - u * u), porque: 'Dois quadrados fáceis.' }] };
      const v = s.real() < 0.5 ? u : -u, N = d + v;
      return { enunciado: 'Quanto dá?', expr: `${N}^2`, resposta: N * N, erros: [{ valor: d * d + u * u, titulo: 'Faltou o termo do meio', porque: `(${d} ${v < 0 ? '−' : '+'} ${u})² tem também 2·${d}·${u} = ${2 * d * u}, com o sinal de ${t(v)}.` }, { valor: d * d + d * v + u * u, titulo: 'O termo do meio entrou uma vez só', porque: `São dois produtos iguais de ${d}·${u}.` }],
        dicas: [`Escreva ${N} como ${d} ${v < 0 ? '−' : '+'} ${u}.`, `Comece por ${d}² = ${d * d}.`, `Agora ${v < 0 ? 'tire' : 'some'} 2·${d}·${u} e some ${u}².`], passos: [{ expr: `${d}^2${mais(2 * d * v)}+${u}^2`, porque: 'Quadrado do primeiro, duas vezes o produto, quadrado do segundo.' }, { expr: String(N * N), porque: 'Junte as três partes.' }] };
    },
  };

  const fatorar = {
    id: 'fatorar', nome: 'Fatorar', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const caso = s.um(faixa(nivel, ['comum', 'dif'], ['dif', 'trinomio'], ['trinomio', 'dif2'])), a = s.inteiro(2, 9), k = s.inteiro(2, 5), base = { enunciado: 'Qual destas é a forma fatorada?' };
      if (caso === 'comum') { const b = sortear(() => s.inteiro(2, 9), (v) => v !== k); return { ...base, expr: `${k}*x^2+${k * b}*x`, opcoes: opcoes(`${k}*x*(x+${b})`, [[`${k}*(x^2+${k * b}*x)`, `O ${k} não foi dividido do segundo termo`, `Ao pôr ${k} em evidência, cada termo é dividido por ${k}.`], [`${k}*x*(x+${k * b})`, `O segundo termo não foi dividido`, `${k * b}x dividido por ${k}x é ${b}.`], [`${k}*x^2*(1+${b})`, 'O x² não está nos dois termos', `O segundo termo tem só um x. O fator comum é ${k}x.`]]), dicas: ['O que aparece nos dois termos?', `${k}x é fator dos dois.`, `Divida cada termo por ${k}x.`], passos: [{ expr: `${k}*x*x+${k}*x*${b}`, porque: `${k}x aparece nos dois termos.` }, { expr: `${k}*x*(x+${b})`, porque: 'É a distributiva lida ao contrário.' }] }; }
      if (caso === 'dif' || caso === 'dif2') { const q = caso === 'dif2' ? s.inteiro(2, 3) : 1, qx = q === 1 ? 'x' : `${q}*x`, c = sortear(() => s.inteiro(2, 9), (v) => mdc(v, q) === 1); return { ...base, expr: `${q === 1 ? '' : q * q + '*'}x^2-${c * c}`, opcoes: opcoes(`(${qx}-${c})*(${qx}+${c})`, [[`(${qx}-${c})^2`, 'Isso é o quadrado da diferença', `Ele tem um termo do meio: −${2 * q * c}x. Aqui não há termo com x.`], [`(${qx}-${c})*(${qx}-${c * c})`, `O ${c * c} não virou ${c}·${c}`, `Os dois fatores usam a raiz de ${c * c}, que é ${c}.`], [`(${qx}+${c})^2`, 'Isso é o quadrado da soma', `O último termo seria +${c * c}, e não −${c * c}.`]]), dicas: ['Os dois termos são quadrados.', `${c * c} é ${c}². E o primeiro?`, 'Diferença de quadrados é diferença vezes soma.'], passos: [{ expr: `(${qx})^2-${c}^2`, porque: 'Reconheça os dois quadrados.' }, { expr: `(${qx}-${c})*(${qx}+${c})`, porque: 'Ao multiplicar de volta, os termos do meio se cancelam.' }] }; }
      const [m, n] = sortear(() => [naoZero(s, -8, 8), naoZero(s, -8, 8)], ([m, n]) => m < n && m + n !== 0);
      return { ...base, expr: x2(1, m + n, m * n), opcoes: opcoes(`${soma(m)}*${soma(n)}`, [[`${soma(-m)}*${soma(-n)}`, 'Os sinais estão trocados', `A soma dos números precisa ser ${t(m + n)}. Aqui ela dá ${t(-m - n)}.`], [`${soma(m)}*${soma(-n)}`, 'O produto não confere', `Os números precisam ter soma ${t(m + n)} e produto ${t(m * n)}.`], [`${soma(m + n)}*${soma(1)}`, 'Só a soma foi usada', `Multiplique de volta e compare o último termo com ${t(m * n)}.`]]),
        dicas: [`Procure dois números com produto ${t(m * n)}.`, `A soma deles precisa ser ${t(m + n)}.`, `Um deles é ${t(m)}.`], passos: [{ expr: `x^2${mais(m, '*x')}${mais(n, '*x')}${mais(m * n)}`, porque: `${t(m)} e ${t(n)} têm soma ${t(m + n)} e produto ${t(m * n)}.` }, { expr: `${soma(m)}*${soma(n)}`, porque: 'Cada número vai para um fator.' }] };
    },
  };

  const cancelar = {
    id: 'cancelar', nome: 'Simplificar frações algébricas', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const a = s.inteiro(2, 9), b = sortear(() => naoZero(s, -8, 8), (v) => v !== a && v !== -a), base = { enunciado: 'Simplifique. Considere que o denominador é diferente de zero.' };
      if (nivel === 1) { const k = s.inteiro(2, 6), c = sortear(() => s.inteiro(2, 9), (v) => v !== k); return { ...base, expr: `(${k}*x+${k * c})/${k}`, opcoes: opcoes(`x+${c}`, [[`x+${k * c}`, 'Só o primeiro termo foi dividido', `O ${k} divide o numerador inteiro. ${k * c} ÷ ${k} = ${c}.`], [`${k}*x+${c}`, 'Só o segundo termo foi dividido', `${k}x dividido por ${k} é x.`]]), dicas: ['Fatore o numerador antes de cancelar.', `Ponha ${k} em evidência.`, `${k}(x + ${c}) dividido por ${k}.`], passos: [{ expr: `(${k}*(x+${c}))/${k}`, porque: `${k} é fator comum em cima.` }, { expr: `x+${c}`, porque: 'Agora o fator pode ser cancelado.' }] }; }
      const den = s.real() < 0.5 ? a : -a;
      if (nivel === 2) return { ...base, expr: `(x^2-${a * a})/(x${mais(-den)})`, opcoes: opcoes(`x${mais(den)}`, [[`x${mais(-den)}`, 'Sobrou o fator errado', `O fator x ${den < 0 ? '+' : '−'} ${a} foi cancelado. O que sobra é o outro.`], [`x-${a * a}`, 'Os quadrados foram cancelados termo a termo', 'Só se cancela o que multiplica tudo. Fatore antes.'], [`x^2${mais(den)}`, `O ${a * a} foi dividido por ${a} sozinho`, `O denominador divide o numerador inteiro, e não uma parcela por vez com partes diferentes.`]]), dicas: ['O numerador é uma diferença de quadrados.', `Ele é (x − ${a})(x + ${a}).`, 'Cancele o fator que aparece em cima e embaixo.'], passos: [{ expr: `((x-${a})*(x+${a}))/(x${mais(-den)})`, porque: 'Transforme a subtração em produto.' }, { expr: `x${mais(den)}`, porque: 'O fator comum é diferente de zero e pode ser cancelado.' }] };
      return { ...base, expr: `(${x2(1, a + b, a * b)})/(x^2-${a * a})`, opcoes: opcoes(`(x${mais(b)})/(x-${a})`, [[`(${mais(a + b, '*x').replace(/^\+/, '') || '0'}${mais(a * b)})/(-${a * a})`, 'O x² foi cancelado', 'x² é uma parcela em cima e embaixo. Só se cancelam fatores.'], [`(x${mais(b)})/(x+${a})`, 'Sobrou o fator errado embaixo', `O fator cancelado foi x + ${a}. Embaixo sobra x − ${a}.`], [`(x${mais(-b)})/(x-${a})`, 'Um sinal mudou na fatoração', `A soma dos números precisa ser ${t(a + b)}, e o produto, ${t(a * b)}.`]]), dicas: ['Fatore em cima e embaixo.', `Embaixo: (x − ${a})(x + ${a}).`, `Em cima, um dos fatores é x + ${a}.`], passos: [{ expr: `((x+${a})*(x${mais(b)}))/((x+${a})*(x-${a}))`, porque: 'Com tudo em produtos, os fatores comuns aparecem.' }, { expr: `(x${mais(b)})/(x-${a})`, porque: `O fator x + ${a} se cancela.` }] };
    },
  };

  const somaAlg = {
    id: 'somar-algebricas', nome: 'Somar frações com letras', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const a = s.inteiro(2, 7), b = sortear(() => s.inteiro(2, 7), (v) => v !== a), k = nivel === 1 ? 1 : s.inteiro(1, 5), menos = nivel === 3;
      if (nivel < 3) return { enunciado: 'Qual destas frações vale o mesmo?', expr: `${k}/x+${a}/${b}`, opcoes: opcoes(`(${k * b}+${a}*x)/(${b}*x)`, [[`${k + a}/(x+${b})`, 'Os denominadores foram somados', 'Pedaços de tamanhos diferentes não se juntam direto. Use o denominador comum.'], [`${k + a}/(${b}*x)`, 'Só o denominador mudou', `Se o denominador da primeira ficou ${b} vezes maior, o numerador dela também precisa ficar.`], [`(${k}+${a}*x)/(${b}*x)`, 'Um dos numeradores não mudou', `A primeira fração precisa do fator ${b} em cima e embaixo.`]]), dicas: ['A regra é a mesma das frações com números.', `Um denominador comum é ${b}x.`, `Multiplique ${k} por ${b} e ${a} por x.`], passos: [{ expr: `(${k}*${b})/(${b}*x)+(${a}*x)/(${b}*x)`, porque: 'Cada fração recebe o fator que faltava, em cima e embaixo.' }, { expr: `(${k * b}+${a}*x)/(${b}*x)`, porque: 'Junte os numeradores.' }] };
      return { enunciado: 'Qual destas frações vale o mesmo?', expr: `1/(x+${a})-1/x`, opcoes: opcoes(`(-${a})/(x*(x+${a}))`, [[`${a}/(x*(x+${a}))`, 'O sinal se perdeu', `x − (x + ${a}) = −${a}. O menos vale para os dois termos.`], [`1/${a}`, 'Os denominadores foram subtraídos', 'Denominadores não se subtraem. Procure o denominador comum.'], [`(2*x+${a})/(x*(x+${a}))`, 'Os numeradores foram somados', 'Entre as frações há uma subtração.']]), dicas: [`O denominador comum é x(x + ${a}).`, `O numerador fica x − (x + ${a}).`, 'Cuidado com o menos na frente do parêntese.'], passos: [{ expr: `(x-(x+${a}))/(x*(x+${a}))`, porque: 'Cada numerador recebe o fator que faltava.' }, { expr: `(-${a})/(x*(x+${a}))`, porque: `x − x − ${a} = −${a}.` }] };
    },
  };

  const conjugado = {
    id: 'conjugado', nome: 'Racionalizar e usar o conjugado', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const k = s.inteiro(2, 9), a = s.inteiro(2, 6);
      if (nivel === 1) return { enunciado: 'Escreva sem raiz no denominador.', expr: `${k}/raiz(x)`, opcoes: opcoes(`(${k}*raiz(x))/x`, [[`${k}/x`, 'Só o denominador mudou', 'Multiplicar embaixo pela raiz exige multiplicar em cima também.'], [`(${k}*raiz(x))/x^2`, 'A raiz ao quadrado virou x²', 'Raiz de x vezes raiz de x é x.'], [`${k}*raiz(x)`, 'O denominador desapareceu', 'Raiz de x vezes raiz de x é x, e esse x continua embaixo.']]), dicas: ['Por quanto multiplicar a raiz para ela sumir?', 'Raiz de x vezes raiz de x é x.', 'Multiplique em cima e embaixo pela raiz de x.'], passos: [{ expr: `(${k}*raiz(x))/(raiz(x)*raiz(x))`, porque: 'Multiplicar em cima e embaixo pelo mesmo número não muda o valor.' }, { expr: `(${k}*raiz(x))/x`, porque: 'Raiz de x vezes raiz de x é x.' }] };
      const q = nivel === 2, num = `raiz(x)-${a}`, den = `x-${a * a}`;
      if (q) return { enunciado: 'Multiplique em cima e embaixo pelo conjugado e simplifique. Qual é o resultado?', expr: `(${num})/(${den})`, calculo: true, opcoes: opcoes(`1/(raiz(x)+${a})`, [[`1/(raiz(x)-${a})`, 'O conjugado ficou com o sinal errado', `O conjugado de √x − ${a} é √x + ${a}. É ele que fica embaixo.`], [`raiz(x)+${a}`, 'O conjugado ficou em cima', `(√x − ${a})(√x + ${a}) dá x − ${a * a}, que se cancela com o denominador. O conjugado fica embaixo.`], [`1/(raiz(x)-${a * a})`, 'A fração foi cancelada por partes', 'Só se cancelam fatores. Por isso o conjugado é usado antes.']]), dicas: [`O conjugado de √x − ${a} troca o sinal do meio.`, `(√x − ${a})(√x + ${a}) é uma diferença de quadrados.`, `Ela vale x − ${a * a}, igual ao denominador.`], passos: [{ expr: `((${num})*(raiz(x)+${a}))/((${den})*(raiz(x)+${a}))`, porque: 'Multiplique em cima e embaixo pelo conjugado.' }, { expr: `(${den})/((${den})*(raiz(x)+${a}))`, porque: 'A diferença de quadrados elimina a raiz de cima.' }, { expr: `1/(raiz(x)+${a})`, porque: `O fator x − ${a * a} se cancela.` }] };
      return { enunciado: 'Este é o quociente que leva à derivada da raiz. O que sobra depois de usar o conjugado e cancelar h?', expr: '(raiz(x+h)-raiz(x))/h', calculo: true, opcoes: opcoes('1/(raiz(x+h)+raiz(x))', [['1/(raiz(x+h)-raiz(x))', 'O conjugado ficou com o sinal errado', 'O conjugado de uma diferença é a soma. É a soma que fica embaixo.'], ['raiz(h)/h', 'A raiz foi repartida na subtração', 'A diferença entre √(x + h) e √x não é √h. A raiz não se reparte em somas.'], ['1/raiz(x+h)+1/raiz(x)', 'A fração foi separada pelo denominador', 'Uma soma embaixo não se separa em duas frações.']]), dicas: ['Multiplique em cima e embaixo pela soma das raízes.', 'Em cima fica (x + h) − x.', 'Isso é h, que se cancela com o h de baixo.'], passos: [{ expr: '((x+h)-x)/(h*(raiz(x+h)+raiz(x)))', porque: 'Diferença vezes soma: as raízes de cima somem.' }, { expr: 'h/(h*(raiz(x+h)+raiz(x)))', porque: 'x menos x é zero.' }, { expr: '1/(raiz(x+h)+raiz(x))', porque: 'O fator h se cancela.' }] };
    },
  };

  const passo = {
    id: 'proximo-passo', nome: 'Só o próximo passo: desfazer 0/0', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const a = s.inteiro(2, 9), k = s.inteiro(2, 5);
      if (nivel === 1) return { enunciado: `Com x = ${a}, esta fração vira 0/0. Que passo permite continuar?`, expr: `(x^2-${a * a})/(x-${a})`, calculo: true, opcoes: opcoes(`((x-${a})*(x+${a}))/(x-${a})`, [[`(x-${a * a})/(1-${a})`, 'O x foi cancelado em uma soma', 'x é parcela em cima e embaixo. Só se cancelam fatores.'], [`((x-${a})^2)/(x-${a})`, 'A fatoração tem um termo a mais', `(x − ${a})² tem −${2 * a}x no meio. A diferença de quadrados é diferença vezes soma.`]]), dicas: ['0/0 indica um fator comum escondido.', 'O numerador é uma diferença de quadrados.', `Fatore x² − ${a * a}.`], passos: [{ expr: `((x-${a})*(x+${a}))/(x-${a})`, porque: `Assim aparece o fator x − ${a}, que causa o zero nos dois lugares.` }] };
      if (nivel === 2) return { enunciado: 'No quociente que leva à derivada de x², qual é o próximo passo?', expr: `(${k}*(x+h)^2-${k}*x^2)/h`, calculo: true, opcoes: opcoes(`(${2 * k}*x*h+${k}*h^2)/h`, [[`(${k}*h^2)/h`, 'Faltou o termo do meio', '(x + h)² é x² + 2xh + h². O termo 2xh não se cancela com nada.'], [`(${k}*x*h+${k}*h^2)/h`, 'O termo do meio entrou uma vez só', 'São dois retângulos iguais de área xh.'], [`(${2 * k}*x*h+h^2)/h`, `O ${k} não chegou ao h²`, `O ${k} multiplica os três termos do quadrado.`]]), dicas: ['Abra (x + h)².', `São três termos, e todos são multiplicados por ${k}.`, `Os termos ${k}x² se cancelam.`], passos: [{ expr: `(${k}*x^2+${2 * k}*x*h+${k}*h^2-${k}*x^2)/h`, porque: 'O quadrado tem três termos.' }, { expr: `(${2 * k}*x*h+${k}*h^2)/h`, porque: `${k}x² menos ${k}x² é zero.` }] };
      return { enunciado: 'Falta dividir por h. Qual é o próximo passo?', expr: `(${2 * k}*x*h+${k}*h^2${mais(-a, '*h')})/h`, calculo: true, opcoes: opcoes(`${2 * k}*x+${k}*h-${a}`, [[`${2 * k}*x+${k}*h^2-${a}*h`, 'Só o primeiro termo foi dividido', 'O h de baixo divide o numerador inteiro. Ponha h em evidência antes.'], [`${2 * k}*x+${k}-${a}`, 'O h² perdeu os dois fatores', 'h² dividido por h é h. Sobra um fator.'], [`${2 * k}*x+${k}*h-${a}*h`, 'O último termo não foi dividido', `−${a}h dividido por h é −${a}.`]]), dicas: ['h aparece em todos os termos de cima.', 'Ponha h em evidência.', 'Cancele o fator h, que é diferente de zero.'], passos: [{ expr: `(h*(${2 * k}*x+${k}*h-${a}))/h`, porque: 'h é fator comum dos três termos.' }, { expr: `${2 * k}*x+${k}*h-${a}`, porque: 'O fator h se cancela.' }] };
    },
  };

  const erro = acharErro((s, nivel) => {
    const a = s.inteiro(2, 6), b = sortear(() => s.inteiro(2, 6), (v) => v !== a), k = s.inteiro(2, 4), c = s.inteiro(2, 9);
    const casos = [
      () => ({ linhas: [`(x+${a})^2-x^2`, `x^2+${a * a}-x^2`, `${a * a}`], linhaErrada: 1, certas: [`(x+${a})^2-x^2`, `x^2+${2 * a}*x+${a * a}-x^2`, `${2 * a}*x+${a * a}`], titulo: 'Faltou o termo do meio', porque: `(x + ${a})² é x² + ${2 * a}x + ${a * a}. Os dois retângulos somam ${2 * a}x.` }),
      () => ({ linhas: [`${k}*(x+${a})-(x-${b})`, `${k}*x+${k * a}-x-${b}`, `${k - 1 === 1 ? '' : k - 1 + '*'}x+${k * a}-${b}`, `${k - 1 === 1 ? '' : k - 1 + '*'}x${mais(k * a - b)}`], linhaErrada: 1, certas: [`${k}*(x+${a})-(x-${b})`, `${k}*x+${k * a}-x+${b}`, `${k - 1 === 1 ? '' : k - 1 + '*'}x+${k * a}+${b}`, `${k - 1 === 1 ? '' : k - 1 + '*'}x+${k * a + b}`], titulo: 'O menos valeu só para o primeiro termo', porque: `Tirar x − ${b} é tirar x e devolver ${b}. O sinal do ${b} troca.` }),
      () => ({ linhas: [`(x^2+${a + b}*x+${a * b})/(x+${a})`, `((x+${a})*(x+${b}))/(x+${a})`, `(x+${b})/1`, `x+${b + a}`], linhaErrada: 3, certas: [`(x^2+${a + b}*x+${a * b})/(x+${a})`, `((x+${a})*(x+${b}))/(x+${a})`, `(x+${b})/1`, `x+${b}`], titulo: 'O fator cancelado voltou', porque: `Depois de cancelar x + ${a}, sobra só x + ${b}.` }),
      () => ({ linhas: [`(x^2+${c}*x)/x`, `(x*(x+${c}))/x`, `x+${c}`, `(${c}*x)`], linhaErrada: 3, certas: [`(x^2+${c}*x)/x`, `(x*(x+${c}))/x`, `x+${c}`], titulo: 'A soma virou multiplicação', porque: `x + ${c} já está pronto. Um termo com x e um número não se juntam.` }),
      () => ({ linhas: [`(x^2+${c})/x-${k}`, `x+${c}-${k}`, `x${mais(c - k)}`], linhaErrada: 1, certas: [`(x^2+${c})/x-${k}`, `x+${c}/x-${k}`], titulo: 'Só uma parcela foi dividida', porque: `O x divide as duas parcelas. O ${c} vira \`${c}/x\`.` }),
    ];
    return (nivel === 1 ? casos.slice(0, 2) : casos).filter((q) => { const l = q().linhas; return new Set(l).size === l.length; });
  });

  const lucro = {
    id: 'funcao-lucro', nome: 'Montar a função lucro', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const v = s.inteiro(2, 12), pr = v + s.inteiro(3, 20), F = 50 * s.inteiro(2, 12), q2 = nivel === 3, m = q2 ? 10 * s.inteiro(4, 12) : 0;
      if (q2) return { enunciado: `Vendendo q unidades, a receita é q(${m} − q) reais. O custo é ${reais(F)} fixos mais ${reais(v)} por unidade. Qual é o lucro?`, expr: `q*(${m}-q)-(${F}+${v}*q)`, opcoes: opcoes(`-q^2+${m - v}*q-${F}`, [[`-q^2+${m + v}*q-${F}`, 'O custo por unidade entrou como ganho', `O menos vale para o custo inteiro. ${v}q também sai.`], [`-q^2+${m - v}*q+${F}`, 'O custo fixo entrou como ganho', `O ${F} faz parte do custo e também é subtraído.`], [`q^2+${m - v}*q-${F}`, 'O sinal do q² mudou', 'q vezes −q é −q².']]), dicas: ['Lucro é receita menos custo total.', 'Ponha o custo inteiro entre parênteses.', 'Abra os parênteses e junte os termos com q.'], passos: [{ expr: `${m}*q-q^2-${F}-${v}*q`, porque: 'O menos troca o sinal de cada parcela do custo.' }, { expr: `-q^2+${m - v}*q-${F}`, porque: 'Junte os termos com q.' }] };
      return { enunciado: `Uma empresa vende cada unidade por ${reais(pr)}. O custo é ${reais(F)} fixos mais ${reais(v)} por unidade. Qual é o lucro com q unidades?`, expr: `${pr}*q-(${F}+${v}*q)`, opcoes: opcoes(`${pr - v}*q-${F}`, [[`${pr - v}*q+${F}`, 'O custo fixo entrou como ganho', 'O menos vale para o custo inteiro, inclusive a parte fixa.'], [`${pr + v}*q-${F}`, 'O custo por unidade entrou como ganho', `Cada unidade traz ${reais(pr)} e custa ${reais(v)}. Sobram ${reais(pr - v)}.`], [`${pr - v - F}*q`, 'O custo fixo foi multiplicado por q', `O custo fixo é pago uma vez, e não por unidade.`]]), dicas: ['Lucro é receita menos custo total.', `A receita é ${pr}q. O custo tem duas partes.`, 'Quanto sobra em cada unidade, antes do custo fixo?'], passos: [{ expr: `${pr}*q-${F}-${v}*q`, porque: 'O menos vale para as duas partes do custo.' }, { expr: `${pr - v}*q-${F}`, porque: `Cada unidade deixa ${reais(pr - v)}. Depois se paga o custo fixo.` }] };
    },
  };

  const porque = conceitual([
    { conceito: 'quadrado-da-soma', enunciado: 'Por que (a + b)² não é a² + b²?', certa: 'Porque o quadrado de lado a + b também contém dois retângulos de área ab.', erradas: [['Porque a soma deve ser feita só depois de elevar.', 'A ordem não é o motivo', 'Com 2 e 3: (2 + 3)² = 25, e 2² + 3² = 13. A diferença de 12 é 2·2·3, a área dos retângulos.'], ['Porque a fórmula só vale para números positivos.', 'Vale para qualquer sinal', 'O termo 2ab existe sempre. Ele só fica negativo quando a e b têm sinais diferentes.']] },
    { conceito: 'cancelar-fatores', enunciado: 'Por que, em (x + 3)/3, não se pode cancelar o 3?', certa: 'Porque o 3 de cima é uma parcela. Dividir por 3 vale para o numerador inteiro, inclusive o x.', erradas: [['Porque os números iguais só se cancelam quando são pares.', 'Ser par não importa', 'Com x = 6, (6 + 3)/3 = 3. Se o 3 fosse cancelado, sobraria 6 ou 7, e nenhum dos dois serve.'], ['Porque não se cancela nada quando há uma letra.', 'Letras também se cancelam, se forem fatores', 'Em 3x/3, o 3 multiplica tudo, e o resultado é x.']] },
    { conceito: 'dois-termos', enunciado: 'Por que 3(x + 2) é 3x + 6, e não 3x + 2?', certa: 'Porque são três grupos de x + 2. O 2 aparece três vezes, assim como o x.', erradas: [['Porque o número de fora sempre se soma ao de dentro.', 'Somando, daria 3x + 5', 'O 3 indica repetição. Cada parcela do grupo é repetida.'], ['Porque o último número precisa ser maior que o primeiro.', 'O tamanho não decide', 'Em 3(x + 0,5), o último número é 1,5.']] },
    { conceito: 'fator-comum', enunciado: 'Por que fatorar ajuda quando uma fração vira 0/0 em x = 3?', certa: 'Porque o zero em cima e embaixo vem do mesmo fator, x − 3. Para x diferente de 3, ele pode ser cancelado.', erradas: [['Porque 0/0 vale 1, e fatorar mostra isso.', '0/0 não tem um valor definido', '(x² − 9)/(x − 3) se aproxima de 6 perto de 3. Outras frações se aproximam de outros números.'], ['Porque fatorar troca o denominador por outro que nunca é zero.', 'O valor da fração não muda', 'A fração é a mesma. A fatoração só deixa visível o fator que pode ser cancelado quando x não é 3.']] },
    { conceito: 'conjugado', enunciado: 'Por que multiplicar por √x + 2 elimina a raiz de √x − 2?', certa: 'Porque diferença vezes soma dá a diferença dos quadrados, e o quadrado de √x é x.', erradas: [['Porque as duas raízes têm sinais contrários e se anulam sozinhas.', 'As duas raízes têm o mesmo sinal', 'O que se cancela são os termos do meio: +2√x e −2√x. A raiz some porque √x·√x = x.'], ['Porque multiplicar por uma soma sempre elimina raízes.', 'Depende da soma', '(√x + 2)(√x + 2) = x + 4√x + 4 ainda tem raiz. É a troca do sinal que faz os termos do meio sumirem.']] },
  ]);

  NEXO.motor.registrar({
    id: 'm04', numero: 4, nome: 'Álgebra', lugar: 'Biblioteca', trilha: 'base', exige: ['m01', 'm02', 'm03'],
    tipos: [distributiva, quadrado, coeficiente, mental, fatorar, cancelar, somaAlg, conjugado, passo, erro, lucro, porque],
    entender: [
      { titulo: 'O fator vale para o parêntese inteiro', texto: 'Um retângulo de altura 3 e base dividida em duas partes tem a altura 3 nas duas. A área total é a soma das duas áreas. Essa é a distributiva.',
        objeto: 'distributiva', dados: { a: 3, b: 4, c: 2 }, experimente: 'Mude a altura e veja que as duas áreas mudam juntas.', regra: '`a*(b+c)=a*b+a*c`' },
      { titulo: 'O quadrado da soma tem quatro partes', texto: 'Um quadrado de lado a + b tem um quadrado a², um quadrado b² e mais dois retângulos ab. Quem escreve só a² + b² esquece os dois retângulos.',
        objeto: 'quadradoDaSoma', dados: { a: 5, b: 3, max: 9 }, experimente: 'Deixe b bem pequeno. O que acontece com b² e com os retângulos? É por isso que, na derivada, h² perde importância antes de 2xh.', regra: '`(a+b)^2=a^2+2*a*b+b^2`' },
      { titulo: 'Diferença vezes soma', texto: 'Ao multiplicar (a − b)(a + b), aparecem quatro produtos. Os dois do meio são opostos e se cancelam. Sobra a diferença dos quadrados.',
        objeto: 'sequencia', dados: { rotulo: 'Passo', itens: [['(x-3)*(x+3)', 'Cada termo do primeiro multiplica cada termo do segundo.'], ['x^2+3*x-3*x-9', 'Quatro produtos. Olhe os dois do meio.'], ['x^2-9', '3x e −3x se cancelam.'], ['(raiz(x)-3)*(raiz(x)+3)=x-9', 'Com uma raiz no lugar de x, a raiz desaparece. Esse é o conjugado.']] }, experimente: 'Antes do último passo, pense: quanto é a raiz de x vezes ela mesma?', regra: '`(a-b)*(a+b)=a^2-b^2`' },
      { titulo: 'Só se cancelam fatores', texto: 'Dividir desfaz a multiplicação. Por isso, só dá para cancelar um número ou uma expressão que multiplica o numerador inteiro. Uma parcela não pode ser cancelada.',
        objeto: 'alternar', dados: { opcoes: [
          { expr: '(3*x)/3', passos: ['(3*x)/3', 'x'], texto: 'O 3 multiplica tudo o que está em cima. Pode ser cancelado.' },
          { expr: '(x+3)/3', passos: ['(x+3)/3', 'x/3+3/3', 'x/3+1'], texto: 'O 3 é uma parcela. A divisão vale para o x também, então não basta riscar os dois números.' },
          { expr: '(3*x+6)/3', passos: ['(3*x+6)/3', '(3*(x+2))/3', 'x+2'], texto: 'Depois de fatorar, o 3 passa a multiplicar tudo. Agora pode ser cancelado.' }] }, experimente: 'Troque x por 6 em cada caso e confira se o valor se mantém.' },
    ],
    exemplos: [
      { tipos: ['distributiva', 'funcao-lucro'], titulo: 'Abrir dois parênteses', enunciado: 'Simplifique a expressão.', expr: '4*(x-2)-3*(x-5)',
        passos: [{ expr: '4*x-8-3*x+15', porque: 'Cada fator multiplica as duas parcelas. −3 vezes −5 é +15.' }, { expr: 'x+7', porque: '4x − 3x = x, e −8 + 15 = 7.' }],
        erro: 'escrever −15. O −3 multiplica também o −5, e o produto de dois negativos é positivo.', confere: 'troque x por 10. 4·8 − 3·5 = 17, e 10 + 7 = 17.' },
      { tipos: ['quadrado', 'coeficiente', 'produto-rapido'], titulo: 'Quadrado de uma diferença', enunciado: 'Desenvolva o quadrado.', expr: '(x-6)^2',
        passos: [{ expr: '(x-6)*(x-6)', porque: 'Escreva o grupo duas vezes.' }, { expr: 'x^2-6*x-6*x+36', porque: 'São quatro produtos. −6 vezes −6 é +36.' }, { expr: 'x^2-12*x+36', porque: 'Os dois termos do meio são iguais e se somam.' }],
        erro: 'escrever x² − 36 ou x² + 36, sem os −12x.', confere: 'troque x por 10. 4² = 16, e 100 − 120 + 36 = 16.' },
      { tipos: ['fatorar'], titulo: 'Fatorar pela soma e pelo produto', enunciado: 'Escreva como produto.', expr: 'x^2-x-12',
        passos: [{ expr: 'x^2-4*x+3*x-12', porque: 'Procure dois números com soma −1 e produto −12: são −4 e 3.' }, { expr: 'x*(x-4)+3*(x-4)', porque: 'Agrupe de dois em dois. O fator x − 4 aparece nos dois.' }, { expr: '(x-4)*(x+3)', porque: 'Ponha x − 4 em evidência.' }],
        erro: 'trocar os sinais e escrever (x + 4)(x − 3), que tem soma +1.', confere: 'multiplique de volta. x² + 3x − 4x − 12 = x² − x − 12.' },
      { tipos: ['cancelar', 'proximo-passo', 'achar-erro', 'por-que'], titulo: 'Desfazer uma indeterminação', enunciado: 'Com x = 5, esta fração vira 0/0. Simplifique para x diferente de 5.', expr: '(x^2-25)/(x-5)',
        passos: [{ expr: '((x-5)*(x+5))/(x-5)', porque: 'A diferença de quadrados mostra o fator que zera em cima e embaixo.' }, { expr: 'x+5', porque: 'Com x diferente de 5, o fator x − 5 não é zero e pode ser cancelado.' }],
        erro: 'riscar x com x e 25 com 5. Eles são parcelas, e não fatores.', confere: 'troque x por 6. 11 ÷ 1 = 11, e 6 + 5 = 11.' },
      { tipos: ['somar-algebricas'], titulo: 'Somar frações com letras', enunciado: 'Escreva como uma única fração.', expr: '2/x+3/(x+1)',
        passos: [{ expr: '(2*(x+1))/(x*(x+1))+(3*x)/(x*(x+1))', porque: 'O denominador comum é o produto. Cada numerador recebe o fator que faltava.' }, { expr: '(5*x+2)/(x*(x+1))', porque: '2x + 2 + 3x = 5x + 2.' }],
        erro: 'somar os denominadores e escrever 5/(2x + 1).', confere: 'troque x por 1. `2+3/2=7/2`, e a resposta dá `7/2`.' },
      { tipos: ['conjugado'], titulo: 'Usar o conjugado', enunciado: 'Com x = 9, esta fração vira 0/0. Simplifique para x diferente de 9.', expr: '(raiz(x)-3)/(x-9)',
        passos: [{ expr: '((raiz(x)-3)*(raiz(x)+3))/((x-9)*(raiz(x)+3))', porque: 'Multiplique em cima e embaixo pela soma, que é o conjugado da diferença.' }, { expr: '(x-9)/((x-9)*(raiz(x)+3))', porque: 'Diferença vezes soma: a raiz de cima desaparece.' }, { expr: '1/(raiz(x)+3)', porque: 'O fator x − 9 se cancela.' }],
        erro: 'abrir também o denominador. Deixe x − 9 fechado, porque ele vai ser cancelado.', confere: 'troque x por 16. `1/7` nas duas escritas.' },
    ],
    empresa: { texto: 'Lucro é a receita menos o custo inteiro. O custo tem uma parte fixa e uma parte por unidade, e o menos vale para as duas.', tipos: ['funcao-lucro'] },
    calculo: { titulo: 'Desfazer 0/0', expr: '(x^2-9)/(x-3)', texto: 'Em limites, trocar x por 3 aqui dá 0/0, que não tem valor definido. A saída é álgebra: fatorar, cancelar o fator x − 3 e só então olhar para perto de 3. Como x se aproxima de 3 sem ser 3, o fator cancelado não é zero. Quando há raízes, o conjugado faz esse papel.', tipo: 'proximo-passo', nivel: 2 },
  });
})(globalThis.NEXO);
