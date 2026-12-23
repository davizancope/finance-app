# Supabase

Esta pasta vai guardar o backend do app. Ela está vazia de propósito: a configuração, as tabelas e o login entram na próxima etapa.

| Item | O que vai guardar |
| --- | --- |
| `config` | Configuração do ambiente local, criada por `npx supabase init` |
| `migrations/` | Mudanças do banco em SQL, aplicadas em ordem |
| `functions/` | Edge Functions, o código que roda no servidor |

Serão dois projetos grátis, sandbox e produção, com o mesmo código. Testes rodam só na sandbox, e chaves nunca entram no repositório.
