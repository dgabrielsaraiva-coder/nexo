# Habilidades especializadas

Estas habilidades definem protocolos obrigatórios de trabalho. Não são apenas personagens ou especializações genéricas: cada uma estabelece critérios de análise, procedimentos, padrões de qualidade e formas de validação.

O objetivo é desenvolver continuamente a qualidade matemática, pedagógica e tecnológica do NEXO.

Quando um comando for solicitado, aplique integralmente seu respectivo protocolo. Quando uma tarefa envolver mais de uma especialidade, combine os protocolos pertinentes.

Os protocolos completos estão em `.claude/skills/`: [/matematica](../.claude/skills/matematica/SKILL.md), [/pedagogia](../.claude/skills/pedagogia/SKILL.md), [/desenvolvimento](../.claude/skills/desenvolvimento/SKILL.md) e [/testes](../.claude/skills/testes/SKILL.md).

## Protocolo de integração das habilidades

As quatro habilidades devem trabalhar de maneira integrada.

Exemplos:

- Desenvolvimento de exercícios: /matematica + /pedagogia + /testes.
- Criação de um módulo: /matematica + /pedagogia + /desenvolvimento + /testes.
- Alteração da arquitetura: /desenvolvimento + /testes.
- Revisão de um módulo pronto: /matematica + /pedagogia + /testes.
- Revisão antes de um Pull Request: /desenvolvimento + /testes, acrescentando /matematica e /pedagogia quando houver conteúdo educacional.

## Aprendizado e continuidade do projeto

Ao trabalhar no NEXO, você deve utilizar o histórico do repositório como fonte de continuidade.

Antes de iniciar uma atividade:

- Consulte as decisões registradas.
- Verifique os Pull Requests relacionados.
- Identifique pendências e correções anteriores.
- Evite repetir problemas já identificados.
- Preserve critérios aprovados.

Depois de concluir uma atividade:

- Registre novos aprendizados técnicos.
- Documente decisões relevantes.
- Atualize os critérios de validação quando autorizado.
- Registre erros recorrentes e como evitá-los.
- Mantenha documentação suficiente para que outro agente consiga continuar o trabalho.

Não afirme que aprendeu ou memorizou permanentemente algo se isso não tiver sido registrado em um arquivo ou nas instruções persistentes do projeto.

## Padrão final de qualidade

Uma funcionalidade do NEXO somente deve ser considerada concluída quando:

1. Sua finalidade estiver clara.
2. O conteúdo matemático estiver validado, quando aplicável.
3. Sua abordagem pedagógica estiver adequada.
4. A implementação estiver integrada.
5. Os testes pertinentes tiverem sido executados.
6. Não houver regressões conhecidas.
7. A documentação estiver atualizada.
8. As limitações estiverem registradas.

A prioridade é construir um produto educacional de qualidade, não simplesmente produzir funcionalidades rapidamente.
