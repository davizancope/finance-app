# 0003: isolamento entre pessoas dentro do banco

- **Data:** 2026-12-23
- **Situação:** proposta no pull request das tabelas

## Contexto

O app, o conector MCP e a IA vão acessar os mesmos dados por caminhos diferentes. Se cada um conferir o dono do dado por conta própria, basta um esquecer para vazar informação financeira.

## Decisão

- **RLS em todas as tabelas:** cada pessoa só acessa as próprias linhas.
- **Permissões explícitas:** a migração retira o acesso padrão e libera só o necessário. Assim o resultado não depende das opções marcadas ao criar o projeto no Supabase.
- **Dono dentro das ligações:** cada `foreign key` inclui o `user_id`, porque o RLS não vale para essa conferência.

## Alternativas descartadas

- **Filtrar no app:** qualquer pessoa pode chamar a API direto, sem passar pela tela.
- **Um servidor próprio na frente do banco:** seria mais uma peça para manter e hospedar sem custo.
- **`foreign key` só com o `id`:** é mais curta, mas deixa uma linha apontar para dados de outra pessoa.

## Consequências

- Uma consulta sem filtro devolve só os dados de quem pediu.
- Tabela nova sem permissão e sem regra fica inacessível, em vez de aberta.
- A chave secreta do Supabase ignora o RLS. Ela nunca pode ir para o app nem para o conector.
- As tabelas que recebem ligações têm um índice a mais, em `(user_id, id)`.
