-- Run in Supabase SQL Editor (Dashboard → SQL → New query)
-- Safe to re-run: uses IF NOT EXISTS / OR REPLACE

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  age int,
  gender text,
  height_cm numeric,
  current_weight_kg numeric,
  target_weight_kg numeric,
  goal text,
  activity_level text,
  training_type text,
  main_focus text,
  workouts_per_week int default 3,
  calorie_goal int default 2300,
  protein_goal int default 160,
  carb_goal int default 250,
  fat_goal int default 70,
  water_goal_ml int default 2500,
  onboarding_complete boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Add email column if table already existed without it
alter table public.profiles add column if not exists email text;

alter table public.profiles enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Users insert own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Users delete own profile" on public.profiles;

create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users delete own profile" on public.profiles for delete using (auth.uid() = id);

-- Food entries
create table if not exists public.food_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  meal_type text,
  food_name text not null,
  calories int not null default 0,
  protein numeric not null default 0,
  carbs numeric not null default 0,
  fat numeric not null default 0,
  created_at timestamptz default now()
);

alter table public.food_entries enable row level security;
drop policy if exists "Users manage own food" on public.food_entries;
create policy "Users manage own food" on public.food_entries for all using (auth.uid() = user_id);

-- Saved meals
create table if not exists public.saved_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  calories int not null default 0,
  protein numeric not null default 0,
  carbs numeric not null default 0,
  fat numeric not null default 0,
  is_favorite boolean default false,
  created_at timestamptz default now()
);

alter table public.saved_meals enable row level security;
drop policy if exists "Users manage own saved meals" on public.saved_meals;
create policy "Users manage own saved meals" on public.saved_meals for all using (auth.uid() = user_id);

-- Water entries
create table if not exists public.water_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  amount_ml int not null,
  created_at timestamptz default now()
);

alter table public.water_entries enable row level security;
drop policy if exists "Users manage own water" on public.water_entries;
create policy "Users manage own water" on public.water_entries for all using (auth.uid() = user_id);

-- Workouts
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text,
  date date not null default current_date,
  completed boolean default false,
  notes text,
  created_at timestamptz default now()
);

alter table public.workouts enable row level security;
drop policy if exists "Users manage own workouts" on public.workouts;
create policy "Users manage own workouts" on public.workouts for all using (auth.uid() = user_id);

-- Workout exercises
create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  exercise_name text not null,
  order_index int default 0,
  notes text
);

alter table public.workout_exercises enable row level security;
drop policy if exists "Users manage exercises via workout" on public.workout_exercises;
create policy "Users manage exercises via workout" on public.workout_exercises for all
  using (exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = auth.uid()));

-- Workout sets
create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.workout_exercises(id) on delete cascade,
  set_number int not null,
  reps int,
  weight_kg numeric,
  completed boolean default false
);

alter table public.workout_sets enable row level security;
drop policy if exists "Users manage sets via exercise" on public.workout_sets;
create policy "Users manage sets via exercise" on public.workout_sets for all
  using (exists (
    select 1 from public.workout_exercises e
    join public.workouts w on w.id = e.workout_id
    where e.id = exercise_id and w.user_id = auth.uid()
  ));

-- Weight entries
create table if not exists public.weight_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  weight_kg numeric not null,
  created_at timestamptz default now()
);

alter table public.weight_entries enable row level security;
drop policy if exists "Users manage own weight" on public.weight_entries;
create policy "Users manage own weight" on public.weight_entries for all using (auth.uid() = user_id);

-- Auto-create profile on signup (includes email)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, onboarding_complete)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.email, ''),
    false
  )
  on conflict (id) do update set
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    email = coalesce(excluded.email, public.profiles.email),
    updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
