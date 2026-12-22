-- Historique des adhesions : une ligne par membre et par annee payee.
-- A executer une fois dans l'editeur SQL Supabase de la base du Club 306.

create table if not exists public.memberships (
  id           bigint generated always as identity primary key,
  member_id    bigint not null references public.members(id) on delete cascade,
  year         integer not null,
  paid_at      timestamptz not null default now(),
  helloasso_id text,
  unique (member_id, year)
);

create index if not exists memberships_year_idx on public.memberships (year);

alter table public.memberships enable row level security;

-- Memes droits que la table members : le site lit et ecrit avec la cle anon.
create policy anon_all_access on public.memberships
  for all to anon using (true) with check (true);
create policy authenticated_all_access on public.memberships
  for all to authenticated using (true) with check (true);

-- Reprise de l'existant : les membres deja a jour sont reputes avoir paye 2026.
insert into public.memberships (member_id, year)
select id, 2026 from public.members where cotisation = true
on conflict (member_id, year) do nothing;

-- Date de bascule : UN SEUL endroit cote SQL. A garder identique a
-- content/membership.json (switchMonth / switchDay).
create or replace function public.membership_year(d timestamptz default now())
returns integer language sql immutable as $$
  select extract(year from d)::int
       + case when (extract(month from d), extract(day from d)) >= (12, 1)
              then 1 else 0 end;
$$;

-- Compatibilite : si un admin passe members.cotisation a true a la main
-- (validation manuelle d'un nouveau membre), on cree la ligne d'adhesion.
create or replace function public.sync_membership_from_cotisation()
returns trigger language plpgsql as $$
begin
  if new.cotisation is true and old.cotisation is distinct from true then
    insert into public.memberships (member_id, year)
    values (new.id, public.membership_year())
    on conflict (member_id, year) do nothing;
  end if;
  return new;
end $$;

drop trigger if exists members_sync_membership on public.members;
create trigger members_sync_membership
after update of cotisation on public.members
for each row execute function public.sync_membership_from_cotisation();
