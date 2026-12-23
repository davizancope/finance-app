# Estrutura do repositório

Este guia mostra onde fica cada coisa e o que acontece quando o app abre. Ele usa comparações com Salesforce B2C Commerce (SFCC) para apresentar os conceitos novos.

## Mapa

```text
finance-app/
├── apps/mobile/            app (web, iOS e Android)
│   ├── app.json            nome, ícones e plataformas do app
│   ├── assets/             imagens (por enquanto, as do modelo do Expo)
│   └── src/
│       ├── app/            cada arquivo é uma rota
│       ├── i18n/           textos por idioma
│       └── __tests__/      testes das telas
├── packages/core/          regras de negócio, sem tela
│   └── src/
├── supabase/               banco de dados
│   ├── migrations/         mudanças do banco, em SQL
│   └── tests/              testes de isolamento e validação
├── docs/                   guias e decisões
├── .github/workflows/      verificação automática
├── CLAUDE.md               regras do projeto para o Claude
└── package.json            comandos e lista de partes
```

## De SFCC para cá

A comparação é aproximada e serve como ponto de partida.

| Aqui | Em SFCC | Diferença principal |
| --- | --- | --- |
| Arquivo em `src/app` | `server.get` no controller | O nome do arquivo já é a rota |
| `_layout.tsx` | `common/layout/page.isml` | Também controla a navegação |
| Componente React | Template ISML com `<isinclude>` | É uma função que roda no aparelho, não no servidor |
| `src/i18n` | `.properties` com `Resource.msg` | É um objeto, então o editor completa as chaves |
| `packages/core` | `scripts/helpers` | É um pacote separado, usado por mais de um programa |
| `workspaces` | Vários cartridges em um repositório | Não existe cartridge path nem sobreposição |
| `supabase/migrations` | XML de metadata do Site Import | São comandos SQL, aplicados em ordem |

## O que acontece quando o app abre

1. O `main` do `apps/mobile/package.json` aponta para `expo-router/entry`, o ponto de partida.
2. O Expo Router lê a pasta `src/app` e monta as rotas.
3. `_layout.tsx` desenha a moldura: barra de status e cabeçalho.
4. `index.tsx` desenha a rota `/` dentro da moldura.
5. A tela chama `formatMoney`, do `packages/core`, e mostra `R$ 1.234,56`.

Em SFCC o servidor devolve HTML pronto. Aqui o navegador baixa o JavaScript e desenha a tela. No celular, os mesmos componentes viram elementos nativos.

## TypeScript em um exemplo

```ts
export function formatMoney(amount: number, currency: string, locale: string): string
```

É JavaScript com tipos: `: number` diz o que entra, e o `: string` do final diz o que sai. Chamar `formatMoney('10', 'BRL', 'pt-BR')` vira erro no editor, antes de rodar. Os tipos somem na compilação e não existem no app final.

Um arquivo `.ts` tem só lógica. Um `.tsx` também tem tela.

## React em um exemplo

```tsx
<Text style={styles.title}>{texts.home.title}</Text>
```

- **`<Text>`** é um componente. No React Native não há `<div>` nem `<p>`: usa-se `<View>` para caixas e `<Text>` para texto.
- **As chaves** inserem um valor do JavaScript, como o `${...}` do ISML.
- **`style`** recebe um objeto no lugar de uma classe CSS. Os nomes são parecidos com os do CSS, em camelCase.

## Arquivos principais

### `packages/core/src/money.ts`

Transforma centavos em texto. O valor é guardado como inteiro porque números com vírgula acumulam erro: em JavaScript, `0.1 + 0.2` dá `0.30000000000000004`.

O número de casas vem da moeda. O real tem duas e o iene não tem nenhuma, por isso o código não divide sempre por 100.

### `packages/core/src/index.ts`

É a porta de entrada do pacote. Outra parte do projeto só deve usar o que está exportado aqui.

### `apps/mobile/src/i18n`

Nenhuma tela tem texto fixo. Hoje existe só o português. A escolha do idioma pela pessoa entra quando houver um segundo.

### `apps/mobile/app.json`

Configura o app. `output: "single"` gera uma página única, que qualquer hospedagem de arquivos serve. Ao publicar, a hospedagem precisa devolver o `index.html` para todas as rotas.

### `package.json` da raiz

`workspaces` lista as partes. Com isso, `npm install` cria um atalho de `@finance-app/core` para `packages/core`, e uma mudança ali aparece no app na hora.

## Como alterar

| Quero | Onde mexer |
| --- | --- |
| Mudar um texto | `apps/mobile/src/i18n/pt-BR.ts` |
| Criar a rota `/about` | Novo arquivo `apps/mobile/src/app/about.tsx` |
| Criar uma regra | Novo arquivo em `packages/core/src`, exportado no `index.ts` |
| Instalar uma biblioteca no app | `npx expo install nome`, dentro de `apps/mobile` |

Use `npx expo install` no lugar de `npm install` para bibliotecas do app, porque ele escolhe a versão compatível com o Expo.

Os testes de tela ficam em `src/__tests__`, fora de `src/app`, porque todo arquivo de `src/app` vira rota.

## Como testar

Rode `npm run check` antes de abrir um pull request. No GitHub, `.github/workflows/check.yml` repete a verificação e gera a versão web.

## Pratique

Crie uma tela `/about`:

1. Adicione os textos dela em `pt-BR.ts`.
2. Crie `src/app/about.tsx`, usando `index.tsx` como modelo.
3. Rode `npm run web` e abra `http://localhost:8081/about`.
4. Volte para a tela inicial e adicione um link: `import { Link } from 'expo-router'` e `<Link href="/about">`.

## Limites atuais

- O app foi verificado na web. iPhone e Android ficam para a etapa 6 do piloto.
- Os ícones são os do modelo do Expo e mudam quando o app tiver nome.
