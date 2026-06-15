-- ============================================================
-- TRADE JOURNAL — Initial Schema
-- Safe to re-run (idempotent)
-- Run in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- ──────────── 1. PROFILES ────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text,
  avatar_url    text,
  theme         text not null default 'system' check (theme in ('light', 'dark', 'system')),
  timezone      text not null default 'Asia/Jakarta',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_owner_all" on public.profiles;
create policy "profiles_owner_all" on public.profiles
  for all
  using  (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ──────────── 2. TRADING_SESSIONS ────────────
create table if not exists public.trading_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  label       text not null,
  slug        text not null,
  start_time  time not null,
  end_time    time not null,
  color       text not null default '#3b82f6',
  sort_order  smallint not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists trading_sessions_user_idx
  on public.trading_sessions(user_id, sort_order);

alter table public.trading_sessions enable row level security;

drop policy if exists "trading_sessions_owner_all" on public.trading_sessions;
create policy "trading_sessions_owner_all" on public.trading_sessions
  for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ──────────── 3. SECTORS ────────────
create table if not exists public.sectors (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  code        text,
  color       text not null default '#10b981',
  description text,
  sort_order  smallint not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists sectors_user_idx
  on public.sectors(user_id, sort_order);

alter table public.sectors enable row level security;

drop policy if exists "sectors_owner_all" on public.sectors;
create policy "sectors_owner_all" on public.sectors
  for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ──────────── 4. HOLDINGS ────────────
do $$ begin
  if not exists (select 1 from pg_type where typname = 'holding_status') then
    create type holding_status as enum ('open', 'closed');
  end if;
end $$;

create table if not exists public.holdings (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  sector_id     uuid references public.sectors(id) on delete set null,
  ticker        text not null,
  name          text,
  avg_price     numeric(14, 2) not null check (avg_price >= 0),
  quantity      integer not null check (quantity > 0),
  status        holding_status not null default 'open',
  opened_at     date not null default current_date,
  closed_at     date,
  close_price   numeric(14, 2),
  note          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists holdings_user_idx    on public.holdings(user_id);
create index if not exists holdings_ticker_idx  on public.holdings(ticker);
create index if not exists holdings_status_idx  on public.holdings(status);
create index if not exists holdings_sector_idx  on public.holdings(sector_id);

alter table public.holdings enable row level security;

drop policy if exists "holdings_owner_all" on public.holdings;
create policy "holdings_owner_all" on public.holdings
  for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ──────────── 5. TAGS ────────────
create table if not exists public.tags (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  slug        text not null,
  color       text not null default '#6366f1',
  created_at  timestamptz not null default now(),
  unique (user_id, slug)
);

create index if not exists tags_user_idx on public.tags(user_id);

alter table public.tags enable row level security;

drop policy if exists "tags_owner_all" on public.tags;
create policy "tags_owner_all" on public.tags
  for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ──────────── 6. JOURNAL_ENTRIES ────────────
create table if not exists public.journal_entries (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  session_id    uuid references public.trading_sessions(id) on delete set null,
  trading_date  date not null default current_date,
  title         text not null,
  excerpt       text,
  body          jsonb not null default '{}',
  body_text     text,
  mood          smallint check (mood between 1 and 5),
  reading_time  smallint,
  is_draft      boolean not null default true,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists journal_entries_user_idx
  on public.journal_entries(user_id, trading_date desc);
create index if not exists journal_entries_date_idx
  on public.journal_entries(trading_date desc);
create index if not exists journal_entries_session_idx
  on public.journal_entries(session_id);

alter table public.journal_entries enable row level security;

drop policy if exists "journal_entries_owner_all" on public.journal_entries;
create policy "journal_entries_owner_all" on public.journal_entries
  for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ──────────── 7. ENTRY_TAGS ────────────
create table if not exists public.entry_tags (
  entry_id uuid not null references public.journal_entries(id) on delete cascade,
  tag_id   uuid not null references public.tags(id) on delete cascade,
  primary key (entry_id, tag_id)
);

create index if not exists entry_tags_entry_idx on public.entry_tags(entry_id);
create index if not exists entry_tags_tag_idx   on public.entry_tags(tag_id);

alter table public.entry_tags enable row level security;

drop policy if exists "entry_tags_owner_all" on public.entry_tags;
create policy "entry_tags_owner_all" on public.entry_tags
  for all
  using (
    exists (
      select 1 from public.journal_entries e
      where e.id = entry_id and e.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.journal_entries e
      where e.id = entry_id and e.user_id = auth.uid()
    )
  );

-- ──────────── 8. ENTRY_HOLDINGS ────────────
create table if not exists public.entry_holdings (
  entry_id   uuid not null references public.journal_entries(id) on delete cascade,
  holding_id uuid not null references public.holdings(id) on delete cascade,
  note       text,
  primary key (entry_id, holding_id)
);

create index if not exists entry_holdings_entry_idx   on public.entry_holdings(entry_id);
create index if not exists entry_holdings_holding_idx on public.entry_holdings(holding_id);

alter table public.entry_holdings enable row level security;

drop policy if exists "entry_holdings_owner_all" on public.entry_holdings;
create policy "entry_holdings_owner_all" on public.entry_holdings
  for all
  using (
    exists (
      select 1 from public.journal_entries e
      where e.id = entry_id and e.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.journal_entries e
      where e.id = entry_id and e.user_id = auth.uid()
    )
  );

-- ──────────── 9. UPDATED_AT TRIGGERS ────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'set_profiles_updated_at') then
    create trigger set_profiles_updated_at
      before update on public.profiles
      for each row execute procedure public.set_updated_at();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'set_holdings_updated_at') then
    create trigger set_holdings_updated_at
      before update on public.holdings
      for each row execute procedure public.set_updated_at();
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'set_journal_entries_updated_at') then
    create trigger set_journal_entries_updated_at
      before update on public.journal_entries
      for each row execute procedure public.set_updated_at();
  end if;
end $$;
