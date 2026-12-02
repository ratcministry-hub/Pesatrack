-- PesaTrack security and consent-first SMS import. Store only parsed transaction fields; never retain full SMS bodies.
create table if not exists public.sms_import_drafts(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 amount numeric(14,2) not null check(amount>0),
 merchant text not null check(length(merchant)<=120),
 direction text not null check(direction in ('in','out')),
 source public.tx_source not null,
 description text,
 category text not null default 'Other',
 occurred_at timestamptz not null,
 dedupe_hash text not null,
 expires_at timestamptz not null default (now()+interval '15 minutes'),
 created_at timestamptz not null default now()
);
alter table public.sms_import_drafts enable row level security;
drop policy if exists "own sms import drafts" on public.sms_import_drafts;
create policy "own sms import drafts" on public.sms_import_drafts for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create index if not exists sms_import_drafts_expiry_idx on public.sms_import_drafts(expires_at);
create or replace function public.add_household_creator_as_owner() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.household_members(household_id,user_id,role) values(new.id,new.created_by,'owner') on conflict(household_id,user_id) do nothing;
 return new;
end; $$;
drop trigger if exists household_creator_membership on public.households;
create trigger household_creator_membership after insert on public.households for each row execute function public.add_household_creator_as_owner();
drop policy if exists "insert own transactions" on public.transactions;
create policy "insert own transactions" on public.transactions for insert with check(user_id=auth.uid() and (visibility='private' or (visibility='household' and household_id is not null and public.is_household_member(household_id))));
