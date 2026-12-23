-- Each person only reaches their own rows, and visitors without a login reach nothing.

revoke all on all tables in schema public from anon, authenticated;

alter table public.profiles enable row level security;
alter table public.payment_methods enable row level security;
alter table public.categories enable row level security;
alter table public.budgets enable row level security;
alter table public.merchants enable row level security;
alter table public.recurring_expenses enable row level security;
alter table public.recurring_expense_months enable row level security;
alter table public.installment_plans enable row level security;
alter table public.transactions enable row level security;
alter table public.incomes enable row level security;
alter table public.savings enable row level security;
alter table public.card_statements enable row level security;
alter table public.ai_usage enable row level security;

grant select, insert, update, delete on
  public.payment_methods,
  public.categories,
  public.budgets,
  public.merchants,
  public.recurring_expenses,
  public.recurring_expense_months,
  public.installment_plans,
  public.transactions,
  public.incomes,
  public.savings,
  public.card_statements
to authenticated;

-- The profile is created with the account and deleted with it.
grant select, update on public.profiles to authenticated;

-- Only the server counts messages, so nobody can reset their own limit.
grant select on public.ai_usage to authenticated;
grant select, insert, update on public.ai_usage to service_role;

create policy "Own rows only" on public.profiles for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.payment_methods for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.categories for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.budgets for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.merchants for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.recurring_expenses for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.recurring_expense_months for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.installment_plans for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.transactions for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.incomes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.savings for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.card_statements for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own rows only" on public.ai_usage for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Runs as the function owner, because the person has no permission to insert a profile.
create function public.create_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (user_id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.create_profile() from public, anon, authenticated;

create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute function public.create_profile();
