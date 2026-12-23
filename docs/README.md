# Documentação

## Guias

Explicam o que cada parte faz, como funciona por dentro e como alterar.

- [Estrutura do repositório](guias/estrutura-do-repositorio.md)

## Decisões

Registram o que foi escolhido, por quê e o que foi descartado.

- [0001: um repositório com três partes](decisoes/0001-um-repositorio-com-tres-partes.md)
- [0002: ferramentas de verificação](decisoes/0002-ferramentas-de-verificacao.md)

## O que documentar em cada pull request

Uma funcionalidade só está pronta quando a documentação vai no mesmo pull request.

1. **Guia:** crie ou atualize o arquivo em `docs/guias`, com o que faz, como funciona, como alterar e como testar.
2. **Histórico:** descreva a mudança em "Não lançado", no `CHANGELOG.md`, do ponto de vista de quem usa.
3. **Decisão:** se houve uma escolha difícil de reverter, crie o próximo número em `docs/decisoes`, com contexto, decisão, alternativas descartadas e consequências.
4. **README:** atualize se mudou a forma de rodar ou a ligação entre as partes.

Decisão antiga não é reescrita. Quando ela muda, uma nova a substitui e a antiga recebe um link.

## Como lançar uma versão

1. No `CHANGELOG.md`, troque "Não lançado" pelo número e pela data, e abra uma nova seção "Não lançado" acima.
2. Use o mesmo número em `apps/mobile/app.json` e nos arquivos `package.json`.
