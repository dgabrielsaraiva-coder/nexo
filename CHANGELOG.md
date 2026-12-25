# Changelog

Mudanças relevantes do projeto, da mais recente para a mais antiga.

## Não lançado

### 25/12/2026
- Correções da revisão do Pull Request nº 2: resposta vazia não é mais lida como a primeira alternativa, fração com números enormes é recusada em vez de interromper a correção, e histórico estragado não quebra "No meu ritmo". Testes para cada caso.
- Documentação inicial em `docs/especificacao.md` e `docs/decisoes.md`.
- Nome do projeto passa a ser NEXO, com o subtítulo Matemática Universitária. Prefixo interno `CA` vira `NEXO` e a chave do progresso vira `nexo-progresso-v1`. Nenhuma regra ou conteúdo mudou.
- Motor único de exercícios: registro de módulos, geração por semente, correção com explicação do erro e leitura de respostas equivalentes (1/2, 2/4, 0,5 e 0.5).
- Módulo 1 (cálculo mental, sinais e ordem das operações): 9 tipos de exercício em três níveis. Ainda sem telas.
- Duelo rápido: regras, quatro níveis e opção "No meu ritmo". Ainda sem telas.
- Testes de lógica: 1.000 exercícios por tipo e 1.000 partidas por nível. Para rodar: `python testes/rodar_logica.py`.
