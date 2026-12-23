-- Creates the pilot tables. Access rules are in the next migration.

create domain public.currency_code as text check (value ~ '^[A-Z]{3}$');

-- A month is stored as its first day: 2027-01-01 means January 2027.
create domain public.month_start as date check (extract(day from value) = 1);

create type public.expense_type as enum ('need', 'want');
create type public.payment_method_type as enum ('credit_card', 'debit_card', 'pix', 'cash', 'other');
create type public.transaction_source as enum ('manual', 'import', 'in_app_ai', 'connector');

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  main_currency public.currency_code not null default 'BRL',
  -- Amount the person wants left over each month, in the main currency.
  surplus_target bigint not null default 0 check (surplus_target >= 0),
  cycle_start_day smallint not null default 1 check (cycle_start_day between 1 and 31),
  time_zone text not null default 'America/Sao_Paulo',
  locale text not null default 'pt-BR',
  in_app_ai_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Rejects names with 12 or more digits in sequence, which could be a card number.
  name text not null check (name <> '' and name !~ '([0-9][ .-]*){12}'),
  type public.payment_method_type not null,
  closing_day smallint check (closing_day between 1 and 31),
  due_day smallint check (due_day between 1 and 31),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, id),
  unique (user_id, name),
  -- Only credit cards have closing and due days, and they need both.
  check (num_nonnulls(closing_day, due_day) = case when type = 'credit_card' then 2 else 0 end)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name <> ''),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, id),
  unique (user_id, name)
);

create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid not null,
  reference_month public.month_start not null,
  amount bigint not null check (amount >= 0),
  currency public.currency_code not null,
  created_at timestamptz not null default now(),
  unique (user_id, category_id, reference_month),
  -- The user_id in the key keeps a row from pointing to another person's data.
  foreign key (user_id, category_id) references public.categories (user_id, id)
);

create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  notification_name text not null check (notification_name <> ''),
  display_name text not null check (display_name <> ''),
  category_id uuid not null,
  expense_type public.expense_type not null,
  created_at timestamptz not null default now(),
  unique (user_id, notification_name),
  foreign key (user_id, category_id) references public.categories (user_id, id)
);

create table public.recurring_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  description text not null check (description <> ''),
  category_id uuid not null,
  payment_method_id uuid not null,
  expense_type public.expense_type not null,
  amount bigint not null check (amount > 0),
  currency public.currency_code not null,
  due_day smallint not null check (due_day between 1 and 31),
  start_month public.month_start not null,
  end_month public.month_start,
  created_at timestamptz not null default now(),
  unique (user_id, id),
  foreign key (user_id, category_id) references public.categories (user_id, id),
  foreign key (user_id, payment_method_id) references public.payment_methods (user_id, id),
  check (end_month >= start_month)
);

create table public.recurring_expense_months (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recurring_expense_id uuid not null,
  reference_month public.month_start not null,
  amount bigint not null check (amount >= 0),
  currency public.currency_code not null,
  exchange_rate numeric not null default 1 check (exchange_rate > 0),
  main_amount bigint not null check (main_amount >= 0),
  main_currency public.currency_code not null,
  paid_on date,
  created_at timestamptz not null default now(),
  unique (user_id, id),
  unique (user_id, recurring_expense_id, reference_month),
  foreign key (user_id, recurring_expense_id) references public.recurring_expenses (user_id, id),
  check (currency <> main_currency or (exchange_rate = 1 and main_amount = amount))
);

create table public.installment_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  purchase_date date not null,
  total_amount bigint not null check (total_amount > 0),
  currency public.currency_code not null,
  installment_count smallint not null check (installment_count >= 2),
  created_at timestamptz not null default now(),
  unique (user_id, id)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  transaction_date date not null,
  description text not null check (description <> ''),
  category_id uuid not null,
  payment_method_id uuid not null,
  expense_type public.expense_type not null,
  -- Refunds and shared costs are negative.
  amount bigint not null check (amount <> 0),
  currency public.currency_code not null,
  exchange_rate numeric not null default 1 check (exchange_rate > 0),
  main_amount bigint not null,
  main_currency public.currency_code not null,
  reference_month public.month_start not null,
  source public.transaction_source not null default 'manual',
  installment_plan_id uuid,
  installment_number smallint check (installment_number >= 1),
  -- Filled in when this transaction pays a recurring expense, so it is counted once.
  recurring_expense_month_id uuid,
  -- Identify the request and its line, so a repeated request is not saved twice.
  request_id uuid,
  request_line smallint check (request_line >= 1),
  created_at timestamptz not null default now(),
  unique (user_id, installment_plan_id, installment_number),
  unique (user_id, request_id, request_line),
  foreign key (user_id, category_id) references public.categories (user_id, id),
  foreign key (user_id, payment_method_id) references public.payment_methods (user_id, id),
  -- Deleting an installment purchase deletes its installments.
  foreign key (user_id, installment_plan_id) references public.installment_plans (user_id, id) on delete cascade,
  foreign key (user_id, recurring_expense_month_id) references public.recurring_expense_months (user_id, id),
  check (num_nonnulls(installment_plan_id, installment_number) in (0, 2)),
  check (num_nonnulls(request_id, request_line) in (0, 2)),
  check (currency <> main_currency or (exchange_rate = 1 and main_amount = amount))
);

create index on public.transactions (user_id, reference_month);
create index on public.transactions (user_id, transaction_date);

create table public.incomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  income_date date not null,
  description text not null check (description <> ''),
  amount bigint not null check (amount > 0),
  currency public.currency_code not null,
  exchange_rate numeric not null default 1 check (exchange_rate > 0),
  main_amount bigint not null check (main_amount >= 0),
  main_currency public.currency_code not null,
  created_at timestamptz not null default now(),
  check (currency <> main_currency or (exchange_rate = 1 and main_amount = amount))
);

create index on public.incomes (user_id, income_date);

create table public.savings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal text not null check (goal <> ''),
  reference_month public.month_start not null,
  target_amount bigint not null default 0 check (target_amount >= 0),
  -- Withdrawals are negative.
  amount bigint not null default 0,
  currency public.currency_code not null,
  created_at timestamptz not null default now(),
  unique (user_id, goal, reference_month)
);

create table public.card_statements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  payment_method_id uuid not null,
  reference_month public.month_start not null,
  paid_on date,
  created_at timestamptz not null default now(),
  unique (user_id, payment_method_id, reference_month),
  foreign key (user_id, payment_method_id) references public.payment_methods (user_id, id)
);

create table public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  usage_date date not null,
  message_count integer not null default 0 check (message_count >= 0),
  primary key (user_id, usage_date)
);
