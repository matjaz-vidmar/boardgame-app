-- Run this in the Supabase SQL editor to set up the database

create table games (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  min_players int not null default 2,
  max_players int not null default 4,
  category text not null default 'strategy',
  created_at timestamptz default now()
);

create table user_games (
  user_id uuid references auth.users(id) on delete cascade,
  game_id uuid references games(id) on delete cascade,
  primary key (user_id, game_id)
);

create table sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  game_id uuid references games(id),
  host_id uuid references auth.users(id) on delete set null,
  scheduled_at timestamptz not null,
  location text not null,
  max_players int not null default 4,
  created_at timestamptz default now()
);

create table session_rsvps (
  session_id uuid references sessions(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  primary key (session_id, user_id)
);

-- Enable Row Level Security
alter table games enable row level security;
alter table user_games enable row level security;
alter table sessions enable row level security;
alter table session_rsvps enable row level security;

-- Policies
create policy "Anyone can read games" on games for select using (true);

create policy "Users manage own favourites" on user_games
  for all using (auth.uid() = user_id);

create policy "Anyone can read sessions" on sessions for select using (true);
create policy "Authenticated users can create sessions" on sessions
  for insert with check (auth.uid() = host_id);

create policy "Anyone can read rsvps" on session_rsvps for select using (true);
create policy "Users manage own rsvps" on session_rsvps
  for all using (auth.uid() = user_id);

-- Sample games
insert into games (name, min_players, max_players, category) values
  ('Catan', 3, 4, 'strategy'),
  ('Ticket to Ride', 2, 5, 'strategy'),
  ('Pandemic', 2, 4, 'cooperative'),
  ('Carcassonne', 2, 5, 'tile-placement'),
  ('Codenames', 4, 8, 'party'),
  ('Terraforming Mars', 1, 5, 'strategy'),
  ('Wingspan', 1, 5, 'engine-building'),
  ('Azul', 2, 4, 'abstract'),
  ('7 Wonders', 2, 7, 'card-drafting'),
  ('Gloomhaven', 1, 4, 'dungeon-crawler');
