# Histórico de versões

Registro do que muda em cada versão, da mais nova para a mais antiga. O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e os números seguem o [versionamento semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado

- Estrutura do repositório, com `apps/mobile`, `packages/core` e `supabase`. Veja o [guia](docs/guides/repository-structure.md).
- Tela inicial provisória, que abre na web e mostra um valor fictício.
- Função `formatMoney`, que transforma centavos em texto, como `R$ 1.234,56`.
- Testes, checagem de tipos e lint, executados também a cada pull request.
- Base da documentação: README, guias, registro de decisões e este histórico.
- Tabelas do banco, com perfil criado junto com a conta. Veja o [guia](docs/guides/database.md).
- Isolamento entre pessoas: cada uma só acessa os próprios dados, e quem não fez login não acessa nada.
