# 0001: um repositório com três partes

- **Data:** 2026-12-23
- **Situação:** proposta no pull request da estrutura inicial

## Contexto

O app e o futuro conector MCP precisam mostrar os mesmos números. Se cada um tiver seu próprio cálculo, os dois acabam divergindo.

## Decisão

Um repositório com `apps/mobile`, `packages/core` e `supabase`. As regras ficam só em `packages/core`.

O npm workspaces, que já vem com o Node, liga as partes. O `packages/core` é consumido direto em TypeScript, sem etapa de build, porque o Expo já compila o código dele junto com o do app.

## Alternativas descartadas

- **Um repositório por parte:** cada mudança de regra exigiria publicar um pacote e atualizar os outros repositórios.
- **pnpm, Yarn ou Turborepo:** resolvem problemas de projetos maiores e seriam mais uma ferramenta para aprender.
- **Compilar o `packages/core` antes de usar:** criaria um passo a mais, fácil de esquecer.

## Consequências

- Uma mudança de regra e a tela que a usa cabem no mesmo pull request.
- O `packages/core` não pode importar React, Expo nem Supabase, para continuar servindo aos dois lados.
- As Edge Functions rodam em Deno, não em Node. Na etapa do conector será preciso confirmar como elas importam o `packages/core`.
- As versões de `react` e `react-dom` são fixadas em `overrides`, no `package.json` da raiz, porque duas cópias do React quebram o app. Ao atualizar o Expo, atualize as duas também.
