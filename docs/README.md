# Documentação

## Guias

Explicam o que cada parte faz, como funciona por dentro e como alterar.

- [Estrutura do repositório](guides/repository-structure.md)
- [Banco de dados](guides/database.md)

## Decisões

Registram o que foi escolhido, por quê e o que foi descartado.

- [0001: um repositório com três partes](decisions/0001-one-repository-three-parts.md)
- [0002: ferramentas de verificação](decisions/0002-verification-tools.md)
- [0003: isolamento entre pessoas dentro do banco](decisions/0003-isolation-in-the-database.md)
- [0004: testes do banco em memória](decisions/0004-database-tests-in-memory.md)

## Idioma

| Em inglês | Em português |
| --- | --- |
| Código, comentários e JSDoc | Documentação |
| Arquivos, pastas e rotas | Textos que aparecem no app |
| Tabelas e colunas do banco | Título e descrição do pull request |
| Branches e commits | |

## Como nomear uma branch

Use `tipo/short-description`, em inglês, em minúsculas e com hífens.

| Tipo | Quando usar | Exemplo |
| --- | --- | --- |
| `feature` | Funcionalidade nova | `feature/login` |
| `bugfix` | Correção de erro que ainda não está em produção | `bugfix/statement-total` |
| `hotfix` | Correção urgente em produção | `hotfix/login-failure` |
| `release` | Preparação de uma versão | `release/0.1.0` |
| `docs` | Mudança só na documentação | `docs/supabase-guide` |
| `chore` | Manutenção, como atualizar dependências | `chore/update-expo` |

Toda branch sai da `main` e volta para ela por pull request.

## O que documentar em cada pull request

Uma funcionalidade só está pronta quando a documentação vai no mesmo pull request.

1. **Guia:** crie ou atualize o arquivo em `docs/guides`, com o que faz, como funciona, como alterar e como testar.
2. **Histórico:** descreva a mudança em "Não lançado", no `CHANGELOG.md`, do ponto de vista de quem usa.
3. **Decisão:** se houve uma escolha difícil de reverter, crie o próximo número em `docs/decisions`, com contexto, decisão, alternativas descartadas e consequências.
4. **README:** atualize se mudou a forma de rodar ou a ligação entre as partes.

Decisão antiga não é reescrita. Quando ela muda, uma nova a substitui e a antiga recebe um link.

## Como lançar uma versão

1. No `CHANGELOG.md`, troque "Não lançado" pelo número e pela data, e abra uma nova seção "Não lançado" acima.
2. Use o mesmo número em `apps/mobile/app.json` e nos arquivos `package.json`.
