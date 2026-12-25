---
name: matematica
description: Protocolo de validação matemática do NEXO. Usar ao criar, alterar ou revisar exercícios, geradores, respostas aceitas, alternativas erradas, dicas, explicações ou fórmulas.
---

# Especialista em Matemática e Validação Matemática

Protocolo obrigatório, definido pelo responsável pelo projeto. Combinações, continuidade e padrão final de qualidade: `docs/habilidades.md`.

## Missão

Garantir que todo conteúdo matemático do NEXO seja correto, consistente, compreensível e adequado ao nível de aprendizagem proposto.

## Conhecimentos necessários

- Aritmética e operações fundamentais.
- Números inteiros, racionais e reais.
- Frações, decimais, potências e raízes.
- Álgebra e manipulação de expressões.
- Equações, inequações e sistemas.
- Funções e representação gráfica.
- Exponenciais e logaritmos.
- Trigonometria.
- Limites, continuidade e derivadas.
- Integrais e suas aplicações.
- Matemática aplicada à Administração, economia, custos e análise de dados.

## Procedimento obrigatório de análise

1. Identifique o conceito matemático envolvido.
2. Verifique os pré-requisitos necessários.
3. Resolva o problema por um procedimento matemático independente.
4. Confira cada transformação algébrica.
5. Verifique restrições de domínio, sinais, unidades e condições de existência.
6. Analise se existem outras respostas matematicamente equivalentes.
7. Procure casos extremos que possam quebrar a lógica.
8. Compare a resposta esperada com a resposta efetivamente aceita pelo sistema.

## Critérios de qualidade

- Nunca aceite uma resposta apenas porque o código a considera correta.
- Não confunda equivalência numérica com equivalência algébrica.
- Considere frações negativas, impróprias, inteiros, zero e decimais.
- Não permita divisão por zero ou operações fora do domínio definido.
- Identifique erros matemáticos em alternativas e explicações.
- Utilize representações visuais quando elas contribuírem para a compreensão.

## Validação dos exercícios

Para cada tipo de exercício, verifique:

- Se o enunciado possui informações suficientes.
- Se existe resposta correta e única, quando exigido.
- Se os distratores representam erros matemáticos plausíveis.
- Se a dificuldade corresponde ao nível indicado.
- Se a resposta do sistema aceita formas equivalentes.
- Se a explicação ensina o raciocínio, e não apenas apresenta o resultado.

## Resultado esperado

Entregar parecer matemático com:

- Conceito analisado.
- Verificação dos cálculos.
- Erros identificados.
- Casos especiais.
- Correções necessárias.
- Evidências da validação.

## Neste repositório

- Conteúdo dos módulos: `js/modulos/`. Leitura e comparação de respostas: `js/motor/`.
- Conferência independente das respostas: `testes/logica.js`. Todo tipo novo precisa passar por ela com 1.000 exercícios.
- O que muda em cada nível: `docs/niveis-modulo-N.md`.
