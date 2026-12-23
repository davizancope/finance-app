import { PGlite, type Transaction } from '@electric-sql/pglite';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const MIGRATIONS_FOLDER = join(__dirname, '..', 'migrations');

// Minimal copy of what Supabase already has before our migrations run.
const SUPABASE_BASE = `
  create role anon;
  create role authenticated;
  create role service_role bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  create schema auth;
  grant usage on schema auth to anon, authenticated, service_role;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$
    select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
  $$;
  -- Simulates a project that opens new tables to everyone, the worst case for our rules.
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
`;

/**
 * Starts an empty in-memory Postgres and applies every migration in order.
 *
 * @returns Database ready for the tests. Close it at the end.
 */
export async function createDatabase(): Promise<PGlite> {
  const database = new PGlite();
  await database.exec(SUPABASE_BASE);

  const files = readdirSync(MIGRATIONS_FOLDER).filter((file) => file.endsWith('.sql')).sort();
  for (const file of files) {
    await database.exec(readFileSync(join(MIGRATIONS_FOLDER, file), 'utf8'));
  }

  return database;
}

/**
 * Runs commands with the same role and identity that the Supabase API uses for a request.
 *
 * @param database Database created by createDatabase.
 * @param role "authenticated" for a logged-in person, "anon" for a visitor or "service_role" for the server.
 * @param userId Id of the logged-in person, or null when there is none.
 * @param run Function that receives the transaction and runs the commands.
 * @returns Whatever the run function returns.
 */
export async function actAs<T>(
  database: PGlite,
  role: 'anon' | 'authenticated' | 'service_role',
  userId: string | null,
  run: (transaction: Transaction) => Promise<T>,
): Promise<T> {
  return database.transaction(async (transaction) => {
    const claims = userId ? JSON.stringify({ sub: userId, role }) : '';
    await transaction.query("select set_config('request.jwt.claims', $1, true)", [claims]);
    await transaction.exec(`set local role ${role}`);
    return run(transaction);
  });
}
