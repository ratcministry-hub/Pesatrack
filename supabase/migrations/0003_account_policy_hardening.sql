-- Correctly scope account mutations: household members may view shared accounts but only the owner may change or delete them.
drop policy if exists "account access" on public.accounts;
drop policy if exists "accounts read own or shared" on public.accounts;
drop policy if exists "accounts insert own" on public.accounts;
drop policy if exists "accounts update own" on public.accounts;
drop policy if exists "accounts delete own" on public.accounts;
create policy "accounts read own or shared" on public.accounts for select using(user_id=auth.uid() or (is_shared=true and household_id is not null and public.is_household_member(household_id)));
create policy "accounts insert own" on public.accounts for insert with check(user_id=auth.uid() and (is_shared=false or (household_id is not null and public.is_household_member(household_id))));
create policy "accounts update own" on public.accounts for update using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy "accounts delete own" on public.accounts for delete using(user_id=auth.uid());
