// Módulo 1: cálculo mental, sinais e ordem das operações.
(function (NEXO) {
  'use strict';
  const { reais } = NEXO.num;
  const p = (n) => (n < 0 ? '(' + n + ')' : String(n)); // negativo no meio da conta vai entre parênteses
  const naoZero = (s, a, b) => { let v; do v = s.inteiro(a, b); while (v === 0); return v; };
  const faixa = (nivel, a, b, c) => [a, b, c][nivel - 1];

  const somaSinais = {
    id: 'soma-sinais', nome: 'Somar e subtrair com sinais', formato: 'numero', rapido: true, segundos: 6,
    gerar(s, nivel) {
      const M = faixa(nivel, 9, 20, 50);
      const a = naoZero(s, -M, M), b = -s.inteiro(2, M), c = nivel > 1 ? naoZero(s, -M, M) : 0;
      const expr = `${a}-${p(b)}` + (c ? `+${p(c)}` : '');
      const r = a - b + c;
      return {
        enunciado: 'Quanto dá?', expr, resposta: r,
        erros: [
          { valor: a + b + c, titulo: 'Os dois sinais de menos viraram um só', porque: `Tirar uma dívida de ${-b} melhora o saldo em ${-b}. Por isso −(${b}) vira +${-b}.`.replace(`(${b})`, `(−${-b})`) },
          { valor: -a - b + c, titulo: 'O sinal do primeiro número mudou', porque: 'O menos do meio vale só para o que vem depois dele. O primeiro número continua como estava.' },
        ],
        dicas: ['Pense em saldo: positivo é dinheiro, negativo é dívida.', 'Subtrair uma dívida é o mesmo que ganhar o valor dela.', `Troque −(−${-b}) por +${-b} e faça a conta da esquerda para a direita.`],
        passos: [{ expr: `${a}+${-b}` + (c ? `+${p(c)}` : ''), porque: 'Subtrair um negativo é somar o oposto dele.' }, { expr: String(r), porque: 'Junte os valores da esquerda para a direita.' }],
      };
    },
  };

  const produtoSinais = {
    id: 'produto-sinais', nome: 'Multiplicar com sinais', formato: 'numero', rapido: true, segundos: 6,
    gerar(s, nivel) {
      const M = faixa(nivel, 9, 12, 12);
      const v = [naoZero(s, -M, M), -s.inteiro(2, M)];
      if (nivel === 3) v.push(naoZero(s, -5, 5));
      const r = v.reduce((x, y) => x * y, 1), neg = v.filter((x) => x < 0).length;
      return {
        enunciado: 'Quanto dá?', expr: v.map((x, i) => (i ? p(x) : String(x))).join('*'), resposta: r,
        erros: [
          { valor: -r, titulo: 'O valor está certo, o sinal não', porque: `Cada fator negativo inverte o lado na reta. Aqui há ${neg} ${neg === 1 ? 'fator negativo, então o lado se inverte uma vez' : 'fatores negativos, então o lado se inverte ' + neg + ' vezes'}.` },
          { valor: v.reduce((x, y) => x + y, 0), titulo: 'Os números foram somados', porque: 'O ponto entre os números indica multiplicação.' },
        ],
        dicas: ['Separe o trabalho: primeiro o sinal, depois o valor.', 'Conte os fatores negativos. Cada um inverte o lado na reta.', neg % 2 ? 'Com uma quantidade ímpar de inversões, o resultado fica negativo.' : 'Com uma quantidade par de inversões, o resultado fica positivo.'],
        passos: [{ expr: (r < 0 ? '-' : '') + '(' + v.map(Math.abs).join('*') + ')', porque: `${neg} ${neg === 1 ? 'inversão' : 'inversões'} de lado: resultado ${r < 0 ? 'negativo' : 'positivo'}.` }, { expr: String(r), porque: 'Agora é só multiplicar os valores.' }],
      };
    },
  };

  const potenciaSinal = {
    id: 'potencia-sinal', nome: 'O que o expoente alcança', formato: 'numero', rapido: true, segundos: 7,
    gerar(s, nivel) {
      const b = s.inteiro(2, faixa(nivel, 6, 10, 12)), dentro = s.real() < 0.5;
      const c = nivel === 3 ? naoZero(s, -9, 9) : 0;
      const base = dentro ? `(-${b})^2` : `-${b}^2`, q = dentro ? b * b : -b * b;
      return {
        enunciado: 'Quanto dá?', expr: base + (c ? `+${p(c)}` : ''), resposta: q + c, dados: { b, dentro, c },
        erros: [
          { valor: -q + c, titulo: dentro ? 'O sinal também estava elevado ao quadrado' : 'O expoente não alcança esse sinal', porque: dentro ? `Os parênteses põem o sinal dentro da base: (−${b})·(−${b}) = ${b * b}.` : `Sem parênteses, o expoente vale só para o ${b}. A conta é −(${b}·${b}) = −${b * b}.` },
          { valor: (dentro ? -2 * b : -2 * b) + c, titulo: 'O expoente virou multiplicação por 2', porque: `Elevar ao quadrado é multiplicar o número por ele mesmo: ${b}·${b}, e não ${b}·2.` },
        ],
        dicas: ['Veja o que está encostado no expoente: um número ou um parêntese?', 'O expoente vale só para o que está imediatamente antes dele.', dentro ? `Escreva por extenso: (−${b})·(−${b}).` : `Escreva por extenso: −(${b}·${b}).`],
        passos: [{ expr: (dentro ? `(-${b})*(-${b})` : `-(${b}*${b})`) + (c ? `+${p(c)}` : ''), porque: dentro ? 'O parêntese inteiro é a base.' : `Só o ${b} é a base; o menos fica do lado de fora.` }, { expr: String(q + c), porque: 'Multiplique e depois junte o que sobrou.' }],
      };
    },
  };

  const ordem = {
    id: 'ordem', nome: 'Ordem das operações', formato: 'numero', rapido: false,
    gerar(s, nivel) {
      const M = faixa(nivel, 9, 12, 15);
      const a = s.inteiro(2, M), b = s.inteiro(2, 9), c = s.inteiro(2, 9), d = nivel > 1 ? s.inteiro(2, M) : 0;
      const q = nivel === 3 ? s.inteiro(2, 5) : 0;
      const sinal = s.real() < 0.5 ? 1 : -1, op = sinal > 0 ? '+' : '-';
      const expr = `${a}${op}${b}*${c}` + (d ? `-${d}` : '') + (q ? `+${q}^2` : '');
      const r = a + sinal * b * c - d + q * q;
      return {
        enunciado: 'Resolva na ordem certa.', expr, resposta: r,
        erros: [
          { valor: (a + sinal * b) * c - d + q * q, titulo: 'A conta foi feita da esquerda para a direita', porque: `${b}·${c} são ${b} grupos de ${c}. O ${a} não faz parte desses grupos, então só entra depois.` },
          ...(q ? [{ valor: a + sinal * b * c - d + 2 * q, titulo: 'O expoente virou multiplicação por 2', porque: `${q}² é ${q}·${q}, e não ${q}·2.` }] : []),
        ],
        dicas: ['Procure os grupos: que números estão ligados por multiplicação?', 'Potência resume multiplicações, e multiplicação resume somas. Resolva primeiro o que está mais resumido.', `Comece por ${q ? q + '² e ' : ''}${b}·${c}.`],
        passos: [{ expr: `${a}${op}${b * c}` + (d ? `-${d}` : '') + (q ? `+${q * q}` : ''), porque: 'Potências e multiplicações primeiro: elas resumem somas.' }, { expr: String(r), porque: 'Agora some e subtraia da esquerda para a direita.' }],
      };
    },
  };

  const mental = {
    id: 'mental', nome: 'Contas de cabeça', formato: 'numero', rapido: true, segundos: 8,
    gerar(s, nivel) {
      const caso = s.um(['soma', 'troco', 'vezes']);
      if (caso === 'soma') {
        const a = s.inteiro(12, faixa(nivel, 49, 89, 389)), u = s.inteiro(6, 9), b = 10 * s.inteiro(1, faixa(nivel, 4, 8, 28)) + u, falta = 10 - u;
        return {
          enunciado: 'Quanto dá?', expr: `${a}+${b}`, resposta: a + b,
          erros: [...(a % 10 + u > 9 ? [{ valor: a + b - 10, titulo: 'Faltou uma dezena', porque: 'Quando as unidades passam de 9, dez delas formam uma dezena a mais.' }] : []), { valor: a + b + 2 * falta, titulo: 'O ajuste foi para o lado errado', porque: `Ao trocar ${b} por ${b + falta}, você somou ${falta} a mais. É preciso devolver esse valor.` }],
          dicas: ['Arredonde um dos números para a dezena mais próxima.', `${b} está a ${falta} de ${b + falta}.`, `Faça ${a} + ${b + falta} e tire ${falta}.`],
          passos: [{ expr: `${a}+${b + falta}-${falta}`, porque: 'Somar um número redondo é mais fácil; depois se devolve o excesso.' }, { expr: String(a + b), porque: 'O total não muda, porque o que entrou a mais saiu.' }],
        };
      }
      if (caso === 'troco') {
        const t = faixa(nivel, 100, 200, 1000), b = s.inteiro(2, t / 10 - 1) * 10 - s.inteiro(1, 9), k = Math.ceil(b / 10) * 10;
        return {
          enunciado: 'Quanto dá?', expr: `${t}-${b}`, resposta: t - b,
          erros: [{ valor: t - b + 10, titulo: 'Sobrou uma dezena', porque: `Confira somando: ${b} + ${t - b + 10} passa de ${t}.` }],
          dicas: ['Pense como quem dá o troco: quanto falta para chegar ao total?', `De ${b} até ${k} faltam ${k - b}.`, `Agora some o que falta de ${k} até ${t}.`],
          passos: [{ expr: `(${k}-${b})+(${t}-${k})`, porque: 'Subtrair é medir a distância entre dois números; dá para medir em dois trechos.' }, { expr: String(t - b), porque: 'Some os dois trechos.' }],
        };
      }
      const a = s.inteiro(3, 9), b = 10 * s.inteiro(1, faixa(nivel, 2, 5, 9)) + s.inteiro(2, 9), d = Math.floor(b / 10) * 10, u = b - d;
      return {
        enunciado: 'Quanto dá?', expr: `${a}*${b}`, resposta: a * b,
        erros: [{ valor: a * d + u, titulo: 'Só a dezena foi multiplicada', porque: `São ${a} grupos de ${b}. Cada grupo leva ${d} e também ${u}.` }, ...(a * u > 9 ? [{ valor: a * b - 10 * Math.floor(a * u / 10), titulo: 'A dezena das unidades ficou para trás', porque: `${a}·${u} = ${a * u}. Isso já traz ${10 * Math.floor(a * u / 10)} para somar a ${a * d}.` }] : [])],
        dicas: [`Separe ${b} em dezenas e unidades.`, `${b} = ${d} + ${u}.`, `Calcule ${a}·${d} e ${a}·${u}, depois some.`],
        passos: [{ expr: `${a}*${d}+${a}*${u}`, porque: 'Cada um dos grupos tem dezenas e unidades. É a distributiva em ação.' }, { expr: String(a * b), porque: 'Some as duas partes.' }],
      };
    },
  };

  const proximo = {
    id: 'parenteses-passo', nome: 'Só o próximo passo: tirar parênteses', formato: 'escolha', rapido: false,
    gerar(s, nivel) {
      const c = s.inteiro(3, 20), b = c + s.inteiro(5, 40), a = b + s.inteiro(5, 80);
      if (nivel === 1) return {
        enunciado: 'Tire os parênteses. Qual é o próximo passo?', expr: `${a}-(${b}-${c})`,
        opcoes: [
          { expr: `${a}-${b}+${c}`, certa: true },
          { expr: `${a}-${b}-${c}`, titulo: 'O menos valeu só para o primeiro termo', porque: `O menos está na frente do parêntese inteiro. Se o custo ficou ${c} menor, sobra ${c} a mais.` },
          { expr: `${a}+${b}-${c}`, titulo: 'O sinal do primeiro termo se perdeu', porque: `O ${b} está sendo subtraído. Sem os parênteses, ele continua com o menos.` },
        ],
        dicas: ['Leia como uma história: de um total, você tira um custo que teve desconto.', 'O que acontece com o resultado se o custo diminui?', 'O menos muda o sinal de cada parcela de dentro.'],
        passos: [{ expr: `${a}-${b}+${c}`, porque: 'Tirar uma diferença é tirar o primeiro valor e devolver o segundo.' }],
      };
      // Níveis 2 e 3: o mesmo passo dentro de f(x + h) − f(x).
      const k = s.inteiro(2, 9), m = s.inteiro(1, 9), quad = nivel === 3;
      const q = quad ? 'x^2+2*x*h+h^2' : '', ini = quad ? `(${q}-${k}*x-${k}*h+${m})` : `(${k}*x+${k}*h-${m})`;
      const f = quad ? `(x^2-${k}*x+${m})` : `(${k}*x-${m})`, abre = ini.slice(1, -1);
      return {
        enunciado: `Se f(x) = ${quad ? `x² − ${k}x + ${m}` : `${k}x − ${m}`}, falta tirar os parênteses de f(x + h) − f(x). Qual é o próximo passo?`,
        expr: `${ini}-${f}`, calculo: true,
        opcoes: quad ? [
          { expr: `${abre}-x^2+${k}*x-${m}`, certa: true },
          { expr: `${abre}-x^2-${k}*x+${m}`, titulo: 'O menos valeu só para o primeiro termo', porque: 'Você está subtraindo f(x) inteira. Cada parcela dela troca de sinal, e não só a primeira.' },
          { expr: `${abre}-x^2+${k}*x+${m}`, titulo: 'O último sinal não mudou', porque: `O +${m} também faz parte de f(x). Ao subtrair a função inteira, ele vira −${m}.` },
        ] : [
          { expr: `${abre}-${k}*x+${m}`, certa: true },
          { expr: `${abre}-${k}*x-${m}`, titulo: 'O menos valeu só para o primeiro termo', porque: `Você está subtraindo f(x) inteira. O −${m} de dentro vira +${m}.` },
          { expr: `${abre}+${k}*x+${m}`, titulo: 'O sinal do primeiro termo se perdeu', porque: `O ${k}x está sendo subtraído, então fica com o menos.` },
        ],
        dicas: ['Trate f(x) como um pacote que está sendo retirado por inteiro.', 'Quantas parcelas existem dentro do segundo parêntese? Todas são atingidas.', 'Escreva cada parcela do segundo parêntese com o sinal trocado.'],
        passos: [{ expr: quad ? `${abre}-x^2+${k}*x-${m}` : `${abre}-${k}*x+${m}`, porque: 'O menos troca o sinal de cada parcela de f(x).' }],
      };
    },
  };

  const acharErro = {
    id: 'achar-erro', nome: 'Encontre o erro', formato: 'linha', rapido: false,
    gerar(s, nivel) {
      const a = s.inteiro(20, 60), b = s.inteiro(2, 6), c = s.inteiro(3, 9), d = c + s.inteiro(2, 9), q = s.inteiro(3, 9);
      const casos = [
        () => ({ // sinal na distributiva
          linhas: [`${a}-${b}*(${c}-${d})`, `${a}-${b}*(-${d - c})`, `${a}-${b * (d - c)}`, String(a - b * (d - c))], linhaErrada: 2,
          titulo: 'Menos vezes menos', porque: `−${b}·(−${d - c}) é tirar ${b} dívidas de ${d - c}. Isso soma ${b * (d - c)}, em vez de subtrair.` }),
        () => ({ // expoente e sinal
          linhas: [`${a}-${q}^2+${c}`, `${a}+${q * q}+${c}`, String(a + q * q + c)], linhaErrada: 1,
          titulo: 'O expoente não alcança o sinal', porque: `Em ${a} − ${q}², só o ${q} está ao quadrado. O menos continua: ${a} − ${q * q}.` }),
        () => ({ // ordem
          linhas: [`${a}+${b}*${d}-${c}`, `${a + b}*${d}-${c}`, `${(a + b) * d}-${c}`, String((a + b) * d - c)], linhaErrada: 1,
          titulo: 'A soma passou na frente', porque: `O ${a} não faz parte dos ${b} grupos de ${d}. Primeiro ${b}·${d}, depois a soma.` }),
        () => ({ // conta certa, distribuição incompleta
          linhas: [`${a}-(${d}-${c})+${q}`, `${a}-${d}-${c}+${q}`, `${a - d - c}+${q}`, String(a - d - c + q)], linhaErrada: 1,
          titulo: 'O menos valeu só para o primeiro termo', porque: `Ao tirar os parênteses, o −${c} vira +${c}, porque o menos vale para todas as parcelas.` }),
      ];
      const e = s.um(nivel === 1 ? casos.slice(1, 3) : casos)();
      return { ...e, enunciado: 'Uma destas passagens tem um erro. Em que linha ele aparece pela primeira vez?',
        dicas: ['Compare cada linha com a anterior: as duas precisam valer o mesmo.', 'Não procure só o resultado final. O erro vem antes dele.', 'Calcule a primeira linha por sua conta e veja até onde o valor se mantém.'], passos: [] };
    },
  };

  const lucro = {
    id: 'lucro', nome: 'Lucro, saldo e prejuízo', formato: 'numero', rapido: false,
    gerar(s, nivel) {
      const esc = faixa(nivel, 10, 10, 100);
      const R = esc * s.inteiro(12, 60), C = esc * s.inteiro(8, 50), D = esc * s.inteiro(1, 6), F = nivel > 1 ? esc * s.inteiro(2, 12) : 0;
      const r = R - (C - D + F), lugar = s.um(['A cantina', 'A copiadora', 'A empresa júnior']);
      return {
        enunciado: `${lugar} recebeu ${reais(R)} no mês. Os materiais custariam ${reais(C)}, mas houve um desconto de ${reais(D)}.${F ? ` O frete custou ${reais(F)}.` : ''} Qual foi o resultado? Use o sinal de menos se houve prejuízo.`,
        exprOculta: `${R}-(${C}-${D}${F ? `+${F}` : ''})`, resposta: r, dados: { R, C, D, F }, unidade: 'R$',
        erros: [
          { valor: R - C - D - F, titulo: 'O desconto entrou como custo', porque: 'Desconto diminui o que se paga. Se o custo cai, o resultado sobe.' },
          ...(F ? [{ valor: R - C + D + F, titulo: 'O frete entrou como ganho', porque: 'O frete também é custo, então diminui o resultado.' }] : []),
          { valor: -r, titulo: r < 0 ? 'Faltou indicar o prejuízo' : 'Aqui houve lucro', porque: r < 0 ? 'Os custos passaram da receita, então o resultado é negativo.' : 'A receita passou dos custos, então o resultado é positivo.' },
        ],
        dicas: ['Separe o que entrou do que saiu.', 'Calcule primeiro o custo total, já com o desconto.', 'Resultado = receita − (custo total).'],
        passos: [{ expr: `${R}-(${C}-${D}${F ? `+${F}` : ''})`, porque: 'Tudo o que é custo fica junto, dentro dos parênteses.' }, { expr: `${R}-${p(C - D + F)}`, porque: 'Custo total do mês.' }, { expr: String(r), porque: r < 0 ? 'Negativo: os custos passaram da receita.' : r === 0 ? 'Zero: a receita só cobriu os custos.' : 'Positivo: sobrou dinheiro.' }],
      };
    },
  };

  const PORQUES = [
    { conceito: 'tirar-divida', enunciado: 'Por que tirar uma dívida de R$ 5 aumenta o saldo em R$ 5?', certa: 'Porque o saldo já contava com essa dívida, e ela deixou de pesar.', erradas: [['Porque dois sinais de menos sempre dão mais.', 'A frase é uma regra decorada e falha na soma', 'Em −2 − 3 há dois sinais de menos e o resultado é −5. O que importa é retirar algo negativo.'], ['Porque o valor absoluto de uma dívida é positivo.', 'O valor absoluto não explica a mudança', 'O saldo sobe porque a dívida foi retirada, e não porque o número perdeu o sinal.']] },
    { conceito: 'negativo-vezes-negativo', enunciado: 'Por que (−2)·(−3) é positivo?', certa: 'Porque (−2)·3 + (−2)·(−3) precisa dar (−2)·0, que é zero. Como a primeira parte vale −6, a segunda vale 6.', erradas: [['Porque todo produto de números iguais em sinal é maior que os fatores.', 'Tamanho não decide o sinal', 'Por exemplo, 0,5·0,5 = 0,25 é menor que os fatores. O sinal vem de manter a distributiva funcionando.'], ['Porque os dois sinais se juntam e formam o desenho de um +.', 'Isso é um truque visual', 'O desenho ajuda a lembrar, mas não explica. A razão é manter a distributiva válida também para negativos.']] },
    { conceito: 'alcance-do-expoente', enunciado: 'Por que −3² é diferente de (−3)²?', certa: 'Porque, sem parênteses, o expoente vale só para o 3; o menos é aplicado depois.', erradas: [['Porque números negativos não podem ser elevados ao quadrado.', 'Negativos têm quadrado', '(−3)·(−3) = 9 é uma conta normal. A diferença está no que o expoente alcança.'], ['Porque −3² tem uma conta a menos para fazer.', 'A quantidade de contas não é o motivo', 'O que muda é a base da potência: 3 em um caso e −3 no outro.']] },
    { conceito: 'ordem', enunciado: 'Por que a multiplicação vem antes da soma em 2 + 3·4?', certa: 'Porque 3·4 resume 4 + 4 + 4. Trocando, a conta é 2 + 4 + 4 + 4.', erradas: [['Porque a multiplicação dá sempre um número maior.', 'Nem sempre é maior', '3·0,5 = 1,5 é menor que 3 + 0,5. A ordem vem do significado: 3·4 é uma soma resumida.'], ['Porque a multiplicação aparece mais à direita.', 'A posição não decide', 'Em 3·4 + 2, a multiplicação está à esquerda e também vem primeiro.']] },
    { conceito: 'menos-no-parentese', enunciado: 'Por que, em 100 − (30 − 5), o 5 passa a ser somado quando se tiram os parênteses?', certa: 'Porque tirar 30 é tirar 5 a mais do que se devia; é preciso devolver esses 5.', erradas: [['Porque o sinal alterna a cada número da conta.', 'Os sinais não se alternam por posição', 'Em 100 − (30 + 5), os dois ficam com menos: 100 − 30 − 5. O sinal depende do que está dentro.'], ['Porque o 5 é o menor número da conta.', 'O tamanho não importa', 'Em 100 − (5 − 30), é o 30 que passa a ser somado. O que conta é o sinal de cada parcela.']] },
    { conceito: 'compensar', enunciado: 'Por que 48 + 29 pode virar 48 + 30 − 1?', certa: 'Porque 29 é 30 − 1. O valor é o mesmo, só foi escrito de outro jeito.', erradas: [['Porque uma diferença de 1 não altera o resultado.', 'Uma unidade altera, sim', 'Se o 1 não fosse devolvido, a soma daria 78 em vez de 77.'], ['Porque sempre se pode arredondar uma soma.', 'Arredondar sozinho muda o valor', 'O truque funciona porque o excesso é devolvido logo depois.']] },
  ];
  const porque = {
    id: 'por-que', nome: 'Por que funciona?', formato: 'escolha', rapido: false, conceitual: true, total: PORQUES.length,
    gerar(s) {
      const q = s.um(PORQUES);
      return { conceito: q.conceito, enunciado: q.enunciado, opcoes: [{ texto: q.certa, certa: true }, ...q.erradas.map(([texto, titulo, pq]) => ({ texto, titulo, porque: pq }))],
        dicas: ['Teste cada frase com um exemplo pequeno.', 'Desconfie de regras que só dizem "sempre".', 'Procure a frase que explica o motivo, e não a que descreve o resultado.'], passos: [] };
    },
  };

  NEXO.motor.registrar({
    id: 'm01', numero: 1, nome: 'Cálculo mental, sinais e ordem das operações', lugar: 'Cantina', trilha: 'base', exige: [],
    tipos: [somaSinais, produtoSinais, potenciaSinal, ordem, mental, proximo, acharErro, lucro, porque],
    // Conteúdo das telas. Os objetos ficam em js/ui/objetos.js.
    entender: [
      { titulo: 'O saldo junta entradas e dívidas', texto: 'Entradas são números positivos. Dívidas são números negativos. O saldo é a soma dos dois: cada unidade de entrada anula uma unidade de dívida, e o sinal do resultado é o do lado que sobra.',
        objeto: 'pares', dados: { positivos: 7, negativos: 4 }, experimente: 'Deixe as dívidas maiores que as entradas. De que lado sobram unidades?',
        regra: '`7+(-4)=3` e `4+(-7)=-3`. Com sinais diferentes, subtraia os tamanhos e fique com o sinal do maior.' },
      { titulo: 'Tirar uma dívida faz o saldo subir', texto: 'Se uma dívida sai da lista, ela para de pesar, e o saldo sobe. Por isso, subtrair um número negativo dá o mesmo resultado que somar o oposto dele.',
        objeto: 'fichas', dados: { valores: [8, -5, -3, 4] }, experimente: 'Tire a dívida de 5 e veja para que lado o saldo anda.', regra: '`a-(-b)=a+b`' },
      { titulo: 'Um fator negativo inverte o lado', texto: 'Multiplicar por −1 leva o número para o outro lado do zero, à mesma distância. Um fator negativo muda o tamanho e também troca o lado.',
        objeto: 'fator', dados: { base: 3, min: -4, max: 4, inicial: 2 }, experimente: 'Leve o fator de 2 até −2. O que muda e o que continua igual?', regra: '`(-2)*3=-6`' },
      { titulo: 'Dois fatores negativos invertem duas vezes', texto: 'Agora o ponto de partida é uma dívida de 3. Repetir a dívida 2 vezes leva a −6. Tirar a dívida 2 vezes faz o contrário: leva a +6. A cada passo do fator para baixo, o resultado sobe 3, e isso continua valendo depois do zero.',
        objeto: 'fator', dados: { base: -3, min: -4, max: 4, inicial: 2 }, experimente: 'Passe o fator por 2, 1, 0, −1 e −2. O resultado vai de −6 a −3, chega a 0 e segue subindo. Para onde?', regra: '`(-2)*(-3)=6`. Sinais iguais dão produto positivo, e sinais diferentes dão produto negativo.' },
      { titulo: 'O expoente só alcança o que está encostado nele', texto: 'Sem parênteses, o expoente vale só para o número. Com parênteses, vale para tudo o que está dentro, inclusive o sinal.',
        objeto: 'alternar', dados: { opcoes: [
          { expr: '-3^2', passos: ['-3^2', '-(3*3)', '-9'], texto: 'O expoente está encostado no 3. O menos fica do lado de fora.' },
          { expr: '(-3)^2', passos: ['(-3)^2', '(-3)*(-3)', '9'], texto: 'O expoente está encostado no parêntese. O menos entra na multiplicação duas vezes.' }] }, experimente: 'Compare as duas escritas e veja o que é multiplicado em cada uma.' },
      { titulo: 'A multiplicação é uma soma resumida', texto: 'Em 2 + 3·4, o 3·4 quer dizer três grupos de quatro. O 2 não faz parte dos grupos. Por isso a multiplicação vem antes: primeiro se abre o que está resumido, depois se soma.',
        objeto: 'grupos', dados: { soltas: 2, grupos: 3, tamanho: 4 }, experimente: 'Se você somasse 2 + 3 antes, quantos grupos de quatro apareceriam? Seriam cinco, e a conta só tem três.' },
    ],
    empresa: { texto: 'Lucro é o que entrou menos tudo o que saiu. Desconto diminui o custo. Frete e taxas aumentam. Os parênteses servem para juntar os custos antes de tirá-los da receita.', tipos: ['lucro'] },
    exemplos: [
      { tipos: ['soma-sinais'], titulo: 'Subtrair um negativo', enunciado: 'Quanto dá esta conta?', expr: '-6-(-10)+3',
        passos: [{ expr: '-6+10+3', porque: 'Você tira uma dívida de 10, então o saldo sobe 10.' }, { expr: '4+3', porque: 'De −6, subir 10 passa pelo zero e chega a 4.' }, { expr: '7', porque: 'Some o que falta.' }],
        erro: 'trocar também o sinal do 6. O menos do meio vale só para o que vem depois dele.', confere: 'faça o caminho de volta. `7-3-10=-6`, que é o ponto de partida.' },
      { tipos: ['produto-sinais'], titulo: 'Multiplicar negativos', enunciado: 'Quanto dá este produto?', expr: '(-4)*(-7)',
        passos: [{ expr: '4*7', porque: 'Decida primeiro o sinal. São dois fatores negativos: o lado se inverte duas vezes e volta a ser positivo.' }, { expr: '28', porque: 'Depois multiplique os tamanhos.' }],
        erro: 'levar essa regra para a soma. Em `-4-7`, há dois sinais de menos e o resultado é −11, porque são duas dívidas somadas.', confere: 'veja a sequência `(-4)*1=-4`, `(-4)*0=0`, `(-4)*(-1)=4`. Ela sobe de 4 em 4 e chega a 28 no fator −7.' },
      { tipos: ['potencia-sinal'], titulo: 'O sinal e o expoente', enunciado: 'Compare o que está encostado no expoente.', expr: '-5^2+(-5)^2',
        passos: [{ expr: '-(5*5)+(-5)*(-5)', porque: 'No primeiro, só o 5 está ao quadrado. No segundo, o parêntese inteiro está.' }, { expr: '-25+25', porque: 'O menos de fora continua. O menos de dentro aparece duas vezes e se desfaz.' }, { expr: '0', porque: 'Os dois valores são opostos.' }],
        erro: 'ler −5² como 25. Sem parênteses, o expoente não alcança o sinal.', confere: 'troque −5² por 0 − 5². Fica claro que você tira 25 de zero.' },
      { tipos: ['ordem', 'achar-erro', 'por-que'], titulo: 'O que se resolve primeiro', enunciado: 'Em que ordem se resolve esta conta?', expr: '20-3*4+2^3',
        passos: [{ expr: '20-3*4+8', porque: 'A potência resume multiplicações: 2·2·2.' }, { expr: '20-12+8', porque: 'A multiplicação resume somas: três grupos de 4.' }, { expr: '8+8', porque: 'Soma e subtração têm o mesmo peso, então siga da esquerda para a direita.' }, { expr: '16', porque: 'Termine a soma.' }],
        erro: 'fazer 12 + 8 antes de subtrair. O menos vale só para o 12.', confere: 'cada linha precisa valer o mesmo que a anterior. Todas aqui valem 16.' },
      { tipos: ['mental'], titulo: 'Contas de cabeça', enunciado: 'Como fazer esta soma sem papel?', expr: '57+38',
        passos: [{ expr: '57+40-2', porque: '38 está a 2 de 40, e somar 40 é mais fácil.' }, { expr: '97-2', porque: 'Some o número redondo.' }, { expr: '95', porque: 'Devolva os 2 que entraram a mais.' }],
        erro: 'somar 2 no fim, em vez de tirar. Você já somou 2 a mais quando usou 40.', confere: 'separe de outro jeito. 50 + 30 = 80, 7 + 8 = 15 e 80 + 15 = 95.' },
      { tipos: ['parenteses-passo', 'lucro'], titulo: 'Tirar um custo com desconto', enunciado: 'A receita foi de R$ 500. O custo era de R$ 320, com desconto de R$ 40. Qual foi o resultado?', expr: '500-(320-40)',
        passos: [{ expr: '500-320+40', porque: 'O menos vale para o parêntese inteiro. O desconto diminui o custo, então ajuda o resultado.' }, { expr: '180+40', porque: 'Siga da esquerda para a direita.' }, { expr: '220', porque: 'Positivo: houve lucro de R$ 220.' }],
        erro: 'escrever 500 − 320 − 40, como se o desconto fosse mais um custo.', confere: 'calcule o custo antes. 320 − 40 = 280, e 500 − 280 = 220.' },
    ],
    calculo: { titulo: 'O primeiro passo da derivada', texto: 'A derivada mede a rapidez com que uma função muda em um ponto. Ela é construída em três passos, e o primeiro depende dos sinais deste módulo:',
      etapas: [{ expr: 'f(x+h)-f(x)', texto: 'Quanto a função mudou quando x andou h. Esta diferença ainda não é a derivada.' },
        { expr: '(f(x+h)-f(x))/h', texto: 'A mudança dividida pelo passo h: a taxa média de variação nesse trecho.' },
        { expr: 'h->0', texto: 'Quando h fica cada vez mais perto de zero, essa taxa pode se aproximar de um valor. Quando isso acontece, esse valor é a derivada.' }],
      fim: 'No primeiro passo, você subtrai f(x) inteira. O menos troca o sinal de cada parcela dela, e esquecer isso estraga a conta desde o início. O terceiro passo será estudado em Limites.', tipo: 'parenteses-passo', nivel: 2 },
  });
})(globalThis.NEXO);
