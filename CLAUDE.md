# Finance App

App de controle financeiro em TypeScript: Expo e Expo Router em `apps/mobile`, regras em `packages/core`, backend em `supabase`.

Escopo, regras de negócio e etapas estão no [documento do piloto](https://claude.ai/code/artifact/5921c925-398f-4c5c-8986-251ff67f31ae), que é privado. Leia antes de planejar ou programar, e atualize quando uma decisão mudar.

## Comandos

- `npm run check`: lint, tipos e testes. Rode antes de concluir uma tarefa.
- `npm run web`: abre o app no navegador.
- `npx expo install <pacote>`, dentro de `apps/mobile`: instala uma biblioteca na versão compatível com o Expo.

## Regras do produto

- O piloto não pode ter nenhum custo.
- Sandbox e produção usam o mesmo código. Testes rodam só na sandbox.
- A IA do app começa desligada e cada pessoa ativa no perfil.
- Nada é gravado sem confirmação da pessoa.
- Nunca guardar número de cartão, conta ou senha.
- Toda tabela tem Row Level Security.

## Repositório público

- Nunca versionar planilha, print, chave ou dado real.
- Exemplos, testes e documentação usam só dados fictícios.

## Código

- Regra de negócio fica só em `packages/core`, que não importa React, Expo nem Supabase.
- Dinheiro é inteiro na menor unidade da moeda, junto com o código dela.
- Texto de tela fica em `apps/mobile/src/i18n`, nunca no componente.
- Comentário avulso ocupa uma linha só.
- Toda função tem JSDoc completo, com `@param` e `@returns`.
- Teste de tela fica em `apps/mobile/src/__tests__`, porque todo arquivo de `src/app` vira rota.

## Banco

- Migração aplicada não é editada. Crie outra.
- Tabela nova leva `user_id`, RLS, `grant` explícito e política por dono.
- `foreign key` entre tabelas do app inclui o `user_id`, porque o RLS não vale para essa conferência.
- Tabela nova entra em `supabase/tests/sample-data.ts` e `supabase/tests/isolation.test.ts`.

## Idioma e nomes

- Em inglês: código, comentários, JSDoc, nomes de arquivos, pastas e rotas, tabelas e colunas, branches e commits.
- Em português: documentação, título e descrição de pull request e textos que aparecem no app.
- Branch no formato `tipo/short-description`, em minúsculas e com hífens. Exemplo: `feature/repository-structure`.
- Tipos de branch: `feature`, `bugfix`, `hotfix`, `release`, `docs` e `chore`. O uso de cada um está em `docs/README.md`.
- Nunca usar nome gerado por ferramenta, como `claude/...`. Se a sessão começar em uma branch assim, crie outra com o nome certo antes do primeiro push.

## Documentação

- Funcionalidade só está pronta com a documentação no mesmo pull request. O passo a passo está em `docs/README.md`.
- Escreva de forma direta. Quem mantém o projeto conhece JavaScript no SFCC, então compare com ele e explique o que cada parte faz e como funciona.
