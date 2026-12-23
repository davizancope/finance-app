# Banco de dados

Este guia explica as tabelas do app, como uma pessoa fica isolada da outra e como mudar o banco com segurança. O banco é um Postgres, hospedado pelo Supabase.

## Onde fica cada coisa

| Arquivo | O que faz |
| --- | --- |
| `supabase/migrations/20261223150000_create_tables.sql` | Cria as tabelas e as validações |
| `supabase/migrations/20261223150100_secure_tables.sql` | Define quem acessa o quê |
| `supabase/tests/` | Testa as duas migrações em um Postgres temporário |
| `supabase/config.jsonc` | Configuração do Supabase local, gerada pela ferramenta |

## De SFCC para cá

A comparação é aproximada e serve como ponto de partida.

| Aqui | Em SFCC | Diferença principal |
| --- | --- | --- |
| Tabela | Custom Object | As tabelas se ligam entre si, e o banco confere as ligações |
| Migração | XML de metadata do Site Import | É SQL, roda uma vez e em ordem |
| `insert`, `update` | `CustomObjectMgr` dentro de `Transaction.wrap` | O app chama por uma API, sem controller no meio |
| Data API | OCAPI ou SCAPI | Os endpoints nascem das tabelas |
| `grant` | Permissões de recurso da OCAPI | Dizem quais operações existem para cada papel |
| RLS | `if` no controller que confere o dono do dado | A regra fica no banco e vale para qualquer caminho |

## O que é uma migração

É um arquivo SQL com uma mudança do banco. O Supabase guarda quais já rodaram e aplica só as novas, na ordem da data que abre o nome do arquivo. Por isso sandbox e produção ficam iguais.

**Uma migração que já foi aplicada não é editada.** Para corrigir algo, crie outra.

## As tabelas

| Tabela | Guarda |
| --- | --- |
| `profiles` | Preferências: meta de sobra, ciclo, fuso, idioma, moeda e IA ligada ou não |
| `payment_methods` | Cartões e outros meios, só com apelido |
| `categories` | Categorias de cada pessoa |
| `budgets` | Estimativa por categoria e mês |
| `merchants` | Memória de como classificar cada estabelecimento |
| `recurring_expenses` | Gasto fixo, como a internet |
| `recurring_expense_months` | Cada mês de um gasto fixo |
| `installment_plans` | Compra parcelada |
| `transactions` | Compras, parcelas e reembolsos |
| `incomes` | Entradas |
| `savings` | Dinheiro guardado por objetivo e mês |
| `card_statements` | Se a fatura de um cartão foi paga |
| `ai_usage` | Quantas mensagens a pessoa mandou para a IA do app por dia |

```mermaid
flowchart LR
  budgets --> categories
  merchants --> categories
  recurring_expenses --> categories
  recurring_expenses --> payment_methods
  recurring_expense_months --> recurring_expenses
  transactions --> categories
  transactions --> payment_methods
  transactions -.-> installment_plans
  transactions -.-> recurring_expense_months
  card_statements --> payment_methods
```

A seta diz "aponta para". As tracejadas são opcionais. Toda tabela também aponta para a conta da pessoa, e apagar a conta apaga tudo dela.

### Como ler uma tabela

```sql
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name <> ''),
  ...
  unique (user_id, name)
);
```

- **`uuid`**: código único e aleatório, gerado pelo próprio banco.
- **`default auth.uid()`**: preenche o dono com quem está logado. O app não precisa enviar.
- **`references ... on delete cascade`**: liga à conta e apaga a linha junto com ela.
- **`check`**: recusa o valor que não passa na condição.
- **`unique (user_id, name)`**: a mesma pessoa não repete o nome, mas duas pessoas podem usar o mesmo.

### Dinheiro

- **`amount` e `currency`**: valor original, em centavos, e a moeda.
- **`main_amount` e `main_currency`**: valor convertido para a moeda principal. A moeda fica gravada na linha para o histórico continuar certo se a pessoa trocar a moeda principal.
- **`exchange_rate`**: câmbio usado. Se as duas moedas são iguais, o banco exige câmbio 1 e valores iguais.

### Mês

O mês é guardado como o primeiro dia: `2027-01-01` é janeiro de 2027. O banco recusa outro dia, para o mesmo mês não aparecer de duas formas.

