-- Zento: foydalanuvchi profili va sayohatlar.
-- Har bir foydalanuvchi faqat o'z yozuvlarini ko'radi va o'zgartiradi (Row Level Security).

-- Profil: ism va ilova sozlamalari (til, valyuta, uchish shahri)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sayohat butunligicha bitta JSON hujjat (ilovadagi Trip turi bilan bir xil).
-- O'chirilgani "deleted" bilan belgilanadi: boshqa qurilma ham o'chirilganini bilib oladi.
create table if not exists public.trips (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  data jsonb not null,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists trips_user_updated on public.trips (user_id, updated_at);

alter table public.profiles enable row level security;
alter table public.trips enable row level security;

drop policy if exists "profiles: o'zinikini o'qish" on public.profiles;
create policy "profiles: o'zinikini o'qish" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "profiles: o'zinikini yozish" on public.profiles;
create policy "profiles: o'zinikini yozish" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "profiles: o'zinikini yangilash" on public.profiles;
create policy "profiles: o'zinikini yangilash" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "trips: o'zinikini o'qish" on public.trips;
create policy "trips: o'zinikini o'qish" on public.trips
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "trips: o'zinikini yozish" on public.trips;
create policy "trips: o'zinikini yozish" on public.trips
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "trips: o'zinikini yangilash" on public.trips;
create policy "trips: o'zinikini yangilash" on public.trips
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "trips: o'zinikini o'chirish" on public.trips;
create policy "trips: o'zinikini o'chirish" on public.trips
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Ro'yxatdan o'tganda profil o'zi yaratiladi (ism — ro'yxatdan o'tishdagi "name" maydonidan)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at o'zi yangilanadi
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

drop trigger if exists trips_touch on public.trips;
create trigger trips_touch before insert or update on public.trips
  for each row execute function public.touch_updated_at();
