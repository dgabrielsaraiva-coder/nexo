# Decisões

Da mais recente para a mais antiga. Cada item foi aprovado pelo responsável pelo projeto, salvo indicação.

O Git é a fonte das informações do projeto. Para retomar o trabalho, leia nesta ordem: "Estado atual" abaixo, `CHANGELOG.md` e só a parte necessária de `especificacao.md`.

## Estado atual (25/12/2026)
- **Etapa 1 encerrada.** O responsável aprovou o módulo 1 e o Duelo rápido e autorizou juntar os Pull Requests nº 2 e nº 3 a `main`. A versão individual ainda não foi publicada.
- **Próxima etapa, nesta ordem:**
  1. Ajustes do módulo 1 pedidos na [revisão do Pull Request nº 3](https://github.com/dgabrielsaraiva-coder/nexo/pull/3#issuecomment-8076942453), itens A a F. A revisão foi escrita pelo ChatGPT e chegou antes da junção; os ajustes ainda não foram feitos.
  2. Novo campus no jogo, autorizado pelo responsável: dia, noite, celular e movimento reduzido.
  3. Módulos 2 a 8 e Duelo de raciocínio.
- **Depois:** módulos 9 a 11, diagnóstico e publicação; por fim, trilha de Cálculo 1 e Duelo de empresas. Se o tempo apertar, a prioridade é 1, 2, 3, 4, 6, 7, 11 e Duelo rápido. Prazo da versão individual: 27/12/2026.
- **A confirmar com o responsável:** os critérios da revisão do Pull Request nº 3, que o ChatGPT registrou como decisões dele; e os alunos com movimento leve, opção adotada pelo Claude porque a resposta não disse qual.

## 25/12/2026
- **Novo campus:** modelo em `docs/campus/` (imagens e desenho em `modelo-dia.html` e `modelo-noite.html`).
  - Lugares: 1 Cantina, 2 Restaurante, 3 Laboratórios, 4 Biblioteca, 5 Empresa Júnior, 6 Bloco B, 7 Quadra, 8 Campo de futebol, 9 Academia, 10 Piscina, 11 Parque Acadêmico, Cálculo 1 no Bloco F. A horta é só cenário.
  - Cada prédio sai do traço e ganha cor quando o módulo é dominado. À noite, as janelas acendem.
  - Alunos espalhados em volta do campus, não concentrados no centro. Campo em frente à piscina, com um gol virado para ela. Horta em pneus na beirada. Poucos bancos, nos pontos do modelo.
  - Proposta do Claude, a validar: os alunos de cada lugar aparecem quando o módulo é dominado, e o celular mostra menos gente.
  - Não citar a instituição que inspirou o campus nem publicar fotos dela, salvo pedido do responsável.
- **Uma conversa por etapa:** ao encerrar uma etapa, o Claude atualiza o "Estado atual", avisa o responsável e pede a abertura automática de uma conversa nova para a etapa seguinte. A conversa nova começa por este arquivo, sem reler as anteriores. O ChatGPT também usa este arquivo como ponto de partida.
- **Ritmo de trabalho:** pausa ao fim de cada etapa, até o responsável responder. Antes de testes pesados, medir processador e memória. Rodar os casos de `testes/navegador.py` um por vez.
- **Critérios de domínio e do relógio:** hoje o código usa os critérios provisórios do Claude: 6 dos 9 tipos com acerto de primeira e sem dica, em 2 dias diferentes; relógio depois de 5 acertos assim. A revisão do Pull Request nº 3 pede: 6 dos 9 tipos, com pelo menos 3 tipos diferentes em cada um de 2 dias; relógio depois de 5 acertos sem dica em Com calma, em pelo menos 3 tipos; eixo conceitual só com perguntas distintas.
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
