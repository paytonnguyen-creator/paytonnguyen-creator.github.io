-- Career Signal storage for PostgreSQL 14 or later, Supabase included.
-- Profiles are deliberately absent. They stay in the browser.
create schema if not exists career_signal;

create table if not exists career_signal.events (
  id bigint generated always as identity primary key,
  name text not null check (length(name) <= 60),
  props jsonb not null default '{}'::jsonb check (pg_column_size(props) <= 1024),
  session text not null check (session ~ '^[a-z0-9]{8,32}$'),
  mode text not null check (mode in ('self', 'demo')),
  received_at timestamptz not null default now()
);
create index if not exists events_name_time on career_signal.events (name, received_at);
create index if not exists events_session on career_signal.events (session);

-- Comments are free text, so they are kept apart from events and share no key.
create table if not exists career_signal.feedback (
  id bigint generated always as identity primary key,
  topic text not null check (topic in ('recommendations', 'identity', 'paths', 'onboarding', 'other')),
  rating smallint not null check (rating between 1 and 5),
  comment text check (length(comment) <= 1000),
  received_at timestamptz not null default now()
);

-- Row level security with no policies means that only the server role that
-- owns the tables can read or write. Browser facing roles get nothing.
alter table career_signal.events enable row level security;
alter table career_signal.feedback enable row level security;
revoke all on schema career_signal from public;
revoke all on all tables in schema career_signal from public;
