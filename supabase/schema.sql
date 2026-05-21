-- 12TH Travel App Supabase schema
-- Run this in the Supabase SQL editor before using the live app.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.destinations (
  id text primary key,
  name text not null,
  country text not null,
  category text not null,
  latitude numeric not null,
  longitude numeric not null,
  currency text not null default 'USD',
  base_price numeric not null default 0,
  description text,
  image_url text,
  image_data text,
  image_mime_type text,
  image_size bigint,
  emergency_number text,
  attractions text[] not null default '{}',
  hotels text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.travel_packages (
  id text primary key,
  destination_id text not null references public.destinations(id) on delete cascade,
  title text not null,
  type text not null default 'flight_hotel',
  nights int not null default 1,
  price numeric not null default 0,
  currency text not null default 'USD',
  hotel text,
  flight_code text,
  start_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  package_id text not null references public.travel_packages(id) on delete restrict,
  status text not null default 'confirmed',
  total numeric not null default 0,
  currency text not null default 'USD',
  created_at timestamptz not null default now()
);

create table if not exists public.itinerary_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination_id text references public.destinations(id) on delete set null,
  day_number int not null default 1,
  time_slot text not null,
  activity text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.trip_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  album_name text not null,
  storage_path text not null,
  photo_url text,
  image_data text,
  image_mime_type text,
  image_size bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination_id text references public.destinations(id) on delete set null,
  title text not null,
  body text not null,
  latitude numeric,
  longitude numeric,
  storage_path text,
  photo_url text,
  image_data text,
  image_mime_type text,
  image_size bigint,
  created_at timestamptz not null default now()
);

alter table public.destinations add column if not exists image_data text;
alter table public.destinations add column if not exists image_mime_type text;
alter table public.destinations add column if not exists image_size bigint;
alter table public.trip_photos add column if not exists image_data text;
alter table public.trip_photos add column if not exists image_mime_type text;
alter table public.trip_photos add column if not exists image_size bigint;
alter table public.journal_entries add column if not exists storage_path text;
alter table public.journal_entries add column if not exists image_data text;
alter table public.journal_entries add column if not exists image_mime_type text;
alter table public.journal_entries add column if not exists image_size bigint;

create table if not exists public.travel_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  name text not null,
  size bigint,
  storage_path text not null,
  public_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.travel_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  notification_identifier text,
  title text not null,
  body text,
  fire_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  destination_id text not null references public.destinations(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null,
  author_name text not null default 'Traveler',
  created_at timestamptz not null default now()
);

alter table public.reviews replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'reviews'
  ) then
    alter publication supabase_realtime add table public.reviews;
  end if;
end;
$$;

