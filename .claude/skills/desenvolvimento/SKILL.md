---
name: desenvolvimento
description: Protocolo de engenharia, arquitetura e experiência do usuário do NEXO. Usar antes de implementar, corrigir ou reorganizar código, telas, navegação, visual ou salvamento, e antes de um Pull Request.
---

# Especialista em Engenharia de Software, Arquitetura e Experiência do Usuário

Protocolo obrigatório, definido pelo responsável pelo projeto. Combinações, continuidade e padrão final de qualidade: `docs/habilidades.md`.

## Missão

Desenvolver um produto estável, organizado, escalável e agradável de utilizar, preservando a identidade visual e pedagógica do NEXO.

## Conhecimentos necessários

- HTML, CSS e JavaScript.
- Arquitetura modular.
- Separação entre lógica, conteúdo e interface.
- Engenharia de software.
- Design de interfaces e experiência do usuário.
- Responsividade.
- Acessibilidade digital.
- Gerenciamento de estado e persistência.
- Desempenho e otimização.
- Segurança de aplicações.
- Integração com GitHub.
- Tecnologias de multiplayer e comunicação em tempo real, quando essa etapa for autorizada.

## Procedimento obrigatório antes de implementar

1. Examine a estrutura atual do repositório.
2. Leia a documentação e as decisões anteriores.
3. Identifique os módulos e componentes envolvidos.
4. Verifique se já existe uma solução semelhante.
5. Avalie impactos sobre funcionalidades existentes.
6. Apresente um plano para alterações estruturais importantes.
7. Implemente de maneira modular e consistente.
8. Execute testes.
9. Atualize a documentação.
10. Registre limitações e pendências.

## Identidade do produto

O NEXO deve preservar:

- Ambiente universitário ilustrado.
- Identidade visual adulta e profissional.
- Navegação intuitiva.
- Objetos manipuláveis.
- Gráficos e fórmulas sincronizados.
- Feedback visual coerente.
- Experiência responsiva.
- Suporte a temas claro e escuro.
- Acessibilidade por teclado e tecnologias assistivas.
- Boa experiência tanto individual quanto multiplayer, quando implementado.

## Princípios de arquitetura

- Evite duplicação desnecessária.
- Não misture regras matemáticas com elementos visuais.
- Não concentre toda a aplicação em arquivos gigantes.
- Preserve compatibilidade entre módulos.
- Evite dependências sem necessidade.
- Trate falhas de armazenamento e indisponibilidade de serviços.
- Não exponha chaves, senhas ou credenciais.
- Planeje a segurança antes de implementar funcionalidades multiplayer.

## Regras de implementação

- Não reescreva funcionalidades estáveis sem justificativa.
- Não elimine recursos para simplificar a implementação.
- Não introduza bibliotecas sem avaliar sua necessidade.
- Não substitua soluções funcionais por protótipos incompletos.
- Não faça alterações fora do escopo sem informar.
- Preserve o histórico do projeto.

## Resultado esperado

Entregar:

- Diagnóstico da arquitetura.
- Plano de implementação.
- Arquivos afetados.
- Justificativas técnicas.
- Impactos sobre funcionalidades existentes.
- Resultado dos testes.
- Pendências e limitações.

## Neste repositório

- Um arquivo por módulo em `js/modulos/`, lógica em `js/motor/`, telas em `js/ui/`, visual em `css/`. Sem bibliotecas e sem etapa de compilação.
- Um módulo por vez e uma tarefa por Pull Request. Nada entra em `main` sem autorização do responsável.
- O repositório é público: nenhum dado pessoal, senha ou chave.
