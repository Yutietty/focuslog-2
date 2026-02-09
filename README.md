# LifeDraft v1
Minimal meta-repo with a Next.js web app scaffolded under `apps/web`.

## Bootstrap
```bash
cd apps/web
npm install
```

## Run the app
```bash
cd apps/web
npm run dev
```

## Supabase setup
Create `apps/web/.env.local` and set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET` (e.g. `lifedraft-inbox`)

Create the following in Supabase:
- Table `inbox_items` with `id uuid`, `user_id uuid`, `content text`, `attachments jsonb`, `created_at timestamptz`
- RLS enabled, with policies that allow `select/insert` when `user_id = auth.uid()`
- Storage bucket matching `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET` with policies that allow user-scoped upload/read

## Checks
```bash
cd apps/web
npm run lint
npm run typecheck
npm run test
```
