# Supabase

Esta pasta guarda o banco do app. O [guia do banco de dados](../docs/guides/database.md) explica as tabelas, o isolamento entre pessoas e como alterar.

| Item | O que guarda |
| --- | --- |
| `migrations/` | Mudanças do banco em SQL, aplicadas em ordem |
| `tests/` | Testes das migrações, em um Postgres na memória |
| `config.jsonc` | Configuração do Supabase local, gerada por `npx supabase init` |
| `functions/` | Edge Functions, o código que roda no servidor (ainda não existe) |

Serão dois projetos grátis, sandbox e produção, com o mesmo código. Testes que usam um projeto na internet rodam só na sandbox, e chaves nunca entram no repositório.