### Compra parcelada

Uma compra em 3 vezes é uma linha em `installment_plans` e três em `transactions`, numeradas em `installment_number`. Apagar a compra apaga as parcelas.

### Gasto fixo pago no cartão

A fatura precisa mostrar esse gasto, então ele também vira um lançamento. O campo `recurring_expense_month_id` liga os dois, para o cálculo contar uma vez só. O banco guarda a ligação; a conta será feita em `packages/core`.

### Pedido repetido

Se a internet cair, o mesmo pedido pode chegar duas vezes. `request_id` identifica o pedido e `request_line` a linha dentro dele. O banco recusa a segunda gravação do mesmo par.

## Como o isolamento funciona

São três barreiras, e as três precisam deixar passar.

**1. Permissão (`grant`).** Diz quais operações existem para cada papel. Quem não fez login não recebe nenhuma. Quem fez login não consegue alterar `ai_usage`, para não zerar o próprio limite.

**2. Linha (RLS).** O Row Level Security filtra as linhas em toda consulta:

```sql
create policy "Own rows only" on public.categories for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
```

- `using` decide quais linhas a pessoa enxerga, altera e apaga.
- `with check` confere a linha que ela tenta gravar.
- `auth.uid()` lê o id da pessoa no token do login. O `(select ...)` faz o banco calcular esse id uma vez só por consulta.

Um `select * from categories` sem filtro devolve só as linhas de quem pediu. Se o app esquecer o filtro, nada vaza.

**3. Ligação entre tabelas.** O RLS não vale para a conferência de `foreign key`. Sem cuidado, alguém poderia apontar um orçamento para a categoria de outra pessoa. Por isso a ligação inclui o dono:

```sql
foreign key (user_id, category_id) references public.categories (user_id, id)
```

### O perfil nasce com a conta

Quando uma conta é criada, a função `create_profile` cria o perfil. Isso é um `trigger`: código que o banco roda sozinho depois de um evento, parecido com um hook do SFCC. A IA do app começa desligada.

## Como testar

```bash
npm test --workspace @finance-app/supabase
```

Não precisa de Docker nem de internet. O teste abre um Postgres na memória, aplica as migrações, cria a Ana e o Bruno, com dados fictícios, e o Bruno tenta ler, alterar, apagar e tomar as linhas da Ana. Veja a [decisão 0004](../decisions/0004-database-tests-in-memory.md).

O aviso `VM Modules is an experimental feature` é esperado: o Postgres em memória precisa dessa opção do Node para carregar no Jest.

## Como alterar

1. Crie o arquivo com `npx supabase migration new add_something`.
2. Escreva o SQL.
3. Em tabela nova, repita o padrão: `user_id`, `enable row level security`, `grant`, `create policy` e o dono em cada `foreign key`.
4. Inclua a tabela em `sample-data.ts` e em `isolation.test.ts`. O teste falha se você esquecer.
5. Rode `npm run check`.

## Como aplicar na sandbox

Faça isso só depois do merge, e sempre na sandbox antes da produção. O código do projeto está no endereço do painel: `supabase.com/dashboard/project/<código>`.

```bash
npx supabase login
npx supabase link --project-ref <código-da-sandbox>
npx supabase db push --dry-run
npx supabase db push
```

O `--dry-run` só mostra o que seria aplicado. Confira se o projeto é o certo antes do último comando. Se a senha do banco for pedida, digite só no terminal. Ela não vai para nenhum arquivo do repositório.

## Pratique

No teste `isolation.test.ts`, faça o Bruno tentar criar uma renda em nome da Ana:

1. Copie o teste `does not create a row in the name of another person`.
2. Troque a tabela por `incomes` e preencha as colunas obrigatórias. `sample-data.ts` tem um exemplo.
3. Rode o teste. A resposta esperada é um erro de `row-level security`.

## Limites atuais

- O banco não confere se o número da parcela passa do total de parcelas, nem se `card_statements` aponta para um cartão de crédito. Isso fica para as regras em `packages/core`.
- O banco recusa apelido de cartão com 12 dígitos ou mais em sequência. Ele não reconhece números em outros textos, como a descrição.
- Ainda não existe backup automático, porque o plano grátis do Supabase não inclui.
