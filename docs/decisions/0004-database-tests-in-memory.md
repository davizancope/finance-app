# 0004: testes do banco em memória

- **Data:** 2026-12-23
- **Situação:** proposta no pull request das tabelas

## Contexto

O isolamento precisa ser testado a cada pull request, sem custo e sem depender da sandbox.

## Decisão

Os testes usam o [PGlite](https://pglite.dev), um Postgres que roda dentro do Node. Eles aplicam as migrações reais e entram com os mesmos papéis que a API do Supabase usa. O que o Supabase já traz pronto, como `auth.users` e `auth.uid()`, tem uma cópia mínima em `supabase/tests/database.ts`.

## Alternativas descartadas

- **Supabase local com Docker:** é mais fiel, mas baixa várias imagens e exige o Docker instalado. Continua útil para conferências pontuais, com `npx supabase start`.
- **Testar só na sandbox:** o erro apareceria depois do merge, e o teste dependeria de internet e de chave.

## Consequências

- `npm run check` testa o banco em poucos segundos, em qualquer computador com Node.
- A cópia mínima pode ficar diferente do Supabase real. Mudança em login ou permissões pede também uma conferência no Supabase local ou na sandbox.
- O comando de teste usa `--experimental-vm-modules`, exigido pelo PGlite dentro do Jest.
