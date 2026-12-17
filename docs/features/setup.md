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

- `SERVICE_ROLE_KEY` — the Supabase secret API key

The `SUPABASE_URL` and `SUPABASE_ANON_KEY` values are provided automatically by Supabase. The service-role/secret key must never be placed in frontend environment variables.

Set it with:

```powershell
npx supabase secrets set SERVICE_ROLE_KEY="your-secret-api-key" --project-ref xiqbhlcxcnxwsuiolocj
npx supabase functions deploy invite-user --project-ref xiqbhlcxcnxwsuiolocj
```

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
