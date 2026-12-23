import type { PGlite } from '@electric-sql/pglite';

import { actAs } from './database';

export const ANA = '00000000-0000-4000-8000-00000000000a';
export const BRUNO = '00000000-0000-4000-8000-00000000000b';

/**
 * Builds a fixed id, so the tests can point to a row of a given person.
 *
 * @param userId Id of the person who owns the row.
 * @param row Number of the row, from 1 to 9.
 * @returns Id that ends with the row number and the last character of the person's id.
 */
export function rowId(userId: string, row: number): string {
  return `00000000-0000-4000-8000-0000000000${row}${userId.slice(-1)}`;
}

/**
 * Creates an account and one fictitious row in each table, acting as that person.
 *
 * @param database Database created by createDatabase.
 * @param userId Id of the new person.
 * @returns Nothing. The rows stay in the database.
 */
export async function createPersonWithData(database: PGlite, userId: string): Promise<void> {
  const category = rowId(userId, 1);
  const card = rowId(userId, 2);
  const recurringExpense = rowId(userId, 3);
  const recurringMonth = rowId(userId, 4);
  const installmentPlan = rowId(userId, 5);

  await database.query('insert into auth.users (id) values ($1)', [userId]);

  // The user_id is never sent: the database fills it in from the login.
  await actAs(database, 'authenticated', userId, (transaction) =>
    transaction.exec(`
      insert into categories (id, name) values ('${category}', 'Mercado');
      insert into payment_methods (id, name, type, closing_day, due_day)
        values ('${card}', 'Cartão principal', 'credit_card', 25, 5);
      insert into budgets (category_id, reference_month, amount, currency)
        values ('${category}', '2027-01-01', 80000, 'BRL');
      insert into merchants (notification_name, display_name, category_id, expense_type)
        values ('MERC FICTICIO', 'Mercado Fictício', '${category}', 'need');
      insert into recurring_expenses
        (id, description, category_id, payment_method_id, expense_type, amount, currency, due_day, start_month)
        values ('${recurringExpense}', 'Internet', '${category}', '${card}', 'need', 10000, 'BRL', 10, '2027-01-01');
      insert into recurring_expense_months
        (id, recurring_expense_id, reference_month, amount, currency, main_amount, main_currency)
        values ('${recurringMonth}', '${recurringExpense}', '2027-01-01', 10000, 'BRL', 10000, 'BRL');
      insert into installment_plans (id, purchase_date, total_amount, currency, installment_count)
        values ('${installmentPlan}', '2027-01-10', 30000, 'BRL', 3);
      insert into transactions
        (transaction_date, description, category_id, payment_method_id, expense_type, amount, currency,
         main_amount, main_currency, reference_month, installment_plan_id, installment_number)
        values ('2027-01-10', 'Compra fictícia', '${category}', '${card}', 'want', 10000, 'BRL',
         10000, 'BRL', '2027-01-01', '${installmentPlan}', 1);
      insert into incomes (income_date, description, amount, currency, main_amount, main_currency)
        values ('2027-01-05', 'Salário fictício', 500000, 'BRL', 500000, 'BRL');
      insert into savings (goal, reference_month, target_amount, amount, currency)
        values ('Viagem', '2027-01-01', 50000, 20000, 'BRL');
      insert into card_statements (payment_method_id, reference_month) values ('${card}', '2027-01-01');
    `),
  );

  await actAs(database, 'service_role', null, (transaction) =>
    transaction.query("insert into ai_usage (user_id, usage_date, message_count) values ($1, '2027-01-10', 3)", [
      userId,
    ]),
  );
}
