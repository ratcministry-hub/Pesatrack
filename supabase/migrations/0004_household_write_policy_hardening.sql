-- Prevent users from attaching their own budgets or edited transactions to households they do not belong to.
drop policy if exists "owners manage budgets" on public.budgets;
create policy "owners manage budgets" on public.budgets for all
using(owner_id=auth.uid())
with check(owner_id=auth.uid() and (household_id is null or public.is_household_member(household_id)));

drop policy if exists "update own transactions" on public.transactions;
create policy "update own transactions" on public.transactions for update
using(user_id=auth.uid())
with check(user_id=auth.uid() and (visibility='private' or (visibility='household' and household_id is not null and public.is_household_member(household_id))));
