# Finance App

App de controle financeiro pessoal para web, iOS e Android. Está em fase de piloto, e "Finance App" é um nome provisório.

**Situação atual:** estrutura do projeto e tabelas do banco. Ainda não há login nem lançamentos no app.

## Como rodar

Você precisa do [Node.js](https://nodejs.org) 22 (22.13 ou mais novo) ou 24.

```bash
npm install
npm run web
```

O app abre em `http://localhost:8081`. Ao salvar um arquivo, a tela atualiza sozinha.

## Comandos

Rode todos na raiz do repositório.

| Comando | O que faz |
| --- | --- |
| `npm run web` | Abre o app no navegador, em modo de desenvolvimento |
| `npm run check` | Roda lint, checagem de tipos e testes, nesta ordem |
| `npm test` | Roda só os testes |
| `npm run typecheck` | Confere só os tipos do TypeScript |
| `npm run lint` | Procura só erros comuns e código fora do padrão |
| `npm run build:web` | Gera a versão web final em `apps/mobile/dist` |

## Como as partes se conectam

```mermaid
flowchart LR
  app["apps/mobile<br/>telas"] --> core["packages/core<br/>regras e cálculos"]
  app -.-> supabase["supabase<br/>banco, login e funções"]
  supabase -.-> core
```

As linhas tracejadas ainda não existem e chegam nas próximas etapas. As tabelas já existem, mas o app ainda não se conecta a elas.

| Pasta | Responsabilidade |
| --- | --- |
| `apps/mobile` | Telas e navegação, com um código só para as três plataformas |
| `packages/core` | Regras de negócio, sem tela e sem banco |
| `supabase` | Tabelas, segurança dos dados e funções de servidor |
| `docs` | Guias e registro de decisões |

## Documentação

- [Guia da estrutura do repositório](docs/guides/repository-structure.md): comece por aqui
- [Guia do banco de dados](docs/guides/database.md)
- [Índice da documentação](docs/README.md)
- [Histórico de versões](CHANGELOG.md)

## Cuidado: repositório público

Nunca envie planilha, print, chave de acesso ou dado financeiro real. Exemplos e testes usam só valores fictícios.
