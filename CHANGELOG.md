# Changelog

Mudanças relevantes do projeto, da mais recente para a mais antiga.

## Não lançado

### 25/12/2026
- Ementa de Cálculo registrada em `docs/ementa-calculo.md`, com a proposta de divisão em módulos e o que ela pede da base.
- Habilidades especializadas do projeto: `/matematica`, `/pedagogia`, `/desenvolvimento` e `/testes`, em `.claude/skills/`. Regras comuns em `docs/habilidades.md`, erros recorrentes em `docs/aprendizados.md` e ponto de partida dos agentes em `CLAUDE.md`.
- Módulo 2 (frações e decimais), com 13 tipos de exercício em três níveis, exemplos resolvidos, objetos para mexer e ponte para Cálculo 1.
- Módulo 2, ajustes da análise do Pull Request nº 7:
  - Três tipos novos: somar e subtrair decimais, passar de fração para decimal e de volta, comparar frações e decimais.
  - Níveis refeitos, descritos em `docs/niveis-modulo-2.md`.
  - Ponte para Cálculo 1 só com contas de frações, com as restrições escritas. O treino usa números no lugar das letras.
  - Entender ganha frações maiores que 1 e negativas na reta, multiplicação como mudança de escala e o traço maior.
  - Alternativas que valem o mesmo que outra não aparecem mais juntas.
  - Testes de fronteira por nível, de restrições da ponte e de alternativas equivalentes.
- Duelo rápido com escolha do módulo das contas: `#/duelo/m02`, por exemplo.
- Testes: a conferência das respostas aceita letras, raízes e expoentes fracionários; um caso de navegador por módulo (`python testes/navegador.py m02`) e lógica de um módulo só (`python testes/rodar_logica.py m02`).
- Ajustes do módulo 1, itens A a F da revisão do Pull Request nº 3:
  - Domínio registrado por tipo e por dia: 6 dos 9 tipos, com pelo menos 3 tipos em cada um de 2 dias. Registros antigos, sem a data de cada tipo, não contam.
  - Relógio do treino: 5 acertos em Com calma, em pelo menos 3 tipos. Na empresa não substitui.
  - "Por que funciona?" só conta depois de acertos em 2 ideias diferentes, e o jogo prefere as que faltam.
  - Ponte para Cálculo 1 em três passos: diferença, taxa média e aproximação quando h tende a zero.
  - Entender ganha soma de sinais diferentes, produto de dois negativos e a regra em símbolos.
  - Cada exemplo resolvido aparece aberto, sozinho na tela, antes da primeira tentativa dos tipos que ele cobre, em qualquer parte do módulo e no Treino rápido, com o relógio parado. Depois pode ser revisto em qualquer exercício.
  - O relógio só considera os tipos declarados pelo módulo. Registros desconhecidos ou malformados não o liberam.
- Fórmulas com frações, raízes, módulo e decimais (`js/motor/expr.js`), para os próximos módulos.
- Campus: o mapa é só visual e fica fora da leitura de tela. A lista de módulos leva aos mesmos lugares, com o estado de cada um e o módulo sugerido. Teste novo no caso `campus`.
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
