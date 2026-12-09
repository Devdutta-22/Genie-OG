-- Run this SQL in your Supabase Dashboard -> SQL Editor

create table if not exists public.gigs (
  id text primary key,
  category text not null,
  title text not null,
  pickup text not null,
  dropoff text not null,
  time_limit text not null,
  amount integer not null,
  poster text not null,
  runner text,
  status text not null default 'OPEN',
  step integer not null default 1,
  otp text not null,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);

-- If gigs table already existed, ensure lat/lng columns exist
alter table public.gigs add column if not exists lat double precision;
alter table public.gigs add column if not exists lng double precision;

-- Enable Row Level Security with open campus demo policies
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.gigs to anon, authenticated;

alter table public.gigs enable row level security;

drop policy if exists "Allow public read gigs" on public.gigs;
create policy "Allow public read gigs"
  on public.gigs for select
  using (true);

drop policy if exists "Allow public insert gigs" on public.gigs;
create policy "Allow public insert gigs"
  on public.gigs for insert
  with check (true);

drop policy if exists "Allow public update gigs" on public.gigs;
create policy "Allow public update gigs"
  on public.gigs for update
  using (true);

-- Enable Realtime updates so everyone sees new gigs live
alter publication supabase_realtime add table public.gigs;

-- Live Chat table between Task Uploader and Acceptor
create table if not exists public.gig_messages (
  id text primary key,
  gig_id text not null,
  sender text not null,
  text text not null,
  created_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated, service_role;
grant select, insert on public.gig_messages to anon, authenticated, service_role;

alter table public.gig_messages enable row level security;

drop policy if exists "Allow public read gig_messages" on public.gig_messages;
create policy "Allow public read gig_messages"
  on public.gig_messages for select
  using (true);

drop policy if exists "Allow public insert gig_messages" on public.gig_messages;
create policy "Allow public insert gig_messages"
  on public.gig_messages for insert
  with check (true);

alter publication supabase_realtime add table public.gig_messages;

-- Live User Locations table for tracking Acceptors / Runners near you on the map
create table if not exists public.user_locations (
  id text primary key,
  name text not null,
  campus text not null,
  role text not null default 'acceptor',
  lat double precision not null,
  lng double precision not null,
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on public.user_locations to anon, authenticated, service_role;

alter table public.user_locations enable row level security;

drop policy if exists "Allow public read user_locations" on public.user_locations;
create policy "Allow public read user_locations"
  on public.user_locations for select
  using (true);

drop policy if exists "Allow public insert user_locations" on public.user_locations;
create policy "Allow public insert user_locations"
  on public.user_locations for insert
  with check (true);

drop policy if exists "Allow public update user_locations" on public.user_locations;
create policy "Allow public update user_locations"
  on public.user_locations for update
  using (true);

alter publication supabase_realtime add table public.user_locations;

-- Private Server-Only Table for Secret OTPs (NO anon/public access)
create table if not exists public.gig_secrets (
  gig_id text primary key,
  poster text not null,
  otp text not null,
  created_at timestamptz not null default now()
);

revoke all on public.gig_secrets from anon, authenticated;
grant select, insert, update, delete on public.gig_secrets to service_role;
alter table public.gig_secrets enable row level security;

-- Seed initial campus gigs
insert into public.gigs (id, category, title, pickup, dropoff, time_limit, amount, poster, status, step, otp)
values
  ('t1', 'Print', 'Print 24-page lab record with colour cover', 'Central Library Xerox', 'CSE Block Lab 2', '45 mins', 60, 'Meera K.', 'OPEN', 1, '3412'),
  ('t2', 'Food', '2 cold coffees + maggi from canteen', 'Central Canteen', 'Hostel C, Room 214', '30 mins', 40, 'Kabir S.', 'OPEN', 1, '7741'),
  ('t3', 'Borrow', 'Need scientific calculator (fx-991) for exam', 'Mechanical Block LH-4', 'Girls Hostel A', '1 hour', 25, 'Sana R.', 'OPEN', 1, '9082'),
  ('t4', 'Deliver', 'Pick up Amazon parcel from main gate security', 'Main Gate Desk', 'Hostel Block A', '2 hours', 50, 'Aarav P.', 'OPEN', 1, '5190'),
  ('t5', 'Print', 'Spiral bind DBMS assignment (40 pages)', 'Academic Block Xerox', 'Block C, Room 305', '1 hour', 55, 'Rohan V.', 'OPEN', 1, '6238'),
  ('t6', 'Food', 'Masala dosa + lemon soda from food court', 'Campus Food Court', 'Boys Hostel 2', '30 mins', 45, 'Ananya M.', 'OPEN', 1, '1847'),
  ('t7', 'Borrow', 'Borrow USB-C laptop charger for 2 hours', 'Reading Hall 1st Floor', 'Innovation Lab', '2 hours', 35, 'Vikram D.', 'OPEN', 1, '4509'),
  ('t8', 'Deliver', 'Collect Blinkit groceries from Gate 2', 'Campus Gate 2', 'Hostel B, Room 112', '45 mins', 65, 'Priya N.', 'OPEN', 1, '8314'),
  ('t9', 'Print', 'Print & staple 3 sets of project synopsis', 'Stationery Shop', 'Auditorium Lobby', '30 mins', 50, 'Aman T.', 'OPEN', 1, '2961')
on conflict (id) do nothing;
