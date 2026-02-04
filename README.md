# Shivam Maheshwari Portfolio

Clean, minimal portfolio built with React + Vite and Supabase (blog/thoughts + admin-only publishing).

## Quick Start

1. Install dependencies

```bash
npm install
```

2. Create a `.env.local` file and add your Supabase keys

```bash
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

3. Run the dev server

```bash
npm run dev
```

## Supabase Setup

Create a `posts` table and enable RLS. Use the SQL below in the Supabase SQL Editor.

```sql
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null,
  tags text[],
  published_at timestamptz default now(),
  created_at timestamptz default now()
);

alter table public.posts enable row level security;

-- Public can read published posts
create policy "Public read posts"
  on public.posts
  for select
  using (published_at <= now());

-- Only authenticated users can insert (admin-only)
create policy "Admin insert posts"
  on public.posts
  for insert
  to authenticated
  with check (true);
```

Optional: create a Supabase Auth user (email + password) and use those credentials in the admin login.

## Notes

- The admin editor is visible in the Blog section and requires Supabase Auth.
- If you want additional fields or markdown support, I can wire that in.
