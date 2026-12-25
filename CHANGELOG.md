# Changelog

Mudanças relevantes do projeto, da mais recente para a mais antiga.

## Não lançado

### 25/12/2026
- Módulos 2 (frações e decimais), 3 (potências e raízes) e 4 (álgebra), com 10, 10 e 12 tipos de exercício em três níveis, exemplos resolvidos, objetos para mexer e ponte para Cálculo 1.
- Duelo rápido com escolha do módulo das contas: `#/duelo/m03`, por exemplo.
- Testes: a conferência das respostas aceita letras, raízes e expoentes fracionários; um caso de navegador por módulo (`python testes/navegador.py m03`) e lógica de um módulo só (`python testes/rodar_logica.py m03`).
- Ajustes do módulo 1, itens A a F da revisão do Pull Request nº 3:
  - Domínio registrado por tipo e por dia: 6 dos 9 tipos, com pelo menos 3 tipos em cada um de 2 dias. Registros antigos, sem a data de cada tipo, não contam.
  - Relógio do treino: 5 acertos em Com calma, em pelo menos 3 tipos. Na empresa não substitui.
  - "Por que funciona?" só conta depois de acertos em 2 ideias diferentes, e o jogo prefere as que faltam.
  - Ponte para Cálculo 1 em três passos: diferença, taxa média e aproximação quando h tende a zero.
  - Entender ganha soma de sinais diferentes, produto de dois negativos e a regra em símbolos.
  - Seis exemplos resolvidos antes de Com calma, que podem ser revistos em qualquer exercício.
- Fórmulas com frações, raízes, módulo e decimais (`js/motor/expr.js`), para os próximos módulos.
- Novo campus no jogo, a partir do modelo aprovado: doze lugares, que ganham cor e gente quando o módulo é dominado. De dia no tema claro e de noite, com janelas e postes acesos, no escuro. Alunos com movimento leve, parados quando o aparelho pede movimento reduzido, e em menor número no celular.
- Lugares dos módulos atualizados na lista. Desenho em `js/ui/planta.js`, `js/ui/gente.js` e `js/ui/campus.js`; cores em `css/campus.css`.
- Testes: caso `campus` em `testes/navegador.py` e correção do próprio teste, que tentava digitar o ponto de milhar no teclado do jogo.
- Etapa 1 encerrada: módulo 1 e Duelo rápido aprovados e Pull Requests nº 2 e nº 3 juntados a `main`.
- `docs/decisoes.md` passa a trazer o estado atual e as decisões tomadas em conversa. O desenho do novo campus está em `docs/campus/`.
- Modelo aprovado do novo campus, de dia e de noite, em `docs/campus/`. São imagens de referência.
- Primeiras telas: início com o campus, módulo 1 (Entender, Com calma, Desafio, Na empresa, Treino rápido e ponte para Cálculo 1), Duelo rápido, ajustes de tema e progresso guardado no navegador. Para abrir: `index.html`.
- Módulo dominado: acerto de primeira e sem dica em 6 dos 9 tipos, em 2 dias diferentes. Treino rápido só usa relógio depois de 5 acertos assim em Com calma ou Na empresa. Os números são ajustáveis em `js/motor/progresso.js`.
- Testes de navegador em celular e computador, nos dois temas: `python testes/navegador.py`.
- Correções da revisão do Pull Request nº 2: resposta vazia não é mais lida como a primeira alternativa, fração com números enormes é recusada em vez de interromper a correção, e histórico estragado não quebra "No meu ritmo". Testes para cada caso.
- Documentação inicial em `docs/especificacao.md` e `docs/decisoes.md`.
- Nome do projeto passa a ser NEXO, com o subtítulo Matemática Universitária. Prefixo interno `CA` vira `NEXO` e a chave do progresso vira `nexo-progresso-v1`. Nenhuma regra ou conteúdo mudou.
- Motor único de exercícios: registro de módulos, geração por semente, correção com explicação do erro e leitura de respostas equivalentes (1/2, 2/4, 0,5 e 0.5).
- Módulo 1 (cálculo mental, sinais e ordem das operações): 9 tipos de exercício em três níveis.
- Duelo rápido: regras, quatro níveis e opção "No meu ritmo".
- Testes de lógica: 1.000 exercícios por tipo e 1.000 partidas por nível. Para rodar: `python testes/rodar_logica.py`.
