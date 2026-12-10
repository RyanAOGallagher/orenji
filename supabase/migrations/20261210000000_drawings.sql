create table drawings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users,
  nick text not null check (char_length(nick) between 1 and 20),
  diameter_m double precision not null,
  reasoning text not null,
  image_path text not null,
  created_at timestamptz not null default now()
);
create index on drawings (diameter_m desc);
alter table drawings enable row level security;
create policy "read all" on drawings for select using (true);
-- only the estimate Edge Function inserts (service role), so no insert policy

insert into storage.buckets (id, name, public) values ('drawings', 'drawings', true);
