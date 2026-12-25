# Aprendizados

Erros que já aconteceram e como evitar que voltem. Acrescente um item quando um erro se repetir ou custar retrabalho.

- **Alternativa errada com o mesmo valor da certa.** Acontece com frações equivalentes. Use `opcoesDeValor`, em `js/modulos/comum.js`. O teste de lógica compara todas as alternativas entre si.
- **Erro típico que coincide com a resposta.** Alguns números fazem o raciocínio errado dar o resultado certo. O gerador precisa recusar esses números, e o teste do nível precisa conferir.
- **Nível que só aumenta os números.** Cada nível deve pedir um raciocínio diferente. Registre a diferença em `docs/niveis-modulo-N.md`.
- **Explicação que inverte a causa.** Parta da linha anterior e diga o que a operação errada faz com o valor.
- **Exercício antes do exemplo.** O exemplo do tipo vem antes da primeira tentativa, em todas as partes. O teste de navegador confere a ordem.
- **Conteúdo além do módulo.** A ponte para Cálculo 1 usa só o que o módulo ensina e escreve as restrições, como h ≠ 0.
- **Vários módulos de uma vez.** Cada módulo passa pela análise e pela aprovação antes de o seguinte começar.
- **Teste que supõe uma ordem de desenho.** Compare conjuntos ordenados. O campus é desenhado do fundo para a frente.
