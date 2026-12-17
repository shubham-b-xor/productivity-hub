create extension if not exists pgcrypto;

create type user_role as enum ('OWNER', 'USER');
create type task_status as enum ('TODO', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED', 'CANCELLED');
create type priority_level as enum ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
create type project_status as enum ('PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED');
create type goal_type as enum ('PERSONAL', 'PROFESSIONAL', 'LEARNING', 'PROJECT', 'HABIT', 'OTHER');
create type goal_status as enum ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD', 'CANCELLED');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  role user_role not null default 'USER',
  is_active boolean not null default true,
  avatar_url text,
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profile_name_check check (char_length(trim(name)) between 1 and 120)
);

create table categories (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  name text not null, color text not null default '#6366F1', created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(user_id, name)
);
create table projects (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  name text not null, description text, status project_status not null default 'PLANNING', priority priority_level not null default 'MEDIUM',
  start_date date, target_date date, color text not null default '#6366F1', archived_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table goals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  title text not null, description text, goal_type goal_type not null default 'PERSONAL', status goal_status not null default 'NOT_STARTED',
  start_date date, target_date date, target_value numeric, current_value numeric not null default 0, unit text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table tasks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  title text not null, description text, status task_status not null default 'TODO', priority priority_level not null default 'MEDIUM',
  start_date date, due_date date, due_time time, project_id uuid references projects(id) on delete set null,
  category_id uuid references categories(id) on delete set null, estimated_minutes integer check (estimated_minutes is null or estimated_minutes >= 0),
  actual_minutes integer not null default 0 check (actual_minutes >= 0), is_recurring boolean not null default false,
  recurrence_rule text, parent_task_id uuid references tasks(id) on delete cascade, completed_at timestamptz, archived_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint task_parent_one_level check (parent_task_id is null or parent_task_id <> id)
);
create table milestones (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade, goal_id uuid references goals(id) on delete cascade,
  title text not null, description text, due_date date, completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint milestone_owner check (project_id is not null or goal_id is not null)
);
create table goal_tasks (
  goal_id uuid not null references goals(id) on delete cascade,
  task_id uuid not null references tasks(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  primary key (goal_id, task_id)
);
create table daily_journal (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  entry_date date not null, title text, work_summary text, accomplishments text, challenges text, blockers text, learnings text,
  tomorrow_plan text, mood text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(user_id, entry_date)
);
create table time_entries (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  task_id uuid references tasks(id) on delete set null, project_id uuid references projects(id) on delete set null,
  description text, start_time timestamptz not null, end_time timestamptz, duration_seconds integer not null default 0,
  entry_type text not null default 'MANUAL' check (entry_type in ('TIMER','MANUAL')), created_at timestamptz not null default now(),
  check (end_time is null or end_time >= start_time)
);
create table task_day_assignments (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  task_id uuid not null references tasks(id) on delete cascade, assignment_date date not null,
  created_at timestamptz not null default now(), unique(user_id, task_id, assignment_date)
);
create table activity_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  entity_type text not null, entity_id uuid, action text not null, details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table notifications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
  title text not null, message text, kind text not null default 'REMINDER', is_read boolean not null default false,
  entity_type text, entity_id uuid, due_at timestamptz, created_at timestamptz not null default now()
);

create index idx_tasks_user_status on tasks(user_id, status); create index idx_tasks_user_due on tasks(user_id, due_date); create index idx_tasks_project on tasks(project_id);
create index idx_projects_user_status on projects(user_id, status); create index idx_goals_user_status on goals(user_id, status);
create index idx_journal_user_date on daily_journal(user_id, entry_date desc); create index idx_time_user_start on time_entries(user_id, start_time desc);
create index idx_assignments_user_date on task_day_assignments(user_id, assignment_date); create index idx_notifications_user_read on notifications(user_id, is_read);

create function is_owner() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'OWNER' and is_active)
$$;

create function is_active_user() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and is_active)
$$;

create function enforce_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger profiles_updated_at before update on profiles for each row execute function enforce_updated_at();
create trigger categories_updated_at before update on categories for each row execute function enforce_updated_at();
create trigger projects_updated_at before update on projects for each row execute function enforce_updated_at();
create trigger goals_updated_at before update on goals for each row execute function enforce_updated_at();
create trigger tasks_updated_at before update on tasks for each row execute function enforce_updated_at();
create trigger milestones_updated_at before update on milestones for each row execute function enforce_updated_at();
create trigger journal_updated_at before update on daily_journal for each row execute function enforce_updated_at();

create function handle_new_auth_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name','User'), coalesce(new.email,''))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_auth_user();

alter table profiles enable row level security;
alter table categories enable row level security; alter table projects enable row level security;
alter table goals enable row level security; alter table tasks enable row level security;
alter table milestones enable row level security; alter table goal_tasks enable row level security;
alter table daily_journal enable row level security; alter table time_entries enable row level security;
alter table task_day_assignments enable row level security; alter table activity_logs enable row level security;
alter table notifications enable row level security;

create policy profiles_select on profiles for select using (id = auth.uid() or is_owner());
create policy profiles_insert on profiles for insert with check (id = auth.uid());
create policy profiles_update on profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()) and is_active = (select is_active from profiles where id = auth.uid()));

create policy categories_own on categories for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user());
create policy projects_own on projects for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user());
create policy goals_own on goals for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user());
create policy tasks_own on tasks for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user() and (project_id is null or exists(select 1 from projects p where p.id=project_id and p.user_id=auth.uid())) and (category_id is null or exists(select 1 from categories c where c.id=category_id and c.user_id=auth.uid())) and (parent_task_id is null or exists(select 1 from tasks pt where pt.id=parent_task_id and pt.user_id=auth.uid())));
create policy milestones_own on milestones for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user() and (project_id is null or exists(select 1 from projects p where p.id=project_id and p.user_id=auth.uid())) and (goal_id is null or exists(select 1 from goals g where g.id=goal_id and g.user_id=auth.uid())));
create policy goal_tasks_own on goal_tasks for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user() and exists(select 1 from goals g where g.id=goal_id and g.user_id=auth.uid()) and exists(select 1 from tasks t where t.id=task_id and t.user_id=auth.uid()));
create policy journal_own on daily_journal for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user());
create policy time_own on time_entries for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user() and (task_id is null or exists(select 1 from tasks t where t.id=task_id and t.user_id=auth.uid())) and (project_id is null or exists(select 1 from projects p where p.id=project_id and p.user_id=auth.uid())));
create policy assignments_own on task_day_assignments for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user() and exists(select 1 from tasks t where t.id=task_id and t.user_id=auth.uid()));
create policy activity_own on activity_logs for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user());
create policy notifications_own on notifications for all using (user_id = auth.uid() and is_active_user()) with check (user_id = auth.uid() and is_active_user());

create policy profiles_owner_manage on profiles for update using (is_owner()) with check (is_owner());
