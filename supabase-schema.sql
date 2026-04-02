-- ============================================
-- TASKFLOW DATABASE SCHEMA
-- Run this in Supabase → SQL Editor → New query
-- ============================================

-- USERS PROFILES (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  plan text default 'trial',         -- 'trial', 'pro', 'team'
  trial_ends_at timestamptz default (now() + interval '7 days'),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz default now()
);

-- Auto-create profile when user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- PROJECTS
create table public.projects (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  description text,
  color text default '#C84B2F',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- TASKS
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  status text default 'todo',         -- 'todo', 'in_progress', 'done'
  priority text default 'normal',     -- 'low', 'normal', 'high'
  due_date date,
  assignee_id uuid references public.profiles(id),
  progress integer default 0,         -- 0-100
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- TEAM MEMBERS (for Team plan)
create table public.project_members (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  role text default 'member',         -- 'owner', 'member'
  created_at timestamptz default now(),
  unique(project_id, user_id)
);

-- ROW LEVEL SECURITY (users only see their own data)
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.project_members enable row level security;

-- PROFILES: users can only read/update their own profile
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- PROJECTS: users can CRUD their own projects
create policy "Users can view own projects"
  on public.projects for select using (auth.uid() = user_id);
create policy "Users can create projects"
  on public.projects for insert with check (auth.uid() = user_id);
create policy "Users can update own projects"
  on public.projects for update using (auth.uid() = user_id);
create policy "Users can delete own projects"
  on public.projects for delete using (auth.uid() = user_id);

-- TASKS: users can CRUD tasks in their projects
create policy "Users can view own tasks"
  on public.tasks for select using (auth.uid() = user_id);
create policy "Users can create tasks"
  on public.tasks for insert with check (auth.uid() = user_id);
create policy "Users can update own tasks"
  on public.tasks for update using (auth.uid() = user_id);
create policy "Users can delete own tasks"
  on public.tasks for delete using (auth.uid() = user_id);

-- Done! Your database is ready.
