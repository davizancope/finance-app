import type { PGlite } from '@electric-sql/pglite';

import { actAs, createDatabase } from './database';
import { ANA, BRUNO, createPersonWithData, rowId } from './sample-data';

const EDITABLE_TABLES = [
  'payment_methods',
  'categories',
  'budgets',
  'merchants',
  'recurring_expenses',
  'recurring_expense_months',
  'installment_plans',
  'transactions',
  'incomes',
  'savings',
  'card_statements',
];
const ALL_TABLES = [...EDITABLE_TABLES, 'profiles', 'ai_usage'];

let database: PGlite;

beforeAll(async () => {
  database = await createDatabase();
  await createPersonWithData(database, ANA);
  await createPersonWithData(database, BRUNO);
}, 60_000);

afterAll(() => database.close());

test('every table in the database is covered here and has RLS on', async () => {
  const { rows } = await database.query<{ name: string; secured: boolean }>(
    `select relname as name, relrowsecurity as secured from pg_class
     where relnamespace = 'public'::regnamespace and relkind in ('r', 'p', 'v', 'm')`,
  );

  expect(rows.map((row) => row.name).sort()).toEqual([...ALL_TABLES].sort());
  expect(rows.filter((row) => !row.secured)).toEqual([]);
});

describe.each(ALL_TABLES)('%s', (table) => {
  test('shows each person only their own rows', async () => {
    const { rows } = await actAs(database, 'authenticated', BRUNO, (transaction) =>
      transaction.query(`select user_id from ${table}`),
    );

    expect(rows).toEqual([{ user_id: BRUNO }]);
  });

  test('is closed to visitors without a login', async () => {
    const attempt = actAs(database, 'anon', null, (transaction) => transaction.query(`select * from ${table}`));

    await expect(attempt).rejects.toThrow('permission denied');
  });
});

describe.each(EDITABLE_TABLES)('writing to %s', (table) => {
  test("does not change or delete another person's rows", async () => {
    const affected = await actAs(database, 'authenticated', BRUNO, async (transaction) => {
      const update = await transaction.query(`update ${table} set created_at = now() where user_id = $1`, [ANA]);
      const removal = await transaction.query(`delete from ${table} where user_id = $1`, [ANA]);
      return [update.affectedRows, removal.affectedRows];
    });

    expect(affected).toEqual([0, 0]);
  });

  test('does not hand a row over to another person', async () => {
    const attempt = actAs(database, 'authenticated', BRUNO, (transaction) =>
      transaction.query(`update ${table} set user_id = $1`, [ANA]),
    );

    await expect(attempt).rejects.toThrow('row-level security');
  });
});

test('does not create a row in the name of another person', async () => {
  const attempt = actAs(database, 'authenticated', BRUNO, (transaction) =>
    transaction.query("insert into categories (user_id, name) values ($1, 'Invasão')", [ANA]),
  );

  await expect(attempt).rejects.toThrow('row-level security');
});

test("does not link a row to another person's category", async () => {
  const attempt = actAs(database, 'authenticated', BRUNO, (transaction) =>
    transaction.query(
      "insert into budgets (category_id, reference_month, amount, currency) values ($1, '2027-02-01', 100, 'BRL')",
      [rowId(ANA, 1)],
    ),
  );

  await expect(attempt).rejects.toThrow('foreign key');
});

test("does not change another person's profile", async () => {
  const { affectedRows } = await actAs(database, 'authenticated', BRUNO, (transaction) =>
    transaction.query('update profiles set in_app_ai_enabled = true where user_id = $1', [ANA]),
  );

  expect(affectedRows).toBe(0);
});

test('does not let a person reset their own AI message count', async () => {
  const attempt = actAs(database, 'authenticated', BRUNO, (transaction) =>
    transaction.query('update ai_usage set message_count = 0'),
  );

  await expect(attempt).rejects.toThrow('permission denied');
});
