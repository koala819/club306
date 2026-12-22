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

-- Reprise de l'existant : les membres deja a jour sont reputes avoir paye 2026.
insert into public.memberships (member_id, year)
select id, 2026 from public.members where cotisation = true
on conflict (member_id, year) do nothing;

-- Compatibilite : si un admin passe members.cotisation a true a la main
-- (validation manuelle d'un nouveau membre), on cree la ligne d'adhesion.
-- Meme regle que le site : a partir du 1er decembre, c'est l'annee suivante.
create or replace function public.sync_membership_from_cotisation()
returns trigger language plpgsql as $$
declare
  y integer := extract(year from now())::int
             + case when extract(month from now()) = 12 then 1 else 0 end;
begin
  if new.cotisation is true and old.cotisation is distinct from true then
    insert into public.memberships (member_id, year)
    values (new.id, y)
    on conflict (member_id, year) do nothing;
  end if;
  return new;
end $$;

drop trigger if exists members_sync_membership on public.members;
create trigger members_sync_membership
after update of cotisation on public.members
for each row execute function public.sync_membership_from_cotisation();