alter table public.profiles enable row level security;
alter table public.destinations enable row level security;
alter table public.travel_packages enable row level security;
alter table public.bookings enable row level security;
alter table public.itinerary_items enable row level security;
alter table public.trip_photos enable row level security;
alter table public.journal_entries enable row level security;
alter table public.travel_documents enable row level security;
alter table public.travel_reminders enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles
for select using (auth.uid() = id);

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles
for insert with check (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "destinations public read" on public.destinations;
create policy "destinations public read" on public.destinations
for select using (true);

drop policy if exists "packages public read" on public.travel_packages;
create policy "packages public read" on public.travel_packages
for select using (true);

drop policy if exists "bookings own CRUD" on public.bookings;
create policy "bookings own CRUD" on public.bookings
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "itinerary own CRUD" on public.itinerary_items;
create policy "itinerary own CRUD" on public.itinerary_items
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "photos own CRUD" on public.trip_photos;
create policy "photos own CRUD" on public.trip_photos
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "journal own CRUD" on public.journal_entries;
create policy "journal own CRUD" on public.journal_entries
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "documents own CRUD" on public.travel_documents;
create policy "documents own CRUD" on public.travel_documents
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reminders own CRUD" on public.travel_reminders;
create policy "reminders own CRUD" on public.travel_reminders
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reviews public read" on public.reviews;
create policy "reviews public read" on public.reviews
for select using (true);

drop policy if exists "reviews authenticated insert" on public.reviews;
create policy "reviews authenticated insert" on public.reviews
for insert with check (auth.role() = 'authenticated' and auth.uid() = user_id);

drop policy if exists "reviews own update" on public.reviews;
create policy "reviews own update" on public.reviews
for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "reviews own delete" on public.reviews;
create policy "reviews own delete" on public.reviews
for delete using (auth.uid() = user_id);

insert into public.destinations (
  id, name, country, category, latitude, longitude, currency, base_price, description, image_url, emergency_number, attractions, hotels
)
values
  (
    'cairo', 'Cairo', 'Egypt', 'city', 30.0444, 31.2357, 'EGP', 740,
    'Pyramids, museums, Nile views, markets, and historic neighborhoods.',
    'https://images.unsplash.com/photo-1572252009286-268acec5ca0a', '122',
    array['Giza Plateau', 'Egyptian Museum', 'Khan el-Khalili'],
    array['Nile Vista Hotel', 'Downtown Heritage Inn']
  ),
  (
    'istanbul', 'Istanbul', 'Turkey', 'culture', 41.0082, 28.9784, 'TRY', 920,
    'Historic mosques, Bosphorus ferries, bazaars, and rich food culture.',
    'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200', '112',
    array['Hagia Sophia', 'Blue Mosque', 'Grand Bazaar'],
    array['Bosphorus Point Hotel', 'Sultanahmet Suites']
  ),
  (
    'dubai', 'Dubai', 'United Arab Emirates', 'luxury', 25.2048, 55.2708, 'AED', 1130,
    'Modern skyline, beaches, shopping, desert tours, and family attractions.',
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c', '999',
    array['Burj Khalifa', 'Dubai Mall', 'Jumeirah Beach'],
    array['Marina Cloud Hotel', 'Creek Business Stay']
  ),
  (
    'paris', 'Paris', 'France', 'romance', 48.8566, 2.3522, 'EUR', 1290,
    'Museums, cafes, river walks, gardens, and classic architecture.',
    'https://images.unsplash.com/photo-1502602898657-3e91760cbb34', '112',
    array['Eiffel Tower', 'Louvre Museum', 'Montmartre'],
    array['Left Bank Boutique', 'Seine Garden Hotel']
  ),
  (
    'tokyo', 'Tokyo', 'Japan', 'technology', 35.6762, 139.6503, 'JPY', 1510,
    'Neighborhood exploring, temples, food halls, tech districts, and day trips.',
    'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf', '110',
    array['Shibuya Crossing', 'Senso-ji', 'Tokyo Skytree'],
    array['Shinjuku Capsule Plus', 'Ueno Park Stay']
  )
on conflict (id) do update set
  name = excluded.name,
  country = excluded.country,
  category = excluded.category,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  currency = excluded.currency,
  base_price = excluded.base_price,
  description = excluded.description,
  image_url = excluded.image_url,
  emergency_number = excluded.emergency_number,
  attractions = excluded.attractions,
  hotels = excluded.hotels;

insert into public.travel_packages (
  id, destination_id, title, type, nights, price, currency, hotel, flight_code, start_date
)
values
  ('pkg-cairo-3', 'cairo', 'Cairo Heritage Weekend', 'flight_hotel', 3, 620, 'USD', 'Nile Vista Hotel', 'MC1201', '2026-06-03'),
  ('pkg-istanbul-5', 'istanbul', 'Istanbul Culture Route', 'flight_hotel', 5, 880, 'USD', 'Sultanahmet Suites', 'MC1304', '2026-06-12'),
  ('pkg-dubai-4', 'dubai', 'Dubai City and Desert', 'hotel', 4, 980, 'USD', 'Marina Cloud Hotel', 'MC2220', '2026-06-20'),
  ('pkg-paris-6', 'paris', 'Paris Museum Pass', 'flight_hotel', 6, 1420, 'USD', 'Seine Garden Hotel', 'MC3325', '2026-07-02')
on conflict (id) do update set
  destination_id = excluded.destination_id,
  title = excluded.title,
  type = excluded.type,
  nights = excluded.nights,
  price = excluded.price,
  currency = excluded.currency,
  hotel = excluded.hotel,
  flight_code = excluded.flight_code,
  start_date = excluded.start_date;

insert into storage.buckets (id, name, public)
values
  ('trip-photos', 'trip-photos', true),
  ('journal-photos', 'journal-photos', true),
  ('travel-documents', 'travel-documents', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "storage read travel buckets" on storage.objects;
create policy "storage read travel buckets" on storage.objects
for select using (bucket_id in ('trip-photos', 'journal-photos', 'travel-documents'));

drop policy if exists "storage upload own travel files" on storage.objects;
create policy "storage upload own travel files" on storage.objects
for insert with check (
  bucket_id in ('trip-photos', 'journal-photos', 'travel-documents')
  and auth.role() = 'authenticated'
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "storage update own travel files" on storage.objects;
create policy "storage update own travel files" on storage.objects
for update using (
  bucket_id in ('trip-photos', 'journal-photos', 'travel-documents')
  and auth.uid()::text = (storage.foldername(name))[1]
) with check (
  bucket_id in ('trip-photos', 'journal-photos', 'travel-documents')
  and auth.uid()::text = (storage.foldername(name))[1]
);

drop policy if exists "storage delete own travel files" on storage.objects;
create policy "storage delete own travel files" on storage.objects
for delete using (
  bucket_id in ('trip-photos', 'journal-photos', 'travel-documents')
  and auth.uid()::text = (storage.foldername(name))[1]
);
