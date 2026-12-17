# Productivity Hub setup

## Supabase

1. Create a free Supabase project.
2. Apply `supabase/migrations/202612170001_initial_schema.sql` using the SQL editor or Supabase CLI.
3. Apply `supabase/migrations/202612180001_fix_rls_recursion.sql` to remove recursive task/profile RLS policies.
4. Disable public sign-ups in Supabase Authentication settings.
5. Create the initial owner in Supabase Authentication.
6. In the SQL editor, assign the owner after creating the auth user:

```sql
update public.profiles
set role = 'OWNER', is_active = true
where email = 'owner@example.com';
```

## Invitation function

Deploy `supabase/functions/invite-user` and configure these function secrets:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

The service-role key must never be placed in frontend environment variables.

## Frontend

Copy `.env.example` to `.env.local`, replace both public values, and run:

```powershell
npm install
npm run dev
```

Production:

```powershell
npm run typecheck
npm run lint
npm run build
```

Configure the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` values in Vercel.
