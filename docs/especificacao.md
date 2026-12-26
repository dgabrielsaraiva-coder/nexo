# NEXO: especificação

Reúne o que o responsável pelo projeto já pediu ou aprovou. Mudanças entram por Issue aprovada.

## Objetivo
Plataforma para reaprender e praticar a matemática de base da universidade, com prioridade para o que Cálculo 1 exige. Público inicial: estudantes de Administração.

## Modos
- **Individual:** módulos, explicações interativas, exercícios progressivos, treino rápido, desafios contra a máquina, acompanhamento e revisão adaptativa. Funciona sem servidor e sem outros jogadores.
- **Multiplayer:** salas com código, batalhas, duelos, desafios cooperativos, torneios e rankings. Vem depois do individual e, até lá, aparece como "em preparação".

Os dois usam o mesmo motor de exercícios.

## Módulos
**Base:** 1 cálculo mental, sinais e ordem; 2 frações e decimais; 3 potências e raízes; 4 álgebra; 5 razão, proporção e porcentagem; 6 equações, inequações, módulo e sistemas; 7 funções e gráficos; 8 afim e quadrática; 9 exponencial e logaritmo; 10 trigonometria; 11 taxa de variação.

**Cálculo 1:** 12 limites; 13 regras de derivação; 14 regra da cadeia e outras; 15 aplicações; 16 integrais. O conteúdo obrigatório e uma nova divisão, ainda a aprovar, estão em [ementa-calculo.md](ementa-calculo.md).

Prioridade se o prazo apertar: 1, 2, 3, 4, 6, 7, 11 e Duelo rápido. Os demais aparecem como "em preparação".

Cada módulo tem Entender, Com calma, Desafio, Na empresa, Treino rápido (3 a 5 min) e "Onde isso aparece em Cálculo 1".

## Exercícios
- Números gerados a cada vez, em três níveis. Mínimo de 8 tipos nos módulos 3, 4, 7 e 11, e de 5 nos demais.
- Formatos variados: resposta numérica, próximo passo, achar o erro, ler gráfico e explicar o porquê.
- Alternativas erradas vêm de erros reais. Ao errar, a pessoa vê o raciocínio que leva àquele erro.
- Respostas equivalentes são aceitas: 1/2, 2/4, 0,5 e 0.5.
- Velocidade só é cobrada depois que "Com calma" mostra compreensão, e a comparação é com o próprio ritmo.
- Nos módulos de Cálculo, separar erro de Cálculo de erro de base e oferecer um treino curto.
- O desenho não pode revelar a resposta.

## Desafios contra a máquina
- Personagem Noves, com reações curtas e nunca humilhantes.
- Duelo rápido, Duelo de raciocínio e Duelo de empresas.
- Níveis Calouro, Veterano, Monitor e Professor, e a opção "No meu ritmo", com aviso visível.
- Tempos e erros da máquina são definidos antes da partida. As regras são iguais para os dois lados.

## Progresso
- Diagnóstico curto e opcional; todos os módulos ficam abertos.
- Estados: não iniciado, em estudo e dominado. Dominado exige tipos diferentes, em dias diferentes, sem dicas.
- Revisão do que travou e indicador "Pronto para Cálculo 1".
- Guardado no navegador. O jogo funciona mesmo se o armazenamento falhar.

## Visual
Acadêmico, moderno e sóbrio. Campus como mapa dos módulos, objeto manipulável em cada módulo, gráficos ligados às fórmulas. Sem moedas, vidas, anúncios ou pressão diária. Sons opcionais, desligados no início.

## Requisitos
- HTML, CSS e JavaScript puros no modo individual, sem cadastro nem coleta de dados.
- A partir de 360 px, uso completo por teclado e toque, temas claro e escuro, movimento reduzido, nenhuma informação só por cor.
- Vírgula decimal e R$.
- Um motor, um arquivo por módulo, lógica separada da interface.

## Testes
- Pelo menos 1.000 exercícios por tipo, com conferência independente da resposta.
- Pelo menos 1.000 partidas simuladas por nível.
- Navegador: as partes do módulo e os duelos, em celular e computador, nos dois temas.
- Corrigir a causa das falhas, sem enfraquecer o teste.
