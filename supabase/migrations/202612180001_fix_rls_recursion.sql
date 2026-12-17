-- Fix recursive profile RLS checks and task parent checks.

create or replace function get_profile_role(p_user_id uuid)
returns user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from profiles where id = p_user_id;
$$;

create or replace function get_profile_active(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select is_active from profiles where id = p_user_id;
$$;

revoke all on function get_profile_role(uuid) from public;
revoke all on function get_profile_active(uuid) from public;
grant execute on function get_profile_role(uuid) to authenticated;
grant execute on function get_profile_active(uuid) to authenticated;

drop policy if exists profiles_update on profiles;
create policy profiles_update on profiles
  for update
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and role = get_profile_role(auth.uid())
    and is_active = get_profile_active(auth.uid())
  );

drop policy if exists tasks_own on tasks;
create policy tasks_own on tasks
  for all
  using (user_id = auth.uid() and is_active_user())
  with check (
    user_id = auth.uid()
    and is_active_user()
    and (project_id is null or exists (
      select 1 from projects p where p.id = project_id and p.user_id = auth.uid()
    ))
    and (category_id is null or exists (
      select 1 from categories c where c.id = category_id and c.user_id = auth.uid()
    ))
  );

create or replace function validate_task_owner_refs()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.project_id is not null and not exists (
    select 1 from projects where id = new.project_id and user_id = new.user_id
  ) then
    raise exception 'Project must belong to the task owner';
  end if;

  if new.category_id is not null and not exists (
    select 1 from categories where id = new.category_id and user_id = new.user_id
  ) then
    raise exception 'Category must belong to the task owner';
  end if;

  if new.parent_task_id is not null and not exists (
    select 1 from tasks where id = new.parent_task_id and user_id = new.user_id
  ) then
    raise exception 'Parent task must belong to the task owner';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_task_owner_refs_trigger on tasks;
create trigger validate_task_owner_refs_trigger
before insert or update on tasks
for each row execute function validate_task_owner_refs();
