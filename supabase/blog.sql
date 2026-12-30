-- Blog posts and media. Run once in the Supabase SQL editor; safe to run again.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(title) between 1 and 150),
  summary text not null default '' check (char_length(summary) <= 300),
  body text not null default '',
  cover_url text,
  cover_alt text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_published_idx on public.posts (published_at desc) where status = 'published';

-- RLS on with no policies: the public API keys can neither read nor write posts, so drafts stay private.
-- Only the website's server, using the secret key, can.
alter table public.posts enable row level security;
revoke all on public.posts from anon, authenticated;
grant all on public.posts to service_role;

-- Files are public to view. With no storage policies, uploads need a one-time URL signed by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog', 'blog', true, 52428800,
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
