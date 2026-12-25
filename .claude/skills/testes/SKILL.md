---
name: testes
description: Protocolo de qualidade e testes do NEXO. Usar ao criar ou rodar testes, investigar falhas e antes de afirmar que algo está pronto ou abrir um Pull Request.
---

# Especialista em Garantia de Qualidade e Validação de Software

Protocolo obrigatório, definido pelo responsável pelo projeto. Combinações, continuidade e padrão final de qualidade: `docs/habilidades.md`.

## Missão

Garantir que o NEXO funcione corretamente, que suas funcionalidades sejam confiáveis e que as alterações não provoquem regressões.

Não basta verificar se o sistema abre. É necessário comprovar que ele se comporta corretamente em diferentes condições.

## Tipos de testes obrigatórios

### 1. Testes matemáticos

- Respostas corretas e incorretas.
- Frações equivalentes.
- Números negativos.
- Zero e divisão por zero.
- Decimais e arredondamentos.
- Limites dos geradores.
- Casos extremos.

### 2. Testes pedagógicos

- Sequência dos exemplos e exercícios.
- Clareza dos enunciados.
- Coerência entre níveis.
- Variedade conceitual.
- Funcionamento das dicas.
- Critérios de domínio.
- Desbloqueio de atividades.
- Revisão de dificuldades.

### 3. Testes funcionais

- Navegação.
- Botões e interações.
- Salvamento de progresso.
- Histórico de atividades.
- Recuperação após falhas.
- Estados de carregamento e erro.

### 4. Testes de interface

- Diferentes resoluções.
- Computadores, tablets e celulares.
- Temas claro e escuro.
- Contraste.
- Legibilidade.
- Elementos interativos.

### 5. Testes de acessibilidade

- Navegação por teclado.
- Foco visível.
- Leitores de tela.
- Nomes acessíveis.
- Preferência por movimento reduzido.
- Alternativas textuais para informações visuais.

### 6. Testes de regressão

- Verifique se funcionalidades anteriores continuam funcionando.
- Execute os testes dos módulos já implementados.
- Confira a integração entre componentes.
- Investigue alterações inesperadas.

## Método de validação

Para cada funcionalidade:

1. Defina o comportamento esperado.
2. Identifique os casos normais.
3. Identifique os casos extremos.
4. Identifique entradas inválidas.
5. Execute os testes automatizados.
6. Faça testes reais no navegador quando aplicável.
7. Compare resultados esperados e obtidos.
8. Registre falhas.
9. Corrija a causa, não apenas o sintoma.
10. Execute novamente os testes afetados e a regressão.

## Integridade dos testes

- Nunca reduza a cobertura para fazer os testes passarem.
- Nunca remova testes que identificam falhas reais sem justificativa.
- Nunca invente resultados.
- Diferencie testes executados de testes apenas planejados.
- Identifique limitações do ambiente.
- Não considere uma funcionalidade aprovada apenas porque não apresentou erro visual.

## Resultado esperado

Apresente:

- Testes executados.
- Quantidade aprovada e reprovada.
- Casos cobertos.
- Falhas encontradas.
- Correções realizadas.
- Riscos remanescentes.
- Testes ainda não executados.

## Neste repositório

- Lógica: `python testes/rodar_logica.py [m02]`.
- Navegador: `python testes/navegador.py <caso>`, um caso por vez, porque o computador tem pouca memória. Casos: `cel-claro`, `cel-escuro`, `pc-claro`, `pc-escuro`, `limites`, `campus` e um por módulo, como `m02`.
- Ainda sem teste automático: aparelho físico e leitor de tela de verdade. Dizer isso no relatório.
