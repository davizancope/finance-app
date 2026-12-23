# 0002: ferramentas de verificação

- **Data:** 2026-12-23
- **Situação:** proposta no pull request da estrutura inicial

## Contexto

O projeto precisa se manter por muito tempo, sem custo, e um erro de cálculo não pode passar despercebido.

## Decisão

- **TypeScript em modo `strict`:** acusa o erro antes de o app rodar.
- **Jest nas duas partes:** é o executor que o Expo indica, com o preset `jest-expo`.
- **ESLint com `eslint-config-expo`:** as regras mantidas pelo próprio Expo.
- **GitHub Actions:** roda tudo a cada pull request. É grátis em repositório público com as máquinas padrão.

## Alternativas descartadas

- **Vitest no `packages/core`:** é mais rápido, mas seriam dois executores de teste para manter.
- **TypeScript 7 e ESLint 10:** o modelo oficial do Expo 58 usa TypeScript 6. O ESLint fica na versão 9 por cautela com os plugins do Expo.

## Consequências

- `npm run check` faz localmente a mesma verificação do GitHub, menos o build da web.
- O ESLint 9 já saiu de suporte. Vale testar a versão 10 na próxima atualização do Expo.
- O `npm audit` aponta alertas em dependências internas das ferramentas do Expo. Não use `npm audit fix --force`, porque ele pode trocar versões que o Expo exige.
