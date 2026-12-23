import type { PGlite } from '@electric-sql/pglite';

import { actAs, createDatabase } from './database';
import { ANA, BRUNO, createPersonWithData, rowId } from './sample-data';

let original: PGlite;
let database: PGlite;

beforeAll(async () => {
  original = await createDatabase();
  await createPersonWithData(original, ANA);
}, 60_000);

// Each test changes its own copy, so the order of the tests does not matter.
beforeEach(async () => {
  database = (await original.clone()) as PGlite;
}, 60_000);

afterEach(() => database.close());
afterAll(() => original.close());

/**
 * Saves a fictitious transaction as Ana, changing only the given columns.
 *
 * @param changes SQL value of each column that differs from the default example.
 * @returns Result of the insert command.
 */
function addTransaction(changes: Record<string, string>) {
  const values: Record<string, string> = {
    transaction_date: "'2027-01-15'",
    description: "'Compra fictícia'",
    category_id: `'${rowId(ANA, 1)}'`,
    payment_method_id: `'${rowId(ANA, 2)}'`,
    expense_type: "'need'",
    amount: '5000',
    currency: "'BRL'",
    main_amount: '5000',
    main_currency: "'BRL'",
    reference_month: "'2027-01-01'",
    ...changes,
  };

  return actAs(database, 'authenticated', ANA, (transaction) =>
    transaction.query(`insert into transactions (${Object.keys(values)}) values (${Object.values(values)})`),
  );
}

test('creates the profile with the account, with the in-app AI off', async () => {
  const { rows } = await database.query('select in_app_ai_enabled, main_currency from profiles');

  expect(rows).toEqual([{ in_app_ai_enabled: false, main_currency: 'BRL' }]);
});

test('deletes all the data of a deleted account and keeps the others', async () => {
  await createPersonWithData(database, BRUNO);
  await database.query('delete from auth.users where id = $1', [ANA]);

  const { rows: tables } = await database.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = 'public'",
  );
  for (const { tablename } of tables) {
    const { rows } = await database.query(`select user_id from ${tablename}`);
    expect({ tablename, rows }).toEqual({ tablename, rows: [{ user_id: BRUNO }] });
  }
});

test('does not save the same request line twice', async () => {
  const request = { request_id: `'${rowId(ANA, 9)}'`, request_line: '1' };
  await addTransaction(request);

  await expect(addTransaction(request)).rejects.toThrow('duplicate key');
});

test('deletes the installments together with the purchase', async () => {
  await actAs(database, 'authenticated', ANA, (transaction) => transaction.query('delete from installment_plans'));

  const { rows } = await database.query('select id from transactions');
  expect(rows).toEqual([]);
});

test('accepts refunds, foreign currency and the payment of a recurring expense', async () => {
  await addTransaction({ amount: '-5000', main_amount: '-5000' });
  await addTransaction({ amount: '1000', currency: "'USD'", exchange_rate: '5.4321', main_amount: '5432' });
  await addTransaction({ recurring_expense_month_id: `'${rowId(ANA, 4)}'` });

  const { rows } = await database.query('select id from transactions');
  expect(rows).toHaveLength(4);
});

test.each([
  ['a zero amount', { amount: '0', main_amount: '0' }],
  ['a different converted amount in the same currency', { main_amount: '4999' }],
  ['a currency outside the ISO format', { currency: "'real'" }],
  ['a month that does not start on day 1', { reference_month: "'2027-01-15'" }],
  ['an installment number without the purchase', { installment_number: '2' }],
  ['a request without the line number', { request_id: 'gen_random_uuid()' }],
])('rejects a transaction with %s', async (_reason, changes) => {
  await expect(addTransaction(changes)).rejects.toThrow('check constraint');
});

test.each([
  ['a possible card number in the name', "'Cartão 0000 0000 0000 0000', 'credit_card', 25, 5"],
  ['a credit card without a closing day', "'Cartão sem fechamento', 'credit_card', null, 5"],
  ['a closing day outside a credit card', "'Pix', 'pix', 25, null"],
])('rejects %s', async (_reason, values) => {
  const attempt = actAs(database, 'authenticated', ANA, (transaction) =>
    transaction.query(`insert into payment_methods (name, type, closing_day, due_day) values (${values})`),
  );

  await expect(attempt).rejects.toThrow('check constraint');
});
