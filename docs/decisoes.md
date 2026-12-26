# Decisões

Da mais recente para a mais antiga. Cada item foi aprovado pelo responsável pelo projeto, salvo indicação.

O Git é a fonte das informações do projeto. Para retomar o trabalho, leia nesta ordem: "Estado atual" abaixo, `CHANGELOG.md` e só a parte necessária de `especificacao.md`.

## Estado atual (26/12/2026)
- **Etapa 1 encerrada.** O responsável aprovou o módulo 1 e o Duelo rápido e autorizou juntar os Pull Requests nº 2 e nº 3 a `main`. A versão individual ainda não foi publicada.
- **Próxima etapa, nesta ordem:**
  1. Ajustes do módulo 1 pedidos na [revisão do Pull Request nº 3](https://github.com/dgabrielsaraiva-coder/nexo/pull/3#issuecomment-8076942453), itens A a F. O responsável confirmou os critérios em 25/12/2026. Prontos no branch `ajustes-modulo-1`, sobre `campus-novo` ([Pull Request nº 5](https://github.com/dgabrielsaraiva-coder/nexo/pull/5)).
  2. Novo campus no jogo: pronto no branch `campus-novo` ([Pull Request nº 4](https://github.com/dgabrielsaraiva-coder/nexo/pull/4)), à espera de aprovação.
  3. Módulos 2 a 8, **um por vez**, e depois o Duelo de raciocínio. O módulo 2 está no branch `modulo-2`, sobre `ajustes-modulo-1` ([Pull Request nº 7](https://github.com/dgabrielsaraiva-coder/nexo/pull/7)), ajustado depois da primeira análise do ChatGPT e à espera da segunda. Os módulos 3 e 4 têm uma primeira versão guardada no branch `modulos-2-a-4` (Pull Request nº 6, em espera). Os módulos 5 a 8 e o duelo não foram começados.
- **Depois:** módulos 9 a 11, diagnóstico e publicação; por fim, trilha de Cálculo 1 e Duelo de empresas. O projeto continua além de 27/12/2026, que deixa de ser prazo da base completa. Haverá uma pausa prevista em janeiro de 2027.
- **Trilha de Cálculo:** o conteúdo obrigatório está em [ementa-calculo.md](ementa-calculo.md). A divisão em dez módulos, do 12 ao 21, é proposta do Claude e espera aprovação. A ordem atual não muda.
- **Para retomar depois da pausa:**
  1. Ler este trecho, `CLAUDE.md` e os comentários novos dos Pull Requests abertos.
  2. A ordem dos branches é `campus-novo` (nº 4), `ajustes-modulo-1` (nº 5), `modulo-2` (nº 7), `habilidades` (nº 8) e `ementa` (nº 9). Cada um inclui os anteriores. O `modulos-2-a-4` (nº 6) guarda a primeira versão dos módulos 3 e 4.
  3. Rodar os testes de lógica e os de navegador antes de mudar qualquer coisa.
  4. Atender a segunda análise do módulo 2 e, com a aprovação do responsável, começar o módulo 3.
- **A confirmar com o responsável:** no campus novo, os alunos com movimento leve e a presença de cada grupo só depois que o módulo do lugar é dominado.

## 26/12/2026
- **Expansão:** o projeto continua por mais tempo, para cobrir a base e toda a ementa de Cálculo. Qualidade e um módulo por vez valem mais que a data de 27/12/2026.

## 25/12/2026
- **Habilidades obrigatórias:** o responsável definiu quatro protocolos de trabalho e o padrão final de qualidade, em `docs/habilidades.md`. Valem para toda tarefa do projeto.
- **A decidir pelo responsável:** quantas ideias diferentes de "Por que funciona?" contam para o domínio. Hoje são 2. A alternativa é 3.
- **Novo campus:** modelo em `docs/campus/` (imagens e desenho em `modelo-dia.html` e `modelo-noite.html`).
  - Lugares: 1 Cantina, 2 Restaurante, 3 Laboratórios, 4 Biblioteca, 5 Empresa Júnior, 6 Bloco B, 7 Quadra, 8 Campo de futebol, 9 Academia, 10 Piscina, 11 Parque Acadêmico, Cálculo 1 no Bloco F. A horta é só cenário.
  - Cada prédio sai do traço e ganha cor quando o módulo é dominado. À noite, as janelas acendem.
  - Alunos espalhados em volta do campus, não concentrados no centro. Campo em frente à piscina, com um gol virado para ela. Horta em pneus na beirada. Poucos bancos, nos pontos do modelo.
  - Proposta do Claude, a validar: os alunos de cada lugar aparecem quando o módulo é dominado, e o celular mostra menos gente.
  - Dia e noite acompanham o tema claro ou escuro. Carros e as cores finais do chão aparecem com os 11 módulos da base dominados.
  - Não citar a instituição que inspirou o campus nem publicar fotos dela, salvo pedido do responsável.
- **Uma conversa por etapa:** ao encerrar uma etapa, o Claude atualiza o "Estado atual", avisa o responsável e pede a abertura automática de uma conversa nova para a etapa seguinte. A conversa nova começa por este arquivo, sem reler as anteriores. O ChatGPT também usa este arquivo como ponto de partida.
- **Um módulo por vez:** cada módulo é construído, analisado pelo ChatGPT, ajustado e aprovado pelo responsável antes de o seguinte começar. Decisão do responsável em 25/12/2026.
- **Ritmo de trabalho:** pausa ao fim de cada etapa, até o responsável responder. Antes de testes pesados, medir processador e memória. Rodar os casos de `testes/navegador.py` um por vez.
- **Critérios de domínio e do relógio (confirmados pelo responsável):**
  - Dominado: acerto de primeira e sem dica em 6 dos 9 tipos, em pelo menos 2 dias, com pelo menos 3 tipos diferentes em cada um deles.
  - Relógio: depois de 5 acertos assim em Com calma, em pelo menos 3 tipos.
  - "Por que funciona?": só conta com acertos em perguntas diferentes. O Claude adotou o mínimo de 2 ideias.
  - Conteúdo do módulo 1: exemplo resolvido antes da prática, mais explicação de sinais e texto sobre derivada corrigido.
- **Nome:** NEXO, com o subtítulo Matemática Universitária. Ressalvas conhecidas: existe o Nexo Jornal, e o registro no INPI não foi consultado.
- **Visual:** proposta NEXO (azul como cor de ação, X formado por duas curvas, campus mantido).
- **Colaboração:** fluxo da Issue nº 1. ChatGPT especifica e revisa; Claude implementa e testa; o responsável aprova.
  - Uma tarefa por Issue e por Pull Request.
  - A aprovação é registrada como "Aprovado" na Issue.
  - Textos dos agentes começam com `[Claude]` ou `[ChatGPT]`, porque os dois podem aparecer com o mesmo usuário.
  - Nada entra em `main` sem autorização do responsável.

## Em aberto
- Serviço para o multiplayer. Recomendação técnica: Cloudflare Durable Objects.
- Dúvidas com o ChatGPT dentro do NEXO. Recomendação técnica: um botão que abre a pergunta fora da plataforma, sem chave de API no navegador. O botão ficou fora das telas até a decisão.
